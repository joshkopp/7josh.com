// Everything that moves: the pane you break, and the pieces that make up every screen after that. The number of pieces is the number of people.
import { Stage } from './stage.js?v=5';
import { Pane } from './pane.js?v=5';
import { write, slab, wide, read, shatter, order } from './shapes.js?v=5';
import * as sound from './sound.js?v=5';

const d = document, html = d.documentElement, $ = id => d.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const soft = t => t * t * (3 - 2 * t);
const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NAME = ["hey, i'm", 'josh'], HAZE = [[0, 0, 0, 0], [0, 0, 0, 0], [.55, .062, .088, .108], [.55, .062, .088, .108], [.55, .062, .088, .108]], LAST = 4, PANE = 5, FLY = 1.55, MEND = 1.5;

export async function start() {
  const cv = $('glass'), main = d.querySelector('main'), secs = [...main.children], tapper = $('tap'), rnd = Math.random, app = {}; let S = new Stage(cv), gl = S.gl;
  let W = 0, H = 0, h0 = 0, R = 0, quality = 1, items = [], T = [], n = count(), sheet = null, etch = null, etchAt = [0, 0, 1, 1], vao = [], buf = [], luck = null, fly = null, pane = new Pane(gl, rnd), ready = false;
  function count() { return clamp(window.peopleCount || +$('num').textContent.replace(/\D/g, '') || 3525, 400, 9000) | 0; }

  /* ---------- what's where ---------- */
  function layout() {
    W = html.clientWidth; H = cv.clientHeight; h0 = main.clientHeight; R = Math.min(W, H); const tall = matchMedia('(max-aspect-ratio:9/10)').matches; S.size(W, H, Math.min(Math.min(devicePixelRatio || 1, 2) * quality, Math.sqrt(4.4e6 / (W * H)))); S.forget(); S.up = (H - h0) / 2;       // h0 is what's left of the screen under a phone browser's bars, H is all of it
    const e = tall ? Math.min((W - 44) / 2.13, h0 * .27) : Math.min(h0 * .34, W * .29), base = h0 * (tall ? .43 : .46) + e * .545, x = W / 2 - e * 1.065; items[0] = [...write(NAME[0], x, base - e * 1.13, e * .42), ...write(NAME[1], x + .27 * e, base, e)];
    const s = $('num').textContent, long = wide(s), size = Math.min((W - (tall ? 40 : 160)) / long, h0 * (tall ? .30 : .36)); for (const [k, v] of [['--n', size], ['--w', long * size]]) $('people').style.setProperty(k, v + 'px'); const at = spot($('num')); items[1] = write(s, at[0], at[1] + 1.028 * size, size);
    for (let k = 2; k <= LAST; k++) items[k] = [...secs[k].querySelectorAll('.slab')].map(el => { const [x, y, w, h] = spot(el), r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20; return slab(x, y, w, h, Math.min(r, w / 2, h / 2), Math.min(r * .52, k === 4 ? 11 : 16)); });
    { const m = Math.max(9, R * .024), size = W + 'x' + h0; if (pane.for !== size) { pane.for = size; pane.box = [m, m, W - 2 * m, h0 - 2 * m]; pane.r = R * .10; if (mode === 'pane') pane.set(...pane.box, pane.r); } } engrave();
  }
  const spot = el => { let x = 0, y = 0; const w = el.offsetWidth, h = el.offsetHeight; for (let q = el; q && q !== main; q = q.offsetParent) { x += q.offsetLeft; y += q.offsetTop; } return [x, y, w, h]; };
  function engrave() { // the logo and three words, cut into the pane
    const w = Math.min(W * .82, 460), h = w * .86, k = Math.min(3, S.dpr * 1.5), c = d.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'), u = w / 330; g.scale(k * u, k * u); g.strokeStyle = g.fillStyle = '#fff'; g.save(); g.translate(165 - 51, 14); g.lineWidth = 9; g.beginPath(); g.moveTo(36, 22); g.lineTo(80, 22); g.lineTo(56.5, 63); g.bezierCurveTo(50.5, 73.4, 40, 89, 23, 80); g.stroke(); g.beginPath(); g.arc(22, 22, 6.8, 0, 7); g.fill(); g.restore(); g.font = '41px "Edu SA Hand"'; g.textAlign = 'center'; g.fillText('break the glass', 165, 196);
    if (!etch) etch = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, etch); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); etchAt = [W / 2 - w / 2, h0 * .46 - h * .42, w, h];
  }

  /* ---------- the pieces ---------- */
  const cracks = k => (G, D) => { const xs = G.map(q => q.at), x0 = Math.min(...xs.map(a => a[0])), x1 = Math.max(...xs.map(a => a[0] + a[2])), y0 = Math.min(...xs.map(a => a[1])), y1 = Math.max(...xs.map(a => a[1] + a[3])), r = dice(k * 31 + G.length + (x0 | 0)), at = () => [mix(x0, x1, .15 + .7 * r()), mix(y0, y1, .2 + .7 * r())]; return k === 4 ? [at()] : [at(), at()]; };
  function cut(k) { if (T[k]) return; T[k] = shatter(items[k], n, cracks(k), dice(k + 11)); gl.bindBuffer(gl.ARRAY_BUFFER, buf[k] = buf[k] || gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, T[k], gl.STATIC_DRAW); }
  const attr = (b, list, stride) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [i, c, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, stride, o); gl.vertexAttribDivisor(i, 1); } };
  function pair(k) { const j = Math.min(k + 1, LAST); cut(k); cut(j); if (!vao[k]) { vao[k] = gl.createVertexArray(); gl.bindVertexArray(vao[k]); attr(buf[k], [[0, 4, 0], [1, 2, 16]], 24); attr(buf[j], [[2, 4, 0], [3, 2, 16]], 24); attr(luck, [[4, 4, 0]], 16); gl.bindVertexArray(null); } return vao[k]; }
  function build() { // anew, for this many people and this size of screen
    n = count(); T = []; vao.forEach(v => gl.deleteVertexArray(v)); vao = []; const r = dice(5), L = new Float32Array(n * 4).map(() => r()); gl.bindBuffer(gl.ARRAY_BUFFER, luck = luck || gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, L, gl.STATIC_DRAW); cut(clamp(Math.round(pos), 0, LAST)); let k = 0; const more = () => { if (k > LAST) return rehearse(); if (sheet) cut(k++); setTimeout(more, 30); }; clearTimeout(build.t); build.t = setTimeout(more, 60);
  }

  // a graphics chip only gets a program ready the first time something is drawn with it, and that takes a moment. So everything is drawn once while the pane is still up. Nobody sees it, the next frame paints over it
  let ready_ = false; function rehearse() {
    if (ready_ || !sheet) return; ready_ = true; const a = S.shape(0, items[0], sheet), draw = (P, v, count) => { const u = S.use(P); S.bind(5, a.m.t, u.uMapA || u.uMapB); if (u.uMapA && u.uMapB) S.bind(6, a.m.t, u.uMapB); if (u.uRegion) gl.uniform4f(u.uRegion, 0, 0, W, H); if (u.uF) gl.uniform1f(u.uF, .4); if (u.uHover) gl.uniform4f(u.uHover, 0, 0, 1, 0); if (v) { gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, count); } else S.fill(); };
    const w = gl.createVertexArray(); gl.bindVertexArray(w); attr(luck, [[0, 4, 0], [1, 2, 0], [2, 4, 0], [3, 2, 0], [4, 4, 0], [5, 4, 0], [6, 4, 0]], 16); gl.bindVertexArray(null); const v = pair(0);
    S.begin(a, null, [1, 0]); S.blend(true); gl.enable(gl.DEPTH_TEST); draw(S.p.solid); draw(S.p.bits, v, 40); draw(S.p.fly, w, 1); gl.bindVertexArray(null); gl.deleteVertexArray(w);
  }

  /* ---------- where you are ---------- */
  let pos = 0, glide = null, shown = '', stir = 0, veil = 0; const unit = () => H, goal = () => clamp(scrollY / unit(), 0, LAST), here = () => clamp(Math.round(pos), 0, LAST);
  function go(i, secs_ = 1.3) { i = clamp(i, 0, LAST); if (glide && glide.i === i) return; const y0 = scrollY, y1 = i * unit(); if (Math.abs(y1 - y0) < 2) return; html.style.scrollSnapType = 'none'; glide = { i, y0, y1, t: 0, T: secs_ * (1 + .18 * (Math.abs(y1 - y0) / unit() - 1)) }; }
  const settle = () => { if (!glide) return; glide = null; html.style.scrollSnapType = ''; };
  function screens() { const is = pos + '/' + veil; if (is === shown) return; shown = is; secs.forEach((s, i) => { const o = veil * (1 - step(.02, .22, Math.abs(pos - i))), near = o > 0; s.style.opacity = o; s.style.transform = near ? `translate3d(0,${((i - pos) * h0 * .22).toFixed(2)}px,0)` : 'translate3d(0,200vh,0)'; s.classList.toggle('on', o > .6); }); const k = here(); dots.forEach((a, i) => a.classList.toggle('at', i === k)); }
  const box = d.querySelector('.dots'), dots = secs.map((s, i) => { const a = d.createElement('a'); a.href = '#' + s.id; a.tabIndex = -1; box.append(a); return a; });

  /* ---------- breaking the pane ---------- */
  let mode = html.classList.contains('shut') ? 'pane' : 'open', mt = 0, clock = 0, stop = 0, rate = 1, kick = 0, kickDir = [0, 0], press = [0, 0, 0], pressing = 0, calm = 0, sweep = -1, sweepT = 0, lastHit = -9, lastAt = -999, flyF = 0, pulse = 0;
  function hit(x, y) {
    const now = performance.now(); if (mode !== 'pane' || (clock - lastHit < .11 && now - lastAt < 110)) return false; const k = pane.hits.length; if (k > 3) return false; lastHit = clock; lastAt = now; x = clamp(x, 14, W - 14); y = clamp(y, 14, h0 - 14); pane.hit(x, y, k); stop = [.045, .055, .07, .10][k]; kick = [.45, .65, .95, 1.7][k]; const a = rnd() * 6.28; kickDir = [Math.cos(a), Math.sin(a)]; pressing = 0; press[2] = 0; S.flash = [.05, .07, .10, .20][k]; S.glow = [x, y, R * .5, [.5, .6, .8, 1.3][k]]; sound.crack(k, x / W * 2 - 1); buzz([14, 18, 26, [34, 26, 60]][k]); calm = 0;
    if (k === 3) { pane.burst(x, y); mode = 'burst'; mt = 0; app.at = [x, y]; html.classList.remove('shut'); tapper.remove(); scrollTo(0, 0); } return true;
  }
  function leave(x, y) { taps[taken++ % 6] = { x, y, t: 0, k: 1.7 }; S.glow = [x, y, R * .6, 1.2]; sound.shatter(x / W * 2 - 1); buzz([20, 30, 30]); }
  const buzz = p => { try { navigator.vibrate?.(p); } catch { /* not allowed */ } };
  function gather() { // time has stopped. Now every piece goes to its place in the name
    cut(0); const C = pane.crumbs(n), cols = Math.max(1, Math.round(Math.sqrt(n) * .8)); C.sort((a, b) => a.at[0] - b.at[0]); const D = new Float32Array(n * 14); for (let c = 0; c < cols; c++) { const i = Math.round(c * n / cols), j = Math.round((c + 1) * n / cols); C.slice(i, j).sort((a, b) => a.at[1] - b.at[1]).forEach((q, k) => { D.set([...q.v[0], ...q.v[1], ...q.v[2], ...q.at, 0, ...q.q], (i + k) * 14); }); }
    const b = gl.createBuffer(); fly = gl.createVertexArray(); gl.bindVertexArray(fly); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); attr(b, [[0, 4, 0], [1, 2, 16], [5, 4, 24], [6, 4, 40]], 56); attr(buf[0], [[2, 4, 0], [3, 2, 16]], 24); attr(luck, [[4, 4, 0]], 16); gl.bindVertexArray(null); mode = 'fly'; mt = 0; flyF = 0; sound.gather(FLY);
  }
  function opened() { mode = 'open'; mt = 0; if (fly) gl.deleteVertexArray(fly); fly = null; pane.P = []; sweep = 0; sweepT = 1.1; pulse = 1; shown = ''; html.classList.remove('closed'); sound.whole(0); buzz([10, 30, 18]); dispatchEvent(new Event('glassopen')); }

  function again() { // the pieces go back to where they came from, and there's a pane in front of you again
    if (mode !== 'open') return; const k = here(); settle(); cut(k); const M = PANE + 1; items[M] = [slab(...pane.box, pane.r, Math.max(11, R * .030))]; T[M] = null; cut(M); vao[M] = gl.createVertexArray(); gl.bindVertexArray(vao[M]); attr(buf[k], [[0, 4, 0], [1, 2, 16]], 24); attr(buf[M], [[2, 4, 0], [3, 2, 16]], 24); attr(luck, [[4, 4, 0]], 16); gl.bindVertexArray(null); app.from = k; mode = 'mend'; mt = 0; taps.length = 0; html.classList.add('closed'); sound.gather();
  }
  function shut() { gl.deleteVertexArray(vao[PANE + 1]); vao[PANE + 1] = T[PANE + 1] = null; mode = 'pane'; mt = 0; calm = 0; sweep = -1; pane.set(...pane.box, pane.r); d.body.append(tapper); html.classList.add('shut'); scrollTo(0, 0); pos = 0; app.k = undefined; S.flash = .10; kick = .5; sound.whole(0); buzz([10, 30, 18]); }

  /* ---------- touching the glass ---------- */
  const taps = [], hover = { x: 0, y: 0, r: 80, k: 0, to: 0, t: 0 }; let taken = 0;
  const glassAt = (x, y) => { const L = items[here()] || []; for (let i = 0; i < L.length; i++) { const [ax, ay, w, h] = L[i].at; if (x > ax && y > ay && x < ax + w && y < ay + h) return i; } return -1; };
  function tap(x, y, k = .8) { taps[taken++ % 6] = { x, y, t: 0, k }; S.glow = [x, y, R * .34, Math.max(S.glow[3], .5 * k)]; const i = glassAt(x, y); if (i >= 0) sound.tink(i, items[here()].length, x / W * 2 - 1, k); buzz(8); }

  /* ---------- a frame ---------- */
  function advance(dt) {
    clock += dt; mt += dt; S.clock = clock; if (stop > 0) { stop -= dt; rate = 0; } else rate = 1; kick *= Math.exp(-dt * 8.5); S.flash *= Math.exp(-dt * 11); S.glow[3] *= Math.exp(-dt * 3.2); pulse *= Math.exp(-dt * 1.7); calm += dt; stir *= Math.exp(-dt * 5);
    press[2] += (pressing * .9 - press[2]) * (1 - Math.exp(-dt * (pressing ? 9 : 16)));
    const lx = lean.x + Math.sin(clock * .23) * .35 + (mode === 'burst' ? Math.sin(mt * 2.6) * .8 : mode === 'fly' ? Math.sin(mt * 3 + 2.4) * .8 : 0), ly = lean.y + Math.sin(clock * .17 + 1) * .3; S.lean[0] += (lx - S.lean[0]) * (1 - Math.exp(-dt * 4)); S.lean[1] += (ly - S.lean[1]) * (1 - Math.exp(-dt * 4));
    if (mode === 'pane') for (let left = dt * rate; left > 1e-5; left -= .016) pane.step(Math.min(.016, left));
    if (mode === 'burst') { const r = mt < .10 ? 0 : mt < .24 ? 1 : mix(1, .035, step(.24, .80, mt)); for (let left = dt * r; left > 1e-5; left -= .008) pane.step(Math.min(.008, left)); if (mt > .98 && sheet && T[0]) gather(); }
    if (mode === 'mend' && mt >= MEND) shut();
    if (mode === 'fly') { flyF = clamp(mt / FLY); if (flyF > .80) html.classList.remove('closed'); if (flyF >= 1) opened(); }
    if (glide) { glide.t += dt; const t = clamp(glide.t / glide.T); scrollTo(0, mix(glide.y0, glide.y1, soft(t))); if (t >= 1) settle(); }
    if (mode === 'open') { const to = glide ? clamp(mix(glide.y0, glide.y1, soft(clamp(glide.t / glide.T))) / unit(), 0, LAST) : goal(), was = pos; pos += (to - pos) * (1 - Math.exp(-dt * 24)); if (Math.abs(to - pos) < 4e-4) pos = to; const v = Math.abs(pos - was) / Math.max(dt, .004); stir = Math.max(stir, Math.min(1, v * .8)); sound.flow(Math.min(1, v * .9) * step(0, .08, Math.abs(pos - Math.round(pos)))); const k = Math.round(pos); if (pos === k && k !== app.k) { if (app.k !== undefined) { sweep = 0; sweepT = .9; sound.whole(k); buzz(12); pulse = Math.max(pulse, .5); } app.k = k; } if (Math.abs(pos - app.k) > .3) app.k = -1; if (calm > 6.5 && sweep < 0 && pos === k) { sweep = 0; sweepT = 1.6; calm = 0; } }
    if (sweep >= 0) { sweep += dt / sweepT; if (sweep > 1) sweep = -1; }
    for (const t of taps) t.t += dt; hover.t += dt; { const v = html.classList.contains('closed') ? 0 : 1; veil += (v - veil) * (1 - Math.exp(-dt * (v ? 5 : 14))); if (Math.abs(v - veil) < .004) veil = v; } hover.k += (hover.to * Math.exp(-Math.max(0, hover.t - .5) * 2.2) - hover.k) * (1 - Math.exp(-dt * (hover.to > hover.k ? 14 : 5))); screens();
  }
  let lit = false; function paint() {
    if (!lit) { lit = true; html.classList.add('lit'); }
    const G = u => { gl.uniform1f(u.uSplit, Math.max(5, R * .016)); gl.uniform1f(u.uHot, mode === 'fly' ? .7 * Math.exp(-mt * 4.5) : 0); }, sweepU = u => gl.uniform3f(u.uSweep, mix(-.25, 1.6, Math.max(0, sweep)), .10, sweep < 0 ? 0 : .32 * Math.sin(Math.PI * clamp(sweep))), body = (u, a, b) => { gl.uniform4f(u.uBodyA, ...HAZE[a]); gl.uniform4f(u.uBodyB, ...HAZE[b]); };
    const slabs = alpha => { const p = mode === 'pane' ? 0 : step(.75, 1, mode === 'burst' ? mt : 9), u = S.use(S.p.pane), w = calm % 3.4, f = clock * 60; S.bind(4, etch, u.uEtch); gl.uniform4f(u.uEtchAt, ...etchAt); gl.uniform4f(u.uPress, press[0], press[1], press[2], 0); gl.uniform4f(u.uBox, ...pane.box);
      for (const [k, v] of [['uFlash', S.flash], ['uClear', p], ['uThick', Math.max(8, R * .024)], ['uRim', Math.max(12, R * .030)], ['uCorner', pane.r], ['uAsk', pane.hits.length ? -9 : mix(-.5, 1.8, w / 1.5)], ['uAlpha', alpha]]) gl.uniform1f(u[k], v); gl.uniform3f(u.uShake, kick * R * .016 * kickDir[0] * Math.cos(f * .9), kick * R * .016 * kickDir[1] * Math.cos(f * .9 + .5), 1 + kick * .012 - press[2] * .004); pane.draw(u, 5); };
    if (mode === 'pane' || mode === 'burst') { S.begin(null, null, [0, 0]); S.blend(false); slabs(1); S.end(.40); return; }
    if (!sheet) { S.begin(null, null, [0, 0]); S.end(); return; }
    if (mode === 'fly') { const b = S.shape(0, items[0], sheet); S.begin(null, b, [0, step(.7, 1, flyF)]); S.blend(true); if (mt < .34) { slabs(1 - step(.04, .34, mt)); gl.clearBufferfv(gl.DEPTH, 0, [1]); } gl.enable(gl.DEPTH_TEST); const u = S.use(S.p.fly); gl.uniform1f(u.uIn, step(-.02, .16, mt)); S.bind(5, b.m.t, u.uMapB); body(u, 0, 0); sweepU(u); G(u); gl.uniform1f(u.uF, flyF); gl.bindVertexArray(fly); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n); S.end(mix(.40, .62, step(0, .6, mt))); return; }
    if (mode === 'mend') { const M = PANE + 1, f = clamp(mt / MEND), a = S.shape(app.from, items[app.from], sheet, M), b = S.shape(M, items[M], sheet, app.from); S.begin(a, b, [1 - step(.02, .30, f), 0]); S.blend(true); gl.enable(gl.DEPTH_TEST); const u = S.use(S.p.bits); S.bind(5, a.m.t, u.uMapA); S.bind(6, b.m.t, u.uMapB); body(u, app.from, 0); sweepU(u); G(u); gl.uniform1f(u.uF, f); gl.uniform4fv(u['uTap[0]'], new Float32Array(24)); gl.uniform4f(u.uHover, 0, 0, 1, 0); gl.bindVertexArray(vao[M]); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n); gl.bindVertexArray(null); S.end(.45); return; }
    const k = Math.min(LAST, Math.floor(pos)), f = pos - k, live = taps.some(t => t && t.t < 1.6), up = hover.k > .012, A = S.shape(k, items[k], sheet, f > 0 ? k + 1 : k), B = f > 0 ? S.shape(k + 1, items[k + 1], sheet, k) : null; S.glow[3] = Math.max(S.glow[3], 0); S.begin(A, B, [1 - step(.02, .30, f), step(.72, 1, f)]); S.blend(true); gl.enable(gl.DEPTH_TEST);
    if (f === 0 && !live && !up) { const u = S.use(S.p.solid); S.bind(5, A.m.t, u.uMapA); body(u, k, k); sweepU(u); gl.uniform4f(u.uRegion, 0, 0, W, H); S.fill(); }
    else { const v = pair(k), u = S.use(S.p.bits); S.bind(5, A.m.t, u.uMapA); S.bind(6, (B || A).m.t, u.uMapB); body(u, k, Math.min(k + 1, LAST)); sweepU(u); G(u); gl.uniform1f(u.uF, f); const Q = new Float32Array(24); taps.forEach((t, i) => { if (t && t.t < 1.6) Q.set([t.x, t.y, t.t, t.k], i * 4); }); gl.uniform4fv(u['uTap[0]'], Q); gl.uniform4f(u.uHover, hover.x, hover.y, hover.r, hover.k); gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n); }
    gl.bindVertexArray(null); S.end(.55 + pulse * .5);
  }

  /* ---------- hands ---------- */
  const lean = { x: 0, y: 0 }; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; lean.x = (e.clientX / innerWidth * 2 - 1) * .8; lean.y = (e.clientY / innerHeight * 2 - 1) * .8; if (mode === 'open') { hover.x = e.clientX; hover.y = e.clientY; hover.r = Math.max(46, R * .085); hover.to = 1; hover.t = 0; calm = 0; } }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; lean.x = clamp(e.gamma / 28, -1, 1); lean.y = clamp((e.beta - 42) / 30, -1, 1); }, { passive: true });
  let down = null; addEventListener('pointerdown', e => {
    if (mode === 'pane') { if (e.pointerType === 'mouse') { if (e.button) return; sound.wake(); hit(e.clientX, e.clientY); } else { sound.warm(); press[0] = e.clientX; press[1] = e.clientY; pressing = 1; } return; }
    if (mode !== 'open') return; settle(); down = { x: e.clientX, y: e.clientY, t: clock }; if (e.pointerType !== 'mouse') { hover.x = e.clientX; hover.y = e.clientY; hover.r = Math.max(54, R * .15); hover.to = .85; hover.t = 0; }
  }, { passive: true });
  addEventListener('pointerup', e => { if (mode === 'pane' && e.pointerType !== 'mouse') { sound.wake(); hit(press[0], press[1]); return; } if (e.pointerType !== 'mouse') hover.to = 0; sound.wake(); if (mode === 'open' && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) tap(e.clientX, e.clientY); down = null; }, { passive: true });
  addEventListener('pointercancel', () => { pressing = 0; hover.to = 0; down = null; }, { passive: true });
  for (const t of ['touchend', 'click']) addEventListener(t, sound.wake, { passive: true });       // the two that every phone takes as a real tap
  tapper.addEventListener('contextmenu', e => e.preventDefault());
  const middleish = () => [W * (.3 + .4 * rnd()), h0 * (.28 + .4 * rnd())]; let rolled = 0;
  addEventListener('wheel', e => {
    if (mode !== 'open') { e.preventDefault(); if (mode !== 'pane' || mt < .4) return; rolled += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 30 : 1); if (rolled > 90 && performance.now() - lastAt > 340) { rolled = 0; hit(...(hover.seen || middleish())); } return; }
    if (e.ctrlKey) return; const notch = e.deltaMode === 1 || (Math.abs(e.deltaY) >= 90 && e.wheelDeltaY % 120 === 0); if (glide) { e.preventDefault(); return; } if (notch) { e.preventDefault(); go(here() + Math.sign(e.deltaY)); }
  }, { passive: false });
  addEventListener('mousemove', e => { hover.seen = [e.clientX, e.clientY]; }, { passive: true });
  addEventListener('touchmove', e => { if (mode !== 'open') e.preventDefault(); }, { passive: false });
  addEventListener('touchstart', () => { if (mode === 'open') settle(); }, { passive: true });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; if (mode === 'pane') { if (e.repeat || e.key === 'Tab' || e.key === 'Shift' || e.key === 'Escape') return; e.preventDefault(); sound.wake(); hit(...middleish()); return; }
    if (mode !== 'open') return; const on = e.target.closest?.('a,button'), by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (e.key === ' ' && on) return; if (by) { e.preventDefault(); go(here() + by); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : LAST); }
  });
  main.addEventListener('focusin', e => { const i = secs.findIndex(s => s.contains(e.target)); if (mode === 'pane') { while (mode === 'pane') { lastHit = lastAt = -999; hit(...middleish()); } } else if (i >= 0 && i !== here() && e.target.matches(':focus-visible')) go(i, .7); });
  d.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a) return; const i = secs.findIndex(s => '#' + s.id === a.getAttribute('href')); if (i < 0) return; e.preventDefault(); go(i); });
  addEventListener('hashchange', () => { const i = secs.findIndex(s => '#' + s.id === location.hash); if (i >= 0) go(i); });

  /* ---------- keeping it going ---------- */
  let raf = 0, last = 0, slow = .016, frames = 0, before = 0, fixed = false; const sharp = q => { quality = q; frames = 0; layout(); };
  const loop = now => { raf = requestAnimationFrame(loop); const dt = last ? (now - last) / 1000 : 0; last = now; if (!dt || app.hold) return; advance(Math.min(.1, dt)); paint(); if (fixed || dt > .5) return; slow += (dt - slow) * .06; if (++frames < 50) return;
    // too much for this machine? A little less sharp then. If that didn't make it any faster it wasn't the drawing that held it up (a phone saving power stops at 30 a second), so back to sharp
    if (before && slow > before * .88) { fixed = true; sharp(quality / .8); } else if (slow > .0245 && quality > .5) { before = slow; sharp(quality * .8); } else { before = 0; frames = 0; } };
  const run = () => { if (!raf && !d.hidden) { last = 0; raf = requestAnimationFrame(loop); } }; d.addEventListener('visibilitychange', () => { if (d.hidden) { cancelAnimationFrame(raf); raf = 0; sound.hush(); } else { run(); if (sound.on()) sound.back(); } });
  let was = ''; const fit = () => { const is = [html.clientWidth, cv.clientHeight, main.clientHeight, devicePixelRatio].join(); if (is === was) return; was = is; const k = here(); layout(); if (sheet) build(); if (mode === 'open' && !glide) scrollTo(0, k * unit()); shown = ''; }; let ft = 0; addEventListener('resize', () => { clearTimeout(ft); ft = setTimeout(fit, 90); });
  addEventListener('people', () => { const s = $('num').textContent; if (app.s === s) return; app.s = s; layout(); if (sheet) build(); if (mode === 'open' && here() === 1) { const q = items[1][items[1].length - 1].at; tap(q[0] + q[2] / 2, q[1] + q[3] / 2, 1); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }); cv.addEventListener('webglcontextrestored', () => location.reload());

  sound.load(); await d.fonts.load('40px "Edu SA Hand"', "hey, i'm josh"); app.s = $('num').textContent; layout(); was = [html.clientWidth, cv.clientHeight, main.clientHeight, devicePixelRatio].join();
  const img = new Image(); img.src = '/glass/letters.webp?v=5'; const got = img.decode().then(() => { read(img); sheet = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); build(); });
  if (mode === 'open') { await got; const i = secs.findIndex(s => '#' + s.id === location.hash); if (i > 0) scrollTo(0, i * unit()); pos = goal(); app.k = Math.round(pos); html.classList.remove('closed'); veil = 1; setTimeout(() => dispatchEvent(new Event('glassopen'))); }
  return Object.assign(app, { go() { run(); }, to: go, tap, hit, leave, back() { taps.length = 0; calm = 0; shown = ''; }, again, advance, paint, layout, ready: got, get S() { return S; }, get pane() { return pane; }, state: () => ({ mode, pos, k: here(), n, pieces: T.map(t => t && t.length / 6), mt, W, H, h0, hits: pane.hits.length, quality, items: items.map(q => q.length) }), put(p) { pos = p; shown = ''; screens(); scrollTo(0, p * unit()); }, set(o) { if ('mode' in o) mode = o.mode; if ('flyF' in o) flyF = o.flyF; if ('sweep' in o) sweep = o.sweep; if ('hover' in o) Object.assign(hover, o.hover); } });
}
