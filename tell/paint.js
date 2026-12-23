// The view, and everything drawn on top of the wash: pencil for the place, dots for what's only a guess, solid ink for what happened.
import { dot, sub, cross, len, clamp, flyTime, ROOM, ENV, TAU } from './geom.js';

export const INK = ['14,44,150', '4,84,46', '176,22,14'], PENCIL = '10,15,25', PAPER = '246,249,249'; // blue, green, red: the wash, undiluted
const ease = (t) => t * t * (3 - 2 * t), step = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));

// ---------------- where to look from ----------------
// Always from above and to the side, turned so that blue is on the left and green on the right, and as close as fits. fit: how much of
// the painting the three of them may take up
export class View {
  constructor(fit = 0.81) { this.fit = fit; this.az = 0; this.pitch = -0.88; this.at = null; this.vel = [0, 0, 0]; this.off = [0, 0, 0]; this.D = 240; this.box = [0, 0, 100, 100]; this.f = 100; this.aim(); }
  aim() { const c = Math.cos(this.pitch); this.F = [c * Math.cos(this.az), c * Math.sin(this.az), Math.sin(this.pitch)]; this.R = [Math.sin(this.az), -Math.cos(this.az), 0]; this.U = cross(this.R, this.F); }
  frame(box) { this.box = box; this.cx = box[0] + box[2] / 2; this.cy = box[1] + box[3] / 2; this.f = Math.max(box[2], box[3]) / 2 / Math.tan(0.47); this.tall = clamp((box[3] / box[2] - 0.8) / 0.6, 0, 1); }
  // A, B: the two taggers. red: what they're after, or where the last one was. dt: seconds here, ds: seconds in the sky
  follow(A, B, red, vel, dt, ds, near = 50) {
    const fresh = !this.at; if (fresh) { this.at = red.slice(); this.vel = vel.slice(); dt = 9; }
    // keep up with it, but not so tightly that its dodges stop showing
    const kv = 1 - Math.exp(-ds / 0.5), kp = 1 - Math.exp(-ds / 0.22 - dt / 0.9); for (let i = 0; i < 3; i++) { this.vel[i] += (vel[i] - this.vel[i]) * kv; this.at[i] += this.vel[i] * ds; this.at[i] += (red[i] - this.at[i]) * kp; }
    const dx = B[0] - A[0], dy = B[1] - A[1], h = Math.hypot(dx, dy); // which way is left to right?
    if (h > 5) { let e = Math.atan2(dx, -dy) - 0.75 * this.tall - this.az; e = Math.atan2(Math.sin(e), Math.cos(e)); const m = fresh ? 9 : 1.1 * dt * clamp((h - 5) / 20, 0.15, 1); this.az += clamp(e * (1 - Math.exp(-dt / 0.5)), -m, m); }
    this.aim(); const { F, R, U } = this, q = [A, B, this.at, this.at.map((x, i) => clamp(x + this.vel[i] * 0.45, 0, ROOM[i]))].map((p) => { const e = sub(p, this.at); return [dot(e, R), dot(e, U), dot(e, F)]; }), mid = (i) => (Math.min(...q.map((p) => p[i])) + Math.max(...q.map((p) => p[i]))) / 2, w = [mid(0) * 0.72, mid(1) * 0.72];
    const kc = 1 - Math.exp(-dt / 0.45); for (let i = 0; i < 3; i++) this.off[i] += (R[i] * w[0] + U[i] * w[1] - this.off[i]) * kc;
    const o = [dot(this.off, R), dot(this.off, U)], tx = ((this.box[2] / 2) * this.fit) / this.f, ty = ((this.box[3] / 2) * this.fit) / this.f; let D = near; for (const p of q) D = Math.max(D, Math.abs(p[0] - o[0]) / tx - p[2], Math.abs(p[1] - o[1]) / ty - p[2]);
    this.D += (Math.min(D, 330) - this.D) * (1 - Math.exp(-dt / (D > this.D ? 0.3 : 0.7))); this.eye = this.at.map((x, i) => x + this.off[i] - F[i] * this.D);
  }
  ride(b, red, dt) { // over a tagger's shoulder instead
    const e = sub(red, b.p), l = len(e) || 1, F = e.map((x) => x / l); F[2] = clamp(F[2], -0.8, 0.8); const k = 1 - Math.exp(-dt / 0.12), G = this.F.map((x, i) => x + (F[i] - x) * k), m = len(G) || 1; this.F = G.map((x) => x / m); const h = Math.hypot(this.F[0], this.F[1]) || 1; this.R = [this.F[1] / h, -this.F[0] / h, 0]; this.U = cross(this.R, this.F); this.az = Math.atan2(this.F[1], this.F[0]);
    const [, , w, t] = this.box, far = (4.4 * this.f) / (0.27 * Math.min(w, t)), up = ((0.26 * t) / this.f) * far; // so that it always takes up the same part of the picture, low in the middle
    this.eye = b.p.map((x, i) => x - this.F[i] * far + this.U[i] * up); this.at = red.slice(); this.D = l + far; this.off = [0, 0, 0];
  }
  see(p) { const e = sub(p, this.eye), z = dot(e, this.F); if (z < 0.5) return null; const k = this.f / z; return [this.cx + dot(e, this.R) * k, this.cy - dot(e, this.U) * k, k, z]; }
  // the sheet of air through a point, square to the view: which spot in the sky is under this spot of the painting?
  sheet(p) { const z = Math.max(4, dot(sub(p, this.eye), this.F)), k = z / this.f; return { o: this.eye.map((x, i) => x + this.F[i] * z - this.R[i] * this.cx * k + this.U[i] * this.cy * k), x: this.R.map((v) => v * k), y: this.U.map((v) => -v * k), k }; }
}

