// All sound is synthesized with the Web Audio API: no audio files, no network.
// Each effect is a short oscillator blip so the game stays fully offline.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(startFreq, endFreq, duration, type, volume) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  gobble() {
    // The turkey's signature two-note gobble.
    this.playTone(420, 180, 0.12, 'square', 0.08);
    setTimeout(() => this.playTone(520, 220, 0.14, 'square', 0.08), 110);
  }

  flap() {
    this.playTone(300, 520, 0.1, 'sine', 0.06);
  }

  cornPickup() {
    this.playTone(660, 990, 0.12, 'sine', 0.1);
  }

  thud() {
    this.playTone(160, 60, 0.22, 'sawtooth', 0.14);
  }

  alarm() {
    this.playTone(880, 880, 0.09, 'square', 0.09);
    setTimeout(() => this.playTone(880, 880, 0.09, 'square', 0.09), 130);
  }

  fanfare() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, index) => {
      setTimeout(() => this.playTone(freq, freq, 0.18, 'triangle', 0.12), index * 130);
    });
  }

  sadTrombone() {
    const notes = [392, 370, 349, 330];
    notes.forEach((freq, index) => {
      setTimeout(() => this.playTone(freq, freq * 0.94, 0.3, 'sawtooth', 0.08), index * 260);
    });
  }
}
