/* Spacion · world: terrain, buildings, trees and the drones that fly over them.
   This is GROUND TRUTH. Only the sensor simulation and the evaluator may read it. */
(() => {
  const M = SF.math, HALF = 300, N = 151, STEP = 2 * HALF / (N - 1);

  class World {
    constructor(seed) {
      this.seed = seed; this.half = HALF; this.n = N; this.cell = STEP;
      const g = new Float32Array(64 * 64), r = M.rng(seed, 'terrain');
      for (let i = 0; i < g.length; i++) g[i] = r();
      const noise = (x, z) => {
        const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
        const q = (a, b) => g[((b & 63) << 6) + (a & 63)];
        return (q(xi, zi) * (1 - u) + q(xi + 1, zi) * u) * (1 - v) + (q(xi, zi + 1) * (1 - u) + q(xi + 1, zi + 1) * u) * v;
      };
      this.noise = noise;
      this.h = new Float32Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = -HALF + i * STEP, z = -HALF + j * STEP;
        const big = noise(x / 120 + 9, z / 120 + 4) * .62 + noise(x / 55 + 30, z / 55 + 17) * .28 + noise(x / 22, z / 22) * .1;
        const rim = M.smooth(70, 250, Math.hypot(x, z)), valley = M.smooth(8, 85, Math.abs(z - this.roadZ(x)));
        this.h[j * N + i] = 2.2 * noise(x / 40, z / 40) + (6 + 66 * rim) * Math.max(0, big - .2) * (.25 + .75 * valley);
      }
      this.buildings = []; this.trees = [];
      const b = M.rng(seed, 'buildings');
      const put = (x, z, w, d, h, kind) => {
        let y = Infinity, top = -Infinity;
        for (const sx of [-.5, 0, .5]) for (const sz of [-.5, 0, .5]) { const q = this.height(x + sx * w, z + sz * d); y = Math.min(y, q); top = Math.max(top, q); }
        this.buildings.push({ x, z, w, d, y: y - 1, h: top - y + h + 1, kind });
      };
      put(38, -6, 28, 22, 19, 'glass');                                   // lidar shines straight through this one
      const lots = [[-62, 26, 18, 14, 13], [-78, -34, 24, 13, 9], [78, 34, 16, 20, 15], [96, -22, 22, 14, 8], [-28, 62, 14, 14, 21], [14, 66, 24, 12, 8], [-112, 18, 14, 18, 8], [128, 26, 20, 12, 10], [62, -70, 13, 13, 11], [-46, -84, 26, 12, 7]];
      for (const [x, z, w, d, h] of lots) put(x + b.range(-5, 5), z + b.range(-4, 4), w, d, h * b.range(.85, 1.2), b() < .4 ? 'brick' : 'plain');
      const t = M.rng(seed, 'trees');
      for (let k = 0; k < 2600 && this.trees.length < 620; k++) {
        const x = t.range(-285, 285), z = t.range(-285, 285);
        const dens = noise(x / 60 + 50, z / 60 + 12) * .75 + .4 * M.smooth(60, 220, Math.hypot(x, z));
        if (t() > dens - .25 || this.roadDist(x, z) < 9) continue;
        if (this.buildings.some(q => Math.abs(q.x - x) < q.w / 2 + 6 && Math.abs(q.z - z) < q.d / 2 + 6)) continue;
        if (SF.SITES.some(s => Math.hypot(s.x - x, s.z - z) < 16)) continue;
        const h = t.range(6, 13); this.trees.push({ x, z, y: this.height(x, z), h, r: h * .27, tint: t() });
      }
    }
    roadZ(x) { return 34 * Math.sin(x / 95) - 32; }
    roadDist(x, z) { return Math.min(Math.abs(z - this.roadZ(x)) * .93, z > this.roadZ(x) ? Math.abs(x - 18 * Math.sin(z / 60) + 6) : 1e9); }
    height(x, z) {
      const u = M.clamp((x + HALF) / STEP, 0, N - 1.001), v = M.clamp((z + HALF) / STEP, 0, N - 1.001), i = u | 0, j = v | 0, fx = u - i, fz = v - j, h = this.h, k = j * N + i;
      return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fz) + (h[k + N] * (1 - fx) + h[k + N + 1] * fx) * fz;
    }
    roof(x, z, pad = 4) { let y = this.height(x, z); for (const b of this.buildings) if (Math.abs(b.x - x) < b.w / 2 + pad && Math.abs(b.z - z) < b.d / 2 + pad) y = Math.max(y, b.y + b.h); return y; }

    /* Distance to the first solid thing along a ray, or Infinity. seesGlass=false lets the ray pass through glass. */
    ray(o, d, max, seesGlass = true, radio = false) {              // radio=true: only hills stop it
      let best = max;
      if (!radio) for (const b of this.buildings) {
        if (b.kind === 'glass' && !seesGlass) continue;
        let t0 = 0, t1 = best;
        for (const [oo, dd, lo, hi] of [[o[0], d[0], b.x - b.w / 2, b.x + b.w / 2], [o[1], d[1], b.y, b.y + b.h], [o[2], d[2], b.z - b.d / 2, b.z + b.d / 2]]) {
          if (Math.abs(dd) < 1e-9) { if (oo < lo || oo > hi) { t0 = 1; t1 = 0; } continue; }
          let a = (lo - oo) / dd, c = (hi - oo) / dd; if (a > c) [a, c] = [c, a];
          t0 = Math.max(t0, a); t1 = Math.min(t1, c);
        }
        if (t0 < t1 && t0 > .01) best = Math.min(best, t0);
      }
      if (!radio) for (const t of this.trees) {
        const cx = t.x - o[0], cy = t.y + t.h * .58 - o[1], cz = t.z - o[2], q = cx * d[0] + cy * d[1] + cz * d[2];
        if (q < 0 || q > best + 6) continue;
        const r = t.h * .3, m = cx * cx + cy * cy + cz * cz - q * q; if (m < r * r) { const s = q - Math.sqrt(r * r - m); if (s > .5 && s < best) best = s; }
      }
      for (let s = 1; s < best;) {
        const x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s;
        if (Math.abs(x) > HALF || Math.abs(z) > HALF || (y > 90 && d[1] >= 0)) break;
        const gap = y - this.height(x, z);
        if (gap < 0) { best = Math.max(.5, s + gap * .8); break; }
        s += Math.max(1.2, gap * .55);
      }
      return best < max ? best : Infinity;
    }
    clear(a, b, seesGlass = true, radio = false) { const v = M.sub(b, a), l = M.len(v); return this.ray(a, [v[0] / l, v[1] / l, v[2] / l], l - 1.5, seesGlass, radio) === Infinity; }
  }

  /* Where the sensors stand. [x, z, mast height, look-at x, y, z] */
  SF.SITES = [
    { id: 'LDR-1', x: -6, z: 14, mast: 9, look: [0, 20, 120] },
    { id: 'CAM-1', x: -165, z: -118, mast: 9, look: [10, 48, 10] },
    { id: 'CAM-2', x: 168, z: -122, mast: 9, look: [0, 48, 14] },
    { id: 'THM-1', x: 28, z: 196, mast: 9, look: [0, 50, 0] },
    { id: 'RDR-1', x: -196, z: 92, mast: 11, look: [0, 62, 0] },
    { id: 'DEP-1', x: -14, z: -34, mast: 6, look: [38, 24, -4] },
    { id: 'EVT-1', x: 176, z: 104, mast: 9, look: [0, 48, 0] },
    { id: 'RFD-1', x: -62, z: 156, mast: 12, look: [-62, 20, 260] },
    { id: 'RID-1', x: 104, z: -84, mast: 7, look: [104, 10, 0] },
    { id: 'ACU-1', x: 66, z: 8, mast: 5, look: [66, 20, 100] },
  ];

  /* Things you can really buy, with their real sizes. rcs is how much radar they reflect in square metres, shine how much light. */
  const TYPES = {
    quad: { name: 'Camera quad', span: .40, rcs: .02, heat: 1, shine: .12, v: [8, 15], a: 4.5, radio: 1, rid: 1, way: 'Orbit' }, heavy: { name: 'Heavy lifter', span: .95, rcs: .08, heat: 1.7, shine: .15, v: [7, 13], a: 3, radio: 1.3, rid: 1, way: 'Survey' },
    mini: { name: 'Mini quad', span: .25, rcs: .009, heat: .7, shine: .3, v: [6, 11], a: 3.5, radio: .6, rid: 0, way: 'Stop and go' }, wing: { name: 'Fixed wing', span: 1.4, rcs: .04, heat: .6, shine: .5, v: [14, 18], a: 5, radio: 0, rid: 1, way: 'Orbit' },
    fpv: { name: 'FPV racer', span: .28, rcs: .012, heat: 1.4, shine: .08, v: [17, 25], a: 11, radio: .8, link: 'analog', rid: 0, way: 'Wander' },
  }, ORDER = ['quad', 'heavy', 'mini', 'quad', 'wing', 'fpv'];
  SF.TYPES = TYPES;

  class Drone {
    constructor(world, i, seed) {
      const r = this.r = M.rng(seed, 'drone' + i), T = TYPES[ORDER[i % ORDER.length]]; Object.assign(this, { i, world, is: 'drone', model: ORDER[i % ORDER.length], type: T.name, kind: T.way, span: T.span * r.range(.92, 1.1), rcs: T.rcs * r.range(.8, 1.25), heat: T.heat, shine: T.shine, radio: T.radio, link: T.link, broadcasts: !!T.rid, amax: T.a });
      this.name = '7J-' + String(i + 1).padStart(2, '0'); this.speed = r.range(...T.v); this.agl = i % 4 === 3 ? r.range(14, 24) : r.range(30, 68); const wide = this.model === 'wing' ? 1.35 : 1;
      this.c = [r.range(-70, 70), r.range(-60, 60)]; this.rad = r.range(45, 95) * wide; this.ph = r.range(0, 6.28); this.sgn = r() < .5 ? -1 : 1; this.t = 0; this.leg = 0; this.wait = 0; this.route = [];
      if (this.kind === 'Survey') { const a = r.range(0, 3.14), n = 6; for (let k = 0; k < n; k++) for (const s of k % 2 ? [1, -1] : [-1, 1]) { const u = s * 95, v = (k - (n - 1) / 2) * 30; this.route.push([this.c[0] * .4 + u * Math.cos(a) - v * Math.sin(a), this.c[1] * .4 + u * Math.sin(a) + v * Math.cos(a)]); } }
      else for (let k = 0; k < 9; k++) this.route.push([r.range(-160, 160), r.range(-140, 150)]);
      const s = this.kind === 'Orbit' ? [this.c[0] + this.rad * Math.cos(this.ph), this.c[1] + this.rad * Math.sin(this.ph)] : this.route[0]; this.p = [s[0], world.roof(s[0], s[1]) + this.agl, s[1]]; this.v = [0, 0, 0]; this.gust = [0, 0, 0];
    }
    step(dt, env) {
      this.t += dt; let want; const r = this.r;
      if (this.kind === 'Orbit') { const w = this.sgn * this.speed / this.rad, a = this.ph + w * this.t, k = 1 + .25 * Math.sin(this.t * .11 + this.ph), tx = this.c[0] + this.rad * k * Math.cos(a), tz = this.c[1] + this.rad * Math.sin(a); want = [(tx - this.p[0]) * 1.2 - Math.sin(a) * w * this.rad * .8, (tz - this.p[2]) * 1.2 + Math.cos(a) * w * this.rad * .8]; }
      else {
        const g = this.route[this.leg % this.route.length], dx = g[0] - this.p[0], dz = g[1] - this.p[2], l = Math.hypot(dx, dz) || 1;
        if (this.wait > 0) { this.wait -= dt; want = [0, 0]; } else { want = [dx / l * this.speed, dz / l * this.speed]; if (this.kind === 'Wander') { const s = Math.sin(this.t * .9 + this.ph) * this.speed * .5; want[0] += -dz / l * s; want[1] += dx / l * s; } }
        if (l < 9) { this.leg++; if (this.kind === 'Stop and go') this.wait = r.range(5, 11); }
      }
      const fast = Math.hypot(...want), top = this.speed * 1.1; if (fast > top) want = want.map(v => v * top / fast);
      const am = this.amax * dt, sx = want[0] - this.v[0], sz = want[1] - this.v[2], s = Math.min(1, am / (Math.hypot(sx, sz) || 1)); this.v[0] += sx * s; this.v[2] += sz * s;
      const ahead = this.world.roof(this.p[0] + this.v[0] * 1.6, this.p[2] + this.v[2] * 1.6, 7), goal = ahead + this.agl + 5 * Math.sin(this.t * .21 + this.ph), vy = M.clamp((goal - this.p[1]) * .5, -4, 6); this.v[1] += M.clamp(vy - this.v[1], -4 * dt, 4 * dt);
      const g = Math.exp(-dt / .8), push = env.wind * .11 / (this.span + .45) * Math.sqrt(1 - g * g); for (let k = 0; k < 3; k++) { this.gust[k] = this.gust[k] * g + r.n() * push * (k === 1 ? .5 : 1); this.p[k] += (this.v[k] + this.gust[k]) * dt; }                 // turbulence shoves light ones around more
    }
  }
  /* Birds. On radar a gull and a small quadcopter are the same size, and they fly just as fast. */
  class Bird {
    constructor(world, i, seed, flock) {
      const r = this.r = M.rng(seed, 'bird' + i + (flock ? flock.t : '')), big = i % 3 !== 1; Object.assign(this, { i, world, is: 'bird', type: big ? 'Gull' : 'Crow', span: big ? r.range(.95, 1.2) : r.range(.75, .95), rcs: big ? .014 : .009, heat: .35, shine: .3, flap: big ? r.range(2.6, 3.4) : r.range(4, 5), speed: r.range(8, 13), radio: 0, broadcasts: false });
      if (flock) { this.p = [flock.x + r.range(-14, 14), 0, flock.z + r.range(-14, 14)]; this.head = flock.head; this.agl = flock.agl + r.range(-6, 6); this.speed = 11 + r.range(-.8, .8); this.until = flock.until; } else { this.p = [r.range(-190, 190), 0, r.range(-170, 170)]; this.head = r.range(0, 6.28); this.agl = r.range(14, 70); }
      this.p[1] = world.roof(this.p[0], this.p[2]) + this.agl; this.v = [0, 0, 0]; this.turn = 0; this.soar = 0; this.t = r.range(0, 9); this.flapping = true;
    }
    step(dt, env) {
      const r = this.r, p = this.p; this.t += dt; if (this.until === undefined) { this.turn += (r.n() * 1.4 - this.turn * .5) * dt * 3; if (this.soar > 0) { this.soar -= dt; this.turn = .55; } else if (r() < dt / 26) this.soar = r.range(6, 14); const far = Math.hypot(p[0], p[2]) - 175; if (far > 0) { const home = Math.atan2(-p[0], -p[2]); this.turn += M.clamp(Math.atan2(Math.sin(home - this.head), Math.cos(home - this.head)), -.5, .5) * dt * 4; } }
      this.head += M.clamp(this.turn, -1, 1) * dt; this.flapping = this.soar <= 0 && (this.t % 5) < 3.6; const goal = this.world.roof(p[0], p[2]) + this.agl + (this.soar > 0 ? 14 : 0), s = this.speed * (this.soar > 0 ? .75 : 1);
      this.v = [Math.sin(this.head) * s + env.vec[0] * .35, M.clamp((goal - p[1]) * .3, -2.5, 2) + (this.flapping ? .35 * Math.sin(this.t * this.flap * 6.28) : 0), Math.cos(this.head) * s + env.vec[1] * .35]; for (let k = 0; k < 3; k++) p[k] += this.v[k] * dt;
    }
  }
  /* Cars, because radar and thermal pick them up whether you want them or not. */
  class Car {
    constructor(world, i, seed) { const r = M.rng(seed, 'car' + i); Object.assign(this, { i, world, is: 'car', type: 'Car', span: 4.2, rcs: 8, heat: 1.2, shine: .3, radio: 0, broadcasts: false, dir: i % 2 ? 1 : -1, speed: r.range(9, 15), x: r.range(-260, 260) }); this.p = [0, 0, 0]; this.v = [0, 0, 0]; this.step(.05); }
    step(dt) { this.x += this.dir * this.speed * dt; if (Math.abs(this.x) > 285) this.x = -this.dir * 285; const z = this.world.roadZ(this.x) + this.dir * 2, q = [this.x, this.world.height(this.x, z) + .8, z]; for (let k = 0; k < 3; k++) this.v[k] = Math.abs(q[0] - this.p[0]) < 5 ? (q[k] - this.p[k]) / dt : 0; this.p = q; }
  }
  SF.World = World; SF.Drone = Drone; SF.Bird = Bird; SF.Car = Car;
})();
