// Beam: a file going from a screen to a phone as flashing codes. This runs a small version of the real thing, slowed down: the frame is laid out like Turbo's,
// every tile carries one packet of a fountain code, some of them never make it, and the phone still ends up with the whole file.
// The layout is from beam/turbo.js and the packets are from beam/beam.js in the joshkoppanalil.com repo, cut down to what's needed here.
import { TAU, clamp, mix, ease, seeded, say, small, foot, readout, quiet, key } from './display-kit.js';

// Both runs are ones where exactly 49 packets were enough. That's what RaptorQ needs nearly every time: 398 of 400 tries with a quarter of the packets lost, with Beam's own rq.wasm
const K = 49, SIDE = 7, TILE = 31, MARGIN = 3, IN0 = MARGIN + 4, NX = TILE * 3 + IN0 * 2; // chunks in the file. Cells in a tile, in the white margin, and up to where the tiles begin (a black ring and a ring of known colours, 2 each)
const QR = 'fefb3fc107106eb8cbb746d5dba7c2ec176507faaafe008600a35c128cc4fa79f99cb10937957d6f702327674dc214688bf2cedcf9804447ffb3aaf04351dba66fa5d33c82ebc6c704caf9fe9d258'; // the top left tile never changes: a QR code of the link to Beam's receiver, 25 x 25
const GREY = [0, 1, 2, 3, 4, 5, 6, 7].map(c => .299 * (c >> 2 & 1) + .587 * (c >> 1 & 1) + .114 * (c & 1)); // Turbo's 8 colours, as bright as they really are

/* the fountain code. The first K packets are the file's own chunks, in order, and every one after that is a mix (beam.js, "Each frame is one packet of a fountain code").
   Beam makes its mixes with RaptorQ. These are made the way it does it for small files when RaptorQ hasn't loaded: each chunk is in with a chance of one half */
function indicesFor(id, session) { if (id < K) return [id]; const r = seeded(Math.imul(id + 1, 0x9E3779B1) ^ Math.imul(K, 0x85EBCA6B) ^ Math.imul(session + 7, 0xC2B2AE35)), out = []; for (let c = 0; c < K; c++) if (r() < .5) out.push(c); return out; }
// Sends frames until the phone can work out the whole file (real elimination, bit by bit), and writes down everything that happened
function send(rows, seed) {
  const tiles = rows * 3 - 1, r = seeded(seed), every = tiles > 5 ? .62 : .44, FLY = .5, log = [], pivots = new Map(), when = Array(K).fill(Infinity); let id = 0, got = 0, lost = 0, done = 0;
  for (let f = 0; !done && f < 60; f++) {
    const torn = r() < .42 ? Math.floor(r() * rows) : -1, gone = f > 2 && r() < .07; // the camera caught the screen while it was changing, so one row of tiles is half one frame and half the next. Or the whole picture was a blur
    for (let k = 1; k <= tiles; k++, id++) {
      const from = f * every + .06 + k * .035, at = from + FLY, bad = gone || Math.floor(k / 3) === torn || r() < .06, p = { id, f, k, from, at, bad, of: indicesFor(id, seed), got, lost: bad ? ++lost : lost }; log.push(p); if (bad || done) continue;
      let row = p.of.reduce((m, c) => m | 1n << BigInt(c), 0n); for (const [bit, v] of pivots) if (row >> bit & 1n) row ^= v; if (!row) continue; // nothing new in it
      const bit = BigInt(row.toString(2).length - 1); for (const [b, v] of pivots) if (v >> bit & 1n) pivots.set(b, v ^ row); pivots.set(bit, row); p.got = ++got; if (id < K) when[id] = at; if (pivots.size === K) done = at;
    }
  }
  return { rows, every, log, when: when.map(t => Math.min(t, done)), direct: when.map(t => t < Infinity), done, got, lost, end: done + 2.9 };
}

