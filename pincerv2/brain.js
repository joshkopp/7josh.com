// A tagger's brain.
//
// This file is the whole robot, and it is walled off from the game on purpose. It never gets
// the world object. Each tick it is handed only what a real robot would have:
//   its motion sensors and, now and then, a late position fix that's off by a metre or so,
//   pictures its own camera took: where in the frame something is and how many pixels wide. No distances,
//   radio messages from its teammate (later still), and a click when it gets close enough to tag something.
// It hands back a push, a direction to look, a zoom and messages to send. Nothing else crosses.
import * as G from './geom.js';
import { authority, BODY, DROP, fade, g as GR } from './drone.js';
import { Tell, Mind, Habits, WAIT, FUTURES, STEP, STEPS, catchUp } from './tell.js';
import { kitOf } from './fly.js';
import { Guard } from './guard.js';
import { NOBODY, Past, Notes } from './people.js';
import { Plan } from './plan.js';
const { clamp, dot, len, sub, dist, cross, unit, focal, spot, flyTime, DEG, R, SPAN, ROOM, PAD, RING, ENV, WAYS } = G;

export const ROLL_DT = 0.05, HORIZON = 3;
// found by measuring thousands of chases
export const TUNE = {
  // reading the roll: how much the push follows it, how much throttle comes with it (m/s^2 per rad/s), how long one lasts, how suddenly one starts
  swing: 0.78, gas: 3.2, tu: 0.11, tr: 0.13, qr: 138,
  // path filter: how hard drones push around and for how long, how far to trust the lean, how odd a sighting may be and still count as the same drone
  one: 8, tone: 0.22, leanr: 0.016, gate: 120,
  think: 43, act: 28, // reading it, and going by what was read, from this many meters
  sizes: 0.13, drags: 0.16, alone: 0.03, gauge: 0.1, // how far off its idea of a red's size and drag usually is
  ta: 0.56, ts: 1, // how long a push lasts, and how soon a drone is back at its usual speed
  react: 0.12, tau: 0.11, // steering: its own delay, and how briskly it takes up a new course
  frame: 20, frameFar: 18, other: 0.2, around: 0.6, nearby: 3, // camera: pixels to aim for up close and far off, what other drones are worth while hunting one, how long to look around after a catch
  stick: 5.5, ck: 4, lead: 0.48, leadMin: 0.38, tgo: 1, ff: 1.05, // up close: from how near, how eagerly, how far ahead to think
  pace: 0.57, hid: 4.5, blur: 0.5, loyal: 2, pair: 20, seek: 9, scarce: 3, // choosing: how fast it really gains on a fleeing drone (share of its top speed), and what hiding, switching, doubling up and searching cost, in seconds
  hide: 0.25, old: 1.7, quit: 7, give: 0.2, near: 1.6, // losing one: when it counts as lost, when to give up
  // teaming up: from what share of its own speed a red is too fast for one of them (seen in this many pictures in a row,
  // remembered for this long)
  duo: 0.85, sure: 16, recall: 30,
  // trapping one: how much the worst ways in count over the rest, how far ahead it tries things out (s), from where on it's too late to stop red (m), how high to stand guard, how far to go by what people
  // usually do, how much a lost red is drawn to the landing spot, how small a red may get in the picture, when a way counts as shut (m from the landing spot, s to spare), how many seconds early is early enough, how long red may stray before it turns in, what being far off costs, from how near to go for
  // the catch, how far ahead to think, how much faster it may be than seen so far, how hard drones turn
  soft: 0.8, moment: 0.55, front: 14, over: 3, trust: 0.5, lure: 0.8, come: 0.8, faint: 4, late: 70, spare: 0.5, enough: 1.2, wide: 1.6, pull: 0.05, nearer: 0.4, out: 18, aside: 10, high: 7, grab: 1, ahead: 0.23, extra: 1.07, reach: 0.94, span: 1,
  guard: 3, gGo: 0.8, gSafe: 0.1, gHope: 0.1, gLead: 0.25, gOut: 10, gOutK: 0.1, gMax: 22, gRush: 22, gLazy: 38, twice: 1, split: 0.3, anywhere: 0.15, front2: 0.5, gBack: 0.5, gWide: 0.35, fore: 0.3, gone: 0.08, gFrac: 0.5, gHalf: 3.5, gHalfK: 0.15, gHigh: 3, gFloor: 9, gDown: 1, gFar: 0.6, sq: 1, phys: 1, phLo: 0.8, phMin: 0.1, mir: 0.7, mirT: 0.06, mirS: 1, mirW: 0, whim: 2.2, turn: 1.3, jink: 9, scare: 8, flee: 1.5,
  // several reds at once: how close behind the first one the next has to be before each of us takes one (s), from how soon on a near one is watched all the time, and by both of us (s), for how much of the time it still needs
  // a camera may look away, what a look is worth at one they know, one they lost, one nobody has found, an odd dot, one only the partner sees, and the one it has to watch, how much sooner counts for more (s), how long
  // after losing one they start guessing (s), how far to trust a picture that shows nothing, how many of a lost one's changes of mind are toward the landing spot, and from how many pixels on one red thing is sure to be a red
  wary: 10, steep: 0.42, rise: 0.4, sinkLag: 0.12, sinkFree: 6, gaze: 1, uFar: 0.07, uDue: 1.6, hold: 0.45, find: 0.65, dot: 0.7, dwell: 0.1, fade: 0.22, crude: 0.4, mine: 1, wSize: 0.35, alone2: 0.002,
  many: 1, gap: 1, eyes: 2.2, eyes2: 0.4, rest: 0.3, wKnown: 1, wLost: 1, wNew: 1, wDot: 1.5, wBoth: 0.25, wOwn: 0.6, hurry: 2.5, older: 1.2, since: 1, wrong: 0.1, close: 2.5, nigh: 12, keepOn: 6, sharp: 0.5, homing: 0.6, plain: 9,
  // where to stand on its own (m out, how much further for every meter red is beyond 40, m to the side), and how fast a red that nobody has seen moving yet is expected to come in (share of its top speed, give or take)
  solo: 10, soloK: 0.1, soloHalf: 3, fresh: 0.75, freshS: 0.45,
};
const LOOKS = []; for (const pitch of [-32, 0, 32]) for (let y = 0; y < 10; y++) { const c = Math.cos(pitch * DEG), a = (y * Math.PI) / 5; LOOKS.push([Math.cos(a) * c, Math.sin(a) * c, Math.sin(pitch * DEG)]); } // the views they try when they have no better idea
const AROUND = [[0, 0, 1], [0, 0, -1]]; for (const e of [-0.6, 0, 0.6]) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, c = Math.cos(e); AROUND.push([Math.cos(a) * c, Math.sin(a) * c, Math.sin(e)]); }
// the moments ahead at which somebody might be at the end of one of those ways first
const WHEN = [0.25, 0.5, 0.8, 1.2, 1.7, 2.3, 3, 4, 5.5, 7.5, 10]; // s
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const side = (u) => { const a = unit(cross(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); return [a, cross(u, a)]; };

// ---------------- where am I? ----------------
// Motion sensors feel every push but drift. Position fixes don't drift much but are rough, slow and late.
// A small Kalman filter per axis (position, velocity, sensor bias) takes the best of both.
export class Nav {
  constructor(p, cfg) {
    this.cfg = cfg; this.p = p.slice(); this.v = [0, 0, 0]; this.b = [0, 0, 0]; this.a = [0, 0, 0]; this.t = 0; this.hist = [];
    this.P = [0, 1, 2].map(() => Float64Array.of(cfg.white ** 2 + 1e-4, 0, 0, 0, 0.01, 0, 0, 0, 0.0064));
  }
  feel(t, imu, fixes) {
    const dt = t - this.t; this.t = t; const am = len(imu);
    for (let i = 0; i < 3; i++) {
      const P = this.P[i], a = (this.a[i] = imu[i] - this.b[i]); this.p[i] += this.v[i] * dt + (a * dt * dt) / 2; this.v[i] += a * dt;
      const h = (dt * dt) / 2, q = 0.002 + (0.012 * am) ** 2 * 0.5; // F = [1 dt -h; 0 1 -dt; 0 0 1]
      const a0 = P[0] + dt * P[3] - h * P[6], a1 = P[1] + dt * P[4] - h * P[7], a2 = P[2] + dt * P[5] - h * P[8], b1 = P[4] - dt * P[7], b2 = P[5] - dt * P[8];
      P[0] = a0 + dt * a1 - h * a2; P[1] = P[3] = a1 - dt * a2; P[2] = P[6] = a2; P[4] = b1 - dt * b2 + q * dt; P[5] = P[7] = b2; P[8] += 0.0004 * dt;
    }
    for (const f of fixes) {
      const was = this.at(f.t);
      for (let i = 0; i < 3; i++) {
        const P = this.P[i], k = i === 2 ? 1.5 : 1; let dp = 0, dv = 0;
        for (const [j, z, r] of [[0, f.p[i] - was.p[i], (this.cfg.white * k * this.cfg.gps) ** 2 + 4e-4], [1, f.v[i] - was.v[i], this.cfg.vel ** 2]]) {
          const S = P[j * 4] + r, y = z - (j ? dv : dp), K = [P[j] / S, P[3 + j] / S, P[6 + j] / S], row = [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]];
          dp += K[0] * y; dv += K[1] * y; this.b[i] += K[2] * y; for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) P[a * 3 + c] -= K[a] * row[c];
        }
        this.p[i] += dp; this.v[i] += dv; for (const h of this.hist) { h.p[i] += dp; h.v[i] += dv; }
      }
    }
    this.hist.push({ t, p: this.p.slice(), v: this.v.slice() }); if (this.hist.length > 80) this.hist.shift();
  }
  at(t) { // where it was a moment ago, to go with a late picture
    const H = this.hist; if (!H.length || t >= this.t) return { p: add(this.p, this.v, Math.max(0, t - this.t)), v: this.v };
    let i = H.length - 1; while (i > 0 && H[i].t > t) i--;
    return { p: add(H[i].p, H[i].v, t - H[i].t), v: H[i].v };
  }
}

// ---------------- where are they? ----------------
// One Kalman filter per drone: position, velocity and acceleration in 3D, with the full 9x9 covariance, because
// what one camera knows is lopsided (sharp sideways, vague in distance). Next to it a small second filter for
// which way the drone leans and how fast it's rolling. A quadcopter can only push along its own up, so it has to
// roll before it can turn: that gives away a dodge a tenth of a second before the path shows it.
// Two more things ride along in the same filter, because nobody told it what this drone is made of: how big it really is and how much air
// it catches, compared to the usual one. Every sighting that doesn't add up moves the path and those two together. e: the two, ce: how they
// go with the path, se: how sure it is of them
const W = new Float64Array(81), H9 = new Float64Array(9);
function propagate(X, P, C, dt, tau, qa) {
  const E = Math.exp(-dt / tau), f12 = (1 - E) * tau, f02 = (dt - f12) * tau; for (let j = 0; j < 18; j += 9) for (let k = j; k < j + 3; k++) { const a = C[k + 6]; C[k] += dt * C[k + 3] + f02 * a; C[k + 3] += f12 * a; C[k + 6] = E * a; }
  for (let k = 0; k < 3; k++) { const v = X[3 + k], a = X[6 + k]; X[k] += dt * v + f02 * a; X[3 + k] = v + f12 * a; X[6 + k] = E * a; }
  for (let k = 0; k < 3; k++) { const p = k * 9, v = p + 27, a = p + 54; for (let c = 0; c < 9; c++) { const A = P[a + c], V = P[v + c]; W[p + c] = P[p + c] + dt * V + f02 * A; W[v + c] = V + f12 * A; W[a + c] = E * A; } }
  for (let r = 0; r < 81; r += 9) for (let k = 0; k < 3; k++) { const A = W[r + 6 + k], V = W[r + 3 + k]; P[r + k] = W[r + k] + dt * V + f02 * A; P[r + 3 + k] = V + f12 * A; P[r + 6 + k] = E * A; }
  const d2 = dt * dt, d3 = d2 * dt, pp = (qa * d3 * d2) / 20 + 0.003 * d3, pv = (qa * d2 * d2) / 8 + 0.005 * d2, vv = (qa * d3) / 3 + 0.01 * dt, pa = (qa * d3) / 6, va = (qa * d2) / 2, aa = qa * dt;
  for (let k = 0; k < 3; k++) { P[k * 10] += pp; P[k * 10 + 3] += pv; P[(k + 3) * 9 + k] += pv; P[(k + 3) * 10] += vv; P[k * 10 + 6] += pa; P[(k + 6) * 9 + k] += pa; P[(k + 3) * 10 + 3] += va; P[(k + 6) * 9 + k + 3] += va; P[(k + 6) * 10] += aa; }
}
// fold in one number: `res` is measured minus expected, h how it depends on the 3 states starting at `i`, m and n how it depends on size and drag
function fuse(tr, i, h, res, r, m = 0, n = 0) {
  const { X, P, e, ce: C, se: Q } = tr; for (let k = 0; k < 9; k++) H9[k] = P[k * 9 + i] * h[0] + P[k * 9 + i + 1] * h[1] + P[k * 9 + i + 2] * h[2] + C[k] * m + C[9 + k] * n;
  const g = C[i] * h[0] + C[i + 1] * h[1] + C[i + 2] * h[2] + Q[0] * m + Q[1] * n, j = C[9 + i] * h[0] + C[10 + i] * h[1] + C[11 + i] * h[2] + Q[2] * m + Q[3] * n, S = h[0] * H9[i] + h[1] * H9[i + 1] + h[2] * H9[i + 2] + g * m + j * n + r, s = 1 / S;
  for (let a = 0; a < 9; a++) { const K = H9[a] * s, q = a * 9; X[a] += K * res; C[a] -= K * g; C[9 + a] -= K * j; for (let b = 0; b < 9; b++) P[q + b] -= K * H9[b]; }
  e[0] += g * s * res; e[1] += j * s * res; Q[0] -= g * s * g; Q[1] -= g * s * j; Q[2] -= j * s * g; Q[3] -= j * s * j;
}
const CORNER = [-130, -55, 0], AIR = [540, 370, 120]; // the air they keep in mind while looking for red: all round the landing spot, and out to where red comes from
const MIGHT = [-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24]; // how much stronger or weaker its motors could be, as logarithms
class Track { // everything remembered about one drone. Copied on every picture, so that late radio can be slotted in
  constructor(o) {
    this.key = o.key; this.X = o.X; this.P = o.P; this.up = o.up; this.roll = o.roll; this.Pu = o.Pu; this.leant = o.leant; this.t = o.t; this.hits = o.hits; this.sure = o.sure; this.blue = o.blue; this.conf = o.conf; this.fresh = o.fresh; this.avg = o.avg;
    this.lastSeen = o.lastSeen; this.seenAt = o.seenAt; this.gap = o.gap; this.own = o.own; this.mate = o.mate; this.pair = o.pair; this.p = o.p; this.v = o.v; this.a = o.a; this.C = o.C; this.vv = o.vv; this.pv = o.pv; this.sp = o.sp; this.run = o.run; this.gone = false; this.mind = o.mind || null; this.past = o.past || null; this.e = o.e; this.ce = o.ce; this.se = o.se; this.from = o.from; this.fromV = o.fromV; this.might = o.might || new Float64Array(MIGHT.length); this.k = o.k || 1; this.sign = o.sign || 0; this.last = o.last || null; // last: how it was flying when somebody last saw it
    // sign: how sure it is that it leans this way and not the mirror image of it. mind: what it seems to be up to. past: how it has been flying. k: how strong its motors are, compared to the guess
  }
}
const clone = (tr) => { const c = new Track(tr); c.X = tr.X.slice(); c.P = tr.P.slice(); c.up = tr.up.slice(); c.roll = tr.roll.slice(); c.e = tr.e.slice(); c.ce = tr.ce.slice(); c.se = tr.se.slice(); c.might = tr.might.slice(); if (tr.mind) c.mind = tr.mind.clone(); if (tr.past) c.past = new Past(tr.past); return c; };
function unpack(tr) { // the parts everything else reads
  const { X, P } = tr; tr.p = [X[0], X[1], X[2]]; tr.v = [X[3], X[4], X[5]]; tr.a = [X[6], X[7], X[8]];
  tr.C = [P[0], P[1], P[2], P[9], P[10], P[11], P[18], P[19], P[20]]; tr.vv = (P[30] + P[40] + P[50]) / 3; tr.pv = (P[3] + P[13] + P[23]) / 3; tr.sp = len(tr.v);
}
const quad3 = (C, u) => u[0] * (C[0] * u[0] + C[1] * u[1] + C[2] * u[2]) + u[1] * (C[3] * u[0] + C[4] * u[1] + C[5] * u[2]) + u[2] * (C[6] * u[0] + C[7] * u[1] + C[8] * u[2]);
const bil3 = (C, u, w) => u[0] * (C[0] * w[0] + C[1] * w[1] + C[2] * w[2]) + u[1] * (C[3] * w[0] + C[4] * w[1] + C[5] * w[2]) + u[2] * (C[6] * w[0] + C[7] * w[1] + C[8] * w[2]);

