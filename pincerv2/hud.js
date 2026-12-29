// What's written over the picture: name tags, lock marks and the numbers in the camera views.
import { dot, sub, clamp, DEG } from './geom.js';
export const HUE = ['#6699f2', '#82dcb6', '#ec5a48'], BONE = '#f4f5f6', NIGHT = 'rgba(0,0,0,', ON = '#050608'; // A, B and red. ON: letters on top of those
// Martian Mono is wide, so it's set a bit narrower and smaller. Browsers that don't know "semi-condensed" here keep the plain one
let narrow = null; export const font = (px, bold) => { if (narrow === null) { const g = document.createElement('canvas').getContext('2d'); g.font = 'semi-condensed 20px monospace'; narrow = /20px/.test(g.font) ? 'semi-condensed ' : ''; } return `${bold ? 500 : 400} ${narrow}${(px * 0.9).toFixed(1)}px "Martian Mono", ui-monospace, Menlo, Consolas, monospace`; };
// Each has its own shape, everywhere on the page: A is a square, B a circle, red a diamond. r: from the middle to the edge. 3 is the landing spot, a ring
export function shape(g, i, x, y, r) { g.beginPath(); if (i === 0) g.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84); else if (i === 2) { const q = r * 1.25; g.moveTo(x, y - q); g.lineTo(x + q, y); g.lineTo(x, y + q); g.lineTo(x - q, y); g.closePath(); } else g.arc(x, y, r, 0, 7); }
export function badge(g, i, x, y, r = 10, c = HUE[i], on = ON) { g.fillStyle = c; shape(g, i, x, y, r); g.fill(); if (i === 2) return; g.fillStyle = on; g.font = font(r * 1.35, true); g.textAlign = 'center'; g.fillText('AB'[i], x, y + r * 0.45); }
export function text(g, s, x, y, px, c = BONE, align = 'left', bold = false) { g.font = font(px, bold); g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = NIGHT + '.62)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
const path = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const under = (g, w, c, f) => { g.lineWidth = w + 1.8; g.strokeStyle = NIGHT + '.42)'; f(); g.lineWidth = w; g.strokeStyle = c; f(); }; // a dark edge, so it reads on the pale horizon too

// one of ours: its letter on its own side, and how fast and how high it is
export function tag(g, s, r, i, rows) {
  const d = i ? 1 : -1, x = s[0] + d * (r + 9), y = s[1] - r * 0.35, w = 19, X = i ? x : x - w; badge(g, i, X + w / 2, y, w / 2);
  rows.forEach((t, k) => text(g, t, i ? X + w + 7 : X - 7, y + (k ? 19 : 4.5), 12, BONE, i ? 'left' : 'right'));
}
// the lock on a red: its left half is A's camera, its right half B's. A half is only lit while that camera has it
export function lock(g, s, r, has, say, low) {
  const [x, y] = s, k = r * 0.62; [-1, 1].forEach((d, i) => under(g, has[i] ? 1.6 : 1, has[i] ? HUE[i] : 'rgba(244,245,246,.38)', () => path(g, [[x + d * k, y - r], [x + d * r, y - r], [x + d * r, y + r], [x + d * k, y + r]]))); if (say) text(g, say, x, low ? y + r + 18 : y - r - 9, 12, BONE, 'center');
}
// the same lock, but for whoever is right behind it: how far to go, and is it getting closer?
export function aim(g, s, r, has, d, closing, low) {
  lock(g, s, r, has, '', low); const x = s[0], y = low ? s[1] + r + 24 : s[1] - r - 27, to = Math.round(Math.abs(closing)); text(g, `${d < 10 ? d.toFixed(1) : Math.round(d)} m`, x, y, 20, BONE, 'center', true); text(g, to < 2 ? 'keeping up' : closing > 0 ? `closing in, ${to} m/s` : `getting away, ${to} m/s`, x, y + 17, 12, BONE, 'center');
}
// the landing spot: a mark that hangs over it, and how far it is
export function goal(g, s, say) { const [x, y] = s; g.fillStyle = BONE; g.strokeStyle = NIGHT + '.6)'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x - 6, y - 14); g.lineTo(x + 6, y - 14); g.closePath(); g.stroke(); g.fill(); text(g, say, x, y - 22, 14.5, BONE, 'center', true); }
// something that's out of the picture: an arrow at the edge, pointing to it. box: the part of the picture nothing covers. e: where it is, seen from the camera. k0: how big. clear: boxes to stay out of. taken: where the other arrows are
export function edge(g, box, e, c, letter, say, k0 = 1, clear = [], taken = []) {
  const l = Math.hypot(e[0], e[1]) || 1, u = e[0] / l, v = -e[1] / l, cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2, k = Math.min((box[2] / 2 - 26) / Math.max(1e-6, Math.abs(u)), (box[3] / 2 - 22) / Math.max(1e-6, Math.abs(v))), z = 10 * k0, side = Math.abs(u) > Math.abs(v) * 0.6; let x = cx + u * k, y = cy + v * k; for (const q of clear) if (x > q[0] - 34 && x < q[0] + q[2] + 34 && y > q[1] - 34 && y < q[1] + q[3] + 34) y = q[1] + q[3] / 2 > cy ? q[1] - 34 : q[1] + q[3] + 34;
  for (const [a, b] of taken) if (Math.abs(x - a) < 50 && Math.abs(y - b) < 38) { if (side) y = b + (y < b ? -38 : 38); else x = a + (x < a ? -50 : 50); } taken.push([x, y]);
  g.fillStyle = c; g.strokeStyle = NIGHT + '.6)'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + u * (z + 11), y + v * (z + 11)); g.lineTo(x + u * z - v * 9, y + v * z + u * 9); g.lineTo(x + u * z + v * 9, y + v * z - u * 9); g.closePath(); g.stroke(); g.fill();
  const who = 'AB'.indexOf(letter || '-'); if (who >= 0) badge(g, who, x, y, z); else if (letter) { g.beginPath(); g.arc(x, y, z, 0, 7); g.fillStyle = ON; g.fill(); g.lineWidth = 1.6; g.strokeStyle = c; g.stroke(); g.fillStyle = c; g.font = font(12.5, true); g.textAlign = 'center'; g.fillText(letter, x, y + 4.4); } else { shape(g, 2, x, y, z * 0.7); g.fill(); }
  if (say) { text(g, say, side ? x - Math.sign(u) * (z + 6) : x, side ? y + 4.5 : y - Math.sign(v) * (z + 8) + (v > 0 ? 0 : 9), 12, BONE, side ? (u > 0 ? 'right' : 'left') : 'center'); }
}
export function lostAt(g, s, r) { g.setLineDash([3, 5]); under(g, 1.4, 'rgba(244,245,246,.7)', () => { g.beginPath(); g.arc(s[0], s[1], r, 0, 7); g.stroke(); }); g.setLineDash([]); }
// flying it yourself: the stick under your thumb. t: { x0, y0 } where it went down, { x, y } how far it has been pushed, -1 to 1
export function stick(g, t, r, say) {
  if (t.mouse) { under(g, 1.6, 'rgba(244,245,246,.75)', () => path(g, [[t.x0, t.y0], [t.x0 + t.x * r, t.y0 - t.y * r]])); g.beginPath(); g.arc(t.x0, t.y0, 3.5, 0, 7); g.fillStyle = BONE; g.fill(); return; } // you can see a mouse, so a line will do
  g.globalAlpha = say ? 0.75 : 1; under(g, 1.5, 'rgba(244,245,246,.6)', () => { g.beginPath(); g.arc(t.x0, t.y0, r, 0, 7); g.stroke(); }); g.beginPath(); g.arc(t.x0 + t.x * r, t.y0 - t.y * r, 25, 0, 7); g.fillStyle = 'rgba(244,245,246,.3)'; g.fill(); g.lineWidth = 2; g.strokeStyle = BONE; g.stroke(); if (say) { text(g, say, t.x0, t.y0 + r + 20, 13, BONE, 'center'); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) arrow(g, [t.x0 + x * 30, t.y0 + y * 30], [t.x0 + x * (r - 9), t.y0 + y * (r - 9)], BONE); } g.globalAlpha = 1;
}
export function arrow(g, a, b, c) { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); if (l < 16) return; const u = x / l, v = y / l; g.fillStyle = c; g.beginPath(); g.moveTo(b[0] + u * 7, b[1] + v * 7); g.lineTo(b[0] - v * 4.6 - u * 3, b[1] + u * 4.6 - v * 3); g.lineTo(b[0] + v * 4.6 - u * 3, b[1] - u * 4.6 - v * 3); g.fill(); }
export function ring(g, s, r, c, a) { g.globalAlpha = a; under(g, 2, c, () => { g.beginPath(); g.arc(s[0], s[1], r, 0, 7); g.stroke(); }); g.globalAlpha = 1; }

