/* Spacion · self-healing It works out from the engine's own tracks which sensor
   has been knocked, since when, and where it points now. No known spots, no truth, no device types.

   check()   one sensor at a time: where do all the OTHER sensors say the objects were, and is there one small turn and shift that
             makes this sensor's reports land on them far better than the pose it's believed to have?
   second    if somebody set engine.second (witness-net.js does), it has to find the sensor suspicious too before anything is moved.
   polish()  all sensors at once: the ones that were fixed may move, the ones nobody has caught lying hold everything in place. */
(() => {
  const M = SF.math, D = M.DEG, BIN = .5, N = 6;
  const HEAL = SF.HEAL = { window: 16, every: .2, first: 2, minObs: 12, wide: [.9, .35, .9, 2.6 * D, 1.6 * D, 1.6 * D], eps: .01, temper: .3, fix: 9, agree: .3, minOff: .35 * D, polish: true, purge: true, budget: 60, obs: 170 };
  /* small symmetric systems, flat arrays */
  const chol = (A, n) => { for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i * n + j]; for (let k = 0; k < j; k++) s -= A[i * n + k] * A[j * n + k]; if (i === j) { if (s <= 1e-14) return false; A[i * n + i] = Math.sqrt(s); } else A[i * n + j] = s / A[j * n + j]; } return true; };
  const back = (L, n, x) => { for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= L[i * n + k] * x[k]; x[i] /= L[i * n + i]; } for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) x[i] -= L[k * n + i] * x[k]; x[i] /= L[i * n + i]; } return x; };
  const inv = (A, n) => { const L = Float64Array.from(A); if (!chol(L, n)) return null; const out = new Float64Array(n * n), e = new Float64Array(n); for (let j = 0; j < n; j++) { e.fill(0); e[j] = 1; back(L, n, e); for (let i = 0; i < n; i++) out[i * n + j] = e[i]; } return out; };
  const angles = R => ({ yaw: Math.atan2(R[2], R[8]), pitch: Math.asin(M.clamp(R[5], -1, 1)), roll: Math.atan2(R[3], R[4]) });
  /* turn a rotation matrix by a small rotation vector given in world axes */
  const turn = (R, w) => { const a = Math.hypot(...w) || 1e-12, k = w.map(v => v / a), c = Math.cos(a), s = Math.sin(a), out = new Array(9); for (let j = 0; j < 3; j++) { const v = [R[j], R[3 + j], R[6 + j]], x = M.cross(k, v), d = M.dot(k, v) * (1 - c); for (let i = 0; i < 3; i++) out[i * 3 + j] = v[i] * c + x[i] * s + k[i] * d; } return out; };

  class Healer {
    constructor(engine) { this.e = engine; this.frames = []; this.bins = new Map(); this.next = HEAL.first; this.turn = 0; this.round = []; this.fixed = new Set(); this.due = []; this.again = []; this.last = 0; this.stamp = 0; this.news = []; }
    /* Every report goes into its half-second, filed under the object the engine gave it to. */
    note(s, t, obs) {
      this.frames.push({ s, t, obs }); const b = Math.floor(t / BIN); let B = this.bins.get(b); if (!B) this.bins.set(b, B = new Map());
      for (const ob of obs) { if (!ob.k) continue; let q = B.get(ob.k.uid); if (!q) B.set(ob.k.uid, q = { tc: (b + .5) * BIN, dt: 9, by: new Map(), done: -1 }); const dt = Math.abs(t - q.tc); if (dt < q.dt) { q.dt = dt; q.x = ob.x; q.tx = t; } let l = q.by.get(s); if (!l) q.by.set(s, l = []); l.push([t, ob]); }
    }
    /* Where was this object, and what did each sensor add to that? Information adds up, so leaving a sensor out later is a subtraction. */
    settle(q) {
      if (q.done === this.stamp) return q; q.done = this.stamp; q.loo = new Map(); q.p0 = [0, 1, 2].map(a => q.x[a] + q.x[a + 3] * (q.tc - q.tx)); q.v0 = q.x.slice(3); q.info = new Map(); const I = q.I = new Float64Array(36), y = q.y = new Float64Array(6); for (let a = 0; a < 3; a++) { I[a * 7] = 1 / 900; I[(a + 3) * 7] = 1 / 16; }     // a weak pull towards what the track said
      const H = this.H ??= new Float64Array(12);
      for (const [s, l] of q.by) { const A = new Float64Array(36), z = new Float64Array(6), X = new Float64Array(36), P = new Float64Array(36), g = new Float64Array(6), c = s.calibration, n = l.length, k = n * c.sigmaAng ** 2, R = s.R;
        // how the difference changes with the object (first six) and with the sensor's own shift and turn (last six)
        const row = (hx, hy, hz, r, s2, wx, wy, wz, tau) => { const wt = 1 / s2; H[0] = hx; H[1] = hy; H[2] = hz; H[3] = hx * tau; H[4] = hy * tau; H[5] = hz * tau; H[6] = -hx; H[7] = -hy; H[8] = -hz; H[9] = -wx; H[10] = -wy; H[11] = -wz; for (let i = 0; i < 6; i++) { const wi = wt * H[i], wj = wt * H[i + 6], o = i * 6; z[i] += wi * r; g[i] += wj * r; for (let j = 0; j < 6; j++) { A[o + j] += wi * H[j]; X[o + j] += wj * H[j]; P[o + j] += wj * H[j + 6]; } } };
        for (const [t, ob] of l) { const tau = t - q.tc, o = ob.o.direction, u = ob.o.uncertainty, dx = R[0] * o[0] + R[1] * o[1] + R[2] * o[2], dy = R[3] * o[0] + R[4] * o[1] + R[5] * o[2], dz = R[6] * o[0] + R[7] * o[1] + R[8] * o[2], vx = q.p0[0] + q.v0[0] * tau - c.p[0], vy = q.p0[1] + q.v0[1] * tau - c.p[1], vz = q.p0[2] + q.v0[2] * tau - c.p[2], rho = Math.max(5, Math.hypot(vx, vy, vz)), h = Math.hypot(dx, dz) || 1e-9;
          const ax = dz / h, az = -dx / h, bx = dy * az, by = dz * ax - dx * az, bz = -dy * ax, rr = rho * rho;                    // two axes across the line of sight; turning swaps one for the other
          row(ax, 0, az, -(ax * vx + az * vz), (u.az ** 2 + k) * rr + .06, bx * rho, by * rho, bz * rho, tau); row(bx, by, bz, -(bx * vx + by * vy + bz * vz), (u.el ** 2 + k) * rr + .06, -ax * rho, 0, -az * rho, tau); if (ob.o.range != null) row(dx, dy, dz, ob.o.range - (dx * vx + dy * vy + dz * vz), u.range ** 2 + n * c.sigmaPos ** 2 + .06, 0, 0, 0, tau); }
        q.info.set(s, { A, z, X, P, g }); for (let i = 0; i < 36; i++) I[i] += A[i]; for (let i = 0; i < 6; i++) y[i] += z[i]; }
      return q;
    }
    /* The object without what this one sensor said about it, or null if too little is left. */
    without(q, s) {
      this.settle(q); if (q.loo.has(s)) return q.loo.get(s); let others = 0, ranged = false, r = null; for (const [z, l] of q.by) if (z !== s) { others++; if (l.some(o => o[1].o.range != null)) ranged = true; }
      if (others >= 2 || ranged) { const own = q.info.get(s), I = Float64Array.from(q.I), y = Float64Array.from(q.y); if (own) { for (let i = 0; i < 36; i++) I[i] -= own.A[i]; for (let i = 0; i < 6; i++) y[i] -= own.z[i]; } const C = inv(I, 6); if (C) { const z = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) z[i] += C[i * 6 + j] * y[j]; r = { tc: q.tc, p: [0, 1, 2].map(a => q.p0[a] + z[a]), v: [0, 1, 2].map(a => q.v0[a] + z[a + 3]), C }; } }
      q.loo.set(s, r); return r;
    }
    /* All plausible pairs of a report and an object: the difference, how sure that is, and how it changes if the sensor moves or turns. */
    pairs(s) {
      const c = s.calibration, all = [], T = [], from = [], r = [], S = [], J = [], v = s.coverage, ranged = s.profile.dims.includes('range'); for (const f of this.frames) if (f.s === s) for (const ob of f.obs) all.push([f.t, ob]); const step = Math.max(1, all.length / HEAL.obs), Q = [], O = [];
      for (let i = all.length - 1; i >= 0; i -= step) { const [t, ob] = all[Math.round(i)], B = this.bins.get(Math.floor(t / BIN)); if (!B) continue; const d = M.apply(s.R, ob.o.direction), u0 = ob.o.uncertainty, at = r.length / 3;
        for (const q of B.values()) { const x = this.without(q, s); if (!x) continue; const tau = t - x.tc, C = x.C, w = [x.p[0] + x.v[0] * tau - c.p[0], x.p[1] + x.v[1] * tau - c.p[1], x.p[2] + x.v[2] * tau - c.p[2]], rho = M.len(w); if (rho < 4) continue; const u = [w[0] / rho, w[1] / rho, w[2] / rho], f = M.dot(u, d); if (f < .98) continue; const nr = ob.o.range == null ? 0 : ob.o.range - rho; if (Math.abs(nr) > 12 + 3 * (u0.range || 0)) continue;
          const e1 = M.norm([u[2], 0, -u[0]]), e2 = M.cross(u, e1), pv = e => { let a = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) a += e[i] * e[j] * (C[i * 6 + j] + 2 * tau * C[i * 6 + j + 3] + tau * tau * C[(i + 3) * 6 + j + 3]); return Math.max(0, a) + .1; }, s1 = pv(e1), s2 = pv(e2); if (s1 > 36 || s2 > 36) continue; const g1 = M.cross(d, e1), g2 = M.cross(d, e2);
          r.push(M.dot(e1, d) / f, M.dot(e2, d) / f, nr); S.push(u0.az ** 2 + s1 / rho ** 2 + 1e-7, u0.el ** 2 + s2 / rho ** 2 + 1e-7, ob.o.range == null ? 0 : u0.range ** 2 + pv(u) + .02); J.push(e1[0] / rho, e1[1] / rho, e1[2] / rho, g1[0], g1[1], g1[2], e2[0] / rho, e2[1] / rho, e2[2] / rho, g2[0], g2[1], g2[2], u[0], u[1], u[2], 0, 0, 0); Q.push(q); }
        if (r.length / 3 > at) { from.push(at); T.push(t); O.push(ob); } }
      from.push(r.length / 3); return { n: T.length, T, Q, O, from, r: Float64Array.from(r), S: Float64Array.from(S), J: Float64Array.from(J), out: 1.2 / (v.fovAz * (v.elHi - v.elLo) * (ranged ? v.range : 1)), round: v.fovAz > Math.PI };                                 // newest first
    }
    /* Log likelihood of each report for a pose change q: it came from one of the objects, or from nowhere. tau is extra slack in radians. */
    like(Z, q, tau, each, G, stride = 1) {
      const { r, S, J, from, out } = Z, sq = tau * tau; let L = 0;
      for (let j = 0; j < Z.n; j += stride) { let sum = 0; for (let p = from[j]; p < from[j + 1]; p++) { let e = 0, k = 1; for (let i = 0; i < 3; i++) { let v = S[p * 3 + i]; if (!v) continue; v += i < 2 ? sq : sq * 400; const o = p * 18 + i * 6, x = r[p * 3 + i] + J[o] * q[0] + J[o + 1] * q[1] + J[o + 2] * q[2] + J[o + 3] * q[3] + J[o + 4] * q[4] + J[o + 5] * q[5]; e += x * x / v; k *= 6.2832 * v; } const g = e > 40 ? 0 : Math.exp(-e / 2) / Math.sqrt(k); if (G) G[p] = g; sum += g; }
        const l = Math.log((sum + out) / out); L += l; if (each) each[j] = l; if (G) for (let p = from[j]; p < from[j + 1]; p++) G[p] /= sum + out; }
      return L;
    }
    /* Pair up softly, solve for shift and turn, tighten, repeat. Only the newest `upto` reports count. */
    fit(Z, q, upto, taus) {
      const W = HEAL.wide, { r, S, J, from } = Z, G = new Float64Array(r.length / 3), z = { ...Z, n: upto }; let A;
      for (const deg of taus) { const tau = deg * D; this.like(z, q, tau, null, G); A = new Float64Array(36); const b = new Float64Array(6); for (let a = 0; a < 6; a++) A[a * 7] = 1 / W[a] ** 2;
        for (let p = 0; p < from[upto]; p++) { const g = G[p]; if (g < .01) continue; for (let i = 0; i < 3; i++) { const v = S[p * 3 + i]; if (!v) continue; const w = g * HEAL.temper / (v + (i < 2 ? 1 : 400) * tau * tau), o = p * 18 + i * 6, x = r[p * 3 + i]; for (let a = 0; a < 6; a++) { const wj = w * J[o + a]; b[a] -= wj * x; for (let c = 0; c <= a; c++) A[a * 6 + c] += wj * J[o + c]; } } }
        for (let a = 0; a < 6; a++) for (let c = 0; c < a; c++) A[c * 6 + a] = A[a * 6 + c]; const L = Float64Array.from(A); if (!chol(L, 6)) return null; q = Array.from(back(L, 6, b)); }
      return { q, A };
    }
    check(s) {
      const Z = this.pairs(s), n = Z.n, none = { n, score: 0 }; if (n < HEAL.minObs) return none; const zero = [0, 0, 0, 0, 0, 0], l0 = new Float64Array(n), l1 = new Float64Array(n), c = s.calibration, rt = [Math.cos(c.yaw), -Math.sin(c.yaw)], fresh = [], long = [], slack = (Z.round ? 1 : .5) * D; this.like(Z, zero, 0, l0);
      let m = 0; while (m < n && (m < 20 || Z.T[m] > Z.T[0] - 4)) m++; const recent = { ...Z, n: m }, rs = Math.ceil(m / 40);
      // coarse search first: a real knock is ten times the error bars, so nothing local would find it
      for (let y = -5.6; y <= 5.7; y += .8) for (const e of Z.round ? [0] : [-1.8, -.9, 0, .9, 1.8]) { const q = [0, 0, 0, -rt[0] * e * D, y * D, -rt[1] * e * D]; fresh.push([this.like(recent, q, slack, null, null, rs), q]); if (m < n) long.push([this.like(Z, q, slack, null, null, Math.ceil(n / 40)), q]); } fresh.sort((a, b) => b[0] - a[0]); long.sort((a, b) => b[0] - a[0]);
      let best = null; const tried = []; for (const [, q] of [[0, zero], fresh[0], ...(long[0] ? [long[0]] : []), ...fresh.slice(1)]) { if (tried.length > 2) break; if (tried.some(z => Math.hypot(z[3] - q[3], z[4] - q[4], z[5] - q[5]) < 1.2 * D)) continue; tried.push(q); let f = this.fit(Z, q, n, Z.round ? [1, .5, .25, .1] : [.6, .3, .1]); if (!f) continue;
        // it may have been knocked halfway through: from when on does the new pose explain more than the old one?
        let upto = n; for (let k = 0; k < 2; k++) { this.like(Z, f.q, 0, l1); let sum = 0, top = 0; upto = 0; for (let j = 0; j < n; j++) { sum += l1[j] - l0[j]; if (sum > top) { top = sum; upto = j + 1; } } if (upto < HEAL.minObs) break; f = this.fit(Z, f.q, upto, [.1, 0, 0]); if (!f) break; } if (!f || upto < HEAL.minObs) continue;
        this.like(Z, f.q, 0, l1); let gain = 0; for (let j = 0; j < upto; j++) gain += l1[j] - l0[j]; if (!best || gain > best.gain) best = { ...f, gain, upto }; }
      if (!best) return none; const cov = inv(best.A, 6), Lc = Float64Array.from(best.A); chol(Lc, 6); let occam = 0, pr = 0; for (let a = 0; a < 6; a++) { occam += Math.log(Lc[a * 7] * HEAL.wide[a]); pr += .5 * (best.q[a] / HEAL.wide[a]) ** 2; }
      return { n, Z, upto: best.upto, since: Z.T[best.upto - 1], gain: best.gain, score: HEAL.temper * best.gain - pr - occam + Math.log(HEAL.eps), q: best.q, ...this.where(Z, best.q, cov, best.upto) };
    }
    /* How far off is that where it matters: averaged over the objects it was compared with. */
    where(Z, q, cov, upto) { let m = 0, a2 = 0, s2 = 0; for (let j = 0; j < upto; j++) for (const i of [0, 1]) { const o = Z.from[j] * 18 + i * 6, J = Z.J; let v = 0, z = 0; for (let a = 0; a < 6; a++) { v += J[o + a] * q[a]; for (let b = 0; b < 6; b++) z += J[o + a] * J[o + b] * cov[a * 6 + b]; } a2 += v * v; s2 += z; m++; } return { off: Math.sqrt(a2 / m), sd: Math.sqrt(s2 / m) }; }
    move(s, q, sd) { const c = s.calibration; this.e.pose(s.id, { ...c, p: M.add(c.p, q.slice(0, 3)), ...angles(turn(s.R, q.slice(3))), sigmaPos: .15, sigmaAng: Math.max(.15 * D, sd), version: (c.version || 0) + 1 }, true); }
    /* Somebody set this sensor's pose by hand, so what it said before that doesn't count any more. */
    forget(s) { this.frames = this.frames.filter(f => f.s !== s); this.fixed.delete(s); s.health = null; for (const B of this.bins.values()) for (const q of B.values()) if (q.by.delete(s)) q.done = -1; this.stamp++; }
    redo() { this.stamp++; this.due = [...this.bins.values()].flatMap(B => [...B.values()]); }
    fix(s, r, t) {
      this.move(s, r.q, r.sd); this.fixed.add(s); this.frames = this.frames.filter(f => f.s !== s || f.t >= r.since);                                                 // what it said before the knock belongs to the old pose
      // its reports were filed under the wrong objects, so they're out. The objects only it believed in go too.
      for (const B of this.bins.values()) for (const q of B.values()) if (q.by.delete(s)) q.done = -1;
      const G = new Float64Array(r.Z.r.length / 3); this.like({ ...r.Z, n: r.upto }, r.q, 0, null, G); for (let j = 0; j < r.upto; j++) for (let p = r.Z.from[j]; p < r.Z.from[j + 1]; p++) if (G[p] > .6) { const q = r.Z.Q[p]; let l = q.by.get(s); if (!l) q.by.set(s, l = []); l.push([r.Z.T[j], r.Z.O[j]]); } this.redo();
      if (HEAL.purge) { const e = this.e; for (const k of e.tracks) if (k.ev.delete(s.id)) { let own = 0; for (const [id, v] of k.ev) if (!v.vague && v.hits > 2) own++; if (own < 1) k.dead = true; } e.tracks = e.tracks.filter(k => !k.dead); e.loose = e.loose.filter(q => q.s !== s); }
      this.again = [t + 1.5, t + 4, t + 8]; this.news.push({ t, now: this.e.now, id: s.id, off: r.off, sd: r.sd, score: r.score, since: r.since });
    }
    /* Everything at once: least squares over all objects and all sensors, with the objects eliminated (Schur complement). */
    polish() {
      const ids = [...this.e.sensors.values()].filter(s => s.enabled), at = new Map(ids.map((s, i) => [s, i])), n = ids.length * 6, A = new Float64Array(n * n), b = new Float64Array(n), T = HEAL.temper;
      for (const B of this.bins.values()) for (const q of B.values()) { if (q.by.size < 2) continue; this.settle(q); const C = inv(q.I, 6); if (!C) continue; const Y = new Map(), z = new Float64Array(6); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) z[i] += C[i * 6 + j] * q.y[j];
        for (const [s, f] of q.info) { if (!at.has(s)) continue; const m = new Float64Array(36); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let v = 0; for (let k = 0; k < 6; k++) v += f.X[i * 6 + k] * C[k * 6 + j]; m[i * 6 + j] = v; } Y.set(s, m); }
        // a bin that doesn't fit at all is a mix-up, not a measurement
        for (const [s, m] of Y) { const f = q.info.get(s), o = at.get(s) * 6; for (let i = 0; i < 6; i++) { let v = f.g[i]; for (let k = 0; k < 6; k++) v -= f.X[i * 6 + k] * z[k]; b[o + i] += T * v; for (let j = 0; j < 6; j++) A[(o + i) * n + o + j] += T * f.P[i * 6 + j]; }
          for (const [s2] of Y) { const X = q.info.get(s2).X, o2 = at.get(s2) * 6; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let v = 0; for (let k = 0; k < 6; k++) v += m[i * 6 + k] * X[j * 6 + k]; A[(o + i) * n + o2 + j] -= T * v; } } } }
      ids.forEach((s, i) => { const c = s.calibration, free = this.fixed.has(s); for (let a = 0; a < 6; a++) A[(i * 6 + a) * (n + 1)] += 1 / (free ? HEAL.wide[a] : a < 3 ? .1 : .1 * D) ** 2; });
      let big = 0; const Ci = inv(A, n), go = []; if (!Ci) return; for (const s of this.fixed) { const i = at.get(s) * 6; if (isNaN(i)) continue; const q = []; let sd = 0; for (let a = 0; a < 6; a++) { let v = 0; for (let j = 0; j < n; j++) v += Ci[(i + a) * n + j] * b[j]; q.push(v); } sd = Math.sqrt((Ci[(i + 3) * (n + 1)] + Ci[(i + 4) * (n + 1)] + Ci[(i + 5) * (n + 1)]) / 3); if (Math.hypot(q[3], q[4], q[5]) < 4 * D && Math.hypot(q[0], q[1], q[2]) < 3) go.push([s, q, Math.min(sd, .4 * D)]), big = Math.max(big, Math.hypot(q[3], q[4], q[5]), Math.hypot(q[0], q[1], q[2]) / 120); }
      if (big > .04 * D) { for (const g of go) this.move(...g); this.redo(); }                                 // not worth redoing everything for less
    }
    step(t) {
      if (t < this.next) return; this.next = t + HEAL.every; const e = this.e, old = t - HEAL.window; while (this.frames.length && this.frames[0].t < old) this.frames.shift(); for (const b of this.bins.keys()) if ((b + 1) * BIN < old) this.bins.delete(b);
      const S = [...e.sensors.values()].filter(s => s.enabled && !s.profile.absolute); if (!S.length) return;
      if (this.due.length) { for (let n = HEAL.budget; n-- && this.due.length;) this.settle(this.due.pop()); this.next = t; }
      else if (HEAL.polish && this.fixed.size && t > (this.again[0] ?? this.last + 8)) { this.again.shift(); this.last = t; this.polish(); }
      else { const s = S[this.turn++ % S.length], r = this.check(s); s.health = { t, ...r }; let top = null; for (const q of S) { const h = q.health; if (h?.q && t - h.t < S.length * HEAL.every * 1.6 && h.score > HEAL.fix && (!e.second || e.second(q.id) > HEAL.agree) && h.sd < .45 * h.off && h.off > HEAL.minOff && (!top || h.score > top.health.score)) top = q; }
        // only the one the evidence is loudest against, and then everybody gets checked again
        if (top === s) { this.fix(s, r, t); for (const q of S) q.health = null; } }
    }
  }
  SF.Healer = Healer;
})();
