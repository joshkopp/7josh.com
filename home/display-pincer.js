// Pincer V2: a chase that really happened in the engine (see display-pincer-data.js). The hollow one is faster and wants inside the ring.
// Every line is a way in it could take right now. A and B cut nearly all of them off, and the ones that reach the ring are open.
import { CHASE } from './display-pincer-data.js';
import { TAU, clamp, mix, ease, bytes, shorts, say, small, foot, readout, quiet, settle, key as legend } from './display-kit.js';

const { hz, slow, frames, s: CAUGHT, said, by, pad, ring, top } = CHASE, P = shorts(CHASE.poses), W = bytes(CHASE.ways), N = 49, LAST = W.length / N / 2 - 1, END = (frames - 1) / hz;
const DOORS = [...new Int8Array(bytes(CHASE.doors).buffer)].map(x => x / 100).reduce((L, x, i) => (i % 3 ? L[L.length - 1].push(x * ring) : L.push([x * ring]), L), []).map(d => [d[0], d[1], Math.max(.4, d[2])]); // all 49, from the middle of the ring (m)
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const where = (t, b) => { const f = clamp(t * hz, 0, frames - 1.001), k = Math.floor(f), u = f - k, i = (k * 3 + b) * 7, j = i + 21; return [0, 1, 2].map(c => mix(P[i + c], P[j + c], u) / 80 - pad[c]); }; // drone b (A, B, the fast one) at time t
const speed = (t, b) => { const a = where(t - .03, b), z = where(t + .03, b); return z.map((x, i) => (x - a[i]) / .06); };
const turned = (t, b) => { const i = (Math.round(clamp(t * hz, 0, frames - 1)) * 3 + b) * 7 + 3, [w, x, y, z] = [0, 1, 2, 3].map(k => P[i + k] / 32000); return [[1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]]; }; // its own three axes

/* the loop: about 0.6 of real speed, slower and slower toward the catch. It holds that moment, and then the camera swings back to where it began */
const TIME = [0]; { const rate = t => (t < CAUGHT ? mix(.62, .1, ease(CAUGHT - .62, CAUGHT - .06, t)) : .075); for (let t = 0; t < CAUGHT + .13; ) TIME.push((t += rate(t) / 60)); }
const PLAY = TIME.length / 60, BACK = 1.15, LOOP = PLAY + BACK, clock = u => { const f = clamp(u * 60, 0, TIME.length - 1.001), k = Math.floor(f); return mix(TIME[k], TIME[k + 1], f - k); }, HIT = TIME.findIndex(t => t >= CAUGHT) / 60;

/* the camera: always as near as everything that matters fits */
const AZ = [-.5, .75], EL = .44, basis = az => { const c = Math.cos(EL), s = Math.sin(EL), F = [c * Math.cos(az), c * Math.sin(az), -s], R = [Math.sin(az), -Math.cos(az), 0]; return { F, R, U: [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]] }; };
function film(s) { // where it looks from, 30 times a second for the whole loop
  const f = foot(s), n = small(s), edge = n ? 34 : 60, box = { x: s.W / 2, y: (f.top + (n ? 10 : 20)) / 2, w: s.W / 2 - edge, h: (f.top - (n ? 12 : 30)) / 2 - (n ? 14 : 30) }, z = Math.max(s.W, s.H) * 1.15, raw = [], len = Math.ceil(PLAY * 30) + 1;
  for (let i = 0; i < len; i++) {
    const u = i / 30, t = clock(u), az = mix(AZ[0], AZ[1], u / PLAY), B = basis(az), pts = [where(t, 0), where(t, 1), where(t, 2), where(t + .3, 2), ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].map(p => p.map(x => x * ring))].map(p => [dot(p, B.R), dot(p, B.U), dot(p, B.F)]);
    const mid = c => (Math.min(...pts.map(p => p[c])) + Math.max(...pts.map(p => p[c]))) / 2; let ox = mid(0), oy = mid(1), D = 30; for (let k = 0; k < 6; k++) { D = 30; for (const p of pts) D = Math.max(D, Math.abs(p[0] - ox) * z / box.w - p[2], Math.abs(p[1] - oy) * z / box.h - p[2]); const X = pts.map(p => (p[0] - ox) / (D + p[2])), Y = pts.map(p => (p[1] - oy) / (D + p[2])); ox += (Math.min(...X) + Math.max(...X)) / 2 * D * .8; oy += (Math.min(...Y) + Math.max(...Y)) / 2 * D * .8; } raw.push([az, ox, oy, D]);
  }
  const wide = raw.map((_, i) => Math.max(...raw.slice(Math.max(0, i - 8), i + 9).map(q => q[3]))), out = raw.map((q, i) => { let a = 0, b = 0, d = 0, m = 0; for (let k = -14; k <= 14; k++) { const j = clamp(i + k, 0, len - 1), g = Math.exp(-k * k / 90); a += raw[j][1] * g; b += raw[j][2] * g; d += wide[j] * g; m += g; } return [q[0], a / m, b / m, d / m]; }); return { box, z, out };
}

