// One quadcopter as a rigid body. Nothing here can set a velocity or a heading directly: the only
// way to move is to spin four motors, which push along the drone's own up. To go sideways it has to
// tilt first, to stop it has to tilt back, and gravity never lets go. No wind, only drag.
//
//   thrust of motor i   = kf * w_i^2                     along the body's up
//   yaw torque          = km * w_i^2                     against the motor's spin
//   acceleration        = (R * thrust + drag) / m + g
//   angular accel       = I^-1 * (torque - w x I w)
//   motor speed         eases toward its target with a lag
export const g = 9.81, SUB = 4; // physics steps per game tick
export const BODY = {
  m: 0.5, // kg
  l: 0.078, // m, motor offset along x and along y (11 cm arms in an X)
  I: [0.0023, 0.0023, 0.004], // kg m^2
  kf: 6e-7, km: 8.4e-9, // N s^2, N m s^2
  lin: 0.12, // drag: N per m/s
};
// motor lag (s), full thrust over weight, steepest tilt (deg), and drag from its shape, N per (m/s)^2
export const DRONE = { lag: 0.04, power: 2.6, tilt: 38, quad: 0.02 };
export const HOVER = Math.sqrt((BODY.m * g) / 4 / BODY.kf); // rad/s
const X = [1, 1, -1, -1], Y = [-1, 1, 1, -1], SPIN = [1, -1, 1, -1]; // front right, front left, back left, back right
const { m: M, l: L, I, kf, km } = BODY, C = km / kf;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Drone {
  constructor(p, yaw, set) {
    this.p = p; this.v = [0, 0, 0]; this.q = [Math.cos(yaw / 2), 0, 0, Math.sin(yaw / 2)]; this.w = [0, 0, 0]; // w: body rates
    this.set = set; this.yaw = yaw; this.motors = [HOVER, HOVER, HOVER, HOVER]; this.f = [0, 0, 0, 0]; this.on = true; this.turtle = false; this.hits = 0; this.thrust = M * g;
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
  get react() { return (1.8 / this.quick) * (1 + Math.max(0, this.set.tilt - 38) / 57.3) + this.set.lag; } // a steeper lean takes longer to undo
  get tilt() { return Math.acos(cl(this.R[8], -1, 1)); }

  // The flight controller, the same cascade real ones run: velocity error -> wanted force -> wanted
  // tilt -> wanted torque -> four motor speeds. It can only ask. The motors and physics() decide.
  control(want, yaw) {
    const { power, tilt } = this.set, v = this.v, R = this.R, w = this.w;
    const wn = this.quick, kv = wn / 3.6, tan = Math.tan((tilt * Math.PI) / 180), sp = Math.hypot(...v), D = BODY.lin + this.set.quad * sp;
    const fz = M * cl(g + kv * (want[2] - v[2]), 0.45 * g, 0.9 * power * g) + D * v[2];
    let fx = M * kv * (want[0] - v[0]) + D * v[0], fy = M * kv * (want[1] - v[1]) + D * v[1];
    const lim = Math.min(fz * tan, Math.sqrt(Math.max(0, (0.92 * power * M * g) ** 2 - fz * fz))), h = Math.hypot(fx, fy); if (h > lim) { fx *= lim / h; fy *= lim / h; }
    const n = Math.hypot(fx, fy, fz), z0 = fx / n, z1 = fy / n, z2 = fz / n, c = Math.cos(yaw), s = Math.sin(yaw);
    let y0 = -z2 * s, y1 = z2 * c, y2 = z0 * s - z1 * c; const k = Math.hypot(y0, y1, y2) || 1; y0 /= k; y1 /= k; y2 /= k; // z cross heading
    const x0 = y1 * z2 - y2 * z1, x1 = y2 * z0 - y0 * z2, x2 = y0 * z1 - y1 * z0;
    // lean error comes from the up axes alone, heading separately: a slow yaw must never bend the lean
    const c0 = [R[0], R[3], R[6]], c1 = [R[1], R[4], R[7]], c2 = [R[2], R[5], R[8]], d = (a, e, f, b) => a * b[0] + e * b[1] + f * b[2];
    let e0 = d(z0, z1, z2, c1), e1 = -d(z0, z1, z2, c0); const el = Math.hypot(e0, e1);
    if (d(z0, z1, z2, c2) < 0) { if (el > 1e-6) { e0 /= el; e1 /= el; } else e0 = 1; } // more than 90 deg out: full effort
    if (this.hits > 0.1 && c2[2] < 0.5) this.turtle = true; else if (c2[2] > 0.94) this.turtle = false;
    if (this.turtle) { // crashed and tipped over: motors spin backwards on one side to flip it upright, like real turtle mode
      for (let i = 0; i < 4; i++) this.f[i] = cl(((0.16 * (-5 * e0 - w[0])) * Y[i] - (0.16 * (-5 * e1 - w[1])) * X[i]) / (4 * L), -0.5 * M * g, 0.5 * M * g);
      return;
    }
    const e2 = Math.atan2(-d(x0, x1, x2, c1), d(x0, x1, x2, c0));
    const wy = Math.min(5, wn * 0.45);
    const t0 = I[0] * (-wn * wn * e0 - 1.8 * wn * w[0]) + w[1] * w[2] * (I[2] - I[1]), t1 = I[1] * (-wn * wn * e1 - 1.8 * wn * w[1]) + w[2] * w[0] * (I[0] - I[2]), t2 = I[2] * (-wy * wy * e2 - 1.8 * wy * w[2]);
    this.mix(Math.max(0, fx * c2[0] + fy * c2[1] + fz * c2[2]), t0, t1, t2);
  }
  // split thrust and torque over the motors, staying inside what they can do: tilt first, then lift, then yaw
  mix(T, tx, ty, tz) {
    const top = (this.set.power * M * g) / 4, lo = 0.04 * top, a = [0, 0, 0, 0]; let mn = Infinity, mx = -Infinity;
    for (let i = 0; i < 4; i++) { a[i] = (tx * Y[i] - ty * X[i]) / (4 * L); mn = Math.min(mn, a[i]); mx = Math.max(mx, a[i]); }
    const s = Math.min(1, (top - lo) / Math.max(1e-9, mx - mn)), base = cl(T / 4, lo - mn * s, top - mx * s);
    let room = Infinity; for (let i = 0; i < 4; i++) { a[i] = base + a[i] * s; room = Math.min(room, a[i] - lo, top - a[i]); }
    const y = cl(tz / (4 * C), -Math.max(0, room), Math.max(0, room));
    for (let i = 0; i < 4; i++) this.f[i] = a[i] - SPIN[i] * y;
  }
  physics(dt) {
    const { p, v, w, q, motors, R } = this, k = 1 - Math.exp(-dt / this.set.lag); let T = 0, tx = 0, ty = 0, tz = 0;
    for (let i = 0; i < 4; i++) {
      const u = this.on ? this.f[i] : 0; motors[i] += (Math.sign(u) * Math.sqrt(Math.abs(u) / kf) - motors[i]) * k;
      const f = kf * motors[i] * Math.abs(motors[i]); T += f; tx += Y[i] * L * f; ty -= X[i] * L * f; tz -= SPIN[i] * C * f;
    }
    this.thrust = T; this.hits = Math.max(0, this.hits - dt * 0.5);
    const D = BODY.lin + this.set.quad * Math.hypot(v[0], v[1], v[2]);
    v[0] += ((R[2] * T - D * v[0]) / M) * dt; v[1] += ((R[5] * T - D * v[1]) / M) * dt; v[2] += ((R[8] * T - D * v[2]) / M - g) * dt;
    const a = w[0], b = w[1], c = w[2];
    w[0] += ((tx - b * c * (I[2] - I[1])) / I[0]) * dt; w[1] += ((ty - c * a * (I[0] - I[2])) / I[1]) * dt; w[2] += ((tz - a * b * (I[1] - I[0])) / I[2]) * dt;
    for (let i = 0; i < 3; i++) p[i] += v[i] * dt;
    const [e, x, y, z] = q, h = dt / 2, n = [e - h * (x * w[0] + y * w[1] + z * w[2]), x + h * (e * w[0] + y * w[2] - z * w[1]), y + h * (e * w[1] - x * w[2] + z * w[0]), z + h * (e * w[2] + x * w[1] - y * w[0])], u = Math.hypot(...n);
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
