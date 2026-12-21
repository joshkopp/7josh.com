// Dot Runner engine. No DOM, so the same code runs the page and the tests.
// Units inside: meters, seconds, radians. Rig specs are in friendlier units (ms, deg).

export const DEG = Math.PI / 180;
export const DT = 0.001; // physics tick, 1 kHz

// The wall sits on the plane z = 0. The camera head is in front of it.
export const WALL = { w: 8, h: 4.5, x0: -3.5, x1: 3.5, y0: 0.6, y1: 3.9 };
export const CAM = { x: 0, y: 1.45, z: 6.2 };
export const CENTER_M = 0.08; // "centered" = optical axis within 8 cm of the dot on the wall
export const TAKE_SECONDS = 60;
export const ZOOM_MIN = 20;
export const ZOOM_MAX = 200;
const PAN_LIM = 120 * DEG;
const TILT_MIN = -35 * DEG;
const TILT_MAX = 55 * DEG;

// fps, sensor width in px, glass-to-detection latency (ms), detection noise (px),
// missed detections (%), motor max rate (deg/s), max accel (deg/s^2), motor lag (ms), gear slop (deg)
export const RIGS = {
  cinema: { label: 'Cinema', fps: 120, res: 3840, latency: 12, noise: 0.4, dropout: 0, maxRate: 220, maxAcc: 1800, tau: 12, slop: 0 },
  phone: { label: 'Phone gimbal', fps: 60, res: 1920, latency: 45, noise: 0.9, dropout: 1, maxRate: 160, maxAcc: 800, tau: 30, slop: 0.05 },
  hobby: { label: 'Webcam + servos', fps: 30, res: 1280, latency: 110, noise: 1.8, dropout: 4, maxRate: 80, maxAcc: 400, tau: 60, slop: 0.6 },
};

export const MODES = {
  you: { label: 'You', line: 'Drag the camera view, or use arrow keys / WASD.' },
  basic: { label: 'Basic', line: 'PID on the pixel error it sees. Simple, but the camera delay fools it.' },
  predictive: { label: 'Predictive', line: 'Kalman filter + motor encoders: works out where the dot is now, not where it was, and leads it.' },
};

const W = (o) => o;
export const DIFFS = {
  chill: { label: 'Chill', speed: 0.6, acc: 0.5, dur: 1.25, w: W({ glide: 4, orbit: 2, hover: 1.5, wander: 3, eight: 2 }) },
  normal: { label: 'Normal', speed: 1, acc: 1, dur: 1, w: W({ glide: 3, dart: 2, orbit: 2, hover: 1, zigzag: 1.5, wander: 2, eight: 1.5 }) },
  chaos: { label: 'Chaos', speed: 1.3, acc: 1.7, dur: 0.7, w: W({ glide: 1.5, dart: 3.5, orbit: 2, hover: 0.5, zigzag: 2.5, wander: 1.5, eight: 1.5 }) },
};

export const BEHAVIORS = {
  hover: 'Hovering', glide: 'Gliding', dart: 'Darting', orbit: 'Circling', zigzag: 'Zigzag', wander: 'Wandering', eight: 'Figure 8',
};

export const PARAMS = {
  kp: { label: 'P', min: 0.2, max: 60, zero: false },
  ki: { label: 'I', min: 0, max: 30, zero: true, seed: 0.5 },
  kd: { label: 'D', min: 0, max: 1.5, zero: true, seed: 0.02 },
  kff: { label: 'Feedforward', min: 0, max: 1.6, zero: true, seed: 0.3 },
  q: { label: 'Agility', min: 1, max: 200000, zero: false },
};

// Filled in from offline auto-tune runs (see the repo notes). Keyed rig -> mode.
export const DEFAULT_GAINS = {
  cinema: {
    basic: { kp: 60, ki: 0, kd: 0.03, kff: 0, q: 400 },
    predictive: { kp: 36, ki: 2, kd: 0.1, kff: 0.53, q: 600 },
  },
  phone: {
    basic: { kp: 22, ki: 30, kd: 0.46, kff: 0, q: 400 },
    predictive: { kp: 17, ki: 0, kd: 0.1, kff: 0.45, q: 440 },
  },
  hobby: {
    basic: { kp: 7.9, ki: 0, kd: 0.74, kff: 0, q: 400 },
    predictive: { kp: 2.3, ki: 0, kd: 0.26, kff: 0.85, q: 970 },
  },
};

export function defaultGains(rig, mode) {
  const r = DEFAULT_GAINS[rig] || DEFAULT_GAINS.cinema;
  return Object.assign({}, r[mode] || r.predictive);
}