// ---------------- who gets where first ----------------
// M: { p, v, top } of the red, team: [{ p, v }] with their top speed S, A: how hard everybody can swing round, lead: which of the two team[0] is
export const race = (M, x, y, z) => [flyTime(M.p, M.v, M.top, M.A, x, y, z) + ENV.tag / M.top, flyTime(M.team[0].p, M.team[0].v, M.S, M.A, x, y, z), M.team[1] ? flyTime(M.team[1].p, M.team[1].v, M.S, M.A, x, y, z) : 99];
// paint the air around the red in the colour of whoever would be there first. The sooner, the stronger. want: blue, green and red ink for a grid of n x n spots
export function land(want, n, V, M) {
  const [x0, y0, w, h] = V.box, s = V.sheet(M.p), view = w * s.k, soft = Math.max(0.05, (0.05 * view) / 50), pale = (0.62 * Math.max(view, h * s.k)) / 50;
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o += 3) {
    const X = x0 + ((i + 0.5) / n) * w, Y = y0 + ((j + 0.5) / n) * h, x = s.o[0] + s.x[0] * X + s.y[0] * Y, y = s.o[1] + s.x[1] * X + s.y[1] * Y, z = s.o[2] + s.x[2] * X + s.y[2] * Y, edge = step(-1, 7, Math.min(x, ROOM[0] - x, y, ROOM[1] - y, z, ROOM[2] - z)); if (edge <= 0) continue;
    const [r, a, b] = race(M, x, y, z), t = Math.min(a, b), m = (t - r) / soft, mine = 1 / (1 + Math.exp((a - b) / (0.45 * soft))), q = step(0, 1, -m) * (0.16 + 0.84 * Math.exp(-t / pale)) * edge;
    want[o + M.lead] = q * mine; want[o + 1 - M.lead] = q * (1 - mine); want[o + 2] = step(0, 1, m) * (0.16 + 0.84 * Math.exp(-r / pale)) * edge;
  }
}
// caught t seconds ago, at c on the page: the winner's ink runs over everything, then dries
export function flood(want, n, V, c, by, t) {
  const [x0, y0, w, h] = V.box; if (t < 2) for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o += 3) { const e = Math.hypot(x0 + ((i + 0.5) / n) * w - c[0], y0 + ((j + 0.5) / n) * h - c[1]), k = step(0, 0.25 * w, 1.5 * t ** 0.7 * Math.max(w, h) - e) * 0.95 * (1 - step(0.5, 1.6, t)); for (let q = 0; q < 3; q++) want[o + q] = Math.max(want[o + q] * (t < 1.2 ? 1 - step(0, 1, k * 2) : 1), q === by ? k * (0.35 + 0.65 * Math.exp(-e / (0.4 * w))) : 0); }
}
// the pool of ink a catch leaves behind, for the wash
export const pool = (s, by, t, K) => ({ x: s[0] * K, y: s[1] * K, r: Math.max(6, s[2]) * 4.2 * K * (1 - Math.exp(-t / 0.12)), by, dark: 1 - step(0.8, 2.3, t) });
export const spots = (V, P, K) => P.map((p) => { const s = V.see(p); return s ? [s[0] * K, s[1] * K, clamp(s[2] * 3.1, 15, 90) * K] : [0, 0, 0]; }); // where to leave the paper bare
export const pace = (d) => 0.34 + 0.8 * step(16, 70, d); // slower the closer they get

