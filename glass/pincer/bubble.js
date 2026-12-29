// The bubble: everywhere the red can still get to before one of them does. The brain works out where each of 44 ways out ends;
// this stretches a smooth skin over those ends and lets it move like one.
import { WAYS, cross, sub, dot, unit, clamp } from './geom.js';

const N = 4, K = 11, NEAR = 9, n = WAYS.length, TRIS = [];
{ // which three neighbours make a facet
  const W = WAYS.map((w, i) => w.map((x, k) => x + 1e-4 * Math.sin(i * 12.9 + k * 78.2)));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const m = cross(sub(W[j], W[i]), sub(W[k], W[i])), d = dot(m, W[i]); let up = false, down = false; for (let q = 0; q < n && !(up && down); q++) if (q !== i && q !== j && q !== k) { if (dot(m, W[q]) > d) up = true; else down = true; }
    if (!(up && down)) TRIS.push(up ? [i, k, j] : [i, j, k]); // seen from outside, anticlockwise
  }
}
// every facet gets cut up finer, and each new corner follows its nearest nine ways
const V = [], F = [], CORNER = []; // CORNER: which of them is the end of each way
for (const [a, b, c] of TRIS) {
  const at = new Map(); for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const k = N - i - j, bary = [i / N, j / N, k / N], d = unit([0, 1, 2].map((q) => WAYS[a][q] * bary[0] + WAYS[b][q] * bary[1] + WAYS[c][q] * bary[2])); const w = WAYS.map((x, q) => [q, Math.exp(K * (dot(x, d) - 1))]).sort((x, y) => y[1] - x[1]).slice(0, NEAR), s = w.reduce((t, x) => t + x[1], 0); for (const [u, w] of [[i, a], [j, b], [k, c]]) if (u === N) CORNER[w] = V.length; at.set(i * 9 + j, V.length); V.push({ bary, w: w.map(([q, v]) => [q, v / s]) }); }
  const id = (i, j) => at.get(i * 9 + j); for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { F.push(id(i, j), id(i + 1, j), id(i, j + 1)); if (j < N - i - 1) F.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)); }
}
const IDX = Int32Array.from(V.flatMap((v) => v.w.map((x) => x[0]))), WGT = Float32Array.from(V.flatMap((v) => v.w.map((x) => x[1])));

export class Bubble {
  constructor(colors) { this.colors = colors; this.end = Float32Array.from({ length: n * 3 }, () => 0); this.mix = new Float32Array(n * 3).fill(1 / 3); this.nor = new Float32Array(n * 3); this.data = new Float32Array(V.length * 12); this.index = Uint16Array.from(F); this.a = 0; this.grow = 0.15; this.fresh = true; this.at = [0, 0, 0]; V.forEach((v, i) => this.data.set(v.bary, i * 12 + 6)); }
  // b: what the brain says. p: where the red is right now. on: whether to show it, and then it swells up from the red. dt: seconds
  move(b, p, on, dt) {
    this.a += ((on && b ? 1 : 0) - this.a) * (1 - Math.exp(-dt / (on ? 0.25 : 0.12))); if (!b) return; if (this.a < 0.03 && on) { this.fresh = true; this.grow = 0.15; } this.grow += (1 - this.grow) * (1 - Math.exp(-dt / 0.35)); const g = this.grow, k = this.fresh ? 1 : 1 - Math.exp(-dt / 0.10), E = this.end, M = this.mix; this.fresh = false; this.at = p;
    for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) { const o = j * 3 + c; E[o] += ((b.end[j][c] - b.p[c]) * g - E[o]) * k; M[o] += ((b.who[j] === (c === 2 ? -1 : c) ? 1 : 0) - M[o]) * k; }
    const Q = this.nor; Q.fill(0); for (const [i, j, l] of TRIS) { const ax = E[j * 3] - E[i * 3], ay = E[j * 3 + 1] - E[i * 3 + 1], az = E[j * 3 + 2] - E[i * 3 + 2], bx = E[l * 3] - E[i * 3], by = E[l * 3 + 1] - E[i * 3 + 1], bz = E[l * 3 + 2] - E[i * 3 + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); for (const q of [i, j, l]) { Q[q * 3] += x * m; Q[q * 3 + 1] += y * m; Q[q * 3 + 2] += z * m; } }
    const D = this.data; for (let i = 0; i < V.length; i++) { let x = 0, y = 0, z = 0, u = 0, v = 0, w = 0, r = 0, s = 0, t = 0; for (let q = 0; q < NEAR; q++) { const o = IDX[i * NEAR + q] * 3, g = WGT[i * NEAR + q]; x += E[o] * g; y += E[o + 1] * g; z += E[o + 2] * g; u += Q[o] * g; v += Q[o + 1] * g; w += Q[o + 2] * g; r += M[o] * g; s += M[o + 1] * g; t += M[o + 2] * g; } const o = i * 12; D[o] = p[0] + x; D[o + 1] = p[1] + y; D[o + 2] = Math.max(0.2, p[2] + z); D[o + 3] = u; D[o + 4] = v; D[o + 5] = w; D[o + 9] = r; D[o + 10] = s; D[o + 11] = t; }
  }
  // where way j ends on the skin, and how open it still is
  tip(j) { const o = CORNER[j] * 12; return [this.data[o], this.data[o + 1], this.data[o + 2]]; }
  open(j) { return clamp(this.mix[j * 3 + 2], 0, 1); }
}
