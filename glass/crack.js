// How the pane breaks. A hit sends straight cracks out from where it landed, and short ones join them up around it, like in real glass.
// A crack stops where it meets an older one, so every hit only divides the pieces it reaches.
// A piece is a convex polygon: { v: [[x, y], ...], by: [which hit made the edge from corner i to the next, -1 for the rim of the pane] }

export const area = v => { let a = 0; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
export const middle = v => { let x = 0, y = 0, a = 0; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length], c = p[0] * q[1] - q[0] * p[1]; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; a += c; } if (Math.abs(a) < 1e-6) return v.reduce((s, p) => [s[0] + p[0] / v.length, s[1] + p[1] / v.length], [0, 0]); return [x / 3 / a, y / 3 / a]; };
const inside = (v, x, y) => { let s = 0; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length], c = (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); if (c > 0) s++; else if (c < 0) s--; } return Math.abs(s) === v.length; };
export const reach = (v, x, y) => { if (inside(v, x, y)) return 0; let m = 1e9; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(p[0] + dx * t - x, p[1] + dy * t - y)); } return m; };

// keep what's on the side of the line where a * x + b * y >= c. The new edge belongs to this hit
function cut(P, a, b, c, hit) {
  const v = [], by = [], n = P.v.length; for (let i = 0; i < n; i++) { const p = P.v[i], q = P.v[(i + 1) % n], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c;
    if (dp >= 0) { v.push(p); by.push(P.by[i]); } if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq), x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; if (dp >= 0) { v.push(x); by.push(hit); } else { v.push(x); by.push(P.by[i]); } } }
  return v.length > 2 ? { v, by } : null;
}

/* hit: where, which one it is (0, 1, 2 ...), how far it reaches, how many cracks leave from it, and the sizes of the rings around it */
export function crack(pieces, { x, y, hit, far, rays, rings, rnd }) {
  const A = []; { const off = rnd() * 6.2832; for (let i = 0; i < rays; i++) A.push(off + (i + (rnd() - .5) * .62) / rays * 6.2832); }
  const R = rings.map(r => A.map(() => r * (.78 + .44 * rnd()))), fork = A.map((a, i) => { const b = i + 1 < rays ? A[i + 1] : A[0] + 6.2832; return { at: 1 + (rnd() * (rings.length - 1) | 0), a: a + (b - a) * (.36 + .28 * rnd()), on: rnd() < .72 }; }), join = R.map((_, j) => A.map(() => j < 2 || rnd() < .86 - j * .11));
  const out = []; for (const P of pieces) {
    const d = reach(P.v, x, y); if (d > 0 && (d > far || rnd() > Math.exp(-d / far * 1.6))) { out.push(P); continue; }
    let any = false; const got = []; for (let i = 0; i < rays; i++) {
      const a = A[i], b = i + 1 < rays ? A[i + 1] : A[0] + 6.2832, ii = (i + 1) % rays, half = (s, t, p) => { let q = cut(p, -Math.sin(s), Math.cos(s), -Math.sin(s) * x + Math.cos(s) * y, hit); if (q) q = cut(q, Math.sin(t), -Math.cos(t), Math.sin(t) * x - Math.cos(t) * y, hit); return q; };
      const W = half(a, b, P); if (!W) continue; let rest = W; // from the middle out: everything nearer than the next ring is a piece of its own
      for (let j = 0; j <= rings.length && rest; j++) { let near = rest; if (j < rings.length) { if (!join[j][i]) continue; const p = [x + Math.cos(a) * R[j][i], y + Math.sin(a) * R[j][i]], q = [x + Math.cos(b) * R[j][ii], y + Math.sin(b) * R[j][ii]], nx = q[1] - p[1], ny = p[0] - q[0], c = nx * p[0] + ny * p[1], s = nx * x + ny * y < c ? 1 : -1; near = cut(rest, -nx * s, -ny * s, -c * s, hit); rest = cut(rest, nx * s, ny * s, c * s, hit); }
        if (!near) continue; const f = fork[i]; if (f.on && j >= f.at) { for (const h of [half(a, f.a, near), half(f.a, b, near)]) if (h) { got.push(h); any = true; } } else { got.push(near); any = true; } if (j === rings.length) rest = null; } }
    if (any) out.push(...got.filter(p => area(p.v) > 2.5)); else out.push(P);
  } return out;
}

/* a rectangle with round corners, as one piece */
export function whole(x, y, w, h, r) { const v = []; for (const [cx, cy, a] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let i = 0; i <= 8; i++) { const t = (a + i * 11.25) / 57.29578; v.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return [{ v, by: v.map(() => -1) }]; }

/* split triangles until there are exactly n: always the biggest, across its longest side */
export function crumble(tris, n, rnd) {
  const size = t => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])), heap = []; const up = i => { while (i) { const p = i - 1 >> 1; if (heap[p].s >= heap[i].s) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, push = (v, from) => { heap.push({ v, from, s: size(v) }); up(heap.length - 1); };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c].s > heap[m].s) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  for (const t of tris) push(t.v, t.from); while (heap.length < n) { const { v, from } = pop(); let k = 0, L = 0; for (let i = 0; i < 3; i++) { const l = Math.hypot(v[(i + 1) % 3][0] - v[i][0], v[(i + 1) % 3][1] - v[i][1]); if (l > L) { L = l; k = i; } } const a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3], t = .36 + .28 * rnd(), m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; push([a, m, c], from); push([m, b, c], from); }
  while (heap.length > n) { let m = heap.length - 1; for (let i = heap.length >> 1; i < heap.length; i++) if (heap[i].s < heap[m].s) m = i; heap.splice(m, 1); } return heap;
}
