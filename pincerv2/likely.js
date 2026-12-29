// Where they think you'll go, for whoever flies red by hand. A line for every way that's likely enough, brighter the likelier it is. The mark on
// it is where one of them would be waiting for you by then.
import { LIST, M, T, PATH, WHEN } from './people.js';
import { INK, KIND } from './show.js?v=1';
import { step } from './view.js?v=1';
import { clamp, len, sub, unit } from './geom.js';

const EXPECT = [0.96, 0.56, 0.49]; // red's red, a bit lighter

export const wayName = (j) => { // "They expect you to ..."
  const { kind, turn: t, up } = LIST[j], side = t > 0 ? 'left' : 'right', a = Math.abs(t), rise = up > 0 ? ' and climb' : up < 0 ? ' and dive' : ''; if (kind === 2) return 'keep doing this'; if (kind === 3) return 'brake'; if (kind === 1) return `keep turning ${side}${rise}`;
  if (Math.abs(up) > 60) return up > 0 ? 'climb steeply' : 'dive steeply'; if (!a) return up > 0 ? 'climb' : up < 0 ? 'dive' : 'fly straight on'; return (a === 20 ? `drift ${side}` : a === 45 ? `turn ${side}` : a === 75 ? `turn hard ${side}` : a === 180 ? 'turn around' : `turn back ${side}`) + rise;
};
export class Likely {
  constructor() { this.x = new Float64Array(M * PATH); this.p = new Float64Array(M); this.when = new Float64Array(M).fill(99); this.by = new Int8Array(M).fill(-1); this.a = 0; this.best = 0; }
  // plan: see plan.js, or null while they go by something else. first: whose plan it is
  move(plan, first, dt) {
    this.a += ((plan ? 1 : 0) - this.a) * (1 - Math.exp(-dt / 0.15)); if (!plan) return; const k = 1 - Math.exp(-dt / 0.12); let b = 0;
    for (let j = 0; j < M; j++) { const fresh = this.p[j] < 0.004, u = fresh ? 1 : k; this.p[j] += (plan.P[j] - this.p[j]) * k; if (plan.P[j] > plan.P[b]) b = j; for (let c = 0, o = j * PATH; c < PATH; c++) this.x[o + c] += (plan.all[o + c] - plan.from[c % 3] - this.x[o + c]) * u; } if (plan.P[b] > plan.P[this.best] * 1.15 || plan.P[this.best] < 0.02) this.best = b;
    for (let i = 0; i < plan.id.length; i++) { const j = plan.id[i], a = plan.mine[i], b = plan.theirs[i]; this.by[j] = a <= b ? first : 1 - first; const t = Math.min(a, b); this.when[j] = this.when[j] > 9 ? t : this.when[j] + (t - this.when[j]) * k; }
  }
  get chance() { return this.p[this.best]; }
  at(j, p, t) { const o = j * PATH; let k = 0; while (k < T - 1 && WHEN[k] < t) k++; const a = k ? WHEN[k - 1] : 0, u = clamp((t - a) / (WHEN[k] - a), 0, 1); return [0, 1, 2].map((c) => { const y = this.x[o + k * 3 + c], x = k ? this.x[o + k * 3 - 3 + c] : 0; return p[c] + x + (y - x) * u; }); }
  dir(j) { const o = j * PATH + 9; return unit([this.x[o], this.x[o + 1], this.x[o + 2]]); } // which way it's headed 1.2 s from now
  draw(S, red, eye) {
    if (this.a < 0.02) return; for (let j = 0; j < M; j++) {
      if (this.p[j] < 0.025) continue; const o = this.a * Math.min(1, Math.sqrt(this.p[j]) * 1.7); const L = [red]; for (let t = 0.15; t <= 2.3; t += 0.215) L.push(this.at(j, red, t)); const n = L.length - 1, near = L.map((p) => step(4, 16, len(sub(p, eye)))); S.line(L, 1.9, EXPECT, (u) => o * near[Math.round(u * n)] * Math.min(1, u * 6) * (1 - 0.72 * u));
      if (this.when[j] < 2.3) { const q = this.at(j, red, this.when[j]), c = INK[this.by[j]], f = step(4, 16, len(sub(q, eye))) * o; S.mark(q, 5, c, KIND[this.by[j]], f); S.glow(q, 2.2, c, 1, 0.4 * f); }
    }
  }
}
