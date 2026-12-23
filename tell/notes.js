// The four notes under the painting: live sketches of the sums the two drones are doing. s is what app.js reads out of their heads
import { dot, sub, unit, len, dist, TAU, clamp } from './geom.js';
import { INK, PENCIL } from './paint.js';

const HAND = '"Nothing You Could Do","Segoe Print",cursive', A = (c, a) => `rgba(${c},${a})`;
const word = (g, s, x, y, c = PENCIL, size = 19, align = 'left', a = 0.85) => { g.font = `400 ${size}px ${HAND}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = A(c, a); g.fillText(s, x, y); };
const dots = (g, P, c, r0, r1, a0 = 0.95, a1 = 0.15) => P.forEach(([x, y], i) => { const u = i / Math.max(1, P.length - 1); g.fillStyle = A(c, a0 + (a1 - a0) * u); g.beginPath(); g.arc(x, y, r0 + (r1 - r0) * u, 0, TAU); g.fill(); });
function arrow(g, x, y, ux, uy, l, w, c, a = 1) { // a brush stroke with a head
  const X = x + ux * l, Y = y + uy * l, nx = -uy, ny = ux, h = Math.max(9, w * 2.6); g.fillStyle = A(c, a); g.beginPath(); g.moveTo(x + nx * w * 0.25, y + ny * w * 0.25); g.lineTo(X - ux * h + nx * w * 0.5, Y - uy * h + ny * w * 0.5); g.lineTo(X - ux * h * 1.15 + nx * h * 0.55, Y - uy * h * 1.15 + ny * h * 0.55); g.lineTo(X, Y); g.lineTo(X - ux * h * 1.15 - nx * h * 0.55, Y - uy * h * 1.15 - ny * h * 0.55); g.lineTo(X - ux * h - nx * w * 0.5, Y - uy * h - ny * w * 0.5); g.lineTo(x - nx * w * 0.25, y - ny * w * 0.25); g.closePath(); g.fill();
}
function top(g, x, y, r, c, hollow) { // a drone from above
  g.lineCap = 'round'; g.strokeStyle = A(c, hollow ? 0.55 : 1); g.lineWidth = hollow ? 1.3 : r * 0.17; if (hollow) g.setLineDash([3, 3]); g.beginPath(); for (const s of [1, -1]) { g.moveTo(x - r * 0.6, y - s * r * 0.6); g.lineTo(x + r * 0.6, y + s * r * 0.6); } g.stroke(); g.lineWidth = hollow ? 1.3 : r * 0.07;
  for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { g.beginPath(); g.arc(x + i * r * 0.6, y + j * r * 0.6, r * 0.41, 0, TAU); if (!hollow) { g.fillStyle = A(c, 0.3); g.fill(); } g.stroke(); } g.setLineDash([]); if (!hollow) { g.fillStyle = A(c, 1); g.beginPath(); g.arc(x, y, r * 0.2, 0, TAU); g.fill(); }
}
const n0 = (x) => Math.round(x), NAMES = ['blue', 'green'], CLS = ['a', 'b'];

export const NOTES = {
  lean: {
    draw(g, W, H, s) { // seen square to the way it's turning
      const v = unit(s.v), side = sub(s.up, v.map((x) => x * dot(s.up, v))), n = len(side) > 0.05 ? unit(side) : unit(sub([0, 0, 1], v.map((x) => x * v[2]))), k = (W * 0.42) / 26, x0 = W * 0.5, y0 = H * 0.66, at = (p) => { const e = sub(p, s.p); return [x0 + dot(e, v) * k, y0 - dot(e, n) * k]; };
      dots(g, s.trail.map(at).filter(([x]) => x > 8 && x < x0 - 4), INK[2], 4.5, 1.5, 0.7, 0.12);
      for (let m = 0; m < 12; m++) { const P = []; for (let q = 1; q < 14; q++) P.push(at([0, 1, 2].map((c) => s.X[(m * 36 + q) * 3 + c]))); dots(g, P, INK[2], 3, 1.6, 0.4, 0.12); }
      const a = Math.atan2(dot(s.up, n), dot(s.up, v)), ux = Math.cos(a), uy = -Math.sin(a), tx = -uy, ty = ux, R = Math.min(58, W * 0.15); g.strokeStyle = A(INK[2], 1); g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 - tx * R * 0.62, y0 - ty * R * 0.62); g.lineTo(x0 + tx * R * 0.62, y0 + ty * R * 0.62); g.stroke();
      for (const i of [-1, 1]) { const X = x0 + tx * R * 0.62 * i + ux * 7, Y = y0 + ty * R * 0.62 * i + uy * 7; g.lineWidth = 2.4; g.fillStyle = A(INK[2], 0.3); g.beginPath(); g.ellipse(X, Y, R * 0.44, R * 0.09, Math.atan2(ty, tx), 0, TAU); g.fill(); g.stroke(); } g.fillStyle = A(INK[2], 1); g.beginPath(); g.arc(x0, y0, 9, 0, TAU); g.fill();
      arrow(g, x0 + ux * 16, y0 + uy * 16, ux, uy, Math.min(120, H * 0.42), 9, PENCIL, 0.9); const X = x0 + ux * (Math.min(120, H * 0.42) + 34), Y = y0 + uy * (Math.min(120, H * 0.42) + 34); word(g, 'its push', clamp(X, 44, W - 44), clamp(Y, 14, H - 14), PENCIL, 20, 'center'); word(g, 'where it was', 12, clamp(y0 + 34, 20, H - 12));
    },
    say: (s) => `Leaning <i class="r">${n0(s.tilt)}°</i> and pushing with <i class="r">${s.g.toFixed(1)} g</i>. That will bend its path by <i class="r">${n0(s.bend / 5) * 5}°</i> a second.`,
  },
  late: {
    draw(g, W, H, s) {
      const all = [s.p, ...s.team.map((q) => q.p), ...s.saw].map((p) => { const e = sub(p, s.p); return [dot(e, s.R), dot(e, s.U)]; }), lo = [0, 1].map((c) => Math.min(...all.map((q) => q[c]))), hi = [0, 1].map((c) => Math.max(...all.map((q) => q[c])));
      const k = Math.min((W - 110) / Math.max(12, hi[0] - lo[0]), (H - 120) / Math.max(9, hi[1] - lo[1])), at = (p) => { const e = sub(p, s.p); return [W / 2 + (dot(e, s.R) - (lo[0] + hi[0]) / 2) * k, H / 2 - (dot(e, s.U) - (lo[1] + hi[1]) / 2) * k]; }, [x0, y0] = at(s.p);
      s.saw.forEach((q, i) => { const c = INK[s.who[i]], a = at(q), b = at(s.team[i].p); g.strokeStyle = A(PENCIL, 0.4); g.lineWidth = 1.2; g.setLineDash([2, 5]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(a[0], a[1]); g.stroke(); g.setLineDash([]); top(g, a[0], a[1], 17, c, true); const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 12) arrow(g, a[0], a[1], (b[0] - a[0]) / d, (b[1] - a[1]) / d, d - 8, 4, c, 0.4); top(g, b[0], b[1], 19, c); if (!i) word(g, 'what it knows', clamp(a[0], 72, W - 72), clamp(a[1] + (a[1] > y0 ? 34 : -34), 14, H - 14), c, 19, 'center'); });
      top(g, x0, y0, 22, INK[2]);
    },
    say: (s) => 'Since the moment it’s reacting to, ' + s.saw.map((q, i) => `<i class="${CLS[s.who[i]]}">${NAMES[s.who[i]]}</i> has moved ${n0(dist(q, s.team[i].p))} m`).join(' and ') + '.',
  },
  habit: {
    draw(g, W, H, s) { // a dartboard: the middle is straight away from the nearest one
      const x0 = W / 2, y0 = H / 2, R = Math.min(W / 2 - 88, H / 2 - 26), r = (d) => (d / 145) * R; g.lineWidth = 1; for (const d of [19, 51, 82, 145]) { g.strokeStyle = A(PENCIL, 0.22); g.beginPath(); g.arc(x0, y0, r(d), 0, TAU); g.stroke(); }
      for (const w of s.ways) { const x = x0 + Math.cos(w.around) * r(w.off), y = y0 - Math.sin(w.around) * r(w.off), q = Math.sqrt(w.chance) * R * 0.44; g.fillStyle = A(INK[2], 0.2 + 0.7 * Math.min(1, w.chance * 5)); g.beginPath(); g.arc(x, y, Math.max(1.2, q), 0, TAU); g.fill(); }
      const tag = (t, x, y, tx, ty, al) => { g.strokeStyle = A(PENCIL, 0.35); g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); word(g, t, x + (al === 'left' ? 5 : -5), y, PENCIL, 19, al); };
      tag('away', x0 - R - 6, y0 - R * 0.62, x0 - r(8), y0 - r(8), 'right'); tag('sideways', x0 + R + 4, y0 + R * 0.5, x0 + r(66), y0 + r(28), 'left'); tag('back', x0 + R + 4, y0 - R * 0.7, x0 + r(100), y0 - r(78), 'left');
    },
    say: (s) => { const q = (a, b) => n0(100 * s.ways.reduce((t, w) => t + (w.off >= a && w.off < b ? w.chance : 0), 0)); return `If it turns now: <i class="r">${q(0, 50)}%</i> away, <i class="r">${q(50, 110)}%</i> sideways, <i class="r">${q(110, 181)}%</i> back at them.`; },
  },
  split: {
    draw(g, W, H, s) { // blue's share up, green's share down
      const n = 12, w = (W - 28) / n, y0 = H / 2, h = H / 2 - 26, L = s.cover.map((c) => c.slice()).sort((a, b) => b[0] - b[1] - (a[0] - a[1])); g.lineCap = 'round';
      const line = y0; g.strokeStyle = A(PENCIL, 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(8, line); g.lineTo(W - 8, line); g.stroke();
      L.forEach(([a, b], i) => { const x = 14 + (i + 0.5) * w, q = Math.min(9, w * 0.3); [[a, -1, 0], [b, 1, 1]].forEach(([v, d, c]) => { const e = v * h; if (e < 2) return; g.fillStyle = A(INK[c], (c ? b >= a : a >= b) ? 0.95 : 0.24); g.beginPath(); g.moveTo(x - q, line + d * 3); g.lineTo(x + q, line + d * 3); g.lineTo(x + q * 0.9, line + d * (3 + e * 0.93)); g.quadraticCurveTo(x + q * 0.2, line + d * (5 + e), x - q * 0.95, line + d * (3 + e * 0.97)); g.closePath(); g.fill(); }); if (Math.max(a, b) < 0.1) { g.strokeStyle = A(INK[2], 1); g.lineWidth = 2; g.beginPath(); g.arc(x, line, 5.5, 0, TAU); g.stroke(); } });
      word(g, 'blue can be there', 10, 14, INK[0], 20); word(g, 'green can be there', W - 10, H - 14, INK[1], 20, 'right');
    },
    say: (s) => `Take the better of the two for each future, average all twelve: <b>${n0((100 * s.cover.reduce((t, [a, b]) => t + Math.max(a, b), 0)) / 12)}%</b> covered.`,
  },
};
