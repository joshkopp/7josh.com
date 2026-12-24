// Does it help that red goes on learning on the page? Lets it learn for a while exactly like there, and then compares what it knows now with
// what it started from, in skies neither has seen. Run: node pincerv2/learn/live.mjs [flights to learn from] [flights to compare]
import * as E from '../engine.js';
import { Lessons, worth } from '../red.js';
import { SKILL } from '../skill.js';
const learn = +process.argv[2] || 400, n = +process.argv[3] || 300, first = +process.argv[4] || 1, g = E.mulberry32(first * 31), one = (seed, w) => { const s = new E.Sim({ seed, skill: w }); while (!s.over.length && s.t < 70) s.step(); return s.over[0] || { how: 'flat', from: 380, nearest: 380, s: 70 }; }, L = new Lessons();
for (let k = 0; k < learn; k++) { const w = L.next(() => E.gauss(g)), o = one(3300001 + first * 100000 + k, w); L.hear(L.eps, worth(o.how, o.from, o.nearest, o.s)); }
for (const [name, w] of [['started with', SKILL.w], [`after ${learn} flights`, L.mu]]) { let home = 0, J = 0; for (let k = 0; k < n; k++) { const o = one(4400001 + k, w); home += o.how === 'home'; J += worth(o.how, o.from, o.nearest, o.s); } const p = home / n; console.log(`${name}: ${(100 * p).toFixed(1)}% get through, give or take ${(100 * Math.sqrt((p * (1 - p)) / n)).toFixed(1)}, a flight is worth ${(J / n).toFixed(3)}`); }
