// Small previews for the rows of the all-projects page: one idea each, and it has to read at 96 by 72.
import { TAU, clamp, mix, ease, seeded, span, snap, out, ink, path, block, spot, tickmark, lens, say, quiet, tick } from './preview-kit.js';

const tiny = s => s.W < 140, thick = s => (tiny(s) ? 1.3 : 1.8), hush = s => quiet(s, .9);

/* Dot Runner: a dot that won't hold still, and a camera that has to keep it in the middle.
   The camera turns like the simulated one in ../dr/engine.js: it only knows where the dot was a moment ago, it leads with how fast it was going, and it can only push so hard */
export function dot() {
  const me = { hold: false, paint }, C = { x: 0, y: 0, u: 0, v: 0 }; let t = 0;
  const at = q => { const p = q + .5 * Math.sin(q * 1.7) + .22 * Math.sin(q * 4.1); return [.66 * Math.sin(p * .83) + .24 * Math.sin(p * 2.3 + 1), .52 * Math.sin(p * 1.27 + .6) + .34 * Math.sin(p * 2.05)]; }; // -1 to 1
  const run = d => { while (d > 1e-6) { const e = Math.min(d, 1 / 120), LAG = .13, a = at(t - LAG), b = at(t - LAG - .03), vx = (a[0] - b[0]) / .03, vy = (a[1] - b[1]) / .03, push = (to, x, v, w) => clamp((to - x) * 46 + (w * .85 - v) * 11, -9, 9); C.u += push(a[0] + vx * LAG * .7, C.x, C.u, vx) * e; C.v += push(a[1] + vy * LAG * .7, C.y, C.v, vy) * e; C.x += C.u * e; C.y += C.v * e; t += e; d -= e; } }; t = 1; run(3); let lock = 0;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s); run(me.hold ? 0 : dt); const sx = W * (n ? .25 : .28), sy = H * (n ? .19 : .21), ox = W / 2 - (n ? 3 : 5), oy = H / 2 - (n ? 3 : 5), P = q => [ox + q[0] * sx, oy + q[1] * sy], d = P(at(t)), c = P([C.x, C.y]), r = n ? 3.6 : 6, w = n ? 17 : 32, h = n ? 13 : 23, off = Math.hypot(d[0] - c[0], d[1] - c[1]); lock += ((off < r * 1.1 ? 1 : 0) - lock) * (1 - Math.exp(-dt * 10)); if (me.hold) lock = 1; hush(s);
    // how far the camera has turned, across and up
    { const by = H - (n ? 4 : 7), rx = W - (n ? 4 : 7), q = n ? 2.5 : 4, a = n ? 6 : 12, z = n ? 7 : 10; g.beginPath(); for (let x = a; x <= W - a * 2; x += z) path(g, [[x, by], [x, by - q * (Math.round((x - a) / z) % 5 ? 1 : 1.9)]]); for (let y = a; y <= H - a * 1.6; y += z) path(g, [[rx, y], [rx - q * (Math.round((y - a) / z) % 5 ? 1 : 1.9), y]]); ink(g, n ? .8 : 1.1, .5); const m = n ? 2.6 : 4.4; g.beginPath(); path(g, [[c[0], by - q * 1.4], [c[0] - m, by + 1], [c[0] + m, by + 1]], true); path(g, [[rx - q * 1.4, c[1]], [rx + 1, c[1] - m], [rx + 1, c[1] + m]], true); g.globalAlpha = 1; g.fill(); }
    for (let i = 0; i < 4; i++) { g.beginPath(); const L = []; for (let j = 0; j <= 5; j++) L.push(P(at(t - (i * 5 + j) * .035))); path(g, L); ink(g, k * 1.15, [.95, .65, .4, .2][i], [.1, n ? 3.2 : 4.6]); }
    const e = mix(1.22, 1, lock), l = n ? 5 : 8; g.beginPath(); for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const x = c[0] + i * w * e, y = c[1] + j * h * e; path(g, [[x - i * l, y], [x, y], [x, y - j * l]]); } ink(g, k * mix(1, 1.5, lock), 1); g.beginPath(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) path(g, [[c[0] + i * r * 1.7, c[1] + j * r * 1.7], [c[0] + i * r * (n ? 2.4 : 2.5), c[1] + j * r * (n ? 2.4 : 2.5)]]); ink(g, k * .8, .8);
    g.beginPath(); spot(g, d[0], d[1], r + 2); g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; g.beginPath(); spot(g, d[0], d[1], r); g.fill();
  }
  return me;
}

