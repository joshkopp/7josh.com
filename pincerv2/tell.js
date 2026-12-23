// What gives a drone away before it goes anywhere: the up-close half of Pincer V2.
//
// A red drone that's faster and just as nimble can't be run down, and it can't be cornered by reacting to it either: by the
// time a camera has seen it dodge, it's metres away. But every dodge has a tell, three of them:
//   it leans.     A drone can only push along its own up, so it has to roll before it can turn.
//   it reacts.    What it does now is its answer to what it saw a moment ago. What it saw was us, and we know where we were.
//   it has habits. Watch enough dodges and the next one stops being a surprise.
// So each tagger keeps a handful of stories about what the red is up to, flies them forward into a dozen futures, and takes the
// push that meets the most of the futures its partner leaves open.
//
// Nothing in here knows how the reds are programmed. HABITS was learned by watching them through the taggers' own cameras.
import * as G from './geom.js';
import { BODY, g as GR } from './drone.js';
import { HABITS } from './habits.js';
const { ROOM, R, ENV } = G;

export const STORIES = 24, FUTURES = 12, STEP = 1 / 30, STEPS = 36, OWN = 3, SPREAD = 22; // how many stories it keeps, futures it plays out, and how finely and far
export const WAIT = 0.25; // s, how long after seeing something the reds act on it (also learned: this fits what they do best)
export const SIZE = 23; // numbers per story: where 3, how fast 3, its up 3, how it rolls 3, push 1, | heading it wants 3, heading it asks for 3, since when 1, just dodged 1, how likely 1, | holding the stick 1
const WAYS = 24, S = SIZE, HOLD = 0.025, lets = (age) => 0.1 / (age + 0.6); // ways to go that it tells apart. HOLD: how much each picture believes it may be holding the stick, lets: the chance it lets go in the next tenth of a second. The longer it's been holding, the longer it'll go on

