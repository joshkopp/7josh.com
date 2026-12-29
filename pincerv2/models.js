// The shapes of everything solid: the drones, a parachute, trees and houses. Built here from a few lines of maths instead of loaded.
// Every corner is eight numbers: where it is, which way its surface faces, what it's made of (see CRAFT in shaders.js) and how much light gets there.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const TAU = Math.PI * 2, CARBON = 0, SHELL = 1, LIGHT = 2, LENS = 3, METAL = 4, TINTED = 7, RUBBER = 8, SATIN = 9;
export const ARM = 0.097, CORNERS = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; // how far out the motors are

class Mesh {
  constructor() { this.V = []; }
  corner(p, n, m, ao = 1) { this.V.push(p[0], p[1], p[2], n[0], n[1], n[2], m, ao); }
  quad(P, N, m, ao = 1) { for (const k of [0, 1, 2, 0, 2, 3]) this.corner(P[k], N[k] || N[0], m, Array.isArray(ao) ? ao[k] : ao); }
  flat(m, ao, ...P) { const n = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))); for (let i = 2; i < P.length; i++) for (const p of [P[0], P[i - 1], P[i]]) this.corner(p, n, m, ao); }
  // turned on a lathe. L: [radius, height, material of the piece up to the next point], smooth all the way round
  lathe(x, y, L, n, ao = 1) {
    for (let k = 0; k + 1 < L.length; k++) { const [r0, z0, m] = L[k], [r1, z1] = L[k + 1], h = Math.hypot(z1 - z0, r1 - r0) || 1, a = (z1 - z0) / h, b = (r0 - r1) / h; for (let i = 0; i < n; i++) { const [c0, s0, c1, s1] = [i, i + 1].flatMap((j) => [Math.cos((j * TAU) / n), Math.sin((j * TAU) / n)]), at = (r, z, c, s) => [x + r * c, y + r * s, z]; this.quad([at(r0, z0, c0, s0), at(r0, z0, c1, s1), at(r1, z1, c1, s1), at(r1, z1, c0, s0)], [[c0 * a, s0 * a, b], [c1 * a, s1 * a, b], [c1 * a, s1 * a, b], [c0 * a, s0 * a, b]], m, ao); } }
  }
  // cut out of a sheet: an outline (anticlockwise, bulging outwards everywhere) between two heights, with its edges broken
  plate(O, z0, z1, m, { edge = 0.0012, ao = 1, tilt = (p) => p } = {}) {
    const n = O.length, c = [0, 1].map((k) => O.reduce((s, p) => s + p[k], 0) / n), inner = O.map((p) => { const d = sub([...p, 0], [...c, 0]), l = Math.hypot(d[0], d[1]) || 1; return [p[0] - (d[0] / l) * edge, p[1] - (d[1] / l) * edge]; }), at = (p, z) => tilt([p[0], p[1], z]);
    this.flat(m, ao, ...inner.map((p) => at(p, z1))); this.flat(m, ao * 0.6, ...inner.map((p) => at(p, z0)).reverse());
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.flat(m, ao, at(O[i], z0 + edge), at(O[j], z0 + edge), at(O[j], z1 - edge), at(O[i], z1 - edge)); this.flat(m, ao, at(O[i], z1 - edge), at(O[j], z1 - edge), at(inner[j], z1), at(inner[i], z1)); this.flat(m, ao * 0.7, at(inner[i], z0), at(inner[j], z0), at(O[j], z0 + edge), at(O[i], z0 + edge)); }
  }
  bar(a, b, w, h, m, ao = 1) { // from a to b, 2w wide and 2h high
    const d = unit(sub(b, a)), s = unit(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), u = cross(s, d), at = (p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => p.map((x, k) => x + s[k] * i * w + u[k] * j * h)), A = at(a), B = at(b);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.flat(m, ao, A[j], A[i], B[i], B[j]); } this.flat(m, ao, ...A); this.flat(m, ao, ...B.slice().reverse());
  }
  // a smooth body along x. S: [x, half its width, half its height, height of the middle], e: how square it is (2 is round)
  hull(S, n, m, e = 2.6) {
    const at = (k, i) => { const [x, w, h, z] = S[k], a = (i * TAU) / n, c = Math.cos(a), s = Math.sin(a), f = (v) => Math.sign(v) * Math.abs(v) ** (2 / e); return [x, w * f(c), z + h * f(s)]; }, N = (k, i) => { const t = sub(at(Math.min(S.length - 1, k + 1), i), at(Math.max(0, k - 1), i)), r = sub(at(k, i + 0.5), at(k, i - 0.5)); return unit(cross(r, t)); };
    for (let k = 0; k + 1 < S.length; k++) for (let i = 0; i < n; i++) { const Q = [[k, i], [k, i + 1], [k + 1, i + 1], [k + 1, i]]; this.quad(Q.map((q) => at(...q)), Q.map((q) => N(...q)), m, Q.map(([a, b]) => (Math.sin((b * TAU) / n) < -0.3 ? 0.6 : 1))); }
    this.flat(m, 1, ...Array.from({ length: n }, (_, i) => at(S.length - 1, i))); this.flat(m, 0.8, ...Array.from({ length: n }, (_, i) => at(0, n - i)));
  }
  ball(c, r, m, n = 8, squash = 1) { const p = (i, j) => { const t = (i * Math.PI) / n, f = (j * Math.PI) / n; return [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const N = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; this.quad(N.map((q) => [c[0] + r * q[0] * squash, c[1] + r * q[1], c[2] + r * q[2]]), N, m); } }
}
const eight = (l, w, c, x = 0) => [[l, -w + c], [l, w - c], [l - c, w], [-l + c, w], [-l, w - c], [-l, -w + c], [-l + c, -w], [l - c, -w]].map(([a, b]) => [a + x, b]);
// an arm from the body out to a motor: wide at the root, round at the end
const arm = (i, j, from, root, end, n = 7) => { const d = unit([i, j, 0]), s = [-d[1], d[0]], far = ARM * Math.SQRT2, P = [[from, root], [from, -root]]; for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + (k * Math.PI) / n; P.push([far + end * Math.cos(a), end * Math.sin(a)]); } return P.map(([u, v]) => [d[0] * u + s[0] * v, d[1] * u + s[1] * v]).reverse(); };
const motor = (M, x, y, n, z = 0) => { M.lathe(x, y, [[0.0128, z - 0.006, RUBBER], [0.0140, z - 0.001, RUBBER], [0.0140, z + 0.001, METAL], [0.0140, z + 0.0082, METAL], [0.0122, z + 0.0102, METAL], [0.0050, z + 0.0108, TINTED], [0.0044, z + 0.0162, TINTED], [0, z + 0.0174, TINTED]], n); };

