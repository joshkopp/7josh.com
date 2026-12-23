/* where the cameras are, worked out from nothing but somebody walking around in front of them.
   world: metres, y up, floor at 0. camera: x right, y down, z forward. pictures: measured from the middle, one long side = 1 */

/* the 19 points we keep out of the detector's 33 */
export const PICK = [0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32], NJ = PICK.length;
export const J = { nose: 0, lear: 1, rear: 2, ls: 3, rs: 4, le: 5, re: 6, lw: 7, rw: 8, lh: 9, rh: 10, lk: 11, rk: 12, la: 13, ra: 14, lq: 15, rq: 16, lt: 17, rt: 18 };
export const FLIP = [0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 16, 15, 18, 17];
export const F0 = .76;                      // a normal phone or laptop zoom, until we know better
const NOSE_UP = .909, HEEL_UP = .02;        // how high a nose sits on a body of height 1, and how far a heel point is off the floor

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mv = (m, a) => [m[0] * a[0] + m[1] * a[1] + m[2] * a[2], m[3] * a[0] + m[4] * a[1] + m[5] * a[2], m[6] * a[0] + m[7] * a[1] + m[8] * a[2]], tv = (m, a) => [m[0] * a[0] + m[3] * a[1] + m[6] * a[2], m[1] * a[0] + m[4] * a[1] + m[7] * a[2], m[2] * a[0] + m[5] * a[1] + m[8] * a[2]];
export const mm = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; }, tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
export const spin = w => { const a = len(w); if (a < 1e-9) return [1, -w[2], w[1], w[2], 1, -w[0], -w[1], w[0], 1]; const [x, y, z] = mul(w, 1 / a), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
/* the turn that takes a onto b */
export const turn = (a, b) => { const v = cross(a, b), c = dot(a, b), s = len(v); return s < 1e-9 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : spin(mul(v, Math.atan2(s, c) / s)); };
export const median = a => { if (!a.length) return NaN; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }, quant = (a, q) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; };
export function solveSym(A, b, n) { /* cholesky, in place. false if it can't */
  for (let i = 0; i < n; i++) { for (let j = 0; j <= i; j++) { let s = A[i * n + j]; for (let k = 0; k < j; k++) s -= A[i * n + k] * A[j * n + k]; if (i === j) { if (s <= 0) return false; A[i * n + i] = Math.sqrt(s); } else A[i * n + j] = s / A[j * n + j]; } let s = b[i]; for (let k = 0; k < i; k++) s -= A[i * n + k] * b[k]; b[i] = s / A[i * n + i]; }
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= A[k * n + i] * b[k]; b[i] = s / A[i * n + i]; } return true;
}
export const inv3 = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = 1 / (a * A + b * B + c * C); return [A * D, (c * h - b * i) * D, (b * f - c * e) * D, B * D, (a * i - c * g) * D, (c * d - a * f) * D, C * D, (b * g - a * h) * D, (a * e - b * d) * D]; };

/* a camera is {R, C, f, k}: R turns camera directions into world ones, C is where it stands, k is how much the lens bulges */
export const toCam = (c, p) => tv(c.R, sub(p, c.C));
export function project(c, p) { const q = toCam(c, p); if (q[2] < .05) return null; const x = q[0] / q[2], y = q[1] / q[2], d = c.f * (1 + (c.k || 0) * (x * x + y * y)); return [x * d, y * d, q[2]]; }
export function flat(c, u, v) { let x = u / c.f, y = v / c.f; const X = x, Y = y; if (c.k) for (let i = 0; i < 5; i++) { const d = 1 + c.k * (x * x + y * y); x = X / d; y = Y / d; } return [x, y]; }
export const ray = (c, u, v) => { const [x, y] = flat(c, u, v); return unit(mv(c.R, [x, y, 1])); };

/* one camera's idea of a body in 3D: slide the detector's life-size body along until it covers the picture.
   p is 19 lots of [u, v, sure, x, y, z]. gives points in camera space and how badly it fits */