// ---------------- flying in its head ----------------
// Everybody has the same drone, so it can imagine anyone's: the same flight controller, motors and drag as the real thing
let PG = 0, MOST = 0, GP = 0, LIN = 0, QUAD = 0, WN = 0, KV = 0, LATE = 0, L20 = 0, L7 = 0;
export function setKit(set) {
  PG = set.power * GR; MOST = 0.92 * PG; GP = 1 / (set.pitch * Math.sqrt((set.power * BODY.m * GR) / 4 / BODY.kf)); LIN = BODY.lin / BODY.m; QUAD = set.quad / BODY.m;
  WN = Math.min(14, 1 / (2.2 * set.lag)); KV = WN / 3.6; LATE = (1.8 / WN) * (1 + Math.max(0, set.tilt - 38) / 57.3) + set.lag; L20 = 20 * LATE; L7 = 7.5 * LATE;
}
const roomTo = (gap, b, l) => (gap > 0 ? Math.sqrt(l * l + 2 * b * gap) - l : 0); // the fastest it may head for a wall that's this far off
// one step of one drone at A[o..o+12], asked to fly at (wx, wy, wz)
function fly(A, o, wx, wy, wz, dt, kT) {
  const x = A[o], y = A[o + 1], z = A[o + 2], vx = A[o + 3], vy = A[o + 4], vz = A[o + 5]; let ux = A[o + 6], uy = A[o + 7], uz = A[o + 8], rx = A[o + 9], ry = A[o + 10], rz = A[o + 11], T = A[o + 12];
  const e = R + 0.06; let m;
  if (wx < 0) { if (x < 100 && -wx > (m = roomTo(x - e, 20, L20))) wx = -m; } else if (x > ROOM[0] - 100 && wx > (m = roomTo(ROOM[0] - e - x, 20, L20))) wx = m;
  if (wy < 0) { if (y < 100 && -wy > (m = roomTo(y - e, 20, L20))) wy = -m; } else if (y > ROOM[1] - 100 && wy > (m = roomTo(ROOM[1] - e - y, 20, L20))) wy = m;
  if (wz < 0) { if (-wz > (m = roomTo(z - e, 20, L20))) wz = -m; } else if (wz > (m = roomTo(ROOM[2] - e - z, 7.5, L7))) wz = m;
  const D = LIN + QUAD * Math.sqrt(vx * vx + vy * vy + vz * vz); let fx = KV * (wx - vx) + D * vx, fy = KV * (wy - vy) + D * vy, fz = KV * (wz - vz) + D * vz + GR, n = Math.sqrt(fx * fx + fy * fy + fz * fz) + 1e-6;
  let c = (vx * fx + vy * fy + vz * fz) / n; const most = c > 0 ? MOST * Math.max(0, 1 - c * GP) : MOST;
  if (n > most) { fz = fz < -most ? -most : fz > most ? most : fz; const h = Math.sqrt(fx * fx + fy * fy) + 1e-6, l = Math.sqrt(Math.max(0, most * most - fz * fz)), s = l < h ? l / h : 1; fx *= s; fy *= s; n = Math.sqrt(fx * fx + fy * fy + fz * fz) + 1e-6; }
  fx /= n; fy /= n; fz /= n; c = fx * ux + fy * uy + fz * uz; let ex = uy * fz - uz * fy, ey = uz * fx - ux * fz, ez = ux * fy - uy * fx;
  if (c < 0) { const l = 1 / (Math.sqrt(ex * ex + ey * ey + ez * ez) + 1e-6); ex *= l; ey *= l; ez *= l; }
  const k = WN * WN, d = 1.8 * WN; rx += (k * ex - d * rx) * dt; ry += (k * ey - d * ry) * dt; rz += (k * ez - d * rz) * dt; const al = rx * ux + ry * uy + rz * uz; rx -= al * ux; ry -= al * uy; rz -= al * uz;
  const nx = ux + (ry * uz - rz * uy) * dt, ny = uy + (rz * ux - rx * uz) * dt, nz = uz + (rx * uy - ry * ux) * dt, l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); ux = nx * l; uy = ny * l; uz = nz * l;
  const flow = vx * ux + vy * uy + vz * uz, top = PG * Math.max(0.08, flow > 0 ? 1 - flow * GP : 1); c = fx * ux + fy * uy + fz * uz; let want = c > 0 ? n * c : 0; if (want < 0.04 * PG) want = 0.04 * PG; if (want > top) want = top; T += (want - T) * kT;
  const ax = vx + (ux * T - D * vx) * dt, ay = vy + (uy * T - D * vy) * dt, az = vz + (uz * T - D * vz - GR) * dt, X = x + ax * dt, Y = y + ay * dt, Z = z + az * dt;
  A[o] = X < R ? R : X > ROOM[0] - R ? ROOM[0] - R : X; A[o + 1] = Y < R ? R : Y > ROOM[1] - R ? ROOM[1] - R : Y; A[o + 2] = Z < R ? R : Z > ROOM[2] - R ? ROOM[2] - R : Z;
  A[o + 3] = ax; A[o + 4] = ay; A[o + 5] = az; A[o + 6] = ux; A[o + 7] = uy; A[o + 8] = uz; A[o + 9] = rx; A[o + 10] = ry; A[o + 11] = rz; A[o + 12] = T;
}
// one step of a tagger that keeps pushing (px, py, pz), never past its top speed V
function flyPush(A, o, px, py, pz, V, dt, kT) {
  const vx = A[o + 3], vy = A[o + 4], vz = A[o + 5], l = Math.sqrt(px * px + py * py + pz * pz) + 1e-6, ux = px / l, uy = py / l, uz = pz / l, sp = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-3, D = LIN + QUAD * sp, qx = D * vx, qy = D * vy, qz = D * vz + GR, b = ux * qx + uy * qy + uz * qz, w = b * b - (qx * qx + qy * qy + qz * qz);
  let a = Math.sqrt(Math.max(0, w + MOST * MOST)) - b; const nx = a * ux + qx, ny = a * uy + qy, nz = a * uz + qz, f = (vx * nx + vy * ny + vz * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6), most = f > 0 ? MOST * Math.max(0, 1 - f * GP) : MOST;
  a = Math.min(l * 1.15, Math.max(0, Math.sqrt(Math.max(0, w + most * most)) - b)); let gx = ux * a, gy = uy * a, gz = uz * a; const al = (gx * vx + gy * vy + gz * vz) / sp, m = KV * (V - sp); if (al > m) { const q = (al - m) / sp; gx -= vx * q; gy -= vy * q; gz -= vz * q; }
  fly(A, o, vx + gx / KV, vy + gy / KV, vz + gz / KV, dt, kT);
}

