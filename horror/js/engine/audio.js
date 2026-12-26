/* every sound here is synthesised in the browser. no samples. */
import { G, clamp } from './core.js';

const SR = 32000, R = Math.random, PI2 = Math.PI * 2;
export const A = { ctx: null, on: true, vol: .9, bufs: new Map(), loops: new Set(), space: '', heartRate: 0 };
let master, comp, dry, wet, conv, uiBus, bed, talk, talkW, tens, heartT = 0, evs = [], amb = [], stillT = 0;

/* ---------- small DSP kit ---------- */
const nz = () => R() * 2 - 1;
function bq(type, f, q = .7) { let a0, a1, a2, b0, b1, b2, x1 = 0, x2 = 0, y1 = 0, y2 = 0; const set = (f, q) => { const w = PI2 * Math.min(f, SR * .47) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); a0 = 1 + al; a1 = -2 * c / a0; a2 = (1 - al) / a0; if (type === 'lp') { b1 = (1 - c) / a0; b0 = b2 = b1 / 2; } else if (type === 'hp') { b1 = -(1 + c) / a0; b0 = b2 = -b1 / 2; } else { b0 = al / a0; b1 = 0; b2 = -b0; } }; set(f, q); const fn = x => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; fn.set = set; return fn; }
const lp = (f, q) => bq('lp', f, q), hp = (f, q) => bq('hp', f, q), bp = (f, q) => bq('bp', f, q);
const ad = (t, a, d) => t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d);
const mk = (dur, fn, norm = .9) => { const n = Math.floor(dur * SR), b = new Float32Array(n); let m = 0; for (let i = 0; i < n; i++) { const v = fn(i / SR, i); b[i] = v; const a = Math.abs(v); if (a > m) m = a; } const k = norm / (m || 1), f = Math.min(n, SR * .012); for (let i = 0; i < n; i++) b[i] *= k * (i > n - f ? (n - i) / f : 1); return b; };
const loop = (dur, fn, norm = .6) => { const x = .6, raw = mk(dur + x, fn, norm), n = Math.floor(dur * SR), f = Math.floor(x * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) { o[i] = i < f ? raw[i] * Math.sqrt(i / f) + (raw[n + i] || 0) * Math.sqrt(1 - i / f) : raw[i]; } return o; };
const partials = (list, dur, extra) => mk(dur, t => { let s = 0; for (const [f, a, d] of list) s += Math.sin(PI2 * f * t) * a * Math.exp(-t / d); return s * Math.min(1, t * 900) + (extra ? extra(t) : 0); });
const grains = (dur, rate, body, env) => { const g = []; for (let i = 0; i < dur * rate; i++) g.push([R() * dur, .3 + R() * .7, .002 + R() * .01]); const f = body(); return mk(dur, t => { let s = 0; for (const [a, k, d] of g) if (t > a && t < a + d * 6) s += nz() * k * Math.exp(-(t - a) / d); return f(s) * env(t); }); };

