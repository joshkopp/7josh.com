/* where things can walk, and the things that walk there */
import { angDiff, clamp, damp } from './core.js';

export class Nav {
  constructor(level, o = {}) {
    this.L = level; const c = this.c = o.cell || .3, r = o.r || .3; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; const fl = o.floors || level.floors;
    for (const f of fl) { x0 = Math.min(x0, f.x0); x1 = Math.max(x1, f.x1); z0 = Math.min(z0, f.z0); z1 = Math.max(z1, f.z1); }
    this.x0 = x0; this.z0 = z0; const W = this.W = Math.ceil((x1 - x0) / c), H = this.H = Math.ceil((z1 - z0) / c); this.ys = [...new Set(fl.map(f => Math.round(f.y * 10) / 10))].sort((a, b) => a - b); const n = this.n = W * H * this.ys.length;
    this.ok = new Uint8Array(n); this.cost = new Float32Array(n).fill(1); this.g = new Float32Array(n); this.from = new Int32Array(n); this.st = new Int32Array(n); this.cl = new Int32Array(n); this.stamp = 0; this.links = new Map(); this.doorAt = new Map();
    this.ys.forEach((y, l) => { for (const f of fl) if (Math.abs(f.y - y) < .2) for (let z = Math.max(0, Math.floor((f.z0 - z0) / c)); z < Math.min(H, Math.ceil((f.z1 - z0) / c)); z++) for (let x = Math.max(0, Math.floor((f.x0 - x0) / c)); x < Math.min(W, Math.ceil((f.x1 - x0) / c)); x++) { const wx = x0 + (x + .5) * c, wz = z0 + (z + .5) * c; if (wx < f.x0 || wx > f.x1 || wz < f.z0 || wz > f.z1 || (f.hole && f.hole(wx, wz)) || (o.skip && o.skip(wx, wz, f))) continue; this.ok[l * W * H + z * W + x] = 1; }
      for (const s of level.solids) { if (s.y1 < y + .3 || s.y0 > y + 1.5) continue; const door = s.tag && s.tag.piv; if (!s.on && !door) continue; const e = r + (s.round || 0) * 0; for (let z = Math.max(0, Math.floor((s.z0 - e - z0) / c)); z <= Math.min(H - 1, Math.floor((s.z1 + e - z0) / c)); z++) for (let x = Math.max(0, Math.floor((s.x0 - e - x0) / c)); x <= Math.min(W - 1, Math.floor((s.x1 + e - x0) / c)); x++) { const wx = x0 + (x + .5) * c, wz = z0 + (z + .5) * c, dx = wx - s.x, dz = wz - s.z, lx = Math.abs(dx * s.c - dz * s.s), lz = Math.abs(dx * s.s + dz * s.c); const inside = s.round ? Math.hypot(dx, dz) < s.round + r * .8 : lx < s.hw + (door ? 0 : r * .85) && lz < s.hd + (door ? .2 : r * .85); if (inside) { const i = l * W * H + z * W + x; if (door) this.doorAt.set(i, s.tag); else this.ok[i] = 0; } } } });
    for (const r2 of level.ramps) if (r2.a) { const a = this.near(r2.a[0], r2.a[1], r2.y0), b = this.near(r2.b[0], r2.b[1], r2.y1); if (a >= 0 && b >= 0) { this.link(a, b, r2.len || 5); } }
  }
  link(a, b, w) { for (const [p, q] of [[a, b], [b, a]]) { if (!this.links.has(p)) this.links.set(p, []); this.links.get(p).push([q, w]); } }
  layer(y) { let b = 0, d = 1e9; this.ys.forEach((v, i) => { const e = Math.abs(v - y); if (e < d) { d = e; b = i; } }); return b; }
  idx(x, z, l) { const X = Math.floor((x - this.x0) / this.c), Z = Math.floor((z - this.z0) / this.c); return X < 0 || Z < 0 || X >= this.W || Z >= this.H ? -1 : l * this.W * this.H + Z * this.W + X; }
  pos(i) { const A = this.W * this.H, l = Math.floor(i / A), k = i % A; return [this.x0 + (k % this.W + .5) * this.c, this.z0 + (Math.floor(k / this.W) + .5) * this.c, this.ys[l]]; }
  can(x, z, y = 0) { const i = this.idx(x, z, this.layer(y)); return i >= 0 && !!this.ok[i]; }
  near(x, z, y = 0) { const l = this.layer(y), i = this.idx(x, z, l); if (i >= 0 && this.ok[i]) return i; const X = Math.floor((x - this.x0) / this.c), Z = Math.floor((z - this.z0) / this.c); for (let r = 1; r < 14; r++) { let b = -1, bd = 1e9; for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; const a = X + dx, c = Z + dz; if (a < 0 || c < 0 || a >= this.W || c >= this.H) continue; const k = l * this.W * this.H + c * this.W + a; if (this.ok[k]) { const d = dx * dx + dz * dz; if (d < bd) { bd = d; b = k; } } } if (b >= 0) return b; } return -1; }
  random(f, r = Math.random) { for (let t = 0; t < 400; t++) { const i = Math.floor(r() * this.n); if (this.ok[i]) { const p = this.pos(i); if (!f || f(...p)) return p; } } return null; }
  /* A* with a heap. shut: doors this walker may not pass */
  path(ax, az, ay, bx, bz, by, o = {}) {
    const s = this.near(ax, az, ay), e = this.near(bx, bz, by); if (s < 0 || e < 0) return null; if (s === e) return [[bx, bz, by]];
    const { W, H, ok, g, from, st, cl } = this, A = W * H, id = ++this.stamp, ex = (e % A) % W, ez = Math.floor((e % A) / W), el = Math.floor(e / A), hs = [], hk = []; const h = i => { const k = i % A, dx = Math.abs(k % W - ex), dz = Math.abs(Math.floor(k / W) - ez); return (dx + dz - .586 * Math.min(dx, dz)) + (Math.floor(i / A) !== el ? 8 : 0); };
    const push = (i, f) => { let n = hs.length; hs.push(i); hk.push(f); while (n) { const p = (n - 1) >> 1; if (hk[p] <= f) break; hs[n] = hs[p]; hk[n] = hk[p]; n = p; } hs[n] = i; hk[n] = f; }, pop = () => { const r = hs[0], i = hs.pop(), f = hk.pop(), n = hs.length; if (n) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= f) break; hs[k] = hs[c]; hk[k] = hk[c]; k = c; } hs[k] = i; hk[k] = f; } return r; };
    g[s] = 0; st[s] = id; from[s] = -1; push(s, h(s)); let it = 0, best = s, bh = h(s), found = false; const avoid = o.avoid;
    while (hs.length && it++ < 26000) {
      const i = pop(); if (cl[i] === id) continue; cl[i] = id; if (i === e) { found = true; break; } const hh = h(i); if (hh < bh) { bh = hh; best = i; } const k = i % A, x = k % W, z = Math.floor(k / W);
      const rel = (j, w) => { if (cl[j] === id) return; const d = this.doorAt.get(j); if (d && ((d.locked && !o.keys) || (o.shut && o.shut(d)))) return; let c = g[i] + w * this.cost[j]; if (avoid) c += avoid(j); if (st[j] !== id || c < g[j]) { g[j] = c; st[j] = id; from[j] = i; push(j, c + h(j)); } };
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const j = i + dx + dz * W; if (!ok[j]) continue; if (dx && dz && (!ok[i + dx] || !ok[i + dz * W])) continue; rel(j, dx && dz ? 1.414 : 1); }
      const lk = this.links.get(i); if (lk) for (const [j, w] of lk) rel(j, w / this.c);
    }
    if (!found && !o.partial) return null; const P = []; for (let i = found ? e : best; i >= 0; i = from[i]) P.push(i); P.reverse(); const out = []; let a = 0; this.len = g[found ? e : best] * this.c;
    while (a < P.length - 1) { let b = Math.min(P.length - 1, a + 40); while (b > a + 1 && !(Math.floor(P[a] / A) === Math.floor(P[b] / A) && this.line(P[a], P[b]))) b--; out.push(this.pos(P[b])); a = b; } if (found && out.length) { out[out.length - 1][0] = bx; out[out.length - 1][1] = bz; if (!this.can(bx, bz, by)) { const p = this.pos(e); out[out.length - 1] = p; } } return out;
  }
  line(a, b) { const { W, H, ok } = this, A = W * H, l = Math.floor(a / A) * A; let x = (a % A) % W, z = Math.floor((a % A) / W); const X = (b % A) % W, Z = Math.floor((b % A) / W), n = Math.max(Math.abs(X - x), Math.abs(Z - z)) * 2; for (let i = 0; i <= n; i++) { const px = x + (X - x) * i / n, pz = z + (Z - z) * i / n, u = Math.floor(px), v = Math.floor(pz); for (const [p, q] of [[u, v], [Math.ceil(px), v], [u, Math.ceil(pz)], [Math.ceil(px), Math.ceil(pz)]]) { const k = l + q * W + p; if (!ok[k] || this.doorAt.has(k) !== this.doorAt.has(a) && this.doorAt.get(k)?.locked) return false; } } return true; }
  /* walking distance to a target from everywhere */
  field(x, z, y = 0, max = 60) { const s = this.near(x, z, y), d = new Float32Array(this.n).fill(1e9); if (s < 0) return d; const q = [s]; d[s] = 0; let h = 0; const W = this.W, A = W * this.H; while (h < q.length) { const i = q[h++]; if (d[i] > max / this.c) continue; const k = i % A, X = k % W, Z = Math.floor(k / W); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = X + a, v = Z + b; if (p < 0 || v < 0 || p >= W || v >= this.H) continue; const j = i + a + b * W; if (!this.ok[j] || d[j] < 1e8) continue; const dr = this.doorAt.get(j); if (dr?.locked) continue; d[j] = d[i] + 1; q.push(j); } const lk = this.links.get(i); if (lk) for (const [j, w] of lk) if (d[j] > 1e8) { d[j] = d[i] + w / this.c; q.push(j); } } return d; }
  dist(f, x, z, y = 0) { const i = this.near(x, z, y); return i < 0 ? 1e9 : f[i] * this.c; }
}

