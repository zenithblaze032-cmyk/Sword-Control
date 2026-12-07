import { GestureMode } from '../state/swarmStore';

class QiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  start(): void {
    if (this.enabled) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = 0.25;
    master.connect(ctx.destination);
    this.masterGain = master;

    // 2-second seamless noise buffer for Sword Qi wind
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink/brownish smoothing
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.5;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 2.2;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.08;

    source.connect(filter);
    filter.connect(windGain);
    windGain.connect(master);
    source.start();

    this.noiseSource = source;
    this.filter = filter;
    this.windGain = windGain;
    this.enabled = true;
  }

  stop(): void {
    this.enabled = false;
    try {
      this.noiseSource?.stop();
    } catch {
      // ignore if already stopped
    }
    this.noiseSource?.disconnect();
    this.filter?.disconnect();
    this.windGain?.disconnect();
    this.masterGain?.disconnect();
    this.noiseSource = null;
    this.filter = null;
    this.windGain = null;
    this.masterGain = null;
    this.ctx = null; // allow start() to recreate the AudioContext if needed
  }

  update(avgSpeed: number): void {
    if (!this.enabled || !this.ctx || !this.filter || !this.windGain) return;
    const now = this.ctx.currentTime;
    const norm = Math.min(1, avgSpeed / 18);
    const targetFreq = 260 + norm * 900;
    const targetGain = 0.04 + norm * 0.28;
    this.filter.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.windGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  playTransitionChime(mode: GestureMode): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const baseFreq =
      mode === 'PALM_LOTUS'
        ? 528
        : mode === 'SWORD_FOLLOW'
          ? 660
          : mode === 'FIST_VORTEX'
            ? 396
            : 792;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }
}

export const qiAudio = new QiAudioEngine();
