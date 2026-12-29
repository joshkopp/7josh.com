// Records the chase that home/display-pincer.js plays, from pincerv2/engine.js, with the state of all 49 ways in the way the page itself reads it (brain.doors).
// Run: node home/bake/pincer.mjs [seed]   writes ../display-pincer-data.js
import fs from 'node:fs';
import * as E from '../../pincerv2/engine.js';
import { Guard, DOORS, SET } from '../../pincerv2/guard.js';
const OUT = new URL('../display-pincer-data.js', import.meta.url);
// the engine's own guard, which also remembers how soon each way in could be reached (it only keeps the weight that follows from it)
class Eye extends Guard { ways(red, set, top, lead) { const n = super.ways(red, set, top, lead); let most = 0; for (let i = 0; i < n; i++) most = Math.max(most, this.q[i]); this.due = Array.from({ length: n }, (_, i) => this.go + lead + Math.log(most / this.q[i]) / SET.hab); return n; } }
const SEED = +process.argv[2] || 22, HZ = 40, SLOW = 20, BEFORE = 4.1, AFTER = 1.2, S = E.DT, V = E.SKY.blue;
const dry = new E.Sim({ seed: SEED }); while (!dry.over.length) dry.step(); const end = dry.over[0]; if (end.how !== 'caught') { console.log('this one got through'); process.exit(1); }
const s = new E.Sim({ seed: SEED }), g = new Eye(E.DRONE, V), poses = [], doors = [], every = Math.round(1 / HZ / S), t0 = end.at - BEFORE; while (s.t < t0 - S / 2) s.step(); const red = s.balls.findIndex(b => b.id === end.id || b.kind === 'red'), start = s.t;
const vel = b => b.v || b.drone.v;
function mind() { // two bytes a way in: 0 = not one it could come in through now, else 1 + who's there first (0 A, 1 B, 2 nobody) + 3 x how long until red could be there; and how far along that path it gets cut off
  const out = new Uint8Array(DOORS.length * 2); const r = s.balls[red]; if (r.kind !== 'red') return out;
  const d = b => { const t = b.brain.target; return t ? E.dist(b.brain.peek(t, s.t).p, b.brain.nav.p) : 999; }, lead = d(s.balls[1]) < d(s.balls[0]) ? 1 : 0, q = s.balls[lead].brain.doors(g, s.t); if (!q) return null; if (!q.n) return out;
  const p = r.p, v = vel(r), A = s.balls[lead].brain.turnA, team = [0, 1].map(i => ({ p: s.balls[i].p, v: vel(s.balls[i]) }));
  for (let m = 0; m < q.n; m++) {
    const to = q.at[m], T = Math.max(.05, g.due[m]), at = t => p.map((x, c) => x + v[c] * t + (to[c] - x - v[c] * T) * (t / T) ** 2); let who = q.by[m], cut = 1; // the push that takes it there
    if (who < 2) { let best = null; for (let k = 1; k <= 40 && !best; k++) { const t = T * k / 40, x = at(t); for (const i of [0, 1]) if (E.flyTime(team[i].p, team[i].v, V, A, ...x) <= t && (!best || i === who)) best = [k / 40, i]; } if (best) [cut, who] = best; }
    out[q.id[m] * 2] = 1 + who + 3 * Math.min(84, Math.round(T * 14)); out[q.id[m] * 2 + 1] = Math.round(cut * 255);
  } return out;
}
let n = 0, last = new Uint8Array(98), took = 0, gap = 0, near = 0, open = []; while (s.t < end.at + AFTER) { if (n % (every * HZ / SLOW) === 0) { const m = mind(); if (m) last = m; doors.push(...last); let o = 0, a = 0; for (let j = 0; j < 49; j++) if (last[j * 2]) { a++; if ((last[j * 2] - 1) % 3 === 2) o++; } open.push(`${o}/${a}`); } if (n++ % every === 0) for (const b of [s.balls[0], s.balls[1], s.balls[red]]) poses.push(...b.p.map(x => Math.round(x * 80)), ...b.drone.q.map(x => Math.round(x * 32000))); s.step(); if (!took && s.took.length) { took = s.took[0]; gap = E.dist(s.balls[took.by].p, s.balls[red].p); near = E.toPad(s.balls[red].p); } }
const b64 = A => Buffer.from(A.buffer).toString('base64'), out = { hz: HZ, slow: SLOW, frames: poses.length / 21, s: +(took.at - start).toFixed(3), said: +took.s.toFixed(1), by: took.by, pad: E.PAD, ring: E.RING, top: [E.SKY.blue, E.SKY.red], doors: b64(Int8Array.from(DOORS.flat().map(x => Math.round(x * 100)))) };
fs.writeFileSync(OUT, `// A chase that really happened in pincerv2/engine.js (sky ${SEED}), up to the catch and a moment after. poses: A, B and the fast one, position (1/80 m) and rotation, ${HZ} times a second.\n// ways: all 49 ways in, ${SLOW} times a second, two bytes each: 0 if it can't come in there now, else 1 + who's there first (0 A, 1 B, 2 nobody) + 3 x how long until it could be there (1/14 s), then how far along that path it gets cut off (of 255)\nexport const CHASE = ${JSON.stringify({ ...out, poses: b64(Int16Array.from(poses)), ways: b64(Uint8Array.from(doors)) })};\n`);
console.log('turn', s.balls[0].brain.turnA, out.s, 'said', out.said, 'by', out.by, 'gap at the catch', gap.toFixed(2), 'from the spot', near.toFixed(1), 'kB', (fs.statSync(OUT).size / 1000).toFixed(1), open.join(' '));
