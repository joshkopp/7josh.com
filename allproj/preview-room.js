// Room Mapper: one chirp, and every echo of it is a wall. The distance is 343 m/s times the delay, divided by two.
// The room is made up, but the hearing is real: its sound went through the project's own dsp.js as two stacked phones would record it, and these are the distances its map found.
// (It also thought the phones were turned by about 5 degrees. That's left out here, so the plan sits square.)
import { TAU, clamp, mix, ease, out, ink, path, block, spot, say, wide, small, foot, readout, quiet, tick } from './preview-kit.js';

const SPEED = 343, FOUND = [1.295, 2.05, 1.625, 2.31], REAL = [1.3, 2.05, 1.62, 2.3]; // up, right, down, left, in metres from the phones: what the map found, and where the walls really are
const HEARD = [0,12,22,27,30,33,36,39,42,46,48,51,52,54,55,57,58,59,60,60,60,60,60,60,60,60,60,60,60,60,57,53,48,28,28,36,48,54,58,60,60,60,60,60,60,60,60,60,60,60,60,60,56,51,40,30,31,48,55,60,60,60,60,57,44,36,36,54,60,60,60,60,60,58,55,49,34,33,33,38,51,55,58,49,38,38,55,60,60,60,60,55,40,34,35,40,38,41,52,39,39,55,58,52,36,36,47,50,38,38,38,40,36,35,39,44,57,55,40,39,46,36,36,44,44,38,35,37,53,48,37,37,41,34], SPAN = 17; // what phone A heard in the first 17 ms after the click, in dB below it
const CHIRP = 1.7, LISTEN = 6.6, REST = 2.6, LOOP = CHIRP + LISTEN + REST, DIR = [0, 1, 2, 3].map(i => [Math.sin(i * TAU / 4), Math.cos(i * TAU / 4)]), ORDER = [0, 1, 2, 3].sort((a, b) => FOUND[a] - FOUND[b]);

