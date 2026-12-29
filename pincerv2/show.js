// What gets drawn around the drones: their trails, the landing spot, red's ways in and its futures, the net and the parachute.
import { PAD, RING, TAU, WAYS, clamp, dot, cross, unit, sub, len, mulberry32 } from './geom.js';
import { DIAMOND, DOT, SQUARE, grown } from './scene.js?v=1';
import { step } from './view.js?v=1';

// A, B and red. Blue, a green that's a lot lighter, and a red that's a lot darker, so they also differ for people who can't tell red from green.
// And each has its own shape: A is a square, B a circle, red a diamond. INK is what lines are drawn in, LED the light the drones carry
export const INK = [[0.400, 0.600, 0.949], [0.510, 0.863, 0.714], [0.925, 0.353, 0.282]], LED = [[0.107, 0.262, 1.28], [0.180, 0.760, 0.400], [1.06, 0.087, 0.055]], KIND = [SQUARE, DOT, DIAMOND];
export const LAMP = [0.95, 0.96, 0.98]; // the landing spot is white
export const mat = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
// somewhere between two poses { p, q }
export const blend = (a, b, u) => { const s = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3] < 0 ? -1 : 1, q = a.q.map((x, k) => x + (b.q[k] * s - x) * u), l = Math.hypot(...q); return { p: a.p.map((x, k) => x + (b.p[k] - x) * u), m: mat(q.map((x) => x / l)) }; };
export const craft = (n, i, t, big = 1) => ({ p: n.p, m: n.m, c: LED[i], who: i, on: 1, shape: i < 2 ? 0 : 1, big, flash: (t + i * 0.37) % 1.3 < 0.07 ? 1 : 0 }); // big: how much bigger than usual this one was built

const round = (n) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i * TAU) / n), Math.sin((i * TAU) / n)]), LOOP = round(24), ROUND = round(72);
// The landing spot. The ground around it is drawn by the shader, this is what stands up from it: a low wall of light, a ring that runs inwards and a
// thin beam you can see from far away. t: s, k: how bright
export function pad(S, t, k = 1) {
  S.wall = k; const u = (t * 0.32) % 1; S.line(ROUND.map(([x, y]) => [PAD[0] + x * RING * (1 - u), PAD[1] + y * RING * (1 - u), 0.12]), 1.1, LAMP, 0.55 * k * Math.sin(u * Math.PI) ** 2);
  S.line([0, 20, 50, 90, 140].map((z) => [PAD[0], PAD[1], z]), 1.6, LAMP, (q) => 0.62 * k * (1 - q) ** 1.6); S.glow([PAD[0], PAD[1], 0.8], 9, LAMP, 1, 0.16 * k);
}
export function below(S, p, c) { const z = clamp(p[2] * 0.03, 0.9, 2.2); S.line([p, [p[0], p[1], 0]], 0.9, c, (u) => 0.42 - 0.16 * u); S.line(LOOP.map(([x, y]) => [p[0] + x * z, p[1] + y * z, 0.1]), 1, c, 0.6); } // how high is it? A line down to the ground
export const near = (p, eyes) => Math.min(...(eyes[0].length ? eyes : [eyes]).map((e) => len(sub(p, e)))); // how far from the nearest camera? eyes: where it is, or a list of them, because with two big pictures there are two
// newest first. eyes: where the camera is, or a list of them, if a trail shouldn't run right through it
export const trail = (S, L, c, eyes) => { const n = L.length - 1, k = eyes && L.map((p) => step(3, 13, near(p, eyes))); S.line(L, (u) => 2.3 - 1.5 * u, c, (u) => 0.9 * (1 - u) ** 1.7 * (k ? k[Math.round(u * n)] : 1)); };
// Dust hanging in the air. They stay where they are, so the faster the camera goes, the longer the streaks
export class Dust {
  constructor(n = 520, box = 34) { const r = mulberry32(5); this.box = box; this.at = Array.from({ length: n }, () => [r() * box, r() * box, r() * box, 0.35 + 0.65 * r()]); }
  // move: how far the camera gets while the shutter is open
  draw(S, C, move, a) {
    if (a < 0.02 || len(move) < 0.03) return; const { box } = this, e = C.eye;
    for (const m of this.at) { const d = [0, 1, 2].map((i) => ((((m[i] - e[i]) % box) + box) % box) - box / 2), z = dot(d, C.F); if (z < 0.9) continue; const l = len(d), k = step(box / 2, box * 0.28, l) * step(0.9, 3, l) * m[3] * a; if (k > 0.03 && e[2] + d[2] > 0.3) S.line([0.5, -0.5].map((u) => d.map((x, i) => e[i] + x + move[i] * u)), 0.7, [0.86, 0.90, 0.95], k); }
  }
}
// one way that's still open. L: the path red would take
export const way = (S, L, o) => { S.line(L, 1.3, INK[2], (u) => o * (0.12 + 0.75 * u)); S.mark(L[L.length - 1], 5, INK[2], DIAMOND, o); };
// all of them. look.x: the paths, look.n points per way, seen from look.p
export function ways(S, skin, red, look) {
  for (let j = 0; j < WAYS.length; j++) { const o = skin.open(j) * skin.a; if (o < 0.06) continue; const L = [red], t = skin.tip(j), z = look.show + 1; for (let k = 0; k < z; k++) { const q = (j * look.n + k) * 3, u = (k + 1) / z; L.push([0, 1, 2].map((c) => red[c] + (look.x[q + c] - look.p[c]) * (1 - u) + (t[c] - red[c]) * u)); } way(S, L, o); }
}
// its futures: lines that start at red. by: who meets this one, or 2 for nobody
export const fan = (S, L, by, a) => { S.line(L, 1.4, INK[by], (u) => a * 0.85 * Math.min(1, u * 5)); S.mark(L[L.length - 1], by < 2 ? 3.6 : 5, INK[by], KIND[by], a); };
export const dashes = (S, L, c, a) => { for (let k = 0; k + 1 < L.length; k += 2) S.line([L[k], L[k + 1]], 2.2, c, a * (1 - (0.7 * k) / L.length)); };