export default function () {
  const me = { t: 1.35, hold: false, paint }; let run = null, frames = new Map(), icon = null, base = null, shades = [], tint = '';
  // one frame, a pixel for every cell. Everything but the tiles stays the same
  function frame(s, n) {
    if (frames.has(n)) return frames.get(n); const NY = TILE * run.rows + IN0 * 2, c = document.createElement('canvas'), g = c.getContext('2d'), img = g.createImageData(NX, NY), px = new Uint32Array(img.data.buffer), box = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px[j * NX + i] = v; }; c.width = NX; c.height = NY;
    if (base) px.set(base); else {
      const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), lo = rgb(s.dark), hi = rgb(s.light), mixed = v => { const [r, g, b] = lo.map((x, i) => Math.round(mix(x, hi[i], v))); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; }, white = mixed(1), black = mixed(0); shades = GREY.map(mixed);
      box(0, 0, NX, NY, white); box(MARGIN, MARGIN, NX - MARGIN * 2, NY - MARGIN * 2, black); const a = MARGIN + 2, X = NX - MARGIN - 4, Y = NY - MARGIN - 4, ring = []; for (let x = a; x < X; x += 2) ring.push([x, a]); for (let y = a; y < Y; y += 2) ring.push([X, y]); for (let x = X; x > a; x -= 2) ring.push([x, Y]); for (let y = Y; y > a; y -= 2) ring.push([a, y]); ring.forEach(([x, y], k) => box(x, y, 2, 2, shades[k * 3 % 8])); // the ring of known colours the phone checks the others against
      box(IN0, IN0, TILE, TILE, white); for (let i = 0; i < 625; i++) if (parseInt(QR[i >> 2], 16) >> (3 - (i & 3)) & 1) px[(IN0 + 3 + Math.floor(i / 25)) * NX + IN0 + 3 + i % 25] = black; base = px.slice();
    }
    for (let k = 1; k < run.rows * 3; k++) { let r = Math.imul(n * (run.rows * 3 - 1) + k, 0x85EBCA77) ^ 0x632BE5AB || 1; for (let y = 0; y < TILE; y++) for (let x = 0, i = (IN0 + Math.floor(k / 3) * TILE + y) * NX + IN0 + k % 3 * TILE; x < TILE; x++) { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; px[i + x] = shades[r >>> 9 & 7]; } } // Beam scrambles every packet like this too, so that it always looks like noise
    g.putImageData(img, 0, 0); frames.set(n, c); if (frames.size > 4) frames.delete(frames.keys().next().value); return c;
  }
  // the file that's being sent: the 7josh logo, which the phone puts together out of 7 x 7 chunks
  function logo(s, w) {
    const q = Math.round(w * s.k); if (icon && icon.width === q) return icon; icon = document.createElement('canvas'); icon.width = icon.height = q; const g = icon.getContext('2d'); g.scale(q / 100, q / 100); g.fillStyle = s.ink; g.beginPath(); g.moveTo(22, 0); g.arcTo(100, 0, 100, 100, 22); g.arcTo(100, 100, 0, 100, 22); g.arcTo(0, 100, 0, 0, 22); g.arcTo(0, 0, 100, 0, 22); g.fill();
    g.translate(-1, -2); g.fillStyle = g.strokeStyle = s.paper; g.beginPath(); g.arc(22, 22, 8.5, 0, TAU); g.fill(); g.lineWidth = 12; g.stroke(new Path2D('M36 22H80L56.5 63C50.5 73.4 40 89 23 80')); return icon;
  }
  const slab = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  function paint(s, dt) {
    const { g } = s, n = small(s), f = foot(s), top = n ? 17 : 32, H = f.top - top - (n ? 13 : 24), flat = s.W / H > 1.35, rows = flat ? 2 : 3; if (!run || run.rows !== rows) { run = send(rows, rows === 2 ? 84 : 68); frames.clear(); base = null; } if (tint !== s.ink + s.paper) { tint = s.ink + s.paper; frames.clear(); base = icon = null; }
    me.t = me.hold ? run.log.find(p => p.got === 25 && !p.bad).at + .12 : me.t + dt; if (me.t >= run.end) me.t -= run.end; const t = me.t, whole = t >= run.done, since = t - run.done, NY = TILE * rows + IN0 * 2, stroke = (w, a) => { g.lineWidth = w; g.globalAlpha = a; g.stroke(); };
    // where things go. On a wide card the phone stands next to the screen, on a tall one it's in front of its right edge. A cell is always a whole number of pixels, so the code stays sharp
    const b = n ? 4 : 8, pw = flat ? H * .485 : f.w * .3, ph = pw * 2.03, lap = flat ? -f.w * .075 : IN0 * f.w / 160, cell = Math.max(1 / s.k, Math.floor(Math.min((f.w - b * 2 - pw + lap + .5) / NX, (H - b * 2) * (flat ? .84 : .92) / NY) * s.k) / s.k), sw = NX * cell, sh = NY * cell, spare = f.w - b * 2 - sw - pw, gap0 = flat ? Math.min(spare, f.w * .2) : Math.min(spare, -lap * .3), edge = (spare - gap0) / 2, snap = v => Math.round(v * s.k) / s.k, sx = snap(f.x + b + edge), sy = snap(flat ? top + b + (H - sh - b * 2) * .3 : top + b), px = snap(sx + sw + b + gap0), py = snap(top + H - ph);
    quiet(s, .8); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = s.ink; g.imageSmoothingEnabled = false;

    // the screen, showing a new frame every time
    const now = Math.floor(t / run.every), pic = frame(s, now), foot0 = Math.min(top + H, sy + sh + b + (flat ? H * .12 : H * .11)); g.beginPath(); g.moveTo(sx + sw * .42, sy + sh); g.lineTo(sx + sw * .42, foot0); g.moveTo(sx + sw * .58, sy + sh); g.lineTo(sx + sw * .58, foot0); g.moveTo(sx + sw * .3, foot0); g.lineTo(sx + sw * .7, foot0); stroke(n ? 1.3 : 1.8, 1);
    slab(g, sx - b, sy - b, sw + b * 2, sh + b * 2, b * 1.6); g.fillStyle = s.dark; g.globalAlpha = 1; g.fill(); stroke(n ? 1.3 : 1.8, 1); g.fillStyle = s.ink; g.drawImage(pic, sx, sy, sw, sh);
    // its light, on the way to the phone's camera
    const lx = px + pw / 2, ly = py + pw * .115, pulse = whole ? .25 : 1 - ease(0, run.every * .8, t - now * run.every); g.beginPath(); g.moveTo(sx + sw + b, sy - b * .2); g.lineTo(lx, ly); g.lineTo(sx + sw + b, sy + sh + b * .2); g.globalAlpha = .08 + .2 * pulse; g.fill(); stroke(n ? .8 : 1, .35 + .4 * pulse);

    // the phone
    slab(g, px, py, pw, ph, pw * .15); g.fillStyle = s.paper; g.globalAlpha = 1; g.strokeStyle = s.paper; g.lineWidth = n ? 7 : 12; g.stroke(); g.fill(); g.strokeStyle = s.ink; stroke(n ? 1.6 : 2.4, 1); g.fillStyle = s.ink;
    const u = Math.floor((pw * .84) / SIDE * s.k) / s.k, gw = u * SIDE, gx = Math.round((px + (pw - gw) / 2) * s.k) / s.k, gy = Math.round((py + pw * .27) * s.k) / s.k, art = logo(s, gw), q = art.width / SIDE, shut = whole ? ease(.05, .4, since) : 0, gap = (n ? 1 : 2) * (1 - shut), clean = ease(run.end - .45, run.end - .05, t);
    const last = run.log.filter(p => !p.bad && p.id >= K && t >= p.at && t < p.at + .5 && !whole); // mixes that just came in: which of the missing chunks are in there?
    for (let c = 0; c < K; c++) {
      const x = gx + c % SIDE * u, y = gy + Math.floor(c / SIDE) * u, a = clamp((t - run.when[c]) / .22), pop = a <= 0 ? 0 : run.direct[c] ? 1 + .35 * Math.sin(a * Math.PI) * (1 - a) : a; // Turbo's own chunks land one at a time. The rest all turn up together
      if (a < 1) { const lit = last.reduce((m, p) => (p.of.includes(c) ? Math.max(m, 1 - (t - p.at) / .5) : m), 0), z = u * (.3 + .3 * lit); g.globalAlpha = (.34 + .66 * lit) * (1 - a); g.fillRect(x + (u - z) / 2, y + (u - z) / 2, z, z); }
      if (pop > 0) { const w = (u - gap) * pop; g.globalAlpha = 1 - clean; g.drawImage(art, c % SIDE * q, Math.floor(c / SIDE) * q, q, q, x + (u - w) / 2, y + (u - w) / 2, w, w); }
    }
    // how much it has. When it has enough, it has everything
    const seen = run.log.filter(p => p.at <= t), got = whole ? run.got : seen.reduce((m, p) => (p.bad ? m : Math.max(m, p.got)), 0), lost = run.log.reduce((m, p) => m + (p.bad && p.from + .3 <= Math.min(t, run.done) ? 1 : 0), 0), cy = (gy + gw + py + ph) / 2, r = Math.min(pw * .19, (py + ph - gy - gw) * .33), ok = whole ? clamp(since / .35) : 0;
    g.beginPath(); g.arc(lx, cy, r, 0, TAU); stroke(n ? 2 : 3.4, .28 * (1 - clean) + .28 * clean); if (got && !clean) { g.beginPath(); g.arc(lx, cy, r, -TAU / 4, -TAU / 4 + TAU * got / K); stroke(n ? 2 : 3.4, 1); }
    if (whole && !clean) { g.globalAlpha = 1; g.beginPath(); g.arc(lx, cy, r * (1 - (1 - ok) ** 3), 0, TAU); g.fill(); const v = ease(.2, .5, since); if (v > 0) { g.strokeStyle = s.paper; g.beginPath(); g.moveTo(lx - r * .42, cy + r * .03); g.lineTo(lx - r * .42 + r * .3 * Math.min(1, v * 2.5), cy + r * .03 + r * .3 * Math.min(1, v * 2.5)); if (v > .4) g.lineTo(lx - r * .12 + r * .56 * (v - .4) / .6, cy + r * .33 - r * .64 * (v - .4) / .6); stroke(n ? 2.2 : 3.6, 1); g.strokeStyle = s.ink; } if (since < .6) { g.beginPath(); g.arc(lx, cy, r * (1 + since * 2.4), 0, TAU); stroke(1.2, 1 - since / .6); } } else if (!n && !clean) say(s, String(got), lx, cy + 5, { align: 'center', size: 13 });
    g.globalAlpha = 1; g.fillStyle = s.ink; g.beginPath(); g.arc(lx, ly, n ? 2.2 : 4, 0, TAU); g.fill(); g.beginPath(); g.arc(lx, ly, (n ? 4 : 7.5) + 2 * pulse, 0, TAU); stroke(n ? .9 : 1.3, .5 + .5 * pulse);

    // tiles in flight: into the camera and on to where they belong. The ones that don't make it fall apart
    for (const p of run.log) {
      const w = (t - p.from) / (p.at - p.from); if (w <= 0 || w >= 1 || whole) continue; const col = p.k % 3, row = Math.floor(p.k / 3), T = TILE * cell, x0 = sx + (IN0 + col * TILE) * cell + T / 2, y0 = sy + (IN0 + row * TILE) * cell + T / 2, img = frame(s, p.f), X = IN0 + col * TILE, Y = IN0 + row * TILE;
      if (p.bad) { const e = w * w * .42, x = mix(x0, lx, e), y = mix(y0, ly, e), z = T * (1 - e * .8) / 3; for (let i = 0; i < 9; i++) { const a = i % 3 - 1, c = Math.floor(i / 3) - 1, far = 1 + w * w * 2.2, h = z * (1 - w * .75), dy = w * w * T * .5; g.globalAlpha = (1 - w) ** 1.2; g.drawImage(img, X + i % 3 * 10, Y + Math.floor(i / 3) * 10, 10, 10, x + a * z * far - h / 2, y + c * z * far - h / 2 + dy, h, h); } g.globalAlpha = 1; continue; }
      const c = p.id < K ? p.id : -1, e = Math.min(1, w / .72), v = e * e * (3 - 2 * e); let x = mix(x0, lx, v), y = mix(y0, ly, v), z = mix(T, n ? 5 : 9, v); if (w > .72 && c >= 0) { const h = (w - .72) / .28; x = mix(lx, gx + (c % SIDE + .5) * u, h); y = mix(ly, gy + (Math.floor(c / SIDE) + .5) * u, h); z = mix(n ? 5 : 9, u - gap, h); } else if (w > .72) z *= 1 - (w - .72) / .28;
      g.globalAlpha = 1; g.drawImage(img, X, Y, TILE, TILE, x - z / 2, y - z / 2, z, z); g.beginPath(); g.rect(x - z / 2 - .5, y - z / 2 - .5, z + 1, z + 1); stroke(n ? 1 : 1.5, 1);
    }

    // a mark for every packet it has: solid for one of the file's own chunks, half as tall for a mix
    const step = f.w / (K - .38); let i = 0; const marks = run.log.filter(p => !p.bad && p.got > 0 && p.at <= t && !(whole && p.at > run.done)); for (const p of marks) if (p.got === i + 1) { const h = (p.id < K ? 1 : .55) * f.tall * clamp((t - p.at) / .12); g.globalAlpha = 1 - clean; g.fillRect(f.x + i * step, f.bottom - h, step * .62, h); i++; } g.globalAlpha = .45; for (let j = clean ? 0 : i; j < K; j++) g.fillRect(f.x + j * step, f.bottom - 2, step * .42, 2);
    readout(s, whole ? `whole from ${got} packets` : `${got} packets in, ${K} needed`, `${lost} lost`, 1);
  }
  return me;
}