const DEF = {
  step_wood: () => { const a = bp(130 + R() * 60, 4), b = bp(420 + R() * 200, 6), l = lp(900); return mk(.2, t => a(nz()) * ad(t, .002, .035) * 6 + b(nz()) * ad(t - .008, .002, .02) * 1.5 + l(nz()) * ad(t, .001, .008) * .5, .8); },
  step_tile: () => { const a = bp(1100 + R() * 500, 5), b = lp(240); return mk(.18, t => a(nz()) * ad(t, .001, .012) * 2.2 + b(nz()) * ad(t, .002, .03) * 2 + a(nz()) * ad(t - .05, .001, .01) * .7, .7); },
  step_carpet: () => { const a = lp(260), b = bp(700, 1); return mk(.2, t => a(nz()) * ad(t, .006, .04) * 3 + b(nz()) * ad(t, .01, .03) * .25, .55); },
  step_dirt: () => { const l = lp(300); const g = grains(.24, 150, () => bp(1500 + R() * 600, .8), t => ad(t, .01, .06)); return mk(.24, (t, i) => g[i] * .6 + l(nz()) * ad(t, .003, .03) * 1.2, .7); },
  step_snow: () => { const l = lp(420), g = grains(.32, 260, () => bp(2100, .7), t => ad(t, .03, .08)); return mk(.32, (t, i) => g[i] * .8 + l(nz()) * ad(t, .02, .06), .7); },
  step_water: () => { const a = bp(700, 1.2), b = bp(1900, 1); return mk(.42, t => { a.set(900 - t * 1100, 1.2); return a(nz()) * ad(t, .02, .09) * 2 + b(nz()) * ad(t - .04, .02, .06) + Math.sin(PI2 * (420 + t * 900) * t) * ad(t - .1, .01, .03) * .25; }, .7); },
  step_metal: () => { const f = 210 + R() * 90, l = lp(500); return mk(.4, t => (Math.sin(PI2 * f * t) * .5 + Math.sin(PI2 * f * 2.76 * t) * .4 + Math.sin(PI2 * f * 5.4 * t) * .25) * Math.exp(-t / .08) + l(nz()) * ad(t, .001, .02) * 2, .65); },
  step_leaf: () => grains(.4, 240, () => bp(3600, .6), t => ad(t, .05, .1)),
  creak: () => { let ph = 0; const f1 = bp(520 + R() * 200, 9), f2 = bp(1150 + R() * 300, 9), f3 = bp(2300, 8), du = .9 + R() * .5, b = 24 + R() * 16; return mk(du, t => { const u = t / du, r = b + 46 * Math.sin(u * 3.1) + 9 * Math.sin(t * 21); ph += r / SR; let x = 0; if (ph > 1) { ph -= 1; x = 1 + R() * .4; } return (f1(x) + f2(x) * .8 + f3(x) * .4) * Math.sin(u * Math.PI) ** .6; }, .6); },
  thud: () => { const l = lp(170), b = bp(380, 3); return mk(.6, t => l(nz()) * ad(t, .002, .07) * 5 + b(nz()) * ad(t - .012, .002, .03) + Math.sin(PI2 * 58 * t) * ad(t, .004, .13) * .9, .95); },
  slam: () => { const l = lp(420), b = bp(900, 2), h = hp(2500); return mk(1.1, t => l(nz()) * ad(t, .001, .09) * 3 + b(nz()) * ad(t, .001, .03) + h(nz()) * ad(t, .001, .008) * .4 + Math.sin(PI2 * 47 * t) * ad(t, .003, .22) * 1.2, .98); },
  latch: () => { const a = bp(2100, 6), b = bp(900, 5); return mk(.16, t => a(nz()) * ad(t, .001, .008) + b(nz()) * ad(t - .045, .001, .014) * 1.6, .5); },
  locked: () => { const a = bp(1300, 5), b = bp(420, 4); return mk(.5, t => { let s = 0; for (const k of [0, .09, .19, .3]) s += a(nz()) * ad(t - k, .001, .012) + b(nz()) * ad(t - k, .001, .025) * 1.5; return s; }, .6); },
  pickup: () => partials([[620, .5, .09], [930, .4, .13], [1860, .18, .06]], .4, t => nz() * ad(t, .001, .008) * .3),
  good: () => mk(1.5, t => { let s = 0; [392, 493.9, 587.3, 784].forEach((f, i) => { const u = t - i * .085; if (u > 0) s += (Math.sin(PI2 * f * u) + .35 * Math.sin(PI2 * f * 2.01 * u)) * Math.exp(-u / .4) * .4; }); return s; }, .6),
  bad: () => mk(1.1, t => { let s = 0; [196, 185, 138.6].forEach((f, i) => { const u = t - i * .06; if (u > 0) s += ((f * u) % 1 - .5) * Math.exp(-u / .3); }); return s; }, .5),
  strike: () => { const h = hp(2600), w = bp(900, .8), l = lp(700); return mk(1.7, t => h(nz()) * (t < .16 ? (.5 + .5 * Math.sin(t * 260)) * Math.min(1, t * 30) : Math.exp(-(t - .16) / .03)) * .7 + w(nz()) * ad(t - .15, .05, .22) * 2.6 + l(nz()) * ad(t - .17, .08, .5) * 1.4 + (R() < .0014 && t > .3 ? nz() * 1.1 * Math.exp(-t) : 0), .85); },
  puff: () => { const w = bp(600, .7); return mk(.7, t => w(nz()) * ad(t, .03, .16), .6); },
  heart: () => mk(.62, t => { const k = (u, f, d) => u < 0 ? 0 : Math.sin(PI2 * (f - u * 60) * u) * ad(u, .008, d); return k(t, 62, .07) + k(t - .2, 54, .09) * .75; }, .95),
  breath: () => { const a = bp(900, 1.1), b = bp(2300, 1.4); return mk(2.6, t => { const i = t < 1.1 ? Math.sin(t / 1.1 * Math.PI) ** 1.5 : t < 1.3 ? 0 : Math.sin((t - 1.3) / 1.3 * Math.PI) ** 1.3; a.set(t < 1.1 ? 1300 : 780, 1.1); return (a(nz()) + b(nz()) * .35) * i; }, .5); },
  sting: () => { const fs = [311, 329.6, 349.2, 370, 466, 493.9, 622, 659], ph = fs.map(() => R()), l = lp(4200), h = hp(1800); return mk(2.8, t => { let s = 0; fs.forEach((f, i) => { ph[i] = (ph[i] + f * (1 + .05 * Math.exp(-t * 5) + .006 * Math.sin(t * 34 + i)) / SR) % 1; s += ph[i] - .5; }); return l(s) * .5 * ad(t, .006, .7) + h(nz()) * ad(t, .002, .12) * .7 + Math.sin(PI2 * (52 - t * 8) * t) * ad(t, .003, .5) * 2.2; }, .98); },
  hit: () => { const l = lp(300); return mk(1.6, t => Math.sin(PI2 * (70 * Math.exp(-t * 3) + 28) * t) * ad(t, .003, .45) * 1.4 + l(nz()) * ad(t, .002, .09) * 2, .98); },
  growl: () => { const f1 = bp(330, 3), f2 = bp(760, 4), f3 = bp(1500, 4); let p = 0, q = 0; return mk(1.9, t => { const f = 52 + 14 * Math.sin(t * 5) + nz() * 9; p = (p + f / SR) % 1; q = (q + f * 1.51 / SR) % 1; const x = (p - .5) + (q - .5) * .7 + nz() * .28, a = .55 + .45 * Math.sin(PI2 * 27 * t + Math.sin(t * 9) * 3); return (f1(x) * 1.4 + f2(x) + f3(x) * .5) * a * Math.sin(Math.min(1, t / 1.9) * Math.PI) ** .5; }, .9); },
  shriek: () => { let p = 0, q = 0; const b = bp(2300, 1.2); return mk(1.5, t => { const f = 880 + 700 * Math.sin(Math.min(1, t * 1.4) * 2.6) + 120 * Math.sin(t * 61); p = (p + f / SR) % 1; q = (q + f * 1.414 / SR) % 1; return (b((p - .5) + (q - .5) + nz() * .7) * 1.6) * ad(t, .02, .45); }, .9); },
  whisper: () => { const a = bp(1200, 2.4), b = bp(2700, 2.5), c = bp(5200, 1.6); let n = 0, v = .5, w = .5; return mk(2.4, t => { if (t > n) { n = t + .07 + R() * .16; v = R(); w = R() < .22 ? 0 : .4 + R() * .6; a.set(600 + v * 1300, 3); b.set(1700 + R() * 1500, 3); } return (a(nz()) + b(nz()) * .8 + c(nz()) * .3) * w * Math.sin(t / 2.4 * Math.PI); }, .5); },
  knock: () => { const a = bp(260, 5), b = bp(680, 5); return mk(.9, t => { let s = 0; for (const k of [0, .24, .47]) s += a(nz()) * ad(t - k, .001, .03) * 4 + b(nz()) * ad(t - k, .001, .014) * 1.4; return s; }, .85); },
  glass: () => { const P = Array.from({ length: 26 }, () => [1800 + R() * 6500, R() * .22, .02 + R() * .16]); const h = hp(3000); return mk(.9, t => { let s = h(nz()) * ad(t, .001, .03) * 1.4; for (const [f, o, d] of P) if (t > o) s += Math.sin(PI2 * f * (t - o)) * Math.exp(-(t - o) / d) * .3; return s; }, .8); },
  drip: () => { const f = 700 + R() * 600; return mk(.3, t => Math.sin(PI2 * (f + t * 3800) * t) * ad(t, .002, .035), .4); },
  splash: () => { const a = bp(900, .7), l = lp(300); return mk(1.3, t => { a.set(1500 * Math.exp(-t * 1.6) + 300, .7); return a(nz()) * ad(t, .015, .28) * 2 + l(nz()) * ad(t, .01, .12) * 2; }, .9); },
  groan: () => { let p = 0; const a = bp(140, 8), b = bp(233, 9), c = bp(410, 10); return mk(3.4, t => { const f = 31 + 9 * Math.sin(t * 1.7) + 5 * Math.sin(t * 4.1); p += f / SR; let x = 0; if (p > 1) { p -= 1; x = 1; } return (a(x) * 1.5 + b(x) + c(x) * .5) * Math.sin(t / 3.4 * Math.PI); }, .7); },
  bell: () => partials([[220, .5, 2.2], [440, .7, 1.6], [523, .5, 1.3], [660, .35, 1], [880, .4, .8], [1188, .25, .5], [1760, .14, .3]], 4),
  ding: () => partials([[2093, .8, .7], [4186, .35, .35], [5588, .16, .2], [1046, .15, .4]], 1.6, t => nz() * ad(t, .0005, .004) * .5),
  buzz: () => mk(.7, t => (((t * 118) % 1) < .5 ? 1 : -1) * .5 + (((t * 236.500) % 1) - .5) * .4, .4),
  beep: () => mk(.14, t => Math.sin(PI2 * 1180 * t) * Math.min(1, (0.14 - t) * 60), .35),
  boop: () => mk(.2, t => Math.sin(PI2 * 560 * t) * ad(t, .004, .07), .4),
  click: () => { const a = bp(2600, 3); return mk(.05, t => a(nz()) * ad(t, .0005, .006), .4); },
  stamp: () => { const l = lp(500), b = bp(1500, 2); return mk(.25, t => l(nz()) * ad(t, .001, .025) * 3 + b(nz()) * ad(t, .001, .01), .85); },
  paper: () => { const h = bp(4200, .7); let n = 0, k = 1; return mk(.5, t => { if (t > n) { n = t + .01 + R() * .05; k = R(); } return h(nz()) * k * Math.sin(t / .5 * Math.PI); }, .4); },
  foghorn: () => { let p = 0, q = 0; const l = lp(420, 1); return mk(4.4, t => { const f = 98 * (1 - .06 * Math.max(0, t - 3.4)); p = (p + f / SR) % 1; q = (q + f * 1.496 / SR) % 1; const e = t < .3 ? t / .3 : t > 3.5 ? Math.max(0, 1 - (t - 3.5) / .8) : 1; return l((p - .5) * 1.2 + (q - .5) * .8) * e; }, .98); },
  chirp: () => { const n = 2 + (R() * 4 | 0), b = 3000 + R() * 900; const S = Array.from({ length: n }, (_, i) => [i * (.085 + R() * .05), b + R() * 1100, nz() * 14000]); return mk(.8, t => { let s = 0; for (const [o, f, g] of S) { const u = t - o; if (u > 0 && u < .09) s += Math.sin(PI2 * (f + g * u + 260 * Math.sin(u * 190)) * u) * Math.sin(u / .09 * Math.PI); } return s; }, .5); },
  flap: () => { const l = bp(500, .8); return mk(.7, t => l(nz()) * Math.max(0, Math.sin(t * 62)) ** 3 * ad(t, .02, .3), .6); },
  caw: () => { let p = 0; const a = bp(1100, 3), b = bp(2100, 4); return mk(.5, t => { const f = 480 - t * 260 + nz() * 60; p = (p + f / SR) % 1; const x = p - .5 + nz() * .4; return (a(x) + b(x) * .7) * ad(t, .02, .16); }, .6); },
  ring: () => mk(2, t => { const on = t < .9 || (t > 1.15 && t < 1.95); const h = (t * 24) % 1; return on ? (Math.sin(PI2 * 1420 * t) + .7 * Math.sin(PI2 * 1905 * t) + .35 * Math.sin(PI2 * 3110 * t)) * Math.exp(-h * 2.4) : 0; }, .5),
  static1: () => { const b = bp(1800, .6); let k = 1; return mk(1, t => { if (R() < .002) k = R(); return b(nz()) * k + (R() < .002 ? nz() * 2 : 0); }, .45); },
  tune: () => { const b = bp(1500, .8); return mk(.9, t => b(nz()) * .7 + Math.sin(PI2 * (400 + 1800 * Math.abs(Math.sin(t * 7))) * t) * .3 * Math.sin(t / .9 * Math.PI), .4); },
  ping: () => partials([[1046, 1, 1.1], [1049, .5, 1.3], [2093, .12, .4]], 3),
  bubbles: () => { const S = Array.from({ length: 14 }, () => [R() * 1.1, 260 + R() * 700, .02 + R() * .05]); return mk(1.4, t => { let s = 0; for (const [o, f, d] of S) { const u = t - o; if (u > 0 && u < .2) s += Math.sin(PI2 * (f + u * 1700) * u) * Math.exp(-u / d); } return s; }, .5); },
  swing: () => { const b = bp(700, 1); return mk(.4, t => { b.set(400 + 1400 * Math.sin(t / .4 * Math.PI), 1.2); return b(nz()) * Math.sin(t / .4 * Math.PI) ** 2; }, .5); },
  shutter: () => { const a = bp(1500, 1), l = lp(400); return mk(.9, t => (a(nz()) * (((t * 34) % 1) < .35 ? 1 : .2) + l(nz()) * .6) * (t < .7 ? .6 + t : 1.8 * Math.exp(-(t - .7) / .05)), .75); },
  cash: () => { const b = bp(3000, 2); return mk(.9, t => b(nz()) * ad(t, .001, .02) + (t > .08 ? (Math.sin(PI2 * 1975 * t) + .6 * Math.sin(PI2 * 2637 * t)) * Math.exp(-(t - .08) / .25) * .4 : 0), .55); },
  zip: () => { const b = bp(2400, 2); return mk(.4, t => b(nz()) * (((t * 110) % 1) < .5 ? 1 : .3) * Math.sin(t / .4 * Math.PI), .4); },
  chalk: () => { const h = bp(3300, 3); return mk(.5, t => h(nz()) * (.5 + .5 * Math.sin(t * 170)) * Math.sin(t / .5 * Math.PI), .4); },
  thunder: () => { const l = lp(130), m = lp(500); let k = 1; return mk(5, t => { if (R() < .0004) k = .6 + R() * .8; return l(nz()) * 5 * k * ad(t, .06, 1.5) + m(nz()) * ad(t, .004, .14) * 1.2; }, .95); },
  rope: () => { let p = 0; const a = bp(300, 6), b = bp(700, 7); return mk(1, t => { p += (14 + 10 * Math.sin(t * 3)) / SR; let x = 0; if (p > 1) { p -= 1; x = 1; } return (a(x) + b(x) * .5) * Math.sin(t * Math.PI); }, .5); },
  boom: () => { const l = lp(90), m = lp(900); return mk(3.6, t => l(nz()) * 7 * ad(t, .004, .8) + m(nz()) * ad(t, .001, .2) * 1.4 + Math.sin(PI2 * (44 - t * 5) * t) * ad(t, .003, .7) * 2, .99); },
  horn: () => { let p = [0, 0, 0]; const l = lp(1900); return mk(1.8, t => { let s = 0;[311, 370, 466].forEach((f, i) => { p[i] = (p[i] + f / SR) % 1; s += p[i] - .5; }); return l(s) * Math.min(1, t * 14) * (t > 1.5 ? Math.max(0, 1 - (t - 1.5) / .3) : 1); }, .8); },
  chew: () => grains(.5, 90, () => bp(900, 1), t => Math.max(0, Math.sin(t * 25)) ** .5),
  music: () => { const seq = [659, 622, 659, 622, 659, 494, 587, 523, 440, 0, 262, 330, 440, 494, 0, 330, 415, 494, 523]; const st = .3; return mk(seq.length * st + 1.4, t => { let s = 0; for (let i = 0; i < seq.length; i++) { const u = t - i * st * (1 + i * .006); if (u > 0 && u < 1.6 && seq[i]) { const f = seq[i] * 2; s += (Math.sin(PI2 * f * u) + .4 * Math.sin(PI2 * f * 3.01 * u) * Math.exp(-u * 9) + .2 * Math.sin(PI2 * f * 5.43 * u) * Math.exp(-u * 16)) * Math.exp(-u / .34); } } return s; }, .5); },
  /* loops */
  L_wind: () => { const a = bp(420, 1.2), b = bp(900, 3); return loop(9, t => { const g = .55 + .3 * Math.sin(t * .7) + .15 * Math.sin(t * 1.9 + 1); a.set(260 + 330 * g, 1.1); b.set(650 + 600 * g, 5); return a(nz()) * g * 1.6 + b(nz()) * g * g * .7; }); },
  L_rain: () => { const a = bp(2600, .4), l = lp(600); return loop(6, () => a(nz()) * .8 + l(nz()) * .5 + (R() < .004 ? nz() * 1.6 : 0)); },
  L_hum: () => loop(5, t => Math.sin(PI2 * 60 * t) + .5 * Math.sin(PI2 * 120 * t) + .28 * Math.sin(PI2 * 180 * t) + .12 * Math.sin(PI2 * 420 * t) + nz() * .03, .4),
  L_room: () => { const l = lp(220), b = bp(90, 2); return loop(8, t => l(nz()) * (1 + .2 * Math.sin(t)) + b(nz()) * 2.5, .5); },
  L_fire: () => { const l = lp(420); let c = 0; const h = bp(2600, 1); return loop(7, () => { if (R() < .0009) c = 1.4 + R(); c *= .994; return l(nz()) * 1.1 + h(nz()) * c * 1.4; }, .6); },
  L_water: () => { const a = bp(420, .8), b = bp(1300, 1.5); return loop(8, t => a(nz()) * (.6 + .4 * Math.sin(t * 1.1)) + b(nz()) * .25 * (.5 + .5 * Math.sin(t * 2.3 + 1)), .5); },
  L_sea: () => { const a = lp(700), b = hp(1500); return loop(11, t => { const w = Math.max(0, Math.sin(t * .57)) ** 2; return a(nz()) * (.45 + w) + b(nz()) * w * w * .3; }, .7); },
  L_under: () => { const l = lp(160); return loop(9, t => l(nz()) * 3 * (1 + .3 * Math.sin(t * .8)) + Math.sin(PI2 * 38 * t) * .2 + (R() < .00025 ? .8 : 0), .6); },
  L_train: () => { const l = lp(260), b = bp(1500, 1.4), c = bp(300, 3); return loop(4.8, t => { const u = t % 1.2, k = ad(u, .002, .035) + ad(u - .17, .002, .035); return l(nz()) * 1.6 + b(nz()) * k * .7 + c(nz()) * k * 3; }, .7); },
  L_engine: () => { let p = 0; const l = lp(320); return loop(4, t => { p = (p + 46 / SR) % 1; const x = (p < .35 ? 1 : -.5) + nz() * .3; return l(x) * (1 + .1 * Math.sin(PI2 * 11.5 * t)); }, .6); },
  L_sizzle: () => { const h = hp(3200), b = bp(5200, 1); return loop(5, () => h(nz()) * .5 + (R() < .006 ? b(nz()) * 8 : 0), .5); },
  L_static: () => { const b = bp(2200, .5); return loop(5, () => b(nz()) + (R() < .0015 ? nz() * 2 : 0), .5); },
  L_corn: () => { const h = bp(3000, .6); let k = .3, w = .3; return loop(8, () => { if (R() < .00016) w = .15 + R() * .85; k += (w - k) * .0003; return h(nz()) * k; }, .5); },
  L_crickets: () => loop(6, t => { const a = Math.max(0, Math.sin(PI2 * 17 * t)) * ((t % 1.5) < .75 ? 1 : 0), b = Math.max(0, Math.sin(PI2 * 23 * t + 1)) * (((t + .6) % 2) < .8 ? 1 : 0); return Math.sin(PI2 * 4300 * t) * a + Math.sin(PI2 * 4900 * t) * b * .6; }, .22),
  L_crowd: () => { const f = Array.from({ length: 7 }, () => ({ b: bp(500 + R() * 900, 3), n: 0, k: 0, w: 0, p: 0, f: 100 + R() * 120 })); return loop(9, t => { let s = 0; for (const v of f) { if (t > v.n) { v.n = t + .08 + R() * .2; v.w = R() < .4 ? 0 : R(); v.b.set(400 + R() * 1200, 3); } v.k += (v.w - v.k) * .004; v.p = (v.p + v.f / SR) % 1; s += v.b(v.p - .5 + nz() * .1) * v.k; } return s; }, .35); },
  L_belt: () => { const l = lp(300), b = bp(1100, 3); return loop(4, t => l(nz()) + b(nz()) * (((t * 5) % 1) < .12 ? 1.2 : .1) + Math.sin(PI2 * 98 * t) * .2, .4); },
  L_clock: () => { const b = bp(2300, 5), c = bp(1700, 5); return loop(4, t => { const u = t % 1; return b(nz()) * ad(u, .0005, .006) * 3 + c(nz()) * ad(u - .5, .0005, .008) * 2; }, .5); },
  L_mach: () => { const l = lp(200), b = bp(600, 2); return loop(4, t => { const u = t % .5; return l(nz()) + Math.sin(PI2 * 49 * t) * .4 + b(nz()) * ad(u, .01, .05) * .8; }, .5); },
  L_shake: () => { const h = bp(2800, .7); return loop(3, t => h(nz()) * (.4 + .6 * Math.max(0, Math.sin(t * 31 + Math.sin(t * 7) * 3))), .7); }
};
const VAR = { step_wood: 4, step_tile: 4, step_carpet: 3, step_dirt: 4, step_snow: 4, step_water: 3, step_metal: 3, step_leaf: 3, creak: 3, drip: 4, chirp: 6, caw: 2, whisper: 2, breath: 1, groan: 2 };
function buf(name) {
  const n = VAR[name] || 1, v = n > 1 ? Math.floor(R() * n) : 0, k = name + v; let b = A.bufs.get(k); if (b) return b; const d = DEF[name]; if (!d) { console.warn('no sound', name); return null; }
  const s = d(); b = A.ctx.createBuffer(1, s.length, SR); b.copyToChannel(s, 0); A.bufs.set(k, b); return b;
}
/* make the slow ones before the game needs them */
export async function warm(names) { if (!A.ctx) return; for (const n of names) { for (let i = 0; i < (VAR[n] || 1); i++) if (!A.bufs.has(n + i) && DEF[n]) { const s = DEF[n](), b = A.ctx.createBuffer(1, s.length, SR); b.copyToChannel(s, 0); A.bufs.set(n + i, b); } await new Promise(r => setTimeout(r)); } }