// ---------------- its habits ----------------
// When a red picks a new way to go, how likely is each? It's judged from the red's side: away from the nearest tagger, against the
// way that tagger is sliding, straight on, into open air. How much each of those counts was learned, separately for four levels of
// danger, with and without having just dodged
const RINGS = [[0, 1], [38, 5], [65, 8], [100, 6], [145, 4]], RING = [], WAY = new Float64Array(WAYS * 3), KIND = [0, 0, 1, 2, 2];
RINGS.forEach(([t, n], i) => { for (let k = 0; k < n; k++) { const a = (t * Math.PI) / 180, f = ((k + (i === 1 ? 0.5 : 0)) * 2 * Math.PI) / n, j = RING.length; RING.push(i); WAY[j * 3] = Math.cos(a); WAY[j * 3 + 1] = Math.sin(a) * Math.cos(f); WAY[j * 3 + 2] = Math.sin(a) * Math.sin(f); } });
const AGES = [0.06, 0.16, 0.26, 0.36, 0.46, 0.56, 0.71], ageBin = (t) => { let i = 0; while (i < 7 && t >= AGES[i]) i++; return i; };
const ALARM = [0.6, 0.75, 0.9, 1.1, 1.6], LEVEL = [0.75, 1.1, 2];
export class Habits {
  constructor(from = HABITS) { this.w = Float64Array.from(from.w); this.h = Float64Array.from(from.h); this.build(); }
  build() { // the same numbers laid out per way, so picking one is a straight sum
    const W = this.w, K = (this.k = new Float64Array(8 * WAYS * 7)); for (let c = 0; c < 8; c++) for (let j = 0; j < WAYS; j++) { const o = (c * WAYS + j) * 7, r = RING[j], b = c * 22, q = b + 4 + 6 * KIND[r]; K[o] = r ? W[b + r - 1] : 0; for (let i = 0; i < 6; i++) K[o + 1 + i] = W[q + i]; }
  }
}
// the situation as the red sees it. E: for each tagger near enough, where it seems to be and how it moves
const F = new Float64Array(13), P = new Float64Array(WAYS), W = new Float64Array(WAYS * 3); let tti = 0, level = 0, alarm = 0, nE = 0;
const near = new Float64Array(12);
function facing(E, e, n, px, py, pz, vx, vy, vz, V) {
  nE = 0; tti = 1e9; let at = -1;
  for (let i = 0; i < n; i++) {
    const o = e + i * 6, dx = px - E[o], dy = py - E[o + 1], dz = pz - E[o + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; if (d > 95) continue;
    const c = ((E[o + 3] - vx) * dx + (E[o + 4] - vy) * dy + (E[o + 5] - vz) * dz) / d, t = Math.max(0, d - ENV.tag) / Math.max(c, 0.25 * V), q = nE * 6; for (let k = 0; k < 6; k++) near[q + k] = E[o + k]; if (t < tti) { tti = t; at = q; } nE++;
  }
  if (!nE) return false;
  let ux = px - near[at], uy = py - near[at + 1], uz = pz - near[at + 2], l = 1 / (Math.sqrt(ux * ux + uy * uy + uz * uz) || 1); ux *= l; uy *= l; uz *= l;
  const qx = near[at + 3], qy = near[at + 4], qz = near[at + 5], al = qx * ux + qy * uy + qz * uz; let ax = qx - ux * al, ay = qy - uy * al, az = qz - uz * al, s = Math.sqrt(ax * ax + ay * ay + az * az);
  if (s < 0.5) { if (Math.abs(uz) < 0.9) { ax = uy; ay = -ux; az = 0; } else { ax = 0; ay = uz; az = -uy; } } l = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1); ax *= l; ay *= l; az *= l;
  const sp = 1 / (Math.sqrt(vx * vx + vy * vy + vz * vz) || 1); F[0] = ux; F[1] = uy; F[2] = uz; F[3] = ax; F[4] = ay; F[5] = az; F[6] = uy * az - uz * ay; F[7] = uz * ax - ux * az; F[8] = ux * ay - uy * ax; F[9] = vx * sp; F[10] = vy * sp; F[11] = vz * sp; F[12] = Math.min(1, s / 5);
  level = tti < LEVEL[0] ? 0 : tti < LEVEL[1] ? 1 : tti < LEVEL[2] ? 2 : 3; alarm = 0; while (alarm < 5 && tti >= ALARM[alarm]) alarm++; return true;
}
function odds(H, dodged, px, py, pz, top, V) { // fills P (chances) and W (the ways)
  const K = H.k, X1 = ROOM[0] - R, Y1 = ROOM[1] - R, Z1 = ROOM[2] - R, reach = top * 0.8, i5 = 2 / top, i10 = 1 / top, is = 1 / (V * 0.8 + top); let o = (level * 2 + dodged) * WAYS * 7, big = -1e9, sum = 0;
  const ax = near[0] + near[3] * 0.48, ay = near[1] + near[4] * 0.48, az = near[2] + near[5] * 0.48, two = nE > 1, bx = near[6] + near[9] * 0.48, by = near[7] + near[10] * 0.48, bz = near[8] + near[11] * 0.48;
  for (let j = 0; j < WAYS; j++, o += 7) {
    const a = WAY[j * 3], b = WAY[j * 3 + 1], c = WAY[j * 3 + 2], x = a * F[0] + b * F[3] + c * F[6], y = a * F[1] + b * F[4] + c * F[7], z = a * F[2] + b * F[5] + c * F[8]; W[j * 3] = x; W[j * 3 + 1] = y; W[j * 3 + 2] = z;
    const tx = x > 1e-6 ? (X1 - px) / x : x < -1e-6 ? (R - px) / x : 1e9, ty = y > 1e-6 ? (Y1 - py) / y : y < -1e-6 ? (R - py) / y : 1e9, tz = z > 1e-6 ? (Z1 - pz) / z : z < -1e-6 ? (R - pz) / z : 1e9, wall = Math.max(0, tx < ty ? (tx < tz ? tx : tz) : ty < tz ? ty : tz);
    let q = px + x * reach, r = py + y * reach, s = pz + z * reach; q = q < R ? R : q > X1 ? X1 : q; r = r < R ? R : r > Y1 ? Y1 : r; s = s < R ? R : s > Z1 ? Z1 : s;
    let m = (q - ax) * (q - ax) + (r - ay) * (r - ay) + (s - az) * (s - az); if (two) { const g = (q - bx) * (q - bx) + (r - by) * (r - by) + (s - bz) * (s - bz); if (g < m) m = g; }
    const U = K[o] - K[o + 1] * b * F[12] + K[o + 2] * (x * F[9] + y * F[10] + z * F[11]) + K[o + 3] * z - (wall * i5 < 1 ? K[o + 4] * (1 - wall * i5) : 0) - (wall * i10 < 1 ? K[o + 5] * (1 - wall * i10) : 0) + K[o + 6] * Math.sqrt(m) * is;
    P[j] = U; if (U > big) big = U;
  }
  for (let j = 0; j < WAYS; j++) sum += P[j] = Math.exp(P[j] - big); for (let j = 0; j < WAYS; j++) P[j] /= sum;
}
const sideways = (j) => (level <= 1 && RING[j] === 2 ? 1 : 0);
// the same chances spelled out for the page: 24 ways, each with its direction and how far off straight away it is (deg)
export function likely(w, t, p, v, dodged) {
  if (!facing(eye, 0, w.past(t - WAIT, eye, 0), ...p, ...v, w.speed)) return null; odds(w.habits, dodged, ...p, w.top, w.speed);
  return Array.from(P, (chance, j) => ({ chance, off: RINGS[RING[j]][0], dir: [W[j * 3], W[j * 3 + 1], W[j * 3 + 2]] }));
}
// it asks its flight controller for top speed that way. How fast it goes up and down at most is something it was seen doing
const ask = new Float64Array(3);
function asks(A, o, top, climb, sink, k) {
  if (A[o + 22]) { // holding the stick: what it wants swings round with it, always as far off straight ahead as before
    const x = A[o + 3], y = A[o + 4], z = A[o + 5], sp = Math.sqrt(x * x + y * y + z * z); if (sp > 3) { const ux = x / sp, uy = y / sp, uz = z / sp, d = A[o + 13] * ux + A[o + 14] * uy + A[o + 15] * uz, nx = A[o + 13] - ux * d, ny = A[o + 14] - uy * d, nz = A[o + 15] - uz * d, l = Math.sqrt(nx * nx + ny * ny + nz * nz), c = A[o + 22] - 2; if (l > 1e-4) { const q = Math.sqrt(Math.max(0, 1 - c * c)) / l; A[o + 13] = ux * c + nx * q; A[o + 14] = uy * c + ny * q; A[o + 15] = uz * c + nz * q; } }
  }
  A[o + 16] += (A[o + 13] - A[o + 16]) * k; A[o + 17] += (A[o + 14] - A[o + 17]) * k; A[o + 18] += (A[o + 15] - A[o + 18]) * k;
  const s = top / (Math.sqrt(A[o + 16] * A[o + 16] + A[o + 17] * A[o + 17] + A[o + 18] * A[o + 18]) + 1e-6), z = A[o + 18] * s; ask[0] = A[o + 16] * s; ask[1] = A[o + 17] * s; ask[2] = z < -sink ? -sink : z > climb ? climb : z;
}

