// The other film: nine sensors and what they make of five drones, played back from the real engine (see demo-spacion-data.js). The page says in which three inks (data-inks).
import { SPACION } from './demo-spacion-data.js';
const { hz, frames, n, G, posts, off } = SPACION, raw = s => new Int16Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), D = raw(SPACION.b64), H = raw(SPACION.h), END = (frames - 1) / hz; let NAVY = '#0a0f19', DEEP = '#4d6b7e', MID = '#7fa3ba';

/* the hills, as contour lines every 5 m */
const LINES = []; { const h = (i, j) => H[j * G + i] / 2; for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) { const X = -222 + i * 12, Z = -222 + j * 12, c = [[h(i, j), 0, 0], [h(i + 1, j), 12, 0], [h(i + 1, j + 1), 12, 12], [h(i, j + 1), 0, 12]], lo = Math.min(...c.map(v => v[0])), hi = Math.max(...c.map(v => v[0])); for (let L = Math.ceil(lo / 5) * 5; L < hi; L += 5) { const e = []; for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if ((a[0] < L) !== (b[0] < L)) { const f = (L - a[0]) / (b[0] - a[0]); e.push([X + a[1] + (b[1] - a[1]) * f, L, Z + a[2] + (b[2] - a[2]) * f]); } } if (e.length > 1) LINES.push([e[0], e[1]]); } } }
/* drone b at time t: o = 0 where it was, 3 where the engine had it, 6 where the engine said it was going */
const at = (t, b, o) => { const f = Math.max(0, Math.min(frames - 1.001, t * hz)), k = Math.floor(f), u = f - k, i = (k * n + b) * 10 + o, j = i + n * 10; return [0, 1, 2].map(c => (D[i + c] + (D[j + c] - D[i + c]) * u) / 40); }, seen = (t, b) => D[(Math.min(frames - 1, Math.max(0, Math.round(t * hz))) * n + b) * 10 + 9];

export function play(still) {
  const cv = document.querySelector('canvas[data-demo="spacion"]'); if (!cv) return; if (cv.dataset.inks) [NAVY, DEEP, MID] = cv.dataset.inks.split(','); const g = cv.getContext('2d'), say = cv.parentElement.parentElement.querySelector('.say'); let W = 0, Hh = 0, raf = 0, last = 0, t = 0, clock = 0; if (say) say.textContent = `off by ${off} m on average`;
  const size = () => { const k = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * k; cv.height = Hh * k; g.setTransform(k, 0, 0, k, 0, 0); };
  function paint(dt) {
    t += dt; clock += dt; if (t > END) t = 0; const out = Math.min(1, t / .5, (END - t) / .5), a = .5 + clock * .05, el = .5, R = 430, T = [0, 28, 0], C = [T[0] + Math.sin(a) * Math.cos(el) * R, T[1] + Math.sin(el) * R, T[2] + Math.cos(a) * Math.cos(el) * R], F = [T[0] - C[0], T[1] - C[1], T[2] - C[2]].map(v => v / R), X = [Math.cos(a), 0, -Math.sin(a)], U = [X[1] * F[2] - X[2] * F[1], X[2] * F[0] - X[0] * F[2], X[0] * F[1] - X[1] * F[0]], z = Math.max(W, Hh * 1.1) * 1.02;
    const P = p => { const v = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], d = v[0] * F[0] + v[1] * F[1] + v[2] * F[2]; return [W / 2 + (v[0] * X[0] + v[1] * X[1] + v[2] * X[2]) / d * z, Hh * .5 - (v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / d * z, d]; }, path = (L, c, w, al, dash = []) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); L.forEach((p, i) => { const q = P(p); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); g.setLineDash([]); };
    g.clearRect(0, 0, W, Hh); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = DEEP; g.lineWidth = .8; for (const near of [0, 1]) { g.globalAlpha = near ? .55 : .3; g.beginPath(); for (const [p, q] of LINES) { const A = P(p); if ((A[2] < R) !== !!near) continue; const B = P(q); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); } g.stroke(); }
    const u = Math.max(.7, Math.min(1.2, W / 620)); posts.forEach(p => { const q = P(p); g.globalAlpha = .9; g.fillStyle = DEEP; g.fillRect(q[0] - 3 * u, q[1] - 3 * u, 6 * u, 6 * u); });
    for (let b = 0; b < n; b++) {
      const bits = seen(t, b), real = at(t, b, 0), est = at(t, b, 3); if (bits < 0) continue; const e = P(est), r = P(real); posts.forEach((p, i) => { if (bits >> i & 1) path([p, est], MID, 1 * u, .34 * out); });
      const trail = []; for (let k = 28; k >= 0; k--) if (t - k * .14 >= 0) trail.push(at(t - k * .14, b, 0)); path(trail, NAVY, 2.2 * u, .85 * out); path([est, at(t, b, 6)], NAVY, 1.6 * u, .8 * out, [1, 5 * u]);
      g.globalAlpha = out; g.lineWidth = 2.6 * u; const S = 15 * u; for (let i = 0; i < 9; i++) { g.strokeStyle = bits >> i & 1 ? NAVY : DEEP + '48'; g.beginPath(); g.arc(e[0], e[1], S, -Math.PI / 2 + i / 9 * 6.2832, -Math.PI / 2 + (i + .74) / 9 * 6.2832); g.stroke(); } g.fillStyle = NAVY; g.beginPath(); g.arc(r[0], r[1], 4.2 * u, 0, 7); g.fill();
    } g.globalAlpha = 1;
  }
  const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now; if (dt) paint(dt); }; size(); t = 5; paint(0); new ResizeObserver(() => { size(); paint(0); }).observe(cv); if (still) return;
  new IntersectionObserver(e => { cancelAnimationFrame(raf); raf = 0; last = 0; if (e[0].isIntersecting) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' }).observe(cv);
}