export function lift(c, p, size = 1) {
  let mx = 0, my = 0, n = 0; const xy = []; for (let i = 0; i < NJ; i++) { const o = i * 6, w = p[o + 2], q = flat(c, p[o], p[o + 1]); xy.push(q); if (w > .3) { mx += q[0] * w; my += q[1] * w; n += w; } } if (n < 2.5) return null;
  const R = turn([0, 0, 1], unit([mx / n, my / n, 1])), W = []; for (let i = 0; i < NJ; i++) W.push(mv(R, [p[i * 6 + 3] * size, p[i * 6 + 4] * size, p[i * 6 + 5] * size]));
  let t = null, wt = xy.map((_, i) => p[i * 6 + 2] > .3 ? p[i * 6 + 2] : 0), e = 0;
  for (let it = 0; it < 3; it++) {
    let a = 0, b = 0, d = 0, g = 0, h = 0, k = 0, q = 0; for (let i = 0; i < NJ; i++) { const w = wt[i]; if (!w) continue; const [x, y] = xy[i], [X, Y, Z] = W[i], rx = x * Z - X, ry = y * Z - Y; a += w; b -= w * x; d -= w * y; g += w * (x * x + y * y); h += w * rx; k += w * ry; q -= w * (x * rx + y * ry); }
    const z = (q - b / a * h - d / a * k) / (g - (b * b + d * d) / a); t = [(h - b * z) / a, (k - d * z) / a, z]; if (!(z > .2)) return null;
    const r = xy.map(([x, y], i) => wt[i] || p[i * 6 + 2] > .3 ? Math.hypot((W[i][0] + t[0]) / (W[i][2] + z) - x, (W[i][1] + t[1]) / (W[i][2] + z) - y) * z : 9), m = Math.max(.02, median(r.filter(v => v < 9))); e = m; wt = r.map((v, i) => p[i * 6 + 2] > .3 ? p[i * 6 + 2] / (1 + (v / (2 * m)) ** 2) : 0);
  }
  return { P: W.map(w => add(w, t)), t, e };
}

