// The world: real dots, real physics, and the cameras and radio that connect it to the brains.
// No DOM, so the page and the tests run the same code. brain.js never sees anything in here.
import * as G from './geom.js';
import { Brain, depthErr, sideErr } from './brain.js';
import { Drone, DRONE, SUB } from './drone.js';
const { clamp, dot, len, sub, dist, unit, rotate, cross, gauss, R, ROOM, TAU, DEG } = G;
export * from './geom.js';
export { ROLL_DT, TUNE } from './brain.js';
export { DRONE, BODY, HOVER, g } from './drone.js';

export const DT = 1 / 120, MAX_T = 180;
// horizontal view deg, range m, pictures per second, delay ms, noise x, missed %, false sightings per second
export const CAMS = {
  good: { fov: 100, range: 8, fps: 60, latency: 50, noise: 0.5, miss: 2, ghosts: 0.1 },
  normal: { fov: 85, range: 6.5, fps: 40, latency: 100, noise: 1, miss: 6, ghosts: 0.4 },
  cheap: { fov: 65, range: 5, fps: 20, latency: 200, noise: 2.5, miss: 15, ghosts: 1 },
};
export const camFor = (name, size) => Object.assign({}, CAMS[name], { range: CAMS[name].range * G.SIZES[size].see });
export const RADIO = 0.06; // s, on top of the camera delay
export const EASES = [ // how a red dot's speed gets from one value to the next: never a straight ramp
  (u) => u * u * (3 - 2 * u), (u) => u * u * u, (u) => 1 - Math.pow(1 - u, 4), (u) => u + 0.35 * Math.sin(u * TAU * 1.5) * (1 - u),
];
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };

export class Sim {
  constructor(o = {}) {
    this.o = o = Object.assign({ seed: 1, reds: 12, wild: 1, dodge: false, size: 'room', obstacles: true, algo: 'imm', share: true, flock: true, cam: null }, o);
    // speeds, drones and camera range come with the arena unless something else is asked for
    const kit = G.SIZES[o.size]; o.speed = o.speed || kit.blue; o.red = o.red || kit.red; o.drone = o.drone || kit.drone; o.cam = o.cam || camFor('normal', o.size);
    G.setArena(o.size, o.drone);
    this.set = Object.assign({}, o.drone); // shared by every drone: nobody gets better motors
    this.wild = o.wild; this.dodge = o.dodge;
    this.rng = G.mulberry32((o.seed * 2654435761) >>> 0); this.eye = G.mulberry32((o.seed * 40503 + 7) >>> 0);
    this.obs = o.obstacles ? G.ARENAS[o.size] : []; this.sight = [...this.obs, ...(o.obstacles ? G.CLOUDS[o.size] : [])]; // what blocks a camera: anything solid, plus clouds
    const map = freeze({ obs: structuredClone(this.obs), sight: structuredClone(this.sight), grid: Array.from(G.makeGrid(this.obs)) });
    this.spec = { speed: o.speed, accel: 5 * G.ENV.acc, camRate: 300 * DEG, cam: Object.assign({}, o.cam) }; // what a tagger knows about itself
    this.t = 0; this.tick = 0; this.done = false; this.extra = 0; this.cleared = false; this.balls = []; this.air = []; this.hist = []; this.checks = [];
    this.stats = { miss: [], tags: [0, 0] };
    for (let i = 0; i < 2; i++) {
      const b = { id: i, kind: 'tagger', dir: [1, 0, 0], cmd: { vel: [0, 0, 0], look: [1, 0, 0] }, next: i * 0.4 / this.spec.cam.fps, n: 0, film: [], bumps: [], past: [] }; this.fly(b, [0.075 * ROOM[0], (0.3 + 0.4 * i) * ROOM[1], 0.5 * ROOM[2]], 0);
      b.brain = new Brain({ id: i, map, spec: this.spec, algo: o.algo, share: o.share }); this.balls.push(b);
    }
    const r = this.rng;
    for (let i = 0; i < o.reds; i++) {
      let p; for (let k = 0; k < 300; k++) { p = [0.25 * ROOM[0] + r() * (0.7 * ROOM[0]), 0.5 + r() * (ROOM[1] - 1), 0.5 + r() * (ROOM[2] - 1)]; if (G.free(this.obs, p, R + 0.15) && this.balls.every((b) => dist(b.p, p) > 1)) break; }
      const b = { id: i + 2, kind: 'red', h: unit([gauss(r), gauss(r), gauss(r) * 0.8]), om: [0, 0, 0], wT: [0, 0, 0], sb: (0.5 + r() * 1.4) * o.red / 2.7, tagT: null, downT: null, by: 0 }; // tagT: when it was tagged, downT: when it hit the floor
      this.fly(b, p, r() * TAU); this.newTurn(b); this.newSpeed(b); this.balls.push(b);
    }
  }
  // p and v belong to the drone's rigid body: the game only ever reads them
  fly(b, p, yaw) { b.drone = new Drone(p, yaw, this.set); b.p = b.drone.p; b.v = b.drone.v; b.want = [0, 0, 0]; }
  get redsLeft() { return this.balls.filter((b) => b.kind === 'red').length; }

