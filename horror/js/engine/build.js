/* builds rooms and things out of merged geometry, and remembers what you can bump into */
import * as T from '../three.js';
import { G, clamp } from './core.js';
import { Vol } from './mats.js';

const V3 = T.Vector3, M4 = T.Matrix4;
class Bag { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; } }
const tmpV = new V3(), tmpN = new V3(), nm = new T.Matrix3();
const tintOf = t => { if (t == null) return [1, 1, 1]; if (typeof t === 'number') return [t, t, t]; const c = new T.Color(t); return [c.r, c.g, c.b]; };

const LAP = .006;
export class Level {
  constructor(o = {}) {
    this.group = new T.Group(); this.bags = new Map(); this.solids = []; this.floors = []; this.ramps = []; this.doors = []; this.items = []; this.rooms = {}; this.maps = []; this.blk = []; this.holes = [];
    this.stack = [new M4()]; this.m = this.stack[0]; this.yaw = 0; this.yaws = [0]; this.chunk = o.chunk || 0; this.surf = o.surf || 'wood'; this.r = o.r || Math.random; this.halos = []; this.lights = []; this.shades = []; G.scene.add(this.group);
  }
  /* ---- transforms ---- */
  at(x, y, z, ry, fn) { const m = new M4().makeRotationY(ry || 0).setPosition(x, y, z); this.stack.push(this.m.clone().multiply(m)); this.m = this.stack[this.stack.length - 1]; this.yaws.push(this.yaw); this.yaw += ry || 0; fn(this); this.stack.pop(); this.m = this.stack[this.stack.length - 1]; this.yaw = this.yaws.pop(); return this; }
  world(x, y, z) { return new V3(x, y, z).applyMatrix4(this.m); }
  /* pieces are grouped by material, by layer (so a floor can be drawn on its own) and by area */
  bag(mat, x, z) { let k = mat.uuid + (this.layer || ''); if (this.chunk) { tmpV.set(x, 0, z).applyMatrix4(this.m); k += '|' + Math.floor(tmpV.x / this.chunk) + '|' + Math.floor(tmpV.z / this.chunk); } let b = this.bags.get(k); if (!b) { b = new Bag(); b.mat = mat; b.layer = this.layer; this.bags.set(k, b); } return b; }
  push(b, m, x, y, z, nx, ny, nz, u, v, t) { tmpV.set(x, y, z).applyMatrix4(m); tmpN.set(nx, ny, nz).applyMatrix3(nm); tmpN.normalize(); b.p.push(tmpV.x, tmpV.y, tmpV.z); b.n.push(tmpN.x, tmpN.y, tmpN.z); b.u.push(u, v); b.c.push(t[0], t[1], t[2]); return b.p.length / 3 - 1; }
  local(o, x, y, z) { let m = this.m; if (o.ry || o.rx || o.rz) { m = this.m.clone().multiply(new M4().makeRotationFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')).setPosition(x, y, z)); } else if (x || y || z) m = this.m.clone().multiply(new M4().makeTranslation(x, y, z)); nm.getNormalMatrix(m); return m; }
  /* two faces in exactly the same place flicker on a real screen, so the newer one is lifted 2 mm clear.
     every flat, square-on face is remembered: which way it looks, where it is, and what it covers */
  lift(ax, sg, pos, a0, a1, c0, c1, add = true) {
    if (a1 - a0 < .012 || c1 - c0 < .012) return 0; const F = this.faces ||= new Map(); let d = 0;
    for (let n = 0; n < 8; n++) { let hit = false; const at = pos + sg * d, k0 = Math.round(at / .004); for (let k = k0 - 1; k <= k0 + 1 && !hit; k++) for (const f of F.get(ax * 2 + (sg > 0 ? 1 : 0) + '|' + k) || []) if (Math.abs(f[0] - at) < .0018 && Math.min(a1, f[2]) - Math.max(a0, f[1]) > .013 && Math.min(c1, f[4]) - Math.max(c0, f[3]) > .013) { hit = true; break; } if (!hit) break; d += .0022; }
    if (add) { const at = pos + sg * d, k = ax * 2 + (sg > 0 ? 1 : 0) + '|' + Math.round(at / .004); let l = F.get(k); if (!l) F.set(k, l = []); l.push([at, a0, a1, c0, c1]); } return d;
  }
  /* ---- shapes. x,z are the middle, y is the bottom ---- */
  box(mat, x, y, z, w, h, d, o = {}) {
    const W0 = w, H0 = h, D0 = d, b = this.bag(mat, x, z); let m = this.local(o, x, y, z);
    if (!mat.transparent && !o.nolift) { const e = m.elements, ax = [0, 4, 8].map(k => Math.abs(e[k]) > .9999 ? 0 : Math.abs(e[k + 1]) > .9999 ? 1 : Math.abs(e[k + 2]) > .9999 ? 2 : -1); if (!ax.includes(-1)) { const sz = [w, h, d], mid = [0, h / 2, 0], lo = [], hi = []; for (let i = 0; i < 3; i++) { const c = e[12 + i] + e[i] * mid[0] + e[4 + i] * mid[1] + e[8 + i] * mid[2], r = sz[ax.indexOf(i)] / 2; lo[i] = c - r; hi[i] = c + r; } const g = [0, 0, 0], q = [0, 0, 0]; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const wa = ax[i], ws = s * Math.sign(e[i * 4 + wa]), u = (wa + 1) % 3, v = (wa + 2) % 3; if (i === 1 && s < 0) continue; const l = this.lift(wa, ws, ws > 0 ? hi[wa] : lo[wa], lo[u], hi[u], lo[v], hi[v]); if (l) { g[i] += l; q[i] += s * l / 2; } } if (g[0] || g[1] || g[2]) { w += g[0]; h += g[1]; d += g[2]; if (q[0] || q[2]) { m = m.clone().multiply(new M4().makeTranslation(q[0], 0, q[2])); nm.getNormalMatrix(m); } } } else if (Math.abs(e[5]) > .9999) { /* turned to an odd angle, but still lying flat */ const rx = (Math.abs(e[0]) * w + Math.abs(e[8]) * d) / 2, rz = (Math.abs(e[2]) * w + Math.abs(e[10]) * d) / 2, s = Math.sign(e[5]); h += this.lift(1, s, e[13] + e[5] * h, e[14] - rz, e[14] + rz, e[12] - rx, e[12] + rx); } }
    const t = tintOf(o.tint), t2 = o.ao ? t.map(v => v * o.ao) : t, v = Math.min(o.bev ?? .012, w * .3, h * .3, d * .3), X = w / 2, Z = d / 2, ou = o.uv ?? (this.r() * 7), ov = o.uv ?? (this.r() * 7), sk = o.skip || '', s = o.us || 1, rot = o.rot;
    const F = {}; /* each face gets four corners, inset by the bevel */
    const face = (n, nx, ny, nz, f) => { if (sk.includes(n)) return; F[n] = f.map(([px, py, pz, u, vv]) => this.push(b, m, px, py, pz, nx, ny, nz, (rot ? vv : u) * s + ou, (rot ? u : vv) * s + ov, py < h * .5 ? t2 : t)); const q = F[n]; b.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
    const a = v;
    face('f', 0, 0, 1, [[-X + a, a, Z, -X, 0], [X - a, a, Z, X, 0], [X - a, h - a, Z, X, h], [-X + a, h - a, Z, -X, h]]);
    face('k', 0, 0, -1, [[X - a, a, -Z, -X, 0], [-X + a, a, -Z, X, 0], [-X + a, h - a, -Z, X, h], [X - a, h - a, -Z, -X, h]]);
    face('r', 1, 0, 0, [[X, a, Z - a, -Z, 0], [X, a, -Z + a, Z, 0], [X, h - a, -Z + a, Z, h], [X, h - a, Z - a, -Z, h]]);
    face('l', -1, 0, 0, [[-X, a, -Z + a, -Z, 0], [-X, a, Z - a, Z, 0], [-X, h - a, Z - a, Z, h], [-X, h - a, -Z + a, -Z, h]]);
    face('t', 0, 1, 0, [[-X + a, h, Z - a, -X, -Z], [X - a, h, Z - a, X, -Z], [X - a, h, -Z + a, X, Z], [-X + a, h, -Z + a, -X, Z]]);
    face('b', 0, -1, 0, [[-X + a, 0, -Z + a, -X, -Z], [X - a, 0, -Z + a, X, -Z], [X - a, 0, Z - a, X, Z], [-X + a, 0, Z - a, -X, Z]]);
    if (v > .001) {
      const { f, k, r, l, t: T1, b: B1 } = F, q4 = (p, q, c, e) => b.i.push(p, q, c, p, c, e), q3 = (p, q, c) => b.i.push(p, q, c);
      if (f && r) q4(f[1], r[0], r[3], f[2]); if (r && k) q4(r[1], k[0], k[3], r[2]); if (k && l) q4(k[1], l[0], l[3], k[2]); if (l && f) q4(l[1], f[0], f[3], l[2]);
      if (T1) { if (f) q4(f[3], f[2], T1[1], T1[0]); if (r) q4(r[3], r[2], T1[2], T1[1]); if (k) q4(k[3], k[2], T1[3], T1[2]); if (l) q4(l[3], l[2], T1[0], T1[3]); if (f && r) q3(f[2], r[3], T1[1]); if (r && k) q3(r[2], k[3], T1[2]); if (k && l) q3(k[2], l[3], T1[3]); if (l && f) q3(l[2], f[3], T1[0]); }
      if (B1) { if (f) q4(B1[3], B1[2], f[1], f[0]); if (r) q4(B1[2], B1[1], r[1], r[0]); if (k) q4(B1[1], B1[0], k[1], k[0]); if (l) q4(B1[0], B1[3], l[1], l[0]); if (f && r) q3(f[1], B1[2], r[0]); if (r && k) q3(r[1], B1[1], k[0]); if (k && l) q3(k[1], B1[0], l[0]); if (l && f) q3(l[1], B1[3], f[0]); }
    }
    if (o.solid) this.solid(x, z, W0, D0, { ry: o.ry, y0: y, y1: y + H0, ...(typeof o.solid === 'object' ? o.solid : {}) });
    if (o.shade) this.shade(x, y, z, W0, D0, o.ry, o.shade === true ? .5 : o.shade);
    return this;
  }
  /* turned shape: profile is [[radius, height], ...] */
  lathe(mat, x, y, z, prof, seg = 14, o = {}) {
    const b = this.bag(mat, x, z), m = this.local(o, x, y, z), t = tintOf(o.tint), n = prof.length, base = b.p.length / 3, sw = o.sweep ?? Math.PI * 2, s0 = o.from ?? 0; let vv = 0;
    for (let j = 0; j < n; j++) {
      const [r, h] = prof[j], a = prof[Math.max(0, j - 1)], c = prof[Math.min(n - 1, j + 1)]; if (j) vv += Math.hypot(r - prof[j - 1][0], h - prof[j - 1][1]);
      let nr = c[1] - a[1], ny = -(c[0] - a[0]); const l = Math.hypot(nr, ny); if (l < 1e-6) { nr = 0; ny = j < n / 2 ? -1 : 1; } else { nr /= l; ny /= l; }
      for (let i = 0; i <= seg; i++) { const an = s0 + i / seg * sw, cs = Math.sin(an), sn = Math.cos(an); this.push(b, m, cs * r, h, sn * r, cs * nr, ny, sn * nr, i / seg * sw * Math.max(.05, o.ur ?? prof[Math.floor(n / 2)][0]), vv, t); }
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const p = base + j * (seg + 1) + i, q = p + seg + 1; b.i.push(p, p + 1, q + 1, p, q + 1, q); }
    return this;
  }
  cyl(mat, x, y, z, r, h, seg = 14, o = {}) {
    const r1 = o.r1 ?? r, e = Math.min(o.bev ?? .01, h * .2, r * .3, Math.max(r1, .004) * .5);
    const P = []; if (!o.open) P.push([0, 0], [Math.max(0, r - e), 0], [Math.max(0, r - e), 0]); P.push([r, e], [r, e]); P.push([r1, h - e], [r1, h - e]); if (!o.open) P.push([Math.max(0, r1 - e), h], [Math.max(0, r1 - e), h], [0, h]);
    this.lathe(mat, x, y, z, P, seg, { ur: r, ...o }); if (o.solid) this.solid(x, z, r * 1.8, r * 1.8, { y0: y, y1: y + h, round: r }); if (o.shade) this.shade(x, y, z, r * 2, r * 2, 0, .5, 1); return this;
  }
  ball(mat, x, y, z, r, seg = 12, o = {}) { const P = [], k = Math.max(4, seg * .6 | 0); for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 + i / k * Math.PI; P.push([Math.cos(a) * r, Math.sin(a) * r * (o.sq || 1)]); } return this.lathe(mat, x, y, z, P, seg, o); }
  tube(mat, pts, r, seg = 6, o = {}) {
    const b = this.bag(mat, pts[0][0], pts[0][2]), m = this.local({}, 0, 0, 0), t = tintOf(o.tint), P = pts.map(p => new V3(...p)), base = b.p.length / 3; let N = new V3(0, 1, 0), len = 0;
    P.forEach((p, j) => { const d = (P[Math.min(P.length - 1, j + 1)].clone().sub(P[Math.max(0, j - 1)])).normalize(); if (Math.abs(d.dot(N)) > .97) N.set(1, 0, 0); const B = d.clone().cross(N).normalize(); N = B.clone().cross(d).normalize(); if (j) len += p.distanceTo(P[j - 1]); const R = Array.isArray(r) ? r[j] : r; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s; this.push(b, m, p.x + nx * R, p.y + ny * R, p.z + nz * R, nx, ny, nz, i / seg * R * 6, len, t); } });
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < seg; i++) { const p = base + j * (seg + 1) + i, q = p + seg + 1; b.i.push(p, q + 1, p + 1, p, q, q + 1); }
    const F = P[0], E2 = P[P.length - 1]; if (o.cap !== false && F.distanceTo(E2) > .001) for (const hi of [0, 1]) { const R = Array.isArray(r) ? r[hi ? r.length - 1 : 0] : r; if (R < .011) continue; const c = hi ? E2 : F, d = hi ? c.clone().sub(P[P.length - 2]).normalize() : c.clone().sub(P[1]).normalize(), row = (base + (hi ? P.length - 1 : 0) * (seg + 1)) * 3, k = this.push(b, m, c.x, c.y, c.z, d.x, d.y, d.z, 0, 0, t), nn = b.n.slice(-3); for (let i = 0; i <= seg; i++) { b.p.push(b.p[row + i * 3], b.p[row + i * 3 + 1], b.p[row + i * 3 + 2]); b.n.push(...nn); b.u.push(Math.cos(i / seg * 6.283) * R, Math.sin(i / seg * 6.283) * R); b.c.push(t[0], t[1], t[2]); if (i) b.i.push(k, k + i, k + i + 1); } }
    return this;
  }
  /* four corners, counter clockwise from the front */
  quad(mat, a, b, c, d, o = {}) {
    if (!o.two && !o.nolift && !mat.transparent) { const p = [a, b, c, d].map(q => tmpV.set(...q).applyMatrix4(this.m).toArray()); for (let i = 0; i < 3; i++) if (Math.max(...p.map(q => q[i])) - Math.min(...p.map(q => q[i])) < 2e-4) { const u = (i + 1) % 3, w = (i + 2) % 3, U = p.map(q => q[u]), W = p.map(q => q[w]), n = (p[2][u] - p[0][u]) * (p[3][w] - p[1][w]) - (p[2][w] - p[0][w]) * (p[3][u] - p[1][u]), sq = [0, 1, 2, 3].every(k => Math.abs(U[k] - U[(k + 1) % 4]) < 1e-3 || Math.abs(W[k] - W[(k + 1) % 4]) < 1e-3); if ((!sq && i !== 1) || Math.abs(n) < 1e-6) break; const l = this.lift(i, Math.sign(n), p[0][i], Math.min(...U), Math.max(...U), Math.min(...W), Math.max(...W)); if (l) { const v = [0, 0, 0]; v[i] = Math.sign(n) * l; const e = this.m.elements, q = [0, 4, 8].map(k => e[k] * v[0] + e[k + 1] * v[1] + e[k + 2] * v[2]); [a, b, c, d] = [a, b, c, d].map(z => [z[0] + q[0], z[1] + q[1], z[2] + q[2]]); } break; } }
    if (o.two) { const { two, ...q } = o; this.quad(mat, b, a, d, c, q); return this.quad(mat, a, b, c, d, q); }
    const g = this.bag(mat, a[0], a[2]), m = this.local({}, 0, 0, 0), t = tintOf(o.tint), A = new V3(...a), n = new V3(...c).sub(A).cross(new V3(...d).sub(new V3(...b))).normalize(); const uv = o.uvs || (o.fit ? [[0, 0], [1, 0], [1, 1], [0, 1]] : (() => { const w = new V3(...b).distanceTo(A), h = new V3(...d).distanceTo(A); return [[0, 0], [w, 0], [w, h], [0, h]]; })());
    const q = [a, b, c, d].map((p, i) => this.push(g, m, p[0], p[1], p[2], n.x, n.y, n.z, uv[i][0] + (o.u || 0), uv[i][1] + (o.v || 0), t)); g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this;
  }
  floor(mat, x0, z0, x1, z1, y = 0, o = {}) { if (!o.uvs) { const k = Math.min(LAP, (x1 - x0) * .1, (z1 - z0) * .1); x0 -= k; z0 -= k; x1 += k; z1 += k; } return this.quad(mat, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { uvs: [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]], ...o }); }
  ceil(mat, x0, z0, x1, z1, y, o = {}) { if (!o.uvs) { const k = Math.min(LAP, (x1 - x0) * .1, (z1 - z0) * .1); x0 -= k; z0 -= k; x1 += k; z1 += k; } return this.quad(mat, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { uvs: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ...o }); }
  /* any three.js geometry */
  geo(mat, g, x, y, z, o = {}) {
    const m = this.local({ ry: 1e-9, ...o }, x, y, z), b = this.bag(mat, x, z), t = tintOf(o.tint), P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, C = g.attributes.color, base = b.p.length / 3, s = o.scale || 1, S = Array.isArray(s) ? s : [s, s, s];
    for (let i = 0; i < P.count; i++) this.push(b, m, P.getX(i) * S[0], P.getY(i) * S[1], P.getZ(i) * S[2], N.getX(i) / S[0], N.getY(i) / S[1], N.getZ(i) / S[2], UV ? UV.getX(i) : 0, UV ? UV.getY(i) : 0, C ? [C.getX(i) * t[0], C.getY(i) * t[1], C.getZ(i) * t[2]] : t);
    if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) b.i.push(base + i); return this;
  }
  /* soft contact shadow under furniture */
  shade(x, y, z, w, d, ry = 0, k = .5, round = 0) { const p = this.world(x, y, z); this.shades.push([p.x, p.y + .012, p.z, w + .34, d + .34, this.yaw + (ry || 0), k, round]); return this; }
  /* ---- collision ---- */
  solid(x, z, w, d, o = {}) {
    const p = this.world(x, 0, z), ry = this.yaw + (o.ry || 0), y = p.y, c = Math.cos(ry), s = Math.sin(ry), a = Math.abs(c), b = Math.abs(s), q = { x: p.x, z: p.z, hw: w / 2, hd: d / 2, c, s, y0: (o.y0 ?? 0) + y, y1: (o.y1 ?? 3) + y, on: true, tag: o.tag, see: o.see, round: o.round || 0, ex: (w * a + d * b) / 2, ez: (w * b + d * a) / 2, flat: Math.min(a, b) < .01 };
    q.x0 = q.x - q.ex; q.x1 = q.x + q.ex; q.z0 = q.z - q.ez; q.z1 = q.z + q.ez; this.solids.push(q); this.hash = null; return q;
  }
  near(x, z, r = .6) {
    if (!this.hash) { const h = this.hash = new Map(); for (const s of this.solids) for (let i = Math.floor(s.x0 / 2); i <= Math.floor(s.x1 / 2); i++) for (let j = Math.floor(s.z0 / 2); j <= Math.floor(s.z1 / 2); j++) { const k = i * 4096 + j; let a = h.get(k); if (!a) h.set(k, a = []); a.push(s); } }
    const o = this._near ||= []; o.length = 0; const id = this._id = (this._id || 0) + 1; for (let i = Math.floor((x - r) / 2); i <= Math.floor((x + r) / 2); i++) for (let j = Math.floor((z - r) / 2); j <= Math.floor((z + r) / 2); j++) { const a = this.hash.get(i * 4096 + j); if (a) for (const s of a) if (s.q !== id) { s.q = id; o.push(s); } } return o;
  }
  /* push a circle out of everything. p is {x,z}, feet at y */
  resolve(p, r, y, h = 1.7, stepUp = .38) {
    let hit = null; for (let it = 0; it < 2; it++) for (const s of this.near(p.x, p.z, r + .1)) {
      if (!s.on || s.y1 <= y + stepUp || s.y0 >= y + h) continue; const dx = p.x - s.x, dz = p.z - s.z;
      if (s.round) { const l = Math.hypot(dx, dz), m = s.round + r; if (l < m) { const k = l > 1e-4 ? (m - l) / l : 0; p.x += dx * k; p.z += dz * k; hit = s; } continue; }
      let lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c; const cx = clamp(lx, -s.hw, s.hw), cz = clamp(lz, -s.hd, s.hd); let ex = lx - cx, ez = lz - cz; const l2 = ex * ex + ez * ez; if (l2 >= r * r) continue;
      if (l2 > 1e-8) { const l = Math.sqrt(l2), k = (r - l) / l; lx += ex * k; lz += ez * k; } else { const px = s.hw - Math.abs(lx), pz = s.hd - Math.abs(lz); if (px < pz) lx = Math.sign(lx || 1) * (s.hw + r); else lz = Math.sign(lz || 1) * (s.hd + r); }
      p.x = s.x + lx * s.c + lz * s.s; p.z = s.z - lx * s.s + lz * s.c; hit = s;
    } return hit;
  }
  /* ground height under a point */
  ground(x, z, y) {
    let g = -1e3; for (const f of this.floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1 && f.y <= y + .5 && f.y > g && !(f.hole && f.hole(x, z))) g = f.y;
    for (const r of this.ramps) { const u = r.u(x, z); if (u == null) continue; const h = r.y0 + (r.y1 - r.y0) * u; if (h <= y + .55 && h > g) g = h; }
    for (const s of this.near(x, z, .05)) if (s.on && s.stand && s.y1 <= y + .5 && s.y1 > g && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) g = s.y1;
    return g > -999 ? g : 0;
  }
  /* does anything solid sit between two points */
  ray(ax, ay, az, bx, by, bz, skip) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / 1.6)); let best = 1, id = this._rid = (this._rid || 0) + 1, hit = null;
    for (let k = 0; k <= n; k++) { const x = ax + dx * k / n, z = az + dz * k / n; for (const s of this.near(x, z, 1)) { if (s.rq === id || !s.on || s.see || s === skip) continue; s.rq = id; const ox = ax - s.x, oz = az - s.z, lx = ox * s.c - oz * s.s, lz = ox * s.s + oz * s.c, vx = dx * s.c - dz * s.s, vz = dx * s.s + dz * s.c; let t0 = 0, t1 = 1; const sl = (o, d, lo, hi) => { if (Math.abs(d) < 1e-9) return o >= lo && o <= hi; let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); return t0 <= t1; }; if (sl(lx, vx, -s.hw, s.hw) && sl(lz, vz, -s.hd, s.hd) && sl(ay, dy, s.y0, s.y1) && t0 < best) { best = t0; hit = s; } } }
    this.hit = hit; return best;
  }
  clear(ax, ay, az, bx, by, bz) { return this.ray(ax, ay, az, bx, by, bz) >= .999; }
  /* ---- doors that swing ---- */
  door(o) {
    const w = o.w || .95, h = o.h || 2.08, t = o.t || .045, L = new Level.Loose(); (o.draw || Level.drawDoor)(L, w, h, t, o); const mesh = L.mesh(); const piv = new T.Group(); const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), hs = o.hinge || 1; piv.position.set(o.x - c * w / 2 * hs, o.y || 0, o.z + s * w / 2 * hs); piv.rotation.y = o.ry || 0; mesh.position.x = w / 2 * hs; piv.add(mesh); this.group.add(piv);
    const d = { ...o, w, h, piv, hs, open: 0, to: o.open ? 1 : 0, dir: 1, locked: !!o.locked, base: o.ry || 0, x: o.x, z: o.z, y: o.y || 0, id: this.doors.length, max: o.max || 1.75, stuck: 0 };
    d.solid = this.solid(o.x, o.z, w, Math.max(.1, t * 2), { ry: o.ry, y0: (o.y || 0), y1: (o.y || 0) + h, tag: d }); d.open = d.to; this.doors.push(d); this.poseDoor(d); return d;
  }
  poseDoor(d) { d.piv.rotation.y = d.base + d.open * d.max * d.dir * d.hs; d.solid.on = d.open < .35; }
  toggle(d, from, to = d.to ? 0 : 1) { if (d.locked && to) return false; if (to && from && !d.to) { const c = Math.cos(d.base), s = Math.sin(d.base); d.dir = ((from.x - d.x) * s + (from.z - d.z) * c) > 0 ? 1 : -1; } d.to = to; return true; }
  tick(dt) { for (const d of this.doors) if (d.open !== d.to) { const v = (d.speed || 2.6) * dt; d.open = d.open < d.to ? Math.min(d.to, d.open + v) : Math.max(d.to, d.open - v); this.poseDoor(d); } }
  /* ---- finish: one mesh per material ---- */
  finish(o = {}) {
    for (const [, b] of this.bags) { if (!b.i.length) continue; const me = new T.Mesh(bagGeo(b), b.mat); const u = b.mat.userData; me.castShadow = !u.noCast && !b.mat.transparent; me.receiveShadow = !b.mat.transparent; me.matrixAutoUpdate = false; if (b.mat.transparent) me.renderOrder = 3; me.name = u.name || ''; me.userData.layer = b.layer; this.group.add(me); }
    this.bags.clear(); if (this.shades.length) this.group.add(this.shadeMesh()); return this.group;
  }
  shadeMesh() {
    const p = [], u = [], c = [], ix = []; this.shades.forEach(([x, y, z, w, d, ry, k, rd], i) => { const cs = Math.cos(ry), sn = Math.sin(ry); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = a * w / 2, lz = b * d / 2; p.push(x + lx * cs + lz * sn, y, z - lx * sn + lz * cs); u.push(a, b); c.push(k, .17 / (w / 2), .17 / (d / 2), rd); } ix.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('k', new T.Float32BufferAttribute(c, 4)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.MultiplyBlending, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec4 k;varying vec2 u;varying vec4 q;void main(){u=uv;q=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;varying vec4 q;void main(){vec2 e=(1.-abs(u))/(q.yz*2.);float a=smoothstep(0.,1.,min(e.x,1.))*smoothstep(0.,1.,min(e.y,1.));if(q.w>.5)a=smoothstep(1.,.55,length(u));gl_FragColor=vec4(vec3(1.-a*q.x),1.);}' })); m.renderOrder = 1; m.matrixAutoUpdate = false; m.name = 'shade'; return m;
  }
  /* ---- light ---- */
  light(x, y, z, o = {}) { const p = this.world(x, y, z); this.lights.push([p.x, p.y, p.z, { ...o }]); return this; }
  bake(o = {}) {
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, y1 = 0; for (const f of this.floors) { x0 = Math.min(x0, f.x0); x1 = Math.max(x1, f.x1); z0 = Math.min(z0, f.z0); z1 = Math.max(z1, f.z1); y1 = Math.max(y1, f.y + (f.h || 3)); }
    const p = o.pad ?? .6, v = this.vol = new Vol({ min: o.min || [x0 - p, o.y0 ?? 0, z0 - p], max: o.max || [x1 + p, o.top ?? y1, z1 + p], storey: o.storey, y0: o.y0 ?? 0, cell: o.cell, edge: o.edge });
    for (const b of this.blk) v.block(...b); for (const s of this.solids) if (s.on && s.y1 - s.y0 > .6 && !s.see && s.flat && !s.tag?.piv && Math.min(s.ex, s.ez) > .12) v.block(s.x0, s.z0, s.x1, s.z1, s.y0, s.y1); for (const h of this.holes) v.open(...h);
    for (const l of this.lights) v.light(...l); for (const [g, c, k, mode] of o.groups || []) { v.color(g, c, k); if (mode) v.set(g, mode); } v.bake(); const h = v.glow(); if (h) this.group.add(h); return v;
  }
  /* ---- floorplans drawn as text. each letter is a room ---- */
  plan(o) {
    const rows = o.map.replace(/^\n|\n\s*$/g, '').split('\n'), cs = o.cell || 1, W = Math.max(...rows.map(r => r.length)), H = rows.length, ox = o.ox || 0, oz = o.oz || 0, y = o.y || 0, t = o.t || .2, R = o.rooms, id = (x, z) => (rows[z] && rows[z][x]) || ' ', DH = o.h || 3;
    const P = { rows, cs, W, H, ox, oz, y, id: (wx, wz) => id(Math.floor((wx - ox) / cs), Math.floor((wz - oz) / cs)), runs: [] }; this.maps.push(P);
    const def = k => R[k] || (k === ' ' ? null : R['*']);
    /* floors, ceilings, room records */
    for (let z = 0; z < H; z++) for (let x = 0; x < W;) { const k = id(x, z); let e = x + 1; while (e < W && id(e, z) === k) e++; const d = def(k); if (d) { const X0 = ox + x * cs, X1 = ox + e * cs, Z0 = oz + z * cs, Z1 = Z0 + cs, h = d.h || DH; const r = this.rooms[k] ||= { id: k, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, y, h, cells: [], def: d }; r.x0 = Math.min(r.x0, X0); r.x1 = Math.max(r.x1, X1); r.z0 = Math.min(r.z0, Z0); r.z1 = Math.max(r.z1, Z1); for (let i = x; i < e; i++) r.cells.push([ox + (i + .5) * cs, oz + (z + .5) * cs]); if (d.floor) this.floor(d.floor, X0, Z0, X1, Z1, y); if (d.ceil) { const ly = this.layer; if (o.ceilLayer) this.layer = o.ceilLayer; this.ceil(d.ceil, X0, Z0, X1, Z1, y + h); this.layer = ly; } if (!d.nofloor) this.floors.push({ x0: X0, x1: X1, z0: Z0, z1: Z1, y, h, surf: d.surf || this.surf, room: k }); } x = e; }
    for (const k in this.rooms) { const r = this.rooms[k]; r.cx = (r.x0 + r.x1) / 2; r.cz = (r.z0 + r.z1) / 2; }
    const skipW = (a, b) => a === b || (!def(a) && !def(b)) || (def(a) && def(b) && (def(a).join || def(b).join));
    /* runs of wall between two different letters. axis 0 runs along x, 1 along z */
    for (let z = 0; z <= H; z++) for (let x = 0; x < W;) { const a = id(x, z - 1), b = id(x, z); let e = x + 1; if (skipW(a, b)) { x++; continue; } while (e < W && id(e, z - 1) === a && id(e, z) === b) e++; P.runs.push({ ax: 0, a, b, s: ox + x * cs, e: ox + e * cs, k: oz + z * cs, op: [] }); x = e; }
    for (let x = 0; x <= W; x++) for (let z = 0; z < H;) { const a = id(x - 1, z), b = id(x, z); let e = z + 1; if (skipW(a, b)) { z++; continue; } while (e < H && id(x - 1, e) === a && id(x, e) === b) e++; P.runs.push({ ax: 1, a, b, s: oz + z * cs, e: oz + e * cs, k: ox + x * cs, op: [] }); z = e; }
    /* does a wall stand on this edge of the grid? used to close corners and loose ends */
    const eH = (x, z) => !skipW(id(x, z - 1), id(x, z)), eV = (x, z) => !skipW(id(x - 1, z), id(x, z));
    for (const r of P.runs) { const g = v => Math.round((v - (r.ax ? oz : ox)) / cs), k = Math.round((r.k - (r.ax ? ox : oz)) / cs); r.end = [g(r.s), g(r.e)].map((q, hi) => { const on = r.ax ? eV(k, hi ? q : q - 1) : eH(hi ? q : q - 1, k), lo = r.ax ? eH(k - 1, q) : eV(q, k - 1), up = r.ax ? eH(k, q) : eV(q, k); return { lo: !on && !lo, up: !on && !up }; }); }
    for (const d of o.doors || []) {
      const c = P.runs.filter(r => (r.a === d.a && r.b === d.b) || (r.a === d.b && r.b === d.a)); const r = d.side ? c.filter(q => ({ n: q.ax === 0 && q.b === d.a, s: q.ax === 0 && q.a === d.a, w: q.ax === 1 && q.b === d.a, e: q.ax === 1 && q.a === d.a })[d.side])[d.n || 0] : c[d.n || 0]; if (!r) { console.warn('no wall between', d.a, d.b, d.side); continue; }
      const w = d.w || 1, at = d.at == null ? (r.s + r.e) / 2 : r.s + d.at; const op = { s: at - w / 2, e: at + w / 2, y0: d.y0 || 0, y1: d.h || 2.1, d, r }; r.op.push(op); d.x = r.ax ? r.k : at; d.z = r.ax ? at : r.k; d.ry = r.ax ? Math.PI / 2 : 0; d.y = y;
    }
    for (const r of P.runs) { r.op.sort((p, q) => p.s - q.s); const A = def(r.a), B = def(r.b), hA = A?.h || DH, hB = B?.h || DH, h = Math.max(A ? hA : 0, B ? hB : 0); this.wallRun(r, y, h, t, A, B, hA, hB, o); }
    for (const d of o.doors || []) if (d.x != null && (d.kind || 'door') === 'door') d.door = this.door({ x: d.x, z: d.z, ry: d.ry, y, w: (d.w || 1) - .06, h: (d.h || 2.1) - .03, mat: d.mat || o.door, locked: d.locked, open: d.open, hinge: d.hinge, name: d.name, plan: d, draw: d.draw });
    return P;
  }
  wallRun(r, y, h, t, A, B, hA, hB, o) {
    const pt = (s, yy, off) => r.ax ? [r.k + off, yy, s] : [s, yy, r.k + off]; const rects = []; let c = r.s; for (const p of r.op) { if (p.s > c) rects.push([c, p.s, 0, h]); if (p.y0 > 0) rects.push([p.s, p.e, 0, p.y0]); if (p.y1 < h) rects.push([p.s, p.e, p.y1, h]); c = p.e; } if (c < r.e) rects.push([c, r.e, 0, h]);
    const e = t / 2; const side = (D, sg, hh) => { /* sg -1 faces the lower side, +1 the higher */
      if (!D || !D.wall) return; const flip = (sg > 0) !== !!r.ax; const w = D.wains, X0 = r.end[0][sg < 0 ? 'lo' : 'up'], X1 = r.end[1][sg < 0 ? 'lo' : 'up'], xs = (s, k) => s === r.s && X0 ? s - k : s, xe = (s, k) => s === r.e && X1 ? s + k : s; const f = (m, s0, s1, y0, y1) => { if (y1 - y0 < .001) return; const off = sg * e, a = pt(s0, y + y0, off), b = pt(s1, y + y0, off), c2 = pt(s1, y + y1, off), d2 = pt(s0, y + y1, off); const uv = [[s0, y0], [s1, y0], [s1, y1], [s0, y1]]; flip ? this.quad(m, a, b, c2, d2, { uvs: uv }) : this.quad(m, b, a, d2, c2, { uvs: [[-s1, y0], [-s0, y0], [-s0, y1], [-s1, y1]] }); };
      for (const [s0, s1, y0, y1] of rects) { const S0 = xs(s0, e), S1 = xe(s1, e), Y1 = Math.min(y1, hh); if (w) { if (y0 < w.h) f(w.mat, S0, S1, y0, Math.min(Y1, w.h)); if (Y1 > w.h) f(D.wall, S0, S1, Math.max(y0, w.h), Y1); } else f(D.wall, S0, S1, y0, Y1); }
      const bar = (m, yy, bh, dp, isDoorCut) => { for (const [s0, s1, y0, y1] of rects) { if (yy < y0 - .001 || yy + bh > Math.min(y1, hh) + .01) continue; const q0 = xs(s0, e + dp), q1 = xe(s1, e + dp), len = q1 - q0, mid = (q0 + q1) / 2, off = sg * (e + dp / 2); const [px, , pz] = pt(mid, 0, off); this.box(m, px, y + yy, pz, r.ax ? dp : len, bh, r.ax ? len : dp, { bev: .006, uv: 0 }); } };
      if (D.base) bar(D.base, 0, D.baseH || .14, .024); if (w?.cap) bar(w.cap, w.h - .02, .05, .035); if (D.crown) bar(D.crown, hh - .1, .1, .05); if (D.rail) bar(D.rail.mat, D.rail.y, D.rail.h || .09, .03);
      for (const p of r.op) { if (p.d.bare) continue; const m = D.trim || D.base || o.trim; if (!m) continue; const tw = p.d.tw ?? .085, off = sg * (e + .012), tb = (s, yy, sw, sh) => { const [px, , pz] = pt(s, 0, off); this.box(m, px, y + yy, pz, r.ax ? .045 : sw, sh, r.ax ? sw : .045, { bev: .008 }); }; const b0 = p.y0 > 0 ? p.y0 - tw : 0; tb(p.s - tw / 2 + .012, b0, tw, p.y1 - b0 + tw); tb(p.e + tw / 2 - .012, b0, tw, p.y1 - b0 + tw); tb((p.s + p.e) / 2, p.y1 - .012, p.e - p.s, tw); if (p.y0 > 0) tb((p.s + p.e) / 2, p.y0 - tw + .012, p.e - p.s, tw); }
    };
    side(A, -1, hA); side(B, 1, hB);
    /* a wall that just stops gets a proper end */
    for (const hi of [0, 1]) if (r.end[hi].lo && r.end[hi].up) { const D = A?.wall ? A : B, hh = Math.max(A?.wall ? hA : 0, B?.wall ? hB : 0); if (!D?.wall) continue; const s = hi ? r.e + e : r.s - e, w = D.wains, cap = (m, y0, y1, k = 0) => { const q = s + (hi ? k : -k), a = pt(q, y + y0, -e - k), b = pt(q, y + y0, e + k), c2 = pt(q, y + y1, e + k), d2 = pt(q, y + y1, -e - k); (!!hi !== !!r.ax) ? this.quad(m, b, a, d2, c2) : this.quad(m, a, b, c2, d2); }; if (w) cap(w.mat, 0, w.h); cap(D.wall, w ? w.h : 0, hh); if (D.base) { const [px, , pz] = pt(s + (hi ? .012 : -.012), 0, 0); this.box(D.base, px, y, pz, r.ax ? t + .048 : .024, D.baseH || .14, r.ax ? .024 : t + .048, { bev: .006, uv: 0 }); } if (w?.cap) { const [px, , pz] = pt(s + (hi ? .0175 : -.0175), 0, 0); this.box(w.cap, px, y + w.h - .02, pz, r.ax ? t + .07 : .035, .05, r.ax ? .035 : t + .07, { bev: .006, uv: 0 }); } if (D.crown) { const [px, , pz] = pt(s + (hi ? .025 : -.025), 0, 0); this.box(D.crown, px, y + hh - .1, pz, r.ax ? t + .1 : .05, .1, r.ax ? .05 : t + .1, { bev: .006, uv: 0 }); } }
    /* doors shut against a stop, so there's no crack to see through */
    for (const p of r.op) if ((p.d.kind || 'door') === 'door') { const m = o.trim || A?.trim || B?.trim || A?.base || B?.base; if (!m) continue; for (const s of [p.s + .016, p.e - .016]) { const [px, , pz] = pt(s, 0, 0); this.box(m, px, y + p.y0, pz, r.ax ? .03 : .034, p.y1 - p.y0, r.ax ? .034 : .03, { bev: 0, uv: 0 }); } const [px, , pz] = pt((p.s + p.e) / 2, 0, 0); this.box(m, px, y + p.y1 - .033, pz, r.ax ? .03 : p.e - p.s, .034, r.ax ? p.e - p.s : .03, { bev: 0, uv: 0 }); }
    /* the thickness you see in doorways */
    for (const p of r.op) { const m = p.d.reveal || o.trim || A?.trim || B?.trim || A?.base || B?.base || A?.wall || B?.wall, j = (s, dir) => { const a = pt(s, y + p.y0, -e), b = pt(s, y + p.y0, e), c2 = pt(s, y + p.y1, e), d2 = pt(s, y + p.y1, -e); ((dir > 0) === !!r.ax) ? this.quad(m, a, b, c2, d2) : this.quad(m, b, a, d2, c2); }; j(p.s, -1 * -1); j(p.e, -1); const a = pt(p.s, y + p.y1, -e), b = pt(p.e, y + p.y1, -e), c2 = pt(p.e, y + p.y1, e), d2 = pt(p.s, y + p.y1, e); r.ax ? this.quad(m, d2, c2, b, a) : this.quad(m, a, b, c2, d2); if (p.y0 > 0) { const a = pt(p.s, y + p.y0, -e), b = pt(p.e, y + p.y0, -e), c3 = pt(p.e, y + p.y0, e), d3 = pt(p.s, y + p.y0, e); r.ax ? this.quad(m, a, b, c3, d3) : this.quad(m, d3, c3, b, a); } }
    for (const [s0, s1, y0, y1] of rects) { const g0 = s0 === r.s ? e : 0, g1 = s1 === r.e ? e : 0, mid = (s0 - g0 + s1 + g1) / 2, len = s1 - s0 + g0 + g1; if (y0 < 1.9) this.solid(r.ax ? r.k : mid, r.ax ? mid : r.k, r.ax ? t : len, r.ax ? len : t, { y0: y + y0, y1: y + y1, tag: 'wall' }); else this.blk.push(r.ax ? [r.k - e, s0, r.k + e, s1, y + y0, y + y1] : [s0, r.k - e, s1, r.k + e, y + y0, y + y1]); }
  }
  /* a straight flight of stairs. runs along +x (axis 0) or +z (axis 1) from s to e, rising y0 to y1. e < s climbs the other way */
  stairs(mat, axis, s, e, k, w, y0, y1, o = {}) {
    const n = o.n || Math.round((y1 - y0) / .19), L = Math.abs(e - s), d = Math.sign(e - s), st = L / n, rs = (y1 - y0) / n, P = (u, v) => axis ? [v, u] : [u, v], tr = o.tread || mat;
    for (let i = 0; i < n; i++) { const c = s + d * (i + .5) * st, y = y0 + (i + 1) * rs, [x, z] = P(c, k); this.box(tr, x, y - .035, z, axis ? w : st + .03, .035, axis ? st + .03 : w, { bev: .008 }); const [rx, rz] = P(s + d * i * st + d * .01, k); this.box(o.riser || mat, rx, y - rs, rz, axis ? w - .02 : .02, rs - .03, axis ? .02 : w - .02, { bev: 0, tint: .8 }); }
    const a = P(s, k), b = P(e, k); for (const q of [-1, 1]) { const off = q * (w / 2 - .02), A = P(s, k + off), B = P(e, k + off); if (o.open) this.box(mat, (A[0] + B[0]) / 2, (y0 + y1) / 2 - .16, (A[1] + B[1]) / 2, axis ? .04 : Math.hypot(L, y1 - y0), .26, axis ? Math.hypot(L, y1 - y0) : .04, axis ? { rx: -d * Math.atan2(y1 - y0, L) } : { rz: d * Math.atan2(y1 - y0, L) }); else { const pa = [A[0], y0, A[1]], pb = [B[0], y0, B[1]], pc = [B[0], y1 - .03, B[1]]; const side = (p, q2, r) => { this.quad(o.side || mat, p, q2, r, p); this.quad(o.side || mat, p, r, q2, p); }; side(pa, pb, pc); } }
    if (o.rail) for (const q of o.rail) { const off = q * (w / 2 - .04); for (let i = 0; i <= n; i += 2) { const [x, z] = P(s + d * Math.min(L, i * st + st * .5), k + off); this.box(o.railMat || mat, x, y0 + Math.min(n, i + 1) * rs - .02, z, .035, .86, .035); } const A = P(s, k + off), B = P(e, k + off); this.tube(o.railMat || mat, [[A[0], y0 + .95, A[1]], [B[0], y1 + .9, B[1]]], .032, 6); }
    this.ramps.push({ y0, y1, a: P(s - d * .25, k), b: P(e + d * .25, k), len: L * 1.2, u: (x, z) => { const u = ((axis ? z : x) - s) / (e - s), v = Math.abs((axis ? x : z) - k); return u < -.02 || u > 1.02 || v > w / 2 + .1 ? null : clamp(u); } });
    /* the closed side under the stairs */ if (!o.nosolid) { for (let i = 0; i < 5; i++) { const u0 = s + d * L * (i / 5), u1 = s + d * L * ((i + 1) / 5), [x, z] = P((u0 + u1) / 2, k); this.solid(x, z, axis ? w : L / 5, axis ? L / 5 : w, { y0, y1: y0 + (y1 - y0) * (i / 5) - .06, tag: 'stairs' }); } } return this;
  }
  roomAt(x, z, y = 0) { for (const m of this.maps) if (Math.abs(m.y - y) < 1.6) { const k = m.id(x, z); if (k !== ' ') return k; } return ' '; }
  dispose() { this.vol?.dispose(); this.group.removeFromParent(); this.group.traverse(o => { o.geometry?.dispose(); }); }
}
/* turn round any triangle whose outside is facing in, and give every point a usable direction */
export function face(p, n, i) {
  for (let k = 0; k < n.length; k += 3) { const l = n[k] * n[k] + n[k + 1] * n[k + 1] + n[k + 2] * n[k + 2]; if (!(l > .01)) { n[k] = 0; n[k + 1] = 1; n[k + 2] = 0; } }
  for (let k = 0; k < i.length; k += 3) { const a = i[k] * 3, b = i[k + 1] * 3, c = i[k + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; if ((uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]) < 0) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } }
}
/* anything that was built by hand: no blank colours, no broken normals */
export function tidy(root) {
  root.traverse(o => { const g = o.geometry; if (!o.isMesh || !g?.attributes.position) return; const m = Array.isArray(o.material) ? o.material[0] : o.material, n = g.attributes.normal, N = g.attributes.position.count; if (m?.vertexColors && !g.attributes.color) { const c = new Uint8Array(N * 3).fill(255); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); } if (n && !g.userData.ok) { g.userData.ok = true; const a = n.array; let bad = false; if (a instanceof Float32Array) for (let k = 0; k < a.length; k += 3) if (!(a[k] * a[k] + a[k + 1] * a[k + 1] + a[k + 2] * a[k + 2] > .01)) { a[k] = 0; a[k + 1] = 1; a[k + 2] = 0; bad = true; } if (bad) n.needsUpdate = true; } });
}
export function bagGeo(b) { face(b.p, b.n, b.i); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setIndex(b.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(b.i, 1) : new T.Uint16BufferAttribute(b.i, 1)); g.computeBoundingSphere(); return g; }
/* something that moves on its own: same tools, but you get a group back */
Level.Loose = class extends Level {
  constructor() { super(); this.group.removeFromParent(); }
  mesh(o = {}) { const g = new T.Group(); for (const [, b] of this.bags) { const m = new T.Mesh(bagGeo(b), b.mat); m.castShadow = !b.mat.transparent && o.cast !== false; m.receiveShadow = !b.mat.transparent; if (b.mat.transparent) m.renderOrder = 3; g.add(m); } this.bags.clear(); return g; }
};
Level.drawDoor = (L, w, h, t, o) => {
  const m = o.mat, k = o.knob || o.mat; L.box(m, 0, .01, 0, w, h, t, { bev: .004, uv: 0 });
  for (const s of [1, -1]) { const z = s * t / 2; for (const [y0, hh] of [[.16, h * .36], [h * .36 + .28, h * .5]]) for (const x of w > 1.3 ? [-w / 4, w / 4] : [0]) { const pw = (w > 1.3 ? w / 2 : w) - .26; L.box(m, x, y0, z, pw, hh, .022, { bev: .01, tint: .82, uv: 3 }); L.box(m, x, y0 + .05, z + s * .004, pw - .1, hh - .1, .024, { bev: .01, tint: 1.08, uv: 5 }); } if (o.knobMat !== null) { L.ball(o.knobMat || k, (w / 2 - .08) * (o.hinge || 1), 1, z + s * .045, .028, 10); L.cyl(o.knobMat || k, (w / 2 - .08) * (o.hinge || 1), 1 - .001, z + s * .02, .011, .03, 8, { rx: s * Math.PI / 2 }); } }
};
export const loose = (fn, o) => { const L = new Level.Loose(); fn(L); return L.mesh(o); };