// A and B: a pod between four guarded props. The guards carry the light, so from far away they're four rings. fine: how finely it's cut, 1 for up close
export function tagger(fine = 1) {
  const M = new Mesh(), n = fine ? 44 : 18, R = 0.0835, body = [[-0.082, 0.004, 0.003, 0.010], [-0.078, 0.013, 0.007, 0.010], [-0.064, 0.021, 0.0125, 0.010], [-0.040, 0.0275, 0.0168, 0.010], [-0.010, 0.0305, 0.0190, 0.010], [0.020, 0.0295, 0.0180, 0.009], [0.045, 0.0250, 0.0150, 0.007], [0.064, 0.0180, 0.0110, 0.004], [0.076, 0.0100, 0.0065, 0.002], [0.079, 0.0030, 0.0020, 0.001]];
  M.hull(fine ? body : body.filter((_, i) => i % 2 === 0 || i === 9), fine ? 24 : 10, SHELL); M.plate(eight(0.070, 0.030, 0.016, -0.002), -0.0135, -0.0085, CARBON, { ao: 0.8 });
  for (const [i, j] of CORNERS) {
    const x = i * ARM, y = j * ARM; M.plate(arm(i, j, 0.022, 0.0125, 0.0155), -0.0085, -0.0025, CARBON, { ao: 0.9 }); motor(M, x, y, fine ? 20 : 8, 0.0015);
    // the guard: a thin wing bent into a ring. Its inner upper edge is the light
    M.lathe(x, y, [[R + 0.0052, -0.0070, SATIN], [R + 0.0072, 0.0020, SATIN], [R + 0.0068, 0.0130, fine ? SATIN : LIGHT], [R + 0.0046, 0.0205, LIGHT], [R + 0.0012, 0.0222, LIGHT], [R - 0.0014, 0.0186, LIGHT], [R - 0.0010, 0.0140, fine ? SATIN : LIGHT], [R + 0.0016, 0.0010, SATIN], [R + 0.0052, -0.0070, SATIN]], n);
    if (fine) for (let k = 0; k < 3; k++) { const a = Math.atan2(j, i) + Math.PI / 3 + (k * TAU) / 3 - (k ? 0 : 0); M.bar([x + 0.013 * Math.cos(a), y + 0.013 * Math.sin(a), -0.0052], [x + (R + 0.003) * Math.cos(a), y + (R + 0.003) * Math.sin(a), -0.0040], 0.0018, 0.0012, CARBON, 0.9); } // three struts hold it
  }
  M.ball([0.078, 0, -0.0135], 0.0150, RUBBER, fine ? 10 : 6); M.ball([0.0872, 0, -0.0145], 0.0094, LENS, fine ? 10 : 5, 0.75); // its camera
  if (fine) {
    for (const s of [1, -1]) { M.bar([0.050, s * 0.0115, -0.0165], [0.088, s * 0.0115, -0.0185], 0.0042, 0.0042, CARBON); M.bar([0.087, s * 0.0115, -0.0184], [0.0895, s * 0.0115, -0.0186], 0.0046, 0.0046, TINTED); // two tubes for the net
      M.bar([-0.046, s * 0.028, -0.046], [0.046, s * 0.028, -0.046], 0.0021, 0.0021, CARBON); for (const q of [-1, 1]) M.bar([q * 0.026, s * 0.020, -0.012], [q * 0.031, s * 0.028, -0.046], 0.0019, 0.0019, CARBON); M.bar([-0.058, s * 0.013, 0.018], [-0.076, s * 0.026, 0.060], 0.0013, 0.0013, RUBBER); } // skids and aerials
    M.lathe(-0.046, 0, [[0.0090, 0.0255, RUBBER], [0.0086, 0.0290, RUBBER], [0.0060, 0.0308, RUBBER], [0, 0.0312, RUBBER]], 16); // GPS
  }
  return Float32Array.from(M.V);
}
// Red: a bare racing frame with open props. Its light runs along the arms, so from far away it's a cross
export function racer(fine = 1) {
  const M = new Mesh(), glow = fine ? 0.0030 : 0.0062; // far off its lights are drawn a little bigger, or they'd get lost
  M.plate(eight(0.074, 0.0175, 0.008), -0.0095, -0.0065, CARBON, { ao: 0.8 }); M.plate(eight(0.062, 0.0150, 0.007, -0.002), 0.0190, 0.0212, CARBON);
  for (const [i, j] of CORNERS) {
    const d = unit([i, j, 0]), x = i * ARM, y = j * ARM, along = (u, z) => [d[0] * u, d[1] * u, z]; M.plate(arm(i, j, 0.012, 0.0085, 0.0145), -0.0065, -0.0008, CARBON, { ao: 0.95 }); motor(M, x, y, fine ? 20 : 8, 0.0035);
    M.bar(along(0.040, 0.0006), along(0.119, 0.0006), glow, 0.0014, LIGHT); M.bar(along(0.040, -0.0076), along(0.119, -0.0076), glow * 0.8, 0.0012, LIGHT); if (fine) M.lathe(i * 0.046 - 0.002, j * 0.0115, [[0.0024, -0.0065, TINTED], [0.0024, 0.0190, TINTED]], 8, 0.8);
  }
  M.hull([[-0.050, 0.0125, 0.0070, 0.0300], [-0.047, 0.0168, 0.0095, 0.0300], [0.028, 0.0168, 0.0095, 0.0300], [0.031, 0.0125, 0.0070, 0.0300]], fine ? 20 : 8, SHELL, 5); // the battery, strapped on top
  M.bar([-0.022, 0, 0.0300], [-0.014, 0, 0.0300], 0.0174, 0.0101, RUBBER); M.bar([0.010, 0, 0.0300], [0.018, 0, 0.0300], 0.0174, 0.0101, RUBBER);
  for (const s of [1, -1]) M.flat(CARBON, 1, ...[[0.044, s * 0.0125, -0.006], [0.074, s * 0.0125, -0.006], [0.082, s * 0.0125, 0.012], [0.070, s * 0.0125, 0.024], [0.044, s * 0.0125, 0.020]][s > 0 ? 'reverse' : 'slice']());
  M.ball([0.066, 0, 0.0085], 0.0112, RUBBER, fine ? 9 : 5); M.ball([0.0752, 0, 0.0135], 0.0068, LENS, fine ? 9 : 5); M.bar([-0.060, 0, 0.010], [-0.092, 0, 0.052], 0.0014, 0.0014, RUBBER); M.ball([-0.092, 0, 0.053], 0.0040, TINTED, 5);
  return Float32Array.from(M.V);
}
export function canopy() { // the parachute, twelve panels in two shades
  const M = new Mesh(), n = 12, k = 7, s = 3, at = (i, j) => { const a = (i * TAU) / n, b = (j / k) * 1.42, f = 1 + 0.055 * Math.cos(TAU * i) * Math.sin(b); return [Math.sin(b) * Math.cos(a) * f, Math.sin(b) * Math.sin(a) * f, Math.cos(b) * 0.74]; }, N = (i, j) => { const p = at(i, j), g = 0.32 * Math.sin(TAU * i), a = (i * TAU) / n; return unit([p[0] - Math.sin(a) * g, p[1] + Math.cos(a) * g, p[2] + 0.18]); };
  for (let i = 0; i < n * s; i++) for (let j = 0; j < k; j++) { const Q = [[i / s, j], [i / s, j + 1], [(i + 1) / s, j + 1], [(i + 1) / s, j]]; M.quad(Q.map((q) => at(...q)), Q.map((q) => N(...q)), Math.floor(i / s) % 2 ? 6 : 5); } return Float32Array.from(M.V);
}
export function blob(level, r) { // a rough ball for a tree crown
  const t = 1.618, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit); let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) { const mid = new Map(), m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { mid.set(k, P.length); P.push(unit(P[a].map((x, i) => x + P[b][i]))); } return mid.get(k); }; F = F.flatMap(([a, b, c]) => { const x = m(a, b), y = m(b, c), z = m(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); }
  const Q = P.map((p) => { const k = level ? 0.8 + 0.34 * r() : 0.92; return p.map((x) => x * k); }), V = F.flatMap((f) => f.flatMap((i) => Q[i])); for (let i = 0; i < 3; i++) { const c = (k, z) => [Math.cos(k * 2.094), Math.sin(k * 2.094), z - 4], q = [c(i, 0), c(i + 1, 0), c(i + 1, 1), c(i, 1)]; for (const j of [0, 1, 2, 0, 2, 3]) V.push(...q[j]); } return Float32Array.from(V); // and a trunk, set apart by its height
}
export function hut() { // four walls and a roof, six numbers a corner
  const V = [], face = (...p) => { const n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0]))); for (let i = 2; i < p.length; i++) for (const q of [p[0], p[i - 1], p[i]]) V.push(...q, ...n); }, q = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
  for (let i = 0; i < 4; i++) { const p = q[i], s = q[(i + 1) % 4]; face([...p, 0], [...s, 0], [...s, 1], [...p, 1]); } face([0.5, -0.5, 1], [0.5, 0.5, 1], [0.5, 0, 2]); face([-0.5, 0.5, 1], [-0.5, -0.5, 1], [-0.5, 0, 2]); face([-0.54, -0.56, 0.96], [0.54, -0.56, 0.96], [0.54, 0, 2], [-0.54, 0, 2]); face([0.54, 0.56, 0.96], [-0.54, 0.56, 0.96], [-0.54, 0, 2], [0.54, 0, 2]); return Float32Array.from(V);
}
