/* Spacion · sensor simulation: what each device would really output, in its own native format.
   Each class has its own physics. None of them returns a "drone position"; that is worked out later. */
(() => {
  const M = SF.math, D = M.DEG;
  SF.AIR = { // how far light travels, how bright the scene is, and sky contrast for heat
    clear: { name: 'Clear', vis: 4000, light: 1 }, haze: { name: 'Haze', vis: 700, light: .85 },
    fog: { name: 'Fog', vis: 170, light: .6 }, night: { name: 'Night', vis: 3000, light: .05 },
  };

  class Sensor {
    constructor(site, world, seed, spec) {
      Object.assign(this, { fovAz: 60 * D, fovEl: 40 * D, rate: 5, latency: .08, noise: 1, reliability: .85, enabled: true, contrast: 1 }, spec);
      this.id = site.id; this.world = world; this.r = M.rng(seed, 'sensor' + site.id);
      this.rangeMax = this.range; this.next = this.r() / this.rate; this.stats = { chances: 0, hits: 0, falses: 0, scans: 0 };
      const y = world.height(site.x, site.z) + site.mast, a = M.azel([site.look[0] - site.x, site.look[1] - y, site.look[2] - site.z]);
      this.mast = site.mast; this.survey = { p: [site.x, y, site.z], yaw: this.type === 'remoteid' ? 0 : a[0], pitch: this.level ? 0 : a[1], roll: 0 };
      this.mount = { p: [...this.survey.p], yaw: this.survey.yaw, pitch: this.survey.pitch, roll: 0 };   // the TRUE pose, which nobody downstream may read
      this.setMount();
    }
    setMount() { this.R = M.rot(this.mount.yaw, this.mount.pitch, this.mount.roll); this.o = this.mount.p; this.cache = null; }
    /* A knock: the true pose moves, but the system still believes the old one. */
    bump(deg = 3, metres = .8) { const r = this.r, s = () => (r() < .5 ? -1 : 1) * r.range(.6, 1); this.mount.yaw += s() * deg * D; this.mount.pitch += s() * deg * .4 * D; this.mount.roll += s() * deg * .3 * D; this.mount.p = M.add(this.mount.p, [s() * metres, s() * metres * .2, s() * metres]); this.setMount(); }
    look(p) { const l = M.applyT(this.R, M.sub(p, this.o)), r = M.len(l), [az, el] = M.azel(l); return { r, az, el, inView: r < this.range && Math.abs(az) <= this.fovAz / 2 && el >= this.elLo() && el <= this.elHi() }; }
    elLo() { return this.elMin ?? -this.fovEl / 2; } elHi() { return this.elMax ?? this.fovEl / 2; }
    path(p) { return this.world.clear(this.o, p, this.type !== 'lidar', this.radio); }
    sees(p) { return this.look(p).inView && this.path(p); }
    /* Shared loop: work out which drones are physically visible, let the subclass decide what it registers. */
    each(drones, fn) { for (const d of drones) { const l = this.look(d.p); if (!l.inView || !this.path(d.p)) continue; this.stats.chances++; if (fn(d, l)) this.stats.hits++; } }
    header(t) { return { sensorId: this.id, t, range: this.range, noise: this.noise }; }
  }

  /* LiDAR: timed laser pulses. A drone returns only as many points as beams that land on it. */
  class Lidar extends Sensor {
    pattern() { // fixed beam grid against the static world, traced once and reused
      if (this.cache) return this.cache;
      const { nAz, nEl } = this, rays = new Float32Array(nAz * nEl * 3);
      for (let e = 0, k = 0; e < nEl; e++) for (let a = 0; a < nAz; a++, k += 3) {
        const az = -this.fovAz / 2 + (a + .5) * this.fovAz / nAz, el = this.elLo() + (e + .5) * (this.elHi() - this.elLo()) / nEl;
        rays[k] = az; rays[k + 1] = el; const r = this.world.ray(this.o, M.apply(this.R, M.dirOf(az, el)), this.rangeMax, this.type !== 'lidar'); rays[k + 2] = r === Infinity ? 0 : r;
      }
      return this.cache = rays;
    }
    sample(t, drones, air) {
      const r = this.r, P = this.pattern(), phase = this.stats.scans++ % this.phases, pts = [], sig = q => this.sigma(q) * this.noise;
      for (let k = phase * 3; k < P.length; k += this.phases * 3) {
        const q = P[k + 2], lost = q === 0 || q > this.range || r() > Math.exp(-2 * q / air.vis * this.fogK);
        pts.push(P[k], P[k + 1], lost ? 0 : Math.max(.3, q + r.n() * sig(q)));
      }
      this.each(drones, (d, l) => {
        const beams = (d.span * .62 / l.r / this.res) ** 2 * Math.exp(-2 * l.r / air.vis * this.fogK), n = Math.min(24, r.poisson(beams)), half = d.span * .3 / l.r;
        for (let k = 0; k < n; k++) pts.push(l.az + r.range(-half, half) + r.n() * this.res * .4 * this.noise, l.el + r.range(-half, half) * .4 + r.n() * this.res * .4 * this.noise, l.r + r.n() * sig(l.r));
        return n >= 2;
      });
      const ghosts = r.poisson((air.vis < 400 ? 2.5 : .12) * this.noise);            // backscatter from droplets, dust and insects
      for (let k = 0; k < ghosts; k++) { const az = r.range(-this.fovAz / 2, this.fovAz / 2), el = r.range(0, this.elHi()), q = r.range(4, 45); const n = r() < .15 ? 2 : 1; if (n > 1) this.stats.falses++; for (let j = 0; j < n; j++) pts.push(az + r.n() * .003, el, q + r.n() * .2); }
      return { ...this.header(t), format: 'polar-points', grid: [this.nAz, this.nEl], fov: [this.fovAz, this.elLo(), this.elHi()], res: this.res, points: Float32Array.from(pts) };
    }
  }
  /* Depth camera: same idea over a small window, but depth error grows with the square of distance. */
  class Depth extends Lidar { }

  /* Visible camera: boxes in pixels. No distance, needs light and contrast. */
  class Camera extends Sensor {
    focal() { return this.px[0] / 2 / Math.tan(this.fovAz / 2); }
    strength(d, l, air) { const px = d.span / l.r * this.focal(); return M.clamp((px * Math.exp(-1.6 * l.r / air.vis) * air.light - 1.6) / 5, 0, .97); }
    project(az, el) { const f = this.focal(); return [this.px[0] / 2 - f * Math.tan(az), this.px[1] / 2 - f * Math.tan(el) / Math.cos(az)]; }
    sample(t, drones, air) {
      const r = this.r, f = this.focal(), out = []; this.stats.scans++;
      this.each(drones, (d, l) => { const p = this.strength(d, l, air); if (r() > p) return false; const [u, v] = this.project(l.az, l.el), w = Math.max(2, d.span / l.r * f); out.push({ u: u + r.n() * this.pxSigma * this.noise, v: v + r.n() * this.pxSigma * this.noise, w, h: w * .4, score: M.clamp(.35 + .6 * p + r.n() * .06, .1, .99) }); return true; });
      for (let k = r.poisson(this.falseRate * this.noise); k--;) { this.stats.falses++; out.push({ u: r() * this.px[0], v: r() * this.px[1] * .7, w: r.range(3, 9), h: 3, score: r.range(.2, .6) }); }   // birds, mostly
      return { ...this.header(t), format: 'pixel-boxes', px: this.px, focal: f, pxSigma: this.pxSigma, boxes: out };
    }
  }
  /* Thermal camera: warm blobs against a cool sky. Works at night, sees further into fog than a camera. */
  class Thermal extends Camera {
    strength(d, l, air) { const px = d.span / l.r * this.focal(); return M.clamp((px * d.heat * this.contrast * Math.exp(-.7 * l.r / air.vis) - 1.2) / 3.5, 0, .97); }
    sample(t, drones, air) { const raw = super.sample(t, drones, air); return { ...this.header(t), format: 'hot-blobs', px: raw.px, focal: raw.focal, pxSigma: raw.pxSigma, ambientK: 284, blobs: raw.boxes.map(b => ({ cx: b.u, cy: b.v, area: b.w * b.h, peakK: 284 + 26 * this.contrast * b.score })) }; }
  }
  /* Radar: excellent range, poor angle, measures closing speed. Hovering drones drop below its motion filter. */
  class Radar extends Sensor {
    sample(t, drones) {
      const r = this.r, out = []; this.stats.scans++;
      const push = (rng, az, el, v, snr) => out.push({ range_m: rng, az_deg: az / D, el_deg: el / D, doppler_mps: v, snr_dB: snr });
      this.each(drones, (d, l) => {
        const u = M.norm(M.sub(d.p, this.o)), vr = M.dot(u, d.v), snr = 13 + 10 * Math.log10(d.rcs * (300 / l.r) ** 4) + r.n() * 2;
        if (Math.abs(vr) < .8 || snr < 9 + r.n()) return false;
        const k = this.noise; push(l.r + r.n() * this.sR * k, l.az + r.n() * this.sAz * k, l.el + r.n() * this.sEl * k, vr + r.n() * .4 * k, snr); return true;
      });
      for (let k = r.poisson(this.falseRate * this.noise); k--;) { this.stats.falses++; push(this.range * Math.cbrt(r.range(.01, 1)), r.range(-.5, .5) * this.fovAz, r.range(-.5, .5) * this.fovEl, r.range(-12, 12), r.range(8, 13)); }
      return { ...this.header(t), format: 'radar-plots', spec: { sR: this.sR, sAz: this.sAz, sEl: this.sEl }, plots: out };
    }
  }
  /* Event camera: every pixel reports only when its brightness changes. Fast and good in the dark, blind to anything still. */
  class Events extends Camera {
    sample(t, drones, air) {
      const r = this.r, f = this.focal(), ev = [], [W, H] = this.px, dt = 1 / this.rate; this.stats.scans++;
      this.each(drones, (d, l) => {
        const q = M.applyT(this.R, d.v), u = M.dirOf(l.az, l.el), v = M.dot(q, u), side = Math.hypot(q[0] - u[0] * v, q[1] - u[1] * v, q[2] - u[2] * v), w = d.span / l.r * f, travel = side / l.r * f * dt, seen = Math.exp(-1.6 * l.r / air.vis) * (.35 + .65 * air.light);
        const n = Math.min(90, r.poisson(1.5 * w * Math.min(6, travel + .3 * Math.min(1, side)) * seen)), [cx, cy] = this.project(l.az, l.el);   // moving edges, plus spinning rotors
        for (let k = 0; k < n; k++) ev.push(cx + (r() - .5) * w + r.n() * this.noise, cy + (r() - .5) * w * .4 + r.n() * this.noise, r() < .5 ? 1 : -1);
        return n >= 7;
      });
      for (let k = r.poisson(34 * this.noise); k--;) ev.push(r() * W, r() * H, r() < .5 ? 1 : -1);                                       // pixels that fire for no reason
      if (r() < .05 * this.noise) { this.stats.falses++; const x = r() * W, y = r() * H * .7; for (let k = 0; k < 9; k++) ev.push(x + r.n() * 4, y + r.n() * 3, 1); }
      return { ...this.header(t), format: 'pixel-events', px: this.px, focal: f, events: Float32Array.from(ev) };
    }
  }
  /* Radio finder: hears the link between a drone and its pilot. Trees, fog and night don't matter. A drone with no radio is invisible to it. */
  class Radio extends Sensor {
    sample(t, drones) {
      const r = this.r, out = []; this.stats.scans++;
      this.each(drones, (d, l) => { const p = -42 + 10 * Math.log10(Math.max(1e-6, d.radio)) - 20 * Math.log10(l.r / 20) + r.n() * 2; if (p < -74 || !d.radio) return false; out.push({ freq_MHz: Math.round(2402 + (d.i * 17) % 78 + r() * 2), bearing_deg: (l.az + r.n() * this.sAz * this.noise) / D, elevation_deg: (l.el + r.n() * this.sEl * this.noise) / D, power_dBm: p }); return true; });
      for (let k = r.poisson(.12 * this.noise); k--;) { this.stats.falses++; out.push({ freq_MHz: 2437, bearing_deg: r.range(-180, 180), elevation_deg: r.range(-4, 12), power_dBm: r.range(-74, -64) }); }   // somebody's Wi-Fi
      return { ...this.header(t), format: 'radio-bearings', spec: { sAz: this.sAz, sEl: this.sEl }, signals: out };
    }
  }
  /* Remote ID: drones that follow the rules broadcast their own GPS position. Easy to read, and easy to fake. */
  class RemoteId extends Sensor {
    sample(t, drones) {
      const r = this.r, out = [], say = (id, p, v) => { const g = () => r.n() * 1.6 * this.noise; out.push({ id, east_m: p[0] + g(), north_m: -p[2] + g(), alt_m: p[1] + g() * 1.3, speed_mps: Math.hypot(v[0], v[2]), track_deg: (Math.atan2(v[0], -v[2]) / D + 360) % 360 }); }; this.stats.scans++;
      this.each(drones, (d, l) => { if (!d.broadcasts || r() < .06 + .3 * (l.r / this.range) ** 4) return false; say(d.name, d.p, d.v); return true; });
      if (this.spoof) { const a = t * .09; this.fake = [70 * Math.sin(a), this.world.roof(70 * Math.sin(a), 62 * Math.cos(a)) + 44, 62 * Math.cos(a)]; say('7J-99', this.fake, [6.3 * Math.cos(a), 0, -5.6 * Math.sin(a)]); this.stats.falses++; }
      return { ...this.header(t), format: 'remote-id', receiver: { east_m: this.survey.p[0], north_m: -this.survey.p[2], alt_m: this.survey.p[1] }, sigma_m: 1.6 * this.noise, messages: out };
    }
  }
  /* Microphone array: rough direction only, all the way round, short range. Used as the plug-in example. */
  class Acoustic extends Sensor {
    sample(t, drones) {
      const r = this.r, out = []; this.stats.scans++;
      this.each(drones, (d, l) => { const db = 78 + 6 * (d.span - 1.7) - 20 * Math.log10(l.r) + r.n() * 1.5; if (db < 38) return false; out.push({ steer_deg: [(l.az + r.n() * 4 * D * this.noise) / D, (l.el + r.n() * 4 * D * this.noise) / D], level_dB: db }); return true; });
      for (let k = r.poisson(.08 * this.noise); k--;) { this.stats.falses++; out.push({ steer_deg: [r.range(-180, 180), r.range(0, 60)], level_dB: r.range(36, 42) }); }
      return { ...this.header(t), format: 'beamformer-peaks', peaks: out };
    }
  }

  const SPECS = {
    'LDR-1': [Lidar, { type: 'lidar', label: 'LiDAR', level: true, range: 210, rate: 5, latency: .1, fovAz: 360 * D, fovEl: 72 * D, elMin: -24 * D, elMax: 48 * D, nAz: 240, nEl: 24, phases: 4, res: .0052, fogK: 1, reliability: .95, sigma: () => .05 }],
    'CAM-1': [Camera, { type: 'camera', label: 'Camera A', range: 380, fovAz: 64 * D, fovEl: 40 * D, px: [1280, 760], pxSigma: 1.6, falseRate: .1, latency: .06, reliability: .8 }],
    'CAM-2': [Camera, { type: 'camera', label: 'Camera B', range: 380, fovAz: 64 * D, fovEl: 40 * D, px: [1280, 760], pxSigma: 1.6, falseRate: .1, latency: .06, reliability: .8 }],
    'THM-1': [Thermal, { type: 'thermal', label: 'Thermal', range: 340, fovAz: 58 * D, fovEl: 42 * D, px: [640, 480], pxSigma: 1.2, falseRate: .07, latency: .08, reliability: .8 }],
    'RDR-1': [Radar, { type: 'radar', label: 'Radar', range: 430, rate: 4, fovAz: 110 * D, fovEl: 50 * D, sR: 1.4, sAz: 1.1 * D, sEl: 2.2 * D, falseRate: .7, latency: .18, reliability: .85 }],
    'DEP-1': [Depth, { type: 'depth', label: 'Depth camera', range: 90, rate: 5, fovAz: 84 * D, fovEl: 60 * D, nAz: 48, nEl: 34, phases: 2, res: .009, fogK: 1.2, latency: .05, reliability: .9, sigma: r => .05 + .0006 * r * r }],
    'EVT-1': [Events, { type: 'event', label: 'Event camera', range: 330, rate: 10, fovAz: 60 * D, fovEl: 38 * D, px: [1280, 720], latency: .02, reliability: .75 }],
    'RFD-1': [Radio, { type: 'radio', label: 'Radio finder', range: 420, rate: 4, fovAz: 360 * D, fovEl: 100 * D, elMin: -20 * D, elMax: 80 * D, sAz: 2.2 * D, sEl: 4.5 * D, latency: .12, reliability: .6, level: true, radio: true }],
    'RID-1': [RemoteId, { type: 'remoteid', label: 'Remote ID', range: 340, rate: 2, fovAz: 360 * D, fovEl: 170 * D, latency: .2, reliability: .6, level: true, radio: true }],
    'ACU-1': [Acoustic, { type: 'acoustic', label: 'Microphones', level: true, range: 130, rate: 4, fovAz: 360 * D, fovEl: 90 * D, elMin: -8 * D, elMax: 88 * D, latency: .12, reliability: .5, enabled: false }],
  };
  SF.makeSensors = (world, seed) => SF.SITES.map(s => new SPECS[s.id][0](s, world, seed, SPECS[s.id][1]));
})();
