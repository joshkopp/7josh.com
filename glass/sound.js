// Sound. One small file holds all of it (bake/sounds.py makes it), and nothing plays the same way twice. A browser only allows sound after a tap, and here that's the first hit.
import { SOUNDS } from './sounds.js?v=4';
let ac = null, out = null, buf = null, late = 0, yes = true, run = null, asked = null; try { yes = localStorage.getItem('sound7') !== 'off'; } catch { /* private window */ }

/* mp3 decoders each add a little silence of their own in front. The first crack is loud from its first moment, so that's how to tell how much */
export const load = () => asked ||= fetch('/glass/glass.mp3?v=4').then(r => r.arrayBuffer()).then(b => new OfflineAudioContext(2, 1, 44100).decodeAudioData(b)).then(b => { const x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .08) i++; late = Math.max(0, i / b.sampleRate - SOUNDS.crack0[0]); buf = b; }).catch(() => {});
export function warm() { load(); if (ac || !yes) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A({ latencyHint: 'interactive' }); out = ac.createGain(); out.gain.value = .85; const c = ac.createDynamicsCompressor(); c.threshold.value = -9; c.knee.value = 8; c.ratio.value = 7; c.attack.value = .002; c.release.value = .16; out.connect(c).connect(ac.destination); }
export function wake() { warm(); if (ac && ac.state !== 'running' && yes) ac.resume().catch(() => {}); }
export const hush = () => { if (ac?.state === 'running') ac.suspend().catch(() => {}); };
export const back = () => { if (ac && yes && ac.state !== 'running') ac.resume().catch(() => {}); };
export const on = () => yes, turn = v => { yes = v; try { localStorage.setItem('sound7', v ? 'on' : 'off'); } catch { /* private window */ } if (v) { wake(); play('bell', { gain: .3 }); } else hush(); };

function play(name, { gain = 1, rate = 1, pan = 0, wait = 0, loop = false } = {}) {
  if (!yes || !ac || !buf) return null; const [at, len] = SOUNDS[name], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = gain; let last = s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)) * .6; last = last.connect(p); } last.connect(out);
  if (loop) { s.loop = true; s.loopStart = at + late; s.loopEnd = at + late + len; s.start(ac.currentTime, at + late); } else s.start(ac.currentTime + wait, at + late, len); return { s, g };
}
const wobble = k => 1 + (Math.random() - .5) * k, step = n => 2 ** (n / 12);
export const crack = (k, pan) => play(['crack0', 'crack1', 'crack2', 'last'][k], { gain: k === 3 ? 1 : .95, rate: k === 3 ? 1 : wobble(.08), pan: pan * .7 });
export const gather = () => play('gather', { gain: .8 });
export const shatter = pan => play('leave', { gain: .9, rate: wobble(.08), pan });
/* a screen has come together: a chord of wine glasses. The first is the big one, and after that they climb */
const CHORDS = [[-12, -5, 0, 4, 7, 14], [0, 7], [2, 9], [4, 11], [7, 12, 16]];
export function whole(k) { play('tink', { gain: k ? .22 : .5, rate: .8 }); CHORDS[k].forEach((n, i) => play('bell', { gain: (k ? .22 : .30) * wobble(.2), rate: step(n), wait: i * (k ? .045 : .038), pan: (i / (CHORDS[k].length - 1) - .5) * 1.2 })); }
/* every letter has its own note, and all of them go together */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
export const tink = (i, n, pan, k = 1) => { play('tink', { gain: .55 * k, rate: step(SCALE[i % 12] - 8), pan }); play('crack0', { gain: .16 * k, rate: 1.5 * wobble(.2), pan }); };
/* pieces on the move: v is how fast, 0 to 1 */
export function flow(v) { if (!run) { if (v < .03 || ac?.state !== 'running') return; run = play('flow', { gain: 0, loop: true }); if (!run) return; } const t = ac.currentTime; run.g.gain.setTargetAtTime(v * .75, t, .05); run.s.playbackRate.setTargetAtTime(.78 + v * .5, t, .08); if (v < .004 && run.g.gain.value < .004) { run.s.stop(); run = null; } }
