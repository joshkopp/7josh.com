// How a tagger imagines a drone flying: one step at a time, with the flight controller, motors and drag it thinks that drone has.
// tell.js and people.js fly their stories with this.
import { BODY, g as GR } from './drone.js';
import { ROOM, R } from './geom.js';

// It knows its own drone and its partner's: they're the same model. What the red is made of it can only guess, and correct while it watches.
// So there are two kits, and whoever is being imagined flies with theirs. drag: how much more air it seems to catch than the guess
let PG = 0, MOST = 0, GP = 0, LIN = 0, QUAD = 0, WN = 0, KV = 0, LATE = 0, L20 = 0, L7 = 0;
export function kitOf(set, drag = 1) {
  const wn = Math.min(14, 1 / (2.2 * set.lag)), late = (1.8 / wn) * (1 + Math.max(0, set.tilt - 38) / 57.3) + set.lag; return { pg: set.power * GR, gp: 1 / (set.pitch * Math.sqrt((set.power * BODY.m * GR) / 4 / BODY.kf)), lin: (drag * BODY.lin) / BODY.m, quad: (drag * set.quad) / BODY.m, wn, late };
}
export function use(k) { PG = k.pg; MOST = 0.92 * PG; GP = k.gp; LIN = k.lin; QUAD = k.quad; WN = k.wn; KV = WN / 3.6; LATE = k.late; L20 = 20 * LATE; L7 = 7.5 * LATE; }
const roomTo = (gap, b, l) => (gap > 0 ? Math.sqrt(l * l + 2 * b * gap) - l : 0); // the fastest it may head for a wall that's this far off
// one step of one drone at A[o..o+12], asked to fly at (wx, wy, wz)
export function fly(A, o, wx, wy, wz, dt, kT) {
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
export function flyPush(A, o, px, py, pz, V, dt, kT) {
  const vx = A[o + 3], vy = A[o + 4], vz = A[o + 5], l = Math.sqrt(px * px + py * py + pz * pz) + 1e-6, ux = px / l, uy = py / l, uz = pz / l, sp = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-3, D = LIN + QUAD * sp, qx = D * vx, qy = D * vy, qz = D * vz + GR, b = ux * qx + uy * qy + uz * qz, w = b * b - (qx * qx + qy * qy + qz * qz);
  let a = Math.sqrt(Math.max(0, w + MOST * MOST)) - b; const nx = a * ux + qx, ny = a * uy + qy, nz = a * uz + qz, f = (vx * nx + vy * ny + vz * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6), most = f > 0 ? MOST * Math.max(0, 1 - f * GP) : MOST;
  a = Math.min(l * 1.15, Math.max(0, Math.sqrt(Math.max(0, w + most * most)) - b)); let gx = ux * a, gy = uy * a, gz = uz * a; const al = (gx * vx + gy * vy + gz * vz) / sp, m = KV * (V - sp); if (al > m) { const q = (al - m) / sp; gx -= vx * q; gy -= vy * q; gz -= vz * q; }
  fly(A, o, vx + gx / KV, vy + gy / KV, vz + gz / KV, dt, kT);
}

