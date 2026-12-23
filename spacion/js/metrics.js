/* Spacion · evaluator: the only place where estimates meet the truth. It reads both and changes neither. */
(() => {
  const M = SF.math, GATE = 18;
  class Evaluator {
    constructor() { this.reset(); }
    reset() { this.n = 0; this.owner = new Map(); this.win = []; this.history = []; this.switches = 0; this.total = { se: 0, m: 0, miss: 0, seen: 0, ghost: 0, tracks: 0, inside: 0, frames: 0 }; this.pairs = new Map(); }
    step(t, drones, tracks, sensors) {
      const pairs = []; tracks.forEach((k, i) => drones.forEach((d, j) => { const e = M.len(M.sub(k.p, d.p)); if (e < GATE) pairs.push([e, i, j]); })); pairs.sort((a, b) => a[0] - b[0]);
      const ti = new Set(), dj = new Set(), r = { t, se: 0, m: 0, miss: 0, seen: 0, ghost: 0, tracks: tracks.length, inside: 0 }; this.pairs.clear();
      for (const [e, i, j] of pairs) { if (ti.has(i) || dj.has(j)) continue; ti.add(i); dj.add(j); r.se += e * e; r.m++; this.pairs.set(tracks[i].id, { drone: j, error: e });
        const I = M.inverse(tracks[i].cov), d = M.sub(tracks[i].p, drones[j].p); if (I && M.dot(I.map(q => M.dot(q, d)), d) < 7.81) r.inside++;      // 95% region of a 3D error
        const o = this.owner.get(j); if (o !== undefined && o !== tracks[i].id) this.switches++; this.owner.set(j, tracks[i].id); }
      drones.forEach((d, j) => { const seen = dj.has(j) || sensors.some(s => s.enabled && s.sees(d.p)); if (seen) { r.seen++; if (!dj.has(j)) r.miss++; } });
      r.ghost = tracks.filter((k, i) => !ti.has(i)).length; this.n++;
      if (t > 4) for (const k of ['se', 'm', 'miss', 'seen', 'ghost', 'tracks', 'inside']) this.total[k] += r[k], k === 'se' && this.total.frames++;
      this.win.push(r); while (this.win.length && t - this.win[0].t > 15) this.win.shift();
      if (!this.history.length || t - this.history.at(-1).t > .45) { this.history.push({ t, error: r.m ? Math.sqrt(r.se / r.m) : null, seen: r.seen, tracked: r.m, ghost: r.ghost }); if (this.history.length > 160) this.history.shift(); }
    }
    sum(w) { const z = { se: 0, m: 0, miss: 0, seen: 0, ghost: 0, tracks: 0, inside: 0, frames: w.length }; for (const r of w) for (const k in z) if (k !== 'frames') z[k] += r[k]; return z; }
    read(whole) { const z = whole ? this.total : this.sum(this.win); return { rmse: z.m ? Math.sqrt(z.se / z.m) : null, missed: z.seen ? z.miss / z.seen : null, ghosts: z.frames ? z.ghost / z.frames : null, falseShare: z.tracks ? z.ghost / z.tracks : 0, inside: z.m ? z.inside / z.m : null, switches: this.switches }; }
  }
  SF.Evaluator = Evaluator;
})();
