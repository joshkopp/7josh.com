/* a camera and the two models that find people in it. everything here happens on the device the camera is on.
   movenet looks at the whole picture a few times a second and says roughly where everybody is. then each person gets their own close-up, everybody else greyed out,
   and mediapipe follows their joints in it. on its own mediapipe misses most people who aren't close and facing it */
import { PICK } from './geo.js';
const CPU = new URLSearchParams(location.search).has('cpu'); // for checking, or for a graphics chip that misbehaves
const HERE = new URL('./pose/', import.meta.url).href, SIDE = 320;
let fileset = null;
const legs = async (kind, device, n = 1) => { const V = await import('./pose/vision_bundle.mjs'); fileset ||= await V.FilesetResolver.forVisionTasks(HERE.replace(/\/$/, '')); return V.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: `${HERE}pose_landmarker_${kind}.task`, delegate: device }, runningMode: 'VIDEO', numPoses: n, minPoseDetectionConfidence: n > 1 ? .4 : .2, minPosePresenceConfidence: .5, minTrackingConfidence: .5 }); };
const U = navigator.userAgent, touchMac = /Macintosh/.test(U) && navigator.maxTouchPoints > 1; export const phone = /iPhone|iPad|Android/.test(U) || touchMac, device = () => /iPhone/.test(U) ? 'iPhone' : /iPad/.test(U) || touchMac ? 'iPad' : /Android/.test(U) ? 'Phone' : 'Laptop';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const iou = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w <= 0 || h <= 0) return 0; const i = w * h; return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i); };

const area = b => Math.max(1, (b[2] - b[0]) * (b[3] - b[1]));

class Finder {
  async load() { const tf = this.tf = await import('./pose/tf.mjs'); if (!await tf.setBackend('webgl')) throw new Error('no webgl'); await tf.ready(); this.m = await tf.loadGraphModel(HERE + 'movenet-multipose.json'); this.c = canvas(256, 256); this.x = this.c.getContext('2d', { willReadFrequently: false }); await this.find(this.c, 256, 256); }
  /* part: 0 the whole picture, 1 2 3 one end, the other end, the middle, bigger */
  async find(src, w, h, part = 0) {
    const q0 = Math.min(w, h), cut = part && Math.max(w, h) / q0 > 1.15, cw = cut ? q0 : w, ch = cut ? q0 : h, at = part === 2 ? 1 : part === 3 ? .5 : 0, cx = cut ? (w - cw) * at : 0, cy = cut ? (h - ch) * at : 0, tf = this.tf, s = 256 / Math.max(cw, ch), ox = (256 - cw * s) / 2 - cx * s, oy = (256 - ch * s) / 2 - cy * s, x = this.x; x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.drawImage(src, cx, cy, cw, ch, ox + cx * s, oy + cy * s, cw * s, ch * s); const i = tf.tidy(() => tf.expandDims(tf.cast(tf.fromPixels(this.c), 'int32'), 0)), o = this.m.execute(i); let d; try { d = await o.data(); } finally { tf.dispose([i, o]); }
    const out = []; for (let n = 0; n < 6; n++) { const q = n * 56, sc = d[q + 55]; if (sc < .07) continue; const X = v => (v * 256 - ox) / s, Y = v => (v * 256 - oy) / s; let b = [X(d[q + 52]), Y(d[q + 51]), X(d[q + 54]), Y(d[q + 53])], good = 0, k = [1e9, 1e9, -1e9, -1e9]; for (let j = 0; j < 17; j++) if (d[q + j * 3 + 2] > .2) { good++; const a = X(d[q + j * 3 + 1]), c = Y(d[q + j * 3]); k = [Math.min(k[0], a), Math.min(k[1], c), Math.max(k[2], a), Math.max(k[3], c)]; } if (good < 4) continue; b = [Math.min(b[0], k[0]), Math.min(b[1], k[1]), Math.max(b[2], k[2]), Math.max(b[3], k[3])]; const H = b[3] - b[1]; b = [Math.max(0, b[0] - H * .03), Math.max(0, b[1] - H * .05), Math.min(w, b[2] + H * .03), Math.min(h, b[3] + H * .03)]; if (b[3] - b[1] < h * .09) continue; if (cut && (b[0] < cx + 3 && cx > 0 || b[2] > cx + cw - 3 && cx + cw < w || b[1] < cy + 3 && cy > 0 || b[3] > cy + ch - 3 && cy + ch < h)) continue; /* sliced in two by our own crop */ if (!out.some(e => iou(e.b, b) > .72)) out.push({ b, s: sc }); } return out;
  }
}

