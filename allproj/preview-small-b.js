// The other small previews for the rows of the all-projects page: one idea each, and it has to read at 96 by 72.
import { TAU, clamp, mix, ease, seeded, span, snap, out, ink, path, block, spot, tickmark, say, quiet, tick } from './preview-kit.js';

const tiny = s => s.W < 140, thick = s => (tiny(s) ? 1.3 : 1.8), hush = s => quiet(s, .9);

/* Argument Map: part of the project's sample case, laid out left to right like the page does it. Solid boxes are claims, hollow ones are reasons, round ones are evidence.
   The weak link is the one it marks "overgeneralizes": a story about one café, holding up a claim about how everybody spends */
const POINTS = [['m', 0, 2, 'c'], ['a1', 1, .5, 'c'], ['a2', 1, 2.5, 'c'], ['a3', 1, 4, 'c'], ['r1', 2, 0, 'r'], ['e2', 2, 1, 'e'], ['r2', 2, 2.5, 'r'], ['r5', 2, 4, 'r'], ['e3', 3, 2, 'e'], ['e4', 3, 3, 'e']], HOLDS = [['a1', 'm'], ['a2', 'm'], ['a3', 'm'], ['r1', 'a1'], ['e2', 'a1'], ['r2', 'a2'], ['r5', 'a3'], ['e3', 'r2'], ['e4', 'r2']], WEAK = 'e4';
export function argmap() {
  const me = { t: 1.4, hold: false, paint }, LOOP = 8.6, SHAKE = 3.6, SNAP = 4.7;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, LOOP, 4.4), w = n ? 14 : 27, h = n ? 8 : 13, x0 = n ? 6 : 16, gap = (W - x0 * 2 - w) / 3, y0 = n ? 11 : 17, step = (H - y0 * 2) / 4, show = me.hold ? 1 : 1 - ease(LOOP - .5, LOOP - .05, t); hush(s);
    const born = c => -.3 + c * .55 - (c ? 0 : 9), at = Object.fromEntries(POINTS.map(([id, c, r, kind]) => { const fall = id === WEAK ? clamp((t - SNAP) / .9) : 0, shake = id === WEAK && t > SHAKE && t < SNAP ? Math.sin(t * 46) * ease(SHAKE, SNAP, t) * (n ? 1 : 1.8) : 0; return [id, { x: x0 + c * gap + w / 2 + fall * (n ? 3 : 6), y: y0 + r * step + shake + fall * fall * H * .55, a: ease(born(c), born(c) + .3, t) * (1 - fall ** 4), z: snap(born(c), born(c) + .42, t), kind, tilt: fall * .7 }]; }));
    for (const [from, to] of HOLDS) { const a = at[from], b = at[to], c = POINTS.find(p => p[0] === from)[1], u = ease(born(c) + .1, born(c) + .55, t); if (!u) continue; const bx = b.x + w / 2, ax = a.x - w / 2, mx = (ax + bx) / 2, weak = from === WEAK, L = []; for (let i = 0; i <= 14; i++) { const v = i / 14 * u, q = 1 - v; L.push([bx * q ** 3 + 3 * mx * q * q * v + 3 * mx * q * v * v + ax * v ** 3, b.y * (q ** 3 + 3 * q * q * v) + a.y * (3 * q * v * v + v ** 3)]); } const gone = weak && t > SNAP; if (!gone) { g.beginPath(); path(g, L); weak && t > SHAKE - .5 ? ink(g, k, 1, [n ? 2 : 3.2, n ? 3 : 4.4]) : ink(g, k, .85 * show); } else { const v = clamp((t - SNAP) / .5), stub = L.slice(0, 5).map(p => [p[0], p[1] + v * (n ? 1 : 2)]); g.beginPath(); path(g, stub); ink(g, k, (1 - .3 * v) * show, [n ? 2 : 3.2, n ? 3 : 4.4]); } }
    if (t > SNAP && t < SNAP + .5) { const v = (t - SNAP) / .5, x = (at.r2.x + x0 + 3 * gap + w / 2) / 2, y = y0 + 2.8 * step; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, r = (n ? 4 : 7) * (.5 + v), q = r + (n ? 3 : 5) * (1 - v); path(g, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * q, y + Math.sin(a) * q]]); } ink(g, k, 1 - v); }
    const lost = ease(SNAP + .2, SNAP + .8, t); for (const [id] of POINTS) { const { x, y, a, z, kind, tilt } = at[id], A = a * (id === 'm' ? 1 : show) * (id === 'r2' || id === 'a2' ? 1 - .5 * lost : 1); if (A < .02) continue; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(z, z); g.beginPath(); block(g, -w / 2, -h / 2, w, h, kind === 'e' ? h / 2 : n ? 1.6 : 3); g.globalAlpha = 1 * Math.min(1, a * 3); g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; if (kind === 'c') { g.globalAlpha = A; g.fill(); } ink(g, k, A); if (!n) { g.strokeStyle = kind === 'c' ? s.paper : s.ink; g.beginPath(); path(g, [[-w * .28, 0], [w * (kind === 'e' ? .1 : .28), 0]]); ink(g, 1.4, A * .8); g.strokeStyle = s.ink; } g.restore(); }
  }
  return me;
}

