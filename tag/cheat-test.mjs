// Can the taggers cheat? Run: node tag/cheat-test.mjs
// 1. Two identical worlds. In one, secretly move every dot that no camera could have reached.
//    If a tagger does anything different, it knew something it shouldn't.
// 2. Taggers whose cameras see nothing should know nothing.
import * as E from './engine.js';

const cmds = (s) => JSON.stringify(s.balls.slice(0, 2).map((b) => b.cmd));
const cam = Object.assign({}, E.CAMS.normal, { ghosts: 0, miss: 0 });
let worlds = 0, same = 0;
for (let seed = 1; seed <= 40; seed++) {
  const a = new E.Sim({ seed, cam, flock: false }), b = new E.Sim({ seed, cam, flock: false });
  for (let i = 0; i < 60; i++) { a.step(); b.step(); }
  const far = b.balls.filter((d) => d.kind === 'red' && b.balls.slice(0, 2).every((t) => E.dist(t.p, d.p) > cam.range + 1.5));
  if (!far.length) continue;
  for (const d of far) [11.6, 8 - d.p[1], 6 - d.p[2]].forEach((v, i) => { d.p[i] = E.clamp(v, 0.3, E.ROOM[i] - 0.3); });
  let ok = true;
  for (let i = 0; i < 20; i++) { a.step(); b.step(); if (cmds(a) !== cmds(b)) ok = false; }
  worlds++; if (ok) same++;
}
console.log(`moved unseen dots in ${worlds} worlds, taggers acted identically in ${same}`);
const blind = new E.Sim({ seed: 3, cam: Object.assign({}, cam, { range: 0.01 }) });
while (blind.t < 10) blind.step();
const known = blind.balls[0].brain.tracks.length + blind.balls[1].brain.tracks.length;
console.log(`blind taggers know ${known} dots`);
if (!worlds || same !== worlds || known) process.exit(1);