/* one person's close-up */
class Slot {
  constructor(det) { this.det = det; this.c = canvas(SIDE, SIDE); this.x = this.c.getContext('2d'); this.box = null; this.n = 0; }
  take(b, t) { this.box = b.slice(); this.born = t; this.miss = 0; this.found = t; this.last = null; this.good = 0; }
  drop() { this.box = null; this.last = null; }
  run(src, w, h, ts) {
    const b = this.box, H = b[3] - b[1], W = b[2] - b[0], s = Math.max(H, W) * 1.22, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, x0 = cx - s / 2, y0 = cy - s / 2, k = SIDE / s, x = this.x, m = [Math.max(0, b[0] - H * .05), Math.max(0, b[1] - H * .05), Math.min(w, b[2] + H * .05), Math.min(h, b[3] + H * .05)];
    x.fillStyle = '#727272'; x.fillRect(0, 0, SIDE, SIDE); const mw = m[2] - m[0], mh = m[3] - m[1]; if (mw < 8 || mh < 16) { this.miss++; return null; } x.drawImage(src, m[0], m[1], mw, mh, (m[0] - x0) * k, (m[1] - y0) * k, mw * k, mh * k);
    this.n = Math.max(this.n + 1, ts); const r = this.det.detectForVideo(this.c, this.n), l = r.landmarks[0], g = r.worldLandmarks[0]; if (!l) { r.close?.(); this.miss++; this.last = null; return null; }
    const o = l.map(p => [x0 + p.x * s, y0 + p.y * s, p.visibility ?? 1]), q = { px: o, w: g.map(p => [p.x, p.y, p.z]) }; r.close?.(); let a = [1e9, 1e9, -1e9, -1e9], n = 0; for (const j of PICK) if (o[j][2] > .4) { n++; a = [Math.min(a[0], o[j][0]), Math.min(a[1], o[j][1]), Math.max(a[2], o[j][0]), Math.max(a[3], o[j][1])]; } if (n < 6) { this.miss++; this.last = null; return null; }
    /* squashed to nothing inside its own close-up: that's the model guessing */
    const ah = a[3] - a[1], tall = ah * 1.2; if (Math.max(ah, a[2] - a[0]) < Math.max(H, W) * .42) { this.miss++; this.last = null; return null; } this.miss = 0; this.good++; const nb = [Math.max(-w * .05, a[0] - tall * .07), Math.max(-h * .05, a[1] - tall * .13), Math.min(w * 1.05, a[2] + tall * .07), Math.min(h * 1.05, a[3] + tall * .04)], e = .5; this.box = b.map((v, i) => v + (nb[i] - v) * e); this.tight = nb; return this.last = q;
  }
}

