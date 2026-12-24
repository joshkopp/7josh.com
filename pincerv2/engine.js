// The world: real drones, real physics, and the cameras, sensors and radio that connect it to the brains.
// No DOM, so the page and the tests run the same code. brain.js never sees anything in here.
import * as G from './geom.js';
import { Brain } from './brain.js';
import { Drone, DRONE, SUB } from './drone.js';
const { clamp, dot, len, sub, dist, unit, rotate, cross, gauss, mulberry32, R, SPAN, ROOM, TAU, DEG } = G;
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
export const EASES = [ // how a red drone's speed gets from one value to the next: never a straight ramp
  (u) => u * u * (3 - 2 * u), (u) => u * u * u, (u) => 1 - Math.pow(1 - u, 4), (u) => u + 0.35 * Math.sin(u * TAU * 1.5) * (1 - u),
];
// messages cross over as plain copies, so no brain can reach into the other or into the world
const copy = (o) => { if (o === null || typeof o !== 'object') return o; if (Array.isArray(o)) return o.map(copy); const q = {}; for (const k in o) q[k] = copy(o[k]); return q; };
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };
const seedOf = (...n) => n.reduce((h, x) => (Math.imul(h ^ (x | 0), 2654435761) + 0x9e3779b9) >>> 0, 0x811c9dc5);
const gauss3 = (r, s) => [gauss(r) * s, gauss(r) * s, gauss(r) * s];
// a slow random wobble around zero: spread s, forgets itself over tau seconds
const wander = (r, x, s, tau, dt) => { const k = Math.exp(-dt / tau), n = s * Math.sqrt(1 - k * k); for (let i = 0; i < x.length; i++) x[i] = x[i] * k + gauss(r) * n; };
const AROUND = []; for (const e of [-0.6, 0, 0.6]) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + (e ? 0.39 : 0), c = Math.cos(e); AROUND.push([Math.cos(a) * c, Math.sin(a) * c, Math.sin(e)]); }