// ---------- small helpers ----------
export function mulberry32(a) {
  a = a >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gaussFrom(r) {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const tanHalf = (mm) => 18 / mm; // full-frame equivalent: 36 mm wide sensor
export function hfov(mm) { return 2 * Math.atan(18 / mm); }
export function vfov(mm) { return 2 * Math.atan((18 / mm) * 9 / 16); }

export function bearingTo(x, y, z = 0) {
  const dx = x - CAM.x, dy = y - CAM.y, dz = z - CAM.z;
  return { pan: Math.atan2(dx, -dz), tilt: Math.atan2(dy, Math.hypot(dx, dz)) };
}

// Where the optical axis meets the wall.
export function axisOnWall(pan, tilt, out = {}) {
  out.x = CAM.x + CAM.z * Math.tan(pan);
  out.y = CAM.y + (CAM.z * Math.tan(tilt)) / Math.cos(pan);
  return out;
}

// Project a world point into the camera. Returns normalized frame coords (-1..1 is in frame).
export function projectPoint(pan, tilt, mm, px, py, pz, out = {}) {
  const sp = Math.sin(pan), cp = Math.cos(pan), st = Math.sin(tilt), ct = Math.cos(tilt);
  const dx = px - CAM.x, dy = py - CAM.y, dz = pz - CAM.z;
  const xc = dx * cp + dz * sp;
  const yc = -dx * sp * st + dy * ct + dz * cp * st;
  const zc = dx * sp * ct + dy * st - dz * cp * ct;
  const th = 18 / mm;
  out.zc = zc;
  out.x = zc > 0 ? xc / zc / th : 9;
  out.y = zc > 0 ? yc / zc / (th * 9 / 16) : 9;
  return out;
}

// Turn normalized frame coords back into a world direction (bearing).
export function unproject(pan, tilt, mm, nx, ny, out = {}) {
  const th = 18 / mm;
  const u = nx * th, v = ny * th * 9 / 16; // image plane at f = 1
  const sp = Math.sin(pan), cp = Math.cos(pan), st = Math.sin(tilt), ct = Math.cos(tilt);
  const dx = cp * u - sp * st * v + sp * ct;
  const dy = ct * v + st;
  const dz = sp * u + cp * st * v - cp * ct;
  out.pan = Math.atan2(dx, -dz);
  out.tilt = Math.atan2(dy, Math.hypot(dx, dz));
  return out;
}

// The camera's frame outline on the wall: 4 corners as [x0,y0, x1,y1, ...].
export function frameOnWall(pan, tilt, mm, out = new Float32Array(8)) {
  const th = 18 / mm, tv = th * 9 / 16;
  const sp = Math.sin(pan), cp = Math.cos(pan), st = Math.sin(tilt), ct = Math.cos(tilt);
  const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const u = cs[i][0] * th, v = cs[i][1] * tv;
    const dx = cp * u - sp * st * v + sp * ct;
    const dy = ct * v + st;
    let dz = sp * u + cp * st * v - cp * ct;
    if (dz > -1e-3) dz = -1e-3;
    const s = -CAM.z / dz;
    out[i * 2] = CAM.x + s * dx;
    out[i * 2 + 1] = CAM.y + s * dy;
  }
  return out;
}

// Score out of 100: time centered matters most, then keeping it in frame, then overall error.
export function scoreParts(s) {
  return {
    centered: 60 * s.centered,
    inFrame: 20 * s.inFrame,
    error: 20 * Math.max(0, 1 - s.rms / 0.3),
  };
}
export function scoreRaw(s) {
  const p = scoreParts(s);
  return p.centered + p.inFrame + p.error;
}
export function scoreOf(s) { return Math.round(scoreRaw(s)); }
export function gradeOf(score) {
  return score >= 93 ? 'S' : score >= 85 ? 'A' : score >= 72 ? 'B' : score >= 55 ? 'C' : 'D';
}

// ---------- the dot ----------
export class Dot {
  constructor(seed, diff) {
    this.rng = mulberry32((seed * 2654435761) >>> 0 ^ 0x5bd1e995);
    this.D = DIFFS[diff] || DIFFS.normal;
    this.x = 0; this.y = 2.2; this.vx = 0; this.vy = 0; this.t = 0;
    this.kind = 'hover';
    this.until = 1.4;
    this.p = { ax: 0, ay: 2.2, A: 0.05, f: 0.55, ph: 0, amax: 2 };
  }
  rand(a, b) { return a + (b - a) * this.rng(); }
  point(minDist) {
    let x = 0, y = 2.2;
    for (let i = 0; i < 12; i++) {
      x = this.rand(WALL.x0 + 0.3, WALL.x1 - 0.3);
      y = this.rand(WALL.y0 + 0.25, WALL.y1 - 0.25);
      if (Math.hypot(x - this.x, y - this.y) >= minDist) break;
    }
    return [x, y];
  }
  pick() {
    const w = this.D.w;
    let tot = 0;
    for (const k in w) if (k !== this.kind) tot += w[k];
    let r = this.rng() * tot;
    let last = 'glide';
    for (const k in w) {
      if (k === this.kind) continue;
      last = k;
      r -= w[k];
      if (r <= 0) return k;
    }
    return last;
  }
  next() {
    const D = this.D, S = D.speed, A = D.acc;
    const kind = this.pick();
    this.kind = kind;
    let dur = this.rand(2.4, 5.6) * D.dur;
    let p;
    if (kind === 'glide') {
      const [wx, wy] = this.point(1.4);
      p = { wx, wy, s: this.rand(0.7, 1.4) * S, amax: 2.6 * A };
    } else if (kind === 'dart') {
      const [wx, wy] = this.point(2.3);
      p = { wx, wy, s: this.rand(2.3, 3.4) * S, amax: 9 * A, pause: 0 };
      dur = this.rand(2.6, 4.6) * D.dur;
    } else if (kind === 'orbit') {
      const r = this.rand(0.45, 1.2);
      p = {
        cx: clamp(this.x + this.rand(-0.6, 0.6), WALL.x0 + r + 0.1, WALL.x1 - r - 0.1),
        cy: clamp(this.y + this.rand(-0.4, 0.4), WALL.y0 + r + 0.1, WALL.y1 - r - 0.1),
        r, w: this.rand(1.3, 2.5) * S, dir: this.rng() < 0.5 ? -1 : 1, amax: 7 * A,
      };
    } else if (kind === 'hover') {
      p = { ax: this.x, ay: this.y, A: 0.1, f: this.rand(0.5, 1.1), ph: this.rand(0, 6.28), amax: 3 * A };
      dur = this.rand(0.7, 1.8) * D.dur;
    } else if (kind === 'zigzag') {
      const [wx, wy] = this.point(1.5);
      p = { th: Math.atan2(wy - this.y, wx - this.x), s: 0.9 * S, lat: 1.5 * S, side: 1, flip: this.rand(0.3, 0.6), amax: 8 * A };
    } else if (kind === 'wander') {
      p = { th: this.rand(-Math.PI, Math.PI), k: 0, s: this.rand(0.9, 1.5) * S, amax: 4 * A };
    } else {
      const a = this.rand(0.9, 1.4), b = this.rand(0.55, 0.9);
      p = {
        cx: clamp(this.x, WALL.x0 + a + 0.1, WALL.x1 - a - 0.1),
        cy: clamp(this.y, WALL.y0 + b + 0.1, WALL.y1 - b - 0.1),
        a, b, w: this.rand(0.9, 1.5) * S, ph: 0, amax: 6 * A,
      };
    }
    this.p = p;
    this.until = this.t + dur;
  }
  update(dt) {
    this.t += dt;
    if (this.t >= this.until) this.next();
    const p = this.p, x = this.x, y = this.y;
    let dvx = 0, dvy = 0;
    switch (this.kind) {
      case 'glide': {
        let dx = p.wx - x, dy = p.wy - y, d = Math.hypot(dx, dy);
        if (d < 0.3) { [p.wx, p.wy] = this.point(1.4); dx = p.wx - x; dy = p.wy - y; d = Math.hypot(dx, dy); }
        dvx = (dx / d) * p.s; dvy = (dy / d) * p.s;
        break;
      }
      case 'dart': {
        if (p.pause > 0) { p.pause -= dt; break; }
        let dx = p.wx - x, dy = p.wy - y, d = Math.hypot(dx, dy);
        if (d < 0.2) {
          p.pause = this.rand(0.12, 0.45);
          [p.wx, p.wy] = this.point(2.3);
          break;
        }
        const s = Math.min(p.s, Math.sqrt(2 * p.amax * 0.8 * d));
        dvx = (dx / d) * s; dvy = (dy / d) * s;
        break;
      }
      case 'orbit': {
        const rx = x - p.cx, ry = y - p.cy, d = Math.hypot(rx, ry) || 1e-6;
        const v = p.w * p.r;
        dvx = (p.dir * -ry / d) * v + (rx / d) * 3 * (p.r - d);
        dvy = (p.dir * rx / d) * v + (ry / d) * 3 * (p.r - d);
        break;
      }
      case 'hover': {
        const w = 2 * Math.PI * p.f, ph = w * this.t + p.ph;
        dvx = p.A * w * Math.cos(ph) + 2 * (p.ax - x);
        dvy = -p.A * w * Math.sin(ph * 1.3) + 2 * (p.ay - y);
        break;
      }
      case 'zigzag': {
        p.flip -= dt;
        if (p.flip <= 0) { p.side = -p.side; p.flip = this.rand(0.3, 0.6) / Math.sqrt(this.D.acc); }
        const c = Math.cos(p.th), s = Math.sin(p.th);
        dvx = c * p.s - s * p.side * p.lat;
        dvy = s * p.s + c * p.side * p.lat;
        break;
      }
      case 'wander': {
        p.k += -2 * p.k * dt + 4 * Math.sqrt(dt) * gaussFrom(this.rng);
        p.k = clamp(p.k, -3.2, 3.2);
        p.th += p.k * dt;
        dvx = Math.cos(p.th) * p.s; dvy = Math.sin(p.th) * p.s;
        break;
      }
      default: { // figure 8
        p.ph += p.w * dt;
        const s = Math.sin(p.ph), c = Math.cos(p.ph);
        const tx = p.cx + p.a * s, ty = p.cy + p.b * s * c;
        dvx = p.a * c * p.w + 3 * (tx - x);
        dvy = p.b * Math.cos(2 * p.ph) * p.w + 3 * (ty - y);
      }
    }
    // keep off the edges: push inward when close
    const m = 0.55, vmax = 3.4 * this.D.speed;
    let pen = 0;
    if (x < WALL.x0 + m) { const k = (WALL.x0 + m - x) / m; dvx += k * vmax; pen = Math.max(pen, k); }
    if (x > WALL.x1 - m) { const k = (x - (WALL.x1 - m)) / m; dvx -= k * vmax; pen = Math.max(pen, k); }
    if (y < WALL.y0 + m) { const k = (WALL.y0 + m - y) / m; dvy += k * vmax; pen = Math.max(pen, k); }
    if (y > WALL.y1 - m) { const k = (y - (WALL.y1 - m)) / m; dvy -= k * vmax; pen = Math.max(pen, k); }
    if (pen > 0.45 && (this.kind === 'wander' || this.kind === 'zigzag')) p.th = Math.atan2(dvy, dvx);
    // chase the desired velocity with limited acceleration
    let ax = (dvx - this.vx) / 0.07, ay = (dvy - this.vy) / 0.07;
    const an = Math.hypot(ax, ay), amax = p.amax || 4;
    if (an > amax) { ax *= amax / an; ay *= amax / an; }
    this.vx += ax * dt; this.vy += ay * dt;
    const vn = Math.hypot(this.vx, this.vy), vcap = 4.2 * this.D.speed;
    if (vn > vcap) { this.vx *= vcap / vn; this.vy *= vcap / vn; }
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.x < -3.85) { this.x = -3.85; if (this.vx < 0) this.vx = 0; }
    if (this.x > 3.85) { this.x = 3.85; if (this.vx > 0) this.vx = 0; }
    if (this.y < 0.3) { this.y = 0.3; if (this.vy < 0) this.vy = 0; }
    if (this.y > 4.2) { this.y = 4.2; if (this.vy > 0) this.vy = 0; }
  }
}