export default function () {
  let F = null, key = ''; const me = { t: 0, hold: false, paint }; // hold: one good moment, and no more
  function paint(s, dt) {
    const { g } = s, n = small(s), k = n ? 1 : clamp(s.W / 420, 1.2, 1.6); me.t = me.hold ? 1.4 : (me.t + dt) % LOOP; if (key !== s.W + 'x' + s.H) { key = s.W + 'x' + s.H; F = film(s); }
    const u = me.t, back = ease(PLAY, LOOP, u), t = clock(back > 0 && u > PLAY + BACK * .5 ? 0 : u), old = back > 0 && u <= PLAY + BACK * .5, show = back === 0 ? 1 : old ? 1 - ease(PLAY, PLAY + BACK * .42, u) : ease(PLAY + BACK * .58, LOOP, u), on = t < CAUGHT;
    const fi = clamp(u * 30, 0, F.out.length - 1.001), fk = Math.floor(fi), cam = F.out[fk].map((x, i) => mix(mix(x, F.out[fk + 1][i], fi - fk), F.out[0][i], back)), B = basis(cam[0]), D = cam[3], at = p => { const d = D + dot(p, B.F), q = F.z / Math.max(4, d); return [F.box.x + (dot(p, B.R) - cam[1]) * q, F.box.y - (dot(p, B.U) - cam[2]) * q, d]; };
    const stroke = (w, a) => { g.lineWidth = w; g.globalAlpha = a; g.stroke(); }, line = L => L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])), round = (c, r, z, m = 40) => { for (let i = 0; i <= m; i++) { const q = at([c[0] + Math.cos(i / m * TAU) * r, c[1] + Math.sin(i / m * TAU) * r, z]); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } };
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = s.ink; const f = foot(s);

    quiet(s, .8);
    // the ground, a line every 10 m, fading out around the landing spot
    g.beginPath(); for (let i = -14; i <= 14; i++) { line([at([i * 10, -70, 0]), at([i * 10, 70, 0])]); if (i > -8 && i < 8) line([at([-50, i * 10, 0]), at([140, i * 10, 0])]); } stroke(n ? .7 : .9, .3);
    const G = g.createRadialGradient(F.box.x, F.box.y, s.H * .1, F.box.x, F.box.y, Math.max(s.W, s.H) * .62); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = G; g.fillRect(0, 0, s.W, s.H); g.globalCompositeOperation = 'source-over'; settle(s);
    // the landing spot: the ring it has to get inside, and the 49 ways in around and over it
    g.beginPath(); round([0, 0], ring, 0); stroke(n ? 2 : 3, 1); g.beginPath(); round([0, 0], ring * .5, 0); stroke(n ? .8 : 1.2, .7); g.beginPath(); round([0, 0], ring * .14, 0, 16); g.globalAlpha = 1; g.fill();
    const st = clamp(t * slow, 0, LAST - .001), si = Math.floor(st), su = st - si, now = DOORS.map((d, j) => { let a = 0, o = 0, c = 0, T = 0, m = 0; for (const [q, w] of [[si - 1, .5 * (1 - su)], [si, 1 - su * .5], [si + 1, .5 + su * .5], [si + 2, .5 * su]]) { const i = clamp(q, 0, LAST) * N * 2 + j * 2, v = W[i]; m += w; if (!v) continue; a += w; T += Math.floor((v - 1) / 3) / 14 * w; if ((v - 1) % 3 === 2) o += w; c += W[i + 1] / 255 * w; } return { d, a: a / m, o: a ? o / a : 0, cut: a ? c / a : 0, T: a ? T / a : 0 }; });
    const seen = DOORS.map(at); g.beginPath(); seen.forEach(q => { const r = (n ? .8 : 1.2); g.moveTo(q[0] + r, q[1]); g.arc(q[0], q[1], r, 0, TAU); }); g.globalAlpha = .55; g.fill();

    const bodies = [0, 1, 2].map(b => { const p = where(t, b); return { b, p, q: at(p), m: turned(t, b), big: 1 } }), red = bodies[2], v = speed(t, 2);
    // how high they are: a line down to the ground
    g.beginPath(); for (const { p, q } of bodies) { const z = at([p[0], p[1], 0]); g.moveTo(q[0], q[1]); g.lineTo(z[0], z[1]); } g.setLineDash([1, 4]); stroke(1, .5 * show); g.setLineDash([]); g.beginPath(); for (const { p } of bodies) round(p, 1.1, 0, 14); stroke(1, .6 * show);

    // the ways in it could take right now. The same push all the way there makes each of them a parabola
    if (on) for (const open of [0, 1]) for (const w of now) {
      const a = w.a * (open ? w.o : 1 - w.o) * show; if (a < .08) continue; const e = open ? 1 : w.cut, to = p => { const c = red.p.map((x, i) => x + v[i] * w.T / 2); return [at(red.p.map((x, i) => mix(x, c[i], e))), at(red.p.map((x, i) => mix(mix(x, c[i], e), mix(c[i], p[i], e), e)))]; }, [c, z] = to(w.d);
      g.beginPath(); g.moveTo(red.q[0], red.q[1]); g.quadraticCurveTo(c[0], c[1], z[0], z[1]); stroke(open ? (n ? 1.5 : 2.1) : n ? .8 : 1, open ? a : a * .42); g.beginPath(); g.arc(z[0], z[1], open ? (n ? 2.6 : 4) : n ? 1.3 : 1.9, 0, TAU); g.globalAlpha = open ? a : a * .8; g.fill();
    }
    // where they've been: solid behind A and B, dotted behind the fast one
    for (const b of [0, 1, 2]) for (let k = 0; k < 4; k++) { const L = []; for (let i = 0; i <= 6; i++) { const h = t - (k * 6 + i) * .038; if (h < 0) break; L.push(at(where(h, b))); } if (L.length < 2) break; g.beginPath(); line(L); g.lineCap = b === 2 ? 'round' : 'butt'; if (b === 2) g.setLineDash([.1, n ? 4.4 : 6.6]); stroke((b === 2 ? 2.2 : 2.6 - k * .5) * (n ? .9 : 1.35), (.95 - k * .23) * show); g.setLineDash([]); g.lineCap = 'round'; }

    // within 3 m counts as caught
    const near = ease(CAUGHT - .42, CAUGHT - .2, t) * show, R3 = 3 * F.z / red.q[2], hit = clamp((u - HIT) / .55), shut = on ? 0 : 1 - (1 - hit) ** 3;
    if (near > .01) { g.beginPath(); g.arc(red.q[0], red.q[1], R3, 0, TAU); if (on) g.setLineDash([3, 4]); stroke(on ? 1.2 : mix(5, 2.2, shut) * (n ? .8 : 1.2), near); g.setLineDash([]); if (!on && hit < 1) { g.beginPath(); g.arc(red.q[0], red.q[1], R3 * (1 + .9 * shut), 0, TAU); stroke(1.2, near * (1 - hit)); } if (R3 > 36) say(s, n ? '3 m' : 'caught within 3 m', red.q[0], red.q[1] + R3 + (n ? 13 : 19), { align: 'center', alpha: near, halo: 3 }); }
    for (const o of bodies) o.r = (n ? 11 : 17) * clamp((62 / o.q[2]) ** .5, .8, 1.35); bodies.sort((a, b) => b.q[2] - a.q[2]).forEach(o => craft(s, o, B, o.r, show, !on && o.b === 2));
    for (const o of bodies) if (o.b < 2) say(s, 'AB'[o.b], o.q[0] + o.r * 1.35, o.q[1] - o.r * 1.05, { size: n ? 12 : 17, weight: 500, halo: 3, alpha: show });

    // all 49 in a row: tall is open, short is shut, a dot is one it can't come in through from there
    const step = f.w / (N - .38), y = f.bottom; now.forEach((w, j) => { const a = on ? w.a : 0, o = on ? w.o * w.a : 0; const h = Math.max(2, mix(a * f.tall * .3, f.tall, o)), W2 = step * (o > .4 ? .62 : .42); g.globalAlpha = mix(.45, 1, Math.max(o, a * .3)); g.fillRect(f.x + j * step, y - h, W2, h); });
    const beat = clamp(Math.round(clock(Math.floor(u * 8) / 8) * slow), 0, LAST) * N * 2; let left = 0; for (let j = 0; j < N; j++) if (W[beat + j * 2] % 3 === 0 && W[beat + j * 2]) left++; // eight times a second, so it can be read
    readout(s, on ? `${left} of 49 ways in open` : `caught in ${said} s`); legend(s, [['o', `${top[1]} m/s`], ['.', `${top[0]} m/s`]]);
  }
  return me;
}

