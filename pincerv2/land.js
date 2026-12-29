// The place under the sky: a flying field, with farms, hedges, woods, lanes and a river around it. Grown from a seed, so it's the same every time.
import { mulberry32, PAD, RING, ROOM } from './geom.js';
export const MID = [ROOM[0] / 2, ROOM[1] / 2], CLOSE = 1024, WIDE = 8192; // m: the middle of it, and how much the two maps show
export const PADS = [[38, 120], [38, 140]], BASE = [-38, 130]; // where blue and green took off, and where their pilot has parked
const FIELD = [[-96, -84], [508, -70], [520, 338], [-82, 350]]; // mown grass, nothing taller than a drone can clear

const area = (P) => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
export const within = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
// cut a polygon along n·p = d: both halves, and the seam between them
function cut(P, n, d) {
  const A = [], B = [], seam = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = n[0] * p[0] + n[1] * p[1] - d, b = n[0] * q[0] + n[1] * q[1] - d; (a <= 0 ? A : B).push(p); if (a <= 0 !== b <= 0) { const u = a / (a - b), m = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; A.push(m); B.push(m); seam.push(m); } }); return [A, B, seam];
}
// how far off the middle of the river a spot is
const bed = (x) => 650 + 150 * Math.sin(x / 640 + 0.6) + 62 * Math.sin(x / 233 + 2) + 0.05 * x, wide = (x) => 17 + 4 * Math.sin(x / 170);
const wet = (x, y, more = 0) => Math.abs(y - bed(x)) < wide(x) * 1.25 + more;