// ---------- stats ----------
export class Stats {
  constructor() { this.reset(); }
  reset() {
    this.t = 0; this.sq = 0; this.sum = 0; this.ct = 0; this.it = 0; this.max = 0;
    this.hist = new Float64Array(1200); // 5 mm bins up to 6 m
    this.lostN = 0; this.reacqSum = 0; this.reacqN = 0;
  }
  add(dt, err, inF, cen) {
    this.t += dt;
    this.sq += err * err * dt;
    this.sum += err * dt;
    if (cen) this.ct += dt;
    if (inF) this.it += dt;
    if (err > this.max) this.max = err;
    this.hist[Math.min(1199, (err * 200) | 0)] += dt;
  }
  get rms() { return this.t > 0 ? Math.sqrt(this.sq / this.t) : 0; }
  get mean() { return this.t > 0 ? this.sum / this.t : 0; }
  get centered() { return this.t > 0 ? this.ct / this.t : 0; }
  get inFrame() { return this.t > 0 ? this.it / this.t : 0; }
  pct(q) {
    if (this.t <= 0) return 0;
    let acc = 0;
    const goal = q * this.t;
    for (let i = 0; i < 1200; i++) { acc += this.hist[i]; if (acc >= goal) return (i + 0.5) / 200; }
    return 6;
  }
  summary() {
    return {
      t: this.t, rms: this.rms, mean: this.mean, centered: this.centered, inFrame: this.inFrame,
      max: this.max, p95: this.pct(0.95), lost: this.lostN,
      reacq: this.reacqN ? this.reacqSum / this.reacqN : 0,
    };
  }
}

