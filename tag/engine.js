// Tag engine. No DOM, so the page and the tests run the same code.
//
// A chaser never reads where the red dots really are. It only gets what its own camera
// reports: late, noisy, limited to a cone, sometimes missing or wrong. From that it runs
//   1. three Kalman filters per dot (steady / changing speed / turning), blended by how well
//      each one has been explaining the dot (an "interacting multiple model" filter)
//   2. a rollout of the blended motion, off walls and pillars, with growing uncertainty
//   3. an intercept search: the first moment it can be where the dot will be
//   4. a cost for every dot, and with teammates the Hungarian algorithm to split them up
//   5. A* around pillars

export const FIELD = { w: 16, h: 8 };
export const R = 0.22; // every ball, m
export const DT = 1 / 120;
export const MAX_T = 180;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const E_WALL = 0.9; // bounce off walls and pillars
const E_BALL = 0.85; // ball on ball
// rollout: how long a speed change / turn is expected to last, and the pull back to its usual speed (s)
export const TUNE = { ta: 0.44, tw: 0.67, ts: 2.1, q0: 0.42, q1: 4.4, q2: 4, stay: 0.65, aGain: 1.18, wGain: 1.3, qk: 2.4 };

export const ARENAS = {
  pillars: {
    label: 'Pillars',
    obs: [
      { k: 'c', x: 8, y: 4, r: 0.8 },
      { k: 'r', x: 4.4, y: 2.3, w: 1.8, h: 0.6 },
      { k: 'r', x: 11.6, y: 5.7, w: 1.8, h: 0.6 },
      { k: 'r', x: 3.6, y: 6.0, w: 0.6, h: 1.6 },
      { k: 'r', x: 12.4, y: 2.0, w: 0.6, h: 1.6 },
    ],
  },
  open: { label: 'Open', obs: [] },
};

// fov deg, range m, fps, latency ms, noise (x), missed detections %, false detections per second
export const CAMS = {
  good: { label: 'Good', fov: 110, range: 9, fps: 60, latency: 50, noise: 0.5, miss: 2, ghosts: 0.1 },
  normal: { label: 'Normal', fov: 90, range: 7, fps: 40, latency: 100, noise: 1, miss: 7, ghosts: 0.5 },
  cheap: { label: 'Cheap', fov: 60, range: 4.5, fps: 15, latency: 220, noise: 3, miss: 15, ghosts: 1.2 },
};

// ---------------- helpers ----------------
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
function gauss(r) {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r());
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export function wrap(a) {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
}

// ---------------- geometry ----------------
export function prepObs(list) {
  return list.map((o) => (o.k === 'c'
    ? { k: 'c', x: o.x, y: o.y, r: o.r }
    : { k: 'r', x: o.x, y: o.y, w: o.w, h: o.h, x0: o.x - o.w / 2, y0: o.y - o.h / 2, x1: o.x + o.w / 2, y1: o.y + o.h / 2 }));
}
function segRect(ax, ay, bx, by, x0, y0, x1, y1) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  const ps = [-dx, dx, -dy, dy], qs = [ax - x0, x1 - ax, ay - y0, y1 - ay];
  for (let i = 0; i < 4; i++) {
    const p = ps[i], q = qs[i];
    if (p === 0) { if (q < 0) return false; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
function segCircle(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
  let t = L2 > 0 ? ((cx - ax) * dx + (cy - ay) * dy) / L2 : 0;
  t = clamp(t, 0, 1);
  const px = ax + t * dx - cx, py = ay + t * dy - cy;
  return px * px + py * py <= r * r;
}
export function lineBlocked(obs, ax, ay, bx, by, pad = 0) {
  for (const o of obs) {
    if (o.k === 'c') { if (segCircle(ax, ay, bx, by, o.x, o.y, o.r + pad)) return true; } else if (segRect(ax, ay, bx, by, o.x0 - pad, o.y0 - pad, o.x1 + pad, o.y1 + pad)) return true;
  }
  return false;
}
// keep a ball (or a predicted ball) inside the field and out of pillars; true if it bounced
function bounce(p, obs, e) {
  let hit = false;
  if (p.x < R) { p.x = R; if (p.vx < 0) { p.vx = -p.vx * e; hit = true; } }
  if (p.x > FIELD.w - R) { p.x = FIELD.w - R; if (p.vx > 0) { p.vx = -p.vx * e; hit = true; } }
  if (p.y < R) { p.y = R; if (p.vy < 0) { p.vy = -p.vy * e; hit = true; } }
  if (p.y > FIELD.h - R) { p.y = FIELD.h - R; if (p.vy > 0) { p.vy = -p.vy * e; hit = true; } }
  for (const o of obs) {
    let nx, ny;
    if (o.k === 'c') {
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy), m = o.r + R;
      if (d >= m) continue;
      if (d < 1e-9) { nx = 1; ny = 0; } else { nx = dx / d; ny = dy / d; }
      p.x = o.x + nx * m; p.y = o.y + ny * m;
    } else {
      const cx = clamp(p.x, o.x0, o.x1), cy = clamp(p.y, o.y0, o.y1);
      const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
      if (d >= R) continue;
      if (d < 1e-9) {
        const l = p.x - o.x0, rr = o.x1 - p.x, b = p.y - o.y0, t = o.y1 - p.y, m = Math.min(l, rr, b, t);
        if (m === l) { nx = -1; ny = 0; p.x = o.x0 - R; } else if (m === rr) { nx = 1; ny = 0; p.x = o.x1 + R; } else if (m === b) { nx = 0; ny = -1; p.y = o.y0 - R; } else { nx = 0; ny = 1; p.y = o.y1 + R; }
      } else { nx = dx / d; ny = dy / d; p.x = cx + nx * R; p.y = cy + ny * R; }
    }
    const vn = p.vx * nx + p.vy * ny;
    if (vn < 0) { p.vx -= (1 + e) * vn * nx; p.vy -= (1 + e) * vn * ny; hit = true; }
  }
  return hit;
}
function freeSpot(obs, x, y, pad) {
  if (x < pad || y < pad || x > FIELD.w - pad || y > FIELD.h - pad) return false;
  for (const o of obs) {
    if (o.k === 'c') { if (Math.hypot(x - o.x, y - o.y) < o.r + pad) return false; } else if (x > o.x0 - pad && x < o.x1 + pad && y > o.y0 - pad && y < o.y1 + pad) return false;
  }
  return true;
}

// ---------------- path planning (A* on a 25 cm grid) ----------------
export const GS = 0.25;
export const GW = Math.round(FIELD.w / GS), GH = Math.round(FIELD.h / GS);
function buildGrid(obs, pad) {
  const g = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = (i + 0.5) * GS, y = (j + 0.5) * GS;
    g[j * GW + i] = freeSpot(obs, x, y, pad) ? 0 : 1;
  }
  return g;
}
const AS = { g: new Float32Array(GW * GH), f: new Float32Array(GW * GH), from: new Int32Array(GW * GH), stamp: new Uint32Array(GW * GH), closed: new Uint32Array(GW * GH), heap: new Int32Array(GW * GH * 8), gen: 0 };
function cellOf(x, y) { return [clamp(Math.floor(x / GS), 0, GW - 1), clamp(Math.floor(y / GS), 0, GH - 1)]; }
function nearestFree(grid, i, j) {
  if (!grid[j * GW + i]) return [i, j];
  for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    const a = i + di, b = j + dj;
    if (a >= 0 && b >= 0 && a < GW && b < GH && !grid[b * GW + a]) return [a, b];
  }
  return [i, j];
}
export function astar(grid, sx, sy, tx, ty) {
  let [si, sj] = cellOf(sx, sy), [ti, tj] = cellOf(tx, ty);
  [si, sj] = nearestFree(grid, si, sj); [ti, tj] = nearestFree(grid, ti, tj);
  const s = sj * GW + si, goal = tj * GW + ti;
  const gen = ++AS.gen;
  const { g, f, from, stamp, closed, heap } = AS;
  let hn = 0;
  const h = (k) => { const dx = Math.abs((k % GW) - ti), dy = Math.abs(((k / GW) | 0) - tj); return (dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy)) * GS; };
  const push = (k) => { let i = hn++; heap[i] = k; while (i > 0) { const p = (i - 1) >> 1; if (f[heap[p]] <= f[k]) break; heap[i] = heap[p]; i = p; } heap[i] = k; };
  const pop = () => {
    const top = heap[0], last = heap[--hn];
    let i = 0;
    for (;;) {
      const l = 2 * i + 1; if (l >= hn) break;
      const r = l + 1, c = r < hn && f[heap[r]] < f[heap[l]] ? r : l;
      if (f[heap[c]] >= f[last]) break;
      heap[i] = heap[c]; i = c;
    }
    heap[i] = last;
    return top;
  };
  stamp[s] = gen; g[s] = 0; f[s] = h(s); from[s] = -1; push(s);
  let found = false, iter = 0;
  while (hn > 0 && iter++ < 6000) {
    const k = pop();
    if (closed[k] === gen) continue;
    closed[k] = gen;
    if (k === goal) { found = true; break; }
    const ki = k % GW, kj = (k / GW) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const a = ki + di, b = kj + dj;
      if (a < 0 || b < 0 || a >= GW || b >= GH) continue;
      const n = b * GW + a;
      if (grid[n] || closed[n] === gen) continue;
      if (di && dj && (grid[kj * GW + a] || grid[b * GW + ki])) continue; // no corner cutting
      const ng = g[k] + (di && dj ? Math.SQRT2 : 1) * GS;
      if (stamp[n] !== gen || ng < g[n]) { stamp[n] = gen; g[n] = ng; f[n] = ng + h(n); from[n] = k; if (hn < heap.length - 1) push(n); }
    }
  }
  if (!found) return null;
  const pts = [];
  for (let k = goal; k !== -1; k = from[k]) pts.push([((k % GW) + 0.5) * GS, (((k / GW) | 0) + 0.5) * GS]);
  pts.reverse();
  pts[pts.length - 1] = [tx, ty];
  return pts;
}