/* Digit Classifier: a digit gets drawn, and the network says what it thinks it is the whole way through.
   The strokes were drawn on the project's own page, and these are its answers after each twelfth of the line, in %, for 0 to 9 */
const DRAWN = [
  { d: 3, line: [[32,25],[35,22],[38,19],[43,17],[48,16],[53,16],[58,18],[62,20],[65,23],[67,27],[68,32],[67,36],[66,40],[63,43],[59,46],[56,47],[62,50],[66,54],[70,59],[71,65],[70,70],[68,76],[64,80],[59,84],[53,86],[46,86],[40,85],[34,82],[29,78],[26,73]], says: [[24,0,0,0,1,0,0,0,70,5],[4,8,11,1,0,42,16,15,1,1],[0,0,94,0,0,0,0,5,0,0],[0,0,0,0,0,0,0,100,0,0],[0,0,0,0,0,0,0,100,0,0],[0,0,6,0,0,0,0,94,0,0],[0,0,96,0,0,0,0,4,0,0],[0,0,6,89,0,0,0,5,0,0],[0,0,0,100,0,0,0,0,0,0],[0,0,0,100,0,0,0,0,0,0],[0,0,0,100,0,0,0,0,0,0],[0,0,0,100,0,0,0,0,0,0]] },
  { d: 7, line: [[27,20],[40,19],[55,20],[74,20],[66,36],[57,54],[50,70],[45,86]], says: [[73,0,22,0,1,0,1,0,0,1],[0,1,97,0,1,0,0,0,0,0],[0,1,54,0,13,0,0,31,0,0],[0,1,10,0,87,0,0,2,0,0],[0,2,28,0,68,0,0,2,0,0],[0,4,38,0,20,0,0,36,1,0],[0,0,0,0,0,0,0,100,0,0],[0,0,0,0,0,0,0,100,0,0],[0,0,0,0,0,0,0,100,0,0],[0,0,0,0,0,0,0,100,0,0],[0,0,0,0,0,0,0,100,0,0],[0,0,0,0,0,0,0,100,0,0]] },
  { d: 5, line: [[70,18],[55,18],[36,19],[34,34],[32,48],[35,48],[41,45],[48,44],[54,45],[60,47],[65,51],[68,57],[70,62],[69,68],[67,74],[63,79],[58,82],[51,84],[45,84],[38,82],[33,79],[29,74]], says: [[47,0,41,0,6,1,2,1,1,1],[0,1,42,0,56,0,0,0,0,0],[0,7,54,0,33,2,2,2,0,0],[0,0,0,0,0,98,1,0,0,0],[0,0,0,0,0,99,0,0,0,0],[0,0,0,0,0,99,1,0,0,0],[0,0,0,0,0,85,15,0,0,0],[0,0,0,0,0,100,0,0,0,0],[0,0,0,0,0,100,0,0,0,0],[0,0,0,0,0,100,0,0,0,0],[0,0,0,0,0,100,0,0,0,0],[0,0,0,0,0,100,0,0,0,0]] },
];
const upto = (L, u) => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const to = D[D.length - 1] * u, o = [L[0]]; for (let i = 1; i < L.length; i++) { if (D[i] <= to) o.push(L[i]); else { const v = (to - D[i - 1]) / (D[i] - D[i - 1]); o.push([mix(L[i - 1][0], L[i][0], v), mix(L[i - 1][1], L[i][1], v)]); break; } } return o; };
export function digits() {
  const me = { t: 1.3, hold: false, paint }, EACH = 3.6;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, EACH * DRAWN.length, 2.6), { line, says, d } = DRAWN[Math.floor(t / EACH)], u = t % EACH, v = clamp((u - .08) / 1.7) ** .9, show = me.hold ? 1 : 1 - ease(EACH - .4, EACH - .05, u); hush(s);
    const side = H - (n ? 16 : 22), x = n ? 7 : (W - side - (n ? 24 : 74)) / 2, y = (H - side) / 2; g.beginPath(); block(g, x, y, side, side, n ? 6 : 10); ink(g, k, 1); if (v > 0) { g.beginPath(); path(g, upto(line, v).map(p => [x + p[0] / 100 * side, y + p[1] / 100 * side])); ink(g, side * .115, show); }
    // what it says right now, and how sure it is of each digit
    const at = clamp(v * 12 - 1, 0, 11), i = Math.floor(at), P = says[i].map((p, j) => mix(p, says[Math.min(11, i + 1)][j], ease(0, 1, at - i)) / 100 * show * ease(.3, .5, u)), best = P.indexOf(Math.max(...P)), X = x + side + (n ? 7 : 18), w = W - X - (n ? 6 : 0), right = n ? w : 74 - 18, cell = right / 10, low = y + side, tall = side * (n ? .3 : .28);
    for (const hot of [0, 1]) { g.beginPath(); P.forEach((p, j) => { if (+(j === best) !== hot) return; const h = Math.max(n ? 1 : 1.5, tall * p); g.rect(X + j * cell, low - h, cell * .64, h); }); g.globalAlpha = hot ? 1 : .45; g.fill(); }
    const done = u > 2.05, z = n ? 28 : 50; if (u > .4 && show > 0) say(s, String(best), X + right / 2 - (n ? 0 : 1), y + z * .74 + (n ? 0 : 2), { size: z, weight: 500, align: 'center', alpha: (done ? 1 : .55) * show });
  }
  return me;
}