// ---------------- pencil ----------------
const EDGES = []; for (let a = 0; a < 3; a++) for (const u of [0, 1]) for (const v of [0, 1]) { const p = [0, 0, 0], b = (a + 1) % 3, c = (a + 2) % 3; p[b] = u * ROOM[b]; p[c] = v * ROOM[c]; const q = p.slice(); q[a] = ROOM[a]; EDGES.push([p, q]); }
export function place(g, V) { // the ground, and the edges of the sky they may use
  g.lineCap = 'round'; for (let x = 0; x <= ROOM[0]; x += 20) for (let y = 0; y <= ROOM[1]; y += 20) { const s = V.see([x, y, 0]); if (!s || s[0] < -9 || s[1] < -9 || s[0] > V.cx * 2 + 99 || s[1] > V.cy * 2 + 300) continue; const r = clamp(s[2] * 0.32, 0.55, 2.2); g.fillStyle = `rgba(${PENCIL},.26)`; g.beginPath(); g.arc(s[0], s[1], r, 0, TAU); g.fill(); }
  g.strokeStyle = `rgba(${PENCIL},.20)`; g.lineWidth = 1; for (const [a, b] of EDGES) line(g, V, a, b, 14);
}
function line(g, V, a, b, n) { let was = null; g.beginPath(); for (let i = 0; i <= n; i++) { const s = V.see(a.map((x, k) => x + ((b[k] - x) * i) / n)); if (s && was) { g.moveTo(was[0], was[1]); g.lineTo(s[0], s[1]); } was = s; } g.stroke(); }
export function plumb(g, V, p, c) { // how high is it?
  const a = V.see(p), b = V.see([p[0], p[1], 0]); if (!a || !b) return; g.strokeStyle = `rgba(${c},.38)`; g.lineWidth = 1; g.setLineDash([1.5, 5]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); g.beginPath(); g.ellipse(b[0], b[1], b[2] * 1.7, b[2] * 1.7 * Math.abs(V.F[2]), 0, 0, TAU); g.stroke();
}