// ---------------- what's it up to? ----------------
// A few stories side by side: which way it wants to go and since when. Every picture, each could have turned any which way since the
// last one. A second later most of those have died out, because they'd have it leaning differently from what the camera saw.
const pool = new Float64Array((STORIES + WAYS + 1) * S), eye = new Float64Array(12), want = new Float64Array(3);
// it wants to end up at top speed and it's pushing this way, so this is where it's headed
function headed(v, up, T, top) {
  const x = up[0] * T, y = up[1] * T, z = up[2] * T - GR, a = x * x + y * y + z * z, b = x * v[0] + y * v[1] + z * v[2], c = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] - top * top, d = b * b - a * c, s = d > 0 && a > 1e-9 ? Math.max(0, (Math.sqrt(d) - b) / a) : 0;
  want[0] = v[0] + s * x; want[1] = v[1] + s * y; want[2] = v[2] + s * z; const l = Math.sqrt(want[0] * want[0] + want[1] * want[1] + want[2] * want[2]) || 1; for (let i = 0; i < 3; i++) want[i] /= l;
}
export class Mind {
  constructor(A, n, t) { this.A = A; this.n = n; this.t = t; }
  clone() { return new Mind(this.A.slice(), this.n, this.t); }
  static start(t, p, v, up, T, top) {
    const A = new Float64Array(STORIES * S); for (let i = 0; i < 3; i++) { A[i] = p[i]; A[3 + i] = v[i]; A[6 + i] = up[i]; } A[12] = T; const m = new Mind(A, 1, t); headed(v, up, T, top); for (let i = 0; i < 3; i++) A[13 + i] = A[16 + i] = want[i]; A[19] = 0.2; A[21] = 1; return m;
  }
  // a new picture: where it is, how fast, which way its up points (give or take `fuzz`), how hard it pushes
  see(t, p, v, up, T, fuzz, w) {
    const dt = t - this.t, A = this.A, L = pool; if (dt <= 1e-4) return; if (dt > 0.2) { const m = Mind.start(t, p, v, up, T, w.top); this.A = m.A; this.n = 1; this.t = t; return; }
    const px = A[0], py = A[1], pz = A[2], vx = A[3], vy = A[4], vz = A[5], k = w.past(t - dt / 2 - WAIT, eye, 0), on = facing(eye, 0, k, px, py, pz, vx, vy, vz, w.speed), H = w.habits; let n = 0, best = 0; const turn = [0, 0];
    for (let i = 0; i < this.n; i++) {
      const o = i * S, a = n * S; for (let c = 0; c < S; c++) L[a + c] = A[o + c]; if (A[o + 21] > A[best * S + 21]) best = i;
      if (on) { const h = A[o + 22] ? lets(A[o + 19]) * dt * 10 : Math.min(0.9, Math.max(0.02, H.h[(alarm * 2 + A[o + 20]) * 8 + ageBin(A[o + 19])])) * dt * 10, g = A[o + 21] * h; turn[A[o + 20]] += g; L[a + 21] -= g; } L[a + 19] += dt; n++;
    }
    const all = turn[0] + turn[1];
    if (all > 1e-4) { // it may have turned: one new story for every way it could have gone
      const b = best * S; branch.fill(0); for (let q = 0; q < 2; q++) if (turn[q] > 1e-5) { odds(H, q, px, py, pz, w.top, w.speed); for (let j = 0; j < WAYS; j++) branch[j] += 0.9 * turn[q] * P[j]; }
      for (let j = 0; j < WAYS; j++) {
        const g = branch[j] + (0.1 * all) / WAYS; if (g < 0.006 * all) continue; const a = n * S; for (let c = 0; c < 13; c++) L[a + c] = A[b + c];
        let x = W[j * 3] + G.gauss(w.rng) * 0.05, y = W[j * 3 + 1] + G.gauss(w.rng) * 0.05, z = W[j * 3 + 2] + G.gauss(w.rng) * 0.05; const l = 1 / Math.sqrt(x * x + y * y + z * z); L[a + 13] = x * l; L[a + 14] = y * l; L[a + 15] = z * l; L[a + 16] = A[b + 16]; L[a + 17] = A[b + 17]; L[a + 18] = A[b + 18]; L[a + 19] = dt / 2; L[a + 20] = sideways(j); L[a + 21] = g; L[a + 22] = 0; n++;
      }
    }
    if (w.person) { // or it isn't after anything and just holds the stick: the same push, as seen from where it sits
      const b = best * S, a = n * S, sp = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); if (sp > 8) { headed(v, up, T, w.top); for (let c = 0; c < 13; c++) L[a + c] = A[b + c]; for (let c = 0; c < 3; c++) L[a + 13 + c] = L[a + 16 + c] = want[c]; L[a + 19] = 0.2; L[a + 20] = 0; L[a + 21] = HOLD; L[a + 22] = 2 + Math.max(-0.2, Math.min(0.9995, (want[0] * v[0] + want[1] * v[1] + want[2] * v[2]) / sp)); n++; }
    }
    const m = dt > 0.034 ? 2 : 1, d = dt / m, kh = 1 - Math.exp(-d / 0.06), kT = 1 - Math.exp(-d / 0.04), f2 = 1 / (fuzz * fuzz); let sum = 0;
    for (let i = 0; i < n; i++) {
      const o = i * S; for (let c = 0; c < m; c++) { asks(L, o, w.top, w.climb, w.sink, kh); fly(L, o, ask[0], ask[1], ask[2], d, kT); }
      const dT = L[o + 12] - T, e = (1 - (L[o + 6] * up[0] + L[o + 7] * up[1] + L[o + 8] * up[2])) * f2 + (dT * dT) / 7200; sum += L[o + 21] *= Math.exp(-Math.min(18, e));
    }
    if (!(sum > 1e-30)) { const q = Mind.start(t, p, v, up, T, w.top); this.A = q.A; this.n = 1; this.t = t; return; }
    const keep = Math.min(n, STORIES); // the likeliest survive
    for (let i = 0; i < n; i++) rank[i] = i; for (let i = 0; i < keep; i++) { let b = i; for (let j = i + 1; j < n; j++) if (L[rank[j] * S + 21] > L[rank[b] * S + 21]) b = j; const x = rank[i]; rank[i] = rank[b]; rank[b] = x; }
    sum = 0; for (let i = 0; i < keep; i++) sum += L[rank[i] * S + 21];
    for (let i = 0; i < keep; i++) { const o = i * S, a = rank[i] * S; for (let c = 6; c < S; c++) A[o + c] = L[a + c]; for (let c = 0; c < 3; c++) { A[o + c] = p[c]; A[o + 3 + c] = v[c]; } A[o + 21] /= sum; }
    this.n = keep; this.t = t;
  }
}
const branch = new Float64Array(WAYS), rank = new Int32Array(STORIES + WAYS + 1);