export default function () {
  const me = { t: 5.2, hold: false, paint };
  function paint(s, dt) {
    const { g, W } = s, n = small(s), f = foot(s), t = tick(me, dt, LOOP, CHIRP + LISTEN + .8), low = f.top, z = (low - (n ? 26 : 46)) / (REAL[0] + REAL[2]), ox = W / 2 + (REAL[3] - REAL[1]) / 2 * z, oy = (n ? 14 : 26) + REAL[0] * z, at = (x, y) => [ox + x * z, oy - y * z]; quiet(s, .85);
    const ms = clamp((t - CHIRP) / LISTEN, 0, 1) * SPAN, end = 1 - ease(LOOP - .5, LOOP - .05, t), talk = t < CHIRP, back = i => 2 * FOUND[i] / SPEED * 1000, heard = i => 2 * (FOUND[i] - .075 * DIR[i][1] - .0175) / SPEED * 1000, since = i => (ms - back(i)) / SPAN * LISTEN; // ms: how long the sound has been on its way. heard: phone A's end sits 7.5 cm off the middle, so it hears a wall a little sooner or later
    const [x0, y0] = at(-REAL[3], REAL[0]), rw = (REAL[1] + REAL[3]) * z, rh = (REAL[0] + REAL[2]) * z;
    g.beginPath(); g.rect(x0, y0, rw, rh); ink(g, n ? 1 : 1.3, .5, [.1, n ? 4 : 5.5]);

    // the sound, going out and coming back off every wall. A wall sends it back as if it came from behind that wall
    g.save(); g.beginPath(); g.rect(x0, y0, rw, rh); g.clip();
    if (!talk) { const r = SPEED * ms / 1000 * z, fade = (1 - ease(12.5, SPAN, ms)) * end; for (let j = 0; j < 3; j++) { const q = r - j * (n ? 4 : 6); if (q > 0) { g.beginPath(); spot(g, ox, oy, q); ink(g, (n ? 1.7 : 2.5) - j * .6, [1, .45, .2][j] * fade); } } for (const i of ORDER) { const [cx, cy] = at(DIR[i][0] * 2 * REAL[i], DIR[i][1] * 2 * REAL[i]); for (let j = 0; j < 2; j++) { const q = r - j * (n ? 4 : 6); if (q > REAL[i] * z) { g.beginPath(); spot(g, cx, cy, q); ink(g, (n ? 1.3 : 1.9) - j * .6, [.75, .28][j] * fade * (1 - ease(.3, 1.3, since(i)))); } } } }
    else { const u = t / CHIRP; for (let j = 0; j < 7; j++) { const born = .06 + j * .11, a = (u - born) / .55; if (a <= 0 || a >= 1) continue; g.beginPath(); spot(g, ox, oy, z * (.16 + a * .5)); ink(g, n ? 1.2 : 1.7, (1 - a) * .9); } }
    g.restore();

    // a wall is drawn when its echo gets back
    for (const i of ORDER) {
      const u = talk ? 0 : out(0, .55, since(i)), a = u * end; if (u <= 0) continue; const d = DIR[i], e = [d[1], -d[0]], D = FOUND[i], [l, r] = [REAL[(i + 3) % 4], REAL[(i + 1) % 4]], far = at(d[0] * D, d[1] * D), P = q => at(d[0] * D + e[0] * q, d[1] * D + e[1] * q);
      g.beginPath(); path(g, [P(-l * u - .02), P(r * u + .02)]); g.lineCap = 'square'; ink(g, n ? 3.4 : 5.5, a); g.lineCap = 'round'; g.beginPath(); path(g, [[ox, oy], far]); ink(g, n ? 1 : 1.3, .75 * a, [1, n ? 3.5 : 4.5]);
      const v = clamp(since(i) / .5); if (v < 1) { g.beginPath(); spot(g, ox, oy, z * mix(.18, .5, 1 - (1 - v) ** 3)); ink(g, 2, (1 - v) * end); }
      const m = `${FOUND[i].toFixed(2)} m`, size = n ? 9 : 12, side = i % 2, X = mix(ox, far[0], .56), Y = mix(oy, far[1], side ? .5 : .58); say(s, m, side ? X : X + (n ? 5 : 8), Y + (side ? -(n ? 5 : 7) : size * .36), { size, align: side ? 'center' : 'left', alpha: a, halo: 3 });
    }
    // two phones, stacked head to tail
    for (const [dx, dy, m] of [[1.8, -3.5, 1], [-1.8, 3.5, -1]]) { const k = n ? .62 : 1, w = 15 * k, h = 27 * k, x = ox + dx * k, y = oy + dy * k; g.beginPath(); block(g, x - w / 2, y - h / 2, w, h, 3.4 * k); g.globalAlpha = 1; g.fillStyle = m > 0 ? s.paper : s.ink; g.fill(); g.lineWidth = 1.5; g.stroke(); g.strokeStyle = m > 0 ? s.ink : s.paper; g.beginPath(); path(g, [[x - 2.4 * k, y - m * h * .36], [x + 2.4 * k, y - m * h * .36]]); ink(g, 1.3, 1); g.strokeStyle = s.ink; g.fillStyle = s.ink; }

    // while it chirps, the chirp: low to high. After that, what comes back, millisecond by millisecond
    if (talk) { const u = t / CHIRP, L = [], N = Math.round(f.w * 1.2); for (let i = 0; i <= N * Math.min(1, u * 1.12); i++) { const v = i / N, a = Math.sin(2.2 * (Math.exp(v * 4.4) - 1)) * Math.min(1, v * 22, (1 - v) * 30); L.push([f.x + v * f.w, f.bottom - f.tall / 2 - a * f.tall * .5]); } g.beginPath(); path(g, L); ink(g, n ? 1 : 1.3, 1 - ease(.93, 1, u)); }
    else { const B = HEARD.length / 2, cell = f.w / B, head = ms / SPAN * B, near = i => ORDER.some(w => Math.abs((i + .5) / B * SPAN - heard(w)) < SPAN / B * 1.1 && ms > heard(w)); for (const hot of [0, 1]) { g.beginPath(); for (let i = 0; i < B; i++) { if (+near(i) !== hot) continue; const v = clamp((56 - Math.min(HEARD[i * 2], HEARD[i * 2 + 1])) / 28), h = i > head ? 1.4 : Math.max(1.4, f.tall * v * out(-.2, 1.6, head - i)); g.rect(f.x + i * cell, f.bottom - h, cell * .56, h); } g.globalAlpha = hot ? 1 : .42; g.fill(); } }
    const got = ORDER.filter(i => !talk && ms >= back(i)), last = got[got.length - 1], done = !talk && ms >= SPAN; g.globalAlpha = 1;
    readout(s, talk ? (f.w < 300 ? 'one chirp' : 'one chirp, low to high') : done ? 'four echoes, four walls' : last === undefined ? 'listening for echoes' : `echo after ${back(last).toFixed(1)} ms`, talk ? '60 to 18,000 Hz' : done ? `${(FOUND[1] + FOUND[3]).toFixed(1)} x ${(FOUND[0] + FOUND[2]).toFixed(1)} m` : last === undefined ? `${ms.toFixed(0)} ms` : `wall ${FOUND[last].toFixed(2)} m away`);
  }
  return me;
}