// ---------- Kalman filter, one axis, constant acceleration ----------
class KF {
  constructor() { this.x = new Float64Array(3); this.P = new Float64Array(9); this.on = false; this.t = 0; }
  init(z, t, R) {
    this.x[0] = z; this.x[1] = 0; this.x[2] = 0;
    const P = this.P; P.fill(0); P[0] = R; P[4] = 1.0; P[8] = 25;
    this.t = t; this.on = true;
  }
  predict(d, q) {
    if (d <= 0) return;
    const x = this.x, P = this.P;
    const d2 = (d * d) / 2;
    x[0] += x[1] * d + x[2] * d2;
    x[1] += x[2] * d;
    // F P F^T
    const F = [1, d, d2, 0, 1, d, 0, 0, 1];
    const T = new Float64Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      let s = 0; for (let k = 0; k < 3; k++) s += F[i * 3 + k] * P[k * 3 + j];
      T[i * 3 + j] = s;
    }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      let s = 0; for (let k = 0; k < 3; k++) s += T[i * 3 + k] * F[j * 3 + k];
      P[i * 3 + j] = s;
    }
    // white jerk noise
    const d3 = d * d * d, d4 = d3 * d, d5 = d4 * d;
    P[0] += q * d5 / 20; P[1] += q * d4 / 8; P[2] += q * d3 / 6;
    P[3] += q * d4 / 8; P[4] += q * d3 / 3; P[5] += q * d * d / 2;
    P[6] += q * d3 / 6; P[7] += q * d * d / 2; P[8] += q * d;
  }
  update(z, R) {
    const x = this.x, P = this.P;
    const S = P[0] + R;
    const k0 = P[0] / S, k1 = P[3] / S, k2 = P[6] / S;
    const y = z - x[0];
    x[0] += k0 * y; x[1] += k1 * y; x[2] += k2 * y;
    const p0 = P[0], p1 = P[1], p2 = P[2];
    P[0] -= k0 * p0; P[1] -= k0 * p1; P[2] -= k0 * p2;
    P[3] -= k1 * p0; P[4] -= k1 * p1; P[5] -= k1 * p2;
    P[6] -= k2 * p0; P[7] -= k2 * p1; P[8] -= k2 * p2;
  }
}

