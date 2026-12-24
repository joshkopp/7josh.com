// One quadcopter as a rigid body. Nothing here can set a velocity or a heading directly: the only
// way to move is to spin four motors, which push along the drone's own up. To go sideways it has to
// tilt first, to stop it has to tilt back, and gravity never lets go. No wind, only drag.
//
//   thrust of motor i   = kf * w_i^2 * (1 - 0.36 x - 0.64 x^2)   along the body's up. x = u / (w_i * pitch), u = air speed through the props
//   yaw torque          = km / kf * thrust, and the kick of a motor speeding up   against the motor's spin
//   drag                = along the body's up (its flat side)  0.5 rho CdA u |v|,  across it  0.5 rho CdA' s |v| + rotor * s
//   acceleration        = (R * thrust + drag) / m + g
//   angular accel       = I^-1 * (torque - w x I w)
//   motor speed         eases toward its target with a lag
//
// Where the numbers are from:
//   kf, km, top speed of the motors: a 2207.5 1950KV motor with a T5143S-3 on 6S, on its maker's test stand (33,459 rpm, 1586 g, 41.2 A, 24.6 V)
//     https://www.ligpower.com/product/christmas-edition-2207_5-fpv-motor.html
//   how thrust fades with speed: a three-blade 5 inch prop in a wind tunnel (UIUC propeller database, vol. 2, NR640 15 deg 3b, 9544 rpm). It
//     has nothing left at 1.10 times its own pitch, and that's carried over to this one's pitch
//   mass, inertia, motor lag: about those of the drone in the NeuroBEM paper (0.77 kg, 2.5/2.1/4.3 g m^2, 33 ms)
//   rotor drag: Faessler, Franchi and Scaramuzza measured 0.24 to 0.54 per second on a 610 g racer with 6 inch props
//   CdA: nobody publishes this for a racing quad. 140 cm^2 flat on makes it top out at 57 m/s (205 km/h), about what a slim racer does
export const g = 9.81, SUB = 4, RHO = 1.225; // SUB: physics steps per game tick
export const DROP = 0.85; // upright, the flight controller keeps the props turning, so it never falls harder than this many g
export const BODY = {
  m: 0.7, // kg, with its battery
  l: 0.078, // m, motor offset along x and along y (11 cm arms in an X)
  I: [0.0025, 0.0021, 0.0043], // kg m^2
  kf: 1.267e-6, km: 1.583e-8, spin: 1e-5, // N s^2, N m s^2, and what one prop and motor bell weigh against being spun up, kg m^2
  flat: 0.5 * RHO * 0.014, edge: 0.5 * RHO * 0.008, rotor: 0.23, // drag: N per (m/s)^2 through the props and across them, and N per m/s across them
  lin: 0.1, // the same drag the simple way, for whoever has to work it out quickly: lin + quad * speed, in N per m/s
  cell: 83000, // J it can draw from a 6S 1300 mAh pack before that has to come down (80% of it)
};
// motor lag (s), full thrust over weight standing still, steepest tilt (deg), drag from its shape, N per
// (m/s)^2, and how far the props screw forward through the air per radian until they stop pushing (m)
export const DRONE = { lag: 0.033, power: 9, tilt: 88, flip: true, quad: 0.0065, pitch: 0.0191 };
export const HOVER = Math.sqrt((BODY.m * g) / 4 / BODY.kf); // rad/s
const X = [1, 1, -1, -1], Y = [-1, 1, 1, -1], SPIN = [1, -1, 1, -1]; // front right, front left, back left, back right
const { m: M, l: L, I, kf, km } = BODY, C = km / kf;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);

// Props lose grip as the air rushes through them. c is how fast they'd have to turn just to keep up with it, rad/s.
// Falling back through its own air gives a little extra, up to half as much again.
const push = (w, c) => (w <= 0 ? -kf * w * w : c > 0 ? kf * Math.max(-0.1 * w * w, w * w - 0.36 * w * c - 0.64 * c * c) : kf * Math.min(1.5 * w * w, w * w - 0.36 * w * c));
const spinFor = (f, c) => (f <= 0 ? -Math.sqrt(-f / kf) : c > 0 ? (0.36 * c + Math.sqrt(2.6896 * c * c + (4 * f) / kf)) / 2 : Math.max((0.36 * c + Math.sqrt(0.1296 * c * c + (4 * f) / kf)) / 2, Math.sqrt(f / (1.5 * kf))));
const TESTED = 3504, topSpin = (set) => Math.sqrt((set.power * M * g) / 4 / kf); // rad/s, motors flat out: on the test stand, and this one standing still
const spinAt = (top, u) => (u > 0 ? top + 0.37 * u + (0.12 * u * u * TESTED) / top : top); // the faster the air comes, the less the props hold the motors back (from the motor's voltage, current and resistance)
// share of full thrust that's left with air moving at u m/s through the props: all of the above in one curve, within 0.2%. fade: its two numbers
export const fade = (set) => { const k = TESTED / topSpin(set); return [0.00511 * k, 0.0000823 * k * k]; };
export const grip = (set, u) => { if (u <= 0) return 1; const [a, b] = fade(set); return cl(1 - a * u - b * u * u, 0, 1); };
// what the four motors draw, W. eta: how much of it reaches the props (0.58 to 0.67 on the test stand)
const draw = (w, c) => { let P = 0; for (let i = 0; i < 4; i++) { const a = Math.abs(w[i]); P += km * a * Math.max(0.2 * a * a, a * a - 0.73 * c * c); } return P / 0.64 + 12; }; // 12 W: camera, video link, computer

