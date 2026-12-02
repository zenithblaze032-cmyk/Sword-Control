import { useEffect, useState } from 'react';
import {
  GESTURE_LABELS,
  GestureMode,
  setSwarmMode,
  setSwordCount,
  subscribeSwarmUI,
  swarmState,
} from '../state/swarmStore';
import { useHandTracking } from '../tracking/useHandTracking';
import { qiAudio } from '../audio/qiAudio';
import { WebcamPip } from './WebcamPip';

const SWORD_COUNTS = [250, 500, 800, 1000];
const MODES: GestureMode[] = ['PALM_LOTUS', 'SWORD_FOLLOW', 'FIST_VORTEX', 'SWORD_ARRAY'];

export function HudOverlay() {
  const [, setTick] = useState(0);
  const [showPip, setShowPip] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const { videoRef, status, errorMessage, startTracking, stopTracking } = useHandTracking();

  const toggleSound = () => {
    if (qiAudio.isEnabled()) {
      qiAudio.stop();
      setSoundOn(false);
    } else {
      qiAudio.start();
      setSoundOn(true);
    }
  };

  useEffect(() => {
    return () => {
      qiAudio.stop();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeSwarmUI(() => setTick((t) => t + 1));
    return unsubscribe;
  }, []);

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
      else if (e.key === '3') setSwarmMode('FIST_VORTEX');
      else if (e.key === '4') setSwarmMode('SWORD_ARRAY');
      else if (e.key === 'z' || e.key === 'Z') setZenMode((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeInfo = GESTURE_LABELS[swarmState.mode];

  return (
    <div className="hud-layer">
      {/* Top Bar (hidden in Zen Mode) */}
      <div className="hud-top" style={{ opacity: zenMode ? 0 : 1, pointerEvents: zenMode ? 'none' : 'auto', transition: 'opacity 0.2s ease' }}>
        <div className="glass-pill">
          <span
            className={`badge-dot ${swarmState.handDetected
              ? ''
              : status === 'active'
                ? 'gold'
                : 'inactive'
              }`}
          />
          <span className="tracking-status" role="status" aria-live="polite">
            {status === 'active'
              ? swarmState.handDetected
                ? 'Hand detected'
                : 'Camera on · show hand'
              : status === 'loading'
                ? 'Starting camera'
                : status === 'error'
                  ? 'Camera unavailable'
                  : 'Mouse + keys'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.02em' }}>
            SWORDS CONTROL
          </span>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>|</span>
          <label style={{ fontSize: 12, color: '#94a3b8' }} htmlFor="sword-count">
            Swords:
          </label>
          <select
            id="sword-count"
            className="hud-select"
            value={swarmState.swordCount}
            onChange={(e) => setSwordCount(Number(e.target.value))}
          >
            {SWORD_COUNTS.map((c) => (
              <option key={c} value={c}>
                {c.toLocaleString()}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 12, color: '#34d399', fontVariantNumeric: 'tabular-nums' }}>
            {swarmState.fps} FPS
          </span>
        </div>

        {/* Right Controls & Webcam Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
          <div className="glass-pill">
            <button
              type="button"
              className={`hud-btn ${soundOn ? 'active' : ''}`}
              onClick={toggleSound}
              title="Toggle Sword Qi wind & chime audio"
            >
              {soundOn ? 'Qi Sound: On' : 'Qi Sound: Off'}
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={() => setZenMode(true)}
              title="Minimalist view (Press Z to toggle)"
            >
              Zen Mode (Z)
            </button>
            {status === 'active' ? (
              <>
                <button
                  type="button"
                  className="hud-btn"
                  onClick={() => setShowPip((v) => !v)}
                >
                  {showPip ? 'Hide Cam' : 'Show Cam'}
                </button>
                <button type="button" className="hud-btn active" onClick={() => stopTracking()}>
                  Stop Hand Tracking
                </button>
              </>
            ) : (
              <button
                type="button"
                className="hud-btn active"
                onClick={startTracking}
                disabled={status === 'loading'}
              >
                {status === 'loading' ? 'Loading Hand Model...' : 'Enable Webcam Gestures'}
              </button>
            )}
          </div>

          {errorMessage && (
            <div
              className="glass-card"
              role="alert"
              style={{
                maxWidth: 260,
                fontSize: 12,
                color: '#fca5a5',
                borderColor: 'rgba(248, 113, 113, 0.4)',
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Always keep WebcamPip mounted so videoRef exists before startTracking */}
          <div
            className="glass-card"
            style={{
              display: status === 'active' && showPip ? 'flex' : 'none',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <WebcamPip videoRef={videoRef} visible={status === 'active' && showPip} />
            <div style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center' }}>
              {swarmState.handDetected
                ? `Detected: ${activeInfo.subtitle}`
                : 'Show hand to camera (or use mouse)'}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Formation Bar */}
      <div className={`hud-bottom${zenMode ? ' zen-mode' : ''}`}>
        {zenMode ? (
          <button
            type="button"
            className="glass-pill"
            onClick={() => setZenMode(false)}
            title="Click or press Z to show controls"
            aria-label={`Show controls. Current formation: ${activeInfo.title}`}
            style={{ cursor: 'pointer', padding: '6px 14px' }}
          >
            <span className="badge-dot" />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#fef3c7' }}>
              {activeInfo.title}
            </span>
          </button>
        ) : (
          <div className="glass-pill" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', paddingRight: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#fef3c7' }}>
                {activeInfo.title}
              </span>
              <span style={{ fontSize: 11, color: '#94a3b8' }} role="status" aria-live="polite">
                {activeInfo.subtitle} · Keys 1–4 · Z Zen
              </span>
            </div>

            {MODES.map((m) => {
              const info = GESTURE_LABELS[m];
              const isActive = swarmState.mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  className={`hud-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setSwarmMode(m)}
                  title={info.subtitle}
                >
                  [{info.keyHint}] {info.title}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
