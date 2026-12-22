// Shared 3D geometry: the room, the obstacles and basic math. z is up, metres.
export const ROOM = [12, 8, 6];
export const R = 0.22; // every drone, out to its prop guards
// The arena in use. `len` and `spd` say how much bigger and faster it is than the small room, so every
// distance and speed a brain reasons with can scale along. ROOM is changed in place by setArena().
export const ENV = { size: 'room', len: 1, spd: 1, near: 1, acc: 1, tag: 2 * R + 0.01, brake: 3.2 };
export const SIZES = {
  room: { dims: [12, 8, 6], len: 1, spd: 1, near: 1, gs: 0.5, tag: 2 * R + 0.01, blue: 3.2, red: 2.7, see: 1, drone: { lag: 0.04, power: 2.6, tilt: 38, quad: 0.02 } },
  // open sky: racing drones with nine times their weight in thrust and a slimmer body. Nothing solid but the ground.
  // `see` is a long lens. At these speeds passing within 3 m counts as a tag.
  sky: { dims: [400, 260, 120], len: 33, spd: 14, near: 7, gs: 10, tag: 3, blue: 45, red: 30, see: 30, drone: { lag: 0.03, power: 9, tilt: 82, quad: 0.008 } },
};
// m/s^2 a drone can count on for stopping, once it has tilted back
export function setBrake({ tilt, power }) { ENV.brake = Math.min(20, 0.418 * 9.81 * Math.min(Math.tan((tilt * Math.PI) / 180), Math.sqrt((0.92 * power) ** 2 - 1))); ENV.acc = ENV.brake / 3.2; }
export const TAU = Math.PI * 2, DEG = Math.PI / 180;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a) => Math.sqrt(dot(a, a));
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dist = (a, b) => len(sub(a, b));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function mulberry32(a) {
  a >>>= 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const gauss = (r) => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r()); };
// turn v by the rotation vector w (axis times angle)
export function rotate(v, w) {
  const th = len(w);
  if (th < 1e-9) return v;
  const k = [w[0] / th, w[1] / th, w[2] / th], c = Math.cos(th), s = Math.sin(th), x = cross(k, v), d = dot(k, v) * (1 - c);
  return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
}