/* what one camera saw at any moment, between its frames */
function at(fr, t, hint) {
  let i = hint.i; while (i > 0 && fr[i].t > t) i--; while (i < fr.length - 2 && fr[i + 1].t <= t) i++; hint.i = i; const a = fr[i], b = fr[i + 1]; if (!b || a.t > t || b.t < t || b.t - a.t > .36) return null; return [a, b, (t - a.t) / (b.t - a.t), b.t - a.t];
}
/* best stiff move of one cloud onto another, shrugging off bad pairs. q = R p + t */
export function rigid(P, Q, W) {
  let w = W.slice(), R = null, t = null, e = 0; const n = P.length;
  for (let it = 0; it < 8; it++) {
    let s = 0, a = [0, 0, 0], b = [0, 0, 0]; for (let i = 0; i < n; i++) { s += w[i]; for (let k = 0; k < 3; k++) { a[k] += w[i] * P[i][k]; b[k] += w[i] * Q[i][k]; } } a = mul(a, 1 / s); b = mul(b, 1 / s);
    const H = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const x = sub(P[i], a), y = sub(Q[i], b); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) H[r * 3 + c] += w[i] * x[r] * y[c]; }
    /* horn: the biggest eigenvector of a 4x4, by power iteration */
    const [xx, xy, xz, yx, yy, yz, zx, zy, zz] = H, N = [xx + yy + zz, yz - zy, zx - xz, xy - yx, yz - zy, xx - yy - zz, xy + yx, zx + xz, zx - xz, xy + yx, yy - xx - zz, yz + zy, xy - yx, zx + xz, yz + zy, zz - xx - yy]; let sh = 0; for (let i = 0; i < 16; i++) sh += Math.abs(N[i]); for (let i = 0; i < 4; i++) N[i * 5] += sh;
    let q = R ? hold : [1, .1, .1, .1]; for (let i = 0; i < 240; i++) { const o = [0, 0, 0, 0]; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[r] += N[r * 4 + c] * q[c]; const l = Math.hypot(...o) || 1; q = o.map(v => v / l); } var hold = q;
    const [q0, q1, q2, q3] = q; R = [q0 * q0 + q1 * q1 - q2 * q2 - q3 * q3, 2 * (q1 * q2 - q0 * q3), 2 * (q1 * q3 + q0 * q2), 2 * (q1 * q2 + q0 * q3), q0 * q0 - q1 * q1 + q2 * q2 - q3 * q3, 2 * (q2 * q3 - q0 * q1), 2 * (q1 * q3 - q0 * q2), 2 * (q2 * q3 + q0 * q1), q0 * q0 - q1 * q1 - q2 * q2 + q3 * q3]; t = sub(b, mv(R, a));
    const r = P.map((p, i) => len(sub(add(mv(R, p), t), Q[i]))); e = Math.max(.02, median(r)); w = r.map((v, i) => W[i] / (1 + (v / (1.5 * e)) ** 2));
  }
  return { R, t, e };
}
const BONEY = [0, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14];
function pair(A, B, fa, fb) { /* where B stands as seen from A, and how far apart their clocks are */
  const cb = { f: fb }, ca = { f: fa }; for (const x of A) x.L ??= lift(ca, x.p); for (const x of B) x.L ??= lift(cb, x.p);
  const step = Math.max(1, Math.floor(A.length / 60)); let best = null;
  const go = dt => { const P = [], Q = [], W = [], h = { i: 0 }; for (let i = 0; i < A.length; i += step) { const a = A[i]; if (!a.L) continue; const m = at(B, a.t + dt, h); if (!m || !m[0].L || !m[1].L) continue; for (const j of BONEY) { const w = Math.min(a.p[j * 6 + 2], m[0].p[j * 6 + 2], m[1].p[j * 6 + 2]); if (w < .4) continue; Q.push(a.L.P[j]); P.push(add(mul(m[0].L.P[j], 1 - m[2]), mul(m[1].L.P[j], m[2]))); W.push(w); } } if (P.length < 60) return; const r = rigid(P, Q, W); r.dt = dt; r.n = P.length; if (!best || r.e < best.e) best = r; };
  for (let d = -.3; d <= .301; d += .1) go(d); if (best) { const c = best.dt; go(c - .05); go(c + .05); } return best;
}

