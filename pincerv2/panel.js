// The instruments beside the picture: how far off they are, which way red can go, and how the first Pincer is doing meanwhile.
import { dot, unit, cross, clamp, TAU, WAYS } from './geom.js';
import { HUE, BONE, font } from './hud.js';
const DIM = 'rgba(190,205,225,', RGB = [[110, 168, 255], [63, 220, 166], [255, 90, 69]];
const fit = (c) => { const k = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, W = Math.round(w * k), H = Math.round(h * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };
const put = (g, s, x, y, px, c = BONE, align = 'left', bold = false) => { g.font = font(px, bold); g.textAlign = align; g.fillStyle = c; g.fillText(s, x, y); };

// ---------------- how far off is each of them? ----------------
// Far on the left, a catch on the right. In between is the line where trapping stops and reading starts
const FAR = 400, TAG = 3, along = (d) => clamp(Math.log(FAR / Math.max(d, TAG)) / Math.log(FAR / TAG), 0, 1);
export function track(c, s) { // s: { d: [A's, B's], phase, words, read: where that line is, in meters }
  const [g, w, h] = fit(c); if (w < 40) return; const L = 1, R = w - 1, x = (d) => L + (R - L) * along(d), y = h / 2 + 2, m = x(s.read), now = s.phase === 'tell' ? 1 : s.phase === 'trap' ? 0 : -1;
  [[L, m - 1.5], [m + 1.5, R]].forEach(([a, b], i) => { g.fillStyle = now === i ? 'rgba(238,242,244,.92)' : DIM + '.22)'; g.fillRect(a, y - 1.5, b - a, 3); });
  put(g, s.words[0], L, 13, 14, now === 0 ? BONE : DIM + '.66)', 'left', now === 0); put(g, s.words[1], m + 1.5, 13, 14, now === 1 ? BONE : DIM + '.66)', 'left', now === 1);
  for (const d of [200, 100, s.read, s.read > 40 ? 20 : 15, s.read > 40 ? 10 : 8]) { g.fillStyle = DIM + '.5)'; g.fillRect(x(d) - 0.5, y + 4, 1, 5); put(g, String(d), x(d), h - 2, 12, DIM + '.72)', 'center'); } put(g, '3 m', R, h - 2, 12, DIM + '.72)', 'right');
  s.d.forEach((d, i) => { if (d === null) return; const X = clamp(x(d), 9, w - 9); g.beginPath(); g.moveTo(X, y); g.lineTo(X - 8, y + (i ? 15 : -15)); g.lineTo(X + 8, y + (i ? 15 : -15)); g.closePath(); g.fillStyle = HUE[i]; g.strokeStyle = '#0b1220'; g.lineWidth = 3; g.stroke(); g.fill(); });
}

// ---------------- which way can it go? ----------------
// Red's own view, all the way round: the middle is straight on, the rim is straight back
const NN = 72, px = typeof document !== 'undefined' ? document.createElement('canvas') : null; let img = null;
export function dial(c, s) { // s: { v, trap: the bubble or null, a: how much of it to show, read: { ways, futures, lean, g } or null, b: how much of that, from: [A, B] seen from red }. In read, all but the ways may be missing
  const [g, w, h] = fit(c); if (Math.min(w, h) < 40) return; const R = Math.min(w, h) / 2 - 3, X = w / 2, Y = h / 2, f = unit(s.v), r = unit(cross(f, Math.abs(f[2]) > 0.96 ? [1, 0, 0] : [0, 0, 1])), u = cross(r, f);
  const at = (d) => { const a = dot(d, r), b = dot(d, u), q = Math.hypot(a, b) || 1e-6, t = (Math.acos(clamp(dot(d, f), -1, 1)) / Math.PI) * R; return [X + (a / q) * t, Y - (b / q) * t]; };
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.fillStyle = '#070c16'; g.fillRect(0, 0, w, h);
  if (s.trap && s.a > 0.02) { // the bubble's colours, laid out flat
    if (!img) { px.width = px.height = NN; img = px.getContext('2d').createImageData(NN, NN); }
    const D = img.data, M = s.trap.mix, n = WAYS.length, W = new Float32Array(n * 3); WAYS.forEach((q, j) => { W[j * 3] = dot(q, r); W[j * 3 + 1] = dot(q, u); W[j * 3 + 2] = dot(q, f); });
    for (let j = 0, o = 0; j < NN; j++) for (let i = 0; i < NN; i++, o += 4) {
      const a = ((i + 0.5) / NN) * 2 - 1, b = 1 - ((j + 0.5) / NN) * 2, q = Math.hypot(a, b); if (q > 1.03) { D[o + 3] = 0; continue; } const t = Math.min(q, 1) * Math.PI, si = Math.sin(t) / (q || 1e-6), x = a * si, y = b * si, z = Math.cos(t); let A = 0, B = 0, C = 0, S = 0;
      for (let k = 0; k < n; k++) { const e = Math.exp(13 * (x * W[k * 3] + y * W[k * 3 + 1] + z * W[k * 3 + 2] - 1)); S += e; A += e * M[k * 3]; B += e * M[k * 3 + 1]; C += e * M[k * 3 + 2]; } A /= S; B /= S; C /= S;
      const p = A ** 3, q2 = B ** 3, l = C ** 3, T = p + q2 + l || 1, sh = 0.30 * (p + q2) / T + 0.80 * (l / T); for (let k = 0; k < 3; k++) D[o + k] = ((p * RGB[0][k] + q2 * RGB[1][k] + l * RGB[2][k]) / T) * sh; D[o + 3] = 255;
    }
    px.getContext('2d').putImageData(img, 0, 0); g.globalAlpha = s.a; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(px, X - R, Y - R, 2 * R, 2 * R);
    WAYS.forEach((q, j) => { const [a, b] = at(q), k = M[j * 3 + 2] > 0.5 ? 2 : M[j * 3] > M[j * 3 + 1] ? 0 : 1; g.fillStyle = HUE[k]; g.beginPath(); g.arc(a, b, k === 2 ? 4.6 : 2.6, 0, TAU); g.fill(); }); g.globalAlpha = 1;
  }
  if (s.read && s.b > 0.02) {
    g.globalAlpha = s.b; const { ways, futures = [], lean, g: pull } = s.read; if (ways) for (const q of ways) { const [a, b] = at(q.dir), z = R * 0.27, k = Math.min(0.85, q.chance * 3.6); if (k < 0.03) continue; const G = g.createRadialGradient(a, b, 0, a, b, z); G.addColorStop(0, `rgba(255,140,100,${k})`); G.addColorStop(1, 'rgba(255,140,100,0)'); g.fillStyle = G; g.fillRect(a - z, b - z, 2 * z, 2 * z); }
    for (const q of futures) { const [a, b] = at(q.dir), on = q.cover > 0.25; g.beginPath(); g.arc(a, b, 5.2, 0, TAU); g.lineWidth = 2; if (on) { g.fillStyle = HUE[q.by]; g.fill(); g.strokeStyle = '#070c16'; } else g.strokeStyle = HUE[2]; g.stroke(); }
    if (lean) { const e = at(lean), l = Math.hypot(e[0] - X, e[1] - Y) || 1, q = [(e[0] - X) / l, (e[1] - Y) / l], z = clamp(pull / 8, 0.12, 1) * R * 0.62; g.strokeStyle = BONE; g.fillStyle = BONE; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + q[0] * (z - 8), Y + q[1] * (z - 8)); g.stroke(); g.beginPath(); g.moveTo(X + q[0] * z, Y + q[1] * z); g.lineTo(X + q[0] * (z - 11) - q[1] * 6, Y + q[1] * (z - 11) + q[0] * 6); g.lineTo(X + q[0] * (z - 11) + q[1] * 6, Y + q[1] * (z - 11) - q[0] * 6); g.fill(); } g.globalAlpha = 1;
  }
  g.strokeStyle = DIM + '.20)'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, R / 2, 0, TAU); g.stroke(); g.restore(); g.strokeStyle = DIM + '.42)'; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(238,242,244,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(X, Y, 4, 0, TAU); g.stroke();
  s.from.forEach((d, i) => { if (!d) return; const [a, b] = at(unit(d)), z = 8.5; g.fillStyle = HUE[i]; g.strokeStyle = '#070c16'; g.lineWidth = 2.5; g.strokeRect(a - z, b - z, 2 * z, 2 * z); g.fillRect(a - z, b - z, 2 * z, 2 * z); put(g, 'AB'[i], a, b + 4.6, 12.5, '#07101d', 'center', true); });
}

