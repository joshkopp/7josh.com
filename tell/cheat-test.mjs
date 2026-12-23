// Can the taggers cheat? Run: node tell/cheat-test.mjs
// 1. Two identical worlds. In one, secretly move red drones that neither camera can see. As long as none of
//    them shows up in a picture in either world, every command of both taggers has to stay exactly the same.
//    If anything differs, a brain knew something it shouldn't.
// 2. Taggers whose cameras are too blurry to make anything out should know no drones at all.
// 3. Everything handed to a brain is locked against changes here, so reaching into the world would crash.
// 4. The files the brain is made of may not load the one the reds are programmed in.
import fs from 'node:fs';
import * as E from './engine.js';

const cmds = (s) => JSON.stringify(s.balls.slice(0, 2).map((b) => b.cmd));
// anywhere near the edge of a picture counts as in view, and so does being close enough to touch
const inView = (s, p, room) => s.balls.slice(0, 2).some((t) => { const q = E.toPicture(t.p, t.dir, Math.min(150, t.fov + room), p); return E.dist(t.p, p) < 2 * E.ENV.tag || (Math.abs(q.x) < 1 && Math.abs(q.y) < 1); });
let bad = 0;
const CASES = [['the tell, one red at a time', { reds: 1 }], ['the tell, six reds at once', { reds: 6 }], ['the tell, twelve reds and clouds', { reds: 12, clouds: true, red: 30 }], ['each on its own', { reds: 6, team: false }], ['the old pincer', { reds: 6, tell: false }]];
for (const [name, more] of CASES) {
  let worlds = 0, same = 0, moved = 0, ticks = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const o = { seed, flock: false, strict: true, cam: Object.assign({}, E.CAM, { ghosts: 0 }), ...more }, a = new E.Sim(o), b = new E.Sim(o), r = E.mulberry32(seed * 91), wait = 60 + Math.floor(r() * 600);
    for (let i = 0; i < wait || (i < 3000 && !b.balls.some((d) => d.kind === 'red' && !inView(b, d.p, 25))); i++) { a.step(); b.step(); } // until there's one neither can see
    if (cmds(a) !== cmds(b)) { console.log('two identical worlds drifted apart', name, seed); bad++; continue; }
    const hidden = [];
    b.balls.forEach((d, i) => {
      if (d.kind !== 'red' || inView(b, d.p, 25)) return;
      for (let k = 0; k < 60; k++) { const p = E.ROOM.map((x) => 0.6 + r() * (x - 1.2)); if (E.dist(p, d.p) < 0.15 * E.ROOM[0] || inView(b, p, 25)) continue; p.forEach((v, j) => { d.p[j] = v; }); hidden.push(i); return; }
    });
    if (!hidden.length) continue;
    let ok = true, n = 0;
    for (; n < 120; n++) {
      a.step(); b.step(); if (cmds(a) !== cmds(b)) { ok = false; break; }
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
const files = [...loads('./brain.js')]; console.log('the brain is made of', files.map((f) => f.slice(2)).join(', ')); if (files.includes('./engine.js')) { console.log('it can read how the reds are programmed'); bad++; }
if (bad) process.exit(1);
