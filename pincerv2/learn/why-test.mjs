// Does it say something true and useful after a flight? Lets simulated people fly and prints what they'd have been told.
// Run: node pincerv2/learn/why-test.mjs [flights each]
import { flight, names } from './pilots.mjs';
import { Why } from '../why.js';
import { NOBODY } from '../people.js';
const each = +process.argv[2] || 2, seen = {};
for (const n of names) for (let k = 0; k < each; k++) {
  let w = new Why(); const f = flight(n, 7001 + k * 7, NOBODY(), {}, (s, red) => { if (red.kind === 'red') w.see(s.tick, s.t, red, s.balls[0], s.balls[1], s.stick, red.drone.left); }), r = w.tell(f.how, f.by, f.secs); seen[r.id] = (seen[r.id] || 0) + 1;
  console.log(`${n}, ${f.how} after ${f.secs.toFixed(1)} s: ${r.say} ${r.tip}   [${r.all.map((x) => `${x.id} ${x.k.toFixed(1)}`).join(', ')}]`);
}
console.log(seen);
