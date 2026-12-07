import { useEffect, useState } from 'react';
import { qiAudio } from '../audio/qiAudio';
import {
  GESTURE_LABELS,
  MAX_SWORDS,
  setSwarmMode,
  setSwordCount,
  subscribeSwarmUI,
  swarmState,
  toggleDoubleHandMode,
  toggleLockMode,
  toggleZenMode,
} from '../state/swarmStore';
import { useHandTracking } from '../tracking/useHandTracking';
import { WebcamPip } from './WebcamPip';

export function HudOverlay() {
  const [, setTick] = useState(0);
  const [toastText, setToastText] = useState<string | null>(null);
  const { videoRef, status, startTracking, errorMessage } = useHandTracking();

  useEffect(() => {
    let prevDouble = swarmState.doubleHandMode;
    let timer: number | undefined;
    const unsubscribe = subscribeSwarmUI(() => {
      setTick((t) => t + 1);
      if (swarmState.doubleHandMode !== prevDouble) {
        prevDouble = swarmState.doubleHandMode;
        setToastText(
          swarmState.doubleHandMode
            ? 'Double-Hand Control ON'
            : 'Single-Hand Control'
        );
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setToastText(null), 1800);
      }
    });
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  // Auto-start Qi audio on first user interaction (browser autoplay policy)
  useEffect(() => {
    const unlockAudio = () => {
      if (!qiAudio.isEnabled()) {
        qiAudio.start();
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      // Note: do NOT call qiAudio.stop() here — StrictMode unmount/remount
      // would kill audio that the user just unlocked.
    };
  }, []);
  useEffect(() => {
    if (status === 'idle') {
      void startTracking();
    }
  }, [status, startTracking]);

  // Keep keyboard shortcuts 1-5 for testing without webcam
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName))
      ) {
        return;
      }

      if (e.key === '1') setSwarmMode('PALM_LOTUS');
      else if (e.key === '2') setSwarmMode('SWORD_FOLLOW');
      else if (e.key === '3') setSwarmMode('INDEX_RIBBON');
      else if (e.key === '4') setSwarmMode('FIST_VORTEX');
      else if (e.key === '5') setSwarmMode('SWORD_ARRAY');
      else if (e.key === '6') setSwarmMode('SOVEREIGN_BLADE');
      else if (e.key === '7') setSwarmMode('TORNADO_PILLAR');
      else if (e.key === '8') setSwarmMode('BAGUA_DOME');
      else if (e.key === '9') setSwarmMode('LOTUS_ORBIT');
      else if (e.key === '0') toggleDoubleHandMode();
      else if (e.key === 'z' || e.key === 'Z') toggleZenMode();
      else if (e.key === 'x' || e.key === 'X') toggleLockMode();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeInfo = GESTURE_LABELS[swarmState.mode] ?? GESTURE_LABELS.PALM_LOTUS;

  return (
    <div className="hud-layer">
      {/* Webcam feed with hand-landmark overlay (hidden in Zen mode) */}
      <WebcamPip videoRef={videoRef} visible={!swarmState.zenMode && swarmState.webcamActive} />
      {!swarmState.zenMode && (
        <>
          {toastText && (
            <div
              style={{
                position: 'fixed',
                top: 28,
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '8px 20px',
                borderRadius: 999,
                background: 'rgba(6, 18, 20, 0.82)',
                border: '1px solid rgba(52, 211, 153, 0.55)',
                boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
                color: '#a7f3d0',
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: '0.04em',
                pointerEvents: 'none',
                zIndex: 50,
              }}
            >
              {toastText}
            </div>
          )}
          {errorMessage && (
            <div
              style={{
                position: 'fixed',
                top: 80,
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '10px 20px',
                borderRadius: 999,
                background: 'rgba(20, 10, 10, 0.85)',
                border: '1px solid rgba(255, 80, 80, 0.5)',
                boxShadow: '0 0 20px rgba(255, 60, 60, 0.25)',
                color: '#fca5a5',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.04em',
                pointerEvents: 'none',
                zIndex: 50,
                maxWidth: '90vw',
                textAlign: 'center',
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Minimal bottom-center status badge */}
          <div className="hud-bottom">
            <div
              className="glass-pill"
              role="status"
              aria-live="polite"
              style={{ padding: '8px 18px', gap: 10 }}
            >
              <span
                className={`badge-dot ${swarmState.handDetected
                  ? ''
                  : status === 'active'
                    ? 'gold'
                    : 'inactive'
                  }`}
              />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#fef3c7', lineHeight: 1.2 }}>
                  {activeInfo.title}
                </span>
              </div>
              <span style={{ fontSize: 11, color: '#64748b' }}>|</span>
              <label
                htmlFor="sword-count-slider"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                <span>Swords</span>
                <input
                  id="sword-count-slider"
                  type="range"
                  min={50}
                  max={MAX_SWORDS}
                  step={50}
                  value={swarmState.swordCount}
                  onChange={(e) => setSwordCount(Number(e.target.value))}
                  style={{ width: 80, accentColor: '#34d399', cursor: 'pointer' }}
                />
                <span style={{ color: '#fef3c7', fontVariantNumeric: 'tabular-nums', minWidth: 32 }}>
                  {swarmState.swordCount}
                </span>
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
