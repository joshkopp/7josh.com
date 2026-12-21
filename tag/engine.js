// The world: real dots, real physics, and the cameras and radio that connect it to the brains.
// No DOM, so the page and the tests run the same code. brain.js never sees anything in here.
import * as G from './geom.js';
import { Brain, depthErr, sideErr } from './brain.js';
const { clamp, dot, len, sub, dist, unit, rotate, cross, gauss, R, ROOM, TAU, DEG } = G;
export * from './geom.js';
export { ROLL_DT, TUNE } from './brain.js';

export const DT = 1 / 120, MAX_T = 180;
// horizontal view deg, range m, pictures per second, delay ms, noise x, missed %, false sightings per second
export const CAMS = {
  good: { fov: 100, range: 8, fps: 60, latency: 50, noise: 0.5, miss: 2, ghosts: 0.1 },
  normal: { fov: 85, range: 6.5, fps: 40, latency: 100, noise: 1, miss: 6, ghosts: 0.4 },
  cheap: { fov: 65, range: 5, fps: 20, latency: 200, noise: 2.5, miss: 15, ghosts: 1 },
};
export const RADIO = 0.06; // s, on top of the camera delay
export const EASES = [ // how a red dot's speed gets from one value to the next: never a straight ramp
  (u) => u * u * (3 - 2 * u), (u) => u * u * u, (u) => 1 - Math.pow(1 - u, 4), (u) => u + 0.35 * Math.sin(u * TAU * 1.5) * (1 - u),
];
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };

export class Sim {
  constructor(o = {}) {
    this.o = o = Object.assign({ seed: 1, reds: 12, wild: 1, dodge: false, arena: 'blocks', algo: 'imm', share: true, speed: 2.6, cam: CAMS.normal }, o);
    this.wild = o.wild; this.dodge = o.dodge;
    this.rng = G.mulberry32((o.seed * 2654435761) >>> 0); this.eye = G.mulberry32((o.seed * 40503 + 7) >>> 0);
    this.obs = G.ARENAS[o.arena]; const map = freeze({ obs: structuredClone(this.obs), grid: Array.from(G.makeGrid(this.obs)) });
    this.spec = { speed: o.speed, accel: 7, camRate: 300 * DEG, cam: Object.assign({}, o.cam) }; // what a tagger knows about itself
    this.t = 0; this.tick = 0; this.done = false; this.cleared = false; this.balls = []; this.air = []; this.hist = []; this.checks = [];
    this.stats = { miss: [], tags: [0, 0] };
    for (let i = 0; i < 2; i++) {
      const b = { id: i, kind: 'tagger', p: [0.9, 2.4 + 3.2 * i, 3], v: [0, 0, 0], dir: [1, 0, 0], cmd: { vel: [0, 0, 0], look: [1, 0, 0] }, next: i * 0.4 / this.spec.cam.fps, n: 0, film: [], bumps: [], past: [] };
      b.brain = new Brain({ id: i, map, spec: this.spec, algo: o.algo, share: o.share }); this.balls.push(b);
    }
    const r = this.rng;
    for (let i = 0; i < o.reds; i++) {
      let p; for (let k = 0; k < 300; k++) { p = [3 + r() * (ROOM[0] - 3.6), 0.5 + r() * (ROOM[1] - 1), 0.5 + r() * (ROOM[2] - 1)]; if (G.free(this.obs, p, R + 0.15) && this.balls.every((b) => dist(b.p, p) > 1)) break; }
      const b = { id: i + 2, kind: 'red', p, h: unit([gauss(r), gauss(r), gauss(r) * 0.8]), w: [0, 0, 0], wT: [0, 0, 0], sb: 0.5 + r() * 1.4, tagT: null };
      b.v = b.h.map((x) => x * b.sb); this.newTurn(b); this.newSpeed(b); this.balls.push(b);
    }
  }
  get redsLeft() { return this.balls.filter((b) => b.kind === 'red').length; }

  // Red dots fly random paths. Turning (about a random axis) and speed run on separate random clocks.
  newTurn(b) {
    const r = this.rng, w = this.wild, juke = r() < 0.1 * w, ax = unit([gauss(r), gauss(r), gauss(r)]);
    const rate = juke ? 2.5 + r() * 2 : Math.min(2.4, Math.abs(gauss(r)) * 1.3 * w);
    b.wT = ax.map((x) => x * rate); b.turnT = juke ? 0.25 + r() * 0.35 : 0.8 + r() * 1.8;
  }
  newSpeed(b) {
    const r = this.rng, w = this.wild; b.sa = b.sb;
    b.sb = r() < 0.15 * w ? 0.15 + r() * 0.3 : clamp(1.3 + (r() * 2 - 1) * 1.2 * w, 0.3, 2.7); // now and then it almost stops
    b.st = 0; b.sT = 0.9 + r() * 1.7; b.ease = EASES[Math.floor(r() * EASES.length)];
  }

