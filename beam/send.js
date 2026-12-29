/* Beam page, part 3 of 6: sending. Picking a file, showing the codes on time, and Auto mode.
   The parts are plain scripts, loaded in this order, and share their top-level names. */
'use strict';

/* ---------- send ---------- */
const drop = $('drop'), fileIn = $('file');
fileIn.addEventListener('change', () => { if (fileIn.files[0]) sendFile(fileIn.files[0]); fileIn.value = ''; });
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, () => drop.classList.remove('over')));
drop.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) sendFile(f); });
// dropping anywhere on the home or pick screen works too
addEventListener('dragover', e => { if (!$('vHome').hidden || !$('vPick').hidden) e.preventDefault(); });
addEventListener('drop', e => {
  if ($('vHome').hidden && $('vPick').hidden) return;
  e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) sendFile(f);
});
$('textToggle').addEventListener('click', () => { $('textBox').hidden = !$('textBox').hidden; if (!$('textBox').hidden) $('text').focus(); });
$('sendText').addEventListener('click', () => sendText($('text').value));
$('text').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sendText($('text').value); });
addEventListener('paste', e => {
  if ($('vPick').hidden && $('vHome').hidden) return;
  if (document.activeElement === $('text')) return;
  const f = e.clipboardData.files && e.clipboardData.files[0];
  if (f) { e.preventDefault(); sendFile(f); return; }
  const t = e.clipboardData.getData('text');
  if (t) { e.preventDefault(); sendText(t); }
});

async function sendFile(f) {
  show('vPick');
  if (f.size > MAX_BYTES) { say(`That file is ${fmtBytes(f.size)}. Beam can send up to ${fmtBytes(MAX_BYTES).replace('.0 ', ' ')}.`); return; }
  if (f.size === 0) { say('That file is empty.'); return; }
  const bytes = new Uint8Array(await f.arrayBuffer());
  await startBeam({ kind: 0, name: f.name || 'file', type: f.type || '' }, bytes);
  offerSmallerPhoto(f, S.blob);
}
// Photos: offer a smaller copy (blastQR's idea of shrinking images before sending). A 12-megapixel
// phone photo of 3-5 MB is usually 0.5-1 MB as a 2560 px JPEG, so it arrives several times faster.
// Only offered, never automatic: the copy loses resolution and metadata.
async function offerSmallerPhoto(f, blob) {
  $('shrink').hidden = true;
  if (!/^image\/(jpeg|png|heic|heif|webp|avif|bmp|tiff)$/i.test(f.type || '') || f.size < 300 * 1024) return;
  const small = await shrinkPhoto(f);
  if (!small || small.length > f.size * 0.7 || S.blob !== blob) return; // not worth it, or already sending something else
  const b = $('shrink');
  b.innerHTML = `Smaller photo <b>${fmtBytes(small.length)}</b>`;
  b.hidden = false;
  b.onclick = () => {
    b.hidden = true;
    const name = (f.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg';
    startBeam({ kind: 0, name, type: 'image/jpeg' }, small); // a new transfer: the phone switches over to it
  };
}
async function shrinkPhoto(f) {
  try {
    const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
    const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); // transparent PNGs: white, not black
    x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
    const out = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    return out ? new Uint8Array(await out.arrayBuffer()) : null;
  } catch (_) { return null; } // a format this browser can't open (HEIC outside Safari, say)
}
function sendText(t) {
  t = (t || '').trim();
  if (!t) { say('Type something first.'); return; }
  const bytes = new TextEncoder().encode(t);
  if (bytes.length > MAX_BYTES) { say('That text is too long to beam.'); return; }
  startBeam({ kind: 1, name: 'Text', type: 'text/plain' }, bytes);
}

