// Keeping the landing spot shut (prototype 2): every spot on the ring where red could still get in, how soon it could be there, and whether
// one of the two can be there first
import * as G from './geom.js';
import { authority } from './drone.js';
import { kitOf, use, flyPush } from './fly.js';
const { PAD, RING, ENV, R } = G;
export const SET = { delta: 3, ring: 7.3, lagR: 0.15, s0: 0.3, s1: 0.45, sT: 1.2, A: 78, tag: 3, keep: 0.004, stay: 0, crash: 0.05, eps: 0.02, hab: 1.0, early: 1, worst: 0.15, fine: [0.3], calm: 0, set: 0.5, floor: 0.001, gap: 1.3, soft: 0.15, clear: 3, late: 0.25 };
const STEP = 1 / 30, MW = 64, K = 10, MC = 64, SEE = [2, 3, 5, 8, 11, 14], KS = SEE.length,  SOON = [0.06, 0.13, 0.2, 0.27], BEFORE = [0.3, 0.2, 0.13, 0.08, 0.04, 0]; // a catch counts if it's about to happen (s from now), or happens just before red would be in (s before that)
export const DOORS = []; for (const [el, n] of [[5, 18], [27, 15], [50, 11], [74, 5]]) for (let k = 0; k < n; k++) { const a = ((k + (n % 2) / 2) * 2 * Math.PI) / n, e = (el * Math.PI) / 180; DOORS.push([Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]); }
const DIRS = [[0, 0, 0]]; for (const [z, n] of [[-0.9, 4], [-0.45, 7], [0, 12], [0.45, 7], [0.9, 4]]) for (let k = 0; k < n; k++) { const a = ((k + (z ? 0.5 : 0)) * 2 * Math.PI) / n, c = Math.sqrt(1 - z * z); DIRS.push([Math.cos(a) * c, Math.sin(a) * c, z]); }
const X = new Float64Array(MW * K * 3), TT = new Float64Array(MW * K), body = new Float64Array(13), kT = 1 - Math.exp(-STEP / 0.04), early = new Float64Array(24);

