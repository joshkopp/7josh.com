/* Spacion · spatial map: a sparse grid. Only cells that some sensor has evidence about exist in memory.
   Each cell keeps every sensor's evidence apart: for an object, for a fixed surface, and for empty space.
   Unknown is simply "no cell". */
(() => {
  const S = SF.MAX_SENSORS = 12, CH = 4, TAU = [1.5, 16, 9];              // channels: object, surface, empty, last time
  const CAP = [2.3, 2.3, 2]; SF.OBJ = 0; SF.SURF = 1; SF.FREE = 2;
  class SpatialMap {
    constructor(res) { this.res = res; this.cells = new Map(); this.memory = 1; this.updates = 0; }
    key(i, j, k) { return ((j + 32) << 20) | ((k + 512) << 10) | (i + 512); }
    at(x, y, z) { const r = this.res; return this.cells.get(this.key(Math.floor(x / r), Math.floor(y / r), Math.floor(z / r))); }
    cell(i, j, k) { const q = this.key(i, j, k); let c = this.cells.get(q); if (!c) { c = { i, j, k, e: new Float32Array(S * CH) }; this.cells.set(q, c); } return c; }
    /* A sensor repeating itself only climbs to CAP. Going higher takes a different sensor. */
    add(c, s, ch, amount, t, cap = CAP[ch]) {
      const e = c.e, b = s * CH, dt = t - e[b + 3];
      if (dt > .15) { const m = this.memory; e[b] *= Math.exp(-dt / (TAU[0] * m)); e[b + 1] *= Math.exp(-dt / (TAU[1] * m)); e[b + 2] *= Math.exp(-dt / (TAU[2] * m)); e[b + 3] = t; }
      if (e[b + ch] < cap) e[b + ch] = Math.min(cap, e[b + ch] + amount);
      if (ch === 0) e[b + 2] *= .5;                                       // seeing something here outdates "it was empty"
      this.updates++;
    }
    /* Walk the cells a ray passes through. fn returns true to stop. */
    walk(o, d, from, to, fn) {
      const r = this.res, p = [0, 1, 2].map(a => (o[a] + d[a] * from) / r), c = p.map(Math.floor), st = d.map(v => v > 0 ? 1 : -1), dl = d.map(v => Math.abs(r / (v || 1e-9))), mx = [0, 1, 2].map(a => (d[a] > 0 ? c[a] + 1 - p[a] : p[a] - c[a]) * dl[a]); let t = 0; const L = to - from;
      while (t < L) { if (fn(c[0], c[1], c[2], from + t)) return; const a = mx[0] < mx[1] ? (mx[0] < mx[2] ? 0 : 2) : (mx[1] < mx[2] ? 1 : 2); t = mx[a]; mx[a] += dl[a]; c[a] += st[a]; }
    }
    /* Combine the separate piles of evidence. Trust (w) is applied here, so changing it acts at once. */
    read(c, t, w, out = {}) {
      let O = 0, F = 0, n = 0, obj = 0; const e = c.e, m = this.memory;
      for (let s = 0; s < S; s++) {
        const b = s * CH; if (!w[s] || !(e[b] || e[b + 1] || e[b + 2])) continue;
        const dt = Math.max(0, t - e[b + 3]), a = e[b] * Math.exp(-dt / (TAU[0] * m)), q = e[b + 1] * Math.exp(-dt / (TAU[1] * m)), f = e[b + 2] * Math.exp(-dt / (TAU[2] * m)), net = Math.max(a, q) - f;
        if (net > 0) { O += w[s] * net; if (net > .3) n++; if (a > q) obj += w[s] * a; } else F -= w[s] * net;
      }
      out.occ = O; out.free = F; out.sensors = n; out.object = obj > O * .4; out.p = 1 / (1 + Math.exp(F - O));
      out.conflict = (1 - Math.exp(-O)) * (1 - Math.exp(-F));             // high only when different sensors each have a strong case
      out.state = O + F < .12 ? 'unknown' : out.conflict > .5 ? 'conflict' : O - F > 1.35 ? 'occupied' : O - F > .3 ? 'possible' : F - O > .3 ? 'free' : 'unknown';
      return out;
    }
    votes(c, t) { const v = [], e = c.e, m = this.memory; for (let s = 0; s < S; s++) { const b = s * CH, dt = Math.max(0, t - e[b + 3]), occ = Math.max(e[b] * Math.exp(-dt / (TAU[0] * m)), e[b + 1] * Math.exp(-dt / (TAU[1] * m))), free = e[b + 2] * Math.exp(-dt / (TAU[2] * m)); if (occ + free > .05) v.push({ slot: s, occ, free, age: dt }); } return v; }
    prune(t) { const m = this.memory; for (const [k, c] of this.cells) { let live = false; for (let b = 0; b < S * CH; b += CH) { const dt = t - c.e[b + 3]; if (c.e[b] * Math.exp(-dt / (TAU[0] * m)) + c.e[b + 1] * Math.exp(-dt / (TAU[1] * m)) + c.e[b + 2] * Math.exp(-dt / (TAU[2] * m)) > .06) { live = true; break; } } if (!live) this.cells.delete(k); } }
  }
  SF.SpatialMap = SpatialMap;
})();
