// A tagger's brain.
//
// This file is the whole robot, and it is walled off from the game on purpose. It never gets
// the world object. Each tick it is handed only what a real robot would have:
//   its own position, velocity and camera direction, the map of the room,
//   pictures its own camera took (late, noisy, limited to the frame, blocked by obstacles),
//   radio messages from its teammate (later still), and a bump when it touches a dot.
// It hands back a velocity, a direction to look and messages to send. Nothing else crosses.
import * as G from './geom.js';
const { clamp, dot, len, sub, dist, cross, unit, rotate, DEG, R, ROOM, ENV } = G;

export const ROLL_DT = 0.05, HORIZON = 3;
export const TUNE = { ta: 0.44, tw: 0.67, ts: 2.1, q0: 0.42, q1: 4.4, q2: 4, stay: 0.65, aGain: 1.18, wGain: 1.2, qk: 2.4, lead: 0.8 };

// how far off a sighting is likely to be, m: distance is much harder to judge than direction
export const depthErr = (cam, d) => cam.noise * (0.01 + 0.008 * d);
export const sideErr = (cam, d) => cam.noise * 0.15 * DEG * d;

// ---------------- three Kalman filters per dot, blended (interacting multiple model) ----------------
// model 0: steady. 1: speeding up or slowing down. 2: turning. Each keeps position, velocity and
// acceleration with a 3x3 covariance, for x, y and z: 12 numbers per axis in one flat array.
const at = (m, a) => (m * 3 + a) * 12;
const F = new Float64Array(9), W9 = new Float64Array(9);
function propagate(s, o, dt, qv, qa) {
  const p = s[o], v = s[o + 1], a = s[o + 2];
  for (let i = 0; i < 3; i++) s[o + i] = F[i * 3] * p + F[i * 3 + 1] * v + F[i * 3 + 2] * a;
  const c = o + 3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) W9[i * 3 + j] = F[i * 3] * s[c + j] + F[i * 3 + 1] * s[c + 3 + j] + F[i * 3 + 2] * s[c + 6 + j];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s[c + i * 3 + j] = W9[i * 3] * F[j * 3] + W9[i * 3 + 1] * F[j * 3 + 1] + W9[i * 3 + 2] * F[j * 3 + 2];
  const q2 = (qv * dt * dt) / 2; s[c] += (qv * dt * dt * dt) / 3; s[c + 1] += q2; s[c + 3] += q2; s[c + 4] += qv * dt; s[c + 8] += qa * dt;
}
function correct(s, o, z, r) {
  const c = o + 3, S = s[c] + r, y = z - s[o], k = [s[c] / S, s[c + 3] / S, s[c + 6] / S], a = s[c], b = s[c + 1], d = s[c + 2];
  for (let i = 0; i < 3; i++) { s[o + i] += k[i] * y; s[c + i * 3] -= k[i] * a; s[c + i * 3 + 1] -= k[i] * b; s[c + i * 3 + 2] -= k[i] * d; }
  return (y * y) / S + Math.log(S);
}
const clone = (tr) => Object.assign({}, tr, { s: tr.s.slice(), mu: tr.mu.slice() });
function blend(tr) {
  const p = [0, 0, 0], v = [0, 0, 0], a = [0, 0, 0], pp = [0, 0, 0], pv = [0, 0, 0], vv = [0, 0, 0], { s, mu } = tr;
  for (let i = 0; i < 3; i++) {
    for (let m = 0; m < 3; m++) { const o = at(m, i); p[i] += mu[m] * s[o]; v[i] += mu[m] * s[o + 1]; a[i] += mu[m] * s[o + 2]; }
    for (let m = 0; m < 3; m++) { const o = at(m, i), dp = s[o] - p[i], dv = s[o + 1] - v[i]; pp[i] += mu[m] * (s[o + 3] + dp * dp); pv[i] += mu[m] * (s[o + 4] + dp * dv); vv[i] += mu[m] * (s[o + 7] + dv * dv); }
  }
  tr.p = p; tr.v = v; tr.pp = pp; tr.pv = pv; tr.vv = vv;
  const s2 = dot(v, v), sp = Math.sqrt(s2);
  tr.sp = sp; tr.acc = sp > 0.15 ? clamp(dot(a, v) / sp, -6 * ENV.acc, 6 * ENV.acc) : 0;
  let w = sp > 0.35 ? cross(v, a).map((x) => x / s2) : [0, 0, 0]; const l = len(w); if (l > 4) w = w.map((x) => (x * 4) / l);
  tr.w = w; // turn rate and axis, rad/s
}