/* frames: {camera: [{t (seconds, one shared clock), p}]}, one person in each. height is how tall that person is, in metres */
export function lineUp(frames, height = 1.7, o = {}) {
  const ids = Object.keys(frames).filter(k => frames[k].length > 12), f0 = id => o.f?.[id] || F0; if (!ids.length) return { ok: false, why: 'nobody' };
  for (const id of ids) for (const x of frames[id]) x.L = undefined;
  const links = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const r = pair(frames[ids[i]], frames[ids[j]], f0(ids[i]), f0(ids[j])); if (r) links.push({ a: ids[i], b: ids[j], ...r }); }
  links.sort((x, y) => x.e / Math.sqrt(x.n) - y.e / Math.sqrt(y.n));
  /* start from the best pair and hang the rest off it */
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], cams = {}; if (links.length) { cams[links[0].a] = { R: I, C: [0, 0, 0], f: f0(links[0].a), k: 0, dt: 0 }; for (let go = 1; go;) { go = 0; for (const l of links) { const A = cams[l.a], B = cams[l.b]; if (A && !B) { cams[l.b] = { R: mm(A.R, l.R), C: add(mv(A.R, l.t), A.C), f: f0(l.b), k: 0, dt: A.dt + l.dt }; go = 1; break; } if (B && !A) { const Ri = tr(l.R); cams[l.a] = { R: mm(B.R, Ri), C: add(mv(B.R, mul(mv(Ri, l.t), -1)), B.C), f: f0(l.a), k: 0, dt: B.dt - l.dt }; go = 1; break; } } } }
  else { const id = ids.reduce((a, b) => frames[b].length > frames[a].length ? b : a); cams[id] = { R: I, C: [0, 0, 0], f: f0(id), k: 0, dt: 0 }; }
  const on = ids.filter(i => cams[i]); let fit = null; if (on.length > 1) { fit = bundle(frames, cams, on, o); if (!fit) return { ok: false, why: 'fit' }; }
  /* bodies in 3D, for the floor and the scale */
  const T = [], base = on[0], every = Math.max(1, Math.floor(frames[base].length / 240)); if (on.length > 1) for (const x of fit.bodies) T.push(x); else for (let i = 0; i < frames[base].length; i += every) { const x = frames[base][i], L = lift(cams[base], x.p); if (L) T.push(L.P.map((p, j) => x.p[j * 6 + 2] > .5 ? add(mv(cams[base].R, p), cams[base].C) : null)); }
  const G = ground(T); if (!G) return { ok: false, why: 'floor' };
  const s = height * NOSE_UP / G.nose, R = G.R; let mid = [0, 0, 0], n = 0; for (const b of T) { const h = b[J.lh] && b[J.rh] ? mul(add(b[J.lh], b[J.rh]), .5) : null; if (h) { mid = add(mid, mv(R, h)); n++; } } mid = mul(mid, 1 / n); mid[1] = G.y;
  const late = on.reduce((a, id) => a + cams[id].dt, 0) / on.length, out = {}; /* clocks only mean anything against each other, so centre them */ for (const id of on) { const c = cams[id]; out[id] = { R: mm(R, c.R), C: mul(sub(mv(R, c.C), mid), s), f: c.f, k: c.k, dt: c.dt - late, sd: fit ? fit.sd[id] * s : null, px: fit ? fit.px[id] : null }; }
  /* face the way the first camera faces */
  const fw = mv(out[on[0]].R, [0, 0, 1]), yaw = Math.atan2(fw[0], fw[2]), Y = spin([0, Math.PI - yaw, 0]); for (const id of on) { out[id].R = mm(Y, out[id].R); out[id].C = mv(Y, out[id].C); }
  return { ok: true, cams: out, miss: fit ? fit.miss * s : null, used: fit ? fit.used : T.length, left: ids.filter(i => !cams[i]), rough: on.length < 2, size: s, height };
}

/* which way is up, and where the floor is: feet are on it */
function ground(T) {
  let up = [0, 0, 0]; for (const b of T) { const a = b[J.la], c = b[J.ra], n = b[J.nose] || (b[J.ls] && b[J.rs] ? mul(add(b[J.ls], b[J.rs]), .5) : null); if (a && c && n) up = add(up, unit(sub(n, mul(add(a, c), .5)))); } if (len(up) < 8) return null; up = unit(up);
  let R = turn(up, [0, 1, 0]), y = 0; const lo = []; for (const b of T) { const f = [[J.lq, J.lt], [J.rq, J.rt]].map(([h, t]) => b[h] && b[t] ? mul(add(b[h], b[t]), .5) : null).filter(Boolean); if (f.length === 2) lo.push(f); } if (lo.length < 8) return null;
  for (let it = 0; it < 12; it++) { const q = lo.map(f => f.map(p => mv(R, p)).sort((a, b) => a[1] - b[1])[0]), S = 1; let m = [0, 0]; q.forEach(p => { m[0] += p[0] / q.length; m[1] += p[2] / q.length; }); if (!it) y = quant(q.map(p => p[1]), .4);
    const A = [0, 0, 0, 0, 0, 0, 0, 0, 0], b = [0, 0, 0]; for (const p of q) { const r = p[1] - y, w = 1 / (1 + (r / (.03 * S)) ** 2) / 9e-4, x = [p[0] - m[0], p[2] - m[1], 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i * 3 + j] += w * x[i] * x[j]; b[i] += w * x[i] * r; } } const tilt = Math.sqrt(q.length) / (.05 ** 2) * 2; A[0] += tilt; A[4] += tilt; if (!solveSym(A, b, 3)) return null; y += b[2]; R = mm(turn(unit([-b[0], 1, -b[1]]), [0, 1, 0]), R); if (it < 11) y = median(lo.map(f => Math.min(...f.map(p => mv(R, p)[1])))); }
  const hs = []; for (const b of T) if (b[J.nose]) hs.push(mv(R, b[J.nose])[1] - y); if (hs.length < 8) return null; const nose = quant(hs, .75) + HEEL_UP; return { R, y: y - HEEL_UP, nose };
}

