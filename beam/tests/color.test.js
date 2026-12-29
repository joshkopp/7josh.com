/* The color codes: draw frames in every layout, film them badly (scaled, tilted, blurred, colors mixed,
 * noise), decode them with color.wasm and with the plain JavaScript that stands in for it, and check
 * that every packet read is exactly one that was shown.
 *
 *   node beam/tests/color.test.js
 */
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, '..', f);
const Beam = require(at('beam.js')), Turbo = require(at('turbo.js'));
const qrcode = new Function(fs.readFileSync(at('vendor/qrcode.js'), 'utf8') + ';return qrcode')();
Turbo.useQR(qrcode);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const raw = new Uint8Array(200000), r0 = rng(1); for (let i = 0; i < raw.length; i++) raw[i] = r0() * 256;
const enc = new Beam.Encoder(Beam.packBlob({ kind: 0, name: 'x', type: '', size: raw.length }, raw), Beam.UNIT_S);

// a camera's view of the code: `px` camera pixels a cell, turned a little (or a quarter), on a dark desk
function film(Ly, img, px, turn, seed) {
  const r = rng(seed), side = turn % 2 ? [Ly.NY, Ly.NX] : [Ly.NX, Ly.NY], w = Math.ceil(side[0] * px * 1.12) & ~1, h = Math.ceil(side[1] * px * 1.14) & ~1;
  const a = turn * Math.PI / 2 + 0.02, ca = Math.cos(a), sa = Math.sin(a), f = new Float32Array(w * h * 3), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 3) {
    const z = 1 + 0.00002 * (x - w / 2), dx = (x + .5 - w / 2) / px / z, dy = (y + .5 - h / 2) / px / z;
    const u = Math.floor(ca * dx + sa * dy + Ly.NX / 2), v = Math.floor(-sa * dx + ca * dy + Ly.NY / 2);
    if (u < 0 || v < 0 || u >= Ly.NX || v >= Ly.NY) { f[o] = f[o + 1] = f[o + 2] = 16; continue; }
    const q = (v * Ly.NX + u) * 4, R = img.data[q], G = img.data[q + 1], B = img.data[q + 2];
    f[o] = 14 + .74 * R + .1 * G + .02 * B; f[o + 1] = 12 + .06 * R + .72 * G + .08 * B; f[o + 2] = 16 + .02 * R + .12 * G + .7 * B;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // a 1-2-1 blur both ways, and noise
    const o = (y * w + x) * 4;
    for (let c = 0; c < 3; c++) {
      let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const yy = Math.min(h - 1, Math.max(0, y + j)), xx = Math.min(w - 1, Math.max(0, x + i)); s += (j ? 1 : 2) * (i ? 1 : 2) * f[(yy * w + xx) * 3 + c]; }
      out[o + c] = s / 16 + (r() + r() - 1) * 8;
    }
    out[o + 3] = 255;
  }
  return { out, w, h };
}
let failed = 0, id = 0;
const views = [];
for (const [tx, ty, L] of Turbo.KNOWN) for (const turn of tx === 6 && L === 2 ? [0, 1, 2, 3] : [0, tx === 10 ? 1 : 2]) {
  const Ly = Turbo.layout(tx, ty, L), img = { data: new Uint8ClampedArray(Ly.NX * Ly.NY * 4) }, shown = new Map(), units = [];
  for (let i = 0; i < Ly.PER_FRAME * Ly.UNITS; i++) { const p = enc.packet(id); shown.set(id++, Buffer.from(p)); units.push(p); }
  Ly.render(img, units, qrcode);
  views.push({ name: `${tx}x${ty}, ${L ** 3} colors, turned ${turn * 90}`, shown, ...film(Ly, img, 5, turn, id) });
}
function run(how, list) {
  for (const v of list) {
    const t = Turbo.decode(v.out, v.w, v.h);
    let wrong = 0; (t.packets || []).forEach(p => { const pk = Beam.parseBytes(p); if (!pk || !v.shown.has(pk.id) || Buffer.compare(Buffer.from(p), v.shown.get(pk.id))) wrong++; });
    const n = (t.packets || []).length, ok = !wrong && n >= v.shown.size * 0.95;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${how}  ${v.name}: ${n} of ${v.shown.size} packets${wrong ? ', ' + wrong + ' WRONG' : ''}`);
  }
}
(async () => {
  run('js  ', views);
  await Turbo.initFast(fs.readFileSync(at('color.wasm')));
  run('wasm', views);
  const noise = new Uint8ClampedArray(1280 * 720 * 4).map(() => r0() * 256), n = Turbo.decode(noise, 1280, 720); // no code there
  if (n.packets && n.packets.length) { failed++; console.log('FAIL read packets from noise'); }
  console.log(failed ? `${failed} FAILED` : 'all passed');
  process.exit(failed ? 1 : 0);
})();
