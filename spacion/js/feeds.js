/* Spacion · feeds: draws what each sensor is really putting out, from its own raw data.
   Every painter gets (x, w, h, raw, sensor, big) and works at any size. Maps are north up. */
(() => {
  const M = SF.math, D = M.DEG, mem = {}, F = SF.feeds = {}, ice = '#a9c6d8', bone = '#e6e9e9', dim = 'rgba(169,198,216,.22)';
  const m = id => mem[id] ??= { t: -1, hist: [] }; F.reset = () => { for (const k in mem) delete mem[k]; };
  const text = (x, s, a, b, c, px, al = 'left') => { x.font = `500 ${px}px system-ui,-apple-system,"Segoe UI",sans-serif`; x.textAlign = al; x.fillStyle = c; x.fillText(s, a, b); };
  const heat = v => { v = M.clamp(v, 0, 1); const S = [[10, 15, 25], [35, 67, 92], [111, 151, 178], [230, 233, 233]], i = Math.min(2, v * 3 | 0), f = v * 3 - i; return S[i].map((a, k) => a + (S[i + 1][k] - a) * f | 0); };
  /* nudge labels down until they stop sitting on each other */
  const free = (used, a, b, gap) => { for (let k = 0; k < 9 && used.some(q => Math.abs(q[0] - a) < 190 && Math.abs(q[1] - b) < gap); k++) b += gap; used.push([a, b]); return b; };
  /* keep a short history of scans, so slow sensors don't flicker */
  const keep = (id, raw, n) => { const q = m(id); if (raw && raw.t !== q.t) { if (raw.t < q.t) q.hist = []; q.t = raw.t; q.hist.push(raw); while (q.hist.length > n) q.hist.shift(); q.fresh = true; } return q; };

  /* cameras: the picture itself is rendered in 3D underneath, this adds the detector's boxes */
  const boxes = (x, w, h, raw, c, list, big) => { const k = w / raw.px[0], p = big ? 5 : 3; x.strokeStyle = c; x.lineWidth = big ? 2 : 1.5; for (const [u, v, a, b, s] of list) { const W = Math.max(big ? 16 : 7, a * k + p * 2), H = Math.max(big ? 12 : 6, b * k + p * 2); x.strokeRect(u * k - W / 2, v * k - H / 2, W, H); if (big) text(x, s, u * k + W / 2 + 6, v * k + 4, c, 13); } };
  F.camera = (x, w, h, raw, s, big) => { x.clearRect(0, 0, w, h); boxes(x, w, h, raw, SF.COLORS[s.id], raw.boxes.map(b => [b.u, b.v, b.w, b.h, Math.round(b.score * 100) + '% sure']), big); };
  F.thermal = (x, w, h, raw, s, big) => { x.clearRect(0, 0, w, h); boxes(x, w, h, raw, '#fff', raw.blobs.map(b => [b.cx, b.cy, Math.sqrt(b.area * 2.5), Math.sqrt(b.area / 2.5), Math.round(b.peakK - 273) + ' °C']), big); };

  /* event camera: only specks where something changed, white for brighter, coral for darker */
  F.event = (x, w, h, raw, s, big) => {
    const q = keep(s.id, raw, 5), k = w / raw.px[0]; x.fillStyle = '#05080e'; x.fillRect(0, 0, w, h);
    q.hist.forEach((r, i) => { const a = (i + 1) / q.hist.length, E = r.events; x.globalAlpha = a * a; const z = big ? 2 : 1.3; for (let j = 0; j < E.length; j += 3) { x.fillStyle = E[j + 2] > 0 ? '#fff' : '#ff7a69'; x.fillRect(E[j] * k, E[j + 1] * k, z, z); } }); x.globalAlpha = 1;
  };
  /* LiDAR: the whole turn unrolled into one strip, near is bright. Depth camera: the same over its small window. */
  const rangeImage = (x, w, h, raw, s, near) => {
    const [na, ne] = raw.grid, [fa, lo, hi] = raw.fov, q = m(s.id), P = raw.points; if (!q.im || raw.t < q.t) { q.c = document.createElement('canvas'); q.c.width = na; q.c.height = ne; q.im = q.c.getContext('2d').createImageData(na, ne); q.im.data.fill(0); }
    if (raw.t !== q.t) { q.t = raw.t; for (let k = 0; k < P.length; k += 3) { const a = M.clamp((P[k] + fa / 2) / fa * na | 0, 0, na - 1), e = M.clamp((P[k + 1] - lo) / (hi - lo) * ne | 0, 0, ne - 1), i = ((ne - 1 - e) * na + (na - 1 - a)) * 4, c = P[k + 2] ? heat(1.06 - (P[k + 2] / near) ** .5) : [10, 15, 25]; q.im.data.set([...c, 255], i); } q.c.getContext('2d').putImageData(q.im, 0, 0); }
    x.imageSmoothingEnabled = false; x.fillStyle = '#0a0f19'; x.fillRect(0, 0, w, h); x.drawImage(q.c, 0, 0, w, h); const L = SF.app.sim.lastObs[s.id]?.observations || []; x.strokeStyle = SF.COLORS[s.id]; x.lineWidth = 2; for (const o of L) { const [a, e] = M.azel(o.direction); x.beginPath(); x.arc((.5 - a / fa) * w, (1 - (e - lo) / (hi - lo)) * h, 6, 0, 7); x.stroke(); }
  };
  F.lidar = (x, w, h, raw, s) => rangeImage(x, w, h, raw, s, 190); F.depth = (x, w, h, raw, s) => rangeImage(x, w, h, raw, s, 90);

  /* radar: a wedge seen from above. Coral is coming closer, blue is going away. */
  F.radar = (x, w, h, raw, s, big) => {
    const q = keep(s.id, raw, 7), A = s.fovAz / 2, R = Math.min(h * .93, w / 2 / Math.sin(A) * .97), ox = w / 2, oy = h - (h - R) / 2, P = (r, a) => [ox - Math.sin(a) * r / raw.range * R, oy - Math.cos(a) * r / raw.range * R]; x.fillStyle = '#0b1220'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#101b2d'; x.beginPath(); x.moveTo(ox, oy); x.arc(ox, oy, R, -Math.PI / 2 - A, -Math.PI / 2 + A); x.fill(); x.strokeStyle = dim; x.lineWidth = 1; for (let r = 100; r < raw.range; r += 100) { x.beginPath(); x.arc(ox, oy, r / raw.range * R, -Math.PI / 2 - A, -Math.PI / 2 + A); x.stroke(); if (big) text(x, r + ' m', ox + 5, oy - r / raw.range * R - 4, ice, 12); }
    const sw = -A + (SF.app.sim.t * 1.1 % 1) * 2 * A; x.strokeStyle = 'rgba(107,151,255,.5)'; x.beginPath(); x.moveTo(ox, oy); x.lineTo(...P(raw.range, sw)); x.stroke();
    q.hist.forEach((f, i) => { const last = i === q.hist.length - 1; x.globalAlpha = last ? 1 : .08 + .3 * i / q.hist.length; for (const p of f.plots) { const [a, b] = P(p.range_m, p.az_deg * D), c = p.doppler_mps < 0 ? '#ff7a69' : '#7fa6ff', z = (big ? 3 : 1.6) + (p.snr_dB - 8) * (big ? .22 : .09); x.fillStyle = c; x.beginPath(); x.arc(a, b, Math.max(1, z), 0, 7); x.fill(); if (big && last) text(x, `${p.doppler_mps > 0 ? '+' : '−'}${Math.abs(p.doppler_mps).toFixed(0)} m/s`, a + z + 5, b + 4, c, 13); } }); x.globalAlpha = 1;
  };
  /* bearings from above: a wedge per signal, as wide as the sensor is unsure. Below it, bearing against time. */
  const rose = (x, w, h, raw, s, big, list, sig, label) => {
    const c = SF.COLORS[s.id], q = m(s.id); if (!q.fall) { q.fall = document.createElement('canvas'); q.fall.width = 180; q.fall.height = 90; }
    if (raw.t !== q.t) { q.t = raw.t; const f = q.fall.getContext('2d'); f.globalCompositeOperation = 'copy'; f.drawImage(q.fall, 0, 1); f.globalCompositeOperation = 'source-over'; f.fillStyle = '#0b1220'; f.fillRect(0, 0, 180, 1); for (const [a, p] of list) { f.fillStyle = c; for (let k = -3; k <= 3; k++) { f.globalAlpha = p * Math.exp(-k * k / 4); f.fillRect((((180 - a / D) / 2 + k) % 180 + 180) % 180, 0, 1, 1); } } f.globalAlpha = 1; }
    const fh = big ? h * .24 : h * .27, H = h - fh, R = Math.min(w, H) * .46, ox = w / 2, oy = H / 2; x.fillStyle = '#0b1220'; x.fillRect(0, 0, w, h); x.strokeStyle = dim; x.lineWidth = 1; for (const k of [1, .55]) { x.beginPath(); x.arc(ox, oy, R * k, 0, 7); x.stroke(); }
    const used = []; for (const [a, p, t] of list) { const g = Math.PI / 2 - a, z = Math.max(sig * 1.96, .03); x.fillStyle = c; x.globalAlpha = .2 + .65 * p; x.beginPath(); x.moveTo(ox, oy); x.arc(ox, oy, R, g - z, g + z); x.fill(); x.globalAlpha = 1; if (big) text(x, t, ox + Math.cos(g) * (R + 10), free(used, ox + Math.cos(g) * (R + 10), oy + Math.sin(g) * (R + 10) + 4, 17), bone, 13, Math.cos(g) < 0 ? 'right' : 'left'); }
    if (big) { text(x, 'N', ox, oy - R - 8, ice, 13, 'center'); text(x, 'Bearing over the last 20 seconds, north to north', 10, H - 8, ice, 13); } x.imageSmoothingEnabled = false; x.drawImage(q.fall, 0, 0, 180, 80, 0, H, w, fh);
  };
  F.radio = (x, w, h, raw, s, big) => rose(x, w, h, raw, s, big, raw.signals.map(q => [q.bearing_deg * D + s.survey.yaw, M.clamp((q.power_dBm + 76) / 26, .15, 1), `${q.freq_MHz} MHz, ${Math.round(q.power_dBm)} dBm`]), raw.spec.sAz * raw.noise);
  F.acoustic = (x, w, h, raw, s, big) => rose(x, w, h, raw, s, big, raw.peaks.map(q => [q.steer_deg[0] * D + s.survey.yaw, M.clamp((q.level_dB - 34) / 18, .15, 1), `${Math.round(q.level_dB)} dB`]), 4 * D * raw.noise);
  /* Remote ID: literally what the drones say about themselves */
  F.remoteid = (x, w, h, raw, s, big) => {
    const q = m(s.id), P = q.log ??= new Map(); if (raw.t !== q.t) { if (raw.t < q.t) P.clear(); q.t = raw.t; for (const a of raw.messages) P.set(a.id, { ...a, t: raw.t }); for (const [k, a] of P) if (raw.t - a.t > 6) P.delete(k); } x.fillStyle = '#0b1220'; x.fillRect(0, 0, w, h); const L = [...P.values()].sort((a, b) => a.id < b.id ? -1 : 1), c = SF.COLORS[s.id], px = big ? 16 : 12.5, gap = big ? 30 : 18; let y = big ? 40 : 38;
    if (big) { const R = Math.min(w, h) * .45, ox = w * .5, oy = h * .5, k = R / 300; x.strokeStyle = dim; for (const r of [100, 200, 300]) { x.beginPath(); x.arc(ox, oy, r * k, 0, 7); x.stroke(); text(x, r + ' m', ox + 4, oy - r * k - 4, ice, 12); } const used = []; for (const a of L) { const X = ox + (a.east_m - raw.receiver.east_m) * k, Y = oy - (a.north_m - raw.receiver.north_m) * k, g = a.track_deg * D; x.globalAlpha = raw.t - a.t > 2 ? .4 : 1; x.fillStyle = c; x.beginPath(); x.arc(X, Y, 6, 0, 7); x.fill(); x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.sin(g) * a.speed_mps * 3, Y - Math.cos(g) * a.speed_mps * 3); x.stroke(); text(x, `"${a.id}, ${Math.round(a.alt_m)} m, ${a.speed_mps.toFixed(0)} m/s"`, X + 12, free(used, X, Y - 8, 18), bone, 14); x.globalAlpha = 1; } return; }
    if (!L.length) text(x, 'Nobody is broadcasting', 10, y, ice, px); for (const a of L.slice(0, Math.floor((h - 30) / gap))) { x.globalAlpha = raw.t - a.t > 2 ? .45 : 1; text(x, a.id, 10, y, c, px); text(x, `${Math.round(a.alt_m)} m`, w - 10, y, bone, px, 'right'); y += gap; } x.globalAlpha = 1;
  };
  /* from above: one level of the map. Hatching is where nobody has looked. */
  F.above = (x, w, h, big) => {
    const sim = SF.app.sim, e = sim.engine, g = e.map, r = g.res, W = e.weights(), z = {}, S = Math.min(w, h) / 480, ox = w / 2, oy = h / 2, P = (a, b) => [ox + a * S, oy + b * S], j = Math.floor(SF.app.view.slice / r), n = Math.ceil(240 / r);
    x.fillStyle = '#0d1522'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(169,198,216,.07)'; x.lineWidth = 1; x.beginPath(); for (let i = -h; i < w; i += 7) { x.moveTo(i, 0); x.lineTo(i + h, h); } x.stroke();
    for (let i = -n; i < n; i++) for (let k = -n; k < n; k++) { const q = g.cells.get(g.key(i, j, k)); if (!q) continue; g.read(q, e.t, W, z); if (z.state === 'unknown') continue; x.fillStyle = SF.STATE[z.state]; x.globalAlpha = z.state === 'conflict' ? 1 : .2 + .8 * (1 - Math.exp(-(z.occ + z.free) * .8)); const [a, b] = P(i * r, k * r); x.fillRect(a, b, r * S - .4, r * S - .4); }
    x.globalAlpha = 1; for (const s of sim.sensors) if (s.enabled) { const [a, b] = P(s.survey.p[0], s.survey.p[2]); x.fillStyle = SF.COLORS[s.id]; x.fillRect(a - 2, b - 2, 4, 4); if (big) text(x, s.label, a + 7, b + 4, ice, 13); }
    x.strokeStyle = '#fff'; x.lineWidth = 1.5; for (const k of SF.app.tracks) { const [a, b] = P(k.p[0], k.p[2]); x.beginPath(); x.arc(a, b, big ? 9 : 3.5, 0, 7); x.stroke(); if (big) text(x, k.id, a, b + 4, '#fff', 12, 'center'); }
  };
})();
