// What gets drawn around the drones: their trails, the piece of sky they may use, red's ways out and its futures. Shared by this page and the little film on the home page.
import { ROOM, TAU, WAYS, clamp, dot, cross, unit, sub, len, mulberry32 } from './geom.js';
import { grown } from './scene.js';
import { step } from './view.js';

export const LED = [[0.12, 0.38, 1], [0.03, 0.82, 0.42], [1, 0.09, 0.03]], INK = [[0.36, 0.60, 1], [0.18, 0.86, 0.60], [1, 0.25, 0.16]]; // A, B and red: the light they carry, and the lines drawn for them
export const mat = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
// somewhere between two poses { p, q }
export const blend = (a, b, u) => { const s = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3] < 0 ? -1 : 1, q = a.q.map((x, k) => x + (b.q[k] * s - x) * u), l = Math.hypot(...q); return { p: a.p.map((x, k) => x + (b.p[k] - x) * u), m: mat(q.map((x) => x / l)) }; };
export const craft = (n, i, t, big = 1) => ({ p: n.p, m: n.m, c: LED[i], on: 1, shape: i < 2 ? 0 : 1, big, flash: (t + i * 0.37) % 1.3 < 0.07 ? 1 : 0 }); // big: how much bigger than usual this one was built

const EDGES = []; for (let a = 0; a < 3; a++) for (const u of [0, 1]) for (const v of [0, 1]) { const p = [0, 0, 0], b = (a + 1) % 3, c = (a + 2) % 3; p[b] = u * ROOM[b]; p[c] = v * ROOM[c]; const q = p.slice(); q[a] = ROOM[a]; EDGES.push([p, q, a < 2 && p[2] === 0]); }
const RING = Array.from({ length: 25 }, (_, i) => [Math.cos((i * TAU) / 24), Math.sin((i * TAU) / 24)]);
export const fence = (S) => { for (const [p, q, low] of EDGES) S.line([p, p.map((x, i) => (x + q[i]) / 2), q], 1, [0.62, 0.72, 0.86], low ? 0.30 : 0.13); };
export function below(S, p, c) { const z = clamp(p[2] * 0.03, 1, 2.4); S.line([p, [p[0], p[1], 0]], 1, c, (u) => 0.34 - 0.2 * u); S.line(RING.map(([x, y]) => [p[0] + x * z, p[1] + y * z, 0.1]), 1.2, c, 0.55); } // how high is it? A line down to the ground
// The sky has an edge, and nobody can fly past it. For whoever flies by hand it shows up as a net of lines, brighter the closer it gets
export function rim(S, p) {
  const far = 42, gap = 7; for (let a = 0; a < 3; a++) for (const end of a === 2 ? [ROOM[2]] : [0, ROOM[a]]) {
    const k = step(70, 12, Math.abs(end - p[a])); if (k < 0.02) continue;
    for (const [u, w] of [[(a + 1) % 3, (a + 2) % 3], [(a + 2) % 3, (a + 1) % 3]]) for (let i = Math.ceil(Math.max(0, p[u] - far) / gap); i * gap <= Math.min(ROOM[u], p[u] + far); i++) {
      const x = i * gap, l = Math.sqrt(Math.max(0, far * far - (x - p[u]) ** 2)), lo = Math.max(0, p[w] - l), hi = Math.min(ROOM[w], p[w] + l); if (hi - lo < 2) continue;
      S.line(Array.from({ length: 9 }, (_, n) => { const q = [0, 0, 0]; q[a] = end; q[u] = x; q[w] = lo + ((hi - lo) * n) / 8; return q; }), 1.2, [0.62, 0.72, 0.86], (t) => 0.62 * k * Math.max(0, 1 - Math.hypot(x - p[u], lo + (hi - lo) * t - p[w]) / far));
    }
  }
}
// newest first. eye: where the camera is, if a trail shouldn't run right through it
export const trail = (S, L, c, eye) => { const n = L.length - 1, k = eye && L.map((p) => step(3, 13, len(sub(p, eye)))); S.line(L, (u) => 3 - 2.3 * u, c, (u) => 0.85 * (1 - u) ** 1.5 * (k ? k[Math.round(u * n)] : 1)); };
// Dust and seeds hanging in the evening air. They stay where they are, so the faster the camera goes, the longer the streaks
export class Dust {
  constructor(n = 900, box = 34) { const r = mulberry32(5); this.box = box; this.at = Array.from({ length: n }, () => [r() * box, r() * box, r() * box, 0.35 + 0.65 * r()]); }
  // move: how far the camera gets while the shutter is open
  draw(S, C, move, a) {
    if (a < 0.02 || len(move) < 0.03) return; const { box } = this, e = C.eye;
    for (const m of this.at) { const d = [0, 1, 2].map((i) => ((((m[i] - e[i]) % box) + box) % box) - box / 2), z = dot(d, C.F); if (z < 0.9) continue; const l = len(d), k = step(box / 2, box * 0.28, l) * step(0.9, 3, l) * m[3] * a; if (k > 0.03 && e[2] + d[2] > 0.3) S.line([0.5, -0.5].map((u) => d.map((x, i) => e[i] + x + move[i] * u)), 0.8, [1, 0.88, 0.72], k); }
  }
}
// one way that's still open. L: the path red would take
export const way = (S, L, o) => { S.line(L, 1.7, INK[2], (u) => o * (0.15 + 0.75 * u)); S.glow(L[L.length - 1], 1.5, INK[2], 0.35, o); };
// all of them. look.x: the paths, look.n points per way, seen from look.p
export function ways(S, skin, red, look) {
  for (let j = 0; j < WAYS.length; j++) { const o = skin.open(j) * skin.a; if (o < 0.06) continue; const L = [red], t = skin.tip(j), z = look.show + 1; for (let k = 0; k < z; k++) { const q = (j * look.n + k) * 3, u = (k + 1) / z; L.push([0, 1, 2].map((c) => red[c] + (look.x[q + c] - look.p[c]) * (1 - u) + (t[c] - red[c]) * u)); } way(S, L, o); }
}
// its futures: lines that start at red. by: who meets this one, or 2 for nobody
export const fan = (S, L, by, a) => { S.line(L, 1.9, INK[by], (u) => a * (by < 2 ? 0.85 : 0.7) * Math.min(1, u * 5)); S.glow(L[L.length - 1], by < 2 ? 0.9 : 0.7, INK[by], 0.3, a); };
export const dashes = (S, L, c, a) => { for (let k = 0; k + 1 < L.length; k += 2) S.line([L[k], L[k + 1]], 2.6, c, a * (1 - (0.7 * k) / L.length)); };