// 72 patches of space it remembers looking at
const patches = () => { const out = [], c = [6, 4, 3].map((n, i) => ROOM[i] / n); for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) out.push([(i + 0.5) * c[0], (j + 0.5) * c[1], (k + 0.5) * c[2]]); return out; };
const GAZES = []; for (const pitch of [-50, -18, 18, 50]) for (let y = 0; y < 8; y++) { const c = Math.cos(pitch * DEG); GAZES.push([Math.cos((y * Math.PI) / 4) * c, Math.sin((y * Math.PI) / 4) * c, Math.sin(pitch * DEG)]); }

export class Brain {
  constructor({ id, map, spec, algo, share }) {
    this.id = id; this.map = map; this.spec = spec; this.algo = algo; this.share = share;
    this.tracks = []; this.log = []; // recent pictures with the memory from just before each, to slot late radio in
    this.labels = new Map(); this.nLabel = 0; this.dead = new Set(); this.tagged = [];
    this.seen = new Float64Array((this.cells = patches()).length).fill(-1e3);
    this.mate = null; // the last thing the teammate said about itself
    this.mode = 'search'; this.key = null; this.eta = 0; this.aim = null; this.path = null; this.look = null;
    this.thinkAt = 0; this.planAt = 0; this.planFor = null; this.searchAt = 0; this.gazeAt = 0; this.glanceEnd = 0; this.nextGlance = 0;
    this.last = null; this.scores = []; this.roll = null; this.need = null; this.hit = null; this.plan = null; this.say = 'Searching';
    this.got = { frames: 0, dots: 0 }; this.decisions = 0;
  }
  get target() { return this.key === null ? null : this.tracks.find((t) => t.key === this.key) || null; }

  // ---- one tick: senses in, commands out ----
  tick(self, pictures, radio, bumps) {
    this.self = self; const now = self.t, out = [];
    for (const p of bumps) { this.gone(p, now); if (this.share) out.push({ kind: 'tag', p, t: now }); }
    for (const pic of pictures) {
      this.ingest(Object.assign({ from: this.id }, pic));
      this.last = pic;
      if (this.share) out.push({ kind: 'picture', pic: { t: pic.t, pos: pic.pos, dir: pic.dir, cam: pic.cam, n: pic.n, dets: pic.dets } });
    }
    for (const m of radio) {
      if (m.kind === 'tag') this.gone(m.p, m.t);
      else if (m.kind === 'picture') { this.ingest(Object.assign({ from: m.from }, m.pic)); this.got.frames++; this.got.last = m.pic; this.got.at = now; this.got.dots += m.pic.dets.filter((d) => d.red).length; } else if (m.kind === 'plan') { this.mate = m; this.adopt(m); }
    }
    if (now >= this.thinkAt) {
      this.think(); this.thinkAt = now + 0.05;
      if (this.share) out.push({ kind: 'plan', from: this.id, t: now, pos: self.pos, mode: this.mode, aim: this.aim, list: this.scores.map((q) => ({ p: q.p, v: q.v, J: q.J, label: q.label, key: q.tr.key })) });
    }
    const cmd = this.control(); cmd.send = out;
    return cmd;
  }