/* the two together. feed it pictures, get people */
export class People {
  constructor(o = {}) { Object.assign(this, { max: 4, kind: CPU ? 'lite' : 'full', device: CPU ? 'CPU' : 'GPU', slots: [], t: 0, every: .18 }, o); }
  async load(say) {
    say?.('Loading the detector'); const one = async () => { try { return await legs(this.kind, this.device); } catch (e) { if (this.device === 'CPU') throw e; this.device = 'CPU'; this.kind = 'lite'; return legs(this.kind, 'CPU'); } };
    const f = new Finder(), ok = f.load().then(() => { this.f = f; }).catch(e => { this.why = e; }); this.slots.push(new Slot(await one())); await ok; if (!this.f) { /* no movenet here, so let mediapipe do its own finding */ this.solo = await legs(this.kind, this.device, 4); return; }
this.one = one;
  }
  /* always keep one close-up spare, and no more: each one is a whole detector in memory */
  spare() { if (this.making || this.dead || !this.one || this.slots.length >= this.max || this.slots.some(s => !s.box)) return; this.making = this.one().then(d => { if (this.dead) d.close(); else this.slots.push(new Slot(d)); }).catch(e => { this.why = e; this.max = this.slots.length; }).finally(() => { this.making = null; }); }
  empty() { for (const s of this.slots) s.drop(); }
  /* where everybody roughly is. runs alongside, never holds a frame up */
  async seek(src, w, h, t) {
    const n = this.go = (this.go || 0) + 1, L = await this.f.find(src, w, h, n % 2 ? 0 : [3, 1, 2][(n >> 1) % 3]); if (this.dead) return; const S = this.slots.filter(s => s.box), left = new Set(L), P = []; for (const s of S) for (const d of L) { const v = iou(s.tight || s.box, d.b); if (v > .22) P.push([v, s, d]); } P.sort((a, b) => b[0] - a[0]); const done = new Set();
    for (const [v, s, d] of P) if (!done.has(s) && left.has(d)) { done.add(s); left.delete(d); s.found = t; s.odd = v < .45 ? (s.odd || 0) + 1 : 0; /* a close-up can creep in on a hand or a face. if there's a much bigger body right there, start over on it */ if (s.miss || s.odd > 3 || (v < .6 && area(d.b) > 1.8 * area(s.tight || s.box))) { s.box = d.b.slice(); s.odd = 0; } }
    for (const s of S) if (!done.has(s) && t - s.found > 1.5) s.drop(); for (const d of [...left].sort((a, b) => b.s - a.s)) { if (d.s < .1) continue; const s = this.slots.find(s => !s.box); if (!s) break; s.take(d.b, t); } this.spare();
  }
  look(src, w, h, ms) {
    const t = ms / 1000; if (this.solo) { this.n = Math.max((this.n || 0) + 1, Math.round(ms)); const r = this.solo.detectForVideo(src, this.n), o = r.landmarks.map((l, i) => ({ px: l.map(p => [p.x * w, p.y * h, p.visibility ?? 1]), w: r.worldLandmarks[i].map(p => [p.x, p.y, p.z]) })); r.close?.(); return o; }
    if (!this.busy && t - this.t >= this.every) { this.t = t; this.busy = true; this.job = this.seek(src, w, h, t).catch(e => { this.why = e; }).finally(() => { this.busy = false; }); }
    const out = []; for (const s of this.slots) { if (!s.box) continue; const q = s.run(src, w, h, Math.round(ms)); if (s.miss > 7) { s.drop(); continue; } if (q) out.push([s, q]); }
    /* two close-ups that drifted onto one person */
    for (let i = 0; i < out.length; i++) for (let k = 0; k < i; k++) { const a = out[i], b = out[k]; if (!a || !b) continue; if (iou(a[0].tight, b[0].tight) > .6 && near(a[1].px, b[1].px) < .12) { const z = a[0].born > b[0].born ? i : k; out[z][0].drop(); out[z] = null; if (z === i) break; } }
    return out.filter(Boolean).filter(o => o[0].good > 1).map(o => o[1]);
  }
  async lighter() { if (this.kind === 'lite') return; this.kind = 'lite'; for (const s of this.slots) { const d = await legs('lite', this.device); s.det.close(); s.det = d; } }
  close() { this.dead = true; for (const s of this.slots) s.det.close(); this.solo?.close(); }
}
const near = (a, b) => { let e = 0, n = 0, y0 = 1e9, y1 = -1e9; for (const j of [11, 12, 23, 24, 25, 26, 27, 28]) { e += Math.hypot(a[j][0] - b[j][0], a[j][1] - b[j][1]); n++; y0 = Math.min(y0, a[j][1]); y1 = Math.max(y1, a[j][1]); } return e / n / Math.max(1, y1 - y0); };