// A red that's been caught: a net closes around it, its lights go out and it comes down on its parachute. from: where the net came from, by: whose it was, speed: how fast that one was flying
const MESH = 9, HALF = (MESH - 1) / 2; // cords each way
export class Fall {
  constructor(p, v, q, w, from = null, by = 0, big = 1, speed = v) { this.big = big; this.p = p.slice(); this.v = v.slice(); this.q = q.slice(); this.w = w.slice(); this.t = this.down = 0; this.way = 6.28 * Math.random(); this.by = by; this.gap = from && sub(p, from); if (from) { this.n = unit(this.gap); this.sx = unit(cross(this.n, Math.abs(this.n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); this.sy = cross(this.n, this.sx); this.reach = clamp(len(this.gap) / (18 + Math.max(0, dot(sub(speed, v), this.n))), 0.05, 0.17); } } // reach: how long the net flies. It leaves at 18 m/s on top of how fast they're closing in
  get open() { return this.gap ? step(0.36, 0.78, this.t) : step(0.16, 0.5, this.t); }
  step(ds) {
    this.t += ds; const open = this.open, { p, v } = this; if (this.down) { this.down += ds; return; } v[2] -= 9.81 * ds; const k = 1 - Math.exp(-(0.3 + 3 * open) * ds); v[0] -= v[0] * k; v[1] -= v[1] * k; v[2] += (-6.5 - v[2]) * open * (1 - Math.exp(-4.5 * ds)); for (let i = 0; i < 3; i++) p[i] += v[i] * ds; if (p[2] < 0.16) { p[2] = 0.16; this.down = 1e-3; }
    const [a, b, c, d] = this.q, [x, y, z] = this.w.map((v) => (v * ds * (1 - open)) / 2); let q = [a - b * x - c * y - d * z, b + a * x + c * z - d * y, c + a * y + d * x - b * z, d + a * z + b * y - c * x], l = Math.hypot(...q); q = q.map((v) => v / l); // it tumbles, then hangs level and swings
    const m = mat(q), s = 0.42 * Math.exp(-0.5 * this.t) * Math.cos(2.6 * this.t), want = unit([Math.cos(this.way) * s, Math.sin(this.way) * s, 1]), up = [m[2], m[5], m[8]]; let e = cross(up, want); const n = Math.hypot(...e), h = (Math.atan2(n, dot(up, want)) * (1 - Math.exp(-ds * 7 * open))) / 2;
    if (n > 1e-6) { e = e.map((v) => (v / n) * Math.sin(h)); const w = Math.cos(h); q = [w * q[0] - e[0] * q[1] - e[1] * q[2] - e[2] * q[3], w * q[1] + e[0] * q[0] + e[1] * q[3] - e[2] * q[2], w * q[2] - e[0] * q[3] + e[1] * q[0] + e[2] * q[1], w * q[3] + e[0] * q[2] - e[1] * q[1] + e[2] * q[0]]; } this.q = q;
  }
  // Remember where it is, at s seconds. then: how it was at s, for pictures that arrive late, or null if nobody had caught it yet
  keep(s) { const h = (this.past = this.past || []); if (h.length && s <= h[h.length - 1].s) return; h.push({ s, p: this.p.slice(), q: this.q.slice(), t: this.t, down: this.down }); while (h.length > 2 && h[1].s < s - 0.3) h.shift(); }
  then(s) { const k = (this.past || []).findLast((x) => x.s <= s); return k ? Object.assign(Object.create(Fall.prototype), this, k) : null; }
  crafts() { const m = mat(this.q), o = this.open, c = { p: this.p, m, c: LED[2], who: 2, on: 0.45 * Math.exp(-1.4 * this.t), shape: 1, big: this.big }; return o < 0.02 ? [c] : [c, { p: this.p, m: this.down ? m.map((x, i) => (i % 3 === 2 ? x * (0.12 + 0.88 * Math.exp(-this.down * 3)) : x)) : m, c: LED[2], on: 0, shape: 2, lift: this.down ? 0.1 : 0.95 * o, size: 0.72 * o }]; }
  // The net: it leaves as a bundle, eight weights pull it open on the way, and when the middle hits red the edge swings on around it. Then it sits tight
  net(S, V, least) {
    if (!this.gap || this.down > 1.5) return; const s = grown(dot(sub(this.p, V.eye), V.F), V.f, least), u = Math.min(1, this.t / this.reach), late = this.t - this.reach, { n, sx, sy, p } = this, m = mat(this.q), wide = (0.10 + 0.95 * Math.sin(u * 1.57) ** 0.8) * s, c = p.map((x, i) => x - this.gap[i] * (1 - u)), tint = INK[this.by].map((x) => 0.72 + 0.28 * x), a = (this.down ? 1 - this.down / 1.5 : 1) * clamp(this.t / 0.02, 0, 1);
    const knot = (i, j) => { // i, j: which crossing, -1 to 1. It flies corner first, so its cords run like diamonds
      const X = (i - j) * 0.7071, Y = (i + j) * 0.7071, q = Math.hypot(X, Y), k = q > 1 ? 1 / q : 1, x = X * k, y = Y * k, r = Math.min(1, q), fold = step(-0.004 + 0.02 * r, 0.10 + 0.16 * r, late), wave = 0.05 * Math.sin(9 * X + 31 * this.t) * Math.cos(7 * Y - 23 * this.t) * (1 - fold), back = (-0.34 * (1 - r * r) * Math.min(1, u * 1.4) + wave) * wide;
      const open = [0, 1, 2].map((e) => c[e] + (sx[e] * x + sy[e] * y) * wide + n[e] * back); if (fold <= 0) return open;
      const f = 2.9 * r, w = [0, 1, 2].map((e) => (sx[e] * (x / (r || 1)) + sy[e] * (y / (r || 1))) * Math.sin(f) - n[e] * Math.cos(f)), b = [0, 1, 2].map((e) => m[e] * w[0] + m[e + 3] * w[1] + m[e + 6] * w[2]), tight = step(0.1, 0.5, late), R = 0.44 - 0.17 * tight, h = 0.44 - 0.32 * tight, l = 1 / Math.sqrt((b[0] * b[0] + b[1] * b[1]) / (R * R) + (b[2] * b[2]) / (h * h) || 1), z = 1 + 0.05 * Math.sin(5 * i + 3 * j); // on a flat egg around the drone
      return [0, 1, 2].map((e) => open[e] + (p[e] + w[e] * l * z * s - open[e]) * fold);
    };
    const K = Array.from({ length: MESH }, (_, i) => Array.from({ length: MESH }, (_, j) => knot((i - HALF) / HALF, (j - HALF) / HALF)));
    for (let i = 0; i < MESH; i++) { const rim = i === 0 || i === MESH - 1; S.line(K[i], rim ? 1.5 : 0.9, tint, (rim ? 0.95 : 0.62) * a); S.line(K.map((L) => L[i]), rim ? 1.5 : 0.9, tint, (rim ? 0.95 : 0.62) * a); }
    for (const [i, j] of [[0, 0], [0, HALF], [0, 8], [HALF, 0], [HALF, 8], [8, 0], [8, HALF], [8, 8]]) S.glow(K[i][j], 0.05 * s, tint, 0.2, 0.8 * a);
  }
  strings(S, V, least) { this.net(S, V, least); const o = this.open; if (o < 0.1 || this.down) return; const m = mat(this.q), s = grown(dot(sub(this.p, V.eye), V.F), V.f, least), z = 0.95 * o + 0.115; for (let k = 0; k < 12; k++) { const x = Math.cos(k * 0.5236) * 0.71 * o, y = Math.sin(k * 0.5236) * 0.71 * o; S.line([this.p, this.p.map((v, i) => v + (m[i * 3] * x + m[i * 3 + 1] * y + m[i * 3 + 2] * z) * s)], 0.7, [0.82, 0.84, 0.87], 0.55); } }
}