// ---------- the whole simulation ----------
export class Sim {
  constructor(o = {}) {
    this.o = Object.assign({ seed: 1, rig: 'cinema', mode: 'predictive', diff: 'normal', zoom: 85, autoZoom: true }, o);
    this.seed = this.o.seed >>> 0;
    this.setRig(this.o.rigSpec || RIGS[this.o.rig] || RIGS.cinema);
    this.mode = this.o.mode;
    this.gains = Object.assign(defaultGains(this.o.rig, this.mode === 'you' ? 'predictive' : this.mode), this.o.gains || {});
    this.dot = new Dot(this.seed, this.o.diff);
    this.nrng = mulberry32(((this.seed + 0x9e3779b9) * 2246822519) >>> 0);
    const aim = bearingTo(this.dot.x, this.dot.y);
    // motor angle (what the encoder reads) and camera angle (after gear slop)
    this.mp = this.cp = aim.pan; this.mt = this.ct = aim.tilt;
    this.wp = 0; this.wt = 0;
    this.fUser = clamp(this.o.zoom, ZOOM_MIN, ZOOM_MAX);
    this.fmm = this.fUser;
    this.autoZoom = this.o.autoZoom;
    this.zoomOut = false;
    this.t = 0;
    this.frameN = 0;
    this.queue = [];
    this.stats = new Stats();
    // rolling 10 s window at 100 Hz
    this.rErr = new Float32Array(1000); this.rFlag = new Uint8Array(1000); this.rN = 0; this.rHead = 0;
    // chart history, 12 s at 50 Hz
    this.hErr = new Float32Array(600); this.hFlag = new Uint8Array(600); this.hN = 0; this.hHead = 0;
    this.tick = 0;
    this.err = 0; this.inF = true; this.cen = true; this.ex = 0; this.ey = 0;
    this.ivx = 0; this.ivy = 0; this._pu = null; this._pv = 0;
    this.lostT = 0; this.okT = 1; this.wasLost = false; this.lostStart = 0;
    this.manP = this.mp; this.manT = this.mt; this.manRP = 0; this.manRT = 0;
    this._pr = {};
    this.cP = 0; this.cT = 0;
    this.accW = 0.6; // how much of the estimated acceleration to trust when predicting
    this.resetTracker();
  }

  setRig(spec) {
    this.spec = Object.assign({}, spec);
    this.fps = spec.fps;
    this.res = spec.res;
    this.lat = spec.latency / 1000;
    this.noise = spec.noise;
    this.drop = spec.dropout / 100;
    this.maxRate = spec.maxRate * DEG;
    this.maxAcc = spec.maxAcc * DEG;
    this.tau = Math.max(0.002, spec.tau / 1000);
    this.slop = spec.slop * DEG;
    if (this.t !== undefined) this.nextFrameAt = this.t;
  }
  setMode(m) {
    this.mode = m;
    this.manP = this.mp; this.manT = this.mt; this.manRP = 0; this.manRT = 0;
    this.resetTracker();
  }
  setGains(g) { Object.assign(this.gains, g); }
  setZoom(mm) { this.fUser = clamp(mm, ZOOM_MIN, ZOOM_MAX); }