export class Guard { // W: where each push takes me in the next half second, Now: the same for what we're both doing at the moment
  constructor(set, speed) { this.kit = kitOf(set); this.V = speed; const f = () => [new Float64Array(MC * MW), new Float64Array(MC * MW)]; this.P = f(); this.S = f(); this.C = [new Float64Array(MC * 3), new Float64Array(MC * 3)]; this.q = new Float64Array(MW); this.at = new Float64Array(MW * 3); this.id = new Int32Array(MW); this.E = [new Float64Array(MC), new Float64Array(MC)]; const w = () => [new Float64Array(MC * KS * 3), new Float64Array(MC * KS * 3)]; this.W = w(); this.Now = w(); this.here = [[0, 0, 0], [0, 0, 0]]; this.beside = false; this.n = 0; this.push = null; this.esc = 0; this.go = 9; }
  // red: { p, v, a } as last seen, lead: s ago. set: what it's taken to be made of
  ways(red, set, top, lead) {
    const { p, v, a } = red, sp = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) + 1e-6, f = [v[0] / sp, v[1] / sp, v[2] / sp], h = Math.hypot(f[0], f[1]) || 1e-6, lat = [f[1] / h, -f[0] / h, 0], Al = Math.max(20, authority(set, v, lat)), Af = Math.max(6, authority(set, v, f)), Ab = Math.max(20, authority(set, v, [-f[0], -f[1], -f[2]])), L = SET.lagR, rr = SET.ring; let n = 0, go = 9;
    for (let j = 0; j < DOORS.length; j++) { const d = DOORS[j];
      const yx = PAD[0] + d[0] * rr, yy = PAD[1] + d[1] * rr, yz = Math.max(0.6, PAD[2] + d[2] * rr); let ex = yx - p[0], ey = yy - p[1], ez = yz - p[2];
      let T = Math.sqrt(ex * ex + ey * ey + ez * ez) / Math.max(top, sp) + 0.02, qx = 0, qy = 0, qz = 0, w = 0, ok = false;
      for (let it = 0; it < 60; it++) { // the first moment it could be there
        const hh = T > L ? (L * T) / 2 - (L * L) / 6 : (T * T) / 2 - (T * T * T) / (6 * L); qx = ex - v[0] * T - a[0] * hh; qy = ey - v[1] * T - a[1] * hh; qz = ez - v[2] * T - a[2] * hh;
        const s = T > L ? T - L : 0, along = qx * f[0] + qy * f[1] + qz * f[2], l2 = Math.max(0, qx * qx + qy * qy + qz * qz - along * along), Aa = along > 0 ? Af : Ab, need = Math.sqrt(l2 / (Al * Al) + (along * along) / (Aa * Aa)), have = 0.5 * s * s; w = need; if (need <= have) { ok = true; break; }
        T += Math.min(0.12, Math.max(0.012, 0.35 * (Math.sqrt(2 * need) - s))); if (T > 6) break;
      }
      if (!ok) continue; const s = T - L, k2 = 2 / (s * s), ax = qx * k2, ay = qy * k2, az = qz * k2; // the push that takes it there
      const vx = v[0] + (a[0] * L) / 2 + ax * s, vy = v[1] + (a[1] * L) / 2 + ay * s, vz = v[2] + (a[2] * L) / 2 + az * s; if (vx * d[0] + vy * d[1] + vz * d[2] > 0) continue; // that would be on its way out: it came in somewhere else
      const o = n * K; for (let k = 0; k < K; k++) { const t = k < 4 ? Math.min(T, lead + SOON[k]) : Math.max(0.02, T - BEFORE[k - 4] * SET.early), u = t > L ? t - L : 0, hh = t > L ? (L * t) / 2 - (L * L) / 6 : (t * t) / 2 - (t * t * t) / (6 * L), b = (o + k) * 3; X[b] = p[0] + v[0] * t + a[0] * hh + 0.5 * ax * u * u; X[b + 1] = p[1] + v[1] * t + a[1] * hh + 0.5 * ay * u * u; X[b + 2] = Math.max(R, p[2] + v[2] * t + a[2] * hh + 0.5 * az * u * u); TT[o + k] = t - lead; }
      this.id[n] = j; this.at[n * 3] = yx; this.at[n * 3 + 1] = yy; this.at[n * 3 + 2] = yz; this.q[n] = Math.exp(-SET.hab * Math.max(0, T - lead)); if (T - lead < go) go = T - lead; n++;
    }
    let sum = 0; for (let i = 0; i < n; i++) sum += this.q[i]; for (let i = 0; i < n; i++) this.q[i] /= sum || 1; this.go = go; this.n = n; return n;
  }
  // What red usually does next (tell.js) on top of everything it could do. Y: a few futures, step by step, dt s each. trust: how much of the weight they get
  likely(Y, F, S, dt, trust) {
    for (let m = 0; m < this.n; m++) this.q[m] *= 1 - trust; let n = this.n;
    for (let f = 0; f < F && n < MW; f++, n++) {
      let e = -1; for (let k = 0, a = f * S * 3; k < S; k++, a += 3) { const x = Y[a] - PAD[0], y = Y[a + 1] - PAD[1], z = Y[a + 2] - PAD[2]; if (x * x + y * y + z * z < SET.ring * SET.ring) { e = k; break; } }
      const T = e < 0 ? S * dt : (e + 1) * dt; for (let k = 0; k < K; k++) { const t = Math.min(T, k < 4 ? SOON[k] : e < 0 ? SOON[3] + 0.08 * (k - 3) : Math.max(0.02, T - BEFORE[k - 4] * SET.early)), i = Math.min(S - 1, Math.max(0, Math.round(t / dt) - 1)), a = (f * S + i) * 3, b = (n * K + k) * 3; X[b] = Y[a]; X[b + 1] = Y[a + 1]; X[b + 2] = Y[a + 2]; TT[n * K + k] = (i + 1) * dt; }
      this.q[n] = trust / F;
    }
    this.n = n;
  }
  path(m) { const L = []; for (let k = 0, a = m * K * 3; k < K; k++, a += 3) if (TT[m * K + k] > 0) L.push([TT[m * K + k], X[a], X[a + 1], X[a + 2]]); return L.sort((x, y) => x[0] - y[0]).map((q) => q.slice(1)); } // for drawing: where red would be on its way to that door
  lean(k) { let s = 0; for (let m = 0; m < this.n; m++) s += this.q[m] *= k[m]; for (let m = 0; m < this.n; m++) this.q[m] /= s || 1; } // count some doors for more than others
  door(m) { return [this.at[m * 3], this.at[m * 3 + 1], this.at[m * 3 + 2]]; }
  cover(who, me, now, only = false, more = null) {
    const { V, n } = this, P = this.P[who], S = this.S[who], C = this.C[who], W = this.W[who], dn = SET.delta, sd = dn * STEP; use(this.kit); for (let i = 0; i < 3; i++) this.here[who][i] = me[i]; let nc = 0; const cand = (x, y, z) => { C[nc * 3] = x; C[nc * 3 + 1] = y; C[nc * 3 + 2] = z; nc++; };
    if (now) cand(now[0], now[1], now[2]); if (more) for (const d of more) cand(d[0], d[1], d[2]); else if (!only) for (const d of DIRS) cand(d[0] * 80, d[1] * 80, d[2] * 80); const H = SET.A / 2;
    for (let c = 0; c < nc; c++) {
      for (let i = 0; i < 13; i++) body[i] = me[i]; for (let k = 0; k < dn; k++) { flyPush(body, 0, C[c * 3], C[c * 3 + 1], C[c * 3 + 2], V, STEP, kT); early[k * 3] = body[0]; early[k * 3 + 1] = body[1]; early[k * 3 + 2] = body[2]; }
      const px = body[0], py = body[1], pz = body[2], vx = body[3], vy = body[4], vz = body[5], ux = body[6], uy = body[7], uz = body[8]; if (this.beside) for (let k = 0, i = 0; k < SEE[KS - 1]; k++) { if (k >= dn) flyPush(body, 0, C[c * 3], C[c * 3 + 1], C[c * 3 + 2], V, STEP, kT); if (k + 1 === SEE[i]) { const o = (c * KS + i++) * 3, e = k < dn ? k * 3 : -1; W[o] = e < 0 ? body[0] : early[e]; W[o + 1] = e < 0 ? body[1] : early[e + 1]; W[o + 2] = e < 0 ? body[2] : early[e + 2]; } } this.E[who][c] = SET.calm * (vx * vx + vy * vy + vz * vz) / 2025 + (vz < 0 ? SET.crash * Math.max(0, (vz * vz) / (2 * Math.max(0.05, pz - 0.45)) - 30) / 30 : 0); // rather not be moving fast without a reason, and never so fast toward the ground that it'll hit it
      for (let m = 0; m < n; m++) {
        let best = -99; for (let k = 0, i = m * K + K - 1, a = i * 3; k < K && best < 4; k++, i--, a -= 3) { // (the latest moment first: once it's surely there in time, the rest makes no difference)
          const t = TT[i]; if (t <= 0) continue; const s = t - sd - (t > 0.7 ? Math.min(SET.set, t - 0.7) : 0); let sl, sg = SET.s1 + SET.sT * t;
          if (s <= 0) { const j = Math.max(0, Math.round(t / STEP) - 1) * 3, x = X[a] - early[j], y = X[a + 1] - early[j + 1], z = X[a + 2] - early[j + 2]; sl = SET.tag - Math.sqrt(x * x + y * y + z * z); }
          else { const x = X[a] - px - vx * s, y = X[a + 1] - py - vy * s, z = X[a + 2] - pz - vz * s, d = Math.sqrt(x * x + y * y + z * z) + 1e-6, i2 = SET.A / d, tx = x * i2, ty = y * i2, tz = z * i2 + 9.81, q = 1 - (tx * ux + ty * uy + tz * uz) / Math.sqrt(tx * tx + ty * ty + tz * tz), l = 0.05 + 0.1 * q + 0.025 * q * q, r = s - l; sl = SET.tag - d + (r > 0 ? H * r * r : 0);
            if (s > 0.5) { const dx = X[a] - px, dy = X[a + 1] - py, dz = X[a + 2] - pz, D = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6, tt = Math.sqrt(Math.max(0, V * V + vx * vx + vy * vy + vz * vz - (2 * V * (dx * vx + dy * vy + dz * vz)) / D)) / 150, ex = dx - vx * tt, ey = dy - vy * tt, ez = dz - vz * tt, far = (r - tt) * V + SET.tag - Math.sqrt(ex * ex + ey * ey + ez * ez); if (far < sl) sl = far; } }
          sl = (sl - SET.s0) / sg; if (sl > best) best = sl;
        }
        const o = c * MW + m; P[o] = best < -4 ? 0.999 : SET.floor + (1 - SET.floor) / (1 + Math.exp(1.7 * Math.min(4, best))); S[o] = best > 1 ? 0 : 1 - best; // chance it gets past me there, and how far I am from being sure
      }
    }
    return nc;
  }
  // Two drones that touch both go down, and then everything's open. So how close would we get in the next half second, with my path a (number i) and
  // my partner's path b (number j)? The later it is, the more we could still do about it. What it costs starts at SET.gap meters
  touch(a, i, b, j) {
    const [P, O] = this.here; let x = P[0] - O[0], y = P[1] - O[1], z = P[2] - O[2], d = 99, t = 0; i *= KS * 3; j *= KS * 3;
    for (let k = 0; k < KS; k++, i += 3, j += 3) {
      const u = a[i] - b[j] - x, v = a[i + 1] - b[j + 1] - y, w = a[i + 2] - b[j + 2] - z, l = u * u + v * v + w * w, f = l > 1e-9 ? Math.min(1, Math.max(0, -(x * u + y * v + z * w) / l)) : 0, X1 = x + u * f, Y1 = y + v * f, Z1 = z + w * f, h = SEE[k] * STEP - t, s = Math.max(0, t + h * f - SET.late), e = Math.sqrt(X1 * X1 + Y1 * Y1 + Z1 * Z1) + 30 * s * s;
      if (e < d) d = e; x += u; y += v; z += w; t += h;
    }
    const q = (SET.gap - d) / SET.soft; return q < -6 ? 0 : SET.clear * SET.soft * Math.log(1 + Math.exp(q));
  }
  // near enough to each other to think about that at all?
  close(me, mate) { const a = me.body, b = mate && mate.body; this.beside = !!b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 5 + 0.42 * Math.hypot(a[3] - b[3], a[4] - b[4], a[5] - b[5]); }
  // the push I'd like, or the one nearest to it that doesn't take me into my partner
  aside(me, mate, want) {
    this.close(me, mate); if (!this.beside) return want; const n = this.n, l = Math.hypot(want[0], want[1], want[2]) || 1; this.n = 0; this.cover(1, mate.body, mate.push || [0, 0, 0], true); const na = this.cover(0, me.body, want), C = this.C[0], [A, B] = this.W; this.n = n; let best = this.touch(A, 0, B, 0); if (best < 0.02) return want; let go = want;
    for (let i = 1; i < na; i++) { const J = this.touch(A, i, B, 0) + 0.15 * (1 - (C[i * 3] * want[0] + C[i * 3 + 1] * want[1] + C[i * 3 + 2] * want[2]) / (80 * l)); if (J < best) { best = J; go = [C[i * 3], C[i * 3 + 1], C[i * 3 + 2]]; } } return go;
  }
  // if I push like this for a moment, and my partner does what it says it's doing, how much of the ring is open then? 0 to 1
  open(me, mate, pal = mate) {
    const { n, q, P } = this; if (!n) return 0; this.close(me, pal); this.cover(0, me.body, me.push, true); if (mate) this.cover(1, mate.body, mate.push || [0, 0, 0], true); else if (this.beside) this.track(pal); let s = 0, w = 0; for (let m = 0; m < n; m++) { const x = P[0][m] * (mate ? P[1][m] : 1); s += q[m] * x; if (x > w) w = x; } return s + SET.worst * w + (this.beside ? this.touch(this.W[0], 0, this.W[1], 0) : 0);
  }
  // the pushes around one push: a bit to every side, and softer
  around(p, a) {
    const l = Math.hypot(p[0], p[1], p[2]); if (l < 1) return [[0, 0, 0], ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => d.map((x) => x * 35))];
    const u = [p[0] / l, p[1] / l, p[2] / l], h = Math.hypot(u[0], u[1]), e = h > 0.1 ? [u[1] / h, -u[0] / h, 0] : [1, 0, 0], f = [e[1] * u[2], -e[0] * u[2], e[0] * u[1] - e[1] * u[0]], c = Math.cos(a), s = Math.sin(a), out = [p, u.map((x) => x * 40)];
    for (let k = 0; k < 6; k++) { const x = Math.cos((k * Math.PI) / 3) * s, y = Math.sin((k * Math.PI) / 3) * s; out.push([0, 1, 2].map((i) => (u[i] * c + e[i] * x + f[i] * y) * 80)); } return out;
  }
  track(pal) { const n = this.n; this.n = 0; this.cover(1, pal.body, pal.push || [0, 0, 0], true); this.n = n; } // only where it's going, not what it shuts
  // me, mate: { body: 13 numbers, push }. Returns the push for me. pal: my partner, when it's busy with another red. It shuts nothing for me then, but I still don't want to run into it
  plan(me, mate, pal = mate) {
    const { n } = this; if (!n) return null; this.close(me, pal); let na = this.cover(0, me.body, me.push), nb = mate ? this.cover(1, mate.body, mate.push) : 0; if (!mate && this.beside) this.track(pal); if (this.beside) for (const w of [0, 1]) this.Now[w].set(this.W[w].subarray(0, KS * 3)); let [i, j] = this.pick(na, nb, !!me.push, !!(mate && mate.push)); const at = (w, k) => [this.C[w][k * 3], this.C[w][k * 3 + 1], this.C[w][k * 3 + 2]]; let a = at(0, i), b = nb ? at(1, j) : null;
    for (const an of SET.fine) { na = this.cover(0, me.body, null, false, this.around(a, an)); nb = mate ? this.cover(1, mate.body, null, false, this.around(b, an)) : 0; [i, j] = this.pick(na, nb, true, true, 0); a = at(0, i); b = nb ? at(1, j) : null; }
    this.push = a; this.pal = b; return a;
  }
  pick(na, nb, ka, kb, stay = SET.stay) { // the pair of pushes that leaves the least open. ka, kb: is the first one what it's doing already?
    const { n } = this, [A, B] = this.P, [SA, SB] = this.S, [EA, EB] = this.E, { q } = this, eps = SET.eps; let best = 1e9, bi = 0, bj = 0; const near = nb > 0 && this.beside, [WA, WB] = this.W, [NA, NB] = this.Now, alone = [new Float64Array(na), new Float64Array(nb)]; if (near) { for (let i = 0; i < na; i++) alone[0][i] = this.touch(WA, i, NB, 0); for (let j = 0; j < nb; j++) alone[1][j] = this.touch(NA, 0, WB, j); } // each of us has to stay clear even if the other one just goes on like now
    if (!nb) { for (let i = 0; i < na; i++) { let s = EA[i] - (ka && i === 0 ? SET.keep : 0) + (this.beside ? this.touch(WA, i, NB, 0) : 0); for (let m = 0; m < n; m++) s += q[m] * (A[i * MW + m] + eps * SA[i * MW + m]); if (s < best) { best = s; bi = i; } } }
    else for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { let s = EA[i] + EB[j] - (ka && i === 0 ? SET.keep : 0) - (kb && j === 0 ? SET.keep : 0) + (near ? this.touch(WA, i, WB, j) + alone[0][i] + alone[1][j] : 0); for (let m = 0, a = i * MW, b = j * MW; m < n && s < best; m++, a++, b++) s += q[m] * (A[a] * B[b] + eps * (SA[a] + SB[b])); if (stay) s *= 1 - (ka && i === 0 ? stay : 0) - (kb && j === 0 ? stay : 0); if (s < best) { best = s; bi = i; bj = j; } }
    this.esc = best; return [bi, bj];
  }
}