// ---------------- what could come next? ----------------
const herd = new Float64Array(FUTURES * S), seen = new Float64Array((STEPS + 12) * 12), counts = new Int32Array(STEPS + 12), beat = new Int32Array(FUTURES);
// let a dozen of the stories fly on. X gets where each is, step by step. The first `lead` steps only catch up with now
function futures(X, lead, w, rnd, own) {
  const N = STEPS + lead, kh = 1 - Math.exp(-STEP / 0.06), kT = 1 - Math.exp(-STEP / 0.04), H = w.habits, HZ = H.h, V = w.speed, { top, climb, sink } = w;
  for (let k = 0; k < N; k++) {
    for (let m = 0; m < own; m++) {
      const o = m * S;
      if ((k + beat[m]) % 3 === 0 && facing(seen, k * 12, counts[k], herd[o], herd[o + 1], herd[o + 2], herd[o + 3], herd[o + 4], herd[o + 5], V) && rnd() < (herd[o + 22] ? lets(herd[o + 19]) : HZ[(alarm * 2 + herd[o + 20]) * 8 + ageBin(herd[o + 19])]) * 30 * STEP) {
        odds(H, herd[o + 20], herd[o], herd[o + 1], herd[o + 2], top, V); let q = rnd(), i = 0; while (i < WAYS - 1 && (q -= P[i]) > 0) i++; herd[o + 13] = W[i * 3]; herd[o + 14] = W[i * 3 + 1]; herd[o + 15] = W[i * 3 + 2]; herd[o + 20] = sideways(i); herd[o + 19] = 0; herd[o + 22] = 0;
      }
      asks(herd, o, top, climb, sink, kh); fly(herd, o, ask[0], ask[1], ask[2], STEP, kT); herd[o + 19] += STEP;
      if (k >= lead) { const q = (m * STEPS + k - lead) * 3; X[q] = herd[o]; X[q + 1] = herd[o + 1]; X[q + 2] = herd[o + 2]; }
    }
  }
}

