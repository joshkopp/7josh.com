// The pane between you and the page. The first three hits crack it. The last crack runs around every letter, so when the pane comes down, the name is what's left of it.
import { crack, whole, area, middle } from './crack.js?v=6';

const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], unit = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
export const spin = (q, w, dt) => { const a = Math.hypot(...w) * dt; if (a < 1e-7) return q; const s = Math.sin(a / 2) / (a / dt); return unit(mul([w[0] * s, w[1] * s, w[2] * s, Math.cos(a / 2)], q)); };
const swing = (q, [x, y, z]) => { const a = q[1] * z - q[2] * y + q[3] * x, b = q[2] * x - q[0] * z + q[3] * y, c = q[0] * y - q[1] * x + q[3] * z; return [x + 2 * (q[1] * c - q[2] * b), y + 2 * (q[2] * a - q[0] * c), z + 2 * (q[0] * b - q[1] * a)]; };
const way = v => { let t = 0; for (let k = 0; k < v.length; k++) { const a = v[k], b = v[(k + 1) % v.length]; t += a[0] * b[1] - b[0] * a[1]; } return t > 0 ? 1 : -1; };
const holds = (v, s, x, y) => { for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length]; if (((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) * s < 0) return false; } return true; };
// the part of the line from a to b that runs through a piece
const through = (v, s, a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1]; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length], nx = (p[1] - q[1]) * s, ny = (q[0] - p[0]) * s, d = (a[0] - p[0]) * nx + (a[1] - p[1]) * ny, k = dx * nx + dy * ny; if (Math.abs(k) < 1e-9) { if (d < 0) return null; continue; } const t = -d / k; if (k > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t0 >= t1) return null; } return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]]; };
const MAX = 1800, WIDE = 10;