export function grow(seed = 11) {
  const r = mulberry32(seed), rnd = (a, b) => a + (b - a) * r(), L = { fields: [], roads: [], hedges: [], trees: [], far: [], houses: [], lamps: [], mills: [] }, off = (x, y) => Math.hypot(x - MID[0], y - MID[1]), H = WIDE / 2 + 200;
  const KINDS = [['pasture', 84], ['pasture', 95], ['crop', 76], ['crop', 90], ['stubble', 126], ['stubble', 112], ['earth', 58], ['earth', 68], ['hay', 106]]; // how light it is, 0 to 255. It's night, so there are no colors
  function split(P, lvl) {
    if (area(P) < rnd(15000, 62000) || P.length < 3) { const wood = r() < 0.075, k = KINDS[Math.floor(r() * KINDS.length)], t = rnd(0.9, 1.1); L.fields.push({ P, kind: wood ? 'wood' : k[0], c: (wood ? 44 : k[1]) * t, rows: rnd(3.5, 7) }); return; }
    let far = 0, e = [1, 0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > far) { far = l; e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; } });
    const span = (n) => { const s = P.map((p) => p[0] * n[0] + p[1] * n[1]); return [Math.min(...s), Math.max(...s)]; }, a = span(e), b = span([-e[1], e[0]]); let n = a[1] - a[0] >= b[1] - b[0] ? e : [-e[1], e[0]]; const w = rnd(-0.13, 0.13); n = [n[0] * Math.cos(w) - n[1] * Math.sin(w), n[0] * Math.sin(w) + n[1] * Math.cos(w)];
    const [lo, hi] = span(n), [A, B, s] = cut(P, n, lo + (hi - lo) * rnd(0.36, 0.64)); edge(s, lvl); split(A, lvl + 1); split(B, lvl + 1);
  }
  function edge(s, lvl) { if (s.length < 2) return; if (lvl < 4) L.roads.push({ s, w: lvl < 2 ? 8 : 6 }); else if (lvl < 7 && r() < 0.4) L.roads.push({ s, w: 3.4 }); if (r() < (lvl < 4 ? 0.8 : 0.66)) L.hedges.push({ s, by: lvl < 7 ? rnd(4, 6.5) * (r() < 0.5 ? 1 : -1) : 0, full: rnd(0.25, 0.9) }); }
  // the flying field first, everything else is split up around it
  let P = [[MID[0] - H, MID[1] - H], [MID[0] + H, MID[1] - H], [MID[0] + H, MID[1] + H], [MID[0] - H, MID[1] + H]];
  FIELD.forEach((p, i) => { const q = FIELD[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, (p[0] - q[0]) / l], [A, B, s] = cut(P, n, n[0] * p[0] + n[1] * p[1]); edge(s, i === 3 ? 0 : i === 0 ? 1 : 5); P = A; split(B, 2); });
  L.field = P;
  const clear = (x, y, m = 0) => !within(FIELD.map(([a, b]) => [a + Math.sign(a - MID[0]) * m, b + Math.sign(b - MID[1]) * m]), x, y) && !wet(x, y, 3 + m);
  const tree = (x, y, h) => { const d = off(x, y); if (d < 780 && clear(x, y, 5)) L.trees.push(x, y, h, r()); else if (d < 2300 && r() < 0.42 && !wet(x, y, 4)) L.far.push(x, y, h, r()); };
  for (const { s: [p, q], by, full } of L.hedges) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (p[1] - q[1]) / l, ny = (q[0] - p[0]) / l; for (let t = rnd(2, 12); t < l; t += rnd(6, 15)) if (r() < full) { const u = t / l; tree(p[0] + (q[0] - p[0]) * u + nx * (by + rnd(-1, 1)), p[1] + (q[1] - p[1]) * u + ny * (by + rnd(-1, 1)), rnd(4.5, 12)); } }
  for (const f of L.fields) if (f.kind === 'wood') { const xs = f.P.map((p) => p[0]), ys = f.P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), g = off((x0 + x1) / 2, (y0 + y1) / 2) < 800 ? 11 : 20; if (off((x0 + x1) / 2, (y0 + y1) / 2) < 2500) for (let x = x0; x < x1; x += g) for (let y = y0; y < y1; y += g) { const a = x + rnd(-4, 4), b = y + rnd(-4, 4); if (within(f.P, a, b)) tree(a, b, rnd(8, 15)); } }
  for (let x = -2200; x < 2600; x += rnd(9, 34)) tree(x, bed(x) + (wide(x) * 1.25 + rnd(5, 12)) * (r() < 0.5 ? 1 : -1), rnd(5, 11)); // along the banks
  // farms by the lanes, and a village where two roads meet
  const house = (x, y, yaw, w, l, h, lit) => { if (!clear(x, y, 14)) return false; L.houses.push(x, y, yaw, r(), w, l, h, lit); return true; };
  for (const { s: [p, q], w } of L.roads) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), yaw = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(yaw), ny = Math.cos(yaw);
    for (let t = rnd(60, 420); t < l; t += rnd(260, 780)) { const u = t / l, side = r() < 0.5 ? 1 : -1, x = p[0] + (q[0] - p[0]) * u + nx * side * rnd(24, 40), y = p[1] + (q[1] - p[1]) * u + ny * side * rnd(24, 40), d = off(x, y); if (d > 2600 || !house(x, y, yaw + rnd(-0.1, 0.1), rnd(8, 10), rnd(11, 16), rnd(4.2, 5.8), 1)) continue; const c = Math.cos(yaw), s = Math.sin(yaw), put = (a, b) => [x + c * a - s * b * side, y + s * a + c * b * side]; if (r() < 0.75) house(...put(rnd(22, 30), rnd(2, 14)), yaw + Math.PI / 2, rnd(10, 14), rnd(18, 32), rnd(5, 7), 0.25); L.lamps.push(...put(12, 4), 6, 1, r()); for (let k = 0; k < 5; k++) tree(...put(rnd(-26, 40), rnd(10, 32)), rnd(6, 13)); } }
  const V = [MID[0] + 1180, MID[1] - 760]; for (let k = 0; k < 64; k++) { const a = r() * 6.283, d = 20 + 240 * r() ** 0.7, x = V[0] + Math.cos(a) * d * 1.3, y = V[1] + Math.sin(a) * d; house(x, y, Math.round(r() * 3) * 0.785 + 0.3, rnd(7, 10), rnd(9, 15), rnd(4, 6), r() < 0.72 ? 1 : 0); if (r() < 0.55) L.lamps.push(x + rnd(-14, 14), y + rnd(-14, 14), 6.5, 1.2, r()); if (r() < 0.5) tree(x + rnd(-15, 15), y + rnd(-15, 15), rnd(6, 11)); }
  for (const A of [L.trees, L.far]) for (let i = A.length / 4 - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); for (let k = 0; k < 4; k++) [A[i * 4 + k], A[j * 4 + k]] = [A[j * 4 + k], A[i * 4 + k]]; } // in no order, so that drawing fewer of them thins out everything evenly
  L.houses.push(BASE[0], BASE[1], 1.62, 0.97, 2.1, 5.4, 2.4, 2); L.lamps.push(BASE[0] + 4, BASE[1] - 1, 2.6, 0.7, 0.2); // their pilot's van
  for (let k = 0; k < 6; k++) L.mills.push([MID[0] - 1500 + k * 330 + rnd(-60, 60), MID[1] + 1750 + k * 95 + rnd(-90, 90), rnd(86, 98), r() * 6.283]);
  L.river = []; for (let x = -H; x <= H; x += 24) L.river.push([MID[0] + x, bed(MID[0] + x), wide(MID[0] + x)]);
  return L;
}