  // A red drone's pilot wants to wander: turning (about a random axis) and speed run on separate random
  // clocks. That's only what it asks its flight controller for. What it gets is up to the physics.
  newTurn(b) {
    const r = this.rng, w = this.wild, juke = r() < 0.1 * w, ax = unit([gauss(r), gauss(r), gauss(r)]);
    const rate = juke ? 2.5 + r() * 2 : Math.min(2.4, Math.abs(gauss(r)) * 1.3 * w) * (this.o.size === 'sky' ? 0.6 : 1);
    b.wT = ax.map((x) => x * rate); b.turnT = juke ? 0.25 + r() * 0.35 : 0.8 + r() * 1.8;
  }
  newSpeed(b) {
    const r = this.rng, w = this.wild; b.sa = b.sb;
    b.sb = (this.o.red / 2.7) * (r() < 0.15 * w ? 0.15 + r() * 0.3 : clamp(1.3 + (r() * 2 - 1) * 1.2 * w, 0.3, 2.7)); // now and then it almost stops
    b.st = 0; b.sT = 0.9 + r() * 1.7; b.ease = EASES[Math.floor(r() * EASES.length)];
  }

  // hand the wish to the flight controller and let the rigid body do whatever it does
  move(b, dt) {
    const d = b.drone;
    if (d.on) { // body slowly turns to face where it's going; brakes in time for walls
      if (Math.hypot(b.want[0], b.want[1]) > 0.5) { const e = Math.atan2(b.want[1], b.want[0]) - d.yaw; const m = Math.min(2.5, d.quick * 0.2) * dt; d.yaw += clamp(Math.atan2(Math.sin(e), Math.cos(e)), -m, m); }
      G.brake(b.p.slice(), b.want, this.obs, 0.06, d.react);
    }
    for (let k = 0; k < SUB; k++) { if (d.on) d.control(b.want, d.yaw); d.physics(dt / SUB); }
    // (the sky's sides and top are only a limit it is told to respect, not something to crash into)
      G.surfaces(b.p, this.obs, 0, (x, y, z, gap) => { if (this.o.size === 'sky' && z < 0.5) return; b.p[0] -= x * gap; b.p[1] -= y * gap; b.p[2] -= z * gap; d.bump([x, y, z], R); });
    if (!d.on && b.p[2] < R + 0.02) { if (b.downT === null) b.downT = this.t + this.extra; const k = Math.exp(-6 * dt); b.v[0] *= k; b.v[1] *= k; for (let i = 0; i < 3; i++) d.w[i] *= k; } // lying on the floor
  }
  // after the last tag: the winners stop and hover while the last drone finishes falling. The clock stays put.
  coda() { this.extra += DT; for (const b of this.balls) { b.want = [0, 0, 0]; this.move(b, DT); } }
  pilot(b, dt) {
    if ((b.turnT -= dt) <= 0) this.newTurn(b);
    if ((b.st += dt) >= b.sT) this.newSpeed(b);
    let sp = Math.max(0.1, b.sa + (b.sb - b.sa) * b.ease(b.st / b.sT));
    for (let i = 0; i < 3; i++) b.om[i] += clamp(b.wT[i] - b.om[i], -9 * dt, 9 * dt);
    let h = rotate(b.h, [b.om[0] * dt, b.om[1] * dt, b.om[2] * dt]);
    const away = [0, 0, 0]; let near = 0;
    if (this.dodge) for (const c of this.balls) { // a tagger it noticed 0.25 s ago
      if (c.kind !== 'tagger') continue; const e = sub(b.p, c.past[0] || c.p), d = len(e); const far = 2.6 * G.ENV.len; if (d < far) { near = 1; for (let i = 0; i < 3; i++) away[i] += (e[i] / d) * (1 - d / far) * 5; }
    }
    if (this.o.flock) for (const c of this.balls) { // give other reds room
      if (c === b || c.kind !== 'red') continue; const e = sub(b.p, c.p), d = len(e), far = 1.1 * G.ENV.near; if (d < far) for (let i = 0; i < 3; i++) away[i] += (e[i] / d) * (1 - d / far) * 5;
    }
    const v = b.v, stop = 0.35 + dot(v, v) / (2 * G.ENV.brake) + len(v) * b.drone.react; // steer off walls while there's still room to
    G.surfaces(b.p, this.obs, stop, (x, y, z, gap) => { if (h[0] * x + h[1] * y + h[2] * z < 0.25) { const k = 5 * (1 - gap / stop); away[0] += x * k; away[1] += y * k; away[2] += z * k; } });
    h = b.h = unit(h.map((x, i) => x + away[i] * dt)); if (near) sp = Math.min(1.1 * this.o.red, sp * 1.3);
    b.want = [h[0] * sp, h[1] * sp, clamp(h[2] * sp, -0.5 * this.o.red, 0.67 * this.o.red)]; // drones come down slower than they go up
  }

