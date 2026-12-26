// The drops, and the opening scenes. A scene is a timed move from start to finish: once it starts it plays through,
// the page travels with it, and nobody ends up stuck halfway.
import { FLOOD_V, FLOOD_F, DROP_V, CROWD_V, DROP_F } from './shaders.js?v=3';
import { makeWords, program } from './ink-words.js?v=3';
import { GLOW } from './pack.js?v=3';

const d = document, html = d.documentElement, $ = id => d.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-dt * r);
const inOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, soft = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const FALL = 1.75;                                        // seconds until the last of them is gone

export async function start() {
  const fine = matchMedia('(pointer: fine)').matches, cv = $('glass'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
  const at = ['a', 'd0', 'd1'], flood = program(gl, FLOOD_V, FLOOD_F, at), one = program(gl, DROP_V, DROP_F, at), all = program(gl, CROWD_V, DROP_F, at);
  if (d.fonts) await Promise.race([Promise.all([d.fonts.ready, d.fonts.load('80px "Edu SA Hand"', '3,525')]), new Promise(r => setTimeout(r, 2500))]);
  const ink = await makeWords(), find = q => ink.words.find(w => w.el.matches(q)), word = { hey: find('.a'), josh: find('.b'), usedby: find('.u'), people: find('.p'), sign: find('.sign .w') }, corners = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const batch = (n, use) => { const v = gl.createVertexArray(), b = gl.createBuffer(), data = new Float32Array(n * 8); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, use); [1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); return { v, b, data }; };
  const few = batch(420, gl.DYNAMIC_DRAW), many = batch(9000, gl.STATIC_DRAW);

  /* ---------- layout ---------- */
  let W = 0, H = 0, M = 0, Hc = 0, docH = 0, dpr = Math.min(devicePixelRatio || 1, 2), scroll = scrollY, st = { y: 0, h: 1 }, tagY = 1, keep = [];
  const stageEl = $('stage'), hit = () => [W / 2, st.y + st.h * .47];
  function layout() {
    W = html.clientWidth; H = innerHeight; M = Math.round(H * .24); Hc = H + 2 * M; docH = html.scrollHeight; cv.style.height = Hc + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(Hc * dpr); const y0 = scrollY;
    const s = stageEl.getBoundingClientRect(); st = { y: s.top + y0, h: s.height }; tagY = d.querySelector('.proj').getBoundingClientRect().top + y0; ink.layout();
    keep = [...d.querySelectorAll('.t,.lens,.links li,.more,.ink,.cue i,.sign small,.logo')].filter(e => !stageEl.contains(e)).map(e => { const r = e.getBoundingClientRect(); return [r.left - 12, r.top + y0 - 8, r.right + 12, r.bottom + y0 + 8]; }); for (const c of cues) { c.pin.style.transform = 'none'; const r = c.pin.getBoundingClientRect(); c.pin.style.transform = ''; c.R = c.pin.offsetWidth / 2; c.x = r.left + r.width / 2; c.y = r.top + y0 + r.height / 2; c.floor = c.dark ? st.y + st.h : st.y; } seedDew(); aim(); place();
  }

  /* ---------- everyone: one drop each, exactly as many as the number says ---------- */
  let lamp = [0, 0, 1, 1]; gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1));
  let N = 0, luck = [], want = '', spots = [], swap = null, box = [0, 0, 1, 1], next7 = null;           // spots: where each of them stands in the number   next7: a new number, waiting for a quiet moment
  const tidy = (l, n = l.length) => { const per = Math.ceil(n / Math.round(Math.sqrt(n * 1.6))); l.sort((p, q) => p[0] - q[0]); const o = []; for (let i = 0; i < l.length; i += per) o.push(...l.slice(i, i + per).sort((p, q) => p[1] - q[1])); return o; };
  const load = (from, to) => { const D = many.data; for (let n = 0; n < N; n++) D.set([from[n][0], from[n][1], from[n][2], from[n][3], to[n][0], to[n][1], to[n][2], Math.round(to[n][3] * 20) + from[n][4] * .99], n * 8); gl.bindBuffer(gl.ARRAY_BUFFER, many.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, N * 8); };
  // everyone takes the spot nearest to where they already are, so paths don't cross: match both clouds column by column
  const settle = () => { swap = null; const roam = Math.sqrt(W * st.h / N) * .30; spots = tidy(spots); load(tidy(luck.slice(0, N).map(([a, b, c1, e, f]) => [b * W, st.y + c1 * st.h, roam * (.35 + 1.25 * a ** 4 + .45 * a), e, f])), spots); };
  // pack.js finds the places, away from the page so that nothing here has to wait
  let crew = null; const alone = job => import('./pack.js?v=3').then(m => placed({ ...m.pack(job), light: m.glow(job), key: job.key })); try { crew = new Worker('/drops/pack.js?v=3', { type: 'module' }); crew.onmessage = e => placed(e.data); crew.onerror = () => { crew = null; want = ''; aim(); }; } catch { /* then it's done right here */ }
  function aim() {
    const el = $('num'), n = Math.min(window.peopleCount || 3525, 9000), s = stageEl.getBoundingClientRect(), r = el.getBoundingClientRect(), key = [W, st.y, st.h, n, el.textContent].join(); if (!W || key === want) return; want = key;
    const cs = getComputedStyle(el), tall = +cs.getPropertyValue('--tall') || 1, c = d.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), ch = [...el.textContent], measure = fs => { g.font = `${fs}px "Edu SA Hand"`; const w = ch.map(c => g.measureText(c).width + fs * (c === ',' ? .04 : .078)); return [w, w.reduce((a, b) => a + b, 0) - fs * .078]; };
    let fs = parseFloat(cs.fontSize), [w, wide] = measure(fs); fs *= Math.min(1, (W - (W < 700 ? 44 : 120)) / wide); [w, wide] = measure(fs);               // as big as the screen allows, however many digits it gets
    const up = g.measureText('0').actualBoundingBoxAscent * tall, pad = fs * .25, bw = wide + pad * 2, bh = up * 1.2 + pad * 2, q = clamp(Math.sqrt(6e5 / bw / bh), .8, 3); c.width = Math.ceil(bw * q); c.height = Math.ceil(bh * q);
    g.scale(q, q); g.font = `${fs}px "Edu SA Hand"`; g.fillStyle = g.strokeStyle = '#8cc4dd'; g.lineJoin = g.lineCap = 'round'; g.lineWidth = fs * .092; let x = pad; ch.forEach((c, i) => { g.save(); g.translate(x, pad + up); g.scale(1, tall); g.fillText(c, 0, 0); g.strokeText(c, 0, 0); g.restore(); x += w[i]; });
    const px = g.getImageData(0, 0, c.width, c.height).data, on = new Uint8Array(c.width * c.height); let l = c.width, m = 0; for (let i = 0, k = 3; i < on.length; i++, k += 4) if (px[k] > 127) { on[i] = 1; const x = i % c.width; if (x < l) l = x; if (x > m) m = x; }
    const ox = W / 2 - (l + m + 1) / 2 / q, oy = r.top - s.top + r.height / 2 - up / 2 - pad;
    aim.job = { n, q, ox, oy: oy + st.y, all: [ox, oy + st.y, bw, bh], box: [ox + pad, oy + st.y + pad, wide, up] }; const job = { key, on, w: c.width, h: c.height, n }; crew ? crew.postMessage(job, [on.buffer]) : alone(job);
  }
  function placed({ key, spots: f, got, light }) {
    if (key !== want) return; const { n, q, ox, oy, box, all } = aim.job, l = []; for (let i = 0; i < n; i++) { const j = (i < got ? i : Math.random() * got | 0) * 4; l.push([ox + f[j] / q, oy + f[j + 1] / q, i < got ? f[j + 2] / q * .985 : .3, f[j + 3]]); } next7 = { l, box, all, light }; if (!N) seat();
  }
  function seat() {
    const { l, box: b, all, light } = next7, old = N, m = all[3] * GLOW; next7 = null; box = b; N = l.length; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, light.W, light.H, 0, gl.RED, gl.UNSIGNED_BYTE, light.data); lamp = [all[0] - m, all[1] - m, all[2] + 2 * m, all[3] + 2 * m]; while (luck.length < N) luck.push([Math.random(), Math.random(), Math.random(), Math.random(), Math.random()]);
    // looking at it right now? Then everyone shuffles over to the new number, and the new ones drop in from above
    if (old && old < N && seq > 2.9 && !fall && !home && scroll > st.y - H * .5 && scroll < st.y + st.h * .5) { const was = tidy(spots), late = l.slice(0, N - old), to = tidy(l.slice(N - old)); swap = { t: 0, late: late.slice(0, 5) }; spots = to.concat(late); load(was.map((p, i) => [p[0], p[1], p[2], luck[i][3], luck[i][4]]).concat(late.map((p, i) => [p[0] + (Math.random() - .5) * 60, st.y - 60 - i * 26, 15, .5, Math.random()])), spots); }
    else { spots = l; settle(); }
  }
  addEventListener('people', () => aim());

  const buzz = () => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(9); };

  /* ---------- the few that sit around on the page. Now and then one gets heavy and runs. Tap one and it bursts ---------- */
  let dew = [], drips = [], runIn = 2;
  const drop = o => ({ vx: 0, vy: 0, w: 0, wv: 0, run: 0, last: o.y, soft: .5 + Math.random(), r: o.R, ...o });
  const blocked = (x, y, r) => keep.some(k => x + r > k[0] && x - r < k[2] && y + r > k[1] && y - r < k[3]), size = () => 2.5 + 21 * Math.pow(Math.random(), 2.7);
  const settleAt = (x, y, R) => !(y > st.y - 30 && y < st.y + st.h + 90) && !blocked(x, y, R) && dew.every(o => Math.hypot(o.x - x, o.y - y) > (o.r + R) * 1.4);
  function seedDew() { dew = []; const want = Math.min(190, W * (docH - st.h) / (W < 700 ? 24000 : 30000)); for (let i = 0; i < want * 4 && dew.length < want; i++) { const R = size() * (W < 700 ? .84 : 1), x = Math.random() * W, y = Math.random() * docH; if (settleAt(x, y, R)) dew.push(drop({ x, y, R })); } }
  function tickDew(dt) {
    runIn -= dt; if (runIn < 0) { runIn = 1.6 + Math.random() * 2.6; const c = dew.filter(p => !p.run && p.R > 8 && p.y > scroll + 20 && p.y < scroll + H * .7); if (c.length && !act) { const p = c[Math.random() * c.length | 0]; p.run = 60 + Math.random() * 90; p.last = p.y; } }
    for (let i = dew.length - 1; i >= 0; i--) {
      const p = dew[i]; if (p.y < scroll - M || p.y > scroll + H + M) { if (p.run) { p.run = 0; p.vy = 0; } continue; }
      if (p.dry) { p.R -= dt * p.dry; if (p.R < .4) { dew.splice(i, 1); continue; } } p.r += (p.R - p.r) * ease(9, dt); p.wv += (-p.w * 170 - p.wv * 6) * dt; p.w += p.wv * dt;
      if (ptr.seen && fine) { const dx = p.x - ptr.x, dy = p.y - scroll - ptr.y, l = Math.hypot(dx, dy) || 1, R = 46 + p.r; if (l < R) { const f = (1 - l / R) * 1500 * Math.min(1, ptr.speed / 260); p.vx += dx / l * f * dt; p.vy += dy / l * f * dt; } }
      if (p.run) { const go = p.run * (1 + .9 * Math.sin(p.y * .045) + .5 * Math.sin(p.y * .13)); p.vy += (Math.max(8, go) - p.vy) * ease(5, dt); p.vx += Math.sin(p.y * .03 + p.last) * 22 * dt; if (p.y - p.last > 15 + p.r) { p.last = p.y; const r = p.r * (.14 + .16 * Math.random()); p.R *= .985; if (dew.length < 260) dew.push(drop({ x: p.x + (Math.random() - .5) * p.r * .5, y: p.y - p.r * 1.1, r: r * .3, R: r, dry: .5 + Math.random() })); } if (p.R < 5) p.run = 0; if (blocked(p.x, p.y + p.r, p.r * .5) || p.y > st.y - 50 && p.y < st.y + st.h) { p.run = 0; p.vy = 0; p.dry = 9; } }
      const f = Math.exp(-dt * (p.run ? 1.2 : 5)); p.vx *= f; if (!p.run) p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.run || Math.abs(p.vx) + Math.abs(p.vy) > 14) for (const o of dew) { if (o === p || o.r > p.r || (o.dry && o.y < p.y)) continue; if (Math.hypot(o.x - p.x, o.y - p.y) < (o.r + p.r) * .86) { p.R = Math.min(30, Math.hypot(p.R, o.R)); p.wv += 5; o.dry = 90; } }
    }
    for (let i = drips.length - 1; i >= 0; i--) { const p = drips[i]; p.vy += 1500 * dt; p.y += p.vy * dt; if (p.y > p.floor) drips.splice(i, 1); }
  }
  const splash = (x, y, r, n = 11) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .5, v = 150 + Math.random() * 330, R = r * (.10 + .20 * Math.random() ** 2); dew.push(drop({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, R, vx: Math.cos(a) * v, vy: Math.sin(a) * v, last: 0, dry: .12 + Math.random() * .2 })); } };
  function burst(p) { dew.splice(dew.indexOf(p), 1); splash(p.x, p.y, p.r * 1.15, 16); for (const o of dew) { const dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || 1; if (l < 150 && !o.dry) { o.vx += dx / l * (150 - l) * 1.3; o.vy += dy / l * (150 - l) * 1.3; o.wv += 7 * (1 - l / 150); } } buzz();
    setTimeout(() => { for (let i = 0; i < 40; i++) { const R = 8 + Math.random() * 13, x = 20 + Math.random() * (W - 40), y = scroll + 30 + Math.random() * (H - 60); if (settleAt(x, y, R)) { dew.push(drop({ x, y, r: .3, R, wv: 6 })); break; } } }, 700 + Math.random() * 900); }

  /* ---------- touching ---------- */
  const rings = [0, 1, 2].map(() => [0, 0, 9, 0]); let ringAt = 0; const ring = (x, y, k) => { rings[ringAt++ % 3] = [x, y, 0, k]; };
  addEventListener('pointerdown', e => { const x = e.clientX, y = e.clientY + scrollY; if (act) return;
    if (seq > 2.4 && !fall && !home && y > st.y && y < st.y + st.h) { ring(x, y, 1); buzz(); return; }
    if (e.target.closest?.('a')) return; if (seq < 0 && landed && Math.hypot(J.x - x, J.y - y) < J.r + 14) { step(1); return; } let hit = null, near = 1e9; for (const p of dew) { const l = Math.hypot(p.x - x, p.y - y) - p.r; if (!p.dry && p.R > 4 && l < 16 && l < near) { near = l; hit = p; } } if (hit) burst(hit); }, { passive: true });

  /* ---------- pointer ---------- */
  const ptr = { x: -999, y: -999, px: 0, py: 0, sx: 0, sy: 0, push: 0, seen: false, speed: 0, lx: 0, ly: 0 };
  addEventListener('pointermove', e => { if (!ptr.seen) { ptr.px = ptr.sx = e.clientX; ptr.py = ptr.sy = e.clientY; } ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; }, { passive: true });
  addEventListener('pointerdown', e => { if (!ptr.seen) { ptr.sx = e.clientX; ptr.sy = e.clientY; } ptr.x = ptr.px = e.clientX; ptr.y = ptr.py = e.clientY; ptr.seen = true; }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { if (e.pointerType !== 'mouse') ptr.seen = false; }, { passive: true })); d.addEventListener('pointerleave', () => { ptr.seen = false; });
  let hover = null; ink.words.forEach(w => { const a = w.el.closest('a'); if (!a) return; a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { hover = w; shine(w, .8); } }); a.addEventListener('pointerdown', () => shine(w, .8), { passive: true }); a.addEventListener('pointerleave', () => { hover = null; }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hover = w; }); a.addEventListener('blur', () => { hover = null; }); });

  /* ---------- scenes ---------- */
  // seq: seconds since the splash (-1 = hasn't happened)   fall: seconds they have been falling   home: how far they have gone back into the one drop
  let clock = 0, born = 0, seq = -1, fall = 0, home = 0, act = null, next = 0, landed = false, dark = null, told = null;
  const J = { x: 0, y: 0, r: 0, z: 6, vz: 0, wob: 0, wv: 0, bx: 0, by: 0, on: true }, S = { x: 0, y: 0, r: 0, z: 6, vz: 0, wob: 0, wv: 0, bx: 0, by: 0, on: false, down: false };
  const dot = k => { const w = word[k], g = w.drop, q = g.m.dot, r = Math.max(k === 'josh' ? 11 : 6, q[2] * w.em * 1.42); return [w.x + (g.x + q[0]) * w.em, w.y - q[1] * w.em - (r - q[2] * w.em) * .8, r]; };
  const place = () => { [J.x, J.y, J.r] = dot('josh'); [S.x, S.y, S.r] = dot('sign'); };
  const write = (w, delay = 0) => { if (w.t0 === null) w.t0 = clock + delay; }, unwrite = w => { w.t0 = null; w.pen = 0; w.done = false; }, shine = (w, dur = 1.2, wait = 0) => { w.shone = clock + wait; w.dur = dur; };

  /* ---------- the drop that says there's more: it gets heavy, lets one go, and springs back ---------- */
  const cues = [...d.querySelectorAll('.cue')].map(el => ({ el, pin: el.querySelector('i'), x: 0, y: 0, R: 0, floor: 0, on: 0, von: 0, t: 0, sag: 0, vs: 0, w: 0, wv: 0, gone: false, dark: stageEl.contains(el) }));
  function tickCues(dt) { for (const c of cues) {
    const show = !act && (c.dark ? seq > 3.4 && !fall && !home && Math.abs(scroll - st.y) < 9 : seq < 0 && scroll < 3 && born > 1.5); c.von += ((show ? 1 - c.on : -c.on) * 190 - c.von * 15) * dt; c.on = Math.max(0, c.on + c.von * dt); if (show !== c.shown) { c.shown = show; c.el.classList.toggle('on', show); if (show) c.t = 0; }
    c.t += dt; const k = c.t % 2.2 / 2.2, pull = k < .5 ? Math.pow(k / .5, 2.4) : 0; if (k < .5) c.gone = false; else if (!c.gone) { c.gone = true; if (show && c.on > .5) { drips.push({ x: c.x, y: c.y + c.R * 1.12, r: c.R * .25, vy: 60, floor: c.floor + c.R, dark: c.dark }); c.wv += 5; } }
    c.vs += ((pull - c.sag) * (k < .5 ? 420 : 230) - c.vs * (k < .5 ? 34 : 9)) * dt; c.sag += c.vs * dt; c.wv += (-c.w * 190 - c.wv * 7) * dt; c.w += c.wv * dt; if (c.on > .001 || show) c.pin.style.transform = `translateY(${(c.sag * c.R * .22).toFixed(2)}px) scale(${Math.min(1.2, c.on).toFixed(3)},${(Math.min(1.2, c.on) * (1 + c.sag * .16)).toFixed(3)})`; } }

  const SCENES = {
    // down from the top: the drop leaves the j, the page follows it, it lands, everyone comes out and finds their place
    in: { len: 4.05, begin() { seq = -1; fall = home = 0; unwrite(word.usedby); unwrite(word.people); }, run(t) {
      const from = dot('josh'), to = hit(), T = 1.05, u = clamp(t / T), y = mix(from[1], to[1], Math.pow(u, 1.75)), x = mix(from[0], to[0], inOut(u)), h = .012, y2 = mix(from[1], to[1], Math.pow(clamp(u - h), 1.75)), v = (y - y2) / (h * T);
      go(mix(this.y0, st.y, inOut(t / 1.12))); if (t < T) { J.on = true; J.x = x; J.y = y; J.r = mix(from[2], 26, soft(u)); J.by = clamp(v / 5200, 0, .3); J.bx = 0; } else { J.on = false; seq = t - T; if (seq > 1.55) write(word.usedby); if (seq > 1.95) write(word.people); } } },
    // down again: they let go, and the page moves on
    out: { len: 1.5, begin() { fall = 0; }, run(t) { seq = Math.max(seq, 9); fall = t; go(mix(this.y0, tagY, inOut((t - .22) / 1.2))); } , end() { fall = FALL; } },
    // up from below: the same thing backwards
    back: { len: 1.5, begin() { seq = 99; home = 0; J.on = false; this.f0 = fall || FALL; write(word.usedby, .75); write(word.people, 1.0); }, run(t) { fall = this.f0 * (1 - soft(t / 1.4)); go(mix(this.y0, st.y, inOut(t / 1.15))); }, end() { fall = 0; } },
    // up from the number: everyone goes back into the one drop, and it returns to the j
    home: { len: 1.35, begin() { seq = Math.max(seq, 9); fall = 0; }, run(t) { home = clamp(t / .62); const from = hit(), to = dot('josh'), u = clamp((t - .42) / .9); go(mix(this.y0, 0, inOut((t - .25) / 1.05))); if (t > .42) { J.on = true; J.x = mix(from[0], to[0], inOut(u)); J.y = mix(from[1], to[1], inOut(u)); J.r = mix(24, to[2], soft(u)); J.by = -.18 * Math.sin(u * Math.PI); } }, end() { seq = -1; home = 0; J.by = 0; J.wv += 7; place(); unwrite(word.usedby); unwrite(word.people); } },
  };
  let mine = -1; const go = y => { scrollTo({ top: y, behavior: 'instant' }); scroll = scrollY; mine = scroll; };
  function play(name) { const s = act = SCENES[name]; act.name = name; s.t = 0; s.y0 = scrollY; s.begin(); hold(true); }
  const hold = on => { if (!fine) html.classList.toggle('hold', on); };
  // one push, one scene
  function step(dir) {
    if (act) { if (act.t > act.len - .5 && !act.fresh) next = dir; return true; } const y = scrollY;
    if (y < st.y - 2) { if (dir > 0) { if (!landed) { next = 1; return true; } play('in'); return true; } if (y > 2) { play(seq >= 0 ? 'home' : 'in'); return true; } return false; }
    if (y < tagY - 2) { if (dir > 0) play('out'); else if (y > st.y + 2) play('back'); else play('home'); return true; }
    if (y <= tagY + 2 && dir < 0) { play('back'); return true; } return false;
  }
  function advance(dt) {
    if (act) { const s = act; s.t += dt; s.run(Math.min(s.t, s.len)); if (s.t >= s.len) { s.end?.(); act = null; hold(false); quiet = performance.now(); if (next) { const n = next; next = 0; if (!wheeling()) step(n); } } }
    else { if (seq >= 0 && scroll < st.y + st.h) seq += dt; if (next && landed) { next = 0; step(1); } }
  }

  /* listening for that push. Only near the top of the page; further down, scrolling is left completely alone */
  let armed = false, quiet = 0, lastWheel = 0, wheelSum = 0, touch = null; const wheeling = () => performance.now() - lastWheel < 90;
  const onWheel = e => { if (e.ctrlKey) return; const now = performance.now(), gap = now - lastWheel; lastWheel = now; const dir = Math.sign(e.deltaY); if (!dir) return;
    if (act) { e.preventDefault(); wheelSum = 0; return; } const y = scrollY, inside = y < tagY - 2 || (y <= tagY + 2 && dir < 0); if (!inside || (y <= 2 && dir < 0)) return; e.preventDefault();
    if (gap > 160) wheelSum = 0; if (now - quiet < 700 && gap < 160 && Math.abs(e.deltaY) < 60) return;       // the tail of the last swipe isn't a new one
    wheelSum += e.deltaY; if (Math.abs(wheelSum) > 8) { wheelSum = 0; step(dir); } };
  const onTouchStart = e => { touch = e.touches.length === 1 ? { y: e.touches[0].clientY, mode: 0 } : null; };
  const onTouchMove = e => { if (act) { if (e.cancelable) e.preventDefault(); if (touch) touch.mode = 2; return; } if (!touch || touch.mode === 1) return; if (touch.mode === 2) { if (e.cancelable) e.preventDefault(); return; }
    const dy = touch.y - e.touches[0].clientY; if (Math.abs(dy) < 5) { if (scrollY > 2 && scrollY < tagY - 2 && e.cancelable) e.preventDefault(); return; } const y = scrollY, dir = Math.sign(dy); if ((y < tagY - 2 && !(y <= 2 && dir < 0)) || (y <= tagY + 2 && dir < 0)) { if (e.cancelable) e.preventDefault(); touch.mode = 2; step(dir); } else touch.mode = 1; };
  const arm = on => { if (on === armed) return; armed = on; const f = on ? 'addEventListener' : 'removeEventListener'; window[f]('wheel', onWheel, { passive: false }); window[f]('touchmove', onTouchMove, { passive: false }); };
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!k || (e.key === ' ' && e.target.closest?.('a'))) return; if (act) { e.preventDefault(); return; } const y = scrollY; if ((y < tagY - 2 && !(y <= 2 && k < 0)) || (y <= tagY + 2 && k < 0)) { e.preventDefault(); step(k); } });
  // arrived some other way (scrollbar, momentum, a jump): finish the move for them
  let lastY = scrollY; addEventListener('scroll', () => { const y = scrollY, dir = Math.sign(y - lastY); lastY = y; arm(y < tagY + H * .7); if (act || !dir || Math.abs(y - mine) < 2) return; if (y > 6 && y < st.y - 6) { if (landed) play(dir > 0 || seq < 0 ? 'in' : 'home'); } else if (y > st.y + 6 && y < tagY - 6) play(dir > 0 && seq >= 0 && !fall ? 'out' : 'back'); else if (Math.abs(y - st.y) <= 6 && seq < 0) play('back'); else if (y >= tagY - 6) { seq = 99; fall = FALL; J.on = false; } else if (y <= 6 && seq >= 0) { SCENES.home.end(); fall = 0; J.on = true; } }, { passive: true });
  function toTop() { if (act) return; if (scrollY <= st.y + 2) { if (scrollY > 2) play('home'); return; } act = { len: 1.5, t: 0, y0: scrollY, run(t) { go(mix(this.y0, 0, inOut(t / 1.5))); }, end() { SCENES.home.end(); fall = 0; J.on = true; } }; hold(true); }

  function live(dt) {
    /* words write themselves, all the way, the first time they are seen */
    for (const w of ink.words) { if (w.t0 === null && !w.pale) { if (w.el.dataset.when === 'load') { if (born > w.wait) w.t0 = clock; } else if (w.y - w.em * .2 < scroll + H * (w === word.sign ? .985 : .92)) w.t0 = clock + w.wait; }
      w.pen = w.t0 === null ? 0 : clamp((clock - w.t0) * w.speed, 0, w.len); const h = hover === w ? 1 : 0; w.hot = Math.abs(h - w.hot) < .004 ? h : w.hot + (h - w.hot) * ease(9, dt);
      if (!w.done && w.pen >= w.len) { w.done = true; shine(w, .7 + w.wide * .09, .12); } const g = w.shone == null ? 9 : (clock - w.shone) / w.dur; w.glint = g >= 0 && g <= 1 ? mix(-.6, w.wide + .9, g) : -9; if (w.y > scroll - H && w.y < scroll + H * 2) ink.draw(w, calm ? still0 : light); }
    if (landed && seq < 0 && !act && scroll < 3 && clock > again) { if (again) { shine(word.hey, 1); shine(word.josh, 1.3, .25); } again = clock + 5.4; }
    /* a drop comes down on the j, and at the end one on the i */
    for (const o of [J, S]) { if (o === J ? !landed && word.josh.pen > word.josh.len * .93 : !o.down && word.sign.pen > word.sign.len * .97) { o.on = true; o.vz += 26 * dt; o.z -= o.vz * dt; if (o.z <= 0) { o.z = 0; o.wv += 10; if (o === J) { landed = true; html.classList.add('landed'); again = clock + 3.2; } else o.down = true; splash(o.x, o.y, o.r); } }
      o.wv += (-o.wob * 190 - o.wv * 5.2) * dt; o.wob += o.wv * dt; }
    if (!act && landed && seq < 0) { const D = dot('josh'); let [tx, ty] = D; const dx = ptr.x - tx, dy = ptr.y + scroll - ty, l = Math.hypot(dx, dy); if (ptr.seen && fine && l < D[2] * 5) { const s = (1 - l / (D[2] * 5)) * D[2] * 1.3; tx += dx / (l || 1) * s; ty += dy / (l || 1) * s; } J.x += (tx - J.x) * ease(9, dt); J.y += (ty - J.y) * ease(9, dt); J.r += (D[2] - J.r) * ease(6, dt); J.by *= Math.exp(-dt * 8); }
    const say = seq > 2.35 && !fall && !home; if (say !== told) { told = say; html.classList.toggle('told', say); } const show = seq >= 0 && !home && fall < .12; if (show !== live.show) { live.show = show; html.classList.toggle('stage-on', show); }
    const dk = seq > .32 && home < .5 && st.y - scroll < 60 && st.y + st.h - scroll > 60; if (dk !== dark) { dark = dk; html.classList.toggle('dark', dk); $('tc').content = dk ? '#0a0f19' : '#e6e9e9'; }
  }

  /* ---------- draw. The canvas is taller than the screen and sits in the page itself, so drops can't slip against the text ---------- */
  const still0 = [.62, .78]; let light = still0, base = 0, calm = false, again = 0, jl = 0, vj = 0, v0 = 0, y9 = scrollY; const lenses = [...d.querySelectorAll('.lens')];
  function frame(dt) {
    clock += dt; born += dt; scroll = scrollY; advance(dt); scroll = scrollY; live(dt);
    // jl: everything soft leans into it when the page starts or stops moving
    { const v = clamp((scroll - y9) / dt, -4000, 4000); y9 = scroll; const a = v - v0; v0 += a * ease(14, dt); vj += (-jl * 210 - vj * 11 + clamp(a, -1600, 1600) * .0016) * dt; jl = clamp(jl + vj * dt, -.09, .09); for (const l of lenses) if (Math.abs(jl - (l.jl || 0)) > .0004) { l.jl = jl; l.style.scale = `${(1 - jl * .45).toFixed(4)} ${(1 + jl * .75).toFixed(4)}`; } } tickCues(dt);
    if (ptr.seen) { ptr.speed = mix(ptr.speed, Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py) / Math.max(dt, .004), .3); ptr.px = ptr.x; ptr.py = ptr.y; } ptr.sx += (ptr.x - ptr.sx) * ease(16, dt); ptr.sy += (ptr.y - ptr.sy) * ease(16, dt); ptr.push += ((ptr.seen && seq > 2.4 && !act ? 1 : 0) - ptr.push) * ease(7, dt);
    const e = ease(2.2, dt); ptr.lx += ((ptr.seen ? ptr.x / W - .5 : 0) - ptr.lx) * e; ptr.ly += ((ptr.seen ? ptr.y / H - .5 : 0) - ptr.ly) * e; { const a = Math.atan2(.78, .62) - ptr.lx * .7 + ptr.ly * .35 + Math.sin(clock * .5) * .16; light = [Math.cos(a), Math.sin(a)]; }
    tickDew(dt); for (const r of rings) r[2] += dt; if (next7 && !swap && !act && (seq < 0 || seq > 2.9)) seat(); if (swap) { swap.t += dt; if (swap.late && swap.t > 1.15) { for (const p of swap.late) splash(p[0], p[1], 9); ring(swap.late[0][0], swap.late[0][1], .9); swap.late = null; } if (swap.t > 1.6) settle(); }
    const want = Math.round(clamp(scroll - M, 0, Math.max(0, docH - Hc)) * dpr) / dpr; if (act || Math.abs(want - base) > M * .55 || base > docH - Hc) { if (want !== base) { base = want; cv.style.transform = `translate3d(0,${base}px,0)`; } } gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const view = u => { gl.uniform3f(u.uView, W, Hc, base); gl.uniform2f(u.uLight, ...light); }, [hx, hy] = hit(), seen = seq >= 0 && st.y < base + Hc && st.y + st.h + 140 > base;
    if (seen) { const far = Math.hypot(W, st.h) * .78, t = clamp(seq / 1.15), R = far * (1 - Math.pow(1 - t, 2.6)) * (1 - soft((home - .25) / .75)); if (R > .5) { gl.bindVertexArray(quad); gl.useProgram(flood.p); const u = flood.u; view(u); gl.uniform4f(u.uBox, 0, st.y, W, st.h + 130); gl.uniform2f(u.uHit, hx, hy); gl.uniform4f(u.uLamp, ...lamp); gl.uniform1f(u.uShine, soft((seq - 1.7) / 1.5) * (1 - soft(fall / .5)) * (1 - soft(home * 2)) * (1 + .12 * Math.sin(clock * 1.3) + .8 * rings.reduce((a, r) => a + r[3] * Math.exp(-r[2] * 3), 0))); gl.uniform3f(u.uFlood, R, st.y + st.h, Math.min(105, W * .14) * soft(fall / 1.3)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    if (seen && fall < FALL && N) { gl.useProgram(all.p); const u = all.u; view(u); gl.uniform1f(u.uT, clock); gl.uniform4f(u.uTime, seq, fall, home, clock); gl.uniform1f(u.uSwap, swap && !act ? swap.t : -1); gl.uniform4f(u.uStage, 0, st.y, W, st.h); gl.uniform4f(u.uNum, ...box); gl.uniform4fv(u['uRing[0]'], rings.flat()); gl.uniform2f(u.uHit, hx, hy); gl.uniform4f(u.uPtr, ptr.sx, ptr.sy + scroll, fine ? 74 : 60, ptr.push * .55); gl.bindVertexArray(many.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N); }
    let n = 0; const D = few.data, put = (x, y, r, w, bx, by, dp, z) => { if (n >= 418 || r < .15 || y < base - r * 3 - 60 || y > base + Hc + r * 3 + 60) return; D.set([x, y, r, w, bx, by, dp, z], n++ * 8); };
    for (const p of dew) put(p.x, p.y, p.r, p.w + jl * p.soft * 3, p.vx * .0006, clamp(p.vy * .0022 + jl * p.soft * 2.4, -.3, .3), 0, 0);
    for (const p of drips) put(p.x, p.y, p.r, 0, 0, clamp(p.vy / 2600, 0, .3), p.dark ? 1 : 0, 0); for (const c of cues) if (c.on > .02) put(c.x, c.y + c.sag * c.R * .22, c.R * c.on, c.w, 0, c.sag * .20, c.dark ? 1 : 0, 0); for (const o of [J, S]) if (o.on && o.z <= 5.8) put(o.x, o.y, o.r, o.wob, o.bx, o.by, o === J && home > .05 && home < 1 && J.y > st.y ? 1 - home : 0, Math.max(0, o.z));
    if (n) { gl.useProgram(one.p); const u = one.u; view(u); gl.uniform1f(u.uT, clock); gl.bindVertexArray(few.v); gl.bindBuffer(gl.ARRAY_BUFFER, few.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, n * 8); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  }

  /* ---------- run. A slow frame makes the scene a touch longer, never jumpier ---------- */
  layout(); arm(scrollY < tagY + H * .7); if (scrollY > 40) { born = 9; landed = true; J.z = 0; html.classList.add('landed'); if (scrollY >= st.y - 6) { seq = 99; J.on = false; if (scrollY > st.y + 6) fall = FALL; } }
  let lw = innerWidth, lh = innerHeight, last = 0, raf = 0, sum = 0, cnt = 0, held = false, a0 = 0, saving = false;
  const relayout = () => { const inStage = Math.abs(scrollY - st.y) < 8 && seq >= 0; layout(); if (inStage && !act) go(st.y); if (seq >= 0) J.on = false; };
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130) return; lw = innerWidth; lh = innerHeight; relayout(); }); addEventListener('load', () => { if (html.scrollHeight !== docH) relayout(); });
  const loop = now => { raf = requestAnimationFrame(loop); const ms = last ? now - last : 16; last = now; if (ms < 250) { cnt++; sum += ms; } if (cnt === 40) { const a = sum / cnt, sharp = Math.min(devicePixelRatio || 1, 2); cnt = sum = 0; if (a <= 20) a0 = 0; else if (!saving) { // slow? Draw fewer pixels. If that changes nothing, it isn't slow, the phone is saving power: go back to sharp
      if (a0 && a > a0 * .92) { saving = true; calm = false; dpr = sharp; } else if (dpr > 1 || !calm) { a0 = a; calm = true; dpr = Math.max(1, dpr * (a > 32 ? .7 : .84)); } cv.width = Math.round(W * dpr); cv.height = Math.round(Hc * dpr); } } frame(clamp(ms, 4, 34) / 1000); };
  const run = () => { if (held || raf || d.hidden) return; last = 0; raf = requestAnimationFrame(loop); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  d.addEventListener('visibilitychange', () => d.hidden ? stop() : run());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); html.classList.remove('gl', 'hold'); html.classList.add('flat'); });
  frame(.016); born = Math.max(0, born - .016);
  return { go: run, toTop, step, state: () => ({ scene: act?.name || '', t: act ? +act.t.toFixed(2) : 0, seq: +seq.toFixed(2), fall: +fall.toFixed(2), home, landed, y: Math.round(scrollY), stops: [Math.round(st.y), Math.round(tagY)], people: N, dpr }),
    // for stills
    still(o = {}) { held = true; stop(); if (o.done) { born = 9; ink.words.forEach(w => { if (!w.pale) { w.t0 = -99; w.done = true; } }); landed = true; J.z = 0; J.vz = 0; html.classList.add('landed'); place(); } if (o.y != null) { act = null; mine = o.y; if (o.y >= tagY - 6) { seq = 99; fall = FALL; J.on = false; } go(o.y); mine = scrollY; } if (o.play) play(o.play); for (let i = 0, n = Math.round((o.secs || 0) * 60); i < n; i++) frame(1 / 60); frame(.0001); gl.finish(); } };
}
