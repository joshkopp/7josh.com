/* turns what every camera saw into people in the room.
   each joint of each person is its own little filter: where it is, how fast it's going, and how unsure we are in every direction.
   a camera only knows the direction to a joint, so it only squeezes the doubt sideways. a second camera from another side squeezes the rest */
import { NJ, J, FLIP, add, sub, mul, dot, len, unit, cross, mv, tv, median, quant, project, toCam, ray, lift, meet } from './geo.js';

export const K = { doubt: .24, gate: 8, pair: .09, far: .16, alone: 1, solo: .2, hold: 6 };
const CORE = [0, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14], ALL = [...Array(NJ).keys()], JERK = ALL.map(j => [7, 8, 13, 14, 15, 16, 17, 18].includes(j) ? 9 : [5, 6, 11, 12].includes(j) ? 6 : 3.5);
const REACH = [.95, .95, .95, .75, .75, .95, .95, 1.1, 1.1, 0, 0, .62, .62, 1.05, 1.05, 1.1, 1.1, 1.2, 1.2], BONES = [[9, 10, .5], [3, 4, .6], [3, 5, .48], [4, 6, .48], [5, 7, .42], [6, 8, .42], [9, 11, .62], [10, 12, .62], [11, 13, .62], [12, 14, .62], [13, 15, .25], [14, 16, .25], [13, 17, .36], [14, 18, .36]];
/* could this be one person? thighs, shins, back and shoulders all about the right length */
const shape = P => { let n = 0, bad = 0; for (const [a, b, lo, hi] of [[9, 11, .26, .56], [10, 12, .26, .56], [11, 13, .26, .56], [12, 14, .26, .56], [3, 9, .33, .72], [4, 10, .33, .72], [3, 4, .12, .56], [9, 10, .06, .42]]) if (P[a] && P[b]) { n++; const l = len(sub(P[a], P[b])); if (l < lo || l > hi) bad++; } return n < 3 || bad <= n * .34; };
const flipped = p => { const o = new Array(p.length); for (let j = 0; j < NJ; j++) for (let q = 0; q < 6; q++) o[j * 6 + q] = p[FLIP[j] * 6 + q]; return o; };

class Joint {
  constructor(p, S) { this.x = [p[0], p[1], p[2], 0, 0, 0]; const P = this.P = new Float64Array(36); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) P[i * 6 + k] = S[i * 3 + k]; P[21] = P[28] = P[35] = 1.2; this.t2 = -9; this.seen = -9; this.by = {}; }
  ahead(d, a, slow = .9) { /* let time pass: it keeps going, and we get less sure */
    const { x, P } = this; if (d <= 0) return; const fade = Math.exp(-d * slow); for (let i = 0; i < 3; i++) { x[i] += x[i + 3] * d; x[i + 3] *= fade; }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) P[i * 6 + k] += d * P[(i + 3) * 6 + k]; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) P[i * 6 + k] += d * P[i * 6 + k + 3];
    const q = a * a * d; for (let i = 0; i < 3; i++) { P[i * 7] += q * d * d / 3 + 2e-5 * d; P[i * 6 + i + 3] += q * d / 2; P[(i + 3) * 6 + i] += q * d / 2; P[(i + 3) * 7] += q; }
  }
  /* one number measured: z = h . x + noise */
  nudge(h, r, R) { const { x, P } = this, k = new Float64Array(6); let s = R; for (let i = 0; i < 6; i++) { let v = 0; for (let j = 0; j < 6; j++) v += P[i * 6 + j] * h[j]; k[i] = v; } for (let i = 0; i < 6; i++) s += h[i] * k[i]; for (let i = 0; i < 6; i++) x[i] += k[i] / s * r; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) P[i * 6 + j] -= k[i] * k[j] / s; }
  get p() { return [this.x[0], this.x[1], this.x[2]]; }
  get sd() { return Math.sqrt(Math.max(this.P[0], this.P[7], this.P[14])); }
}
const slope = (c, p) => { /* how a point on the picture moves when the point in the room does */
  const q = toCam(c, p); if (q[2] < .15) return null; const x = q[0] / q[2], y = q[1] / q[2], K = c.k || 0, d = 1 + K * (x * x + y * y), ux = c.f * (d + 2 * K * x * x), uy = c.f * 2 * K * x * y, vy = c.f * (d + 2 * K * y * y), z = 1 / q[2], a = [ux * z, uy * z, -(ux * x + uy * y) * z], b = [uy * z, vy * z, -(uy * x + vy * y) * z];
  return { u: c.f * x * d, v: c.f * y * d, z: q[2], a: mv(c.R, a), b: mv(c.R, b) };
};
const noise = (c, z) => .004 ** 2 + ((.042 + .12 * Math.min(.5, c.sd || 0)) * c.f / z) ** 2;     // a few pixels, plus the detector never quite agreeing where a hip is

