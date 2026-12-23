/* node spacion/test.mjs: the claims Spacion makes, checked without any graphics. */
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
for (const f of ['math', 'world', 'sensors', 'adapters', 'map', 'engine', 'calibrate', 'metrics', 'sim']) runInThisContext(readFileSync(new URL(`./js/${f}.js`, import.meta.url), 'utf8'), { filename: f + '.js' });
const { SF } = globalThis; let bad = 0; const ok = (name, pass, note) => { console.log(`${pass ? 'ok  ' : 'FAIL'}  ${name}${note ? '  (' + note + ')' : ''}`); if (!pass) bad++; };
const fly = (o = {}, sec = 45, pre) => { const s = new SF.Simulation({ mapping: false, ...o }); pre?.(s); return s.run(sec); }, m = v => v.toFixed(2) + ' m';

ok('same seed, same result', JSON.stringify(fly({}, 20).engine.output()) === JSON.stringify(fly({}, 20).engine.output()));
ok('the engine never mentions the truth', !/drones|world|\.mount/.test(['engine', 'map', 'adapters'].map(f => readFileSync(new URL(`./js/${f}.js`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')).join('')));

const all = fly().evaluator.read(true), one = id => fly({ only: [id] }).evaluator.read(true), radar = one('RDR-1');
ok('mixing beats radar, the best all-rounder', all.rmse < radar.rmse * .7, `${m(all.rmse)} against ${m(radar.rmse)}`);
ok('every other sensor alone loses far more drones', ['LDR-1', 'DEP-1', 'RID-1'].every(id => one(id).missed > all.missed + .2), `together it misses ${(all.missed * 100).toFixed(0)}%`);
ok('direction-only sensors admit they cannot place anything alone', ['CAM-1', 'THM-1', 'EVT-1', 'RFD-1'].every(id => one(id).rmse == null));
ok('the 95% bubble is honest', all.inside > .85 && all.inside < .99, `${(all.inside * 100).toFixed(0)}% inside`);

const call = { drone: 0, other: 0 }, seen = { single: 0, confirmed: 0, coasting: 0 };
for (const seed of [7, 1, 2]) { const s = new SF.Simulation({ mapping: false, seed }); s.sensors.find(q => q.id === 'RID-1').spoof = true; for (let i = 0; i < 1200; i++) { s.step(); if (i > 200) for (const k of s.engine.output()) { const z = s.evaluator.pairs.get(k.id)?.thing; if (k.claim === '7J-99' && !z) seen[k.state]++; if (z?.is === 'bird') call[k.kind === 'drone' ? 'drone' : 'other']++; } } }
const share = seen.confirmed / (seen.single + seen.confirmed + seen.coasting), birds = call.drone / (call.drone + call.other); ok('a faked broadcast rarely gets confirmed', share < .15, `${(share * 100).toFixed(1)}% of the time`); ok('birds rarely get called drones', birds < .03, `${(birds * 100).toFixed(1)}% of the time`);

for (const id of ['LDR-1', 'CAM-1', 'THM-1', 'DEP-1', 'EVT-1']) { const s = fly({}, 1), q = s.sensors.find(z => z.id === id), P = SF.referencePoints(q, 20), base = s.engine.sensors.get(id).calibration; q.bump(3, .8); const M = SF.measureReferences(q, P), chk = M.slice(14), a = SF.calibrationError(base, chk), b = SF.calibrationError(SF.solveCalibration(q, base, M.slice(0, 14)), chk); ok(`${id} knocked, then fixed`, b < Math.max(a / 3, .5), `${m(a)} down to ${m(b)}`); }
process.exit(bad ? 1 : 0);
