// Shared 3D geometry: the sky, its clouds and basic math. z is up, metres.
export const ROOM = [400, 260, 120]; // the piece of sky they search first. Nothing ends there: red may fly wherever it likes, and only the ground is solid
export const PAD = [20, 130, 0], RING = 7; // the landing spot red is after and A and B are guarding, and how near it has to get (m)
export const R = 0.22; // every drone, out to its prop guards
export const SPAN = 2 * R; // m across
// Scales that everything else is reasoned in: how long and how fast things are up here, and what counts as near.
// At these speeds passing within 3 m counts as a tag.
export const ENV = { len: 33, spd: 14, near: 7, acc: 1, tag: 3, brake: 3.2, agile: 1 };
// Racing drones with nine times their weight in thrust and a slim body. `nav` is how well a tagger can tell where it is: GPS with a base station
// at the landing spot (RTK, what drone light shows fly on). In flight tests that's good to under 6 cm, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9611497/. `notice` is how far off a red spots a tagger
export const SKY = { blue: 45, red: 55, notice: 90, drone: { lag: 0.033, power: 9, tilt: 88, flip: true, quad: 0.0065, pitch: 0.0191 }, nav: { hz: 10, white: 0.03, drift: 0.06, shared: 0.02, tau: 45, vel: 0.1, delay: 0.1 } };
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

// 44 ways a drone could bolt, spread evenly all round
export const WAYS = []; for (const [z, n] of [[-0.9, 5], [-0.45, 10], [0, 14], [0.45, 10], [0.9, 5]]) for (let k = 0; k < n; k++) { const a = ((k + (z ? 0.5 : 0)) * 2 * Math.PI) / n, c = Math.sqrt(1 - z * z); WAYS.push([Math.cos(a) * c, Math.sin(a) * c, z]); }

// clouds: puffs you can fly through but not see through
const cloud = (x, y, z, k) => [[0, 0, 0, 1], [0.95, 0.15, -0.12, 0.74], [-0.95, -0.1, -0.14, 0.7], [0.25, 0.7, -0.16, 0.66], [-0.2, -0.65, -0.18, 0.62], [1.6, 0.05, -0.28, 0.44], [-1.55, 0.1, -0.28, 0.42]].map(([a, b, c, r]) => ({ c: [x + a * k, y + b * k, z + c * k], r: r * k, g: x }));
export const CLOUDS = [cloud(105, 70, 66, 17), cloud(210, 190, 78, 21), cloud(305, 80, 58, 19), cloud(195, 60, 92, 13), cloud(330, 205, 88, 15), cloud(75, 195, 50, 16)].flat();
// Lines of sight get checked thousands of times a second, so the clouds are packed into flat arrays once: a cloud's puffs share
// one big ball around them that is checked first
const PACKED = new WeakMap();
function pack(obs) {
  const groups = new Map(); for (const o of obs) { if (!groups.has(o.g)) groups.set(o.g, []); groups.get(o.g).push(o); }
  const sph = [], grp = []; for (const g of groups.values()) { const c = [0, 1, 2].map((k) => g.reduce((s, o) => s + o.c[k], 0) / g.length); grp.push(...c, Math.max(...g.map((o) => dist(o.c, c) + o.r)), sph.length / 4, sph.length / 4 + g.length); for (const o of g) sph.push(...o.c, o.r); }
  const P = { sph: Float64Array.from(sph), grp: Float64Array.from(grp) }; PACKED.set(obs, P); return P;
}
// is there a cloud on the straight line a-b?
export function blocked(obs, a, b) {
  if (obs.length === 0) return false; const { sph, grp } = PACKED.get(obs) || pack(obs);
  const ax = a[0], ay = a[1], az = a[2], dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, L2 = dx * dx + dy * dy + dz * dz; if (L2 < 1e-18) return false;
  for (let g = 0; g < grp.length; g += 6) {
    let ex = grp[g] - ax, ey = grp[g + 1] - ay, ez = grp[g + 2] - az, t = (ex * dx + ey * dy + ez * dz) / L2, r = grp[g + 3]; t = t < 0 ? 0 : t > 1 ? 1 : t; ex -= dx * t; ey -= dy * t; ez -= dz * t; if (ex * ex + ey * ey + ez * ez > r * r) continue;
    for (let i = grp[g + 4] * 4, n = grp[g + 5] * 4; i < n; i += 4) { ex = sph[i] - ax; ey = sph[i + 1] - ay; ez = sph[i + 2] - az; t = (ex * dx + ey * dy + ez * dz) / L2; r = sph[i + 3]; t = t < 0 ? 0 : t > 1 ? 1 : t; ex -= dx * t; ey -= dy * t; ez -= dz * t; if (ex * ex + ey * ey + ez * ez <= r * r) return true; }
  }
  return false;
}
export const inside = (p, pad) => p[2] >= pad;
// how far p still is from the landing spot
export const toPad = (p) => Math.sqrt((p[0] - PAD[0]) ** 2 + (p[1] - PAD[1]) ** 2 + (p[2] - PAD[2]) ** 2);
// the ground, if it's within `reach` of a drone at p: calls f(nx, ny, nz, gap), gap measured from its prop guards
export function edges(p, reach, f) {
  const a = p[2] - R; if (a < reach) f(0, 0, 1, a);
}
// Drones brake before they hit the ground. Limit v so it can still stop in the gap that's left; also keeps
// a predicted position above it. Changes p and v, true if it had to step in.
// `react` is how long it takes to lean the other way before any braking happens.
export function brake(p, v, spare = 0.1, react = 0.1) {
  let hit = false; const sp2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], a = ENV.brake, up = Math.min(a, 7.5);
  edges(p, 1.4 + sp2 / (2 * up) + Math.sqrt(sp2) * react, (x, y, z, gap) => {
    if (gap < 0) { p[0] -= x * gap; p[1] -= y * gap; p[2] -= z * gap; }
    const b = z < -0.5 ? up : a, lost = b * react; // climbing, only gravity slows it down
    const vn = v[0] * x + v[1] * y + v[2] * z, most = Math.sqrt(lost * lost + 2 * b * Math.max(0, gap - spare)) - lost;
    if (-vn > most) { const k = -vn - most; v[0] += x * k; v[1] += y * k; v[2] += z * k; hit = true; }
  });
  return hit;
}

// seconds a drone at p, moving at v, needs to get to a point: swing round first, then flat out
export function flyTime(p, v, V, A, x, y, z) {
  const a = x - p[0], b = y - p[1], c = z - p[2], d = Math.sqrt(a * a + b * b + c * c) || 1e-6, t = Math.sqrt(Math.max(0, V * V + v[0] * v[0] + v[1] * v[1] + v[2] * v[2] - (2 * V * (a * v[0] + b * v[1] + c * v[2])) / d)) / (2 * A);
  const q = a - v[0] * t, r = b - v[1] * t, s = c - v[2] * t; return t + Math.max(0, Math.sqrt(q * q + r * r + s * s) - ENV.tag) / V;
}

// a camera: position, look direction, horizontal field of view, 4:3 picture
export const ASPECT = 4 / 3;
// how many pixels one radian covers: this decides how big a drone looks, and so whether it can be seen at all
export const focal = (px, fov) => px / 2 / Math.tan((fov * DEG) / 2);
// chance that the detector picks a drone out of one picture, by how many pixels wide it is there: a coin flip at
// three pixels, and never for something under a pixel and a half
export const spot = (s) => (s < 1.5 ? 0 : 1 / (1 + Math.exp((3 - s) / 0.55)));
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
