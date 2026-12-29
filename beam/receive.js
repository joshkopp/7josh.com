/* Beam page, part 4 of 6: receiving. The camera, the decoders, the debug readout, and the finished file.
   The parts are plain scripts, loaded in this order, and share their top-level names. */
'use strict';

/* ---------- receive ---------- */
const R = {
  stream: null, dec: new B.Decoder(), early: [], workers: [], busy: 0, seq: 0, on: false,
  wc: { t: 0, cam: 0, skip: 0, useful: 0, trial: null, until: 0 }, cap: new Map(), grab: document.createElement('canvas'), bufs: [], t0: 0, lastHit: 0, lastFound: 0, started: 0, foreign: 0, vfc: 0
};
// Decoders: start with two and add more only when they pay off. Core count says little about how
// many decoders a phone can run next to its camera before it runs hot, so every few seconds, if
// frames are being skipped, one more is tried, and it stays only if more packets actually arrive.
const MAX_WORKERS = Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) - 1));
function addWorker() {
  const w = new Worker('/beam/worker.js');
  w.idle = false; // until it's warmed up
  w.busyAt = 0; // set while it has a frame (warming up can be slow on a slow network)
  w.gen = R.token;
  w.onmessage = e => { if (w.dead) return; w.busyAt = 0; onDecoded(w, e.data); };
  // a decoder that crashes is replaced
  w.onerror = w.onmessageerror = () => replaceWorker(w);
  w.postMessage({ warm: true });
  R.workers.push(w);
  return w;
}
function replaceWorker(w) {
  const i = R.workers.indexOf(w);
  if (i < 0) return;
  w.dead = true; w.terminate();
  R.workers.splice(i, 1);
  if (R.on) addWorker();
}
function makeWorkers() { while (R.workers.length < 2) addWorker(); }
function endWorkers() { R.workers.forEach(w => { w.dead = true; w.terminate(); }); R.workers = []; } // free their memory
function tuneWorkers() {
  const C = R.wc, now = performance.now(), secs = (now - C.t) / 1000;
  // watchdog: a decoder that hasn't answered in 8 s is stuck; replace it
  R.workers.slice().forEach(w => { if (w.busyAt && now - w.busyAt > 8000) replaceWorker(w); });
  if (secs < 1) return;
  const rate = (R.dec.useful - C.useful) / secs, skipped = C.cam ? C.skip / C.cam : 0;
  C.t = now; C.cam = C.skip = 0; C.useful = R.dec.useful;
  if (!R.dec.K || R.dec.blob || now - R.lastHit > 2000) { C.trial = null; return; } // nothing to judge by
  if (C.trial) { // judge the decoder added last time
    if (rate < C.trial * 1.08 && R.workers.length > 2) { R.workers.pop().terminate(); C.until = now + 30000; }
    C.trial = null;
    return;
  }
  if (skipped > 0.25 && R.workers.length < MAX_WORKERS && now > C.until) { C.trial = Math.max(rate, 0.01); addWorker(); }
}
// firstPacket: what was in the link that opened the page. again: the camera stopped or failed in the
// middle; what has already arrived is kept.
async function startRecv(firstPacket, again) {
  show('vRecv');
  $('rErr').hidden = true;
  soundCtx(); // while we still have the tap that opened the receiver (iOS needs it for sound)
  if (!again) { R.dec = new B.Decoder(); R.t0 = 0; R.early = []; }
  R.tuned = null; R.adaptSeq = 0; R.cap.clear(); R.idSess = null; DBG.idPrev = DBG.idMax = -1; DBG.lat = []; DBG.e2e = []; R.kind = ''; R.qrScale = 1; R.qrMiss = 0; R.qrMod = 0; R.unread = 0; R.turboRes = false; R.qrBox = null; R.qrBoxes = []; R.big = false; R.finished = false; R.listening = 0; R.win = null; R.lastHit = 0; R.lastFound = 0; R.foreign = 0; R.started = performance.now();
  setTitle(); setTip('Starting the camera');
  const token = R.token = (R.token || 0) + 1; // a new generation before any decoder is made for it
  if (firstPacket) {
    firstPacket.forEach(take);
    // A short message is complete in the link alone, and then there's no need for the camera: give
    // rq.wasm 3 seconds to load and unpack it before asking for one.
    if (R.early.length >= firstPacket[0].K) {
      setTip('Opening the message');
      await Promise.race([rqReady, new Promise(r => setTimeout(r, 3000))]);
    }
    if (token !== R.token || $('vRecv').hidden) return;
  }
  makeWorkers();
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return camError('<b>No camera here</b>This browser can\'t use a camera on this page. Open 7josh.com/beam in Safari or Chrome.', false);
  }
  try {
    R.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } }
    });
  } catch (err) {
    if (token !== R.token || $('vRecv').hidden) return;
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
    return camError(denied ? '<b>Camera blocked</b>Beam reads the code with your camera, and the picture never leaves this device. Set the camera to Allow in your browser\'s settings for this site, then try again.'
      : err && err.name === 'NotFoundError' ? '<b>No camera found</b>Open 7josh.com/beam on a phone, or plug in a camera and try again.'
      : '<b>Camera busy</b>Another app may be using it. Close that one, then try again.');
  }
  if (token !== R.token || $('vRecv').hidden || R.dec.blob) { R.stream.getTracks().forEach(t => t.stop()); R.stream = null; return; }
  const track = R.stream.getVideoTracks()[0];
  const facing = (track.getSettings && track.getSettings().facingMode) || '';
  $('cam').style.transform = !mobile && facing !== 'environment' ? 'scaleX(-1)' : '';
  try { await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (_) {}
  if (token !== R.token) return; // closed in the meantime
  const v = $('cam');
  v.srcObject = R.stream;
  try { await v.play(); } catch (_) {}
  if (token !== R.token) return;
  R.on = true;
  keepAwake(true);
  setDebug(DBG.on);
  soundCtx();
  clearInterval(R.reporter);
  // keep reporting for a while after the last listening packet, so an Auto sender hears "can't see it" too
  R.reporter = setInterval(() => { if (R.on && R.listening && performance.now() - R.listening < 20000) reportStatus(false); }, 1100);
  R.wc = { t: performance.now(), cam: 0, skip: 0, useful: R.dec.useful, trial: null, until: 0 };
  clearInterval(R.wtimer); R.wtimer = setInterval(tuneWorkers, 3000);
  pump();
}
function camError(text, retry = true) {
  $('rErrMsg').innerHTML = text;
  $('rRetry').hidden = !retry;
  $('rErr').hidden = false;
}
$('rRetry').addEventListener('click', () => { const e = R.early; stopRecv(); R.early = e; startRecv(null, true); });
$('rClose').addEventListener('click', home);

