/* Spacion · sensor simulation: what each device would really output, in its own native format.
   The numbers come from the kind of hardware people really use for this:
     LiDAR     a 128-beam spinning unit: 0.35 degree steps, 90 m on dark plastic, 170 m on bright walls, 1 false return in 10,000
     cameras   4K, 64 degrees wide. A 40 cm drone at 200 m is about 6 pixels
     thermal   640 x 480 uncooled, 40 mK noise, freezes for most of a second while it recalibrates
     radar     X-band. A small quadcopter reflects about 0.02 square metres (-17 dBsm), and so does a gull
     Remote ID one position a second, straight from the drone's own GPS, over Bluetooth and Wi-Fi
   None of them returns "a drone". That is worked out later. */
(() => {
  const M = SF.math, D = M.DEG;
  SF.AIR = { // how far light carries (m), brightness, rain in mm an hour, how much colder than a drone the sky looks
    clear: { name: 'Clear', vis: 9000, light: 1, rain: 0, sky: 38 }, haze: { name: 'Haze', vis: 900, light: .85, rain: 0, sky: 22 }, rain: { name: 'Rain', vis: 1100, light: .55, rain: 8, sky: 12 },
    fog: { name: 'Fog', vis: 170, light: .6, rain: 0, sky: 5 }, night: { name: 'Night', vis: 8000, light: .04, rain: 0, sky: 42 },
  };
  SF.SUN = M.norm([-.80, .34, .50]);
  const logistic = x => 1 / (1 + Math.exp(-x));

  class Sensor {
    constructor(site, world, seed, spec) {
      Object.assign(this, { fovAz: 60 * D, fovEl: 40 * D, rate: 5, latency: .08, noise: 1, reliability: .85, enabled: true, contrast: 1 }, spec);
      this.id = site.id; this.world = world; this.r = M.rng(seed, 'sensor' + site.id); this.rangeMax = this.range; this.next = this.r() / this.rate;
      this.stats = { chances: 0, hits: 0, falses: 0, birds: 0, scans: 0, lost: 0 }; this.trouble = {}; this.phase = this.r.range(0, 6.28);
      const y = world.height(site.x, site.z) + site.mast, a = M.azel([site.look[0] - site.x, site.look[1] - y, site.look[2] - site.z]);
      this.mast = site.mast; this.survey = { p: [site.x, y, site.z], yaw: this.type === 'remoteid' ? 0 : a[0], pitch: this.level ? 0 : a[1], roll: 0 };
      this.mount = { p: [...this.survey.p], yaw: this.survey.yaw, pitch: this.survey.pitch, roll: 0 };   // the TRUE pose, which nobody downstream may read
      this.setMount();
    }
    setMount() { this.R0 = this.R = M.rot(this.mount.yaw, this.mount.pitch, this.mount.roll); this.o = this.mount.p; this.cache = null; }
    /* Masts bend. In a 10 m/s wind the top nods by about a twentieth of a degree, near once a second. */
    sway(t, wind) { if (this.type === 'lidar' || this.type === 'depth') return; const a = .0005 * (wind / 10) ** 2 * D / D, k = this.phase; this.R = M.rot(this.mount.yaw + a * (Math.sin(t * 6.1 + k) + .5 * Math.sin(t * 9.7 + 2 * k)), this.mount.pitch + a * .7 * Math.sin(t * 6.9 + 3 * k), this.mount.roll); }
    bump(deg = 3, metres = .8) { const r = this.r, s = () => (r() < .5 ? -1 : 1) * r.range(.6, 1); this.mount.yaw += s() * deg * D; this.mount.pitch += s() * deg * .4 * D; this.mount.roll += s() * deg * .3 * D; this.mount.p = M.add(this.mount.p, [s() * metres, s() * metres * .2, s() * metres]); this.setMount(); }
    look(p) { const l = M.applyT(this.R, M.sub(p, this.o)), r = M.len(l), [az, el] = M.azel(l); return { r, az, el, inView: r < this.range && Math.abs(az) <= this.fovAz / 2 && el >= this.elLo() && el <= this.elHi() }; }
    elLo() { return this.elMin ?? -this.fovEl / 2; } elHi() { return this.elMax ?? this.fovEl / 2; }
    path(p) { return this.world.clear(this.o, p, this.type !== 'lidar', this.radio); }
    sees(p) { return this.look(p).inView && this.path(p); }
    /* Everything that flies or drives past, not just drones. The subclass decides what it registers. */
    each(things, fn) { for (const d of things) { const l = this.look(d.p); if (!l.inView || !this.path(d.p)) continue; const drone = d.is === 'drone'; if (drone) this.stats.chances++; if (fn(d, l)) { if (drone) this.stats.hits++; else this.stats.birds++; } } }
    /* Is there hill or forest behind it? Much harder to pick out than against the sky. */
    against(l) { const d = M.apply(this.R, M.dirOf(l.az, l.el)); return d[1] < .03 || this.world.ray(this.o, d, 700) < 700; }
    header(t) { return { sensorId: this.id, t, range: this.range, noise: this.noise }; }
  }

  class Lidar extends Sensor {
    pattern() { // beam grid against the still world, traced once and reused
      if (this.cache) return this.cache; const { nAz, nEl } = this, rays = new Float32Array(nAz * nEl * 3);
      for (let e = 0, k = 0; e < nEl; e++) for (let a = 0; a < nAz; a++, k += 3) { const az = -this.fovAz / 2 + (a + .5) * this.fovAz / nAz, el = this.elLo() + (e + .5) * (this.elHi() - this.elLo()) / nEl; rays[k] = az; rays[k + 1] = el; const r = this.world.ray(this.o, M.apply(this.R, M.dirOf(az, el)), this.rangeMax, this.type !== 'lidar'); rays[k + 2] = r === Infinity ? 0 : r; }
      return this.cache = rays;
    }
    sample(t, things, air, env) {
      const r = this.r, P = this.pattern(), ph = this.stats.scans++ % this.phases, pts = [], sg = q => this.sigma(q) * this.noise, fade = q => Math.exp(-2 * q / air.vis * this.fogK - air.rain * q * .0006);
      for (let k = ph * 3; k < P.length; k += this.phases * 3) { const q = P[k + 2], miss = q === 0 || q > this.range || r() > this.echo(q, .35) * fade(q); pts.push(P[k], P[k + 1], miss ? 0 : Math.max(.3, q + r.n() * sg(q))); }
      this.each(things, (d, l) => {
        const s = this.res, across = (n, a) => n / l.r / s + a, spot = Math.min(1, d.span * d.span * .12 / (l.r * this.beam) ** 2);
        const n = Math.min(24, r.poisson(across(d.span * .8, .3) * across(d.span * .3, .3) * this.echo(l.r, d.shine) * fade(l.r) * spot)), hw = d.span * .4 / l.r;
        for (let k = 0; k < n; k++) pts.push(l.az + r.range(-hw, hw) + r.n() * s * .3 * this.noise, l.el + r.range(-hw, hw) * .4 + r.n() * s * .3 * this.noise, l.r + r.n() * sg(l.r));
        return n >= 2;
      });
      const dust = r.poisson(((air.vis < 400 ? 3 : 0) + air.rain * .9 + .15) * this.noise); for (let k = 0; k < dust; k++) { const az = r.range(-.5, .5) * this.fovAz, el = r.range(Math.max(0, this.elLo()), this.elHi()), q = r.range(1.5, 32), n = r() < .1 ? 2 : 1; if (n > 1) this.stats.falses++; for (let j = 0; j < n; j++) pts.push(az + r.n() * .003, el, q + r.n() * .15); }
      return { ...this.header(t), format: 'polar-points', grid: [this.nAz, this.nEl], fov: [this.fovAz, this.elLo(), this.elHi()], res: this.res, points: Float32Array.from(pts) };
    }
    echo(q, shine) { return logistic((90 * Math.sqrt(shine / .1) - q) / 9); }                    // 90 m on something that reflects a tenth of the light
  }
  /* Two lenses half a metre apart. Error grows with the square of distance, and matching fails on plain surfaces. */
  class Depth extends Lidar { echo(q) { return .86 * logistic((68 - q) / 6); } }

  class Camera extends Sensor {
    focal() { return this.px[0] / 2 / Math.tan(this.fovAz / 2); }
    project(az, el) { const f = this.focal(); return [this.px[0] / 2 - f * Math.tan(az), this.px[1] / 2 - f * Math.tan(el) / Math.cos(az)]; }
    glare(az, el, air) { if (air.light < .7) return 1; const d = M.apply(this.R, M.dirOf(az, el)); return 1 - .97 * Math.exp(-((Math.acos(M.clamp(M.dot(d, SF.SUN), -1, 1)) / (11 * D)) ** 2)); }
    blocked(u, v) { const b = this.trouble.drop; return b && Math.hypot(u - b.u * this.px[0], v - b.v * this.px[1]) < b.r * this.px[0]; }
    /* How likely the detector is to fire: pixels on target, contrast after haze, what is behind it, and the sun. */
    chance(d, l, air) { const px = d.span / l.r * this.focal(), c = Math.exp(-2.2 * l.r / air.vis) * air.light ** .7 * this.glare(l.az, l.el, air) * (this.against(l) ? .5 : 1); return .97 * logistic((px * c - 5.2) / 1.1); }
    sample(t, things, air) {
      const r = this.r, f = this.focal(), out = []; this.stats.scans++;
      this.each(things, (d, l) => {
        if (d.is === 'car') return false; const p = this.chance(d, l, air) * (d.is === 'bird' ? .55 : 1); if (r() > p) return false; const [u, v] = this.project(l.az, l.el); if (this.blocked(u, v)) return false;
        const w = Math.max(3, d.span / l.r * f), sure = .5 + .48 * M.smooth(5, 24, w), right = r() < sure, bird = (d.is === 'bird') === right;     // small and far, birds and drones look alike
        out.push({ u: u + r.n() * this.pxSigma * this.noise, v: v + r.n() * this.pxSigma * this.noise, w: w * r.range(.85, 1.2), h: w * r.range(.35, .55), score: M.clamp(.25 + .7 * p + r.n() * .07, .1, .99), label: bird ? 'bird' : 'drone' }); return true;
      });
      for (let k = r.poisson(this.falseRate * this.noise * (air.rain ? 2 : 1)); k--;) { this.stats.falses++; out.push({ u: r() * this.px[0], v: r() * this.px[1] * .8, w: r.range(5, 14), h: 5, score: r.range(.15, .5), label: 'drone' }); }        // leaves, insects near the lens, compression
      return { ...this.header(t), format: 'pixel-boxes', px: this.px, focal: f, pxSigma: this.pxSigma, boxes: out };
    }
  }
  /* Thermal: signal is how much warmer the target is, watered down when it fills less than a pixel, over 40 mK of noise. */
  class Thermal extends Camera {
    chance(d, l, air) { const px = d.span / l.r * this.focal(), fill = Math.min(1, px * px * .22), dT = this.against(l) ? 4 * d.heat : air.sky * .22 + 9 * d.heat; return .97 * logistic((dT * this.contrast * fill * Math.exp(-1.1 * l.r / air.vis - air.rain * l.r * .0004) / (.04 * this.noise) - 20) / 9); }
    sample(t, things, air) {
      const r = this.r, f = this.focal(), out = []; this.stats.scans++;
      this.each(things, (d, l) => { const p = this.chance(d, l, air) * (d.is === 'car' ? .35 : 1); if (r() > p) return false; const [u, v] = this.project(l.az, l.el), w = Math.max(1.4, d.span / l.r * f); out.push({ cx: u + r.n() * this.pxSigma * this.noise, cy: v + r.n() * this.pxSigma * this.noise, area: Math.max(2, w * w * .5), contrast_K: (this.against(l) ? 4 : 12) * d.heat * Math.min(1, w * w * .22) * r.range(.8, 1.2) }); return true; });
      for (let k = r.poisson(this.falseRate * this.noise); k--;) { this.stats.falses++; out.push({ cx: r() * this.px[0], cy: this.px[1] * r.range(.55, 1), area: r.range(2, 6), contrast_K: r.range(.5, 3) }); }   // sun-warmed roofs and rocks
      return { ...this.header(t), format: 'hot-spots', px: this.px, focal: f, pxSigma: this.pxSigma, netd_mK: 40, spots: out };
    }
  }
  /* Event camera: every pixel reports only when its brightness changes. Rotors light it up. So do trees in the wind. */
  class Events extends Camera {
    sample(t, things, air, env) {
      const r = this.r, f = this.focal(), ev = [], [W, H] = this.px, dt = 1 / this.rate; this.stats.scans++;
      this.leaves ??= this.world.trees.map(q => { const p = [q.x, q.y + q.h * .7, q.z], l = this.look(p); return l.inView && l.r < 190 && this.world.ray(this.o, M.apply(this.R, M.dirOf(l.az, l.el)), l.r + 9) < l.r + 6 ? [...this.project(l.az, l.el), q.h * .3 / l.r * f] : 0; }).filter(Boolean).slice(0, 26);
      this.each(things, (d, l) => {
        if (d.is === 'car') return false; const q = M.applyT(this.R, d.v), u = M.dirOf(l.az, l.el), v = M.dot(q, u), side = Math.hypot(q[0] - u[0] * v, q[1] - u[1] * v, q[2] - u[2] * v), w = d.span / l.r * f, travel = side / l.r * f * dt, see = Math.exp(-1.6 * l.r / air.vis) * (.4 + .6 * air.light) * this.glare(l.az, l.el, air);
        const n = Math.min(90, r.poisson(1.6 * w * Math.min(5, travel + (d.is === 'drone' ? .7 : .2)) * see)), [cx, cy] = this.project(l.az, l.el); for (let k = 0; k < n; k++) ev.push(cx + (r() - .5) * w + r.n() * this.noise, cy + (r() - .5) * w * .4 + r.n() * this.noise, r() < .5 ? 1 : -1); return n >= 7;
      });
      for (const [x, y, w] of this.leaves) for (let k = r.poisson(.012 * env.wind ** 2 * Math.min(12, w)); k--;) ev.push(x + r.n() * w * .5, y + r.n() * w * .5, r() < .5 ? 1 : -1);
      for (let k = r.poisson((34 + air.rain * 14) * this.noise); k--;) ev.push(r() * W, r() * H, r() < .5 ? 1 : -1);
      return { ...this.header(t), format: 'pixel-events', px: this.px, focal: f, events: Float32Array.from(ev) };
    }
  }
  /* Radar. Echo strength falls with the fourth power of range and flickers from scan to scan as the target turns. */
  class Radar extends Sensor {
    sample(t, things, air, env) {
      const r = this.r, out = []; this.stats.scans++; const jam = this.trouble.interference ? 9 : 1;
      const push = (rng, az, el, v, snr, side, flap) => { const e = this.noise * Math.sqrt(20 / Math.max(6, snr)); out.push({ range_m: Math.round((rng + r.n() * this.sR * e) / .75) * .75, az_deg: (az + r.n() * this.sAz * e) / D, el_deg: (el + r.n() * this.sEl * e) / D, doppler_mps: v + r.n() * .3 * this.noise, snr_dB: snr, rcs_dBsm: snr - 26 + 40 * Math.log10(rng / 250) - 17 + r.n(), ...(side > 0 ? { rotor_sideband_dB: side } : {}), ...(flap ? { wingbeat_Hz: flap } : {}) }); };
      this.each(things, (d, l) => {
        const u = M.norm(M.sub(d.p, this.o)), vr = M.dot(u, d.v), flicker = -Math.log(1 - r()), snr = 26 + 10 * Math.log10(d.rcs * flicker / .02 * (250 / l.r) ** 4) - air.rain * l.r * .0006;
        if (Math.abs(vr) < .8 || snr < 12) return false; const low = Math.asin(u[1]) < 2.5 * D ? 2.4 : 1;                          // near the ground the echo also arrives by bouncing off it, and height goes wrong
        push(l.r, l.az, l.el + (low - 1) * r.n() * 1.3 * D, vr, snr, d.is === 'drone' ? snr - 19 + r.n() * 2 : 0, d.is === 'bird' && d.flapping && snr > 17 ? d.flap * r.range(.92, 1.08) : 0); return true;
      });
      const T = this.world.trees; for (let k = r.poisson(.05 * env.wind * this.noise); k--;) { const q = T[r() * T.length | 0], p = [q.x, q.y + q.h * .8, q.z], l = this.look(p); if (l.inView && this.world.clear(this.o, M.add(p, [0, 3, 0]))) { this.stats.falses++; push(l.r, l.az, l.el, r.range(.8, 2.2) * (r() < .5 ? -1 : 1), r.range(12, 16), 0, 0); } }     // branches in the wind
      for (let k = r.poisson((.35 + air.rain * .16) * this.noise * jam); k--;) { this.stats.falses++; push(this.range * Math.cbrt(r.range(.01, 1)), r.range(-.5, .5) * this.fovAz, r.range(-.5, .5) * this.fovEl, r.range(-9, 9), r.range(12, 14.5), 0, 0); }
      return { ...this.header(t), format: 'radar-plots', spec: { sR: this.sR, sAz: this.sAz, sEl: this.sEl }, plots: out };
    }
  }
  /* Radio finder: five antennas compare phase. Signals also bounce off buildings, and then the bearing is simply wrong. */
  class Radio extends Sensor {
    sample(t, things) {
      const r = this.r, out = []; this.stats.scans++; this.homes ??= this.world.buildings.filter((_, i) => i % 4 === 1).map((b, i) => ({ p: [b.x, b.y + b.h * .6, b.z], f: [2412, 2437, 2462][i % 3] }));
      const say = (l, f, bw, p, k = 1) => { const bounce = r() < .07, e = this.noise * k * (1 + 4 * Math.max(0, (-80 - p) / 14)); out.push({ freq_MHz: f, width_MHz: bw, bearing_deg: (l.az + (bounce ? r.range(.2, .9) * (r() < .5 ? -1 : 1) : r.n() * this.sAz * e)) / D, elevation_deg: (l.el + r.n() * this.sEl * e) / D, power_dBm: p }); };
      this.each(things, (d, l) => { if (!d.radio || r() < .12) return false; const p = -52 + 10 * Math.log10(d.radio) - 20 * Math.log10(l.r / 50) + r.n() * 3; if (p < -92) return false; say(l, d.link === 'analog' ? 5800 : 2402 + ((d.i * 17 + (t * 4 | 0) * 23) % 78), d.link === 'analog' ? 8 : 10, p); return true; });
      for (const h of this.homes) { const l = this.look(h.p); if (r() < .3) { this.stats.falses++; say(l, h.f, 20, -58 - 20 * Math.log10(l.r / 50) + r.n() * 3); } }          // people's Wi-Fi, always there
      return { ...this.header(t), format: 'radio-bearings', spec: { sAz: this.sAz, sEl: this.sEl }, signals: out };
    }
  }
  /* Remote ID: the drone's own GPS, once a second. GPS error wanders slowly instead of averaging out, and height is the worst of it. */
  class RemoteId extends Sensor {
    sample(t, things) {
      const r = this.r, out = [], q = v => Math.round(v * 10) / 10; this.stats.scans++; this.drift ??= new Map(); const k = Math.exp(-1 / this.rate / 45), wild = this.trouble.gps ? 5 : 1;
      const say = (id, p, v) => { const e = this.drift.get(id) || [r.n() * 1.8, r.n() * 4, r.n() * 1.8], z = [1.8, 4, 1.8].map((s, i) => e[i] * k + r.n() * s * wild * Math.sqrt(1 - k * k)); this.drift.set(id, z); const old = r.range(.2, .7); out.push({ id, east_m: q(p[0] - v[0] * old + z[0] * this.noise), north_m: q(-(p[2] - v[2] * old + z[2] * this.noise)), alt_m: Math.round((p[1] - v[1] * old + z[1] * this.noise) * 2) / 2, speed_mps: Math.round(Math.hypot(v[0], v[2]) * 4) / 4, track_deg: Math.round((Math.atan2(v[0], -v[2]) / D + 360) % 360), age_s: q(old) }); };
      this.each(things, (d, l) => { if (!d.broadcasts || r() < .12 + .7 * (l.r / this.range) ** 3) return false; say(d.name, d.p, d.v); return true; });
      if (this.spoof) { const a = t * .09, p = [70 * Math.sin(a), 0, 62 * Math.cos(a)]; p[1] = this.world.roof(p[0], p[2]) + 44; this.fake = p; say('7J-99', p, [6.3 * Math.cos(a), 0, -5.6 * Math.sin(a)]); this.stats.falses++; }
      return { ...this.header(t), format: 'remote-id', receiver: { east_m: this.survey.p[0], north_m: -this.survey.p[2], alt_m: this.survey.p[1] }, messages: out };
    }
  }
  /* Microphones: propellers carry 150 m on a still day and much less in wind. Sound is slow, so it points at where the drone was. */
  class Acoustic extends Sensor {
    sample(t, things, air, env) {
      const r = this.r, out = [], floor = 34 + env.wind * 1.5 + air.rain * .9; this.stats.scans++;
      this.each(things, (d, l) => { if (d.is !== 'drone') return false; const db = 76 + 14 * Math.log10(d.span / .4) - 20 * Math.log10(l.r) + r.n() * 1.5; if (db < floor) return false; const was = this.look(M.add(d.p, d.v, -l.r / 343)), e = 4 * D * this.noise; out.push({ steer_deg: [(was.az + r.n() * e) / D, (was.el + r.n() * e) / D], level_dB: db, tone_Hz: Math.round(170 / d.span ** .5 + r.n() * 4) }); return true; });
      for (let k = r.poisson(.03 * env.wind * this.noise); k--;) { this.stats.falses++; out.push({ steer_deg: [r.range(-180, 180), r.range(0, 60)], level_dB: floor + r.range(0, 5), tone_Hz: Math.round(r.range(60, 400)) }); }
      return { ...this.header(t), format: 'beamformer-peaks', floor_dB: floor, peaks: out };
    }
  }

  const SPECS = {
    'LDR-1': [Lidar, { type: 'lidar', label: 'LiDAR', level: true, range: 170, rate: 10, latency: .03, fovAz: 360 * D, fovEl: 45 * D, elMin: -22.5 * D, elMax: 22.5 * D, nAz: 240, nEl: 24, phases: 8, res: .0061, beam: .0031, fogK: 1, reliability: .95, sigma: q => q < 50 ? .02 : .05 }],
    'CAM-1': [Camera, { type: 'camera', label: 'Camera A', range: 420, fovAz: 64 * D, fovEl: 40 * D, px: [3840, 2280], pxSigma: 2, falseRate: .12, latency: .09, reliability: .8 }],
    'CAM-2': [Camera, { type: 'camera', label: 'Camera B', range: 420, fovAz: 64 * D, fovEl: 40 * D, px: [3840, 2280], pxSigma: 2, falseRate: .12, latency: .09, reliability: .8 }],
    'THM-1': [Thermal, { type: 'thermal', label: 'Thermal', range: 360, fovAz: 50 * D, fovEl: 38 * D, px: [640, 480], pxSigma: .5, falseRate: .1, latency: .06, reliability: .8 }],
    'RDR-1': [Radar, { type: 'radar', label: 'Radar', range: 430, rate: 4, fovAz: 110 * D, fovEl: 50 * D, sR: 1, sAz: 1 * D, sEl: 1.6 * D, latency: .18, reliability: .85 }],
    'DEP-1': [Depth, { type: 'depth', label: 'Stereo depth', range: 80, rate: 5, fovAz: 84 * D, fovEl: 60 * D, nAz: 48, nEl: 34, phases: 2, res: .0011, beam: .0011, fogK: .6, latency: .07, reliability: .9, sigma: q => .03 + .0004 * q * q }],
    'EVT-1': [Events, { type: 'event', label: 'Event camera', range: 330, rate: 10, fovAz: 60 * D, fovEl: 38 * D, px: [1280, 720], latency: .02, reliability: .75 }],
    'RFD-1': [Radio, { type: 'radio', label: 'Radio finder', range: 450, rate: 4, fovAz: 360 * D, fovEl: 100 * D, elMin: -20 * D, elMax: 80 * D, sAz: 2.4 * D, sEl: 5 * D, latency: .12, reliability: .6, level: true, radio: true }],
    'RID-1': [RemoteId, { type: 'remoteid', label: 'Remote ID', range: 380, rate: 1, fovAz: 360 * D, fovEl: 170 * D, latency: .15, reliability: .6, level: true, radio: true }],
    'ACU-1': [Acoustic, { type: 'acoustic', label: 'Microphones', level: true, range: 150, rate: 4, fovAz: 360 * D, fovEl: 90 * D, elMin: -8 * D, elMax: 88 * D, latency: .12, reliability: .5, enabled: false }],
  };
  SF.makeSensors = (world, seed) => SF.SITES.map(s => new SPECS[s.id][0](s, world, seed, SPECS[s.id][1]));
})();