/* Tree Lab: a decision tree learning to tell two rings of dots apart. The dots and the splits come from the same few functions as the project's: try every cut, keep the one that leaves the two sides least mixed */
const RING = (() => { const r = seeded(8), bell = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * r()); }, P = []; for (let i = 0; i < 34; i++) { let c = i % 2; const a = r() * 6.2832, q = (c ? .36 : .17) + bell() * .05 * .62, x = .5 + Math.cos(a) * q, y = .5 + Math.sin(a) * q; if (r() < .04) c = 1 - c; P.push([clamp(x, .015, .985), clamp(y, .015, .985), c]); } return P; })();
const gini = (a, b) => (a + b ? 2 * (b / (a + b)) * (a / (a + b)) : 0);
function grow(P, box, d = 0) {
  const n = P.length, ones = P.reduce((a, p) => a + p[2], 0), node = { box, d, side: ones / n >= .5 ? 1 : 0 }; if (d >= 3 || !ones || ones === n) return node; let best = null;
  for (const f of [0, 1]) { const q = [...P].sort((a, b) => a[f] - b[f]); let l = 0; for (let i = 0; i < n - 1; i++) { l += q[i][2]; if (q[i][f] === q[i + 1][f]) continue; const m = i + 1, w = (m * gini(m - l, l) + (n - m) * gini(n - m - ones + l, ones - l)) / n; if (!best || w < best.w - 1e-12) best = { f, w, t: (q[i][f] + q[i + 1][f]) / 2 }; } }
  const { f, t } = best, a = [...box], b = [...box]; a[f + 2] = t; b[f] = t; return Object.assign(node, { f, t, l: grow(P.filter(p => p[f] < t), a, d + 1), r: grow(P.filter(p => p[f] >= t), b, d + 1) });
}
const TREE = grow(RING, [0, 0, 1, 1]), NODES = [], CUTS = []; { let x = 0; const lay = q => { NODES.push(q); if (q.l) { lay(q.l); lay(q.r); q.x = (q.l.x + q.r.x) / 2; } else q.x = x++; }; lay(TREE); const row = [TREE]; while (row.length) { const q = row.shift(); if (q.l) { q.k = CUTS.length; CUTS.push(q); row.push(q.l, q.r); } } }
const LEAVES = NODES.filter(q => !q.l), WIDE = LEAVES.length - 1;
export function trees() {
  const me = { t: 2.9, hold: false, paint }, FIRST = .7, EACH = 1.05, END = FIRST + CUTS.length * EACH, LOOP = END + 2.4;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, LOOP, END + .8), side = H - (n ? 16 : 22), gap = n ? 7 : 18, tw = n ? W - 14 - side - gap : 64, x = (W - side - gap - tw) / 2, y = (H - side) / 2, X = v => x + v * side, Y = v => y + v * side, show = me.hold ? 1 : 1 - ease(LOOP - .45, LOOP - .05, t), cut = q => ease(FIRST + q.k * EACH, FIRST + q.k * EACH + .45, t); hush(s);
    // each corner it ends up with gets the kind of dot it holds
    g.save(); g.beginPath(); block(g, x, y, side, side, n ? 6 : 10); g.clip(); for (const q of LEAVES) { const up = NODES.find(p => p.l === q || p.r === q), a = ease(.3, 1, cut(up)) * show; if (!q.side || !a) continue; const [x0, y0, x1, y1] = q.box; g.globalAlpha = .24 * a; g.fillRect(X(x0), Y(y0), (x1 - x0) * side, (y1 - y0) * side); }
    g.beginPath(); for (const q of CUTS) { const u = cut(q); if (!u) continue; const [x0, y0, x1, y1] = q.box; q.f ? path(g, [[X(x0), Y(q.t)], [X(mix(x0, x1, u)), Y(q.t)]]) : path(g, [[X(q.t), Y(y0)], [X(q.t), Y(mix(y0, y1, u))]]); } ink(g, k, show); g.restore(); g.beginPath(); block(g, x, y, side, side, n ? 6 : 10); ink(g, k, 1);
    const r = n ? 1.6 : 2.7; for (const c of [0, 1]) { g.beginPath(); for (const p of RING) if (p[2] === c) spot(g, X(p[0]), Y(p[1]), r); if (c) { g.globalAlpha = 1; g.fill(); } else { g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; ink(g, n ? .9 : 1.4, 1); } }
    // the same cuts as a tree
    const at = q => [x + side + gap + (WIDE ? q.x / WIDE : .5) * tw, y + side * (.08 + .84 * q.d / 3)], R = n ? 2.3 : 4.2; g.beginPath(); for (const q of CUTS) { const u = cut(q), a = at(q); if (u) for (const c of [q.l, q.r]) { const b = at(c); path(g, [a, [mix(a[0], b[0], u), mix(a[1], b[1], u)]]); } } ink(g, k * .85, .8 * show);
    for (const q of NODES) { const up = NODES.find(p => p.l === q || p.r === q), a = (up ? ease(.6, 1, cut(up)) : 1) * (up ? show : 1); if (!a) continue; const [cx, cy] = at(q); g.beginPath(); q.l ? g.rect(cx - R, cy - R, R * 2, R * 2) : spot(g, cx, cy, R); g.globalAlpha = 1; g.fillStyle = !q.l && q.side ? s.ink : s.paper; g.globalAlpha = a; g.fill(); g.fillStyle = s.ink; ink(g, k * .85, a); }
  }
  return me;
}

