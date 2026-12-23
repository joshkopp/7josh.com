// The two little films inside the big drops. Both play back something that really happened (see demo-data.js).
import { TAG, BEAM } from './demo-data.js';

const INK = '10,15,25', ICE = '169,198,216', FOAM = '230,233,233', clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// a small drop of water. Painted once, then stamped
const stamp = (() => { const c = document.createElement('canvas'), g = c.getContext('2d'), r = 40, x = 60, y = 60; c.width = c.height = 160; let s = g.createRadialGradient(x + 14, y + 18, 0, x + 14, y + 18, r * 1.35); s.addColorStop(0, `rgba(${INK},.30)`); s.addColorStop(1, `rgba(${INK},0)`); g.fillStyle = s; g.fillRect(0, 0, 160, 160);
  s = g.createRadialGradient(x + 16, y + 18, 4, x, y, r); s.addColorStop(0, '#fff'); s.addColorStop(.45, `rgb(${ICE})`); s.addColorStop(1, '#6f97b0'); g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 14, y - 16, r * .24, r * .15, -.7, 0, TAU); g.fill(); return c; })();
function bead(g, x, y, r, a = 1) { if (r < .2) return; g.globalAlpha = a; const k = r / 40; g.drawImage(stamp, x - 60 * k, y - 60 * k, 160 * k, 160 * k); g.globalAlpha = 1; }

