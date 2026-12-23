// The little film inside the big drop: a chase that really happened (see demo-data.js), painted the way /tell/ paints it live.
import { TELL } from './demo-data.js';
import { Wash } from '../tell/wash.js';
import * as P from '../tell/paint.js';

const N = 64, { hz, frames, s: CAUGHT, said, by, A, top, S } = TELL, END = (frames - 1) / hz, D = new Int16Array(Uint8Array.from(atob(TELL.b64), c => c.charCodeAt(0)).buffer), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mat = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
// drone b at time t: where, which way up and how fast
function at(t, b) {
  const f = Math.max(0, Math.min(frames - 1.001, t * hz)), k = Math.floor(f), u = f - k, i = (k * 3 + b) * 7, j = i + 21, p = [0, 1, 2].map(c => (D[i + c] + (D[j + c] - D[i + c]) * u) / 80), q = [3, 4, 5, 6].map(c => D[i + c]), r = [3, 4, 5, 6].map(c => D[j + c]), sg = q.reduce((s, x, c) => s + x * r[c], 0) < 0 ? -1 : 1, m = q.map((x, c) => x + (r[c] * sg - x) * u), l = Math.hypot(...m);
  const a = Math.max(0, k - 1), z = Math.min(frames - 1, k + 2), h = hz / (z - a); return { p, m: mat(m.map(x => x / l)), v: [0, 1, 2].map(c => (D[(z * 3 + b) * 7 + c] - D[(a * 3 + b) * 7 + c]) / 80 * h) };
}

/* ---------- play it only while it can be seen ---------- */
export function play(still) {
  document.querySelectorAll('canvas[data-demo="tell"]').forEach(cv => {
    const back = document.createElement('canvas'), wash = new Wash(cv.before(back) || back, N, N), g = cv.getContext('2d'), V = new P.View(0.58), say = cv.parentElement.parentElement.querySelector('.say'); let W = 0, H = 0, raf = 0, last = 0, t = 0, clock = 0, rate = 1, soak = 0;
    const size = () => { const k = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); wash.size(Math.round(W), Math.round(H)); V.frame([-30, -30, W + 60, H + 60]); };
    const again = () => { t = 0; V.at = null; rate = 1; };
    function paint(dt) { // dt: seconds here. Up close it runs slower, like the real one
      const q = [0, 1, 2].map(b => at(t, b)), [a, b, r] = q, near = Math.min(dist(a.p, r.p), dist(b.p, r.p)), since = t - CAUGHT, on = since < 0, c = at(CAUGHT, 2);
      rate += ((on ? P.pace(near) : 0.42) - rate) * (1 - Math.exp(-dt / 0.18)); const ds = dt * rate; t += ds; clock += dt; if (t > END + 1.2) return again();
      V.follow(a.p, b.p, on ? r.p : c.p, on ? r.v : [0, 0, 0], dt, ds, 58); const at0 = V.see(c.p), late = since / 0.42; // seconds here since the catch
      if ((soak -= dt) <= 0) { soak = 0.05; wash.want.fill(0); if (on) { const lead = dist(a.p, r.p) < dist(b.p, r.p) ? 0 : 1; P.land(wash.want, N, V, { p: r.p, v: r.v, top, A, S, lead, team: lead ? [b, a] : [a, b] }); } else if (at0) P.flood(wash.want, N, V, at0, by, late); } wash.soak(dt);
      const out = Math.min(1, Math.max(0, (END + 0.9 - t) / 0.5)), who = on ? [a, b, r] : [a, b]; wash.draw(V.box, Math.max(0.62, Math.min(1.1, W / 620)), clock, out > 0.5 ? P.spots(V, who.map(x => x.p), 1) : [], !on && at0 ? P.pool(at0, by, late, 1) : null);
      g.clearRect(0, 0, W, H); g.globalAlpha = out; P.place(g, V); who.forEach((x, i) => P.plumb(g, V, x.p, P.INK[i]));
      const trail = (i, to) => { const L = []; for (let k = 0; k < 40; k++) { const u = to - k * 0.04; if (u < 0) break; const s = V.see(at(u, i).p); if (s) L.push(s); } P.stroke(g, L, 1.2, P.INK[i], 0.62); }; trail(0, t); trail(1, t); if (on) trail(2, t); else if (at0) P.splash(g, V, c.p, c.v, P.INK[by], late, 7919);
      who.forEach((x, i) => P.drone(g, V, x.p, x.m, P.INK[i], 5, 26)); if (!on && late < 1.6) P.drone(g, V, r.p, r.m, P.INK[2], 5, 26, 0.6); g.globalAlpha = 1;
      const s = on ? 'closing in' : `caught in ${said} s`; if (say && say.textContent !== s) say.textContent = s;
    }
    const jump = to => { again(); for (let n = 0; n < 2000 && t < to; n++) paint(1 / 30); }, loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now; if (dt) paint(dt); };
    size(); jump(still ? 5.6 : .1); new ResizeObserver(() => { size(); paint(0); }).observe(cv); cv.demo = jump;
    if (still) return;
    new IntersectionObserver(e => { cancelAnimationFrame(raf); raf = 0; last = 0; if (e[0].isIntersecting) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' }).observe(cv);
  });
}
