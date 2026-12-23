// The drops. One falls in as the dot of the j. Scroll on and it hits the next page as ink and bursts into
// one drop for every person who has used something here; they gather into the number itself.
import { SHEET, SPREAD, INK } from './ink.js';
import { QUAD, PAPER, INK_V, INK_F, BLIT, DROP_V, DROP_F } from './shaders.js';

const d = document, html = d.documentElement, $ = id => d.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, ease = (r, dt) => 1 - Math.exp(-dt * r);
const RGB = { ink: [10 / 255, 15 / 255, 25 / 255], foam: [230 / 255, 233 / 255, 233 / 255] };

export async function start() {
  const fine = matchMedia('(pointer: fine)').matches, cv = $('glass'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
  const prog = (vs, fs, at) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    ['a', 'd0', 'd1'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const paper = prog(QUAD, PAPER), pen = prog(INK_V, INK_F.replaceAll('SPREAD', SPREAD.toFixed(4))), blit = prog(QUAD, BLIT), dropP = prog(DROP_V, DROP_F);
  const img = new Image(); img.src = '/drops/ink.webp'; await img.decode(); if (d.fonts) await Promise.race([Promise.all([d.fonts.ready, d.fonts.load('80px "Nothing You Could Do"', '3,525')]), new Promise(r => setTimeout(r, 2500))]);
  const clampTex = () => { [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); };
  const sheet = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); clampTex();
  const pageT = gl.createTexture(), pageF = gl.createFramebuffer(), corners = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const MAX = 9400, F = 8, data = new Float32Array(MAX * F), inst = gl.createBuffer(), dropV = gl.createVertexArray(); gl.bindVertexArray(dropV); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); [1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F * 4, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);

  /* ---------- layout ---------- */
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), scroll = scrollY, crowdTop = 0, crowdH = 1, keep = [];
  const stageEl = $('stage'), words = [...d.querySelectorAll('[data-ink]')].map(el => ({ el, k: el.dataset.ink, m: INK[el.dataset.ink], pen: 0, on: false, hot: 0, dim: 1, pin: stageEl.contains(el), wait: +(el.dataset.wait || 0), speed: +(el.dataset.speed || 5.2), hand: el.dataset.when !== 'load' })), word = Object.fromEntries(words.map(w => [w.k, w]));
  const ruler = d.createElement('canvas').getContext('2d'), stageY = () => { const t = crowdTop - scroll; return t > 0 ? t : Math.min(0, t + crowdH - H); };
  function layout() {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const y0 = scrollY;
    gl.bindTexture(gl.TEXTURE_2D, pageT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); clampTex(); gl.bindFramebuffer(gl.FRAMEBUFFER, pageF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pageT, 0);
    const c = $('crowd').getBoundingClientRect(), s = stageEl.getBoundingClientRect(); crowdTop = c.top + y0; crowdH = c.height;
    words.forEach(w => { const cs = getComputedStyle(w.el); w.em = parseFloat(cs.fontSize); w.el.style.width = w.m.adv + 'em'; const r = w.el.getBoundingClientRect(); ruler.font = `${w.em}px ${cs.fontFamily}`; const m = ruler.measureText('H'), a = m.fontBoundingBoxAscent, b = m.fontBoundingBoxDescent;
      w.x = r.left; w.y = r.top + (w.pin ? -s.top : y0) + (r.height - a - b) / 2 + a; w.w = w.m.adv * w.em; });
    keep = [...d.querySelectorAll('.t,.lens,.links li,.w')].filter(e => !stageEl.contains(e)).map(e => { const r = e.getBoundingClientRect(); return [r.left - 14, r.top + y0 - 10, r.right + 14, r.bottom + y0 + 10]; });
    seedDew(); aim();
  }

  /* ---------- everyone: one drop each ---------- */
  let N = 0, who = [], built = '';
  function setPeople(n) { n = Math.min(n, 9000); if (n === N) return; N = n; while (who.length < N) who.push({ x: 0, y: 0, vx: 0, vy: 0, r: 0, sx: 0, sy: 0, sr: 3, nx: 0, ny: 0, nr: 3, a: Math.random(), b: Math.random(), c: Math.random() }); who.length = N; built = ''; if (W) aim(); }
  // spread exactly N drops over the shape of the number
  function aim() {
    const el = $('num'), s = stageEl.getBoundingClientRect(), r = el.getBoundingClientRect(), key = [W, H, N, el.textContent].join(); if (!N || key === built) return; built = key;
    const fs = parseFloat(getComputedStyle(el).fontSize), q = W < 700 ? 3 : 1.5, c = d.createElement('canvas'), pad = fs * .5; c.width = Math.ceil((r.width + pad * 2) * q); c.height = Math.ceil((r.height + pad * 2) * q); const g = c.getContext('2d', { willReadFrequently: true });
    g.scale(q, q); g.font = `${fs}px "Nothing You Could Do"`; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round'; g.lineWidth = fs * .058; { const ch = [...el.textContent], ls = fs * .045, w = ch.map(c => g.measureText(c).width + (c === ',' ? ls * .4 : ls)); let x = r.width / 2 + pad - (w.reduce((a, b) => a + b, 0) - ls) / 2; ch.forEach((c, i) => { g.fillText(c, x, r.height / 2 + pad); g.strokeText(c, x, r.height / 2 + pad); x += w[i]; }); }
    const px = g.getImageData(0, 0, c.width, c.height).data, on = []; for (let i = 3, k = 0; i < px.length; i += 4, k++) if (px[i] > 128) on.push(k);
    const base = Math.sqrt(on.length / q / q * (W < 700 ? 1.5 : .80) / N / Math.PI), cell = base * 2.2, grid = new Map(), ox = r.left - s.left - pad, oy = r.top - s.top - pad, near = (x, y) => { let m = 9e9; const a = Math.floor(x / cell), b = Math.floor(y / cell); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of grid.get((a + i) * 9973 + b + j) || []) m = Math.min(m, (p[0] - x) ** 2 + (p[1] - y) ** 2); return m; };
    for (const p of who) { let bx = 0, by = 0, bm = -1; for (let t = 0; t < 7; t++) { const k = on[Math.random() * on.length | 0], x = (k % c.width + Math.random()) / q, y = (Math.floor(k / c.width) + Math.random()) / q, m = near(x, y); if (m > bm) { bm = m; bx = x; by = y; } }
      const h = Math.floor(bx / cell) * 9973 + Math.floor(by / cell); grid.has(h) ? grid.get(h).push([bx, by]) : grid.set(h, [[bx, by]]); p.nx = bx + ox; p.ny = by + oy; p.nr = Math.max(.8, base * (.66 + .75 * p.a * p.a + .25 * p.b)); }
    const roam = Math.sqrt(W * H / N) * .30; for (const p of who) { p.sx = p.b * W; p.sy = p.c * H; p.sr = roam * (.35 + 1.25 * Math.pow(p.a, 4) + .45 * p.a); }
  }
  setPeople(window.peopleCount || 3525); addEventListener('people', () => setPeople(window.peopleCount));

  /* ---------- the few that sit around on the page. Now and then one gets heavy and runs ---------- */
  let dew = [], runIn = 2;
  const clear = (x, y, r) => keep.every(k => x + r < k[0] || x - r > k[2] || y + r < k[1] || y - r > k[3]), size = () => 2.5 + 19 * Math.pow(Math.random(), 3.2);
  function seedDew() { dew = []; const full = html.scrollHeight, want = W * (full - crowdH) / 34000; for (let i = 0; i < want * 3 && dew.length < Math.min(170, want); i++) { const r = size() * (W < 700 ? .72 : 1), x = Math.random() * W, y = Math.random() * full; if (y > crowdTop - 30 && y < crowdTop + crowdH + 90) continue; if (clear(x, y, r) && dew.every(o => Math.hypot(o.x - x, o.y - y) > (o.r + r) * 1.4)) dew.push({ x, y, r, R: r, vx: 0, vy: 0, w: 0, wv: 0, run: 0, last: y }); } }
  function tickDew(dt) {
    runIn -= dt; if (runIn < 0) { runIn = 1.6 + Math.random() * 2.6; const c = dew.filter(p => !p.run && p.R > 8 && p.y > scroll + 20 && p.y < scroll + H * .7); if (c.length) { const p = c[Math.random() * c.length | 0]; p.run = 60 + Math.random() * 90; p.last = p.y; } }
    for (let i = dew.length - 1; i >= 0; i--) {
      const p = dew[i]; if (p.dry) { p.R -= dt * p.dry; if (p.R < .4) { dew.splice(i, 1); continue; } } p.r += (p.R - p.r) * ease(9, dt); p.wv += (-p.w * 170 - p.wv * 6) * dt; p.w += p.wv * dt;
      if (p.y < scroll - 120 || p.y > scroll + H + 200) { if (p.run) { p.run = 0; p.vy = 0; } continue; }
      if (ptr.seen && fine) { const dx = p.x - ptr.x, dy = p.y - scroll - ptr.y, l = Math.hypot(dx, dy) || 1, R = 46 + p.r; if (l < R) { const f = (1 - l / R) * 1500 * Math.min(1, ptr.speed / 260); p.vx += dx / l * f * dt; p.vy += dy / l * f * dt; } }
      if (p.run) { const go = p.run * (1 + .9 * Math.sin(p.y * .045) + .5 * Math.sin(p.y * .13)); p.vy += (Math.max(8, go) - p.vy) * ease(5, dt); p.vx += Math.sin(p.y * .03 + i) * 22 * dt; if (p.y - p.last > 15 + p.r) { p.last = p.y; const r = p.r * (.14 + .16 * Math.random()); p.R *= .985; if (dew.length < 230) dew.push({ x: p.x + (Math.random() - .5) * p.r * .5, y: p.y - p.r * 1.1, r, R: r, vx: 0, vy: 0, w: 0, wv: 0, run: 0, last: 0, dry: .5 + Math.random() }); } if (p.R < 5 || p.y > crowdTop - 50 && p.y < crowdTop + crowdH) { p.run = 0; if (p.y > crowdTop - 50 && p.y < crowdTop + crowdH) p.dry = 14; } }
      const f = Math.exp(-dt * (p.run ? 1.2 : 5)); p.vx *= f; if (!p.run) p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.run || Math.abs(p.vx) + Math.abs(p.vy) > 14) for (let j = dew.length - 1; j >= 0; j--) { const o = dew[j]; if (o === p || o.r > p.r || (o.dry && o.y < p.y)) continue; if (Math.hypot(o.x - p.x, o.y - p.y) < (o.r + p.r) * .86) { p.R = Math.min(30, Math.hypot(p.R, o.R)); p.wv += 5; p.x += (o.x - p.x) * .15; o.dry = 90; } }
    }
  }

  /* ---------- pointer ---------- */
  const ptr = { x: -999, y: -999, px: 0, py: 0, seen: false, speed: 0, lx: 0, ly: 0 };
  addEventListener('pointermove', e => { if (!ptr.seen) { ptr.px = e.clientX; ptr.py = e.clientY; } ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; }, { passive: true });
  addEventListener('pointerdown', e => { ptr.x = ptr.px = e.clientX; ptr.y = ptr.py = e.clientY; ptr.seen = true; ptr.speed = 700; }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { if (e.pointerType !== 'mouse') ptr.seen = false; }, { passive: true })); d.addEventListener('pointerleave', () => { ptr.seen = false; });
  let hover = null; words.forEach(w => { const a = w.el.closest('a'); if (!a) return; a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hover = w; }); a.addEventListener('pointerleave', () => { hover = null; }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hover = w; }); a.addEventListener('blur', () => { hover = null; }); });

  /* ---------- the drop with a job ---------- */
  let born = 0, clock = 0, fell = false, signed = false, burst = false, flood = 0, since = 0, told = null, dark = null;
  const drop = { x: 0, y: -400, vx: 0, vy: 0, r: 0, z: 6, vz: 0, wob: 0, wobV: 0, bx: 0, by: 0 };
  const dot = k => { const w = word[k], q = w.m.dots[0], j = k === 'josh'; return [w.x + (q[0] - (j ? .01 : 0)) * w.em, w.y - (q[1] + .03) * w.em, Math.max(j ? 11 : 7, q[2] * w.em * (j ? 2.7 : 2.6))]; };
  const q = () => clamp((scroll - crowdTop) / (crowdH - H), -1, 2), hit = () => [W / 2, H * .47];

  function story(dt) {
    const p = q(), sy = stageY(), end = word.sign.y - word.sign.em < scroll + H * .985, gather = burst && (p > .24) && p < .88, leave = p >= .88;
    words.forEach(w => {
      const ready = w.pin ? gather && since > .9 : w.hand ? w.y - w.em * .2 < scroll + H * (w.k === 'sign' ? .985 : .90) : born > w.wait;
      if (!w.on && ready) { w.on = true; w.t0 = born + (w.hand ? w.wait : 0); } if (w.pin && w.on && !burst) { w.on = false; w.pen = 0; }
      if (w.on) w.pen = clamp((born - w.t0) * w.speed / w.m.len); w.dim += ((w.pin && !gather ? 0 : 1) - w.dim) * ease(7, dt); w.hot += ((hover === w ? 1 : 0) - w.hot) * ease(8, dt);
    });
    /* first it is the dot of the j */
    const D = dot('josh'), hp = hit();
    if (!fell) { drop.x = D[0]; drop.y = D[1]; drop.r = D[2]; if (word.josh.pen > .93) { drop.vz += 26 * dt; drop.z -= drop.vz * dt; if (drop.z <= 0) { fell = true; drop.z = 0; drop.wobV += 10; html.classList.add('landed'); splash(D[0], D[1], D[2]); } } }
    else {
      let tx, ty, r, k = 30, c = 7.5;
      if (end) { const w = word.sign; [tx, ty, r] = dot('sign'); if (w.pen <= .97) { tx = w.x + w.w * (.05 + .9 * w.pen) + r * 3; ty = w.y - w.em * 1.05; } else if (!signed && Math.hypot(tx - drop.x, ty - drop.y) < 3) { signed = true; drop.wobV += 9; } }
      else if (p > .004) { [tx, ty] = [hp[0], hp[1] + sy + scroll]; r = burst ? 0 : 30; k = 70; c = 9; if (!burst && p > .05 && Math.abs(ty - drop.y) < 26) { burst = true; since = 0; for (const o of who) { const a = o.b * 6.2832, v = 260 + 1500 * o.c * (W < 700 ? .6 : 1); o.x = hp[0] + Math.cos(a) * 8; o.y = hp[1] + Math.sin(a) * 8; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v * .8; o.r = .5; } } }
      else { [tx, ty, r] = D; const dx = ptr.x - tx, dy = ptr.y + scroll - ty, l = Math.hypot(dx, dy); if (ptr.seen && fine && l < r * 7) { const s = (1 - l / (r * 7)) * r * 1.5; tx += dx / (l || 1) * s; ty += dy / (l || 1) * s; } }
      if (burst && p < .03) { burst = false; drop.x = hp[0]; drop.y = hp[1] + sy + scroll; drop.vx = drop.vy = 0; }
      if (burst && p > 0 && !end) { drop.r *= Math.exp(-dt * 30); drop.x = tx; drop.y = ty; }
      else { if (Math.abs(ty - drop.y) > H * 1.3) { drop.y = ty - H * .75; drop.x = tx; drop.vx = drop.vy = 0; } drop.r += (r - drop.r) * ease(5, dt); drop.vx += (tx - drop.x) * k * dt; drop.vy += (ty - drop.y) * k * dt; const f = Math.exp(-c * dt); drop.vx *= f; drop.vy *= f; drop.x += drop.vx * dt; drop.y += drop.vy * dt; }
    }
    drop.wobV += (-drop.wob * 190 - drop.wobV * 5.2) * dt; drop.wob += drop.wobV * dt; { const sp = Math.hypot(drop.vx, drop.vy), st = Math.min(.30, sp / 2600), k = ease(9, dt); drop.bx += ((sp ? drop.vx / sp : 0) * st - drop.bx) * k; drop.by += ((sp ? drop.vy / sp : 0) * st - drop.by) * k; }

    /* then it is everyone */
    since += dt; const far = Math.hypot(W, H) * .62; flood = burst ? Math.min(far * 1.15, flood + (far * 1.7) * dt + flood * dt * 1.2) : flood * Math.exp(-dt * 7); if (flood < 2) flood = burst ? 2 : 0;
    if (flood && sy > -H * 1.3) {
      const R = fine ? 74 : 60, drag = Math.exp(-dt * 5.4);
      for (const o of who) {
        if (!burst) { o.x += (hp[0] - o.x) * ease(9, dt); o.y += (hp[1] - o.y) * ease(9, dt); o.r *= Math.exp(-dt * 7); continue; }
        if (leave) { const w = (p - .88) / .12 * 1.6 - o.b * .9; if (w > 0) { o.vy += (420 + 900 * o.a) * dt * clamp(w * 3); o.vx *= Math.exp(-dt * 2); o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > H * 1.25) { o.y = H * 1.25; o.vy = 0; o.r = 0; } continue; } }
        const tx = gather ? o.nx : o.sx, ty = gather ? o.ny : o.sy, tr = gather ? o.nr : o.sr, k = since < .28 ? 0 : (gather ? 20 + 26 * o.b : 9 + 9 * o.b);
        if (o.r === 0 && since > 1) { o.x = tx; o.y = -20 - 300 * o.c; } o.vx += (tx - o.x) * k * dt; o.vy += (ty - o.y) * k * dt; o.vx *= drag; o.vy *= drag;
        if (ptr.seen) { const dx = o.x - ptr.x, dy = o.y - (ptr.y - sy), l2 = dx * dx + dy * dy; if (l2 < R * R) { const l = Math.sqrt(l2) || 1, f = (1 - l / R) * 5200 * dt; o.vx += dx / l * f; o.vy += dy / l * f; } }
        o.x += o.vx * dt; o.y += o.vy * dt; o.r += (tr - o.r) * ease(5, dt);
      }
    }
    const say = gather && since > 1.2; if (say !== told) { told = say; html.classList.toggle('told', say); }
    const dk = flood > H * .5 && sy < 60 && sy + H > 60; if (dk !== dark) { dark = dk; html.classList.toggle('dark', dk); $('tc').content = dk ? '#0a0f19' : '#e6e9e9'; }
  }
  function splash(x, y, r) { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + Math.random() * .5, v = 150 + Math.random() * 330, R = r * (.10 + .20 * Math.random() ** 2); dew.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, r: R, R, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 0, wv: 0, run: 0, last: 0, dry: .12 + Math.random() * .2 }); } }

  /* ---------- draw ---------- */
  const tex = (i, t, u) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  let light = [.62, .78];
  function frame(dt) {
    clock += dt; born += dt; scroll = scrollY; if (ptr.seen) { ptr.speed = mix(ptr.speed, Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py) / dt, .3); ptr.px = ptr.x; ptr.py = ptr.y; }
    const e = ease(2.2, dt); ptr.lx += ((ptr.seen ? ptr.x / W - .5 : 0) - ptr.lx) * e; ptr.ly += ((ptr.seen ? ptr.y / H - .5 : 0) - ptr.ly) * e; { const a = Math.atan2(.78, .62) - ptr.lx * .6 + ptr.ly * .3; light = [Math.cos(a), Math.sin(a)]; }
    story(dt); tickDew(dt); const sy = stageY(), hp = hit();

    gl.bindFramebuffer(gl.FRAMEBUFFER, pageF); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.bindVertexArray(quad);
    gl.useProgram(paper.p); { const u = paper.u; gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uLight, ...light); gl.uniform2f(u.uHit, hp[0], hp[1] + sy); gl.uniform3f(u.uStage, sy > 0 ? sy : -50, sy + H, Math.min(105, W * .14) * ss(0, -H * .45, sy)); gl.uniform1f(u.uFlood, sy < -H - 160 ? 0 : flood); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pen.p); { const u = pen.u; tex(0, sheet, u.uSheet); gl.uniform2f(u.uRes, W, H);
      for (const w of words) { const [x, y, bw, bh] = w.m.box, s = w.em / w.m.k, X = w.x - w.m.ox * w.em, Y = w.y - w.m.oy * w.em + (w.pin ? sy : -scroll); if (!w.pen || w.dim < .004 || Y > H + 40 || Y + bh * s < -40) continue;
        gl.uniform4f(u.uBox, X, Y, bw * s, bh * s); gl.uniform4f(u.uUV, x / SHEET[0], y / SHEET[1], bw / SHEET[0], bh / SHEET[1]); gl.uniform1f(u.uPen, w.pen); gl.uniform1f(u.uPxEm, w.em * dpr); gl.uniform1f(u.uDim, w.dim); gl.uniform3f(u.uCol, ...(w.pin ? RGB.foam : RGB.ink)); gl.uniform1f(u.uFat, w.hot * .006 + mix(.009, .004, clamp((w.em - 40) / 200))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }

    let n = 0; const put = (x, y, r, w, bx, by, fill, z) => { if (n >= MAX || r < .15 || y < -r * 3 - 60 || y > H + r * 3 + 60) return; const i = n++ * F; data[i] = x; data[i + 1] = y; data[i + 2] = r; data[i + 3] = w; data[i + 4] = bx; data[i + 5] = by; data[i + 6] = fill; data[i + 7] = z; };
    for (const p of dew) put(p.x, p.y - scroll, p.r, p.w, p.vx * .0006, clamp(p.vy * .0022, -.3, .3), .2, 0);
    if (flood && sy > -H * 1.3) for (const o of who) { const v = Math.hypot(o.vx, o.vy), s = v > 30 ? Math.min(.45, v / 2400) / v : 0; put(o.x, o.y + sy, o.r, 0, o.vx * s, o.vy * s, 1, 0); }
    if (drop.z <= 5.8) put(drop.x, drop.y - scroll, drop.r, drop.wob, drop.bx, drop.by, drop.r < 16 ? .7 : .2, Math.max(0, drop.z));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(blit.p); tex(0, pageT, blit.u.uPage); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (n) { gl.enable(gl.BLEND); gl.useProgram(dropP.p); const u = dropP.u; tex(0, pageT, u.uPage); gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uLight, ...light); gl.uniform1f(u.uT, clock); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * F); gl.bindVertexArray(dropV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  }

  /* ---------- run ---------- */
  layout(); let lw = innerWidth, lh = innerHeight, last = 0, raf = 0, sum = 0, cnt = 0, held = false;
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130) return; lw = innerWidth; lh = innerHeight; layout(); });
  const loop = now => { raf = requestAnimationFrame(loop); const ms = last ? now - last : 16; last = now; if (ms < 250) { cnt++; sum += ms; } if (cnt === 50) { const a = sum / cnt; cnt = sum = 0; if (a > 21 && dpr > .9) { dpr = Math.max(.9, dpr * (a > 34 ? .7 : .84)); const k = dew; layout(); dew = k; } } frame(clamp(ms, 4, 50) / 1000); };
  const go = () => { if (held || raf || d.hidden) return; last = 0; raf = requestAnimationFrame(loop); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  d.addEventListener('visibilitychange', () => d.hidden ? stop() : go());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); html.classList.remove('gl'); html.classList.add('flat'); });
  frame(.016); born = 0;
  return { go, layout, state: () => ({ fell, burst, signed, people: who.length, at: +q().toFixed(2), dew: dew.length, drop: [drop.x | 0, (drop.y - scroll) | 0, drop.r | 0], dpr }),
    // for stills: jump somewhere and let it run
    still(y, secs = 3, o = {}) { held = true; stop(); if (o.done) { fell = true; drop.z = 0; words.forEach(w => { if (!w.pin) { w.on = true; w.t0 = -99; } }); const D = dot('josh'); drop.x = D[0]; drop.y = D[1]; drop.r = D[2]; html.classList.add('landed'); } scrollTo({ top: y, behavior: 'instant' }); if (o.at) { ptr.seen = true; ptr.x = ptr.px = o.at[0]; ptr.y = ptr.py = o.at[1]; } if (o.hover) hover = word[o.hover]; const gd = gl.drawArraysInstanced; const n = Math.round(secs * 60); for (let i = 0; i < n; i++) { if (i === 0) gl.drawArraysInstanced = () => {}; if (i === n - 1) gl.drawArraysInstanced = gd; frame(1 / 60); } gl.drawArraysInstanced = gd; if (!n) frame(.001); gl.finish(); } };
}
