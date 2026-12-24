// The long view: where should the two of them fly while red is still far away and there's a person flying it?
//
// They know how likely each way is (people.js). For every way they work out when either of them could be on it at the earliest, and then
// they fly wherever that's soonest on average, with the likelier ways counting more:
//
//   seconds until they have it = sum over all ways of   chance x min(A's time, B's time)
//
// If somebody does the thing they see coming, they're already there. If not, the head start (see trap() in brain.js) still counts too, so
// they never leave a way wide open just because it's unlikely.
import { ENV, WAYS } from './geom.js';
import { M, K, WHEN, T, PATH, SHARP, paths, reasons, chances } from './people.js';
const FIRST = 0.4, MISS = 1.5, STAY = 0.03, TOP = 24; // s it flies one way before it may change its mind, what being too late costs on top (per second), how much better something new has to be, and how many ways they look into
const SOME = WAYS.filter((_, i) => i % 3 === 0);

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
export class Plan { // (which way to go in the end is settled in trap() in brain.js: it weighs this against every other way in)
  constructor(V) { this.V = V; const F = (n) => new Float64Array(n); this.all = F(M * PATH); this.F = F(M * K); this.P = F(M); this.x = F(TOP * PATH); this.w = F(TOP); this.id = new Int32Array(TOP); this.mine = F(TOP); this.theirs = F(TOP); this.time = F(TOP); this.from = [0, 0, 0]; this.head = null; this.t = -9; this.secs = 0; }
  // the ways red could take from e, and how likely each is. H: how it has been flying, Ar: how hard it can push, team: [me, partner], b: what's known about people
  guess(e, H, top, Ar, team, A, b) {
    this.from = e.p; paths(e, H.w, top, Ar, this.all); reasons(e, H, top, team, this.V, A, this.all, this.F); const P = chances(b, this.F, this.P, SHARP), L = Array.from(P.keys()).sort((i, j) => P[j] - P[i]); let sum = 0; for (let i = 0; i < TOP; i++) sum += P[L[i]];
    for (let i = 0; i < TOP; i++) { this.id[i] = L[i]; this.w[i] = P[L[i]] / sum; for (let c = 0, o = L[i] * PATH; c < PATH; c++) this.x[i * PATH + c] = this.all[o + c]; }
  }
  // headings worth trying for somebody at q: one for every way, straight to where it would get onto it, and a few all around
  tries(q, A) { const { x, V } = this, L = SOME.slice(); for (let j = 0; j < TOP; j++) { const t = meet(q.p, q.v, V, A, x, j, 0); let k = 0; while (k < T - 1 && WHEN[k] < t) k++; const o = j * PATH + k * 3, a = x[o] - q.p[0], b = x[o + 1] - q.p[1], c = x[o + 2] - q.p[2], l = Math.sqrt(a * a + b * b + c * c) || 1; L.push([a / l, b / l, c / l]); } return L; }
  // the best heading for somebody, given when the other one would get to each way. slope: what a meter this way or that way does to the head start
  best(q, A, heads, other, last, slope, out) {
    const { x, w, V, time } = this; let J = 1e9, u = null;
    for (const h of heads) { after(q.p, q.v, V, A, h, FIRST); let s = h === last ? -STAY : 0; if (slope) s += slope[0] * (P2[0] - q.p[0]) + slope[1] * (P2[1] - q.p[1]) + slope[2] * (P2[2] - q.p[2]); for (let j = 0; j < TOP && s < J; j++) { const t = (time[j] = meet(P2, V2, V, A, x, j, FIRST)); s += w[j] * (other && other[j] < t ? other[j] : t); } if (s < J) { J = s; u = h; out.set(time); } } return u;
  }
  // seconds until somebody is on it, on average, if I were at p going v in s seconds and the partner does what it's expected to
  worth(p, v, A, s) { let J = 0; for (let j = 0; j < TOP; j++) { const t = meet(p, v, this.V, A, this.x, j, s), o = this.theirs[j]; J += this.w[j] * (o < t ? o : t); } return J; }
  // I'm going that way after all. For the partner's sake, and for the page: when will I be on each?
  took(me, A, go) { const l = Math.sqrt(go[0] * go[0] + go[1] * go[1] + go[2] * go[2]) || 1; this.head = [go[0] / l, go[1] / l, go[2] / l]; after(me.p, me.v, this.V, A, this.head, FIRST); let s = 0; for (let j = 0; j < TOP; j++) { this.mine[j] = meet(P2, V2, this.V, A, this.x, j, FIRST); s += this.w[j] * Math.min(this.mine[j], this.theirs[j]); } this.secs = s; }
  // where should I fly? First work out what the partner will do, given what I was up to, then fill in what that leaves open
  think(team, A, slope, now) {
    const { x, V, mine, theirs, w } = this, [me, pal] = team; if (now - this.t > 0.3) this.head = null; this.t = now; theirs.fill(1e9);
    if (pal) { if (this.head) { after(me.p, me.v, V, A, this.head, FIRST); for (let j = 0; j < TOP; j++) mine[j] = meet(P2, V2, V, A, x, j, FIRST); } this.best(pal, A, this.tries(pal, A), this.head ? mine : null, null, null, theirs); }
    const L = this.tries(me, A); if (this.head) L.push(this.head); this.head = this.best(me, A, L, pal ? theirs : null, this.head, slope, mine); let s = 0; for (let j = 0; j < TOP; j++) s += w[j] * Math.min(mine[j], theirs[j]); this.secs = s; return this.head;
  }
}
