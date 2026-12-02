import { useCallback, useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { setSwarmMode, swarmState } from '../state/swarmStore';
import { classifyHandGesture } from './gestureClassifier';
import { GestureDebouncer, OneEuroFilter } from './filters';

export type TrackingStatus = 'idle' | 'loading' | 'active' | 'error';

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);

  const filterX = useRef(new OneEuroFilter(1.5, 0.08));
  const filterY = useRef(new OneEuroFilter(1.5, 0.08));
  const debouncer = useRef(new GestureDebouncer(swarmState.mode, 4));

  const [status, setStatus] = useState<TrackingStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stopTracking = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    swarmState.webcamActive = false;
    swarmState.handDetected = false;
    swarmState.landmarks = null;
    filterX.current.reset();
    filterY.current.reset();
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  const startTracking = useCallback(async () => {
    if (status === 'loading' || status === 'active') return;
    setStatus('loading');
    setErrorMessage(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Webcam API is unavailable in this browser context.');
      }

      // Initialize MediaPipe HandLandmarker once (GPU with CPU fallback)
      if (!landmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        try {
          landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.55,
            minHandPresenceConfidence: 0.55,
            minTrackingConfidence: 0.55,
          });
        } catch {
          landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.55,
            minHandPresenceConfidence: 0.55,
            minTrackingConfidence: 0.55,
          });
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        throw new Error('Video element not mounted.');
      }

      video.srcObject = stream;
      await video.play();

      swarmState.webcamActive = true;
      debouncer.current.sync(swarmState.mode);
      setStatus('active');

      const detectLoop = () => {
        const vid = videoRef.current;
        const detector = landmarkerRef.current;

        if (!vid || !detector || !streamRef.current) return;

        if (vid.readyState >= 2 && vid.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = vid.currentTime;
          const nowMs = performance.now();
          const result = detector.detectForVideo(vid, nowMs);

          if (result.landmarks && result.landmarks.length > 0) {
            const landmarks = result.landmarks[0];
            swarmState.handDetected = true;
            swarmState.landmarks = landmarks;

            const classified = classifyHandGesture(landmarks);
            const nextMode = debouncer.current.update(classified.mode);
            if (nextMode !== swarmState.mode) {
              setSwarmMode(nextMode);
            }

            // Mirror X for natural webcam interaction & map to world coords
            // Camera at z=18, fov=50 -> world height ~16.8 units
            const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
            const halfH = 8.4;
            const halfW = halfH * aspect;

            const ndcX = (1 - classified.anchor.x) * 2 - 1;
            const ndcY = -(classified.anchor.y * 2 - 1);

            const rawWorldX = Math.max(-halfW * 0.9, Math.min(halfW * 0.9, ndcX * halfW * 0.85));
            const rawWorldY = Math.max(-halfH * 0.85, Math.min(halfH * 0.85, ndcY * halfH * 0.85));

            const nowSec = nowMs * 0.001;
            swarmState.targetX = filterX.current.filter(rawWorldX, nowSec);
            swarmState.targetY = filterY.current.filter(rawWorldY, nowSec);
            swarmState.targetZ = 0;
          } else {
            swarmState.handDetected = false;
            swarmState.landmarks = null;
          }
        }

        rafRef.current = requestAnimationFrame(detectLoop);
      };

      rafRef.current = requestAnimationFrame(detectLoop);
    } catch (err) {
      stopTracking();
      const message = err instanceof Error ? err.message : 'Failed to start webcam hand tracking.';
      setErrorMessage(message);
      setStatus('error');
    }
  }, [status, stopTracking]);

  useEffect(() => {
    return () => {
      stopTracking();
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, [stopTracking]);

  return {
    videoRef,
    status,
    errorMessage,
    startTracking,
    stopTracking,
  };
}