/* ---------- Autonomous Tag: one round, seen from outside the room ---------- */
export function tagDemo() {
  const P = new Int16Array(bytes(TAG.b64).buffer), { hz, n, frames, tags, room, obs } = TAG, END = (frames - 1) / hz, LOOP = END + 1.1;
  const at = (t, i) => { const f = clamp(t * hz, 0, frames - 1.001), k = Math.floor(f), u = f - k, a = P[k * n + i] / 1000, b = P[(k + 1) * n + i] / 1000; return a + (b - a) * u; }, pos = (t, b) => [at(t, b * 3), at(t, b * 3 + 1), at(t, b * 3 + 2)];
  return (g, W, H, clock) => {
    const t = clock % LOOP, fade = ss(0, .5, t) * (1 - ss(LOOP - .5, LOOP, t)), yaw = -.62 + .20 * Math.sin(clock * .21), pit = .47, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), S = Math.min(W / 13.4, H / 10.2), D = 27;
    const pr = ([x, y, z]) => { x -= room[0] / 2; y -= room[1] / 2; z -= room[2] / 2; const X = x * cy - y * sy, Y = x * sy + y * cy, Z = Y * sp * 1 - z * 0 + 0, up = z * cp + Y * sp, dep = Y * cp - z * sp, k = D / (D + dep); return [W / 2 + X * S * k, H * .515 - up * S * k, k, dep + Z * 0]; };
    g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; const line = (a, b, c, w) => { const p = pr(a), q = pr(b); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }, px = Math.max(1, S / 30);
    // floor and the edges of the room
    const [X, Y, Z] = room; for (let i = 0; i <= X; i += 2) line([i, 0, 0], [i, Y, 0], `rgba(${INK},.10)`, px); for (let j = 0; j <= Y; j += 2) line([0, j, 0], [X, j, 0], `rgba(${INK},.10)`, px);
    [[[0, Y, 0], [0, Y, Z]], [[X, Y, 0], [X, Y, Z]], [[0, Y, Z], [X, Y, Z]], [[0, 0, Z], [0, Y, Z]], [[X, 0, Z], [X, Y, Z]], [[0, 0, 0], [0, 0, Z]], [[X, 0, 0], [X, 0, Z]]].forEach(e => line(...e, `rgba(${INK},.16)`, px));
    const items = [];
    obs.forEach(o => {
      if (o.c) { const c = pr(o.c); items.push([c[3], () => { const r = o.r * S * c[2], s = g.createRadialGradient(c[0] - r * .4, c[1] - r * .45, r * .1, c[0], c[1], r); s.addColorStop(0, '#f6f8f8'); s.addColorStop(1, '#a9b6bd'); g.fillStyle = s; g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.fill(); }]); return; }
      const [a, b] = [o.lo, o.hi], v = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], F = v.map((p, i) => [[...p, a[2]], [...v[(i + 1) % 4], a[2]], [...v[(i + 1) % 4], b[2]], [...p, b[2]]]).concat([v.map(p => [...p, b[2]])]);
      const mid = pr([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); items.push([mid[3], () => F.forEach((f, i) => { const q = f.map(pr); let ar = 0; q.forEach((p, k) => { const m = q[(k + 1) % 4]; ar += p[0] * m[1] - m[0] * p[1]; }); if (ar > 0) return; g.fillStyle = ['#c3cdd2', '#b2bec5', '#c3cdd2', '#b2bec5', '#dde3e5'][i]; g.beginPath(); q.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); })]);
    });
    const trail = (b, c, len, w) => { for (let k = 0; k < 16; k++) { const a = t - len * k / 16, z = t - len * (k + 1) / 16; if (z < 0) break; line(pos(a, b), pos(z, b), `rgba(${c},${(.42 * (1 - k / 16)).toFixed(3)})`, w * (1 - k / 20)); } };
    // the ones being hunted
    tags.forEach(([tt], i) => { const b = i + 2, p = pos(t, b), s = pr(p), out = t - tt, r = S * .30 * s[2];
      items.push([s[3], () => { if (out < 0) { line(p, [p[0], p[1], 0], `rgba(${INK},.13)`, px); trail(b, '96,140,168', .9, S * .09); bead(g, s[0], s[1], r); }
        else { const h = pr(pos(tt, b)), u = clamp(out / .7); if (u < 1) { g.strokeStyle = `rgba(${INK},${(.7 * (1 - u)).toFixed(3)})`; g.lineWidth = S * .07 * (1 - u) + .5; g.beginPath(); g.arc(h[0], h[1], S * (.3 + 1.5 * (1 - (1 - u) ** 3)), 0, TAU); g.stroke(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + i, d = S * 1.5 * (1 - (1 - u) ** 2) * (.7 + .3 * Math.sin(k * 7)); bead(g, h[0] + Math.cos(a) * d, h[1] + Math.sin(a) * d + S * u * u * .7, r * .34 * (1 - u * .8), 1 - u); } } } }]); });
    // the two hunters: what each camera sees, and where it plans to meet its target
    [0, 1].forEach(b => { const p = pos(t, b), o = 21 + b * 6, dir = [at(t, o), at(t, o + 1), at(t, o + 2)], aim = [at(t, o + 3), at(t, o + 4), at(t, o + 5)], s = pr(p);
      items.push([s[3] + 3, () => { const l = Math.hypot(...dir) || 1, f = dir.map(v => v / l), h = Math.hypot(f[0], f[1]) || 1, rt = [-f[1] / h, f[0] / h, 0], up = [-f[2] * f[0] / h, -f[2] * f[1] / h, h], L = 3.1, w = 1.55, q = Array.from({ length: 22 }, (_, k) => { const a = k / 22 * TAU; return pr(p.map((v, j) => v + f[j] * L + (rt[j] * Math.cos(a) * 1.25 + up[j] * Math.sin(a)) * w)); });
        g.fillStyle = `rgba(${ICE},.30)`; g.beginPath(); for (let k = 0; k < 22; k++) { const m = q[(k + 1) % 22], ar = (q[k][0] - s[0]) * (m[1] - s[1]) - (m[0] - s[0]) * (q[k][1] - s[1]); g.moveTo(s[0], s[1]); ar > 0 ? (g.lineTo(q[k][0], q[k][1]), g.lineTo(m[0], m[1])) : (g.lineTo(m[0], m[1]), g.lineTo(q[k][0], q[k][1])); g.closePath(); } g.fill(); }]);
      items.push([s[3], () => { line(p, [p[0], p[1], 0], `rgba(${INK},.13)`, px); trail(b, INK, 1.1, S * .10); if (aim[0] > 0) { g.setLineDash([S * .16, S * .16]); line(p, aim, `rgba(${INK},.55)`, px * 1.3); g.setLineDash([]); const a = pr(aim), c = S * .15; g.strokeStyle = `rgba(${INK},.75)`; g.lineWidth = px * 1.5; g.beginPath(); g.moveTo(a[0] - c, a[1] - c); g.lineTo(a[0] + c, a[1] + c); g.moveTo(a[0] + c, a[1] - c); g.lineTo(a[0] - c, a[1] + c); g.stroke(); }
        const k = S * s[2], R = .40; g.strokeStyle = g.fillStyle = `rgb(${INK})`; g.lineWidth = k * .08; for (const [u, v] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const m = pr([p[0] + u * R * .72, p[1] + v * R * .72, p[2]]); g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(m[0], m[1]); g.stroke(); g.beginPath(); g.ellipse(m[0], m[1], k * .24, k * .13, 0, 0, TAU); g.stroke(); } g.beginPath(); g.arc(s[0], s[1], k * .17, 0, TAU); g.fill(); }]); });
    items.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
    if (fade < 1) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    const c = tags.filter(q => t >= q[0]).length; return `${c} of ${tags.length} caught`;
  };
}

