// Records a stretch of the real Spacion engine for the demo on the home page.   node spacion.mjs   writes ../demo-spacion-data.js
import { readFileSync, writeFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
const at = f => new URL(f, import.meta.url);
for (const f of ['math', 'world', 'sensors', 'adapters', 'map', 'heal', 'engine', 'calibrate', 'metrics', 'sim']) runInThisContext(readFileSync(at(`../../spacion/js/${f}.js`), 'utf8'));
const { SF } = globalThis, HZ = 8, SECS = 15, s = new SF.Simulation({ mapping: false, seed: 1, mishaps: false }).run(12), out = [], n = 5; let sum = 0, m = 0;
for (let f = 0; f < HZ * SECS; f++) {
  while (s.t < 12 + f / HZ - 1e-6) s.step(); const T = s.engine.output();
  for (const d of s.drones.slice(0, n)) { const k = T.find(k => s.evaluator.pairs.get(k.id)?.thing === d), e = k ? k.p : d.p, a = k ? k.ahead.at(-1) : d.p; if (k) { sum += Math.hypot(...e.map((v, i) => v - d.p[i])); m++; } let bits = 0; s.sensors.slice(0, 9).forEach((q, i) => { const b = k?.by.find(b => b.id === q.id); if (b && s.engine.t - b.last < Math.max(1, 1.6 / q.rate)) bits |= 1 << i; }); out.push(...d.p.map(v => Math.round(v * 40)), ...e.map(v => Math.round(v * 40)), ...a.map(v => Math.round(v * 40)), k ? bits : -1); }
}
const G = 38, hs = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) hs.push(Math.round(s.world.height(-222 + i * 12, -222 + j * 12) * 2)); const b64 = a => Buffer.from(new Uint8Array(Int16Array.from(a).buffer)).toString('base64');
writeFileSync(at('../demo-spacion-data.js'), `// A real stretch of Spacion, recorded by bake/spacion.mjs: for each drone, where it was, where the engine thought it was, where it thought it was going (1/40 m), and which sensors saw it\nexport const SPACION = ${JSON.stringify({ hz: HZ, frames: HZ * SECS, n, off: +(sum / m).toFixed(1), G, posts: s.sensors.slice(0, 9).map(q => q.survey.p.map(v => Math.round(v))), h: b64(hs), b64: b64(out) })};\n`); console.log('off by', (sum / m).toFixed(2), 'm');
