// The words that are made of glass: where every letter goes, what its outline is, and how it comes apart into exactly n pieces, so that one piece is one person.
import { SHEET, SPREAD, K, LETTERS } from './letters.js?v=6';
import { crack, whole, middle } from './crack.js?v=6';

const GAP = -.012;                                                                              // letters sit a little closer than in running text. In em
export const letter = (ch, x, y, e) => { const L = LETTERS[ch], [u, v, w, h] = L.box, s = e / K; return { kind: 0, at: [x - L.ox * e, y - L.oy * e, w * s, h * s], uv: [u / SHEET[0], v / SHEET[1], w / SHEET[0], h / SHEET[1]], box: [SPREAD * e, .1 * e, 0], px: [u, v], s, lines: L.line.map(l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([x + l[i] / 1000 * e, y + l[i + 1] / 1000 * e]); return o; }) }; };
export const marble = (x, y, r) => ({ kind: 1, at: [x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8], box: [x, y, r], lines: [Array.from({ length: 28 }, (_, i) => [x + Math.cos(i / 28 * 6.2832) * r, y + Math.sin(i / 28 * 6.2832) * r])] });
export const wide = s => [...s].reduce((a, c) => a + (c === ' ' ? .26 : LETTERS[c].adv + GAP), -GAP);
export function write(s, x, y, e) { const out = []; for (const c of s) { if (c !== ' ') { out.push(letter(c, x, y, e)); const d = LETTERS[c].dot; if (d) out.push(marble(x + d[0] * e, y - d[1] * e, d[2] * e)); } x += (c === ' ' ? .26 : LETTERS[c].adv + GAP) * e; } return out; }

/* ---------- a look at the sheet from here, to know what's inside a letter ---------- */
let sheet = null; export function read(img) { const c = document.createElement('canvas'); c.width = SHEET[0]; c.height = SHEET[1]; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, ...SHEET).data; sheet = new Uint8Array(SHEET[0] * SHEET[1]); for (let i = 0; i < sheet.length; i++) sheet[i] = d[i * 4 + 2]; }
export function mask(items, hair = 1.1) { // 1 where there's glass, and a hair around it
  const x0 = Math.min(...items.map(q => q.at[0])), y0 = Math.min(...items.map(q => q.at[1])), x1 = Math.max(...items.map(q => q.at[0] + q.at[2])), y1 = Math.max(...items.map(q => q.at[1] + q.at[3])), S = Math.min(2, Math.sqrt(9e5 / ((x1 - x0) * (y1 - y0)))), w = Math.ceil((x1 - x0) * S), h = Math.ceil((y1 - y0) * S), M = new Uint8Array(w * h);
  for (const q of items) { const [ax, ay, aw, ah] = q.at, edge = q.kind ? 0 : 127.5 - hair / q.box[0] * 127.5, i0 = Math.max(0, Math.floor((ax - x0) * S)), i1 = Math.min(w, Math.ceil((ax + aw - x0) * S)), j0 = Math.max(0, Math.floor((ay - y0) * S)), j1 = Math.min(h, Math.ceil((ay + ah - y0) * S));
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const x = x0 + (i + .5) / S, y = y0 + (j + .5) / S; let on = 0;
      if (q.kind === 0) { const u = q.px[0] + (x - ax) / q.s | 0, v = q.px[1] + (y - ay) / q.s | 0; on = u >= 0 && v >= 0 && u < SHEET[0] && v < SHEET[1] && sheet[v * SHEET[0] + u] > edge ? 1 : 0; } else on = (x - q.box[0]) ** 2 + (y - q.box[1]) ** 2 < (q.box[2] + hair) ** 2 ? 1 : 0;
      if (on) M[j * w + i] = 1; } }
  return { x0, y0, x1, y1, at: (x, y) => { const i = (x - x0) * S | 0, j = (y - y0) * S | 0; return i >= 0 && j >= 0 && i < w && j < h ? M[j * w + i] : 0; } };
}

