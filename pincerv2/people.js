// Where people go. The second book next to habits.js.
//
// Red's own pilot has habits A and B know by heart. People don't have those, and everybody is a bit different. But people aren't random
// either. So when a person is flying, the two of them ask one thing over and over: out of the 60 ways it could go from here, which one is
// it going to be? Every way gets points for a handful of reasons, and more points means it's likelier:
//
//   chance of a way = e^points / sum of all e^points,   points = how much each reason counts x how much of it this way has
//
// How much each reason counts is all there is to learn, 30 numbers, and it's learned from real flights (learn.js). Nobody's stick is ever
// read for that. Where somebody went is worked out from what the two cameras saw, and that's also all that ever gets written down (Notes).
import { PAD, R, ENV, clamp, flyTime } from './geom.js';
const RAD = Math.PI / 180;

// ---------------- the ways ----------------
// turn: degrees to the left of where it's going, up: how steep. kind 0: swing round and go straight on, 1: hold a turn, 2: keep doing exactly this, 3: brake, 4: go for the landing spot, straight or round one side
export const LIST = []; for (const up of [0, 40, -40]) for (const turn of [0, 20, -20, 45, -45, 75, -75, 110, -110, 150, -150, 180]) LIST.push({ kind: 0, turn, up });
for (const up of [72, -72]) for (const turn of [0, 90, -90, 180]) LIST.push({ kind: 0, turn, up }); for (const up of [0, 30, -30]) for (const turn of [1, -1]) LIST.push({ kind: 1, turn, up });
LIST.push({ kind: 1, turn: 0.45, up: 0 }, { kind: 1, turn: -0.45, up: 0 }, { kind: 2, turn: 0, up: 0 }, { kind: 3, turn: 0, up: 0 });
for (const [turn, up] of [[0, 0], [30, 0], [-30, 0], [65, 0], [-65, 0], [0, 32]]) LIST.push({ kind: 4, turn, up });
export const WHEN = [0.25, 0.5, 0.8, 1.2, 1.7, 2.3, 3, 4], T = WHEN.length, M = LIST.length, PATH = T * 3; // where it would be at these moments (s)
const DIR = LIST.map((l) => [Math.cos(l.turn * RAD) * Math.cos(l.up * RAD), Math.sin(l.turn * RAD) * Math.cos(l.up * RAD), Math.sin(l.up * RAD)]), at = [0, 0, 0];
// e: { p, v }, w: how fast it's turning (rad/s, left is positive), top: its top speed, A: how hard it can push sideways. x gets M paths
export function paths(e, w, top, A, x) {
  const { p, v } = e, h = Math.hypot(v[0], v[1]), sp = Math.hypot(h, v[2]) || 1, cx = h > 3 ? v[0] / h : 1, cy = h > 3 ? v[1] / h : 0, sink = -0.5 * top, climb = 0.67 * top;
  for (let j = 0; j < M; j++) {
    const l = LIST[j]; let o = j * PATH;
    if (l.kind === 0 || l.kind === 3) { // it can't turn on the spot either: push until it's moving that way, then coast
      const s = l.kind === 3 ? 0.1 * top : top, d = DIR[j], dx = (cx * d[0] - cy * d[1]) * s - v[0], dy = (cy * d[0] + cx * d[1]) * s - v[1], dz = clamp(d[2] * s, sink, climb) - v[2], ta = Math.sqrt(dx * dx + dy * dy + dz * dz) / A + 0.12;
      for (let k = 0; k < T; k++, o += 3) { const t = WHEN[k], f = t < ta ? (t * t) / (2 * ta) : t - ta / 2; x[o] = p[0] + v[0] * t + dx * f; x[o + 1] = p[1] + v[1] * t + dy * f; x[o + 2] = p[2] + v[2] * t + dz * f; }
    } else if (l.kind === 4) { // starts off that far to the side of the landing spot, and comes round to it
      const dt = 0.05, c0 = Math.cos(l.turn * RAD), s0 = Math.sin(l.turn * RAD); let vx = v[0], vy = v[1], vz = v[2], t = 0, k = 0; at[0] = p[0]; at[1] = p[1]; at[2] = p[2];
      while (k < T) {
        t += dt; let gx = PAD[0] - at[0], gy = PAD[1] - at[1], gz = PAD[2] + 3 - at[2]; const d = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1, off = t < 1.6 ? 1 : 0; gx /= d; gy /= d; gz = gz / d + off * Math.sin(l.up * RAD); if (off) { const q = gx * c0 - gy * s0; gy = gx * s0 + gy * c0; gx = q; }
        const n = top / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1), dx = gx * n - vx, dy = gy * n - vy, dz = clamp(gz * n, sink, climb) - vz, m = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, a = Math.min(1, (A * dt) / m) * (d < 6 ? 0 : 1); vx += dx * a; vy += dy * a; vz += dz * a; if (d > 6) { at[0] += vx * dt; at[1] += vy * dt; at[2] += vz * dt; }
        if (t >= WHEN[k] - 1e-6) { x[o] = at[0]; x[o + 1] = at[1]; x[o + 2] = at[2]; o += 3; k++; }
      }
    } else { // round and round
      const same = l.kind === 2, dt = 0.05, zt = same ? v[2] / sp : Math.sin(l.up * RAD); let a = Math.atan2(v[1], v[0]), s = sp, z = v[2] / sp, r = w, t = 0, k = 0; at[0] = p[0]; at[1] = p[1]; at[2] = p[2];
      while (k < T) {
        t += dt; s += (top - s) * 0.12; z += (zt - z) * 0.2; const c = Math.sqrt(Math.max(0, 1 - z * z)) * s; r += ((same ? w : (l.turn * A * 0.92) / Math.max(20, c)) - r) * 0.35; a += r * dt; at[0] += Math.cos(a) * c * dt; at[1] += Math.sin(a) * c * dt; at[2] += clamp(z * s, sink, climb) * dt;
        if (t >= WHEN[k] - 1e-6) { x[o] = at[0]; x[o + 1] = at[1]; x[o + 2] = at[2]; o += 3; k++; }
      }
    }
  }
  for (let i = 2; i < M * PATH; i += 3) if (x[i] < R) x[i] = R; // the ground is solid
  return x;
}

