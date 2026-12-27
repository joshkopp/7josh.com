// Records a chase from pincerv2/engine.js for the slab of glass on the home page. Run: node glass/bake/pincer.mjs   writes ../demo-data.js
import fs from 'node:fs';
import * as E from '../../pincerv2/engine.js';
const SEED = +process.argv[2] || 39, BEFORE = 6.4, HZ = 40, SLOW = 10, AFTER = 2.6, clamp = (x, m) => Math.max(-m, Math.min(m, Math.round(x))); // the last BEFORE seconds of the first red, up to the catch
const dry = new E.Sim({ seed: SEED }); while (!dry.over.length) dry.step(); if (dry.over[0].how !== 'caught') { console.log('this one got through, try another seed'); process.exit(1); }
const NTH = 0, s = new E.Sim({ seed: SEED }), S = E.DT, every = Math.round(1 / HZ / S), poses = [], minds = []; let n = 0, end = Infinity, took = 0;
while (s.t < dry.over[0].at - BEFORE) s.step(); const red = s.balls.findIndex((b) => b.kind === 'red'), t0 = s.t;
// what the nearer of the two is thinking: either where all 44 ways out end and who shuts them, or its twelve futures and who meets them. Metres from red, in bytes
function mind() {
  const d = (b) => { const t = b.brain.target; return t ? E.dist(b.brain.peek(t, s.t).p, b.brain.nav.p) : 999; }, lead = d(s.balls[1]) < d(s.balls[0]) ? 1 : 0, br = s.balls[lead].brain, tr = br.target, out = new Array(1 + 44 * 4).fill(0); if (took || !tr || br.swarms.has(tr.key)) return out;
  const T = br.tell, p = br.peek(tr, s.t).p; if (T.push && s.t - T.t < 0.1) { out[0] = 2; for (let m = 0; m < 12; m++) { const a = T.mine[m], b = T.theirs[m]; out[1 + m * 13] = Math.max(a, b) > 0.25 ? (a >= b ? lead : 1 - lead) : 2; for (const [i, k] of [8, 17, 26, 35].entries()) for (let c = 0; c < 3; c++) out[2 + m * 13 + i * 3 + c] = clamp((T.X[(m * 36 + k) * 3 + c] - p[c]) * 1.5, 127); } return out; }
  const b = br.bubble(tr, s.t); out[0] = 1; b.end.forEach((e, j) => { out[1 + j * 4] = b.who[j] < 0 ? 2 : b.who[j]; for (let c = 0; c < 3; c++) out[2 + j * 4 + c] = clamp(e[c] - b.p[c], 127); }); return out;
}
while (s.t < end) { if (n % (every * (HZ / SLOW)) === 0) minds.push(...mind()); if (n++ % every === 0) for (const b of [s.balls[0], s.balls[1], s.balls[red]]) poses.push(...b.p.map((x) => Math.round(x * 80)), ...b.drone.q.map((x) => Math.round(x * 32000))); s.step(); if (!took && s.took.length > NTH) { took = s.took[NTH]; end = s.t + AFTER; } }
const out = { hz: HZ, slow: SLOW, frames: poses.length / 21, s: +(took.at - t0).toFixed(3), said: +took.s.toFixed(1), by: took.by }, b64 = (A) => Buffer.from(A.buffer).toString('base64');
fs.writeFileSync(new URL('../demo-data.js', import.meta.url), `// A real chase, recorded by bake/pincer.mjs. poses: A, B and red, position (1/80 m) and rotation, ${HZ} times a second. minds: what the nearer one was thinking, ${SLOW} times a second\nexport const CHASE = ${JSON.stringify({ ...out, poses: b64(Int16Array.from(poses)), minds: b64(Int8Array.from(minds)) })};\n`);
console.log(out, 'kB', (fs.statSync(new URL('../demo-data.js', import.meta.url)).size / 1000).toFixed(0), 'minds', [...new Set(minds.filter((_, i) => i % 177 === 0))].join(), minds.filter((_, i) => i % 177 === 0).join(''));