/* ---------- graph ---------- */
export function unlock() {
  if (!A.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } A.ctx = new C({ latencyHint: 'interactive' }); const c = A.ctx;
    master = c.createGain(); master.gain.value = A.on ? A.vol : 0; comp = c.createDynamicsCompressor(); comp.threshold.value = -15; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2; master.connect(comp); comp.connect(c.destination);
    dry = c.createGain(); dry.connect(master); wet = c.createGain(); wet.gain.value = .35; conv = c.createConvolver(); wet.connect(conv); conv.connect(master); uiBus = c.createGain(); uiBus.connect(master); space('room');
    /* the background gets its own fader, so it can drop out from under you. so do other people */ bed = c.createGain(); bed.connect(dry); { const w = c.createGain(); w.gain.value = .3; bed.connect(w); w.connect(wet); } talk = c.createGain(); talk.connect(master); talkW = c.createGain(); talkW.gain.value = .5; talkW.connect(wet);
    /* tension: a low drone that is always there and a sour chord that comes in with it */
    tens = { lo: c.createGain(), hi: c.createGain(), f: c.createBiquadFilter() }; tens.lo.gain.value = 0; tens.hi.gain.value = 0; tens.f.type = 'lowpass'; tens.f.frequency.value = 700; tens.lo.connect(master); tens.hi.connect(tens.f); tens.f.connect(master);
    const l1 = c.createBiquadFilter(); l1.type = 'lowpass'; l1.frequency.value = 130; l1.connect(tens.lo); for (const [f, ty, g] of [[41.2, 'sawtooth', .5], [41.65, 'sawtooth', .5], [61.9, 'triangle', .35], [20.6, 'sine', .5]]) { const o = c.createOscillator(), k = c.createGain(); o.type = ty; o.frequency.value = f; k.gain.value = g; o.connect(k); k.connect(l1); o.start(); }
    for (const f of [220, 233.1, 246.9, 311.1, 329.6]) { const o = c.createOscillator(), k = c.createGain(), w = c.createOscillator(), wg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; k.gain.value = .05; w.frequency.value = 4.5 + R() * 3; wg.gain.value = f * .009; w.connect(wg); wg.connect(o.frequency); o.connect(k); k.connect(tens.hi); o.start(); w.start(); }
    if (A.last) ambience(A.last);
  }
  if (A.ctx.state !== 'running') A.ctx.resume?.();
}
export function volume(v) { A.vol = v; if (master) master.gain.setTargetAtTime(v, A.ctx.currentTime, .05); }
export function hush(on) { if (master) master.gain.setTargetAtTime(on ? 0 : A.vol, A.ctx.currentTime, .12); }
const SPACES = { none: [.1, 1, 9000, 0], room: [.7, 3, 5200, .3], hall: [2.6, 2.2, 4200, .55], tile: [1.9, 2, 8200, .6], tunnel: [2.2, 1.8, 2300, .6], out: [1.2, 5, 3000, .14], church: [4.4, 2, 3600, .7], small: [.35, 4, 6000, .25], under: [2.6, 1.7, 900, .65] };
export function space(n) { if (!A.ctx) { A.space = n; return; } A.space = n; const [d, p, f, w] = SPACES[n] || SPACES.room, c = A.ctx, L = Math.floor(c.sampleRate * d), b = c.createBuffer(2, Math.max(64, L), c.sampleRate); for (let ch = 0; ch < 2; ch++) { const a = b.getChannelData(ch); let y = 0; const k = 1 - Math.exp(-PI2 * f / c.sampleRate); for (let i = 0; i < a.length; i++) { const u = i / a.length; y += (nz() * Math.pow(1 - u, p) - y) * Math.min(1, k * (1 - u * .6)); a[i] = y * (i < 60 ? i / 60 : 1); } } conv.buffer = b; wet.gain.value = w; }