  // take one picture: only dots in frame, in range and not hidden, each a bit off, some missed, some made up
  shoot(me) {
    const cam = this.spec.cam, r = this.eye, ax = G.camAxes(me.dir), dets = [];
    const place = (d, x, y) => { const t = Math.tan((cam.fov * DEG) / 2), u = unit(me.dir.map((f, i) => f + ax.right[i] * x * t + (ax.up[i] * y * t) / G.ASPECT)); return me.p.map((p, i) => p + u[i] * d); };
    for (const b of this.balls) {
      if (b === me || b.kind === 'out') continue;
      const q = G.toPicture(me.p, me.dir, cam.fov, b.p, ax);
      if (q.d > cam.range || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || G.blocked(this.sight, me.p, b.p)) continue;
      const dir = unit(sub(b.p, me.p));
      if (this.balls.some((o) => { if (o === me || o === b || o.kind === 'out') return false; const e = sub(o.p, me.p), al = dot(e, dir); return al > 0 && al < q.d - R && Math.sqrt(Math.max(0, dot(e, e) - al * al)) < R * 0.9; })) continue;
      if (r() < (cam.miss / 100) * (1 + 1.5 * (q.d / cam.range) ** 2)) continue;
      const sd = sideErr(cam, q.d), a = gauss(r) * sd, c = gauss(r) * sd, z = gauss(r) * depthErr(cam, q.d);
      dets.push({ p: b.p.map((x, i) => x + dir[i] * z + ax.right[i] * a + ax.up[i] * c), red: b.kind === 'red' });
    }
    if (r() < cam.ghosts / cam.fps) { const p = place(1 + r() * (cam.range - 1), r() * 2 - 1, r() * 2 - 1); if (G.free(this.obs, p, 0)) dets.push({ p, red: true }); }
    for (let i = dets.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [dets[i], dets[j]] = [dets[j], dets[i]]; } // order says nothing either
    me.film.push(freeze({ at: this.t + cam.latency / 1000, t: this.t, n: me.n++, pos: me.p.slice(), dir: me.dir.slice(), cam: Object.assign({}, cam), dets }));
  }

