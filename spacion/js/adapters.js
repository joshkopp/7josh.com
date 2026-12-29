/* Spacion · adapters: turn each device's native output into one standard observation.
   An adapter is { name, profile, toObservations(raw) }. The profile is its measurement model:
     dims               what it measures: any of 'range', 'direction', 'rangeRate'
     detectionProb      chance it reports an object it could see
     falsePerScan       expected false reports per scan
     absolute           true if it reports places on the map by itself, so it doesn't matter where it points
   Nothing here may look at the world, and nothing after here may know what kind of device it was. */
(() => {
  const M = SF.math, D = M.DEG; let serial = 0;

  /* The standard observation. Position is given as a direction plus an optional range, in the sensor's own frame. */
  SF.observation = (raw, o) => ({
    id: ++serial, sensorId: raw.sensorId, source: raw.format, frame: raw.sensorId, tCapture: raw.t, tArrival: null,
    kind: o.range == null ? 'direction' : 'position', direction: o.direction, range: o.range ?? null, rangeRate: o.rangeRate ?? null,
    uncertainty: { range: o.sigmaRange ?? null, az: o.sigmaAz, el: o.sigmaEl ?? o.sigmaAz, rangeRate: o.sigmaRangeRate ?? null },
    confidence: M.clamp(o.confidence ?? .5, .02, .99), identity: o.identity ?? null, calibration: null,
    looks: M.clamp(o.looks ?? 0, -2.5, 3), measured: o.measured ?? null,          // looks: above 0 is drone-like, below 0 is bird-like, in log odds
  });

  /* LiDAR and depth cameras: learn the still background, then report clusters in front of it. */
  class RangeImageAdapter {
    constructor(name, profile) { this.name = name; this.profile = profile; this.bg = null; }
    reset() { this.bg = null; }
    toObservations(raw) {
      const [na, ne] = raw.grid, [fa, lo, hi] = raw.fov, P = raw.points, fg = [], rays = [];
      if (!this.bg) { this.bg = new Float32Array(na * ne).fill(-1); this.cand = new Float32Array(na * ne); this.cnt = new Uint8Array(na * ne); }
      const wrap = fa > 6.2;
      for (let k = 0; k < P.length; k += 3) {
        const az = P[k], el = P[k + 1], r = P[k + 2] || 1e6, a = M.clamp(Math.floor((az + fa / 2) / fa * na), 0, na - 1), e = M.clamp(Math.floor((el - lo) / (hi - lo) * ne), 0, ne - 1), b = e * na + a;
        let near = 1e9, known = true;
        for (let y = Math.max(0, e - 1); y <= Math.min(ne - 1, e + 1); y++) for (let x = a - 1; x <= a + 1; x++) { const xx = wrap ? (x + na) % na : M.clamp(x, 0, na - 1), v = this.bg[y * na + xx]; if (v < 0) known = false; else near = Math.min(near, v); }
        if (known && r < near - 4) { fg.push([az, el, r]); continue; }
        if (Math.abs(r - this.cand[b]) < 3 || (r > 1e5 && this.cand[b] > 1e5)) { if (this.cnt[b] < 9) this.cnt[b]++; if (this.cnt[b] >= 2) this.bg[b] = this.bg[b] < 0 ? r : Math.min(this.bg[b], r); }
        else if (this.cnt[b]) this.cnt[b]--; else { this.cand[b] = r; this.cnt[b] = 1; }
        // Only a beam that hit something proves the path in front of it is empty. No return proves nothing.
        if (r < 1e5) { const d = M.dirOf(az, el); rays.push(d[0], d[1], d[2], r, this.profile.sigmaRange(r) * raw.noise); }
      }
      const obs = [], used = new Uint8Array(fg.length);
      for (let i = 0; i < fg.length; i++) if (!used[i]) {
        const g = [i]; used[i] = 1;
        for (let q = 0; q < g.length; q++) for (let j = 0; j < fg.length; j++) if (!used[j]) { const a = fg[g[q]], b = fg[j]; if (Math.abs(a[2] - b[2]) < 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) * a[2] < 3) { used[j] = 1; g.push(j); } }
        if (g.length < 2) continue;                                      // one lone point is usually dust or fog
        let az = 0, el = 0, r = 0; for (const j of g) { az += fg[j][0]; el += fg[j][1]; r += fg[j][2]; } const n = g.length; az /= n; el /= n; r /= n;
        obs.push(SF.observation(raw, { direction: M.dirOf(az, el), range: r, sigmaRange: this.profile.sigmaRange(r) * raw.noise / Math.sqrt(n) + .15, sigmaAz: raw.res * raw.noise / Math.sqrt(n) + .25 / r, confidence: 1 - .55 * Math.exp(-n / 4), measured: { 'Points on it': n } }));
      }
      return { observations: obs, rays: Float32Array.from(rays) };
    }
  }
  /* Pixels to a direction. There is no range to report, so none is invented. */
  const pixelDir = (u, v, raw) => M.norm([(raw.px[0] / 2 - u) / raw.focal, (raw.px[1] / 2 - v) / raw.focal, 1]);
  const CameraAdapter = () => ({ name: 'Visible camera', profile: { dims: ['direction'], detectionProb: .55, falsePerScan: .15 },
    toObservations: raw => ({ observations: raw.boxes.map(b => { const sure = .5 + .46 * M.smooth(5, 24, b.w); return SF.observation(raw, { direction: pixelDir(b.u, b.v, raw), sigmaAz: raw.pxSigma * raw.noise / raw.focal + .0004, confidence: b.score, looks: (b.label === 'bird' ? -1 : 1) * Math.log(sure / (1 - sure)) * .6, measured: { 'Pixels across': b.w } }); }) }) });
  const ThermalAdapter = () => ({ name: 'Thermal camera', profile: { dims: ['direction'], detectionProb: .5, falsePerScan: .12 },
    toObservations: raw => ({ observations: raw.spots.map(b => SF.observation(raw, { direction: pixelDir(b.cx, b.cy, raw), sigmaAz: raw.pxSigma * raw.noise / raw.focal + .0004, confidence: .3 + b.contrast_K / 18, looks: b.contrast_K > 9 ? .3 : 0, measured: { 'Warmer than behind it by': b.contrast_K } })) }) });
  const RadarAdapter = () => ({ name: 'Radar', profile: { dims: ['range', 'direction', 'rangeRate'], detectionProb: .55, falsePerScan: .9 },
    // Spinning rotors put faint sidebands on the echo and beating wings make it pulse, but only a strong echo shows either.
    toObservations: raw => ({ observations: raw.plots.map(p => { const e = raw.noise * Math.sqrt(20 / Math.max(6, p.snr_dB)); return SF.observation(raw, { direction: M.dirOf(p.az_deg * D, p.el_deg * D), range: p.range_m, rangeRate: p.doppler_mps, sigmaRange: raw.spec.sR * e + .3, sigmaAz: raw.spec.sAz * e, sigmaEl: raw.spec.sEl * e * (p.el_deg < 1 ? 1.8 : 1.15), sigmaRangeRate: .6 * raw.noise + .1, confidence: (p.snr_dB - 6) / 20, looks: p.rotor_sideband_dB > 3 ? 1.5 : p.wingbeat_Hz ? -2 : p.rcs_dBsm > 3 ? -.5 : 0, measured: { 'Radar size': p.rcs_dBsm, ...(p.rotor_sideband_dB > 3 ? { Rotors: p.rotor_sideband_dB } : {}), ...(p.wingbeat_Hz ? { Wingbeat: p.wingbeat_Hz } : {}) } }); }) }) });

  /* Specks to bearings: bin the events, keep the crowded bins, join neighbours. Lone specks are noise. */
  const EventAdapter = () => ({ name: 'Event camera', busy: new Map(), last: 0, profile: { dims: ['direction'], detectionProb: .5, falsePerScan: .2 },
    toObservations(raw) {
      const G = 14, bins = new Map(), E = raw.events, obs = []; for (let k = 0; k < E.length; k += 3) { const q = (E[k + 1] / G | 0) * 1000 + (E[k] / G | 0); (bins.get(q) || bins.set(q, []).get(q)).push(k); }
      // Trees rustle in the same spot all day. Any patch that is busy scan after scan gets ignored.
      for (const [q, n] of this.busy) this.busy.set(q, n * .985); for (const [q, b] of bins) if (b.length > 1) this.busy.set(q, (this.busy.get(q) || 0) + .06); for (const [q, n] of this.busy) { if (n > .62) bins.delete(q); if (n < .02) this.busy.delete(q); }
      for (const [q] of bins) { if (!bins.has(q) || bins.get(q).length < 2) continue; const stack = [q], got = []; while (stack.length) { const c = stack.pop(), b = bins.get(c); if (!b) continue; bins.delete(c); if (b.length < 2 && c !== q) continue; got.push(...b); for (const s of [-1001, -1000, -999, -1, 1, 999, 1000, 1001]) if (bins.has(c + s)) stack.push(c + s); }
        if (got.length < 6) continue; let u = 0, v = 0; for (const k of got) { u += E[k]; v += E[k + 1]; } const n = got.length; obs.push(SF.observation(raw, { direction: pixelDir(u / n, v / n, raw), sigmaAz: (1 + 2.5 / Math.sqrt(n)) * raw.noise / raw.focal, confidence: 1 - .75 * Math.exp(-n / 14), looks: n > 26 ? .7 : 0, measured: { 'Pixels firing': n } })); }
      return { observations: obs };
    } });
  const RadioAdapter = () => ({ name: 'Radio direction finder', profile: { dims: ['direction'], detectionProb: .5, falsePerScan: .25 },
    // Home Wi-Fi is 20 MHz wide and sits on the same few channels. Drone links are narrower and hop.
    toObservations: raw => ({ observations: raw.signals.filter(s => s.width_MHz < 18).map(s => { const e = raw.noise * (1 + 4 * Math.max(0, (-80 - s.power_dBm) / 14)); return SF.observation(raw, { direction: M.dirOf(s.bearing_deg * D, s.elevation_deg * D), sigmaAz: raw.spec.sAz * e, sigmaEl: raw.spec.sEl * e, confidence: (s.power_dBm + 100) / 50, looks: 2.4, measured: { Link: s.freq_MHz, 'Signal': s.power_dBm } }); }) }) });
  /* A broadcast is a claim, so it is passed on as a position with an identity attached. The engine still wants a second witness. */
  const RemoteIdAdapter = () => ({ name: 'Remote ID receiver', profile: { absolute: true, dims: ['range', 'direction'], detectionProb: .5, falsePerScan: .05 },
    // GPS error drifts, so ten messages are hardly better than one. The error bars say so.
    toObservations: raw => ({ observations: raw.messages.map(m => { const v = [m.east_m - raw.receiver.east_m, m.alt_m - raw.receiver.alt_m, -(m.north_m - raw.receiver.north_m)], r = Math.max(4, M.len(v)); return SF.observation(raw, { direction: M.norm(v), range: r, sigmaRange: 6 * raw.noise + m.speed_mps * .3, sigmaAz: (6 * raw.noise + m.speed_mps * .3) / r, sigmaEl: 9 * raw.noise / r, confidence: .7, identity: m.id, looks: 1.2, measured: { 'Says it is at': [m.east_m, m.north_m, m.alt_m] } }); }) }) });

  /* The plug-in example. This text is shown, editable, in Developer Studio and is what actually runs. */
  SF.CUSTOM_SOURCE = `// Adapter for a microphone array.
// raw.peaks = [{ steer_deg: [azimuth, elevation], level_dB }, ...]
SF.connect({
  name: 'Microphone array',
  profile: {
    dims: ['direction'],      // no range, and we say so
    detectionProb: 0.6,
    falsePerScan: 0.1,
  },
  toObservations(raw) {
    const rad = Math.PI / 180;
    return {
      observations: raw.peaks.map(p => SF.observation(raw, {
        direction: SF.math.dirOf(p.steer_deg[0] * rad, p.steer_deg[1] * rad),
        sigmaAz: 4 * rad * raw.noise,
        confidence: (p.level_dB - raw.floor_dB + 4) / 20,
        looks: 1.2,                // birds don't hum
        measured: { Hum: p.tone_Hz },
      })),
    };
  },
});`;
  SF.customAdapter = null; SF.connect = a => { if (!a || typeof a.toObservations !== 'function' || !a.profile?.dims) throw new Error('An adapter needs a profile with dims, and a toObservations function.'); SF.customAdapter = a; };

  SF.makeAdapters = () => ({
    'LDR-1': new RangeImageAdapter('LiDAR', { dims: ['range', 'direction'], detectionProb: .3, falsePerScan: .05, sigmaRange: q => q < 50 ? .02 : .05 }),
    'CAM-1': CameraAdapter(), 'CAM-2': CameraAdapter(), 'THM-1': ThermalAdapter(), 'RDR-1': RadarAdapter(),
    'EVT-1': EventAdapter(), 'RFD-1': RadioAdapter(), 'RID-1': RemoteIdAdapter(),
    'DEP-1': new RangeImageAdapter('Depth camera', { dims: ['range', 'direction'], detectionProb: .5, falsePerScan: .05, sigmaRange: r => .03 + .0004 * r * r }),
  });
})();
