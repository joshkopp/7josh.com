// Spacion: nine sensors and what their engine makes of five drones, played back from a real run (../glass/demo-spacion-data.js, recorded by glass/bake/spacion.mjs).
// It looks at one drone at a time: a line from every sensor that has it, and a ring in nine parts, one for each sensor.
import { SPACION } from '../glass/demo-spacion-data.js';
import { TAU, clamp, mix, ease, shorts, say, wide, small, foot, readout, quiet, settle, key } from './display-kit.js';

const { hz, frames, n: COUNT, G, posts } = SPACION, D = shorts(SPACION.b64), H = shorts(SPACION.h), END = (frames - 1) / hz, NAMES = ['LiDAR', 'Camera', 'Camera', 'Thermal', 'Radar', 'Depth', 'Event', 'Radio', 'Remote ID'], CODE = ['LDR', 'CAM', 'CAM', 'THM', 'RDR', 'DEP', 'EVT', 'RFD', 'RID']; // in the order they're recorded in, from spacion/js/sensors.js
/* the hills, as contour lines every 5 m, joined up into long lines so they're quick to draw */
const HILLS = []; {
  const STEP = 12, X0 = -222, h = (i, j) => H[j * G + i] / 2, ends = new Map(), id = (a, b, L) => `${a},${b},${L}`;
  for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ a, b, h: h(a, b) })), lo = Math.min(...c.map(v => v.h)), hi = Math.max(...c.map(v => v.h));
    for (let L = Math.ceil(lo / 5) * 5; L < hi; L += 5) { const e = []; for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4]; if ((p.h < L) !== (q.h < L)) { const f = (L - p.h) / (q.h - p.h); e.push({ p: [X0 + (p.a + (q.a - p.a) * f) * STEP, L, X0 + (p.b + (q.b - p.b) * f) * STEP], id: id(p.a + q.a, p.b + q.b, L) }); } } for (let k = 0; k + 1 < e.length; k += 2) { const seg = { e: [e[k], e[k + 1]], done: false }; for (const x of seg.e) (ends.get(x.id) || ends.set(x.id, []).get(x.id)).push(seg); } }
  }
  const go = (from, L) => { for (let at = from; ;) { const next = (ends.get(at.id) || []).find(s => !s.done); if (!next) return L; next.done = true; at = next.e[0].id === at.id ? next.e[1] : next.e[0]; L.push(at.p); } };
  for (const list of ends.values()) for (const seg of list) if (!seg.done) { seg.done = true; const a = go(seg.e[1], [seg.e[0].p, seg.e[1].p]), b = go(seg.e[0], []); HILLS.push([...b.reverse(), ...a]); }
}
const PIECES = HILLS.flatMap(L => { const out = []; for (let i = 0; i < L.length - 1; i += 8) out.push(L.slice(i, i + 9)); return out; }); // short enough to fade each one by how far off it is
const ground = (x, z) => { const u = clamp((x + 222) / 12, 0, G - 1.001), v = clamp((z + 222) / 12, 0, G - 1.001), i = u | 0, j = v | 0, h = (a, b) => H[b * G + a] / 2; return mix(mix(h(i, j), h(i + 1, j), u - i), mix(h(i, j + 1), h(i + 1, j + 1), u - i), v - j); };
const at = (t, b, o) => { const f = clamp(t * hz, 0, frames - 1.001), k = Math.floor(f), u = f - k, i = (k * COUNT + b) * 10 + o, j = i + COUNT * 10; return [0, 1, 2].map(c => mix(D[i + c], D[j + c], u) / 40); }; // o: 0 where it was, 3 where the engine had it, 6 where the engine said it was going
const bits = (t, b) => D[(clamp(Math.round(t * hz), 0, frames - 1) * COUNT + b) * 10 + 9];
const has = (t, b, i) => { let a = 0; for (let k = -2; k <= 2; k++) { const v = bits(t + k * .06, b); if (v >= 0 && v >> i & 1) a += .2; } return a; }; // does sensor i have drone b? 0 to 1, so lines come and go softly

const TURN = [3, 1, 4, 2, 0], EACH = END / TURN.length, SCALE = 3; // which drone it looks at, one after another. SCALE: the big ring is this many metres in radius on the inside