// time to cover distance d starting at speed v0 toward it (can be negative), accel a, top speed vm
function travelTime(d, v0, a, vm) {
  v0 = clamp(v0, -vm, vm);
  if (v0 < 0) { const tb = -v0 / a, db = (v0 * v0) / (2 * a); return tb + travelTime(d + db, 0, a, vm); }
  const t1 = (vm - v0) / a, d1 = (vm * vm - v0 * v0) / (2 * a);
  if (d1 >= d) return (-v0 + Math.sqrt(v0 * v0 + 2 * a * d)) / a;
  return t1 + (d - d1) / vm;
}

// ---------------- balls ----------------
class Ball {
  constructor(id, x, y, kind) {
    this.id = id; this.x = x; this.y = y; this.vx = 0; this.vy = 0;
    this.kind = kind; // red | chaser | out
    // runner motion: heading, turn rate and its goal, speed and the curve it is following
    this.th = 0; this.om = 0; this.omT = 0; this.turnT = 0;
    this.s = 1; this.sa = 1; this.sb = 1; this.st = 0; this.sT = 1; this.ease = 0;
    this.cam = 0; this.camDes = 0; this.dvx = 0; this.dvy = 0; this.spin = 0;
    this.brain = null; this.tagT = null; this.tags = 0;
    this.hist = new Float32Array(64); this.hi = 0;
  }
}
// the shapes a red dot's speed can follow from one value to the next (none of them a straight line)
export const EASES = [
  (u) => u * u * (3 - 2 * u), // smooth
  (u) => u * u * u, // creeps, then bursts
  (u) => 1 - Math.pow(1 - u, 4), // snaps, then settles
  (u) => u + 0.35 * Math.sin(u * TAU * 1.5) * (1 - u), // surges on the way
];

// ---------------- three Kalman filters in one (IMM) ----------------
// each model keeps [position, velocity, acceleration] and a 3x3 covariance for x and for y
export const MODELS = ['steady', 'speed', 'turn'];
const F9 = new Float64Array(9), T9 = new Float64Array(9);
function propagate(X, P, F, dt, q) {
  const [p, v, a] = X;
  X[0] = F[0] * p + F[1] * v + F[2] * a; X[1] = F[3] * p + F[4] * v + F[5] * a; X[2] = F[6] * p + F[7] * v + F[8] * a;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) T9[i * 3 + j] = F[i * 3] * P[j] + F[i * 3 + 1] * P[3 + j] + F[i * 3 + 2] * P[6 + j];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = T9[i * 3] * F[j * 3] + T9[i * 3 + 1] * F[j * 3 + 1] + T9[i * 3 + 2] * F[j * 3 + 2];
  const d2 = dt * dt, d3 = d2 * dt;
  P[0] += (q[0] * d3) / 3; P[1] += (q[0] * d2) / 2; P[3] += (q[0] * d2) / 2; P[4] += q[0] * dt; P[8] += q[1] * dt;
}
function correct(X, P, z, Rm) {
  const S = P[0] + Rm, k0 = P[0] / S, k1 = P[3] / S, k2 = P[6] / S, y = z - X[0];
  X[0] += k0 * y; X[1] += k1 * y; X[2] += k2 * y;
  const a = P[0], b = P[1], c = P[2];
  P[0] -= k0 * a; P[1] -= k0 * b; P[2] -= k0 * c;
  P[3] -= k1 * a; P[4] -= k1 * b; P[5] -= k1 * c;
  P[6] -= k2 * a; P[7] -= k2 * b; P[8] -= k2 * c;
  return [y, S, k0];
}
const diag = (a, b, c) => Float64Array.of(a, 0, 0, 0, b, 0, 0, 0, c);
const newModels = (x, y, vx, vy, p, v, a) => MODELS.map(() => ({ X: [x, vx, 0], Y: [y, vy, 0], P: diag(p, v, a), Q: diag(p, v, a) }));
function cloneTrack(tr) {
  return Object.assign({}, tr, { mu: tr.mu.slice(), m: tr.m.map((m) => ({ X: m.X.slice(), Y: m.Y.slice(), P: m.P.slice(), Q: m.Q.slice() })) });
}
// blend the three models into one best estimate
function blend(tr) {
  let x = 0, y = 0, vx = 0, vy = 0, ax = 0, ay = 0;
  tr.m.forEach((m, i) => { const w = tr.mu[i]; x += w * m.X[0]; vx += w * m.X[1]; ax += w * m.X[2]; y += w * m.Y[0]; vy += w * m.Y[1]; ay += w * m.Y[2]; });
  let pxx = 0, pyy = 0, pvv = 0, pww = 0, pxv = 0, pyv = 0;
  tr.m.forEach((m, i) => {
    const w = tr.mu[i], dx = m.X[0] - x, dy = m.Y[0] - y, dv = m.X[1] - vx, dw = m.Y[1] - vy;
    pxx += w * (m.P[0] + dx * dx); pyy += w * (m.Q[0] + dy * dy);
    pvv += w * (m.P[4] + dv * dv); pww += w * (m.Q[4] + dw * dw);
    pxv += w * (m.P[1] + dx * dv); pyv += w * (m.Q[1] + dy * dw);
  });
  Object.assign(tr, { x, y, vx, vy, pxx, pyy, pvv, pww, pxv, pyv });
  const s2 = vx * vx + vy * vy, sp = Math.sqrt(s2);
  tr.sp = sp;
  tr.acc = sp > 0.15 ? clamp((ax * vx + ay * vy) / sp, -6, 6) : 0; // along its heading
  tr.om = sp > 0.35 ? clamp((vx * ay - vy * ax) / s2, -4, 4) : 0; // turn rate
}
function inflate(tr, p, v) {
  for (const m of tr.m) { m.P[0] += p; m.Q[0] += p; m.P[4] += v; m.Q[4] += v; }
  tr.pxx += p; tr.pyy += p; tr.pvv += v; tr.pww += v;
}

