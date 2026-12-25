// The doors: 49 spots on the edge of the landing spot, all round and over the top. Red has to come in through one of them. The brain works out which
// ones it could still get to and who'd be there first (guard.js), this only draws that, and lets the colours change smoothly.
import { PAD, RING, dist, len, sub } from './geom.js';
import { DOORS, Guard } from './guard.js';
import { GOLD, INK } from './show.js';
import { step } from './view.js';

const N = DOORS.length, AT = DOORS.map((d) => [PAD[0] + d[0] * RING, PAD[1] + d[1] * RING, Math.max(0.5, PAD[2] + d[2] * RING)]);
export class Dome {
  constructor(set, speed) { this.g = new Guard(set, speed); this.a = new Float32Array(N); this.c = Array.from({ length: N }, () => [0.33, 0.33, 0.34]); this.path = Array(N).fill(null); this.on = this.far = 0; this.now = null; }
  // brain: whose idea of it to show. A, B: where the two of them are, red: where red is. on: whether to show it at all
  look(brain, t) { this.now = brain.doors(this.g, t); return this.now; }
  move(A, B, on, dt) { // far off, the lines are only a hint
    const d = on ? this.now : null; if (d && d.n) this.far += (step(3.2, 1.2, d.go) - this.far) * (1 - Math.exp(-dt / 0.3)); const k = 1 - Math.exp(-dt / 0.12); this.on += ((d && d.n ? step(7, 5, d.go) : 0) - this.on) * (1 - Math.exp(-dt / 0.2)); const want = new Float32Array(N);
    if (d) for (let m = 0; m < d.n; m++) { const i = d.id[m]; want[i] = 1; this.path[i] = d.path[m]; const w = d.by[m] === 2 ? 2 : dist(A, AT[i]) <= dist(B, AT[i]) ? 0 : 1, c = this.c[i]; for (let q = 0; q < 3; q++) c[q] += ((q === w ? 1 : 0) - c[q]) * k; }
    for (let i = 0; i < N; i++) this.a[i] += (want[i] - this.a[i]) * k;
  }
  tint(i) { const [a, b, c] = this.c[i].map((x) => x * x), s = a + b + c || 1; return [0, 1, 2].map((q) => (a * INK[0][q] + b * INK[1][q] + c * INK[2][q]) / s); }
  get doors() { return AT.map((p, i) => ({ p: sub(p, PAD), tint: this.tint(i), a: this.a[i] * this.on })); }
  draw(S, red, eye) {
    for (let i = 0; i < N; i++) S.glow(AT[i], 0.5, GOLD, 0.5, 0.34 * (1 - 0.8 * this.a[i] * this.on)); if (this.on < 0.02 || !red) return;
    for (let i = 0; i < N; i++) {
      const o = this.a[i] * this.on; if (o < 0.04) continue; const c = this.tint(i), open = this.c[i][2]; S.glow(AT[i], 0.85 + 0.9 * open, c, 0.42, o); const P = this.path[i]; if (!P) continue;
      const D = dist(red, AT[i]), L = [red, ...P.filter((p) => dist(p, AT[i]) < D - 0.5), AT[i]], near = L.map((p) => step(3, 12, len(sub(p, eye)))); S.line(L, 1.3 + open, c, (u) => o * (0.08 + 0.18 * this.far + 0.5 * open) * Math.min(1, u * 4) * near[Math.round(u * (L.length - 1))]);
    }
  }
}