// ---------------- how has it been flying so far? ----------------
// Fed ten times a second with how fast it seems to be going. That's how they pick up on somebody during a single flight
export class Past {
  constructor(o) { this.t = -9; this.a = 0; this.w = 0; this.way = 0; this.since = 0; this.left = 0; this.all = 0; this.climb = 0; this.last = 0; this.flips = 0; if (o) Object.assign(this, o); }
  see(t, v) {
    const a = Math.atan2(v[1], v[0]), dt = t - this.t; if (dt < 0.02) return; if (dt > 0.5) { this.t = this.since = t; this.a = a; this.w = this.way = 0; return; }
    const d = Math.atan2(Math.sin(a - this.a), Math.cos(a - this.a)); if (Math.hypot(v[0], v[1]) > 8) this.w += (d / dt - this.w) * (1 - Math.exp(-dt / 0.15)); this.a = a; this.t = t; // w: how fast it's turning
    const way = this.w > 0.3 ? 1 : this.w < -0.3 ? -1 : 0, f = Math.exp(-dt / 8); if (way !== this.way) { if (way && way === -this.last) this.flips++; this.way = way; this.since = t; } if (way && t - this.since > 0.12) this.last = way; // which way it's turning, since when, and which way it turned last
    this.left = this.left * f + this.w * dt; this.all = this.all * f + Math.abs(this.w) * dt; this.climb = this.climb * Math.exp(-dt / 4) + (v[2] / 55) * dt; this.flips *= f; // more left than right? more up than down? how often does it change sides?
  }
}

