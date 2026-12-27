// What's made of glass on each screen, and how it comes apart: always into exactly n pieces, so that one piece is one person.
import { SHEET, SPREAD, K, LETTERS } from './letters.js?v=5';
import { crack, whole, middle } from './crack.js?v=5';

/* ---------- shapes ---------- */
const ROOM = 4;                                                                                // px around a slab, for its soft edge
export const letter = (ch, x, y, e) => { const L = LETTERS[ch], [u, v, w, h] = L.box, s = e / K; return { kind: 0, at: [x - L.ox * e, y - L.oy * e, w * s, h * s], uv: [u / SHEET[0], v / SHEET[1], w / SHEET[0], h / SHEET[1]], box: [SPREAD * e, .094 * e, 0], px: [u, v], s }; };
export const marble = (x, y, r) => ({ kind: 1, at: [x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8], box: [x, y, r] });
export const slab = (x, y, w, h, r, bevel) => ({ kind: 2, at: [x - ROOM, y - ROOM, w + 2 * ROOM, h + 2 * ROOM], box: [r, bevel, ROOM], rect: [x, y, w, h, r] });
export const wide = s => [...s].reduce((a, c) => a + LETTERS[c].adv, 0);
export function write(s, x, y, e, gap = 0, fat = 1.3) { const out = []; for (const c of s) { if (c !== ' ') { out.push(letter(c, x, y, e)); const d = LETTERS[c].dot; if (d) out.push(marble(x + d[0] * e, y - d[1] * e, d[2] * e * fat)); } x += (c === ' ' ? .24 : LETTERS[c].adv + gap) * e; } return out; }

/* ---------- a look at the sheet from here, to know what's inside a letter ---------- */
let sheet = null; export function read(img) { const c = document.createElement('canvas'); c.width = SHEET[0]; c.height = SHEET[1]; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, ...SHEET).data; sheet = new Uint8Array(SHEET[0] * SHEET[1]); for (let i = 0; i < sheet.length; i++) sheet[i] = d[i * 4 + 2]; }
function mask(items) { // 1 where there's glass, and a hair around it
  const x0 = Math.min(...items.map(q => q.at[0])), y0 = Math.min(...items.map(q => q.at[1])), x1 = Math.max(...items.map(q => q.at[0] + q.at[2])), y1 = Math.max(...items.map(q => q.at[1] + q.at[3])), S = Math.min(2, Math.sqrt(9e5 / ((x1 - x0) * (y1 - y0)))), w = Math.ceil((x1 - x0) * S), h = Math.ceil((y1 - y0) * S), M = new Uint8Array(w * h);
  for (const q of items) { const [ax, ay, aw, ah] = q.at, edge = q.kind ? 0 : 127.5 - 1.1 / q.box[0] * 127.5, i0 = Math.max(0, Math.floor((ax - x0) * S)), i1 = Math.min(w, Math.ceil((ax + aw - x0) * S)), j0 = Math.max(0, Math.floor((ay - y0) * S)), j1 = Math.min(h, Math.ceil((ay + ah - y0) * S));
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const x = x0 + (i + .5) / S, y = y0 + (j + .5) / S; let on = 0;
      if (q.kind === 0) { const u = q.px[0] + (x - ax) / q.s | 0, v = q.px[1] + (y - ay) / q.s | 0; on = u >= 0 && v >= 0 && u < SHEET[0] && v < SHEET[1] && sheet[v * SHEET[0] + u] > edge ? 1 : 0; } else if (q.kind === 1) on = (x - q.box[0]) ** 2 + (y - q.box[1]) ** 2 < (q.box[2] + 1.1) ** 2 ? 1 : 0; else on = 1;
      if (on) M[j * w + i] = 1; } }
  return { x0, y0, x1, y1, at: (x, y) => { const i = (x - x0) * S | 0, j = (y - y0) * S | 0; return i >= 0 && j >= 0 && i < w && j < h ? M[j * w + i] : 0; } };
}