  step() {
    if (this.done) return;
    const dt = DT, B = this.balls; this.t += dt; this.tick++;
    const now = this.t, cam = this.spec.cam; G.setBrake(this.set); this.spec.accel = 5 * G.ENV.acc;
    for (const b of B) {
      if (b.kind !== 'tagger') continue;
      if (now >= b.next) { this.shoot(b); b.next += 1 / cam.fps; if (b.next < now) b.next = now; }
      const pics = [], mail = []; while (b.film.length && b.film[0].at <= now) pics.push(b.film.shift());
      this.air = this.air.filter((m) => { if (m.to !== b.id || m.at > now) return true; mail.push(m.msg); return false; });
      const cmd = b.brain.tick(freeze({ t: now, pos: b.p.slice(), vel: b.v.slice(), dir: b.dir.slice() }), pics, mail, b.bumps); b.bumps = [];
      b.cmd = cmd;
      for (const m of cmd.send) this.air.push({ at: now + RADIO, to: 1 - b.id, msg: freeze(structuredClone(Object.assign({}, m, { from: b.id }))) });
    }
    for (const b of B) {
      if (b.kind === 'red') this.pilot(b, dt);
      else if (b.kind === 'tagger') {
        b.want = b.cmd.vel.slice(); const s = len(b.want); if (s > this.spec.speed) b.want = b.want.map((x) => (x * this.spec.speed) / s);
        // the camera hangs on a gimbal: it stays level and turns on its own, at a limited rate, whatever the body does
        let look = unit(b.cmd.look); const an = Math.acos(clamp(dot(look, b.dir), -1, 1)); if (an > 1e-6) { let x = cross(b.dir, look); if (len(x) < 1e-6) x = [0, 0, 1]; look = rotate(b.dir, unit(x).map((v) => v * Math.min(an, this.spec.camRate * dt))); }
        const z = clamp(look[2], -0.985, 0.985), h = Math.hypot(look[0], look[1]) || 1e-6, g = Math.sqrt(1 - z * z) / h; b.dir = [look[0] * g, look[1] * g, z];
        b.past.push(b.p.slice()); if (b.past.length > 30) b.past.shift();
      } else if (b.downT !== null && now - b.downT > 1.5) continue; // wreck has settled
      this.move(b, dt);
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.kind === 'out' || b.kind === 'out') continue;
      const e = sub(b.p, a.p), d = len(e); if (d >= (a.kind !== b.kind ? G.ENV.tag : 2 * R + 0.01)) continue;
      const n = d > 1e-6 ? e.map((x) => x / d) : [0, 0, 1], push = Math.max(0, 2 * R - d) / 2, vr = d < 2 * R + 0.01 ? dot(sub(b.v, a.v), n) : 0;
      for (let k = 0; k < 3; k++) { a.p[k] -= n[k] * push; b.p[k] += n[k] * push; if (vr < 0) { a.v[k] += 0.65 * vr * n[k]; b.v[k] -= 0.65 * vr * n[k]; } }
      if (a.kind === 'tagger' && b.kind === 'red') { // tagged: its motors cut out and it drops
        b.kind = 'out'; b.tagT = now; b.by = a.id; b.drone.on = false; a.bumps.push(b.p.slice()); this.stats.tags[a.id]++; if (!this.redsLeft) this.done = this.cleared = true;
      }
    }
    // a short recording, only for drawing "what the tagger sees" with the right delay
    if (this.tick % 2 === 0) { this.hist.push({ t: now, p: B.map((b) => b.p.slice()), q: B.map((b) => b.drone.q.slice()), dir: [B[0].dir, B[1].dir] }); if (this.hist.length > 60) this.hist.shift(); }
    if (this.tick % 60 === 0) this.check();
    if (now >= MAX_T) this.done = true;
  }
  // grade the 1 s guesses against the real dots, for the readout only: nothing here goes back to a brain
  check() {
    const now = this.t, reds = this.balls.filter((b) => b.kind === 'red');
    this.checks = this.checks.filter((c) => { if (c.at > now + 1e-6) return true; if (c.who.kind === 'red') this.stats.miss.push(dist(c.p, c.who.p)); return false; });
    if (this.o.algo === 'off') return;
    for (const { brain: br } of this.balls.slice(0, 2)) {
      const tr = br.target; if (!tr || now - tr.lastSeen > 0.3) continue;
      const p = br.peek(tr, now).p; let who = null, bd = 0.7 * G.ENV.near; for (const r of reds) { const d = dist(r.p, p); if (d < bd) { bd = d; who = r; } }
      if (who) this.checks.push({ at: now + 1, p: br.peek(tr, now + 1).p, who });
    }
  }
}
