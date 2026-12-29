/* node spacion/knock.mjs: how far off Spacion gets when sensors are knocked out of place, without self-repair, with it (heal.js),
   and with the small network agreeing first (witness-net.js).

   Every case flies the same 20 skies for 45 seconds each. A knock turns a sensor by 1.8 to 3 degrees and moves it by
   about a metre (sensors.js, bump), but the engine is never told, so it keeps trusting where the sensor used to point.
   Which ones get knocked is drawn once per sky and only added to from case to case: the two in case 2 are the one from
   case 1 and one more. Remote ID is left out of the draw, because it reports the drone's own GPS position and doesn't
   point anywhere. The last case is radar alone, not knocked, to see when nine sensors stop being better than one.
   A repair is wrong if it moved a sensor nobody knocked.

   All numbers are averages over the skies, with the standard error behind the ±. Takes a few minutes. */
import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { runInThisContext } from 'node:vm';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

const SKIES = 20, SECONDS = 45, DEGREES = 3, METRES = .8, CASES = [0, 1, 2, 3, 4, 5, 'radar'];
const CAN_BE_KNOCKED = ['LDR-1', 'CAM-1', 'CAM-2', 'THM-1', 'RDR-1', 'DEP-1', 'EVT-1', 'RFD-1'];

if (isMainThread) {
  // one sky at a time to whichever thread is free
  const ALL = [...CASES.map(c => [c, 0]), ...[1, 2].flatMap(h => CASES.filter(c => c !== 'radar').map(c => [c, h]))], name = ([c, heal]) => c === 'radar' ? 'radar alone, not knocked' : `${c} of 8 knocked${['', ', repair', ', repair and network'][heal]}`;
  const jobs = ALL.flatMap(c => Array.from({ length: SKIES }, (_, i) => ({ which: c[0], heal: c[1], key: name(c), seed: i + 1 }))), got = new Map(ALL.map(c => [name(c), []]));
  await Promise.all(Array.from({ length: availableParallelism() }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url)), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); else w.terminate().then(done); };
    w.on('message', ({ key, result }) => { got.get(key).push(result); next(); }); w.on('error', fail); next();
  })));

  const mean = v => v.reduce((a, b) => a + b, 0) / v.length, error = v => Math.sqrt(v.reduce((a, b) => a + (b - mean(v)) ** 2, 0) / (v.length - 1) / v.length);
  const show = (v, digits, unit = '') => `${mean(v).toFixed(digits)} ± ${error(v).toFixed(digits)}${unit}`, percent = v => v.map(x => x * 100);
  const rows = ALL.map(c => { const r = got.get(name(c)), of = key => r.map(x => x[key]).filter(x => x != null);
    return [name(c), show(of('rmse'), 2, ' m'), show(percent(of('missed')), 1, '%'), show(of('ghosts'), 2), show(percent(of('inside')), 1, '%'), c[1] ? `${r.reduce((a, x) => a + x.right, 0)} of ${r.reduce((a, x) => a + x.knocked, 0)}` : '', c[1] ? String(r.reduce((a, x) => a + x.wrong, 0)) : '']; });
  const table = [['', 'position error', 'drones missed', 'imaginary objects', 'inside the 95% bubble', 'repaired', 'wrong repairs'], ...rows], wide = table[0].map((_, i) => Math.max(...table.map(r => r[i].length)));
  console.log(`${SKIES} skies, ${SECONDS} seconds each\n`); for (const r of table) console.log(r.map((v, i) => i ? v.padStart(wide[i]) : v.padEnd(wide[i])).join('   '));
} else {
  for (const f of ['math', 'world', 'sensors', 'adapters', 'map', 'heal', 'engine', 'calibrate', 'metrics', 'witness', 'witness-weights', 'witness-net', 'sim']) runInThisContext(readFileSync(new URL(`./js/${f}.js`, import.meta.url), 'utf8'), { filename: f + '.js' });
  const { SF } = globalThis;
  const order = seed => { const r = SF.math.rng(seed, 'knock'), a = [...CAN_BE_KNOCKED]; for (let i = a.length - 1; i; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  parentPort.on('message', ({ which, heal, key, seed }) => {
    const sim = new SF.Simulation({ mapping: false, seed, heal: heal > 0, witness: heal > 1, ...(which === 'radar' ? { only: ['RDR-1'] } : {}) });
    const ids = which === 'radar' ? [] : order(seed).slice(0, which); for (const id of ids) sim.sensors.find(s => s.id === id).bump(DEGREES, METRES);
    const result = sim.run(SECONDS).evaluator.read(true), fixed = sim.engine.healer.news.map(f => f.id);
    parentPort.postMessage({ key, result: { ...result, knocked: ids.length, right: ids.filter(id => fixed.includes(id)).length, wrong: fixed.filter(id => !ids.includes(id)).length } });
  });
}
