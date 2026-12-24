// What is their score worth? "A catch in the next second" on the page: how often one really came within a second of each score.
// Run: node pincerv2/learn/odds.mjs [skies] [flights by each kind of simulated person]      The two rows go into CAME in results.js
import * as E from '../engine.js';
import { NOBODY } from '../people.js';
import { flight, names } from './pilots.mjs';
const AT = [0, 0.08, 0.13, 0.18, 0.22, 0.27, 0.32, 0.37, 0.44, 0.55, 0.65, 0.75, 0.85, 1], runs = +process.argv[2] || 12, each = +process.argv[3] || 30;
const look = (s, M) => { if (s.tick % 12) return; for (const b of s.balls.slice(0, 2)) { const T = b.brain.tell; if (T.push && s.t - T.t < 0.03 && T.hope > 0) { M.push([T.hope, s.t]); return; } } };
const table = (all) => { const B = AT.map(() => [0.5, 0.05]); for (const { M, caught } of all) for (const [h, t] of M) { let i = 0; while (i < AT.length - 1 && h > (AT[i] + AT[i + 1]) / 2) i++; B[i][0]++; if (caught.some((c) => c > t && c <= t + 1)) B[i][1]++; } let was = 0; return `[${B.map(([n, k]) => (was = Math.max(was, k / n)).toFixed(3)).join(', ')}] from ${all.reduce((a, x) => a + x.M.length, 0)} moments`; };
const A = []; for (let k = 0; k < runs; k++) { const s = new E.Sim({ seed: 880001 + k * 97 }), M = []; while (s.t < 300) { s.step(); look(s, M); } A.push({ M, caught: s.took.map((x) => x.at) }); } console.log('red’s own pilot:', table(A));
const P = []; for (const n of names) for (let k = 0; k < each; k++) { const M = [], f = flight(n, 12001 + k, NOBODY(), {}, (s) => look(s, M)); P.push({ M, caught: f.how === 'caught' ? [f.secs] : [] }); } console.log('people:', table(P));
