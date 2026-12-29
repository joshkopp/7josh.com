// Spacion Live: three devices look at two made-up people, and a point of a body is wherever their lines of sight meet.
// The people, the cameras, the detector's mistakes and the meeting point are the live page's own code (../spacion/live/), on its own demo room.
import { body, report, aim, dice } from '../spacion/live/demo.js';
import { J, NJ, add, sub, mul, mv, project, ray, meet, len } from '../spacion/live/geo.js';
import { TAU, clamp, mix, ease, ink, path, block, lens, say, wide, small, foot, readout, quiet, settle } from './preview-kit.js';

const CAMS = [aim([-2.7, 1.05, 2.5], [.2, .85, -.2], .78, 960, 720, 0, 'Laptop'), aim([2.8, 1.5, 2.1], [-.2, .75, -.3], .8, 720, 960, .03, 'iPhone'), aim([.9, 2, -2.9], [-.1, .7, .4], .74, 960, 720, -.02, 'Old phone')]; // where the demo puts them
const LOOK = [['rw', 'right hand', 0], ['nose', 'nose', 1], ['lk', 'left knee', 0], ['ls', 'left shoulder', 1], ['rw', 'right hand', 1], ['la', 'left ankle', 0]], EACH = 2.4; // which point it follows, and on whom
const BONES = [['ls', 'le', .05, .042], ['le', 'lw', .042, .03], ['rs', 're', .05, .042], ['re', 'rw', .042, .03], ['lh', 'lk', .084, .056], ['lk', 'la', .056, .036], ['rh', 'rk', .084, .056], ['rk', 'ra', .056, .036], ['cs', 'ch', .15, .125], ['hd', 'ht', .083, .092]]; // from, to, and how thick at each end, close to what the live map uses
const SKEL = [['ls', 'rs'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['ls', 'lh'], ['rs', 'rh'], ['lh', 'rh'], ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra']].map(b => b.map(k => J[k]));
const mid = (a, b) => mul(add(a, b), .5);

export default function () {
  const r = dice(5), cams = CAMS.map(c => ({ ...c })), who = [{ H: 1.78, ph: 0, x: 0, z: 0, way: 0, go: 1, sit: 0, wave: 0, q: 1.4 }, { H: 1.64, ph: 2, x: .55, z: -1, way: 2.4, go: 0, sit: 0, wave: 0, q: 0 }];
  const map = who.map(() => Array(NJ).fill(null)), eyes = who.map(() => new Uint8Array(NJ)), pics = cams.map(() => [null, null]); let now = 0, next = 0, real = who.map(body), off = 0, shown = '', beat = 0;
  const walk = d => { // the first one keeps walking, the second one waves now and then
    now += d; const [a, b] = who, to = q => [1.25 * Math.sin(q * .52) - .3, 1.05 * Math.sin(q * .79 + .7) + .3]; a.q += d; const [x, z] = to(a.q), dx = x - a.x, dz = z - a.z, v = Math.hypot(dx, dz) / d || 0; a.x = x; a.z = z; if (v < 5) { a.go += (Math.min(1, v / 1.05) - a.go) * Math.min(1, d * 5); a.ph += v / (a.H * .43) * Math.PI * d; const w = Math.atan2(dx, dz); a.way += Math.atan2(Math.sin(w - a.way), Math.cos(w - a.way)) * Math.min(1, d * 6); }
    b.t = now; b.wave = ease(1, 1.7, now % 7.2) * (1 - ease(4, 4.7, now % 7.2)); b.way = 2.4 + .5 * Math.sin(now * .4); real = who.map(body);
  };
  const see = d => { // what every camera reports, 24 times a second, and where the lines meet
    cams.forEach((c, i) => { pics[i] = [null, null]; for (const p of report(c, real, r)) { let best = 0, far = 9; real.forEach((B, k) => { const u = project(c, mid(B[J.lh], B[J.rh])), e = u ? Math.hypot((p[J.lh * 6] + p[J.rh * 6]) / 2 - u[0], (p[J.lh * 6 + 1] + p[J.rh * 6 + 1]) / 2 - u[1]) : 9; if (e < far) { far = e; best = k; } }); pics[i][best] = p; } });
    who.forEach((_, k) => { for (let j = 0; j < NJ; j++) { const L = []; let m = 0; cams.forEach((c, i) => { const p = pics[i][k]; if (p && p[j * 6 + 2] > .5) { L.push([c.C, ray(c, p[j * 6], p[j * 6 + 1])]); m |= 1 << i; } }); eyes[k][j] = m; const at = L.length > 1 && meet(L); if (at) map[k][j] = map[k][j] ? map[k][j].map((x, i) => mix(x, at.p[i], 1 - Math.exp(-d * 9))) : at.p; } });
  };
  const run = d => { while (d > 0) { const e = Math.min(d, 1 / 60); walk(e); d -= e; if (now >= next) { see(1 / 24); next = now + 1 / 24; } } }; run(2);

  const me = { hold: false, paint }; let t = 0, ready = false;
  function paint(s, dt) {
    const { g, W, H } = s, n = small(s), f = foot(s); if (me.hold && !ready) { run(1.2); t = 1.2; ready = true; } run(dt); t += dt;
    const low = f.top - (n ? 2 : 4), z = Math.min((low - (n ? 6 : 12)) / 3.95, W / (n ? 7.4 : 7.6)), from = { az: .3 + .3 * Math.sin(t * .16), el: .36, at: [0, .74, -.1], x: 0, y: low * .5 + (n ? 2 : 4), z, d: 9 }, E = cams.map(c => lens(from)(c.C)), X = E.map(e => e[0]), P = lens({ ...from, x: W / 2 - (Math.min(...X) + Math.max(...X)) / 2, y: from.y + Math.max(0, (n ? 27 : 38) - Math.min(...E.map(e => e[1]))) }), k = n ? .8 : 1;
    quiet(s, .85);
    // the floor, a line every metre
    g.beginPath(); for (let i = -4; i <= 4; i++) { path(g, [P([i, 0, -4]), P([i, 0, 4])]); path(g, [P([-4, 0, i]), P([4, 0, i])]); } ink(g, k * .9, .2); g.beginPath(); for (const c of cams) path(g, [P(c.C), P([c.C[0], 0, c.C[2]])]); ink(g, 1, .5, [1, 4]); settle(s); g.strokeStyle = s.ink;

    const step = Math.floor(t / EACH) % LOOK.length, [key, name, k0] = LOOK[step], j = J[key], u = t % EACH, on = me.hold ? 1 : ease(0, .35, u) * (1 - ease(EACH - .3, EACH, u)), m = eyes[k0][j], spot = map[k0][j];
    // each device, the picture it has, and both people in it
    const seen = cams.map((c, i) => {
      const D = .8, L = Math.max(c.w, c.h), w = c.w / L / 2, h = c.h / L / 2, on3 = (a, b) => add(c.C, mv(c.R, [a / c.f * D, b / c.f * D, D])), eye = P(c.C), box = [[-w, -h], [w, -h], [w, h], [-w, h]].map(q => P(on3(...q)));
      g.beginPath(); path(g, box, true); g.globalAlpha = .82; g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; ink(g, 1.2 * k, .95); g.beginPath(); for (const q of box) path(g, [eye, q]); ink(g, k, .42);
      g.beginPath(); pics[i].forEach(p => { if (!p) return; const at = q => P(on3(clamp(p[q * 6], -w, w), clamp(p[q * 6 + 1], -h, h))); for (const [a, b] of SKEL) path(g, [at(a), at(b)]); const e = at(J.nose); g.moveTo(e[0] + 1.6 * k, e[1]); g.arc(e[0], e[1], 1.6 * k, 0, TAU); }); ink(g, 1.1 * k, .85);
      const p = pics[i][k0]; return { eye, box, far: eye[2], dot: p && m >> i & 1 ? P(on3(p[j * 6], p[j * 6 + 1])) : null };
    });
    // the people: level slices, like a contour map of somebody, at the points the cameras worked out
    const flat = Math.sin(.36), folk = map.map((M, i) => ({ M, i, z: M[J.lh] ? P(M[J.lh])[2] : 0 })).filter(o => o.M.every(Boolean)).sort((a, b) => a.z - b.z);
    for (const { M } of folk) {
      const G = q => M[J[q]], hip = mid(G('lh'), G('rh')), neck = mid(G('ls'), G('rs')), ears = mid(G('lear'), G('rear')), pt = { cs: add(neck, [0, -.09, 0]), ch: add(hip, [0, .02, 0]), hd: add(ears, [0, -.05, 0]), ht: add(ears, [0, .05, 0]) }, at = q => pt[q] || G(q), B = BONES.map(([a, b, ra, rb]) => [at(a), at(b), ra, rb]);
      g.strokeStyle = s.paper; for (const [a, b, ra, rb] of B) { const p = P(a), q = P(b); g.beginPath(); path(g, [p, q]); g.lineWidth = (ra + rb) * z * p[2] + 3; g.globalAlpha = 1; g.stroke(); } g.strokeStyle = s.ink; g.beginPath();
      const gap = n ? .062 : .048; for (const [a, b, ra, rb] of B) { const lo = a[1] < b[1] ? a : b, hi = lo === a ? b : a, rl = lo === a ? ra : rb, rh = lo === a ? rb : ra; for (let y = Math.ceil((lo[1] - rl * .7) / gap) * gap; y < hi[1] + rh * .8; y += gap) { const v = clamp((y - lo[1]) / (hi[1] - lo[1] || 1)), c = lo.map((x, i) => mix(x, hi[i], v)), d = y - c[1], q = mix(rl, rh, v), w = Math.sqrt(Math.max(0, q * q - d * d)); if (w < .012) continue; const e = P([c[0], y, c[2]]), R = w * z * e[2]; g.moveTo(e[0] + R, e[1]); g.ellipse(e[0], e[1], R, R * flat, 0, 0, Math.PI); } } ink(g, n ? 1 : 1.3, 1); g.lineCap = 'round';
    }
    // the lines of sight, from the point in each picture to where they meet
    if (spot && on > .01) { const q = P(spot); for (const c of seen) if (c.dot) { const e = out2(q, c.dot, on); g.beginPath(); path(g, [c.eye, c.dot]); ink(g, 1.2 * k, .8 * on); g.beginPath(); path(g, [c.dot, e]); ink(g, 1.7 * k, on); g.beginPath(); g.arc(c.dot[0], c.dot[1], 2.6 * k, 0, TAU); g.globalAlpha = on; g.fill(); } }
    for (const [i, c] of seen.entries()) { const [x, y] = c.eye, w = [15, 8, 8][i] * k, h = [10, 14, 14][i] * k; g.globalAlpha = 1; g.beginPath(); block(g, x - w / 2, y - h / 2, w, h, 2.4 * k); g.lineWidth = 4; g.strokeStyle = s.paper; g.stroke(); g.strokeStyle = s.ink; g.fill(); if (!i) { g.beginPath(); path(g, [[x - w * .8, y + h * .72], [x + w * .8, y + h * .72]]); ink(g, 1.8 * k, 1); } }
    if (spot && on > .01) { const q = P(spot), R = (n ? 11 : 17) * mix(1.5, 1, on); g.beginPath(); g.arc(q[0], q[1], R, 0, TAU); g.fillStyle = s.paper; g.globalAlpha = .5 * on; g.fill(); g.fillStyle = s.ink; g.lineCap = 'butt'; for (let i = 0; i < 3; i++) { g.beginPath(); const a = -TAU / 4 + (i + .06) / 3 * TAU; g.arc(q[0], q[1], R, a, a + .88 / 3 * TAU); ink(g, n ? 3 : 4.5, (m >> i & 1 ? 1 : .25) * on); } g.lineCap = 'round'; g.beginPath(); g.arc(q[0], q[1], n ? 2.4 : 3.6, 0, TAU); g.globalAlpha = on; g.fill(); }
    seen.forEach((c, i) => { const [x, y] = c.eye, w = wide(s, cams[i].name, n ? 9 : 11), left = x + w / 2 + 6 > W ? W - w / 2 - 6 : Math.max(w / 2 + 6, x); const z1 = n ? 9 : 11, dy = i === 1 ? (n ? 17 : 24) : n ? -11 : -15; say(s, cams[i].name, left, y + dy, { align: 'center', size: z1, halo: 3 }); });

    // the 19 points of the one it's looking at, and which of the three have each of them
    const gap = n ? 3 : 6, cell = (f.w + gap) / NJ, bar = (f.tall - (n ? 2 : 4)) / 3; for (const lit of [0, 1]) { g.beginPath(); for (let q = 0; q < NJ; q++) for (let i = 0; i < 3; i++) if ((eyes[k0][q] >> i & 1) === lit) g.rect(f.x + q * cell, f.bottom - f.tall + i * (bar + (n ? 1 : 2)), cell - gap, bar); g.globalAlpha = lit ? 1 : .22; g.fill(); }
    if (Math.floor(t * 4) !== beat || !shown) { beat = Math.floor(t * 4); let c = 0; for (let i = 0; i < 3; i++) c += m >> i & 1; off = spot ? len(sub(spot, real[k0][j])) : 0; shown = f.w < 300 ? `${name}, ${c} of 3` : `${c} of 3 see the ${name}`; }
    readout(s, shown, `off by ${Math.max(1, Math.round(off * 100))} cm`);
  }
  return me;
}
const out2 = (to, from, u) => [mix(from[0], to[0], u), mix(from[1], to[1], u)];