export class Pane {
  constructor(gl, rnd = Math.random) { this.gl = gl; this.rnd = rnd; this.b = gl.createBuffer(); this.vao = gl.createVertexArray(); this.n = this.nIn = 0; this.P = []; this.hits = []; this.G = 2100; this.letters = null;
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); [[0, 3, 0], [1, 4, 12], [2, 3, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, WIDE * 4, o); }); gl.bindVertexArray(null);
    this.data = new Float32Array(MAX * 12); this.pose = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pose); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MAX, 3, 0, gl.RGBA, gl.FLOAT, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); }
  set(x, y, w, h, r) { this.box = [x, y, w, h]; this.r = r; this.size = Math.hypot(w, h); this.hits = []; this.P = whole(x, y, w, h, r).map(p => this.body(p)); this.build(); }
  body(p, from) { const c = middle(p.v); let at = [0, 0, 0]; if (from) { const d = [c[0] - from.c[0], c[1] - from.c[1], 0], t = swing(from.q, d); at = from.at.map((v, i) => v + t[i] - d[i]); }       // a piece of a leaning piece starts out exactly where it was
    return { ...p, c, a: area(p.v), at, v3: [0, 0, 0], q: from ? from.q.slice() : [0, 0, 0, 1], w: [0, 0, 0], lean: from ? from.lean.slice() : [0, 0], push: at.slice(), free: false, wait: 0, glow: 0, half: 0, luck: this.rnd() }; }
  build() { // front, back and the sides between them. The parts that stay up come first
    const V = []; let i = 0, up = -1; for (const p of this.P) { const n = p.v.length, [cx, cy] = p.c, s = way(p.v), H = p.half; if (H < 1 && up < 0) up = V.length / WIDE;
      for (let k = 0; k < n; k++) { const a = p.v[k], b = p.v[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue; const nx = (b[1] - a[1]) / l * s, ny = (a[0] - b[0]) / l * s, h = Math.abs((cx - a[0]) * nx + (cy - a[1]) * ny), by = p.by[k];
        for (const f of [0, 2]) { const z = f ? -1 : 0; V.push(cx, cy, z, h, by, f, i, nx, ny, H, a[0], a[1], z, 0, by, f, i, nx, ny, H, b[0], b[1], z, 0, by, f, i, nx, ny, H); }
        for (const [q, z] of [[a, 0], [b, 0], [a, -1], [b, 0], [b, -1], [a, -1]]) V.push(q[0], q[1], z, 0, by, 1, i, nx, ny, H); }
      if (p.walls) for (const [a, b, nx, ny] of p.walls) for (const [q, z] of [[a, 0], [b, 0], [a, -1], [b, 0], [b, -1], [a, -1]]) V.push(q[0], q[1], z, 0, -2, 1, i, nx * H, ny * H, H); i++; }
    const gl = this.gl; this.n = V.length / WIDE; this.nIn = up < 0 ? this.n : up; gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); }
  /* is there a bit of a letter in this piece? Then it can't fall out before its time */
  lettered(p) { const M = this.letters; if (!M) return false; const [cx, cy] = p.c; if (M.at(cx, cy)) return true; for (let i = 0; i < p.v.length; i++) { const a = p.v[i], b = p.v[(i + 1) % p.v.length]; for (let k = 0; k < 4; k++) { const x = a[0] + (b[0] - a[0]) * k / 4, y = a[1] + (b[1] - a[1]) * k / 4; if (M.at(x, y) || M.at((x + cx) / 2, (y + cy) / 2)) return true; } } return false; }

  /* k: which hit this is, 0 to 3 */
  hit(x, y, k) {
    const D = this.size, r = this.rnd, S = Math.min(1.5, Math.max(1, D / 900)), far = D * [.95, .44, .52, 1.1][k], rays = [9, 9, 11, 13][k] + (r() * 2 | 0), rings = [[11, 32, 82, 190, 420], [11, 30, 70, 150, 300], [13, 34, 78, 165, 320, 620], [14, 34, 70, 130, 230, 380, 620]][k].map(v => v * S); this.hits.push({ x, y, t: 0, hard: [.55, .75, 1, 1.25][k], run: 0 });
    const old = this.P.filter(p => !(p.free && p.at[1] + p.c[1] > this.box[3] + 700)), list = old.filter(p => !p.free), fell = old.filter(p => p.free), cut = []; for (const p of list) for (const q of crack([{ v: p.v, by: p.by }], { x, y, hit: k, far, rays, rings, rnd: r })) cut.push(q.v === p.v ? p : this.body(q, p));
    const near = p => Math.hypot(p.c[0] - x, p.c[1] - y); this.P = [...fell, ...cut.slice(0, MAX / 2 - fell.length)];
    for (const p of cut) { const l = near(p), f = Math.exp(-l / (D * .20)) * [.5, .7, 1, 1.2][k], dx = (p.c[0] - x) / (l || 1), dy = (p.c[1] - y) / (l || 1), late = Math.max(0, l - 20) / (D * 7);
      // the pane is dented where it was hit: pieces lean toward the middle of it and sit a bit further back
      const j = () => (r() - .5) * 2; p.lean = [p.lean[0] - dy * f * .10 + j() * .022 * (f + .25), p.lean[1] + dx * f * .10 + j() * .022 * (f + .25)]; p.push = [p.push[0] + dx * f * 1.6 + j() * .3, p.push[1] + dy * f * 1.6 + j() * .3, p.push[2] - f * 16]; p.w[0] += j() * 5 * f; p.w[1] += j() * 5 * f; p.v3[2] -= 240 * f; p.glow = Math.max(p.glow, .30 * f); p.late = late;
      if (k < 3 && !p.free) { const small = p.a < [120, 420, 1500][k] * S * S, drop = small && l < [16, 46, 105][k] * S ? [.95, .75, .62][k] : small && l < 260 * S && k === 2 ? .10 : 0; if (r() < drop && !this.lettered(p)) { p.free = true; p.wait = late + r() * [.05, .22, .55][k]; const kick = [130, 200, 280][k]; p.go = { v: [dx * kick * r() + j() * 50, dy * kick * r() * .6 - 50 * r(), 120 + 340 * r()], w: [j() * 6, j() * 6, j() * 3] }; } } }
    this.build(); return cut.length; }

  /* everything that isn't part of a letter comes down. M: where the letters are   lines: their outlines */
  cut(x, y, M, lines) {
    const segs = lines.flatMap(l => l.map((a, i) => { const b = l[(i + 1) % l.length], k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = (b[1] - a[1]) / k, ny = (a[0] - b[0]) / k; if (M.at((a[0] + b[0]) / 2 + nx * 3, (a[1] + b[1]) / 2 + ny * 3)) { nx = -nx; ny = -ny; } return { a, b, nx, ny, x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; })), ins = [], outs = [], r = this.rnd, D = this.size, j = () => (r() - .5) * 2;
    for (const p of this.P) { if (p.free) { outs.push(p); continue; } const xs = p.v.map(v => v[0]), ys = p.v.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = way(p.v), W = []; let a = 0, b = 0;
      if (x1 < M.x0 || x0 > M.x1 || y1 < M.y0 || y0 > M.y1) b = 1; else { const st = Math.min(7, Math.max(1.5, Math.sqrt(p.a) / 7)); for (let v = y0 + st / 2; v < y1; v += st) for (let u = x0 + st / 2; u < x1; u += st) if (holds(p.v, s, u, v)) M.at(u, v) ? a++ : b++; if (!a && !b) M.at(...p.c) ? a++ : b++; for (const q of segs) { if (q.x1 < x0 || q.x0 > x1 || q.y1 < y0 || q.y0 > y1) continue; const t = through(p.v, s, q.a, q.b); if (t) W.push([...t, q.nx, q.ny]); } }
      const l = Math.hypot(p.c[0] - x, p.c[1] - y) || 1, dx = (p.c[0] - x) / l, dy = (p.c[1] - y) / l, f = Math.exp(-l / (D * .34));
      if (a || W.length) ins.push({ ...p, at: p.at.slice(), v3: [0, 0, 60 * f * j()], q: p.q.slice(), w: [j() * 2.4 * f, j() * 2.4 * f, 0], lean: [0, 0], push: [0, 0, 0], late: l / (D * 6), half: 1, walls: W });
      if (b || W.length) { const big = Math.min(1, Math.sqrt(p.a) / 110), out = (.05 + .34 * f * r()) * D * (1 - .35 * big); outs.push({ ...p, at: p.at.slice(), q: p.q.slice(), half: -1, walls: W, late: 0, free: true, wait: l / (D * 5) + r() * .10, glow: .22 * f, go: { v: [dx * out + j() * D * .05, dy * out * .7 + j() * D * .03 - D * .06 * r(), D * (.05 + .95 * r() * r() * (.35 + f)) * (1 - big * .35)], w: [j() * (7 - 4.2 * big) + dy * 2.2, j() * (7 - 4.2 * big) - dx * 2.2, j() * 2.2] } }); } }
    this.P = [...ins.slice(0, MAX / 2), ...outs].slice(0, MAX); this.build(); }

  step(dt) { for (const h of this.hits) { h.t += dt; h.run = h.t * this.size * 7; } const drag = Math.exp(-dt * .35);
    for (const p of this.P) { p.glow *= Math.exp(-dt * 7);
      if (p.free) { if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0 && p.go) { p.v3 = p.go.v; p.w = p.go.w; } continue; } p.v3[1] += this.G * dt; p.v3[0] *= drag; p.v3[2] *= drag; for (let c = 0; c < 3; c++) p.at[c] += p.v3[c] * dt; p.q = spin(p.q, p.w, dt); continue; }
      // still in the frame: it hangs on to its place and rattles. But only once the crack has got to it
      if (p.late > 0) { p.late -= dt; continue; }
      const A = 2 * p.q[0], B = 2 * p.q[1], k = 900, c = 26; p.w[0] += ((p.lean[0] - A) * k - p.w[0] * c) * dt; p.w[1] += ((p.lean[1] - B) * k - p.w[1] * c) * dt; p.w[2] *= Math.exp(-dt * 12); p.q = spin(p.q, p.w, dt); for (let i = 0; i < 3; i++) { p.v3[i] += ((p.push[i] - p.at[i]) * 700 - p.v3[i] * 30) * dt; p.at[i] += p.v3[i] * dt; } } }
  /* part: 'in' what stays up, 'out' what falls, or everything */
  draw(u, unit, part) { const gl = this.gl, D = this.data, n = Math.min(MAX, this.P.length); if (!n) return; for (let i = 0; i < n; i++) { const p = this.P[i]; D.set([p.at[0], p.at[1], p.at[2], p.glow], i * 4); D.set(p.q, (MAX + i) * 4); D.set([p.c[0], p.c[1], p.free && p.wait <= 0 ? 1 : 0, p.luck], (2 * MAX + i) * 4); }
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.pose); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MAX, 3, gl.RGBA, gl.FLOAT, D); gl.uniform1i(u.uPose, unit);
    const h = new Float32Array(24); this.hits.forEach((q, i) => h.set([q.x, q.y, q.run, q.hard], i * 4)); gl.uniform4fv(u['uHit[0]'], h); gl.bindVertexArray(this.vao); gl.enable(gl.DEPTH_TEST); const a = part === 'out' ? this.nIn : 0, b = part === 'in' ? this.nIn : this.n; if (b > a) gl.drawArrays(gl.TRIANGLES, a, b - a); gl.bindVertexArray(null); }
}