/* Sorting Library: three of its algorithms, each really running on the same shuffled bars. The solid ones are the two it's comparing or swapping */
const SORTS = {
  quick(a, see, swap) { const go = (l, h) => { if (l >= h) return; let i = l; for (let j = l; j < h; j++) { see(j, h); if (a[j] < a[h]) { if (i !== j) swap(i, j); i++; } } if (i !== h) swap(i, h); go(l, i - 1); go(i + 1, h); }; go(0, a.length - 1); },
  shell(a, see, swap) { for (let gap = a.length >> 1; gap; gap >>= 1) for (let i = gap; i < a.length; i++) for (let j = i; j >= gap; j -= gap) { see(j - gap, j); if (a[j - gap] <= a[j]) break; swap(j - gap, j); } },
  heap(a, see, swap) { const n = a.length, down = (i, e) => { for (;;) { let c = 2 * i + 1; if (c >= e) return; if (c + 1 < e) { see(c, c + 1); if (a[c + 1] > a[c]) c++; } see(i, c); if (a[i] >= a[c]) return; swap(i, c); i = c; } }; for (let i = (n >> 1) - 1; i >= 0; i--) down(i, n); for (let e = n - 1; e > 0; e--) { swap(0, e); down(0, e); } },
};
export function sorting() {
  const me = { t: 0, hold: false, paint }, names = Object.keys(SORTS), IN = .45, RUN = 3.5, EACH = IN + RUN + 1.05, runs = {}; let X = null, was = '';
  const record = (name, n) => runs[name + n] ||= (() => { const r = seeded(n * 7 + 3), a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const steps = [{ a: [...a], i: -1, j: -1 }]; SORTS[name](a, (i, j) => steps.push({ a: [...a], i, j }), (i, j) => { [a[i], a[j]] = [a[j], a[i]]; steps.push({ a: [...a], i, j }); }); return steps; })();
  function paint(s, dt) {
    const { g, W, H } = s, tn = tiny(s), n = tn ? 13 : 20, t = tick(me, dt, EACH * names.length, IN + RUN * .55), name = names[Math.floor(t / EACH)], u = t % EACH, steps = record(name, n), at = clamp((u - IN) / RUN), i = Math.min(steps.length - 1, Math.floor(at * (steps.length - 1) + .001)), now = steps[i], done = at >= 1; hush(s);
    const pad = tn ? 8 : 18, low = H - (tn ? 9 : 15), tall = H - (tn ? 18 : 30), cell = (W - pad * 2) / n, w = cell * (tn ? .62 : .6); if (!X || X.length !== n) X = Array.from({ length: n }, (_, v) => steps[0].a.indexOf(v)); const place = Array(n); now.a.forEach((v, p) => { place[v] = p; }); const f = me.hold ? 1 : 1 - Math.exp(-dt * (u < IN ? 11 : 26)); X = X.map((x, v) => x + (place[v] - x) * f);
    const wave = (u - IN - RUN) / .7; for (const hot of [0, 1]) { g.beginPath(); for (let v = 0; v < n; v++) { const p = place[v], busy = !done && u > IN && (p === now.i || p === now.j), lit = busy || (done && wave * n * 1.15 > p && u < EACH - .1); if (+lit !== hot) continue; const h = tall * (.1 + .9 * (v + 1) / n), x = pad + X[v] * cell + (cell - w) / 2; g.rect(x, low - h, w, h); } if (hot) { g.globalAlpha = 1; g.fill(); } else { g.globalAlpha = .22; g.fill(); ink(g, tn ? .9 : 1.2, .8); } }
    if (!tn) { g.beginPath(); path(g, [[pad, low + 4], [W - pad, low + 4]]); ink(g, 1.2, .5); }
  }
  return me;
}

