// Can the taggers cheat? Run: node pincerv2/cheat-test.mjs
// 1. Two identical worlds. In one, secretly move red drones that neither camera can see. As long as none of
//    them shows up in a picture in either world, every command of both taggers has to stay exactly the same.
//    If anything differs, a brain knew something it shouldn't.
// 2. Taggers whose cameras are too blurry to make anything out should know no drones at all.
// 3. Everything handed to a brain is locked against changes here, so reaching into the world would crash.
// 4. With a person flying red they're told exactly that and nothing more: in one of the two worlds the thumb on the stick goes the
//    other way while nobody can see it, and that mustn't change anything either. Not even what A writes down to learn from later.
// 5. The files the brain is made of may not load the ones the reds are programmed in.
import fs from 'node:fs';
import * as E from './engine.js';
import { Stick } from './stick.js';

const cmds = (s) => JSON.stringify([s.balls.slice(0, 2).map((b) => b.cmd), s.balls[0].brain.notes?.rows]);
// anywhere near the edge of a picture counts as in view, and so does being close enough to touch
const inView = (s, p, room) => s.balls.slice(0, 2).some((t) => { const q = E.toPicture(t.p, t.dir, Math.min(150, t.fov + room), p); return E.dist(t.p, p) < 2 * E.ENV.tag || (Math.abs(q.x) < 1 && Math.abs(q.y) < 1); });
let bad = 0;
const CASES = [['V2, one red at a time', { reds: 1 }], ['V2, six reds at once', { reds: 6 }], ['V2, twelve reds and clouds', { reds: 12, clouds: true, red: 30 }], ['each on its own', { reds: 6, team: false }], ['the first Pincer', { reds: 6, tell: false }], ['a person flying red', { reds: 1, person: true }]];
// the hand on the stick, in both worlds
const hold = (s, x, y) => { s.stick = s.stick || new Stick(1); s.stick.x = x; s.stick.y = y; }, steer = (s) => { const d = s.balls.find((q) => q.kind === 'red'); if (s.stick && d) s.stick.step(d.v, E.DT); };
for (const [name, more] of CASES) {
  let worlds = 0, same = 0, moved = 0, ticks = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const o = { seed, flock: false, strict: true, cam: Object.assign({}, E.CAM, { ghosts: 0 }), ...more }, a = new E.Sim(o), b = new E.Sim(o), r = E.mulberry32(seed * 91), wait = more.person ? 1 : 60 + Math.floor(r() * 600), step = () => { for (const s of [a, b]) { steer(s); s.step(); } }; if (more.person) { const at = [4 + 16 * r(), 8 + 244 * r(), 20 + 80 * r()]; for (const s of [a, b]) { s.fly(s.balls.find((d) => d.kind === 'red'), at.slice(), 1); hold(s, 0.3, 0.1); } } // a person starts behind their backs, because once they've seen them they hardly ever lose them
    for (let i = 0; i < wait || (i < 3000 && !more.person && !b.balls.some((d) => d.kind === 'red' && !inView(b, d.p, 25))); i++) step(); // until there's one neither can see
    if (cmds(a) !== cmds(b)) { console.log('two identical worlds drifted apart', name, seed); bad++; continue; }
    const hidden = [];
    b.balls.forEach((d, i) => {
      if (d.kind !== 'red' || inView(b, d.p, 25)) return;
      for (let k = 0; k < 60; k++) { const p = E.ROOM.map((x) => 0.6 + r() * (x - 1.2)); if (E.dist(p, d.p) < 0.15 * E.ROOM[0] || inView(b, p, 25)) continue; p.forEach((v, j) => { d.p[j] = v; }); hidden.push(i); return; }
    });
    if (!hidden.length) continue; if (more.person) hold(b, -0.8, -0.6);
    let ok = true, n = 0;
    for (; n < 120; n++) {
      step(); if (cmds(a) !== cmds(b)) { ok = false; break; }
      if (hidden.some((i) => a.balls[i].kind !== 'red' || b.balls[i].kind !== 'red')) break; // it landed or got caught in one of the two, and that they do get told
      if (hidden.some((i) => (a.balls[i].kind === 'red' && inView(a, a.balls[i].p, 4)) || (b.balls[i].kind === 'red' && inView(b, b.balls[i].p, 4)))) break; // may be seen from here on, so it's allowed to matter
    }
    worlds++; moved += hidden.length; ticks += n; if (ok) same++; else console.log('different', name, seed, 'after', n);
  }
  console.log(`${name}: moved ${moved} unseen reds in ${worlds} worlds, taggers acted identically in ${same} (${(ticks / 120).toFixed(0)} s compared, 120 times a second)`);
  if (!worlds || same !== worlds) bad++;
  const blind = new E.Sim({ seed: 3, strict: true, cam: Object.assign({}, E.CAM, { px: 1, zoom: 1, ghosts: 0 }), ...more }); while (blind.t < 20) blind.step();
  const known = blind.balls[0].brain.tracks.length + blind.balls[1].brain.tracks.length; console.log(`${name}: taggers with useless cameras know ${known} drones`); if (known) bad++;
}
const loads = (f, seen = new Set()) => { if (seen.has(f)) return seen; seen.add(f); for (const m of fs.readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/from '(\.\/[^']+)'/g)) loads(m[1], seen); return seen; };
const files = [...loads('./brain.js')]; console.log('the brain is made of', files.map((f) => f.slice(2)).join(', ')); if (['./engine.js', './red.js', './skill.js'].some((f) => files.includes(f))) { console.log('it can read how the reds are programmed'); bad++; }
if (bad) process.exit(1);