  // take one picture: only dots in frame, in range and not hidden, each a bit off, some missed, some made up
  shoot(me) {
    const cam = this.spec.cam, r = this.eye, ax = G.camAxes(me.dir), dets = [];
    const place = (d, x, y) => { const t = Math.tan((cam.fov * DEG) / 2), u = unit(me.dir.map((f, i) => f + ax.right[i] * x * t + (ax.up[i] * y * t) / G.ASPECT)); return me.p.map((p, i) => p + u[i] * d); };
    for (const b of this.balls) {
      if (b === me || b.kind === 'out') continue;
      const q = G.toPicture(me.p, me.dir, cam.fov, b.p, ax);
      if (q.d > cam.range || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || G.blocked(this.obs, me.p, b.p)) continue;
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
    const now = this.t, cam = this.spec.cam;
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
      if (b.kind === 'red') {
        if ((b.turnT -= dt) <= 0) this.newTurn(b);
        if ((b.st += dt) >= b.sT) this.newSpeed(b);
        let sp = Math.max(0.1, b.sa + (b.sb - b.sa) * b.ease(b.st / b.sT));
        for (let i = 0; i < 3; i++) b.w[i] += clamp(b.wT[i] - b.w[i], -9 * dt, 9 * dt);
        b.h = unit(rotate(b.h, [b.w[0] * dt, b.w[1] * dt, b.w[2] * dt]));
        if (this.dodge) { // turns away from a tagger it noticed 0.25 s ago
          const away = [0, 0, 0]; for (const c of B) { if (c.kind !== 'tagger') continue; const q = c.past[0] || c.p, e = sub(b.p, q), d = len(e); if (d < 2.4) for (let i = 0; i < 3; i++) away[i] += (e[i] / d) * (1 - d / 2.4); }
          if (len(away) > 0.01) { const u = unit(away), an = Math.acos(clamp(dot(u, b.h), -1, 1)), x = cross(b.h, u); if (len(x) > 1e-6) b.h = unit(rotate(b.h, unit(x).map((v) => v * Math.min(an, 3 * dt)))); sp *= 1.25; }
        }
        const k = Math.min(1, dt / 0.05); for (let i = 0; i < 3; i++) b.v[i] += (b.h[i] * sp - b.v[i]) * k;
      } else if (b.kind === 'tagger') {
        let a = sub(b.cmd.vel, b.v).map((x) => x / 0.08); const n = len(a); if (n > this.spec.accel) a = a.map((x) => (x * this.spec.accel) / n);
        for (let i = 0; i < 3; i++) b.v[i] += a[i] * dt;
        const s = len(b.v); if (s > this.spec.speed) b.v = b.v.map((x) => (x * this.spec.speed) / s);
        // the camera swings at a limited rate and can't tip past 80 degrees
        let look = unit(b.cmd.look); const an = Math.acos(clamp(dot(look, b.dir), -1, 1)); if (an > 1e-6) { let x = cross(b.dir, look); if (len(x) < 1e-6) x = [0, 0, 1]; look = rotate(b.dir, unit(x).map((v) => v * Math.min(an, this.spec.camRate * dt))); }
        const z = clamp(look[2], -0.985, 0.985), h = Math.hypot(look[0], look[1]) || 1e-6, g = Math.sqrt(1 - z * z) / h; b.dir = [look[0] * g, look[1] * g, z];
        b.past.push(b.p.slice()); if (b.past.length > 30) b.past.shift();
      }
    }
    for (const b of B) { if (b.kind === 'out') continue; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; if (G.bounce(b.p, b.v, this.obs) && b.kind === 'red') b.h = unit(b.v); }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.kind === 'out' || b.kind === 'out') continue;
      const e = sub(b.p, a.p), d = len(e); if (d >= 2 * R + 0.01) continue;
      if (a.kind === 'tagger' && b.kind === 'red') { b.kind = 'out'; b.tagT = now; a.bumps.push(b.p.slice()); this.stats.tags[a.id]++; if (!this.redsLeft) this.done = this.cleared = true; continue; }
      const n = d > 1e-6 ? e.map((x) => x / d) : [0, 0, 1], push = Math.max(0, 2 * R - d) / 2, vr = dot(sub(b.v, a.v), n);
      for (let k = 0; k < 3; k++) { a.p[k] -= n[k] * push; b.p[k] += n[k] * push; if (vr < 0) { a.v[k] += 0.92 * vr * n[k]; b.v[k] -= 0.92 * vr * n[k]; } }
      if (a.kind === 'red' && vr < 0) a.h = unit(a.v); if (b.kind === 'red' && vr < 0) b.h = unit(b.v);
    }
    // a short recording, only for drawing "what the tagger sees" with the right delay
    if (this.tick % 2 === 0) { this.hist.push({ t: now, p: B.map((b) => b.p.slice()) }); if (this.hist.length > 60) this.hist.shift(); }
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
      const p = br.peek(tr, now).p; let who = null, bd = 0.7; for (const r of reds) { const d = dist(r.p, p); if (d < bd) { bd = d; who = r; } }
      if (who) this.checks.push({ at: now + 1, p: br.peek(tr, now + 1).p, who });
    }
  }
}
