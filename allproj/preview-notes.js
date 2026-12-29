// The note detector: three photos of FRC notes, drawn here as lines, and what its own model really answered for each of them (see preview-notes-data.js).
// It starts from thousands of guesses. The ones it isn't sure about go, and overlapping ones become one box.
import { PHOTOS, SIZE, GUESSES } from './preview-notes-data.js';
import { TAU, clamp, mix, ease, span, snap, ink, path, block, say, wide, small, foot, readout, quiet } from './preview-kit.js';

const EACH = 4.2, RING = .1524, TUBE = .0254, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const shot = p => { const [x, y, z] = p.turn; return q => { const d = q.map((v, i) => v - p.at[i]), k = dot(d, z); return [.5 + dot(d, x) / k * p.f, .5 + dot(d, y) / k * p.f * SIZE[0] / SIZE[1], k]; }; }; // the camera the photo was taken with: from the room to the photo, 0 to 1
const words = n => n.toLocaleString('en-US');

export default function () {
  const me = { t: 1.2, hold: false, paint }; let made = [], key = '';
  // one photo as a drawing. It never changes, so it's only drawn once
  function develop(s, p, w, h, full) {
    const c = document.createElement('canvas'), k = s.k; c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; const n = small(s), P = shot(p), at = q => { const v = P(q); return [v[0] * w, v[1] * h, v[2]]; }, line = (a, b, wd, al) => { const [x, , z] = [0, 0, p.turn[2]], near = q => dot(q.map((v, i) => v - p.at[i]), z); let A = a, B = b; const na = near(A), nb = near(B); if (na < .05 && nb < .05) return; if (na < .05 || nb < .05) { const u = (.05 - na) / (nb - na), m = A.map((v, i) => v + (B[i] - v) * u); if (na < .05) A = m; else B = m; } g.beginPath(); path(g, [at(A), at(B)]); g.strokeStyle = s.ink; ink(g, wd, al); };
    line([-9, 0, p.wall], [9, 0, p.wall], n ? 1 : 1.4, .85); line([-9, .5, p.wall], [9, .5, p.wall], n ? .8 : 1.1, .4); for (let i = -7; i < 8; i++) line([i * 1.2 - .2, 0, p.wall], [i * 1.2 - .2, 2.4, p.wall], n ? .7 : 1, .3);
    for (const e of [-.025, .025]) line([p.tape + e, 0, p.wall], [p.tape + e, 0, p.at[2]], n ? .7 : 1, .6); 
    for (let i = 0; i < 9; i++) line([-9, 0, p.wall + .5 + i * .5], [9, 0, p.wall + .5 + i * .5], n ? .6 : .8, .1);
    const rings = p.notes.map(q => { const c = q.slice(0, 3), a = unit(q.slice(3)), u = unit(cross(a, Math.abs(a[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cross(a, u); return { a, on: (t, r, h) => c.map((x, i) => x + (u[i] * Math.cos(t) + v[i] * Math.sin(t)) * r + a[i] * h), far: at(c)[2] }; }).sort((a, b) => b.far - a.far), M = 72;
    for (const o of rings) {
      const tube = Array.from({ length: M + 1 }, (_, i) => at(o.on(i / M * TAU, RING, 0))), W = q => 2 * TUBE * p.f * w / q[2], pass = (extra, color) => { g.strokeStyle = color; g.globalAlpha = 1; for (let i = 0; i < M; i++) { g.beginPath(); path(g, [tube[i], tube[i + 1]]); g.lineWidth = W(tube[i]) + extra; g.stroke(); } };
      const lw = n ? 1.1 : 1.6, mid = at(o.on(0, 0, 0)).map((v, i) => v * 1000 / [w, h, 1][i]), hit = full && p.keep.some(k => { const b = p.boxes[k]; return mid[0] > b[0] && mid[0] < b[2] + 40 && mid[1] > b[1] && mid[1] < b[3] && Math.abs(mid[0] - (b[0] + b[2]) / 2) < 45; }); pass(lw * 2 + 3, s.paper); pass(lw * 2, s.ink); pass(0, hit ? s.shade(.88) : s.shade(.1)); g.strokeStyle = hit ? s.paper : s.ink; // a tube seen from anywhere is a thick line with an edge. The ones it finds turn solid
      const up = dot(p.at.map((v, i) => v - o.on(0, 0, 0)[i]), o.a) > 0 ? 1 : -1; for (const [r, h, a] of [[0, 1, .55], [.72, .7, .38], [-.72, .7, .38]]) { g.beginPath(); path(g, Array.from({ length: M + 1 }, (_, i) => at(o.on(i / M * TAU, RING + r * TUBE, h * TUBE * up)))); ink(g, n ? .7 : 1, a); }
    } return c;
  }
  function paint(s, dt) {
    const { g, W } = s, n = small(s), f = foot(s), top = n ? 10 : 18, h = f.top - top - (n ? 10 : 14), w = Math.min(f.w, h * 2), x = (W - w) / 2, y = top, now = `${s.ink} ${W} ${s.H}`; me.t = me.hold ? 2.9 : (me.t + dt) % (EACH * PHOTOS.length);
    if (key !== now) { key = now; made = []; } const i = Math.floor(me.t / EACH), u = me.t - i * EACH, p = PHOTOS[i]; const need = q => { made[q] ||= []; if (!made[q][0]) made[q][0] = develop(s, PHOTOS[q], w, h); else if (!made[q][1]) made[q][1] = develop(s, PHOTOS[q], w, h, true); }, was = (i + PHOTOS.length - 1) % PHOTOS.length; while (!made[i]?.[1]) need(i); if (u > 3 && !me.hold) need((i + 1) % PHOTOS.length); // the next one gets ready while this one rests
    const come = me.hold ? 1 : ease(0, .5, u), go = 1 - ease(EACH - .35, EACH - .02, u), show = come * go; quiet(s, .85);
    // the photo, coming in over the last one
    if (come < 1 && made[was]?.[1]) { g.globalAlpha = 1 - come; g.drawImage(made[was][1], x, y, w, h); } g.globalAlpha = come; g.drawImage(made[i][0], x, y, w, h); { const a = me.hold ? 1 : ease(1.8, 2.3, u); if (a) { g.globalAlpha = a; g.drawImage(made[i][1], x, y, w, h); g.globalAlpha = 1; } } const c = n ? 9 : 14; g.beginPath(); for (const [a, b, q, r] of [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]]) path(g, [[a + q * c, b], [a, b], [a, b + r * c]]); ink(g, n ? 1.3 : 1.8, 1);
    // every guess at 5% or more, then only the sure ones, then one box for each note
    const box = b => [x + b[0] / 1000 * w, y + b[1] / 1000 * h, (b[2] - b[0]) / 1000 * w, (b[3] - b[1]) / 1000 * h], kept = p.keep.map(k => p.boxes[k]), rise = ease(.5, 1, u), cut = ease(1.25, 1.6, u), join = ease(1.75, 2.2, u);
    if (rise > 0 && join < 1) for (const sure of [0, 1]) { g.beginPath(); p.boxes.forEach((b, j) => { if (+(b[4] >= 50) !== sure || p.keep.includes(j)) return; const mine = kept.reduce((m, k) => { const d = Math.hypot(b[0] + b[2] - k[0] - k[2], b[1] + b[3] - k[1] - k[3]); return d < m[0] ? [d, k] : m; }, [1e9])[1], B = box(b.slice(0, 4).map((v, q) => (sure ? mix(v, mine[q], join) : v))); g.rect(...B); }); ink(g, n ? .8 : 1, (sure ? .5 : .5 * (1 - cut)) * rise * (1 - join) * show); }
    kept.forEach((b, j) => {
      const at = 1.8 + j * .09, a = me.hold ? 1 : ease(at, at + .15, u) * show; if (a <= 0) { if (rise > 0) { g.beginPath(); g.rect(...box(b)); ink(g, 1, .5 * rise * show); } return; } const q = me.hold ? 1 : snap(at, at + .4, u), [X, Y, w0, h0] = box(b), e = (1 - q) * (n ? 12 : 20), z = n ? 9 : 11, L = X - e, T = Y - e;
      g.beginPath(); g.rect(L, T, w0 + e * 2, h0 + e * 2); ink(g, n ? 1.6 : 2.3, a); const word = n ? String(b[4]) : `note ${b[4]}`, ww = wide(s, word, z, 500) + (n ? 7 : 11), hh = z * 1.55, ty = T - hh < y - 2 ? T : T - hh, lx = Math.min(L - (n ? .8 : 1.15), x + w - ww); g.globalAlpha = a; g.fillRect(lx, ty, ww, hh); say(s, word, lx + (n ? 3.5 : 5.5), ty + hh * .74, { size: z, weight: 500, color: s.paper, alpha: a });
    });
    // all of the guesses it was at least 5% sure of, surest first. The cutoff is at 50%
    const all = p.boxes.length, cell = f.w / all, line = f.bottom - f.tall * .5; for (const sure of [1, 0]) { g.beginPath(); p.boxes.forEach((b, j) => { if (+(b[4] >= 50) !== sure) return; const v = me.hold ? 1 : ease(.2 + j * .008, .55 + j * .008, u), H = Math.max(1.5, f.tall * b[4] / 100 * v * go); g.rect(f.x + j * cell, f.bottom - H, cell * .62, H); }); g.globalAlpha = sure ? mix(1, .38, join) : mix(1, .28, cut); g.fill(); } if (join > 0) { g.beginPath(); p.keep.forEach(j => { const H = f.tall * p.boxes[j][4] / 100 * go; g.rect(f.x + j * cell, f.bottom - H, cell * .62, H); }); g.globalAlpha = join; g.fill(); } g.beginPath(); path(g, [[f.x, line], [f.x + f.w, line]]); g.lineCap = 'butt'; ink(g, 1, .7 * cut * go, [3, 4]); g.lineCap = 'round';
    readout(s, me.hold || u > 1.85 ? `${p.keep.length} notes found` : u > 1.3 ? `${p.over} over 50% sure` : `${words(GUESSES)} guesses`, `photo ${i + 1} of ${PHOTOS.length}`);
  }
  return me;
}