// Hungarian algorithm: cheapest way to give every row its own column (rows <= columns)
export function hungarian(C) {
  const n = C.length, m = C[0].length;
  const u = new Float64Array(n + 1), v = new Float64Array(m + 1), p = new Int32Array(m + 1), way = new Int32Array(m + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Float64Array(m + 1).fill(Infinity), used = new Uint8Array(m + 1);
    do {
      used[j0] = 1;
      const i0 = p[j0];
      let d = Infinity, j1 = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const c = C[i0 - 1][j - 1] - u[i0] - v[j];
        if (c < minv[j]) { minv[j] = c; way[j] = j0; }
        if (minv[j] < d) { d = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else minv[j] -= d;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const out = new Array(n).fill(-1);
  for (let j = 1; j <= m; j++) if (p[j]) out[p[j] - 1] = j - 1;
  return out;
}

// ---------------- the chaser's brain ----------------
const SX = 8, SY = 4; // 2 m patches it remembers looking at
export const ROLL_DT = 0.05;
export class Brain {
  constructor(sim, ball, seed) {
    this.sim = sim; this.b = ball;
    this.rng = mulberry32(seed);
    this.tracks = []; this.nid = 1;
    this.frames = []; this.inbox = [];
    this.nextCap = sim.t + this.rng() / sim.cam.fps;
    this.thinkAt = 0; this.planAt = 0; this.radioAt = sim.t + 0.2 * this.rng();
    this.seen = new Float32Array(SX * SY).fill(-1e3);
    this.target = null; this.aim = null; this.path = null; this.planFor = null;
    this.eta = 0; this.mode = 'search'; this.say = 'Searching';
    this.bids = new Map(); // teammate id -> what it told us
    this.last = null; this.roll = null;
    this.scores = []; this.need = null; this.plan = null; // kept so the page can show the working
    this.justTagged = []; // [x, y, t]: old frames of these show a dot that's already been tagged
    this.glanceUntil = 0; this.nextGlance = 0; this.glanceDir = 0; this.glances = 0;
  }

  // ---- seeing ----
  capture() {
    const s = this.sim, b = this.b, cam = s.cam, rng = this.rng;
    const half = (cam.fov * DEG) / 2;
    const dets = [];
    for (const o of s.balls) {
      if (o === b || o.kind === 'out') continue;
      const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy);
      if (d > cam.range || d < 1e-6) continue;
      const ang = Math.atan2(dy, dx);
      if (Math.abs(wrap(ang - b.cam)) > half) continue;
      if (lineBlocked(s.obs, b.x, b.y, o.x, o.y, 0)) continue;
      let hidden = false;
      for (const p of s.balls) {
        if (p === b || p === o || p.kind === 'out') continue;
        const px = p.x - b.x, py = p.y - b.y, along = (px * dx + py * dy) / d;
        if (along <= 0 || along >= d - R) continue;
        if (Math.abs(px * dy - py * dx) / d < R * 0.9) { hidden = true; break; }
      }
      if (hidden) continue;
      const far = d / cam.range;
      if (rng() < (cam.miss / 100) * (1 + 1.5 * far * far)) continue;
      const sr = cam.noise * (0.003 + 0.003 * d), sb = cam.noise * 0.12 * DEG;
      const rr = d + gauss(rng) * sr, aa = ang + gauss(rng) * sb;
      dets.push({ x: b.x + rr * Math.cos(aa), y: b.y + rr * Math.sin(aa), c: o.kind === 'red' ? 1 : 0, who: o.id });
    }
    // false detections: glare, a red shirt at the edge, a reflection
    if (rng() < cam.ghosts / cam.fps) {
      const d = 0.8 + rng() * (cam.range - 0.8), aa = b.cam + (rng() * 2 - 1) * half;
      const gx = b.x + d * Math.cos(aa), gy = b.y + d * Math.sin(aa);
      if (gx > 0 && gy > 0 && gx < FIELD.w && gy < FIELD.h) { dets.push({ x: gx, y: gy, c: 1, who: -1 }); s.stats.ghosts++; }
    }
    this.frames.push({ t: s.t, at: s.t + cam.latency / 1000, x: b.x, y: b.y, cam: b.cam, fov: cam.fov, range: cam.range, dets });
  }

  // measurement variance for a detection at distance d (isotropic approximation)
  measVar(d) {
    const cam = this.sim.cam;
    const sr = cam.noise * (0.003 + 0.003 * d), sb = cam.noise * 0.12 * DEG * d;
    return sr * sr + sb * sb + 0.0001;
  }

  // ---- tracking ----
  // move a track's filters forward to time t1 (no new measurement)
  predictTo(tr, t1) {
    const dt = t1 - tr.t;
    if (dt <= 0) return;
    const T = TUNE, imm = this.sim.algo === 'imm';
    if (imm) this.mix(tr, dt);
    for (let i = 0; i < 3; i++) {
      const m = tr.m[i];
      let q;
      F9.fill(0); F9[0] = F9[4] = 1; F9[1] = dt;
      if (i === 0) { q = [imm ? T.q0 : T.qk, 0.05]; } else if (i === 1) {
        const k = Math.exp(-dt / 0.6);
        F9[2] = (dt * dt) / 2; F9[5] = dt; F9[8] = k; q = [0.05, T.q1];
      } else {
        const w = tr.om, th = w * dt;
        if (Math.abs(w) < 0.05) { F9[2] = (dt * dt) / 2; F9[5] = dt; F9[8] = 1; } else {
          const s = Math.sin(th), c = Math.cos(th);
          F9[1] = s / w; F9[2] = (1 - c) / (w * w); F9[4] = c; F9[5] = s / w; F9[7] = -w * s; F9[8] = c;
        }
        q = [0.05, T.q2];
      }
      propagate(m.X, m.P, F9, dt, q); propagate(m.Y, m.Q, F9, dt, q);
      const p = { x: m.X[0], y: m.Y[0], vx: m.X[1], vy: m.Y[1] };
      if (bounce(p, this.sim.obs, E_WALL)) { m.X[1] = p.vx; m.Y[1] = p.vy; m.X[2] = 0; m.Y[2] = 0; }
      m.X[0] = p.x; m.Y[0] = p.y;
      if (!imm) break;
    }
    blend(tr);
    tr.t = t1;
  }
  // the models share what they learned, weighted by the chance the dot switched between them
  mix(tr, dt) {
    const stay = Math.exp(-dt / TUNE.stay), go = (1 - stay) / 2, mu = tr.mu, out = [], c = [0, 0, 0];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c[j] += (i === j ? stay : go) * mu[i];
    for (let j = 0; j < 3; j++) {
      const w = [0, 1, 2].map((i) => ((i === j ? stay : go) * mu[i]) / c[j]);
      const n = { X: [0, 0, 0], Y: [0, 0, 0], P: new Float64Array(9), Q: new Float64Array(9) };
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { n.X[k] += w[i] * tr.m[i].X[k]; n.Y[k] += w[i] * tr.m[i].Y[k]; }
      for (let i = 0; i < 3; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
        const m = tr.m[i], k = a * 3 + b;
        n.P[k] += w[i] * (m.P[k] + (m.X[a] - n.X[a]) * (m.X[b] - n.X[b]));
        n.Q[k] += w[i] * (m.Q[k] + (m.Y[a] - n.Y[a]) * (m.Y[b] - n.Y[b]));
      }
      out.push(n);
    }
    // keep each model to its own idea: 0 never accelerates, 1 only pushes along the heading, 2 only across it
    for (let j = 0; j < 3; j++) {
      const n = out[j], vx = n.X[1], vy = n.Y[1], s2 = vx * vx + vy * vy;
      if (j === 0) { n.X[2] = n.Y[2] = 0; continue; }
      if (s2 < 0.09) continue;
      const al = (n.X[2] * vx + n.Y[2] * vy) / s2, ac = (vx * n.Y[2] - vy * n.X[2]) / s2;
      if (j === 1) { n.X[2] = al * vx; n.Y[2] = al * vy; } else { n.X[2] = -ac * vy; n.Y[2] = ac * vx; }
    }
    tr.m = out; tr.mu = c;
  }
  // where a track is headed: step the blended motion forward from its last filter time
  flow(c, secs, out) {
    const T = TUNE, imm = this.sim.algo === 'imm';
    let left = secs, k = 1, inOut = out ? ROLL_DT : 0;
    while (left > 1e-9) {
      const h = out ? ROLL_DT : Math.min(ROLL_DT, left);
      if (imm) {
        let sp = Math.hypot(c.vx, c.vy);
        const a = c.acc * T.aGain, want = clamp(sp + a * h + ((c.avg - sp) * h) / T.ts, 0, 4.5);
        const w = c.om * T.wGain * h, cs = Math.cos(w), sn = Math.sin(w), g = sp > 0.05 ? want / sp : 1, vx = c.vx * g, vy = c.vy * g;
        c.vx = vx * cs - vy * sn; c.vy = vx * sn + vy * cs;
        c.acc *= Math.exp(-h / T.ta); c.om *= Math.exp(-h / T.tw);
      }
      c.x += c.vx * h; c.y += c.vy * h;
      bounce(c, this.sim.obs, E_WALL);
      left -= h;
      if (inOut) { out[k * 2] = c.x; out[k * 2 + 1] = c.y; k++; }
    }
    return c;
  }
  // best guess of a track at time t (doesn't change the track)
  peek(tr, t) {
    const c = { x: tr.x, y: tr.y, vx: tr.vx, vy: tr.vy, acc: tr.acc, om: tr.om, avg: tr.avg };
    return this.flow(c, Math.max(0, t - tr.t));
  }
  // how unsure it is about a track at time t, m (1 sigma): what the filter carries, plus the dot changing its mind
  sigma(tr, t) {
    const d = Math.max(0, t - tr.t);
    return Math.sqrt(Math.max(0, (tr.pxx + tr.pyy) / 2 + (tr.pxv + tr.pyv) * d + ((tr.pvv + tr.pww) / 2) * d * d) + 0.35 * d * d * d);
  }
  // future path of a track: points every 0.05 s for `secs` seconds from t
  rollout(tr, t, secs, out) {
    const n = Math.round(secs / ROLL_DT);
    out = out && out.length === (n + 1) * 2 ? out : new Float32Array((n + 1) * 2);
    const c = this.peek(tr, t);
    out[0] = c.x; out[1] = c.y;
    this.flow(c, n * ROLL_DT - 1e-6, out);
    return out;
  }
  update(tr, det, Rm, tf) {
    tr.seenD = det.d;
    // second sighting: start the velocity from the two points instead of from zero
    if (tr.hits === 1 && tf - tr.born > 0.01) {
      const d = tf - tr.born;
      let vx = (det.x - tr.mx) / d, vy = (det.y - tr.my) / d;
      const sp = Math.hypot(vx, vy);
      if (sp > 3.5) { vx *= 3.5 / sp; vy *= 3.5 / sp; }
      tr.m = newModels(det.x, det.y, vx, vy, Rm, Math.min(3, (2 * Rm) / (d * d) + 0.05), 4);
      for (const m of tr.m) m.P[1] = m.P[3] = m.Q[1] = m.Q[3] = Math.min(Rm / d, 0.9 * Math.sqrt(m.P[0] * m.P[4]));
      blend(tr);
      tr.hits = 2; tr.lastSeen = tf; tr.missT = 0; tr.mx = det.x; tr.my = det.y; tr.t = tf;
      return;
    }
    // a surprise this big means it bounced or got knocked: let the velocity re-learn fast
    const nis = (det.x - tr.x) ** 2 / (tr.pxx + Rm) + (det.y - tr.y) ** 2 / (tr.pyy + Rm);
    if (nis > 14 && tr.hits > 2) inflate(tr, 0, 1.2);
    const before = { x: tr.x, y: tr.y };
    if (this.sim.algo === 'imm') {
      let sum = 0;
      const L = [];
      for (let i = 0; i < 3; i++) {
        const m = tr.m[i];
        const [y1, s1] = correct(m.X, m.P, det.x, Rm), [y2, s2] = correct(m.Y, m.Q, det.y, Rm);
        L.push(Math.exp(-0.5 * ((y1 * y1) / s1 + (y2 * y2) / s2)) / Math.sqrt(s1 * s2) + 1e-9);
        tr.mu[i] *= L[i]; sum += tr.mu[i];
      }
      for (let i = 0; i < 3; i++) tr.mu[i] = Math.max(0.01, tr.mu[i] / sum);
      const t = tr.mu[0] + tr.mu[1] + tr.mu[2];
      for (let i = 0; i < 3; i++) tr.mu[i] /= t;
    } else {
      correct(tr.m[0].X, tr.m[0].P, det.x, Rm); correct(tr.m[0].Y, tr.m[0].Q, det.y, Rm);
      tr.mu = [1, 0, 0];
    }
    blend(tr);
    // learn how fast this dot usually goes
    if (tr.hits > 4) { const n = Math.min(tr.hits, 5 * this.sim.cam.fps); tr.avg += (tr.sp - tr.avg) / n * 2; }
    // the correction, kept for the live math: estimate = guess + K (seen - guess)
    const gain = (a, b, z) => (Math.abs(z - a) > 1e-6 ? clamp((b - a) / (z - a), 0, 1) : 0);
    tr.fix = { gx: before.x, gy: before.y, zx: det.x, zy: det.y, x: tr.x, y: tr.y, kx: gain(before.x, tr.x, det.x), ky: gain(before.y, tr.y, det.y), t: tf, R: Math.sqrt(Rm) };
    tr.hits++; tr.lastSeen = tf; tr.missT = 0; tr.lost = 0; tr.mx = det.x; tr.my = det.y; tr.src = 'eye';
    if (tr.hits >= 3 && !tr.conf) { tr.conf = true; this.sim.noteConfirm(this, tr); }
  }
  newTrack(det, Rm, tf) {
    const tr = {
      id: this.nid++, m: newModels(det.x, det.y, 0, 0, Rm, 2.6, 4), mu: this.sim.algo === 'imm' ? [0.4, 0.3, 0.3] : [1, 0, 0],
      t: tf, born: tf, lastSeen: tf, hits: 1, conf: false, missT: 0, lost: 0, avg: 1.4,
      mx: det.x, my: det.y, src: 'eye', fix: null,
    };
    blend(tr);
    this.tracks.push(tr);
    return tr;
  }
  // would the camera in this frame have seen something at (x, y)?
  inView(fr, x, y, sig) {
    const dx = x - fr.x, dy = y - fr.y, d = Math.hypot(dx, dy);
    if (d > fr.range * 0.92 || d < 0.3) return false;
    if (Math.abs(wrap(Math.atan2(dy, dx) - fr.cam)) > (fr.fov * DEG) / 2 - 4 * DEG) return false;
    if (sig > 0.8) return false;
    return !lineBlocked(this.sim.obs, fr.x, fr.y, x, y, R * 0.5);
  }
  process(fr) {
    const tf = fr.t, trs = this.tracks;
    for (const tr of trs) this.predictTo(tr, tf);
    if (this.justTagged.length) this.justTagged = this.justTagged.filter((g) => this.sim.t - g[2] < 0.5);
    const reds = fr.dets.filter((d) => d.c === 1 && !this.justTagged.some((g) => tf <= g[2] + 0.02 && Math.hypot(d.x - g[0], d.y - g[1]) < 0.9));
    const pairs = [];
    const Rms = reds.map((d) => this.measVar(Math.hypot(d.x - fr.x, d.y - fr.y)));
    for (let i = 0; i < reds.length; i++) {
      for (let j = 0; j < trs.length; j++) {
        const tr = trs[j];
        const dx = reds[i].x - tr.x, dy = reds[i].y - tr.y;
        if (dx * dx + dy * dy > 2.4) continue;
        const m = (dx * dx) / (tr.pxx + Rms[i]) + (dy * dy) / (tr.pyy + Rms[i]);
        if (m < 13.8) pairs.push([m, i, j]);
      }
    }
    pairs.sort((a, b) => a[0] - b[0]);
    const usedD = new Uint8Array(reds.length), usedT = new Uint8Array(trs.length);
    for (const [, i, j] of pairs) {
      if (usedD[i] || usedT[j]) continue;
      usedD[i] = 1; usedT[j] = 1;
      this.update(trs[j], reds[i], Rms[i], tf);
    }
    for (let i = 0; i < reds.length; i++) if (!usedD[i]) this.newTrack(reds[i], Rms[i], tf);
    // missing where it should be visible: that's information too
    const dtF = 1 / this.sim.cam.fps;
    for (let j = 0; j < trs.length; j++) {
      if (usedT[j]) continue;
      const tr = trs[j];
      if (this.inView(fr, tr.x, tr.y, Math.sqrt(tr.pxx + tr.pyy))) tr.missT += dtF;
    }
    for (const tr of trs) {
      // not where it expected: for a ball it knows, widen the guess instead of forgetting it
      if (tr.conf && tr.missT > 0.3) {
        tr.missT = 0; tr.lost = (tr.lost || 0) + 1;
        inflate(tr, 0.6, 0.6);
      }
    }
    this.tracks = trs.filter((tr) => {
      if (!tr.conf && tr.missT > 0.12) return this.drop(tr);
      if (tr.lost > 3) return this.drop(tr);
      if (!tr.conf && tf - tr.born > 0.6) return this.drop(tr);
      if (tf - tr.lastSeen > 6) return this.drop(tr);
      if (tr.pxx + tr.pyy > 7) return this.drop(tr);
      return true;
    });
    // remember which patches it just looked at
    for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
      const cx = (i + 0.5) * (FIELD.w / SX), cy = (j + 0.5) * (FIELD.h / SY);
      if (this.inView(fr, cx, cy, 0)) this.seen[j * SX + i] = tf;
    }
    this.last = fr;
  }
  drop(tr) { if (this.target === tr) this.target = null; return false; }

  // ---- talking to teammates ----
  broadcast() {
    const s = this.sim, b = this.b;
    const tracks = this.tracks.filter((tr) => tr.conf && tr.src === 'eye' && s.t - tr.lastSeen < 1.5).map(cloneTrack);
    s.send(this, { tracks, bid: { x: b.x, y: b.y, st: s.t, list: this.scores.map((c) => ({ x: c.x, y: c.y, vx: c.vx, vy: c.vy, J: c.J })) } });
  }
  receive(msgs) {
    const now = this.sim.t;
    const own = this.tracks.map((tr) => this.peek(tr, now));
    const nearest = (x, y, lim) => {
      let bi = -1, bd = lim;
      for (let i = 0; i < own.length; i++) { const d = Math.hypot(own[i].x - x, own[i].y - y); if (d < bd) { bd = d; bi = i; } }
      return bi;
    };
    for (const m of msgs) {
      if (m.tag) {
        this.justTagged.push([m.tag[0], m.tag[1], m.at - 0.12]);
        const i = nearest(m.tag[0], m.tag[1], 1.0);
        if (i >= 0) { this.drop(this.tracks[i]); this.tracks.splice(i, 1); own.splice(i, 1); }
        continue;
      }
      if (m.bid) this.bids.set(m.from, m.bid);
      for (const shared of m.tracks || []) {
        const p = this.peek(shared, now), i = nearest(p.x, p.y, 0.9);
        if (i >= 0) {
          const tr = this.tracks[i];
          if (tr.lastSeen < shared.lastSeen - 0.15) {
            const c = cloneTrack(shared); // every teammate gets its own copy
            Object.assign(tr, c, { id: tr.id, born: tr.born, src: 'radio', missT: 0, lost: 0 });
            own[i] = p;
          }
        } else {
          this.tracks.push(Object.assign(cloneTrack(shared), { id: this.nid++, conf: true, missT: 0, lost: 0, src: 'radio', born: now }));
          own.push(p);
        }
      }
    }
  }

  // ---- deciding ----
  // first moment on a predicted path that we can reach in time
  intercept(roll, keep) {
    const s = this.sim, b = this.b, n = roll.length / 2;
    const detour = lineBlocked(s.obs, b.x, b.y, roll[0], roll[1], R) ? 1.3 : 1;
    let hit = -1;
    for (let k = 0; k < n; k++) {
      const px = roll[k * 2], py = roll[k * 2 + 1], d = Math.hypot(px - b.x, py - b.y);
      const v0 = (b.vx * (px - b.x) + b.vy * (py - b.y)) / Math.max(d, 1e-6);
      const need = travelTime(Math.max(0, d - 2 * R), v0, s.accel, s.speed) * detour;
      if (keep) keep[k] = need;
      if (hit < 0 && need <= k * ROLL_DT) { hit = k; if (!keep) break; }
    }
    if (hit < 0) {
      const x = roll[(n - 1) * 2], y = roll[(n - 1) * 2 + 1];
      return { x, y, tau: (n - 1) * ROLL_DT + Math.hypot(x - b.x, y - b.y) / s.speed, k: n - 1, late: true };
    }
    return { x: roll[hit * 2], y: roll[hit * 2 + 1], tau: hit * ROLL_DT, k: hit, late: false };
  }
  think() {
    const s = this.sim, b = this.b, now = s.t;
    for (const [k, c] of this.bids) if (now - c.st > 0.7) this.bids.delete(k);
    const cands = this.tracks.filter((tr) => tr.conf);
    if (!cands.length) { this.searchMode(); return; }
    const predict = s.algo !== 'off', scores = [];
    for (const tr of cands) {
      const age = now - tr.lastSeen;
      let hit, p, sig;
      if (predict) {
        const roll = this.rollout(tr, now, 3, this._roll);
        this._roll = roll;
        hit = this.intercept(roll);
        p = { x: roll[0], y: roll[1], vx: tr.vx, vy: tr.vy };
        sig = this.sigma(tr, now);
      } else {
        p = { x: tr.mx, y: tr.my, vx: 0, vy: 0 }; sig = 0;
        hit = this.intercept([tr.mx, tr.my, tr.mx, tr.my]);
      }
      const stick = tr === this.target ? (this.eta < 0.8 ? 1 : 0.5) : 0; // don't dither, least of all up close
      scores.push({ tr, id: tr.id, x: p.x, y: p.y, vx: p.vx, vy: p.vy, hit, tau: hit.tau, age, sig, stick, J: hit.tau + 0.25 * age + 0.6 * sig - stick });
    }
    let pick = 0;
    for (let i = 1; i < scores.length; i++) if (scores[i].J < scores[pick].J) pick = i;
    // with teammates: build the cost table and split the dots up
    this.plan = null;
    let extra = false;
    if (s.radio && this.bids.size) {
      const mates = [...this.bids.entries()].sort((a, c) => a[0] - c[0]);
      const rows = [{ id: b.id, c: scores.map((q) => q.J) }];
      for (const [id, bid] of mates) {
        const k = now - bid.st;
        rows.push({ id, c: scores.map((q) => {
          let J = 1.5 + Math.hypot(q.x - bid.x, q.y - bid.y) / s.speed, bd = 0.9; // hasn't priced it: guess from distance
          for (const e of bid.list) { const d = Math.hypot(e.x + e.vx * k - q.x, e.y + e.vy * k - q.y); if (d < bd) { bd = d; J = e.J; } }
          return J;
        }) });
      }
      rows.sort((a, c) => a.id - c.id); // same order on every robot, so ties break the same way
      const nr = rows.length, nc = scores.length;
      let give;
      if (nr <= nc) give = hungarian(rows.map((r) => r.c));
      else {
        const back = hungarian(scores.map((_, j) => rows.map((r) => r.c[j])));
        give = new Array(nr).fill(-1);
        back.forEach((r, j) => { give[r] = j; });
      }
      const me = rows.findIndex((r) => r.id === b.id);
      if (give[me] >= 0) pick = give[me]; else extra = true; // more chasers than dots: go cut one off
      this.plan = { ids: scores.map((q) => q.id), rows: rows.map((r, i) => ({ id: r.id, c: r.c, give: give[i] })), me, extra };
    }
    const w = scores[pick], best = w.tr;
    if (best !== this.target) { this.target = best; s.stats.decisions++; }
    this.eta = w.tau; this.scores = scores; this.mode = 'chase'; this.pickId = best.id;
    let aim = [w.hit.x, w.hit.y];
    if (predict) {
      this.roll = this.rollout(best, now, 3, this.roll);
      this.need = this.need && this.need.length === this.roll.length / 2 ? this.need : new Float32Array(this.roll.length / 2);
      this.hit = this.intercept(this.roll, this.need);
      if (extra) { const k = Math.min(this.roll.length / 2 - 1, this.hit.k + 14); aim = [this.roll[k * 2], this.roll[k * 2 + 1]]; } else if (w.tau < 0.25) { const p = this.peek(best, now + 0.08); aim = [p.x, p.y]; } // last moment: just ahead of it
    } else { this.roll = null; this.need = null; this.hit = w.hit; }
    this.aim = aim;
    this.say = extra ? `Cutting off ${best.id}` : w.age > 0.6 ? `Chasing ${best.id}, unseen` : `Chasing ${best.id}`;
  }
  searchMode() {
    const s = this.sim, b = this.b, now = s.t;
    this.target = null; this.roll = null; this.scores = []; this.need = null; this.plan = null;
    // pick the spot it could see the most long-unseen ground from (in range, not behind a pillar)
    const pw = FIELD.w / SX, ph = FIELD.h / SY, range = s.cam.range * 0.9;
    let best = -Infinity, ax = b.x, ay = b.y;
    for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
      let vx = (i + 0.5) * pw, vy = (j + 0.5) * ph;
      if (!freeSpot(s.obs, vx, vy, R + 0.2)) { vx += 0.8; if (!freeSpot(s.obs, vx, vy, R + 0.2)) continue; }
      let gain = 0;
      for (let jj = 0; jj < SY; jj++) for (let ii = 0; ii < SX; ii++) {
        const cx = (ii + 0.5) * pw, cy = (jj + 0.5) * ph;
        if (Math.hypot(cx - vx, cy - vy) > range) continue;
        const stale = Math.min(20, now - this.seen[jj * SX + ii]);
        if (stale < 1) continue;
        if (lineBlocked(s.obs, vx, vy, cx, cy, 0)) continue;
        gain += stale;
      }
      const v = gain - 1.8 * Math.hypot(vx - b.x, vy - b.y);
      if (v > best) { best = v; ax = vx; ay = vy; }
    }
    this.aim = [ax, ay]; this.eta = 0; this.mode = 'search';
    this.say = 'Searching';
  }

  // ---- moving: every physics step ----
  control() {
    const s = this.sim, b = this.b, now = s.t;
    if (!this.aim) { b.dvx = 0; b.dvy = 0; return; }
    const [ax, ay] = this.aim;
    const moved = this.planFor ? Math.hypot(this.planFor[0] - ax, this.planFor[1] - ay) : 99;
    if (now >= this.planAt || moved > 0.6) {
      this.path = lineBlocked(s.obs, b.x, b.y, ax, ay, R + 0.06) ? astar(s.grid, b.x, b.y, ax, ay) : null;
      this.planAt = now + 0.2; this.planFor = [ax, ay];
    }
    let sx = ax, sy = ay;
    if (this.path) {
      for (let i = this.path.length - 1; i >= 0; i--) {
        const [px, py] = this.path[i];
        if (i === 0 || !lineBlocked(s.obs, b.x, b.y, px, py, R + 0.04)) { sx = px; sy = py; this.pathI = i; break; }
      }
    }
    const dx = sx - b.x, dy = sy - b.y, d = Math.hypot(dx, dy) || 1e-6;
    let v = s.speed;
    if (this.mode === 'search') v = Math.min(v * 0.8, d * 1.5);
    b.dvx = (dx / d) * v; b.dvy = (dy / d) * v;
    // where to point the camera
    if (this.mode === 'chase' && this.target) {
      b.spin = 0;
      if (now < this.glanceUntil) { b.camDes = this.glanceDir; return; }
      const p = s.algo !== 'off' ? this.peek(this.target, now) : { x: this.target.mx, y: this.target.my };
      const toT = Math.atan2(p.y - b.y, p.x - b.x);
      b.camDes = toT;
      // trusting its prediction, it can look away for a moment to refresh what else is out there
      if (s.algo !== 'off' && now >= this.nextGlance && this.eta > 1.0 && now - this.target.lastSeen < 0.15) {
        let dir = null, best = 0.8;
        for (const tr of this.tracks) {
          if (!tr.conf || tr === this.target) continue;
          const age = now - tr.lastSeen;
          if (age <= best) continue;
          const q = this.peek(tr, now), a = Math.atan2(q.y - b.y, q.x - b.x);
          if (Math.abs(wrap(a - toT)) < 110 * DEG && Math.hypot(q.x - b.x, q.y - b.y) < s.cam.range) { best = age; dir = a; }
        }
        if (dir === null) {
          let bv = 4;
          for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
            const cx = (i + 0.5) * (FIELD.w / SX), cy = (j + 0.5) * (FIELD.h / SY), a = Math.atan2(cy - b.y, cx - b.x);
            const v = now - this.seen[j * SX + i];
            if (v > bv && Math.abs(wrap(a - toT)) < 110 * DEG && Math.hypot(cx - b.x, cy - b.y) < s.cam.range) { bv = v; dir = a; }
          }
        }
        if (dir !== null) {
          this.glanceDir = dir;
          this.glanceUntil = now + Math.abs(wrap(dir - b.cam)) / s.camRate + 0.1;
          this.nextGlance = now + 1.4;
          this.glances++;
          b.camDes = dir;
        } else this.nextGlance = now + 0.5;
      }
    } else {
      b.spin = 1;
    }
  }

  tick() {
    const s = this.sim, now = s.t;
    while (now >= this.nextCap) { this.capture(); this.nextCap += 1 / s.cam.fps; }
    while (this.frames.length && this.frames[0].at <= now) this.process(this.frames.shift());
    if (this.inbox.length && this.inbox[0].at <= now) {
      const ready = [], keep = [];
      for (const m of this.inbox) (m.at <= now ? ready : keep).push(m);
      this.inbox = keep;
      this.receive(ready);
    }
    if (s.radio && now >= this.radioAt) { this.broadcast(); this.radioAt = now + 0.2; }
    if (now >= this.thinkAt) { this.think(); this.thinkAt = now + 0.05; }
    this.control();
  }
  onTag(x, y) {
    this.justTagged.push([x, y, this.sim.t]);
    let best = null, bd = 1.0;
    for (const tr of this.tracks) { const p = this.peek(tr, this.sim.t), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = tr; } }
    if (best) { this.drop(best); this.tracks = this.tracks.filter((t) => t !== best); }
    this.thinkAt = 0;
  }
}