/* Brilliant Response: a text comes in, three replies come back, and you send the one you like */
export function brilliant() {
  const me = { t: 2.2, hold: false, paint }, LOOP = 8.8, PICK = 4.9, SEND = 5.7;
  const bubble = (g, x, y, w, h, r, left) => { const q = r * .5, m = left ? v => x + w - v : v => x + v, b = y + h; g.moveTo(m(r), y); g.lineTo(m(w - r), y); g.quadraticCurveTo(m(w), y, m(w), y + r); g.lineTo(m(w), b - r * .9); g.quadraticCurveTo(m(w), b - r * .2, m(w + q), b); g.quadraticCurveTo(m(w - r * .1), b + r * .12, m(w - r * .5), b - r * .16); g.quadraticCurveTo(m(w - r * .8), b, m(w - r * 1.2), b); g.lineTo(m(r), b); g.quadraticCurveTo(m(0), b, m(0), b - r); g.lineTo(m(0), y + r); g.quadraticCurveTo(m(0), y, m(r), y); g.closePath(); }; // the tail is at the bottom, on the side of whoever says it
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, LOOP, 5.4), pad = n ? 7 : 18, show = me.hold ? 1 : 1 - ease(LOOP - .5, LOOP - .05, t); hush(s);
    const lw = n ? 32 : 66, lh = n ? 24 : 40, lx = pad, ly = (H - lh) / 2, lines = me.hold ? 1 : ease(.15, .75, t) * show; g.beginPath(); bubble(g, lx, ly, lw, lh, n ? 6 : 10, true); g.globalAlpha = 1; g.fill(); g.strokeStyle = s.paper; { const m = n ? 6.5 : 13; g.beginPath(); [[.76, .29], [.76, .53], [.42, .77]].forEach(([q, v], i) => { const a = clamp(lines * 1.6 - i * .3); if (a) path(g, [[lx + m, ly + lh * v], [lx + m + (lw - m * 2) * q / .76 * a, ly + lh * v]]); }); ink(g, n ? 2 : 3, 1); } g.strokeStyle = s.ink;
    // it thinks for a moment
    const rx = pad + lw + (n ? 9 : 26), rw = W - pad - rx, rh = n ? 15 : 22, step = (H - (n ? 12 : 20) - rh) / 2, top = n ? 6 : 10, think = span(.75, .95, 1.75, 1.95, t); if (think > 0) { g.beginPath(); for (let i = 0; i < 3; i++) spot(g, rx + rw / 2 + (i - 1) * (n ? 7 : 11), H / 2 - Math.max(0, Math.sin(t * 9 - i * .9)) * (n ? 3 : 5), n ? 1.9 : 3); g.globalAlpha = think; g.fill(); }
    // short, middling and long. The middle one gets picked
    const send = ease(SEND, SEND + .6, t); [.62, .84, 1].forEach((q, i) => { const b = 1.95 + i * .32, z = snap(b, b + .42, t), mine = i === 1, on = mine ? ease(PICK, PICK + .25, t) : 0, fade = mine ? 1 : 1 - ease(PICK + .2, PICK + .7, t) * .85, A = ease(b, b + .12, t) * show * (mine ? 1 : fade * (1 - send)); if (A < .02) return; const w = rw * q, x = W - pad - w, y = top + i * step; g.save(); g.translate(x + w, y + rh); const press = mine ? 1 - .06 * span(PICK - .1, PICK, PICK + .05, PICK + .25, t) + .04 * send : 1; g.scale(z * press, z * press); g.translate(-x - w, -y - rh); g.beginPath(); bubble(g, x, y, w, rh, n ? 5 : 8, false); g.globalAlpha = Math.min(1, A * 3); g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; g.globalAlpha = A * on; g.fill(); ink(g, k, A); g.strokeStyle = on > .5 ? s.paper : s.ink; g.beginPath(); const m = n ? 5 : 9; path(g, [[x + m, y + rh / 2], [x + w - m - (mine && on > .5 ? (n ? 8 : 15) : 0), y + rh / 2]]); ink(g, n ? 1.8 : 2.6, A); if (mine && on > .5) { g.beginPath(); tickmark(g, x + w - (n ? 7 : 12), y + rh / 2, n ? 4.6 : 7.5, clamp((t - PICK - .15) / .3)); ink(g, k * 1.1, A); } g.strokeStyle = s.ink; g.restore(); });
  }
  return me;
}

