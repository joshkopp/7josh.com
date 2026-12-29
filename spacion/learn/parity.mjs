/* node spacion/learn/parity.mjs DATA : runs the page's version of the net over a data file and writes what it says, so train.py can check that both agree.
   Also times it. */
import { readFileSync, writeFileSync } from 'node:fs';
import { SF } from './lib.mjs';
for (const f of ['witness-weights', 'witness-net']) (0, eval)(readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8'));
const f = process.argv[2], j = JSON.parse(readFileSync(f + '.json')), b = readFileSync(f + '.f32'), x = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4), F = j.names.length, S = j.sensors.length, T = j.steps, N = Object.fromEntries(j.names.map((n, i) => [n, i])), w = SF.WITNESS, out = new Float32Array(j.index.length * T * S * 2);
let ms = 0, n = 0; for (let r = 0; r < j.index.length; r++) { const net = new SF.WitnessNet(w); for (let t = 0; t < T; t++) { const reads = new Map(); for (let s = 0; s < S; s++) { const o = ((r * T + t) * S + s) * F, g = k => x[o + N[k]]; if (!g('on')) continue; const q = Object.fromEntries(['W', 'seen', 'own', 'loo', 'cusum', 'L0', 'L1', 'm0', 'm1', 'n0', 'n1', 'glr', 'test', 'src', 'tracks', 'gain', 'sum', 'fuzz'].map(k => [k, g(k)])); q.th = [...'abcdef'].map(c => g('th_' + c)); q.sd = [...'abcdef'].map(c => g('sd_' + c)); q.by = Object.fromEntries(j.sensors.map(i => [i, g('by_' + i)])); reads.set(j.sensors[s], q); }
  const t0 = performance.now(), o = net.step(reads); ms += performance.now() - t0; n++; j.sensors.forEach((id, s) => { const q = o.get(id), k = ((r * T + t) * S + s) * 2; out[k] = q?.p ?? 0; out[k + 1] = q?.fix ?? 0; }); } }
writeFileSync(f + '.js.f32', Buffer.from(out.buffer)); console.log(`${(ms / n).toFixed(3)} ms for all sensors, once a second`);