// ---------------- ink ----------------
// one brush stroke through these points: [x, y, pixels per metre]. Thick at the front, dry at the end
export function stroke(g, P, wide, c, dark = 0.8, parts = 18) {
  const n = P.length; if (n < 3) return; const L = [], M = [];
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let x = b[1] - a[1], y = a[0] - b[0]; const l = Math.hypot(x, y) || 1, u = i / (n - 1), w = (Math.min(15, wide * P[i][2]) * (1 - u) ** 0.8 * (0.93 + 0.07 * Math.sin(i * 0.9))) / 2; x *= w / l; y *= w / l; L.push([P[i][0] + x, P[i][1] + y]); M.push([P[i][0] - x, P[i][1] - y]); }
  for (let q = 0; q < parts; q++) { const a = Math.floor((q * (n - 1)) / parts), b = Math.floor(((q + 1) * (n - 1)) / parts); if (b <= a) continue; g.fillStyle = `rgba(${c},${(dark * (1 - q / parts) ** 1.3).toFixed(3)})`; g.beginPath(); g.moveTo(...L[a]); for (let i = a + 1; i <= b; i++) g.lineTo(...L[i]); for (let i = b; i >= a; i--) g.lineTo(...M[i]); g.closePath(); g.fill(); }
}
const CORNER = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
// m: its rotation, body axes as columns. Drawn wider than it is, so that drones about to touch look like it
export function drone(g, V, p, m, c, wide = 4.4, least = 21, a = 1) {
  const s = V.see(p); if (!s) return; const k = s[2], S = Math.max(wide, least / k), at = (x, y, z = 0) => V.see([p[0] + (m[0] * x + m[1] * y + m[2] * z) * S, p[1] + (m[3] * x + m[4] * y + m[5] * z) * S, p[2] + (m[6] * x + m[7] * y + m[8] * z) * S]);
  g.lineCap = g.lineJoin = 'round'; const M = CORNER.map(([x, y]) => at(x * 0.3, y * 0.3)); if (M.some((q) => !q)) return;
  g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = Math.max(1.6, 0.085 * S * k); for (const i of [0, 1]) { g.beginPath(); g.moveTo(M[i][0], M[i][1]); g.lineTo(M[i + 2][0], M[i + 2][1]); g.stroke(); }
  for (const [x, y] of CORNER) { g.beginPath(); for (let i = 0; i < 16; i++) { const w = (i / 16) * TAU, q = at(x * 0.3 + Math.cos(w) * 0.205, y * 0.3 + Math.sin(w) * 0.205, 0.05); if (!q) return; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); g.fillStyle = `rgba(${c},${0.34 * a})`; g.fill(); g.lineWidth = Math.max(1.1, 0.034 * S * k); g.stroke(); }
  g.fillStyle = `rgba(${c},${a})`; g.beginPath(); g.arc(s[0], s[1], Math.max(2, 0.105 * S * k), 0, TAU); g.fill();
}
// the same drone as a handful of camera pixels. see: where a point lands in the picture
export function pixels(g, see, p, m, c) {
  const at = (x, y) => see([p[0] + m[0] * x + m[1] * y, p[1] + m[3] * x + m[4] * y, p[2] + m[6] * x + m[7] * y]), s = see(p); if (!s) return; const M = CORNER.map(([x, y]) => at(x * 0.11, y * 0.11)); if (M.some((q) => !q)) return;
  for (const [x, y] of CORNER) { g.beginPath(); for (let i = 0; i < 12; i++) { const w = (i / 12) * TAU, q = at(x * 0.11 + Math.cos(w) * 0.085, y * 0.11 + Math.sin(w) * 0.085); if (!q) return; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); g.fillStyle = `rgba(${c},.6)`; g.fill(); }
  g.strokeStyle = `rgb(${c})`; g.lineWidth = Math.max(1, s[2] * 0.045); for (const i of [0, 1]) { g.beginPath(); g.moveTo(M[i][0], M[i][1]); g.lineTo(M[i + 2][0], M[i + 2][1]); g.stroke(); } g.fillStyle = `rgb(${c})`; g.beginPath(); g.arc(s[0], s[1], Math.max(1, s[2] * 0.055), 0, TAU); g.fill();
}
// where it may be in a moment: one row of dots per future, in the colour of whoever would be there
export function futures(g, V, X, cover, from, steps, off, fade) {
  const n = cover.length, N = X.length / 3 / n; for (let m = 0; m < n; m++) { const [who, sure] = cover[m], c = sure > 0.35 ? INK[who] : null; for (let k = Math.max(0, Math.ceil(from / 2) * 2); k < steps; k += 2) { const o = (m * N + k) * 3, s = V.see([X[o] - off[0], X[o + 1] - off[1], X[o + 2] - off[2]]); if (!s) continue; const u = 1 - k / steps, r = Math.max(1, s[2] * (0.12 + 0.16 * u)); g.fillStyle = `rgba(${c || PAPER},${(fade * (0.35 + 0.65 * u)).toFixed(3)})`; g.beginPath(); g.arc(s[0], s[1], r, 0, TAU); g.fill(); } }
}
export function plan(g, V, Y, from, steps, off, c, fade) { // the way a tagger is about to go
  g.strokeStyle = `rgba(${c},${(0.62 * fade).toFixed(3)})`; g.lineWidth = 1.6; g.beginPath(); let on = false; for (let k = from; k < steps; k++) { const s = V.see([Y[k * 6] - off[0], Y[k * 6 + 1] - off[1], Y[k * 6 + 2] - off[2]]); if (!s) continue; on ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); on = true; } g.stroke();
}
// caught: drops of the winner's ink fly off (the pool they leave is painted by the wash). t: seconds since
export function splash(g, V, p, v, c, t, seed) {
  const s = V.see(p); if (!s || t > 2.4) return; const k = Math.max(5.5, s[2]), out = 1 - Math.exp(-t / 0.12); let r = seed; const rnd = () => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) >>> 8) / 16777216; g.fillStyle = `rgba(${c},${(0.8 * (1 - step(0.9, 2.3, t))).toFixed(3)})`;
  const dx = dot(v, V.R), dy = -dot(v, V.U), l = Math.hypot(dx, dy) || 1; for (let i = 0; i < 46; i++) { const w = rnd() * TAU, far = (0.75 + 2.4 * rnd() ** 2) * k * 5.2 * out, x = s[0] + Math.cos(w) * far + (dx / l) * far * 0.8, y = s[1] + Math.sin(w) * far + (dy / l) * far * 0.8, q = Math.min(8, k * (0.05 + 0.5 * rnd() ** 4)), e = 1 + rnd() * 1.6; g.beginPath(); g.ellipse(x, y, q * e, q, Math.atan2(y - s[1], x - s[0]), 0, TAU); g.fill(); }
}
export { step };
