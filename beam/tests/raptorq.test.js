// RaptorQ round trips through the real packet and base-43 text path, with whole QR codes lost.
// Run: node beam/tests/raptorq.test.js
const B = require('../beam.js');
const fs = require('fs');
B.initRQ(fs.readFileSync(require('path').join(__dirname, '../rq.wasm')));
function rngf(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let allOk = true;
for (const size of [1, 13, 300, 5000, 120000, 800000, 3000000, 12000000]) {
  const r = rngf(size), raw = new Uint8Array(size);
  for (let i = 0; i < size; i++) raw[i] = size === 300 ? 0 : (r() * 256) | 0; // one all-zero file
  const blob = B.packBlob({ kind: 2, name: 'f.bin', type: '', size }, raw);
  let t0 = performance.now();
  const e = new B.Encoder(blob, B.UNIT_S);
  const setup = performance.now() - t0;
  const d = new B.Decoder(); let id = 7000 + ((r() * 1000) | 0), n = 0, st, worst = 0, lostQR = false;
  t0 = performance.now();
  while (st !== 'done') {
    const myid = id++;
    if (myid % 4 === 0) lostQR = r() < 0.3; // whole QR codes (4 packets) lost
    if (lostQR) continue;
    const text = B.enc43(e.packet(myid)); // through the real base-43 text path too
    const pk = B.parse(text)[0];
    const a = performance.now(); st = d.push(pk); const dt = performance.now() - a; if (dt > worst) worst = dt;
    n++;
    if (n > e.K * 3 + 100) { st = 'FAILED'; break; }
  }
  const total = performance.now() - t0;
  const ok = st === 'done' && d.blob.data.length === size && d.blob.data.every((x, i) => x === raw[i]) && d.blob.name === 'f.bin';
  allOk = allOk && ok;
  console.log(`${size} B: v${e.rq ? 3 : 2} K=${e.K} Z=${e.Z} packets ${n} (+${n - e.K}) ${ok ? 'OK' : 'MISMATCH ' + st} setup ${setup.toFixed(0)} ms, worst push ${worst.toFixed(0)} ms, loop ${total.toFixed(0)} ms`);
  e.close();
}
// v2 still decodes (a sender without rq.wasm)
const raw = new Uint8Array(50000).map((_, i) => i * 7);
const blob = B.packBlob({ kind: 2, name: 'old.bin', type: '', size: raw.length }, raw);
const e2 = Object.create(B.Encoder.prototype); // build an LT encoder by hand
B.Encoder.call(Object.assign(e2, {}), blob, 283); // S not a multiple of 4 forces LT
const d2 = new B.Decoder(); let st2, id2 = 0;
while (st2 !== 'done' && id2 < 1000) st2 = d2.push(B.parseBytes(e2.packet(id2++)));
console.log('LT (v2) still decodes:', st2 === 'done' && d2.blob.data.every((x, i) => x === raw[i]));
console.log(allOk ? 'ALL OK' : 'SOME FAILED');