// ---------------- the world ----------------
export class Sim {
  constructor(o = {}) {
    this.o = o = Object.assign({ seed: 1, reds: 12, chasers: 2, join: false, arena: 'pillars', dodge: false, wild: 1, cam: 'normal', algo: 'imm', radio: true, speed: 2.7 }, o);
    this.seed = o.seed >>> 0;
    this.rng = mulberry32((this.seed * 2654435761) >>> 0);
    this.arena = ARENAS[o.arena] ? o.arena : 'pillars';
    this.obs = prepObs(ARENAS[this.arena].obs);
    this.grid = buildGrid(this.obs, R + 0.08);
    this.cam = Object.assign({}, typeof o.cam === 'string' ? CAMS[o.cam] || CAMS.normal : o.cam);
    this.join = o.join; this.dodge = o.dodge; this.wild = o.wild; this.algo = o.algo; this.radio = o.radio; // algo: imm | kalman | off
    this.speed = o.speed; this.accel = 6.5; this.camRate = 270 * DEG;
    this.t = 0; this.tick = 0; this.done = false; this.clearT = null;
    this.balls = [];
    this.events = [];
    this.stats = { decisions: 0, ghosts: 0, ghostTracks: 0, confirmed: 0, errSq: 0, errN: 0, predSq: 0, predN: 0, miss: [] };
    this.preds = [];
    const r = this.rng;
    // chasers start on the left, facing in
    for (let i = 0; i < o.chasers; i++) this.balls.push(new Ball(i, 1.2, (FIELD.h * (i + 1)) / (o.chasers + 1), 'chaser'));
    for (let i = 0; i < o.reds; i++) {
      let x = 0, y = 0;
      for (let tries = 0; tries < 200; tries++) {
        x = 4 + r() * (FIELD.w - 4.6); y = 0.6 + r() * (FIELD.h - 1.2);
        if (!freeSpot(this.obs, x, y, R + 0.2)) continue;
        if (this.balls.every((bb) => Math.hypot(bb.x - x, bb.y - y) > 4 * R)) break;
      }
      const b = new Ball(o.chasers + i, x, y, 'red');
      b.th = r() * TAU; b.s = b.sb = 0.5 + r() * 1.5;
      b.vx = Math.cos(b.th) * b.s; b.vy = Math.sin(b.th) * b.s;
      this.newTurn(b); this.newSpeed(b);
      this.balls.push(b);
    }
    for (const c of this.balls) if (c.kind === 'chaser') c.brain = new Brain(this, c, (this.seed * 7919 + c.id * 104729 + 1) >>> 0);
  }

