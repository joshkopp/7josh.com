// The pane between you and the page. Four hits: it cracks, it cracks more, pieces drop out, it goes.
import { crack, whole, area, middle, crumble } from './crack.js?v=4';

const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], unit = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
export const spin = (q, w, dt) => { const a = Math.hypot(...w) * dt; if (a < 1e-7) return q; const s = Math.sin(a / 2) / (a / dt); return unit(mul([w[0] * s, w[1] * s, w[2] * s, Math.cos(a / 2)], q)); };
const swing = (q, [x, y, z]) => { const a = q[1] * z - q[2] * y + q[3] * x, b = q[2] * x - q[0] * z + q[3] * y, c = q[0] * y - q[1] * x + q[3] * z; return [x + 2 * (q[1] * c - q[2] * b), y + 2 * (q[2] * a - q[0] * c), z + 2 * (q[0] * b - q[1] * a)]; };
const MAX = 900;

export class Pane {
  constructor(gl, rnd = Math.random) { this.gl = gl; this.rnd = rnd; this.b = gl.createBuffer(); this.vao = gl.createVertexArray(); this.n = 0; this.hits = []; this.G = 1800;
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); [[0, 3, 0], [1, 4, 12], [2, 2, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); }); gl.bindVertexArray(null);
    this.data = new Float32Array(MAX * 12); this.pose = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pose); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MAX, 3, 0, gl.RGBA, gl.FLOAT, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); }
  set(x, y, w, h, r) { this.box = [x, y, w, h]; this.size = Math.hypot(w, h); this.hits = []; this.gone = false; this.P = whole(x, y, w, h, r).map(p => this.body(p)); this.build(); }
  body(p, from) { const c = middle(p.v); let at = [0, 0, 0]; if (from) { const d = [c[0] - from.c[0], c[1] - from.c[1], 0], t = swing(from.q, d); at = from.at.map((v, i) => v + t[i] - d[i]); }       // a piece of a leaning piece starts out exactly where it was
    return { ...p, c, a: area(p.v), at, v3: [0, 0, 0], q: from ? from.q.slice() : [0, 0, 0, 1], w: [0, 0, 0], lean: from ? from.lean.slice() : [0, 0], push: at.slice(), free: false, wait: 0, glow: 0, luck: this.rnd() }; }
  build() { // front, back and the sides between them
    const V = []; this.P.forEach((p, i) => { const n = p.v.length, [cx, cy] = p.c; let turn = 0; for (let k = 0; k < n; k++) { const a = p.v[k], b = p.v[(k + 1) % n]; turn += a[0] * b[1] - b[0] * a[1]; } const s = turn > 0 ? 1 : -1;
      for (let k = 0; k < n; k++) { const a = p.v[k], b = p.v[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue; const nx = (b[1] - a[1]) / l * s, ny = (a[0] - b[0]) / l * s, h = Math.abs((cx - a[0]) * nx + (cy - a[1]) * ny), by = p.by[k];
        for (const f of [0, 2]) { const z = f ? -1 : 0; V.push(cx, cy, z, h, by, f, i, nx, ny, a[0], a[1], z, 0, by, f, i, nx, ny, b[0], b[1], z, 0, by, f, i, nx, ny); }
        for (const [q, z] of [[a, 0], [b, 0], [a, -1], [b, 0], [b, -1], [a, -1]]) V.push(q[0], q[1], z, 0, by, 1, i, nx, ny); } });
    const gl = this.gl; this.n = V.length / 9; gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); }

  /* k: which hit this is, 0 to 3 */
  hit(x, y, k) {
    const D = this.size, r = this.rnd, S = Math.min(1.5, Math.max(1, D / 900)), far = D * [.95, .44, .52, 1.1][k], rays = [9, 9, 11, 13][k] + (r() * 2 | 0), rings = [[11, 32, 82, 190, 420], [11, 30, 70, 150, 300], [13, 34, 78, 165, 320, 620], [14, 34, 70, 130, 230, 380, 620]][k].map(v => v * S); this.hits.push({ x, y, t: 0, hard: [.55, .75, 1, 1.25][k], run: 0 });
    const old = this.P, list = old.filter(p => !p.free), fell = old.filter(p => p.free), key = new Map(); list.forEach(p => p.v.forEach(v => key.set(v, p))); const cut = []; for (const p of list) for (const q of crack([{ v: p.v, by: p.by }], { x, y, hit: k, far, rays, rings, rnd: r })) cut.push(q.v === p.v ? p : this.body(q, p));
    const near = p => Math.hypot(p.c[0] - x, p.c[1] - y); this.P = [...fell, ...cut.slice(0, MAX - fell.length)];
    for (const p of cut) { const l = near(p), f = Math.exp(-l / (D * .20)) * [.5, .7, 1, 1.2][k], dx = (p.c[0] - x) / (l || 1), dy = (p.c[1] - y) / (l || 1), late = Math.max(0, l - 20) / (D * 7);
      // the pane is dented where it was hit: pieces lean toward the middle of it and sit a bit further back
      const j = () => (r() - .5) * 2; p.lean = [p.lean[0] - dy * f * .10 + j() * .022 * (f + .25), p.lean[1] + dx * f * .10 + j() * .022 * (f + .25)]; p.push = [p.push[0] + dx * f * 1.6 + j() * .3, p.push[1] + dy * f * 1.6 + j() * .3, p.push[2] - f * 16]; p.w[0] += j() * 5 * f; p.w[1] += j() * 5 * f; p.v3[2] -= 240 * f; p.glow = Math.max(p.glow, .30 * f); p.late = late;
      if (k < 3 && !p.free) { const small = p.a < [120, 420, 1500][k] * S * S, drop = small && l < [16, 46, 105][k] * S ? [.95, .75, .62][k] : small && l < 260 * S && k === 2 ? .10 : 0; if (r() < drop) this.loose(p, x, y, late + r() * [.05, .22, .55][k], [130, 200, 280][k]); } }
    this.build(); return cut.length; }
  loose(p, x, y, wait, kick) { const r = this.rnd, l = Math.hypot(p.c[0] - x, p.c[1] - y) || 1, j = () => (r() - .5) * 2; p.free = true; p.wait = wait; p.go = { v: [(p.c[0] - x) / l * kick * r() + j() * 50, (p.c[1] - y) / l * kick * r() * .6 - 50 * r(), 120 + 340 * r()], w: [j() * 6, j() * 6, j() * 3] }; }
  /* the last hit: everything goes at once, away from where it landed and toward you */
  burst(x, y) { const r = this.rnd, D = this.size; for (const p of this.P) { if (p.free) continue; const dx = p.c[0] - x, dy = p.c[1] - y, l = Math.hypot(dx, dy) || 1, f = Math.exp(-l / (D * .34)), j = () => (r() - .5) * 2, big = Math.min(1, Math.sqrt(p.a) / 110), out = (.10 + .55 * f * r()) * D * (1 - .35 * big); p.free = true; p.wait = .01 + l / (D * 6); p.go = { v: [dx / l * out + j() * D * .06, dy / l * out + j() * D * .06 - D * .10, D * (-.10 + 1.15 * r() * r() * (.4 + f)) * (1 - big * .4)], w: [j() * (8 - 4.5 * big) + dy / l * 2.4, j() * (8 - 4.5 * big) - dx / l * 2.4, j() * 2.6] }; p.glow = .35 * f; } this.gone = true; }

  step(dt) { for (const h of this.hits) { h.t += dt; h.run = h.t * this.size * 7; }
    for (const p of this.P) { p.glow *= Math.exp(-dt * 7);
      if (p.free) { if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0 && p.go) { p.v3 = p.go.v; p.w = p.go.w; } continue; } p.v3[1] += this.G * dt; const d = Math.exp(-dt * .35); p.v3[0] *= d; p.v3[2] *= d; for (let c = 0; c < 3; c++) p.at[c] += p.v3[c] * dt; p.q = spin(p.q, p.w, dt); continue; }
      // still in the frame: it hangs on to its place and rattles. But only once the crack has got to it
      if (p.late > 0) { p.late -= dt; continue; }
      const A = 2 * p.q[0], B = 2 * p.q[1], k = 900, c = 26; p.w[0] += ((p.lean[0] - A) * k - p.w[0] * c) * dt; p.w[1] += ((p.lean[1] - B) * k - p.w[1] * c) * dt; p.w[2] *= Math.exp(-dt * 12); p.q = spin(p.q, p.w, dt); for (let i = 0; i < 3; i++) { p.v3[i] += ((p.push[i] - p.at[i]) * 700 - p.v3[i] * 30) * dt; p.at[i] += p.v3[i] * dt; } }
    const H = this.box[1] + this.box[3] + 400, n = this.P.length; if (this.P.some(p => p.free && p.at[1] + p.c[1] > H + 600)) { this.P = this.P.filter(p => !(p.free && p.at[1] + p.c[1] > H + 600)); if (this.P.length !== n) this.build(); } }
  draw(u, unit) { const gl = this.gl, D = this.data, n = Math.min(MAX, this.P.length); if (!n) return; for (let i = 0; i < n; i++) { const p = this.P[i]; D.set([p.at[0], p.at[1], p.at[2], p.glow], i * 4); D.set(p.q, (MAX + i) * 4); D.set([p.c[0], p.c[1], p.free && p.wait <= 0 ? 1 : 0, p.luck], (2 * MAX + i) * 4); }
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.pose); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MAX, 3, gl.RGBA, gl.FLOAT, D); gl.uniform1i(u.uPose, unit);
    const h = new Float32Array(24); this.hits.forEach((q, i) => h.set([q.x, q.y, q.run, q.hard], i * 4)); gl.uniform4fv(u['uHit[0]'], h); gl.bindVertexArray(this.vao); gl.enable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, this.n); gl.bindVertexArray(null); }

  /* the same glass in exactly n small pieces, each where it is right now: corners, middle, and how it's turned */
  crumbs(n) { const T = [], r = this.rnd; this.P.forEach((p, from) => { const D = Math.sqrt(p.a), j = () => (r() - .5) * D * .6; let Q = [{ v: p.v, by: p.by }]; if (D > this.size * .035) Q = crack(Q, { x: p.c[0] + j(), y: p.c[1] + j(), hit: 0, far: 1e9, rays: 5 + (r() * 4 | 0), rings: [.14, .36, .7].map(k => k * D), rnd: r }); for (const q of Q) { const c = middle(q.v); q.v.forEach((a, i) => T.push({ v: [c, a, q.v[(i + 1) % q.v.length]], from })); } }); return crumble(T, n, this.rnd).map(({ v, from }) => { const p = this.P[from], c = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3], q = p.q, w = swing(q, [c[0] - p.c[0], c[1] - p.c[1], 0]); return { at: [p.c[0] + w[0] + p.at[0], p.c[1] + w[1] + p.at[1], w[2] + p.at[2]], q, v: v.map(a => [a[0] - c[0], a[1] - c[1]]) }; }); }
}