// The habits belong to one pilot. When it's a person flying, only OWN of the dozen are stories. The rest know nothing about pilots: they keep
// going the way it's rolling right now, give or take an odd push of SPREAD m/s^2, in pairs so together they stay centred. Against people that
// catches sooner. Against the pilot they know it's far worse, because that one's habits are worth more than any physics
const odd = [0, 0, 0];
function plain(X, roll, rnd) { // roll: where it's going, a point every 0.05 s
  for (let m = OWN; m < FUTURES; m++) {
    const s = (m - OWN) % 2 ? -1 : 1; if (s > 0) for (let c = 0; c < 3; c++) odd[c] = G.gauss(rnd) * SPREAD;
    for (let k = 0; k < STEPS; k++) { const t = (k + 1) * STEP, f = t / 0.05, i = Math.min(roll.length - 2, Math.floor(f)), u = Math.min(1, f - i), q = (m * STEPS + k) * 3; for (let c = 0; c < 3; c++) { const x = roll[i][c] + (roll[i + 1][c] - roll[i][c]) * u + (s * odd[c] * t * t) / 2; X[q + c] = x < R ? R : x > ROOM[c] - R ? ROOM[c] - R : x; } }
  }
}

// ---------------- who can be there? ----------------
// A path is 6 numbers a step: where and how fast. `body` is 13 numbers, see `fly`
const mover = new Float64Array(S), kSpin = 1 - Math.exp(-STEP / 0.04);
function path(Y, y, body, px, py, pz, V) { for (let c = 0; c < 13; c++) mover[c] = body[c]; for (let k = 0; k < STEPS; k++, y += 6) { flyPush(mover, 0, px, py, pz, V, STEP, kSpin); for (let c = 0; c < 6; c++) Y[y + c] = mover[c]; } }
// how far off a meeting still counts: soon, only a tag does. Later there's time to correct, once it's clear which future it is
const REACH = new Float64Array(STEPS), R2 = new Float64Array(STEPS), LATER = new Float64Array(STEPS), PUSH = 75, LINE = 0.35; let when = 0, line = 0; // LINE: against a person, being well lined up already is worth something too
function meets(X, m, Y, y) { // 0 to 1: how well one path meets one future. Sooner is better
  let best = 14; for (let k = 0, a = m * STEPS * 3, b = y; k < STEPS && LATER[k] < best; k++, a += 3, b += 6) { const dx = X[a] - Y[b], dy = X[a + 1] - Y[b + 1], dz = X[a + 2] - Y[b + 2], d2 = dx * dx + dy * dy + dz * dz; let c = LATER[k] + (line * d2) / R2[k]; if (d2 > R2[k]) { const e = Math.sqrt(d2) - REACH[k]; if (e > 5) continue; c += e * e * 0.694; } if (c < best) { best = c; when = k; } } return best < 14 ? Math.exp(-best) : 0;
}
// fly somebody's last word forward by a few hundredths of a second, to where they must be by now
export function catchUp(body, push, secs, V) { const n = Math.max(1, Math.round(secs * 60)), dt = secs / n, k = 1 - Math.exp(-dt / 0.04), p = push || [0, 0, 0]; for (let i = 0; i < n; i++) flyPush(body, 0, p[0], p[1], p[2], V, dt, k); return body; }
const CANDS = FUTURES + 1, LONG = STEPS * 6;
export class Tell {
  constructor(set, speed, seed) {
    setKit(set); for (let k = 0; k < STEPS; k++) { const t = (k + 1) * STEP, q = Math.max(0, t - 0.25); REACH[k] = 0.85 * ENV.tag + 22.5 * q * q; R2[k] = REACH[k] ** 2; LATER[k] = t / 0.6; }
    this.speed = speed; this.rng = G.mulberry32(seed); const F64 = (n) => new Float64Array(n);
    this.X = F64(FUTURES * STEPS * 3); this.Y = F64(LONG); this.Z = F64(LONG); this.T = F64(LONG); // futures, my path, my partner's, one being tried
    this.cov = F64(CANDS * FUTURES); this.at = new Int32Array(CANDS * FUTURES); this.C = F64(CANDS * 3); this.best = F64(CANDS * 3); this.J = F64(CANDS);
    this.mine = F64(FUTURES); this.theirs = F64(FUTURES); this.push = null; this.hope = 0; this.t = -9;
  }
  clear() { this.push = null; this.hope = 0; }
  // what the red gets to see from here on: the past is known, after that it's whatever the two are about to do
  look(lead, now, w, mine, theirs) {
    for (let k = 0; k < STEPS + lead; k++) {
      const e = k * 12, s = k + 1 - lead - WAIT / STEP; if (s <= 0) { counts[k] = w.past(now + s * STEP, seen, e); continue; }
      const a = Math.max(0, Math.floor(s) - 1) * 6, b = a + 6; let n = 0; for (const Y of [mine, theirs]) { if (!Y) continue; const o = e + n * 6; for (let c = 0; c < 3; c++) { const v = (Y[a + 3 + c] + Y[b + 3 + c]) / 2; seen[o + 3 + c] = v; seen[o + c] = (Y[a + c] + Y[b + c]) / 2 + v * WAIT; } n++; } counts[k] = n;
    }
  }
  // Every future that somebody in this spot could still reach puts a push forward, and so does carrying on. How much does each add to
  // what's covered already? Leaves the best version of each in this.best and its score in this.J
  weigh(body, left, now, tries) {
    const { X, T, C, cov, at, best, J } = this, V = this.speed; let n = 0; J.fill(-1);
    for (let m = 0; m < FUTURES; m++) for (let k = 0; k < STEPS; k++) {
      const t = (k + 1) * STEP, s = t > 0.13 ? t - 0.13 : 0, o = (m * STEPS + k) * 3, x = X[o] - body[0] - body[3] * t, y = X[o + 1] - body[1] - body[4] * t, z = X[o + 2] - body[2] - body[5] * t, l = Math.sqrt(x * x + y * y + z * z); if (l > 0.5 * PUSH * s * s + ENV.tag / 2) continue;
      let q = 2 / Math.max(1e-3, s * s); if (l * q > PUSH) q = PUSH / l; C[n * 3] = x * q; C[n * 3 + 1] = y * q; C[n * 3 + 2] = z * q; n++; break;
    }
    const keep = now ? n : -1; if (now) { for (let c = 0; c < 3; c++) C[n * 3 + c] = now[c]; n++; }
    for (let j = 0; j < n; j++) for (let it = 0; it < (j === keep ? 1 : tries); it++) {
      path(T, 0, body, C[j * 3], C[j * 3 + 1], C[j * 3 + 2], V); let s = 0; for (let m = 0; m < FUTURES; m++) { const g = meets(X, m, T, 0); cov[j * FUTURES + m] = g; at[j * FUTURES + m] = when; if (g > left[m]) s += g - left[m]; } if (j === keep) s *= 1.03;
      if (s > J[j]) { J[j] = s; for (let c = 0; c < 3; c++) best[j * 3 + c] = C[j * 3 + c]; }
      if (it + 1 >= tries || j === keep) continue; // nudge it by what it still misses by, and look again
      let dx = 0, dy = 0, dz = 0, sum = 0; for (let m = 0; m < FUTURES; m++) { const g = cov[j * FUTURES + m] - left[m]; if (g < 1e-4) continue; const k = at[j * FUTURES + m], s1 = Math.max(0.1, (k + 1) * STEP - 0.13), q = (2 * g) / (s1 * s1), a = (m * STEPS + k) * 3, b = k * 6; dx += q * (X[a] - T[b]); dy += q * (X[a + 1] - T[b + 1]); dz += q * (X[a + 2] - T[b + 2]); sum += g; }
      if (sum < 1e-9) break; let x = C[j * 3] + dx / sum, y = C[j * 3 + 1] + dy / sum, z = C[j * 3 + 2] + dz / sum; const l = Math.sqrt(x * x + y * y + z * z); if (l > PUSH) { x *= PUSH / l; y *= PUSH / l; z *= PUSH / l; } C[j * 3] = x; C[j * 3 + 1] = y; C[j * 3 + 2] = z;
    }
    return n;
  }
  // me: 13 numbers. mate: { body, push } or null, as it last said over the radio. w: what's known about the red and who it can see. roll: where it's going if nothing changes
  think(mind, now, me, mate, w, roll) {
    const { X, Y, Z, J, best, mine, theirs, rng } = this, V = this.speed, lead = Math.max(0, Math.min(11, Math.round((now - mind.t) / STEP))), own = w.person && roll ? OWN : FUTURES; this.t = now; line = w.person ? LINE : 0;
    const p0 = this.push || [0, 0, 0]; path(Y, 0, me, p0[0], p0[1], p0[2], V); if (mate) { const q = mate.push || [0, 0, 0]; path(Z, 0, mate.body, q[0], q[1], q[2], V); }
    this.look(lead, now, w, Y, mate ? Z : null);
    { const A = mind.A; let u = rng() / own, s = A[21], j = 0; for (let m = 0; m < own; m++) { while (s < u + m / own && j < mind.n - 1) s += A[++j * S + 21]; for (let c = 0; c < S; c++) herd[m * S + c] = A[j * S + c]; beat[m] = Math.floor(rng() * 3); } }
    futures(X, lead, w, rng, own); if (own < FUTURES) plain(X, roll, rng);
    // Its word is a moment old by the time it's here. So first work out what the partner will be doing by now, then fill in around that
    theirs.fill(0);
    if (mate) {
      if (this.push) for (let m = 0; m < FUTURES; m++) mine[m] = meets(X, m, Y, 0); else mine.fill(0); const n = this.weigh(mate.body, mine, mate.push, 1); let b = -1; for (let j = 0; j < n; j++) if (b < 0 || J[j] > J[b]) b = j;
      this.pal = b < 0 ? null : [best[b * 3], best[b * 3 + 1], best[b * 3 + 2]]; if (this.pal) { path(Z, 0, mate.body, this.pal[0], this.pal[1], this.pal[2], V); for (let m = 0; m < FUTURES; m++) theirs[m] = meets(X, m, Z, 0); }
    } else this.pal = null;
    const n = this.weigh(me, theirs, this.push, 2); let b = -1; for (let j = 0; j < n; j++) if (J[j] >= 0 && (b < 0 || J[j] > J[b])) b = j; if (b < 0) { this.clear(); return; }
    const p = (this.push = [best[b * 3], best[b * 3 + 1], best[b * 3 + 2]]); path(Y, 0, me, p[0], p[1], p[2], V); let h = 0; for (let m = 0; m < FUTURES; m++) { mine[m] = meets(X, m, Y, 0); h += Math.max(mine[m], theirs[m]); } this.hope = h / FUTURES;
  }
}
