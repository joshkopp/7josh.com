// Red's own pilot, for when nobody flies it by hand. It wants to get to the landing spot and A and B are in the way.
//
// It looks around ten times a second, only knows about what it could really have seen, and that a quarter of a second late. Every now and
// then, or at once when somebody is about to get it, it picks a new way to go: each of 29 ways gets points for the reasons below, and the one
// with the most points wins. How much each reason counts isn't written by hand any more. It's practice (learn/arms.mjs), and it goes on
// practising on the page (Lessons, further down). Nothing A and B are made of ever loads this file.
import { PAD, ENV, R, clamp, cross, dist, dot, len, sub, toPad, unit } from './geom.js';
import { SKILL } from './skill.js';

export const WHY = [
  'toward the landing spot', 'even more so when it’s near', 'far from both, soon', 'far from both, later', 'straight on', 'against the way the nearest slides', 'away from the nearest', 'sideways to the nearest', 'up', 'at its usual height', 'not into one of them',
  'whim', 'how close before it dodges', 'how long it sticks with a dodge', 'how long it sticks with a way', 'usual height',
];
export const N = WHY.length, START = [1.2, 1, 1, 0.6, 0.3, 0.5, 0.3, 0.5, 0, 0.5, 1, 0.6, 0.8, 0.45, 0.5, 45], STEP = [0.4, 0.5, 0.4, 0.4, 0.2, 0.3, 0.3, 0.3, 0.2, 0.3, 0.5, 0.2, 0.2, 0.12, 0.15, 12]; // where practice began, and how far one try may stray (1 standard deviation)
const MIN = [0, 0, -3, -3, -3, -3, -3, -3, -3, 0, -1, 0.15, 0.3, 0.25, 0.3, 12], MAX = [6, 6, 6, 6, 3, 4, 4, 4, 3, 4, 6, 2, 1.6, 0.9, 1.2, 140]; // nobody is quicker than a person could be, and nobody is without whims
export const tame = (w) => w.map((x, i) => clamp(x, MIN[i], MAX[i]));
const AROUND = []; for (const e of [-0.6, 0, 0.6]) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + (e ? 0.39 : 0), c = Math.cos(e); AROUND.push([Math.cos(a) * c, Math.sin(a) * c, Math.sin(e)]); }

// b: the drone (p, v, rng, saw: what it has seen of A and B, act, until, rest, go), now: s, top: its top speed, foe: theirs, w: how much each reason counts
export function decide(b, now, top, foe, w) {
  const r = b.rng, threats = b.saw.filter((s) => s && now - s.t < 1.2).map((s) => ({ p: s.p.map((x, i) => x + s.v[i] * (now - s.t + 0.25)), v: s.v }));
  let near = null, tti = 1e9; for (const q of threats) { const e = sub(b.p, q.p), d = len(e) || 1, close = dot(sub(q.v, b.v), e) / d, t = Math.max(0, d - ENV.tag) / Math.max(close, 0.25 * foe); if (t < tti) { tti = t; near = { q, u: e.map((x) => x / d), d }; } }
  const dodge = tti < w[12] * (0.75 + 0.5 * r()) && now > b.rest; if (now < b.until && !(dodge && b.act !== 'break')) return;
  const D = toPad(b.p), g = unit(sub([PAD[0], PAD[1], PAD[2] + 2], b.p)), side = unit(cross(g, [0, 0, 1])), up = cross(side, g), sp = len(b.v) || 1, fwd = b.v.map((x) => x / sp), c = near ? Math.exp(-tti / 0.8) : 0, slide = near ? sub(near.q.v, near.u.map((x) => x * dot(near.q.v, near.u))) : [0, 0, 0], sl = len(slide) || 1;
  const tries = [...AROUND, g, ...[[1, 0], [-1, 0], [0, 1], [0.7, 0.7]].map(([x, y]) => unit(g.map((q, i) => q + 0.42 * (side[i] * x + up[i] * y))))]; let best = -1e9;
  for (const d of tries) {
    const at = (h) => [b.p[0] + d[0] * top * h, b.p[1] + d[1] * top * h, Math.max(R, b.p[2] + d[2] * top * h)]; if (b.p[2] + d[2] * top * 0.5 < 1 && D > 40) continue;
    const far = (h) => { const to = at(h); let m = 1e9; for (const q of threats) m = Math.min(m, dist(to, q.p.map((x, i) => x + q.v[i] * h * 0.6))); return Math.min(1.5, m / (foe * h + top)); }, home = dot(d, g), away = near ? dot(d, near.u) : 0;
    let J = w[0] * home + w[1] * home * Math.exp(-D / 80) + w[4] * dot(d, fwd) + w[8] * d[2] - (w[9] * Math.abs(at(0.8)[2] - w[15]) * Math.min(1, D / 120)) / 40 + w[11] * r();
    if (threats.length) J += w[2] * far(0.8) + w[3] * far(1.8) - w[5] * c * (dot(d, slide) / sl) * Math.min(1, sl / 5) + w[6] * c * away + w[7] * c * (1 - Math.abs(away));
    for (const q of threats) { const e = sub(q.p, b.p), l = len(e) || 1; J -= w[10] * Math.exp(8 * (dot(d, e) / l - 1) - l / 60); }
    if (J > best) { best = J; b.go = d; }
  }
  if (dodge) { b.act = 'break'; b.until = now + w[13] * (0.7 + 0.6 * r()); b.rest = b.until + 0.1 + 0.2 * r(); } else { b.act = threats.length ? 'run' : 'calm'; b.until = now + w[14] * (0.7 + 0.8 * r()); }
}

// ---------------- it keeps learning ----------------
// Every flight it tries something a bit different, and remembers what worked. That's all: the numbers move toward the tries that got
// further than usual and away from the ones that didn't (evolution strategies). mu: what it goes by, mean: how well a flight usually goes
export class Lessons {
  constructor(o, rate = 0.03) { this.mu = o?.mu?.length === N && o.mu.every(Number.isFinite) ? o.mu.slice() : SKILL.w.slice(); this.n = o?.n || 0; this.mean = o?.mean ?? 0.5; this.rate = rate; this.eps = null; }
  // the next flight's numbers. r: a random number maker
  next(gauss) { this.eps = this.eps && this.odd ? this.eps.map((x) => -x) : this.mu.map(() => gauss()); this.odd = !this.odd; return tame(this.mu.map((x, i) => x + 0.35 * STEP[i] * this.eps[i])); } // every second try is the opposite of the one before
  // how did that go? score: 0 to 1, see worth()
  hear(eps, score) { this.n++; const k = this.rate * (score - this.mean) * 2; this.mean += (score - this.mean) * 0.05; this.mu = tame(this.mu.map((x, i) => x + STEP[i] * (k * eps[i] * 3 - 0.002 * ((x - SKILL.w[i]) / STEP[i])))); }
  get keep() { return { mu: this.mu.map((x) => +x.toFixed(4)), n: this.n, mean: +this.mean.toFixed(4) }; }
}
// what a flight was worth: getting there is everything, but nearly getting there beats being caught right away. from: how far off it started, nearest: how near it got, secs: how long it lasted
export const worth = (how, from, nearest, secs) => (how === 'home' ? 1 : 0.4 * clamp(1 - nearest / from, 0, 1) + 0.1 * Math.min(1, secs / 30));
