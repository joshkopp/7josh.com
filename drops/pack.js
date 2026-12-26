// Fits everybody into the number. Drops never overlap and none sticks out over the edge: the big ones go in first, each
// touching the edge or a neighbour, then smaller and smaller ones fill the gaps until everyone has a place.
// Runs in a worker, so nothing on the page waits for it.
export function pack({ on, w, h, n, seed = 7 }) { // on: 1 where the number is
  let s = seed >>> 0; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* how far every pixel is from the edge (Felzenszwalb and Huttenlocher) */
  const INF = 1e9, room = new Float32Array(w * h), L = Math.max(w, h), f = new Float64Array(L), v = new Int32Array(L), z = new Float64Array(L + 1); let area = 0;
  const line = (m, get, put) => { for (let i = 0; i < m; i++) f[i] = get(i); let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < m; q++) { let x; do { x = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (x <= z[k] && --k >= 0); k++; v[k] = q; z[k] = x; z[k + 1] = INF; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; put(q, (q - v[k]) ** 2 + f[v[k]]); } };
  for (let i = 0; i < w * h; i++) { room[i] = on[i] ? INF : 0; area += on[i]; }
  for (let x = 0; x < w; x++) line(h, y => room[y * w + x], (y, d) => { room[y * w + x] = d; }); for (let y = 0; y < h; y++) { const o = y * w; line(w, x => room[o + x], (x, d) => { room[o + x] = d; }); }
  for (let i = 0; i < w * h; i++) room[i] = room[i] > 0 ? Math.sqrt(room[i]) - .5 : 0;
  const deep = room.slice(), thick = deep.reduce((a, b) => Math.max(a, b), 1), slope = (i, d) => (deep[i + d] || 0) - (deep[i - d] || 0);
  /* the biggest a drop may get, so that the smallest is still a drop */
  const even = Math.sqrt(area * .8 / Math.PI / n), cap = even * 3.1, STEP = 4, out = new Float32Array(n * 4), shelf = Array.from({ length: Math.ceil(cap * STEP) + 2 }, () => []), top = shelf.length - 1, slot = d => Math.min(top, Math.floor(d * STEP)); let got = 0;
  for (let i = 0; i < w * h; i++) if (room[i] >= .5) shelf[slot(room[i])].push(i);
  for (let a = top; a > 1 && got < n; a--) { const l = shelf[a]; while (l.length && got < n) {
    const j = rnd() * l.length | 0, i = l[j]; l[j] = l[l.length - 1]; l.pop(); if (slot(room[i]) !== a) continue;          // somebody has moved in next to it since
    const x = i % w, y = (i - x) / w, r = Math.min(cap * (a === top ? .72 + .28 * rnd() : 1), room[i]), reach = r + a / STEP + .5, x0 = Math.max(0, Math.ceil(x - reach)), x1 = Math.min(w - 1, x + reach | 0), y0 = Math.max(0, Math.ceil(y - reach)), y1 = Math.min(h - 1, y + reach | 0);
    { const a = slope(i, 2), b = slope(i, 2 * w), l = Math.hypot(a, b) || 1, tilt = Math.sqrt(Math.max(0, 1 - (deep[i] / thick) ** 2)); out.set([x + .5, y + .5, r, .5 + .5 * tilt * (a * .62 + b * .78) / l], got++ * 4); }  // last: how far this place faces the lamp, as if the number stood up round like the letters do
    for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) { const k = v * w + u, was = room[k]; if (was <= 0) continue; const d = Math.hypot(u - x, v - y) - r; if (d < was) { room[k] = d; if (d >= .5) { const b = slot(d); if (b !== slot(was)) shelf[b].push(k); } } }
  } }
  return { spots: out.subarray(0, got * 4), got, cap, even, least: got ? out[got * 4 - 2] : 0 };
}
// the light around the number: its shape, small and out of focus. m: how far it reaches past the edges, in parts of the height
export const GLOW = .55;
export function glow({ on, w, h }) {
  const m = Math.round(h * GLOW), W = 96, H = Math.max(8, Math.round(W * (h + 2 * m) / (w + 2 * m))), k = (w + 2 * m) / W; let a = new Float32Array(W * H), b = new Float32Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on[y * w + x]) a[Math.min(H - 1, (y + m) / k | 0) * W + Math.min(W - 1, (x + m) / k | 0)] += 1 / k / k;
  for (const [r, times] of [[1, 2], [3, 2]]) for (let t = 0; t < times; t++) for (const [d, n] of [[1, W], [W, H]]) { for (let i = 0; i < W * H; i++) { const at = d === 1 ? i % W : i / W | 0; let s = 0; for (let j = -r; j <= r; j++) if (at + j >= 0 && at + j < n) s += a[i + j * d]; b[i] = s / (2 * r + 1); } [a, b] = [b, a]; }
  return { W, H, data: Uint8Array.from(a, v => Math.min(255, v * 330)) };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const o = pack(e.data); postMessage({ key: e.data.key, spots: o.spots.slice(), got: o.got, light: glow(e.data) }); };