// ---------------- the reasons ----------------
export const WHY = [
  'the way it’s going', 'turning back', 'straight on', 'steep', 'up', 'toward the middle height', 'left', 'the side it’s turning to', 'holding a turn', 'holding this turn', 'keeping at it', 'braking', // how it's flying
  'away from the nearest', 'away from it when it’s close', 'away from the other one', 'into the ground', 'toward the landing spot', 'open air', 'a small turn', 'left when it’s close', // the two of them, the ground and the landing spot
  'keeping at it, the longer it has', 'straight on, the longer it has', 'toward it when it’s near', 'toward it when nobody’s in between', 'the side it usually takes', 'climbing if it usually does', 'the side it took last', 'keeping at it if it’s jumpy', 'up when it’s low', 'up when it’s high', // what it did before
];
export const K = WHY.length, SHARP = 1.5; // SHARP: they go by their guesses a bit more firmly than the odds alone would say
// F gets M rows of K. H: its past. E: the taggers [{ p, v }], V: their speed, Ah: how hard they can push
export function reasons(e, H, top, E, V, Ah, x, F) {
  const { p, v } = e, h = Math.hypot(v[0], v[1]), sp = Math.hypot(h, v[2]) || 1, cx = h > 3 ? v[0] / h : 1, cy = h > 3 ? v[1] / h : 0, turning = clamp(H.w / 0.6, -1, 1), held = clamp((H.t - H.since) / 1.5, 0, 1); F.fill(0);
  const N = E.map((q) => { const a = p[0] - q.p[0], b = p[1] - q.p[1], c = p[2] - q.p[2], d = Math.sqrt(a * a + b * b + c * c) || 1e-6, u = [a / d, b / d, c / d], shut = (q.v[0] - v[0]) * u[0] + (q.v[1] - v[1]) * u[1] + (q.v[2] - v[2]) * u[2]; return { u, q, soon: Math.max(0, d - ENV.tag) / Math.max(shut, 0.25 * V) }; }).sort((a, b) => a.soon - b.soon), near = N.length ? Math.exp(-N[0].soon / 1.5) : 0;
  const gx = PAD[0] - p[0], gy = PAD[1] - p[1], gz = PAD[2] - p[2], gd = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1, close = Math.exp(-gd / 90); let shut = 0; for (const q of E) { const a = q.p[0] - p[0], b = q.p[1] - p[1], c = q.p[2] - p[2], d = Math.sqrt(a * a + b * b + c * c) || 1; if (d < gd + 15) shut = Math.max(shut, Math.exp(5 * ((a * gx + b * gy + c * gz) / d / gd - 1))); } // shut: is one of them in between?
  const usual = H.left / (H.all + 0.6), climbs = clamp(H.climb, -1, 1), jumpy = Math.min(1, H.flips / 4), low = clamp((30 - p[2]) / 20, 0, 1), high = clamp((p[2] - 85) / 20, 0, 1);
  for (let j = 0; j < M; j++) {
    const l = LIST[j], o = j * K, q = j * PATH, ux = x[q + 9] - p[0], uy = x[q + 10] - p[1], uz = x[q + 11] - p[2], n = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1, a = ux / n, b = uy / n, z = uz / n, side = cx * b - cy * a, pace = l.kind === 3 ? 0.1 : 1; // where it would be headed in 1.2 s
    const on = l.kind === 0 && l.turn === 0 && l.up === 0 ? 1 : 0, same = l.kind === 2 ? 1 : 0, turn = l.kind === 1 ? 1 : 0;
    F[o] = (a * v[0] + b * v[1] + z * v[2]) / sp; F[o + 1] = l.kind === 0 && Math.abs(l.turn) > 100 ? 1 : 0; F[o + 2] = on; F[o + 3] = Math.abs(z); F[o + 4] = z; F[o + 5] = z * (1 - p[2] / 60); F[o + 6] = side; F[o + 7] = side * turning; F[o + 8] = turn; F[o + 9] = turn && turning * l.turn > 0.2 ? 1 : 0; F[o + 10] = same; F[o + 11] = l.kind === 3 ? 1 : 0;
    if (N.length) { const g = (a * N[0].u[0] + b * N[0].u[1] + z * N[0].u[2]) * pace; F[o + 12] = g; F[o + 13] = g * near; } if (N.length > 1) F[o + 14] = (a * N[1].u[0] + b * N[1].u[1] + z * N[1].u[2]) * pace;
    const tz = z < -1e-6 ? -p[2] / z / top : 1e9, home = ((a * gx + b * gy + z * gz) / gd) * pace; F[o + 15] = -Math.max(0, 1 - tz / 0.8) * pace; F[o + 16] = home;
    let first = 1e9; for (const { q: g } of N) for (let k = 2; k < T; k++) first = Math.min(first, flyTime(g.p, g.v, V, Ah, x[q + k * 3], x[q + k * 3 + 1], x[q + k * 3 + 2]) - WHEN[k]); F[o + 17] = clamp(first, -1, 1.5); // the head start it would have that way
    F[o + 18] = l.kind === 0 ? -Math.abs(l.turn) / 90 : 0; F[o + 19] = side * near; F[o + 20] = same * held; F[o + 21] = on * held; F[o + 22] = home * close; F[o + 23] = home * (1 - shut); F[o + 24] = usual * side; F[o + 25] = climbs * z; F[o + 26] = H.last * side; F[o + 27] = (same + on) * jumpy; F[o + 28] = z * low; F[o + 29] = z * high;
  }
}
// b: how much each reason counts. P gets the chance of each way
export function chances(b, F, P, sharp = 1) {
  let big = -1e9, sum = 0; for (let j = 0, o = 0; j < M; j++, o += K) { let u = 0; for (let k = 0; k < K; k++) u += b[k] * F[o + k]; P[j] = u * sharp; if (P[j] > big) big = P[j]; } for (let j = 0; j < M; j++) sum += P[j] = Math.exp(P[j] - big); for (let j = 0; j < M; j++) P[j] /= sum; return P;
}