export class Tracker {
  constructor() { this.cams = new Map(); this.people = []; this.gone = []; this.next = 1; this.t = 0; this.q = []; this.loose = []; this.odd = new Map(); this.stat = new Map(); this.height = null; }
  setCams(cs, scale = 1) { this.cams = new Map(Object.entries(cs)); if (scale !== 1) for (const p of this.people) { for (const j of p.j) if (j) for (let i = 0; i < 6; i++) j.x[i] *= scale; p.hs = p.hs.map(h => h * scale); } else { this.people = []; this.gone = []; this.next = 1; } this.loose = []; this.odd.clear(); this.stat.clear(); this.knocked = null; }
  /* the cameras' places changed a little, or one came or went. the people didn't, so keep them, just less sure */
  place(cs, shake = .12) { const old = this.cams; if (shake > .2) { /* a big change: look at everybody afresh, but remember who they were */ for (const p of this.people) if (p.age > .5 && p.hip()) this.gone.push({ id: p.id, at: p.hip(), t: this.t - 1.3, h: p.tall }); this.people = []; } this.cams = new Map(Object.entries(cs)); for (const p of this.people) { for (const k in p.saw) if (!this.cams.has(k)) delete p.saw[k]; p.res = {}; p.bad = 0; for (const j of p.j) if (j) { for (let i = 0; i < 3; i++) j.P[i * 7] += shake * shake; for (const k in j.by) if (!this.cams.has(k)) delete j.by[k]; } } for (const k of [...this.stat.keys(), ...this.odd.keys()]) if (!this.cams.has(k) || !old.has(k) || shake > .02) { this.stat.delete(k); this.odd.delete(k); } this.loose = this.loose.filter(l => this.cams.has(l.c)); this.q = this.q.filter(m => this.cams.has(m.c)); this.knocked = null; }
  push(m) { const c = this.cams.get(m.c); if (!c) return; m = { ...m, t: m.t - (c.dt || 0) }; let i = this.q.length; while (i && this.q[i - 1].t > m.t) i--; this.q.splice(i, 0, m); if (this.q.length > 400) this.q.shift(); }
  /* frames are used in the order they were taken, not the order they turned up, so everybody gets a moment to arrive */
  run(now, hold = .07) { while (this.q.length && this.q[0].t <= now - hold) this.eat(this.q.shift()); for (const p of [...this.people]) { const q = now - p.last; if (q > 2.6 || (p.age < .6 && q > .7)) { this.drop(p); } } this.gone = this.gone.filter(g => now - g.t < 12); this.now = now; }
  drop(p) { this.people.splice(this.people.indexOf(p), 1); if (p.age > 1.5) this.gone.push({ id: p.id, at: p.hip(), t: p.last, h: p.tall }); }

