// Sound. One small file holds all of it (bake/sounds.py makes it), and nothing plays the same way twice. A browser only allows sound after a tap, and here that's the first hit.
import { SOUNDS } from './sounds.js?v=6';
let ac = null, out = null, buf = null, late = 0, yes = true, asked = null, running = null; try { yes = localStorage.getItem('sound7') !== 'off'; } catch { /* private window */ }

/* mp3 decoders each add a little silence of their own in front. The first crack is loud from its first moment, so that's how to tell how much */
export const load = () => asked ||= fetch('/glass/glass.mp3?v=6').then(r => r.arrayBuffer()).then(b => new OfflineAudioContext(2, 1, 44100).decodeAudioData(b)).then(b => { const x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .08) i++; late = Math.max(0, i / b.sampleRate - SOUNDS.crack0[0]); buf = b; }).catch(() => {});
export function warm() { load(); if (ac || !yes) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A({ latencyHint: 'interactive' }); out = ac.createGain(); out.gain.value = .85; const c = ac.createDynamicsCompressor(); c.threshold.value = -9; c.knee.value = 8; c.ratio.value = 7; c.attack.value = .002; c.release.value = .16; out.connect(c).connect(ac.destination); }
export function wake() { warm(); if (ac && ac.state !== 'running' && yes) ac.resume().catch(() => {}); }
export const hush = () => { if (ac?.state === 'running') ac.suspend().catch(() => {}); }, back = () => { if (ac && yes && ac.state !== 'running') ac.resume().catch(() => {}); };
export const on = () => yes, turn = v => { yes = v; try { localStorage.setItem('sound7', v ? 'on' : 'off'); } catch { /* private window */ } if (v) { wake(); play('bell', { gain: .3 }); } else hush(); };

function play(name, { gain = 1, rate = 1, pan = 0, wait = 0, skip = 0 } = {}) {
  if (!yes || !ac || !buf) return null; const [at, len] = SOUNDS[name]; if (skip > len - .1) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = gain; let last = s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)) * .6; last = last.connect(p); } last.connect(out); s.start(ac.currentTime + wait, at + late + skip, len - skip); return { s, g };
}
const wobble = k => 1 + (Math.random() - .5) * k, step = n => 2 ** (n / 12), stop = () => { if (running) { running.g.gain.setTargetAtTime(0, ac.currentTime, .05); running.s.stop(ac.currentTime + .4); running = null; } };
export const crack = (k, pan) => play(['crack0', 'crack1', 'crack2', 'cut'][k], { gain: .95, rate: k === 3 ? 1 : wobble(.08), pan: pan * .7 });
export const fall = () => play('fall'), melt = k => play('melt', { gain: .8 * k }), thunk = () => play('thunk', { gain: .9 });
/* the fall into the number, from any moment in it, and back up again */
export const pour = at => { stop(); running = play('pour', { gain: .9, skip: Math.max(0, at) }); }, rise = () => { stop(); running = play('rise', { gain: .7 }); };
/* a word has become whole: a chord of wine glasses */
const CHORDS = [[-12, -5, 0, 4, 7, 14], [-8, 0, 4, 11], [-5, 2, 7]];
export function whole(k) { CHORDS[k].forEach((n, i) => play('bell', { gain: (k ? .22 : .30) * wobble(.2), rate: step(n), wait: i * .04, pan: (i / (CHORDS[k].length - 1) - .5) * 1.2 })); }
/* every letter has its own note, and all of them go together */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
export const tink = (i, n, pan, k = 1) => { play('tink', { gain: .55 * k, rate: step(SCALE[i % 12] - 8), pan }); play('crack0', { gain: .16 * k, rate: 1.5 * wobble(.2), pan }); };
export const shatter = pan => play('leave', { gain: .9, rate: wobble(.08), pan });
/* marbles: v is how hard, 0 to 1. Not more of them at once than you could tell apart */
let knocked = 0; const quiet = () => { const t = performance.now(); if (t - knocked < 22) return true; knocked = t; return false; };
export const clink = (v, pan, i) => { if (!quiet()) play('clink', { gain: .06 + .75 * v ** 1.3, rate: step([0, 2, 4, 7, 9][i % 5] - 5) * wobble(.03), pan }); }, thud = (v, pan) => { if (!quiet()) play('thud', { gain: .05 + .7 * v ** 1.2, rate: wobble(.12), pan }); }, tick = (i, pan) => play('clink', { gain: .035, rate: step([0, 2, 4, 7, 9][i % 5] + 5), pan });