// ---------------- where could it be? ----------------
// A drone that's out of sight isn't one blurry spot any more: it may have gone left or right of the cloud.
// So its memory becomes a swarm of guesses. Each flies on, swerving at random. Every picture crosses off the
// guesses it should have shown. What's left is where it can still be.
export const GUESSES = 56;
export class Swarm {
  constructor(tr, t, rng, top, me, many = false) {
    this.many = many; const n = GUESSES, C = tr.C, g = () => G.gauss(rng); this.t = t; this.rng = rng; this.x = new Float64Array(n * 9); this.w = new Float64Array(n).fill(1 / n); this.left = 1; // position, velocity, wanted velocity
    const l00 = Math.sqrt(C[0]) || 1e-3, l10 = C[3] / l00, l20 = C[6] / l00, l11 = Math.sqrt(Math.max(1e-6, C[4] - l10 * l10)), l21 = (C[7] - l20 * l10) / l11, l22 = Math.sqrt(Math.max(1e-6, C[8] - l20 * l20 - l21 * l21)), sv = Math.sqrt(tr.vv), x = this.x;
    for (let i = 0; i < n; i++) {
      const a = g(), b = g(), c = g(), o = i * 9; x[o] = tr.p[0] + l00 * a; x[o + 1] = tr.p[1] + l10 * a + l11 * b; x[o + 2] = tr.p[2] + l20 * a + l21 * b + l22 * c;
      for (let k = 0; k < 3; k++) { x[o + 3 + k] = tr.v[k] + sv * g(); x[o + 6 + k] = x[o + 3 + k] + tr.a[k] * 0.25; } if (i % 2) this.whim(o, top, i % 4 === 1 ? 0.25 : TUNE.turn, false, me);
    }
    this.sum();
  }
  // One that has just gone up, and nobody has seen it yet. They know when that was, and that reds usually start far out on the side they wait facing
  static unseen(t, rng, top) {
    const s = Object.create(Swarm.prototype), n = GUESSES, x = (s.x = new Float64Array(n * 9)); s.many = true; s.t = s.up = t; s.rng = rng; s.w = new Float64Array(n).fill(1 / n); s.left = 1;
    for (let i = 0; i < n; i++) { const o = i * 9, any = i % 8 === 0, a = any ? rng() * 2 * Math.PI : 0.8 * (rng() - 0.5), d = any ? 250 + 170 * rng() : 362 + 56 * rng(); x[o] = PAD[0] + d * Math.cos(a); x[o + 1] = PAD[1] + d * Math.sin(a); x[o + 2] = 18 + 80 * rng(); for (let k = 0; k < 3; k++) x[o + 6 + k] = (PAD[k] - x[o + k]) * (top / d); } s.sum(); return s;
  }
  // how near it can be by now, at the very best (m). up: when it took off, if nobody has ever seen it
  closest(t) { return this.up === undefined ? 0 : Math.max(0, 355 - 58 * (t - this.up)); }
  // Everywhere it was thought to be has been looked at. So it must be somewhere else: around here, and still coming
  again(top) { const min = this.closest(this.t); for (let i = 0; i < GUESSES; i++) { if (i % 4 === 0) continue; const o = i * 9, a = this.rng() * 2 * Math.PI, d = Math.max(min, TUNE.nigh) + (Math.max(min + 40, 260) - Math.max(min, TUNE.nigh)) * this.rng(); this.x[o] = PAD[0] + d * Math.cos(a); this.x[o + 1] = PAD[1] + d * Math.sin(a); this.x[o + 2] = 2 + 55 * this.rng() ** 1.5; for (let k = 0; k < 3; k++) this.x[o + 6 + k] = (PAD[k] - this.x[o + k]) * (top / d); this.w[i] = 1 / GUESSES; } this.left = 0.3; this.sum(); }
  // Wrong about all of it? If it's only been gone for a moment it can't be far, so start over from where somebody last saw it, this time ready for harder turns
  redo(top) {
    const { p, v, t } = this.last, g = () => G.gauss(this.rng); this.t = t; this.w.fill(1 / GUESSES); this.left = 0.3;
    for (let i = 0; i < GUESSES; i++) { const o = i * 9, d = unit([g(), g(), 0.6 * g()]); for (let k = 0; k < 3; k++) { this.x[o + k] = p[k] + g(); this.x[o + 3 + k] = v[k] + 2 * g(); this.x[o + 6 + k] = d[k] * top; } if (i % 2) this.whim(o, top, TUNE.turn, false, null); }
  }
  // Where a pilot might want to go next: mostly onward, sometimes somewhere else, usually fast. One with a tagger
  // on its heels wants to get away from it, so when the tagger overshoots, the guesses turn back too.
  whim(o, top, turn, calm, me) {
    if (TUNE.homing && this.many) { // with several about, nobody has the time to wait for it to show up. So they go by what reds do most of the time: turn round and go for the landing spot, or carry on for a bit
      const x = this.x, g = () => G.gauss(this.rng), u = this.rng(), s = Math.hypot(x[o + 6], x[o + 7], x[o + 8]) || 1, e = [PAD[0] - x[o], PAD[1] - x[o + 1], PAD[2] + 5 - x[o + 2]], l = Math.hypot(e[0], e[1], e[2]) || 1, k = u < TUNE.homing ? [0.15, 1, 0.45] : u < 0.85 ? [1, 0.35, 0.6] : [0, 0, 1], d = unit([0, 1, 2].map((i) => (k[0] * x[o + 6 + i]) / s + (k[1] * e[i]) / l + k[2] * g() * (i === 2 ? 0.6 : 1))), sp = top * (0.7 + 0.3 * this.rng()); for (let i = 0; i < 3; i++) x[o + 6 + i] = d[i] * sp; return;
    }
    const x = this.x, g = () => G.gauss(this.rng), s = Math.hypot(x[o + 6], x[o + 7], x[o + 8]) || 1; let ax = x[o + 6] / s, ay = x[o + 7] / s, az = x[o + 8] / s;
    if (me) { const ex = x[o] - me[0], ey = x[o + 1] - me[1], ez = x[o + 2] - me[2], d = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1; if (d < TUNE.scare * ENV.near && (!calm || this.rng() < 0.7)) { const k = TUNE.flee / d; ax = 0.5 * ax + ex * k; ay = 0.5 * ay + ey * k; az = 0.5 * az + ez * k; calm = false; } }
    { const ex = PAD[0] - x[o], ey = PAD[1] - x[o + 1], ez = PAD[2] + 5 - x[o + 2], k = TUNE.lure / (Math.sqrt(ex * ex + ey * ey + ez * ez) || 1); ax += ex * k; ay += ey * k; az += ez * k; } // wherever it is by now, it still wants to land
    const d = unit([ax + turn * g(), ay + turn * g(), az + 0.6 * turn * g()]), sp = calm ? clamp(s * (1 + 0.35 * g()), 0.1 * top, top) : top * (0.45 + 0.55 * Math.sqrt(this.rng())); x[o + 6] = d[0] * sp; x[o + 7] = d[1] * sp; x[o + 8] = d[2] * sp;
  }
  fly(t, top, push, me) {
    const x = this.x, p = [0, 0, 0], v = [0, 0, 0];
    while (this.t < t - 1e-6) {
      const dt = Math.min(0.08, t - this.t); this.t += dt;
      for (let i = 0; i < GUESSES; i++) {
        const o = i * 9; if (this.rng() < dt * TUNE.whim) this.whim(o, top, i % 2 ? TUNE.turn : 0.5, i % 2 === 0, me);
        const ex = x[o + 6] - x[o + 3], ey = x[o + 7] - x[o + 4], ez = x[o + 8] - x[o + 5], m = Math.sqrt(ex * ex + ey * ey + ez * ez), k = m > 1e-6 ? Math.min(1, (push * dt) / m) : 0;
        v[0] = x[o + 3] + ex * k; v[1] = x[o + 4] + ey * k; v[2] = x[o + 5] + ez * k; for (let c = 0; c < 3; c++) p[c] = x[o + c] + v[c] * dt;
        if (G.brake(p, v)) for (let c = 0; c < 3; c++) x[o + 6 + c] = v[c]; for (let c = 0; c < 3; c++) { x[o + c] = p[c]; x[o + 3 + c] = v[c]; }
        if (this.many && ((p[0] - PAD[0]) ** 2 + (p[1] - PAD[1]) ** 2 + (p[2] - PAD[2]) ** 2 < RING * RING || (me && (p[0] - me[0]) ** 2 + (p[1] - me[1]) ** 2 + (p[2] - me[2]) ** 2 < 9))) this.w[i] *= 0.05; // it hasn't landed, or they'd know, and it hasn't flown into me either. So it wasn't there
      }
    }
    if (this.many) this.miss(() => 0); else this.sum();
  }
  // a picture came in without it: cross off what it covers. Few guesses left? Copy the good ones
  miss(chance) {
    let sum = 0; for (let i = 0; i < GUESSES; i++) { const c = chance([this.x[i * 9], this.x[i * 9 + 1], this.x[i * 9 + 2]], i); this.w[i] *= 1 - 0.8 * c; sum += this.w[i]; }
    this.left *= sum; let s2 = 0; for (let i = 0; i < GUESSES; i++) { this.w[i] /= sum || 1; s2 += this.w[i] ** 2; }
    if (1 / s2 < GUESSES * 0.4) { const n = GUESSES, x = new Float64Array(n * 9), u = this.rng() / n; let c = this.w[0], j = 0; for (let i = 0; i < n; i++) { while (c < u + i / n && j < n - 1) c += this.w[++j]; for (let k = 0; k < 9; k++) x[i * 9 + k] = this.x[j * 9 + k]; } this.x = x; this.w.fill(1 / n); }
    this.sum();
  }
  sum() { // middle and spread
    const m = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < GUESSES; i++) for (let k = 0; k < 6; k++) m[k] += this.w[i] * this.x[i * 9 + k];
    let s = 0; for (let i = 0; i < GUESSES; i++) for (let k = 0; k < 3; k++) s += this.w[i] * (this.x[i * 9 + k] - m[k]) ** 2;
    this.p = m.slice(0, 3); this.v = m.slice(3); this.sig = Math.sqrt(s / 3);
  }
}

