// Where to look from: high up, right behind one of ours, or around one that just got caught.
import { PAD, RING, dot, sub, cross, len, dist, unit, clamp, SPAN } from './geom.js';
const ease = (t) => t * t * (3 - 2 * t); export const step = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
export const pace = (d) => 0.34 + 0.8 * step(16, 70, d); // slower the closer they get (the film on the home page)
const turnTo = (a, b, k) => { const w = Math.acos(clamp(dot(a, b), -1, 1)); if (w < 1e-4 || k >= 1) return b.slice(); if (w > 3.05) return turnTo(a, unit(b.map((x, i) => x + [a[1], -a[0], 0.2][i] * 0.2)), k); const s = Math.sin(w), p = Math.sin((1 - k) * w) / s, q = Math.sin(k * w) / s; return unit(a.map((x, i) => x * p + b[i] * q)); };
export const basis = (F, roll = 0) => { const h = Math.hypot(F[0], F[1]) || 1e-6, R = [F[1] / h, -F[0] / h, 0], U = cross(R, F), c = Math.cos(roll), s = Math.sin(roll); return { F, R: R.map((x, i) => x * c - U[i] * s), U: U.map((x, i) => x * c + R[i] * s) }; }; // roll: how far it leans to the right

// ---------------- from above ----------------
// It keeps blue on the left and green on the right, and stays as close as all three of them fit
export class View {
  constructor(fit = 0.8, low = 0.27) { this.fit = fit; this.low = low; this.az = 0; this.pitch = -low; this.turn = this.tip = 0; this.held = -9; this.at = null; this.vel = [0, 0, 0]; this.off = [0, 0, 0]; this.D = 200; this.aim(0, 0); }
  aim(a = this.az + this.turn, p = this.pitch + this.tip) { const c = Math.cos(p); this.F = [c * Math.cos(a), c * Math.sin(a), Math.sin(p)]; this.R = [Math.sin(a), -Math.cos(a), 0]; this.U = cross(this.R, this.F); }
  // the picture is w wide and h high, and box is the part of it that nothing covers
  frame(w, h, box) { this.w = w; this.h = h; this.box = box; this.cx = box[0] + box[2] / 2; this.cy = box[1] + box[3] / 2; this.f = Math.max(box[2], box[3] * 1.1) / 2 / Math.tan(0.47); this.tall = clamp((box[3] / box[2] - 0.8) / 0.6, 0, 1); }
  drag(dx, dy, now) { this.turn -= dx * 0.0055; this.tip = clamp(this.tip - dy * 0.004, -0.9, 0.36); this.held = now; }
  // A, B: the two taggers. red: what they're after, or where the last one was. dt: seconds here, ds: seconds in the sky. more: other points that should fit in
  follow(A, B, red, vel, dt, ds, near = 46, now = 0, more = []) {
    const fresh = !this.at; if (fresh) { this.at = red.slice(); this.vel = vel.slice(); dt = 9; }
    if (now - this.held > 3.5) { const k = Math.exp(-dt / 0.9); this.turn *= k; this.tip *= k; } // let go of it, and it swings back by itself
    // keep up with it, but not so tightly that its dodges stop showing
    const kv = 1 - Math.exp(-ds / 0.5), kp = 1 - Math.exp(-ds / 0.22 - dt / 0.9); for (let i = 0; i < 3; i++) { this.vel[i] += (vel[i] - this.vel[i]) * kv; this.at[i] += this.vel[i] * ds; this.at[i] += (red[i] - this.at[i]) * kp; }
    const dx = B[0] - A[0], dy = B[1] - A[1], h = Math.hypot(dx, dy); // which way is left to right?
    if (h > 5) { let e = Math.atan2(dx, -dy) - 0.6 * this.tall - this.az; e = Math.atan2(Math.sin(e), Math.cos(e)); const m = fresh ? 9 : 1.0 * dt * clamp((h - 5) / 20, 0.15, 1); this.az += clamp(e * (1 - Math.exp(-dt / 0.55)), -m, m); }
    const deep = this.low + 0.16 * this.tall + 0.07 * step(60, 200, this.D), floor = Math.asin(clamp((9 - this.at[2]) / Math.max(20, this.D), -1, 1)); this.pitch += (-Math.max(deep, floor) - this.pitch) * (1 - Math.exp(-dt / 0.8));
    this.aim(); const { F, R, U } = this, q = [A, B, this.at, this.at.map((x, i) => x + this.vel[i] * 0.45), ...more].map((p) => { const e = sub(p, this.at); return [dot(e, R), dot(e, U), dot(e, F)]; }), mid = (i) => (Math.min(...q.map((p) => p[i])) + Math.max(...q.map((p) => p[i]))) / 2, w = [mid(0) * 0.72, mid(1) * 0.72];
    const kc = 1 - Math.exp(-dt / 0.45); for (let i = 0; i < 3; i++) this.off[i] += (R[i] * w[0] + U[i] * w[1] - this.off[i]) * kc;
    const o = [dot(this.off, R), dot(this.off, U)], tx = ((this.box[2] / 2) * this.fit) / this.f, ty = ((this.box[3] / 2) * this.fit) / this.f; let D = near; for (const p of q) D = Math.max(D, Math.abs(p[0] - o[0]) / tx - p[2], Math.abs(p[1] - o[1]) / ty - p[2]);
    this.D += (Math.min(D, 400) - this.D) * (1 - Math.exp(-dt / (D > this.D ? 0.3 : 0.7))); this.eye = this.at.map((x, i) => x + this.off[i] - F[i] * this.D); this.eye[2] = Math.max(4, this.eye[2]);
  }
  see(p) { const e = sub(p, this.eye), z = dot(e, this.F); if (z < 0.3) return null; const k = this.f / z; return [this.cx + dot(e, this.R) * k, this.cy - dot(e, this.U) * k, k, z]; }
}

