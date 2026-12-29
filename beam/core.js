/* Beam page, part 1 of 6: what every other part uses. Constants, compression, and drawing QR codes.
   The parts are plain scripts, loaded in this order, and share their top-level names. */
'use strict';

const $ = id => document.getElementById(id);
const B = window.Beam;
// Normal code: version 20 (97×97 modules, ~600 bytes a frame, medium error correction).
// Ultra code: version 25 (117×117, ~1.2 KB a frame, light error correction). Twice the data, needs the phone closer.
const CODES = { std: { v: 20, ecl: 'M' }, mid: { v: 22, ecl: 'L' }, dense: { v: 25, ecl: 'L' }, big: { v: 37, ecl: 'L' } };
const MAX_BYTES = 50 * 1024 * 1024;
const OVERHEAD = 1.08;                       // the LT code needs a few % more frames than chunks (RaptorQ: ~none)
const mobile = matchMedia('(pointer:coarse)').matches;

/* ---------- helpers ---------- */
function fmtBytes(n) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB';
  return (n / 1048576).toFixed(1) + ' MB';
}
function fmtTime(s) {
  s = Math.max(1, Math.round(s));
  if (s < 60) return s + ' s';
  const m = Math.floor(s / 60), r = s % 60;
  return m + ' min' + (r && m < 10 ? ' ' + r + ' s' : '');
}
let wake = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    if (!on && wake) { await wake.release(); wake = null; }
  } catch (_) {}
}
// Compress before sending: try zstd (WebAssembly, loaded only when sending) and deflate (built in),
// keep whichever is smaller, and only if it saves at least 5%. Returns { data, zstd, deflated } or null.
let zstdLib = null;
async function zstdCompress(bytes) {
  if (!zstdLib) {
    zstdLib = import('/beam/vendor/zstd.js').then(async m => { await m.init('/beam/vendor/zstd.wasm'); return m; });
  }
  const m = await zstdLib;
  // level 19 squeezes hardest; bigger files get a lighter level so packing stays quick
  const level = bytes.length <= 8 << 20 ? 19 : bytes.length <= 24 << 20 ? 12 : 6;
  return m.compress(bytes, level);
}
async function squeeze(bytes) {
  if (bytes.length < 64) return null;
  const tries = [];
  tries.push(zstdCompress(bytes).then(d => ({ data: d, zstd: true })).catch(() => { zstdLib = null; return null; }));
  if ('CompressionStream' in window) {
    tries.push(new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()
      .then(b => ({ data: new Uint8Array(b), deflated: true })).catch(() => null));
  }
  let best = null;
  for (const r of await Promise.all(tries)) if (r && (!best || r.data.length < best.data.length)) best = r;
  return best && best.data.length < bytes.length * 0.95 ? best : null;
}
async function unsqueeze(bytes) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
}

/* ---------- drawing a QR frame ---------- */
const CAP = {};
// bytes per frame, rounded to a multiple of 4 so the XORs run on 32-bit words
function capacity(code = CODES.std) {
  const k = code.v + code.ecl;
  if (!CAP[k]) { CAP[k] = B.capacity(qrcode, code.v, code.ecl); CAP[k] -= CAP[k] % 4; }
  return CAP[k];
}
// how many shared 299-byte units fit in one QR code of this size
function qrUnits(code = CODES.std) { return Math.max(1, Math.floor((B.capacity(qrcode, code.v, code.ecl) + B.HEADER + B.TRAILER) / B.UNIT)); }
// `mask`: for the beam's own frames, a fixed mask that changes every frame, instead of the library
// trying all eight (most of the main thread's time per QR frame). Other QR codes use the best mask.
function qrFor(text, code = CODES.std, mask) {
  const q = qrcode(code.v, code.ecl);
  q.addData(B.LINK, 'Byte');
  q.addData(text, 'Alphanumeric');
  if (mask == null || !q.makeWithMask) q.make(); else q.makeWithMask(mask);
  return q;
}
// Several QR codes side by side (gx across, gy down), each with its own quiet zone, painted 1px per
// module into the small canvas. Each code carries its own packets, so a frame the camera only half
// catches (the screen changed mid-exposure) still gives the codes it caught cleanly.
function paintGrid(qs, small, gx, gy) {
  const n = qs[0].getModuleCount(), N = n + 8, W = N * gx, H = N * gy;
  if (small.width !== W || small.height !== H) { small.width = W; small.height = H; }
  const ctx = small.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
  d.fill(255);
  qs.forEach((q, k) => {
    const ox = (k % gx) * N + 4, oy = Math.floor(k / gx) * N + 4;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) {
      const i = ((oy + r) * W + ox + c) * 4; d[i] = d[i + 1] = d[i + 2] = 0;
    }
  });
  ctx.putImageData(img, 0, 0);
  return [W, H];
}
// Paint modules 1px each (plus a 4-module quiet zone) into a small canvas, then scale up crisply.
function paint(q, small) {
  const n = q.getModuleCount(), N = n + 8;
  if (small.width !== N) { small.width = N; small.height = N; }
  const ctx = small.getContext('2d'), img = ctx.createImageData(N, N), d = img.data;
  d.fill(255);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) {
    const i = ((r + 4) * N + c + 4) * 4; d[i] = d[i + 1] = d[i + 2] = 0;
  }
  ctx.putImageData(img, 0, 0);
  return N;
}