// The hardest a drone can accelerate toward `dir` (unit) while already moving at v, m/s^2. Any pilot knows
// this about their own drone: thrust has to beat gravity and drag first, and there's less of it at speed.
export function authority(set, v, dir) {
  const full = 0.92 * set.power * g, D = (BODY.lin + set.quad * Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])) / M, x = D * v[0], y = D * v[1], z = D * v[2] + g, b = dir[0] * x + dir[1] * y + dir[2] * z, ww = x * x + y * y + z * z;
  let T = full, a = 0;
  for (let k = 0; k < 3; k++) {
    const q = b * b - ww + T * T; a = q > 0 ? Math.max(0, Math.sqrt(q) - b) : 0;
    const n0 = a * dir[0] + x, n1 = a * dir[1] + y, n2 = a * dir[2] + z, l = Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2) || 1; T = full * grip(set, (v[0] * n0 + v[1] * n1 + v[2] * n2) / l);
  }
  if (set.flip) return a; // free to point its thrust anywhere
  // it can't lean past its limit
  const t2 = Math.tan((set.tilt * Math.PI) / 180) ** 2, A = dir[0] ** 2 + dir[1] ** 2 - t2 * dir[2] ** 2, B = dir[0] * x + dir[1] * y - t2 * dir[2] * z, Q = x * x + y * y - t2 * z * z;
  if (dir[2] < 0) a = Math.min(a, (DROP * g - D * v[2]) / -dir[2]); // gravity is all that pulls it down
  if (A * a * a + 2 * B * a + Q > 0) { const d = B * B - A * Q; if (d >= 0 && Math.abs(A) > 1e-9) { const r = [(-B + Math.sqrt(d)) / A, (-B - Math.sqrt(d)) / A].filter((u) => u >= 0); a = Math.min(a, r.length ? Math.min(...r) : 0); } }
  return a;
}