/* ---------- into pieces ---------- */
const size = t => Math.abs((t[2] - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (t[3] - t[1])) / 2;
function halve(t, rnd) { const L = [0, 1, 2].map(i => { const j = (i + 1) % 3; return (t[j * 2] - t[i * 2]) ** 2 + (t[j * 2 + 1] - t[i * 2 + 1]) ** 2; }), i = L[0] >= L[1] ? (L[0] >= L[2] ? 0 : 2) : L[1] >= L[2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, f = .32 + .36 * rnd(), mx = t[i * 2] + (t[j * 2] - t[i * 2]) * f, my = t[i * 2 + 1] + (t[j * 2 + 1] - t[i * 2 + 1]) * f; return [[t[i * 2], t[i * 2 + 1], mx, my, t[k * 2], t[k * 2 + 1]], [mx, my, t[j * 2], t[j * 2 + 1], t[k * 2], t[k * 2 + 1]]]; }
/* items: the letters   n: how many pieces   hits: where the cracks come from. Gives n triangles, 6 numbers each */
export function shatter(items, n, hits, rnd) {
  const M = mask(items), D = Math.hypot(M.x1 - M.x0, M.y1 - M.y0); let P = whole(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0, 1), T = [];
  hits.forEach(([x, y], k) => { P = crack(P, { x: M.x0 + (M.x1 - M.x0) * x, y: M.y0 + (M.y1 - M.y0) * y, hit: k, far: D * 1.2, rays: 9 + (rnd() * 5 | 0), rings: [.04, .10, .2, .36, .6].map(r => r * D), rnd }); }); for (const p of P) { const c = middle(p.v); p.v.forEach((a, i) => { const b = p.v[(i + 1) % p.v.length]; T.push([c[0], c[1], a[0], a[1], b[0], b[1]]); }); }
  // how much of a triangle is glass. Looked at every pixel and a half, corners and edges too, or a thin sliver at the rim would be missed and leave a notch
  const cover = t => { const ux = t[2] - t[0], uy = t[3] - t[1], vx = t[4] - t[0], vy = t[5] - t[1], m = Math.min(16, Math.max(3, Math.ceil(Math.sqrt(Math.max(ux * ux + uy * uy, vx * vx + vy * vy, (ux - vx) ** 2 + (uy - vy) ** 2)) / 1.5))); let k = 0; for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) k += M.at(t[0] + (ux * i + vx * j) / m, t[1] + (uy * i + vy * j) / m); return k * 2 / ((m + 1) * (m + 2)); };
  // first small enough that none can jump over a stroke, then always the biggest one, give or take some luck, so there are big shards and dust
  const e = Math.max(...items.map(q => q.box[1] || q.box[2])), most = (e * 1.9) ** 2 / 2; { const out = []; while (T.length) { const t = T.pop(); if (size(t) > most) T.push(...halve(t, rnd)); else out.push(t); } T = out; }
  const heap = [], luck = () => Math.exp((rnd() + rnd() + rnd() - 1.5) * 1.7), push = t => { const s = size(t) * cover(t); if (!s) return; heap.push({ t, s: s * luck() }); let i = heap.length - 1; while (i) { const p = i - 1 >> 1; if (heap[p].s >= heap[i].s) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c].s > heap[m].s) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t.t; };
  for (const t of T) push(t); let guard = n * 6; while (heap.length < n && heap.length && guard--) { const [a, b] = halve(pop(), rnd); push(a); push(b); } if (heap.length > n) { heap.sort((a, b) => b.s - a.s); heap.length = n; } while (heap.length && heap.length < n) heap.push(heap[heap.length * rnd() | 0]);
  return heap.map(h => h.t);
}

/* Which piece of the first word goes where in the second, and when. It pours: what's lowest falls first and lands lowest, the second word fills up from the bottom, and nothing but gravity decides how long a fall takes.
   start: when the first one lands   fill: how long it takes to fill up   pull: gravity, px per second per second */
export function pour(A, B, { start, fill, pull, rnd }) {
  const n = A.length, cx = t => t[0] + t[2] + t[4], cy = t => (t[1] + t[3] + t[5]) / 3, low = (a, b) => cy(b) - cy(a); A = A.slice().sort(low); B = B.slice().sort(low); const a = new Float32Array(n * 6), b = new Float32Array(n * 6), when = new Float32Array(n * 2), rows = 40; let end = 0;
  for (let r = 0; r < rows; r++) { const i = Math.round(r * n / rows), j = Math.round((r + 1) * n / rows), P = A.slice(i, j).sort((p, q) => cx(p) - cx(q)), Q = B.slice(i, j).sort((p, q) => cx(p) - cx(q)); for (let k = 0; k < P.length; k++) { const o = i + k, land = start + fill * ((r + rnd()) / rows) ** .92 + (rnd() - .5) * .05, fall = Math.sqrt(2 * Math.max(40, cy(Q[k]) - cy(P[k])) / pull), go = Math.max(.15, land - fall); a.set(P[k], o * 6); b.set(Q[k], o * 6); when[o * 2] = go; when[o * 2 + 1] = go + fall; end = Math.max(end, go + fall); } }
  return { a, b, when, end };
}