  eat(m) {
    const c = this.cams.get(m.c); if (!c) return; const t = m.t; if (t > this.t) { const d = Math.min(1, t - this.t); for (const p of this.people) p.ahead(d); this.t = t; } const late = Math.max(0, this.t - t); if (late > .5) return;
    const dets = m.p.map(p => ({ p, f: null, L: lift(c, p, this.scale || 1) })), ps = this.people, cost = ps.map(p => dets.map(d => this.fit(p, c, d, late))), got = match(cost, K.gate), un = new Set(dets.keys()), hit = [];
    const out = this.knocked === m.c && this.cams.size > 2; got.forEach((k, i) => { if (k < 0) return; const d = dets[k]; if (out) { hit.push(ps[i]); return; } un.delete(k); hit.push(ps[i]); ps[i].see(m.c, c, cost[i][k].flip ? (d.f ||= flipped(d.p)) : d.p, t, late, this); });
    if (out) { this.watch(m.c, c, t, hit, dets.length); return; } /* knocked: the others carry on without it */
    for (const p of [...hit]) if (p.doubt(t, this)) { this.people.splice(this.people.indexOf(p), 1); if (p.age > 2) this.gone.push({ id: p.id, at: p.hip(), t, h: p.tall }); hit.splice(hit.indexOf(p), 1); }
    for (const a of hit) for (const b of hit) if (a !== b) a.not.set(b, t);
    this.watch(m.c, c, t, hit, dets.length); if (c.off) return;
    /* anybody left over might be somebody new */
    this.loose = this.loose.filter(l => t - l.t < .6);
    for (const k of un) { const p = dets[k].p, sure = ALL.reduce((a, j) => a + (p[j * 6 + 2] > .5), 0); if (sure < 7 || dets.some((d, i) => i !== k && within(p, d.p))) continue; const L = dets[k].L; if (!L || L.t[2] > 14) continue; const at = add(mv(c.R, mul(add(L.P[9], L.P[10]), .5)), c.C);
      let l = this.loose.find(l => l.c === m.c && t > l.t && near2(l.p, p) < .09); if (!l) { l = { c: m.c, n: 0, since: t }; this.loose.push(l); } Object.assign(l, { t, p, L, at, n: l.n + 1 }); }
    this.pairUp(t); this.alone(t); if (t - (this.tidied || 0) > .15) { this.tidied = t; this.merge(t); }
  }
  /* how badly this body in the picture fits that person. 0 is perfect */
  fit(p, c, d, late) {
    const pr = p.j.map(j => { if (!j) return null; const q = late ? sub(j.p, mul([j.x[3], j.x[4], j.x[5]], late)) : j.p, s = slope(c, q); if (!s) return null; let va = 0, vb = 0; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const P = j.P[i * 6 + k]; va += s.a[i] * P * s.a[k]; vb += s.b[i] * P * s.b[k]; } const R = noise(c, s.z); return [s.u, s.v, va + R, vb + R, Math.log((va + R) / R * (vb + R) / R) / 2]; });
    const go = o => { let e = 0, n = 0; for (const j of CORE) { const q = pr[j]; if (!q || o[j * 6 + 2] < .5) continue; e += Math.min(16, ((o[j * 6] - q[0]) ** 2 / q[2] + (o[j * 6 + 1] - q[1]) ** 2 / q[3]) / 2) + q[4]; n++; } return n > 3 ? e / n : 99; };
    /* and is it about as far away as its size says? */
    let far = 0; const h = p.hip(); if (d.L && h) { const z = toCam(c, h)[2], hz = d.L.t[2]; if (z > .3 && this.t - p.last < .5 && p.age > .4 && p.eyes(this.t) < 2 && Math.abs(Math.log(z / hz / (p.big || 1))) > .42) return { v: 99, flip: false }; /* nobody jumps that far between two frames */ if (z > .3) far = Math.min(6, (Math.log(z / hz / (p.big || 1)) / (p.eyes(this.t) > 1 ? K.far : K.solo)) ** 2 * .5); }
    const a = go(d.p) + far; d.f ||= flipped(d.p); const b = go(d.f) + far; return b < a * .55 && a > 1.5 ? { v: b + .2, flip: true } : { v: a, flip: false };
  }
  /* two cameras, one body: every pair of lines should nearly touch */
  same(ca, a, cb, b) {
    const go = q => { const e = [], P = new Array(NJ).fill(null); for (let j = 0; j < NJ; j++) if (a[j * 6 + 2] > .5 && q[j * 6 + 2] > .5) { const m = meet([[ca.C, ray(ca, a[j * 6], a[j * 6 + 1])], [cb.C, ray(cb, q[j * 6], q[j * 6 + 1])]]); if (m) { P[j] = m.p; if (j > 2 || !j) e.push(m.e); } } return e.length > 4 ? { e: median(e), P } : { e: 9 }; };
    const x = go(b), fb = flipped(b), y = go(fb), r = y.e < x.e * .55 ? { ...y, b: fb } : { ...x, b }; if (r.e > K.pair || !shape(r.P)) return null;
    /* two people can line up by accident. their sizes give it away */
    const hip = r.P[9] && r.P[10] ? mul(add(r.P[9], r.P[10]), .5) : r.P.find(Boolean); const ks = []; for (const [c, p] of [[ca, a], [cb, b]]) { const L = lift(c, p, this.scale || 1); if (!L) return null; const k = Math.log(toCam(c, hip)[2] / L.t[2]); if (!(Math.abs(k) < .36)) return null; ks.push(k); } if (Math.abs(ks[0] - ks[1]) > .3) return null; r.score = r.e / .04 + Math.abs(ks[0] - ks[1]) / .1 + Math.abs(ks[0] + ks[1]) / .3; r.big = Math.exp((ks[0] + ks[1]) / 2); return r;
  }
  pairUp(t) {
    for (let go = true; go;) { go = false; let best = null; for (const a of this.loose) for (const b of this.loose) if (a.c < b.c && Math.abs(a.t - b.t) < .13) { const ca = this.cams.get(a.c), cb = this.cams.get(b.c); if (ca.off || cb.off) continue; const s = this.same(ca, a.p, cb, b.p); if (s && (!best || s.score < best.s.score)) best = { a, b, s, ca, cb }; }
      if (best) { const { a, b, s } = best; this.loose = this.loose.filter(l => l !== a && l !== b); const near = this.people.find(p => p.mean(s.P) < .3); if (near) { near.last = Math.max(near.last, t); continue; } const p = new Person(this, t); for (let j = 0; j < NJ; j++) if (s.P[j]) { p.j[j] = new Joint(s.P[j], [.02, 0, 0, 0, .02, 0, 0, 0, .02]); p.j[j].seen = p.j[j].t2 = t; p.j[j].by = { [a.c]: t, [b.c]: t }; } p.saw = { [a.c]: { t: a.t, p: a.p }, [b.c]: { t: b.t, p: s.b } }; p.big = s.big; this.add(p, t); go = true; } }
  }
  /* only one camera sees them: put them where their size says, and say it's rough */
  alone(t) {
    for (const l of [...this.loose]) { if (l.t !== t || l.n < 4 || t - l.since < (this.cams.size > 1 ? K.alone : .25)) continue; const c = this.cams.get(l.c);
      if (this.people.some(p => { const h = p.hip(); if (!h || p.last >= t || t - p.last > .9) return false; const q = toCam(c, h), z = toCam(c, l.at); return p.eyes(t) < 2 && Math.hypot(q[0] / q[2] - z[0] / z[2], q[1] / q[2] - z[1] / z[2]) < .35 && Math.abs(Math.log(q[2] / z[2])) > .4; })) continue; /* somebody was right there a moment ago, at another size: more likely a bad look at them */
      const clash = this.people.find(p => { const h = p.hip(); if (!h) return false; const q = toCam(c, h), z = toCam(c, l.at), side = Math.hypot(q[0] / q[2] - z[0] / z[2], q[1] / q[2] - z[1] / z[2]) * z[2]; return side < .45 && Math.abs(q[2] / z[2] - 1) < .5 ? !(p.saw[l.c] && t - p.saw[l.c].t < .05 && p.saw[l.c].p !== l.p) : false; });
      this.loose.splice(this.loose.indexOf(l), 1); if (clash && t - clash.last < .3) continue; const p = clash || new Person(this, t); this.seed(p, c, l, t); p.saw = { [l.c]: { t, p: l.p } }; p.last = t; if (!clash) this.add(p, t); }
  }
  seed(p, c, l, t) { for (let j = 0; j < NJ; j++) { const w = l.p[j * 6 + 2]; if (w < .3) { p.j[j] = null; continue; } const P = add(mv(c.R, l.L.P[j]), c.C), d = unit(sub(P, c.C)), z = l.L.t[2], s = (.13 * z) ** 2, r = .05 ** 2, S = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) S.push(d[i] * d[k] * (s - r) + (i === k) * r); p.j[j] = new Joint(P, S); p.j[j].seen = t; p.j[j].by = { [l.c]: t }; } }
  add(p, t) { /* somebody who only just vanished near here is probably the same somebody */
    const h = p.hip(), away = this.people.filter(q => t - q.last > .15 && q.age > 1).map(q => ({ id: q.id, at: q.here, t: q.last, h: q.tall, q })); let b = null; for (const g of [...this.gone, ...away]) { const d = g.at && h ? len(sub(g.at, h)) : 9, ok = .6 + 1.1 * (t - g.t); if (d < Math.min(3, ok) && (!b || d < b.d)) b = { g, d }; } if (b) { p.id = b.g.id; p.tall0 = b.g.h; if (b.g.q) this.people.splice(this.people.indexOf(b.g.q), 1); else this.gone.splice(this.gone.indexOf(b.g), 1); } else p.id = this.next++; this.people.push(p); }
  merge(t) {
    for (const a of this.people) for (const b of this.people) { if (a.id >= b.id || (a.not.get(b) ?? -9) > t - 1) continue; let same = a.mean(b.j.map(j => j && j.p)) < .28; const k = a.id + '-' + b.id;
      if (!same && (a.eyes(t) < 2 || b.eyes(t) < 2)) for (const x in a.saw) for (const y in b.saw) if (x !== y && !same && t - a.saw[x].t < .15 && t - b.saw[y].t < .15) { const s = this.same(this.cams.get(x), a.saw[x].p, this.cams.get(y), b.saw[y].p); if (s && s.e < .1) same = s; }
      const m = (this.mg ||= {}); m[k] = same ? (m[k] || 0) + 1 : 0; if (m[k] > 4) { const keep = a, lose = b; if (same.P) for (let j = 0; j < NJ; j++) if (same.P[j]) { keep.j[j] = new Joint(same.P[j], [.02, 0, 0, 0, .02, 0, 0, 0, .02]); keep.j[j].seen = t; } Object.assign(keep.saw, lose.saw); keep.last = Math.max(keep.last, lose.last); this.people.splice(this.people.indexOf(lose), 1); if (lose.age > 1.5) this.gone.push({ id: lose.id, at: lose.hip(), t, h: lose.tall }); m[k] = 0; return; } }
  }
  /* has a camera been knocked? then the people it sees aren't where everybody else says they are */
  watch(id, c, t, hit, all) {
    const s = this.odd.get(id) || { v: 0, t }, d = Math.min(.2, t - s.t), e = this.stat.get(id); s.t = t; this.odd.set(id, s); let should = 0, good = 0; for (const p of this.people) { if (p.others(id, t) < 1 || p.age < .8) continue; if (hit.includes(p)) { good++; continue; } const q = project(c, p.hip() || [0, 0, 0]); if (q && Math.abs(q[0]) < .4 && Math.abs(q[1]) < .3) should++; }
    if (e?.n > 90) s.base = Math.min(s.base ?? 9, Math.max(.035, e.e)); const far = s.base && e.e > Math.max(.095, s.base * 2.1), lone = all - good; if (!(good || (lone > 0 && should))) return; const want = far ? 1 : lone > 0 ? should / (should + good) : 0; s.v += (want - s.v) * (1 - Math.exp(-d / 2.4)); const w = s.v > .6 && !this.knocked; if (w) this.knocked = id; else if (this.knocked === id && s.v < .25) this.knocked = null;
  }
  moved(id) { return this.knocked === id; }
}