// Draw a map of it, `size` metres across, in shades of grey. Water is painted pure blue, which nothing else is: that's how the shader tells.
// The landing spot isn't in here, the shader draws that one itself so it stays sharp up close
export function chart(c, L, size) {
  const N = c.width, g = c.getContext('2d'), k = N / size, X = (x) => ((x - MID[0]) / size + 0.5) * N, Y = (y) => ((y - MID[1]) / size + 0.5) * N, fine = size <= CLOSE, half = size / 2 + 80;
  const grey = (v, a = 1) => { const q = Math.round(v); return `rgba(${q},${q},${q},${a})`; };
  const path = (P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); };
  const near = (P) => size > CLOSE || P.some((p) => Math.abs(p[0] - MID[0]) < half && Math.abs(p[1] - MID[1]) < half) || within(P, MID[0], MID[1]);
  const longest = (P) => { let l = 0, e = [1, 0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > l) { l = d; e = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; } }); return e; };
  const stripes = (P, step, w, color, e = longest(P)) => { // rows across a field
    const n = [-e[1], e[0]], a = P.map((p) => p[0] * n[0] + p[1] * n[1]), b = P.map((p) => p[0] * e[0] + p[1] * e[1]), b0 = Math.min(...b) - 9, b1 = Math.max(...b) + 9, end = Math.max(...a);
    g.save(); path(P); g.clip(); g.beginPath();
    for (let t = Math.min(...a); t < end; t += step) { g.moveTo(X(e[0] * b0 + n[0] * t), Y(e[1] * b0 + n[1] * t)); g.lineTo(X(e[0] * b1 + n[0] * t), Y(e[1] * b1 + n[1] * t)); }
    g.strokeStyle = color; g.lineWidth = w * k; g.stroke(); g.restore();
  };
  g.fillStyle = grey(84); g.fillRect(0, 0, N, N);
  for (const f of L.fields) {
    if (!near(f.P)) continue; path(f.P); g.closePath(); g.fillStyle = grey(f.c); g.fill(); g.strokeStyle = grey(f.c * 0.62); g.lineWidth = Math.max(1, 1.6 * k); g.stroke();
    if (f.kind === 'pasture' || f.kind === 'wood') continue;
    if (fine) { stripes(f.P, f.rows, f.rows * 0.42, grey(f.c * 0.78, 0.6)); stripes(f.P, 24, 1.1, grey(f.c * 0.6, 0.8)); } else stripes(f.P, 24, 7, grey(f.c * 0.84, 0.5));
  }
  // the flying field: mown in bands, with a rougher edge
  path(L.field); g.closePath(); g.fillStyle = grey(80); g.fill(); stripes(L.field, 20, 10, grey(96, 0.7), [Math.cos(0.024), Math.sin(0.024)]); g.strokeStyle = grey(52); g.lineWidth = 4 * k; path(L.field); g.closePath(); g.stroke();
  if (fine) { g.strokeStyle = grey(120, 0.6); g.lineWidth = 0.6 * k; for (const d of [-0.9, 0.9]) { g.beginPath(); g.moveTo(X(-92), Y(BASE[1] + 30 + d)); g.quadraticCurveTo(X(-60), Y(BASE[1] + 6 + d), X(BASE[0] + 1), Y(BASE[1] + d)); g.stroke(); } }
  const strip = (grow, color) => { g.beginPath(); L.river.forEach(([x, y, w], i) => (i ? g.lineTo(X(x), Y(y - w - grow)) : g.moveTo(X(x), Y(y - w - grow)))); [...L.river].reverse().forEach(([x, y, w]) => g.lineTo(X(x), Y(y + w + grow))); g.closePath(); g.fillStyle = color; g.fill(); };
  strip(7, grey(58)); strip(1.6, grey(104)); strip(0, '#0000ff');
  g.lineCap = 'round';
  for (const { s, w } of L.roads) {
    const lane = w < 5, line = (color, width) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(); }; g.beginPath(); g.moveTo(X(s[0][0]), Y(s[0][1])); g.lineTo(X(s[1][0]), Y(s[1][1]));
    line(grey(66, 0.9), (w + 4) * k); line(grey(lane ? 128 : 142), Math.max(lane ? 0.9 : 1.6, w * k)); if (fine && !lane) { g.setLineDash([3 * k, 6 * k]); g.lineCap = 'butt'; line(grey(215, 0.8), 0.35 * k); g.setLineDash([]); g.lineCap = 'round'; }
  }
  for (const A of fine ? [L.trees] : [L.trees, L.far]) for (let i = 0; i < A.length; i += 4) { g.fillStyle = fine ? grey(12, 0.42) : grey(34, 0.8); g.beginPath(); g.arc(X(A[i]), Y(A[i + 1]), Math.max(0.8, A[i + 2] * (fine ? 0.62 : 0.46) * k), 0, 6.283); g.fill(); }
  if (!fine) {
    for (const { s: [p, q], full } of L.hedges) { g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(q[0]), Y(q[1])); g.strokeStyle = grey(38, 0.35 + full * 0.5); g.lineWidth = 1.1; g.stroke(); }
    for (const f of L.fields) if (f.kind === 'wood') { path(f.P); g.closePath(); g.fillStyle = grey(36, 0.85); g.fill(); }
  }
  for (let i = 0; i < L.houses.length; i += 8) { const [x, y, a, , w, l] = L.houses.slice(i, i + 8); g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.fillStyle = grey(14, 0.6); g.fillRect((-l / 2 - 1.4) * k, (-w / 2 - 1.4) * k, (l + 2.8) * k, (w + 2.8) * k); g.restore(); }
  return c;
}
