/* node spacion/knock.mjs: how far off Spacion gets when sensors are knocked out of place and nobody notices.

   Every case flies the same 20 skies for 45 seconds each. A knock turns a sensor by 1.8 to 3 degrees and moves it by
   about a metre (sensors.js, bump), but the engine is never told, so it keeps trusting where the sensor used to point.
   Which ones get knocked is drawn once per sky and only added to from case to case: the two in case 2 are the one from
   case 1 and one more. Remote ID is left out of the draw, because it reports the drone's own GPS position and doesn't
   point anywhere. The last case is radar alone, not knocked, to see when nine sensors stop being better than one.

   All numbers are averages over the skies, with the standard error behind the ±. Takes a few minutes. */
import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { runInThisContext } from 'node:vm';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

const SKIES = 20, SECONDS = 45, DEGREES = 3, METRES = .8, CASES = [0, 1, 2, 3, 4, 5, 'radar'];
const CAN_BE_KNOCKED = ['LDR-1', 'CAM-1', 'CAM-2', 'THM-1', 'RDR-1', 'DEP-1', 'EVT-1', 'RFD-1'];

if (isMainThread) {
  // one sky at a time to whichever thread is free
  const jobs = CASES.flatMap(which => Array.from({ length: SKIES }, (_, i) => ({ which, seed: i + 1 }))), got = new Map(CASES.map(c => [c, []]));
  await Promise.all(Array.from({ length: availableParallelism() }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url)), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); else w.terminate().then(done); };
    w.on('message', ({ which, result }) => { got.get(which).push(result); next(); }); w.on('error', fail); next();
  })));

  const mean = v => v.reduce((a, b) => a + b, 0) / v.length, error = v => Math.sqrt(v.reduce((a, b) => a + (b - mean(v)) ** 2, 0) / (v.length - 1) / v.length);
  const show = (v, digits, unit = '') => `${mean(v).toFixed(digits)} ± ${error(v).toFixed(digits)}${unit}`, percent = v => v.map(x => x * 100);
  const rows = CASES.map(c => { const r = got.get(c), of = key => r.map(x => x[key]).filter(x => x != null);
    return [c === 'radar' ? 'radar alone, not knocked' : `${c} of 8 knocked`, show(of('rmse'), 2, ' m'), show(percent(of('missed')), 1, '%'), show(of('ghosts'), 2), show(percent(of('inside')), 1, '%')]; });
  const table = [['', 'position error', 'drones missed', 'imaginary objects', 'inside the 95% bubble'], ...rows], wide = table[0].map((_, i) => Math.max(...table.map(r => r[i].length)));
  console.log(`${SKIES} skies, ${SECONDS} seconds each\n`); for (const r of table) console.log(r.map((v, i) => i ? v.padStart(wide[i]) : v.padEnd(wide[i])).join('   '));
} else {
  for (const f of ['math', 'world', 'sensors', 'adapters', 'map', 'engine', 'calibrate', 'metrics', 'sim']) runInThisContext(readFileSync(new URL(`./js/${f}.js`, import.meta.url), 'utf8'), { filename: f + '.js' });
  const { SF } = globalThis;
  const order = seed => { const r = SF.math.rng(seed, 'knock'), a = [...CAN_BE_KNOCKED]; for (let i = a.length - 1; i; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  parentPort.on('message', ({ which, seed }) => {
    const sim = new SF.Simulation({ mapping: false, seed, ...(which === 'radar' ? { only: ['RDR-1'] } : {}) });
    if (which !== 'radar') for (const id of order(seed).slice(0, which)) sim.sensors.find(s => s.id === id).bump(DEGREES, METRES);
    parentPort.postMessage({ which, result: sim.run(SECONDS).evaluator.read(true) });
  });
}