/* something that walks the grid. the game decides where, this gets it there */
export class Walker {
  constructor(L, nav, o) { Object.assign(this, { L, nav, x: 0, z: 0, y: 0, yaw: 0, sp: 0, max: 1.6, acc: 6, turn: 7, r: .28, path: null, k: 0, re: 0, stuck: 0, openTime: .5, wait: 0, goal: null, keys: false, move: 0 }, o); }
  go(x, z, y = 0, o = {}) { const g = this.goal; if (g && Math.hypot(g.x - x, g.z - z) < .3 && this.path && this.re > 0) return true; this.goal = { x, z, y }; this.re = o.re ?? .45; const p = this.nav.path(this.x, this.z, this.y, x, z, y, { keys: this.keys, shut: this.shut, avoid: this.avoid, partial: o.partial ?? true }); this.path = p; this.k = 0; return !!p; }
  stop() { this.path = null; this.goal = null; }
  get done() { return !this.path || this.k >= this.path.length; }
  tick(dt) {
    this.re -= dt; let vx = 0, vz = 0, want = 0; this.busy = null; if (this.wait > 0) this.wait -= dt;
    else if (this.path && this.k < this.path.length) {
      let [tx, tz] = this.path[this.k], dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d < (this.k === this.path.length - 1 ? .12 : .28)) { this.k++; if (this.k < this.path.length) { [tx, tz] = this.path[this.k]; dx = tx - this.x; dz = tz - this.z; d = Math.hypot(dx, dz); } }
      if (this.k < this.path.length && d > .001) { vx = dx / d; vz = dz / d; want = this.max; const last = this.k === this.path.length - 1; if (last && d < .5) want *= Math.max(.3, d / .5); }
    }
    if (want) { const y = Math.atan2(vx, vz), a = angDiff(this.yaw, y); this.yaw += clamp(a, -this.turn * dt, this.turn * dt); want *= clamp(1.25 - Math.abs(a) * .55, .15, 1); }
    this.sp = damp(this.sp, want, this.acc, dt); if (!want && this.sp < .02) this.sp = 0;
    if (this.sp > 0 && want) {
      for (const D of this.L.doors) if (D.to === 0 && D.open < .5 && Math.abs(D.y - this.y) < 1 && Math.hypot(D.x - this.x, D.z - this.z) < .85) { const ax = D.x - this.x, az = D.z - this.z; if (ax * vx + az * vz > 0 || Math.hypot(ax, az) < .4) { this.busy = D; if (D.locked && !this.keys) { this.path = null; break; } if (this.onDoor && this.onDoor(D) === false) { this.wait = .1; return; } this.L.toggle(D, this, 1); this.wait = this.openTime; this.sp = 0; return; } }
      const ox = this.x, oz = this.z, p = { x: this.x + vx * this.sp * dt, z: this.z + vz * this.sp * dt }; if (!this.ghost) this.L.resolve(p, this.r, this.y); this.x = p.x; this.z = p.z; const mv = Math.hypot(this.x - ox, this.z - oz); this.move += mv; if (mv < this.sp * dt * .25) { this.stuck += dt; if (this.stuck > .7) { this.stuck = 0; this.path = null; this.re = 0; } } else this.stuck = 0;
      this.y = this.L.ground(this.x, this.z, this.y);
    }
  }
  /* can this one see a point in front of it */
  sees(x, y, z, o = {}) { const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz); if (d > (o.range || 12) || Math.abs(y - this.y) > 3) return false; if (d > (o.near ?? 1.2) && Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) > (o.fov || 1.1)) return false; return this.L.clear(this.x, this.y + (this.eye || 1.6), this.z, x, y, z); }
}