class Person {
  constructor(e, t) { this.e = e; this.j = new Array(NJ).fill(null); this.born = t; this.last = t; this.saw = {}; this.not = new Map(); this.hs = []; this.pace = 0; this.way = 0; this.is = 'here'; this.trail = []; this.walked = 0; this.fc = []; this.fore = null; }
  get age() { return this.last - this.born; }
  get tall() { return this.hs.length > 14 ? median(this.hs) : this.tall0 || null; }
  ahead(d) { const slow = this.e.t - this.last > .35 ? 3.5 : .9; for (let j = 0; j < NJ; j++) this.j[j]?.ahead(d, JERK[j], slow); }
  hip() { const a = this.j[9], b = this.j[10]; if (a && b) return mul(add(a.p, b.p), .5); const c = a || b || this.j[3] || this.j[4]; return c ? c.p : null; }
  mean(P) { let e = 0, n = 0; for (const j of CORE) if (this.j[j] && P[j]) { e += len(sub(this.j[j].p, P[j])); n++; } return n > 3 ? e / n : 9; }
  eyes(t) { let n = 0; for (const k in this.saw) if (t - this.saw[k].t < .45) n++; return n; }
  others(id, t) { let n = 0; for (const k in this.saw) if (k !== id && t - this.saw[k].t < .45) n++; return n; }
  see(id, c, p, t, late, e) {
    this.saw[id] = { t, p }; this.last = Math.max(this.last, t); let L = null; const errs = [], size = e.scale || 1;
    for (let j = 0; j < NJ; j++) {
      const i = j * 6, w = p[i + 2]; if (w < .5) continue; let q = this.j[j];
      if (!q) { L ||= lift(c, p, size); if (!L) continue; /* first look at this joint: hang it off the hips we already know */ const h = this.hip(), lh = mul(add(L.P[9], L.P[10]), .5), P = h ? add(h, mv(c.R, sub(L.P[j], lh))) : add(mv(c.R, L.P[j]), c.C); q = this.j[j] = new Joint(P, [.04, 0, 0, 0, .04, 0, 0, 0, .04]); }
      const at = late ? sub(q.p, mul([q.x[3], q.x[4], q.x[5]], late)) : q.p, s = slope(c, at); if (!s) continue; const ru = p[i] - s.u, rv = p[i + 1] - s.v; let R = noise(c, s.z) * (w > .8 ? 1 : 2.2), va = R, vb = R; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const P = q.P[a * 6 + b]; va += s.a[a] * P * s.a[b]; vb += s.b[a] * P * s.b[b]; } const m = ru * ru / va + rv * rv / vb; if (m > 9) R *= m / 9 * 2; if (m > 120 && t - q.seen < .5) continue;
      let two = false; for (const k in q.by) if (k !== id && t - q.by[k] < .4) two = true; if (two && j > 2) errs.push(Math.hypot(ru, rv) * s.z / c.f); if (two) q.t2 = t;
      const ha = [s.a[0], s.a[1], s.a[2], -late * s.a[0], -late * s.a[1], -late * s.a[2]], hb = [s.b[0], s.b[1], s.b[2], -late * s.b[0], -late * s.b[1], -late * s.b[2]]; q.nudge(ha, ru, R); q.nudge(hb, rv + 0 * s.v, R); q.by[id] = t; q.seen = t;
      if (!two) { /* nobody else can say how far away it is, so size will have to do */ L ||= lift(c, p, size); if (L) { const d = mul([c.R[2], c.R[5], c.R[8]], 1), z = dot(d, sub(q.p, c.C)); q.nudge([d[0], d[1], d[2], 0, 0, 0], L.P[j][2] - z, (.1 * L.t[2]) ** 2 * K.hold); /* and it can't tell how fast they're coming closer, so don't let it run away */ const w = q.x[3] * d[0] + q.x[4] * d[1] + q.x[5] * d[2]; for (let a = 0; a < 3; a++) q.x[3 + a] -= d[a] * w * .3; } }
    }
    if (errs.length > 4) { const m = median(errs), r = (this.res ||= {}); r[id] = r[id] == null ? m : r[id] + (m - r[id]) * .22; } else if (this.res) delete this.res[id]; if (L && this.eyes(t) > 1) { const h = this.hip(), k = h && Math.log(toCam(c, h)[2] / L.t[2]); if (Math.abs(k) < .4) this.big = Math.exp(Math.log(this.big || 1) * .97 + k * .03); }
    if (errs.length > 4) { const s = e.stat.get(id) || { e: 0, n: 0 }, k = Math.max(.02, 1 / ++s.n); s.e += (median(errs) - s.e) * k; e.stat.set(id, s); }
    if (e.log && errs.length > 4 && median(errs) < .16) e.log(id, this.id, p, t); this.tidy(); this.here = this.hip() || this.here; this.sum(t);
  }
  /* two cameras that keep disagreeing are looking at two different people */
  doubt(t, e) { const r = this.res || {}, on = Object.keys(this.saw).filter(k => t - this.saw[k].t < .45); let w = null; for (const k of on) if (r[k] != null && (!w || r[k] > r[w])) w = k; const wrong = (w && r[w] > K.doubt) || (on.length > 1 && !shape(this.j.map(q => q && t - q.t2 < .5 ? q.p : null))); this.bad = Math.max(0, Math.min(1, (this.bad || 0) + (wrong ? .09 : -.06))); if (this.bad < .75) return false; this.bad = 0; if (on.length > 2 && w) { delete this.saw[w]; delete r[w]; for (const q of this.j) if (q) delete q.by[w]; return false; } return on.length > 1; }
  /* bodies have limits. a joint that has wandered off its body starts again */
  tidy() { for (let j = 0; j < NJ; j++) { const q = this.j[j]; if (!q) continue; const x = q.x, v = Math.hypot(x[3], x[4], x[5]), top = JERK[j] > 8 ? 7 : JERK[j] > 5 ? 5 : 3.4; if (v > top) for (let i = 3; i < 6; i++) x[i] *= top / v; } const H = (this.tall || 1.75) / 1.75, h = this.hip(); if (!h) return; for (let j = 0; j < NJ; j++) if (this.j[j] && j !== 9 && j !== 10 && len(sub(this.j[j].p, h)) > REACH[j] * H) this.j[j] = null; for (const [a, b, l] of BONES) if (this.j[a] && this.j[b] && len(sub(this.j[a].p, this.j[b].p)) > l * H) this.j[b] = null; }
  /* what they're up to */
  sum(t) {
    const g = j => this.j[j] && t - this.j[j].seen < 1.2 ? this.j[j].p : null, h = this.hip(), ls = g(3), rs = g(4), n = g(0), la = g(13), ra = g(14); if (!h) return; const d = Math.max(0, t - (this.tt ?? t)); this.tt = t; const v = [9, 10, 3, 4].map(j => this.j[j]).filter(Boolean).map(j => j.x), vx = v.reduce((a, x) => a + x[3], 0) / v.length, vz = v.reduce((a, x) => a + x[5], 0) / v.length, k = 1 - Math.exp(-d / .3); this.vx = (this.vx || 0) + (vx - (this.vx || 0)) * k; this.vz = (this.vz || 0) + (vz - (this.vz || 0)) * k; this.pace = Math.hypot(this.vx, this.vz);
    if (ls && rs) { const f = cross(sub(ls, rs), [0, 1, 0]); if (Math.hypot(f[0], f[2]) > .08) { const a = Math.atan2(f[0], f[2]); let q = a - this.way; q = Math.atan2(Math.sin(q), Math.cos(q)); this.way += q * k * .8; } }
    const chest = ls && rs ? mul(add(ls, rs), .5) : null, H = this.tall || 1.7, up = chest ? unit(sub(chest, h))[1] : 1; this.up = up;
    if (n && la && ra && up > .93 && this.eyes(t) > 1 && this.pace < 1.9 && (this.hn = (this.hn || 0) + 1) % 4 === 0) { const st = f => { const [a, b, c] = f.map(g); return a && b && c ? len(sub(a, c)) / (len(sub(a, b)) + len(sub(b, c))) : 0; }; if (Math.max(st([9, 11, 13]), st([10, 12, 14])) > .975) { this.hs.push(n[1] / .909); if (this.hs.length > 160) this.hs.shift(); } }
    const legs = [11, 12, 13, 14].some(j => g(j)), lie = chest && up < .5 && h[1] < .5 * H, sit = h[1] < .4 * H, want = lie && legs ? 'lying down' : sit && legs ? 'sitting' : this.pace > 2.3 ? 'running' : this.pace > (this.is === 'walking' ? .28 : .42) ? 'walking' : legs ? 'standing' : 'here'; if (want === this.is) this.sw = 0; else if ((this.sw = (this.sw || 0) + d) > .35) { this.is = want; this.sw = 0; }
    const w = [g(7), g(8)].filter(Boolean); this.hand = n ? w.some(p => p[1] > n[1] + .05) : false;
    /* say where they'll be a second from now, then check when the second is up */
    if (!this.fc.length || t - this.fc[this.fc.length - 1][0] > .2) this.fc.push([t, h[0] + this.vx, h[2] + this.vz]); while (this.fc.length && t - this.fc[0][0] >= 1) { const [a, x, z] = this.fc.shift(); if (t - a < 1.15) { const e = Math.hypot(h[0] - x, h[2] - z); this.fore = this.fore == null ? e : this.fore + (e - this.fore) * .05; } }
    const l = this.trail[this.trail.length - 1]; if (!l || t - l[2] > .1) { if (l && len([h[0] - l[0], 0, h[2] - l[1]]) > .03) this.walked += Math.hypot(h[0] - l[0], h[2] - l[1]); this.trail.push([h[0], h[2], t]); if (this.trail.length > 240) this.trail.shift(); }
  }
  /* give or take how much, in metres, for the middle of the body */
  get sd() { const t = this.e.t, one = this.eyes(t) < 2, a = CORE.map(j => this.j[j]).filter(Boolean).map(j => j.sd); return a.length ? (one ? Math.max(median(a), .12 * this.far()) : median(a)) : 9; }
  far() { const h = this.hip(); let z = 9; for (const k in this.saw) { const c = this.e.cams.get(k); if (c && this.e.t - this.saw[k].t < .6) z = Math.min(z, len(sub(c.C, h))); } return z === 9 ? 3 : z; }
}

