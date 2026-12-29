/* Spacion · witness: which sensor doesn't agree with the rest?
   For every object it keeps one extra filter per sensor that has touched it, fed by everybody except that sensor (leave one out).
   A sensor's readings are then compared with where the others say things are, in that sensor's own frame. A knocked sensor is
   wrong the same way about everything it sees, so one small shift and turn explains all of its misses at once.
   It gets the same standard observations as the engine. No device types, no names, no truth.

   It listens in on an engine from outside (attach), so engine.js doesn't change. */
(() => {
  const M = SF.math, D = M.DEG, ACC = [6, 2.5, 6];
  const MEM = 6, KEEP = 20, WIDE = 12 * D, PRIOR = [4 * D, 4 * D, 4 * D, 1, .6, 1].map(v => 1 / (v * v)), P_MISS = .25;

  /* ---- a plain six-state filter on flat arrays ---- */
  class Lone {
    constructor(x, spread, t) { this.x = Float64Array.from(x); this.P = new Float64Array(36); this.t = t; for (let i = 0; i < 6; i++) this.P[i * 7] = i < 3 ? spread * spread : i === 4 ? 12 : 90; this.by = new Map(); }
    copy() { const c = Object.create(Lone.prototype); c.x = this.x.slice(); c.P = this.P.slice(); c.t = this.t; c.by = new Map(this.by); return c; }
    predict(t, wild) {
      const d = t - this.t; if (d <= 0) return; const { x, P } = this; this.t = t;
      for (let a = 0; a < 3; a++) x[a] += x[a + 3] * d;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) P[i * 6 + j] += P[i * 6 + j + 3] * d;
      for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) P[i * 6 + j] += P[(i + 3) * 6 + j] * d;
      for (let a = 0; a < 3; a++) { const q = ACC[a] * wild; P[a * 7] += q * d * d * d / 3; P[a * 6 + a + 3] += q * d * d / 2; P[(a + 3) * 6 + a] += q * d * d / 2; P[(a + 3) * 7] += q * d; }
    }
    /* one number at a time: n is a direction, at = 0 for position, 3 for speed */
    one(n, at, nu, R) {
      const { x, P } = this, g = SCR; let S = 0;
      for (let i = 0; i < 6; i++) g[i] = P[i * 6 + at] * n[0] + P[i * 6 + at + 1] * n[1] + P[i * 6 + at + 2] * n[2];
      S = g[at] * n[0] + g[at + 1] * n[1] + g[at + 2] * n[2]; const far = nu * nu / (S + R); if (far > 9) R += (S + R) * (far / 9 - 1); S += R;      // a wild reading only pulls so hard
      for (let i = 0; i < 6; i++) x[i] += g[i] / S * nu; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) P[i * 6 + j] -= g[i] * g[j] / S;
    }
    /* the reading as straight lines: e1 and e2 across the line of sight, d along it */
    take(id, p, ob, c, g, t) {
      const d = ob.d, x = this.x, rho = Math.max(5, Math.hypot(x[0] - p[0], x[1] - p[1], x[2] - p[2])), u = ob.o.uncertainty, e1 = M.norm([d[2], 0, -d[0]]), e2 = M.cross(d, e1), off = n => n[0] * (p[0] - x[0]) + n[1] * (p[1] - x[1]) + n[2] * (p[2] - x[2]);
      const A = (u.az ** 2 + c.sigmaAng ** 2) * rho * rho + c.sigmaPos ** 2, E = (u.el ** 2 + c.sigmaAng ** 2) * rho * rho + c.sigmaPos ** 2;
      this.one(e1, 0, off(e1), A * g); this.one(e2, 0, off(e2), E * g);
      if (ob.rng != null) this.one(d, 0, off(d) + ob.rng, (u.range ** 2 + c.sigmaPos ** 2) * g);
      if (ob.o.rangeRate != null) this.one(d, 3, ob.o.rangeRate - (d[0] * x[3] + d[1] * x[4] + d[2] * x[5]), u.rangeRate ** 2 * g);
      const b = this.by.get(id) || { t, w: 0 }; b.w = b.w * Math.exp(b.t - t) + 1 / (Math.sqrt(A * E) * g); b.t = t; this.by.set(id, b);
    }
  }
  const SCR = new Float64Array(6);

  class Witness {
    constructor(o = {}) { this.o = { every: 1, thin: .19, ...o }; this.s = new Map(); this.next = 3; this.trust = new Map(); this.onread = null; }
    of(id) { let q = this.s.get(id); if (!q) this.s.set(id, q = { id, pairs: [], frames: [], last: -9, th: [0, 0, 0, 0, 0, 0], ok: [0, 0, 0, 0, 0, 0], cusum: 0, own: [0, 0], loo: [0, 0], t: 0 }); return q; }
    attach(e) {
      const compare = e.compare, update = e.update, track = e.track, W = this; this.e = e; let now = null;
      e.compare = function (k, s, c, rel, ob, cut) { const h = compare.call(this, k, s, c, rel, ob, cut); if (h) h.ob = ob; return h; };
      e.update = function (k, h, share) { if (now) W.used(k, now.s, now.c, now.rel, now.t, h, share); return update.call(this, k, h, share); };
      e.track = function (s, c, rel, t, obs) { W.frame(s, c, t, obs); now = { s, c, rel, t }; const had = new Set(this.tracks); track.call(this, s, c, rel, t, obs); now = null; for (const k of this.tracks) if (!had.has(k)) W.born(k, t); };
      return this;
    }
    /* A new object. Whoever founded it must not vouch for itself. */
    born(k, t) { const ids = [...k.ev.keys()]; k.bank = { all: new Lone(k.x, 3, t), but: new Map() }; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.bank.all.P[i * 6 + j] = k.P[i][j]; for (const id of ids) { k.bank.all.by.set(id, { t, w: 1e-3 }); k.bank.but.set(id, new Lone(k.x, 150, t)); } }
    used(k, s, c, rel, t, h, share) {
      const B = k.bank; if (!B) return; const wild = 1 + 1.6 * M.clamp((k.fit ?? 1) - 1.3, 0, 4), T = this.trust.get(s.id) ?? 1, g = 1 / (rel * rel * Math.max(.02, share) * T * T);
      B.all.predict(t, wild); if (!B.but.has(s.id)) B.but.set(s.id, B.all.copy());
      B.all.take(s.id, c.p, h.ob, c, g, t); for (const [id, f] of B.but) if (id !== s.id) { f.predict(t, wild); f.take(s.id, c.p, h.ob, c, g, t); }
      const q = this.of(s.id), f = Math.exp(-(t - (q.tn ?? t)) / MEM); q.tn = t; q.own[0] = q.own[0] * f + h.d2 / h.m * share; q.own[1] = q.own[1] * f + share;      // the ordinary score, only for comparison
    }
    /* Every reading against every object the others can place, right or wrong. Sorting out which belongs to which comes later. */
    frame(s, c, t, obs) {
      const q = this.of(s.id); if (t - q.last < this.o.thin || !obs.length) return; q.last = t; const cov = s.coverage, P = [];
      for (const k of this.e.tracks) {
        const B = k.bank; if (!B || t - k.born < .8) continue; const f = B.but.get(s.id) || B.all, wild = 1 + 1.6 * M.clamp((k.fit ?? 1) - 1.3, 0, 4); f.predict(t, wild);
        const l = M.applyT(s.R, [f.x[0] - c.p[0], f.x[1] - c.p[1], f.x[2] - c.p[2]]), rho = M.len(l); if (rho < 6 || rho > cov.range * 1.1) continue; const u = [l[0] / rho, l[1] / rho, l[2] / rho], [az, el] = M.azel(u); if (Math.abs(az) > cov.fovAz / 2 + .1 || el < cov.elLo - .1 || el > cov.elHi + .1) continue;
        const e1 = M.norm([u[2], 0, -u[0]]), e2 = M.cross(u, e1), a = M.apply(s.R, e1), b = M.apply(s.R, e2), d = M.apply(s.R, u), F = f.P, v = (m, n) => { let z = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) z += m[i] * F[i * 6 + j] * n[j]; return z; };
        const C = [v(a, a) / rho / rho, v(a, b) / rho / rho, v(b, b) / rho / rho]; if (C[0] + C[2] > (3 * D) ** 2) continue;
        let n = 0, sum = 0; const by = []; for (const [id, w] of f.by) if (id !== s.id) { const z = w.w * Math.exp(w.t - t); if (t - w.t < 1.6) n++; sum += z; by.push([id, z]); } if (!n) continue; for (const w of by) w[1] /= sum;
        P.push({ k, u, rho, e1, e2, C, Crr: v(d, d), Car: v(a, d) / rho, Cbr: v(b, d) / rho, n, by });
      }
      const fr = { t, obs: [], seen: P.length };
      for (const ob of obs) {
        const o = ob.o, U = o.uncertainty, z = o.direction, near = []; let best = 1e9;
        for (const p of P) {
          const f = M.dot(z, p.u); if (f < .8) continue; const r = [M.dot(z, p.e1) / f, M.dot(z, p.e2) / f]; if (Math.hypot(r[0], r[1]) > WIDE + 2 * U.az) continue; const C = [p.C[0] + U.az ** 2 + 1e-7, p.C[1], p.C[2] + U.el ** 2 + 1e-7]; let R = null;
          if (o.range != null) { const d = o.range - p.rho; if (Math.abs(d) > 30 + 3 * Math.sqrt(p.Crr)) continue; r.push(d); R = [p.Crr + U.range ** 2 + .04, p.Car, p.Cbr]; }
          const m = R ? 3 : 2, J = new Float64Array(18); for (let i = 0; i < 3; i++) { J[i] = -p.e2[i]; J[3 + i] = -p.e1[i] / p.rho; J[6 + i] = p.e1[i]; J[9 + i] = -p.e2[i] / p.rho; J[15 + i] = -p.u[i]; }
          const hard = inv(m, C[0], C[1], C[2], R?.[1], R?.[2], R?.[0]), soft = inv(m, C[0] + SOFT, C[1], C[2] + SOFT, R?.[1], R?.[2], R && R[0] + SOFT * 2e4); if (!hard || !soft) continue;
          const d2 = hard[0] * r[0] * r[0] + 2 * hard[1] * r[0] * r[1] + hard[2] * r[1] * r[1] + (R ? 2 * r[2] * (hard[3] * r[0] + hard[4] * r[1]) + hard[5] * r[2] * r[2] : 0); best = Math.min(best, d2 / m); near.push({ k: p.k, r0: r[0], r1: r[1], r2: r[2] ?? 0, hard, soft, J, w: p.n > 1 ? 1 : .35, n: p.n, by: p.by });
        }
        if (near.length) { fr.obs.push({ t, near, m: o.range != null ? 3 : 2, w: 0, u: Math.hypot(U.az, U.el) }); const f = Math.exp(-(t - q.t) / MEM), v = Math.min(best, 25); q.t = t; q.loo[0] = q.loo[0] * f + v; q.loo[1] = q.loo[1] * f + 1; q.cusum = Math.max(0, q.cusum + Math.min(v, 9) - 2.5); }
      }
      q.frames.push(fr);
    }
    /* How well one shift and turn th explains everything lately: each reading either belongs to one of the objects near it or to none.
       With A and b it also adds up the least squares sums, weighted by how likely each pair is. */
    score(L, th, soft, step = 1, A, b, kappa, each) {
      let sum = 0, W = 0; const [w0, w1, w2, s0, s1, s2] = th;
      for (let q = 0; q < L.length; q += step) {
        const o = L[q | 0], bg = P_MISS / (1 - P_MISS) / ((2 * WIDE) ** 2 * (o.m > 2 ? 60 : 1)), N = o.near, few = Math.max(1, N.length * .5), three = o.m > 2; let z = bg;
        for (const p of N) {
          const J = p.J, I = soft ? p.soft : p.hard, x = p.x = p.r0 - (J[0] * w0 + J[1] * w1 + J[2] * w2 + J[3] * s0 + J[4] * s1 + J[5] * s2), y = p.y = p.r1 - (J[6] * w0 + J[7] * w1 + J[8] * w2 + J[9] * s0 + J[10] * s1 + J[11] * s2); let d2 = I[0] * x * x + 2 * I[1] * x * y + I[2] * y * y;
          if (three) { const r = p.r2 - (J[15] * s0 + J[16] * s1 + J[17] * s2); d2 += 2 * r * (I[3] * x + I[4] * y) + I[5] * r * r; } p.d2 = d2; z += p.v = d2 > 40 ? 0 : p.w * I[6] * Math.exp(-.5 * d2) / few;
        }
        sum += o.w * Math.log(z / bg); W += o.w;
        if (A) for (const p of N) { const c = p.v / z * o.w * kappa; if (c < 1e-4) continue; const J = p.J, I = soft ? p.soft : p.hard, m = o.m; for (let g = 0; g < m; g++) { let e = 0; for (let h = 0; h < m; h++) { const iw = c * I[AT[g * 3 + h]]; e += iw * (h === 0 ? p.r0 : h === 1 ? p.r1 : p.r2); for (let i = 0; i < 6; i++) { const a = J[g * 6 + i] * iw; if (a) for (let j = i; j < 6; j++) A[i][j] += a * J[h * 6 + j]; } } for (let i = 0; i < 6; i++) b[i] += J[g * 6 + i] * e; } }
        if (each) for (const p of N) each(o, p, p.v / z * o.w);
      }
      return W ? sum / W : 0;
    }
    /* Best shift and turn. Guesses come from single pairs, the best guess is then polished by weighted least squares.
       small = only the kind of error the sensor admits to having anyway. */
    fit(q, L, prior = PRIOR, small) {
      const tries = [[0, 0, 0, 0, 0, 0], q.th], all = []; for (const o of L) for (const p of o.near) all.push(p); const step = Math.max(1, all.length / 16);
      if (!small) for (let i = step / 2; i < all.length; i += step) { const p = all[i | 0], J = p.J; tries.push([J[0] * p.r0 + J[6] * p.r1, J[1] * p.r0 + J[7] * p.r1, J[2] * p.r0 + J[8] * p.r1, 0, 0, 0]); }
      const thin = Math.max(1, L.length / 50), some = Math.max(1, L.length / 160); let th = tries[0], top = -1e9; if (!small) for (const c of tries) { const v = this.score(L, c, 1, thin) - .01 * Math.hypot(c[0], c[1], c[2]) / D; if (v > top) { top = v; th = c; } }
      let post = null; for (const soft of small ? [0, 0] : [1, 1, 0, 0]) {
        const A = prior.map((v, i) => prior.map((_, j) => i === j ? v : 0)), b = [0, 0, 0, 0, 0, 0]; this.score(L, th, soft, some, A, b, q.kappa * some); for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) A[i][j] = A[j][i];
        const I = M.inverse(A); if (!I) break; th = I.map(r => r.reduce((a, v, i) => a + v * b[i], 0)); post = I;
      }
      return { th, post };
    }
    /* Once a second: what every sensor's last few seconds say about it. */
    tick(now) {
      if (now < this.next) return null; this.next += this.o.every; const out = new Map();
      for (const s of this.e.sensors.values()) {
        if (!s.enabled) continue; const q = this.of(s.id), T = this.e.t; while (q.frames.length && T - q.frames[0].t > KEEP) q.frames.shift();
        const L = []; let nf = 0, seen = 0; for (const f of q.frames) { const w = Math.exp(-(T - f.t) / MEM); nf += w; seen += w * f.seen; for (const o of f.obs) { o.w = w; L.push(o); } }
        const W = L.reduce((a, o) => a + o.w, 0), rate = nf / MEM, r = { id: s.id, W, rate, seen: nf ? seen / nf : 0, own: q.own[1] > .5 ? q.own[0] / q.own[1] : 1, loo: q.loo[1] > .5 ? q.loo[0] / q.loo[1] : 1, cusum: q.cusum, th: [0, 0, 0, 0, 0, 0], L0: 0, L1: 0, m0: 0, m1: 0, n0: 1, n1: 1, glr: 0, test: 0, sd: [4 * D, 4 * D, 4 * D, 1, .6, 1], src: 0, tracks: 0, gain: 0, sum: 0, fuzz: 0, dims: 2, by: {} };
        q.kappa = 1 / (1 + .6 * rate); const fresh = L.filter(o => o.t > (q.asked ?? -1)); q.asked = T; if (fresh.length) { const w = o => o.w = 1; const old = fresh.map(o => o.w); fresh.forEach(w); r.gain = q.kappa * fresh.length * (this.score(fresh, q.th, 0) - this.score(fresh, q.ok, 0)); fresh.forEach((o, i) => o.w = old[i]); } q.sum = Math.max(0, (q.sum ?? 0) * .97 + r.gain - .25); r.sum = q.sum;                                      // readings half a second apart share the same mistakes, so ten of them aren't ten opinions
        if (L.length > 3) { let u = 0; for (const o of L) { u += o.w * o.u; r.dims = o.m; } r.fuzz = u / W;
          const { th, post } = this.fit(q, L); q.th = th; r.th = th; if (post) r.sd = post.map((v, i) => Math.sqrt(Math.max(1e-12, v[i])));
          const sum = (x, more) => { let m = 0, d = 0; const v = this.score(L, x, 0, 1, null, null, 0, (o, p, c) => { m += c; d += c * p.d2 / o.m; more?.(o, p, c); }); return [v, m / W, m > 1e-6 ? d / m : 1]; }; [r.L0, r.m0, r.n0] = sum([0, 0, 0, 0, 0, 0]);
          const things = new Set(); let src = 0, m = 0; [r.L1, r.m1, r.n1] = sum(th, (o, p, c) => { if (c > .2 * o.w) things.add(p.k); src += c * p.n; m += c; if (c > .01) for (const [id, w] of p.by) r.by[id] = (r.by[id] || 0) + c * w; }); r.src = m ? src / m : 0; r.tracks = things.size; if (m) for (const id in r.by) r.by[id] /= m;
          let cost = 0; for (let i = 0; i < 6; i++) cost += th[i] * th[i] * PRIOR[i]; r.glr = 2 * q.kappa * W * (r.L1 - r.L0) - cost;
          // The fair question isn't "is it perfect?" but "is it further off than it says it might be?"
          const c = s.calibration, own = [0, 1, 2, 3, 4, 5].map(i => 1 / (i < 3 ? c.sigmaAng : c.sigmaPos) ** 2); q.ok = this.fit(q, L, own, true).th; const [Lk, mk, nk] = sum(q.ok); let fee = 0; for (let i = 0; i < 6; i++) fee += q.ok[i] ** 2 * own[i]; r.test = 2 * q.kappa * W * (r.L1 - Lk) - cost + fee; r.L0 = Lk; r.m0 = mk; r.n0 = nk;
        }
        out.set(s.id, r);
      }
      this.reads = out; return out;
    }
    /* The sensor was given a new pose: what's in memory was measured against the old one. */
    moved(id) { const q = this.of(id); q.frames = []; q.th = [0, 0, 0, 0, 0, 0]; q.ok = [0, 0, 0, 0, 0, 0]; q.loo = [0, 0]; q.own = [0, 0]; q.cusum = 0; q.sum = 0; for (const k of this.e.tracks) k.bank?.all.by.delete(id); }
  }
  /* Inverse of a symmetric 2x2 or 3x3 as [00 01 11 02 12 22], and the height of its bell curve */
  const AT = [0, 1, 3, 1, 2, 4, 3, 4, 5], SOFT = (.5 * D) ** 2;
  const inv = (m, a, b, c, d = 0, e = 0, f = 0) => {
    if (m === 2) { const t = a * c - b * b; return t > 0 ? [c / t, -b / t, a / t, 0, 0, 0, 1 / (2 * Math.PI * Math.sqrt(t))] : null; }
    const A = c * f - e * e, B = d * e - b * f, C = b * e - c * d, t = a * A + b * B + d * C; return t > 0 ? [A / t, B / t, (a * f - d * d) / t, C / t, (b * d - a * e) / t, (a * c - b * b) / t, 1 / Math.sqrt((2 * Math.PI) ** 3 * t)] : null;
  };
  /* Turn a small shift-and-turn into a pose, and back. The turn is about the sensor's own axes. */
  SF.nudge = (cal, th) => {
    const R = M.rot(cal.yaw, cal.pitch, cal.roll), a = Math.hypot(th[0], th[1], th[2]), n = a > 1e-9 ? [th[0] / a, th[1] / a, th[2] / a] : [0, 1, 0], c = Math.cos(a), s = Math.sin(a), q = 1 - c, [x, y, z] = n;
    const E = [c + x * x * q, x * y * q - z * s, x * z * q + y * s, y * x * q + z * s, c + y * y * q, y * z * q - x * s, z * x * q - y * s, z * y * q + x * s, c + z * z * q], m = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(R[i * 3] * E[j] + R[i * 3 + 1] * E[3 + j] + R[i * 3 + 2] * E[6 + j]);
    return { ...cal, p: M.add(cal.p, M.apply(R, [th[3], th[4], th[5]])), yaw: Math.atan2(m[2], m[8]), pitch: Math.asin(M.clamp(m[5], -1, 1)), roll: Math.atan2(m[3], m[4]) };
  };
  SF.Witness = Witness;
})();