/* ---------- Beam: a screen flashes codes, a phone catches them, the message fills up ---------- */
export function beamDemo() {
  const n = BEAM.n, codes = BEAM.frames.map(f => { const b = bytes(f), c = document.createElement('canvas'); c.width = c.height = n + 8; const g = c.getContext('2d'); g.fillStyle = `rgb(${FOAM})`; g.fillRect(0, 0, n + 8, n + 8); g.fillStyle = `rgb(${INK})`; for (let i = 0; i < n * n; i++) if (b[i >> 3] >> (i & 7) & 1) g.fillRect(i % n + 4, (i / n | 0) + 4, 1, 1); return c; });
  const LOOP = 8.4, SEND = 4.6, box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  return (g, W, H, clock) => {
    const t = clock % LOOP, on = 1 - ss(LOOP - .55, LOOP, t), prog = clamp((t - .7) / SEND), done = ss(SEND + .75, SEND + 1.25, t), sending = t > .7 && prog < 1, U = Math.min(W / 116, H / 88), cx = W / 2, cy = H / 2, code = codes[Math.floor(clock / .16) % codes.length]; g.clearRect(0, 0, W, H); g.globalAlpha = ss(0, .5, t) * on;
    // the screen
    const q = 43 * U, sx = cx - 44 * U, sy = cy - q * .56, glow = g.createRadialGradient(sx + q / 2, sy + q / 2, q * .3, sx + q / 2, sy + q / 2, q * 1.25); glow.addColorStop(0, `rgba(${ICE},${(.30 * (1 - done * .7)).toFixed(3)})`); glow.addColorStop(1, `rgba(${ICE},0)`); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.fillStyle = `rgb(${FOAM})`; box(g, sx, sy, q, q, 2.2 * U); g.fill(); g.imageSmoothingEnabled = q * (devicePixelRatio || 1) < n * 1.5; g.globalAlpha *= 1 - done * .65; g.drawImage(code, sx + U, sy + U, q - 2 * U, q - 2 * U); g.globalAlpha = ss(0, .5, t) * on;
    g.fillStyle = `rgba(${FOAM},.34)`; box(g, sx + q * .40, sy + q + U * 1.4, q * .20, 3.4 * U, .6 * U); g.fill(); box(g, sx + q * .24, sy + q + U * 5, q * .52, 1.3 * U, .6 * U); g.fill();
    // the phone
    const pw = 25 * U, ph = 48 * U, x = cx + 13 * U, y = cy - ph * .54, ix = x + 1.3 * U, iy = y + 1.3 * U, iw = pw - 2.6 * U, ih = ph - 2.6 * U;
    // light on its way: drops of it
    if (sending || prog >= 1 && t < SEND + 1.2) for (let k = 0; k < 26; k++) { const s = (clock * (.75 + .5 * ((k * 37 % 11) / 11)) + k * .137) % 1, born = clock - s / 1.0; if (t - s < .7 || t - s > SEND + .7) continue; const y0 = sy + q * ((k * 53 % 97) / 97), y1 = iy + iw * (.15 + .7 * ((k * 29 % 41) / 41)) + 6 * U, X = mix(sx + q, x, s), Y = mix(y0, y1, s * s * (3 - 2 * s)); bead(g, X, Y, U * (.45 + .55 * ((k * 17 % 7) / 7)) * Math.sin(Math.PI * clamp(s * 1.1 + .06)), g.globalAlpha); g.globalAlpha = ss(0, .5, t) * on; }
    g.fillStyle = '#1b2736'; box(g, x, y, pw, ph, 4.4 * U); g.fill(); g.strokeStyle = `rgba(${FOAM},.55)`; g.lineWidth = .45 * U; g.stroke(); g.save(); box(g, ix, iy, iw, ih, 3.3 * U); g.clip(); g.fillStyle = '#05080e'; g.fillRect(ix, iy, iw, ih);
    // what its camera sees
    const cam = 15.5 * U, mx = ix + (iw - cam) / 2, my = iy + 6.5 * U; g.globalAlpha *= 1 - done; g.drawImage(code, mx + Math.sin(clock * 2.1) * .3 * U, my + Math.cos(clock * 1.7) * .3 * U, cam, cam); g.strokeStyle = sending ? '#fff' : `rgba(${FOAM},.6)`; g.lineWidth = .55 * U; const m = 1.3 * U, l = 3.2 * U; [[mx - m, my - m, 1, 1], [mx + cam + m, my - m, -1, 1], [mx - m, my + cam + m, 1, -1], [mx + cam + m, my + cam + m, -1, -1]].forEach(([a, b, u, v]) => { g.beginPath(); g.moveTo(a + u * l, b); g.lineTo(a, b); g.lineTo(a, b + v * l); g.stroke(); });
    // it fills like a glass
    g.globalAlpha = ss(0, .5, t) * on; const full = mix(ih * .40, ih * 1.06, done), top = iy + ih - full * prog * (prog < 1 ? 1 : 1) - 0; g.fillStyle = `rgb(${ICE})`; g.beginPath(); g.moveTo(ix, iy + ih); for (let i = 0; i <= 14; i++) g.lineTo(ix + iw * i / 14, top + Math.sin(i * .9 + clock * 4) * .5 * U * (prog > 0 && done < 1 ? 1 : 0)); g.lineTo(ix + iw, iy + ih); g.closePath(); if (prog > 0) g.fill();
    if (done < 1 && prog > 0) { g.globalAlpha *= 1 - done; g.fillStyle = prog > .34 ? `rgb(${INK})` : `rgb(${FOAM})`; g.font = `600 ${5.2 * U}px "Familjen Grotesk",system-ui,sans-serif`; g.textAlign = 'center'; g.fillText(Math.round(prog * 100) + '%', ix + iw / 2, iy + ih - 4.2 * U); }
    if (done > 0) { g.globalAlpha = done * on; g.fillStyle = `rgb(${INK})`; g.textAlign = 'left'; g.font = `${4.1 * U}px "Nothing You Could Do",sans-serif`; g.strokeStyle = g.fillStyle; g.lineWidth = .16 * U; ['You just', 'received', 'this by', 'light.'].forEach((s, i) => { g.globalAlpha = on * ss(SEND + 1 + i * .16, SEND + 1.4 + i * .16, t); g.fillText(s, ix + 2.4 * U, iy + 14.5 * U + i * 6 * U); g.strokeText(s, ix + 2.4 * U, iy + 14.5 * U + i * 6 * U); }); }
    g.restore(); g.globalAlpha = 1; return prog >= 1 ? 'received' : 'sending';
  };
}

/* ---------- play them only while they can be seen ---------- */
export function play(still) {
  document.querySelectorAll('canvas[data-demo]').forEach(cv => {
    const draw = cv.dataset.demo === 'tag' ? tagDemo() : beamDemo(), g = cv.getContext('2d'), say = cv.parentElement.parentElement.querySelector('.say'); let W = 0, H = 0, raf = 0, clock = cv.dataset.demo === 'tag' ? .5 : .2, last = 0;
    const size = () => { const k = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); }, paint = () => { const s = draw(g, W, H, clock); if (say && say.textContent !== s) say.textContent = s; };
    const loop = now => { raf = requestAnimationFrame(loop); clock += Math.min(.05, last ? (now - last) / 1000 : 0); last = now; paint(); };
    size(); paint(); new ResizeObserver(() => { size(); paint(); }).observe(cv); cv.demo = s => { clock = s; paint(); };
    if (still) { clock = cv.dataset.demo === 'tag' ? 5.6 : 3.1; paint(); document.fonts?.ready.then(paint); return; }
    new IntersectionObserver(e => { cancelAnimationFrame(raf); raf = 0; last = 0; if (e[0].isIntersecting) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' }).observe(cv);
  });
}