// obstacles: balls { c, r } and boxes { lo, hi }
const box = (x, y, z, w, d, h) => ({ lo: [x - w / 2, y - d / 2, z - h / 2], hi: [x + w / 2, y + d / 2, z + h / 2] });
export const ARENAS = {
  room: [
    { c: [6, 4, 3], r: 1.0 },
    box(3.2, 2.1, 3, 0.7, 0.7, 6), // columns, floor to ceiling
    box(8.8, 5.9, 3, 0.7, 0.7, 6),
    box(3.4, 6.0, 1.9, 2.0, 1.6, 0.35), // floating slabs
    box(8.7, 2.0, 4.1, 2.0, 1.6, 0.35),
  ],
  sky: [],
};
// clouds: puffs you can fly through but not see through
const cloud = (x, y, z, k) => [[0, 0, 0, 1], [0.95, 0.15, -0.12, 0.74], [-0.95, -0.1, -0.14, 0.7], [0.25, 0.7, -0.16, 0.66], [-0.2, -0.65, -0.18, 0.62], [1.6, 0.05, -0.28, 0.44], [-1.55, 0.1, -0.28, 0.42]].map(([a, b, c, r]) => ({ c: [x + a * k, y + b * k, z + c * k], r: r * k }));
export const CLOUDS = { room: [], sky: [cloud(105, 70, 66, 17), cloud(210, 190, 78, 21), cloud(305, 80, 58, 19), cloud(195, 60, 92, 13), cloud(330, 205, 88, 15), cloud(75, 195, 50, 16)].flat() };
// distance along a ray to a wall-less obstacle set, up to max
export function rayHit(obs, p, d, max) {
  let best = max;
  for (const o of obs) {
    if (o.r) {
      const f = sub(o.c, p), al = dot(f, d), off = o.r * o.r - (dot(f, f) - al * al);
      if (al > 0 && off > 0) best = Math.min(best, Math.max(0, al - Math.sqrt(off)));
    } else {
      let n = 0, f = best, ok = true;
      for (let i = 0; i < 3 && ok; i++) {
        if (Math.abs(d[i]) < 1e-12) { ok = p[i] > o.lo[i] && p[i] < o.hi[i]; continue; }
        const a = (o.lo[i] - p[i]) / d[i], b = (o.hi[i] - p[i]) / d[i];
        n = Math.max(n, Math.min(a, b)); f = Math.min(f, Math.max(a, b));
      }
      if (ok && n < f) best = n;
    }
  }
  return best;
}
// is the straight line a-b blocked, for something of radius pad?
export function blocked(obs, a, b, pad = 0) {
  const d = sub(b, a), L = len(d);
  if (L < 1e-9) return false;
  for (const o of obs) {
    if (o.r) {
      const t = clamp(dot(sub(o.c, a), d) / (L * L), 0, 1), q = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
      if (dist(q, o.c) <= o.r + pad) return true;
    } else {
      let t0 = 0, t1 = 1, ok = true;
      for (let i = 0; i < 3 && ok; i++) {
        const lo = o.lo[i] - pad, hi = o.hi[i] + pad;
        if (Math.abs(d[i]) < 1e-12) { ok = a[i] > lo && a[i] < hi; continue; }
        const u = (lo - a[i]) / d[i], v = (hi - a[i]) / d[i];
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
      }
      if (ok && t0 < t1) return true;
    }
  }
  return false;
}
export function free(obs, p, pad) {
  for (let i = 0; i < 3; i++) if (p[i] < pad || p[i] > ROOM[i] - pad) return false;
  for (const o of obs) {
    if (o.r) { if (dist(p, o.c) < o.r + pad) return false; } else if (p.every((v, i) => v > o.lo[i] - pad && v < o.hi[i] + pad)) return false;
  }
  return true;
}
// every surface within `reach` of a drone at p: calls f(nx, ny, nz, gap), gap measured from its prop guards
export function surfaces(p, obs, reach, f) {
  for (let i = 0; i < 3; i++) {
    const a = p[i] - R, b = ROOM[i] - R - p[i];
    if (a < reach) f(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0, a);
    if (b < reach) f(i === 0 ? -1 : 0, i === 1 ? -1 : 0, i === 2 ? -1 : 0, b);
  }
  for (const o of obs) {
    if (o.r) {
      const x = p[0] - o.c[0], y = p[1] - o.c[1], z = p[2] - o.c[2], l = Math.sqrt(x * x + y * y + z * z) || 1e-9;
      if (l - o.r - R < reach) f(x / l, y / l, z / l, l - o.r - R);
    } else {
      const x = p[0] - clamp(p[0], o.lo[0], o.hi[0]), y = p[1] - clamp(p[1], o.lo[1], o.hi[1]), z = p[2] - clamp(p[2], o.lo[2], o.hi[2]), l = Math.sqrt(x * x + y * y + z * z);
      if (l - R >= reach) continue;
      if (l > 1e-9) { f(x / l, y / l, z / l, l - R); continue; }
      let bi = 0, bs = 1, bd = Infinity; // centre is inside: leave by the nearest face
      for (let i = 0; i < 3; i++) { if (p[i] - o.lo[i] < bd) { bd = p[i] - o.lo[i]; bi = i; bs = -1; } if (o.hi[i] - p[i] < bd) { bd = o.hi[i] - p[i]; bi = i; bs = 1; } }
      f(bi === 0 ? bs : 0, bi === 1 ? bs : 0, bi === 2 ? bs : 0, -bd - R);
    }
  }
}
// Drones brake before they hit things. Limit v so it can still stop in the gap that's left; also keeps
// a predicted position out of the walls. Changes p and v, true if it had to step in.
// `react` is how long it takes to lean the other way before any braking happens.
export function brake(p, v, obs, spare = 0.1, react = 0.1) {
  let hit = false; const sp2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], a = ENV.brake, up = Math.min(a, 5.5);
  surfaces(p, obs, 1.4 + sp2 / (2 * up) + Math.sqrt(sp2) * react, (x, y, z, gap) => {
    if (gap < 0) { p[0] -= x * gap; p[1] -= y * gap; p[2] -= z * gap; }
    const b = z < -0.5 ? up : a, lost = b * react; // climbing, only gravity slows it down
    const vn = v[0] * x + v[1] * y + v[2] * z, most = Math.sqrt(lost * lost + 2 * b * Math.max(0, gap - spare)) - lost;
    if (-vn > most) { const k = -vn - most; v[0] += x * k; v[1] += y * k; v[2] += z * k; hit = true; }
  });
  return hit;
}

// a camera: position, look direction, horizontal field of view, 4:3 picture
export const ASPECT = 4 / 3;
export function camAxes(dir) {
  const h = Math.hypot(dir[0], dir[1]) || 1e-9, right = [dir[1] / h, -dir[0] / h, 0];
  return { right, up: cross(right, dir) };
}
// picture coordinates of q: x and y run -1..1 inside the frame, d is the distance
export function toPicture(pos, dir, fov, q, ax = camAxes(dir)) {
  const e = sub(q, pos), z = dot(e, dir), t = Math.tan((fov * DEG) / 2);
  if (z <= 1e-6) return { x: 9, y: 9, d: len(e) };
  return { x: dot(e, ax.right) / z / t, y: (dot(e, ax.up) / z / t) * ASPECT, d: len(e) };
}