/* one quadcopter, the way it really leaned. Solid for the two on guard, hollow for the fast one */
function craft(s, { q, m, b }, B, r, a, dead) {
  const { g } = s, hollow = b === 2, X = m.map(e => [dot(e, B.R), -dot(e, B.U)]), pt = (x, y, z) => [q[0] + (X[0][0] * x + X[1][0] * y + X[2][0] * z) * r, q[1] + (X[0][1] * x + X[1][1] * y + X[2][1] * z) * r], hubs = [[.72, .72], [-.72, .72], [-.72, -.72], [.72, -.72]], disc = (h, w) => { const c = pt(h[0], h[1], .14); for (let i = 0; i <= 16; i++) { const p = Math.cos(i / 16 * TAU) * w, k = Math.sin(i / 16 * TAU) * w, x = c[0] + (X[0][0] * p + X[1][0] * k) * r, y = c[1] + (X[0][1] * p + X[1][1] * k) * r; g[i ? 'lineTo' : 'moveTo'](x, y); } };
  const arms = () => { g.beginPath(); for (const [i, j] of [[0, 2], [1, 3]]) { const p = pt(...hubs[i], .08), e = pt(...hubs[j], .08); g.moveTo(p[0], p[1]); g.lineTo(e[0], e[1]); } }, rotors = w => { g.beginPath(); hubs.forEach(h => disc(h, w)); }; g.globalAlpha = a; g.setLineDash([]); const w = r * .1;
  g.strokeStyle = s.paper; arms(); g.lineWidth = r * .62; g.stroke(); rotors(.56); g.lineWidth = w * 4; g.stroke(); // a little paper around it
  g.strokeStyle = s.ink; g.fillStyle = hollow ? s.paper : s.ink; rotors(.5); g.fill(); g.lineWidth = Math.max(1.1, w); g.globalAlpha = a * (dead ? .5 : 1); g.stroke(); g.globalAlpha = a;
  arms(); g.lineWidth = r * (hollow ? .3 : .24); g.stroke(); if (hollow) { g.strokeStyle = s.paper; g.lineWidth = r * .3 - 2.2; g.stroke(); g.strokeStyle = s.ink; } g.beginPath(); g.arc(q[0], q[1], r * .27, 0, TAU); g.fill(); g.lineWidth = Math.max(1.1, w); g.stroke(); g.fillStyle = s.ink; g.globalAlpha = 1;
}
