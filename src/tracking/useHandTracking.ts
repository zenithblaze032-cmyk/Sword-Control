import { useCallback, useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { setSwarmMode, swarmState, toggleDoubleHandMode } from '../state/swarmStore';
import { classifyHandGesture } from './gestureClassifier';
import { GestureDebouncer, OneEuroFilter } from './filters';

export type TrackingStatus = 'idle' | 'loading' | 'active' | 'error';

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function getTrackingErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'Hand tracking could not start. You can still use the mouse or keys 1–4.';

  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
    return 'Camera access was denied. Allow camera permission in your browser settings, then try again.';
  }
  if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
    return 'No camera was found. Connect a camera or continue with the mouse and keys 1–4.';
  }
  if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
    return 'The camera could not be opened. It may be in use by another app; close it there and try again.';
  }
  if (error.name === 'SecurityError') {
    return 'Camera access requires localhost or a secure HTTPS connection.';
  }
  return `${error.message} You can still use the mouse or keys 1–4.`;
}

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const trackingSessionRef = useRef(0);
  const startingRef = useRef(false);

  const filterX = useRef(new OneEuroFilter(1.5, 0.08));
  const filterY = useRef(new OneEuroFilter(1.5, 0.08));
  const debouncer = useRef(new GestureDebouncer(swarmState.mode, 2));

  const [status, setStatus] = useState<TrackingStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stopTracking = useCallback((updateUI = true) => {
    trackingSessionRef.current += 1;
    startingRef.current = false;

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
    lastVideoTimeRef.current = -1;
    filterX.current.reset();
    filterY.current.reset();
    if (updateUI) {
      setStatus('idle');
      setErrorMessage(null);
    }
  }, []);

  const startTracking = useCallback(async () => {
    if (startingRef.current || streamRef.current) return;
    const session = ++trackingSessionRef.current;
    startingRef.current = true;
    setStatus('loading');
    setErrorMessage(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Webcam API is unavailable in this browser context.');
      }

      // Initialize MediaPipe HandLandmarker once (GPU with CPU fallback)
      if (!landmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        if (session !== trackingSessionRef.current) return;
        let landmarker: HandLandmarker;
        try {
          landmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numHands: 2,
            minHandDetectionConfidence: 0.45,
            minHandPresenceConfidence: 0.45,
            minTrackingConfidence: 0.5,
          });
        } catch {
          if (session !== trackingSessionRef.current) return;
          landmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numHands: 2,
            minHandDetectionConfidence: 0.45,
            minHandPresenceConfidence: 0.45,
            minTrackingConfidence: 0.5,
          });
        }
        if (session !== trackingSessionRef.current) {
          landmarker.close();
          return;
        }
        landmarkerRef.current = landmarker;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      if (session !== trackingSessionRef.current) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }

      streamRef.current = stream;
      const cameraTrack = stream.getVideoTracks()[0];
      if (!cameraTrack) {
        throw new Error('No video track was provided by the camera.');
      }

      cameraTrack.addEventListener(
        'ended',
        () => {
          if (streamRef.current !== stream) return;
          stopTracking();
          setErrorMessage('The camera disconnected. Reconnect it to resume hand control; mouse and keys 1–4 still work.');
          setStatus('error');
        },
        { once: true }
      );

      const video = videoRef.current;
      if (!video) {
        throw new Error('Video element not mounted.');
      }

      video.srcObject = stream;
      await video.play();
      if (session !== trackingSessionRef.current) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }

      swarmState.webcamActive = true;
      debouncer.current.sync(swarmState.mode);
      startingRef.current = false;
      setStatus('active');
      lastVideoTimeRef.current = -1;

      let clapStartMs = 0;
      let clapCooldownUntil = 0;
      const detectLoop = () => {
        const vid = videoRef.current;
        const detector = landmarkerRef.current;

        if (!vid || !detector || !streamRef.current) return;

        if (vid.readyState >= 2 && vid.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = vid.currentTime;
          const nowMs = performance.now();
          let result;
          try {
            result = detector.detectForVideo(vid, nowMs);
          } catch (err) {
            stopTracking();
            setErrorMessage(getTrackingErrorMessage(err));
            setStatus('error');
            return;
          }

          if (result.landmarks && result.landmarks.length > 0) {
            const landmarks = result.landmarks[0];
            const nowSec = nowMs * 0.001;
            if (!swarmState.handDetected) {
              filterX.current.reset(swarmState.targetX, nowSec);
              filterY.current.reset(swarmState.targetY, nowSec);
            }
            swarmState.handDetected = true;
            swarmState.landmarks = landmarks;

            const classified = classifyHandGesture(landmarks);
            if (classified.ribbonDirection !== undefined) {
              swarmState.ribbonDirection = classified.ribbonDirection;
            }
            if (swarmState.lockMode) {
              // Lock Mode: disable formation switching
              const isCompactMode =
                swarmState.mode === 'FIST_VORTEX' ||
                swarmState.mode === 'TORNADO_PILLAR' ||
                swarmState.mode === 'BAGUA_DOME';
              const minVal = isCompactMode ? 0.35 : 0.3;
              const maxVal = isCompactMode ? 2.5 : 5.0;

              const ef = classified.extendedFingers;
              const isOpenPalm = ef.index && ef.middle && ef.ring && ef.pinky;
              const isClosedFist = !ef.index && !ef.middle && !ef.ring && !ef.pinky;

              if (isOpenPalm) {
                // Open palm enlarges
                swarmState.lockScale += (maxVal - swarmState.lockScale) * 0.08;
              } else if (isClosedFist) {
                // Closed fist shrinks
                swarmState.lockScale += (minVal - swarmState.lockScale) * 0.08;
              } else {
                // Pinch spread (thumb-index distance) adjusts gap only when not in open palm or closed fist
                const palmSize = Math.max(
                  Math.hypot(landmarks[0].x - landmarks[9].x, landmarks[0].y - landmarks[9].y),
                  0.001
                );
                const pinchRatio =
                  Math.hypot(landmarks[4].x - landmarks[8].x, landmarks[4].y - landmarks[8].y) / palmSize;
                const spreadFactor = isCompactMode ? 1.8 : 3.8;
                const targetGap = Math.max(minVal, Math.min(maxVal, minVal + Math.max(0, pinchRatio - 0.15) * spreadFactor));
                swarmState.lockGap += (targetGap - swarmState.lockGap) * 0.14;
              }
            } else {
              const nextMode = debouncer.current.update(classified.mode);
              if (nextMode !== swarmState.mode) {
                setSwarmMode(nextMode);
              }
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

            swarmState.targetX = filterX.current.filter(rawWorldX, nowSec);
            swarmState.targetY = filterY.current.filter(rawWorldY, nowSec);
            swarmState.targetZ = 0;

            if (result.landmarks.length > 1) {
              const second = classifyHandGesture(result.landmarks[1]);
              const ndcX2 = (1 - second.anchor.x) * 2 - 1;
              const ndcY2 = -(second.anchor.y * 2 - 1);
              swarmState.secondHandDetected = true;
              swarmState.secondHandX = Math.max(-halfW * 0.9, Math.min(halfW * 0.9, ndcX2 * halfW * 0.85));
              swarmState.secondHandY = Math.max(-halfH * 0.85, Math.min(halfH * 0.85, ndcY2 * halfH * 0.85));
              swarmState.secondHandZ = 0;

              // Clap-and-hold gesture: both palm centers close together for 600ms toggles Double-Hand Mode
              const palmDist = Math.hypot(
                landmarks[9].x - result.landmarks[1][9].x,
                landmarks[9].y - result.landmarks[1][9].y
              );
              if (palmDist < 0.14 && nowMs > clapCooldownUntil) {
                if (clapStartMs === 0) {
                  clapStartMs = nowMs;
                } else if (nowMs - clapStartMs >= 600) {
                  toggleDoubleHandMode();
                  clapStartMs = 0;
                  clapCooldownUntil = nowMs + 1500;
                }
              } else {
                clapStartMs = 0;
              }
            } else {
              swarmState.secondHandDetected = false;
              clapStartMs = 0;
            }
          } else {
            swarmState.handDetected = false;
            swarmState.secondHandDetected = false;
            swarmState.landmarks = null;
            clapStartMs = 0;
          }
        }

        rafRef.current = requestAnimationFrame(detectLoop);
      };

      rafRef.current = requestAnimationFrame(detectLoop);
    } catch (err) {
      if (session !== trackingSessionRef.current) return;
      stopTracking();
      setErrorMessage(getTrackingErrorMessage(err));
      setStatus('error');
    } finally {
      if (session === trackingSessionRef.current) {
        startingRef.current = false;
      }
    }
  }, [stopTracking]);

  useEffect(() => {
    return () => {
      stopTracking(false);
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
