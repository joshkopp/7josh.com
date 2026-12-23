// What it sounds like from where the camera is. All of it is made out of the motor speeds the physics works out, so there's nothing to download.
import { dot, sub, len, clamp } from './geom.js';

const AIR = 343; // m/s, how fast sound travels
// Three blades hit the air three times a turn, so that's the loudest note. The rest is what makes it a whine instead of a beep
const BLADES = [0, 0.10, 0.04, 1, 0.05, 0.04, 0.52, 0.03, 0.03, 0.30, 0.02, 0.02, 0.17, 0, 0.05, 0.10, 0, 0, 0.06, 0, 0, 0.04];

export class Sound {
  // A: where the sound goes, an AudioContext. n: how many drones can be heard at once
  constructor(A, n = 3) {
    this.A = A; this.all = A.createGain(); this.all.gain.value = 0; const squash = A.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 5; squash.attack.value = 0.004; squash.release.value = 0.16; this.all.connect(squash); squash.connect(A.destination);
    const im = Float32Array.from(BLADES, (x, i) => x * Math.sin(i * 2.4)), re = Float32Array.from(BLADES, (x, i) => x * Math.cos(i * 2.4)), wave = A.createPeriodicWave(re, im);
    const hiss = (this.hiss = A.createBuffer(1, A.sampleRate * 2, A.sampleRate)), d = hiss.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    this.drones = Array.from({ length: n }, () => {
      const out = A.createGain(), far = A.createBiquadFilter(), side = A.createStereoPanner(), wash = A.createGain(), band = A.createBiquadFilter(), noise = A.createBufferSource(); out.gain.value = 0; far.type = 'lowpass'; far.frequency.value = 4000; far.Q.value = 0.4; band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.7; wash.gain.value = 0;
      noise.buffer = hiss; noise.loop = true; noise.connect(band); band.connect(wash); wash.connect(far); noise.start(); const spin = [0, 1, 2, 3].map(() => { const o = A.createOscillator(), g = A.createGain(); o.setPeriodicWave(wave); o.frequency.value = 230; g.gain.value = 0.25; o.connect(g); g.connect(far); o.start(); return o; }); far.connect(out); out.connect(side); side.connect(this.all); return { out, far, side, wash, band, spin };
    });
    const air = (this.air = { out: A.createGain(), band: A.createBiquadFilter(), noise: A.createBufferSource() }); air.out.gain.value = 0; air.band.type = 'bandpass'; air.band.Q.value = 0.5; air.band.frequency.value = 400; air.noise.buffer = hiss; air.noise.loop = true; air.noise.connect(air.band); air.band.connect(air.out); air.out.connect(this.all); air.noise.start();
  }
  on(yes, t = this.A.currentTime) { this.all.gain.setTargetAtTime(yes ? 0.7 : 0, t, yes ? 0.15 : 0.05); }
  // list: the drones, loudest matter first: { p, v, motors (rad/s), on }. C: the camera. move: how fast that goes, m/s. rate: how fast time runs
  play(list, C, move, rate, t = this.A.currentTime) {
    const slow = rate ** 0.8, to = (p, v, s = 0.035) => p.setTargetAtTime(v, t, s);
    this.drones.forEach((D, i) => {
      const b = list[i]; if (!b || !b.on) return to(D.out.gain, 0, 0.03); const e = sub(b.p, C.eye), d = Math.max(0.6, len(e)), away = dot(sub(b.v, move), e) / d, bend = slow * clamp(AIR / (AIR + away), 0.6, 1.7), work = b.motors.reduce((a, w) => a + Math.max(0, w), 0) / 4 / 4290; // work: 1 is flat out
      b.motors.forEach((w, k) => to(D.spin[k].frequency, clamp((Math.max(60, w) / 6.283) * bend, 8, 1400))); to(D.out.gain, clamp(2.1 / (1 + d * 0.75), 0, 0.85) * (0.25 + 0.75 * work)); to(D.far.frequency, clamp((900 + 4300 * work) / (1 + d / 45), 500, 7000) * (0.4 + 0.6 * slow)); to(D.wash.gain, 0.11 * work); to(D.band.frequency, 1500 * bend); to(D.side.pan, clamp((dot(e, C.R) / d) * 0.8, -0.8, 0.8));
    });
    const s = len(move); to(this.air.out.gain, 0.07 * clamp(s / 50, 0, 1.4) ** 2 * slow, 0.08); to(this.air.band.frequency, (180 + 9 * s) * slow, 0.08);
  }
  // a puff of air: loud, over how long, from which note to which
  puff(loud, secs, from, to, t, Q = 0.9) { const { A } = this, n = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); n.buffer = this.hiss; b.type = 'bandpass'; b.Q.value = Q; b.frequency.setValueAtTime(from, t); b.frequency.exponentialRampToValueAtTime(to, t + secs); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + secs * 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + secs); n.connect(b); b.connect(g); g.connect(this.all); n.start(t, 0.37); n.stop(t + secs + 0.05); }
  thump(loud, secs, from, to, t) { const { A } = this, o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + secs); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + secs); o.connect(g); g.connect(this.all); o.start(t); o.stop(t + secs + 0.05); }
  // somebody got it: the net leaves its tube, closes, and then the parachute opens. All of that in slow motion
  caught(t = this.A.currentTime) { this.thump(0.9, 0.22, 170, 48, t); this.puff(0.8, 0.30, 3200, 500, t); this.puff(0.5, 0.20, 1400, 700, t + 0.42, 1.6); this.puff(0.7, 0.55, 420, 130, t + 1.35, 0.7); }
}