/* Password Check: one that only looks strong, and one that is. The levels are the page's own answers after every letter: very weak, weak, fair, strong, very strong.
   Plain math gives the first one 85 bits. It's a known word and a year, so the page gives it 19 */
const WORDS = [{ w: 'P@ssw0rd2024!', bits: [5, 12, 19, 9, 16, 17, 17, 4, 11, 17, 17, 17, 19], known: [[0, 8], [8, 12]] }, { w: 'vT9#kQw2&Lz7mX', bits: [5, 11, 18, 26, 33, 39, 46, 53, 59, 66, 72, 79, 85, 92], known: [] }], LEVEL = b => (b < 28 ? 0 : b < 40 ? 1 : b < 60 ? 2 : b < 80 ? 3 : 4);
export function password() {
  const me = { t: 1.2, hold: false, paint }, EACH = 5; let level = 0;
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, EACH * 2, EACH + 3.6), { w, bits, known } = WORDS[Math.floor(t / EACH)], u = t % EACH, typed = Math.floor(clamp((u - .35) / 1.9) * w.length + .001), show = me.hold ? 1 : 1 - ease(EACH - .4, EACH - .1, u), pad = n ? 7 : 16, bw = W - pad * 2, bh = n ? 24 : 36, y = n ? 12 : 20, size = n ? 0 : 12, cell = (bw - (n ? 12 : 22)) / 14.4, x = pad + (n ? 6 : 11); hush(s);
    g.beginPath(); block(g, pad, y, bw, bh, n ? 6 : 10); ink(g, k, 1); const mid = y + bh / 2; g.beginPath(); for (let i = 0; i < typed; i++) { const cx = x + (i + .5) * cell, a = me.hold ? 1 : out(0, .16, u - .35 - i / w.length * 1.9); if (n) spot(g, cx, mid, 2 * a); else say(s, w[i], cx, mid + 4.3, { size, weight: 500, align: 'center', alpha: a * show }); } if (n) { g.globalAlpha = show; g.fill(); }
    if (u < 2.6 && Math.floor(u * 2.6) % 2 === 0) { const cx = x + typed * cell + 2; g.beginPath(); path(g, [[cx, mid - bh * .24], [cx, mid + bh * .24]]); ink(g, k, .9); }
    // the bits that everybody tries first
    known.forEach(([a, b], i) => { const v = ease(2.45 + i * .25, 2.8 + i * .25, u) * show; if (!v) return; const x0 = x + a * cell + 1.5, x1 = x + b * cell - 1.5; g.beginPath(); path(g, [[x0, mid + bh * .3], [mix(x0, x1, v), mid + bh * .3]]); ink(g, n ? 1.6 : 2.2, v); });
    // five steps from very weak to very strong
    const b = typed ? bits[typed - 1] : 0, L = typed ? LEVEL(b) + 1 : 0; level = me.hold ? L : level + ((show > .5 ? L : 0) - level) * (1 - Math.exp(-dt * 11)); const gap = n ? 2.5 : 5, c5 = (bw + gap) / 5, my = H - (n ? 22 : 33), mh = n ? 9 : 13; for (let i = 0; i < 5; i++) { const X = pad + i * c5, w5 = c5 - gap, a = clamp(level - i); g.beginPath(); block(g, X, my, w5, mh, n ? 2 : 3); ink(g, n ? 1 : 1.3, mix(.45, 1, a)); if (a > .02) { g.save(); g.clip(); g.beginPath(); g.rect(X, my, w5 * a, mh); g.globalAlpha = 1; g.fill(); g.restore(); } }
  }
  return me;
}