// ---------------- A* through the air on a grid (50 cm cells in the room, 10 m in the sky) ----------------
let GS = 0.5, N = [24, 16, 12], NT = 4608;
export function setArena(size, drone) {
  const a = SIZES[size]; a.dims.forEach((v, i) => { ROOM[i] = v; });
  Object.assign(ENV, { size, len: a.len, spd: a.spd, near: a.near, tag: a.tag });
  GS = a.gs; N = ROOM.map((v) => Math.round(v / GS)); NT = N[0] * N[1] * N[2]; setBrake(drone);
}
const at = (i, j, k) => (k * N[1] + j) * N[0] + i, ctr = (c) => [(c % N[0] + 0.5) * GS, (((c / N[0]) | 0) % N[1] + 0.5) * GS, (((c / (N[0] * N[1])) | 0) + 0.5) * GS];
const STEPS = []; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j || k) STEPS.push([i, j, k, Math.hypot(i, j, k)]);
export function makeGrid(obs) { const g = new Uint8Array(NT); for (let c = 0; c < NT; c++) g[c] = free(obs, ctr(c), R + 0.02) ? 0 : 1; return g; }
export function astar(grid, obs, a, b) {
  const cell = (p) => {
    const q = p.map((v, i) => clamp(Math.floor(v / GS), 0, N[i] - 1));
    let best = -1, bd = Infinity;
    for (let k = -2; k < 3; k++) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) {
      const x = q[0] + i, y = q[1] + j, z = q[2] + k;
      if (x < 0 || y < 0 || z < 0 || x >= N[0] || y >= N[1] || z >= N[2] || grid[at(x, y, z)]) continue;
      const d = dist(ctr(at(x, y, z)), p); if (d < bd) { bd = d; best = at(x, y, z); }
    }
    return best;
  };
  const s = cell(a), t = cell(b);
  if (s < 0 || t < 0) return null;
  const g = new Float32Array(NT).fill(Infinity), from = new Int32Array(NT).fill(-1), done = new Uint8Array(NT), T = ctr(t);
  const heap = [[0, s]]; g[s] = 0;
  while (heap.length) {
    const top = heap[0][1], last = heap.pop();
    if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= last[0]) break; heap[i] = heap[c]; i = c; } heap[i] = last; }
    if (done[top]) continue;
    done[top] = 1;
    if (top === t) break;
    const x = top % N[0], y = ((top / N[0]) | 0) % N[1], z = (top / (N[0] * N[1])) | 0;
    for (const [i, j, k, w] of STEPS) {
      const X = x + i, Y = y + j, Z = z + k;
      if (X < 0 || Y < 0 || Z < 0 || X >= N[0] || Y >= N[1] || Z >= N[2]) continue;
      const n = at(X, Y, Z);
      if (grid[n] || done[n] || g[top] + w * GS >= g[n]) continue;
      g[n] = g[top] + w * GS; from[n] = top;
      const e = [g[n] + dist(ctr(n), T), n]; let q = heap.length; heap.push(e);
      while (q) { const u = (q - 1) >> 1; if (heap[u][0] <= e[0]) break; heap[q] = heap[u]; q = u; } heap[q] = e;
    }
  }
  if (!done[t]) return null;
  const pts = []; for (let c = t; c !== -1; c = from[c]) pts.push(ctr(c));
  pts.reverse(); pts.push(b.slice());
  return pts;
}

// seconds to cover d metres starting at v0 toward it, accelerating at a up to vm
export function driveTime(d, v0, a, vm) {
  v0 = clamp(v0, -vm, vm);
  if (v0 < 0) return -v0 / a + driveTime(d + (v0 * v0) / (2 * a), 0, a, vm);
  const d1 = (vm * vm - v0 * v0) / (2 * a);
  return d1 >= d ? (-v0 + Math.sqrt(v0 * v0 + 2 * a * d)) / a : (vm - v0) / a + (d - d1) / vm;
}
// Hungarian algorithm: cheapest way to give every row its own column (rows <= columns)
export function hungarian(C) {
  const n = C.length, m = C[0].length, u = new Float64Array(n + 1), v = new Float64Array(m + 1), p = new Int32Array(m + 1), way = new Int32Array(m + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const minv = new Float64Array(m + 1).fill(Infinity), used = new Uint8Array(m + 1);
    do {
      used[j0] = 1; const i0 = p[j0]; let d = Infinity, j1 = 0;
      for (let j = 1; j <= m; j++) { if (used[j]) continue; const c = C[i0 - 1][j - 1] - u[i0] - v[j]; if (c < minv[j]) { minv[j] = c; way[j] = j0; } if (minv[j] < d) { d = minv[j]; j1 = j; } }
      for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else minv[j] -= d;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const out = new Array(n).fill(-1); for (let j = 1; j <= m; j++) if (p[j]) out[p[j] - 1] = j - 1;
  return out;
}