// ---------------- can it still get in? ----------------
// The landing spot from above, with the 49 doors around and over it. s: { doors: [{ p, tint, a }], red, A, B: seen from the landing spot, a: how much of it to show }
export function above(c, s) {
  const [g, w, h] = fit(c); if (Math.min(w, h) < 40) return; const R = Math.min(w, h) / 2 - 3, X = w / 2, Y = h / 2, k = (R * 0.6) / 7, edge = R - 13, put2 = (p) => { const x = p[0] * k, y = -p[1] * k, l = Math.hypot(x, y) || 1, q = Math.min(1, edge / l); return [X + x * q, Y + y * q]; };
  g.fillStyle = '#070c16'; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); g.strokeStyle = DIM + '.42)'; g.lineWidth = 1; g.stroke(); g.globalAlpha = s.a; g.strokeStyle = 'rgba(255,204,107,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 7 * k, 0, TAU); g.stroke();
  for (const d of s.doors) { const [x, y] = put2(d.p), on = d.a > 0.3; g.beginPath(); g.arc(x, y, on ? 3.2 + 1.6 * d.a : 2.2, 0, TAU); g.fillStyle = on ? `rgb(${d.tint.map((q) => Math.round(255 * Math.min(1, q * 0.86 + 0.14))).join(',')})` : DIM + '.34)'; g.fill(); }
  const [x, y] = put2(s.red), l = Math.hypot(x - X, y - Y) || 1, u = [(x - X) / l, (y - Y) / l]; g.fillStyle = HUE[2]; g.strokeStyle = '#070c16'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - u[0] * 9, y - u[1] * 9); g.lineTo(x + u[0] * 6 - u[1] * 7.5, y + u[1] * 6 + u[0] * 7.5); g.lineTo(x + u[0] * 6 + u[1] * 7.5, y + u[1] * 6 - u[0] * 7.5); g.closePath(); g.stroke(); g.fill();
  [s.A, s.B].forEach((p, i) => { const [a, b] = put2(p), z = 8.5; g.fillStyle = HUE[i]; g.strokeStyle = '#070c16'; g.lineWidth = 2.5; g.strokeRect(a - z, b - z, 2 * z, 2 * z); g.fillRect(a - z, b - z, 2 * z, 2 * z); put(g, 'AB'[i], a, b + 4.6, 12.5, '#07101d', 'center', true); }); g.globalAlpha = 1;
}

