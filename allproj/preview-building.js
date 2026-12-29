// Address to 3D: type an address, get the outline of the building off the map, and raise it into a model you can turn around.
// The address is one of the project's own examples, the Flatiron Building. Its outline here is from its published size (about 60 by 26 by 65 m, 22 floors), and the blocks around it are a sketch of the streets.
// Raised the way the project does it: the outline is the floor, every side is a wall, and the sides that face away aren't drawn.
import { TAU, clamp, mix, ease, seeded, out, ink, path, spot, lens, say, small, foot, readout, quiet, settle } from './preview-kit.js';

const ADDRESS = '175 5th Ave, New York, NY', FLOORS = 22, H = 90, LOOP = 12.6, BASE = [[0, 0], [26, 0], [2.7, 58.6], [1.6, 60], [.5, 59.6], [0, 58.4]], MID = [8.5, 24], BAYS = [8, 20, 1, 1, 1, 18]; // metres east and north of the corner of 5th Avenue and 22nd Street. BAYS: how many windows wide each side is
const west = y => 26 - .4 * y, BLOCKS = [], LOTS = [], PARK = [];
{ const r = seeded(6); for (let row = -4; row < 4; row++) for (const [a, b] of [[-420, -320], [-290, -190], [-160, -30], [0, 130], [155, 285], [310, 420]]) { const y0 = row * 78, y1 = y0 + 60; for (const side of [0, 1]) { if (!row && !a && !side) continue; const x = y => (side ? [Math.max(a, west(y) + 26), b] : [a, Math.min(b, west(y))]), [p, q] = x(y0), [u, v] = x(y1); if (q - p < 4 && v - u < 4) continue; const quad = [[p, y0], [Math.max(p, q), y0], [Math.max(u, v), y1], [u, y1]]; if (row === 1 && !a) { for (let i = 0; i < 90; i++) { const X = mix(u + 4, 126, r()), Y = mix(y0 + 4, y1 - 4, r()); if (X > west(Y) + 32) PARK.push([X, Y]); } BLOCKS.push(quad); continue; } BLOCKS.push(quad); for (let X = Math.max(p, u) + 14 + r() * 10; X < Math.min(q, v) - 9; X += 13 + r() * 16) LOTS.push([[X, y0], [X, y0 + 24 + r() * 10]], [[X + r() * 6, y1], [X + r() * 6, y1 - 20 - r() * 8]]); LOTS.push([[Math.max(p, u) + 2, y0 + 31], [Math.min(q, v) - 2, y0 + 31]]); } } }

