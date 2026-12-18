export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.delay = null;
    this.isPlaying = false;
    this.mood = "piano";
    this.step = 0;
    this.timer = null;

    // Romantic D Major / B Minor emotional progression
    this.melody = [
      293.66, 369.99, 440.0, 587.33, 554.37, 440.0, 369.99, 329.63,
      246.94, 369.99, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0,
      196.0,  293.66, 392.0,  493.88, 587.33, 493.88, 440.0,  369.99,
      220.0,  329.63, 440.0,  554.37, 659.25, 554.37, 440.0,  369.99
    ];
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.24;

    // Warm shimmer stereo echo
    this.delay = this.ctx.createDelay(1.2);
    this.delay.delayTime.value = 0.42;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.36;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2100;

    this.master.connect(this.ctx.destination);
    this.master.connect(this.delay);
    this.delay.connect(filter);
    filter.connect(fb);
    fb.connect(this.delay);
    filter.connect(this.ctx.destination);
  }

  setMood(mood) {
    this.mood = mood || "piano";
  }

  toggle() {
    this.init();
    if (this.ctx.state === "suspended") this.ctx.resume();
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start() {
    this.init();
    if (this.ctx.state === "suspended") this.ctx.resume();
    if (this.isPlaying) return;
    this.isPlaying = true;

    const tick = () => {
      if (!this.isPlaying) return;
      const freq = this.melody[this.step % this.melody.length];
      this.playNote(freq, this.step % 8 === 0);
      this.step++;
      const interval = this.mood === "lofi" ? 880 : this.mood === "harp" ? 560 : 690;
      this.timer = setTimeout(tick, interval);
    };
    tick();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) clearTimeout(this.timer);
  }

  playNote(freq, isBassAnchor = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    if (this.mood === "harp") {
      osc.type = "triangle";
      osc2.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
    } else if (this.mood === "lofi") {
      osc.type = "sine";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(freq * 0.5, now);
      osc2.frequency.setValueAtTime(freq * 1.002, now);
    } else {
      osc.type = "sine";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2.001, now);
    }

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.22;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(isBassAnchor ? 0.32 : 0.22, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + (this.mood === "lofi" ? 3.2 : 2.3));

    osc.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    env.connect(this.master);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 3.4);
    osc2.stop(now + 3.4);

    // Subtle warm bass pad on downbeats
    if (isBassAnchor) {
      const pad = this.ctx.createOscillator();
      const padEnv = this.ctx.createGain();
      pad.type = "sine";
      pad.frequency.setValueAtTime(freq * 0.5, now);
      padEnv.gain.setValueAtTime(0.0001, now);
      padEnv.gain.linearRampToValueAtTime(0.14, now + 0.6);
      padEnv.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
      pad.connect(padEnv);
      padEnv.connect(this.master);
      pad.start(now);
      pad.stop(now + 4.4);
    }
  }

  playChime() {
    if (!this.isPlaying || !this.ctx) return;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playNote(f, false), idx * 90);
    });
  }
}
