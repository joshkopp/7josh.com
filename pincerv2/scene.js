// Draws the place and everything in it, in plain WebGL2. It's told where the camera is and what there is to see, and knows nothing about the chase.
// shaders.js is how things look, models.js their shapes, land.js the countryside.
import { grow, chart, MID, CLOSE, WIDE } from './land.js?v=1';
import { SPAN, mulberry32 } from './geom.js';
import * as X from './shaders.js?v=1';
import { CORNERS, blob, canopy, hut, racer, tagger } from './models.js?v=1';

function grain(n = 256) { // soft noise that repeats without a seam
  const r = mulberry32(3), out = new Uint8Array(n * n), sum = new Float32Array(n * n); let amp = 1, all = 0;
  for (let c = 8; c <= 128; c *= 2) { const g = Float32Array.from({ length: c * c }, r), s = c / n; for (let y = 0; y < n; y++) { const v = y * s, j = v | 0, b = v - j, w = b * b * (3 - 2 * b), j0 = j * c, j1 = ((j + 1) % c) * c; for (let x = 0; x < n; x++) { const u = x * s, i = u | 0, a = u - i, q = a * a * (3 - 2 * a), k = (i + 1) % c; sum[y * n + x] += amp * ((g[j0 + i] * (1 - q) + g[j0 + k] * q) * (1 - w) + (g[j1 + i] * (1 - q) + g[j1 + k] * q) * w); } } all += amp; amp *= 0.62; }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, ((sum[i] / all - 0.5) * 2.1 + 0.5) * 255)); return out;
}
// a flat ring of triangles for each step outwards. f: where a corner goes
const fan = (steps, n, f) => { const V = []; for (let k = 0; k + 1 < steps.length; k++) for (let i = 0; i < n; i++) { const p = (j, s) => f(Math.cos((j * 6.28318531) / n), Math.sin((j * 6.28318531) / n), steps[s]), q = [p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1)]; for (const c of [0, 1, 2, 0, 2, 3]) V.push(...q[c]); } return Float32Array.from(V); };

const LATE = 1100; // the first points of all lines are set aside, see aside()
const CLOSE_UP = 64; // pixels across. Anything bigger gets the finely cut model
export const grown = (z, f, least) => Math.max(1, (least * z) / (f * SPAN)); // drones are drawn at least this many pixels wide, or nobody would find them
export const DOT = 2, SQUARE = 3, DIAMOND = 4; // marks, see mark()