export class Brain {
  constructor({ id, map, spec, share, team, start, count, tell, habits, person, people }) {
    this.person = !!person; this.book = people || NOBODY(); // told before take-off whether a person is flying (that takes a radio link, and you can hear those) or red's own pilot. book: what people taught them so far
    this.id = id; this.map = map; this.spec = spec; this.share = share; this.nav = new Nav(start, spec.nav);
    this.tracks = []; this.wasAt = [null, null]; this.log = []; // recent pictures with the memory from just before each, to slot late radio in
    this.count = count; this.caught = 0; this.hope = count; // told at the start: how many there are, not where
    this.labels = new Map(); this.nLabel = 0; this.dead = new Set(); this.tagged = [];
    // how likely a drone nobody has found yet is to be in each patch of air
    const n = [14, 10, 4], c = n.map((k, i) => AIR[i] / k); this.cells = []; this.grid = n; this.cell = c;
    for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) this.cells.push([CORNER[0] + (i + 0.5) * c[0], CORNER[1] + (j + 0.5) * c[1], CORNER[2] + (k + 0.5) * c[2]]);
    this.swarms = new Map(); this.rng = G.mulberry32(7919 * (id + 1)); // for the guesses
    this.somewhere = []; this.aside = []; this.film = []; this.eyes = []; this.view = null; this.items = new Float64Array(4100); this.met = new Map(); this.crowd = !!(TUNE.guard && tell !== false && team !== false && count > (TUNE.many > 1 ? 0 : 1)); if (this.crowd) for (let i = 0; i < count; i++) this.somewhere.push(Swarm.unseen(0, this.rng, 50)); // with several up at once: a swarm for every red that's up and that nobody has found, or that they gave up on
    this.fresh = this.cells.map((c) => { const a = Math.atan2(c[1] - PAD[1], c[0] - PAD[0]); return dist(c, PAD) > 200 ? TUNE.anywhere + Math.exp(-((a / TUNE.front2) ** 2) / 2) : 0; }); this.far = this.fresh.reduce((a, b) => a + b, 0); this.odds = Float64Array.from(this.fresh, (w) => (w * count) / this.far); // a new one could be anywhere far off, but they wait facing the side it usually comes from
     this.spreadAt = 0;
    this.mate = null; this.mateAt = null; // the last thing the teammate said about itself
    // the teammate's map never quite lines up with this one: both have their own position error
    const w = (spec.nav.drift * spec.nav.gps) ** 2 * 2 + 1e-4; this.off = [0, 0, 0]; this.offP = Float64Array.of(w, 0, 0, 0, w, 0, 0, 0, w * 2.25); this.offT = 0;
    this.mode = 'search'; this.key = null; this.aim = null; this.look = [1, 0, 0]; this.fov = spec.cam.fov;
    this.thinkAt = 0; this.searchAt = 0; this.lookAt = 0; this.trapAt = 0;
    this.around = TUNE.around; this.last = null; this.scores = []; this.roll = null; this.rollT = 0; this.hit = null;
    this.teams = team !== false; this.always = team === 'always'; this.team = false; this.fast = false; this.fastAt = -99; // may they gang up, are they, and when a red last outflew them
    this.red = spec.guess || spec.drone; this.span = SPAN * (this.red.size || 1); this.most = 0.92 * this.red.power * GR; // what it was told to expect of a red. That's never quite right, and how wrong it is it has to find out
    this.best = 2.2 * ENV.spd; this.climb = this.sink = 0.5 * this.best; this.watched = 0; this.could = 0; // the fastest red seen so far, and for how many pictures one has been flying about that fast
    // How fast could it be, though? They know what kind of drone it is, so they can work out at what speed all of its thrust goes into the air. Until they've watched for long enough that's what they go by, or red takes it easy, they come
    // out too far, and then it's gone. A person may be holding back the whole time, so there it stays like that
    if (tell !== false && TUNE.wary) { let v = 30; while (v < 90 && authority(this.red, [v, 0, 0], [1, 0, 0]) > 1) v += 0.5; this.could = v; this.climb = this.sink = TUNE.steep * v; } this.top = Math.max(this.best, this.could);
    this.tell = tell !== false ? new Tell(spec.drone, spec.speed, 104729 * (id + 1)) : null; this.habits = habits || new Habits(); this.mateLog = []; this.move = null; this.callAt = 0; this.wasUp = null; this.spin = [0, 0, 0]; this.did = null; this.out = []; this.close = -9; this.again = []; this.toldT = -9; this.plan = person && this.tell ? new Plan(spec.speed) : null; this.notes = this.plan && id === 0 ? new Notes() : null; // plan: the long view, notes: what gets learned from afterwards, close: when it last went by what it read up close
    this.guard = new Guard(spec.drone, spec.speed); this.guardAt = 0; this.sayAt = 0; this.heldAt = -9; this.how = 'wait'; this.world = { kit: kitOf(this.red), past: (t, E, e, wait) => this.past(t, E, e, wait), top: 0, climb: 0, sink: 0, speed: spec.speed, habits: this.habits, rng: this.rng }; this.knows();
  }
  get turnA() { return TUNE.reach * authority(this.spec.drone, [0.6 * this.spec.speed, 0, 0], [0, 1, 0]); }
  get turnR() { const t = this.target; return TUNE.reach * authority(t ? Object.assign({}, this.red, { power: this.red.power * t.k }) : this.red, [0.6 * this.spec.speed, 0, 0], [0, 1, 0]); } // and how hard it thinks this red can turn
  get target() { return this.key === null ? null : this.tracks.find((t) => t.key === this.key) || null; }

  // ---- one tick: senses in, commands out ----
  tick(self, pictures, radio, clicks) {
    this.self = self; const now = self.t, out = []; if (self.total > this.count) { const k = (self.total - this.count) / this.far; this.odds = this.odds.map((x, i) => x + this.fresh[i] * k); for (let i = this.count; this.crowd && i < self.total; i++) this.somewhere.push(Swarm.unseen(now, this.rng, Math.max(50, this.top))); this.count = self.total; } // told that another one is up, not where. Not near here, or they'd have heard it
    this.nav.feel(now, self.imu, self.fixes); if (this.tell) this.feelRoll(); this.low = this.nav.p[2] < 0.36 ? (this.low || 0) + 1 : 0; // ticks it has been lying on the ground
    if (self.news) this.gone(self.news, now); // one is home, or its battery is empty
    if (clicks) this.around = now + TUNE.around;
    for (let i = 0; i < clicks; i++) { const m = { kind: 'tag', p: this.nav.p.slice(), t: now }; this.gone(m.p, now); if (this.share) this.again.push({ m, left: 6, at: now }); }
    for (const q of this.again) if (q.left && now >= q.at) { out.push(q.m); q.left--; q.at = now + 0.07; } // the radio loses things, so it says so a few times
    for (const pic of pictures) {
      const was = this.nav.at(pic.t), fr = { from: this.id, t: pic.t, n: pic.n, pos: was.p, vel: was.v, dir: pic.dir, fov: pic.fov, cam: pic.cam, dets: pic.dets };
      if (this.share) out.push({ kind: 'picture', pic: { from: fr.from, t: fr.t, n: fr.n, pos: fr.pos, vel: fr.vel, dir: fr.dir, fov: fr.fov, cam: fr.cam, dets: fr.dets } }); // the raw picture, before anything is made of it
      this.ingest(fr); this.last = fr;
    }
    for (const m of radio) {
      if (m.kind === 'tag') { if (m.t > this.toldT) { this.toldT = m.t; this.gone(add(m.p, this.off), m.t); } }
      else if (m.kind === 'picture') { this.mateAt = { t: m.pic.t, p: m.pic.pos, v: m.pic.vel }; this.ingest(Object.assign({}, m.pic)); } else if (m.kind === 'plan') { this.mate = m; this.adopt(m); this.heard(m); } else if (m.kind === 'move') { this.move = m; this.heard(m); } else if (m.kind === 'eye') { const F = this.frame(m.dir, m.fov, add(m.pos, this.off), m.t); F.to = m.to; this.eyes.push(F); }
    }
    if (now >= this.thinkAt) {
      this.think(); this.thinkAt = now + 0.05;
      if (this.share) out.push({ kind: 'plan', from: this.id, t: now, pos: this.nav.p.slice(), vel: this.nav.v.slice(), mode: this.mode, aim: this.aim, list: this.scores.map((q) => ({ p: q.p, v: q.v, J: q.J, label: q.label, key: q.tr.key, hid: q.hid > 0, due: q.due, pick: q.tr.key === this.key })) });
    }
    const acc = (this.did = this.tell ? this.keepUp(this.steer()) : this.steer()); this.watch(); if (this.out.length) { if (this.share) out.push(...this.out); this.out = []; }
    return { acc, look: this.look, fov: this.fov, send: out };
  }

  // ---- memory ----
  // Radio pictures arrive after newer ones of its own. Rewind to just before, then replay in order.
  ingest(fr) {
    // every sighting is a ray: a direction, and a rough distance from how many pixels wide it is
    const ax = G.camAxes(fr.dir), t = Math.tan((fr.fov * DEG) / 2), f = focal(fr.cam.px, fr.fov); fr.ax = ax; fr.f = f; fr.blur = 0;
    if (this.tell) { const q = this.wasAt[fr.from], dt = q ? fr.t - q.t : 0; if (dt > 0 && dt < 0.06) fr.blur = (Math.acos(clamp(dot(q.dir, fr.dir), -1, 1)) / dt) * fr.cam.shutter * f; if (!q || dt > 0) this.wasAt[fr.from] = { t: fr.t, dir: fr.dir }; } // how many pixels things smear over, because the camera was turning
    fr.rays = fr.dets.map((d) => { const u = unit([0, 1, 2].map((i) => fr.dir[i] + ax.right[i] * d.x * t + (ax.up[i] * d.y * t) / G.ASPECT)), [e1, e2] = side(u); return { u, e1, e2, px: d.px, col: d.col, up: d.up, sb: ((fr.cam.noise * (0.35 + 0.01 * d.px)) / f) ** 2 + (0.05 * DEG) ** 2, sr: ((0.5 * fr.cam.noise) / d.px) ** 2 + (0.03 * fr.cam.noise) ** 2 }; });
    let i = this.log.length;
    while (i > 0 && this.log[i - 1].fr.t > fr.t) i--;
    if (i === 0 && this.log.length >= 1 && fr.t < this.log[0].fr.t - 0.02) return; // too old to use
    const redo = [fr, ...this.log.slice(i).map((e) => e.fr)];
    if (i < this.log.length) { this.tracks = this.log[i].snap.map(clone); this.purge(); }
    this.log.length = i;
    for (const f of redo) { this.log.push({ fr: f, snap: this.tracks.map(clone) }); this.process(f, f === fr); }
    if (this.tagged.length) this.purge();
    while (this.log.length > 2 && this.log[0].fr.t < this.self.t - 0.6) this.log.shift();
    const o = fr.from === this.id ? fr.pos : add(fr.pos, this.off);
    for (const s of this.crowd ? [...this.swarms.values(), ...this.somewhere] : this.swarms.values()) { const back = s.t - fr.t; s.miss((p, i) => this.chance(fr, o, [p[0] - s.x[i * 9 + 3] * back, p[1] - s.x[i * 9 + 4] * back, p[2] - s.x[i * 9 + 5] * back], 0.94, this.crowd) * (this.crowd ? TUNE.sharp : 1)); } // (a picture taken while the camera was swinging rules out nothing that's small in it)
  }
  gone(p, t) { // a drone was tagged here: forget it, and don't be fooled by older pictures of it
    this.tagged.push({ p, t }); this.caught++;
    let best = null, bd = Math.max(1, 1.6 * ENV.tag); if (this.crowd) best = this.which(p, t, null, true); // several up: it may well have been one they didn't even know was there
    else for (const tr of this.tracks) { const d = dist(this.peek(tr, t).p, p); if (d < bd) { bd = d; best = tr; } }
    const aim = this.crowd ? null : this.target; if (!best && aim && dist(this.peek(aim, t).p, p) < 4 * ENV.tag) best = aim; if (!best) best = this.whose(p, t);
    if (best instanceof Swarm) this.somewhere.splice(this.somewhere.indexOf(best), 1); else if (best) this.dead.add(best.key); this.purge();
    this.thinkAt = 0;
  }
  // Drones keep their distance, so anything else it remembers where one was just tagged is that same one. Rewinding
  // for late radio can bring such copies back, so this runs after that as well.
  purge() {
    const room = Math.max(0.6, 1.3 * ENV.tag) + 1.5 * Math.sqrt(this.offP[0]); this.tracks = this.tracks.filter((tr) => !this.dead.has(tr.key));
    for (const g of this.tagged) if (this.self.t - g.t < 0.8) for (const tr of this.tracks) if (tr.t < g.t + 0.25 && tr.lastSeen < g.t + 0.05 && tr.lastSeen > g.t - 1 && !this.swarms.has(tr.key) && dist(this.peek(tr, g.t).p, g.p) < room) { this.dead.add(tr.key); if (this.key === tr.key) this.key = null; }
    this.tracks = this.tracks.filter((tr) => !this.dead.has(tr.key));
  }
  label(tr) { // names go round from 1 to however many there are, skipping the ones in use
    let l = this.labels.get(tr.key); if (l) return l; const used = new Set(this.tracks.map((x) => this.labels.get(x.key))), pre = this.id ? 'b' : '';
    for (let i = 0; i <= this.count; i++) { this.nLabel = (this.nLabel % this.count) + 1; l = pre + this.nLabel; if (!used.has(l)) break; } this.labels.set(tr.key, l); return l;
  }
  // Which drone on the teammate's list is which of mine? In plain sight, go by where they are, because names can
  // drift apart when each has re-found a lost one by itself. Hidden ones can only go by name.
  pairUp(m, items) {
    if (this.crowd) return this.pairMany(m, items); const k = this.self.t - m.t, at = m.list.map((e) => add(add(e.p, e.v, e.hid ? 0 : k), this.off)), out = new Array(items.length).fill(null), used = new Set(), c = [];
    items.forEach((q, i) => m.list.forEach((e, j) => { const d = dist(q.p, at[j]); if (!q.hid && !e.hid) { if (d < 1.2 * ENV.near) c.push([d, i, j]); } else if (e.key === q.key && ((q.hid && e.hid) || d < 3 * ENV.near + 2 * q.sig)) c.push([1e3 + d, i, j]); }));
    for (const [, i, j] of c.sort((x, y) => x[0] - y[0])) if (!out[i] && !used.has(j)) { out[i] = m.list[j]; used.add(j); }
    return out;
  }
  // With several about it has to get this right even when we don't agree on how far off one is, so go by how far apart the two would be for how unsure one can be from there
  pairMany(m, items) {
    const k = this.self.t - m.t, out = new Array(items.length).fill(null), used = new Set(), c = []; items.forEach((q, i) => m.list.forEach((e, j) => { const p = add(add(e.p, e.v, e.hid ? 0 : k), this.off), d = dist(q.p, p) / (7 + 0.12 * (dist(q.p, this.nav.p) + dist(p, m.pos))) - (e.key === q.key ? 1.5 : 0); if (d < 2) c.push([d, i, j]); }));
    for (const [, i, j] of c.sort((x, y) => x[0] - y[0])) if (!out[i] && !used.has(j)) { out[i] = m.list[j]; used.add(j); } return out;
  }
  adopt(m) { // use the first tagger's names for the drones both know, so the plan reads the same on both
    if (m.from !== 0) return; const now = this.self.t, items = this.tracks.filter((tr) => tr.conf).map((tr) => ({ key: tr.key, p: this.peek(tr, now).p, hid: this.swarms.has(tr.key), sig: this.sigma(tr, now) }));
    this.pairUp(m, items).forEach((e, i) => { if (!e || this.labels.get(items[i].key) === e.label) return; for (const [key, l] of this.labels) if (l === e.label) this.labels.delete(key); this.labels.set(items[i].key, e.label); });
  }

  // ---- tracking ----
  born(key, ray, fr, o, t) {
    const T = TUNE; let d = (fr.f * this.span * 0.93) / ray.px, wall = ray.u[2] < 0 ? -o[2] / ray.u[2] : Infinity; // it can't be under the ground
    let sd = d * Math.sqrt(ray.sr + 0.09 ** 2); if (d > wall && wall > 0) { d = Math.max(0.5 * wall, wall - 0.5 * sd); sd = Math.max(0.6 * sd, d * 0.1); }
    sd = Math.hypot(sd, d * TUNE.sizes); const X = new Float64Array(9), P = new Float64Array(81), ce = new Float64Array(18), p = add(o, ray.u, d), sb = ray.sb * d * d + (fr.from === this.id ? 0 : this.offP[0]) + 1e-4;
    for (let i = 0; i < 3; i++) { X[i] = p[i]; for (let j = 0; j < 3; j++) P[i * 9 + j] = ray.u[i] * ray.u[j] * (sd * sd - sb) + (i === j ? sb : 0); P[(i + 3) * 10] = T.fresh ? (T.freshS * Math.max(this.top, 45)) ** 2 : 2.2 * ENV.spd ** 2; P[(i + 6) * 10] = (TUNE.one * ENV.acc) ** 2; ce[i] = ray.u[i] * d * TUNE.sizes ** 2; } // if it's bigger than thought, it's also further away
    if (T.fresh) { const e = sub([PAD[0], PAD[1], PAD[2] + 6], p), l = len(e) || 1, k = (T.fresh * Math.max(this.top, 45) * Math.min(1, l / 80)) / l; for (let i = 0; i < 3; i++) X[3 + i] = e[i] * k; } // before it has shown how it moves: it wants to land, so it's probably coming in
    const tr = new Track({ key, X, P, from: o, fromV: fr.vel, e: [0, 0], ce, se: [TUNE.sizes ** 2, 0, 0, TUNE.drags ** 2], up: ray.up ? ray.up.slice() : [0, 0, 1], roll: [0, 0, 0], Pu: [ray.up ? 0.05 : 0.5, 0, 4], leant: ray.up ? t : -9, t, hits: 1, sure: ray.col === 'red' ? 0.3 : 0.12, blue: 0, conf: false, avg: 1.4 * ENV.spd, lastSeen: t, seenAt: p, gap: 0, own: -9, mate: -9, pair: null, fresh: false, p, v: [0, 0, 0], a: [0, 0, 0], C: null, vv: 0, pv: 0, sp: 0, run: 0 });
    unpack(tr); this.tracks.push(tr); return tr;
  }
  predictTo(tr, t1) {
    const dt = t1 - tr.t, T = TUNE, X = tr.X, u = tr.up, w = tr.roll; if (dt <= 0) return;
    // the push swings along with the body, and a drone that's rolling is about to throttle up
    if (t1 - tr.leant < 0.2) {
      const F = this.leanOf(tr.v, tr.a, tr), f = len(F), r = len(w), s = T.swing * dt, k = Math.min(r * T.gas, Math.max(0, this.most * tr.k - f)) * (1 - Math.exp(-dt / 0.05)) * T.swing;
      for (let i = 0; i < 3; i++) { const j = f * w[i] * s + u[i] * k; X[6 + i] += j; X[3 + i] += (j * dt) / 2; X[i] += (j * dt * dt) / 6; }
    }
    // Props push along its up and only that way, with somewhere between what keeps it in the air and all they have. So that's where its push settles
    const goal = T.phys && t1 - tr.leant < 0.15 ? this.settled(tr) : null;
    propagate(X, tr.P, tr.ce, dt, T.tone, (2 * (T.one * ENV.acc) ** 2) / T.tone); if (goal) { const E = Math.exp(-dt / T.tone), f12 = (1 - E) * T.tone, f02 = (dt - f12) * T.tone; for (let i = 0; i < 3; i++) { X[i] += (dt * dt / 2 - f02) * goal[i]; X[3 + i] += (dt - f12) * goal[i]; X[6 + i] += (1 - E) * goal[i]; } }
    { // small and near looks just like big and far. Only two cameras can tell, so with one of them blind it grows less sure of both at once
      const o = tr.from, q = dt * (Math.min(t1 - tr.own, t1 - tr.mate) < 0.5 && Math.max(t1 - tr.own, t1 - tr.mate) < 0.5 ? 2e-4 : this.crowd ? T.alone2 : T.alone), w = tr.fromV, e = [X[0] - o[0], X[1] - o[1], X[2] - o[2], X[3] - w[0], X[4] - w[1], X[5] - w[2]], P = tr.P; tr.se[0] += q; for (let i = 0; i < 6; i++) { tr.ce[i] += e[i] * q; for (let j = 0; j < 6; j++) P[i * 9 + j] += e[i] * e[j] * q; }
    }
    const e = Math.exp(-dt / T.tr), q = T.qr * ENV.agile, [a, b, c] = tr.Pu, g = T.tr * (1 - e); for (let i = 0; i < 3; i++) { u[i] += w[i] * g; w[i] *= e; } const l = len(u) || 1; for (let i = 0; i < 3; i++) u[i] /= l;
    tr.Pu = [a + 2 * g * b + g * g * c + (q * dt ** 3) / 3, (b + g * c) * e + (q * dt * dt) / 2, c * e * e + q * dt];
    if (X[2] < R) { X[2] = R; X[5] = Math.max(0, X[5]); X[8] = Math.max(0, X[8]); } // nobody goes below the ground. Close to it, anything goes
    unpack(tr); tr.t = t1; tr.sign *= Math.exp(-dt / 0.3);
  }
  settled(tr) {
    const { up, v } = tr, F = this.leanOf(v, tr.a, tr), [ga, gb] = fade({ power: this.red.power * tr.k }), u = Math.max(0, dot(v, up)), most = this.most * tr.k * Math.max(0.1, 1 - ga * u - gb * u * u), least = Math.min(TUNE.phLo * most, up[2] > 0.1 ? (0.8 * GR) / up[2] : most), T = clamp(dot(F, up), Math.max(least, TUNE.phMin * most), most), D = ((1 + tr.e[1]) * (BODY.lin + this.red.quad * len(v))) / BODY.m;
    return [up[0] * T - D * v[0], up[1] * T - D * v[1], up[2] * T - D * v[2] - GR];
  }
  // which way a drone moving like this has to be leaning: its props can only push along its own up
  leanOf(v, a, tr) { const k = tr ? ((1 + tr.e[1]) * (BODY.lin + this.red.quad * len(v))) / BODY.m : (BODY.lin + this.spec.drone.quad * len(v)) / BODY.m; return [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2] + GR]; }
  // a leaning drone looks narrower than it is. Undo that before turning pixels into metres
  squash(up, ax) { return Math.sqrt(1 - Math.min(dot(up, ax.right) ** 2, dot(up, ax.up) ** 2)); }
  update(tr, ray, fr, o) {
    const mine = fr.from === this.id, t = fr.t, extra = mine ? 0 : 1, X = tr.X;
    if (ray.up) { // it can see which way it leans. Toward the camera or away from it is hard to tell, so it goes with the one that fits how it's flying
      if (TUNE.mir) ray = Object.assign({}, ray, { up: this.mirror(tr, ray, fr, t) }); else
      { const u = ray.u, k = 2 * dot(ray.up, u), F = this.leanOf(tr.v, tr.a, tr), ref = t - tr.leant < 0.3 ? tr.up : mul(F, 1 / (len(F) || 1)), wrong = 0.5 * Math.exp((12 - ray.px) / 9); if ((-k * dot(u, ref)) / ((t - tr.leant < 0.3 ? tr.Pu[0] : 0.1) + 0.05) > Math.log((1 - wrong) / wrong)) ray = Object.assign({}, ray, { up: [ray.up[0] - k * u[0], ray.up[1] - k * u[1], ray.up[2] - k * u[2]] }); }
      const r = (fr.cam.noise * (0.05 + 1.8 / ray.px)) ** 2 + 0.0004, [a, b, c] = tr.Pu, S = a + r, ka = a / S, kb = b / S, u = tr.up, w = tr.roll;
      if (t - tr.leant > 0.3) { tr.up = ray.up.slice(); tr.roll = [0, 0, 0]; tr.Pu = [r, 0, 4]; } else {
        for (let i = 0; i < 3; i++) { const e = ray.up[i] - u[i]; u[i] += ka * e; w[i] += kb * e; } const l = len(u), al = dot(u, w) / (l * l); for (let i = 0; i < 3; i++) { w[i] -= u[i] * al; u[i] /= l; } tr.Pu = [a - ka * a, b - ka * b, c - kb * b];
      }
      tr.leant = t;
    }
    const seen = t - tr.leant < 0.1, lean = seen ? tr.up : unit(this.leanOf(tr.v, tr.a, tr)), wide = this.squash(lean, fr.ax), lnD = Math.log((fr.f * this.span * wide) / ray.px), pxs = TUNE.sq ? Math.max(1.5, (fr.f * this.span * wide * Math.exp(tr.e[0])) / dist(tr.p, o)) : ray.px, rr = ((0.5 * fr.cam.noise) / pxs) ** 2 + (0.03 * fr.cam.noise) ** 2 + (seen ? 0.03 : 0.07) ** 2; // (how shaky the size is depends on how big it should look, not on how big it happened to look)
    for (const i of [0, 1]) { // direction, one way then the other. Measured square to where it should be, not to where it was seen: the other way round, every shaky picture pulls it closer
      const q = [X[0] - o[0], X[1] - o[1], X[2] - o[2]], d = len(q), n = mul(q, 1 / d), e = TUNE.sq ? side(n)[i] : [ray.e1, ray.e2][i], res = TUNE.sq ? dot(e, ray.u) / Math.max(0.3, dot(n, ray.u)) : -dot(e, q) / d; fuse(tr, 0, mul(e, 1 / d), res, ray.sb + (extra * (quad3(this.offP, e) + 1e-4)) / (d * d) + (extra ? (0.17 * DEG) ** 2 : 0));
    }
    { const q = [X[0] - o[0], X[1] - o[1], X[2] - o[2]], d = len(q); fuse(tr, 0, mul(q, 1 / (d * d)), lnD - Math.log(d) + tr.e[0], rr, -1); } // distance, from how big it looks. Or how big it is, if both of them know where it is
    if (tr.leant === t) { // its push has to point along its up: sideways of that there can't be any
      const [b1, b2] = side(tr.up), r0 = tr.Pu[0] + TUNE.leanr, wrong = TUNE.mir ? 1 / (1 + Math.exp(TUNE.mirS * tr.sign)) : 0, flip = 2 * dot(tr.up, ray.u); for (const b of [b1, b2]) { const v = [X[3], X[4], X[5]], F = this.leanOf(v, [X[6], X[7], X[8]], tr), n = Math.max(4, len(F)), r = r0 + TUNE.mirW * wrong * (flip * dot(b, ray.u)) ** 2; fuse(tr, 6, mul(b, 1 / n), -dot(b, F) / n, r, 0, (dot(b, v) * (BODY.lin + this.red.quad * len(v))) / BODY.m / n); }
    } else if (t - tr.leant > 0.3) { tr.up = unit(this.leanOf(tr.v, tr.a, tr)); tr.roll = [0, 0, 0]; }
    { const { e, se: Q } = tr; e[0] = clamp(e[0], -0.35, 0.35); e[1] = clamp(e[1], -0.4, 0.5); Q[0] = Math.max(Q[0], 3e-4); Q[3] = Math.max(Q[3], 1e-3); } // never quite sure, and nothing absurd
    unpack(tr); tr[mine ? 'own' : 'mate'] = t; tr.from = o; tr.fromV = fr.vel; tr.hits++; if (this.tell) this.read(tr, ray, fr); tr.lastSeen = t; tr.seenAt = tr.p; tr.gap = 0; if (this.crowd) tr.last = { p: tr.p, v: tr.v, a: tr.a, C: tr.C, vv: tr.vv, t }; tr.sure = 1 / (1 + (1 - tr.sure) / tr.sure / 12);
    if (ray.col === 'blue') tr.blue++; else if (ray.col === 'red') tr.blue = Math.max(0, tr.blue - 1);
    if (tr.hits > 4 && tr.vv < (0.3 * ENV.spd) ** 2) { tr.avg += ((tr.sp - tr.avg) * 2) / Math.min(tr.hits, 5 * fr.cam.fps); if (tr.conf) { const q = tr.sp - 2 * Math.sqrt(tr.vv); if (q > this.best) this.best = q; if (this.could && !this.person && tr.sp > 0.85 * this.best) this.watched++; const w = this.could ? Math.exp(-this.watched / (80 * TUNE.wary)) : 0; this.top = Math.max(this.best, w * this.could + (1 - w) * this.best); const e = 2 * Math.sqrt(tr.vv); if (tr.v[2] - e > this.climb) this.climb = tr.v[2] - e; if (-tr.v[2] - e > this.sink) this.sink = -tr.v[2] - e; if (this.tell) this.knows(); tr.run = tr.hits > 50 && q > TUNE.duo * this.spec.speed ? tr.run + 1 : 0; if (tr.run >= TUNE.sure) this.fastAt = t; } }
    if (((tr.hits >= 3 && tr.sure > 0.9) || (ray.px > TUNE.plain && ray.col === 'red' && tr.hits >= 2)) && !tr.conf) { if (tr.sp > 85) tr.sure = 0; else { tr.conf = true; tr.fresh = true; } } // nothing that small goes faster than that: those were three birds
  }
  // From one side, a small flat thing leaning toward you looks just like one leaning away. So it goes with one of the two and keeps score: every
  // picture speaks a little for or against it, and when most of them say otherwise it changes its mind, about the lean and about the push that goes with it
  mirror(tr, ray, fr, t) { // returns the version of what it saw that goes with what it believes
    const u = ray.u, k = 2 * dot(ray.up, u), other = add(ray.up, u, -k), F = this.leanOf(tr.v, tr.a, tr), T = len(F), known = t - tr.leant < 0.3, ref = known ? tr.up : mul(F, 1 / (T || 1)), w = clamp(0.5 * Math.exp((12 - ray.px) / 9), 0.002, 0.498), s2 = 2 * ((known ? tr.Pu[0] : 0.15) + (fr.cam.noise * (0.05 + 1.8 / ray.px)) ** 2 + 0.01);
    const near = Math.exp(-(dist(ray.up, ref) ** 2) / s2) + 1e-9, far = Math.exp(-(dist(other, ref) ** 2) / s2) + 1e-9;
    if (!known) { const a = (1 - w) * near, b = w * far; tr.sign = clamp(Math.abs(Math.log(a / b)), 0, 2); return a > b ? ray.up : other; } // first look: whichever fits how it's flying
    tr.sign = clamp(tr.sign + Math.log(((1 - w) * near + w * far) / ((1 - w) * far + w * near)), -5, 5);
    if (tr.sign < -TUNE.mir) { // the other one after all. Its push was thought to point the wrong way for a moment, so its speed is off as well
      const q = 2 * dot(ref, u), d = -T * q, v = d * TUNE.mirT, { X, P } = tr; tr.up = add(ref, u, -q); tr.roll = add(tr.roll, u, -2 * dot(tr.roll, u)); tr.sign = -tr.sign;
      for (let i = 0; i < 3; i++) { X[6 + i] += u[i] * d; X[3 + i] += u[i] * v; for (let j = 0; j < 3; j++) { const uu = u[i] * u[j]; P[(6 + i) * 9 + 6 + j] += uu * (0.4 * d) ** 2; P[(3 + i) * 9 + 3 + j] += uu * v * v; P[(6 + i) * 9 + 3 + j] += uu * 0.3 * d * v; P[(3 + i) * 9 + 6 + j] += uu * 0.3 * d * v; } } unpack(tr);
    }
    return dist(other, tr.up) < dist(ray.up, tr.up) ? other : ray.up;
  }
  // chance that a drone at p would have been picked out of this picture. blur: mind how much it's smeared
  chance(fr, o, p, m = 0.96, blur = false) {
    const e = sub(p, o), z = dot(e, fr.dir); if (z <= 0) return 0; const t = Math.tan((fr.fov * DEG) / 2) * m; if (Math.abs(dot(e, fr.ax.right)) > z * t || Math.abs(dot(e, fr.ax.up)) * G.ASPECT > z * t) return 0;
    const c = spot((fr.f * SPAN * 0.9) / len(e) - (blur ? 0.5 * fr.blur : 0)) * (1 - fr.cam.miss / 100); return c < 0.02 || G.blocked(this.map.sight, o, p) ? 0 : c;
  }
  process(fr, fresh) {
    const t = fr.t, mine = fr.from === this.id, trs = this.tracks, o = mine ? fr.pos : add(fr.pos, this.off);
    for (const tr of trs) this.predictTo(tr, t);
    this.tagged = this.tagged.filter((g) => this.self.t - g.t < 1);
    // the teammate is in some of these. Seeing each other also shows how far apart their two maps are
    const pal = this.palAt(fr), rays = [];
    fr.rays.forEach((ray, i) => { if (ray.col !== 'red' && pal && Math.acos(clamp(dot(ray.u, pal.u), -1, 1)) < pal.gate) { if (fresh) this.align(ray, fr, pal.p, null, mine); } else rays.push({ ray, i }); });
    const pairs = [];
    rays.forEach(({ ray }, i) => trs.forEach((tr, j) => {
      if (t - tr.lastSeen > TUNE.hide && this.swarms.has(tr.key)) return; // lost ones only come back through found()
      const q = sub(tr.p, o), d = len(q); if (d < 1e-3) return; const n = mul(q, 1 / d), c = dot(n, ray.u); if (c < 0.7) return;
      const w = 1 / (d * d), ex = mine ? 0 : (this.offP[0] + 1e-4) * w + (0.17 * DEG) ** 2, r1 = -dot(ray.e1, n), r2 = -dot(ray.e2, n), r3 = Math.log((fr.f * this.span * 0.92) / ray.px / d) + tr.e[0];
      const s11 = quad3(tr.C, ray.e1) * w + ray.sb + ex, s22 = quad3(tr.C, ray.e2) * w + ray.sb + ex, s12 = bil3(tr.C, ray.e1, ray.e2) * w, s33 = Math.max(0, quad3(tr.C, n) * w + tr.se[0] - (2 * dot(tr.ce, n)) / d) + ray.sr + 0.01, s13 = bil3(tr.C, ray.e1, n) * w, s23 = bil3(tr.C, ray.e2, n) * w;
      const l11 = Math.sqrt(s11), l21 = s12 / l11, l22 = Math.sqrt(Math.max(1e-12, s22 - l21 * l21)), l31 = s13 / l11, l32 = (s23 - l31 * l21) / l22, l33 = Math.sqrt(Math.max(1e-9, s33 - l31 * l31 - l32 * l32));
      const y1 = r1 / l11, y2 = (r2 - l21 * y1) / l22, y3 = (r3 - l31 * y1 - l32 * y2) / l33, m = y1 * y1 + y2 * y2 + y3 * y3; if (m < (tr.conf && ray.px > 10 ? TUNE.gate : 36)) pairs.push([m + 2 * Math.log(l11 * l22 * l33) + (tr.conf ? 0 : 3), i, j]);
    }));
    pairs.sort((a, b) => a[0] - b[0]);
    const ud = new Set(), ut = new Set(), both = [];
    for (const [, i, j] of pairs) {
      if (ud.has(i) || ut.has(j)) continue; ud.add(i); ut.add(j); const tr = trs[j], ray = rays[i].ray;
      if (!mine && fresh && t - tr.own < 0.25 && tr.conf) this.align(ray, fr, tr.p, tr.C, false);
      this.update(tr, ray, fr, o); both.push(tr);
    }
    for (const a of both) { a.pair = a.pair || {}; for (const b of both) if (a !== b) a.pair[b.key] = t; } // seen side by side: two different drones
    const n = trs.length;
    rays.forEach(({ ray, i: di }, i) => { if (ud.has(i) || ray.col === 'blue' || this.tagged.some((g) => t <= g.t + 0.05 && this.along(ray, o, g.p))) return; const tr = this.born(`${fr.from}.${fr.n}.${di}`, ray, fr, o, t); tr[mine ? 'own' : 'mate'] = t; });
    // not where it should be visible: that's information too
    for (let j = 0; j < n; j++) {
      const tr = trs[j]; if (ut.has(j)) continue; const c = this.chance(fr, o, tr.p, 0.9, !tr.conf); if (!c) continue; tr.gap += c;
      const wide = Math.sqrt((tr.C[0] + tr.C[4] + tr.C[8]) / 3) / (dist(tr.p, o) * Math.tan((fr.fov * DEG) / 2)); tr.sure = 1 / (1 + (1 - tr.sure) / tr.sure / (1 - 0.8 * c * clamp(1.3 - 2 * wide, 0.1, 1)));
    }
    const spreadMax = (0.12 * ROOM[0]) ** 2;
    this.tracks = trs.filter((tr) => {
      if (this.dead.has(tr.key) || tr.blue > 2) return false; const big = (tr.C[0] + tr.C[4] + tr.C[8]) / 3 > spreadMax && t - tr.lastSeen > 0.7, sw = tr.conf && this.swarms.get(tr.key), keep = sw ? sw.sig < TUNE.give * ROOM[0] && t - tr.lastSeen < Math.min(TUNE.quit, 0.4 + tr.hits / 40) : tr.sure > (tr.conf ? 0.08 : 0.03) && !big && t - tr.lastSeen < (tr.conf ? 9 : 1.2);
      if (!keep && tr.conf && fresh) this.drop(tr); return keep; });
    this.merge(t); for (const tr of this.tracks) if (tr.fresh) { tr.fresh = false; if (this.swarms.size || this.crowd) this.found(tr); }
    if (fresh && !this.crowd && this.hope > 0.01 && (this.tell ? fr.n % 2 === 0 && fr.blur < 5 : fr.n % 4 === 0)) { const much = this.tell ? 0.61 : 0.85; this.cells.forEach((c, i) => { const k = this.chance(fr, o, c, 1.05, true); if (k) this.odds[i] *= 1 - much * k; }); }
  }
  along(ray, o, p) { const q = sub(p, o), d = len(q); return dot(q, ray.u) > d * Math.cos(Math.atan2(2.5 * ENV.tag, d) + 0.01); }
  // where the other tagger should show up in this picture, as seen by whoever took it
  palAt(fr) {
    if (!this.mateAt || !this.share) return null; const mine = fr.from === this.id, m = this.mateAt, p = mine ? add(add(m.p, m.v, clamp(fr.t - m.t, -0.5, 0.5)), this.off) : this.nav.at(fr.t).p, o = mine ? fr.pos : add(fr.pos, this.off), q = sub(p, o), d = len(q); if (d < 0.1) return null;
    return { p, u: mul(q, 1 / d), d, gate: 0.01 + (3 * Math.sqrt(this.offP[0] + 0.02 * ENV.len ** 0.5) + R) / d };
  }
  // The two taggers' maps are shifted against each other. Every time both see the same thing, that shift shows.
  align(ray, fr, p, C, mine) {
    const P = this.offP, dt = Math.max(0, fr.t - this.offT), n = this.spec.nav, q = ((4 * (n.drift * n.gps) ** 2) / n.tau) * dt; if (dt > 0) { P[0] += q; P[4] += q; P[8] += 2.25 * q; this.offT = fr.t; }
    const o = mine ? fr.pos : add(fr.pos, this.off), sign = mine ? 1 : -1, v = sub(p, o), d = len(v); if (d < 0.3) return;
    for (const e of TUNE.sq ? side(mul(v, 1 / d)) : [ray.e1, ray.e2]) { // only directions: they're the sharp part
      const h = mul(e, sign / d), res = TUNE.sq ? dot(e, ray.u) / Math.max(0.3, dot(v, ray.u) / d) : -dot(e, v) / d, r = ray.sb + (0.17 * DEG) ** 2 + (C ? (1.5 * quad3(C, e)) / (d * d) : (0.03 * ENV.len ** 0.5 / d) ** 2), k = [0, 1, 2].map((i) => P[i * 3] * h[0] + P[i * 3 + 1] * h[1] + P[i * 3 + 2] * h[2]), S = h[0] * k[0] + h[1] * k[1] + h[2] * k[2] + r; if ((res * res) / S > 12) continue;
      for (let i = 0; i < 3; i++) { this.off[i] += (k[i] / S) * res * 0.5; for (let j = 0; j < 3; j++) P[i * 3 + j] -= (0.5 * k[i] * k[j]) / S; } // half weight: the same look repeats many times a second
    }
  }
  // Something was just found (or tagged) at p. Is it one that was lost, or one nobody has seen before? Compare how
  // densely the guesses of each lost drone fill the air there with how likely an undiscovered one is.
  whose(p, t, skip) {
    if (this.crowd) return this.which(p, t, skip); const g = this.grid, c = p.map((x, k) => clamp(Math.floor((x - CORNER[k]) / this.cell[k]), 0, g[k] - 1)), air = this.cell[0] * this.cell[1] * this.cell[2]; let best = null, bd = this.odds[(c[2] * g[1] + c[1]) * g[0] + c[0]] / air;
    for (const [key, s] of this.swarms) {
      const old = this.tracks.find((x) => x.key === key); if (!old || old === skip || t - old.lastSeen < TUNE.hide) continue;
      const reach = this.top * (t - old.lastSeen) + 1.5 * ENV.near; if (dist(p, old.seenAt) > reach) continue; // can't have got here
      const h = Math.max(0.7 * ENV.near, 0.4 * s.sig), k = 0.5 / (h * h); let sum = 0; for (let i = 0; i < GUESSES; i++) { const o = i * 9, dx = s.x[o] - p[0], dy = s.x[o + 1] - p[1], dz = s.x[o + 2] - p[2]; sum += s.w[i] * Math.exp(-(dx * dx + dy * dy + dz * dz) * k); }
      const d = (0.85 * sum) / (15.75 * h * h * h) + 0.15 / Math.min(4.19 * reach ** 3, ROOM[0] * ROOM[1] * ROOM[2]); if (d > bd) { bd = d; best = old; }
    }
    return best;
  }
  // the same with several up: every red that's not in sight has a swarm, so the one whose guesses are the densest here
  which(p, t, skip, tag = false) { // tag: it was just caught here, so it can also be one that's in plain sight
    let best = null, bd = 0; const dense = (s, reach) => { const h = Math.max(0.7 * ENV.near, 0.4 * s.sig), k = 0.5 / (h * h); let sum = 0; for (let i = 0; i < GUESSES; i++) { const o = i * 9, dx = s.x[o] - p[0], dy = s.x[o + 1] - p[1], dz = s.x[o + 2] - p[2]; sum += s.w[i] * Math.exp(-(dx * dx + dy * dy + dz * dz) * k); } return (0.85 * sum) / (15.75 * h * h * h) + 0.15 / Math.min(4.19 * reach ** 3, 4e6); };
    for (const [key, s] of this.swarms) { const old = this.tracks.find((x) => x.key === key); if (!old || old === skip || t - old.lastSeen < TUNE.hide) continue; const reach = Math.max(45, this.top) * (t - old.lastSeen) + 1.5 * ENV.near; if (dist(p, old.seenAt) > reach) continue; const d = dense(s, reach); if (d > bd) { bd = d; best = old; } }
    for (const old of this.tracks) { // or one they still think they know, but nobody has looked at for a moment, and it went another way
      const age = Math.max(0, t - old.lastSeen); if (!old.conf || old === skip || this.swarms.has(old.key) || (age < 0.2 && !tag) || (skip && ((old.pair && old.pair[skip.key] > t - 3) || (skip.pair && skip.pair[old.key] > t - 3)))) continue;
      const h = 1.3 * Math.max(tag ? 2 : 3, this.sigma(old, t)) + 12 * age * age, d = dist(this.peek(old, t).p, p), q = (0.85 * Math.exp((-d * d) / (2 * h * h))) / (15.75 * h * h * h); if (q > bd) { bd = q; best = old; }
    }
    for (const s of this.somewhere) { if (dist(p, PAD) < s.closest(t)) continue; const d = 0.8 * dense(s, 1e3); if (d > bd) { bd = d; best = s; } } return best;
  }
  found(tr) {
    const key = tr.key, met = this.crowd ? this.met.get(key) : null; let old = null; // late radio makes them go over the last few pictures again, and then they come across the same one a second time. It was already crossed off
    if (met) { if (met.was === null) return; old = this.tracks.find((x) => x.key === met.was); if (!old) { tr.key = met.was; return; } } else old = this.whose(tr.p, tr.t, tr);
    if (this.crowd && !met) { this.met.set(key, { was: old && !(old instanceof Swarm) ? old.key : null, t: tr.t }); if (this.met.size > 60) for (const [k, m] of this.met) if (tr.t - m.t > 3) this.met.delete(k); }
    if (!old) return; if (old instanceof Swarm) { this.somewhere.splice(this.somewhere.indexOf(old), 1); this.aside.push({ s: old, t: tr.t, key }); return; } this.swarms.delete(old.key); if (this.key === key) this.key = old.key; this.labels.delete(key);
    tr.key = old.key; tr.avg = old.avg; tr.might = old.might; tr.k = old.k; if (old.past) tr.past = old.past; fuse(tr, 0, [0, 0, 0], old.e[0] - tr.e[0], old.se[0] + 1e-5, 1); fuse(tr, 0, [0, 0, 0], old.e[1] - tr.e[1], old.se[3] + 1e-5, 0, 1); this.tracks = this.tracks.filter((x) => x !== old); // same drone: keeps its name
  }
  // what the last pictures say about a red that has just been lost: fly its guesses through them again, from when it was last seen
  relive(s) { for (const { fr } of this.log) { if (fr.t <= s.t + 1e-6) continue; s.fly(fr.t, this.top, TUNE.jink * ENV.acc, this.nav.p); const o = fr.from === this.id ? fr.pos : add(fr.pos, this.off); s.miss((p) => this.chance(fr, o, p, 0.94, true) * TUNE.sharp); } }
  rethink(s, top, now) { if (s.left >= (s.last ? TUNE.wrong : 0.04)) return; if (s.last && now - s.last.t < TUNE.close) { s.redo(top); this.relive(s); s.fly(now, top, TUNE.jink * ENV.acc, this.nav.p); s.left = 0.3; } else { s.last = null; s.again(top); } }
  // two memories of the same drone (say, one started by each tagger): keep the better one
  merge(t) {
    if (this.crowd) return this.tidy(t); const T = this.tracks, few = T.filter((tr) => tr.conf && t - tr.lastSeen < 0.5).length > Math.max(1, this.count - this.caught); // more of them than there are drones up: some must be the same one
    for (const a of T) for (const b of T) {
      if (a === b || a.gone || b.gone || b.hits > a.hits || (a.pair && a.pair[b.key] > t - 3)) continue;
      const e = sub(a.p, b.p), d = len(e), u = d > 1e-6 ? mul(e, 1 / d) : [1, 0, 0]; if (d > 1.5 * ENV.near + 0.2 * ENV.len + 2 * Math.sqrt(quad3(a.C, u) + quad3(b.C, u))) continue;
      if ((d * d) / (quad3(a.C, u) + quad3(b.C, u) + (0.1 * ENV.near) ** 2 + (a.own > a.mate === b.own > b.mate ? 0 : quad3(this.offP, u))) > (few ? 20 : 6) || (few ? 0.4 : 1) * dist(a.v, b.v) > 3 * Math.sqrt(a.vv + b.vv) + 0.4 * ENV.spd) continue;
      b.gone = true; a.own = Math.max(a.own, b.own); a.mate = Math.max(a.mate, b.mate); a.lastSeen = Math.max(a.lastSeen, b.lastSeen); a.sure = Math.max(a.sure, b.sure); a.conf = a.conf || b.conf; a.past = a.past || b.past;
      if (this.key === b.key) this.key = a.key; if (!this.labels.has(a.key) && this.labels.has(b.key)) this.labels.set(a.key, this.labels.get(b.key));
    }
    this.tracks = T.filter((tr) => !tr.gone);
  }
  // The same with several of them up. Two that were both seen just now, in the same spot and going the same way, are one. But an old memory that's fifty meters wide fits everything,
  // so it only gets taken for one that's in plain sight if there are more memories than reds, and then the one that fits best goes
  tidy(t) {
    const T = this.tracks, age = (x) => t - x.lastSeen, apart = (a, b) => (a.pair && a.pair[b.key] > t - 3) || (b.pair && b.pair[a.key] > t - 3), off = (a, b) => { const e = sub(a.p, b.p), d = len(e), u = d > 1e-6 ? mul(e, 1 / d) : [1, 0, 0]; return (d * d) / (quad3(a.C, u) + quad3(b.C, u) + (0.1 * ENV.near) ** 2 + quad3(this.offP, u)); };
    const into = (a, b) => { b.gone = true; a.own = Math.max(a.own, b.own); a.mate = Math.max(a.mate, b.mate); a.sure = Math.max(a.sure, b.sure); a.conf = a.conf || b.conf; a.past = a.past || b.past; if (this.key === b.key) this.key = a.key; if (!this.labels.has(a.key) && this.labels.has(b.key)) this.labels.set(a.key, this.labels.get(b.key)); };
    for (const a of T) for (const b of T) { // a: the one that stays
      if (a === b || a.gone || b.gone || age(a) > 0.3 || age(b) > 0.3 || (b.conf && !a.conf) || (a.conf === b.conf && b.hits > a.hits) || apart(a, b)) continue; if (off(a, b) > 9 || dist(a.v, b.v) > 3 * Math.sqrt(a.vv + b.vv) + 0.4 * ENV.spd) continue; into(a, b);
    }
    for (let n = T.filter((x) => x.conf && !x.gone).length - Math.max(1, this.count - this.caught); n > 0; n--) {
      let best = null, keep = null, m = 16; for (const b of T) if (b.conf && !b.gone && age(b) > 0.3) for (const a of T) { if (a === b || !a.conf || a.gone || age(a) > 0.3 || apart(a, b)) continue; const q = off(a, b); if (q < m) { m = q; best = b; keep = a; } }
      if (!best) { for (const b of T) if (b.conf && !b.gone && age(b) > 1 && (!best || b.lastSeen < best.lastSeen)) best = b; if (!best) break; best.gone = true; this.swarms.delete(best.key); if (this.key === best.key) this.key = null; continue; } into(keep, best); this.swarms.delete(best.key);
    }
    this.tracks = T.filter((tr) => !tr.gone);
  }
  // gave up on it, but it's still out there: hand its guesses to the search map
  drop(tr) {
    const s = this.swarms.get(tr.key), [nx, ny] = this.grid; if (this.crowd) { this.somewhere.push(s || new Swarm(clone(tr), tr.t, this.rng, this.top, this.nav.p, true)); this.swarms.delete(tr.key); return; } if (!s) return;
    for (let i = 0; i < GUESSES; i++) { const o = i * 9, c = [0, 1, 2].map((k) => clamp(Math.floor((s.x[o + k] - CORNER[k]) / this.cell[k]), 0, this.grid[k] - 1)); this.odds[(c[2] * ny + c[1]) * nx + c[0]] += s.w[i]; }
  }
  // Unseen drones don't sit still: let the odds seep into neighbouring patches, and most of all toward the landing spot, because that's where
  // red wants to go. If it's not there yet, it must still be on its way
  spread(now) {
    if (now < this.spreadAt) return; this.spreadAt = now + 0.25; if (this.hope < 0.01 || this.crowd) return; this.drift(); const [nx, ny, nz] = this.grid, o = this.odds, out = new Float64Array(o.length), k = Math.min(0.12, 0.25 * 0.35 * (this.top / this.cell[0]));
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = (z * ny + y) * nx + x, v = o[i] * k; let left = o[i]; for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < nx - 1], [i - nx, y > 0], [i + nx, y < ny - 1], [i - nx * ny, z > 0], [i + nx * ny, z < nz - 1]]) if (ok) { out[j] += v; left -= v; } out[i] += left; }
    this.odds = out;
  }
  drift() {
    const [nx, ny] = this.grid, o = this.odds, out = new Float64Array(o.length), pace = TUNE.come * this.top * 0.25, home = PAD.map((x, i) => clamp(Math.floor((x - CORNER[i]) / this.cell[i]), 0, this.grid[i] - 1)); let lost = 0;
    this.cells.forEach((c, i) => {
      const at = [i % nx, Math.floor(i / nx) % ny, Math.floor(i / nx / ny)], e = [PAD[0] - c[0], PAD[1] - c[1], PAD[2] + 8 - c[2]], l = len(e) || 1; let left = o[i]; if (at.every((x, k) => x === home[k])) { lost += TUNE.gone * left; out[i] += (1 - TUNE.gone) * left; return; }
      for (let k = 0; k < 3; k++) { if (at[k] === home[k]) continue; const f = Math.min(0.4, (pace * Math.abs(e[k])) / l / this.cell[k]), to = i + Math.sign(home[k] - at[k]) * [1, nx, nx * ny][k]; out[to] += o[i] * f; left -= o[i] * f; } out[i] += left;
    });
    if (lost > 0) { const far = this.cells.map((c) => (dist(c, PAD) > 250 ? 1 : 0)), n = far.reduce((a, b) => a + b, 0) || 1; far.forEach((q, i) => { out[i] += (lost * q) / n; }); } this.odds = out;
  }

  // ---- prediction ----
  // Fly it forward: the body keeps rolling for a moment, the push goes where its up goes, throttle rises with the
  // roll. Then the push fades to whatever holds its speed, and nobody goes faster than the fastest one seen.
  flow(c, secs, out) {
    const T = TUNE, air = (1 + c.e[1]) / BODY.m, quad = this.red.quad, most = this.most * c.k, p = c.p, v = c.v, u = c.up, w = c.roll, r = len(w), sp0 = len(v), cap = Math.max(sp0, this.top * 1.05), F = this.leanOf(v, c.a, c), f0 = len(F); let t = 0, k = 1; const n = u || (f0 > 0.1 ? mul(F, 1 / f0) : [0, 0, 1]);
    while (secs - t > 1e-9) {
      const h = Math.min(ROLL_DT, secs - t), m = t + h / 2, s = T.tu * (1 - Math.exp(-m / T.tu)), fade = Math.exp(-m / T.ta); let x = n[0] + w[0] * s, y = n[1] + w[1] * s, z = n[2] + w[2] * s; const l = (r ? Math.min(Math.max(most, f0), f0 + r * T.gas * (1 - Math.exp(-m / 0.02))) : f0) / Math.sqrt(x * x + y * y + z * z), sp = len(v), D = (BODY.lin + quad * sp) * air;
      const ax = (x * l - D * v[0]) * fade, ay = (y * l - D * v[1]) * fade, az = (z * l - D * v[2] - GR) * fade; x = v[0] + ax * h; y = v[1] + ay * h; z = v[2] + az * h; c.a = [ax, ay, az];
      const q = Math.sqrt(x * x + y * y + z * z) || 1e-9, g = Math.min(cap, Math.max(0, q + ((c.avg - q) * h) / T.ts)) / q; x *= g; y *= g; z *= g;
      p[0] += ((v[0] + x) / 2) * h; p[1] += ((v[1] + y) / 2) * h; p[2] += ((v[2] + z) / 2) * h; v[0] = x; v[1] = y; v[2] = z; G.brake(p, v);
      t += h; if (out && k < out.length) out[k++] = p.slice();
    }
    return c;
  }
  // a copy of a drone to fly forward from
  model(tr) {
    const s = this.swarms.get(tr.key); if (s) return { p: s.p.slice(), v: s.v.slice(), a: [0, 0, 0], up: null, roll: [0, 0, 0], avg: this.top * 0.8, e: tr.e, k: tr.k };
    const fresh = tr.t - tr.leant < 0.1; return { p: tr.p.slice(), v: tr.v.slice(), a: tr.a.slice(), up: fresh ? tr.up : null, roll: fresh ? tr.roll.slice() : [0, 0, 0], avg: Math.max(tr.avg, tr.sp * 0.8), e: tr.e, k: tr.k };
  }
  peek(tr, t) { const s = this.swarms.get(tr.key); return this.flow(this.model(tr), Math.max(0, t - (s ? s.t : tr.t))); }
  sigma(tr, t) { const s = this.swarms.get(tr.key); if (s) return s.sig; const d = Math.max(0, t - tr.t); return Math.sqrt(Math.max(0, (tr.C[0] + tr.C[4] + tr.C[8]) / 3 + 2 * tr.pv * d + tr.vv * d * d) + 0.08 * (TUNE.one * ENV.acc) ** 2 * d * d * d); }
  rollout(tr, t) { const out = new Array(HORIZON / ROLL_DT + 1), c = this.peek(tr, t); out[0] = c.p.slice(); this.flow(c, HORIZON + 1e-6, out); return out; }

  // ---- catching ----
  // How hard it can push toward a new velocity, and how long that takes. Sideways and up share the thrust;
  // down is different: nothing pulls a drone down but gravity, unless it may roll over and it's worth the trouble.
  shove(v, dv) {
    const set = this.spec.drone, mid = add(v, dv, 0.35), m = len(dv); if (m < 1e-6) return { h: 1, z: 1, th: 0, tz: 0 };
    if (dv[2] >= 0 || (set.flip && Math.max(Math.hypot(dv[0], dv[1]), -dv[2]) > 7)) { const A = authority(set, mid, mul(dv, 1 / m)) + 1e-6, t = m / A + (dv[2] < 0 ? (0.2 * dv[2] * dv[2]) / (m * m) : 0); return { h: A, z: A, th: t, tz: t, all: true }; } // (rolling over takes a moment)
    const h = Math.hypot(dv[0], dv[1]), Ah = h > 1e-6 ? authority(set, mid, [dv[0] / h, dv[1] / h, 0]) + 1e-6 : 1, Az = Math.max(1, DROP * GR - ((BODY.lin + set.quad * len(mid)) / BODY.m) * mid[2]);
    return { h: Ah, z: Az, th: h / Ah, tz: -dv[2] / Az };
  }
  // The first moment it can be where the drone will be, counting its own momentum: push as hard as it can
  // until it's moving right, then coast there. `vf` is the velocity it has to reach.
  intercept(roll) {
    const { p, v } = this.nav, V = this.spec.speed, lag = TUNE.react, p0 = add(p, v, lag), n = roll.length; let th = 0, tz = 0;
    const reach = (at, T) => { // can it be at `at` in T seconds?
      const e = sub(at, p0); let vf = v; tz = Math.min(tz, T); th = Math.min(th, T);
      for (let i = 0; i < 2; i++) { // coming down is slow, but that's no reason to hold back sideways: be over it early and keep dropping
        const wh = T - th / 2, wz = T - tz / 2; vf = [(e[0] - (v[0] * th) / 2) / wh, (e[1] - (v[1] * th) / 2) / wh, (e[2] - (v[2] * tz) / 2) / wz]; const s = this.shove(v, sub(vf, v)); th = Math.min(T, s.th); tz = Math.min(T, s.tz); if (s.th > T) return { ok: false, vf };
      }
      return { ok: Math.hypot(vf[0], vf[1], Math.max(vf[2], -0.4 * V)) <= V, vf };
    };
    for (let k = 0; k < n; k++) {
      const T = k * ROLL_DT - lag; if (T <= 0) { if (dist(roll[k], add(p, v, k * ROLL_DT)) < 0.7 * ENV.tag) return { p: roll[k], k, tau: k * ROLL_DT, vf: v, late: false }; continue; }
      let r = reach(roll[k], T); if (!r.ok) continue;
      let lo = Math.max(0.01, T - ROLL_DT), hi = T, at = roll[k]; // settle the exact moment
      for (let i = 0; i < 4; i++) { const m = (lo + hi) / 2, f = (m + lag) / ROLL_DT, j = Math.min(n - 2, Math.floor(f)), q = add(roll[j], sub(roll[j + 1], roll[j]), f - j), s = reach(q, m); if (s.ok) { hi = m; r = s; at = q; } else lo = m; }
      return { p: at, k, tau: hi + lag, vf: r.vf, late: false };
    }
    // further than it can plan in detail: assume the drone keeps going
    const end = roll[n - 1], w = mul(sub(end, roll[n - 3]), 1 / (2 * ROLL_DT)), e = sub(end, p0), D = V * (HORIZON - lag) - 0.5 * dist(v, mul(unit(e), V)) * 0.5, a = dot(w, w) - V * V, b = dot(e, w) - V * D, c = dot(e, e) - D * D, disc = b * b - a * c; let s = 8;
    if (disc >= 0) { const r = [(-b + Math.sqrt(disc)) / a, (-b - Math.sqrt(disc)) / a].filter((x) => x >= 0); if (r.length) s = Math.min(8, ...r); }
    const at = add(end, w, Math.min(s, 3)); at[2] = Math.max(R, at[2]);
    return { p: at, k: n - 1, tau: HORIZON + s, vf: mul(unit(sub(at, p0)), V), late: true };
  }

  // ---- deciding ----
  think() {
    const now = this.self.t, { p: pos } = this.nav, { speed } = this.spec, known = this.tracks.filter((tr) => tr.conf);
    const mate = this.share && this.mate && now - this.mate.t < 0.6 ? this.mate : null; this.spread(now);
    this.team = false; this.fast = this.teams && (this.always || now - this.fastAt < TUNE.recall);
    for (const key of [...this.swarms.keys()]) { const tr = known.find((x) => x.key === key); if (!tr || now - tr.lastSeen < TUNE.hide) this.swarms.delete(key); }
    for (const tr of known) if (this.vanished(tr, now)) { let s = this.swarms.get(tr.key); if (!s) { const c = clone(tr), q = this.crowd && TUNE.since && tr.last; s = new Swarm(q || c, q ? q.t : tr.t, this.rng, this.top, this.nav.p, this.crowd); if (q) { s.last = q; this.relive(s); } this.swarms.set(tr.key, s); } s.fly(now, this.top, TUNE.jink * ENV.acc, this.nav.p); if (this.crowd) this.rethink(s, this.top, now); }
    // the ones not caught and not on its list are still undiscovered: that's how much there is to look for
    if (this.crowd) { // every red that's up is either one they know or a swarm
      const L = this.somewhere, need = Math.max(0, this.count - this.caught - known.length); for (const s of L) { s.fly(now, Math.max(50, this.top), TUNE.jink * ENV.acc, this.nav.p); this.rethink(s, Math.max(50, this.top), now); }
      // too many? Maybe one of the reds they know isn't really there, so put the least likely one aside for a while. Too few? Then take one of those back
      const X = (this.aside = this.aside.filter((q) => now - q.t < TUNE.keepOn)); while (L.length > need) { let b = 0; L.forEach((s, i) => { if (s.left < L[b].left) b = i; }); X.push({ s: L[b], t: now, key: null }); L.splice(b, 1); }
      while (L.length < need) { let b = -1; X.forEach((q, i) => { if ((q.key === null || (!this.dead.has(q.key) && !this.tracks.some((tr) => tr.key === q.key))) && (b < 0 || q.s.left > X[b].s.left)) b = i; }); if (b >= 0) { const s = X.splice(b, 1)[0].s; s.fly(now, Math.max(50, this.top), TUNE.jink * ENV.acc, this.nav.p); L.push(s); continue; } const s = Swarm.unseen(now, this.rng, 50); s.up = undefined; s.again(50); L.push(s); }
    }
    const sure = this.hope < 0.01;
    this.hope = Math.max(0, this.count - this.caught - known.reduce((a, tr) => a + (this.swarms.has(tr.key) ? Math.min(1, tr.hits / 30) * Math.exp(-Math.max(0, now - tr.lastSeen - 0.4) / 1.5) : 1), 0)); if (this.crowd) this.hope = this.somewhere.length; // one it lost sight of counts less and less
    if (sure && this.hope >= 0.01) { const q = known.find((tr) => this.swarms.has(tr.key)); if (q) this.odds = Float64Array.from(this.cells, (c) => Math.exp(-dist(c, q.seenAt) / 70) + 0.03); } // just lost it: start looking from where it was last
    { const all = this.odds.reduce((a, b) => a + b, 0), f = all > 1e-9 ? Math.max(0.02, this.hope) / all : 0; for (let i = 0; i < this.odds.length; i++) this.odds[i] = f ? this.odds[i] * f : Math.max(0.02, this.hope) / this.odds.length; }
    if (!known.length) { this.scores = []; this.key = null; this.apart = false; this.trapAt = 0; this.search(mate); return; }
    const ahead = add(pos, this.nav.v, 0.6), T = TUNE, lost = (tr) => this.swarms.has(tr.key);
    const S = known.map((tr) => {
      const age = now - tr.lastSeen, roll = this.rollout(tr, now), hit = this.intercept(roll), sig = this.sigma(tr, now);
      return { tr, label: this.label(tr), p: roll[0], v: tr.v, roll, hit, tau: hit.tau, age, sig, far: dist(roll[12], ahead), hid: lost(tr) ? T.hid : 0, stick: tr.key === this.key ? T.loyal * (lost(tr) ? 0.4 : 1) : 0 };
    });
    this.gain = T.pace * speed; for (const q of S) { q.doubt = (T.blur * q.sig) / ENV.spd; q.J = q.far / this.gain + q.hid + q.doubt - q.stick; } // roughly the seconds until it's caught
    // Going to look for drones nobody has seen is an option too. Its price goes up as there's less air left to check
    const seek = T.seek + T.scarce / clamp(this.hope / 2, 0.05, 1), mine = S.map((q) => q.J), n = S.length;
    this.apart = this.apart && !!mate && n > 1; let pick = mine.indexOf(Math.min(...mine)), spare = mine[pick] > seek - (this.mode === 'search' ? 1 : 0);
    if (mate) {
      const at = add(add(mate.pos, mate.vel, now - mate.t + 0.6), this.off), same = this.pairUp(mate, S.map((q) => ({ key: q.tr.key, p: q.p, hid: q.hid > 0, sig: q.sig })));
      const theirs = S.map((q, i) => (same[i] ? same[i].J : dist(q.p, at) / this.gain + q.hid + q.doubt)); // if it hasn't priced this one yet: guess
      // columns: one tagger per drone, both on the same one (a second pair of eyes helps a little), go looking
      const row = (J, looking) => [...J, ...J.map((x) => x + T.pair), seek - looking, seek - looking], a = row(mine, this.mode === 'search' ? 1 : 0), b = row(theirs, mate.mode === 'search' ? 1 : 0), me = this.id < mate.from ? 0 : 1;
      let give; if (T.guard && this.tell && this.teams && n > 1) { const k = this.divide(S, same, mate, now); give = [k, k]; } else if (this.fast) { // too fast for one: both go for the red they're closest to between them
        const both = S.map((q, i) => (mine[i] + theirs[i]) / 2); let k = both.indexOf(Math.min(...both)); if (me) { const j = same.findIndex((e) => e && e.pick); if (j >= 0 && both[j] < both[k] + 2) k = j; } // when it's close, the first tagger decides
        give = both[k] < seek ? [k, k] : [-1, -1]; this.team = give[0] >= 0;
      } else give = G.hungarian(me ? [b, a] : [a, b]).map((c) => (c >= 2 * n ? -1 : c % n));
      if (give[me] >= 0) { pick = give[me]; spare = false; } else spare = true;
    }
    this.scores = S;
    if (spare) { this.key = null; this.search(mate); return; }
    const q = S[pick];
    if (q.tr.key !== this.key) { this.key = q.tr.key; this.trapAt = 0; }
    this.mode = 'chase'; this.roll = q.roll; this.rollT = now; this.aim = q.hit.p; this.hit = q.hit;
  }
  // How soon could it be in, whatever it's doing right now? Its way there flat out, and what it loses by first having to turn that way
  due(p, v) { const e = sub(p, [PAD[0], PAD[1], PAD[2] + 2]), D = len(e) || 1, top = Math.max(this.top * 1.03, len(v)); return Math.max(0, D - RING) / top + Math.max(0, top + dot(v, e) / D) ** 2 / (140 * top); }
  // Several reds: who minds which? The one that could be in first comes first. Is the next one right behind it? Then there's no time to catch them one after the
  // other, so each of us takes one, and the first tagger decides who takes which. Both of us work out the same, with what the other one said about them
  divide(S, same, mate, now) {
    const T = TUNE, due = S.map((q, i) => { q.due = this.due(q.p, q.v) + (q.hid ? 0.4 + 0.6 * q.age : 0); return same[i] && same[i].due !== undefined ? (q.due + same[i].due) / 2 : q.due; }), L = S.map((_, i) => i).sort((a, b) => due[a] - due[b]), [a, b] = L;
    this.apart = due[b] - due[a] < T.gap + (this.apart ? 0.25 : 0); if (!this.apart) return a;
    const said = this.id > mate.from ? same.findIndex((e) => e && e.pick) : -1; if (said === a) return b; if (said === b) return a;
    const [me, pal] = this.pair(now), way = (q, i) => { const e = sub(S[i].p, PAD), l = len(e) || 1, k = T.solo / l; return flyTime(q.p, q.v, this.spec.speed, 45, PAD[0] + e[0] * k, PAD[1] + e[1] * k, PAD[2] + e[2] * k); }, keep = 1.5 * way(me, a) + way(pal || me, b), swap = way(me, b) + 1.5 * way(pal || me, a);
    return keep - (S[a].tr.key === this.key ? 0.3 : 0) < swap - (S[b].tr.key === this.key ? 0.3 : 0) ? a : b;
  }
  // Looking away isn't losing it. It's lost once it isn't where it should be, something is in the way, or it's been too long
  vanished(tr, now) {
    const age = now - tr.lastSeen; if (this.swarms.has(tr.key)) return true; if (age < TUNE.hide + 0.05) return false;
    return tr.gap > 2.5 || age > (this.crowd ? TUNE.older : TUNE.old) || G.blocked(this.map.sight, this.nav.p, this.peek(tr, now).p);
  }
  search(mate) {
    const now = this.self.t, { p: pos } = this.nav; this.mode = 'search'; this.roll = null; this.hit = null;
    if (!this.tracks.some((tr) => tr.conf) || (TUNE.guard && this.tell && this.teams)) { this.aim = [PAD[0] + TUNE.out, PAD[1] + (this.id ? 1 : -1) * TUNE.aside, PAD[2] + TUNE.high]; return; } // nothing about: wait in front of the landing spot
    if (now < this.searchAt && this.aim) return;
    this.searchAt = now + 0.4; const range = (focal(this.spec.cam.px, this.spec.cam.fov / Math.min(2, this.spec.cam.zoom)) * SPAN) / 3.5; let best = -Infinity; const big = Math.max(...this.odds), all = this.odds.reduce((a, b) => a + b, 0) || 1;
    this.cells.forEach((v, j) => {
      if (j % 2) return;
      let gain = 0; for (let c = 0; c < this.cells.length; c++) if (this.odds[c] > 0.1 * big && dist(this.cells[c], v) < range && !G.blocked(this.map.sight, v, this.cells[c])) gain += this.odds[c];
      let J = gain / all - (0.02 * dist(v, pos)) / ENV.len; if (mate && mate.aim) J -= 0.1 * Math.max(0, 4 - dist(v, mate.aim) / ENV.len); // the teammate is covering there
      if (J > best) { best = J; this.aim = v; }
    });
  }

  // It's behind something. Which way to fly so that the most guesses come into view soon, without falling behind?
  hunt(s) {
    const now = this.self.t; if (this.huntAt > now && this.huntFor === s) return this.way; this.huntAt = now + 0.12; this.huntFor = s;
    const { p, v } = this.nav, V = this.spec.speed, far = (focal(this.spec.cam.px, this.spec.cam.fov / Math.min(2, this.spec.cam.zoom)) * SPAN) / 4, x = s.x; let best = -Infinity;
    const dirs = AROUND.concat([unit(sub(s.p, p))]), q = [0, 0, 0], g = [0, 0, 0];
    for (const d of dirs) for (const pace of [1, 0.45]) {
      let J = 0.06 * dot(d, unit(v)), way = null; const V1 = V * pace;
      for (const T of [0.6, 1.3]) {
        for (let c = 0; c < 3; c++) q[c] = Math.max(c === 2 ? R + 0.1 : -1e4, p[c] + v[c] * 0.25 + d[c] * V1 * (T - 0.25));
        way = way || q.slice();
        for (let i = 0; i < GUESSES; i += 2) {
          const o = i * 9; for (let c = 0; c < 3; c++) g[c] = x[o + c] + x[o + 3 + c] * T; const D = dist(q, g), w = s.w[i] * (T < 1 ? 1.2 : 0.8);
          J += w * ((D < far && !G.blocked(this.map.sight, q, g) ? 1 : 0) - (TUNE.near * D) / V);
        }
      }
      if (J > best) { best = J; this.way = way; this.pace = pace; }
    }
    return this.way;
  }

  // ---- up close: reading it ----
  feelRoll() { // which way its own up points, and how fast that's turning, from what its motion sensors feel
    const F = this.leanOf(this.nav.v, this.nav.a), T = len(F) || 1, up = mul(F, 1 / T), dt = 1 / 120; if (this.wasUp) { const w = cross(this.wasUp, up); for (let i = 0; i < 3; i++) this.spin[i] += (w[i] / dt - this.spin[i]) * 0.35; } this.wasUp = up; this.pushing = T;
  }
  heard(m) { this.mateLog.push({ t: m.t, p: m.pos, v: m.vel }); while (this.mateLog.length > 2 && this.mateLog[0].t < this.self.t - 0.9) this.mateLog.shift(); }
  knows() { const w = this.world; w.top = this.top * 1.03; w.climb = this.climb * 1.05; w.sink = this.sink * 1.05; }
  // where the red will have thought each tagger was, given that it was looking at time t: it carries what it saw forward by as long as it takes to act on it
  past(t, E, e, wait = WAIT) {
    const now = this.nav.t, H = this.nav.hist, h = H[Math.max(0, H.length - 1 - Math.round((now - t) * 120))] || this.nav; for (let i = 0; i < 3; i++) { E[e + 3 + i] = h.v[i]; E[e + i] = h.p[i] + h.v[i] * wait; }
    const L = this.mateLog; if (!L.length || now - L[L.length - 1].t > 0.6) return 1; let i = L.length - 1; while (i > 0 && L[i].t > t) i--; const m = L[i], s = t - m.t + wait; for (let c = 0; c < 3; c++) { E[e + 9 + c] = m.v[c]; E[e + 6 + c] = m.p[c] + m.v[c] * s + this.off[c]; } return 2;
  }
  // every picture of the one it's after says something about what it's up to
  read(tr, ray, fr) {
    if (tr.key !== this.key || !tr.conf) return; const F = this.leanOf(tr.v, tr.a, tr), T = Math.max(5, len(F)), far = Math.min(dist(tr.p, this.nav.p), this.mate && this.self.t - this.mate.t < 0.6 ? dist(tr.p, this.mate.pos) : 1e9) > TUNE.think + 15, up = ray.up || mul(F, 1 / T), fuzz = ray.up ? Math.hypot(0.26, fr.cam.noise * (0.05 + 1.8 / ray.px)) : 0.5;
    if (ray.up) this.gauge(tr, F); this.world.kit = kitOf(Object.assign({}, this.red, { power: this.red.power * tr.k }), 1 + tr.e[1]); if (this.person) { const H = tr.past || (tr.past = new Past()); if (fr.t >= H.t + 0.095) { H.see(fr.t, tr.v); if (this.notes) this.notes.add(fr.t, tr, this.world.past); } } // how a person has been flying so far says something about where they'll go
    if (far) { tr.mind = null; return; } // too far off for its next dodge to matter yet
    if (tr.mind) tr.mind.see(fr.t, tr.p, tr.v, up, T, fuzz, this.world); else tr.mind = Mind.start(fr.t, tr.p, tr.v, up, T, this.world.top);
  }
  // How strong are its motors? Nobody saw a drone push harder than it can, and one that's hunted pushes as hard as it can a lot of the time. So
  // every picture speaks for motors just strong enough for what it showed. It always feels a bit less than there is, because its filter lags
  gauge(tr, F) {
    const T = len(F), c = dot(F, tr.v) / (T || 1), M = tr.might; let big = -1e9, sum = 0, k = 0;
    for (let i = 0; i < M.length; i++) { const p = this.red.power * Math.exp(MIGHT[i]), [ga, gb] = fade({ power: p }), u = Math.max(0, c), most = 0.92 * p * GR * Math.max(0.08, 1 - ga * u - gb * u * u), over = Math.max(0, T / most - 0.75); M[i] += TUNE.gauge * (-Math.log(most) - (over * over) / 0.05); if (M[i] > big) big = M[i]; }
    for (let i = 0; i < M.length; i++) { const w = Math.exp((M[i] -= big)); sum += w; k += w * MIGHT[i]; } tr.k = Math.exp(k / sum);
  }
  body(p, v, up, spin, T) { return [...p, ...v, ...up, ...spin, T]; }
  call(tr, now, me, mate) { // the push that meets most of what red might do next
    const { p } = this.nav, T = this.tell, at = this.peek(tr, now).p, d = dist(at, p), seen = tr.mind ? tr.mind.t : -9; if (now - seen > 0.3 || d > TUNE.act) { T.clear(); return null; }
    T.think(tr.mind, seen, now, me.body, mate, this.world); return T.push && T.hope > TUNE.gHope ? T.push : null;
  }

  // ---- keeping every way in shut ----
  // no time left to think it over: be where red is about to be
  rush(tr, now) { // each a bit to its own side of it, so they don't run into each other there
    const { p, v } = this.nav, q = this.pair(now)[1], o = q ? mul(unit(sub(p, q.p)), 0.8) : [0, 0, 0]; let best = null, bj = 1e9; for (let t = 0.08; t < 0.5; t += 0.04) { const e = this.peek(tr, now + t), s = Math.max(0.03, t - 0.1), d = [0, 1, 2].map((i) => e.p[i] + o[i] - p[i] - v[i] * t), a = (2 * Math.max(0, len(d) - 1.5)) / (s * s), J = a + 60 * t; if (J < bj) { bj = J; best = mul(unit(d), Math.min(85, a)); } } return best;
  }
  // me and my partner as we are now
  both(now, g = this.guard) {
    const { p, v } = this.nav, m = this.move, k = m ? now - m.t : 9, me = { body: this.body(p, v, this.wasUp, this.spin, this.pushing), push: g.push && now - this.heldAt < 0.1 ? g.push : null }; let mate = null;
    if (this.teams && k < 0.3) mate = { push: m.push, out: m.out, body: catchUp(this.body(add(m.pos, this.off), m.vel, m.up, m.spin, m.pushing), m.doing, k, this.spec.speed, g.kit) }; else if (this.teams && this.mate && now - this.mate.t < 0.8) { const q = this.mate; mate = { push: null, body: this.body(add(add(q.pos, q.vel, now - q.t), this.off), q.vel, [0, 0, 1], [0, 0, 0], GR) }; }
    return { me, mate };
  }
  // red as it was last seen, and the two of us
  scene(tr, now, g = this.guard) {
    const lost = this.swarms.has(tr.key), old = now - tr.t > 0.3 || lost, s = old ? this.peek(tr, now) : tr, lead = old ? 0 : now - tr.t, { me, mate } = this.both(now, g);
    g.ways({ p: s.p, v: s.v, a: lost ? [0, 0, 0] : s.a }, Object.assign({}, this.red, { power: this.red.power * tr.k }), Math.max(this.top * 1.03, len(s.v)), lead);
    if (this.plan && g.n && g === this.guard) { // a person is flying: then a way in counts for more the likelier it is that people go there (people.js, plan.js), but never for less than a part of what it would count otherwise
      const P = this.plan, e = this.peek(tr, now), team = this.pair(now); if (now - (this.guessed || -9) > 0.045) { this.guessed = now; P.guess(e, tr.past || new Past(), Math.max(this.top * TUNE.extra, len(e.v)), this.turnR, team, this.turnA, this.book.b); P.took(team, this.turnA, this.nav.v, now); }
      const dirs = []; for (let m = 0; m < g.n; m++) dirs.push(unit(sub(g.door(m), e.p))); g.lean(P.lean(dirs, TUNE.trust));
    }
    return { me, mate };
  }
  // only for drawing it on the page: every door red could still get to, how soon, and who'd be there. g: the page's own Guard, so nothing in here changes
  doors(g, now) {
    const tr = this.target; if (!tr || !this.tell || this.swarms.has(tr.key)) return null; const { me, mate } = this.scene(tr, now, g); if (!g.n) return { n: 0, go: g.go, id: [], by: [], at: [], q: [], path: [], shut: [0, 0], left: 0, risk: 0 };
    const risk = g.open({ body: me.body, push: this.did || [0, 0, 0] }, mate), by = [], at = [], q = [], path = [], id = []; let left = 0; const shut = [0, 0];
    for (let m = 0; m < g.n; m++) { const a = g.P[0][m], b = mate ? g.P[1][m] : 1, w = a * b > 0.5 ? 2 : a <= b ? this.id : 1 - this.id; by.push(w); id.push(g.id[m]); at.push(g.door(m)); q.push(g.q[m]); path.push(g.path(m)); if (w < 2) shut[w]++; else left++; } return { n: g.n, go: g.go, id, by, at, q, path, shut, left, risk };
  }
  say(now, push, on) { if (now < this.sayAt) return; this.sayAt = now + 1 / 60 - 1e-6; const { p, v } = this.nav; this.out.push({ kind: 'move', t: now, pos: p.slice(), vel: v.slice(), up: this.wasUp, spin: this.spin.slice(), pushing: this.pushing, push, doing: this.did, on, out: this.low > 5 }); } // out: I hit the ground, don't count on me
  guarding(tr, now, lost, push) {
    const T = TUNE, g = this.guard, e = this.peek(tr, now), D = G.toPad(e.p), { v } = this.nav, firm = (P) => { const l = len(P), u = mul(P, 1 / (l || 1)); return mul(u, Math.min(1.15 * l, authority(this.spec.drone, v, u))); }; this.aim = lost ? lost.p : e.p; this.hit = null; this.rollT = 0;
    if (lost) { let a = push(this.slots(tr, now)); if (this.teams) { const { me, mate } = this.both(now); a = g.aside(me, mate, a); } this.say(now, a, e.p); return a; }
    if (now >= this.guardAt) { // what's open, and is there anything better to do than wait?
      const { me, mate: pal } = this.scene(tr, now), mate = this.apart || this.alone(e, now) ? null : pal; this.guardAt = now + (g.go < 1.6 ? 1 / 60 : 1 / 30) - 1e-6; this.how = 'wait';
      if (g.n && g.go < T.gGo && T.fore && this.tell && tr.mind && now - tr.mind.t < 0.3) { this.tell.imagine(tr.mind, tr.mind.t, now, me.body, mate, this.world); g.likely(this.tell.X, FUTURES, STEPS, STEP, T.fore); }
      if (g.n && g.go < T.gGo) { if (g.plan(me, mate, pal)) { this.how = 'hold'; this.heldAt = now; } }
      if (this.how !== 'hold' && this.tell) { const a = this.call(tr, now, me, mate); if (a) { this.risk = g.open({ body: me.body, push: a }, mate, pal); if (this.risk < T.gSafe) { this.how = 'go'; this.goes = a; } else if (g.n && g.plan(me, mate, pal)) { this.how = 'hold'; this.heldAt = now; } } }
    }
    if (this.how === 'wait' && D < T.gRush && this.rushAt !== now) { this.goes = this.rush(tr, now); this.how = 'go'; }
    let a = this.how === 'hold' ? firm(g.push) : this.how === 'go' ? firm(this.goes) : push(this.slots(tr, now)); if (this.how !== 'hold' && this.teams) { const { me, mate } = this.both(now); a = g.aside(me, mate, a); } if (this.how !== 'wait') this.close = now; this.say(now, a, e.p); return a;
  }

  // My partner is lying on the ground, or so far off that red would be in long before it's back? Then it's up to me alone
  alone(e, now) {
    const m = this.move; if (TUNE.gDown && m && m.out && now - m.t < 0.3) return true; const q = this.pair(now)[1]; if (!q || !TUNE.gFar) return !q; const l = dist(q.p, PAD) || 1, k = Math.min(1, 10 / l), home = flyTime(q.p, q.v, this.spec.speed, 45, PAD[0] + (q.p[0] - PAD[0]) * k, PAD[1] + (q.p[1] - PAD[1]) * k, PAD[2] + 2 + q.p[2] * k);
    return home - this.due(e.p, e.v) > TUNE.gFar;
  }
  // a gate in front of the landing spot (experiment): one on either side of the line red comes in on
  slots(tr, now) {
    const T = TUNE, e = this.peek(tr, now + T.gLead), c = [PAD[0], PAD[1], PAD[2] + 2], g = sub(e.p, c), D = len(g) || 1, u = mul(g, 1 / D), h = Math.hypot(u[0], u[1]) || 1e-6, w = [u[1] / h, -u[0] / h, 0]; let out = Math.min(D * T.gFrac, T.gMax, T.gOut + T.gOutK * Math.max(0, D - 40)), half = clamp(T.gHalf + T.gHalfK * Math.max(0, D - 25), 0, 40); if (this.apart || this.alone(e, now)) { out = Math.min(D * T.gFrac, T.solo + T.soloK * Math.max(0, D - 40)); half = T.soloHalf; } // on its own it stands nearly in the way
    // Is it in no hurry? Then they come out for it, one on either side, but never so far that they couldn't both be back and ready before it's in
    if (this.keenFor !== tr.key) { this.keenFor = tr.key; this.keen = 50; } /* how fast it has been coming nearer lately. Not kept with the track, because that gets wound back whenever the radio is late */ const dt = clamp(now - (this.keenAt || now), 0, 0.2); this.keenAt = now; this.keen += (-dot(e.v, u) - this.keen) * (1 - Math.exp(-dt / 0.6)); let lazy = this.swarms.has(tr.key) || !this.teams || this.apart ? 0 : clamp((T.gLazy - this.keen) / 12, 0, 1);
    // How soon could it be in, whatever it's doing right now? Its way there flat out, and what it loses by first having to turn that way. And how long would we take to be back?
    const top = Math.max(this.top * 1.03, len(e.v)), soon = Math.min(this.guard.go, Math.max(0, D - RING) / top + Math.max(0, top + dot(e.v, u)) ** 2 / (140 * top)), home = (q) => { const d = sub(q.p, c), r = len(d) || 1, k = Math.min(1, T.gOut / r); return flyTime(q.p, q.v, this.spec.speed, 45, c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k); };
    if (this.teams && lazy > 0 && soon - Math.max(...this.pair(now).map(home)) < T.gBack) lazy = 0; // time to go home, both of us
    if (lazy > 0) { const s = Math.max(0, soon - T.gBack), back = s > 0.8 ? 13.5 + 0.9 * this.spec.speed * (s - 0.8) : 37 * Math.max(0, s - 0.2) ** 2, far = Math.max(out, Math.min(0.85 * D - 8, T.gOut + back, 160)); out += (far - out) * lazy; half += (clamp(T.gWide * (D - out), T.gHalf, 25) - half) * lazy; } this.lazy = lazy;
    const m = add(c, u, out); m[2] = Math.max(m[2], T.gHigh); const a = add(m, w, half), b = add(m, w, -half), me = this.nav.p, q = !this.apart && this.mate && now - this.mate.t < 0.8 ? add(add(this.mate.pos, this.mate.vel, now - this.mate.t), this.off) : null;
    let mine = this.id ? b : a, other = this.id ? a : b; if (q) { const keep = dist(me, mine) + dist(q, other), swap = dist(me, other) + dist(q, mine); if (this.crossed ? keep > swap - 4 : keep > swap + 4) { mine = other; this.crossed = true; } else this.crossed = false; }
    // fly there like it's a moving post: its own speed (from how red moves) and a smooth stop
    const ds = 0.2, g2 = unit(sub(add(e.p, e.v, ds), c)), h2 = Math.hypot(g2[0], g2[1]) || 1e-6, w2 = [g2[1] / h2, -g2[0] / h2, 0], m2 = add(c, g2, out); m2[2] = Math.max(m2[2], T.gHigh); const s2 = add(m2, w2, (dot(sub(mine, m), w) >= 0 ? 1 : -1) * half), vs = mul(sub(s2, mine), 1 / ds), d = sub(mine, me), l = len(d), sp = Math.min(this.spec.speed, Math.sqrt(2 * 22 * l), 4 * l);
    const go = add(vs, mul(d, 1 / (l || 1)), sp); if (T.gFloor) go[2] = Math.max(go[2], -Math.sqrt(2 * T.gFloor * Math.max(0, me[2] - 1.2))); return go; // never down faster than it could still stop
  }

  // ---- working together ----
  // A red that's faster can't be run down, but it has to come to the landing spot, and there it can be met. Take every way in: 44 ways to
  // start off, flat out, each of them coming round to the landing spot in the end. Its head start on a way in is how much sooner it gets
  // along there than a tagger could cut it off. Under zero, that way is shut. Each tagger flies whichever way shrinks the average head start
  // fastest, counting on the other to do the same. Nobody tells them who stays back and who goes: that's just where the ways in are.
  bolt(e) { // where it would be, for every way and moment. this.tm: when that is. Once it's there, it's there
    const n = WHEN.length, x = new Float64Array(WAYS.length * n * 3), A = this.turnR, top = Math.max(this.top * TUNE.extra, len(e.v)), tm = (this.tm = new Float64Array(WAYS.length * n));
    WAYS.forEach((w, j) => {
      let px = e.p[0], py = e.p[1], pz = e.p[2], vx = e.v[0], vy = e.v[1], vz = e.v[2], t = 0, there = 0;
      for (let k = 0; k < n; k++) {
        while (!there && t < WHEN[k] - 1e-6) {
          const h = Math.min(t < 2.5 ? 0.125 : 0.25, WHEN[k] - t); let gx = PAD[0] - px, gy = PAD[1] - py, gz = PAD[2] + 2 - pz; const d = Math.sqrt(gx * gx + gy * gy + gz * gz); if (d < TUNE.front + 0.5 * top * h) { there = t + Math.max(0, d - TUNE.front) / top; break; } // from there on it's too late to stop it
          const f = Math.min(1, Math.max(0, (t - TUNE.wide * 0.5) / TUNE.wide)), u = (1 - f) * d; gx = gx * f + w[0] * u; gy = gy * f + w[1] * u; gz = gz * f + w[2] * u; const g = top / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1), dx = gx * g - vx, dy = gy * g - vy, dz = gz * g - vz, m = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, a = Math.min(1, (A * h) / m);
          px += (vx + (dx * a) / 2) * h; py += (vy + (dy * a) / 2) * h; pz += (vz + (dz * a) / 2) * h; vx += dx * a; vy += dy * a; vz += dz * a; if (pz < R) { pz = R; vz = Math.max(0, vz); } t += h;
        }
        const o = (j * n + k) * 3; x[o] = there ? PAD[0] : px; x[o + 1] = there ? PAD[1] : py; x[o + 2] = there ? PAD[2] + TUNE.over : pz; tm[j * n + k] = there || WHEN[k];
      }
    });
    return x;
  }
  pair(now) { // me, and the teammate if it's on the radio
    const me = { p: add(this.nav.p, this.nav.v, now - this.self.t), v: this.nav.v }, m = this.mate; return m && this.self.t - m.t < 0.6 ? [me, { p: add(add(m.pos, m.vel, now - m.t), this.off), v: m.vel }] : [me];
  }
  headStart(x, team) { // averaged over all ways, bad ones counting extra
    const V = this.spec.speed, A = this.turnA, n = WHEN.length, T = TUNE.soft, tm = this.tm, late = this.late || 0; let sum = 0; // late: seconds that will have gone by then
    for (let j = 0; j < WAYS.length; j++) {
      let best = Infinity; for (const q of team) for (let k = 0; k < n; k++) { const o = (j * n + k) * 3, m = late + flyTime(q.p, q.v, V, A, x[o], x[o + 1], x[o + 2]) - tm[j * n + k]; if (m < best) best = m; }
      sum += (this.odd ? this.odd[j] : 1) * Math.exp(best / T) + Math.exp(-TUNE.enough / T); // being there long before it is no better than being there well before it
    }
    return T * Math.log(sum / WAYS.length);
  }
  bubble(tr, now) { // only for drawing it on the page: how far each way goes before one of us cuts it off, looking 1.7 s ahead. A way counts as shut if one of us can be
    // on it with time to spare, and before red is nearly there
    const e = this.peek(tr, now), x = this.bolt(e), team = this.pair(now), V = this.spec.speed, A = this.turnA, n = WHEN.length, show = 4, end = [], who = [], tm = this.tm; let open = 0;
    for (let j = 0; j < WAYS.length; j++) {
      let was = 1, cut = null, by = -1;
      for (let k = 0; k < n && by < 0; k++) {
        let m = Infinity, i = 0; const o = (j * n + k) * 3; if (Math.hypot(x[o] - PAD[0], x[o + 1] - PAD[1], x[o + 2] - PAD[2]) < TUNE.late) break; team.forEach((q, c) => { const s = flyTime(q.p, q.v, V, A, x[o], x[o + 1], x[o + 2]) - tm[j * n + k] + TUNE.spare; if (s < m) { m = s; i = c; } });
        if (m <= 0) { by = i; if (k <= show) { const f = was / (was - m || 1), a = k ? o - 3 : -1; cut = [0, 1, 2].map((c) => { const p = a < 0 ? e.p[c] : x[a + c]; return p + (x[o + c] - p) * f; }); } } was = m;
      }
      const o = (j * n + show) * 3; end.push(cut || [x[o], x[o + 1], x[o + 2]]); who.push(by < 0 ? -1 : by ? 1 - this.id : this.id); if (by < 0) open++;
    }
    return { p: e.p, v: e.v, end, who, x, n, show, mean: this.headStart(x, team), open };
  }
  trap(tr, now) {
    const T = TUNE, V = this.spec.speed, at = now + T.ahead, e = this.peek(tr, at), x = this.bolt(e), team = this.pair(at), me = team[0], pal = team[1];
    // Try every way to go for a moment, momentum and all: which one leaves the two of them best off by then?
    const s = T.moment, A = this.turnA, ex = e.p.map((q, i) => q + e.v[i] * s), was = this.squeeze ? unit(this.squeeze) : null; if (pal) for (let i = 0; i < 3; i++) pal.p[i] += pal.v[i] * s; const far = pal ? dist(pal.p, ex) : Infinity; let best = 1e9, go = null; this.late = s;
    const score = (u, pace) => { const w = mul(u, V * pace), dv = sub(w, me.v), ta = len(dv) / A, f = s < ta ? (s * s) / (2 * ta) : s - ta / 2, g = s < ta ? s / ta : 1, p = [0, 1, 2].map((i) => me.p[i] + me.v[i] * s + dv[i] * f), v = me.v.map((q, i) => q + dv[i] * g); if (p[2] < 1.5) return 1e9; team[0] = { p, v }; const d = dist(p, ex); return this.headStart(x, team) + (T.pull * d + T.nearer * Math.min(d, far)) / V; };
    const L = AROUND.concat([unit(sub(ex, me.p)), unit(sub(PAD, me.p))]); for (const u of L) { const J = score(u, 1) - (was && dot(u, was) > 0.95 ? 0.03 : 0); if (J < best) { best = J; go = u; } } if (was) { const J = score(was, 1) - 0.03; if (J < best) { best = J; go = was; } }
    let pace = 1; for (const k of [0.15, 0.55]) { const J = score(go, k); if (J < best - 0.02) { best = J; pace = k; } } this.late = 0; return mul(go, V * pace);
  }

  // A person is flying: then every way in counts as much as it's likely that people take it. See people.js and plan.js. Never less than a part
  // of what it would count otherwise, so an unlikely way in doesn't stay wide open
  scheme(tr, now) {
    const at = now + TUNE.ahead, e = this.peek(tr, at), team = this.pair(at), top = Math.max(this.top * TUNE.extra, len(e.v)), P = this.plan; P.guess(e, tr.past || new Past(), top, this.turnR, team, this.turnA, this.book.b);
    this.odd = P.lean(WAYS, TUNE.trust); const go = this.trap(tr, now); this.odd = null; P.took(team, this.turnA, go, now); return go;
  }

  // ---- looking ----
  // where to point the camera and how far to zoom in
  watch() {
    const now = this.self.t, tr = this.mode === 'chase' ? this.target : null, { p: pos } = this.nav; if (this.crowd) return TUNE.gaze ? this.gaze(now) : this.glance(now, this.minds(now));
    if (tr && now >= this.around) {
      const s = this.swarms.get(tr.key); if (s) { if (now >= this.lookAt) { const g = this.bestShot(now, s); this.look = g.dir; this.fov = g.fov; this.lookAt = now + 0.1; } return; }
      const at = this.peek(tr, now + 0.01).p, e = sub(at, pos), d = Math.max(0.2, len(e)); this.fov = this.zoomFor(tr, d, now); this.look = mul(e, 1 / d);
    } else if (this.tell && this.doubleTake(now, pos)) return;
    else if (now >= this.lookAt) { const g = this.bestShot(now); if (g) { this.look = g.dir; this.fov = g.fov; this.lookAt = now + g.time + 0.12; } else this.lookAt = now + 0.2; }
  }
  // ---- several reds: where to look next ----
  // Not knowing where a red is costs something every second, and more the sooner it could be in. A look at one they know starts that clock again. A look at where one might be may find it.
  // And everything that isn't in the picture gets older meanwhile. So which look saves the most per second, there and back again? What my partner has its eyes on is taken care of,
  // and so is what I've just taken pictures of, even though they aren't here yet
  gaze(now) {
    const T = TUNE, cam = this.spec.cam, me = this.self, { p: pos, v: vel } = this.nav, rate = this.spec.camRate, film = this.film, last = film[film.length - 1];
    if (!last || now - last.t > 0.024) { const F = this.frame(me.dir, me.fov, pos, now); if (last) F.blur = (Math.acos(clamp(dot(last.d, F.d), -1, 1)) / (now - last.t)) * cam.shutter * F.f; film.push(F); while (film[0].t < now - cam.latency / 1000 - 0.02) film.shift(); }
    if (this.view && now < this.view.to) return this.follow(now);
    const eyes = (this.eyes = this.eyes.filter((e) => now < e.to + 0.17)), eye = eyes.length && now - eyes[eyes.length - 1].t < 0.3 ? eyes[eyes.length - 1] : null, half = this.mate && now - this.mate.t < 0.6 ? (this.id ? 1 : -1) : 0;
    const need = (due) => Math.max(T.uFar, 1 / (1 + (due / T.uDue) ** 2)), top = this.top * 1.03, K = [], L = this.items; let n = 0;
    const seen = (x, y, z) => { let k = 1; for (const F of film) k *= 1 - 0.4 * this.shows(F, x, y, z); for (const e of eyes) k *= 1 - 0.8 * this.shows(e, x, y, z); return k; };
    const put = (x, y, z, vx, vy, vz, w) => { w *= need(Math.max(0, Math.sqrt((x - PAD[0]) ** 2 + (y - PAD[1]) ** 2 + (z - PAD[2]) ** 2) - RING) / top); if (w < 1e-3 || n > 4000) return; w *= seen(x, y, z); L[n] = x - pos[0]; L[n + 1] = y - pos[1]; L[n + 2] = z - pos[2]; L[n + 3] = vx - vel[0]; L[n + 4] = vy - vel[1]; L[n + 5] = vz - vel[2]; L[n + 6] = w * T.find; n += 7; };
    for (const tr of this.tracks) {
      const s = this.swarms.get(tr.key); if (s) { const x = s.x; for (let i = 0; i < GUESSES; i += 2) { const o = i * 9; put(x[o], x[o + 1], x[o + 2], x[o + 3], x[o + 4], x[o + 5], 2 * s.w[i]); } continue; }
      const q = this.peek(tr, now), [x, y, z] = q.p; if (!tr.conf) { if (!tr.blue && tr.sure > 0.08) put(x, y, z, q.v[0], q.v[1], q.v[2], T.dot * clamp(tr.sure, 0.2, 0.9)); continue; }
      const due = this.due(q.p, q.v); let age = now - tr.lastSeen, own = now - tr.own, by = 0; for (const F of film) if (this.shows(F, x, y, z) > 0.5) { age = Math.min(age, now - F.t); own = Math.min(own, now - F.t); } for (const e of eyes) if (this.shows(e, x, y, z) > 0.5) { age = Math.min(age, Math.max(0, now - e.to)); if (e === eye) by = due < T.eyes2 ? 0.3 : 0.85; } const mine = this.apart && tr.key === this.key && due < T.mine; if (mine) { by = 0; age = own; } // one that I'm up against on my own I have to see for myself
      const e = sub(q.p, pos), d = Math.max(0.5, len(e)); K.push({ tr, e, v: sub(q.v, vel), d, age, u: need(due), by, sig: this.sigma(tr, now), a0: T.fade * Math.sqrt((4 + 0.1 * dist(q.p, PAD)) / 5), both: clamp((own - 0.25) / 0.4, 0, 1) * (T.wBoth + T.wSize * clamp(tr.se[0] / 0.005, 0, 1)), big: mine ? 20 : 8 + 12 * need(due) });
    }
    for (const { x, w } of this.somewhere) for (let i = 0; i < GUESSES; i++) { const o = i * 9; put(x[o], x[o + 1], x[o + 2], x[o + 3], x[o + 4], x[o + 5], w[i] * (half * (x[o + 1] - PAD[1]) < -20 ? T.split : 1)); }
    // the views worth trying: at every one they know, at the likeliest guesses, halfway between two of those, and all around
    const D = [], C = K.map((q) => [q.u * (1 - q.by), add(q.e, q.v, 0.1)]), J = []; for (let i = 0; i < n; i += 7) J.push(i); J.sort((a, b) => L[b + 6] - L[a + 6]); for (const i of J.slice(0, 7)) C.push([L[i + 6], [L[i] + 0.15 * L[i + 3], L[i + 1] + 0.15 * L[i + 4], L[i + 2] + 0.15 * L[i + 5]]]);
    for (const c of C) D.push((c[1] = unit(c[1]))); C.sort((a, b) => b[0] - a[0]); for (let i = 0; i < Math.min(5, C.length); i++) for (let j = 0; j < i; j++) { const c = dot(C[i][1], C[j][1]); if (c > 0.17 && c < 0.995) D.push(unit(add(C[i][1], C[j][1]))); }
    for (const q of LOOKS) D.push(q); D.push(me.dir);
    const A = (a, a0) => (a <= 0 ? 0 : a < a0 ? (a * a * a) / (3 * a0 * a0) : a - (2 / 3) * a0), here = me.dir; let best = null;
    for (const zoom of [1, 1.7, 2.9, 5]) {
      if (zoom > cam.zoom) continue; const k = Math.tan((cam.fov * DEG) / 2) / zoom, fov = (2 * Math.atan(k)) / DEG, f = focal(cam.px, fov), zt = Math.abs(Math.log(me.fov / fov)) / this.spec.zoomRate, t9 = k * 0.94, size = f * SPAN * 0.9;
      for (const dir of D) {
        const tau = Math.max(Math.acos(clamp(dot(dir, here), -1, 1)) / rate, zt), secs = tau + (tau < 0.03 ? 0.05 : T.dwell), ax = G.camAxes(dir), r0 = ax.right[0], r1 = ax.right[1], [u0, u1, u2] = ax.up, [d0, d1, d2] = dir; let gain = 0, back = 0, hold = null, hu = 0;
        for (let i = 0; i < n; i += 7) {
          const x = L[i] + tau * L[i + 3], y = L[i + 1] + tau * L[i + 4], z = L[i + 2] + tau * L[i + 5], c = x * d0 + y * d1 + z * d2; if (c <= 0) continue; const m = c * t9; if (Math.abs(x * r0 + y * r1) > m || Math.abs(x * u0 + y * u1 + z * u2) * G.ASPECT > m) continue; gain += L[i + 6] * spot(size / Math.sqrt(x * x + y * y + z * z));
        }
        for (const q of K) { // in the picture: it's as good as new from then on. Not in it: it gets older until I'm back
          const x = q.e[0] + tau * q.v[0], y = q.e[1] + tau * q.v[1], z = q.e[2] + tau * q.v[2], c = x * d0 + y * d1 + z * d2, d = Math.sqrt(x * x + y * y + z * z) || 1, a = q.age, u = q.u * (1 - q.by); let fit = 0;
          if (c > 0) { const off = Math.max(Math.abs(x * r0 + y * r1), Math.abs(x * u0 + y * u1 + z * u2) * G.ASPECT) / c, sig = (q.sig + 22 * (a + tau) ** 2 + 0.3) / c, px = size / d; fit = clamp(0.5 + (t9 - off) / (3 * sig), 0, 1) * spot(px) * Math.min(1, T.crude + ((1 - T.crude) * px) / q.big); }
          const turn = Math.acos(clamp((x * d0 + y * d1 + z * d2) / d, -1, 1)) / rate, then = a + secs;
          gain += fit * (u * (A(then + T.hold, q.a0) - A(then, q.a0) - A(T.hold, q.a0) - A(a + tau, q.a0) + A(a, q.a0)) + q.u * q.both * secs) - (1 - fit) * u * (A(then + turn, q.a0) - A(a, q.a0)); if (fit < 0.5 && u > 0.12) back = Math.max(back, turn); if (fit > 0.5 && q.u > hu) { hu = q.u; hold = q; }
        }
        const J = gain / (secs + back); if (!best || J > best.J) best = { J, dir, fov, secs, tau, hold };
      }
    }
    const { dir, fov, secs, tau, hold } = best, V = (this.view = { dir, fov, to: now + secs, key: null, x: 0, y: 0 }); this.away = !hold; this.lookAt = V.to;
    if (hold) { const u = unit(add(hold.e, hold.v, tau)), ax = G.camAxes(u), c = dot(dir, u); if (c > 0.2) { V.key = hold.tr.key; V.x = dot(dir, ax.right) / c; V.y = dot(dir, ax.up) / c; } }
    this.follow(now); this.out.push({ kind: 'eye', t: now, to: V.to, pos: pos.slice(), dir: this.look.slice(), fov });
  }
  // keep it where it is in the picture while it moves
  follow(now) {
    const V = this.view, tr = V.key === null ? null : this.tracks.find((x) => x.key === V.key); this.fov = V.fov; if (!tr || this.swarms.has(tr.key)) { this.look = V.dir; return; }
    const u = unit(sub(this.peek(tr, now + 0.01).p, this.nav.p)), ax = G.camAxes(u); this.look = unit([0, 1, 2].map((i) => u[i] + ax.right[i] * V.x + ax.up[i] * V.y));
  }
  frame(dir, fov, p, t) { const ax = G.camAxes(dir); return { t, d: dir, p: p.slice(), r: ax.right, u: ax.up, k: Math.tan((fov * DEG) / 2) * 0.94, f: focal(this.spec.cam.px, fov), blur: 0 }; }
  shows(F, x, y, z) { // would a red at that spot have shown up in this picture?
    const a = x - F.p[0], b = y - F.p[1], e = z - F.p[2], { d, r, u } = F, c = a * d[0] + b * d[1] + e * d[2]; if (c <= 0) return 0; const m = c * F.k; if (Math.abs(a * r[0] + b * r[1]) > m || Math.abs(a * u[0] + b * u[1] + e * u[2]) * G.ASPECT > m) return 0;
    return spot((F.f * SPAN * 0.9) / Math.sqrt(a * a + b * b + e * e) - 0.5 * F.blur);
  }
  // With several of them up: which one do I have to keep my eyes on? Once a red is near somebody always has to watch it, or it turns round and is gone. The most urgent one is
  // watched by whoever is nearer (or whoever minds it), the next one by the other
  minds(now) {
    const N = []; for (const tr of this.tracks) { if (!tr.conf || this.swarms.has(tr.key)) continue; const e = this.peek(tr, now), due = this.due(e.p, e.v); if (due < TUNE.eyes) N.push({ tr, e, due }); } if (!N.length) return null; N.sort((x, y) => x.due - y.due);
    const q = this.pair(now)[1]; if (!q) return N[0]; if (this.apart) return N.find((x) => x.tr.key === this.key) || null; // mine isn't in sight? Then I have to go and look for it. My partner watches the other one
    const d = dist(N[0].e.p, q.p) - dist(N[0].e.p, this.nav.p), me = this.id ? d > 3 : d > -3; return me || N[0].due < TUNE.eyes2 ? N[0] : N[1] || null;
  }
  // What's most worth a look right now? One that has been out of sight for longer than it should, by how soon it could be in, one that got lost, an odd dot, or air where there
  // could be one nobody has found yet. Whatever my partner sees counts as seen, so we don't both stare at the same one. w: the one I have to watch. Then I only look away for
  // as long as I can afford to, there and back
  glance(now, w) {
    if (now < this.lookAt && this.away) return; const { p: pos } = this.nav, T = TUNE, L = [], put = (e, w) => { const d = len(e) || 1; L.push([e[0] / d, e[1] / d, e[2] / d, d, w]); }, half = this.mate && now - this.mate.t < 0.6 ? (this.id ? 1 : -1) : 0;
    let back = null; if (w) { const e = sub(this.peek(w.tr, now + 0.05).p, pos), d = Math.max(0.2, len(e)); back = { d, dir: mul(e, 1 / d), fov: this.zoomFor(w.tr, d, now), secs: clamp(T.rest * w.due, 0.05, 1) - Math.max(0, now - w.tr.lastSeen - 0.13) }; }
    if (!w || now >= this.lookAt) {
      const soon = (p) => clamp((T.hurry * this.top) / Math.max(1, dist(p, PAD) - RING), 0.4, 4); // the sooner something there could be in, the more a look is worth
      // (one that my partner sees all the time is still worth a look now and then: only two cameras together can tell how far off it is)
      for (const tr of this.tracks) {
        const s = this.swarms.get(tr.key); if (s) { const x = s.x; for (let i = 0; i < GUESSES; i += 2) { const o = i * 9, p = [x[o] + x[o + 3] * 0.1, x[o + 1] + x[o + 4] * 0.1, x[o + 2] + x[o + 5] * 0.1]; put(sub(p, pos), s.w[i] * 2 * T.wLost * soon(p)); } continue; }
        const p = this.peek(tr, now + 0.05).p, age = now - tr.lastSeen - 0.1; if (tr.conf) { const due = this.due(p, tr.v); put(sub(p, pos), T.wKnown * Math.min(1.5, Math.max(0, age) / clamp(T.rest * due, 0.1, 0.9)) ** 2 + T.wBoth * clamp((now - tr.own - 0.25) / 0.4, 0, 1) * (due < 5 ? 1 : 0.5)); } else if (!tr.blue && tr.sure > 0.08) put(sub(p, pos), T.wDot * soon(p));
      }
      for (const { x, w } of this.somewhere) for (let i = 0; i < GUESSES; i++) { const o = i * 9, p = [x[o] + x[o + 3] * 0.1, x[o + 1] + x[o + 4] * 0.1, x[o + 2] + x[o + 5] * 0.1]; put(sub(p, pos), w[i] * T.wNew * soon(p) * (half * (p[1] - PAD[1]) < -20 ? T.split : 1)); }
      const g = !w || back.secs > 0.2 ? this.shot(L, false, back) : null; if (g) { this.look = g.dir; this.fov = g.fov; this.lookAt = now + g.time + 0.12; this.away = true; return; } this.lookAt = now + (w ? 0.06 : 0.1); this.away = false; this.wing = w ? this.widen(L, back) : null; }
    if (back) { const k = this.wing; this.away = false; if (k) { const ax = G.camAxes(back.dir), t = Math.tan((k.fov * DEG) / 2); this.look = unit([0, 1, 2].map((i) => back.dir[i] + ax.right[i] * k.x * t + (ax.up[i] * k.y * t) / G.ASPECT)); this.fov = k.fov; } else { this.look = back.dir; this.fov = back.fov; } }
  }
  // I have to keep my eyes on this one. But it doesn't have to be in the middle of the picture: how far can I open up and turn aside, so that the most of everything else is in it too?
  widen(L, back) {
    const cam = this.spec.cam, T = TUNE, ax = G.camAxes(back.dir), d0 = back.d, near = L.filter((q) => q[4] > 0.02 && q[0] * back.dir[0] + q[1] * back.dir[1] + q[2] * back.dir[2] > -0.3).sort((a, b) => b[4] - a[4]), P = [[0, 0]]; let best = null;
    for (const q of near.slice(0, 6)) { const x = q[0] * ax.right[0] + q[1] * ax.right[1], y = q[0] * ax.up[0] + q[1] * ax.up[1] + q[2] * ax.up[2], l = Math.hypot(x, y) || 1; for (const k of [0.4, 0.75]) P.push([(x / l) * k, (y / l) * k]); }
    for (const fov of [back.fov, (back.fov + cam.fov) / 2, cam.fov]) {
      const t = Math.tan((fov * DEG) / 2), f = focal(cam.px, fov), px = (f * SPAN * 0.9) / d0, own = T.wOwn * (px > 20 ? 1 : px > 12 ? 0.85 + (px - 12) / 53 : px > 5 ? 0.5 + ((px - 5) * 0.35) / 7 : Math.max(0, px - 2.5) * 0.2);
      for (const [x, y] of P) {
        const dir = unit([0, 1, 2].map((i) => back.dir[i] + ax.right[i] * x * t + (ax.up[i] * y * t) / G.ASPECT)), ex = G.camAxes(dir), t9 = t * 0.95; let J = own - 0.05 * Math.hypot(x, y); for (const q of near) { const c = q[0] * dir[0] + q[1] * dir[1] + q[2] * dir[2]; if (c < 0.2 || Math.abs(q[0] * ex.right[0] + q[1] * ex.right[1]) > c * t9 || Math.abs(q[0] * ex.up[0] + q[1] * ex.up[1] + q[2] * ex.up[2]) * G.ASPECT > c * t9) continue; J += q[4] * spot((f * SPAN * 0.9) / q[3]); }
        if (!best || J > best.J) best = { J, x, y, fov };
      }
    }
    return best;
  }
  // With nothing to chase, one odd dot is worth a second look, by whoever saw it. The other one goes on searching. Its picture is 0.1 s old by the time it's here and the camera has moved
  // on, so go straight back and zoom in: either it's there again, or it was a bird
  doubleTake(now, pos) {
    let best = null; for (const tr of this.tracks) if (!tr.conf && !tr.blue && tr.sure > 0.08 && now - tr.lastSeen < 0.7 && (tr.hits > TUNE.twice || tr.own > tr.mate) && (!best || tr.sure > best.sure)) best = tr; if (!best || this.tracks.some((tr) => tr.conf && !this.swarms.has(tr.key))) return false;
    const cam = this.spec.cam, tr = best, e = sub(this.peek(tr, now).p, pos), d = Math.max(1, len(e)), u = mul(e, 1 / d), own = tr.own > now - 0.7, off = Math.sqrt(Math.max(0, own ? quad3(tr.C, side(u)[0]) : (tr.C[0] + tr.C[4] + tr.C[8]) / 3)), age = now - tr.t + 0.12, slip = 1.6 * off + 0.8 * this.top * age;
    this.look = u; this.fov = clamp((2 * Math.atan(slip / d / 0.8)) / DEG, Math.max(14, cam.fov / cam.zoom), 50); this.lookAt = now + 0.03; return true;
  }
  // zoom in until the drone is a good size in the picture, but never so far that it could slip out of the frame
  zoomFor(tr, d, now) {
    const cam = this.spec.cam, lo = cam.fov / cam.zoom; if (cam.zoom <= 1) return cam.fov; const age = now - tr.t + 0.12, blind = this.tell ? Math.max(0, now - tr.own - 0.15 - cam.latency / 1000) : 0, slip = 3 * this.sigma(tr, now) + 0.5 * 3 * ENV.acc * 2 * age * age + SPAN + Math.min(0.4 * d, 25 * blind), // going by the teammate's word for a while: look wider, the two maps never quite agree
      need = 2 * Math.atan(slip / d / 0.5) / DEG, px = TUNE.frame + (TUNE.frameFar - TUNE.frame) * clamp((d / ENV.near - 4) / 5, 0, 1), size = (2 * Math.atan((cam.px * SPAN) / (2 * px * d))) / DEG;
    const least = (2 * Math.atan((cam.px * SPAN) / (2 * TUNE.faint * d))) / DEG; return clamp(Math.min(Math.max(need, size), least), lo, cam.fov); // wider than that and it's too small to make out at all
  }
  // the most useful direction and zoom to look right now: where drones it lost could be, where one it never saw
  // could hide, and known ones it's losing track of. `mine` is the one it's hunting: its guesses count extra.
  bestShot(now, mine) {
    const cam = this.spec.cam, { p: pos, v: vel } = this.nav, big = Math.max(...this.odds), list = [], soon = add(pos, vel, 0.35), sight = this.map.sight, put = (e, w, on) => { const d = len(e) || 1; list.push([e[0] / d, e[1] / d, e[2] / d, d, on ? w : w / (1 + (d / (TUNE.nearby * ENV.len)) ** 2)]); };
    for (const s of this.swarms.values()) {
      const x = s.x, own = s === mine, step = own ? 1 : 3;
      for (let i = 0; i < GUESSES; i += step) { const o = i * 9, q = [x[o] + x[o + 3] * 0.1, x[o + 1] + x[o + 4] * 0.1, x[o + 2] + x[o + 5] * 0.1], see = !G.blocked(sight, pos, q); if (see || own) put(sub(q, pos), s.w[i] * step * (own ? 1 : TUNE.other) * (see ? 1 : !G.blocked(sight, soon, add(q, [x[o + 3], x[o + 4], x[o + 5]], 0.25)) ? 0.35 : 0.04), own); }
    }
    const half = this.tell && this.teams && this.mate && now - this.mate.t < 0.6 ? (this.id ? 1 : -1) : 0; // two pairs of eyes: each takes its own half of the sky first
    this.cells.forEach((c, i) => { if (this.odds[i] >= 0.05 * big && !G.blocked(sight, pos, c)) put(sub(c, pos), this.odds[i] * TUNE.other * 0.3 * (half * (c[1] - PAD[1]) < -20 ? TUNE.split : 1)); });
    for (const tr of this.tracks) if (!this.swarms.has(tr.key)) { const q = this.peek(tr, now).p; if (!G.blocked(sight, pos, q)) put(sub(q, pos), (tr.conf ? 0.3 : 0.4) * TUNE.other * Math.min(1, (now - tr.lastSeen) / 0.6)); }
    return this.shot(list, !!mine);
  }
  // list: directions, how far and what each is worth. Which way to look and how far to zoom in to see the most of that soon?
  shot(list, mine, back = null) {
    const cam = this.spec.cam; if (!list.length) return null; const dirs = []; if (!mine) for (const pitch of [-32, 0, 32]) for (let y = 0; y < 10; y++) { const c = Math.cos(pitch * DEG), a = (y * Math.PI) / 5; dirs.push([Math.cos(a) * c, Math.sin(a) * c, Math.sin(pitch * DEG)]); }
    list.sort((a, b) => b[4] - a[4]); for (const q of list.slice(0, 8)) dirs.push([q[0], q[1], q[2]]);
    let best = null; const here = this.self.dir, mid = cam.zoom > 1 ? [1, 1.7, 2.9].filter((z) => z <= cam.zoom) : [1];
    for (const z of mid) {
      const fov = (2 * Math.atan(Math.tan((cam.fov * DEG) / 2) / z)) / DEG, t = Math.tan((fov * DEG) / 2) * 0.95, f = focal(cam.px, fov), zt = Math.abs(Math.log(this.self.fov / fov)) / this.spec.zoomRate;
      for (const dir of dirs) {
        if (back && Math.max(Math.acos(clamp(dot(dir, here), -1, 1)) / this.spec.camRate, zt) + 0.12 + Math.max(Math.acos(clamp(dot(dir, back.dir), -1, 1)) / this.spec.camRate, Math.abs(Math.log(back.fov / fov)) / this.spec.zoomRate) > back.secs) continue; // no time for that
        const ax = G.camAxes(dir); let v = 0;
        for (const q of list) { const c = q[0] * dir[0] + q[1] * dir[1] + q[2] * dir[2]; if (c < 0.3 || Math.abs(q[0] * ax.right[0] + q[1] * ax.right[1]) > c * t || Math.abs(q[0] * ax.up[0] + q[1] * ax.up[1] + q[2] * ax.up[2]) * G.ASPECT > c * t) continue; v += q[4] * spot((f * SPAN * 0.9) / q[3]); }
        const time = Math.max(Math.acos(clamp(dot(dir, here), -1, 1)) / this.spec.camRate, zt), J = v / (time + 0.12); if (!best || J > best.J) best = { J, v, dir, fov, time };
      }
    }
    return best;
  }

  // ---- moving ----
  // Whatever I'd like to do, the ground comes first. Lying on it, rolling over the grass? Then get up before anything else. Sinking so fast that it takes a real effort to stop in time?
  // Then that much of the push has to go up, and the rest gets what's left. It takes a moment to lean the other way, so mind how far down I'll be by then
  keepUp(a) {
    const T = TUNE, { p, v } = this.nav, now = this.self.t; if (!T.rise) return a; if (this.low > 3) this.upTill = now + T.rise; if (now < (this.upTill || -9) && p[2] < 1.6) return [clamp(-2 * v[0], -20, 20), clamp(-2 * v[1], -20, 20), 45];
    if (v[2] > -1) return a; const room = p[2] - 0.6 + v[2] * T.sinkLag, need = room > 0.05 ? (v[2] * v[2]) / (2 * room) : 90; if (need < T.sinkFree) return a;
    const up = Math.min(65, 1.2 * need), most = 80; if (a[2] >= up) return a; const h = Math.hypot(a[0], a[1]), left = Math.sqrt(Math.max(0, most * most - (up + GR) ** 2)), k = Math.min(1, left / (h || 1)); return [a[0] * k, a[1] * k, up];
  }
  steer() {
    const now = this.self.t, { p: pos, v } = this.nav, { speed } = this.spec, kv = 1 / TUNE.tau; if (!this.aim) return mul(v, -2);
    const push = (want) => { const dv = sub(want, v), s = this.shove(v, dv), h = Math.hypot(dv[0], dv[1]), one = dv[2] >= 0 || s.all, kh = Math.min(kv, s.h / Math.max(1e-6, one ? len(dv) : h)), kz = one ? kh : Math.min(kv, s.z / -dv[2]); return [dv[0] * kh, dv[1] * kh, dv[2] * kz]; }, tr = this.mode === 'chase' ? this.target : null;
    let goal = this.aim, vf = null; 
    const lost = tr && this.swarms.get(tr.key);
    if (tr && TUNE.guard && this.tell) return this.guarding(tr, now, lost, push); // (the first Pincer didn't have this yet)
    if (lost) { if (this.teams) { if (now >= this.trapAt) { this.trapAt = now + 1 / 20; this.squeeze = this.trap(tr, now); } this.aim = lost.p; this.roll = null; this.hit = null; this.rollT = 0; return push(this.squeeze); } goal = this.aim = this.hunt(lost) || lost.p; this.roll = null; this.hit = null; this.rollT = 0; } // together they'd rather mind the landing spot than go and look
    else if (tr) { // re-solve the catch with the latest picture
      if (now - this.rollT > 0.024 || this.rollN !== tr.hits) { this.roll = this.rollout(tr, now); this.rollT = now; this.rollN = tr.hits; this.hit = this.intercept(this.roll); }
      goal = this.aim = this.hit.p; vf = this.hit.vf;
    }
    if (lost) { const e = sub(goal, pos); return push(mul(unit(e), speed * (this.pace || 1))); }
    if (vf && this.tell) { const a = this.call(tr, now); if (a) return a; }
    if (vf && this.team && dist(tr.p, pos) > TUNE.grab * ENV.near) { if (now >= this.trapAt) { this.trapAt = now + 1 / 40 - 1e-6; this.squeeze = this.plan ? this.scheme(tr, now) : this.trap(tr, now); } return push(this.squeeze); }
    if (vf && dist(tr.p, pos) < TUNE.stick * ENV.near) { // close: stop thinking about a meeting point, stay on it
      // match the velocity it's about to have and add all the closing speed that's left, straight along the line
      // between them. If that line stops turning, the two must meet
      const e0 = sub(this.roll[0], pos), d0 = len(e0), shut = -dot(sub(tr.v, v), e0) / Math.max(d0, 1e-3), tti = Math.max(0, d0 - 0.5 * ENV.tag) / Math.max(shut, 0.2 * speed), L = clamp(TUNE.tgo * tti, TUNE.leadMin, TUNE.lead);
      const c = this.peek(tr, now + L), me = add(pos, v, L), e = sub(c.p, me), d = len(e);
      const u = mul(e, 1 / Math.max(d, 1e-3)), al = dot(c.v, u), room = al * al + speed * speed - dot(c.v, c.v), most = room > 0 ? Math.sqrt(room) - al : 0;
      const want = add(c.v, u, Math.min(TUNE.ck * d, Math.max(0, most))), l = len(want); if (l > speed) for (let i = 0; i < 3; i++) want[i] *= speed / l;
      const a = push(want); for (let i = 0; i < 3; i++) a[i] += TUNE.ff * c.a[i]; return a;
    }
    if (vf) return push(vf);
    const e = sub(goal, pos), d = len(e) || 1e-6; return push(mul(e, Math.min(0.85 * speed, d * 2, Math.sqrt(1.7 * ENV.brake * d)) / d));
  }
}