/* play something. give it x,y,z and it sits in the world */
export function sfx(name, o = {}) {
  const none = { stop() { }, set() { }, pos() { }, rate() { }, lp() { } }; if (!A.ctx || G.silent) return none; const b = o.buf || buf(name); if (!b) return none; const c = A.ctx, t = c.currentTime + (o.delay || 0), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = !!o.loop; s.playbackRate.value = (o.rate || 1) * (o.loop || o.exact ? 1 : .96 + R() * .08); let v = o.v ?? 1; g.gain.value = o.fade ? 0 : v; if (o.fade) g.gain.linearRampToValueAtTime(v, t + o.fade); let last = s, f = null, p = null;
  if (o.lp || o.occ) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp || 20000; last.connect(f); last = f; } if (o.hp) { const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = o.hp; last.connect(h); last = h; }
  last.connect(g); last = g; if (o.x != null) { p = c.createPanner(); p.panningModel = o.hrtf ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.6; p.rolloffFactor = o.roll || 1.3; p.maxDistance = 90; setP(p, o.x, o.y ?? 1, o.z); last.connect(p); last = p; } else if (o.pan) { const q = c.createStereoPanner ? c.createStereoPanner() : null; if (q) { q.pan.value = o.pan; last.connect(q); last = q; } }
  last.connect(o.ui ? uiBus : o.bed ? bed : dry); if (!o.ui && !o.bed && o.wet !== 0) { const w = c.createGain(); w.gain.value = o.wet ?? 1; last.connect(w); w.connect(wet); }
  s.start(t, o.loop ? R() * b.duration : 0); const h = { s, g, name, stop(d = .15) { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, d / 3 + .001); s.stop(c.currentTime + d * 1.6 + .05); } catch (e) { } A.loops.delete(h); }, set(v2, k = .08) { g.gain.setTargetAtTime(v2, c.currentTime, k); }, pos(x, y, z) { p && setP(p, x, y, z); }, rate(r) { s.playbackRate.setTargetAtTime(r, c.currentTime, .05); }, lp(v2) { f && f.frequency.setTargetAtTime(v2, c.currentTime, .08); } }; if (o.loop) A.loops.add(h); s.onended = () => { A.loops.delete(h); try { last.disconnect(); } catch (e) { } }; return h;
}
const setP = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); };
export const ui = (n, v = .5, rate = 1) => sfx(n, { v, ui: true, wet: 0, rate });