/* Above Board: the seed is sealed before the roll, and afterwards anybody can check that it's the same one.
   Real numbers from the project's fairness.js: the seed a11d1ce0 (eight times over), its SHA-256 fingerprint, and rolls 1 and 2 for a player whose own seed is "josh" */
const PRINT = [...'3f0a1d8b89c2bac81088f83d7667396dd9af2597c2c19e74e98b3232592deace'].flatMap(c => [3, 2, 1, 0].map(b => parseInt(c, 16) >> b & 1)), ROLLS = [16.18, 84.44];
const noise = i => { i = Math.imul(i ^ 61, 0x9E3779B1); i ^= i >>> 15; i = Math.imul(i, 0x85EBCA6B); return (i ^ i >>> 13) >>> 0; };
export function dice() {
  const me = { t: 2.2, hold: false, paint }, LOOP = 10.4, SEAL = 1.1, OPEN = 7;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, LOOP, 9.1), cell = Math.floor(Math.min((W - (n ? 14 : 32)) / 32, H * .045 * (n ? 1 : .98)) * 2) / 2, w = cell * 32, h = cell * 8, x = (W - w) / 2, y = n ? 11 : 16, show = me.hold ? 1 : ease(0, .3, t) * (1 - ease(LOOP - .45, LOOP - .05, t)); hush(s);
    // the fingerprint: 256 bits, 32 by 8. It scrambles until the seed is fixed
    const bits = (dy, step, a) => { if (a <= .01) return; g.beginPath(); for (let i = 0; i < 256; i++) { const col = i % 32, set = step >= col ? PRINT[i] : noise(i + 256 * Math.floor(t * 12)) & 1; if (set) g.rect(x + col * cell, y + dy + (i >> 5) * cell, cell * .86, cell * .86); } g.globalAlpha = a; g.fill(); };
    const open = ease(OPEN, OPEN + .5, t), meet = ease(OPEN + 1, OPEN + 1.6, t), fixed = (t - .3) / (SEAL - .3) * 32; bits(0, me.hold ? 99 : t > LOOP - .45 ? 32 - (t - LOOP + .45) / .4 * 34 : fixed, 1);
    const pad = n ? 3 : 5, shut = snap(SEAL, SEAL + .4, t); if (t > SEAL) { g.beginPath(); block(g, x - pad, y - pad, w + pad * 2, h + pad * 2, n ? 4 : 7); ink(g, k * mix(2.2, 1, clamp(shut)), show); }

    // the roll, on a line from 0 to 100. It wins in the hatched half
    const ly = n ? H - 13 : H - 23, lh = n ? 8 : 13, one = t < 4.1 ? 0 : 1, b = [1.5, 4.1][one], u = clamp((t - b) / 1.35), away = 1 - open; g.beginPath(); block(g, x, ly - lh / 2, w, lh, lh / 2); ink(g, k, show * away); g.save(); g.beginPath(); g.rect(x, ly - lh / 2, w / 2, lh); g.clip(); g.beginPath(); for (let q = -lh; q < w / 2; q += n ? 4 : 6) path(g, [[x + q, ly + lh / 2], [x + q + lh, ly - lh / 2]]); ink(g, k * .7, .75 * show * away); g.restore();
    if (t > 1.4 && away > 0) { const e = 1 - (1 - u) ** 4, to = ROLLS[one] / 100, from = one ? ROLLS[0] / 100 : .5, p = u < 1 ? .5 + .5 * Math.sin((1 - e) * 15 + Math.asin((mix(from, to, ease(0, .3, u)) - .5) * 2)) : to, px = x + clamp(p, .03, .97) * w, r = n ? 6 : 9.5, a = ease(1.4, 1.6, t) * show * away, set = u >= 1 ? snap(b + 1.35, b + 1.65, t) : 1; g.beginPath(); spot(g, px, ly, r * set + 2); g.globalAlpha = a; g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; g.beginPath(); spot(g, px, ly, r * set); const win = u >= 1 && ROLLS[one] < 50; g.globalAlpha = a; if (win) g.fill(); ink(g, k * 1.3, a); if (u >= 1 && !win) { g.beginPath(); const q = r * .38; path(g, [[px - q, ly - q], [px + q, ly + q]]); path(g, [[px - q, ly + q], [px + q, ly - q]]); ink(g, k * 1.1, a); } if (win) { g.strokeStyle = s.paper; g.beginPath(); tickmark(g, px, ly, r, 1); ink(g, k * 1.1, a); g.strokeStyle = s.ink; }
      if (!n && u >= 1) { const lx = clamp(px, x + 20, x + w - 20); say(s, ROLLS[one].toFixed(2), lx, ly - lh - 3, { size: 11, weight: 500, align: 'center', alpha: a, halo: 3 }); } }
    // the seed comes out. Work out its fingerprint again and lay it over the first one
    if (open > 0) { const dy = mix(h + pad * 2 + (n ? 6 : 12), 0, meet); g.save(); if (meet < 1) bits(dy, me.hold ? 99 : (t - OPEN - .1) / .75 * 32, show * open); g.restore(); const c = ease(OPEN + 1.6, OPEN + 1.75, t); if (c > 0) { const cy = n ? H - 15 : H - 27, r = n ? 9 : 14, z = snap(OPEN + 1.6, OPEN + 1.95, t); g.beginPath(); spot(g, W / 2, cy, r * z); g.globalAlpha = c * show; g.fill(); g.strokeStyle = s.paper; g.beginPath(); tickmark(g, W / 2, cy, r * 1.02, clamp((t - OPEN - 1.75) / .3)); ink(g, k * 1.35, show); g.strokeStyle = s.ink; } }
  }
  return me;
}

