/* Spacion · fusion engine. It sees standard observations and nothing else:
   no device types, no world, no true drone positions. */
(() => {
  const M = SF.math, D = M.DEG, NOISE_ACC = [6, 2.5, 6];                    // how sharply an object might turn, per axis
  const zeros = (r, c) => Array.from({ length: r }, () => new Array(c).fill(0));

  class Engine {
    constructor(opt = {}) { this.opt = { res: 8, mode: 'evidence', captureTime: true, mapping: true, heal: true, ...opt }; this.sensors = new Map(); this.reset(); }
    reset() { this.map = new SF.SpatialMap(this.opt.res); this.tracks = []; this.queue = []; this.loose = []; this.nextId = 1; this.t = 0; this.now = 0; this.log = []; this.counts = { observations: 0, frames: 0, used: 0, unmatched: 0 }; this.lastPrune = 0; this.healer = new SF.Healer(this); }
    setResolution(r) { this.opt.res = r; const m = this.map.memory; this.map = new SF.SpatialMap(r); this.map.memory = m; }
    /* All the engine is told about a sensor: where it believes it stands, what it covers, how it measures, how far to trust it. */
    register(s) { s.slot ??= this.sensors.get(s.id)?.slot ?? this.sensors.size; if (s.slot >= SF.MAX_SENSORS) throw new Error('Too many sensors'); this.sensors.set(s.id, s); this.pose(s.id, s.calibration); return s; }
    pose(id, cal, healed) { const s = this.sensors.get(id); if (!healed) { this.healer.forget(s); this.onpose?.(id); } s.calibration = { sigmaPos: .15, sigmaAng: .15 * D, version: 0, ...cal }; s.R = M.rot(cal.yaw, cal.pitch, cal.roll); }
    unregister(id) { this.sensors.get(id).enabled = false; }
    weights() { const w = new Float32Array(SF.MAX_SENSORS); for (const s of this.sensors.values()) w[s.slot] = s.enabled ? s.reliability : 0; return w; }

    /* Observations arrive late and out of order. They wait here briefly, then run in the order they were captured. */
    ingest(frame, tArrival) {
      const s = this.sensors.get(frame.sensorId); if (!s?.enabled) return; s.heard = tArrival;
      const t = this.opt.captureTime ? frame.t : tArrival;
      for (const o of frame.observations) { o.tArrival = tArrival; o.calibration = s.calibration; this.counts.observations++; this.log.push(o); }
      if (this.log.length > 400) this.log.splice(0, 200);
      this.queue.push({ ...frame, t });
    }
    lag() { let l = 0; for (const s of this.sensors.values()) if (s.enabled) l = Math.max(l, s.latency); return l * 1.4 + .05; }
    advance(now) {
      this.now = now; const upto = now - this.lag(); if (!this.queue.length) return this.t = Math.max(this.t, upto);
      this.queue.sort((a, b) => a.t - b.t);
      while (this.queue.length && this.queue[0].t <= upto) this.fuse(this.queue.shift());
      this.t = Math.max(this.t, upto);
      if (now - this.lastPrune > 1) { this.map.prune(this.t); this.lastPrune = now; }
      this.tracks = this.tracks.filter(k => this.alive(k)); this.merge();
      for (const k of this.tracks) this.status(k);
      if (this.heals()) this.healer.step(this.t);
    }
    heals() { return this.opt.heal && this.opt.mode !== 'naive'; }

    /* ---- one frame from one sensor ---- */
    fuse(f) {
      const s = this.sensors.get(f.sensorId); if (!s.enabled) return; this.counts.frames++;
      this.t = Math.max(this.t, f.t);
      const c = s.calibration, rel = this.opt.mode === 'naive' ? 1 : Math.max(.05, s.reliability);
      const obs = f.observations.map(o => ({ o, d: M.apply(s.R, o.direction), rng: o.range }));
      if (this.opt.mapping) this.mapFrame(s, f, obs);
      this.took = new Map(); this.track(s, c, rel, f.t, obs);
      if (this.heals()) { for (const ob of obs) { const q = this.took.get(ob.o); ob.k = q?.k; ob.x = q?.x; } this.healer.note(s, f.t, obs); }
    }

    /* ---- evidence map ---- */
    mapFrame(s, f, obs) {
      const m = this.map, p = s.calibration.p, res = m.res, t = f.t, slot = s.slot;
      if (f.rays) for (let k = 0; k < f.rays.length; k += 5) {
        const d = M.apply(s.R, [f.rays[k], f.rays[k + 1], f.rays[k + 2]]), r = f.rays[k + 3], sr = f.rays[k + 4], sharp = res / (res + 4 * sr);   // a vague range makes a faint surface
        m.walk(p, d, 0, r - res * 1.3 - 2 * sr, (i, j, q) => { m.add(m.cell(i, j, q), slot, SF.FREE, .1, t); });
        const h = M.add(p, d, r); m.add(m.cell(Math.floor(h[0] / res), Math.floor(h[1] / res), Math.floor(h[2] / res)), slot, SF.SURF, .9 * sharp, t, 2.3 * sharp);
      }
      for (const { o, d, rng } of obs) {
        const u = o.uncertainty, cal = s.calibration;
        if (rng == null) {                                               // direction only: a thin smear of "somewhere along here"
          m.walk(p, d, 10, s.coverage.range, (i, j, q, at) => { const c = m.cell(i, j, q); if (at > 40 && c.e[1] + c.e[5] + c.e[9] + c.e[13] > 1.2) return true; m.add(c, slot, SF.OBJ, .9 * o.confidence * Math.min(1, res / (res * .5 + at * u.az * 2)), t, .95); });
          continue;
        }
        const c = M.add(p, d, rng), sg = [Math.hypot(u.range, cal.sigmaPos), Math.hypot(u.az, cal.sigmaAng) * rng, Math.hypot(u.el, cal.sigmaAng) * rng];
        const e1 = M.norm([d[2], 0, -d[0]]), e2 = M.cross(d, e1), iv = sg.map(v => 1 / (v * v + res * res / 9)), geo = Math.cbrt(sg[0] * sg[1] * sg[2]), amp = 3.2 * o.confidence * res / (res + 1.6 * geo), R = Math.min(3, Math.ceil(1.6 * Math.max(...sg) / res)), b = c.map(v => Math.floor(v / res));
        for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (let q = -R; q <= R; q++) {
          const v = [(b[0] + i + .5) * res - c[0], (b[1] + j + .5) * res - c[1], (b[2] + q + .5) * res - c[2]], g = Math.exp(-.5 * (M.dot(v, d) ** 2 * iv[0] + M.dot(v, e1) ** 2 * iv[1] + M.dot(v, e2) ** 2 * iv[2]));
          const own = !i && !j && !q; if (g > .12 || own) m.add(m.cell(b[0] + i, b[1] + j, b[2] + q), slot, SF.OBJ, amp * (own ? Math.max(g, .8) : g * .7), t, own ? 2.3 : 1.6 * g);
        }
      }
    }

    /* ---- tracking ---- */
    predict(k, t) {
      const dt = t - k.t; if (dt <= 0) return; const x = k.x, P = k.P;
      for (let a = 0; a < 3; a++) x[a] += x[a + 3] * dt;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) P[i][j] += P[i][j + 3] * dt;
      for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) P[i][j] += P[i + 3][j] * dt;
      const wild = 1 + 1.6 * M.clamp((k.fit ?? 1) - 1.3, 0, 4); for (let a = 0; a < 3; a++) { const q = NOISE_ACC[a] * wild; P[a][a] += q * dt ** 3 / 3; P[a][a + 3] += q * dt * dt / 2; P[a + 3][a] += q * dt * dt / 2; P[a + 3][a + 3] += q * dt; }
      k.t = t;
    }
    /* What this observation would look like if it came from this track. Works for any mix of range, direction and closing speed. */
    compare(k, s, c, rel, ob, cut) {
      const v = [k.x[0] - c.p[0], k.x[1] - c.p[1], k.x[2] - c.p[2]], rho = Math.max(1, M.len(v)), u = [v[0] / rho, v[1] / rho, v[2] / rho], e1 = M.norm([u[2], 0, -u[0]]), e2 = M.cross(u, e1), f = M.dot(ob.d, u);
      if (f < .3) return null;
      const naive = this.opt.mode === 'naive', q = ob.o.uncertainty, H = [], nu = [], R = [], g = 1 / (rel * rel), ang = (a) => naive ? (1.2 * D) ** 2 : (a * a + c.sigmaAng ** 2 + (c.sigmaPos / rho) ** 2) * g;
      H.push([e1[0] / rho, e1[1] / rho, e1[2] / rho, 0, 0, 0]); nu.push(M.dot(ob.d, e1) / f); R.push(ang(q.az));
      H.push([e2[0] / rho, e2[1] / rho, e2[2] / rho, 0, 0, 0]); nu.push(M.dot(ob.d, e2) / f); R.push(ang(q.el));
      if (ob.rng != null) { H.push([...u, 0, 0, 0]); nu.push(ob.rng - rho); R.push(naive ? 9 : (q.range ** 2 + c.sigmaPos ** 2) * g); }
      if (ob.o.rangeRate != null && !naive) { H.push([0, 0, 0, ...u]); nu.push(ob.o.rangeRate - M.dot(u, k.x.slice(3))); R.push(q.rangeRate ** 2 * g); }
      const m = H.length; if (cut) for (let j = 0; j < m; j++) { let a = R[j]; const h = H[j]; for (let i = 0; i < 6; i++) if (h[i]) for (let l = 0; l < 6; l++) a += h[i] * k.P[i][l] * h[l]; if (nu[j] * nu[j] >= cut[m] * a) return null; }      // one number alone already fails the gate, so the rest can't save it
      const PH = zeros(6, m), S = zeros(m, m);
      for (let i = 0; i < 6; i++) for (let j = 0; j < m; j++) { let a = 0; for (let l = 0; l < 6; l++) a += k.P[i][l] * H[j][l]; PH[i][j] = a; }
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { let a = 0; for (let l = 0; l < 6; l++) a += H[i][l] * PH[l][j]; S[i][j] = a + (i === j ? R[i] : 0); }
      const Si = M.inverse(S); if (!Si) return null; let d2 = 0; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) d2 += nu[i] * Si[i][j] * nu[j];
      return { H, nu, R, PH, S, d2, m, like: Math.exp(-d2 / 2) / Math.sqrt((2 * Math.PI) ** m * Math.abs(M.det(S))) };
    }
    /* Kalman update. share < 1 means "this is only probably mine", so the observation is trusted that much less. */
    update(k, h, share) {
      const m = h.m, S = h.S.map((r, i) => r.map((v, j) => i === j ? v - h.R[i] + h.R[i] / share : v)), Si = M.inverse(S); if (!Si) return;
      const K = zeros(6, m); for (let i = 0; i < 6; i++) for (let j = 0; j < m; j++) for (let l = 0; l < m; l++) K[i][j] += h.PH[i][l] * Si[l][j];
      for (let i = 0; i < 6; i++) for (let j = 0; j < m; j++) k.x[i] += K[i][j] * h.nu[j];
      const P = zeros(6, 6); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let a = 0; for (let l = 0; l < m; l++) a += K[i][l] * h.PH[j][l]; P[i][j] = k.P[i][j] - a; }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) k.P[i][j] = i === j ? Math.max(1e-4, P[i][i]) : (P[i][j] + P[j][i]) / 2;
    }
    track(s, c, rel, t, obs) {
      for (const k of this.tracks) this.predict(k, t);
      const pr = s.profile, naive = this.opt.mode === 'naive', gate = [0, 0, 13.8, 16.3, 18.5];
      // How dense false reports are in this sensor's own measurement space
      const cov = s.coverage; let space = cov.fovAz * (cov.elHi - cov.elLo); if (pr.dims.includes('range')) space *= cov.range; if (pr.dims.includes('rangeRate') && !naive) space *= 25;
      const clutter = (pr.falsePerScan + .05) / space, T = this.tracks, G = T.map(k => obs.map(ob => { const h = this.compare(k, s, c, rel, ob, gate); return h && h.d2 < gate[h.m] ? h : null; }));
      const w = G.map(r => r.map(h => h ? h.like * pr.detectionProb : 0)), claimed = new Float32Array(obs.length);
      if (naive) { // baseline: nearest one wins outright
        const all = []; G.forEach((r, i) => r.forEach((h, j) => h && all.push([h.d2, i, j]))); all.sort((a, b) => a[0] - b[0]); const ti = new Set();
        for (const [, i, j] of all) if (!ti.has(i) && !claimed[j]) { ti.add(i); claimed[j] = 1; this.credit(T[i], s, t, 1, obs[j].o); this.update(T[i], G[i][j], 1); }
      } else { // probabilistic: every plausible pairing gets a share (Fitzgerald's joint association weights)
        const row = w.map(r => r.reduce((a, b) => a + b, 0)), col = obs.map((_, j) => w.reduce((a, r) => a + r[j], 0));
        T.forEach((k, i) => { let sum = 0; const cand = [];
          obs.forEach((ob, j) => { if (!w[i][j]) return; const b = w[i][j] / (row[i] + col[j] - w[i][j] + clutter); claimed[j] += b; sum += b; if (b > .04) cand.push([b, j]); });
          cand.sort((a, b) => b[0] - a[0]);
          if (cand.length) { const h = G[i][cand[0][1]]; k.fit = (k.fit ?? 1) * .85 + .15 * Math.min(6, h.d2 / h.m); }               // surprises mean it is manoeuvring, so loosen up
          cand.forEach(([b, j], n) => { const h = n ? this.compare(k, s, c, rel, obs[j]) : G[i][j]; if (h) this.update(k, h, b); });
          if (cand.length && sum > .25) this.credit(k, s, t, Math.min(1, sum), obs[cand[0][1]].o); });
      }
      for (const k of T) if (k.lastHit < t && this.covers(s, k)) { k.misses++; const e = k.ev.get(s.id); if (e) e.score = Math.max(0, e.score + Math.log(1 - pr.detectionProb * rel * .5) * .35); }   // a miss lowers belief a little; it never marks space as empty
      obs.forEach((ob, j) => { if (claimed[j] > .1) { this.counts.used++; return; } this.counts.unmatched++; if (G.some(r => r[j])) return; this.start(s, c, rel, t, ob); });
    }
    covers(s, k) { const l = M.applyT(s.R, M.sub(k.x.slice(0, 3), s.calibration.p)), r = M.len(l), [az, el] = M.azel(l), v = s.coverage; return r < v.range && Math.abs(az) < v.fovAz / 2 && el > v.elLo && el < v.elHi; }
    credit(k, s, t, share, o) {
      if (share > .5) { k.uid ??= this.nextUid = (this.nextUid ?? 0) + 1; this.took?.set(o, { k, x: k.x.slice() }); }
      const e = k.ev.get(s.id) || { score: 0, hits: 0, conf: 0, last: t, since: t }; if (t - e.last > Math.max(1.3, 3.2 * (s.every ?? .2))) e.since = t;      /* a witness has to keep watching, not glance once */ e.score = Math.min(1.8 * s.reliability + .2, e.score * Math.exp(-(t - e.last) / 6) + share * (.35 + .6 * o.confidence)); e.hits++; if (o.identity && share > .4) { for (const q of this.tracks) if (q !== k && q.claim === o.identity) q.claim = null; k.claim = o.identity; }
      if (share > .4) { const say = o.looks * (o.range == null && Math.max(o.uncertainty.az, o.uncertainty.el) > 3 * D ? .6 : 1); e.looks = (e.looks ?? 0) + (say - (e.looks ?? 0)) * (e.hits < 3 ? .5 : .15); if (o.measured) e.measured = { ...e.measured, ...o.measured }; if (o.range != null) { const c = s.calibration, q = M.add(c.p, M.apply(s.R, o.direction), o.range); e.off = M.len(M.sub(q, k.x)); } } e.conf += (o.confidence * share - e.conf) * (e.hits < 4 ? .6 : .2); e.last = t; k.ev.set(s.id, e); const vague = o.range == null && Math.max(o.uncertainty.az, o.uncertainty.el) > 3 * D; k.hits += vague ? .2 : 1; e.vague = vague; k.lastHit = Math.max(k.lastHit, t); k.misses = 0;
      // One direction-only sensor can never say how far away something is. Note when the position was last truly pinned down.
      // Vague bearings and half-shares don't count: crossings of other drones' sight lines would live forever on those.
      if (share > .5 && Math.max(o.uncertainty.az, o.uncertainty.el) < 3 * D) { if (o.range != null || [...k.ev].some(([id, q]) => id !== s.id && t - (q.own ?? -9) < 1)) k.pinned = t; e.own = t; }
    }
    /* New tracks come from a single range-and-direction report, or from two sensors whose directions cross. */
    start(s, c, rel, t, ob) {
      const mk = (x, P3, vs, srcs) => { const P = zeros(6, 6); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) P[i][j] = P3[i][j]; P[i + 3][i + 3] = i === 1 ? 12 : vs; } const k = { id: 0, x: [...x, 0, 0, 0], P, t, born: t, lastHit: t, hits: 0, misses: 0, pinned: t, ev: new Map(), trail: [], state: 'tentative' }; for (const [ss, o] of srcs) this.credit(k, ss, t, 1, o); k.hits = 1; k.first = srcs[0][0].id; this.tracks.push(k); };
      const angCov = (d, r, sa, sr) => [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? (r * sa) ** 2 : 0) + d[i] * d[j] * (sr * sr - (r * sa) ** 2)));
      const sa = Math.hypot(Math.max(ob.o.uncertainty.az, ob.o.uncertainty.el), c.sigmaAng) / rel;
      if (ob.rng != null) { mk(M.add(c.p, ob.d, ob.rng), angCov(ob.d, ob.rng, sa, Math.hypot(ob.o.uncertainty.range, c.sigmaPos) / rel), 90, [[s, ob.o]]); return; }
      if (sa > 1.5 * D) return;                                          // too vague to start anything, though it can still back up a track
      this.loose = this.loose.filter(q => t - q.t < .35); let best = null;
      for (const q of this.loose) {
        if (q.s.id === s.id) continue; const w = M.sub(c.p, q.p), b = M.dot(ob.d, q.d), den = 1 - b * b; if (den < .02) continue;
        const d = M.dot(ob.d, w), e = M.dot(q.d, w), r1 = (b * e - d) / den, r2 = (e - b * d) / den; if (r1 < 8 || r2 < 8 || r1 > s.coverage.range || r2 > q.s.coverage.range) continue;
        const a1 = M.add(c.p, ob.d, r1), a2 = M.add(q.p, q.d, r2), miss = M.len(M.sub(a1, a2)), tol = 2.5 * Math.hypot(r1 * sa, r2 * q.sa) + 2.5; if (miss < tol && (!best || miss < best.miss)) best = { miss, q, a1, a2, r1, r2 };
      }
      if (best) {
        const I = zeros(3, 3), y = [0, 0, 0];
        for (const [d, p, r, a] of [[ob.d, c.p, best.r1, sa], [best.q.d, best.q.p, best.r2, best.q.sa]]) { const i2 = 1 / ((r * a) ** 2 + 1); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = ((i === j) - d[i] * d[j]) * i2; I[i][j] += v; y[i] += v * p[j]; } }
        const C = M.inverse(I); if (C) { const x = C.map(r => M.dot(r, y)); if (!this.tracks.some(k => M.len(M.sub(k.x, x)) < 9)) mk(x, C, 90, [[s, ob.o], [best.q.s, best.q.o]]); } this.loose = this.loose.filter(q => q !== best.q);
      } else this.loose.push({ s, t, p: [...c.p], d: ob.d, sa, o: ob.o });
    }
    support(k) { let sum = 0, n = 0; for (const [id, e] of k.ev) { if (!this.sensors.get(id).enabled) continue; const v = e.score * Math.exp(-Math.max(0, k.t - e.last) / 6); sum += v; if (v > .95 && !e.vague && e.last - e.since > 2.2) n++; } return { sum, n }; }
    status(k) {
      const { sum, n } = this.support(k), age = k.t - k.born, quiet = this.t - k.lastHit, was = k.state;
      if (this.opt.mode === 'naive') k.state = quiet > .8 ? 'coasting' : k.hits > 3 ? 'confirmed' : 'tentative';
      else if (quiet > .8 && k.id) k.state = 'coasting';
      else if (n >= 2 && sum > 2 && k.hits > 4) k.state = 'confirmed';
      else if ((was === 'confirmed' && sum > 1) || (k.hits > 6 && sum > 1 && age > 1)) k.state = was === 'confirmed' && n >= 2 ? 'confirmed' : 'single';
      else if (k.id) k.state = 'single'; else k.state = 'tentative';
      if (!k.id && k.state !== 'tentative') k.id = this.nextId++;
      // What is it? Each sensor gets one capped vote here too. Something that never leaves the ground is a car.
      let odds = -.2; for (const [id, e] of k.ev) if (this.sensors.get(id).enabled) odds += (e.looks ?? 0) * Math.exp(-Math.max(0, k.t - e.last) / 12); k.odds = (k.odds ?? odds) + (odds - (k.odds ?? odds)) * .2; const up = k.x[1] - (this.opt.ground?.(k.x[0], k.x[2]) ?? -99); k.up = (k.up ?? up) + (up - (k.up ?? up)) * .03; k.kind = k.up < 5 ? 'car' : k.odds > 1.35 ? 'drone' : k.odds < -.9 ? 'bird' : 'unknown';
      if (!k.vh || k.t - k.vh.at(-1)[0] > .2) { (k.vh ??= []).push([k.t, k.x[3], k.x[5]]); if (k.vh.length > 7) k.vh.shift(); }
      k.support = sum; k.sources = n;
    }
    alive(k) { let slow = 1; for (const id of k.ev.keys()) slow = Math.max(slow, 2.6 * (this.sensors.get(id).every ?? .2)); if (this.opt.mode !== 'naive' && this.t - k.pinned > (k.t - k.born < 3 ? slow : slow + 1.5)) return false; const quiet = this.t - k.lastHit, sg = Math.sqrt(k.P[0][0] + k.P[1][1] + k.P[2][2]); return k.id ? quiet < 3.5 && sg < 45 : quiet < Math.max(.9, slow) && sg < 60 && !(k.t - k.born > 3 * slow && k.hits < (slow > 1 ? 4 : 6)); }
    merge() {
      const T = this.tracks; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
        const a = T[i], b = T[j], d = M.sub(a.x, b.x); if (M.len(d) >= 14) continue; const dv = Math.hypot(a.x[3] - b.x[3], a.x[4] - b.x[4], a.x[5] - b.x[5]), C = [0, 1, 2].map(p => [0, 1, 2].map(q => a.P[p][q] + b.P[p][q] + (p === q ? .3 : 0))), I = M.inverse(C); if (!I) continue;
        if (M.len(d) < 14 && M.dot(I.map(r => M.dot(r, d)), d) < 5 && dv < 9) { const drop = a.id && (!b.id || a.hits >= b.hits) ? j : b.id ? i : j; T.splice(drop, 1); if (drop === i) { i--; break; } j--; }
      }
    }
    /* Where it will be: carry on at this speed, keep turning the way it has been, and trust the turn less the further out it looks. */
    predict_(k, secs, step = .25) {
      const h = k.vh || [], a = h[0], b = h.at(-1), v = Math.hypot(k.x[3], k.x[5]); let w = 0; if (a && b[0] - a[0] > .5 && v > 3) { const d = Math.atan2(b[1], b[2]) - Math.atan2(a[1], a[2]); w = M.clamp(Math.atan2(Math.sin(d), Math.cos(d)) / (b[0] - a[0]), -.8, .8); } k.turn = w; const hold = (k.fit ?? 1) > 1.6 ? .7 : 2.2;
      const lead = Math.max(0, this.now - k.t), out = []; let x = k.x[0], y = k.x[1], z = k.x[2], g = Math.atan2(k.x[3], k.x[5]); for (let s = 0, n = 0; s <= secs + lead + 1e-6; s += .05, n++) { if (s >= lead && (n % Math.round(step / .05) === 0 || !out.length)) out.push([x, y, z]); g += w * Math.exp(-s / hold) * .05; x += Math.sin(g) * v * .05; z += Math.cos(g) * v * .05; y += k.x[4] * Math.exp(-s / 1.5) * .05; } out.push([x, y, z]); return out;
    }
    /* What the outside world gets: positions carried forward to the present, with honest error bars. */
    output() {
      return this.tracks.filter(k => k.id).map(k => {
        const dt = Math.max(0, this.now - k.t), x = [0, 1, 2].map(a => k.x[a] + k.x[a + 3] * dt), floor = this.floor(k);
        const C = [0, 1, 2].map(i => [0, 1, 2].map(j => k.P[i][j] + dt * (k.P[i][j + 3] + k.P[i + 3][j]) + dt * dt * k.P[i + 3][j + 3] + (i === j ? floor + NOISE_ACC[i] * dt ** 3 / 3 : 0)));
        return { id: k.id, p: x, v: k.x.slice(3), cov: C, sigma: Math.sqrt((C[0][0] + C[1][1] + C[2][2]) / 3), state: k.state, born: k.born, last: k.lastHit, hits: Math.round(k.hits), support: k.support, sources: k.sources, claim: k.claim || null, kind: k.kind || 'unknown', odds: k.odds ?? 0, up: k.up ?? 0, ahead: this.predict_(k, this.opt.ahead ?? 3), turn: k.turn || 0, first: k.first, blind: [...this.sensors.values()].filter(s => s.enabled && !this.covers(s, k)).map(s => s.id), by: [...k.ev].map(([id, e]) => ({ id, confidence: e.conf, hits: e.hits, last: e.last, score: e.score, looks: e.looks ?? 0, measured: e.measured || null, off: e.off ?? null })) };
      });
    }
    /* Calibration error is shared by every report from a sensor, so averaging many of them cannot remove it. */
    floor(k) { let i = 0; for (const [id, e] of k.ev) { const s = this.sensors.get(id); if (k.t - e.last > 1.5) continue; const c = s.calibration; i += 1 / (c.sigmaPos ** 2 + (c.sigmaAng * M.len(M.sub(k.x.slice(0, 3), c.p))) ** 2); } return i ? 1 / i : 1; }
  }
  SF.Engine = Engine;
})();
