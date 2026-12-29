/* Spacion · witness net: a small recurrent network that reads the witness's notes once a second and says, for every sensor,
   how likely it is to have been knocked and whether the suggested shift and turn is good enough to use.
   One set of weights for every sensor. It isn't told which sensor or what kind it's looking at. Trained by learn/train.py. */
(() => {
  const D = SF.math.DEG, L = v => Math.log1p(Math.max(0, v)), clip = v => Number.isFinite(v) ? Math.max(-5, Math.min(5, v)) : 0, sig = v => 1 / (1 + Math.exp(-v));
  const KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];
  /* Must match features() in train.py */
  SF.witnessFeatures = r => {
    const sum = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0)), th = r.th, sd = r.sd;
    return [L(r.W) / 5, r.seen / 10, L(r.own), L(r.loo) / 2, L(r.cusum) / 6, r.L0 / 4, r.L1 / 4, r.L1 - r.L0, r.m0, r.m1, L(r.n0), L(r.n1), Math.asinh(r.glr) / 3, Math.asinh(r.test) / 3, r.src / 4, r.tracks / 6, Math.asinh(r.gain) / 3, Math.asinh(r.sum) / 3, Math.log(Math.max(r.fuzz, 1e-4) / D) / 2,
      L(sum(th.slice(0, 3)) / D), L(sum(th.map((v, i) => v / sd[i]))) / 2, Math.log(sum(sd.slice(0, 2)) / D) / 2].map(clip);
  };
  class WitnessNet {
    constructor(w) { this.w = w; this.h = new Map(); this.H = w['note.weight'][0].length; }
    forget(id) { this.h.delete(id); }
    lin(name, x) { const W = this.w[name + '.weight'], b = this.w[name + '.bias']; return W.map((r, i) => { let s = b[i]; for (let j = 0; j < r.length; j++) s += r[j] * x[j]; return s; }); }
    /* reads: Map of id to what Witness.tick returned. Gives back a Map of id to { p, fix }. */
    step(reads) {
      const w = this.w, H = this.H, ids = [...reads.keys()], notes = new Map(ids.map(id => [id, this.lin('note', this.h.get(id) || new Array(H).fill(0)).map(Math.tanh)])), Q = notes.values().next().value?.length ?? 0, out = new Map(), next = new Map();
      for (const id of ids) {
        const r = reads.get(id), a = new Array(Q).fill(0), b = new Array(Q).fill(0); for (const [j, n] of notes) { const c = r.by[j] || 0; for (let i = 0; i < Q; i++) { a[i] += c * n[i]; if (j !== id) b[i] += n[i] / Math.max(1, ids.length - 1); } }
        const z = this.lin('inp', [...SF.witnessFeatures(r), ...a, ...b]).map(Math.tanh), h = this.h.get(id) || new Array(H).fill(0);
        const A = w['gru.weight_ih'], B = w['gru.weight_hh'], p = w['gru.bias_ih'], q = w['gru.bias_hh'], ih = i => { let s = p[i]; for (let j = 0; j < z.length; j++) s += A[i][j] * z[j]; return s; }, hh = i => { let s = q[i]; for (let j = 0; j < H; j++) s += B[i][j] * h[j]; return s; };
        const o = new Array(H); for (let i = 0; i < H; i++) { const R = sig(ih(i) + hh(i)), Z = sig(ih(H + i) + hh(H + i)), N = Math.tanh(ih(2 * H + i) + R * hh(2 * H + i)); o[i] = (1 - Z) * N + Z * h[i]; }
        next.set(id, o); const y = this.lin('out', o); out.set(id, { p: sig(y[0]), fix: sig(y[1]) });
      }
      for (const [id, h] of next) this.h.set(id, h); return out;
    }
  }
  SF.WitnessNet = WitnessNet;

  /* Puts the two together on a running engine. says: Map of sensor id to how likely it is that it has been knocked, 0 to 1. */
  SF.Watch = class {
    constructor(engine) { this.e = engine; this.w = new SF.Witness().attach(engine); this.net = new WitnessNet(SF.WITNESS); this.says = new Map(); this.had = 0; engine.second = id => this.says.get(id) ?? 0; engine.onpose = id => this.forget(id); }
    forget(id) { this.w.moved(id); this.net.forget(id); this.says.delete(id); }
    step(t) { const N = this.e.healer.news; while (this.had < N.length) this.forget(N[this.had++].id); const R = this.w.tick(t); if (R) for (const [id, q] of this.net.step(R)) this.says.set(id, q.p); }
  };
})();