export class Sim {
  constructor(o = {}) {
    // reds: how many are up at once. Every one that's caught is replaced by a fresh one
    this.o = o = Object.assign({ seed: 1, reds: 1, gps: 1, strict: false, clouds: false, share: true, team: 'always', flock: true, tell: true, habits: null, people: null, person: false, cam: CAM }, o);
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
      this.fly(b, [0.075 * ROOM[0], (0.3 + 0.4 * i) * ROOM[1], 0.5 * ROOM[2]], 0);
      wander(b.rng, b.drift, kit.nav.drift * o.gps, 1e-3, 1); wander(b.rng, b.tip, 0.12 * DEG, 1e-3, 1); wander(b.rng, b.imuBias, 0.08, 1e-3, 1); b.lastV = b.v.slice();
      const start = b.p.map((x, k) => x + (b.drift[k] + this.shared[k]) * (k === 2 ? 1.5 : 1));
      b.brain = new Brain({ id: i, map, spec: this.spec, share: o.share, team: o.team, start, count: o.reds, tell: o.tell, habits: o.habits, people: o.people, person: o.person }); this.balls.push(b);
    }
    const r = mulberry32(seedOf(o.seed, 11));
    for (let i = 0; i < o.reds + 3; i++) {
      let p; for (let k = 0; k < 300; k++) { p = [0.25 * ROOM[0] + r() * (0.7 * ROOM[0]), 0.5 + r() * (ROOM[1] - 1), 0.5 + r() * (ROOM[2] - 1)]; if (G.inside(p, R + 0.15) && this.balls.every((b) => dist(b.p, p) > 1)) break; }
      const b = { id: i + 2, kind: 'red', rng: mulberry32(seedOf(o.seed, 23, i)), h: unit([gauss(r), gauss(r), gauss(r) * 0.8]), om: [0, 0, 0], wT: [0, 0, 0], sb: ((0.5 + r() * 1.4) * o.red) / 2.7, saw: [null, null], act: 'calm', until: 0, go: null, rest: 0, tagT: null, downT: null, by: 0 }; // tagT: when it was tagged, downT: when it hit the floor
      this.fly(b, p, r() * TAU); this.newTurn(b); this.newSpeed(b); this.balls.push(b);
    }
    this.stick = null; this.total = 0; this.took = []; this.queue = []; // how many have been let loose, how long each one lasted, and when the next ones go up
    this.upRng = mulberry32(seedOf(o.seed, 31)); for (const b of this.balls) if (b.kind === 'red') { b.kind = 'out'; b.tagT = b.downT = -9; b.waiting = true; b.drone.on = false; } for (let i = 0; i < o.reds; i++) this.launch();
  }
  // let a fresh red loose, well away from both taggers
  launch() {
    const r = this.upRng, b = this.balls.filter((x) => x.kind === 'out').sort((x, y) => x.tagT - y.tagT)[0], T = this.balls.filter((x) => x.kind === 'tagger'); let p = null, best = -Infinity;
    for (let k = 0; k < 60; k++) { const q = ROOM.map((m) => m * (0.12 + 0.76 * r())), d = Math.min(...T.map((t) => dist(t.p, q))), J = -Math.abs(d - 0.36 * ROOM[0]); if (J > best && G.inside(q, R + 0.15)) { best = J; p = q; } }
    Object.assign(b, { kind: 'red', set: this.build(), waiting: false, tagT: null, downT: null, act: 'calm', until: 0, rest: 0, go: null, saw: [null, null], om: [0, 0, 0], h: unit([gauss(r), gauss(r), gauss(r) * 0.5]) });
    this.fly(b, p, r() * TAU); this.newTurn(b); this.newSpeed(b); this.total++; b.upAt = this.t;
  }
  // p and v belong to the drone's rigid body: the game only ever reads them
  fly(b, p, yaw) { b.drone = new Drone(p, yaw, b.kind === 'tagger' ? this.set : b.set || (b.set = this.build())); b.size = b.drone.set.size; b.p = b.drone.p; b.v = b.drone.v; b.want = [0, 0, 0]; }

  // ---------------- red pilots ----------------
  // Left alone they wander: turning (about a random axis) and speed run on separate random clocks. That's
  // only what a pilot asks its flight controller for. What it gets is up to the physics.
  newTurn(b) {
    const r = b.rng, juke = r() < 0.1, ax = unit([gauss(r), gauss(r), gauss(r)]);
    const rate = juke ? 2.5 + r() * 2 : Math.min(2.4, Math.abs(gauss(r)) * 1.3) * 0.6;
    b.wT = ax.map((x) => x * rate); b.turnT = juke ? 0.25 + r() * 0.35 : 0.8 + r() * 1.8;
  }
  newSpeed(b) {
    const r = b.rng; b.sa = b.sb;
    b.sb = (this.o.red / 2.7) * (r() < 0.15 ? 0.15 + r() * 0.3 : clamp(1.3 + (r() * 2 - 1) * 1.2, 0.3, 2.7)); // now and then it almost stops
    b.st = 0; b.sT = 0.9 + r() * 1.7; b.ease = EASES[Math.floor(r() * EASES.length)];
  }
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
  // what to do about it: run, get something between them, or break hard at the last moment
  decide(b) {
    const now = this.t, r = b.rng, top = this.o.red, threats = b.saw.filter((s) => s && now - s.t < 1.2).map((s) => ({ p: s.p.map((x, i) => x + s.v[i] * (now - s.t + 0.25)), v: s.v }));
    if (now < b.until && b.act === 'break') return;
    if (!threats.length) { if (b.act !== 'calm' && now > b.until + 1.5) b.act = 'calm'; return; }
    let soon = null, tti = Infinity;
    for (const q of threats) { const e = sub(b.p, q.p), d = len(e), close = dot(sub(q.v, b.v), e) / d, t = Math.max(0, d - G.ENV.tag) / Math.max(close, 0.25 * this.o.speed); if (t < tti) { tti = t; soon = { q, e, d }; } }
    if (tti < 0.8 * (0.75 + 0.5 * r()) && now > b.rest) { // break: sideways to the attack, against the way it's already sliding
      const u = unit(soon.e), a = unit(cross(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), c = cross(u, a), slide = sub(soon.q.v, u.map((x) => x * dot(soon.q.v, u))), sl = len(slide) || 1; let best = -Infinity;
      for (let k = 0; k < 8; k++) {
        const w = a.map((x, i) => x * Math.cos((k * Math.PI) / 4) + c[i] * Math.sin((k * Math.PI) / 4)), to = b.p.map((x, i) => x + w[i] * top * 0.5); if (!G.inside(to, R)) continue;
        const J = (-dot(w, slide) / sl) * Math.min(1, sl / 5) + 0.5 * dot(w, unit(b.v)) + 0.9 * r(); if (J > best) { best = J; b.go = unit(w.map((x, i) => x + 0.45 * u[i])); }
      }
      b.act = 'break'; b.until = now + 0.35 + 0.35 * r(); b.rest = b.until + 0.15 + 0.35 * r(); return;
    }
    if (now < b.until) return;
    let best = -Infinity; // run: far from them, out of their sight if there's anything to hide behind
    for (const w of AROUND) for (const h of [0.8, 1.8]) {
      const to = b.p.map((x, i) => x + w[i] * top * h); if (!G.inside(to, R + 0.02 * ROOM[2])) continue;
      let far = Infinity, hid = 1; for (const q of threats) { const at = q.p.map((x, i) => x + q.v[i] * h * 0.6); far = Math.min(far, dist(to, at)); if (!G.blocked(this.sight, at, to)) hid = 0; }
      const J = far / (this.o.speed * h + top) + 0.8 * hid - 0.35 * (1 - dot(w, unit(b.v))) + 0.25 * r(); if (J > best) { best = J; b.go = w; }
    }
    b.act = 'run'; b.until = now + 0.35 + 0.3 * r();
  }
  pilot(b, dt) {
    if (this.stick) { const { go, speed } = this.stick, sp = speed * this.o.red; b.want = [go[0] * sp, go[1] * sp, clamp(go[2] * sp, -0.5 * this.o.red, 0.67 * this.o.red)]; return; } // a person is flying it (see stick.js). Same motors, same limits
    if (this.tick % 12 === b.id % 12) { this.look(b); this.decide(b); }
    if ((b.turnT -= dt) <= 0) this.newTurn(b);
    if ((b.st += dt) >= b.sT) this.newSpeed(b);
    let sp = Math.max(0.1, b.sa + (b.sb - b.sa) * b.ease(b.st / b.sT));
    for (let i = 0; i < 3; i++) b.om[i] += clamp(b.wT[i] - b.om[i], -9 * dt, 9 * dt);
    let h = rotate(b.h, [b.om[0] * dt, b.om[1] * dt, b.om[2] * dt]); const scared = b.act !== 'calm' && b.go;
    if (scared) { const k = Math.min(1, dt / (b.act === 'break' ? 0.03 : 0.12)); h = unit(b.h.map((x, i) => x + (b.go[i] - x) * k)); sp = this.o.red; }
    const away = [0, 0, 0];
    if (this.o.flock) for (const c of this.balls) { // give other reds room
      if (c === b || c.kind !== 'red') continue; const ex = b.p[0] - c.p[0], ey = b.p[1] - c.p[1], ez = b.p[2] - c.p[2], d2 = ex * ex + ey * ey + ez * ez, far = 1.1 * G.ENV.near; if (d2 > far * far) continue;
      const d = Math.sqrt(d2) || 1e-6, k = ((1 - d / far) * 5) / d; away[0] += ex * k; away[1] += ey * k; away[2] += ez * k;
    }
    const v = b.v, stop = 0.35 + dot(v, v) / (2 * G.ENV.brake) + len(v) * b.drone.react; // steer off walls while there's still room to
    G.edges(b.p, stop, (x, y, z, gap) => { if (h[0] * x + h[1] * y + h[2] * z < 0.25) { const k = 5 * (1 - gap / stop); away[0] += x * k; away[1] += y * k; away[2] += z * k; } });
    h = b.h = unit(h.map((x, i) => x + away[i] * dt * (scared ? 2.5 : 1)));
    b.want = [h[0] * sp, h[1] * sp, clamp(h[2] * sp, -0.5 * this.o.red, 0.67 * this.o.red)]; // drones come down slower than they go up
  }

  // ---------------- what a tagger can sense ----------------
  // One picture. Everything in it is in pixels: where in the frame, how many across, and only if it's big and
  // still enough to make out. No distances. Leaning drones look narrower, fast ones smear, far ones have no colour.
  shoot(me) {
    const cam = this.spec.cam, ax = G.camAxes(me.dir), f = G.focal(cam.px, me.fov), n = me.n++, dets = [], half = cam.px / 2;
    const was = me.lastLook || { p: me.p, dir: me.dir }, wax = G.camAxes(was.dir);
    for (const b of this.balls) {
      if (b === me || b.kind === 'out') continue;
      const q = G.toPicture(me.p, me.dir, me.fov, b.p, ax); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || G.blocked(this.sight, me.p, b.p)) continue;
      const u = unit(sub(b.p, me.p));
      if (this.balls.some((o) => { if (o === me || o === b || o.kind === 'out') return false; const e = sub(o.p, me.p), al = dot(e, u); return al > 0 && al < q.d - R && Math.sqrt(Math.max(0, dot(e, e) - al * al)) < R * 0.9; })) continue;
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
      G.brake(b.p.slice(), b.want, 0.06, d.react);
    }
    for (let k = 0; k < SUB; k++) { if (d.on) d.control(b.want, d.yaw); d.physics(dt / SUB); }
    // (the sky's sides and top are only a limit it is told to respect, not something to crash into)
    G.edges(b.p, 0, (x, y, z, gap) => { if (z < 0.5) return; b.p[0] -= x * gap; b.p[1] -= y * gap; b.p[2] -= z * gap; d.bump([x, y, z], R); });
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
    const now = this.t, cam = this.spec.cam; while (this.queue.length && now >= this.queue[0]) { this.queue.shift(); this.launch(); } G.setBrake(this.set); wander(this.skyRng, this.shared, this.kit.nav.shared * this.o.gps, this.kit.nav.tau, dt);
    for (const b of B) {
      if (b.kind !== 'tagger') continue;
      if (now >= b.next) { this.shoot(b); b.next += 1 / cam.fps; if (b.next < now) b.next = now; }
      const pics = [], mail = []; while (b.film.length && b.film[0].at <= now) pics.push(b.film.shift());
      this.air = this.air.filter((m) => { if (m.to !== b.id || m.at > now) return true; mail.push(m.msg); return false; });
      const self = Object.assign({ t: now, dir: b.dir.slice(), fov: b.fov, total: this.total }, this.feel(b, dt)), cmd = b.brain.tick(this.o.strict ? freeze(self) : self, pics, mail, b.bumps); b.bumps = 0; b.cmd = cmd;
      const q = this.airRng, w = this.o.radio; if (now > this.deaf && q() < w.cuts * dt) this.deaf = now + w.out * q(); // now and then the link is gone for a moment
      for (const m of cmd.send) if (now > this.deaf && q() >= w.loss) this.air.push({ at: now + w.delay + w.jitter * q(), to: 1 - b.id, msg: (this.o.strict ? freeze : (x) => x)(copy(Object.assign({}, m, { from: b.id }))) });
    }
    for (const b of B) {
      if (b.kind === 'red') this.pilot(b, dt);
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
      const a = B[i], b = B[j]; if (a.kind === 'out' || b.kind === 'out') continue;
      const ex = b.p[0] - a.p[0], ey = b.p[1] - a.p[1], ez = b.p[2] - a.p[2], d2 = ex * ex + ey * ey + ez * ez, lim = a.kind !== b.kind ? G.ENV.tag : 2 * R + 0.01; if (d2 >= lim * lim) continue;
      const e = [ex, ey, ez], d = Math.sqrt(d2), n = d > 1e-6 ? e.map((x) => x / d) : [0, 0, 1], push = Math.max(0, 2 * R - d) / 2, vr = d < 2 * R + 0.01 ? dot(sub(b.v, a.v), n) : 0;
      for (let k = 0; k < 3; k++) { a.p[k] -= n[k] * push; b.p[k] += n[k] * push; if (vr < 0) { a.v[k] += 0.65 * vr * n[k]; b.v[k] -= 0.65 * vr * n[k]; } }
      if (a.kind === 'tagger' && b.kind === 'red') { // tagged: its motors cut out and it drops. The tagger only feels that it got one
        b.kind = 'out'; b.tagT = now; b.by = a.id; b.drone.on = false; a.bumps++; this.took.push({ s: now - b.upAt, by: a.id, at: now }); if (!this.stick) this.queue.push(now + 1.6);
      }
    }
    // a short recording, only for drawing "what the tagger sees" with the right delay
    if (this.tick % 2 === 0) { this.hist.push({ t: now, p: B.map((b) => b.p.slice()), q: B.map((b) => b.drone.q.slice()), dir: [B[0].dir, B[1].dir] }); if (this.hist.length > 60) this.hist.shift(); }
  }
}