// ---------------- what they know ----------------
// Before anybody has flown it's only common sense: things mostly go on the way they're going, and whoever flies red wants to land. The rest
// is zero. b: how much each reason counts, H: how sure they are of that (a K x K matrix, upper half), n: how many flights it's from
const sense = { 'the way it’s going': 1.5, 'straight on': 1.5, 'keeping at it': 3, 'into the ground': 4, 'toward the landing spot': 1.5, steep: -1 };
export const NOBODY = () => { const H = []; for (let a = 0; a < K; a++) for (let c = a; c < K; c++) H.push(a === c ? 3 : 0); return { n: 0, b: WHY.map((w) => sense[w] || 0), H }; };

// ---------------- the flight recorder ----------------
// What A writes down about a flight, unless it's nonsense (now and then a bird fools it). Ten times a second: when, where it thinks red is and how it moves (6), itself (6) and its partner (6)
export class Notes {
  constructor() { this.rows = []; this.last = -9; this.E = new Float64Array(12); }
  add(t, tr, past) {
    if (t < this.last + 0.095 || this.rows.length >= 900 || tr.sp > 80 || Math.abs(tr.p[0] - 200) > 900 || Math.abs(tr.p[1] - 130) > 900 || tr.p[2] < -9 || tr.p[2] > 700) return; this.last = t; const E = this.E, two = past(t, E, 0, 0) > 1; this.rows.push([t, tr.p[0], tr.p[1], tr.p[2], tr.v[0], tr.v[1], tr.v[2], ...E.slice(0, 6), ...(two ? E.slice(6) : [0, 0, 0, 0, 0, 0])]);
  }
}
export const WIDE = 19; // numbers in a row
// to send them: whole numbers, hundredths of a second and tenths of a meter
export const pack = (rows) => { const a = new Int16Array(rows.length * WIDE); rows.forEach((r, i) => { for (let c = 0; c < WIDE; c++) a[i * WIDE + c] = Math.round(clamp(r[c] * (c ? 10 : 100), -32767, 32767)); }); let s = ''; const b = new Uint8Array(a.buffer); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
export const unpack = (s) => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); const a = new Int16Array(b.buffer, 0, Math.floor(b.length / 2)), rows = []; for (let i = 0; i + WIDE <= a.length; i += WIDE) rows.push(Array.from(a.subarray(i, i + WIDE), (x, c) => x / (c ? 10 : 100))); return rows; };
