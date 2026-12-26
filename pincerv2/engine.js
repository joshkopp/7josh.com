// The world: real drones, real physics, and the cameras, sensors and radio that connect it to the brains.
// No DOM, so the page and the tests run the same code. brain.js never sees anything in here.
import * as G from './geom.js';
import { Brain } from './brain.js';
import { BODY, Drone, DRONE, SUB } from './drone.js';
import { decide } from './red.js';
import { SKILL } from './skill.js';
const { clamp, dot, len, sub, dist, unit, rotate, cross, gauss, mulberry32, R, SPAN, ROOM, PAD, RING, TAU, DEG } = G;
export * from './geom.js';
export { NOBODY } from './people.js';
export { Habits, STORIES, FUTURES, STEP, STEPS, WAIT, SIZE } from './tell.js';
export { DRONE, BODY, HOVER, g, grip } from './drone.js';

export const DT = 1 / 120;
// a tagger's camera: widest view deg, zoom x, pixels across, pictures per second, delay ms, noise x, missed %, false sightings per second, shutter s
export const CAM = { fov: 85, zoom: 5, px: 1280, fps: 40, latency: 100, noise: 1, miss: 4, ghosts: 0.4, shutter: 0.002 };
// what one tagger tells the other: s it takes on top of the camera delay, how much that varies, the share that never arrives, and how often a
// second the whole link drops out and for how long at most
export const RADIO = { delay: 0.05, jitter: 0.03, loss: 0.08, cuts: 0.08, out: 0.7 };
// No two reds are built the same, and nobody tells the taggers. How far one may be off from what they were told to expect: thrust, drag, motor lag, size
export const ODD = { power: 0.18, quad: 0.3, lag: 0.25, size: 0.18 };
// messages cross over as plain copies, so no brain can reach into the other or into the world
const copy = (o) => { if (o === null || typeof o !== 'object') return o; if (Array.isArray(o)) return o.map(copy); const q = {}; for (const k in o) q[k] = copy(o[k]); return q; };
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };
const seedOf = (...n) => n.reduce((h, x) => (Math.imul(h ^ (x | 0), 2654435761) + 0x9e3779b9) >>> 0, 0x811c9dc5);
const gauss3 = (r, s) => [gauss(r) * s, gauss(r) * s, gauss(r) * s];
// a slow random wobble around zero: spread s, forgets itself over tau seconds
const wander = (r, x, s, tau, dt) => { const k = Math.exp(-dt / tau), n = s * Math.sqrt(1 - k * k); for (let i = 0; i < x.length; i++) x[i] = x[i] * k + gauss(r) * n; };
export const POSTS = [[38, 120, 7], [38, 140, 7]]; // where A and B wait: just in front of the landing spot, on the side red comes from

