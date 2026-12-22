/* clay: smooth blobs in, skinned mesh out */
import * as T from '../three.js';

const col = c => { if (Array.isArray(c)) return c; const k = new T.Color(c); return [k.r, k.g, k.b]; };
/* prims: {a,b,r,r2,s} limb  |  {c,e,rot} egg. k = how softly it joins, bone, col, cut:true to carve */
class Field {
  constructor(prims) {
    this.P = prims.map(p => { const q = { k: p.k ?? .03, cut: !!p.cut, bone: p.bone || 0, bone2: p.bone2, col: p.col ? col(p.col) : [.8, .8, .8], fn: typeof p.col === 'function' ? p.col : null, pat: p.pat, w: p.w ?? 1, dis: p.dis }; if (p.e) { q.t = 1; [q.x, q.y, q.z] = p.c;[q.rx, q.ry, q.rz] = p.e; if (p.rot) { const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(...p.rot)).elements; q.m = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]; } } else { q.t = 0;[q.x, q.y, q.z] = p.a; const s = q.s = p.s || [1, 1, 1]; q.ms = Math.min(...s); q.X = (p.b[0] - p.a[0]) / s[0]; q.Y = (p.b[1] - p.a[1]) / s[1]; q.Z = (p.b[2] - p.a[2]) / s[2]; q.il = 1 / (q.X * q.X + q.Y * q.Y + q.Z * q.Z || 1); q.r = p.r; q.dr = (p.r2 ?? p.r) - p.r; } return q; }); this.P.forEach((q, i) => { q.cuts = q.cut ? null : this.P.filter((c, k) => k > i && c.cut); });
  }
  one(q, x, y, z) {
    x -= q.x; y -= q.y; z -= q.z; let d;
    if (q.t) { if (q.m) { const m = q.m, a = x * m[0] + y * m[1] + z * m[2], b = x * m[3] + y * m[4] + z * m[5], c = x * m[6] + y * m[7] + z * m[8]; x = a; y = b; z = c; } const a = x / q.rx, b = y / q.ry, c = z / q.rz, k0 = Math.sqrt(a * a + b * b + c * c), e = a / q.rx, f = b / q.ry, g = c / q.rz, k1 = Math.sqrt(e * e + f * f + g * g); d = k1 < 1e-9 ? -Math.min(q.rx, q.ry, q.rz) : k0 * (k0 - 1) / k1; }
    else { const s = q.s; x /= s[0]; y /= s[1]; z /= s[2]; let t = (x * q.X + y * q.Y + z * q.Z) * q.il; t = t < 0 ? 0 : t > 1 ? 1 : t; q.u = t; const a = x - q.X * t, b = y - q.Y * t, c = z - q.Z * t; d = (Math.sqrt(a * a + b * b + c * c) - q.r - q.dr * t) * q.ms; }
    return q.dis ? d + q.dis(x, y, z) : d;
  }
  d(x, y, z) { let d = 1e3; for (const q of this.P) { const e = this.one(q, x, y, z), k = q.k; if (q.cut) { const h = Math.max(k - Math.abs(d + e), 0) / k; d = Math.max(d, -e) + h * h * k * .25; } else { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } } return d; }
}
export function sculpt(prims, o = {}) {
  const F = new Field(prims), c = o.cell || .02; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims) { if (p.cut) continue; for (let i = 0; i < 3; i++) { let a, b; if (p.e) { const e = p.rot ? Math.max(...p.e) : p.e[i]; a = p.c[i] - e; b = p.c[i] + e; } else { const q = p.s?.[i] || 1, r2 = p.r2 ?? p.r; a = Math.min(p.a[i] - p.r * q, p.b[i] - r2 * q); b = Math.max(p.a[i] + p.r * q, p.b[i] + r2 * q); } lo[i] = Math.min(lo[i], a); hi[i] = Math.max(hi[i], b); } }
  if (o.min) lo = lo.map((v, i) => Math.max(v, o.min[i])); if (o.max) hi = hi.map((v, i) => Math.min(v, o.max[i])); lo = lo.map(v => v - c * 2.5); hi = hi.map(v => v + c * 2.5);
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / c) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz).fill(9), S = 4, far = c * S * 1.05;
  /* skip empty space: test big blocks first */
  for (let z = 0; z < nz; z += S) for (let y = 0; y < ny; y += S) for (let x = 0; x < nx; x += S) { const m = c * S / 2, d = F.d(lo[0] + x * c + m, lo[1] + y * c + m, lo[2] + z * c + m); if (Math.abs(d) > far * 1.35 + (o.slack || 0)) { if (d < 0) for (let k = z; k < Math.min(nz, z + S); k++) for (let j = y; j < Math.min(ny, y + S); j++) D.fill(-9, (k * ny + j) * nx + x, (k * ny + j) * nx + Math.min(nx, x + S)); continue; } for (let k = z; k < Math.min(nz, z + S); k++) for (let j = y; j < Math.min(ny, y + S); j++) for (let i = x; i < Math.min(nx, x + S); i++) D[(k * ny + j) * nx + i] = F.d(lo[0] + i * c, lo[1] + j * c, lo[2] + k * c); }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], C = [], BI = [], BW = [], I = [], sx = nx, sz = nx * ny; const off = [0, 1, sx, sx + 1, sz, sz + 1, sz + sx, sz + sx + 1], SN = [], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const i = z * sz + y * sx + x; let m = 0; for (let k = 0; k < 8; k++) if (D[i + off[k]] < 0) m |= 1 << k; if (!m || m === 255) continue; let X = 0, Y = 0, Z = 0, q = 0;
    for (const [a, b] of ED) { const A = m >> a & 1, B = m >> b & 1; if (A === B) continue; const da = D[i + off[a]], db = D[i + off[b]], t = da / (da - db); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
    let px = lo[0] + (x + X / q) * c, py = lo[1] + (y + Y / q) * c, pz = lo[2] + (z + Z / q) * c; const h = c * .5; let gx, gy, gz; for (let it = 0; it < 2; it++) { gx = F.d(px + h, py, pz) - F.d(px - h, py, pz); gy = F.d(px, py + h, pz) - F.d(px, py - h, pz); gz = F.d(px, py, pz + h) - F.d(px, py, pz - h); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (it) break; const d = Math.max(-c * .6, Math.min(c * .6, F.d(px, py, pz))); px -= gx * d; py -= gy * d; pz -= gz * d; }
    /* seams: pull the surface onto the line where two cloths meet, so the edge is a line and not a zigzag */
    let sn = 0; if (o.snap) for (let u = 0; u < o.snap.length; u++) { const q = o.snap[u], a = q.ax, lv = lo[a] + (a ? a > 1 ? z : y : x) * c; if (q.v < lv || q.v >= lv + c || (q.on && !q.on(px, py, pz))) continue; const ux = a ? gx : 0, uy = a === 1 ? 0 : gy, uz = a > 1 ? 0 : gz, l = ux * ux + uy * uy + uz * uz; if (l < .12) continue; if (!a) px = q.v; else if (a === 1) py = q.v; else pz = q.v; for (let it = 0; it < 2; it++) { const m = Math.max(-c * .6, Math.min(c * .6, F.d(px, py, pz) / l)); px -= ux * m; py -= uy * m; pz -= uz * m; } (sn ||= []).push(u); }
    id[i] = P.length / 3; P.push(px, py, pz); N.push(gx, gy, gz); let ao = 0, w = 1; const st = o.aoR || .035; for (let k = 1; k <= 3; k++) { ao += (st * k - F.d(px + gx * st * k, py + gy * st * k, pz + gz * st * k)) * w; w *= .6; } ao = Math.max(.22, 1 - ao * (o.ao ?? .32) / st);
    /* colour from the closest blob, weights from the closest bones */
    let best = 1e9, bp = null; const W = {}; for (const p of F.P) { if (p.cut) continue; const d = F.one(p, px, py, pz); let de = d; for (const q of p.cuts) { const e = -F.one(q, px, py, pz); if (e > d) de = Math.max(de, e + d * 1e-3); } if (de < best) { best = de; bp = p; } const e = 1 / Math.pow(Math.max(0, d) + .012, o.skinPow || 3) * p.w; if (p.bone2 != null && !p.t) { W[p.bone] = (W[p.bone] || 0) + e * (1 - p.u); W[p.bone2] = (W[p.bone2] || 0) + e * p.u; } else W[p.bone] = Math.max(W[p.bone] || 0, e); }
    if (sn) SN[id[i]] = { sn, bp, ao }; let cc = bp.col; if (bp.pat) cc = bp.pat(px, py, pz, cc); const j = .94 + .12 * fr(px * 91.7 + py * 47.3 + pz * 71.1); C.push(cc[0] * ao * j, cc[1] * ao * j, cc[2] * ao * j);
    const s = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const e of s) t += e[1]; for (let k = 0; k < 4; k++) { BI.push(s[k] ? +s[k][0] : 0); BW.push(s[k] ? s[k][1] / t : 0); }
  }
  const qd = (a, b, d, e, f) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; f ? I.push(a, b, d, a, d, e) : I.push(a, d, b, a, e, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const i = z * sz + y * sx + x, a = D[i] < 0; if (a !== D[i + 1] < 0) qd(id[i - sx - sz], id[i - sz], id[i], id[i - sx], a); if (a !== D[i + sx] < 0) qd(id[i - 1 - sz], id[i - 1], id[i], id[i - sz], a); if (a !== D[i + sz] < 0) qd(id[i - 1 - sx], id[i - sx], id[i], id[i - 1], a); }
  if (SN.length) { const dup = new Map(); for (let t = 0; t < I.length; t += 3) { if (!SN[I[t]] && !SN[I[t + 1]] && !SN[I[t + 2]]) continue; const g = [0, 1, 2].map(a => (P[I[t] * 3 + a] + P[I[t + 1] * 3 + a] + P[I[t + 2] * 3 + a]) / 3); for (let k = 0; k < 3; k++) { const v = I[t + k], s = SN[v]; if (!s || !s.bp.pat) continue; const key = v + s.sn.map(u => g[o.snap[u].ax] > o.snap[u].v ? 'a' : 'b').join(''); let w = dup.get(key); if (w == null) { w = P.length / 3; dup.set(key, w); const b = v * 3, x = P[b], y = P[b + 1], z = P[b + 2]; P.push(x, y, z); N.push(N[b], N[b + 1], N[b + 2]); const cc = s.bp.pat(x + (g[0] - x) * .4, y + (g[1] - y) * .4, z + (g[2] - z) * .4, s.bp.col), j = (.94 + .12 * fr(x * 91.7 + y * 47.3 + z * 71.1)) * s.ao; C.push(cc[0] * j, cc[1] * j, cc[2] * j); for (let e = 0; e < 4; e++) { BI.push(BI[v * 4 + e]); BW.push(BW[v * 4 + e]); } } I[t + k] = w; } } }
  return { P, N, C, BI, BW, I };
}
const fr = x => { const s = Math.sin(x) * 43758.5453; return s - Math.floor(s); };
/* join sculpted parts and hard parts into one geometry */
export class Clay {
  constructor() { this.P = []; this.N = []; this.C = []; this.BI = []; this.BW = []; this.BP = []; this.I = []; }
  add(s, face) { const b = this.P.length / 3; for (const k of ['P', 'N', 'C', 'BI', 'BW']) for (const v of s[k]) this[k].push(v); for (const v of s.I) this.I.push(v + b); for (let i = 0; i < s.P.length; i += 3) face ? this.BP.push(s.P[i] - face[0], s.P[i + 1] - face[1], s.N[i + 2] > .12 ? s.P[i + 2] - face[2] + 1 : -1) : this.BP.push(0, 0, -1); return this; }
  /* rigid geometry stuck to one bone */
  part(g, bone, color, m) { if (m) g.applyMatrix4(m); const n = g.attributes.position.count, P = g.attributes.position.array, N = g.attributes.normal.array, b = this.P.length / 3, cc = typeof color === 'function' ? null : col(color); for (let i = 0; i < n; i++) { this.P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); this.N.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); const k = cc || color(i, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); this.C.push(k[0], k[1], k[2]); this.BI.push(bone, 0, 0, 0); this.BW.push(1, 0, 0, 0); this.BP.push(0, 0, -1); } if (g.index) for (const v of g.index.array) this.I.push(v + b); else for (let i = 0; i < n; i++) this.I.push(b + i); return this; }
  geo(skin = true) { const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', this.P, 3); f('normal', this.N, 3); f('color', this.C, 3); if (skin) { g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.BI, 4)); f('skinWeight', this.BW, 4); f('aBP', this.BP, 3); } g.setIndex(this.P.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.I, 1) : new T.Uint16BufferAttribute(this.I, 1)); g.computeBoundingSphere(); return g; }
}
export const clay = (prims, o) => new Clay().add(sculpt(prims, o)).geo(false);
export { col as rgb };