  get chasers() { return this.balls.filter((b) => b.kind === 'chaser'); }
  get redsLeft() { let n = 0; for (const b of this.balls) if (b.kind === 'red') n++; return n; }

  // Red dots wander on random paths. The turn rate and the speed change on their own separate
  // random clocks, and speed always follows a curve, never a straight ramp.
  newTurn(b) {
    const r = this.rng, w = this.wild;
    if (r() < 0.1 * w) { b.omT = (r() < 0.5 ? -1 : 1) * (2.5 + r() * 2); b.turnT = 0.25 + r() * 0.35; } // a sharp juke
    else { b.omT = clamp(gauss(r) * 1.1 * w, -2.4, 2.4); b.turnT = 0.8 + r() * 1.8; }
  }
  newSpeed(b) {
    const r = this.rng, w = this.wild, u = r();
    b.sa = b.sb;
    b.sb = u < 0.15 * w ? 0.15 + r() * 0.3 : clamp(1.35 + (r() * 2 - 1) * 1.25 * w, 0.3, 2.9); // now and then it almost stops
    b.st = 0; b.sT = 0.9 + r() * 1.7; b.ease = Math.floor(r() * EASES.length);
  }

  send(from, m) {
    const at = this.t + 0.12;
    for (const c of this.balls) if (c.kind === 'chaser' && c.brain && c.brain !== from) c.brain.inbox.push(Object.assign({ at, from: from.b.id }, m));
  }

