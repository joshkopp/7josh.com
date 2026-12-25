// Keeping the landing spot shut (prototype)
import * as G from './geom.js';
import { kitOf, use, fly, flyPush } from './fly.js';
const { PAD, ENV, R } = G;
export const SET = { delta: 3, ring: 8, s0: 0.8, kap: 3, s1: 0, top: 2, pow: 2, own: 0.2, A: 78, aim: 4.5, far: 1.6, tag: 2.8, keep: 0.01, horizon: 4 };
const STEP = 1 / 30, MW = 96, MK = 48, MC = 60, V3 = 3;
const X = new Float64Array(MW * MK * V3), KN = new Int32Array(MW), TT = new Float64Array(MK), body = new Float64Array(13);
const AZ = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);
const DIRS = [[0, 0, 0]]; for (const [z, n] of [[-0.9, 4], [-0.45, 7], [0, 10], [0.45, 7], [0.9, 4]]) for (let k = 0; k < n; k++) { const a = ((k + (z ? 0.5 : 0)) * 2 * Math.PI) / n, c = Math.sqrt(1 - z * z); DIRS.push([Math.cos(a) * c, Math.sin(a) * c, z]); }

export class Guard {
  constructor(set, speed) { this.kit = kitOf(set); this.V = speed; this.P = [new Float64Array(MC * MW), new Float64Array(MC * MW)]; this.C = [new Float64Array(MC * 3), new Float64Array(MC * 3)]; this.own = [new Float64Array(MC), new Float64Array(MC)]; this.n = 0; this.push = null; this.esc = 0; }
  // every way in worth thinking about, flown from what red was last seen doing. lead: how long ago that was, s
  ways(red, kit, top, lead) {
    use(kit); const kT = 1 - Math.exp(-STEP / 0.04), [px, py, pz] = red, gx0 = PAD[0] - px, gy0 = PAD[1] - py, gz0 = PAD[2] + 2 - pz, D = Math.hypot(gx0, gy0, gz0) || 1, g = [gx0 / D, gy0 / D, gz0 / D], h = Math.hypot(g[0], g[1]) || 1e-6, s = [g[1] / h, -g[0] / h, 0], u = [s[1] * g[2], -s[0] * g[2], s[0] * g[1] - s[1] * g[0]];
    const go = Math.max(0.35, (D - SET.ring) / top), long = go > SET.far, every = go > 2.6 ? 3 : go > 1.3 ? 2 : 1; let n = 0; this.go = go;
    const nk = (this.nk = Math.min(MK, Math.ceil((Math.min(SET.horizon, go * 1.5 + 0.9)) / STEP / every))); for (let k = 0; k < nk; k++) TT[k] = (k + 1) * every * STEP - lead;
    const one = (d, t1, ax, ay, az) => {
      for (let c = 0; c < 13; c++) body[c] = red[c]; let t = 0, o = n * MK * 3, k = 0, q = 0;
      for (; k < nk; k++) {
        for (q = 0; q < every; q++) {
          let wx, wy, wz; if (t < t1) { wx = d[0]; wy = d[1]; wz = d[2]; } else { wx = ax - body[0]; wy = ay - body[1]; wz = az - body[2]; const l = 1 / (Math.sqrt(wx * wx + wy * wy + wz * wz) + 1e-6); wx *= l; wy *= l; wz *= l; }
          wz = wz < -0.5 ? -0.5 : wz > 0.67 ? 0.67 : wz; fly(body, 0, wx * top, wy * top, wz * top, STEP, kT); t += STEP;
        }
        const a = o + k * 3; X[a] = body[0]; X[a + 1] = body[1]; X[a + 2] = body[2]; const ex = body[0] - PAD[0], ey = body[1] - PAD[1], ez = body[2] - PAD[2]; if (ex * ex + ey * ey + ez * ez < SET.ring * SET.ring) { KN[n++] = k + 1; return; }
      }
      // never got in: not a way in
    };
    one(g, 0, PAD[0], PAD[1], PAD[2] + 2);
    const F = long ? [0.3, 0.65] : go > 0.7 ? [0.2, 0.42, 0.8] : [0.35, 0.8], PH = long ? [0.8, 1.5] : [0.7, 1.4];
    for (const [c, z] of AZ) for (const ph of PH) for (const f of F) { const cp = Math.cos(ph), sp = Math.sin(ph), e = [c * s[0] + z * u[0], c * s[1] + z * u[1], z * u[2]], d = [g[0] * cp + e[0] * sp, g[1] * cp + e[1] * sp, g[2] * cp + e[2] * sp]; if (pz < 6 && d[2] < -0.25) continue; one(d, f * go, PAD[0] + e[0] * SET.aim, PAD[1] + e[1] * SET.aim, Math.max(0.8, PAD[2] + 2 + e[2] * SET.aim)); }
    this.n = n; return n;
  }
  // how surely could a hunter catch each way, if it first pushes each of these ways for a moment and then knows better?
  cover(who, me, now) {
    const { V, nk, n } = this, P = this.P[who], C = this.C[who], dn = SET.delta, sd = dn * STEP, kT = 1 - Math.exp(-STEP / 0.04), long = this.go > SET.far; use(this.kit); let nc = 0;
    const cand = (x, y, z) => { C[nc * 3] = x; C[nc * 3 + 1] = y; C[nc * 3 + 2] = z; nc++; };
    if (now) cand(now[0], now[1], now[2]); else cand(0, 0, 0);
    if (long) { for (const d of DIRS) for (const q of [1, 0.35]) { if (q < 1 && !d[0] && !d[2]) continue; let x = (d[0] * V * q - me[3]) / 0.25, y = (d[1] * V * q - me[4]) / 0.25, z = (d[2] * V * q - me[5]) / 0.25; const l = Math.sqrt(x * x + y * y + z * z); if (l > 80) { x *= 80 / l; y *= 80 / l; z *= 80 / l; } if (nc < MC) cand(x, y, z); } }
    else for (const d of DIRS) { cand(d[0] * 80, d[1] * 80, d[2] * 80); }
    for (let c = 0; c < nc; c++) {
      for (let i = 0; i < 13; i++) body[i] = me[i]; const early = []; for (let k = 0; k < dn; k++) { flyPush(body, 0, C[c * 3], C[c * 3 + 1], C[c * 3 + 2], V, STEP, kT); early.push(body[0], body[1], body[2]); }
      const px = body[0], py = body[1], pz = body[2], vx = body[3], vy = body[4], vz = body[5], ux = body[6], uy = body[7], uz = body[8];
      let alone = 0; for (let m = 0; m < n; m++) {
        let best = -30; const K = KN[m]; for (let k = 0, a = m * MK * 3; k < K; k++, a += 3) {
          const t = TT[k]; if (t <= 0) continue; const s = t - sd; let sl;
          if (s <= 0) { const j = Math.max(0, Math.round(t / STEP) - 1) * 3, x = X[a] - early[j], y = X[a + 1] - early[j + 1], z = X[a + 2] - early[j + 2]; sl = SET.tag - Math.sqrt(x * x + y * y + z * z); }
          else {
            const x = X[a] - px - vx * s, y = X[a + 1] - py - vy * s, z = X[a + 2] - pz - vz * s, d = Math.sqrt(x * x + y * y + z * z) + 1e-6, tx = x / d * SET.A, ty = y / d * SET.A, tz = z / d * SET.A + 9.81, q = 1 - (tx * ux + ty * uy + tz * uz) / Math.sqrt(tx * tx + ty * ty + tz * tz), l = 0.05 + 0.1 * q + 0.025 * q * q, r = s > l ? 0.5 * SET.A * (s - l) * (s - l) : 0;
            sl = r + SET.tag - d; if (s > 0.35) { const dx = X[a] - px, dy = X[a + 1] - py, dz = X[a + 2] - pz, D = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6, tt = Math.sqrt(Math.max(0, V * V + vx * vx + vy * vy + vz * vz - (2 * V * (dx * vx + dy * vy + dz * vz)) / D)) / (2 * 70), ex = dx - vx * tt, ey = dy - vy * tt, ez = dz - vz * tt, sl2 = (s - l - tt) * V + SET.tag - Math.sqrt(ex * ex + ey * ey + ez * ez); if (sl2 < sl) sl = sl2; }
          }
          const w = (sl - SET.s1) / (SET.s0 + SET.kap * t); if (w > best) best = w;
        }
        const e = Math.exp(best > SET.top ? SET.top : best); P[c * MW + m] = e; alone += e ** -SET.pow;
      }
      this.own[who][c] = SET.own * Math.log(alone);
    }
    return nc;
  }
  // red: 13 numbers, as seen lead seconds ago. me, mate: { body, push }. Returns the push for me
  plan(red, kit, top, lead, me, mate) {
    this.ways(red, kit, top, lead); const { n } = this; if (!n) return null; const na = this.cover(0, me.body, me.push), nb = mate ? this.cover(1, mate.body, mate.push) : 0, [A, B] = this.P, Q = SET.pow; let best = 1e9, bi = 0, bj = 0;
    const c = (w, i) => { const C = this.C[w]; return Math.hypot(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); };
    const [oa, ob] = this.own; if (!nb) { for (let i = 0; i < na; i++) { const q = oa[i] - (i === 0 ? SET.keep : 0); if (q < best) { best = q; bi = i; } } }
    else for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { let q = 0; for (let m = 0, a = i * MW, b = j * MW; m < n; m++) { const e = A[a + m] + B[b + m]; q += 1 / (e * e); } q = Math.log(q) + oa[i] + ob[j] - (i === 0 ? SET.keep : 0) - (j === 0 ? SET.keep : 0); if (q < best) { best = q; bi = i; bj = j; } }
    this.esc = best; const C = this.C[0]; this.push = [C[bi * 3], C[bi * 3 + 1], C[bi * 3 + 2]]; this.pal = nb ? [this.C[1][bj * 3], this.C[1][bj * 3 + 1], this.C[1][bj * 3 + 2]] : null; return this.push;
  }
}
