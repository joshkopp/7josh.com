// The little film inside the glass: a chase that really happened (see demo-data.js), drawn the way /pincerv2/ used to draw it.
// pincer/ holds the drawing code from back then, so this page keeps its look when that one changes.
import { CHASE } from './demo-data.js';

const { hz, slow, frames, s: CAUGHT, said, by } = CHASE, END = (frames - 1) / hz, raw = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer, P = new Int16Array(raw(CHASE.poses)), M = new Int8Array(raw(CHASE.minds)), EACH = 1 + 44 * 4;
const idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 500 }) : setTimeout(r, 80)));

async function film(cv, still) {
  const [{ Scene, prepare }, { View, Tail, Orbit, Shot, step }, { Bubble }, D, { WAYS, unit }] = await Promise.all(['scene', 'view', 'bubble', 'show', 'geom'].map(f => import(`./pincer/${f}.js`)));
  await prepare(1024, still ? () => {} : idle); const S = new Scene(cv, { detail: 1024 }), V = new View(.64, .25), tail = new Tail(), orbit = new Orbit(), shot = new Shot(), dust = new D.Dust(), skin = new Bubble(D.INK.flat()), say = cv.closest('.lens').querySelector('.say'), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  let W = 0, H = 0, raf = 0, last = 0, t = 0, clock = 0, rate = 1, fall = null, near = 0, C = V, flew = [0, 0, 0];
  // drone b at time t: where, which way up and how fast
  const pose = (k, b) => { const i = (k * 3 + b) * 7; return { p: [P[i] / 80, P[i + 1] / 80, P[i + 2] / 80], q: [P[i + 3], P[i + 4], P[i + 5], P[i + 6]].map(x => x / 32000) }; };
  const at = (t, b) => { const f = Math.max(0, Math.min(frames - 1.001, t * hz)), k = Math.floor(f); return D.blend(pose(k, b), pose(k + 1, b), f - k); }, speed = (t, b) => { const a = at(Math.max(0, t - .05), b).p, z = at(t + .05, b).p; return a.map((x, i) => (z[i] - x) / Math.min(.1, t + .05)); };
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; S.size(W, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.3e6 / (W * H)))); V.frame(W, H, [0, H * .06, W, H * .88]); }, again = () => { t = 0; V.at = null; tail.L = null; shot.cut(); rate = 1; fall = null; skin.a = 0; };
  function paint(dt, blind) { // dt: seconds here. It slows down for the catch, like the real one. blind: only move on, without drawing it
    const [a, b, r] = [0, 1, 2].map(i => at(t, i)), on = t < CAUGHT, going = on ? 1 - .64 * step(CAUGHT - .34, CAUGHT - .12, t) : t < CAUGHT + .3 ? .3 : t < CAUGHT + .9 ? .6 : 1.2; rate += (going - rate) * (1 - Math.exp(-dt / (going < rate ? .06 : .17))); const ds = dt * rate; t += ds; clock += dt; if (t > END) return again();
    if (!on && !fall) { const c = pose(Math.round(CAUGHT * hz), 2); fall = new D.Fall(c.p, speed(CAUGHT, 2), c.q, [2, 3, 1], at(CAUGHT, by).p, by); orbit.start(C.eye, c.p); } if (fall && !on) fall.step(ds); const red = on ? r.p : fall.p, v = on ? speed(t, 2) : [0, 0, 0], o = Math.min(Math.floor(t * slow), M.length / EACH - 1) * EACH, mode = on ? M[o] : 0;
    if (mode === 1 && near !== o) { near = o; skin.look = { p: [0, 0, 0], end: WAYS.map((_, j) => [M[o + 2 + j * 4], M[o + 3 + j * 4], M[o + 4 + j * 4]]), who: WAYS.map((_, j) => (M[o + 1 + j * 4] === 2 ? -1 : M[o + 1 + j * 4])) }; } skin.move(skin.look, red, mode === 1, dt); S.skin = skin.look ? skin : null;
    V.follow(a.p, b.p, red, v, dt, ds, on ? 46 : 28, clock, skin.a > .05 ? WAYS.map((_, j) => { const e = skin.tip(j); return red.map((x, c) => x + (e[c] - x) * .8 * skin.a); }) : []); // it starts high up, drops in behind the one that's going to get it, and goes round the catch
    const wide = Math.max(24, Math.min(36, W * .062)), f = Math.max(W / 2 / Math.tan(.6), H / 2 / Math.tan(.6)), me = by ? b : a, behind = tail.follow(me.p, speed(Math.min(t, END - .06), by), on ? r.p : null, dt, ds, f, Math.max(44, Math.min(92, W * .17))), from = !on ? 'catch' : t < 1.5 ? 'above' : 'tail', least = from === 'above' ? wide : wide * .8, was = C.eye;
    C = shot.take(from, from === 'above' ? { eye: V.eye.slice(), F: V.F, roll: 0, f: V.f } : from === 'tail' ? behind : orbit.follow(fall.p, dt, f * 1.15, 6.5), dt, from === 'catch' ? .35 : 1.3, V, red); if (ds > 1e-4 && was) flew = C.eye.map((x, i) => Math.max(-60, Math.min(60, (x - was[i]) / ds)) * Math.min(1, rate) * .016);
    S.t = t + 3; S.clear(); D.pad(S, t); dust.draw(S, C, flew, .34); [[a.p, 0], [b.p, 1], ...(on ? [[r.p, 2]] : [])].forEach(([p, i]) => { if (from === 'above') D.below(S, p, D.INK[i]); const L = []; for (let k = 0; k < 44 && t - k * .04 > 0; k++) L.push(at(t - k * .04, i).p); D.trail(S, L, D.INK[i], C.eye); });
    if (skin.a > .03 && skin.look) WAYS.forEach((_, j) => { const u = skin.open(j) * skin.a; if (u < .06) return; const e = skin.tip(j), c = red.map((x, i) => x + v[i] * .5); D.way(S, [...Array(9)].map((_, k) => { const s = k / 8; return red.map((x, i) => x * (1 - s) ** 2 + 2 * c[i] * s * (1 - s) + e[i] * s * s); }), u); });
    if (mode === 2) { const from = at(o / EACH / slow, 2).p; for (let m = 0; m < 12; m++) { const i = o + 1 + m * 13, K = [red, ...[0, 1, 2, 3].map(k => [0, 1, 2].map(c => from[c] + M[i + 1 + k * 3 + c] / 1.5))], L = []; for (let k = 0; k <= 15; k++) { const f = Math.min(3.999, k / 15 * 4), n = Math.floor(f), u = f - n, g = q => K[Math.max(0, Math.min(4, n + q))]; L.push([0, 1, 2].map(c => { const [p, q, r, s] = [-1, 0, 1, 2].map(z => g(z)[c]); return q + .5 * u * (r - p + u * (2 * p - 5 * q + 4 * r - s + u * (3 * (q - r) + s - p))); })); } D.fan(S, L, M[i], 1); } }
    const crafts = [D.craft(a, 0, t), D.craft(b, 1, t), ...(on ? [D.craft(r, 2, t)] : fall.crafts())]; if (!blind) { if (!on) fall.strings(S, C, least); S.ready(); S.draw(C, [0, 0, W, H], { crafts, least, k: .85 }); } const s = on ? mode === 2 ? 'reading its next dodge' : 'shutting its ways in' : `caught in ${said} s`; if (say.textContent !== s) say.textContent = s;
  }
  const jump = to => { again(); for (let n = 0; n < 3000 && t < to; n++) paint(1 / 60, t < to - .05); }, loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now; if (dt && !S.lost) paint(dt); };
  size(); jump(still ? 3.2 : .1); new ResizeObserver(() => { size(); paint(1e-4); }).observe(cv); cv.demo = jump; cv.classList.add('on');
  return run => { cancelAnimationFrame(raf); raf = 0; last = 0; if (run && !still) raf = requestAnimationFrame(loop); };
}

/* ---------- get it ready while nothing else is going on, and play it only while it can be seen ---------- */
export function play(still) {
  document.querySelectorAll('canvas[data-demo="pincer"]').forEach(cv => {
    let ready = null, seen = false; const go = () => { ready = ready || film(cv, still).catch(e => { console.error(e); return () => {}; }); ready.then(f => f(seen)); };
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen || ready) go(); }, { rootMargin: '80px' }).observe(cv); const soon = () => setTimeout(go, 4200); if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
  });
}
