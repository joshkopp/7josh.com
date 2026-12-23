/* Spacion · math: vectors, rotations, small matrices, seeded random numbers.
   Frame convention: y is up. A sensor looks along its own +z. Angles are radians. */
globalThis.SF = globalThis.SF || {};
(() => {
  const M = SF.math = {};
  M.DEG = Math.PI / 180;
  M.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  M.smooth = (a, b, v) => { v = M.clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  M.dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  M.sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  M.add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  M.len = a => Math.hypot(a[0], a[1], a[2]);
  M.norm = a => { const l = M.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  M.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  M.dirOf = (az, el) => [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  M.azel = d => [Math.atan2(d[0], d[2]), Math.asin(M.clamp(d[1] / (M.len(d) || 1), -1, 1))];

  /* Rotation from yaw, pitch (up positive) and roll, stored as 9 row-major numbers. */
  M.rot = (y, p, r) => {
    const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
    const a = [cy, -sy * sp, sy * cp, 0, cp, sp, -sy, -cy * sp, cy * cp]; // yaw · pitch
    return [a[0] * cr + a[1] * sr, -a[0] * sr + a[1] * cr, a[2],
            a[3] * cr + a[4] * sr, -a[3] * sr + a[4] * cr, a[5],
            a[6] * cr + a[7] * sr, -a[6] * sr + a[7] * cr, a[8]];
  };
  M.apply = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
  M.applyT = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];

  /* Solve A x = b, and invert A, by Gauss-Jordan. A is an array of rows. */
  M.inverse = A => {
    const n = A.length, m = A.map((r, i) => [...r, ...r.map((_, j) => i === j ? 1 : 0)]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
      if (Math.abs(m[p][c]) < 1e-14) return null;
      [m[c], m[p]] = [m[p], m[c]];
      const d = m[c][c]; for (let k = 0; k < 2 * n; k++) m[c][k] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c]; if (f) for (let k = 0; k < 2 * n; k++) m[r][k] -= f * m[c][k]; }
    }
    return m.map(r => r.slice(n));
  };
  M.det = A => {
    const n = A.length, m = A.map(r => [...r]); let d = 1;
    for (let c = 0; c < n; c++) {
      if (Math.abs(m[c][c]) < 1e-300) return 0;
      d *= m[c][c];
      for (let r = c + 1; r < n; r++) { const f = m[r][c] / m[c][c]; for (let k = c; k < n; k++) m[r][k] -= f * m[c][k]; }
    }
    return d;
  };
  /* Eigenvalues and vectors of a symmetric 3x3 (Jacobi), used to draw uncertainty ellipsoids. */
  M.eig3 = S => {
    const a = S.map(r => [...r]), v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let it = 0; it < 12; it++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[p][q]) < 1e-9) continue;
      const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = v[k][p], y = v[k][q]; v[k][p] = c * x - s * y; v[k][q] = s * x + c * y; }
    }
    return { val: [a[0][0], a[1][1], a[2][2]], vec: v };
  };

  /* Seeded random stream. Every sensor and drone gets its own stream, so switching one sensor off
     never changes the noise another one draws. That is what makes runs comparable. */
  M.rng = (seed, tag = '') => {
    let h = (seed ^ 0x9e3779b9) >>> 0;
    for (const c of String(tag)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
    const u = () => { h = (h + 0x6d2b79f5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    u.n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
    u.range = (a, b) => a + (b - a) * u();
    u.poisson = l => { let k = 0, p = Math.exp(-l), s = u(); while (s > p && k < 200) { s *= u(); k++; } return k; };
    return u;
  };
})();
