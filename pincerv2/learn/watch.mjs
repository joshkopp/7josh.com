// Step 1 of learning how reds behave: watch. Tagger A hunts as usual and this writes down what its own reading said the red did, and
// where the two taggers were at the time. Nothing in here looks at the real red.
// node pincerv2/learn/watch.mjs first-seed chases out.bin [habits.json]     The first time leave the habits out: it starts from "anything goes"
import fs from 'node:fs';
import * as E from '../engine.js';
import { STEP, tame } from '../red.js';
import { SKILL } from '../skill.js';
const [from, runs, out, file] = [+process.argv[2] || 1, +process.argv[3] || 8, process.argv[4] || 'seen.bin', process.argv[5]], known = file ? JSON.parse(fs.readFileSync(file)) : { w: new Array(176).fill(0), h: new Array(96).fill(0.25) };
const LATE = [0.15, 0.2, 0.25, 0.3, 0.35], S = E.SIZE, WIDE = 68, rows = [], reds = [45, 50, 55, 55, 55], g = E.mulberry32(from * 7 + 3); let caught = 0; const skill = () => tame(SKILL.w.map((x, i) => x + 0.35 * STEP[i] * E.gauss(g))); // skill: no two of them fly quite the same. LATE: how long reds might take to react. habits.py finds out which one fits
for (let i = 0; i < runs; i++) {
  const s = new E.Sim({ seed: (from + i) * 97 + 5, speed: 45, red: reds[i % reds.length], habits: new E.Habits(known), skill }), br = s.balls[0].brain; let key = null, last = -9, k = 0, turned = -9;
  while (s.t < 300) {
    s.step(); const tr = br.target; if (!tr || !tr.mind) continue; if (tr.key !== key) { key = tr.key; rows.push([3]); turned = -9; }
    const m = tr.mind, A = m.A; if (m.t <= last + 0.012) continue; last = m.t;
    if (k++ % 4 === 0) { // ten times a second: where it was, how fast, and where it would have thought the taggers were
      const r = [1, m.t, ...A.slice(0, 6)]; for (const d of LATE) { const q = new Float64Array(12), n = br.past(m.t - d, q, 0); if (n < 2) for (let c = 0; c < 6; c++) q[6 + c] = c < 3 ? 9999 : 0; for (let c = 0; c < 3; c++) { q[c] += q[3 + c] * (d - E.WAIT); q[6 + c] += q[9 + c] * (d - E.WAIT); } r.push(...q); } r[67] = br.world.top; rows.push(r);
    }
    // once most of its stories agree on when the red turned and where to, that counts as having seen a change of mind
    let b = 0, w = 0, age = 0; const g = [0, 0, 0]; for (let j = 1; j < m.n; j++) if (A[j * S + 21] > A[b * S + 21]) b = j;
    for (let j = 0; j < m.n; j++) { const o = j * S, p = b * S, c = A[o + 13] * A[p + 13] + A[o + 14] * A[p + 14] + A[o + 15] * A[p + 15]; if (c > 0.85 && Math.abs(A[o + 19] - A[p + 19]) < 0.09) { w += A[o + 21]; age += A[o + 21] * A[o + 19]; for (let q = 0; q < 3; q++) g[q] += A[o + 21] * A[o + 13 + q]; } }
    if (w > 0.5) { age /= w; const t = m.t - age; if (age >= 0.12 && age < 0.6 && t > turned + 0.1) { turned = t; const l = Math.hypot(...g); rows.push([2, t, g[0] / l, g[1] / l, g[2] / l, w, br.world.top]); } }
  }
  caught += s.took.length;
}
const buf = new Float32Array(rows.length * WIDE); rows.forEach((r, i) => buf.set(r, i * WIDE)); fs.writeFileSync(out, Buffer.from(buf.buffer)); console.log(rows.length, 'notes,', caught, 'caught while watching');