/* ---------- into pieces ---------- */
const size = t => Math.abs((t[2] - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (t[3] - t[1])) / 2;
function halve(t, rnd) { const L = [0, 1, 2].map(i => { const j = (i + 1) % 3; return (t[j * 2] - t[i * 2]) ** 2 + (t[j * 2 + 1] - t[i * 2 + 1]) ** 2; }), i = L[0] >= L[1] ? (L[0] >= L[2] ? 0 : 2) : L[1] >= L[2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, f = .32 + .36 * rnd(), mx = t[i * 2] + (t[j * 2] - t[i * 2]) * f, my = t[i * 2 + 1] + (t[j * 2 + 1] - t[i * 2 + 1]) * f; return [[t[i * 2], t[i * 2 + 1], mx, my, t[k * 2], t[k * 2 + 1]], [mx, my, t[j * 2], t[j * 2 + 1], t[k * 2], t[k * 2 + 1]]]; }
/* items: what's on the screen   n: how many pieces   hits: where the cracks come from. Gives n triangles, 6 numbers each, in rows from left to right */
export function shatter(items, n, hits, rnd) {
  const free = items.filter(q => q.kind < 2), M = mask(items), groups = [...(free.length ? [free] : []), ...items.filter(q => q.kind === 2).map(q => [q])]; let T = [];
  for (const G of groups) { let P; const lo = G[0].kind === 2; if (lo) P = whole(...G[0].rect); else { const m = mask(G); P = whole(m.x0, m.y0, m.x1 - m.x0, m.y1 - m.y0, 1); } const [X, Y] = [Math.max(...P[0].v.map(v => v[0])) - Math.min(...P[0].v.map(v => v[0])), Math.max(...P[0].v.map(v => v[1])) - Math.min(...P[0].v.map(v => v[1]))], D = Math.hypot(X, Y);
    hits(G, D).forEach(([x, y], k) => { P = crack(P, { x, y, hit: k, far: D * 1.2, rays: 9 + (rnd() * 5 | 0), rings: [.04, .10, .2, .36, .6].map(r => r * D), rnd }); }); for (const p of P) { const c = middle(p.v); p.v.forEach((a, i) => { const b = p.v[(i + 1) % p.v.length]; T.push([c[0], c[1], a[0], a[1], b[0], b[1]]); }); } }
  // how much of a triangle is glass. Looked at every pixel and a half, corners and edges too, or a thin sliver at the rim would be missed and leave a notch
  const cover = t => { const ux = t[2] - t[0], uy = t[3] - t[1], vx = t[4] - t[0], vy = t[5] - t[1], m = Math.min(16, Math.max(3, Math.ceil(Math.sqrt(Math.max(ux * ux + uy * uy, vx * vx + vy * vy, (ux - vx) ** 2 + (uy - vy) ** 2)) / 1.5))); let k = 0; for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) k += M.at(t[0] + (ux * i + vx * j) / m, t[1] + (uy * i + vy * j) / m); return k * 2 / ((m + 1) * (m + 2)); };
  // first small enough that none can jump over a stroke, then always the biggest one, give or take some luck, so there are big shards and dust
  const e = free.length ? Math.max(...free.map(q => q.box[1] || q.box[2])) : 0, most = free.length ? (e * 1.9) ** 2 / 2 : 1e9; { const out = []; while (T.length) { const t = T.pop(); if (size(t) > most) T.push(...halve(t, rnd)); else out.push(t); } T = out; }
  const heap = [], luck = () => Math.exp((rnd() + rnd() + rnd() - 1.5) * 1.7), push = t => { const s = size(t) * cover(t); if (!s) return; heap.push({ t, s: s * luck() }); let i = heap.length - 1; while (i) { const p = i - 1 >> 1; if (heap[p].s >= heap[i].s) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c].s > heap[m].s) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t.t; };
  for (const t of T) push(t); let guard = n * 6; while (heap.length < n && heap.length && guard--) { const [a, b] = halve(pop(), rnd); push(a); push(b); } if (heap.length > n) { heap.sort((a, b) => b.s - a.s); heap.length = n; } while (heap.length && heap.length < n) heap.push(heap[heap.length * rnd() | 0]);
  return order(heap.map(h => h.t));
}
/* left to right in columns, and top to bottom in each. Two screens in the same order trade pieces without everything crossing over */
export function order(T) { const cx = t => t[0] + t[2] + t[4], cy = t => t[1] + t[3] + t[5], n = T.length, cols = Math.max(1, Math.round(Math.sqrt(n) * .8)); T.sort((a, b) => cx(a) - cx(b)); const out = new Float32Array(n * 6); for (let c = 0; c < cols; c++) { const i = Math.round(c * n / cols), j = Math.round((c + 1) * n / cols); T.slice(i, j).sort((a, b) => cy(a) - cy(b)).forEach((t, k) => out.set(t, (i + k) * 6)); } return out; }