  noteConfirm(brain, tr) {
    this.stats.confirmed++;
    let near = Infinity;
    for (const b of this.balls) if (b.kind === 'red') near = Math.min(near, Math.hypot(b.x - tr.x, b.y - tr.y));
    if (near > 0.8) this.stats.ghostTracks++;
  }

  tag(red, chaser) {
    red.tagT = this.t;
    chaser.tags++;
    this.events.push({ t: this.t, x: red.x, y: red.y, by: chaser.id, who: red.id });
    chaser.brain.onTag(red.x, red.y);
    if (this.join) {
      red.kind = 'chaser';
      red.cam = Math.atan2(red.vy, red.vx);
      red.brain = new Brain(this, red, (this.seed * 7919 + red.id * 104729 + 1) >>> 0);
      if (this.radio) this.send(chaser.brain, { tag: [red.x, red.y] });
    } else {
      red.kind = 'out';
      if (this.radio) this.send(chaser.brain, { tag: [red.x, red.y] });
    }
    if (!this.redsLeft) { this.done = true; this.clearT = this.t; }
  }

  step() {
    if (this.done) return;
    const dt = DT;
    this.t += dt; this.tick++;
    const balls = this.balls;
    // chasers think
    for (const b of balls) if (b.kind === 'chaser') b.brain.tick();
    // runners move on their own
    for (const b of balls) {
      if (b.kind === 'red') {
        if ((b.turnT -= dt) <= 0) this.newTurn(b);
        if ((b.st += dt) >= b.sT) this.newSpeed(b);
        b.s = Math.max(0.1, b.sa + (b.sb - b.sa) * EASES[b.ease](b.st / b.sT));
        b.om += clamp(b.omT - b.om, -9 * dt, 9 * dt);
        let th = b.th + b.om * dt, boost = 1;
        if (this.dodge) {
          let fx = 0, fy = 0;
          for (const c of balls) {
            if (c.kind !== 'chaser') continue;
            const k = (c.hi + 64 - 2 * 30) % 64; // where it was ~0.25 s ago (reaction time)
            const cx = c.hist[k] || c.x, cy = c.hist[k + 1] || c.y;
            const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
            if (d < 2.6 && d > 1e-6) { const w = 1 - d / 2.6; fx += (dx / d) * w; fy += (dy / d) * w; }
          }
          if (fx || fy) { th += clamp(wrap(Math.atan2(fy, fx) - th), -3 * dt, 3 * dt); boost = 1.3; }
        }
        b.th = th;
        const k = Math.min(1, dt / 0.05), v = b.s * boost;
        b.vx += (Math.cos(th) * v - b.vx) * k;
        b.vy += (Math.sin(th) * v - b.vy) * k;
      } else if (b.kind === 'chaser') {
        let ax = (b.dvx - b.vx) / 0.08, ay = (b.dvy - b.vy) / 0.08;
        const an = Math.hypot(ax, ay);
        if (an > this.accel) { ax *= this.accel / an; ay *= this.accel / an; }
        b.vx += ax * dt; b.vy += ay * dt;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > this.speed) { b.vx *= this.speed / sp; b.vy *= this.speed / sp; }
        if (b.spin) b.cam = wrap(b.cam + 2.4 * dt);
        else b.cam = wrap(b.cam + clamp(wrap(b.camDes - b.cam), -this.camRate * dt, this.camRate * dt));
        b.hist[b.hi] = b.x; b.hist[b.hi + 1] = b.y; b.hi = (b.hi + 2) % 64;
      }
    }
    // integrate and collide
    for (const b of balls) {
      if (b.kind === 'out') continue; // tagged and gone
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (bounce(b, this.obs, E_WALL) && b.kind === 'red') b.th = Math.atan2(b.vy, b.vx);
    }
    const n = balls.length;
    for (let i = 0; i < n; i++) {
      const a = balls[i];
      if (a.kind === 'out') continue;
      for (let j = i + 1; j < n; j++) {
        const b = balls[j];
        if (b.kind === 'out') continue;
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= (2 * R + 0.01) * (2 * R + 0.01)) continue;
        const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d;
        if (a.kind === 'chaser' && b.kind === 'red') this.tag(b, a);
        else if (b.kind === 'chaser' && a.kind === 'red') this.tag(a, b);
        if (d < 2 * R) {
          const push = (2 * R - d) / 2;
          a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
          const vr = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vr < 0) {
            const jj = (-(1 + E_BALL) * vr) / 2;
            a.vx -= jj * nx; a.vy -= jj * ny; b.vx += jj * nx; b.vy += jj * ny;
            if (a.kind === 'red') a.th = Math.atan2(a.vy, a.vx);
            if (b.kind === 'red') b.th = Math.atan2(b.vy, b.vx);
          }
        }
      }
    }
    if (this.tick % 30 === 0) this.measure();
    if (this.t >= MAX_T) { this.done = true; }
  }

  // how good are the brains, checked against the truth (only for the stats, never fed back)
  measure() {
    const now = this.t;
    const reds = this.balls.filter((b) => b.kind === 'red');
    for (const c of this.balls) {
      if (c.kind !== 'chaser') continue;
      const br = c.brain;
      for (const tr of br.tracks) {
        if (!tr.conf) continue;
        const p = br.peek(tr, now);
        let best = Infinity;
        for (const r of reds) best = Math.min(best, Math.hypot(r.x - p.x, r.y - p.y));
        if (best < 1.0) { this.stats.errSq += best * best; this.stats.errN++; }
      }
      if (this.algo !== 'off' && br.mode === 'chase' && br.target && now - br.target.lastSeen < 0.3 && this.tick % 60 === 0) {
        const p = br.peek(br.target, now);
        let who = null, bd = 0.8;
        for (const r of reds) { const d = Math.hypot(r.x - p.x, r.y - p.y); if (d < bd) { bd = d; who = r; } }
        if (who) { const f = br.peek(br.target, now + 1); this.preds.push({ at: now + 1, x: f.x, y: f.y, who }); }
      }
    }
    if (this.preds.length) {
      const keep = [];
      for (const q of this.preds) {
        if (q.at > now + 1e-6) { keep.push(q); continue; }
        if (q.who.kind === 'red') { const e = Math.hypot(q.who.x - q.x, q.who.y - q.y); this.stats.predSq += e * e; this.stats.predN++; this.stats.miss.push(e); }
      }
      this.preds = keep;
    }
  }

  advance(sec) {
    const n = Math.round(sec / DT);
    for (let i = 0; i < n && !this.done; i++) this.step();
  }

  summary() {
    const s = this.stats;
    return {
      t: this.clearT ?? this.t,
      cleared: this.clearT !== null,
      tagged: this.events.length,
      total: this.o.reds,
      trackErr: s.errN ? Math.sqrt(s.errSq / s.errN) : 0,
      predErr: s.predN ? Math.sqrt(s.predSq / s.predN) : 0,
      ghosts: s.ghosts,
      ghostTracks: s.ghostTracks,
      decisions: s.decisions,
    };
  }
}

// play a whole round with no graphics (for comparisons)
export function runRound(o, limit = MAX_T) {
  const s = new Sim(o);
  const n = Math.round(limit / DT);
  for (let i = 0; i < n && !s.done; i++) s.step();
  return s.summary();
}
