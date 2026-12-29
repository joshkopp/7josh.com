/* node spacion/learn/gen.mjs OUT FROM TO [engines] [real|pretend] [jitter] [workers]
   Flies skies FROM to TO-1 for a minute each and writes down, once a second, what the witness says about every sensor.
     pretend   the sensors stand where they should. Each engine is told something wrong about a few of them. No truth is needed
               to make these: the "knock" is something we did to the recording ourselves
     dirty     pretend knocks on recordings where one or two sensors were already off and nobody knew. Only the pretend ones are labelled
     mics      with the microphone array plugged in, a kind of sensor the net was never trained on
     real      the sensor itself gets moved, and the engine isn't told
   jitter 1: in half the skies the sensors nobody knocked are off by a normal tenth of a degree anyway. */
import { openSync, writeSync, closeSync, writeFileSync, readFileSync, unlinkSync, existsSync, appendFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { SF, M, D, ALL, Many, plan, sky, truth, wrongBy, quietEvaluator } from './lib.mjs';
export const NAMES = ['on', 'W', 'rate', 'seen', 'own', 'loo', 'cusum', 'L0', 'L1', 'm0', 'm1', 'n0', 'n1', 'glr', 'test', 'src', 'tracks', 'gain', 'sum', 'fuzz', 'dims', ...'abcdef'.split('').map(c => 'th_' + c), ...'abcdef'.split('').map(c => 'sd_' + c), ...ALL.map(i => 'by_' + i), 'knocked', 'age', 'deg', ...'abcdef'.split('').map(c => 'true_' + c), 'off', 'left'];
const SECONDS = 60, [, , OUT, FROM, TO, ENG = 3, KIND = 'pretend', JIT = 1, NW = 1] = process.argv;

const run = (seed) => {
  const n = KIND === 'real' ? 1 : +ENG, o = sky(seed); if (KIND === 'mics' && o.only) o.only.push('ACU-1'); const m = new Many(o, n);
  if (KIND === 'dirty') { const r = M.rng(seed, 'dirt'); for (const p of plan(r, { count: r() < .3 ? 0 : 1 + (r() * 2 | 0), at: 0 })) { const s = m.sim.sensors.find(z => z.id === p.id); Object.assign(s.mount, SF.nudge(s.mount, p.th)); s.setMount(); } }
  if (KIND === 'mics') { (0, eval)(SF.CUSTOM_SOURCE); const s = m.sim.sensors.find(z => z.id === 'ACU-1'); s.enabled = true; m.sim.engine.register = q => { for (const e of m.engines) e.register({ ...q, calibration: { ...q.calibration, p: [...q.calibration.p] } }); }; m.sim.plug(s, SF.customAdapter); }
  const E = m.engines.map((e, j) => {
    const r = M.rng(seed, 'plan' + j + KIND), P = KIND === 'mics' ? plan(r, { count: 1, deg: 20 * .3 ** r() }).map(p => ({ ...p, id: j % 2 ? 'ACU-1' : p.id })) : plan(r), W = new SF.Witness().attach(e), off = +JIT && r() < .5;
    for (const s of m.sim.sensors) if (s.id !== 'RID-1' && e.sensors.has(s.id) && off) e.pose(s.id, SF.nudge({ ...s.mount, p: [...s.mount.p] }, [0, 0, 0, 1, 1, 1].map(k => r.n() * (k ? .06 : .1 * D))));
    return { e, W, P, r, rows: [] };
  });
  for (let i = 1; i <= SECONDS / .05; i++) {
    const t = i * .05;
    for (const q of E) for (const p of q.P) if (p.at <= t && !p.done) { p.done = t; const s = m.sim.sensors.find(z => z.id === p.id), c = q.e.sensors.get(p.id)?.calibration; if (!c) continue; if (KIND === 'real') { Object.assign(s.mount, SF.nudge(s.mount, p.th)); s.setMount(); } else q.e.pose(p.id, { ...c, ...SF.nudge(c, p.th) }); }
    m.sim.step();
    for (const q of E) { const got = q.W.tick(t); if (!got) continue; const row = [];
      for (const id of ALL) { const o = got.get(id), s = m.sim.sensors.find(z => z.id === id), g = q.e.sensors.get(id); if (!o) { row.push(...new Array(NAMES.length).fill(0)); continue; }
        const T = truth(g.calibration, s.mount), p = q.P.find(z => z.id === id && z.done), rid = id === 'RID-1' ? T.map(() => 0) : T;
        row.push(1, o.W, o.rate, o.seen, o.own, o.loo, o.cusum, o.L0, o.L1, o.m0, o.m1, o.n0, o.n1, o.glr, o.test, o.src, o.tracks, o.gain, o.sum, o.fuzz, o.dims, ...o.th, ...o.sd, ...ALL.map(z => o.by[z] || 0), p ? 1 : 0, p ? t - p.done : 0, p ? p.deg : 0, ...rid, wrongBy(g.coverage, rid), wrongBy(g.coverage, rid.map((v, k) => v - o.th[k]))); }
      q.rows.push(row); }
  }
  return E.map(q => Float32Array.from(q.rows.flat()));
};
if (isMainThread) {
  const t0 = Date.now(), jobs = []; for (let s = +FROM; s < +TO; s++) jobs.push(s); const fd = openSync(OUT + '.f32', 'w'), index = []; let done = 0;
  await Promise.all(Array.from({ length: +NW }, () => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) }), next = () => { const s = jobs.shift(); if (s === undefined) w.terminate().then(ok); else w.postMessage(s); };
    w.on('message', ({ seed, A }) => { A.forEach((a, j) => { writeSync(fd, Buffer.from(a.buffer, a.byteOffset, a.byteLength)); index.push([seed, j]); }); if (++done % 20 === 0) console.log(done, 'skies', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); next(); }); w.on('error', no); next(); })));
  closeSync(fd); writeFileSync(OUT + '.json', JSON.stringify({ names: NAMES, sensors: ALL, steps: SECONDS - 2, kind: KIND, index }));
} else { quietEvaluator(); parentPort.on('message', seed => parentPort.postMessage({ seed, A: run(seed) })); }