/* MLA Checker: the top of an essay, and the four things it fixes most: one-inch margins, the name and page number in the corner, a centred title, double spacing with every paragraph indented half an inch */
export function mla() {
  const me = { t: 1.1, hold: false, paint }, LOOP = 8.4;
  const ROWS = [{ w: .2, bad: [.02, 0] }, { w: .27, bad: [.02, 0] }, { w: .16, bad: [.05, 0] }, { w: .24, bad: [.02, 0] }, { w: .4, mid: true, bad: [0, 0] }, { w: .5, in: 1, bad: [0, .1] }, { w: 1, bad: [-.05, .12] }, { w: 1, bad: [-.05, .03] }, { w: .55, bad: [-.05, 0] }, { w: .5, in: 1, bad: [0, .1] }, { w: 1, bad: [-.05, .12] }]; // the essay, line by line: how much of the width between the margins it fills, and how it was set before
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, LOOP, 5), pw = n ? 74 : 138, x = (W - pw) / 2, y = n ? 8 : 12, inch = pw / 8.5, L = x + inch, R = x + pw - inch, w = R - L, show = me.hold ? 1 : 1 - ease(LOOP - .55, LOOP - .1, t); hush(s);
    g.beginPath(); g.moveTo(x, H + 4); g.lineTo(x, y + 5); g.arcTo(x, y, x + 5, y, 5); g.lineTo(x + pw - 5, y); g.arcTo(x + pw, y, x + pw, y + 5, 5); g.lineTo(x + pw, H + 4); g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; ink(g, k, 1);
    // the margins, an inch on every side
    const guide = span(.8, 1.2, 5.6, 6.2, t); g.beginPath(); const m = n ? inch * .92 : inch; path(g, [[L, y], [L, H]]); path(g, [[R, y], [R, H]]); path(g, [[x, y + m], [x + pw, y + m]]); ink(g, n ? .8 : 1, .6 * guide, [2, 3]);
    const th = n ? 2.4 : 3.6, one = n ? 4.3 : 6.1, two = n ? 6 : 8.9; ROWS.forEach((r, i) => {
      const at = 1.35 + i * .2, u = me.hold ? 1 : snap(at, at + .5, t) * show, a0 = L + w * r.bad[0], a1 = a0 + w * (r.w + r.bad[1]), b0 = r.mid ? L + w * (1 - r.w) / 2 : L + (r.in ? inch * (n ? .8 : .5) * 1.2 : 0), b1 = r.mid ? b0 + w * r.w : r.in ? R : L + w * r.w, Y = mix(y + m * .62 + i * one, y + m + th / 2 + (n ? 1 : 2) + i * two, u), fix = me.hold ? 1 : clamp((t - at) / .5), hot = t > at && t < at + .55; if (Y > H + 4) return; g.beginPath(); path(g, [[mix(a0, b0, u) + th / 2, Y], [mix(a1, b1, u) - th / 2, Y]]); ink(g, th, hot ? 1 : mix(.45, i < 5 ? 1 : .8, Math.min(fix, show)));
    });
    // name and page number, half an inch from the top
    const u = me.hold ? 1 : snap(3.7, 4.1, t) * show; if (u > .01) { g.beginPath(); path(g, [[R - w * .22 * u, y + m * .5], [R, y + m * .5]]); ink(g, th, Math.min(1, u)); }
    const c = me.hold ? 1 : span(4.5, 4.7, LOOP - .55, LOOP - .3, t); if (c > 0) { const r = n ? 8.5 : 14, cx = x + pw + (n ? -3 : 2), cy = H - (n ? 15 : 25), z = me.hold ? 1 : snap(4.5, 4.9, t); g.beginPath(); spot(g, cx, cy, r * z + 2.5); g.fillStyle = s.paper; g.globalAlpha = 1; g.fill(); g.fillStyle = s.ink; g.beginPath(); spot(g, cx, cy, r * z); g.globalAlpha = c; g.fill(); g.strokeStyle = s.paper; g.beginPath(); tickmark(g, cx, cy, r, clamp((t - 4.65) / .3)); ink(g, k * 1.4, c); g.strokeStyle = s.ink; }
  }
  return me;
}