function stopRecv() {
  // new generation first, so any frame still in flight (a bitmap being made, a decode under way)
  // sees it's stale and is dropped, before its worker goes away
  R.on = false; R.token = (R.token || 0) + 1; R.early = [];
  clearInterval(R.reporter); clearInterval(DBG.timer); clearInterval(R.wtimer);
  endWorkers();
  if (R.stream) { R.stream.getTracks().forEach(t => t.stop()); R.stream = null; }
  $('cam').srcObject = null;
  keepAwake(false);
}

// Feed camera frames to whichever decoder worker is free.
// Getting the camera's pixels to a decoder is the most expensive step at 4K (on an iPhone 15: ~23 ms
// to cut the frame out, ~49 ms to read its pixels). Three ways: (a) ask the GPU for a bitmap of the
// frame, as before; (b) the same without color-space conversion, and without a resize when the size
// doesn't change; (c) hand the decoder the camera's own frame (a VideoFrame) and let it copy the
// planes straight out, with no GPU readback (only when the size doesn't change). Which is fastest
// depends on the browser, so the first frames take turns and the fastest stays.
const PV = { pick: null, ab: 'a', t: { a: [], b: [], c: [] }, note: '', noC: typeof VideoFrame !== 'function' };
function noFramePath(why) {
  PV.noC = true; PV.t.c = [];
  if (PV.pick === 'c') PV.pick = null;
  PV.note = 'c: ' + String(why).slice(0, 40);
}
function bitmapOpts(pv, crop, DW, DH) {
  const resize = { resizeWidth: DW, resizeHeight: DH, resizeQuality: 'medium' };
  if (pv === 'a') return resize;
  const o = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  return DW === crop.w && DH === crop.h ? o : Object.assign(o, resize);
}
function pixelPathSample(rec, T) {
  if (PV.pick || !rec.pv || !(T.pixels >= 0) || !rec.px) return;
  PV.t[rec.pv].push(((rec.bmp - rec.cap) + T.pixels) * 1e6 / rec.px); // ms per megapixel
  const need = 12, t = PV.t;
  if (t.a.length < need || t.b.length < need || (!PV.noC && t.c.length < need && (t.a.length < need * 4))) return;
  const med = x => x.length ? x.slice().sort((p, q) => p - q)[x.length >> 1] : Infinity;
  const m = { a: med(t.a), b: med(t.b), c: t.c.length >= need ? med(t.c) : Infinity };
  // the new ways have to be clearly faster to replace (a)
  PV.ab = m.b < m.a * 0.92 ? 'b' : 'a'; // (also used when (c) can't be: frames that need scaling)
  PV.pick = m.c < m[PV.ab] * 0.92 ? 'c' : PV.ab;
  PV.note = ['a', 'b', 'c'].filter(k => m[k] < Infinity).map(k => `${k} ${m[k].toFixed(1)}`).join(' · ') + ' ms/MP';
}
// (c): the camera frame itself, cropped. Its pixel rows must line up with the video as shown, or
// it's no use (some browsers keep the sensor's rotation as a separate flag): checked on each frame.
function videoFrameFor(v, crop) {
  const full = new VideoFrame(v, { timestamp: 0 });
  if (full.rotation || full.flip || full.displayWidth !== v.videoWidth || full.displayHeight !== v.videoHeight ||
      full.visibleRect.width !== v.videoWidth || full.visibleRect.height !== v.videoHeight) {
    full.close(); throw new Error('rotated frame');
  }
  if (!crop.x && !crop.y && crop.w === v.videoWidth && crop.h === v.videoHeight) return full;
  const f = new VideoFrame(full, { visibleRect: { x: crop.x, y: crop.y, width: crop.w, height: crop.h } });
  full.close();
  return f;
}
// Once QR codes are being read, decode only the part of the frame they're in (plus room for hand
// shake) instead of the whole box: fewer pixels to copy and search. A phone held upright filming a
// wide grid of codes was decoding ~40% sky. The crop covers every code read in the last 1.5 s, and
// every 8th frame is decoded whole, so codes outside it (not read yet, or moved) are still found.
// Back to the whole box as soon as reads stop.
function qrCrop(crop, seq) {
  const L = R.qrBoxes || (R.qrBoxes = []), now = performance.now();
  if (R.kind !== 'qr' || !L.length || now - L[L.length - 1].t > 700 || seq % 8 === 0) { R.qrBox = null; return crop; }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const b of L) { x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1); }
  const pad = Math.max(48, 0.12 * Math.max(x1 - x0, y1 - y0));
  // whole 64 px steps, so small wobbles don't change the frame size (and reallocate) every frame
  x0 = Math.max(crop.x, Math.floor((x0 - pad) / 64) * 64); y0 = Math.max(crop.y, Math.floor((y0 - pad) / 64) * 64);
  x1 = Math.min(crop.x + crop.w, Math.ceil((x1 + pad) / 64) * 64); y1 = Math.min(crop.y + crop.h, Math.ceil((y1 + pad) / 64) * 64);
  if (x1 - x0 < 64 || y1 - y0 < 64) { R.qrBox = null; return crop; }
  R.qrBox = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  return R.qrBox;
}
function qrBoxFrom(m, sent, now) { // remember where this frame's codes were, in camera pixels
  const c = sent.crop, k = sent.sc || 1, L = R.qrBoxes || (R.qrBoxes = []);
  L.push({ t: now, x0: c.x + m.box[0] / k, y0: c.y + m.box[1] / k, x1: c.x + m.box[2] / k, y1: c.y + m.box[3] / k });
  while (L.length && now - L[0].t > 1500) L.shift();
}
function pump() {
  if (!R.on) return;
  const v = $('cam');
  const next = () => {
    if (!R.on) return;
    if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(pump); else requestAnimationFrame(pump);
  };
  if (v.videoWidth) {
    DBG.cam++; R.wc.cam++;
    // every decoder is busy: the first one that's done picks this frame up, if it's still showing
    R.waiting = !grabFrame(v);
    if (R.waiting) { DBG.noWorker++; R.wc.skip++; }
  }
  next();
}
// Hand the frame that's showing to a free decoder. False if there is none.
function grabFrame(v) {
  const w = R.workers.find(x => x.idle);
  if (!w) return false;
  const c0 = qrCrop(cropRect(v), R.seq + 1);
  // even numbers: a camera frame's color planes are half size, so crops of it start and end on even pixels
  const cx = Math.max(0, Math.round(c0.x) & ~1), cy = Math.max(0, Math.round(c0.y) & ~1);
  const crop = { x: cx, y: cy, w: Math.max(2, Math.min(v.videoWidth - cx, Math.round(c0.w)) & ~1), h: Math.max(2, Math.min(v.videoHeight - cy, Math.round(c0.h)) & ~1) };
  // How many pixels to decode. Color codes: full camera resolution, up to 2880 px on the long side
  // (3840 once a Ludicrous code is seen: its decoding time hardly depends on pixels, and scaling it
  // down measurably loses tiles). QR codes: only as many pixels as the code needs (see qrScale).
  const cap = R.big ? 3840 : 2880;
  const sc = Math.min(1, cap / Math.max(crop.w, crop.h)) * (R.kind === 'qr' ? R.qrScale : 1);
  const DW = Math.round(crop.w * sc), DH = Math.round(crop.h * sc);
  w.idle = false; w.busyAt = performance.now();
  DBG.crop = DW + '×' + DH;
  const seq = ++R.seq, token = R.token, tCap = performance.now();
  // Which way to get the pixels (see PV): (c) only when nothing needs scaling; while testing, frames
  // take turns between the ways.
  const ways = PV.noC || DW !== crop.w || DH !== crop.h ? ['a', 'b'] : ['a', 'b', 'c'];
  let pv = PV.pick ? (ways.includes(PV.pick) ? PV.pick : PV.ab) : ways[seq % ways.length];
  if (pv === 'c') {
    let f = null;
    try { f = videoFrameFor(v, crop); } catch (err) { noFramePath(err && err.message || err); pv = 'a'; }
    if (f) {
      R.cap.set(seq, { cap: tCap, bmp: performance.now(), sc, crop, pv, px: DW * DH });
      try { w.postMessage({ seq, w: DW, h: DH, frame: f, ds: qrDownscale() }, [f]); }
      catch (err) { f.close(); R.cap.delete(seq); noFramePath(err && err.message || err); w.idle = true; w.busyAt = 0; }
      return true;
    }
  }
  // Bitmap: crop + scale on the GPU, hand the bitmap to the worker; the page never touches the pixels.
  if (w.offscreen && !R.noBitmap && window.createImageBitmap) {
    createImageBitmap(v, crop.x, crop.y, crop.w, crop.h, bitmapOpts(pv, crop, DW, DH))
      .then(bmp => {
        // The receiver stopped or restarted, or this decoder was replaced, while the bitmap was made:
        // drop it. (And never touch the decoder: it isn't part of the current receiver.)
        if (!R.on || token !== R.token || w.dead || w.gen !== R.token) { bmp.close(); DBG.stale++; return; }
        R.cap.set(seq, { cap: tCap, bmp: performance.now(), sc, crop, pv, px: DW * DH });
        w.postMessage({ seq, w: DW, h: DH, bitmap: bmp, ds: qrDownscale() }, [bmp]);
      })
      .catch(() => {
        if (token !== R.token || w.dead) { DBG.stale++; return; }
        w.idle = true; w.busyAt = 0;
        if (pv === 'b') { PV.pick = PV.ab = 'a'; PV.note = 'b failed'; return; } // this browser won't take those options
        DBG.bmpFail++; R.noBitmap = true;
      });
    return true;
  }
  const g = R.grab;
  if (g.width !== DW || g.height !== DH) { g.width = DW; g.height = DH; }
  const ctx = g.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(v, crop.x, crop.y, crop.w, crop.h, 0, 0, DW, DH);
  const img = ctx.getImageData(0, 0, DW, DH);
  R.cap.set(seq, { cap: tCap, bmp: performance.now(), sc, crop });
  w.postMessage({ seq, w: DW, h: DH, buf: img.data.buffer, ds: qrDownscale() }, [img.data.buffer]);
  return true;
}
// The part of the camera image under the on-screen box (video is object-fit: contain), plus a margin.
function cropRect(v) {
  const vr = v.getBoundingClientRect(), ar = $('aim').getBoundingClientRect();
  const vw = v.videoWidth, vh = v.videoHeight;
  const k = Math.min(vr.width / vw, vr.height / vh);
  const ox = (vr.width - vw * k) / 2, oy = (vr.height - vh * k) / 2;
  const pad = Math.max(ar.width, ar.height) * 0.08; // a little slack for sloppy aiming
  let w = Math.min((ar.width + pad * 2) / k, vw), h = Math.min((ar.height + pad * 2) / k, vh);
  let x = (ar.left - pad - vr.left - ox) / k, y = (ar.top - pad - vr.top - oy) / k;
  x = Math.max(0, Math.min(vw - w, x)); y = Math.max(0, Math.min(vh - h, y));
  return { x, y, w, h };
}
// QR frames: the reader's time grows with pixels (~73 ms at 2880 px wide vs ~17 ms at 1280, measured),
// and it reads just as well at ~4 px per module (measured on simulated 4K frames: same reads, ~25% less
// time per frame). So once a QR is read, scale frames to ~4 px per module, but only when that saves at
// least a fifth (near full size, resampling costs more reads than it saves). If a few frames in a row
// then come back empty, go back to full size to find the code again.
// Whether the QR reader should also try each frame at smaller sizes. That only helps with big
// modules; while we're reading QR codes at ~4.5 px a module it's wasted work, and a lot of it on
// frames of several codes (the reader keeps looking for more codes: measured ~40% of its time,
// with the same codes read).
function qrDownscale() { return !(R.kind === 'qr' && R.qrMod > 0 && R.qrMod < 9 && performance.now() - (R.qrSeen || 0) < 1500); }
function adaptScale(m) {
  if (m.packets) { R.kind = 'color'; R.qrScale = 1; R.qrMod = 0; if (m.tx === 14) R.big = true; return; }
  if (m.text && m.modPx > 0 && B.parse(m.text)) {
    R.kind = 'qr'; R.qrMiss = 0; R.qrSeen = performance.now();
    const s = R.qrScale * 4.5 / m.modPx, was = R.qrScale; // 4.5 px a module: margin over the ~3.7 where six-code frames start failing (measured)
    R.qrScale = s > 0.8 ? 1 : Math.max(0.25, s);
    R.qrMod = m.modPx * R.qrScale / was; // module size in the frames sent from now on
  } else if (R.kind === 'qr' && R.qrScale < 1 && ++R.qrMiss >= 4) { R.qrScale = 1; R.qrMiss = 0; R.qrMod = 0; }
}
function onDecoded(w, m) {
  w.idle = true;
  if (R.waiting && R.on) { R.waiting = false; R.wc.skip--; DBG.noWorker--; grabFrame($('cam')); }
  if (m.warm) { w.offscreen = !!m.offscreen; return; }
  if (m.bitmapFailed) { R.noBitmap = true; DBG.bmpFail++; R.cap.delete(m.seq); return; }
  if (m.frameFailed) { noFramePath(m.frameFailed); R.cap.delete(m.seq); return; }
  if (!R.on) return;
  const sent = R.cap.get(m.seq), scUsed = sent && sent.sc || 1; // how much this frame was scaled down
  if (sent && m.T) pixelPathSample(sent, m.T);
  stageTimes(m);
  R.frames = (R.frames || 0) + 1; R.good = (R.good || 0) + (m.good || 0); R.tiles = (R.tiles || 0) + (m.tiles || 0);
  DBG.frames++; DBG.ms += m.ms || 0; DBG.good += m.good || 0; DBG.tiles += m.tiles || 0;
  if (m.ms) { DBG.lat.push(m.ms); if (DBG.lat.length > 90) DBG.lat.shift(); }
  if (m.packets) { DBG.code = (m.levels === 4 ? '64-color ' : '8-color ') + m.layout + (m.packets.length ? '' : ' (unread)'); DBG.ldpc = (m.ldpc || DBG.ldpc) + (m.wide ? ' · wide sampling' : ''); DBG.seen = performance.now(); }
  else if (m.text && B.parse(m.text)) { DBG.code = (m.texts && m.texts.length > 1 ? m.texts.length + ' QR codes' : 'QR'); DBG.seen = performance.now(); }
  else if (m.far) { DBG.code = 'color code, too far'; DBG.seen = performance.now(); }
  const W = R.win || (R.win = { t: performance.now(), good: 0, tiles: 0, found: 0, qrOk: 0, frames: 0, color: 0, miss: 0 });
  W.frames++;
  if (m.packets) { W.good += m.good || 0; W.tiles += m.tiles || 0; W.color++; }
  else if (m.turboSeen || (m.text && /7JOSH\.COM\/B$/i.test(m.text))) W.miss++; // saw a color frame, couldn't read it
  else if (m.found) { W.found++; if (m.text && B.parse(m.text)) W.qrOk++; }
  window.beamFrames = R.frames + ' ' + R.good + '/' + R.tiles + (m.ldpc ? ' ' + m.ldpc : ''); // frames and tiles read, for testing
  const now = performance.now();
  if (m.found) R.lastFound = now;
  // frames finish out of order across decoders: their packets all count, but only a newer frame
  // than the last one used may steer the frame size
  if (m.seq > (R.adaptSeq || 0)) { R.adaptSeq = m.seq; adaptScale(m); }
  if (m.packets) {
    if (m.levels) tuneCamera(m.levels === 2 && R.turboRes ? 4 : m.levels);
    // Turbo found but unread for a while at 1080p: go to 4K and stay there. Phone cameras blur color
    // far more than brightness, over a few pixels (chroma subsampling and color noise reduction); at
    // 4K each cell spans twice the pixels. In simulation, color blur that stops Turbo completely at
    // 1080p (0 packets) still let 4K read 91% of it.
    if (m.packets.length) R.unread = 0;
    else if (m.levels === 2 && R.tuned === 'fps' && !R.turboRes && ++R.unread >= 15 && performance.now() - (R.tunedAt || 0) > 1500) { R.turboRes = true; tuneCamera(4); }
    for (const buf of m.packets) { const pk = B.parseBytes(new Uint8Array(buf)); if (pk) take(pk); }
    // a widescreen frame read with the phone upright: suggest turning it (every few seconds at most)
    if (m.tx && m.tx !== m.ty && innerHeight > innerWidth && performance.now() - (R.sidewaysTip || 0) > 4000) { R.sidewaysTip = performance.now(); setTip('Turn your phone sideways for full speed'); }
    if (!m.packets.length) setTip('Hold steady');
  } else if (m.text) {
    let any = false;
    let n = 0;
    (m.texts || [m.text]).forEach(t => { const pks = B.parse(t); if (pks) { any = true; n++; pks.forEach(take); } });
    // A frame of several codes where only some read, with small modules: closer would read them all.
    // (The most codes seen in one frame lately tells how many there are.)
    const now2 = performance.now();
    if (now2 - (R.qrMaxAt || 0) > 4000) R.qrMax = 0;
    if (n >= (R.qrMax || 0)) { R.qrMax = n; R.qrMaxAt = now2; }
    if (any && m.box && sent && sent.crop) qrBoxFrom(m, sent, now2);
    const camMod = m.modPx > 0 ? m.modPx / scUsed : 0; // module size in the camera's own pixels
    if (any && R.qrMax >= 4 && n < R.qrMax && camMod > 0 && camMod < 3.8) setTip('Move a little closer to read every code');
    if (any && n >= 4) qrCamera(camMod);
    if (!any && !/7JOSH\.COM\/B$/i.test(m.text) && ++R.foreign > 3 && !R.dec.K) setTip('That\'s a different QR code. Point at a Beam code.');
  } else if (m.far) setTip('Move closer so the code fills the square');
  else if (m.turboSeen) setTip('Hold steady');
  if (!R.dec.K) {
    if (B.otherVersion) setTip('The sending page is a different version of Beam. Reload both pages.');
    else if (now - R.started > 2500) setTip(now - R.lastFound < 1500 ? 'Hold steady, almost reading it' : 'Fit the whole code inside the square');
  } else if (now - R.lastHit > 2500) {
    setTip(now - R.lastFound < 1500 ? 'Hold steady' : 'Lost the code. Point back at the screen');
  }
}
function take(pk) {
  if (R.finished) return; // the rest of a frame's packets after the file is complete
  if (pk.listening) {
    R.listening = performance.now(); R.sess = pk.session;
    // which of the sender's packets got through (its ids count up), for the report to an Auto sender
    if (R.idSess !== pk.session) { R.idSess = pk.session; R.idPrev = null; R.ids = new Set(); R.idMax = -1; R.idMin = Infinity; }
    R.ids.add(pk.id); if (pk.id > R.idMax) R.idMax = pk.id; if (pk.id < R.idMin) R.idMin = pk.id;
  }
  if (DBG.on) { DBG.ids.add(pk.id); if (pk.id > DBG.idMax) DBG.idMax = pk.id; }
  if (pk.v === 3 && !B.hasRQ()) { if (R.early.length < 4000) R.early.push(pk); unpackEarly(); return; } // (4,000 packets: 1.2 MB)
  feed(pk);
}
// RaptorQ packets need rq.wasm. The ones that arrive before it has loaded (from the link that opened
// the page, or from a quick camera) wait in R.early instead of being lost. If it couldn't be loaded,
// it's asked for again every 2 seconds.
async function unpackEarly() {
  if (R.unpacking) return;
  R.unpacking = true;
  while (R.early.length && !await B.loadRQ('/beam/rq.wasm')) await new Promise(r => setTimeout(r, 2000));
  R.unpacking = false;
  const L = R.early; R.early = [];
  L.forEach(feed);
}
function feed(pk) {
  if (R.finished) return;
  const before = R.dec.useful;
  const r = R.dec.push(pk);
  const now = performance.now();
  if (r === 'switched') { R.t0 = now; }
  if (!R.t0) R.t0 = now;
  if (R.dec.useful > before || r === 'done') {
    R.lastHit = now;
    const aim = $('aim'); aim.classList.add('hit', 'lock'); clearTimeout(take.t); take.t = setTimeout(() => aim.classList.remove('hit'), 120);
    setTip('Got it. Hold steady');
  }
  setTitle();
  if (r === 'done') finish();
}
function setTip(t) { // runs for every frame: writes only what's new, and leaves each tip up long enough to read
  R.tip = t;
  const el = $('rTip'), wait = 700 - (performance.now() - (R.tipAt || 0));
  if (R.tipT || el.textContent === t) return;
  const put = () => { R.tipT = 0; if (el.textContent !== R.tip) { el.textContent = R.tip; R.tipAt = performance.now(); $('vRecv').classList.toggle('lost', /^(Lost|That's a different)/.test(R.tip)); } };
  if (wait <= 0) put(); else R.tipT = setTimeout(put, wait);
}

/* ---------- debug readout: tap the bottom panel three times (or open /beam/#debug) ---------- */
const DBG = { on: false, cam: 0, noWorker: 0, bmpFail: 0, stale: 0, frames: 0, ms: 0, good: 0, tiles: 0, code: '', seen: 0, ldpc: '', crop: '', t: 0, timer: 0, lat: [], e2e: [], ids: new Set(), idMax: -1, idPrev: -1, st: null };
function stageReset() { DBG.st = { n: 0, bitmap: 0, toWorker: 0, pixels: 0, color: 0, qr: 0, back: 0, ldpcCpu: 0, nCpu: 0 }; }
stageReset();
// Where the time goes for each frame, from the moment the page grabs it to its result arriving back.
// The worker reports absolute times (its timeOrigin + now), so both clocks line up.
function stageTimes(m) {
  const rec = R.cap.get(m.seq);
  R.cap.delete(m.seq);
  if (R.cap.size > 300) R.cap.clear(); // frames whose decoder was replaced never come back
  if (!rec || !m.T) return;
  const now = performance.now(), T = m.T, S = DBG.st, o = performance.timeOrigin;
  DBG.e2e.push(now - rec.cap); if (DBG.e2e.length > 90) DBG.e2e.shift();
  S.n++;
  S.bitmap += rec.bmp - rec.cap;
  S.toWorker += Math.max(0, T.recv - o - rec.bmp);
  S.pixels += T.pixels || 0; S.color += T.color || 0; S.qr += T.qr || 0;
  S.back += Math.max(0, now - (T.done - o));
  if (T.ldpcCpu) { S.ldpcCpu += T.ldpcCpu; S.nCpu++; }
}
try { DBG.on = localStorage.getItem('beamDebug') === '1'; } catch (_) {}
function setDebug(on) {
  DBG.on = on;
  try { localStorage.setItem('beamDebug', on ? '1' : '0'); } catch (_) {}
  $('dbg').hidden = !on; $('dbgSave').hidden = !on;
  clearInterval(DBG.timer);
  if (on) { DBG.t = performance.now(); DBG.timer = setInterval(drawDebug, 500); drawDebug(); }
}
(() => {
  let taps = [];
  $('vRecv').querySelector('.sheet').addEventListener('click', () => {
    const now = performance.now();
    taps = taps.filter(t => now - t < 700); taps.push(now);
    if (taps.length >= 3) { taps = []; setDebug(!DBG.on); }
  });
})();
// Debug: save a few full-resolution camera frames (the part under the aim box, exactly what the decoder
// is given before any scaling), with the readout, so a failing setup can be reproduced and fixed offline.
$('dbgSave').addEventListener('click', async e => {
  e.stopPropagation();
  const v = $('cam'), b = $('dbgSave');
  if (!R.on || !v.videoWidth) return;
  b.disabled = true;
  const files = [], crop = cropRect(v), c = document.createElement('canvas');
  c.width = Math.round(crop.w); c.height = Math.round(crop.h);
  const x = c.getContext('2d');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  for (let i = 0; i < 4; i++) {
    b.textContent = `Saving ${i + 1}/4…`;
    x.drawImage(v, crop.x, crop.y, crop.w, crop.h, 0, 0, c.width, c.height);
    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    if (blob) files.push(new File([blob], `beam-frame-${stamp}-${i + 1}.png`, { type: 'image/png' }));
    await new Promise(res => setTimeout(res, 120)); // a few different frames, not the same one
  }
  const tr = R.stream && R.stream.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {};
  const info = [$('dbg').textContent, '', `video ${v.videoWidth}x${v.videoHeight}, crop x${Math.round(crop.x)} y${Math.round(crop.y)} ${c.width}x${c.height}`,
    `settings ${JSON.stringify(st)}`, navigator.userAgent].join('\n');
  files.push(new File([info], `beam-frame-${stamp}-info.txt`, { type: 'text/plain' }));
  b.textContent = 'Save camera frames'; b.disabled = false;
  try {
    if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title: 'Beam camera frames' }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  files.forEach(f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
});
function drawDebug() {
  if (!DBG.on || !R.on) return;
  const now = performance.now(), secs = Math.max(0.2, (now - DBG.t) / 1000);
  const tr = R.stream && R.stream.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {};
  const d = R.dec, el = R.t0 ? (now - R.t0) / 1000 : 0;
  const pctOf = a => { const s = a.slice().sort((x, y) => x - y); return f => s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(s.length * f))]) : '-'; };
  const pct = pctOf(DBG.lat), pe = pctOf(DBG.e2e), S = DBG.st, avg = (v, n) => n ? (v / n).toFixed(1) : '-';
  const skip = k => DBG.cam ? Math.round(100 * DBG[k] / DBG.cam) + '%' : '0%';
  // share of the sender's packets (ids count up) since the last refresh that actually arrived
  let got = 0; DBG.ids.forEach(id => { if (id > DBG.idPrev) got++; });
  const deliv = DBG.idPrev >= 0 && DBG.idMax > DBG.idPrev ? Math.round(100 * Math.min(1, got / (DBG.idMax - DBG.idPrev))) + '%' : '-';
  if (DBG.idMax >= 0) DBG.idPrev = DBG.idMax; DBG.ids.clear();
  const lines = [
    `camera   ${st.width || '?'}×${st.height || '?'} @ ${st.frameRate ? Math.round(st.frameRate) : '?'} fps${R.tuned ? ' (asked for ' + R.tuned + ')' : ''}`,
    `crop     ${DBG.crop || '-'}${R.qrBox ? ' (cropped to the codes)' : ''} · pixel path ${PV.pick || 'testing'}${PV.note ? ' (' + PV.note + ')' : ''}`,
    `frames   ${(DBG.cam / secs).toFixed(0)}/s in · ${(DBG.frames / secs).toFixed(1)}/s read`,
    `skipped  ${skip('noWorker')} no free decoder · ${skip('bmpFail')} bitmap failed · ${skip('stale')} after stop`,
    `decode   ${DBG.frames ? Math.round(DBG.ms / DBG.frames) : '-'} ms/frame (p50 ${pct(0.5)}, p95 ${pct(0.95)}) · ${R.workers.length} workers`,
    `total    capture→result p50 ${pe(0.5)}, p95 ${pe(0.95)} ms`,
    `stages   bitmap ${avg(S.bitmap, S.n)} · to worker ${avg(S.toWorker, S.n)} · pixels ${avg(S.pixels, S.n)} · color ${avg(S.color, S.n)} · qr ${avg(S.qr, S.n)} · back ${avg(S.back, S.n)} ms`,
    `ldpc ms  ${avg(S.ldpcCpu, S.nCpu)}/frame`,
    `code     ${now - DBG.seen < 1500 ? DBG.code : 'none'}`,
    `tiles    ${DBG.tiles ? Math.round(100 * DBG.good / DBG.tiles) + '% (' + DBG.good + '/' + DBG.tiles + ')' : '-'}`,
    `ldpc     ${DBG.ldpc || '-'}`,
    `packets  ${d.K ? d.useful + ' / ' + d.K + ' needed' : '-'} · ${deliv} of sent arriving`,
    `speed    ${el > 1 && d.K ? fmtBytes(Math.round(d.useful * d.S / el)) + '/s' : '-'}`,
    `auto     ${R.listening && now - R.listening < 3000 ? 'sender listening, chirping' : 'off'}`
  ];
  $('dbg').textContent = lines.join('\n');
  // per-window numbers start over each time
  DBG.t = now; DBG.cam = DBG.noWorker = DBG.bmpFail = DBG.stale = DBG.frames = DBG.ms = DBG.good = DBG.tiles = 0; stageReset();
}
// Sound back-channel: when the sender is in Auto (its packets say it's listening), tell it how we're
// doing about once a second with a short, very high chirp.
function soundCtx() {
  if (!R.actx) {
    // iPhones mute web audio with the silent switch unless the page says it's playback
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
    try { R.actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { R.actx = null; }
  }
  if (R.actx && R.actx.state === 'suspended') R.actx.resume().catch(() => {});
  return R.actx;
}
$('vRecv').addEventListener('pointerdown', soundCtx);
function reportStatus(done) {
  const ctx = soundCtx();
  if (!ctx || ctx.state !== 'running' || !R.listening) return;
  const w = R.win || {};
  let y = 0, st = BeamSound.STATUS.searching;
  if (w.color || w.miss || w.found) st = BeamSound.STATUS.reading;
  // What we report: the share of everything the sender sent since the last report that actually got
  // through. Packet ids count up, so that's ids received / ids sent. Unlike the share of tiles read,
  // it also counts the frames this phone was too slow to look at, so the sender can tell when a
  // faster mode only means more frames dropped.
  if (R.ids && R.ids.size) {
    const from = R.idPrev != null ? R.idPrev : R.idMin - 1;
    let got = 0; R.ids.forEach(id => { if (id > from) got++; });
    y = R.idMax > from ? Math.min(1, got / (R.idMax - from)) : 0;
    R.idPrev = Math.max(from, R.idMax); R.ids.clear();
  }
  if (done) st = BeamSound.STATUS.done;
  BeamSound.play(ctx, { status: st, yield: Math.round(y * BeamSound.YMAX), session: R.sess }, 0.3);
  R.win = null;
}
// Each color mode wants something different from the camera: 8-color Turbo flashes at 60 fps and
// wants frame rate; the 64-color modes want resolution. (The several-QR modes are left alone: in
// simulation Giga read every packet at 1080p 60 fps, a little more than at 4K 30 for twice the work.) Once we know which one we're looking at,
// ask the camera for it (once per kind; if the phone says no, nothing changes).
// Several QR codes a frame (Mega, Giga, Tera): choose the camera mode by module size. Modules big
// enough at 1080p (4.2+ px there): 1080p at 60 fps, twice the frames and fewer half-and-half
// blends (in simulation Giga at 30 fps was read in full by a 60 fps camera, about half by a 30 fps
// one, and 4K cost twice the decoding for no gain). Too small at 1080p (under 3.8 px): 4K.
function qrCamera(camMod) {
  if (!R.stream || !(camMod > 0)) return;
  const track = R.stream.getVideoTracks()[0], st = track.getSettings ? track.getSettings() : {};
  const short = Math.min(st.width || 0, st.height || 0);
  if (!short) return;
  const at1080 = camMod * 1080 / short;
  if ((st.frameRate || 30) < 50 && at1080 >= 4.2) tuneCamera(2);
  else if (short < 2000 && at1080 < 3.8) tuneCamera(4);
}
async function tuneCamera(levels) {
  const want = levels === 2 ? 'fps' : 'res';
  if (!R.stream || R.tuned === want) return;
  R.tuned = want; R.tunedAt = performance.now();
  const track = R.stream.getVideoTracks()[0], st = track.getSettings ? track.getSettings() : {};
  try {
    if (want === 'fps' && (st.frameRate || 30) < 50) {
      await track.applyConstraints({ width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 60 } });
    } else if (want === 'res' && Math.min(st.width || 0, st.height || 0) < 2000) {
      await track.applyConstraints({ width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } });
    }
  } catch (_) {}
}
function setTitle() { // runs for every packet: the numbers change three times a second at most
  const d = R.dec, now = performance.now();
  if (!d.K) {
    $('rTitle').textContent = 'Looking for a code'; $('rPct').textContent = ''; $('rBar').style.width = '0'; $('rMeta').textContent = '';
    $('rProg').removeAttribute('aria-valuenow'); $('aim').classList.remove('lock'); R.saidAt = 0; R.arrived = []; return;
  }
  if (now - (R.saidAt || 0) < 330 && !d.blob) return;
  R.saidAt = now;
  const p = d.progress(), pct = Math.floor(p * 100);
  $('rPct').textContent = pct + '%'; $('rBar').style.width = (p * 100).toFixed(1) + '%'; $('rProg').setAttribute('aria-valuenow', pct);
  $('rTitle').textContent = `${fmtBytes(Math.round(d.L * p))} of ${fmtBytes(d.L)}`;
  // how fast: over the last 4 seconds, so it follows a change of speed or of aim
  const L = R.arrived || (R.arrived = []);
  if (L.length && d.useful < L[0].n) L.length = 0; // (another transfer took over)
  L.push({ t: now, n: d.useful });
  while (L.length > 2 && now - L[0].t > 4000) L.shift();
  const secs = (now - L[0].t) / 1000, rate = secs > 0.9 ? (d.useful - L[0].n) * d.S / secs : 0;
  const left = rate ? Math.max(0, d.K * 1.04 - d.useful) * d.S / rate : 0;
  $('rMeta').innerHTML = rate ? `<span>${fmtBytes(Math.round(rate))}/s</span><span>${fmtTime(left)} left</span>` : '';
}

let lastUrl = null;
async function finish() {
  if (R.finished) return;
  R.finished = true;
  const b = R.dec.blob, secs = (performance.now() - R.t0) / 1000;
  // tell an Auto sender we're done (three times, in case one gets lost)
  if (R.listening && performance.now() - R.listening < 5000) [0, 650, 1300].forEach(t => setTimeout(() => reportStatus(true), t)); // each message is 0.5 s
  stopRecv();
  if (navigator.vibrate) navigator.vibrate(30);
  let data = b.data;
  if (b.zstd) {
    try { data = fzstd.decompress(data); }
    catch (_) { show('vRecv'); return camError('<b>Couldn\'t unpack it</b>All of the file arrived, but it won\'t open up again. Try sending it once more.', false); }
  } else if (b.deflated) {
    try { data = await unsqueeze(data); }
    catch (_) { show('vRecv'); return camError('<b>Couldn\'t unpack it</b>This browser is too old to unpack the file. Update it, or try Chrome.', false); }
  }
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  const view = $('dView'), acts = $('dActs');
  view.innerHTML = ''; acts.innerHTML = '';
  $('dMeta').textContent = `${fmtBytes(data.length)} in ${fmtTime(secs)}`;
  if (b.kind === 1) {
    const text = new TextDecoder().decode(data);
    $('dName').textContent = 'A message';
    const pre = document.createElement('pre'); pre.textContent = text; view.append(pre);
    const copy = button('Copy', true, async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch (_) { copy.textContent = 'Select the text above'; }
    });
    acts.append(copy);
    const url = /^https?:\/\/\S+$/i.test(text.trim()) ? text.trim() : null;
    if (url) { const a = document.createElement('a'); a.className = 'btn'; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open link'; acts.append(a); }
  } else {
    const name = b.name || 'beamed-file';
    $('dName').textContent = name;
    const blob = new Blob([data], { type: b.type || 'application/octet-stream' });
    lastUrl = URL.createObjectURL(blob);
    if (/^image\//.test(b.type)) { const img = new Image(); img.alt = name; img.src = lastUrl; view.append(img); }
    const a = document.createElement('a'); a.className = 'btn pri'; a.href = lastUrl; a.download = name; a.textContent = 'Save'; acts.append(a);
    try {
      const file = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        acts.append(button('Share', false, () => navigator.share({ files: [file] }).catch(() => {})));
      }
    } catch (_) {}
  }
  show('vDone');
}
function button(label, pri, fn) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (pri ? ' pri' : ''); b.textContent = label; b.addEventListener('click', fn); return b;
}
$('again').addEventListener('click', () => startRecv());

document.addEventListener('visibilitychange', () => {
  // Sender: stop drawing while the tab is hidden (nobody can see the code). The encoder keeps its
  // place; on return the schedule starts fresh from now, so there's never a backlog of frames.
  if (document.visibilityState !== 'visible') {
    if (S.enc && S.raf) { cancelAnimationFrame(S.raf); S.raf = 0; S.paused = true; }
    return;
  }
  if (S.enc && S.paused) { S.paused = false; S.due = 0; S.prevT = 0; cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(loop); }
  if (S.enc || R.on) keepAwake(true);
  if (R.on && R.stream && R.stream.getVideoTracks().every(t => t.readyState === 'ended')) { stopRecv(); startRecv(null, true); }
});