/* Chemistry Lab: molecules in 3D, bonds and lone pairs. The shapes come out of the same rule as the project's build3D: everything around the middle atom pushes everything else away, lone pairs a bit harder */
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, FOUR = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(unit), SIX = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
const shape = (dirs, bonds) => { const d = dirs.map(v => [...v]), w = (a, b) => (a >= bonds && b >= bonds ? 1.45 : a >= bonds || b >= bonds ? 1.2 : 1); for (let it = 0; it < 260; it++) { const F = d.map(() => [0, 0, 0]); for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) { const r = d[i].map((x, m) => x - d[j][m]), l = Math.hypot(...r) || 1e-3, q = w(i, j) / l ** 3; for (let m = 0; m < 3; m++) { F[i][m] += r[m] * q; F[j][m] -= r[m] * q; } } for (let i = 0; i < d.length; i++) { const p = F[i][0] * d[i][0] + F[i][1] * d[i][1] + F[i][2] * d[i][2]; d[i] = unit(d[i].map((x, m) => x + .012 * (F[i][m] - p * x))); } } return d; };
// stood up so that the bonds hang down or lie flat and the lone pairs are on top, then it fills the box from every side while it turns
const upright = (d, a) => { a = unit(a); const x = unit(Math.abs(a[0]) < .9 ? [0, a[2], -a[1]] : [-a[2], 0, a[0]]), z = [x[1] * a[2] - x[2] * a[1], x[2] * a[0] - x[0] * a[2], x[0] * a[1] - x[1] * a[0]]; return d.map(v => [x, a, z].map(e => e[0] * v[0] + e[1] * v[1] + e[2] * v[2])); };
const MOLES = [{ name: 'H₂O', from: FOUR, bonds: 2, mid: .56, end: .42, len: 1.1 }, { name: 'XeF₄', from: SIX, bonds: 4, mid: .58, end: .44, len: 1.42 }, { name: 'NH₃', from: FOUR, bonds: 3, mid: .56, end: .42, len: 1.12 }].map(m => { const d = shape(m.from, m.bonds), sum = d.slice(m.bonds).reduce((a, v) => a.map((x, i) => x + v[i])), dirs = upright(d, Math.hypot(...sum) > .1 ? sum : d[m.bonds]); let wide = 0, top = 0, low = 0; dirs.forEach((v, i) => { const l = i < m.bonds ? m.len : 1.12, r = i < m.bonds ? m.end : .3, far = Math.hypot(v[0], v[2]) * l; wide = Math.max(wide, far + r); top = Math.max(top, v[1] * l + r * .7 + far * .3); low = Math.min(low, v[1] * l - r - far * .3); }); return { ...m, dirs, wide, top: Math.max(top, m.mid), low: Math.min(low, -m.mid) }; });
export function chem() {
  const me = { t: 1, hold: false, paint }, EACH = 4.2; let spin = 0;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, EACH * MOLES.length, EACH + 1.6), at = Math.floor(t / EACH), m = MOLES[at], u = t % EACH, size = me.hold ? 1 : snap(.02, .5, u) * (1 - ease(EACH - .4, EACH, u)), fit = q => { const z = Math.min(W * .47 / q.wide, H * .93 / (q.top - q.low)); return [z, H / 2 + (q.top + q.low) / 2 * z]; }, was = fit(MOLES[(at + MOLES.length - 1) % MOLES.length]), now = fit(m), v = me.hold ? 1 : ease(0, .5, u), z = mix(was[0], now[0], v); // everything folds into the middle atom, and the next one unfolds out of it
     spin += dt; hush(s);
    const P = lens({ az: .5 + spin * .75, el: .26 + .08 * Math.sin(spin * .5), x: W / 2, y: mix(was[1], now[1], v), z, d: 9 }), items = [{ p: [0, 0, 0], r: m.mid, solid: 1 }, ...m.dirs.map((d, i) => (i < m.bonds ? { p: d.map(x => x * m.len * size), r: m.end * Math.min(1, size) } : { p: d.map(x => x * size), pair: 1 })).filter(() => size > .05)].map(o => ({ ...o, q: P(o.p) })).sort((a, b) => (size < .5 && (a.solid || 0) - (b.solid || 0)) || a.q[2] - b.q[2]);
    const c = P([0, 0, 0]); for (const o of items) {
      const [x, y, q] = o.q; if (o.pair) { // a lone pair: a soft lobe with its two electrons in it
        const a = Math.atan2(y - c[1], x - c[0]), far = Math.hypot(x - c[0], y - c[1]) / z, tip = P(o.p.map(v => v * 1.18)), side = P(o.p.map(v => v * .86)), L = Math.hypot(tip[0] - c[0], tip[1] - c[1]), w = z * .36 * q * Math.min(1, size); g.save(); g.translate(c[0], c[1]); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .35, -w * 1.25, L + w * .35 * (1 - far * .5), -w * 1.15, L + w * .2, 0); g.bezierCurveTo(L + w * .35 * (1 - far * .5), w * 1.15, L * .35, w * 1.25, 0, 0); g.globalAlpha = 1; g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; g.globalAlpha = .13; g.fill(); ink(g, k * .8, .75); g.restore(); const e = z * .075, dx = -Math.sin(a) * w * .42, dy = Math.cos(a) * w * .42; g.beginPath(); spot(g, side[0] + dx, side[1] + dy, e); spot(g, side[0] - dx, side[1] - dy, e); g.globalAlpha = 1; g.fill(); continue; }
      const r = o.r * z * q; if (!o.solid) { const a = Math.atan2(y - c[1], x - c[0]), back = o.q[2] < c[2], from = back ? [c[0], c[1]] : [c[0] + Math.cos(a) * m.mid * z * .3, c[1] + Math.sin(a) * m.mid * z * .3]; g.beginPath(); path(g, [from, [x, y]]); g.lineCap = 'butt'; g.strokeStyle = s.paper; g.globalAlpha = 1; const thick = z * .27; g.lineWidth = thick + 3; g.stroke(); g.strokeStyle = s.ink; g.lineWidth = thick; g.stroke(); g.strokeStyle = s.paper; g.lineWidth = thick - k * 2; g.stroke(); g.strokeStyle = s.ink; g.lineCap = 'round'; }
      g.beginPath(); spot(g, x, y, r + 1.6); g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.beginPath(); spot(g, x, y, r); g.fillStyle = o.solid ? s.ink : s.paper; g.fill(); g.fillStyle = s.ink; ink(g, k * 1.1, 1); g.beginPath(); g.arc(x, y, r * .66, -2.5, -1.7); g.strokeStyle = o.solid ? s.paper : s.ink; ink(g, k * .9, .8); g.strokeStyle = s.ink; }
    if (!n) say(s, m.name, 14, H - 13, { size: 11, alpha: clamp(size) });
  }
  return me;
}