// ---------------- meanwhile, the first Pincer ----------------
export function race(c, s) { // s: { t, rows: [[{ at, by, how }], [...]] }. A bar is a catch, a red dot is one that got through
  const [g, w, h] = fit(c); if (w < 20) return; const span = Math.max(60, s.t), y = [h * 0.25, h * 0.75]; s.rows.forEach((L, i) => { g.fillStyle = DIM + '.22)'; g.fillRect(0, y[i] - 1, w, 2); const X = (s.t / span) * w; g.fillStyle = DIM + '.6)'; g.fillRect(0, y[i] - 1, X, 2); for (const k of L) { const x = (k.at / span) * w; if (k.how === 'home') { g.fillStyle = HUE[2]; g.beginPath(); g.arc(x, y[i], 5.5, 0, TAU); g.fill(); } else if (k.how === 'caught') { g.fillStyle = HUE[k.by]; g.fillRect(x - 1.5, y[i] - 8, 3, 16); } } });
}

// ---------------- you and everybody before you ----------------
// How near to the landing spot real people got, one bar every 20 m, the ones that made it on the right. The bright ones didn't get as far as you.
// all: meters that were left, 0 for the ones that landed. mine: yours, or null
export function compare(c, all, mine) {
  const [g, w, h] = fit(c), n = 19, H = Array(n + 1).fill(0); if (w < 40) return; const bin = (m) => (m <= 0 ? n : clamp(n - 1 - Math.floor(m / 20), 0, n - 1)); for (const m of all) H[bin(m)]++;
  const you = mine != null ? bin(mine) : -1, top = Math.max(...H), base = h - 20, end = Math.max(26, w * 0.09), k = (w - end - 8) / n, at = (i) => (i === n ? w - end : i * k);
  H.forEach((m, i) => { const l = Math.max(m ? 2 : 0, (m / top) * (base - 24)), wide = i === n ? end : k - 2; g.fillStyle = i === n ? 'rgb(255,204,107)' : you < 0 || i <= you ? 'rgba(238,242,244,.88)' : DIM + '.34)'; g.beginPath(); g.roundRect(at(i) + (i === n ? 0 : 1), base - l, wide, l, [Math.min(2, l), Math.min(2, l), 0, 0]); g.fill(); }); g.fillStyle = DIM + '.4)'; g.fillRect(0, base, w, 1);
  for (const m of [300, 200, 100]) put(g, m === 300 ? '300 m to go' : String(m), (n - m / 20) * k, h - 3, 12.5, DIM + '.8)', 'center'); put(g, w < 300 ? 'in' : 'landed', w, h - 3, 12.5, DIM + '.8)', 'right');
  const X = you < 0 ? 0 : at(you) + (you === n ? end : k) / 2, who = `${all.length.toLocaleString('en-US')} real flights`; g.font = font(12.5); if (you < 0 || X - 22 > g.measureText(who).width) put(g, who, 0, 11, 12.5, DIM + '.8)'); if (you < 0) return;
  g.fillStyle = HUE[2]; g.fillRect(X - 1.5, 16, 3, base - 16); const left = X > w - 24 ? 'right' : X < 14 ? 'left' : 'center'; put(g, 'you', left === 'right' ? w : left === 'left' ? 0 : X, 11, 13, BONE, left, true);
}
