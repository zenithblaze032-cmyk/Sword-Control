import { RefObject, useEffect, useRef } from 'react';
import { swarmState } from '../state/swarmStore';

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

interface WebcamPipProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  visible: boolean;
}

export function WebcamPip({ videoRef, visible }: WebcamPipProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    let rafId = 0;

    const drawOverlay = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const lm = swarmState.landmarks;
          if (lm && lm.length >= 21) {
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)';
            ctx.lineWidth = 2;
            for (const [a, b] of HAND_CONNECTIONS) {
              ctx.beginPath();
              ctx.moveTo(lm[a].x * canvas.width, lm[a].y * canvas.height);
              ctx.lineTo(lm[b].x * canvas.width, lm[b].y * canvas.height);
              ctx.stroke();
            }

            for (let i = 0; i < lm.length; i++) {
              ctx.fillStyle = i === 8 || i === 12 ? '#fbbf24' : '#34d399';
              ctx.beginPath();
              ctx.arc(lm[i].x * canvas.width, lm[i].y * canvas.height, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
      rafId = requestAnimationFrame(drawOverlay);
    };

    rafId = requestAnimationFrame(drawOverlay);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  return (
    <div
      className="webcam-pip"
      style={{
        display: visible ? 'block' : 'none',
      }}
    >
      <video ref={videoRef} playsInline muted />
      <canvas ref={canvasRef} width={192} height={144} />
    </div>
  );
}