  // ---- memory ----
  // Radio pictures arrive after newer ones of its own. Rewind to just before, then replay in order.
  ingest(fr) {
    let i = this.log.length;
    while (i > 0 && this.log[i - 1].fr.t > fr.t) i--;
    if (i === 0 && this.log.length >= 1 && fr.t < this.log[0].fr.t - 0.02) return; // too old to use
    const redo = [fr, ...this.log.slice(i).map((e) => e.fr)];
    if (i < this.log.length) this.tracks = this.log[i].snap.map(clone).filter((t) => !this.dead.has(t.key));
    this.log.length = i;
    for (const f of redo) { this.log.push({ fr: f, snap: this.tracks.map(clone) }); this.process(f); }
    while (this.log.length > 2 && this.log[0].fr.t < this.self.t - 0.75) this.log.shift();
  }
  gone(p, t) { // a dot was tagged here: forget it, and don't be fooled by older pictures of it
    this.tagged.push({ p, t });
    let best = null, bd = ENV.near;
    for (const tr of this.tracks) { const d = dist(this.peek(tr, t).p, p); if (d < bd) { bd = d; best = tr; } }
    if (best) { this.dead.add(best.key); this.tracks = this.tracks.filter((x) => x !== best); }
    this.thinkAt = 0;
  }
  label(tr) { let l = this.labels.get(tr.key); if (!l) { l = (this.id ? 'b' : '') + ++this.nLabel; this.labels.set(tr.key, l); } return l; }
  adopt(m) { // use the first tagger's names for the dots both know, so the plan reads the same on both
    if (m.from !== 0) return;
    const left = this.tracks.filter((tr) => tr.conf), rest = [], pairs = [];
    for (const e of m.list) { // started from the same sighting: certainly the same dot
      const i = left.findIndex((tr) => tr.key === e.key);
      if (i >= 0) this.labels.set(left.splice(i, 1)[0].key, e.label); else rest.push(e);
    }
    const at = left.map((tr) => this.peek(tr, m.t).p);
    rest.forEach((e, i) => at.forEach((p, j) => { const d = dist(p, e.p); if (d < 0.8 * ENV.near) pairs.push([d, i, j]); }));
    const a = new Set(), b = new Set();
    for (const [, i, j] of pairs.sort((x, y) => x[0] - y[0])) if (!a.has(i) && !b.has(j)) { a.add(i); b.add(j); this.labels.set(left[j].key, rest[i].label); }
  }
  bornFrom(key, z, r, t) {
    const s = new Float64Array(108);
    for (let m = 0; m < 3; m++) for (let i = 0; i < 3; i++) { const o = at(m, i); s[o] = z[i]; s[o + 3] = r[i]; s[o + 7] = 2.6 * ENV.spd ** 2; s[o + 11] = 4 * ENV.acc ** 2; }
    const tr = { key, s, mu: this.algo === 'imm' ? [0.4, 0.3, 0.3] : [1, 0, 0], t, born: t, z, hits: 1, conf: false, missT: 0, lost: 0, avg: 1.4 * ENV.spd, lastSeen: t, own: -9, mate: -9, fix: null };
    blend(tr); this.tracks.push(tr); return tr;
  }
  predictTo(tr, t1) {
    const dt = t1 - tr.t, imm = this.algo === 'imm', T = TUNE;
    if (dt <= 0) return;
    if (imm) this.mix(tr, dt);
    for (let m = 0; m < (imm ? 3 : 1); m++) {
      let qv = 0.05, qa = 0.05;
      F.fill(0); F[0] = F[4] = 1; F[1] = dt;
      if (m === 0) qv = imm ? T.q0 : T.qk;
      else if (m === 1) { F[2] = (dt * dt) / 2; F[5] = dt; F[8] = Math.exp(-dt / 0.6); qa = T.q1; } else {
        const w = len(tr.w), c = Math.cos(w * dt), s = Math.sin(w * dt); qa = T.q2;
        if (w < 0.05) { F[2] = (dt * dt) / 2; F[5] = dt; F[8] = 1; } else { F[1] = F[5] = s / w; F[2] = (1 - c) / (w * w); F[4] = F[8] = c; F[7] = -w * s; }
      }
      const s = tr.s, p = [0, 0, 0], v = [0, 0, 0];
      for (let i = 0; i < 3; i++) { propagate(s, at(m, i), dt, qv * ENV.acc ** 2, qa * ENV.acc ** 2); p[i] = s[at(m, i)]; v[i] = s[at(m, i) + 1]; }
      const hit = G.brake(p, v, this.map.obs);
      for (let i = 0; i < 3; i++) { const o = at(m, i); s[o] = p[i]; s[o + 1] = v[i]; if (hit) s[o + 2] = 0; }
    }
    blend(tr); tr.t = t1;
  }
  mix(tr, dt) {
    const stay = Math.exp(-dt / TUNE.stay), go = (1 - stay) / 2, { s, mu } = tr, n = new Float64Array(108), c = [0, 0, 0];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c[j] += (i === j ? stay : go) * mu[i];
    for (let j = 0; j < 3; j++) for (let a = 0; a < 3; a++) {
      const o = at(j, a);
      for (let i = 0; i < 3; i++) { const w = ((i === j ? stay : go) * mu[i]) / c[j], q = at(i, a); for (let k = 0; k < 3; k++) n[o + k] += w * s[q + k]; }
      for (let i = 0; i < 3; i++) { const w = ((i === j ? stay : go) * mu[i]) / c[j], q = at(i, a); for (let k = 0; k < 3; k++) for (let l = 0; l < 3; l++) n[o + 3 + k * 3 + l] += w * (s[q + 3 + k * 3 + l] + (s[q + k] - n[o + k]) * (s[q + l] - n[o + l])); }
    }
    // hold each model to its own idea: 0 never accelerates, 1 only along the heading, 2 only across it
    for (let j = 0; j < 3; j++) {
      const v = [0, 1, 2].map((a) => n[at(j, a) + 1]), A = [0, 1, 2].map((a) => n[at(j, a) + 2]), s2 = dot(v, v), al = s2 < 0.09 ? 0 : dot(A, v) / s2;
      for (let a = 0; a < 3; a++) if (j === 0) n[at(j, a) + 2] = 0; else if (s2 >= 0.09) n[at(j, a) + 2] = j === 1 ? al * v[a] : A[a] - al * v[a];
    }
    tr.s = n; tr.mu = c;
  }
  update(tr, z, r, fr) {
    const mine = fr.from === this.id, t = fr.t; tr[mine ? 'own' : 'mate'] = t;
    const dt = t - tr.born;
    if (tr.hits === 1 && dt > 0.01) { // second sighting: velocity from the two points
      let v = sub(z, tr.z).map((x) => x / dt); const sp = len(v); const top = 3 * ENV.spd; if (sp > top) v = v.map((x) => (x * top) / sp);
      for (let m = 0; m < 3; m++) for (let i = 0; i < 3; i++) { const o = at(m, i); tr.s.fill(0, o, o + 12); tr.s[o] = z[i]; tr.s[o + 1] = v[i]; tr.s[o + 3] = r[i]; tr.s[o + 7] = Math.min(2 * ENV.spd ** 2, (2 * r[i]) / (dt * dt) + 0.05); tr.s[o + 4] = tr.s[o + 6] = Math.min(r[i] / dt, 0.9 * Math.sqrt(r[i] * tr.s[o + 7])); tr.s[o + 11] = 4 * ENV.acc ** 2; }
    } else {
      let nis = 0; for (let i = 0; i < 3; i++) nis += (z[i] - tr.p[i]) ** 2 / (tr.pp[i] + r[i]);
      if (nis > 18 && tr.hits > 2) for (let m = 0; m < 3; m++) for (let i = 0; i < 3; i++) tr.s[at(m, i) + 7] += 1.2 * ENV.spd ** 2; // it bounced or got knocked: relearn its velocity
      const g = tr.p, L = [];
      for (let m = 0; m < (this.algo === 'imm' ? 3 : 1); m++) { let l = 0; for (let i = 0; i < 3; i++) l += correct(tr.s, at(m, i), z[i], r[i]); L.push(l); }
      if (this.algo === 'imm') { const lo = Math.min(...L), mu = tr.mu.map((x, m) => Math.max(0.01, x * Math.exp(-0.5 * (L[m] - lo)))), sum = mu[0] + mu[1] + mu[2]; tr.mu = mu.map((x) => x / sum); }
      blend(tr);
      tr.fix = { guess: g, z, est: tr.p, k: g.map((x, i) => (Math.abs(z[i] - x) > 1e-6 ? clamp((tr.p[i] - x) / (z[i] - x), 0, 1) : 0)), r: r.map(Math.sqrt), mine, t };
    }
    if (tr.hits > 4) tr.avg += ((tr.sp - tr.avg) * 2) / Math.min(tr.hits, 5 * fr.cam.fps);
    if (tr.hits === 1) blend(tr);
    tr.hits++; tr.lastSeen = t; tr.missT = 0; tr.lost = 0;
    if (tr.hits >= 3) tr.conf = true;
  }
  shouldSee(fr, p, ax, m = 0.9) {
    const q = G.toPicture(fr.pos, fr.dir, fr.cam.fov, p, ax);
    return q.d < fr.cam.range * 0.92 && q.d > 0.3 && Math.abs(q.x) < m && Math.abs(q.y) < m && !G.blocked(this.map.sight, fr.pos, p, R * 0.5);
  }
  process(fr) {
    const t = fr.t, trs = this.tracks, ax = G.camAxes(fr.dir);
    for (const tr of trs) this.predictTo(tr, t);
    this.tagged = this.tagged.filter((g) => this.self.t - g.t < 1);
    const dets = fr.dets.map((d, i) => ({ d, i })).filter(({ d }) => d.red && !this.tagged.some((g) => t <= g.t + 0.02 && dist(d.p, g.p) < 0.7 * ENV.near));
    // sharp sideways, fuzzy in distance: so a second camera from another angle really helps
    const rs = dets.map(({ d }) => { const e = sub(d.p, fr.pos), l = len(e), a = depthErr(fr.cam, l) ** 2, b = sideErr(fr.cam, l) ** 2; return e.map((x) => { const u = (x / l) ** 2; return a * u + b * (1 - u) + 1e-4; }); });
    const pairs = [];
    dets.forEach(({ d }, i) => trs.forEach((tr, j) => { const e = sub(d.p, tr.p); if (dot(e, e) > 2.4 * ENV.spd) return; let m = 0; for (let k = 0; k < 3; k++) m += (e[k] * e[k]) / (tr.pp[k] + rs[i][k]); if (m < 16.3) pairs.push([m, i, j]); }));
    pairs.sort((a, b) => a[0] - b[0]);
    const ud = new Set(), ut = new Set();
    for (const [, i, j] of pairs) { if (ud.has(i) || ut.has(j)) continue; ud.add(i); ut.add(j); this.update(trs[j], dets[i].d.p, rs[i], fr); }
    const n = trs.length;
    dets.forEach(({ d, i: di }, i) => { if (!ud.has(i)) { const tr = this.bornFrom(`${fr.from}.${fr.n}.${di}`, d.p, rs[i], t); tr[fr.from === this.id ? 'own' : 'mate'] = t; } });
    // not where it should be visible: that's information too
    for (let j = 0; j < n; j++) {
      const tr = trs[j]; if (ut.has(j)) continue;
      if (Math.max(...tr.pp) < 0.4 * ENV.len && this.shouldSee(fr, tr.p, ax)) tr.missT += 1 / fr.cam.fps;
      if (tr.conf && tr.missT > 0.25) { tr.missT = 0; tr.lost++; for (let m = 0; m < 3; m++) for (let i = 0; i < 3; i++) { tr.s[at(m, i) + 3] += 0.35 * ENV.len; tr.s[at(m, i) + 7] += 0.6 * ENV.spd ** 2; } blend(tr); }
    }
    this.tracks = trs.filter((tr) => !this.dead.has(tr.key) && (tr.conf || (tr.missT <= 0.12 && t - tr.born < 0.6)) && tr.lost <= 2 && t - tr.lastSeen < 5 && tr.pp[0] + tr.pp[1] + tr.pp[2] < 9 * ENV.len);
    this.merge();
    for (let c = 0; c < this.cells.length; c++) if (this.shouldSee(fr, this.cells[c], ax, 1)) this.seen[c] = Math.max(this.seen[c], t);
  }

