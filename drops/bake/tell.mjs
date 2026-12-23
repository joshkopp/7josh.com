// Records a chase from tell/engine.js for the drop on the home page. Run: node drops/bake/tell.mjs   writes ../demo-data.js
import fs from 'node:fs';
import * as E from '../../tell/engine.js';
const SEED = 39, NTH = 1, HZ = 40, AFTER = 1.3; // the second red of this sky: both of them are on it when it's caught
const s = new E.Sim({ seed: SEED }), S = E.DT, every = Math.round(1 / HZ / S), rows = []; let n = 0, t0 = 0, end = Infinity, took = 0;
while (s.took.length < NTH) s.step();
while (!s.balls.some((b) => b.kind === 'red')) s.step();
const red = s.balls.findIndex((b) => b.kind === 'red'); t0 = s.t;
while (s.t < end) { if (n++ % every === 0) for (const b of [s.balls[0], s.balls[1], s.balls[red]]) rows.push(...b.p.map((x) => Math.round(x * 80)), ...b.drone.q.map((x) => Math.round(x * 32000))); s.step(); if (!took && s.took.length > NTH) { took = s.took[NTH]; end = s.t + AFTER; } }
const br = s.balls[0].brain, out = { hz: HZ, frames: rows.length / 21, s: +(took.at - t0).toFixed(3), said: +took.s.toFixed(1), by: took.by, A: +br.turnA.toFixed(2), top: +(br.top * 1.07).toFixed(2), S: 45 };
fs.writeFileSync(new URL('../demo-data.js', import.meta.url), `// A real chase, recorded by bake/tell.mjs. Blue, green, red: position (1/80 m) and rotation, ${HZ} times a second\nexport const TELL = ${JSON.stringify({ ...out, b64: Buffer.from(Int16Array.from(rows).buffer).toString('base64') })};\n`);
console.log(out);
