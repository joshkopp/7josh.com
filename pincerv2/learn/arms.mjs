// Red learns to get past A and B, then they learn its new habits, and so on. That's where skill.js and habits.js come from.
// Run: node pincerv2/learn/arms.mjs [rounds] [generations each]       (about half an hour a round on two cores)
//
// Practice: 15 versions of red, each a bit different, fly the same 20 skies. The best four decide where the next 15 start from (that's the
// cross-entropy method). How well a flight went is worth() in red.js. Then watch.mjs and habits.py let A and B learn it from scratch, through
// their own cameras like before, with every red a little different so they don't learn one single pilot by heart.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as E from '../engine.js';
import { WHY, N, STEP, tame, worth } from '../red.js';
import { SKILL } from '../skill.js';
import { HABITS } from '../habits.js';
const here = (f) => fileURLToPath(new URL(f, import.meta.url)), CPUS = 2;
if (!isMainThread) {
  parentPort.on('message', ({ w, seed, habits }) => { const s = new E.Sim({ seed, skill: w, habits: new E.Habits(habits) }); while (!s.over.length && s.t < 70) s.step(); const o = s.over[0] || { how: 'flat', from: 380, nearest: 380, s: 70 }; parentPort.postMessage({ how: o.how, s: o.s, J: worth(o.how, o.from, o.nearest, o.s) }); });
} else {
  const rounds = +process.argv[2] || 3, gens = +process.argv[3] || 6, W = Array.from({ length: CPUS }, () => new Worker(new URL(import.meta.url))), r = E.mulberry32(Date.now() & 0xffffff);
  const all = (jobs) => new Promise((ok) => { const out = []; let i = 0, done = 0; const next = (w) => { if (i >= jobs.length) return; const j = i++; w.once('message', (m) => { out[j] = m; if (++done === jobs.length) ok(out); else next(w); }); w.postMessage(jobs[j]); }; W.forEach(next); });
  const mean = (L, f) => L.reduce((a, x) => a + f(x), 0) / L.length, home = (L) => mean(L, (x) => (x.how === 'home' ? 1 : 0)), read = () => JSON.parse(fs.readFileSync(here('habits.json'))), log = (s) => { console.log(s); fs.appendFileSync(here('arms.log'), `${s}\n`); };
  const test = async (w, habits, n = 150) => { const L = await all(Array.from({ length: n }, (_, k) => ({ w, habits, seed: 770001 + k * 97 }))); return `${(100 * home(L)).toFixed(0)}% get through, ${(100 * mean(L, (x) => (x.how === 'flat' ? 1 : 0))).toFixed(0)}% run out of battery, ${mean(L, (x) => x.s).toFixed(1)} s each`; };
  let mu = SKILL.w.slice(), habits = HABITS, flights = SKILL.flights, past = (SKILL.rounds || []).slice();
  for (let q = 0; q < rounds; q++) {
    let sd = STEP.map((x) => x * 1.1); const before = await test(mu, habits); log(`round ${past.length + 1}, before practice: ${before}`);
    for (let g = 0; g < gens; g++) {
      const pop = [mu, ...Array.from({ length: 14 }, () => tame(mu.map((x, i) => x + sd[i] * E.gauss(r))))], seeds = Array.from({ length: 20 }, () => Math.floor(r() * 1e8)), jobs = pop.flatMap((w) => seeds.map((seed) => ({ w, seed, habits }))), L = await all(jobs), S = pop.map((w, p) => ({ w, L: L.slice(p * 20, p * 20 + 20) })).map((x) => ({ ...x, J: mean(x.L, (y) => y.J) })), top = S.slice().sort((a, b) => b.J - a.J).slice(0, 4); flights += jobs.length;
      const m = mu.map((_, i) => mean(top, (x) => x.w[i])); sd = sd.map((s, i) => Math.max(STEP[i] * 0.25, 0.5 * s + 0.5 * Math.sqrt(mean(top, (x) => (x.w[i] - m[i]) ** 2)))); mu = tame(mu.map((x, i) => 0.35 * x + 0.65 * m[i])); console.log(`  generation ${g + 1}: ${(100 * home(L)).toFixed(0)}% of all got through, best four ${(100 * mean(top, (x) => home(x.L))).toFixed(0)}%`);
    }
    const after = await test(mu, habits); log(`  after practice: ${after}`); const pc = (s) => +s.match(/^\d+/)[0]; past.push([pc(before), pc(after)]);
    const save = () => fs.writeFileSync(here('../skill.js'), `// What red's pilot learned from practice against A and B (learn/arms.mjs). See WHY in red.js for what each number is.\n// rounds: how many percent of flights got through before practice, after it, and once A and B had learned its new habits. (Only the rounds against the defence as it is now)\nexport const SKILL = { flights: ${flights}, rounds: ${JSON.stringify(past)}, w: [${mu.map((x) => +x.toFixed(3)).join(', ')}] };\n`);
    save();
    const old = habits; for (const run of [0, 1]) { const files = Array.from({ length: CPUS }, (_, i) => here(`seen${run}${i}.bin`)); const { spawn } = await import('node:child_process'); await Promise.all(files.map((f, i) => new Promise((ok, no) => spawn(process.execPath, [here('watch.mjs'), String(1000 * (past.length * 10 + run * 3 + i) + 1), run ? '8' : '4', f, ...(q || run || fs.existsSync(here('habits.json')) ? [here('habits.json')] : [])], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error('watch')) : ok()))))); execFileSync('python3', ['-I', here('habits.py'), ...files], { stdio: 'inherit' }); files.forEach((f) => fs.unlinkSync(f)); } // twice: the better they know it, the more they get to see
    habits = read(); const known = await test(mu, habits); past[past.length - 1].push(pc(known)); save(); log(`  once A and B know its new habits: ${known} (they'd learned ${old.seen} moves before, ${habits.seen} now)`);
  }
  log(mu.map((x, i) => `    ${WHY[i]}: ${x.toFixed(2)}`).join('\n')); process.exit();
}