  // two dots can't overlap, so two memories in the same place are the same dot: keep the longer-lived one
  merge() {
    const T = this.tracks.filter((t) => t.conf);
    for (const a of T) for (const b of T) {
      if (a === b || a.gone || b.gone || b.hits > a.hits || dist(a.p, b.p) > 0.3 * ENV.near || dist(a.v, b.v) > 1.2 * ENV.spd) continue;
      b.gone = true; a.own = Math.max(a.own, b.own); a.mate = Math.max(a.mate, b.mate); a.lastSeen = Math.max(a.lastSeen, b.lastSeen);
      if (this.key === b.key) this.key = a.key;
    }
    this.tracks = this.tracks.filter((t) => !t.gone);
  }

  // ---- prediction ----
  // step the blended motion forward: speed change and turn both fade, speed drifts to the dot's own average
  flow(c, secs, out) {
    const T = TUNE, imm = this.algo === 'imm'; let left = secs, k = 1;
    while (left > 1e-9) {
      const h = Math.min(ROLL_DT, left);
      if (imm) {
        const sp = len(c.v), want = clamp(sp + c.acc * T.aGain * h + ((c.avg - sp) * h) / T.ts, 0, 4 * ENV.spd), g = sp > 0.05 ? want / sp : 1;
        c.v = rotate([c.v[0] * g, c.v[1] * g, c.v[2] * g], [c.w[0] * T.wGain * h, c.w[1] * T.wGain * h, c.w[2] * T.wGain * h]);
        const fw = Math.exp(-h / T.tw); c.acc *= Math.exp(-h / T.ta); c.w = [c.w[0] * fw, c.w[1] * fw, c.w[2] * fw];
      }
      for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * h;
      G.brake(c.p, c.v, this.map.obs);
      left -= h; if (out && k < out.length) out[k++] = c.p.slice();
    }
    return c;
  }
  peek(tr, t) { return this.flow({ p: tr.p.slice(), v: tr.v.slice(), acc: tr.acc, w: tr.w, avg: tr.avg }, Math.max(0, t - tr.t)); }
  sigma(tr, t) { const d = Math.max(0, t - tr.t), m = (a) => (a[0] + a[1] + a[2]) / 3; return Math.sqrt(Math.max(0, m(tr.pp) + 2 * m(tr.pv) * d + m(tr.vv) * d * d) + 0.35 * ENV.acc ** 2 * d * d * d); }
  rollout(tr, t) { const out = new Array(HORIZON / ROLL_DT + 1), c = this.peek(tr, t); out[0] = c.p.slice(); this.flow(c, HORIZON + 1e-6, out); return out; }