export default function () {
  const me = { t: 5, hold: false, paint };
  function paint(s, dt) {
    const { g, W } = s, n = small(s), f = foot(s), k = n ? .75 : 1; me.t = me.hold ? 8.3 : (me.t + dt) % LOOP; const t = me.t, low = f.top, typed = Math.floor(clamp((t - .25) / 1.25) * ADDRESS.length), found = ease(1.6, 1.95, t), up = ease(2.2, 4.7, t) * (1 - ease(10, 11.7, t)), tilt = ease(2, 4.4, t) * (1 - ease(10.2, 12.1, t)), here = 1 - ease(LOOP - .5, LOOP - .02, t);
    const flat = low / (n ? 118 : 128), tall = low / 126, az = -(2.25 * ease(1.9, 5.2, t) + 1.65 * clamp((t - 3) / 7) + (TAU - 3.9) * ease(9.4, 12.2, t)), // once around, slowest while you're looking at the sharp end
       P = lens({ az, el: mix(TAU / 4 - .001, .36, tilt), at: [0, mix(0, H * .47, up), 0], x: W / 2, y: mix(low * .52, low * .5 + (n ? 4 : 6), tilt), z: mix(flat, tall, tilt), d: 420 }), at = (x, y, h = 0) => P([x - MID[0], h, MID[1] - y]); quiet(s, .88);

    // the map
    const map = mix(1, .42, tilt); g.beginPath(); for (const b of BLOCKS) path(g, b.map(p => at(p[0], p[1])), true); ink(g, n ? .9 : 1.2, .62 * map); g.beginPath(); for (const l of LOTS) path(g, l.map(p => at(p[0], p[1]))); ink(g, n ? .6 : .8, .3 * map); g.beginPath(); for (const p of PARK) { const q = at(p[0], p[1]); spot(g, q[0], q[1], n ? .8 : 1.2); } g.globalAlpha = .45 * map; g.fill();
    const G = g.createRadialGradient(W / 2, low * .55, low * .3, W / 2, low * .55, W * .56); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); g.globalAlpha = .95; g.globalCompositeOperation = 'destination-out'; g.fillStyle = G; g.fillRect(0, 0, W, s.H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; settle(s); g.strokeStyle = s.ink;

    // its outline, found, and then raised floor by floor. It floats a little, like it does on the page
    const h = H * up, lift = 7 * tilt * up + 1.6 * Math.sin(t * 1.5) * up, floor = BASE.map(p => at(p[0], p[1], lift)), roof = BASE.map(p => at(p[0], p[1], lift + h)), N = BASE.length;
    if (lift > .5) { g.beginPath(); path(g, BASE.map(p => at(p[0], p[1])), true); ink(g, 1.2 * k, .8, [1, 4]); }
    if (found < 1 || t < 2.4) { const v = clamp((t - 1.5) / .7); if (v > 0 && v < 1) { const q = at(MID[0], MID[1]); g.beginPath(); spot(g, q[0], q[1], low * .5 * (1 - (1 - v) ** 3)); ink(g, 2 * k, 1 - v); } }
    if (h < 1) { g.beginPath(); path(g, floor, true); g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; g.globalAlpha = found * here; g.fill(); ink(g, 2 * k, 1); } else {
      const walls = []; for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = floor[i], b = floor[j], c = roof[j], d = roof[i]; if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) >= 0) continue; const e = [BASE[j][0] - BASE[i][0], BASE[j][1] - BASE[i][1]], l = Math.hypot(...e), th = Math.atan2(-e[0] / l, e[1] / l) , sun = .5 + .5 * Math.cos(th - az + 2.5); walls.push({ i, j, a, b, c, d, sun }); }
      g.beginPath(); for (const w of walls) path(g, [w.a, w.b, w.c, w.d], true); path(g, roof, true); g.lineWidth = 7 * k; g.strokeStyle = s.paper; g.globalAlpha = 1; g.stroke(); g.strokeStyle = s.ink;
      for (const w of walls) { const solid = s.shade(mix(.3, 1, w.sun ** 1.4)); g.beginPath(); path(g, [w.a, w.b, w.c, w.d], true); g.fillStyle = solid; g.globalAlpha = 1; g.fill(); g.lineWidth = 1; g.strokeStyle = solid; g.stroke();
        const wide = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) / BAYS[w.i], tallest = (w.a[1] - w.d[1]) / Math.max(1, h) * H / FLOORS; if (BAYS[w.i] > 1 && wide > 1.1) { g.beginPath(); for (let q = 0; q < FLOORS; q++) { const u = (q + .5) / FLOORS * H / h; if (u > 1) break; path(g, [[mix(w.a[0], w.d[0], u), mix(w.a[1], w.d[1], u)], [mix(w.b[0], w.c[0], u), mix(w.b[1], w.c[1], u)]]); } g.lineCap = 'butt'; g.strokeStyle = s.paper; g.lineDashOffset = -wide * .27; ink(g, tallest * .5, .92, [wide * .46, wide * .54]); g.lineDashOffset = 0; g.lineCap = 'round';
          g.beginPath(); for (const q of [3, 18]) { const u = q / FLOORS * H / h; if (u < 1) path(g, [[mix(w.a[0], w.d[0], u), mix(w.a[1], w.d[1], u)], [mix(w.b[0], w.c[0], u), mix(w.b[1], w.c[1], u)]]); } g.strokeStyle = s.paper; ink(g, 1.2 * k, 1); } g.strokeStyle = s.ink; }
      g.fillStyle = s.paper; g.beginPath(); path(g, roof, true); g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; g.globalAlpha = .12; g.fill(); ink(g, 2 * k, 1); { const o = BASE.map(p => [MID[0] + (p[0] - MID[0]) * 1.05, MID[1] + (p[1] - MID[1]) * 1.03]), a = o.map(p => at(p[0], p[1], lift + h)), on = ease(.9, 1, up); if (on > 0) { g.beginPath(); path(g, a, true); ink(g, 2.4 * k, on); } }
    }
    // what's typed, and a mark for each floor that's up
    const gap = n ? 3 : 6, cell = (f.w + gap) / FLOORS, high = Math.round(FLOORS * up); for (const on of [0, 1]) { g.beginPath(); for (let i = 0; i < FLOORS; i++) if (+(i < high) === on) { const x = f.x + i * cell, w = cell - gap; on ? g.rect(x, f.bottom - f.tall, w, f.tall) : g.rect(x + .5, f.bottom - f.tall + .5, w - 1, f.tall - 1); } if (on) { g.globalAlpha = 1; g.fill(); } else ink(g, 1, .4); }
    const whole = t > 1.6 ? ADDRESS : ADDRESS.slice(0, typed), caret = t < 1.9 && (typed < ADDRESS.length ? 1 : Math.floor(t * 3) % 2); readout(s, whole + (caret ? '_' : ''), high ? `${high} floor${high > 1 ? 's' : ''}` : found > .5 ? 'found it' : '', 1);
  }
  return me;
}