export class Sim {
  constructor(o = {}) {
    // reds: how many are up at once. Every one that's caught, home or out of battery is replaced by a fresh one. skill: what red's pilot goes by, or a function that says so for every new one
    this.o = o = Object.assign({ seed: 1, reds: 1, gps: 1, strict: false, clouds: false, share: true, team: 'always', flock: true, tell: true, habits: null, people: null, person: false, skill: SKILL.w, cam: CAM }, o);
    const kit = (this.kit = G.SKY); o.speed = o.speed || kit.blue; o.red = o.red || kit.red; o.drone = o.drone || kit.drone; o.radio = o.radio || RADIO; o.odd = o.odd || ODD;
    G.setBrake(o.drone);
    this.set = Object.assign({ size: 1 }, o.drone); this.oddRng = mulberry32(seedOf(o.seed, 41)); // the taggers' own build, and the usual one for a red
    const vary = () => { const r = this.oddRng, k = (x) => Math.exp((r() * 2 - 1) * x); return Object.assign({}, this.set, { power: this.set.power * k(o.odd.power), quad: this.set.quad * k(o.odd.quad), lag: this.set.lag * k(o.odd.lag), size: k(o.odd.size) }); };
    this.build = o.person ? () => this.set : vary; // a person always gets the same drone, so then it's what the taggers were told that's off
    this.sight = o.clouds ? G.CLOUDS : []; // what blocks a view
    const map = freeze({ sight: structuredClone(this.sight) });
    this.spec = { speed: o.speed, camRate: 300 * DEG, zoomRate: 3, cam: Object.assign({}, o.cam), drone: this.set, guess: o.person ? vary() : this.set, nav: Object.assign({}, kit.nav, { gps: o.gps }) }; // what a tagger knows about itself
    this.t = 0; this.tick = 0; this.balls = []; this.air = []; this.airRng = mulberry32(seedOf(o.seed, 43)); this.deaf = 0; this.hist = [];
    this.shared = [0, 0, 0]; this.skyRng = mulberry32(seedOf(o.seed, 77)); wander(this.skyRng, this.shared, kit.nav.shared * o.gps, 1e-3, 1); // GPS error both taggers have in common
    for (let i = 0; i < 2; i++) {
      const b = { id: i, kind: 'tagger', dir: [1, 0, 0], fov: o.cam.fov, cmd: null, next: (i * 0.4) / o.cam.fps, n: 0, film: [], bumps: 0, past: [], shots: [], rng: mulberry32(seedOf(o.seed, 5, i)), drift: [0, 0, 0], tip: [0, 0], imuBias: [0, 0, 0], fixes: [], nextFix: 0 };
      this.fly(b, POSTS[i].slice(), 0);
      wander(b.rng, b.drift, kit.nav.drift * o.gps, 1e-3, 1); wander(b.rng, b.tip, 0.12 * DEG, 1e-3, 1); wander(b.rng, b.imuBias, 0.08, 1e-3, 1); b.lastV = b.v.slice();
      const start = b.p.map((x, k) => x + (b.drift[k] + this.shared[k]) * (k === 2 ? 1.5 : 1));
      b.brain = new Brain({ id: i, map, spec: this.spec, share: o.share, team: o.team, start, count: o.reds, tell: o.tell, habits: o.habits, people: o.people, person: o.person }); this.balls.push(b);
    }
    const r = mulberry32(seedOf(o.seed, 11));
    for (let i = 0; i < o.reds + 3; i++) {
      const b = { id: i + 2, kind: 'red', rng: mulberry32(seedOf(o.seed, 23, i)), h: [-1, 0, 0], saw: [null, null], act: 'calm', until: 0, go: null, rest: 0, tagT: null, downT: null, by: 0 }; // tagT: when it was out, downT: when it hit the floor
      this.fly(b, [500 + 9 * i, r() * ROOM[1], 50], r() * TAU); this.balls.push(b);
    }
    this.stick = null; this.total = 0; this.clash = 0; this.took = []; this.over = []; // over: every red that's done, and how it went: 'caught', 'home' or 'flat'. took: only the ones that got caught
    this.queue = []; // how many have been let loose, how long each one lasted, and when the next ones go up
    this.upRng = mulberry32(seedOf(o.seed, 31)); for (const b of this.balls) if (b.kind === 'red') { b.kind = 'out'; b.tagT = b.downT = -9; b.waiting = true; b.drone.on = false; } for (let i = 0; i < o.reds; i++) this.launch();
  }
  // let a fresh red loose, at the far end from the landing spot
  launch() {
    const r = this.upRng, b = this.balls.filter((x) => x.kind === 'out').sort((x, y) => x.tagT - y.tagT)[0], q = (r() - 0.5) * 0.66, far = 370 + 40 * r(), p = [PAD[0] + far * Math.cos(q), PAD[1] + far * Math.sin(q), 25 + 65 * r()], yaw = Math.PI + q; for (const t of this.balls) if (t.kind === 'tagger') t.drone.used = 0; // A and B get a fresh battery every time too
    Object.assign(b, { kind: 'red', set: this.build(), waiting: false, tagT: null, downT: null, act: 'calm', until: 0, rest: 0, go: null, saw: [null, null], h: [Math.cos(yaw), Math.sin(yaw), 0], w: typeof this.o.skill === 'function' ? this.o.skill() : this.o.skill, from: G.toPad(p), nearest: 1e9 });
    this.fly(b, p, yaw); this.total++; b.upAt = this.t;
  }
  // a red is done. how: 'caught', 'home' or 'flat' (its battery is)
  end(b, how, by = -1) {
    const now = this.t, x = { s: now - b.upAt, by, at: now, how, from: b.from, nearest: b.nearest, left: b.drone.left, w: b.w, id: b.id }; b.kind = how === 'home' ? 'safe' : 'out'; b.tagT = now; b.by = by; b.how = how; b.drone.on = how === 'home'; this.over.push(x); if (how === 'caught') this.took.push(x); else for (const t of this.balls) if (t.kind === 'tagger') t.news = b.p.slice(); if (!this.stick) this.queue.push(now + (how === 'home' ? 5 : 1.6)); // A and B get told when one is home or out of battery
  }
  // p and v belong to the drone's rigid body: the game only ever reads them
  fly(b, p, yaw) { b.drone = new Drone(p, yaw, b.kind === 'tagger' ? this.set : b.set || (b.set = this.build())); b.size = b.drone.set.size; b.p = b.drone.p; b.v = b.drone.v; b.want = [0, 0, 0]; }