// whose picture is it, and does it have the red?
export function head(g, x, y, p, o) { const it = o.you ? 'you' : 'it'; badge(g, o.i, x + 9.5, y + 9.5, 9.5); text(g, o.got === 1 ? `got ${it}` : o.has ? `has ${it}` : o.told ? `${'BA'[o.i]} has ${it}` : o.got ? `${'BA'[o.i]} got ${it}` : o.busy ? `lost ${it}` : 'looking', x + 26, y + 14, p); }
// The edge of what a camera sees, as four corners. P: where those are, null for one that's behind you. dark: the picture it's in, if everything the camera doesn't see should go darker
export function finder(g, P, c, dark) {
  if (dark && P.every(Boolean)) { g.fillStyle = NIGHT + '.45)'; g.beginPath(); g.rect(...dark); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill('evenodd'); }
  under(g, 1.5, c, () => P.forEach((p, i) => { if (p) for (const q of [P[(i + 1) % 4], P[(i + 3) % 4]]) { if (!q) continue; const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1, k = Math.min(24, l * 0.2) / l; path(g, [[p[0] + x * k, p[1] + y * k], p]); } }));
}
// what a pilot would see in the goggles. V: the lens, x0 y0: where on the page. o: { i, zoom, speed, height, motors, dets, has, told, busy, big, you: is it you they're after? }
export function goggles(g, V, x0, y0, o) {
  const { w, h } = V, big = o.big; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.translate(x0, y0);
  const cx = V.cx, cy = V.cy, flat = Math.hypot(V.F[0], V.F[1]) || 1e-6, tilt = Math.asin(clamp(V.F[2], -1, 1)), at = (e) => cy - V.f * Math.tan(clamp(e * DEG - tilt, -1.5, 1.5));
  const lo = big && Math.min(cx - 90, Math.max(V.box[0], cx + o.sides[0] + 12)), hi = big && Math.max(cx + 90, Math.min(V.box[0] + V.box[2], cx + o.sides[1] - 12)); // what's written left and right stays inside its picture
  if (big) { // how far up or down it's looking
    if (o.edge) finder(g, o.edge, HUE[o.i], [0, 0, w, h]); const z = clamp(V.box[2] / 560, 0.45, 1);
    for (let e = -80; e <= 80; e += 10) { const y = at(e), l = (e ? 34 : 74) * z, gap = 46 * z; if (Math.abs(y - cy) > V.box[3] * 0.40) continue; under(g, e ? 1.2 : 1.8, e ? 'rgba(244,245,246,.55)' : 'rgba(244,245,246,.9)', () => { if (e < 0) g.setLineDash([5, 4]); path(g, [[cx - gap - l, y], [cx - gap, y]]); path(g, [[cx + gap, y], [cx + gap + l, y]]); g.setLineDash([]); }); if (e && z > 0.7) text(g, String(e), cx + gap + l + 7, y + 4, 11, 'rgba(244,245,246,.75)'); }
    tape(g, lo, cy, V.box[3] * 0.5, o.speed, 10, 'm/s', 1); tape(g, hi, cy, V.box[3] * 0.5, o.height, 10, 'm up', -1);
  } else { const y = at(0); if (y > 16 && y < h - 8) under(g, 1.1, 'rgba(244,245,246,.5)', () => { path(g, [[w * 0.12, y], [w * 0.30, y]]); path(g, [[w * 0.70, y], [w * 0.88, y]]); }); }
  under(g, 1.3, 'rgba(244,245,246,.8)', () => { path(g, [[cx - 11, cy], [cx - 5, cy]]); path(g, [[cx + 5, cy], [cx + 11, cy]]); path(g, [[cx, cy - 11], [cx, cy - 5]]); });
  for (const d of o.dets) { const s = V.see(d.p || [0, 1, 2].map((k) => V.eye[k] + d.dir[k])); if (!s) continue; if (d.p) { s[0] += d.off[0] * V.f; s[1] -= d.off[1] * V.f; } const r = clamp(d.wide * V.f * 0.5 + 5, big ? 13 : 9, 200); if (d.it) { const c = HUE[o.i]; under(g, big ? 1.8 : 1.5, c, () => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) path(g, [[s[0] + i * r, s[1] + j * r * 0.45], [s[0] + i * r, s[1] + j * r], [s[0] + i * r * 0.45, s[1] + j * r]]); }); } else under(g, 1, 'rgba(244,245,246,.55)', () => g.strokeRect(s[0] - 5, s[1] - 5, 10, 10)); } // everything it thinks it sees, birds and glints too
  const p = big ? 13 : w < 150 ? 9.5 : w < 220 ? 11 : 12; head(g, big ? lo : 7, big ? V.box[1] + 6 : 7, p, o); text(g, `${o.zoom.toFixed(o.zoom < 9.95 ? 1 : 0)}×`, big ? hi : w - 9, big ? V.box[1] + 20 : 20, p, BONE, 'right');
  if (!big) { text(g, `${Math.round(o.height)} m`, 9, h - 9, p); text(g, `${Math.round(o.speed)} m/s`, w - 9, h - 8, p, BONE, 'right'); }
  { const k = big ? 34 : w < 150 ? 13 : 17, u = big ? 5 : w < 150 ? 2 : 3, e = big ? 5 : w < 150 ? 2 : 3, x = (big ? cx : w / 2) - 2 * u - 1.5 * e, y = big ? V.box[1] + V.box[3] - 8 : h - 7; o.motors.forEach((m, i) => { const X = x + i * (u + e); g.fillStyle = NIGHT + '.55)'; g.fillRect(X - 1, y - k - 1, u + 2, k + 2); g.fillStyle = 'rgba(244,245,246,.28)'; g.fillRect(X, y - k, u, k); g.fillStyle = BONE; g.fillRect(X, y - k * clamp(m, 0, 1), u, k * clamp(m, 0, 1)); }); } // its four motors
  g.restore(); if (!big) { g.strokeStyle = HUE[o.i]; g.lineWidth = 1.5; g.strokeRect(x0 + 0.75, y0 + 0.75, w - 1.5, h - 1.5); }
}
// a ruler that slides past a mark
function tape(g, x, y, h, v, every, unit, d) {
  g.save(); g.beginPath(); g.rect(x - (d > 0 ? 6 : 74), y - h / 2, 80, h); g.clip(); const k = 5.2; for (let n = Math.ceil((v - h / 2 / k) / 5) * 5; n <= v + h / 2 / k; n += 5) { if (n < 0) continue; const Y = y - (n - v) * k, big = n % every === 0; under(g, 1.2, 'rgba(244,245,246,.6)', () => path(g, [[x, Y], [x + d * (big ? 12 : 6), Y]])); if (big && (Y < y - 18 || Y > y + 27)) text(g, String(n), x + d * 19, Y + 4, 11, 'rgba(244,245,246,.75)', d > 0 ? 'left' : 'right'); } g.restore();
  text(g, String(Math.round(v)), x + d * 18, y + 5, 20, BONE, d > 0 ? 'left' : 'right', true); text(g, unit, x + d * 18, y + 19, 11, 'rgba(244,245,246,.85)', d > 0 ? 'left' : 'right');
}