/* background: loops that run, and things that happen now and then somewhere around you */
export function ambience(o = {}) { A.last = o; amb.forEach(h => h.stop(1)); amb = (o.loops || []).map(([n, v, r]) => sfx(n, { loop: true, v, fade: 1.5, rate: r || 1, bed: true })); evs = (o.events || []).map(([n, a, b, v, r]) => ({ n, a, b, v, r, t: a + R() * (b - a) })); if (o.space) space(o.space); A.base = o.drone ?? .12; tension(0); return amb; }
export function ambVol(i, v) { amb[i]?.set(v, .4); }
export function tension(x) { A.tense = clamp(x); if (!tens) return; const t = A.ctx.currentTime, k = G.silent ? 0 : stillT > 0 ? .05 : 1; tens.lo.gain.setTargetAtTime((A.base * .5 + x * .16) * k, t, .4); tens.hi.gain.setTargetAtTime(x * x * .2 * k, t, .25); tens.f.frequency.setTargetAtTime(420 + x * 2100, t, .3); }
/* everything in the background stops for a moment. nothing good comes after that */
export function still(sec = 2.4, to = .03) { stillT = sec; if (!bed) return; const t = A.ctx.currentTime; bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(to, t, .12); bed.gain.setTargetAtTime(1, t + sec, .9); }
/* where other people's voices plug in */
export const graph = () => A.ctx ? { ctx: A.ctx, talk, talkW } : null;
export function quiet() { A.last = null; amb.forEach(h => h.stop(.4)); amb = []; evs = []; [...A.loops].forEach(h => h.stop(.25)); A.base = 0; A.heartRate = 0; tension(0); }
export function tickAudio(dt) {
  if (!A.ctx) return; const L = A.ctx.listener, c = G.cam, e = c.matrixWorld.elements; if (L.positionX) { L.positionX.value = e[12]; L.positionY.value = e[13]; L.positionZ.value = e[14]; L.forwardX.value = -e[8]; L.forwardY.value = -e[9]; L.forwardZ.value = -e[10]; L.upX.value = e[4]; L.upY.value = e[5]; L.upZ.value = e[6]; } else { L.setPosition(e[12], e[13], e[14]); L.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); }
  if (G.paused) return; if (stillT > 0) stillT -= dt; else for (const v of evs) if ((v.t -= dt) < 0) { v.t = v.a + R() * (v.b - v.a); const a = R() * PI2, d = 5 + R() * 9; sfx(v.n, { v: v.v, x: e[12] + Math.cos(a) * d, y: e[13] + R() * 2 - .5, z: e[14] + Math.sin(a) * d, rate: v.r || 1 }); }
  const hr = Math.max(A.heartRate, A.tense > .35 ? 62 + A.tense * 70 : 0); if (hr > 0) { heartT -= dt; if (heartT <= 0) { heartT = 60 / hr; sfx('heart', { v: clamp((hr - 55) / 70, .12, .9), ui: true }); } }
}