export class Drone {
  constructor(p, yaw, set) {
    this.p = p; this.v = [0, 0, 0]; this.q = [Math.cos(yaw / 2), 0, 0, Math.sin(yaw / 2)]; this.w = [0, 0, 0]; // w: body rates
    this.set = set; this.yaw = yaw; this.motors = [HOVER, HOVER, HOVER, HOVER]; this.f = [0, 0, 0, 0]; this.on = true; this.turtle = false; this.hits = 0; this.thrust = M * g; this.used = 0; // used: J out of the battery so far
    this.R = new Float64Array(9); this.mat();
  }
  mat() { // body axes in the world, as columns
    const [w, x, y, z] = this.q, R = this.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
    R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
    R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
  }
  // how fast it can swing its tilt around: slower motors force a lazier flight controller
  get quick() { return Math.min(14, 1 / (2.2 * this.set.lag)); }
  get kv() { return this.quick / 3.6; } // how hard it chases a wanted speed, 1/s
  get react() { return (1.8 / this.quick) * (1 + Math.max(0, this.set.tilt - 38) / 57.3) + this.set.lag; } // a steeper lean takes longer to undo
  get inflow() { return this.R[2] * this.v[0] + this.R[5] * this.v[1] + this.R[8] * this.v[2]; } // air speed down through the props, m/s
  // Drag, N, along the way it's going. Its flat side catches more air than its edge, and spinning props get pushed back when air comes across them
  drag() {
    const v = this.v, R = this.R, u = this.inflow, sp = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), k = this.set.quad / DRONE.quad, z = BODY.flat * k * sp, s = BODY.edge * k * sp + (this.on ? BODY.rotor : 0), e = (z - s) * u; // k: how much more or less slim this one is
    return [s * v[0] + e * R[2], s * v[1] + e * R[5], s * v[2] + e * R[8]];
  }
  get left() { return Math.max(0, 1 - this.used / BODY.cell); } // of its battery
  get tilt() { return Math.acos(cl(this.R[8], -1, 1)); }

  // The flight controller, the same cascade real ones run: velocity error -> wanted force -> wanted
  // tilt -> wanted torque -> four motor speeds. It can only ask. The motors and physics() decide.
  control(want, yaw) {
    const { power, tilt } = this.set, v = this.v, R = this.R, w = this.w;
    const wn = this.quick, kv = this.kv, tan = Math.tan((tilt * Math.PI) / 180), [d0, d1, d2] = this.drag(); // its motion sensors feel the drag, so it can lean against it
    const X0 = M * kv * (want[0] - v[0]) + d0, Y0 = M * kv * (want[1] - v[1]) + d1, Z0 = M * cl(g + kv * (want[2] - v[2]), (1 - DROP) * g, 0.9 * power * g) + d2, H0 = Math.sqrt(X0 * X0 + Y0 * Y0);
    // how much thrust is left depends on which way it ends up leaning, so settle that in a couple of rounds
    let fx = X0, fy = Y0, fz = Z0, most = 0.92 * power * M * g;
    // Racing drones may roll past sideways, or right over, to pull themselves down. Not worth it for a gentle descent
    const dive = this.set.flip ? kv * (v[2] - want[2]) / g : 0, low = 0.15 * M * g - (this.set.flip ? Math.max(0, H0 - M * g) + 2 * M * g * Math.max(0, dive - 2.5) : 0), Zd = this.set.flip && low < Z0 ? Math.max(low, M * Math.max(-0.9 * power * g, g - dive * g) + d2) : Z0;
    for (let i = 0; i < 2; i++) {
      fz = Zd < Z0 ? Math.max(Zd, -most) : Math.min(Math.max(Z0, Math.min(H0 / tan, M * g)), most); // holds its height before anything else, but lets a hard turn flatten a dive
      const lim = Math.min(Zd < Z0 ? Infinity : fz * tan, Math.sqrt(Math.max(0, most * most - fz * fz))), s = H0 > lim ? lim / H0 : 1; fx = X0 * s; fy = Y0 * s;
      most = 0.92 * power * M * g * grip(this.set, (v[0] * fx + v[1] * fy + v[2] * fz) / (Math.sqrt(fx * fx + fy * fy + fz * fz) || 1));
    }
    const n = Math.sqrt(fx * fx + fy * fy + fz * fz), z0 = fx / n, z1 = fy / n, z2 = fz / n, c = Math.cos(yaw), s = Math.sin(yaw);
    let y0 = -z2 * s, y1 = z2 * c, y2 = z0 * s - z1 * c; const k = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2) || 1; y0 /= k; y1 /= k; y2 /= k; // z cross heading
    const x0 = y1 * z2 - y2 * z1, x1 = y2 * z0 - y0 * z2, x2 = y0 * z1 - y1 * z0;
    // lean error comes from the up axes alone, heading separately: a slow yaw must never bend the lean
    const c0 = [R[0], R[3], R[6]], c1 = [R[1], R[4], R[7]], c2 = [R[2], R[5], R[8]], d = (a, e, f, b) => a * b[0] + e * b[1] + f * b[2];
    let e0 = d(z0, z1, z2, c1), e1 = -d(z0, z1, z2, c0); const el = Math.sqrt(e0 * e0 + e1 * e1);
    if (d(z0, z1, z2, c2) < 0) { if (el > 1e-6) { e0 /= el; e1 /= el; } else e0 = 1; } // more than 90 deg out: full effort
    if (this.hits > 0.1 && c2[2] < 0.5) this.turtle = true; else if (c2[2] > 0.94) this.turtle = false;
    if (this.turtle) { // crashed and tipped over: motors spin backwards on one side to flip it upright, like real turtle mode. Only then can it lean anywhere again
      let a = c1[2], b = -c0[2]; const l = Math.sqrt(a * a + b * b); if (c2[2] < 0) { a = l > 1e-6 ? a / l : 1; b = l > 1e-6 ? b / l : 0; }
      for (let i = 0; i < 4; i++) this.f[i] = cl(((0.16 * (-5 * a - w[0])) * Y[i] - (0.16 * (-5 * b - w[1])) * X[i]) / (4 * L), -0.5 * M * g, 0.5 * M * g);
      return;
    }
    const e2 = k < 0.25 ? 0 : Math.atan2(-d(x0, x1, x2, c1), d(x0, x1, x2, c0)); // pointing straight along its heading, there's no heading to speak of
    const wy = Math.min(5, wn * 0.45);
    const t0 = I[0] * (-wn * wn * e0 - 1.8 * wn * w[0]) + w[1] * w[2] * (I[2] - I[1]), t1 = I[1] * (-wn * wn * e1 - 1.8 * wn * w[1]) + w[2] * w[0] * (I[0] - I[2]), t2 = I[2] * (-wy * wy * e2 - 1.8 * wy * w[2]);
    this.mix(Math.max(0, fx * c2[0] + fy * c2[1] + fz * c2[2]), t0, t1, t2);
  }
  // split thrust and torque over the motors, staying inside what they can do: tilt first, then lift, then yaw
  mix(T, tx, ty, tz) {
    const all = (this.set.power * M * g) / 4, top = Math.max(0.08 * all, all * grip(this.set, this.inflow)), lo = 0.04 * all, a = [0, 0, 0, 0]; let mn = Infinity, mx = -Infinity;
    for (let i = 0; i < 4; i++) { a[i] = (tx * Y[i] - ty * X[i]) / (4 * L); mn = Math.min(mn, a[i]); mx = Math.max(mx, a[i]); }
    const s = Math.min(1, (top - lo) / Math.max(1e-9, mx - mn)), base = cl(T / 4, lo - mn * s, top - mx * s);
    let room = Infinity; for (let i = 0; i < 4; i++) { a[i] = base + a[i] * s; room = Math.min(room, a[i] - lo, top - a[i]); }
    const y = cl(tz / (4 * C), -Math.max(0, room), Math.max(0, room));
    for (let i = 0; i < 4; i++) this.f[i] = a[i] - SPIN[i] * y;
  }
  physics(dt) {
    const { p, v, w, q, motors, R } = this, k = 1 - Math.exp(-dt / this.set.lag), keep = this.inflow / this.set.pitch, most = spinAt(topSpin(this.set), this.inflow), J = BODY.spin / dt, [d0, d1, d2] = this.drag(); let T = 0, tx = 0, ty = 0, tz = 0;
    for (let i = 0; i < 4; i++) {
      const u = this.on ? this.f[i] : 0, up = ((u === 0 ? 0 : Math.min(most, spinFor(u, keep))) - motors[i]) * k; motors[i] += up;
      const f = push(motors[i], keep); T += f; tx += Y[i] * L * f; ty -= X[i] * L * f; tz -= SPIN[i] * (C * f + J * up);
    }
    this.thrust = T; this.hits = Math.max(0, this.hits - dt * 0.5);
    if (this.on) this.used += draw(motors, keep) * dt;
    v[0] += ((R[2] * T - d0) / M) * dt; v[1] += ((R[5] * T - d1) / M) * dt; v[2] += ((R[8] * T - d2) / M - g) * dt;
    const a = w[0], b = w[1], c = w[2];
    w[0] += ((tx - b * c * (I[2] - I[1])) / I[0]) * dt; w[1] += ((ty - c * a * (I[0] - I[2])) / I[1]) * dt; w[2] += ((tz - a * b * (I[1] - I[0])) / I[2]) * dt;
    for (let i = 0; i < 3; i++) p[i] += v[i] * dt;
    const [e, x, y, z] = q, h = dt / 2, n = [e - h * (x * w[0] + y * w[1] + z * w[2]), x + h * (e * w[0] + y * w[2] - z * w[1]), y + h * (e * w[1] - x * w[2] + z * w[0]), z + h * (e * w[2] + x * w[1] - y * w[0])], u = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2] + n[3] * n[3]);
    for (let i = 0; i < 4; i++) q[i] = n[i] / u;
    this.mat();
  }
  // bump into something fixed with normal n at the edge of the prop guards: loses speed, and scraping spins it
  bump(n, r) {
    const { v, w, R } = this, vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (vn >= 0) return;
    this.hits = Math.min(0.3, this.hits + 1 / 60);
    const j = -1.3 * M * vn, W = [0, 1, 2].map((i) => R[i * 3] * w[0] + R[i * 3 + 1] * w[1] + R[i * 3 + 2] * w[2]), a = n.map((x) => -x * r);
    const s = [v[0] + W[1] * a[2] - W[2] * a[1], v[1] + W[2] * a[0] - W[0] * a[2], v[2] + W[0] * a[1] - W[1] * a[0]], sn = s[0] * n[0] + s[1] * n[1] + s[2] * n[2], t = s.map((x, i) => x - sn * n[i]), l = Math.hypot(...t);
    const J = l > 1e-6 ? Math.min(0.25 * j, l / (1 / M + (r * r) / I[0])) / l : 0, F = t.map((x) => -x * J), Q = [a[1] * F[2] - a[2] * F[1], a[2] * F[0] - a[0] * F[2], a[0] * F[1] - a[1] * F[0]];
    for (let i = 0; i < 3; i++) { v[i] += (n[i] * j + F[i]) / M; w[i] = cl(w[i] + (R[i] * Q[0] + R[3 + i] * Q[1] + R[6 + i] * Q[2]) / I[i], -25, 25); }
  }
}