  resetTracker() {
    this.hasHit = false;
    this.lastHitT = -1e9;
    this.ePan = 0; this.eTilt = 0; this.dePan = 0; this.deTilt = 0; this.ePrevT = -1;
    this.iPan = 0; this.iTilt = 0;
    this.kp = new KF(); this.kt = new KF();
    this.lost = false;
    this.belMeas = null;
    this.belTgt = { pan: this.mp, tilt: this.mt, on: false };
  }

  get hfov() { return hfov(this.fmm); }

  // where the tracker thinks the dot is, for the viewfinder overlay
  belief() { return { meas: this.belMeas, tgt: this.belTgt.on ? this.belTgt : null, lost: this.lost }; }

  captureFrame() {
    const pr = projectPoint(this.cp, this.ct, this.fmm, this.dot.x, this.dot.y, 0, this._pr);
    const th = 18 / this.fmm;
    const fpx = this.res / 2 / th;
    const inF = pr.zc > 0 && Math.abs(pr.x) < 0.985 && Math.abs(pr.y) < 0.985;
    const m = { tc: this.t, at: this.t + this.lat, hit: false, nx: 0, ny: 0, mm: this.fmm, ep: this.mp, et: this.mt, fpx };
    const dropRoll = this.nrng();
    if (inF && dropRoll >= this.drop) {
      const blur = Math.hypot(this.ivx, this.ivy) * (0.5 / this.fps);
      const sig = Math.sqrt(this.noise * this.noise + (0.15 * blur) * (0.15 * blur));
      const g1 = gaussFrom(this.nrng), g2 = gaussFrom(this.nrng);
      m.nx = pr.x + (g1 * sig) / (this.res / 2);
      m.ny = pr.y + (g2 * sig) / ((this.res / 2) * 9 / 16);
      m.sig = sig / fpx; // noise as an angle
      m.hit = true;
    }
    this.queue.push(m);
  }

  onMeas(m) {
    if (!m.hit) return;
    const b = unproject(m.ep, m.et, m.mm, m.nx, m.ny, {});
    this.belMeas = { pan: b.pan, tilt: b.tilt, t: m.tc };
    const R = m.sig * m.sig + (this.slop * this.slop) / 12 + 1e-9;
    const gap = m.tc - this.lastHitT;
    this.lastHitT = m.tc;
    this.hasHit = true;
    if (this.mode === 'basic') {
      const ep = b.pan - m.ep, et = b.tilt - m.et;
      if (this.ePrevT >= 0 && gap < 0.3) {
        const d = m.tc - this.ePrevT;
        this.dePan = 0.5 * this.dePan + 0.5 * (ep - this.ePan) / d;
        this.deTilt = 0.5 * this.deTilt + 0.5 * (et - this.eTilt) / d;
      } else { this.dePan = 0; this.deTilt = 0; }
      this.ePan = ep; this.eTilt = et; this.ePrevT = m.tc;
    } else if (this.mode === 'predictive') {
      const q = this.gains.q;
      if (!this.kp.on || gap > 0.5) {
        this.kp.init(b.pan, m.tc, R); this.kt.init(b.tilt, m.tc, R);
      } else {
        this.kp.predict(m.tc - this.kp.t, q); this.kp.t = m.tc; this.kp.update(b.pan, R);
        this.kt.predict(m.tc - this.kt.t, q); this.kt.t = m.tc; this.kt.update(b.tilt, R);
      }
    }
  }

  aim(p, t) { const b = this.belTgt; b.pan = p; b.tilt = t; b.on = true; }

