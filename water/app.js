// Runs the water: what touches it, where the drop goes, when each word gets written.
import { SHEET, SPREAD, INK } from './ink.js';
import { QUAD, SIM, CAUSTIC_V, CAUSTIC_F, INK_V, INK_F, PAGE } from './shaders.js';

const d = document, html = d.documentElement, $ = id => d.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export async function start() {
  const fine = matchMedia('(pointer: fine)').matches, cv = $('water'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('no float targets');

  const prog = (vs, fs) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const inkF = INK_F.replaceAll('SPREAD', SPREAD.toFixed(4)), sim = prog(QUAD, SIM), cau = prog(CAUSTIC_V, CAUSTIC_F), pen = prog(INK_V, inkF), page = prog(QUAD, PAGE);
  const target = (w, h, int, fmt, type, filter) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, type, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, filter)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } }; };

  const img = new Image(); img.src = '/water/ink.webp'; await img.decode(); if (d.fonts) await Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
  const sheet = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* ---------- size and layout ---------- */
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, fine ? 2 : 2), sims = [], cauT = null, inkT = null, grid = null, scroll = scrollY, lastScroll = scrollY, edge = 1e6, edgeEnd = 1e7;
  const words = [...d.querySelectorAll('[data-ink]')].map(el => ({ el, k: el.dataset.ink, m: INK[el.dataset.ink], pen: 0, on: false, hot: 0, dim: 1, wait: +(el.dataset.wait || 0), speed: +(el.dataset.speed || 5.2), hand: el.dataset.when !== 'load' })), word = Object.fromEntries(words.map(w => [w.k, w]));
  const ruler = d.createElement('canvas').getContext('2d');
  function layout() {
    W = cv.clientWidth; H = cv.clientHeight; const y0 = scrollY; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const cell = W < 700 ? 4 : 5.2, sw = Math.round(W / cell), sh = Math.round(H / cell); [...sims, cauT, inkT].forEach(t => t && t.free());
    sims = [0, 1].map(() => target(sw, sh, gl.RG16F, gl.RG, gl.HALF_FLOAT, gl.LINEAR)); const cs = W < 700 ? 1 : .75; cauT = target(Math.round(W * cs), Math.round(H * cs), gl.R16F, gl.RED, gl.HALF_FLOAT, gl.LINEAR); inkT = target(cv.width, cv.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    const nx = Math.round(W / 7), ny = Math.round(H / 7), P = new Float32Array((nx + 1) * (ny + 1) * 2), I = new Uint32Array(nx * ny * 6); let k = 0, q = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P[k++] = i / nx; P[k++] = j / ny; } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.set([a, a + 1, b, a + 1, b + 1, b], q); q += 6; }
    if (grid) { gl.deleteVertexArray(grid.v); grid.b.forEach(b => gl.deleteBuffer(b)); } grid = { v: gl.createVertexArray(), n: q, b: [gl.createBuffer(), gl.createBuffer()] }; gl.bindVertexArray(grid.v); gl.bindBuffer(gl.ARRAY_BUFFER, grid.b[0]); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid.b[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindVertexArray(null);
    words.forEach(w => {                                  // sit each word exactly where the page's own (invisible) text is
      const c = getComputedStyle(w.el); w.em = parseFloat(c.fontSize); w.el.style.width = w.m.adv + 'em'; const r = w.el.getBoundingClientRect(); ruler.font = `${w.em}px ${c.fontFamily}`; const m = ruler.measureText('H'), a = m.fontBoundingBoxAscent, b = m.fontBoundingBoxDescent;
      w.x = r.left; w.y = r.top + y0 + (r.height - a - b) / 2 + a; w.w = w.m.adv * w.em; });
    const e = $('deep'); edge = e.getBoundingClientRect().top + y0; edgeEnd = html.scrollHeight;
    const f = $('pond').getBoundingClientRect(); pond = { x: f.left, y: f.top + y0, w: f.width, h: f.height };
  }

  /* ---------- things that touch the water ---------- */
  let dips = []; const dip = (x, y, r, a, x2 = x, y2 = y) => { if (dips.length < 10) dips.push([x, y, r, a, x2, y2]); };
  const ptr = { x: -999, y: -999, px: -999, py: -999, seen: false, lx: 0, ly: 0 };
  addEventListener('pointermove', e => { if (!ptr.seen) { ptr.px = e.clientX; ptr.py = e.clientY; } ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; }, { passive: true });
  addEventListener('pointerdown', e => { ptr.x = ptr.px = e.clientX; ptr.y = ptr.py = e.clientY; dip(e.clientX, e.clientY, 15, -1.5); }, { passive: true });
  d.addEventListener('pointerleave', () => { ptr.seen = false; });
  let hover = null; words.forEach(w => { const a = w.el.closest('a'); if (!a) return; const on = () => { if (hover !== w) for (let i = 0; i < 4; i++) dip(w.x + w.w * (.12 + .25 * i), w.y - scroll - w.em * .1, 13, -.55); hover = w; }; a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') on(); }); a.addEventListener('pointerleave', () => { hover = null; }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) on(); }); a.addEventListener('blur', () => { hover = null; }); });

  /* ---------- the drop. It is the dot of the j, then runs, then carries light, then dots the i of the signature ---------- */
  let pond = { x: 0, y: 0, w: 1, h: 1 }, born = 0, clock = 0, slosh = 0, sloshV = 0, beam = 0, fell = false, signed = false;
  const mk = dark => ({ x: 0, y: -400, vx: 0, vy: 0, r: 0, z: 0, vz: 0, wob: 0, wobV: 0, bx: 0, by: 0, dark }), drop = mk(0), hunters = [mk(1), mk(1)], run = { x: .7, y: .4, a: 2, t: 0, pop: 0 };
  drop.z = 6;
  const dot = k => { const w = word[k], q = w.m.dots[0]; return [w.x + (q[0] - (k === 'josh' ? .022 : 0)) * w.em, w.y - (q[1] + (k === 'josh' ? .028 : .012)) * w.em, Math.max(k === 'josh' ? 10.5 : 7, q[2] * w.em * (k === 'josh' ? 1.72 : 2))]; };
  function land(b, power) { b.z = 0; b.vz = 0; b.wobV += 9; dip(b.x, b.y - scroll, b.r * .95, -power); }
  function steer(b, tx, ty, k, c, dt) { b.vx += (tx - b.x) * k * dt; b.vy += (ty - b.y) * k * dt; const f = Math.exp(-c * dt); b.vx *= f; b.vy *= f; const px = b.x, py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; const sp = Math.hypot(b.vx, b.vy); if (sp > 45 && b.z <= 0 && b.r > 2) dip(px, py - scroll, b.r * .72, -Math.min(.32, sp * .00042), b.x, b.y - scroll); }
  function wobble(b, dt) { b.wobV += (-b.wob * 190 - b.wobV * 5.2) * dt; b.wob += b.wobV * dt; const sp = Math.hypot(b.vx, b.vy), st = Math.min(.30, sp / 2600), k = 1 - Math.exp(-dt * 9); b.bx += ((sp ? b.vx / sp : 0) * st - b.bx) * k; b.by += ((sp ? b.vy / sp : 0) * st - b.by) * k; }

  function story(dt) {
    const mid = scroll + H * .5, near = [['josh', word.josh.y], ['pond', pond.y + pond.h * .5], ['beam', word.beam.y], ['links', (word.linkedin.y + word.email.y) / 2], ['sign', word.sign.y - H * .12]].sort((a, b) => Math.abs(a[1] - mid) - Math.abs(b[1] - mid))[0][0], j = word.josh;
    /* words write themselves the first time they come into view */
    let q = 0; words.forEach(w => { if (!w.on && (w.hand ? w.y - w.em * .12 < scroll + H * (w.k === 'sign' ? .985 : .90) : born > w.wait)) { w.on = true; w.t0 = born + (w.hand ? w.wait : 0); }
      if (w.on) w.pen = clamp((born - w.t0) * w.speed / w.m.len); const lit = !hover || hover === w || !w.el.closest('.links'); w.dim += ((lit ? 1 : .42) - w.dim) * (1 - Math.exp(-dt * 8)); w.hot += ((hover === w ? 1 : 0) - w.hot) * (1 - Math.exp(-dt * 7)); });

    /* the runner and its hunters */
    const active = near === 'pond' && fell, rr = Math.min(30, W * .036 + 8); run.t += dt;
    { run.a += (Math.sin(run.t * 1.9) * 1.7 + Math.sin(run.t * .7) * .9) * dt; const v = Math.min(pond.w, 1000) * (.17 + .08 * Math.sin(run.t * 2.1)); let X = pond.x + run.x * pond.w + Math.cos(run.a) * v * dt, Y = pond.y + run.y * pond.h + Math.sin(run.a) * v * dt * .8;
      if (X < pond.x || X > pond.x + pond.w) { run.a = Math.PI - run.a; X = clamp(X, pond.x, pond.x + pond.w); } if (Y < pond.y || Y > pond.y + pond.h) { run.a = -run.a; Y = clamp(Y, pond.y, pond.y + pond.h); } run.x = (X - pond.x) / pond.w; run.y = (Y - pond.y) / pond.h; }
    const rx = pond.x + run.x * pond.w, ry = pond.y + run.y * pond.h;
    hunters.forEach((h, i) => {
      const want = active && !run.pop ? 1 : active ? 1 : 0; h.r += (rr * .62 * want - h.r) * (1 - Math.exp(-dt * 3)); if (h.r < 1) { h.x = pond.x + pond.w * (i ? .95 : .05); h.y = pond.y + pond.h * (i ? .2 : .9); h.vx = h.vy = 0; if (!want) return; }
      const lead = i ? 0 : .55; let tx = drop.x + drop.vx * lead, ty = drop.y + drop.vy * lead; const o = hunters[1 - i], sx = h.x - o.x, sy = h.y - o.y, sl = Math.hypot(sx, sy) || 1; if (sl < rr * 3.4) { tx += sx / sl * rr * 3; ty += sy / sl * rr * 3; }
      const l = Math.hypot(tx - h.x, ty - h.y) || 1, sp = Math.min(pond.w, 1000) * .175; steer(h, h.x + (tx - h.x) / l * sp * .4, h.y + (ty - h.y) / l * sp * .4, 9, 3.4, dt); wobble(h, dt);
      if (active && Math.hypot(h.x - drop.x, h.y - drop.y) < h.r + drop.r * .9 && drop.r > rr * .8) { const a = Math.atan2(drop.y - h.y, drop.x - h.x); drop.vx += Math.cos(a) * 420; drop.vy += Math.sin(a) * 420; drop.wobV += 7; run.a = a; run.x = clamp(run.x + Math.cos(a) * .3); run.y = clamp(run.y + Math.sin(a) * .4); dip(drop.x, drop.y - scroll, drop.r, -.9); }
    });

    /* the drop */
    const done = j.pen > .93, D = dot('josh');
    if (!fell) { drop.x = D[0]; drop.y = D[1]; drop.r = D[2]; if (done) { drop.vz += 26 * dt; drop.z -= drop.vz * dt; if (drop.z <= 0) { fell = true; land(drop, 3.1); html.classList.add('landed'); } } wobble(drop, dt); return near; }
    let tx, ty, r, k = 30, c = 7.5;
    if (near === 'josh') { [tx, ty, r] = D; const dx = ptr.x - tx, dy = ptr.y + scroll - ty, l = Math.hypot(dx, dy); if (ptr.seen && fine && l < r * 7) { const s = (1 - l / (r * 7)) * r * 1.5; tx += dx / (l || 1) * s; ty += dy / (l || 1) * s; } }
    else if (near === 'pond') { tx = rx; ty = ry; r = rr; k = 16; c = 4.6; }
    else if (near === 'beam') { const b = word.beam; r = W < H ? Math.min(40, W * .062) : Math.min(46, W * .05 + 14); tx = Math.max(r + 14, b.x - b.em * .10); ty = b.y - b.em * .10; }
    else if (near === 'links') { const w = hover || word.whatsapp; r = clamp(W * .016 + 6, 13, 30); tx = W < H ? W * .80 : w.x - r * 2.1; ty = W < H ? word.whatsapp.y - w.em * 1.25 : w.y - w.em * .12; if (W < H) r *= 1.7; }
    else { const w = word.sign, s = dot('sign'), ok = w.pen > .97; [tx, ty, r] = s; if (!ok) { tx = w.x + w.w * (.05 + .9 * w.pen) + r * 3; ty = w.y - w.em * .62; } else if (!signed && Math.hypot(tx - drop.x, ty - drop.y) < 3) { signed = true; drop.wobV += 9; dip(tx, ty - scroll, 15, -2.4); } }
    if (Math.abs(ty - drop.y) > H * 1.4) { drop.y = ty + Math.sign(drop.y - ty) * H * .8; drop.x = tx; }
    drop.r += (r - drop.r) * (1 - Math.exp(-dt * 4)); steer(drop, tx, ty, k, c, dt); wobble(drop, dt);
    return near;
  }

  /* ---------- draw ---------- */
  const use = (p, t) => { gl.useProgram(p.p); if (t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.w, t.h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); } return p.u; }, tex = (i, t, u) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  let light = [.62, .78], simAcc = 0, navDark = null;
  function frame(dt) {
    clock += dt; born += dt; scroll = scrollY; const ds = scroll - lastScroll; lastScroll = scroll;
    sloshV += (-slosh * 34 - sloshV * 3.4) * dt - clamp(ds, -90, 90) * 1.5 * dt * 10 * .35; slosh = clamp(slosh + sloshV * dt, -70, 70);
    if (ptr.seen) { const dx = ptr.x - ptr.px, dy = ptr.y - ptr.py, l = Math.hypot(dx, dy); if (l > 1.5) dip(ptr.px, ptr.py, fine ? 12 : 14, -Math.min(.26, .03 + l * .0055), ptr.x, ptr.y); ptr.px = ptr.x; ptr.py = ptr.y; }
    const e = 1 - Math.exp(-dt * 2.2); ptr.lx += ((ptr.seen ? ptr.x / W - .5 : 0) - ptr.lx) * e; ptr.ly += ((ptr.seen ? ptr.y / H - .5 : 0) - ptr.ly) * e;
    { const a = Math.atan2(.78, .62) - ptr.lx * .5 + ptr.ly * .25 + .06 * Math.sin(clock * .2); light = [Math.cos(a), Math.sin(a)]; }
    const near = story(dt); beam += ((near === 'beam' && word.beam.pen > .4 && Math.hypot(drop.vx, drop.vy) < 160 ? 1 : 0) - beam) * (1 - Math.exp(-dt * 2.6));

    gl.disable(gl.BLEND); gl.bindVertexArray(quad); simAcc = Math.min(simAcc + dt * 120, 4); let first = true;
    while (simAcc >= 1) {
      simAcc--; const [a, b] = sims, u = use(sim, b), n = first ? dips.length : 0; tex(0, a.t, u.uH); gl.uniform2f(u.uPx, 1 / a.w, 1 / a.h); gl.uniform2f(u.uSize, W, H); gl.uniform2f(u.uShift, 0, first ? -ds / H : 0); gl.uniform1i(u.uN, n);
      if (n) { gl.uniform4fv(u.uDip, dips.flatMap(p => [p[0], H - p[1], p[2], p[3]])); gl.uniform4fv(u.uTo, dips.flatMap(p => [p[4], H - p[5], 0, 0])); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); sims.reverse(); if (first) dips = []; first = false;
    }
    const S = sims[0], RIP = 44, swellK = .8, common = u => { gl.uniform1f(u.uT, clock); gl.uniform1f(u.uScroll, scroll); gl.uniform1f(u.uSwell, swellK); gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uPx, 1 / S.w, 1 / S.h); gl.uniform1f(u.uRip, RIP); };

    { const u = use(cau, cauT); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); tex(0, S.t, u.uH); common(u); gl.bindVertexArray(grid.v); gl.drawElements(gl.TRIANGLES, grid.n, gl.UNSIGNED_INT, 0); gl.bindVertexArray(quad); }

    { const u = use(pen, inkT); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendEquation(gl.MAX); tex(0, sheet, u.uSheet); gl.uniform2f(u.uRes, W, H);
      words.forEach(w => { const [x, y, bw, bh] = w.m.box, s = w.em / w.m.k, X = w.x - w.m.ox * w.em, Y = w.y - w.m.oy * w.em - scroll; if (!w.pen || Y > H + 40 || Y + bh * s < -40) return;
        gl.uniform4f(u.uBox, X, Y, bw * s, bh * s); gl.uniform4f(u.uUV, x / SHEET[0], y / SHEET[1], bw / SHEET[0], bh / SHEET[1]); gl.uniform1f(u.uPen, w.pen); gl.uniform1f(u.uPxEm, w.em * dpr); gl.uniform1f(u.uDim, w.dim); gl.uniform1f(u.uFat, w.hot * .0045 + clamp((.0011 * 260 - w.em * .0011) / 260 * 8, 0, .0055));
        [1, 0].forEach(sh => { gl.uniform1f(u.uShade, sh); gl.uniform1f(u.uDim, sh ? w.dim * clamp((w.em - 50) / 190) : w.dim); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); }); gl.disable(gl.BLEND); }

    { const u = use(page, null); tex(0, S.t, u.uH); tex(1, cauT.t, u.uCaus); tex(2, inkT.t, u.uInk); common(u); gl.uniform2f(u.uLight, ...light); gl.uniform1f(u.uEdge, edge - scroll); gl.uniform1f(u.uSlosh, slosh); gl.uniform1f(u.uBeam, beam); gl.uniform4f(u.uSrc, drop.x, drop.y - scroll, drop.r, .02);
      const all = [drop, ...hunters]; gl.uniform4fv(u.uDrop, all.flatMap(b => [b.x, b.y - scroll, b.z > 5.8 ? 0 : b.r, Math.max(0, b.z)])); gl.uniform4fv(u.uBend, all.flatMap(b => [b.bx, b.by, b.wob, b.dark])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const dark = edge - scroll < 36; if (dark !== navDark) { navDark = dark; html.classList.toggle('dark', dark); $('tc').content = dark ? '#0a0f19' : '#e6e9e9'; }
  }

  /* ---------- run ---------- */
  layout(); let lw = innerWidth, lh = innerHeight, last = 0, raf = 0, sum = 0, cnt = 0, held = false;
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130) return; lw = innerWidth; lh = innerHeight; layout(); });
  const loop = now => { raf = requestAnimationFrame(loop); const ms = last ? now - last : 16; last = now; if (ms < 250) { cnt++; sum += ms; } if (cnt === 50) { const a = sum / cnt; cnt = sum = 0; if (a > 21 && dpr > .9) { dpr = Math.max(.9, dpr * (a > 34 ? .7 : .84)); layout(); } } frame(Math.min(ms, 50) / 1000); };
  const go = () => { if (held || raf || d.hidden) return; last = 0; raf = requestAnimationFrame(loop); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  d.addEventListener('visibilitychange', () => d.hidden ? stop() : go());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); html.classList.remove('gl'); html.classList.add('flat'); });
  frame(0); born = 0;
  return { go, layout, state: () => ({ fell, signed, beam: +beam.toFixed(2), drop: [drop.x | 0, (drop.y - scroll) | 0, drop.r | 0], dpr }),
    // for stills: jump somewhere and let it run
    still(y, secs = 3, o = {}) { held = true; stop(); if (o.done) { fell = true; drop.z = 0; words.forEach(w => { w.on = true; w.t0 = -99; }); const D = dot('josh'); drop.x = D[0]; drop.y = D[1]; drop.r = D[2]; html.classList.add('landed'); } scrollTo({ top: y, behavior: 'instant' }); lastScroll = scrollY; if (o.hover != null) hover = words.filter(w => w.el.closest('.links'))[o.hover]; const n = Math.round(secs * 60); for (let i = 0; i < n; i++) { if (o.path && n - i < 50) { const t = 1 - (n - i) / 50; ptr.seen = true; ptr.x = o.path[0] + (o.path[2] - o.path[0]) * t; ptr.y = o.path[1] + (o.path[3] - o.path[1]) * t + Math.sin(t * 9) * 30; if (n - i === 49) { ptr.px = ptr.x; ptr.py = ptr.y; } } frame(1 / 60); } gl.finish(); } };
}
