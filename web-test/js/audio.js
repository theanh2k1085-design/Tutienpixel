window.TT = window.TT || {};

TT.audio = {
  ctx: null,
  master: null,
  muted: false,
  noiseBuffer: null,

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },

  tone(freq, dur, type, vol, slideTo, delay) {
    if (!this.ctx || this.muted) return;
    type = type || 'square';
    vol = vol == null ? 0.6 : vol;
    delay = delay || 0;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  },

  noise(dur, vol, filterFreq, delay) {
    if (!this.ctx || this.muted) return;
    vol = vol == null ? 0.5 : vol;
    filterFreq = filterFreq || 1200;
    delay = delay || 0;
    if (!this.noiseBuffer) {
      const len = this.ctx.sampleRate * 0.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  },

  swing() { this.noise(0.08, 0.4, 2400); },
  hit() { this.tone(180, 0.08, 'square', 0.7, 90); },
  crit() { this.tone(320, 0.1, 'square', 0.8, 120); },
  hurt() { this.tone(130, 0.18, 'sawtooth', 0.6, 55); },
  pickup() { this.tone(660, 0.06, 'square', 0.35, 990); },
  stone() { this.tone(880, 0.05, 'square', 0.3, 1320); },
  shoot() { this.tone(520, 0.08, 'square', 0.35, 240); },
  explosion() { this.noise(0.28, 0.7, 500); },
  lightning() { this.noise(0.2, 0.8, 3200); this.tone(90, 0.22, 'sawtooth', 0.5, 40); },
  dash() { this.noise(0.1, 0.35, 1600); },
  shield() { this.tone(300, 0.25, 'sine', 0.5, 620); },
  ui() { this.tone(440, 0.05, 'square', 0.25); },
  deny() { this.tone(160, 0.1, 'square', 0.3, 120); },
  levelup() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this.tone(f, 0.22, 'square', 0.45, null, i * 0.1));
  },
};