/* everything at once: every camera's place, tilt, zoom, bulge and clock, and every point of the body, moved together until all the pictures agree */
function bundle(frames, cams, on, o) {
  const NC = on.length, D = 9, N = NC * D, hints = on.map(() => ({ i: 0 })), all = [];
  /* moments at least two cameras saw */
  const ref = frames[on[0]], ts = [...new Set(on.flatMap(id => frames[id].map(x => Math.round((x.t - cams[id].dt) * 20) / 20)))].sort((a, b) => a - b);
  const get = (t, c) => { const m = at(frames[on[c]], t + cams[on[c]].dt, hints[c]); if (!m) return null; const [a, b, s, g] = m, u = new Float64Array(NJ * 5); for (let j = 0; j < NJ; j++) { const i = j * 6, v = Math.min(a.p[i + 2], b.p[i + 2]); u[j * 5] = a.p[i] * (1 - s) + b.p[i] * s; u[j * 5 + 1] = a.p[i + 1] * (1 - s) + b.p[i + 1] * s; u[j * 5 + 2] = v > .5 ? v : 0; u[j * 5 + 3] = (b.p[i] - a.p[i]) / g; u[j * 5 + 4] = (b.p[i + 1] - a.p[i + 1]) / g; } return u; };
  for (const t of ts) { const s = on.map((_, c) => get(t, c)); if (s.filter(Boolean).length > 1) all.push({ t, s }); } if (all.length < 10) return null;
  const Rcw = on.map(id => tr(cams[id].R)), tcw = on.map((id, i) => mul(mv(Rcw[i], cams[id].C), -1)), f = on.map(id => cams[id].f), k = on.map(id => cams[id].k), dt = on.map(id => cams[id].dt), f0 = f.slice(), dt0 = dt.slice();
  const cam = c => ({ R: tr(Rcw[c]), C: mul(tv(Rcw[c], tcw[c]), -1), f: f[c], k: k[c] });
  const tri = (s, j, cs) => { const r = []; for (let c = 0; c < NC; c++) if (s[c] && s[c][j * 5 + 2]) r.push([cs[c].C, ray(cs[c], s[c][j * 5], s[c][j * 5 + 1])]); return r.length > 1 ? meet(r) : null; };
  let cs = on.map((_, c) => cam(c));
  /* a spread of poses and places, not a hundred copies of the same one */
  const cand = all.map(m => { const p = [J.lh, J.rh, J.ls, J.rs].map(j => tri(m.s, j, cs)?.p).filter(Boolean); return { m, p: p.length ? mul(p.reduce(add), 1 / p.length) : null, n: m.s.reduce((a, s) => a + (s ? s.filter((v, i) => i % 5 === 2 && v).length : 0), 0) }; }).filter(x => x.p && len(x.p) < 30).sort((a, b) => a.m.t - b.m.t);
  if (cand.length < 10) return null; const want = Math.min(o.moments || 90, cand.length), stride = cand.length / want, M = []; for (let i = 0; i < want; i++) { const a = Math.floor(i * stride), b = Math.max(a + 1, Math.floor((i + 1) * stride)); let g = cand[a]; for (let q = a; q < b; q++) if (cand[q].n > g.n) g = cand[q]; M.push(g.m); }
  const PT = [], start = m => { for (let j = 0; j < NJ; j++) { const g = tri(m.s, j, cs); if (g && g.p && len(g.p) < 40) PT.push({ m, j, p: g.p, p0: g.p.slice() }); } }; M.forEach(start); if (PT.length < 80) return null;
  const sig = .0075, cut = 2.2; let lam = 1e-3, cost = Infinity;
  const res = (c, P, u, X) => { const q = add(mv(Rcw[c], P), tcw[c]); if (q[2] < .15) return null; const x = q[0] / q[2], y = q[1] / q[2], d = 1 + k[c] * (x * x + y * y); X && (X.q = q, X.x = x, X.y = y, X.d = d); return [f[c] * x * d - u[0], f[c] * y * d - u[1]]; };
  const uv = (m, c, j) => { const s = m.s[c], i = j * 5, h = dt[c] - m.d?.[c]; return [s[i] + s[i + 3] * h, s[i + 1] + s[i + 4] * h]; };
  const regrab = () => { M.forEach(m => { m.d = dt.slice(); on.forEach((id, c) => { cams[id].dt = dt[c]; }); m.s = on.map((_, c) => { hints[c].i = 0; const s = get(m.t, c); if (s && m.fl?.[c]) flipU(s); return s; }); }); };
  const flipU = s => { const o = s.slice(); for (let j = 0; j < NJ; j++) for (let q = 0; q < 5; q++) s[j * 5 + q] = o[FLIP[j] * 5 + q]; };
  const total = () => { let e = 0; for (const p of PT) { for (let c = 0; c < NC; c++) { const s = p.m.s[c], w = s && s[p.j * 5 + 2]; if (!w) continue; const r = res(c, p.p, uv(p.m, c, p.j)); e += w * (r ? Math.log1p((r[0] * r[0] + r[1] * r[1]) / (sig * sig * cut * cut)) * cut * cut : 40); } const g = sub(p.p, p.p0); e += dot(g, g); } for (let c = 0; c < NC; c++) e += (Math.log(f[c] / f0[c]) / .16) ** 2 + (k[c] / .03) ** 2 + (c ? ((dt[c] - dt0[c]) / .1) ** 2 : 0); return e; };
  let H, g; const X = {};
  const step = () => {
    H = new Float64Array(N * N); g = new Float64Array(N); const blocks = [];
    for (const p of PT) {
      const V = [1, 0, 0, 0, 1, 0, 0, 0, 1], b = [p.p0[0] - p.p[0], p.p0[1] - p.p[1], p.p0[2] - p.p[2]], W = [];
      for (let c = 0; c < NC; c++) {
        const s = p.m.s[c], w0 = s && s[p.j * 5 + 2]; if (!w0) continue; const r = res(c, p.p, uv(p.m, c, p.j), X); if (!r) continue; const w = w0 / (sig * sig) / (1 + (r[0] * r[0] + r[1] * r[1]) / (sig * sig * cut * cut)), { q, x, y, d } = X, z = 1 / q[2], F = f[c], K = k[c];
        const ux = F * (d + 2 * K * x * x), uy = F * 2 * K * x * y, vy = F * (d + 2 * K * y * y), dq = [[ux * z, uy * z, -(ux * x + uy * y) * z], [uy * z, vy * z, -(uy * x + vy * y) * z]], a = sub(q, tcw[c]), si = p.j * 5;
        const Jc = dq.map((e, i) => [e[2] * a[1] - e[1] * a[2], e[0] * a[2] - e[2] * a[0], e[1] * a[0] - e[0] * a[1], e[0], e[1], e[2], i ? F * y * d : F * x * d, F * (i ? y : x) * (x * x + y * y), -s[si + 3 + i]]); if (!c) for (const row of Jc) row.fill(0, 0, 6), row[8] = 0;
        const R = Rcw[c], Jp = dq.map(e => [e[0] * R[0] + e[1] * R[3] + e[2] * R[6], e[0] * R[1] + e[1] * R[4] + e[2] * R[7], e[0] * R[2] + e[1] * R[5] + e[2] * R[8]]), E = new Float64Array(D * 3), o = c * D;
        for (let i = 0; i < 2; i++) { const jc = Jc[i], jp = Jp[i], wr = -w * r[i]; for (let m = 0; m < 3; m++) { b[m] += jp[m] * wr; for (let n = 0; n < 3; n++) V[m * 3 + n] += w * jp[m] * jp[n]; } for (let m = 0; m < D; m++) { const v = w * jc[m]; if (!v) continue; g[o + m] += jc[m] * wr; for (let n = 0; n < D; n++) H[(o + m) * N + o + n] += v * jc[n]; for (let n = 0; n < 3; n++) E[m * 3 + n] += v * jp[n]; } } W.push([c, E]);
      } blocks.push([V, b, W]);
    }
    for (let c = 0; c < NC; c++) { const o = c * D; H[(o + 6) * (N + 1)] += 1 / .0256; g[o + 6] -= Math.log(f[c] / f0[c]) / .0256; H[(o + 7) * (N + 1)] += 1111; g[o + 7] -= k[c] * 1111; H[(o + 8) * (N + 1)] += c ? 100 : 1; if (c) g[o + 8] -= (dt[c] - dt0[c]) * 100; if (!c) for (let i = 0; i < 6; i++) H[(o + i) * (N + 1)] += 1; }
    return blocks;
  };
  const schur = (bl, l) => { const S = H.slice(), b = g.slice(), Vi = []; for (let i = 0; i < N; i++) S[i * (N + 1)] *= 1 + l; for (const [V, bp, W] of bl) { const v = V.slice(); v[0] *= 1 + l; v[4] *= 1 + l; v[8] *= 1 + l; const I = inv3(v); Vi.push(I); const Y = W.map(([c, E]) => { const o = new Float64Array(D * 3); for (let m = 0; m < D; m++) for (let n = 0; n < 3; n++) o[m * 3 + n] = E[m * 3] * I[n] + E[m * 3 + 1] * I[3 + n] + E[m * 3 + 2] * I[6 + n]; return o; }); W.forEach(([c], i) => { const y = Y[i]; for (let m = 0; m < D; m++) { b[c * D + m] -= y[m * 3] * bp[0] + y[m * 3 + 1] * bp[1] + y[m * 3 + 2] * bp[2]; for (const [e, E] of W) for (let n = 0; n < D; n++) S[(c * D + m) * N + e * D + n] -= y[m * 3] * E[n * 3] + y[m * 3 + 1] * E[n * 3 + 1] + y[m * 3 + 2] * E[n * 3 + 2]; } }); } return [S, b, Vi]; };
  const run = n => { cost = total(); for (let it = 0; it < n; it++) { const bl = step(); let ok = false; for (let q = 0; q < 6 && !ok; q++) {
      const [S, b, Vi] = schur(bl, lam); if (!solveSym(S, b, N)) { lam *= 8; continue; } const old = [Rcw.slice(), tcw.slice(), f.slice(), k.slice(), dt.slice(), PT.map(p => p.p)];
      for (let c = 0; c < NC; c++) { const o = c * D; if (c) { Rcw[c] = mm(spin([b[o], b[o + 1], b[o + 2]]), Rcw[c]); tcw[c] = add(tcw[c], [b[o + 3], b[o + 4], b[o + 5]]); dt[c] += Math.max(-.1, Math.min(.1, b[o + 8])); } f[c] *= Math.exp(Math.max(-.2, Math.min(.2, b[o + 6]))); k[c] = Math.max(-.3, Math.min(.3, k[c] + b[o + 7])); }
      PT.forEach((p, i) => { const [, bp, W] = bl[i], r = bp.slice(); for (const [c, E] of W) for (let n = 0; n < 3; n++) for (let m = 0; m < D; m++) r[n] -= E[m * 3 + n] * b[c * D + m]; p.p = add(p.p, mv(Vi[i], r)); });
      const e = total(); if (e < cost) { ok = true; const d = (cost - e) / cost; cost = e; lam = Math.max(1e-7, lam / 5); if (d < 2e-5) return; } else { [Rcw, tcw, f, k, dt].forEach((a, i) => old[i].forEach((v, j) => { a[j] = v; })); PT.forEach((p, i) => { p.p = old[5][i]; }); lam *= 6; } } if (!ok) return; } };
  regrab(); run(o.quick ? 8 : 14);
  /* the detector sometimes calls a back a front. where trading left for right fits far better, trade */
  const again = () => { cs = on.map((_, c) => cam(c)); regrab(); for (const m of M) { m.fl ||= on.map(() => false); for (let c = 0; c < NC; c++) { if (!m.s[c]) continue; let a = 0, b = 0, n = 0; for (const p of PT) if (p.m === m && p.j > 2) { const s = m.s[c], w = s[p.j * 5 + 2], v = s[FLIP[p.j] * 5 + 2]; if (!w || !v) continue; const r = res(c, p.p, uv(m, c, p.j)), q = res(c, p.p, uv(m, c, FLIP[p.j])); if (r && q) { a += Math.min(.1, Math.hypot(...r)); b += Math.min(.1, Math.hypot(...q)); n++; } } if (n > 5 && b < a * .55 && a / n > .012) { flipU(m.s[c]); m.fl[c] = !m.fl[c]; } } } PT.length = 0; M.forEach(start); lam = 1e-3; };
  for (let q = 0; q < (o.quick ? 1 : 2); q++) { again(); run(14); }
  on.forEach((id, c) => Object.assign(cams[id], cam(c), { dt: dt[c] }));
  /* how sure we are of each camera's spot, from how sharply the fit gets worse when it moves */
  const bl = step(), S = schur(bl, 1e-9)[0], sd = {}, px = {}, es = on.map(() => []); for (const p of PT) for (let c = 0; c < NC; c++) { const s = p.m.s[c]; if (!s || !s[p.j * 5 + 2]) continue; const r = res(c, p.p, uv(p.m, c, p.j)); if (r) es[c].push(Math.hypot(...r)); } const noise = Math.max(.5, median(es.flat()) / 1.18 / sig);
  on.forEach((id, c) => { px[id] = median(es[c]); let v = 0; for (let i = 0; i < 3; i++) { const b = new Float64Array(N), L = S.slice(); const col = mul(Rcw[c].slice(0).filter((_, q) => q % 3 === i), 1); /* C = -R't, so a nudge of C along world i is -R[:,i] in t */ b[c * D + 3] = -col[0]; b[c * D + 4] = -col[1]; b[c * D + 5] = -col[2]; const w = b.slice(); if (c && solveSym(L, b, N)) for (let q = 0; q < 3; q++) v += w[c * D + 3 + q] * b[c * D + 3 + q]; } sd[id] = Math.sqrt(Math.max(0, v)) * noise * 3; });
  /* and an honest check on moments the fit never saw */
  cs = on.map((_, c) => cam(c)); const used = new Set(M), miss = []; for (const x of cand) { if (used.has(x.m) && cand.length > want * 1.3) continue; const s = on.map((_, c) => { hints[c].i = 0; return get(x.m.t, c); }); for (const j of BONEY) { const g = tri(s, j, cs); if (g?.p) miss.push(g.e); } if (miss.length > 2500) break; }
  const bodies = []; for (const x of cand) { const s = on.map((_, c) => { hints[c].i = 0; return get(x.m.t, c); }), b = []; for (let j = 0; j < NJ; j++) { const g = tri(s, j, cs); b.push(g?.p && g.e < .15 ? g.p : null); } bodies.push(b); }
  return { sd, px, miss: median(miss), used: M.length, bodies };
}

/* the point closest to a bunch of lines, and how far it misses them by */
export function meet(r, w) {
  const A = [0, 0, 0, 0, 0, 0, 0, 0, 0], b = [0, 0, 0]; r.forEach(([c, d], i) => { const s = w ? w[i] : 1, k = dot(c, d); for (let m = 0; m < 3; m++) { b[m] += s * (c[m] - d[m] * k); for (let n = 0; n < 3; n++) A[m * 3 + n] += s * ((m === n) - d[m] * d[n]); } });
  const det = A[0] * (A[4] * A[8] - A[5] * A[7]) - A[1] * (A[3] * A[8] - A[5] * A[6]) + A[2] * (A[3] * A[7] - A[4] * A[6]); if (det < 2e-4 * r.length) return null; const p = mv(inv3(A), b); let e = 0; for (const [c, d] of r) { const v = sub(p, c), t = dot(v, d); if (t < .1) return null; e += len(sub(v, mul(d, t))) / r.length; } return { p, e };
}
