/* Beam fountain-code test (Node): encode files of K = 1k, 10k, 50k and ~185k chunks, drop packets at
 * random, decode, and check the result is byte-identical to the original. With a second decoder
 * (an older beam.js) it feeds both the same packets and compares their solver work.
 *
 *   node beam/tests/fountain.test.js                 # just this version
 *   node beam/tests/fountain.test.js old/beam.js     # this version vs an older one
 */
'use strict';
const path = require('path');
const NEW = require(path.join(__dirname, '..', 'beam.js'));
const OLD = process.argv[2] ? require(path.resolve(process.argv[2])) : null;
const LOSS = 0.3;

// mulberry32: not a linear generator (an xorshift's bits are linear over GF(2), which would make the
// random equations below rank-deficient)
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// count solve attempts and time spent solving, for decoders that don't count them themselves
function instrument(d) {
  const st = { attempts: 0, ms: 0, worstPush: 0 }, orig = d.maybeSolve;
  d.maybeSolve = function () {
    const before = this.lastSolveAt, t = performance.now();
    const r = orig.call(this);
    if (this.lastSolveAt !== before) { st.attempts++; st.ms += performance.now() - t; }
    return r;
  };
  return st;
}

let failed = 0;
for (const K of [1000, 10000, 50000, 185000]) {
  const size = K * NEW.UNIT_S - 400; // packed blob ends up just under K chunks
  const raw = new Uint8Array(size), r = rng(K);
  for (let i = 0; i < size; i++) raw[i] = (r() * 256) | 0;
  const blob = NEW.packBlob({ kind: 2, name: 'test.bin', type: '', size }, raw);
  const real = Math.random; Math.random = () => 0.3141; // fixed session, so both sides see the same packets
  const enc = new NEW.Encoder(blob, NEW.UNIT_S);
  Math.random = real;

  const decs = [{ name: 'new', d: new NEW.Decoder(), M: NEW }];
  if (OLD) decs.push({ name: 'old', d: new OLD.Decoder(), M: OLD });
  decs.forEach(x => { x.st = instrument(x.d); x.ms = 0; x.done = false; });
  const loss = rng(K * 7 + 1);
  let id = 0, sent = 0;
  while (decs.some(x => !x.done) && id < K * 3) {
    const p = enc.packet(id++);
    if (loss() < LOSS) continue;
    sent++;
    for (const x of decs) {
      if (x.done) continue;
      const t = performance.now();
      const res = x.d.push(x.M.parseBytes(p));
      const dt = performance.now() - t;
      x.ms += dt; if (dt > x.st.worstPush) x.st.worstPush = dt;
      if (res === 'done') { x.done = true; x.packets = sent; }
    }
  }
  for (const x of decs) {
    const out = x.d.blob && x.d.blob.data;
    const same = !!out && out.length === raw.length && out.every((v, i) => v === raw[i]);
    if (!same) failed++;
    console.log(`K=${String(enc.K).padStart(6)} ${x.name}: ${same ? 'byte-identical' : 'MISMATCH'}  packets ${x.packets} (${(x.packets / enc.K).toFixed(3)}x)` +
      `  decoder ${x.ms.toFixed(0)} ms (worst push ${x.st.worstPush.toFixed(0)} ms)  maybeSolve: ${x.st.attempts} attempts, ${x.st.ms.toFixed(1)} ms`);
  }
}
// In these runs peeling usually finishes before the solver is needed, so time single solver attempts
// directly too: a K = 185k decoder with only `n` chunks missing and n + 20 packets waiting on them.
function solverState(M, K, n, seed) {
  const r = rng(seed), d = new M.Decoder(), S = M.UNIT_S;
  d.start({ session: 1, K, S, L: K * S });
  const missing = new Set(); while (missing.size < n) missing.add((r() * K) | 0);
  const truth = new Map();
  for (const c of missing) { const b = new Uint8Array(S); for (let i = 0; i < S; i++) b[i] = (r() * 256) | 0; truth.set(c, b); }
  const filler = new Uint8Array(S);
  for (let c = 0; c < K; c++) if (!missing.has(c)) { if (d.know) d.know(c, filler); else { d.chunks[c] = filler; d.known++; } }
  const list = [...missing];
  for (let k = 0; k < n + 20; k++) {
    const idx = list.filter(() => r() < 0.5), data = new Uint8Array(S);
    if (idx.length < 2) continue;
    let x = 0;
    for (const c of idx) { x ^= c; const t = truth.get(c); for (let i = 0; i < S; i++) data[i] ^= t[i]; }
    d.recs.push({ idx, cnt: idx.length, x, data }); d.alive++;
  }
  d.useful = 1e6; d.lastSolveAt = -1e9;
  return { d, truth };
}
for (const n of [100, 400, 800]) {
  const row = [];
  for (const [name, M] of [['new', NEW], ['old', OLD]]) {
    if (!M) continue;
    const times = []; let ok = true;
    for (let rep = 0; rep < 5; rep++) { // median of 5, each on a fresh decoder
      const { d, truth } = solverState(M, 185000, n, n * 10 + rep);
      const t = performance.now(); d.maybeSolve(); times.push(performance.now() - t);
      if (d.known !== d.K) ok = false;
      for (const [c, b] of truth) if (!d.chunks[c] || d.chunks[c].some((v, i) => v !== b[i])) ok = false;
    }
    if (!ok) failed++;
    times.sort((a, b) => a - b);
    row.push(`${name} ${times[2].toFixed(1)} ms ${ok ? 'correct' : 'WRONG'}`);
  }
  console.log(`one solver attempt (median of 5), K=185000, ${n} missing: ${row.join(' | ')}`);
}
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