  // ---------------- red pilots ----------------
  // Ten times a second a red looks around. It only knows about a tagger it could really have seen: close
  // enough, nothing in the way, and where it was a quarter of a second ago. Far ones are easy to overlook.
  look(b) {
    const now = this.t, reach = this.kit.notice;
    for (const c of this.balls) {
      if (c.kind !== 'tagger') continue; const q = c.past[0]; if (!q) continue;
      const d = dist(b.p, q.p), s = b.saw[c.id]; if (d > reach || G.blocked(this.sight, b.p, q.p)) continue;
      if ((s && now - s.t < 0.8) || b.rng() < 0.05 + 0.6 * (1 - d / reach)) b.saw[c.id] = { p: q.p.slice(), v: q.v.slice(), t: now };
    }
  }
  // it made it. From here its autopilot brakes and sets it down in the middle, with the same motors as before
  settle(b) {
    const e = sub([PAD[0], PAD[1], PAD[2] + 0.3], b.p), h = Math.hypot(e[0], e[1]), sp = Math.min(22, Math.sqrt(2 * 7 * h)), k = h > 0.05 ? sp / h : 0, z = h > 5 ? 5 - b.p[2] : e[2]; b.want = [e[0] * k, e[1] * k, clamp(z * 1.5, -5, 8)]; if (h < 0.7 && b.p[2] < 0.4) { b.drone.on = false; b.kind = 'out'; b.downT = this.t; }
  }
  pilot(b, dt) {
    if (this.stick) { const { go, speed } = this.stick, sp = speed * this.o.red; b.want = [go[0] * sp, go[1] * sp, clamp(go[2] * sp, -0.5 * this.o.red, 0.67 * this.o.red)]; return; } // a person is flying it (see stick.js). Same motors, same limits
    if (this.tick % 12 === b.id % 12) { this.look(b); decide(b, this.t, this.o.red, this.o.speed, b.w); } // which way: that's red.js
    const go = b.go || b.h, k = Math.min(1, dt / (b.act === 'break' ? 0.03 : 0.12)), h = unit(b.h.map((x, i) => x + (go[i] - x) * k)), sp = this.o.red, away = [0, 0, 0];
    if (this.o.flock) for (const c of this.balls) { // give other reds room
      if (c === b || c.kind !== 'red') continue; const ex = b.p[0] - c.p[0], ey = b.p[1] - c.p[1], ez = b.p[2] - c.p[2], d2 = ex * ex + ey * ey + ez * ez, far = 1.1 * G.ENV.near; if (d2 > far * far) continue;
      const d = Math.sqrt(d2) || 1e-6, q = ((1 - d / far) * 5) / d; away[0] += ex * q; away[1] += ey * q; away[2] += ez * q;
    }
    b.h = unit(h.map((x, i) => x + away[i] * dt)); b.want = [b.h[0] * sp, b.h[1] * sp, clamp(b.h[2] * sp, -0.5 * sp, 0.67 * sp)]; // drones come down slower than they go up
  }