/* a little figure almost all inside a bigger one is the detector seeing things, not a new person */
const boxOf = p => { const b = [9, 9, -9, -9]; for (let j = 0; j < NJ; j++) if (p[j * 6 + 2] > .4) { b[0] = Math.min(b[0], p[j * 6]); b[1] = Math.min(b[1], p[j * 6 + 1]); b[2] = Math.max(b[2], p[j * 6]); b[3] = Math.max(b[3], p[j * 6 + 1]); } return b; };
export const within = (a, b) => { const p = boxOf(a), q = boxOf(b), h = q[3] - q[1], g = h * .12, w = Math.min(p[2], q[2] + g) - Math.max(p[0], q[0] - g), v = Math.min(p[3], q[3] + g) - Math.max(p[1], q[1] - g); return w > 0 && v > 0 && w * v > .7 * (p[2] - p[0]) * (p[3] - p[1]) && p[3] - p[1] < h * .8; };
const near2 = (a, b) => { let e = 0, n = 0; for (const j of CORE) if (a[j * 6 + 2] > .4 && b[j * 6 + 2] > .4) { e += Math.hypot(a[j * 6] - b[j * 6], a[j * 6 + 1] - b[j * 6 + 1]); n++; } return n > 3 ? e / n : 9; };
/* who goes with whom, all at once. small numbers, so just try everything */
function match(cost, gate) {
  const n = cost.length, m = n ? cost[0].length : 0, out = new Array(n).fill(-1); if (!n || !m) return out; let best = 1e-9, now = out.slice(), used = new Array(m).fill(false), steps = 0;
  const cand = cost.map(r => r.map((c, k) => [k, gate - c.v]).filter(c => c[1] > 0).sort((a, b) => b[1] - a[1])), rest = new Array(n + 1).fill(0); for (let i = n - 1; i >= 0; i--) rest[i] = rest[i + 1] + (cand[i][0]?.[1] || 0);
  const go = (i, s) => { if (++steps > 20000) return; if (i === n) { if (s > best) { best = s; now.forEach((v, q) => { out[q] = v; }); } return; } if (s + rest[i] <= best) return; for (const [k, g] of cand[i]) if (!used[k]) { used[k] = true; now[i] = k; go(i + 1, s + g); used[k] = false; now[i] = -1; } go(i + 1, s); }; go(0, 0); return out;
}