// Speeds. The first three are standard QR codes any phone camera can read; Turbo and Max are
// Beam's own color code (turbo.js): 3 bits a cell, many self-checking tiles a frame.
const MODES = {
  normal:    { fps: 12, code: CODES.std },
  ultra:     { fps: 24, code: CODES.dense, hint: 'Twice the data of Normal in every code. <b>Hold the phone close, so the code fills the square.</b>' },
  // Six ordinary black-and-white QR codes a frame: the same kind of code every phone reads reliably,
  // just more of them. (Animated multi-QR is what the fastest phone-tested transfers use.)
  mega:      { fps: 24, code: CODES.mid, grid: [3, 2], hint: 'Six codes at once. <b>Hold the phone sideways, so all six are in the box.</b>' },
  giga:      { fps: 24, code: CODES.dense, grid: [3, 2], hint: 'Six denser codes at once. <b>Phone sideways, close enough that all six fill the box, and hold it steady.</b>' },
  // Auto only: Giga at 30 frames a second, for phones filming at 60 (it gets all of it there in
  // simulation; a 30 fps camera gets about half, so Auto tries it and keeps it only if it's faster)
  giga30:    { fps: 30, code: CODES.dense, grid: [3, 2], label: 'Giga 30' },
  // Auto only: Giga at 60 frames a second, for phones filming at 60 that can decode that fast
  giga60:    { fps: 60, code: CODES.dense, grid: [3, 2], label: 'Giga 60' },
  tera:      { fps: 24, code: CODES.dense, grid: [4, 2], hint: 'Eight dense codes at once. <b>Needs a phone that films in 4K. Hold it sideways and very steady, with all eight filling the box.</b>' },
  // Six big QR codes (version 37: 8 packets each, the most data per module of any size): 44% more
  // modules a frame than Tera, in a 3:2 shape that fits laptop screens and turns to fit phones in Fill.
  peta:      { fps: 24, code: CODES.big, grid: [3, 2], hint: 'Six big codes, the most that black and white can carry. <b>Needs a phone that films in 4K. Tap Fill, then hold the phone sideways and very steady.</b>' },
  turbo:     { fps: 60, tiles: [10, 6], levels: 2, hint: 'Eight colors, 60 frames a second. <b>Hold the phone sideways, fill the box and hold steady.</b> The small code in the corner opens the receiver.' },
  hyper:     { fps: 30, tiles: [10, 6], levels: 4, hint: '64 colors. Twice the data of Turbo in a frame, at half the frames. <b>Phone sideways, close enough to fill the box.</b> Newer phones do best.' },
  ludicrous: { fps: 30, tiles: [14, 8], levels: 4, hint: '64 colors in a finer pattern, the fastest there is. <b>Needs a recent phone with a sharp camera, held sideways and very steady.</b> If it stalls, use Hyper.' }
};
if (window.Turbo) Turbo.useQR(qrcode);
const S = { enc: null, blob: null, mode: MODES.normal, id: 0, last: 0, frameMs: 16.7, due: 0, shown: 0, raf: 0, small: document.createElement("canvas"), img: null, size: 0, fill: false, rot: false };
function lay(mode) { return Turbo.layout(mode.tiles[0], mode.tiles[1], mode.levels); }
// One encoder for the whole transfer: every mode speaks the same 299-byte unit, so switching modes keeps going.
function encoderFor() { return new B.Encoder(S.blob, B.UNIT_S); }
// RaptorQ (rq.wasm): load it right away; senders wait for it briefly, receivers read both codes.
const rqReady = B.loadRQ('/beam/rq.wasm');
// The speed a new transfer starts with: the one picked in this visit, otherwise Auto. Auto listens
// for the phone, so it only starts by itself where the browser already allows the microphone. Beam
// never asks for the microphone unless someone taps Auto; until then it's Normal, which every phone reads.
let picked = null; // the speed last tapped in this visit, or null
async function micAllowed() {
  try { return (await navigator.permissions.query({ name: 'microphone' })).state === 'granted'; } catch (_) { return false; }
}
function markSpeed(name) { $('speed').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x.dataset.mode === name)); }
async function startBeam(meta, bytes) {
  const fresh = !S.enc, auto = (!picked || picked === 'auto') && await micAllowed(); // (a smaller copy of a photo carries on at the speed that's running)
  if (bytes.length > 2 << 20) say(`Packing ${meta.name}`, 'busy');
  const z = await squeeze(bytes);
  say('');
  S.blob = B.packBlob({ kind: meta.kind, name: meta.name, type: meta.type, size: bytes.length, deflated: !!(z && z.deflated), zstd: !!(z && z.zstd) }, z ? z.data : bytes);
  await Promise.race([rqReady, new Promise(r => setTimeout(r, 3000))]); // without it: the older LT code
  if (S.enc && S.enc.close) S.enc.close(); // (sending a new copy over a transfer in progress)
  S.enc = encoderFor();
  S.enc.listening = A.on;
  S.started = performance.now();
  S.id = 0; S.last = 0; S.due = 0; S.shown = 0;
  $('bName').textContent = meta.kind === 1 ? 'Text' : meta.name;
  if (fresh) {
    const name = picked && picked !== 'auto' ? picked : 'normal';
    S.mode = MODES[name]; markSpeed(auto ? 'auto' : name);
    $('bhint').innerHTML = S.mode.hint || HINT;
  }
  show('vBeam');
  if (fresh && auto) startAuto();
  updateMeta(bytes.length);
  // A big file on the default Normal mode would take minutes: point at the faster modes.
  if (S.mode === MODES.normal && !A.on && S.enc.K / perFrame() / S.mode.fps > 45)
    $('bhint').innerHTML = `On your phone, <b>open the camera, point it here and tap the link.</b><span class="more"> Normal is slow for a file this big. Mega sends ${Math.round(modeRate(MODES.mega) / modeRate(MODES.normal))} times as much.</span>`;
  layout();
  keepAwake(true);
  cancelAnimationFrame(S.raf);
  S.raf = requestAnimationFrame(loop);
}
function qrPerFrame(mode) { return qrUnits(mode.code) * (mode.grid ? mode.grid[0] * mode.grid[1] : 1); }
function perFrame() { return S.mode.tiles ? lay(S.mode).PER_FRAME * lay(S.mode).UNITS : qrPerFrame(S.mode); }
function updateMeta(size) {
  if (!S.enc) return;
  if (size != null) S.size = size;
  const frames = Math.ceil(S.enc.K * (S.enc.rq ? 1.002 : OVERHEAD) / perFrame());
  const secs = frames / S.mode.fps;
  $('bMeta').innerHTML = [['Size', fmtBytes(S.size)], ['Speed', perSec(S.mode)], ['Frames', frames.toLocaleString('en')], ['Takes about', fmtTime(secs)]].map(([k, v]) => `<span><i>${k}</i>${v}</span>`).join('');
}
// Frames change on screen refreshes, but on a schedule that averages the mode's frame rate exactly
// on any display: 60 fps on a 144 Hz screen alternates 2 and 3 refreshes (rounding to a whole
// number of refreshes would give 72 fps there, too fast for a 60 fps camera, and 45 fps at 90 Hz).
function loop(t) {
  if (document.hidden) { S.raf = 0; S.paused = true; return; } // (visibilitychange restarts it)
  S.raf = requestAnimationFrame(loop);
  if (S.prevT) S.frameMs = S.frameMs * 0.95 + Math.min(50, t - S.prevT) * 0.05;
  S.prevT = t;
  const gap = 1000 / S.mode.fps;
  // due within half a refresh: show it on this one
  if (S.due && t < S.due - S.frameMs / 2) return;
  // after a stall (tab hidden, slow frame), start the schedule again from now rather than catching up
  S.due = S.due && t - S.due < gap ? S.due + gap : t + gap;
  S.shown = (S.shown || 0) + 1;
  const cv = $('qr'), ctx = cv.getContext('2d');
  let NW, NH;
  if (S.mode.tiles) {
    const Ly = lay(S.mode);
    NW = Ly.NX; NH = Ly.NY;
    if (S.small.width !== NW || S.small.height !== NH) { S.small.width = NW; S.small.height = NH; S.img = null; }
    const sctx = S.small.getContext('2d');
    if (!S.img) S.img = sctx.createImageData(NW, NH);
    const units = [];
    for (let i = 0; i < Ly.PER_FRAME * Ly.UNITS; i++) units.push(S.enc.packet(S.id++));
    Ly.render(S.img, units, qrcode);
    sctx.putImageData(S.img, 0, 0);
  } else if (S.mode.grid) {
    const n = qrUnits(S.mode.code), g = S.mode.grid, qs = [];
    for (let k = 0; k < g[0] * g[1]; k++) { qs.push(qrFor(S.enc.textUnits(S.id, n), S.mode.code, S.shown + k)); S.id += n; }
    [NW, NH] = paintGrid(qs, S.small, g[0], g[1]);
  } else {
    const n = qrUnits(S.mode.code);
    NW = NH = paint(qrFor(S.enc.textUnits(S.id, n), S.mode.code, S.shown), S.small);
    S.id += n;
  }
  ctx.imageSmoothingEnabled = false;
  if (S.rot) { // turned 90° clockwise
    ctx.setTransform(0, 1, -1, 0, cv.width, 0);
    ctx.drawImage(S.small, 0, 0, NW, NH, 0, 0, cv.height, cv.width);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  } else ctx.drawImage(S.small, 0, 0, NW, NH, 0, 0, cv.width, cv.height);
}
function codeSize() {
  if (S.mode.tiles) { const Ly = lay(S.mode); return [Ly.NX, Ly.NY]; }
  const n = S.mode.code.v * 4 + 17 + 8, g = S.mode.grid || [1, 1];
  return [n * g[0], n * g[1]];
}
// Size the code as big as the screen allows, with every module a whole number of device pixels.
// (Using the leftover room with fractional modules was tried: for the same size in the camera's view,
// uneven or soft-edged modules read worse in simulation: Tera 183 codes vs 151 nearest / 166 smoothed.)
// In Fill, a wide code on a tall screen (or the other way) is drawn turned 90° when that gives bigger
// modules: Giga on a phone held upright goes from 2 to 4 device pixels a module. The receiver reads
// it either way (QR codes at any angle, the color codes by their corner marks).
function layout() {
  if ($('vBeam').hidden) return;
  if (window.roomForCode) roomForCode(...codeSize()); // (ui.js) the controls beside the code only take what it can spare
  const box = $('qrbox').getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  const [NW, NH] = codeSize();
  const bw = (box.width - 4) * dpr, bh = (box.height - 4) * dpr;
  const fit = (w, h) => Math.max(1, Math.floor(Math.min(bw / w, bh / h)));
  S.rot = S.fill && NW !== NH && fit(NH, NW) > fit(NW, NH);
  const W = S.rot ? NH : NW, H = S.rot ? NW : NH, mod = fit(W, H);
  const cv = $('qr');
  cv.width = mod * W; cv.height = mod * H;
  cv.style.width = (mod * W / dpr) + 'px'; cv.style.height = (mod * H / dpr) + 'px';
  S.due = 0;
}
addEventListener('resize', layout);
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && S.fill) setFill(false); // Esc left the browser's fullscreen
  else setTimeout(layout, 60);
});
const HINT = $('bhint').innerHTML;
function setMode(mode) {
  const old = S.mode;
  S.mode = mode;
  // same packets in every mode, so the transfer just carries on in the new mode
  if (mode !== old) layout();
  updateMeta();
}
$('speed').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  picked = b.dataset.mode;
  markSpeed(picked);
  if (picked === 'auto') { startAuto(); return; }
  stopAuto();
  setMode(MODES[picked]);
  $('bhint').innerHTML = S.mode.hint || HINT;
});