// A red that's been caught: a net closes around it, it switches off and comes down on its parachute. from: where the net came from, by: whose it was
const SPOKES = 10, RINGS = [0.25, 0.5, 0.75, 1];
export class Fall {
  constructor(p, v, q, w, from = null, by = 0, big = 1) { this.big = big; this.p = p.slice(); this.v = v.slice(); this.q = q.slice(); this.w = w.slice(); this.t = this.down = 0; this.way = 6.28 * Math.random(); this.by = by; this.gap = from && sub(p, from); if (from) { this.n = unit(this.gap); this.sx = unit(cross(this.n, Math.abs(this.n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); this.sy = cross(this.n, this.sx); } }
  get open() { return this.gap ? step(0.36, 0.78, this.t) : step(0.16, 0.5, this.t); }
  step(ds) {
    this.t += ds; const open = this.open, { p, v } = this; if (this.down) { this.down += ds; return; } v[2] -= 9.81 * ds; const k = 1 - Math.exp(-(0.3 + 3 * open) * ds); v[0] -= v[0] * k; v[1] -= v[1] * k; v[2] += (-6.5 - v[2]) * open * (1 - Math.exp(-4.5 * ds)); for (let i = 0; i < 3; i++) p[i] += v[i] * ds; if (p[2] < 0.16) { p[2] = 0.16; this.down = 1e-3; }
    const [a, b, c, d] = this.q, [x, y, z] = this.w.map((v) => (v * ds * (1 - open)) / 2); let q = [a - b * x - c * y - d * z, b + a * x + c * z - d * y, c + a * y + d * x - b * z, d + a * z + b * y - c * x], l = Math.hypot(...q); q = q.map((v) => v / l); // it tumbles, then hangs level and swings
    const m = mat(q), s = 0.42 * Math.exp(-0.5 * this.t) * Math.cos(2.6 * this.t), want = unit([Math.cos(this.way) * s, Math.sin(this.way) * s, 1]), up = [m[2], m[5], m[8]]; let e = cross(up, want); const n = Math.hypot(...e), h = (Math.atan2(n, dot(up, want)) * (1 - Math.exp(-ds * 7 * open))) / 2;
    if (n > 1e-6) { e = e.map((v) => (v / n) * Math.sin(h)); const w = Math.cos(h); q = [w * q[0] - e[0] * q[1] - e[1] * q[2] - e[2] * q[3], w * q[1] + e[0] * q[0] + e[1] * q[3] - e[2] * q[2], w * q[2] - e[0] * q[3] + e[1] * q[0] + e[2] * q[1], w * q[3] + e[0] * q[2] - e[1] * q[1] + e[2] * q[0]]; } this.q = q;
  }
  crafts() { const m = mat(this.q), o = this.open, c = { p: this.p, m, c: LED[2], on: 0, shape: 1, big: this.big }; return o < 0.02 ? [c] : [c, { p: this.p, m: this.down ? m.map((x, i) => (i % 3 === 2 ? x * (0.12 + 0.88 * Math.exp(-this.down * 3)) : x)) : m, c: LED[2], on: 0, shape: 2, lift: this.down ? 0.1 : 0.95 * o, size: 0.72 * o }]; }
  // the net: it opens on the way there, then folds shut around the red
  net(S, V, least) {
    if (!this.gap || this.down > 1.5) return; const s = grown(dot(sub(this.p, V.eye), V.F), V.f, least), u = Math.min(1, this.t / 0.13), fold = step(0.12, 0.30, this.t), { n, sx, sy, p } = this, wide = (0.12 + 0.72 * Math.sin(u * 1.57)) * s, r = 0.36 * s, c = p.map((x, i) => x - this.gap[i] * (1 - u)), tint = INK[this.by].map((x) => 0.55 + 0.45 * x), a = this.down ? 1 - this.down / 1.5 : 1;
    const knot = (k, q) => { const A = (k * TAU) / SPOKES, ca = Math.cos(A), sa = Math.sin(A), f = 2.75 * q, x = Math.sin(f) * r, z = -Math.cos(f) * r, y = -0.22 * wide * q * q; return [0, 1, 2].map((i) => { const side = sx[i] * ca + sy[i] * sa; return (c[i] + side * wide * q + n[i] * y) * (1 - fold) + (p[i] + side * x + n[i] * z) * fold; }); };
    for (let k = 0; k < SPOKES; k++) S.line([0, ...RINGS].map((q) => knot(k, q)), 1.15, tint, 0.8 * a); for (const q of RINGS) S.line(Array.from({ length: SPOKES + 1 }, (_, k) => knot(k, q)), q === 1 ? 1.5 : 1, tint, 0.75 * a);
  }
  strings(S, V, least) { this.net(S, V, least); const o = this.open; if (o < 0.1 || this.down) return; const m = mat(this.q), s = grown(dot(sub(this.p, V.eye), V.F), V.f, least), z = 0.95 * o + 0.115; for (let k = 0; k < 6; k++) { const x = Math.cos(k * 1.0472) * 0.7 * o, y = Math.sin(k * 1.0472) * 0.7 * o; S.line([this.p, this.p.map((v, i) => v + (m[i * 3] * x + m[i * 3 + 1] * y + m[i * 3 + 2] * z) * s)], 0.9, [0.8, 0.8, 0.8], 0.7); } }
}