  // velocity command for both axes, rad/s -> this.cP, this.cT
  command(dt) {
    const g = this.gains;
    const lostAfter = this.lat + Math.max(3 / this.fps, 0.06);
    this.lost = !this.hasHit || (this.t - this.lastHitT > lostAfter);
    let cp = 0, ct = 0;
    if (this.mode === 'you') {
      this.manP = clamp(this.manP + this.manRP * dt, -PAN_LIM, PAN_LIM);
      this.manT = clamp(this.manT + this.manRT * dt, TILT_MIN, TILT_MAX);
      cp = 30 * (this.manP - this.mp) + this.manRP;
      ct = 30 * (this.manT - this.mt) + this.manRT;
      this.aim(this.manP, this.manT);
      this.lost = !this.inF;
      this.cP = cp; this.cT = ct; return;
    }
    if (this.mode === 'basic') {
      if (this.lost) { this.iPan = 0; this.iTilt = 0; this.belTgt.on = false; this.cP = 0; this.cT = 0; return; }
      this.iPan = clamp(this.iPan + this.ePan * dt, -0.3, 0.3);
      this.iTilt = clamp(this.iTilt + this.eTilt * dt, -0.3, 0.3);
      cp = g.kp * this.ePan + g.ki * this.iPan + g.kd * this.dePan;
      ct = g.kp * this.eTilt + g.ki * this.iTilt + g.kd * this.deTilt;
      this.aim(this.mp + this.ePan, this.mt + this.eTilt);
      this.cP = cp; this.cT = ct; return;
    }
    // predictive
    if (!this.kp.on) { this.cP = 0; this.cT = 0; return; }
    const coast = 0.35;
    const age = this.t - this.kp.t;
    const h = Math.min(age, coast) + this.tau;
    const xp = this.kp.x, xt = this.kt.x;
    const aw = this.accW;
    const tp = xp[0] + xp[1] * h + aw * xp[2] * h * h / 2;
    const tt = xt[0] + xt[1] * h + aw * xt[2] * h * h / 2;
    let rp = xp[1] + aw * xp[2] * h, rt = xt[1] + aw * xt[2] * h;
    if (age > coast) { rp = 0; rt = 0; }
    const ep = tp - this.mp, et = tt - this.mt;
    if (this.lost) { this.iPan = 0; this.iTilt = 0; } else {
      this.iPan = clamp(this.iPan + ep * dt, -0.3, 0.3);
      this.iTilt = clamp(this.iTilt + et * dt, -0.3, 0.3);
    }
    cp = g.kff * rp + g.kp * ep + g.ki * this.iPan + g.kd * (rp - this.wp);
    ct = g.kff * rt + g.kp * et + g.ki * this.iTilt + g.kd * (rt - this.wt);
    this.aim(tp, tt);
    this.cP = cp; this.cT = ct;
  }


  step() {
    const dt = DT;
    this.t += dt;
    this.tick++;
    this.dot.update(dt);

    // camera frames at a fixed rate, results show up after the latency
    if (this.nextFrameAt === undefined) this.nextFrameAt = 0;
    while (this.t >= this.nextFrameAt) {
      this.captureFrame();
      this.frameN++;
      this.nextFrameAt += 1 / this.fps;
    }
    while (this.queue.length && this.queue[0].at <= this.t + 1e-9) this.onMeas(this.queue.shift());

    this.command(dt);
    // motors: rate-commanded, with a lag, an accel limit and a top speed
    const mr = this.maxRate, ma = this.maxAcc, tau = this.tau;
    let c = clamp(this.cP, -mr, mr);
    this.wp += clamp((c - this.wp) / tau, -ma, ma) * dt;
    this.mp += this.wp * dt;
    if (this.mp < -PAN_LIM) { this.mp = -PAN_LIM; if (this.wp < 0) this.wp = 0; }
    if (this.mp > PAN_LIM) { this.mp = PAN_LIM; if (this.wp > 0) this.wp = 0; }
    c = clamp(this.cT, -mr, mr);
    this.wt += clamp((c - this.wt) / tau, -ma, ma) * dt;
    this.mt += this.wt * dt;
    if (this.mt < TILT_MIN) { this.mt = TILT_MIN; if (this.wt < 0) this.wt = 0; }
    if (this.mt > TILT_MAX) { this.mt = TILT_MAX; if (this.wt > 0) this.wt = 0; }
    // gear slop: the camera only moves once the gears take up the slack
    const hs = this.slop / 2;
    if (this.mp - this.cp > hs) this.cp = this.mp - hs; else if (this.cp - this.mp > hs) this.cp = this.mp + hs;
    if (this.mt - this.ct > hs) this.ct = this.mt - hs; else if (this.ct - this.mt > hs) this.ct = this.mt + hs;

    // zoom: pull wide when the dot is lost, come back once it's steady
    const lostNow = this.mode === 'you' ? !this.inF : this.lost;
    if (lostNow) { this.lostT += dt; this.okT = 0; } else { this.okT += dt; this.lostT = 0; }
    if (this.autoZoom && this.lostT > 0.3) this.zoomOut = true;
    if (this.zoomOut && (this.okT > 0.5 || !this.autoZoom)) this.zoomOut = false;
    const fT = this.zoomOut ? Math.min(this.fUser, 24) : this.fUser;
    if (Math.abs(fT - this.fmm) > 1e-3) {
      const k = Math.log(fT / this.fmm), stp = 1.8 * dt;
      this.fmm *= Math.exp(clamp(k, -stp, stp));
    }

    // lost / reacquired bookkeeping (ignore the first moment before any detection)
    if (this.t > 0.3) {
      if (lostNow && !this.wasLost) { this.stats.lostN++; this.lostStart = this.t; }
      if (!lostNow && this.wasLost) { this.stats.reacqN++; this.stats.reacqSum += this.t - this.lostStart; }
      this.wasLost = lostNow;
    }

    // how good is the shot right now
    const pr = projectPoint(this.cp, this.ct, this.fmm, this.dot.x, this.dot.y, 0, this._pr);
    this.inF = pr.zc > 0 && Math.abs(pr.x) <= 1 && Math.abs(pr.y) <= 1;
    const hx = CAM.x + CAM.z * Math.tan(this.cp);
    const hy = CAM.y + (CAM.z * Math.tan(this.ct)) / Math.cos(this.cp);
    this.ex = hx - this.dot.x; this.ey = hy - this.dot.y;
    this.err = Math.hypot(this.ex, this.ey);
    this.cen = this.err < CENTER_M;
    // image-plane speed of the dot in px/s (for motion blur)
    const u = pr.x * this.res / 2, v = pr.y * this.res / 2 * 9 / 16;
    if (this._pu !== null) {
      this.ivx = 0.9 * this.ivx + 0.1 * ((u - this._pu) / dt);
      this.ivy = 0.9 * this.ivy + 0.1 * ((v - this._pv) / dt);
    }
    this._pu = u; this._pv = v;
    this.stats.add(dt, this.err, this.inF, this.cen);

    if (this.tick % 10 === 0) {
      this.rErr[this.rHead] = this.err;
      this.rFlag[this.rHead] = (this.inF ? 1 : 0) | (this.cen ? 2 : 0);
      this.rHead = (this.rHead + 1) % 1000; if (this.rN < 1000) this.rN++;
    }
    if (this.tick % 20 === 0) {
      this.hErr[this.hHead] = this.err;
      this.hFlag[this.hHead] = (this.inF ? 1 : 0) | (lostNow ? 4 : 0);
      this.hHead = (this.hHead + 1) % 600; if (this.hN < 600) this.hN++;
    }
  }

