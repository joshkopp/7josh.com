/* Spacion · calibration: compare where a sensor sees known points with where they really are,
   then solve for the pose that explains the difference. Works for any mix of range and direction. */
(() => {
  const M = SF.math, D = M.DEG;
  /* Surveyed points a test target visits: spread near and far, left and right, inside the sensor's view. */
  SF.referencePoints = (sensor, n = 16) => {
    const r = M.rng(sensor.world.seed, 'ref' + sensor.id), out = [], S = sensor.survey, R = M.rot(S.yaw, S.pitch, 0), fa = Math.min(sensor.fovAz, 5.8) * .42, lo = Math.max(sensor.elLo() * .7, -.12 - S.pitch), hi = Math.min(sensor.elHi() * .8, .7);
    for (let k = 0; k < 900 && out.length < n; k++) { const q = sensor.rangeMax * r.range(.12, .6), p = M.add(S.p, M.apply(R, M.dirOf(r.range(-fa, fa), r.range(lo, hi))), q); if (p[1] > sensor.world.height(p[0], p[2]) + 3 && sensor.world.clear(S.p, p, sensor.type !== 'lidar')) out.push(p); }
    return out;
  };
  /* The target dwells, so each reading is the average of several looks. Radar uses a transponder that never drops below its motion filter. */
  SF.measureReferences = (sensor, points, looks = 12) => {
    const r = sensor.r, k = sensor.noise / Math.sqrt(looks), sg = SF.sigmaOf(sensor);
    return points.map(p => { const l = sensor.look(p); return { p, az: l.az + r.n() * sg.az * k, el: l.el + r.n() * sg.el * k, range: sg.range == null ? null : l.r + r.n() * sg.range(l.r) * k }; });
  };
  SF.sigmaOf = s => ({ lidar: { az: s.res * .3, el: s.res * .3, range: s.sigma }, depth: { az: s.res * .4, el: s.res * .4, range: s.sigma }, camera: { az: s.pxSigma / s.focal?.(), el: s.pxSigma / s.focal?.() }, thermal: { az: s.pxSigma / s.focal?.(), el: s.pxSigma / s.focal?.() }, radar: { az: s.sAz, el: s.sEl, range: () => s.sR }, acoustic: { az: 4 * D, el: 4 * D }, event: { az: 1.6 / s.focal?.(), el: 1.6 / s.focal?.() }, radio: { az: s.sAz, el: s.sEl } })[s.type];
  const resid = (q, m) => {
    const l = M.applyT(M.rot(q[3], q[4], q[5]), M.sub(m.p, q)), r = M.len(l), d = M.dirOf(m.az, m.el), e1 = M.norm([d[2], 0, -d[0]]), e2 = M.cross(d, e1), out = [M.dot(l, e1), M.dot(l, e2)];
    if (m.range != null) out.push(r - m.range); return out;                // metres, all of them
  };
  const vec = c => [c.p[0], c.p[1], c.p[2], c.yaw, c.pitch, c.roll], pose = q => ({ p: [q[0], q[1], q[2]], yaw: q[3], pitch: q[4], roll: q[5] });
  SF.calibrationError = (cal, meas) => { const q = vec(cal); let s = 0; for (const m of meas) s += resid(q, m).reduce((a, v) => a + v * v, 0); return Math.sqrt(s / meas.length); };
  /* Weighted least squares, six unknowns: three for shift, three for rotation. Starts from the surveyed pose. */
  SF.solveCalibration = (sensor, start, meas) => {
    let q = vec(start); const q0 = [...q], sg = SF.sigmaOf(sensor), prior = [1.5, .6, 1.5, 12 * D, 8 * D, 8 * D]; let cov = null;
    for (let it = 0; it < 15; it++) {
      const A = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => i === j ? 1 / prior[i] ** 2 : 0)), b = q.map((v, i) => (q0[i] - v) / prior[i] ** 2);
      for (const m of meas) {
        const r = resid(q, m), dist = M.len(M.sub(m.p, q)), k = sensor.noise / Math.sqrt(12), w = [dist * sg.az * k, dist * sg.el * k, sg.range ? sg.range(dist) * k : 1].map(v => 1 / (v * v + .0004));
        const J = q.map((v, i) => { const h = i < 3 ? 1e-3 : 1e-5, z = [...q]; z[i] += h; return resid(z, m).map((a, n) => (a - r[n]) / h); });
        for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) for (let n = 0; n < r.length; n++) A[i][j] += J[i][n] * J[j][n] * w[n]; for (let n = 0; n < r.length; n++) b[i] -= J[i][n] * r[n] * w[n]; }
      }
      cov = M.inverse(A); const dx = cov.map(r => r.reduce((a, v, i) => a + v * b[i], 0)); q = q.map((v, i) => v + dx[i]); if (Math.hypot(...dx) < 1e-7) break;
    }
    return { ...pose(q), sigmaPos: Math.max(.05, Math.sqrt((cov[0][0] + cov[1][1] + cov[2][2]) / 3)), sigmaAng: Math.max(.03 * D, Math.sqrt((cov[3][3] + cov[4][4]) / 2)) };
  };
})();