// ---------------- in the chase ----------------
// Right behind one of ours, always looking past it at what it's after. The drone stays put in the picture and the world swings around
// it, a moment late, so every dodge shows
export class Tail {
  constructor(give = 0.45) { this.L = null; this.give = give; } // give: how far a hard push may shift it in the picture, m
  // me, v: the one it rides behind. it: what that one is after, or null. px: how many pixels wide it should look. turn, tip: where somebody dragged the view to
  follow(me, v, it, dt, ds, f, px, turn = 0, tip = 0) {
    const sp = len(v), want = it && dist(it, me) > 0.4 ? sub(it, me) : sp > 4 ? v : this.L || [1, 0, 0], l = len(want) || 1, z = clamp(want[2] / l, -0.88, 0.88), m = Math.sqrt(1 - z * z) / (Math.hypot(want[0], want[1]) || 1e-6), to = [want[0] * m, want[1] * m, z];
    if (!this.L) { this.L = to; this.was = v.slice(); this.roll = 0; } this.L = turnTo(this.L, to, 1 - Math.exp(-ds / 0.20 - dt / 1.6));
    const k = 1 - Math.exp(-ds / 0.08), pull = v.map((x, i) => (x - this.was[i]) / 0.08); for (let i = 0; i < 3; i++) this.was[i] += (v[i] - this.was[i]) * k; // how hard it's pushing right now
    const a = Math.atan2(this.L[1], this.L[0]) + turn, e = clamp(Math.asin(this.L[2]) + tip, -1.25, 1.25), c = Math.cos(e), B = basis([c * Math.cos(a), c * Math.sin(a), Math.sin(e)]);
    this.roll += (clamp(dot(pull, B.R) / 75, -1, 1) * 0.28 - this.roll) * (1 - Math.exp(-ds / 0.16)); f *= 1 - 0.16 * clamp(sp / 50, 0, 1); // faster looks wider
    const back = (SPAN * f) / px, up = back * 0.36, t = 0.115, eye = me.map((x, i) => x - B.F[i] * back + B.U[i] * up - clamp(pull[i] * 0.0122, -1, 1) * this.give); eye[2] = Math.max(0.7, eye[2]);
    return { eye, F: B.F.map((x, i) => x * Math.cos(t) - B.U[i] * Math.sin(t)), roll: this.roll, f };
  }
}
// ---------------- from the landing spot ----------------
// Like the camera behind a goal: it stands behind the light, a bit to the side so the beam isn't in the way, and looks at red coming in, with
// one of ours on either side. When red goes round, it walks round too, and turns its head as far as it takes to keep all three in the picture
export class Goal {
  constructor() { this.az = null; }
  // red, A, B: where they are. f: how much a picture this size zooms in at most. box: the part of it that nothing covers. turn, tip: where somebody dragged the view to
  follow(red, A, B, dt, f, box, turn = 0, tip = 0) {
    const x = red[0] - PAD[0], y = red[1] - PAD[1], h = Math.hypot(x, y), to = Math.atan2(y, x), fresh = this.az === null; if (fresh) this.az = to;
    else { const e = Math.atan2(Math.sin(to - this.az), Math.cos(to - this.az)), m = 1.5 * dt * step(3, 25, h); this.az += clamp(e * (1 - Math.exp(-dt / 0.5)), -m, m); }
    const a = this.az + turn, u = [Math.cos(a), Math.sin(a)], R = [u[1], -u[0]], eye = [PAD[0] - u[0] * 22 + R[0] * 5, PAD[1] - u[1] * 22 + R[1] * 5, 11];
    const q = [red, A, B, [PAD[0] + u[0] * (RING - 1), PAD[1] + u[1] * (RING - 1), 0]].map((p) => { const e = sub(p, eye), z = e[0] * u[0] + e[1] * u[1], w = e[0] * R[0] + e[1] * R[1]; return [Math.atan2(w, Math.max(1, z)), Math.atan2(e[2], Math.hypot(z, w))]; }), span = (i, lo, hi) => [Math.min(...q.map((p) => p[i])) - lo, Math.max(...q.map((p) => p[i])) + hi], [l, r] = span(0, 0.1, 0.1), [d, t] = span(1, 0.02, 0.09);
    const want = [clamp((l + r) / 2, -0.9, 0.9), (d + t) / 2, Math.min(f, box[2] / 2 / Math.tan(Math.min(1.05, (r - l) / 2)), box[3] / 2 / Math.tan(Math.min(1.05, (t - d) / 2)))]; if (fresh) this.now = want; else this.now = this.now.map((x, i) => x + (want[i] - x) * (1 - Math.exp(-dt / (i === 2 && want[2] > x ? 0.9 : 0.25))));
    const [side, high, F] = this.now, e = clamp(high + tip, -1.2, 1.2), g = a - side, c = Math.cos(e); return { eye, F: [Math.cos(g) * c, Math.sin(g) * c, Math.sin(e)], roll: 0, f: F };
  }
}
// Once round the one that just got caught, from wherever the camera happened to be
export class Orbit {
  start(eye, at) { const e = sub(eye, at); this.d = Math.max(2, len(e)); this.az = Math.atan2(e[1], e[0]); this.el = Math.asin(clamp(e[2] / this.d, -1, 1)); }
  follow(at, dt, f, near) { this.az += 0.5 * dt; this.d += (near - this.d) * (1 - Math.exp(-dt / 0.4)); this.el += (0.2 - this.el) * (1 - Math.exp(-dt / 0.5)); const c = Math.cos(this.el) * this.d, eye = [at[0] + c * Math.cos(this.az), at[1] + c * Math.sin(this.az), Math.max(0.8, at[2] + Math.sin(this.el) * this.d)]; return { eye, F: unit(sub([at[0], at[1], at[2] + 0.5], eye)), roll: 0, f }; }
}
// The one the picture is really taken from. When it changes hands it flies over instead of jumping, and never takes its eyes off the red
export class Shot {
  constructor() { this.cut(); }
  cut() { this.what = this.at = this.now = null; this.u = 1; this.speed = [0, 0, 0]; }
  begin(P) { this.cut(); if (P) { this.what = 'before'; this.now = P; } } // P: where the picture was taken from until now, if it should fly over from there
  // what: whose view this is. P: { eye, F, roll, f }. secs: how long it takes to get there. V: the size of the picture. at: the red, or where one was
  take(what, P, dt, secs, V, at) {
    if (this.u < 1 && this.at && dist(at, this.at) > 12) for (let i = 0; i < 3; i++) this.from.off[i] += this.at[i] - at[i]; this.at = at.slice(); // a new red somewhere else is no reason to jerk its head around
    const spot = (q) => { const d = Math.max(5, dot(sub(at, q.eye), q.F)); return q.eye.map((x, i) => x + q.F[i] * d); }; // what it's looking at
    if (this.what !== null && what !== this.what) { const o = (this.from = { ...this.now, eye: this.now.eye.slice() }); o.off = sub(spot(o), at); this.u = 0; this.secs = secs; const w = sub(P.eye, o.eye); this.side = w[1] * this.speed[0] - w[0] * this.speed[1] < 0 ? -1 : 1; this.bow = 0.5 * Math.min(120, len(w)) * clamp((0.75 - dot(unit(sub(o.eye, at)), unit(sub(P.eye, at)))) / 1.5, 0, 1); } this.what = what; let N = P;
    if (this.u < 1) {
      const o = this.from; this.u = Math.min(1, this.u + dt / this.secs); const k = ease(this.u), slow = Math.exp(-dt / 0.35); for (let i = 0; i < 3; i++) { o.eye[i] += this.speed[i] * dt; this.speed[i] *= slow; }
      // straight there, unless the red is in between. Then it goes around
      const w = sub(P.eye, o.eye), h = Math.hypot(w[0], w[1]) || 1, out = [(w[1] / h) * this.side * 0.9, (-w[0] / h) * this.side * 0.9, 0.42], bow = 4 * k * (1 - k) * this.bow, eye = o.eye.map((x, i) => x + w[i] * k + out[i] * bow); eye[2] = Math.max(1.5, eye[2]);
      const a = at.map((x, i) => x + o.off[i]), b = spot(P), F = unit(a.map((x, i) => x + (b[i] - x) * k - eye[i])), z = clamp(F[2], -0.97, 0.97), m = Math.sqrt(1 - z * z) / (Math.hypot(F[0], F[1]) || 1e-6); N = { eye, F: [F[0] * m, F[1] * m, z], roll: o.roll + (P.roll - o.roll) * k, f: o.f * (P.f / o.f) ** k };
    } else if (this.now && dt > 1e-4) for (let i = 0; i < 3; i++) this.speed[i] = clamp((P.eye[i] - this.now.eye[i]) / dt, -90, 90);
    if (this.now && dt > 0.003) { const a = Math.acos(clamp(dot(this.now.F, N.F), -1, 1)), most = 4.4 * dt; if (a > most) N = { ...N, F: turnTo(this.now.F, N.F, most / a) }; } // whatever happens, it never turns faster than 250 degrees a second
    this.now = N; return Object.assign(Object.create(View.prototype), { eye: N.eye, f: N.f, cx: V.cx, cy: V.cy, w: V.w, h: V.h, box: V.box, ...basis(N.F, N.roll) });
  }
}

// ---------------- through their own cameras ----------------
// what a tagger's own camera sees: from where it was, the way it was pointing. fov: degrees across
export function lens(pos, dir, fov, w, h) {
  const l = Math.hypot(dir[0], dir[1]) || 1e-6, R = [dir[1] / l, -dir[0] / l, 0], V = Object.create(View.prototype); return Object.assign(V, { eye: pos, F: dir, R, U: cross(R, dir), f: w / 2 / Math.tan((fov * Math.PI) / 360), cx: w / 2, cy: h / 2, w, h, box: [0, 0, w, h] });
}