  advance(seconds) {
    const n = Math.round(seconds / DT);
    for (let i = 0; i < n; i++) this.step();
  }

  // stats over the last 10 seconds
  rolling() {
    const n = this.rN;
    if (!n) return { rms: 0, centered: 1, inFrame: 1, mean: 0 };
    let sq = 0, s = 0, c = 0, f = 0;
    for (let i = 0; i < n; i++) {
      const e = this.rErr[i]; sq += e * e; s += e;
      if (this.rFlag[i] & 1) f++;
      if (this.rFlag[i] & 2) c++;
    }
    return { rms: Math.sqrt(sq / n), mean: s / n, centered: c / n, inFrame: f / n };
  }

  // newest-last chart samples
  history(out) {
    const n = this.hN;
    for (let i = 0; i < n; i++) {
      const j = (this.hHead - n + i + 600) % 600;
      out.err[i] = this.hErr[j]; out.flag[i] = this.hFlag[j];
    }
    return n;
  }
}

// ---------- auto-tune: coordinate search on the score ----------
export function* autotune(base, { seeds, seconds = 15, maxEvals = 56 } = {}) {
  const keys = base.mode === 'predictive' ? ['kp', 'kff', 'kd', 'ki', 'q'] : ['kp', 'kd', 'ki'];
  const sd = seeds || [base.seed, base.seed + 101, base.seed + 202];
  const evalG = (g) => {
    let s = 0;
    for (const seed of sd) {
      const sim = new Sim(Object.assign({}, base, { seed, gains: g }));
      sim.advance(seconds);
      s += scoreRaw(sim.stats);
    }
    return s / sd.length;
  };
  let g = Object.assign({}, base.gains);
  let best = evalG(g);
  const start = best;
  let evals = 1;
  yield { p: evals / maxEvals, best, g, start };
  let step = 1.9;
  while (evals < maxEvals && step > 1.06) {
    let improved = false;
    for (const k of keys) {
      for (const dir of [1, -1]) {
        if (evals >= maxEvals) break;
        const L = PARAMS[k];
        let v = g[k];
        if (L.zero && v < L.seed * 0.5) {
          if (dir < 0) continue;
          v = L.seed;
        } else {
          v = dir > 0 ? v * step : v / step;
          if (L.zero && v < L.seed * 0.5) v = 0;
        }
        v = clamp(v, L.min, L.max);
        if (Math.abs(v - g[k]) < 1e-9) continue;
        const cand = Object.assign({}, g, { [k]: v });
        const s = evalG(cand);
        evals++;
        if (s > best + 0.02) { best = s; g = cand; improved = true; }
        yield { p: Math.min(1, evals / maxEvals), best, g, start };
        if (improved) break;
      }
    }
    if (!improved) step = Math.sqrt(step);
  }
  return { gains: g, score: best, start };
}