export class Eye {
  /* on: frame({t, w, h, p}), say(text), end() */
  constructor(video, on) { Object.assign(this, { video, on, ms: 0, fps: 0, at: 0 }); }
  async open(facing) {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' }); this.stop(); this.facing = facing;
    const want = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }; if (facing) want.facingMode = facing; this.stream = await navigator.mediaDevices.getUserMedia({ video: want, audio: false }); const v = this.video; v.srcObject = this.stream; v.muted = true; v.playsInline = true; await v.play(); const tr = this.stream.getVideoTracks()[0]; this.mirror = facing ? facing === 'user' : tr.getSettings?.().facingMode !== 'environment'; this.front = facing ? facing === 'user' : tr.getSettings?.().facingMode !== 'environment'; tr.onended = () => this.on.end?.(); this.dead = false; if (!this.who) { const w = new People({ max: 4 }); await w.load(this.on.say); this.who = w; this.on.say?.(''); } this.who.empty(); if (this.dead) return; this.loop(); this.awake();
  }
  async awake() { try { this.lock = await navigator.wakeLock?.request('screen'); } catch (e) { } this.vis ||= () => { if (document.visibilityState === 'visible' && !this.dead) this.awake(); }; document.removeEventListener('visibilitychange', this.vis); document.addEventListener('visibilitychange', this.vis); }
  loop() { const v = this.video, id = this.run = (this.run || 0) + 1; if (v.requestVideoFrameCallback) { const f = (_, m) => { if (this.run !== id || this.dead) return; v.requestVideoFrameCallback(f); this.look(m.captureTime || m.presentationTime || performance.now()); }; v.requestVideoFrameCallback(f); } else { const f = () => { if (this.run !== id || this.dead) return; requestAnimationFrame(f); if (v.currentTime !== this.ct) { this.ct = v.currentTime; this.look(performance.now()); } }; f(); } }
  look(t) {
    const v = this.video, w = v.videoWidth, h = v.videoHeight; if (!w || !this.who) return; const a = performance.now(); if (a - this.at < 28) return; let r; try { r = this.who.look(v, w, h, a); this.bad = 0; } catch (e) { if (++this.bad > 8) this.on.say?.('The detector stopped. Reload this page.'); return; }
    const b = performance.now(), L = Math.max(w, h), p = r.map(q => { const o = []; for (const k of PICK) { const u = q.px[k], m = q.w[k]; o.push(+((u[0] - w / 2) / L).toFixed(4), +((u[1] - h / 2) / L).toFixed(4), +u[2].toFixed(2), +m[0].toFixed(3), +m[1].toFixed(3), +m[2].toFixed(3)); } return o; });
    if (this.at) this.fps += (1000 / (a - this.at) - this.fps) * .1; this.at = a; if (r.length) { const each = (b - a) / r.length; this.ms += (each - this.ms) * (this.ms ? .08 : 1); this.count = (this.count || 0) + 1; if (this.count === 60 && this.ms > 34) { this.ms = 0; this.who.lighter().catch(() => { }); } } this.on.frame({ t: (t > a || a - t > 400 ? a - 50 : t) / 1000, /* some browsers stamp frames with a different clock */ w, h, p });
  }
  stop() { this.dead = true; this.run = (this.run || 0) + 1; this.stream?.getTracks().forEach(t => { t.onended = null; t.stop(); }); this.stream = null; this.lock?.release?.().catch(() => { }); this.lock = null; }
}
export const why = e => ({ NotAllowedError: 'This page isn\u2019t allowed to use the camera. Allow it in your browser\u2019s site settings, then try again.', NotFoundError: 'No camera was found on this device.', NotReadableError: 'Another app is using the camera. Close it, then try again.', NoCamera: 'This browser won\u2019t share its camera. On a phone, open the link in Safari or Chrome.' }[e?.name] || 'The camera wouldn\u2019t start. Reload and try again.');

/* which way is up in the picture, and is somebody holding the phone? from the phone's own sensors, if it has them and we're allowed */
export class Tilt {
  constructor() { this.m = 0; this.on = false; }
  async ask() { try { const a = window.DeviceOrientationEvent?.requestPermission, b = window.DeviceMotionEvent?.requestPermission, r = await Promise.all([a ? DeviceOrientationEvent.requestPermission() : 'granted', b ? DeviceMotionEvent.requestPermission() : 'granted']); if (r.some(x => x !== 'granted')) return; } catch (e) { return; }
    if (this.on) return; this.on = true; addEventListener('deviceorientation', e => { if (e.beta != null && e.gamma != null && phone) { this.b = e.beta * Math.PI / 180; this.c = e.gamma * Math.PI / 180; } }); addEventListener('devicemotion', e => { const r = e.rotationRate, a = e.acceleration; if (!r || r.alpha == null) return; this.has = true; const hit = Math.hypot(r.alpha, r.beta, r.gamma) > 14 || (a && a.x != null && Math.hypot(a.x, a.y, a.z) > .9); this.m = Math.max(0, Math.min(1.6, this.m + (hit ? .1 : -.045))); if (this.m >= 1) this.moving = true; else if (this.m <= 0) this.moving = false; }); }
  up(front) { if (this.b == null) return null; const u = [-Math.cos(this.b) * Math.sin(this.c), Math.sin(this.b), Math.cos(this.b) * Math.cos(this.c)], q = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180, across = u[0] * Math.cos(q) - u[1] * Math.sin(q), along = u[0] * Math.sin(q) + u[1] * Math.cos(q); return [front ? -across : across, -along, front ? u[2] : -u[2]].map(v => +v.toFixed(3)); }
}
