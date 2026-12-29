// The doors: 49 spots on the edge of the landing spot, all round and over the top. Red has to come in through one of them. The brain works out which
// ones it could still get to and who'd be there first (guard.js), this only draws that, and lets the colours change smoothly.
import { PAD, RING, clamp, dist, sub } from './geom.js';
import { DOORS, Guard } from './guard.js';
import { INK, KIND, LAMP, near } from './show.js?v=1';
import { DOT } from './scene.js?v=1';
import { step } from './view.js?v=1';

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
  who(i) { const [a, b, c] = this.c[i]; return c >= a && c >= b ? 2 : a >= b ? 0 : 1; } // who shuts it, or 2 for nobody
  get doors() { return AT.map((p, i) => ({ p: sub(p, PAD), tint: this.tint(i), who: this.who(i), a: this.a[i] * this.on })); }
  draw(S, red, eyes) {
    for (let i = 0; i < N; i++) {
      const o = red ? this.a[i] * this.on : 0, px = clamp(240 / near(AT[i], eyes), 0.9, 4.2); S.mark(AT[i], px * 0.55, LAMP, DOT, 0.42 * (1 - o)); if (o < 0.04) continue;
      const c = this.tint(i), open = this.c[i][2], P = this.path[i]; S.mark(AT[i], px * (1 + 0.6 * open), c, KIND[this.who(i)], o); S.glow(AT[i], 1.1 + 0.8 * open, c, 1, 0.34 * o); if (!P) continue;
      const D = dist(red, AT[i]), L = [red, ...P.filter((p) => dist(p, AT[i]) < D - 0.5), AT[i]], k = L.map((p) => step(3, 12, near(p, eyes))); S.line(L, 1 + 0.7 * open, c, (u) => o * (0.13 + 0.20 * this.far + 0.55 * open) * Math.min(1, u * 4) * k[Math.round(u * (L.length - 1))]);
    }
  }
}
