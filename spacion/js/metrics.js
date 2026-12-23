/* Spacion · evaluator: the only place where estimates meet the truth. It reads both and changes neither. */
(() => {
  const M = SF.math, GATE = 20, KEYS = ['se', 'm', 'miss', 'seen', 'ghost', 'tracks', 'inside', 'wrong', 'named', 'pe', 'pn'];
  const blank = () => Object.fromEntries(KEYS.map(k => [k, 0]));
  class Evaluator {
    constructor() { this.reset(); }
    reset() { this.owner = new Map(); this.win = []; this.history = []; this.switches = 0; this.total = { ...blank(), frames: 0 }; this.pairs = new Map(); this.log = new Map(); this.path = new Map(); }
    step(t, drones, others, tracks, sensors, ahead) {
      const all = [...drones, ...others], pairs = []; tracks.forEach((k, i) => all.forEach((d, j) => { const e = M.len(M.sub(k.p, d.p)); if (e < GATE) pairs.push([e, i, j]); })); pairs.sort((a, b) => a[0] - b[0]);
      const ti = new Set(), dj = new Set(), r = { t, ...blank(), tracks: tracks.length }; this.pairs.clear(); this.all = all;
      for (const [e, i, j] of pairs) {
        if (ti.has(i) || dj.has(j)) continue; ti.add(i); dj.add(j); const k = tracks[i], d = all[j]; this.pairs.set(k.id, { thing: d, error: e }); if (k.kind !== 'unknown') { r.named++; if (k.kind !== d.is) r.wrong++; }
        // was the last forecast any good?
        const L = this.log.get(k.id) || { ask: [], err: null, est: [], pre: [] }; this.log.set(k.id, L); while (L.ask.length && L.ask[0].t <= t + 1e-6) { const q = L.ask.shift(), z = M.len(M.sub(q.p, d.p)); L.err = L.err == null ? z : L.err * .85 + z * .15; L.now = q.p; (L.road ??= []).push(q.p); if (L.road.length > 60) L.road.shift(); L.pre.push([t, z]); if (d.is === 'drone') { r.pe += z; r.pn++; } } if (k.ahead?.length) L.ask.push({ t: t + ahead, p: k.ahead.at(-1) }); L.est.push([t, e]); for (const a of [L.est, L.pre]) while (a.length && t - a[0][0] > 20) a.shift();
        if (d.is !== 'drone') continue; r.se += e * e; r.m++; const I = M.inverse(k.cov), v = M.sub(k.p, d.p); if (I && M.dot(I.map(q => M.dot(q, v)), v) < 7.81) r.inside++; const o = this.owner.get(j); if (o !== undefined && o !== k.id) this.switches++; this.owner.set(j, k.id);
      }
      drones.forEach((d, j) => { const seen = dj.has(j) || sensors.some(s => s.enabled && s.sees(d.p)); if (seen) { r.seen++; if (!dj.has(j)) r.miss++; } }); r.ghost = tracks.filter((k, i) => !ti.has(i)).length; for (const id of this.log.keys()) if (!tracks.some(k => k.id === id)) this.log.delete(id);
      for (const d of all) { const P = this.path.get(d) || []; this.path.set(d, P); P.push([...d.p]); if (P.length > 75) P.shift(); } if (this.path.size > all.length) for (const d of this.path.keys()) if (!all.includes(d)) this.path.delete(d);
      if (t > 6) { for (const k of KEYS) this.total[k] += r[k]; this.total.frames++; } this.win.push(r); while (this.win.length && t - this.win[0].t > 15) this.win.shift();
      if (!this.history.length || t - this.history.at(-1).t > .45) { this.history.push({ t, error: r.m ? Math.sqrt(r.se / r.m) : null }); if (this.history.length > 160) this.history.shift(); }
    }
    read(whole) { const z = whole ? this.total : { ...this.win.reduce((a, r) => { for (const k of KEYS) a[k] += r[k]; return a; }, blank()), frames: this.win.length }; return { rmse: z.m ? Math.sqrt(z.se / z.m) : null, missed: z.seen ? z.miss / z.seen : null, ghosts: z.frames ? z.ghost / z.frames : null, inside: z.m ? z.inside / z.m : null, wrong: z.named ? z.wrong / z.named : null, forecast: z.pn ? z.pe / z.pn : null, switches: this.switches }; }
  }
  SF.Evaluator = Evaluator;
})();
