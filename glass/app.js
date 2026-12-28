// Everything that moves. You break the pane, and the name is what's left of it. Scroll on and the name falls to pieces and fills up the number, one piece for every person.
// That one step is forced and plays to its end. From there on it's an ordinary page, with glass in it.
import { Stage } from './stage.js?v=7';
import { Pane } from './pane.js?v=7';
import { Marbles, Crumbs } from './marbles.js?v=7';
import { write, wide, read, mask, shatter, pour } from './shapes.js?v=7';
import * as sound from './sound.js?v=7';

const d = document, html = d.documentElement, $ = id => d.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, soft = t => t * t * (3 - 2 * t);
const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LETGO = .27, HEAT = 1.0, ACROSS = .85, UPWARD = .42;             // seconds: from the last hit until the pane lets go, until the heat comes, and how long the heat takes over the name and up the number
const ICE = [.36, .46, .53], HOT = [.95, .34, .09], HAZE = [.55, .068, .080, .089];

export async function start() {
  const cv = $('glass'), main = d.querySelector('main'), hi = $('hi'), people = $('people'), num = $('num'), contact = $('contact'), ul = contact.querySelector('ul'), h2 = contact.querySelector('h2'), tapper = $('tap'), rnd = Math.random, app = {};
  const S = new Stage(cv), gl = S.gl, pane = new Pane(gl, rnd), crumbs = new Crumbs(gl), balls = new Marbles([...ul.querySelectorAll('.marble')], (what, v, a, b) => { const pan = (b ? (a.x + b.x) / 2 : a.x) / W * 2 - 1; if (what === 'glass') { sound.clink(v, pan, a.i + b.i); if (v > .5) S.glow = [(a.x + b.x) / 2, (a.y + b.y) / 2, R * .3, v * .4]; } else sound.thud(v, pan); if (v > .25) buzz(v > .6 ? 10 : 5); });
  let W = 0, H = 0, h0 = 0, M = 150, R = 0, quality = 1, name = [], digits = [], slabs = [], n = count(), sheet = null, etch = null, etchAt = [0, 0, 1, 1], luck = null, bits = null, P = null, letters = null;
  function count() { return clamp(window.peopleCount || +num.textContent.replace(/\D/g, '') || 3525, 400, 9000) | 0; }
  const probe = v => { const e = d.createElement('i'); e.style.cssText = `position:absolute;visibility:hidden;width:0;height:var(${v})`; d.body.append(e); return e; }, all = probe('--L'), free = probe('--S');

  /* ---------- what's where. Everything stands where its text stands. Counted from the top of the start, even when that's out of the way ---------- */
  let lift = 0, zone = 'start'; const at = () => scrollY + lift;                                      // zone: 'start', 'rest', or 'moving' from one to the other
  const spot = el => { let x = 0, y = lift; const w = el.offsetWidth, h = el.offsetHeight; for (let q = el; q && q !== d.body; q = q.offsetParent) { x += q.offsetLeft; y += q.offsetTop; } return [x, y, w, h]; }, px = (el, k) => parseFloat(getComputedStyle(el)[k]) || 0;
  const sharpen = () => { S.size(W, H, M, Math.min(Math.min(devicePixelRatio || 1, 2) * quality, Math.sqrt(5.4e6 / (W * (H + 2 * M))))); S.forget(); };
  function layout() {
    const tall = matchMedia('(max-aspect-ratio:9/10)').matches; W = html.clientWidth; H = all.offsetHeight; h0 = free.offsetHeight; if (lift) lift = H; R = Math.min(W, H); M = tall ? 160 : 110; html.style.setProperty('--M', M + 'px'); camAt = NaN; sharpen(); S.up = (H - h0) / 2;       // h0 is what's left of the screen under a phone browser's bars, H is all of it
    { const h1 = hi.querySelector('h1'), e = px(h1, 'fontSize'); name = [...h1.children].flatMap(t => { const [x, y] = spot(t); return write(t.textContent, x, y + .77 * e, e); }); }
    { const s = num.textContent; people.style.setProperty('--long', wide(s).toFixed(3)); const e = px(num, 'fontSize'), [x, y, w] = spot(num); digits = write(s, x + (w - wide(s) * e) / 2, y + .84 * e, e); }
    { const w = ul.offsetWidth, r = tall ? w / 6.06 : Math.min(w / 11.2, h0 * .16); contact.style.setProperty('--d', 2 * r + 'px'); contact.style.setProperty('--pile', (tall ? r * 3.76 : r * 2.03) + 'px'); const [x, y, , h] = spot(ul); balls.place(0, w, h, r); app.table = [x, y, h]; const t = contact.getBoundingClientRect(); void t; for (const el of balls.B) el.r = r; }
    slabs = [...main.querySelectorAll('.slab')].map(el => { const [x, y, w, h] = spot(el), r = Math.min(px(el, 'borderTopLeftRadius') || 24, h / 2); return { el, box: [x + w / 2, y + h / 2, w / 2, h / 2], r, bevel: Math.min(r * .5, 16), touch: null }; });
    { const size = W + 'x' + h0, m = Math.max(9, R * .024); if (pane.for !== size) { pane.for = size; pane.set(m, m, W - 2 * m, h0 - 2 * m, R * .10); } } if (sheet) { letters = mask(name, 2); pane.letters = letters; } engrave(); say(); app.bottom = d.body.offsetHeight + lift;
  }
  const inView = y => y + h0 * .92 > app.table[1] + app.table[2] * .55 || y + h0 > app.bottom - 8;      // there's enough of the table to see, or no more page to scroll
  const paper = (w, h, k) => { const c = d.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#fff'; g.textAlign = 'center'; return [c, g]; };
  function upload(t, c) { t = t || gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); return t; }
  function engrave() { // what to do, cut into the pane
    const two = W < 700, e = two ? Math.min(W * .19, h0 * .13) : Math.min(W * .085, h0 * .16), lines = two ? ['go on,', 'break it'] : ['go on, break it'], w = Math.min(W * .94, e * (two ? 4.4 : 7.6)), h = e * (two ? 2.3 : 1.4), [c, g] = paper(w, h, Math.min(3, S.dpr * 1.5)); g.font = `800 ${e}px Gabarito`; lines.forEach((s, i) => g.fillText(s, w / 2, e * (.95 + i * .96))); etch = upload(etch, c); etchAt = [W / 2 - w / 2, h0 * .5 - h * .5, w, h];
  }
  function say() { // the big words behind the marbles
    const e = px(h2, 'fontSize'), [x, y, w, h] = spot(h2), pad = e * .3, [c, g] = paper(w, h + 2 * pad, Math.min(2, S.dpr)); g.font = `800 ${e}px Gabarito`; g.textAlign = 'left'; for (const t of h2.children) { const [a, b] = spot(t); g.fillText(t.textContent, a - x, b - y + pad + e * .77); } S.words = upload(S.words, c); S.wordsAt = [x, y - pad, w, h + 2 * pad];
  }

  /* ---------- the pieces ---------- */
  const attr = (b, list, stride) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [i, c, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, stride, o); gl.vertexAttribDivisor(i, 1); } }, buffer = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; };
  let fuse = 9, done = 10; function build() { // anew, for this many people and this size of screen
    n = count(); const A = shatter(name, n, [[.3, .7], [.72, .3]], dice(11)), B = shatter(digits, n, [[.25, .6], [.7, .4]], dice(12)), r = dice(5), m = Math.min(A.length, B.length); P = pour(A.slice(0, m), B.slice(0, m), { start: .95, fill: .64, pull: 3 * H, rnd: r }); P.n = m; fuse = P.end + .12; done = fuse + UPWARD * 3.7;
    if (bits) { gl.deleteVertexArray(bits.v); bits.b.forEach(b => gl.deleteBuffer(b)); } const L = new Float32Array(m * 4).map(() => r()), b = [buffer(P.a), buffer(P.b), buffer(L), buffer(P.when)], v = gl.createVertexArray(); gl.bindVertexArray(v); attr(b[0], [[0, 4, 0], [1, 2, 16]], 24); attr(b[1], [[2, 4, 0], [3, 2, 16]], 24); attr(b[2], [[4, 4, 0]], 16); attr(b[3], [[5, 2, 0]], 8); gl.bindVertexArray(null); bits = { v, b }; luck = L; if (q > 0 && q > done - .5) q = done; rehearse();
  }
  // a graphics chip only gets a program ready the first time something is drawn with it, and that takes a moment. So everything is drawn once early on. Nobody sees it, the next frame paints over it
  let known = false; function rehearse() { if (known || !sheet) return; known = true; S.cam = at(); const a = S.shape('name', name, sheet), b = S.shape('num', digits, sheet); S.begin({ a, b }); S.blend(true); S.depth(true); word(a, 0, 100, 0, 0); shards(.5, 0, 12); slab(slabs[0]); marble(balls.B[0], 0); crumbs.burst(0, 0, 1, 5, 1); crumbs.L[0].t = .001; S.use(S.p.crumb); crumbs.draw(); glassPane('in', 1, 0); }

  /* ---------- the one forced step ---------- */
  const rest = d.querySelector('.rest'); let glide = null, q = 0, going = 0, way = 0, until = 0, pushed = 0, below = 0, mine = null, coast = 0, coastY = 0;                            // q: seconds into the fall from the name to the number
  const slide = (y0, y1, T, then) => { glide = { y0, y1, t: 0, T, then }; };
  function onward() { if (zone !== 'start' || mode !== 'open') return; zone = 'moving'; way = 1; until = clock + 1.6; slide(0, H, 1.15, null); hi.classList.add('gone'); }
  function arrive() { glide = null; zone = 'rest'; lift = H; html.classList.add('past'); html.classList.remove('hold'); scrollTo(0, 0); if (!mine) latch(false); const f = d.activeElement; if (f && rest.contains(f)) f.scrollIntoView({ block: 'center' }); }       // where you were isn't there any more, so nothing you see moves
  function home() { if (zone !== 'rest' || mode !== 'open') return; if (scrollY > 2) { slide(scrollY, 0, .5 + Math.min(.6, scrollY / 4000), home); return; } zone = 'moving'; way = -1; lift = 0; latch(true); html.classList.add('hold'); html.classList.remove('past'); scrollTo(0, H); slide(H, 0, 1.15, () => { zone = 'start'; way = 0; }); hi.classList.remove('gone'); }
  let watch = () => { const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -3% 0px' }); d.querySelectorAll('#now > .say').forEach(e => io.observe(e)); };
  function flow(dt) { const want = zone === 'rest' || way > 0 ? 1 : 0; if (!P) return; if (want && q < done) { if (going !== 1 && q < fuse - .2) sound.pour(q); going = 1; const was = q; q = Math.min(done, q + dt); if (was < fuse && q >= fuse) { sound.melt(.55); buzz([8, 40, 14]); } if (was < fuse + .55 && q >= fuse + .55) sound.whole(1); } else if (!want && q > 0) { if (going !== -1) { q = Math.min(q, fuse + UPWARD * 1.2); sound.rise(); } going = -1; q = Math.max(0, q - dt * 2.5); if (!q) sound.whole(2); } else going = 0; people.classList.toggle('there', q > fuse - .15); if (watch && (q > fuse + .6 || scrollY > H * .2)) { watch(); watch = null; } }

  /* ---------- breaking the pane ---------- */
  let mode = html.classList.contains('shut') ? 'pane' : 'open', mt = 0, clock = 0, stop = 0, kick = 0, kickDir = [0, 0], press = [0, 0, 0], pressing = 0, calm = 0, lastHit = -9, lastAt = -999, sweep = -1, warmth = mode === 'open' ? 99 : 0, freed = false, back = false, early = null;      // early: the last hit, if it came before the letters were there
  function hit(x, y) {
    const now = performance.now(); if (mode !== 'pane' || (clock - lastHit < .11 && now - lastAt < 110)) return false; const k = pane.hits.length; if (k > 3) return false; if (k === 3 && !(sheet && P)) { early = [x, y]; return false; } lastHit = clock; lastAt = now; x = clamp(x, 14, W - 14); y = clamp(y, 14, h0 - 14); pane.hit(x, y, k); stop = [.045, .055, .07, .09][k]; kick = [.45, .65, .95, 1.5][k]; const a = rnd() * 6.28; kickDir = [Math.cos(a), Math.sin(a)]; pressing = 0; press[2] = 0; S.flash = [.05, .07, .09, .11][k]; S.glowC = ICE; S.glow = [x, y, R * .5, [.5, .6, .8, 1.1][k]]; crumbs.burst(x, y, [10, 16, 26, 46][k], R * .012, R * 1.1); sound.crack(k, x / W * 2 - 1); buzz([14, 18, 26, [34, 26, 60]][k]); calm = 0;
    if (k === 3) { mode = 'cut'; mt = 0; freed = false; warmth = 0; app.at = [x, y]; html.classList.remove('shut'); tapper.remove(); scrollTo(0, 0); q = 0; } return true;
  }
  const buzz = p => { try { navigator.vibrate?.(p); } catch { /* not allowed */ } };
  function again() { if (mode !== 'open' || back) return; back = true; home(); }
  function shut() { back = false; mode = 'slide'; mt = 0; pane.set(...pane.box, pane.r); html.classList.add('closed'); hi.classList.remove('there'); }

  /* ---------- touching the glass ---------- */
  const taps = []; let taken = 0;
  function tap(x, y, k = .8) { // x, y: on the page
    calm = 0; const L = q === 0 ? name : q >= done ? digits : [], i = L.findIndex(c => { const [a, b, w, h] = c.at; return x > a && y > b && x < a + w && y < b + h; }); if (i >= 0 && warmth > 3 && (q > 0 || letters?.at(x, y))) { taps[taken++ % 6] = { x, y, t: 0, k }; crumbs.burst(x, y, 7, R * .010, R * .55); sound.tink(i, L.length, x / W * 2 - 1, k); buzz(9); }
    for (const s of slabs) { const [a, b, w, h] = s.box; if (Math.abs(x - a) < w && Math.abs(y - b) < h) { s.touch = [x, y, 0, 1]; sound.tink(3, 9, x / W * 2 - 1, .5); } } S.glowC = ICE; S.glow = [x, y, R * .34, Math.max(S.glow[3], .4 * k)];
  }
  function leave(x, y) { y += at(); crumbs.burst(x, y, 34, R * .014, R * 1.1); const b = balls.at(x - app.table[0], y - app.table[1]); if (b) b.heat = 1; for (const s of slabs) if (s.touch) s.touch[3] = 2.4; S.glowC = ICE; S.glow = [x, y, R * .6, 1.1]; sound.shatter(x / W * 2 - 1); buzz([20, 30, 30]); }

  /* ---------- a frame ---------- */
  let camWas = 0, speed = 0; function advance(dt) {
    clock += dt; mt += dt; S.clock = clock; let rate = 1; if (stop > 0) { stop -= dt; rate = 0; } kick *= Math.exp(-dt * 8.5); S.flash *= Math.exp(-dt * 11); S.glow[3] *= Math.exp(-dt * 3.2); calm += dt; press[2] += (pressing * .9 - press[2]) * (1 - Math.exp(-dt * (pressing ? 9 : 16)));
    const lx = lean.x + Math.sin(clock * .23) * .35, ly = lean.y + Math.sin(clock * .17 + 1) * .3; S.lean[0] += (lx - S.lean[0]) * (1 - Math.exp(-dt * 4)); S.lean[1] += (ly - S.lean[1]) * (1 - Math.exp(-dt * 4));
    if (mode === 'pane' || mode === 'cut') { if (mode === 'cut' && !freed && mt >= LETGO) { freed = true; pane.cut(...app.at, letters, name.flatMap(c => c.lines)); kick = Math.max(kick, .8); S.flash = .09; sound.fall(); buzz([20, 20, 40, 30, 60]); crumbs.burst(...app.at, 60, R * .013, R * 1.5); } for (let left = dt * rate; left > 1e-5; left -= .016) pane.step(Math.min(.016, left)); }
    if (mode === 'cut') { if (mt >= HEAT) { if (!warmth) sound.melt(1); warmth += dt; } if (warmth > ACROSS * 1.15 && html.classList.contains('closed')) { html.classList.remove('closed'); hi.classList.add('there'); sound.whole(0); buzz([10, 30, 18]); } if (warmth > ACROSS * 2.3 && mt > 2.6) opened(); } else if (mode === 'open') warmth = Math.min(99, warmth + dt);
    if (mode === 'slide') { if (mt >= .42 && mt - dt < .42) { kick = 1.1; kickDir = [.15, 1]; S.flash = .05; sound.thunk(); buzz([30, 20, 14]); } if (mt > .95) { mode = 'pane'; mt = 0; calm = 0; warmth = 0; d.body.append(tapper); html.classList.add('shut'); } }
    if (glide) { glide.t += dt; const t = clamp(glide.t / glide.T), then = glide.then; scrollTo(0, mix(glide.y0, glide.y1, soft(t))); if (t >= 1 && then) { glide = null; then(); } else if (t >= 1 && way > 0) { if (performance.now() - pushed > 130 || clock > until) { way = 0; arrive(); } } }       // it waits for the push that got you here to run out
    if (coast) { coastY += coast * dt; scrollTo(0, coastY); coast *= Math.exp(-dt / .33); if (Math.abs(coast) < 20 || coastY <= 0 || coastY > d.body.offsetHeight - innerHeight || zone !== 'rest') coast = 0; }
    const y = at(); speed += ((y - camWas) / Math.max(dt, .004) - speed) * (1 - Math.exp(-dt * 12)); camWas = y; if (scrollY > 0) below = performance.now(); if (mode === 'open') { flow(dt); if (back && zone === 'start' && !q) shut(); if (calm > 7 && sweep < 0) { sweep = 0; calm = 0; } } if (sweep >= 0) { sweep += dt / 1.5; if (sweep > 1) sweep = -1; }
    if (mode === 'open') { const [, ty, th] = app.table; if (!balls.down && inView(y)) balls.drop(y - ty); if (balls.down && zone === 'rest' && Math.abs(speed) > 900 && balls.awake === false && y + h0 > ty) { const v = clamp(speed * .10, -260, 260); for (const b of balls.B) balls.nudge(b, (rnd() - .5) * 60, -Math.abs(v) * (.5 + rnd() * .5)); } } balls.step(dt); crumbs.step(dt); for (const t of taps) t.t += dt; for (const s of slabs) if (s.touch) { s.touch[2] += dt; if (s.touch[2] > 1.4) s.touch = null; }
  }
  function opened() { mode = 'open'; mt = 0; pane.P = []; pane.n = pane.nIn = 0; sweep = 0; dispatchEvent(new Event('glassopen')); }

  /* the parts of a picture */
  const run = u => gl.uniform3f(u.uSweep, mix(-.25, 1.6, Math.max(0, sweep)), .10, sweep < 0 ? 0 : .30 * Math.sin(Math.PI * clamp(sweep)));
  function word(A, axis, front, width, mould) { const u = S.use(S.p.letter); S.bind(5, A.m.t, u.uMap); gl.uniform4f(u.uAt, ...A.at); gl.uniform4f(u.uMelt, front, Math.max(width, 1), axis, 0); gl.uniform1f(u.uMould, mould); run(u); S.fill(); }
  function shards(at, fused, most = P.n) { const u = S.use(S.p.bits), A = S.shapes.name, B = S.shapes.num; S.bind(5, A.m.t, u.uMapA); S.bind(6, B.m.t, u.uMapB); gl.uniform4f(u.uAtA, ...A.at); gl.uniform4f(u.uAtB, ...B.at); gl.uniform1f(u.uQ, at); gl.uniform1f(u.uFused, fused); gl.uniform1f(u.uSplit, Math.max(5, R * .016)); const T = new Float32Array(24); taps.forEach((t, i) => { if (t && t.t < 1.9) T.set([t.x, t.y, t.t, t.k], i * 4); }); gl.uniform4fv(u['uTap[0]'], T); gl.bindVertexArray(bits.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, most); }
  function slab(s) { const u = S.use(S.p.slab); gl.uniform4f(u.uBox, ...s.box); gl.uniform3f(u.uShape, s.r, s.bevel, 0); gl.uniform4f(u.uBody, ...HAZE); gl.uniform2f(u.uTilt, 0, 0); gl.uniform4f(u.uTouch, ...(s.touch || [0, 0, 0, 0])); run(u); S.fill(); }
  function marble(b, mirror) { const u = S.use(S.p.ball), [tx, ty, th] = app.table, y = mirror ? ty + 2 * th - b.y : ty + b.y; gl.uniform4f(u.uBall, tx + b.x, y, balls.r, mirror ? -1 : 1); gl.uniform4fv(u['uBalls[0]'], S.ballsAt); gl.uniform2f(u.uHeat, b.heat * .8, 0); gl.uniform1f(u.uMirror, mirror ? 1 / (1 + Math.max(0, th - b.y - balls.r) / balls.r * 1.4) : 0); S.fill(); }
  function glassPane(part, cut, slide) { const u = S.use(S.p.pane), w = calm % 3.4, f = clock * 60; S.bind(4, etch, u.uEtch); gl.uniform4f(u.uEtchAt, ...etchAt); gl.uniform4f(u.uPress, press[0], press[1], press[2], 0); gl.uniform4f(u.uBox, ...pane.box); const A = S.shapes.name; S.bind(5, A ? A.m.t : S.none, u.uMap); if (A) gl.uniform4f(u.uAt, ...A.at);
    for (const [k, v] of [['uFlash', S.flash], ['uClear', 0], ['uThick', Math.max(8, R * .026)], ['uRim', Math.max(12, R * .030)], ['uCorner', pane.r], ['uAsk', pane.hits.length ? -9 : mix(-.5, 1.8, w / 1.5)], ['uCut', A && cut ? 1 : 0], ['uSlide', slide]]) gl.uniform1f(u[k], v); gl.uniform3f(u.uShake, kick * R * .016 * kickDir[0] * Math.cos(f * .9), kick * R * .016 * kickDir[1] * Math.cos(f * .9 + .5), 1 + kick * .012 - press[2] * .004); pane.draw(u, 3, part); }

  let lit = false, camAt = NaN; function paint() {
    if (!lit) { lit = true; html.classList.add('lit'); } const cam = S.cam = at(); if (scrollY !== camAt) { camAt = scrollY; cv.style.transform = `translate3d(0,${camAt - M}px,0)`; } const see = (a, b) => b > cam - M && a < cam + H + M, live = taps.some(t => t && t.t < 1.9);
    const A = sheet && P && mode !== 'pane' ? S.shape('name', name, sheet) : mode === 'pane' && sheet && P ? S.shape('name', name, sheet) : null, B = sheet && P ? S.shape('num', digits, sheet) : null, nameOn = A && mode !== 'pane' && see(A.at[1], A.at[1] + A.at[3]), numOn = B && see(B.at[1], B.at[1] + B.at[3]), [tx, ty, th] = app.table, near = see(ty - H * .4, ty + th + 80) || (balls.awake && balls.down), seen = slabs.filter(s => see(s.box[1] - s.box[3] - 40, s.box[1] + s.box[3] + 60));
    const span = A ? A.at[2] + .16 * A.at[3] : 1, wide_ = span * .42, front = warmth > 90 ? 1e6 : warmth / ACROSS * span, up = B ? B.at[3] : 1, risen = q >= done ? 1e6 : Math.max(0, q - fuse) / UPWARD * up; S.say = near ? .30 : 0;
    // hot glass lights up what's around it
    const hotName = mode !== 'pane' && warmth > 0 && warmth < 3 ? step(0, .3, warmth) * (1 - step(ACROSS * .9, ACROSS * 2.1, warmth)) : 0, hotNum = q > fuse && q < done ? step(fuse, fuse + .2, q) * (1 - step(fuse + .4, done, q)) : 0; if (hotName > .01 && A) { S.glowC = HOT; S.glow = [A.at[0] + Math.min(front, A.at[2]) * .8, A.at[1] + A.at[3] * .5, R * .50, hotName * .17]; } else if (hotNum > .01 && B) { S.glowC = HOT; S.glow = [W / 2, B.at[1] + B.at[3] * .55, R * .50, hotNum * .17]; }
    S.begin({ a: nameOn ? A : null, b: numOn ? B : null, there: [mode === 'cut' ? step(LETGO, .9, mt) : q > 0 ? 1 - step(.05, .6, q) : 1, step(fuse, fuse + .7, q)], boxes: seen.map(s => s.box), balls: near ? balls.B.filter(b => b.on && b.wait <= 0).map(b => [tx + b.x, ty + b.y, balls.r, 1]) : [], table: ty + th }); S.blend(true); S.depth(false);
    for (const s of seen) slab(s);
    if (mode === 'cut') { if (freed) { S.depth(true); glassPane('in', 1, 0); S.depth(false); if (warmth > 0) word(A, 0, front, wide_, 0); S.depth(true, true); glassPane('out', 1, 0); } else { S.blend(false); S.depth(true); glassPane(null, 1, 0); S.blend(true); } S.depth(false); }
    else if (mode !== 'pane') {
      if (nameOn && q === 0 && !(live && warmth > 3)) word(A, 0, front, wide_, 0);
      if (numOn && q < done) word(B, 1, -1e6, 1, .85 * (1 - step(fuse + .2, fuse + .8, q)));
      if ((nameOn || numOn) && ((q > 0 && q < fuse + UPWARD * 1.5) || (live && (q === 0 || q >= done)))) { S.depth(true, true); shards(q, q >= done ? 1 : 0); S.depth(false); }
      if (numOn && q > fuse && !(live && q >= done)) word(B, 1, risen, up * 1.05, 0);
      if (near) { for (const b of balls.B) if (b.on && b.wait <= 0) marble(b, 1); for (const b of balls.B) if (b.on && b.wait <= 0) marble(b, 0); }
    }
    if (mode === 'pane' || mode === 'slide') { const t = mt, drop = mode === 'slide' ? (t < .42 ? -(h0 + 80) * (1 - (t / .42) ** 2) : -Math.abs(Math.sin((t - .42) * 15)) * Math.exp(-(t - .42) * 8) * R * .035) : 0; S.blend(false); S.depth(true, true); glassPane(null, 0, drop); S.blend(true); }
    if (crumbs.L.length) { S.depth(true, true); S.use(S.p.crumb); crumbs.draw(); S.depth(false); }
    gl.bindVertexArray(null); S.end(mode === 'pane' ? .34 - .05 * pane.hits.length : mode === 'cut' ? mix(.14, .44, step(LETGO + .1, HEAT + .3, mt)) : .44);
  }

  /* ---------- hands ---------- */
  const lean = { x: 0, y: 0 }; let seenAt = null; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { seenAt = [e.clientX, e.clientY]; lean.x = (e.clientX / innerWidth * 2 - 1) * .8; lean.y = (e.clientY / innerHeight * 2 - 1) * .8; } }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; lean.x = clamp(e.gamma / 28, -1, 1); lean.y = clamp((e.beta - 42) / 30, -1, 1); }, { passive: true });
  let down = null; addEventListener('pointerdown', e => {
    if (mode === 'pane') { if (e.pointerType === 'mouse') { if (e.button) return; sound.wake(); hit(e.clientX, e.clientY); } else { sound.warm(); press[0] = e.clientX; press[1] = e.clientY; pressing = 1; } return; }
    if (mode !== 'open' || e.button) return; if (glide && zone === 'rest' && !back) glide = null; down = { x: e.clientX, y: e.clientY, y0: scrollY, top: scrollY <= 0, touch: e.pointerType !== 'mouse' };
  }, { passive: true });
  addEventListener('pointerup', e => { if (mode === 'pane' && e.pointerType !== 'mouse') { sound.wake(); hit(press[0], press[1]); return; } sound.wake(); if (mode === 'open' && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 && Math.abs(scrollY - down.y0) < 4 && !e.target.closest?.('.marble,.logo,.snd,.again')) tap(e.clientX, e.clientY + at()); down = null; }, { passive: true });
  addEventListener('pointercancel', () => { pressing = 0; down = null; }, { passive: true });
  for (const t of ['touchend', 'click']) addEventListener(t, sound.wake, { passive: true });       // the two that every phone takes as a real tap
  tapper.addEventListener('contextmenu', e => e.preventDefault());

  /* the marbles: push them, throw them. A finger that goes up or down scrolls the page as always, sideways it takes the marble along */
  { let last = null, moved = 0, hold = null; const on = e => [e.clientX - app.table[0], e.clientY + at() - app.table[1]];
    for (const b of balls.B) { b.el.addEventListener('dragstart', e => e.preventDefault()); b.el.addEventListener('pointerdown', e => { if (e.button || !balls.down) return; const [x, y] = on(e); hold = { b, id: e.pointerId, x, y, mouse: e.pointerType === 'mouse' }; moved = 0; if (hold.mouse) { balls.grab(b, x, y); try { b.el.setPointerCapture(e.pointerId); } catch { /* gone already */ } } });
      b.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !hold && balls.down) sound.tick(b.i, b.x / W * 2 - 1); });
      b.el.addEventListener('click', e => { if (moved > 9) { e.preventDefault(); e.stopPropagation(); } }); }
    addEventListener('pointermove', e => { const [x, y] = on(e), t = performance.now(); if (hold && e.pointerId === hold.id) { moved = Math.max(moved, Math.hypot(x - hold.x, y - hold.y)); if (!balls.held && moved > 6) balls.grab(hold.b, x, y); balls.drag(x, y); } else if (e.pointerType === 'mouse' && last && balls.down && mode === 'open') { const b = balls.at(x, y), dt = Math.max(8, t - last[2]); if (b) { const vx = clamp((x - last[0]) / dt * 1000, -900, 900), vy = clamp((y - last[1]) / dt * 1000, -900, 900); if (Math.abs(vx) > 60) balls.nudge(b, vx * .05, Math.min(0, vy * .05)); } } last = [x, y, t]; }, { passive: true });
    const off = e => { if (hold && e.pointerId === hold.id) { balls.let(); hold = null; setTimeout(() => { moved = 0; }, 40); } }; addEventListener('pointerup', off, { passive: true }); addEventListener('pointercancel', off, { passive: true }); }

  /* while the start or the step to the number has the page, a finger can't scroll it. That's done here and not with touch-action, because Safari can go on using the old value for words that were just moving.
     mine: a finger that came down before the page was free. The browser won't scroll for that one any more, so from the moment it's free we do, and let it coast at the end.
     Not for the one whose push started the step (spent): that ends at the number */
  const still = e => { if (e.touches.length > 1 || (zone === 'rest' && !mine)) return; if (e.cancelable) e.preventDefault(); if (!mine) return; const y = e.touches[0].clientY, dt = Math.max(1, e.timeStamp - mine.t); if (zone === 'rest' && !mine.spent) { const by = mine.y - y; scrollTo(0, Math.max(0, scrollY + by)); mine.v += (by / dt * 1000 - mine.v) * .5; } mine.y = y; mine.t = e.timeStamp; };
  function latch(on) { if (on) addEventListener('touchmove', still, { passive: false }); else removeEventListener('touchmove', still); }
  if (!html.classList.contains('past')) latch(true);

  /* a push: with a finger, the wheel or a key. Down on the start takes you to the number, up at the top of the page takes you back. Nothing else is touched */
  const middleish = () => [W * (.3 + .4 * rnd()), h0 * (.28 + .4 * rnd())]; let rolled = 0;
  addEventListener('wheel', e => { coast = 0; const now = performance.now(), gap = now - pushed; pushed = now; if (e.ctrlKey || !e.deltaY) return; if (mode === 'pane') { if (mt < .4) return; rolled += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 30 : 1); if (rolled > 90 && now - lastAt > 340) { rolled = 0; hit(...(seenAt || middleish())); } return; }
    if (zone === 'start' && e.deltaY > 0 && gap > 60) onward(); else if (zone === 'rest' && scrollY <= 0 && e.deltaY < 0 && gap > 130 && now - below > 260) home(); }, { passive: true });
  let finger = null; addEventListener('touchstart', e => { const f = e.touches[0]; coast = 0; finger = e.touches.length === 1 ? { y: f.clientY, x: f.clientX, top: scrollY <= 0 } : null; mine = finger && zone !== 'rest' ? { y: f.clientY, t: e.timeStamp, v: 0 } : null; }, { passive: true });
  for (const t of ['touchend', 'touchcancel']) addEventListener(t, e => { if (e.touches.length) return; if (mine && zone === 'rest') { if (t === 'touchend' && e.timeStamp - mine.t < 90 && Math.abs(mine.v) > 60) { coast = clamp(mine.v, -4000, 4000); coastY = scrollY; } } mine = null; if (zone === 'rest') latch(false); }, { passive: true });
  addEventListener('touchmove', e => { if (!finger || mode !== 'open' || e.touches.length > 1) return; const dy = e.touches[0].clientY - finger.y, dx = Math.abs(e.touches[0].clientX - finger.x); if (Math.abs(dy) < 16 || dx > Math.abs(dy)) return; if (zone === 'start' && dy < 0) { finger = null; if (mine) mine.spent = true; onward(); } else if (zone === 'rest' && finger.top && scrollY <= 0 && dy > 34) { finger = null; home(); } else if (dy < 0) finger.top = false; }, { passive: true });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; if (mode === 'pane') { if (e.repeat || e.key === 'Tab' || e.key === 'Shift' || e.key === 'Escape') return; e.preventDefault(); sound.wake(); hit(...middleish()); return; }
    const by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!by || (e.key === ' ' && e.target.closest?.('a,button'))) return; if (zone !== 'rest') { e.preventDefault(); if (by > 0) onward(); } else if (by < 0 && scrollY <= 0) { e.preventDefault(); home(); }
  });
  rest.addEventListener('focusin', () => { if (mode === 'open') onward(); }); hi.addEventListener('focusin', () => { if (zone === 'rest') home(); }); ul.addEventListener('focusin', () => { if (!balls.down) balls.settle(); }); main.addEventListener('focusin', () => { while (mode === 'pane' && sheet && P && pane.hits.length < 4) { lastHit = lastAt = -999; hit(...middleish()); } });
  d.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a) return; e.preventDefault(); if (a.classList.contains('cue')) onward(); });

  /* ---------- keeping it going ---------- */
  let raf = 0, last = 0, slow = .016, frames = 0, before = 0, fixed = false, odd = false; const sharp = k => { quality = k; frames = 0; sharpen(); };
  const loop = now => { raf = requestAnimationFrame(loop); const dt = last ? (now - last) / 1000 : 0; if (!dt && last) return; if (app.hold) { last = now; return; }
    const busy = mode !== 'open' || glide || coast || going || balls.awake || crumbs.L.length || sweep >= 0 || scrollY !== camAt || calm < 4; odd = !odd; if (!busy && odd) return; last = now; if (!dt) return; advance(Math.min(.1, dt)); paint(); if (fixed || dt > .5 || !busy) return; slow += (dt - slow) * .06; if (++frames < 50) return;
    // too much for this machine? A little less sharp then. If that didn't make it any faster it wasn't the drawing that held it up (a phone saving power stops at 30 a second), so back to sharp
    if (before && slow > before * .88) { fixed = true; sharp(quality / .8); } else if (slow > .0245 && quality > .5) { before = slow; sharp(quality * .8); } else { before = 0; frames = 0; } };
  const run_ = () => { if (!raf && !d.hidden) { last = 0; raf = requestAnimationFrame(loop); } }; d.addEventListener('visibilitychange', () => { if (d.hidden) { cancelAnimationFrame(raf); raf = 0; sound.hush(); } else { run_(); if (sound.on()) sound.back(); } });
  let was = null; const shape = () => [html.clientWidth, all.offsetHeight, free.offsetHeight, devicePixelRatio, d.body.offsetHeight + lift], fit = () => { const is = shape(), far = is.map((v, i) => was ? Math.abs(v - was[i]) : 9); if (far.every((v, i) => v < (i === 4 ? 2.5 : .01))) return; layout(); was = shape(); if (sheet && far.some((v, i) => i < 4 && v > .01)) build(); };     // the start going out of the way changes nothing, so nothing's worked out again in the middle of the fall
  let ft = 0; const later = () => { clearTimeout(ft); ft = setTimeout(fit, 90); }; addEventListener('resize', later); new ResizeObserver(later).observe(d.body);
  addEventListener('people', () => { const s = num.textContent; if (app.s === s) return; app.s = s; layout(); was = shape(); if (sheet) { build(); if (q >= done && at() < 2 * H) { q = fuse - .3; crumbs.burst(W * .5, at() + 10, 1, R * .03, 40); sound.tink(4, 9, 0, .8); } } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }); cv.addEventListener('webglcontextrestored', () => location.reload());

  sound.load(); await Promise.all(['800 40px Gabarito', '700 40px Gabarito'].map(f => d.fonts.load(f, "hey, i'm josh"))); app.s = num.textContent; if (html.classList.contains('past')) { zone = 'rest'; lift = all.offsetHeight; } layout(); was = shape(); if (mode === 'pane') scrollTo(0, 0);
  const img = new Image(); img.src = '/glass/letters.webp?v=7'; const got = img.decode().then(() => { read(img); sheet = upload(null, img); letters = pane.letters = mask(name, 2); build(); if (early) hit(...early); });
  if (mode === 'open') { await got; html.classList.remove('closed'); hi.classList.add('there'); if (zone === 'rest') { q = done; if (location.hash) d.getElementById(location.hash.slice(1))?.scrollIntoView(); } if (inView(at())) balls.settle(); setTimeout(() => dispatchEvent(new Event('glassopen'))); }
  return Object.assign(app, { go: run_, onward, home, tap, hit, leave, again, advance, paint, layout, balls, crumbs, pane, S, ready: got, back() { taps.length = 0; calm = 0; }, state: () => ({ mode, mt: +mt.toFixed(2), q: +q.toFixed(3), fuse: +fuse.toFixed(2), done: +done.toFixed(2), warmth: +warmth.toFixed(2), n, pieces: P && P.n, W, H, h0, zone, y: scrollY, hits: pane.hits.length, quality, balls: balls.B.filter(b => b.on).length, awake: balls.awake }), set(o) { if ('q' in o) q = o.q === 'done' ? done : o.q; if ('mode' in o) mode = o.mode; if ('warmth' in o) warmth = o.warmth; if ('sweep' in o) sweep = o.sweep; if ('lean' in o) Object.assign(lean, o.lean); } });
}