  // ---------------- what a tagger can sense ----------------
  // One picture. Everything in it is in pixels: where in the frame, how many across, and only if it's big and
  // still enough to make out. No distances. Leaning drones look narrower, fast ones smear, far ones have no colour.
  shoot(me) {
    const cam = this.spec.cam, ax = G.camAxes(me.dir), f = G.focal(cam.px, me.fov), n = me.n++, dets = [], half = cam.px / 2;
    const was = me.lastLook || { p: me.p, dir: me.dir }, wax = G.camAxes(was.dir);
    for (const b of this.balls) {
      if (b === me || b.kind === 'out' || b.kind === 'safe') continue;
      const q = G.toPicture(me.p, me.dir, me.fov, b.p, ax); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || G.blocked(this.sight, me.p, b.p)) continue;
      const u = unit(sub(b.p, me.p));
      if (this.balls.some((o) => { if (o === me || o === b || o.kind === 'out' || o.kind === 'safe') return false; const e = sub(o.p, me.p), al = dot(e, u); return al > 0 && al < q.d - R && Math.sqrt(Math.max(0, dot(e, e) - al * al)) < R * 0.9; })) continue;
      const r = mulberry32(seedOf(this.o.seed, me.id, n, b.id)), up = [b.drone.R[2], b.drone.R[5], b.drone.R[8]];
      // the wider side of the box around it, for a flat disc of props tilted this way
      const px = (f * SPAN * b.size * Math.sqrt(1 - Math.min(dot(up, ax.right) ** 2, dot(up, ax.up) ** 2))) / q.d;
      const old = G.toPicture(was.p, was.dir, me.fov, b.p.map((x, i) => x - b.v[i] * DT), wax), smear = (Math.hypot(q.x - old.x, (q.y - old.y) / G.ASPECT) * half * cam.shutter) / DT;
      if (r() > (1 - cam.miss / 100) * G.spot(px - 0.5 * smear)) continue;
      const cs = cam.noise * (0.35 + 0.01 * px), d = { x: q.x + (gauss(r) * cs) / half, y: q.y + (gauss(r) * cs * G.ASPECT) / half, px: Math.max(1, px * (1 + gauss(r) * 0.03 * cam.noise) + gauss(r) * 0.5 * cam.noise), col: r() < (px - 2.5) / 4 ? (b.kind === 'red' ? 'red' : 'blue') : '?' };
      if (px > 12) { // big enough to see which way it leans. But a small flat thing looks the same leaning toward you or away from you, so up to half the time that part's wrong
        d.up = unit(up.map((x) => x + gauss(r) * cam.noise * (0.05 + 1.8 / px))); if (r() < 0.5 * Math.exp((12 - px) / 9)) { const k = 2 * dot(d.up, u); d.up = d.up.map((x, i) => x - k * u[i]); }
      }
      dets.push(d);
    }
    const r = mulberry32(seedOf(this.o.seed, me.id, n, 999)); // birds, glints, bad guesses
    if (r() < cam.ghosts / cam.fps) dets.push({ x: r() * 2 - 1, y: r() * 2 - 1, px: 2.5 + r() * 4, col: r() < 0.5 ? 'red' : '?' });
    for (let i = dets.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [dets[i], dets[j]] = [dets[j], dets[i]]; } // order says nothing either
    // the gimbal reports where it was pointing, a touch off
    const g = me.rng, tip = [me.tip[0] + gauss(g) * 0.03 * DEG, me.tip[1] + gauss(g) * 0.03 * DEG], said = unit(me.dir.map((x, i) => x + ax.right[i] * tip[0] + ax.up[i] * tip[1]));
    const lock = this.o.strict ? freeze : (x) => x; me.film.push(lock({ at: this.t + cam.latency / 1000, t: this.t, n, dir: said, fov: me.fov, cam: Object.assign({}, cam), dets }));
    me.shots.push({ n, t: this.t, pos: me.p.slice(), dir: me.dir.slice(), fov: me.fov }); if (me.shots.length > 60) me.shots.shift(); // the true pose, only for drawing it on the page
  }
  // motion sensors 120 times a second, a position fix now and then. Both are off, and the fix is late.
  feel(b, dt) {
    const r = b.rng, k = this.kit.nav, q = this.o.gps, a = b.v.map((x, i) => (x - b.lastV[i]) / dt); b.lastV = b.v.slice();
    wander(r, b.imuBias, 0.08, 30, dt); wander(r, b.tip, 0.12 * DEG, 8, dt); wander(r, b.drift, k.drift * q, k.tau, dt);
    if (this.t >= b.nextFix) { b.nextFix = this.t + 1 / k.hz; const w = gauss3(r, k.white * q); b.fixes.push({ at: this.t + k.delay, t: this.t, p: b.p.map((x, i) => x + (b.drift[i] + this.shared[i] + w[i]) * (i === 2 ? 1.5 : 1)), v: b.v.map((x) => x + gauss(r) * k.vel) }); }
    const fixes = []; while (b.fixes.length && b.fixes[0].at <= this.t) { const { t, p, v } = b.fixes.shift(); fixes.push({ t, p, v }); }
    return { imu: a.map((x, i) => x * 1.008 + b.imuBias[i] + gauss(r) * 0.4), fixes };
  }

  // ---------------- one tick ----------------
  // hand the wish to the flight controller and let the rigid body do whatever it does
  move(b, dt) {
    const d = b.drone;
    if (d.on) { // body slowly turns to face where it's going; brakes in time for walls
      if (Math.hypot(b.want[0], b.want[1]) > 0.5) { const e = Math.atan2(b.want[1], b.want[0]) - d.yaw; const m = Math.min(2.5, d.quick * 0.2) * dt; d.yaw += clamp(Math.atan2(Math.sin(e), Math.cos(e)), -m, m); }
      G.brake(b.p.slice(), b.want, b.kind === 'safe' ? 0.06 : 1.4, d.react * 1.3); // nobody's autopilot goes lower than that on purpose
    }
    for (let k = 0; k < SUB; k++) { if (d.on) d.control(b.want, d.yaw); d.physics(dt / SUB); }
    G.edges(b.p, 0, (x, y, z, gap) => { b.p[0] -= x * gap; b.p[1] -= y * gap; b.p[2] -= z * gap; d.bump([x, y, z], R); });
    if (!d.on && b.p[2] < R + 0.02) { if (b.downT === null) b.downT = this.t; const k = Math.exp(-6 * dt); b.v[0] *= k; b.v[1] *= k; for (let i = 0; i < 3; i++) d.w[i] *= k; } // lying on the floor
  }
  // the camera hangs on a gimbal: it stays level and turns on its own, at a limited rate, whatever the body does
  gimbal(b, dt) {
    const cam = this.spec.cam; b.lastLook = { p: b.p.slice(), dir: b.dir };
    let look = unit(b.cmd.look); const an = Math.acos(clamp(dot(look, b.dir), -1, 1)); if (an > 1e-6) { let x = cross(b.dir, look); if (len(x) < 1e-6) x = [0, 0, 1]; look = rotate(b.dir, unit(x).map((v) => v * Math.min(an, this.spec.camRate * dt))); }
    const z = clamp(look[2], -0.985, 0.985), h = Math.hypot(look[0], look[1]) || 1e-6, g = Math.sqrt(1 - z * z) / h; b.dir = [look[0] * g, look[1] * g, z];
    const to = clamp(b.cmd.fov || cam.fov, cam.fov / cam.zoom, cam.fov), k = Math.exp(this.spec.zoomRate * dt); b.fov = clamp(to, b.fov / k, b.fov * k);
  }
  step() {
    const dt = DT, B = this.balls; this.t += dt; this.tick++;
    const now = this.t, cam = this.spec.cam; if (this.queue.length && now >= this.queue[0] && (now > this.queue[0] + 6 || this.balls.every((b) => b.kind !== 'tagger' || dist(b.p, POSTS[b.id]) < 70))) { this.queue.shift(); this.launch(); } // the next one, once A and B are back
    G.setBrake(this.set); wander(this.skyRng, this.shared, this.kit.nav.shared * this.o.gps, this.kit.nav.tau, dt);
    for (const b of B) {
      if (b.kind !== 'tagger') continue; if (b.down && now > b.down) { b.down = 0; b.drone.on = true; b.drone.hits = 0.3; }
      if (now >= b.next) { this.shoot(b); b.next += 1 / cam.fps; if (b.next < now) b.next = now; }
      const pics = [], mail = []; while (b.film.length && b.film[0].at <= now) pics.push(b.film.shift());
      this.air = this.air.filter((m) => { if (m.to !== b.id || m.at > now) return true; mail.push(m.msg); return false; });
      const self = Object.assign({ t: now, dir: b.dir.slice(), fov: b.fov, total: this.total, news: b.news || null }, this.feel(b, dt)); b.news = null; const cmd = b.brain.tick(this.o.strict ? freeze(self) : self, pics, mail, b.bumps); b.bumps = 0; b.cmd = cmd;
      const q = this.airRng, w = this.o.radio; if (now > this.deaf && q() < w.cuts * dt) this.deaf = now + w.out * q(); // now and then the link is gone for a moment
      for (const m of cmd.send) if (now > this.deaf && q() >= w.loss) this.air.push({ at: now + w.delay + w.jitter * q(), to: 1 - b.id, msg: (this.o.strict ? freeze : (x) => x)(copy(Object.assign({}, m, { from: b.id }))) });
    }
    for (const b of B) {
      if (b.kind === 'red') this.pilot(b, dt); else if (b.kind === 'safe') this.settle(b);
      else if (b.kind === 'tagger') {
        // its brain asks for a push in some direction. Nobody gets past their top speed.
        const v = b.v, sp = len(v), kv = b.drone.kv, a = b.cmd.acc.slice();
        if (sp > 0.01) { const al = dot(a, v) / sp, most = kv * (this.spec.speed - sp); if (al > most) for (let i = 0; i < 3; i++) a[i] -= (v[i] / sp) * (al - most); }
        b.want = v.map((x, i) => x + a[i] / kv); this.gimbal(b, dt);
        b.past.push({ p: b.p.slice(), v: b.v.slice() }); if (b.past.length > 30) b.past.shift();
      } else if (b.downT !== null && now - b.downT > 1.5) continue; // wreck has settled
      this.move(b, dt);
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.kind === 'out' || b.kind === 'out' || a.kind === 'safe' || b.kind === 'safe') continue;
      const ex = b.p[0] - a.p[0], ey = b.p[1] - a.p[1], ez = b.p[2] - a.p[2], d2 = ex * ex + ey * ey + ez * ez, lim = a.kind !== b.kind ? G.ENV.tag : 2 * R + 0.01; if (d2 >= lim * lim) continue;
      const e = [ex, ey, ez], d = Math.sqrt(d2), n = d > 1e-6 ? e.map((x) => x / d) : [0, 0, 1], push = Math.max(0, 2 * R - d) / 2, vr = d < 2 * R + 0.01 ? dot(sub(b.v, a.v), n) : 0;
      for (let k = 0; k < 3; k++) { a.p[k] -= n[k] * push; b.p[k] += n[k] * push; if (vr < 0) { a.v[k] += 0.65 * vr * n[k]; b.v[k] -= 0.65 * vr * n[k]; } }
      if (a.kind === 'tagger' && b.kind === 'tagger' && Math.abs(vr) > 1) { this.clash++; for (const [q, m] of [[a, -1], [b, 1]]) { q.drone.bump(n.map((x) => x * m), R); q.drone.w = q.drone.w.map((x, k) => x + 12 * (q.rng() - 0.5) * (k < 2 ? 2 : 1)); q.drone.on = false; q.down = now + 1.4; } } // broken props: A and B both drop out of the sky, and it takes them a while to get up again
      if (a.kind === 'tagger' && b.kind === 'red') { // tagged: its motors cut out and it drops. The tagger only feels that it got one
        a.bumps++; this.end(b, 'caught', a.id);
      }
    }
    for (const b of B) if (b.kind === 'red') { const d = G.toPad(b.p); if (d < b.nearest) b.nearest = d; if (d < RING) this.end(b, 'home'); else if (b.drone.used >= BODY.cell) this.end(b, 'flat'); }
    // a short recording, only for drawing "what the tagger sees" with the right delay
    if (this.tick % 2 === 0) { this.hist.push({ t: now, p: B.map((b) => b.p.slice()), q: B.map((b) => b.drone.q.slice()), dir: [B[0].dir, B[1].dir] }); if (this.hist.length > 60) this.hist.shift(); }
  }
}