/* ---------- Auto: the phone reports back by sound; climb to the fastest mode it can keep up with ---------- */
// Rungs by camera: Giga 30 and 60 want a 60 fps camera, Tera and Peta want 4K. Auto keeps a faster
// rung only when it measures more data arriving, so the order between them matters little.
const LADDER = ['normal', 'ultra', 'mega', 'giga', 'giga30', 'giga60', 'tera', 'peta', 'turbo', 'hyper', 'ludicrous'];
const A = { on: false, run: 0, idx: 0, good: 0, bad: 0, search: 0, switchedAt: 0, blocked: {}, heard: 0, got: {}, probe: null, n: 0 };
// packets a second each mode sends
function modeRate(mode) { return mode.tiles ? lay(mode).PER_FRAME * lay(mode).UNITS * mode.fps : qrPerFrame(mode) * mode.fps; }
function autoHint(extra) {
  const name = LADDER[A.idx];
  $('bhint').innerHTML = `<b>Auto, now on ${MODES[name].label || name[0].toUpperCase() + name.slice(1)}.</b> ${extra}`;
}
async function startAuto() {
  if (A.on) return;
  const run = ++A.run; // stopped, or stopped and started again, while the microphone was opening: this one is over
  // Normal until the phone is heard: every phone can read it
  A.on = true; A.idx = 0; A.good = A.bad = A.search = A.n = 0; A.blocked = {}; A.got = {}; A.probe = null; A.heard = 0; A.switchedAt = performance.now();
  setMode(MODES[LADDER[A.idx]]);
  if (S.enc) S.enc.listening = true;
  autoHint('Allow the microphone if your browser asks, turn your phone\'s volume up and point it here.');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (!A.on || run !== A.run) { stream.getTracks().forEach(t => t.stop()); return; }
    A.stream = stream;
    A.ctx = new AudioContext();
    const src = A.ctx.createMediaStreamSource(A.stream);
    A.listener = new BeamSound.Listener(A.ctx.sampleRate, onPhoneStatus);
    if (A.ctx.audioWorklet) {
      await A.ctx.audioWorklet.addModule('/beam/mic.js');
      if (!A.on || run !== A.run) return;
      A.node = new AudioWorkletNode(A.ctx, 'beam-mic');
      A.node.port.onmessage = e => A.listener.push(e.data);
    } else { // older browsers
      A.node = A.ctx.createScriptProcessor(2048, 1, 1);
      A.node.onaudioprocess = e => A.listener.push(e.inputBuffer.getChannelData(0));
    }
    const mute = A.ctx.createGain(); mute.gain.value = 0;
    src.connect(A.node); A.node.connect(mute); mute.connect(A.ctx.destination);
    // Until we've heard the phone, step down every 6 s: if it can't read this mode at all it never sees
    // that we're listening. Every phone can read Normal, so contact always happens.
    A.timer = setInterval(() => {
      if (!A.on || A.heard || !S.enc) return;
      autoHint('Waiting to hear your phone. Turn its volume up and point it here.');
      if (performance.now() - A.switchedAt > 6000) autoStep(-1);
    }, 1000);
  } catch (_) { // refused, or there is none
    if (run !== A.run) return;
    stopAuto();
    picked = null; markSpeed('normal'); setMode(MODES.normal);
    $('bhint').innerHTML = 'No microphone, so this stays on Normal. That works with any phone. <b>For more speed, pick one yourself.</b>';
  }
}
function stopAuto() {
  if (!A.on) return;
  A.on = false;
  if (S.enc) S.enc.listening = false;
  clearInterval(A.timer);
  try { A.node && A.node.disconnect(); } catch (_) {}
  if (A.stream) A.stream.getTracks().forEach(t => t.stop());
  if (A.ctx) A.ctx.close().catch(() => {});
  A.stream = A.ctx = A.node = null;
}
function autoStep(dir) {
  let i = A.idx + dir;
  const now = performance.now();
  while (i >= 0 && i < LADDER.length && (A.blocked[LADDER[i]] || 0) > now) i += dir;
  if (i < 0 || i >= LADDER.length || i === A.idx) return;
  // stepping up is a trial: it has to beat what we measured where we came from
  A.probe = dir > 0 ? { from: A.idx, fromGot: A.got[LADDER[A.idx]] || 0 } : null;
  A.idx = i; A.good = A.bad = A.search = A.n = 0; A.switchedAt = now;
  A.got[LADDER[i]] = 0;
  setMode(MODES[LADDER[i]]);
}
function onPhoneStatus(m) {
  if (!A.on || !S.enc || m.session !== S.enc.session) return; // someone else's phone (full 16-bit session id)
  const now = performance.now();
  A.heard = now;
  if (m.status === BeamSound.STATUS.done) return delivered();
  if (now - A.switchedAt < 1500) return; // give the phone a moment with the new mode
  if (m.status === BeamSound.STATUS.searching) {
    A.good = A.bad = 0;
    autoHint('Your phone can\'t see the code. Point it at the screen.');
    if (++A.search >= 3) { A.search = 0; autoStep(-1); }
    return;
  }
  A.search = 0;
  // y: share of what we sent that the phone actually got. Times this mode's rate = real throughput.
  const y = m.yield / BeamSound.YMAX, name = LADDER[A.idx], rate = modeRate(MODES[name]);
  const got = y * rate;
  A.n++;
  A.got[name] = A.n === 1 ? got : A.got[name] * 0.6 + got * 0.4; // smoothed packets/s delivered
  autoHint(`Your phone is getting ${Math.round(y * 100)}% of it, ${fmtBytes(Math.round(A.got[name] * B.UNIT_S))}/s.`);
  // A trial of a faster mode: after a few reports, keep it only if it really delivers more than the
  // mode we came from; otherwise go back and leave it alone for a while (no flip-flopping).
  if (A.probe && A.n >= 3) {
    const p = A.probe;
    A.probe = null;
    if (A.got[name] < p.fromGot * 1.1) { A.blocked[name] = now + 45000; autoStep(-1); return; }
  }
  // Try the next mode up whenever this one is going decently. Not only when it's near-perfect: a phone
  // whose camera runs at 30 fps can never get more than half of Turbo's 60, yet may do better in
  // Hyper. The trial above decides whether it stays.
  if (y >= 0.45) { A.bad = 0; if (++A.good >= 2 && !A.probe) autoStep(+1); }
  else {
    // Step down only when the slower mode would deliver more even if the phone got all of it.
    // (A phone getting a fifth of Turbo still receives several times more than all of Ultra.)
    const lower = A.idx > 0 ? MODES[LADDER[A.idx - 1]] : null;
    A.good = 0;
    if (lower && A.got[name] < modeRate(lower) * 0.9) {
      if (++A.bad >= 2 || y === 0) { A.blocked[name] = now + 30000; autoStep(-1); }
    } else A.bad = 0;
  }
}
function delivered() {
  const secs = S.started ? (performance.now() - S.started) / 1000 : 0;
  stopBeam();
  show('vPick');
  say('Your phone has it' + (secs ? `, ${fmtTime(secs)} after you started` : '') + '.', 'good');
}
// Fill: hide everything but the code and make it as big as the screen allows. Also asks the browser
// for fullscreen where it can (computers, Android); iPhones can't, but the code still gets the room.
function setFill(on) {
  if (S.fill === on) return;
  S.fill = on;
  $('vBeam').classList.toggle('fill', on);
  clearTimeout(S.tipT);
  $('fillTip').classList.toggle('on', on);
  if (on) {
    S.tipT = setTimeout(() => $('fillTip').classList.remove('on'), 1800);
    const el = $('vBeam');
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  layout();
}
$('fs').addEventListener('click', () => setFill(true));
$('qrbox').addEventListener('click', () => { if (S.fill) setFill(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && S.fill) setFill(false); });
$('stop').addEventListener('click', () => { stopBeam(); show('vPick'); });
function stopBeam() {
  stopAuto();
  $('shrink').hidden = true;
  if (!picked || picked === 'auto') S.mode = MODES.normal; // the next transfer picks again (startBeam); a speed someone tapped stays
  cancelAnimationFrame(S.raf); S.raf = 0; S.paused = false;
  if (S.enc && S.enc.close) S.enc.close(); // RaptorQ keeps its blocks in rq.wasm memory
  S.enc = null; S.blob = null;
  setFill(false);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  keepAwake(false);
}