/* Flashcard Generator: a deck of cards. The question, then the answer on the back, then the next one */
export function cards() {
  const me = { t: 0, hold: false, paint }, EACH = 3.7; 
  function paint(s, dt) {
    const { g, W, H } = s, n = tiny(s), k = thick(s), t = tick(me, dt, EACH * 4, 1.1), i = Math.floor(t / EACH), u = t % EACH, w = n ? 58 : 104, h = n ? 40 : 66, cx = W / 2 + (n ? 0 : 0), cy = H / 2 + (n ? 2 : 4), off = n ? 4 : 6.5, next = ease(EACH - .62, EACH - .04, u), flip = ease(1.15, 1.8, u), r = n ? 5 : 9; hush(s);
    const face = (back, sq, dx, dy, tilt, a, i) => { // sq: how wide it looks while it turns
      const W2 = w / 2 * Math.abs(sq), sk = (1 - Math.abs(sq)) * h * .07 * Math.sign(sq || 1), X = x => cx + dx + x / (w / 2) * W2, Y = (x, y) => cy + dy + y * (1 + x / (w / 2) * sk / h * 2), box = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [X(x), Y(x, y)]); g.save(); g.translate(cx, cy); g.rotate(tilt); g.translate(-cx, -cy); g.beginPath(); if (Math.abs(sq) > .98) block(g, X(-w / 2), cy + dy - h / 2, w, h, r); else path(g, box, true); g.lineWidth = 5; g.strokeStyle = s.paper; g.globalAlpha = a; g.stroke(); g.fillStyle = back ? s.ink : s.paper; g.fill(); g.strokeStyle = s.ink; ink(g, k * 1.15, a);
      const c = back ? s.paper : s.ink; g.fillStyle = g.strokeStyle = c; g.save(); g.translate(cx + dx, cy + dy); g.scale(Math.abs(sq), 1); const m = n ? 7 : 13; say(s, back ? 'A' : 'Q', -w / 2 + m, -h / 2 + m + (n ? 8 : 10), { size: n ? 13 : 19, weight: 500, color: c, alpha: a }); g.strokeStyle = c; g.beginPath(); (back ? [[0, .42 + .1 * (i % 2)]] : [[0, .8 - .12 * (i % 2)], [1, .5 + .1 * (i % 3)]]).forEach(([q, v]) => { const y = h / 2 - m - (n ? 1 : 2) - (back ? (n ? 3 : 5) : (1 - q) * (n ? 7 : 12)); path(g, [[-w / 2 + m + 1, y], [-w / 2 + m + (w - m * 2) * v, y]]); }); ink(g, back ? (n ? 4 : 6.5) : n ? 2 : 3, a); g.restore(); g.restore(); g.fillStyle = g.strokeStyle = s.ink; };
    // the ones still to come
    for (let j = 2; j >= 1; j--) { const d = j - next, a = j === 2 ? .55 + .45 * next : 1; if (j === 1 && next > 0) { face(false, 1, d * off, -d * off, 0, 1, i + 1); continue; } g.beginPath(); block(g, cx - w / 2 + d * off, cy - h / 2 - d * off, w, h, r); g.globalAlpha = 1; g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; ink(g, k, a * (j === 2 ? .7 : .9)); }
    const sq = Math.cos(flip * Math.PI), back = flip > .5, lift = -Math.sin(flip * Math.PI) * (n ? 3 : 6); if (next < 1) face(back, sq || .01, -next * (W + w) * .56, lift, -next * .16, 1, i); // off to the left, all the way out
  }
  return me;
}