/* ---------- a voice. reads the letters, not the words, so it always sounds slightly wrong ---------- */
const VOW = { a: [730, 1090, 2440], e: [530, 1840, 2480], i: [290, 2250, 3000], o: [560, 860, 2410], u: [320, 880, 2240], y: [310, 2000, 2800] };
export function voice(text, o = {}) {
  if (!A.ctx || G.silent) return 0; const sr = 16000, pt = o.pitch || 118, sp = o.speed || 1, S = []; const tx = text.toLowerCase().replace(/[^a-z .,?!']/g, '').slice(0, 150);
  for (let i = 0; i < tx.length; i++) { const c = tx[i], n = tx[i + 1]; if (VOW[c]) { if (VOW[tx[i - 1]]) continue; S.push([.092 * (VOW[n] ? 1.35 : 1), VOW[c], 1, 0]); } else if ('mnlrwvg'.includes(c)) S.push([.05, c === 'l' || c === 'r' ? [360, 1200, 2300] : [250, 1050, 2100], .5, 0]); else if ('szfhcxj'.includes(c)) S.push([.058, c === 'h' ? [600, 1500, 2500] : [2500, 4200, 6000], 0, c === 'h' ? .3 : .5]); else if ('tkpbdq'.includes(c)) S.push([.026, [400, 1500, 2600], 0, 0], [.018, [500, 1700, 3300], 0, .8]); else if (c === ' ') S.push([.03, [400, 1200, 2400], .12, 0]); else if ('.,?!'.includes(c)) S.push([c === ',' ? .14 : .26, [400, 1200, 2400], 0, 0]); }
  let T = 0; for (const s of S) T += s[0] / sp; const N = Math.floor((T + .15) * sr), b = A.ctx.createBuffer(1, N, sr), d = b.getChannelData(0), R3 = [0, 1, 2].map(() => ({ y1: 0, y2: 0 })), bw = [90, 110, 160], q = /\?/.test(tx); let f = [500, 1500, 2500], k = 0, e = 0, st = 0, ph = 0, vo = 0, no = 0, m = 0; const ws = o.style === 'whisper';
  for (let i = 0; i < N; i++) { const t = i / sr; while (k < S.length - 1 && t > e + S[k][0] / sp) { e += S[k][0] / sp; k++; } const s = S[k], done = t > T; for (let j = 0; j < 3; j++) f[j] += (s[1][j] * (o.form || 1) - f[j]) * .006; vo += ((done ? 0 : s[2]) - vo) * .012; no += ((done ? 0 : s[3]) - no) * .03; const u = t / T; const p = pt * (1.12 - .24 * u + (q ? Math.max(0, u - .75) * 1.4 : 0) + .05 * Math.sin(t * 9 + k) + .02 * Math.sin(t * 31)) * (o.wob ? 1 + o.wob * Math.sin(t * 23) : 1); ph += p / sr; if (ph > 1) ph -= 1; const g = ws ? nz() * .35 * (vo + .1) : ((ph < .4 ? Math.sin(ph / .4 * Math.PI) : -.25) + nz() * .06) * vo; const x = g + nz() * no * .3; let y = 0; for (let j = 0; j < 3; j++) { const r = Math.exp(-Math.PI * bw[j] / sr), c1 = 2 * r * Math.cos(PI2 * Math.min(f[j], 7600) / sr), F = R3[j], v = (1 - r) * x * [1, .75, .4][j] * 4 + c1 * F.y1 - r * r * F.y2; F.y2 = F.y1; F.y1 = v; y += v; } if (o.crush) y = Math.round(y * o.crush) / o.crush; d[i] = y; const a = Math.abs(y); if (a > m) m = a; }
  for (let i = 0; i < N; i++) d[i] *= .8 / (m || 1); sfx('', { buf: b, v: o.v ?? .8, x: o.x, y: o.y, z: o.z, lp: o.style === 'phone' ? 2700 : o.lp, hp: o.style === 'phone' ? 420 : 0, exact: true, ref: o.ref || 2, wet: o.wet }); return T;
}
/* a little tune for a record or a radio, made from a seed */
export function tune(o = {}) {
  if (!A.ctx || G.silent) return null; const key = 'tune' + JSON.stringify(o); let b = A.bufs.get(key); if (!b) { const sr = 16000, bpm = o.bpm || 92, bt = 60 / bpm, bars = 8, bpb = o.waltz ? 3 : 4, L = bars * bpb * bt, N = Math.floor(L * sr); b = A.ctx.createBuffer(1, N, sr); const d = b.getChannelData(0); let sd = (o.seed || 1) * 9301 % 233280; const rn = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const root = o.root || 110, min = o.minor !== false, sc = min ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], pr = o.prog || [0, 5, 3, 4, 0, 5, 1, 4]; const hz = n => root * Math.pow(2, n / 12), dg = (k, oc = 0) => sc[((k % 7) + 7) % 7] + 12 * (Math.floor(k / 7) + oc);
    const add = (t0, f, len, amp, ty) => { const s = Math.floor(t0 * sr), n = Math.min(N - s, Math.floor(len * 1.8 * sr)); for (let i = 0; i < n; i++) { const t = i / sr, e = Math.min(1, t * 90) * Math.exp(-t / (len * (ty === 2 ? .8 : .45))); let v = ty === 0 ? Math.sin(PI2 * f * t) + .5 * Math.sin(PI2 * f * 2 * t) * Math.exp(-t * 4) + .2 * Math.sin(PI2 * f * 3 * t) * Math.exp(-t * 7) : ty === 1 ? Math.sin(PI2 * f * t) + .3 * Math.sin(PI2 * f * 2 * t) : ((f * t % 1) - .5) * .7 + Math.sin(PI2 * f * t * 1.003) * .5; d[s + i] += v * amp * e; } };
    let m = 7; for (let br = 0; br < bars; br++) { const ch = pr[br % pr.length]; for (let q = 0; q < bpb; q++) { const t = (br * bpb + q) * bt; if (q === 0 || (bpb === 4 && q === 2)) add(t, hz(dg(ch, -1)), bt * 1.6, .5, 1); else for (const k of [0, 2, 4]) add(t + k * .006, hz(dg(ch + k, 0)), bt * .8, .15, 0); const n = rn() < .45 ? 2 : 1; for (let j = 0; j < n; j++) if (rn() < .8) { m += Math.round((rn() - .5) * 4.4); m = Math.max(4, Math.min(15, m)); if (j === 0 && rn() < .6) { const c = [0, 2, 4].map(k => ch + k + 7); m = c.reduce((a, z) => Math.abs(z - m) < Math.abs(a - m) ? z : a, c[0]); } add(t + j * bt / n * 1.06, hz(dg(m, 1)), bt / n, .3, o.lead ?? 0); } } }
    let mx = 0, y = 0; for (let i = 0; i < N; i++) { y += (d[i] - y) * .42; d[i] = y + (o.crackle ? (R() < .0007 ? nz() * .8 : 0) + nz() * .012 : 0); mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < N; i++) d[i] *= .7 / mx; A.bufs.set(key, b); }
  return sfx('', { buf: b, loop: true, v: o.v ?? .4, x: o.x, y: o.y, z: o.z, lp: o.lp, hp: o.hp, rate: o.rate, ref: o.ref, fade: .4 });
}
export const SOUNDS = Object.keys(DEF); export const _def = DEF;
