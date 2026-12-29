/* Shared by the scripts in this folder: loads Spacion without a page, draws random skies and random knocks, and knows the truth
   so that results can be checked. Nothing in here ships. */
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
for (const f of ['../js/math', '../js/world', '../js/sensors', '../js/adapters', '../js/map', '../js/heal', '../js/engine', '../js/calibrate', '../js/metrics', '../js/sim', '../js/witness']) runInThisContext(readFileSync(new URL(`${f}.js`, import.meta.url), 'utf8'), { filename: f + '.js' });
export const { SF } = globalThis, M = SF.math, D = M.DEG;
export const CAN = ['LDR-1', 'CAM-1', 'CAM-2', 'THM-1', 'RDR-1', 'DEP-1', 'EVT-1', 'RFD-1'], ALL = [...CAN, 'RID-1', 'ACU-1'];
export const quietEvaluator = () => { SF.Evaluator.prototype.step = () => {}; };

const pick = (r, table) => { let u = r(), k; for (const [v, p] of table) { k = v; if ((u -= p) < 0) break; } return k; };
export const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Weather, traffic and how many sensors are on. plain = the sky the page opens with. */
export const sky = (seed, plain) => {
  if (plain) return { seed, mapping: false }; const r = M.rng(seed, 'sky');
  const o = { seed, mapping: false, air: pick(r, [['clear', .45], ['haze', .1], ['rain', .15], ['fog', .1], ['night', .2]]), wind: r.range(1, 9), drones: 2 + (r() * 7 | 0), birds: 2 + (r() * 9 | 0), noise: r() < .6 ? 1 : r.range(.8, 1.3) }, off = r() < .6 ? 0 : 1 + (r() * 3 | 0);
  if (off) o.only = mix(r, ALL.slice(0, 9)).slice(off); return o;
};
/* Who gets knocked, when, and by how much. deg null = drawn per sensor, half a degree to six. */
export const plan = (r, o = {}) => {
  const n = o.count ?? pick(r, [[0, .28], [1, .27], [2, .18], [3, .12], [4, .09], [5, .06]]), ids = mix(r, CAN).slice(0, n);
  return ids.map(id => { const deg = o.deg ?? .5 * 12 ** r(), sg = () => r() < .5 ? -1 : 1, like = r() < .6 || o.deg; let w, p;
    if (like) { const m = o.metres ?? deg * r.range(0, .35); w = [sg() * r.range(.6, 1) * deg * .4, sg() * r.range(.6, 1) * deg, sg() * r.range(.6, 1) * deg * .3]; p = [sg() * r.range(.6, 1) * m, sg() * r.range(.6, 1) * m * .2, sg() * r.range(.6, 1) * m]; }
    else { const v = M.norm([r.n(), r.n(), r.n() * .5]); w = v.map(x => x * deg); p = [r.n() * .4, r.n() * .15, r.n() * .4]; }
    return { id, at: o.at ?? (r() < .45 ? 0 : r.range(6, 45)), th: [...w.map(x => x * D), ...p], deg }; });
};
/* The small shift and turn that takes the pose the engine believes to the real one. */
export const truth = (cal, mount) => {
  const A = M.rot(cal.yaw, cal.pitch, cal.roll), B = M.rot(mount.yaw, mount.pitch, mount.roll), E = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) E.push(A[i] * B[j] + A[3 + i] * B[3 + j] + A[6 + i] * B[6 + j]);
  const c = M.clamp((E[0] + E[4] + E[8] - 1) / 2, -1, 1), a = Math.acos(c), k = a < 1e-6 ? .5 : a / 2 / Math.sin(a), s = M.applyT(A, M.sub(mount.p, cal.p)); return [(E[7] - E[5]) * k, (E[2] - E[6]) * k, (E[3] - E[1]) * k, ...s];
};
/* How far off things look to this sensor because of th: root mean square, in degrees, over its view at 40% of its range. */
export const wrongBy = (cov, th) => { const q = cov.range * .4, a = Math.min(cov.fovAz, 6) * .3, m = (cov.elLo + cov.elHi) / 2, h = (cov.elHi - cov.elLo) * .3; let s = 0, n = 0; for (const [x, y] of [[0, 0], [a, 0], [-a, 0], [0, h], [0, -h]]) { const u = M.dirOf(x, m + y), v = M.cross(th, u), z = [0, 1, 2].map(i => v[i] + th[i + 3] / q); s += M.dot(z, z); n++; } return Math.sqrt(s / n) / D; };

/* One sky, several engines listening to it, each told something different about where the sensors stand. */
export class Many {
  constructor(o, n) {
    this.sim = new SF.Simulation({ ...o, heal: false, witness: false }); const first = this.sim.engine; this.engines = Array.from({ length: n }, (_, i) => { if (!i) return first; const e = new SF.Engine({ ...first.opt }); for (const s of first.sensors.values()) e.register({ ...s, calibration: { ...s.calibration, p: [...s.calibration.p] } }); return e; });
    const E = this.engines; this.sim.engine = { ingest: (f, t) => E.forEach(e => e.ingest(f, t)), advance: t => E.forEach(e => e.advance(t)), output: () => [], healer: { news: [] }, sensors: first.sensors };
  }
}

/* Same answer as the engine's merge, minus a matrix inverse for every pair of objects that are nowhere near each other. */
SF.Engine.prototype.merge = function () {
  const T = this.tracks; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const a = T[i], b = T[j], d = M.sub(a.x, b.x); if (M.len(d) >= 14 || Math.hypot(a.x[3] - b.x[3], a.x[4] - b.x[4], a.x[5] - b.x[5]) >= 9) continue;
    const I = M.inverse([0, 1, 2].map(p => [0, 1, 2].map(q => a.P[p][q] + b.P[p][q] + (p === q ? .3 : 0)))); if (!I || M.dot(I.map(r => M.dot(r, d)), d) >= 5) continue;
    const drop = a.id && (!b.id || a.hits >= b.hits) ? j : b.id ? i : j; T.splice(drop, 1); if (drop === i) { i--; break; } j--;
  }
};