export default function () {
  const me = { t: .7, hold: false, paint }; let spin = 0; const spot = {};
  function paint(s, dt) {
    const { g } = s, n = small(s), k = n ? 1 : clamp(s.W / 440, 1.2, 1.5), f = foot(s); me.t = me.hold ? 4.5 : me.t + dt; if (me.t >= END) me.t -= END; spin += dt; const t = me.t, out = clamp(Math.min(t, END - t) / .3);
    // who it's looking at, and how much
    const turn = Math.min(TURN.length - 1, Math.floor(t / EACH)), into = t - turn * EACH, look = TURN.map((_, i) => (i === turn ? ease(0, .5, into) : i === turn - 1 ? 1 - ease(0, .5, into) : 0)); if (!turn) look[0] = 1;
    // it sways slowly from side to side, as near as all nine sensors and all five drones fit
    const top = n ? 24 : 58, low = f.top - (n ? 8 : 24), side = n ? 16 : 44, el = mix(1, .5, ease(.75, 1.5, s.W / (low - top))), az = .62 + .42 * Math.sin(spin * .085), R = 470, T = [0, 30, 0], C = [Math.sin(az) * Math.cos(el) * R, T[1] + Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R], F = [-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)], X = [Math.cos(az), 0, -Math.sin(az)], U = [X[1] * F[2] - X[2] * F[1], X[2] * F[0] - X[0] * F[2], X[0] * F[1] - X[1] * F[0]];
    const view = p => { const a = p[0] - C[0], b = p[1] - C[1], c = p[2] - C[2], d = a * F[0] + b * F[1] + c * F[2]; return [(a * X[0] + b * X[1] + c * X[2]) / d, -(a * U[0] + b * U[1] + c * U[2]) / d, d]; }, fit = [...posts, ...TURN.map(b => at(t, b, 3))].map(view), [l, rt] = [Math.min(...fit.map(q => q[0])), Math.max(...fit.map(q => q[0]))], [u, d] = [Math.min(...fit.map(q => q[1])), Math.max(...fit.map(q => q[1]))], z = Math.min((s.W - side * 2) / (rt - l), (low - top) / (d - u)), ox = s.W / 2 - (l + rt) / 2 * z, oy = (top + low) / 2 - (u + d) / 2 * z;
    const P = p => { const q = view(p); return [ox + q[0] * z, oy + q[1] * z, q[2]]; }, stroke = (w, a, dash) => { if (a < .02) return; if (dash) g.setLineDash(dash); g.lineWidth = w; g.globalAlpha = a; g.stroke(); if (dash) g.setLineDash([]); }, line = L => { g.beginPath(); L.forEach((p, i) => { const q = P(p); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); };
    quiet(s, .85); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = s.ink;

    // the hills, fainter the further away
    const near = [[], [], [], []]; for (const L of PIECES) { const q = L.map(P); near[clamp(Math.floor((q[0][2] - 280) / 90), 0, 3)].push(q); }
    near.forEach((list, i) => { g.beginPath(); for (const q of list) for (let j = 0; j < q.length; j++) g[j ? 'lineTo' : 'moveTo'](q[j][0], q[j][1]); stroke((n ? .75 : 1) - i * .06, [.5, .4, .28, .18][i]); });
    settle(s); g.strokeStyle = s.ink;
    // the sensors on their masts
    const spots = posts.map(P), sees = posts.map((_, i) => TURN.reduce((m, b, j) => (look[j] ? m + has(t, b, i) * look[j] : m), 0) * out);
    g.beginPath(); posts.forEach((p, i) => { const q = P([p[0], ground(p[0], p[2]), p[2]]); g.moveTo(spots[i][0], spots[i][1]); g.lineTo(q[0], q[1]); }); stroke(1.1 * k, .8);

    // every drone: which sensors have it, where it's been, where the engine says it's going
    const all = TURN.map((b, j) => ({ b, on: look[j] })).filter(d => bits(t, d.b) >= 0).sort((a, b) => a.on - b.on); let main = null;
    for (const d of all) { d.real = at(t, d.b, 0); d.est = at(t, d.b, 3); d.q = P(d.est); d.r = mix(n ? 8 : 13, n ? 27 : 44, d.on); if (d.on > .5) main = d; }
    for (const d of all) { // lines first, so they go under every ring
      for (let i = 0; i < posts.length; i++) { const a = has(t, d.b, i) * out; if (a < .05) continue; const p = spots[i], x = d.q[0] - p[0], y = d.q[1] - p[1], l = Math.hypot(x, y) || 1, e = Math.max(0, l - d.r - 2) / l; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + x * e, p[1] + y * e); stroke(mix(.7, n ? 1.3 : 1.8, d.on), a * mix(.16, .95, d.on)); }
      const trail = []; for (let i = 30; i >= 0; i--) if (t - i * .13 >= 0) trail.push(at(t - i * .13, d.b, 0)); line(trail); stroke(mix(1.4, 2.6, d.on) * k, mix(.6, 1, d.on) * out); line([d.est, at(t, d.b, 6)]); stroke(mix(1.4, 2.2, d.on) * k, mix(.6, 1, d.on) * out, [.1, 4.5 * k]);
      const z = P([d.real[0], ground(d.real[0], d.real[2]), d.real[2]]); g.beginPath(); g.moveTo(d.q[0], d.q[1]); g.lineTo(z[0], z[1]); stroke(1, .45 * out, [1, 4]);
    }
    spots.forEach((q, i) => { const r = (3.2 + 1.1 * sees[i]) * k; g.globalAlpha = 1; g.fillStyle = s.paper; g.fillRect(q[0] - r - 2, q[1] - r - 2, r * 2 + 4, r * 2 + 4); g.fillStyle = s.ink; g.beginPath(); g.rect(q[0] - r, q[1] - r, r * 2, r * 2); g.globalAlpha = sees[i]; g.fill(); stroke(1.2, 1); });
    // words go wherever there's room, and stay there as long as they can. spot: which side each of them is on
    const taken = [...spots.map(q => [q[0] - 7 * k, q[1] - 7 * k, q[0] + 7 * k, q[1] + 7 * k]), ...all.map(d => [d.q[0] - d.r - 2, d.q[1] - d.r - 2, d.q[0] + d.r + 2, d.q[1] + d.r + 2])];
    const word = (id, str, q, r, size, o, order, must) => { const w = wide(s, str, size), h = size * 1.1, sides = [[q[0] + r, q[1] - h / 2], [q[0] - r - w, q[1] - h / 2], [q[0] - w / 2, q[1] + r], [q[0] - w / 2, q[1] - r - h]].map(([x, y]) => [x, y, x + w, y + h]), free = b => b[0] > 8 && b[2] < s.W - 8 && b[1] > 4 && taken.every((o, j) => j === id || b[0] > o[2] || b[2] < o[0] || b[1] > o[3] || b[3] < o[1]); let c = id in spot && free(sides[spot[id]]) ? spot[id] : order.find(i => free(sides[i])); if (c === undefined) { if (!must) return; c = order[0]; } spot[id] = c; taken.push(sides[c]); say(s, str, sides[c][0], sides[c][1] + h * .84, { size, ...o }); };
    if (main) word(9 + main.b, `r = ${SCALE} m`, main.q, main.r + 7, n ? 9 : 12, { alpha: main.on * out, halo: 3 }, [2, 3, 0, 1], true);
    if (!n) spots.forEach((q, i) => word(i, NAMES[i], q, 14, 11, { alpha: mix(.55, 1, sees[i]), halo: 3 }, [0, 1, 2, 3]));
    for (const d of all) {
      const { q, r, on } = d; g.fillStyle = s.paper; g.globalAlpha = out; g.beginPath(); g.arc(q[0], q[1], r + 2 * k, 0, TAU); g.fill(); g.fillStyle = s.ink;
      for (let i = 0; i < 9; i++) { const a = has(t, d.b, i), from = -TAU / 4 + (i + .12) / 9 * TAU; g.lineCap = 'butt'; g.beginPath(); g.arc(q[0], q[1], r, from, from + .76 / 9 * TAU); stroke(mix(2, n ? 4.5 : 7, on), mix(.22, 1, a) * out); } g.lineCap = 'round';
      // inside the ring, much larger than life: the cross is where the engine had it, the dot is where it really was
      const e = d.real.map((x, c) => x - d.est[c]), w = r * .82 * on / SCALE, ex = (e[0] * X[0] + e[1] * X[1] + e[2] * X[2]) * w, ey = -(e[0] * U[0] + e[1] * U[1] + e[2] * U[2]) * w, c = r * .26 * on; g.beginPath(); g.moveTo(q[0] - c, q[1]); g.lineTo(q[0] + c, q[1]); g.moveTo(q[0], q[1] - c); g.lineTo(q[0], q[1] + c); stroke(1.2 * k ** .5, .8 * on * out); g.beginPath(); g.arc(q[0] + ex, q[1] + ey, mix(2.4, n ? 3.4 : 5, on) * (n ? 1 : 1.25), 0, TAU); g.globalAlpha = out; g.fill();
    }

    // all nine in a row, filled while they have the one it's looking at
    const gap = n ? 3 : 6, cell = (f.w + gap) / 9; let have = 0; if (main) for (let i = 0; i < 9; i++) if (bits(t, main.b) >> i & 1) have++;
    for (let i = 0; i < 9; i++) { const x = f.x + i * cell, w = cell - gap, y = f.bottom - f.tall, a = sees[i]; g.beginPath(); g.rect(x + .5, y + .5, w - 1, f.tall - 1); g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; g.globalAlpha = a; g.fill(); stroke(1, mix(.45, 1, a)); say(s, CODE[i], x + w / 2, f.bottom - f.tall / 2 + (n ? 3.1 : 4), { align: 'center', size: n ? 9 : 11, color: a > .5 ? s.paper : s.ink, alpha: a > .5 ? 1 : .65 }); }
    if (main) { const h = Math.floor(t * 4) / 4, e = Math.hypot(...at(h, main.b, 0).map((x, c) => x - at(h, main.b, 3)[c])).toFixed(1); const words = `${have} of 9 sensors have it`, long = [['+', 'engine'], ['.', 'truth'], ['', `${e} m apart`]]; readout(s, words); key(s, wide(s, words + 'engine truth 0.0 m apart') + 90 < f.w ? long : [['', `off by ${e} m`]]); } // four times a second, so it can be read
  }
  return me;
}