  // ---- deciding ----
  intercept(roll, keep) { // first moment on a predicted path that it can reach in time
    const { pos, vel } = this.self, { speed, accel } = this.spec, slow = G.blocked(this.map.obs, pos, roll[0], R) ? 1.25 : 1; let hit = -1;
    for (let k = 0; k < roll.length; k++) {
      const e = sub(roll[k], pos), d = len(e), need = G.driveTime(Math.max(0, d - ENV.tag), dot(vel, e) / Math.max(d, 1e-6), accel, speed) * slow;
      if (keep) keep[k] = need;
      if (hit < 0 && need <= k * ROLL_DT) { hit = k; if (!keep) break; }
    }
    const k = hit < 0 ? roll.length - 1 : hit;
    return { p: roll[k], k, tau: hit < 0 ? k * ROLL_DT + dist(roll[k], pos) / speed : k * ROLL_DT, late: hit < 0 };
  }
  think() {
    const { t: now, pos } = this.self, { speed } = this.spec, known = this.tracks.filter((tr) => tr.conf), predict = this.algo !== 'off';
    const mate = this.share && this.mate && now - this.mate.t < 0.6 ? this.mate : null;
    this.plan = null;
    if (!known.length) { this.scores = []; this.key = null; this.search(mate); return; }
    const S = known.map((tr) => {
      const age = now - tr.lastSeen, roll = predict ? this.rollout(tr, now) : [tr.fix ? tr.fix.z : tr.p, tr.fix ? tr.fix.z : tr.p], hit = this.intercept(roll), sig = predict ? this.sigma(tr, now) : 0;
      return { tr, label: this.label(tr), p: roll[0], v: predict ? tr.v : [0, 0, 0], roll, hit, tau: hit.tau, age, sig, stick: tr.key === this.key ? (this.eta < 0.8 ? 1 : 0.5) : 0 };
    });
    for (const q of S) q.J = q.tau + 0.25 * q.age + (0.6 * q.sig) / ENV.spd - q.stick;
    let pick = S.reduce((b, q, i) => (q.J < S[b].J ? i : b), 0), spare = false;
    if (mate) {
      const k = now - mate.t, theirs = S.map((q) => {
        let J = 1.5 + dist(q.p, mate.pos) / speed, bd = 0.9 * ENV.near; // it hasn't priced this one: guess from distance
        for (const e of mate.list) { const d = dist([e.p[0] + e.v[0] * k, e.p[1] + e.v[1] * k, e.p[2] + e.v[2] * k], q.p); if (d < bd) { bd = d; J = e.J; } }
        return J;
      });
      const mine = S.map((q) => q.J), rows = this.id < mate.from ? [mine, theirs] : [theirs, mine], me = this.id < mate.from ? 0 : 1;
      let give;
      if (S.length > 1) give = G.hungarian(rows); else give = rows[0][0] <= rows[1][0] ? [0, -1] : [-1, 0];
      if (give[me] >= 0) pick = give[me]; else spare = true;
      this.plan = { rows, give, me, spare, labels: S.map((q) => q.label) };
    }
    this.scores = S;
    if (spare) { this.key = null; this.search(mate, true); return; }
    const q = S[pick];
    if (q.tr.key !== this.key) { this.key = q.tr.key; this.decisions++; }
    this.mode = 'chase'; this.eta = q.tau; this.roll = predict ? q.roll : null; this.aim = q.hit.p;
    if (predict) { this.need = new Array(q.roll.length); this.hit = this.intercept(q.roll, this.need); if (q.tau < 0.25) this.aim = this.peek(q.tr, now + 0.08).p; } else { this.need = null; this.hit = q.hit; }
    this.why = q; this.say = `Chasing ${q.label}` + (now - q.tr.own > 0.5 ? (now - q.tr.mate < 0.5 ? ', guided' : ', unseen') : '');
  }
  search(mate, spare) {
    const { t: now, pos } = this.self;
    this.mode = 'search'; this.roll = null; this.need = null; this.hit = null; this.why = null; this.eta = 0; this.say = 'Searching';
    if (now < this.searchAt && this.aim) return;
    this.searchAt = now + 0.3; this.path = null;
    const range = this.spec.cam.range * 0.85; let best = -Infinity;
    for (const v of this.cells) {
      if (!G.free(this.map.obs, v, R + 0.15)) continue;
      let gain = 0; for (let c = 0; c < this.cells.length; c++) { const old = Math.min(12, now - this.seen[c]); if (old > 1 && dist(this.cells[c], v) < range && !G.blocked(this.map.sight, v, this.cells[c])) gain += old; }
      let J = gain - (4 * dist(v, pos)) / ENV.len;
      if (mate && mate.aim) J -= 25 * Math.max(0, 4 - dist(v, mate.aim) / ENV.len); // the teammate is covering there
      if (J > best) { best = J; this.aim = v; }
    }
  }
  // the direction that would show the most space nobody has checked lately
  gaze(near, cone) {
    const { t: now, pos } = this.self, cam = this.spec.cam, vis = this.cells.map((c, i) => { const o = Math.min(12, now - this.seen[i]); return o > 0.7 && dist(c, pos) < cam.range && !G.blocked(this.map.sight, pos, c) ? o : 0; });
    let best = null, bs = 0;
    for (const g of GAZES) { if (near && dot(g, near) < cone) continue; const ax = G.camAxes(g); let s = 0; this.cells.forEach((c, i) => { if (!vis[i]) return; const q = G.toPicture(pos, g, cam.fov, c, ax); if (Math.abs(q.x) < 1 && Math.abs(q.y) < 1) s += vis[i]; }); s += near ? 0 : 3 * dot(g, this.self.dir); if (s > bs) { bs = s; best = g; } }
    return [best, bs];
  }