export class Scene {
  constructor(canvas, { detail = 2048 } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })); if (!gl) throw new Error('This browser has no WebGL 2');
    this.canvas = canvas; this.detail = Math.min(detail, gl.getParameter(gl.MAX_TEXTURE_SIZE)); this.L = grow(); this.crowd = 1; // crowd: how many of the trees to draw
    this.lines = new Float32Array(8 * 9000); this.glows = new Float32Array(8 * 700); this.halo = new Float32Array(8 * 40); this.px = 1; this.crafts = []; this.skin = null; this.t = 0; this.build();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.build(); this.lost = false; });
  }
  build() {
    const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, made = {};
    for (const [k, [v, f]] of Object.entries({ sky: X.SKY, ground: X.GROUND, tree: X.TREE, house: X.HOUSE, craft: X.CRAFT, prop: X.PROP, skin: X.SKIN, line: X.LINE, glow: X.GLOW, wall: X.WALL })) { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); made[k] = [p, a, b]; } // all of them first, so the graphics card can work on them at the same time
    this.P = {}; for (const k in made) { const [p, a, b] = made[k]; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${k}: ${gl.getShaderInfoLog(a) || ''} ${gl.getShaderInfoLog(b) || ''} ${gl.getProgramInfoLog(p) || ''}`); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); } this.P[k] = { p, u }; }
    const buf = (d, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, use); return b; };
    const vao = (L) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [i, b, n, stride, off, div] of L) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return v; }; // L: [place, buffer, how many numbers, of how many in a row, starting where, one per copy]
    const plain = (d, n) => ({ v: vao([[0, buf(d), n, n, 0]]), n: d.length / n });
    this.dome = plain(fan([-0.03, 0.02, 0.12, 0.35, 0.75, 1], 40, (c, s, z) => { const r = Math.sqrt(Math.max(0, 1 - z * z)); return [c * r, s * r, z]; }), 3);
    this.floor = plain(fan([0, 60, 400, 2500, 9000, 32000], 40, (c, s, r) => [c * r, s * r]), 2);
    this.rim = plain(fan([0, 1], 72, (c, s, z) => [c, s, z]), 3);
    const { L } = this, r = mulberry32(9), wood = (g, I) => ({ v: vao([[0, buf(g), 3, 3, 0], [1, buf(Float32Array.from(I)), 4, 4, 0, 1]]), n: g.length / 3, k: I.length / 4 }); this.near = wood(blob(1, r), L.trees); this.far = wood(blob(0, r), L.far);
    const H = hut(), hb = buf(H), hi = buf(Float32Array.from(L.houses)); this.huts = { v: vao([[0, hb, 3, 6, 0], [1, hb, 3, 6, 3], [2, hi, 4, 8, 0, 1], [3, hi, 4, 8, 4, 1]]), n: H.length / 6, k: L.houses.length / 8 };
    const solid = (V) => { const b = buf(V); return { v: vao([[0, b, 3, 8, 0], [1, b, 3, 8, 3], [2, b, 2, 8, 6]]), n: V.length / 8 }; }, sail = solid(canopy()); this.shape = [[tagger(0), tagger(1)], [racer(0), racer(1)]].map((L) => L.map(solid)).concat([[sail, sail]]);
    const q = [], o = []; CORNERS.forEach(([i, j]) => { for (const c of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { q.push(...c); o.push(i, j, i * j); } }); this.props = vao([[0, buf(Float32Array.from(q)), 2, 2, 0], [1, buf(Float32Array.from(o)), 3, 3, 0]]);
    this.lb = buf(this.lines.byteLength, gl.DYNAMIC_DRAW); [this.lv, this.av] = [LATE * 8, 0].map((from) => vao([0, 1, 2, 3].map((i) => [i, this.lb, 4, 8, from + i * 8, 1]).concat([[4, this.lb, 4, 8, from + 12, 1], [5, this.lb, 4, 8, from + 20, 1]])));
    this.gb = buf(this.glows.byteLength, gl.DYNAMIC_DRAW); this.gv = vao([[0, this.gb, 4, 8, 0, 1], [1, this.gb, 4, 8, 4, 1]]); this.hb = buf(this.halo.byteLength, gl.DYNAMIC_DRAW); this.hv = vao([[0, this.hb, 4, 8, 0, 1], [1, this.hb, 4, 8, 4, 1]]); this.sb = null;
    const any = gl.getExtension('EXT_texture_filter_anisotropic'), sharp = any && Math.min(8, gl.getParameter(any.MAX_TEXTURE_MAX_ANISOTROPY_EXT)), tex = (unit, src, n, wrap) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (n) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, sharp);
    };
    const map = (size) => { const c = document.createElement('canvas'); c.width = c.height = this.detail; return chart(c, L, size); }; tex(0, grain(), 256, gl.REPEAT); tex(1, map(CLOSE), 0, gl.CLAMP_TO_EDGE); tex(2, map(WIDE), 0, gl.MIRRORED_REPEAT);
    const smooth = gl.getParameter(gl.SAMPLES) > 1; this.soft = smooth ? gl.SAMPLE_ALPHA_TO_COVERAGE : 0;
    for (const k in this.P) { const { p, u } = this.P[k]; gl.useProgram(p); if (u.uNoise) gl.uniform1i(u.uNoise, 0); if (u.uNear) { gl.uniform1i(u.uNear, 1); gl.uniform1i(u.uFar, 2); gl.uniform4f(u.uMap, ...MID, CLOSE, WIDE); } if (u.uCut) gl.uniform1f(u.uCut, smooth ? 0.02 : 0.5); }
    gl.enable(gl.SCISSOR_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // ---- what there is to see this time. Lines and lights are made anew for every picture
  clear() { this.late = this.gn = 0; this.ln = LATE; this.wall = 0; this.lamps(); this.real = [this.ln, this.gn]; }
  // For what only the drones' own cameras get to see, because their pictures are a moment old. add: draws it
  aside(add) { if (this.late > LATE - 420) return; const n = this.ln; this.ln = this.late; add(); this.late = this.ln; this.ln = n; }
  // P: points. w: pixels wide. c: color, 0 to 1. fade(u): how strong it is along the way
  line(P, w, c, fade = 1) { const L = this.lines, n = P.length; if (n < 2 || (this.ln + n + 2) * 8 > L.length) return; const at = (p, w, a) => { const o = this.ln++ * 8; L[o] = p[0]; L[o + 1] = p[1]; L[o + 2] = p[2]; L[o + 3] = w; L[o + 4] = c[0]; L[o + 5] = c[1]; L[o + 6] = c[2]; L[o + 7] = a; }; at(P[0], -1, 0); for (let i = 0; i < n; i++) { const u = i / (n - 1); at(P[i], typeof w === 'function' ? w(u) : w, typeof fade === 'function' ? fade(u) : fade); } at(P[n - 1], -1, 0); }
  // r: metres. soft: 0 is a hard point of light, 1 only a glow
  glow(p, r, c, soft = 0.5, k = 1) { if ((this.gn + 1) * 8 > this.glows.length) return; const o = this.gn++ * 8, G = this.glows; G[o] = p[0]; G[o + 1] = p[1]; G[o + 2] = p[2]; G[o + 3] = r; G[o + 4] = c[0] * k; G[o + 5] = c[1] * k; G[o + 6] = c[2] * k; G[o + 7] = soft; }
  mark(p, px, c, kind = DOT, k = 1) { this.glow(p, px, c, kind, k); } // a crisp little sign that stays the same size however far away it is. px: from its middle to its edge
  lamps() { // lights of the farms, and the windmills
    const { lamps: A, mills: M } = this.L; for (let i = 0; i < A.length; i += 5) this.glow([A[i], A[i + 1], A[i + 2]], 2.6 * A[i + 3], [0.93, 0.91, 0.86], 0.45, 0.42);
    const on = this.t % 2.4 < 0.7 ? 0.55 : 0.05, c = [0.055, 0.060, 0.068]; for (const [x, y, h, a] of M) { const hub = [x, y, h], s = this.t * 0.9 + a; this.line([[x, y, 0], hub], (u) => 2.2 - u, c, -1); for (let k = 0; k < 3; k++) { const b = s + k * 2.0944, l = h * 0.56; this.line([hub, [x + Math.cos(b) * l * 0.8, y + Math.cos(b) * l * 0.6, h + Math.sin(b) * l]], (u) => 1.8 - u, c, -1); } this.glow([x, y, h + 3], 4, [0.9, 0.93, 1], 0.4, on); }
  }
  size(w, h, px = 1) { this.px = px; const W = Math.max(1, Math.round(w * px)), H = Math.max(1, Math.round(h * px)); if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; } } // in page pixels, px: screen pixels in each
  // send this picture's lines and lights to the graphics card. Call once, after everything has been added
  ready() {
    const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.lb); if (this.late) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lines, 0, this.late * 8); gl.bufferSubData(gl.ARRAY_BUFFER, LATE * 32, this.lines, LATE * 8, (this.ln - LATE) * 8); gl.bindBuffer(gl.ARRAY_BUFFER, this.gb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.glows, 0, this.gn * 8); if (!this.skin || this.skin.a <= 0.004) return;
    if (!this.sb) { this.sb = gl.createBuffer(); this.sv = gl.createVertexArray(); gl.bindVertexArray(this.sv); gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); [0, 1, 2, 3].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.skin.index, gl.STATIC_DRAW); gl.bindVertexArray(null); } gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferData(gl.ARRAY_BUFFER, this.skin.data, gl.DYNAMIC_DRAW);
  }
  // V: the camera: eye, F, R, U, f (pixels), cx, cy. box: where on the page. bare: only what's really there. least: how small a drone may get
  draw(V, box, { crafts = this.crafts, bare = false, least = 0, k = 1 } = {}) {
    const gl = this.gl, [x, y, w, h] = box, P = this.P, Z = this.px, left = Math.round(x * Z), top = Math.round(y * Z), wide = Math.round((x + w) * Z) - left, high = Math.round((y + h) * Z) - top, low = this.canvas.height - top - high;
    const use = (o) => { gl.useProgram(o.p); const u = o.u; gl.uniform3fv(u.uE, V.eye); gl.uniform3fv(u.uF, V.F); gl.uniform3fv(u.uR, V.R); gl.uniform3fv(u.uU, V.U); gl.uniform4f(u.uP, (2 * V.f) / w, (2 * V.cx) / w - 1, (2 * V.f) / h, 1 - (2 * V.cy) / h); if (u.uT) gl.uniform1f(u.uT, this.t); if (u.uV) gl.uniform2f(u.uV, wide / 2, high / 2); if (u.uK) gl.uniform1f(u.uK, k * Z); return u; };
    const seen = crafts.map((c) => { const z = (c.p[0] - V.eye[0]) * V.F[0] + (c.p[1] - V.eye[1]) * V.F[1] + (c.p[2] - V.eye[2]) * V.F[2], s = grown(z, V.f, least) * (c.big || 1); return { ...c, z, s, px: (V.f * SPAN * s) / Math.max(z, 0.1) }; });
    gl.viewport(left, low, wide, high); gl.scissor(left, low, wide, high); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
    const all = (m, mode = gl.TRIANGLES) => { gl.bindVertexArray(m.v); gl.drawArrays(mode, 0, m.n); }; use(P.sky); all(this.dome);
    { const u = use(P.ground), at = new Float32Array(9), c = new Float32Array(9); seen.filter((q) => q.on && q.p[2] < 40).slice(0, 3).forEach((q, i) => { at.set(q.p, i * 3); c.set(q.c, i * 3); }); gl.uniform3fv(u.uD, at); gl.uniform3fv(u.uDC, c); all(this.floor); }
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); if (this.soft) gl.enable(this.soft); use(P.tree); for (const t of [this.near, this.far]) { gl.bindVertexArray(t.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, t.n, Math.round(t.k * (bare ? Math.min(1, this.crowd * 0.8) : this.crowd))); } if (this.soft) gl.disable(this.soft); gl.disable(gl.CULL_FACE);
    use(P.house); gl.bindVertexArray(this.huts.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, this.huts.n, this.huts.k);
    const near = seen.filter((c) => c.z > 0.1), each = (c, u) => { const m = c.m, l = (c.lift || 0) * c.s; gl.uniformMatrix3fv(u.uM, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]); gl.uniform3f(u.uO, c.p[0] + m[2] * l, c.p[1] + m[5] * l, c.p[2] + m[8] * l); gl.uniform1f(u.uS, c.s * (c.size || 1)); gl.uniform3fv(u.uC, c.c); gl.uniform1f(u.uL, c.on); if (u.uWho) gl.uniform1f(u.uWho, c.who ?? 2); };
    let u = use(P.craft); for (const c of near) { each(c, u); all(this.shape[c.shape][c.px > CLOSE_UP ? 1 : 0]); }
    gl.enable(gl.BLEND); gl.depthMask(false); if (this.wall) { u = use(P.wall); gl.uniform1f(u.uA, this.wall); gl.uniform1f(u.uH, 9); all(this.rim); }
    u = use(P.prop); gl.bindVertexArray(this.props); for (const c of near) if (c.shape < 2) { each(c, u); gl.drawArrays(gl.TRIANGLES, 0, 24); }
    if (!bare && this.skin && this.skin.a > 0.004) { u = use(P.skin); gl.uniformMatrix3fv(u.uQ, false, this.skin.colors); gl.uniform1f(u.uA, this.skin.a); gl.bindVertexArray(this.sv); gl.enable(gl.CULL_FACE); for (const back of [1, 0]) { gl.cullFace(back ? gl.FRONT : gl.BACK); gl.uniform1f(u.uSide, back ? 0.5 : 1); gl.drawElements(gl.TRIANGLES, this.skin.index.length, gl.UNSIGNED_SHORT, 0); } gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE); }
    const strip = (v, n) => { if (n < 1) return; gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }, G = this.halo; let n = 0;
    for (const c of near) { // the air around its lights
      if (!c.on || n > 38) continue; const m = c.m, one = (h, r, q, s, k) => { const o = n++ * 8; for (let i = 0; i < 3; i++) { G[o + i] = c.p[i] + m[i * 3 + 2] * h * c.s; G[o + 4 + i] = q[i] * k; } G[o + 3] = r * c.s; G[o + 7] = s; };
      one(0.01, 0.42, c.c, 1, (bare ? 0.12 : 0.22) * c.on * Math.min(1, Math.max(0.08, 20 / c.px))); if (c.flash) one(0.05, 0.20, [1, 1, 1], 0.4, 0.55 * Math.min(1, Math.max(0.3, 40 / c.px)));
    }
    use(P.line); strip(this.lv, (bare ? this.real[0] : this.ln) - LATE - 3); if (bare) strip(this.av, this.late - 3); use(P.glow); strip(this.gv, bare ? this.real[1] : this.gn); if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, this.hb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G, 0, n * 8); strip(this.hv, n); } gl.bindVertexArray(null); gl.depthMask(true); return seen;
  }
}
