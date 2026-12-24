// The long view: where will a person who's flying red want to go, and who'd be there first?
//
// They know how likely each of 60 ways is (people.js). A and B shut the ways in to the landing spot, and with a person flying they don't treat
// all of those alike any more: a way in counts for more the likelier it is that people start off like that. That's lean(). The rest of this
// file works out when either of them could be on the likeliest ways, which is what the page shows.
import { ENV } from './geom.js';
import { M, K, WHEN, T, PATH, SHARP, paths, reasons, chances } from './people.js';
const FIRST = 0.4, MISS = 1.5, TOP = 24; // s it flies one way, what being too late costs on top (per second), and how many ways they look into

// How long until somebody at p, going v, can be on path j? late: seconds that are gone already. If it never can: how long the paths are and then some
function meet(p, v, V, A, x, j, late) {
  const vv = V * V + v[0] * v[0] + v[1] * v[1] + v[2] * v[2], half = 1 / (2 * A); let was = 1e9, then = 0, best = 1e9;
  for (let k = 0, o = j * PATH; k < T; k++, o += 3) { // the same formula as flyTime() in geom.js
    const a = x[o] - p[0], b = x[o + 1] - p[1], c = x[o + 2] - p[2], d = Math.sqrt(a * a + b * b + c * c) || 1e-6, t = Math.sqrt(Math.max(0, vv - (2 * V * (a * v[0] + b * v[1] + c * v[2])) / d)) * half, q = a - v[0] * t, r = b - v[1] * t, s = c - v[2] * t;
    const m = late + t + Math.max(0, Math.sqrt(q * q + r * r + s * s) - ENV.tag) / V - WHEN[k]; if (m <= 0) return was > 1e8 ? Math.max(late, WHEN[k] + m) : then + ((WHEN[k] - then) * was) / (was - m); was = m; then = WHEN[k]; if (m < best) best = m;
  }
  return WHEN[T - 1] + MISS * best;
}
const P2 = [0, 0, 0], V2 = [0, 0, 0];
function after(p, v, V, A, u, s) { // where it is and how fast after flying toward u for s seconds
  const x = u[0] * V - v[0], y = u[1] * V - v[1], z = u[2] * V - v[2], ta = Math.sqrt(x * x + y * y + z * z) / A, f = s < ta ? (s * s) / (2 * ta) : s - ta / 2, g = s < ta ? s / ta : 1;
  P2[0] = p[0] + v[0] * s + x * f; P2[1] = p[1] + v[1] * s + y * f; P2[2] = p[2] + v[2] * s + z * f; V2[0] = v[0] + x * g; V2[1] = v[1] + y * g; V2[2] = v[2] + z * g;
}
export class Plan {
  constructor(V) { this.V = V; const F = (n) => new Float64Array(n); this.all = F(M * PATH); this.F = F(M * K); this.P = F(M); this.x = F(TOP * PATH); this.w = F(TOP); this.id = new Int32Array(TOP); this.mine = F(TOP); this.theirs = F(TOP); this.from = [0, 0, 0]; this.head = null; this.t = -9; this.secs = 0; }
  // the ways red could take from e, and how likely each is. H: how it has been flying, Ar: how hard it can push, team: [me, partner], b: what's known about people
  guess(e, H, top, Ar, team, A, b) {
    this.from = e.p; paths(e, H.w, top, Ar, this.all); reasons(e, H, top, team, this.V, A, this.all, this.F); const P = chances(b, this.F, this.P, SHARP), L = Array.from(P.keys()).sort((i, j) => P[j] - P[i]); let sum = 0; for (let i = 0; i < TOP; i++) sum += P[L[i]];
    for (let i = 0; i < TOP; i++) { this.id[i] = L[i]; this.w[i] = P[L[i]] / sum; for (let c = 0, o = L[i] * PATH; c < PATH; c++) this.x[i * PATH + c] = this.all[o + c]; }
  }
  // How much should each of these ways to start off count? 1 is as much as any other. trust: how far to go by the guesses
  lean(ways, trust) {
    const { all, from, P } = this, D = []; for (let i = 0; i < M; i++) { const o = i * PATH + 9, a = all[o] - from[0], b = all[o + 1] - from[1], c = all[o + 2] - from[2], l = Math.sqrt(a * a + b * b + c * c) || 1; D.push([a / l, b / l, c / l]); } // where each is headed 1.2 s from now
    const L = ways.map((w) => { let s = 0; for (let i = 0; i < M; i++) s += P[i] * Math.exp(6 * (w[0] * D[i][0] + w[1] * D[i][1] + w[2] * D[i][2] - 1)); return s; }), m = L.reduce((a, b) => a + b, 0) / L.length || 1; return L.map((q) => 1 - trust + (trust * q) / m);
  }
  // I'm going that way, and the partner goes on like it is: when is either of us on each of the likeliest ways?
  took(team, A, go, now) {
    const l = Math.sqrt(go[0] * go[0] + go[1] * go[1] + go[2] * go[2]) || 1, { x, V, mine, theirs, w } = this, [me, pal] = team; this.t = now; this.head = [go[0] / l, go[1] / l, go[2] / l]; after(me.p, me.v, V, A, this.head, FIRST); let s = 0;
    for (let j = 0; j < TOP; j++) { mine[j] = meet(P2, V2, V, A, x, j, FIRST); theirs[j] = pal ? meet(pal.p, pal.v, V, A, x, j, 0) : 1e9; s += w[j] * Math.min(mine[j], theirs[j]); } this.secs = s;
  }
}