  // ---- moving ----
  control() {
    const { t: now, pos, dir } = this.self, { speed } = this.spec, obs = this.map.obs;
    if (!this.aim) return { vel: [0, 0, 0], look: dir };
    if (now >= this.planAt || !this.planFor || dist(this.planFor, this.aim) > 0.6 * ENV.len) { this.path = G.blocked(obs, pos, this.aim, R + 0.05) ? G.astar(this.map.grid, obs, pos, this.aim) : null; this.planAt = now + 0.2; this.planFor = this.aim.slice(); }
    let go = this.aim; this.pathI = 0;
    if (this.path) for (let i = this.path.length - 1; i >= 0; i--) if (i === 0 || !G.blocked(obs, pos, this.path[i], R + 0.03)) { go = this.path[i]; this.pathI = i; break; }
    const e = sub(go, pos), d = len(e) || 1e-6, v = this.mode === 'search' ? Math.min(speed, d * 2, Math.sqrt(1.7 * ENV.brake * d)) : speed;
    // it carries momentum: ask for extra against whatever part of its current velocity points the wrong way
    const vel = e.map((x, i) => { const w = (x / d) * v; return w + TUNE.lead * (w - this.self.vel[i]); }), tr = this.target;
    if (this.mode === 'chase' && tr) {
      const at2 = unit(sub(this.algo === 'off' && tr.fix ? tr.fix.z : this.peek(tr, now).p, pos));
      if (now < this.glanceEnd) return { vel, look: this.look };
      this.look = at2;
      // sure of its guess, or the teammate is watching the target: look around for a moment
      const covered = now - tr.mate < 0.3;
      if (now >= this.nextGlance && this.eta > (covered ? 0.6 : 0.9) && now - tr.lastSeen < 0.25) {
        const [g, s] = this.gaze(at2, -0.35);
        if (g && s > 12) { this.look = g; this.glanceEnd = now + Math.acos(clamp(dot(g, dir), -1, 1)) / this.spec.camRate + 0.12; this.nextGlance = now + (covered ? 0.8 : 1.3); } else this.nextGlance = now + 0.4;
      }
    } else if (now >= this.gazeAt) { this.look = this.gaze()[0] || dir; this.gazeAt = now + 0.3; }
    return { vel, look: this.look || dir };
  }
}
