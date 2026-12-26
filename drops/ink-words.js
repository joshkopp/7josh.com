// Handwriting. Each word is its own small picture inside the page, so it scrolls exactly with everything else.
// One hidden canvas does the drawing, and only while a word is being written, hovered or catching the light.
import { SHEET, SPREAD, HIGH, INK } from './ink.js?v=3';
import { PEN_V, PEN_F } from './shaders.js?v=3';

export function program(gl, vs, fs, at) {
  const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
  at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), CLOSER = { V2: .13, Sp: .07, Po: .03 };     // pairs the font leaves too far apart, in em

export async function makeWords() {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no webgl2');
  const { p, u } = program(gl, PEN_V, PEN_F.replaceAll('SPREAD', SPREAD.toFixed(4)).replaceAll('HIGH', HIGH.toFixed(6)), ['a']), img = new Image(); img.src = '/drops/ink.webp?v=3'; await img.decode();
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.useProgram(p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(u.uSheetPx, ...SHEET);
  const ruler = document.createElement('canvas').getContext('2d'), range = document.createRange();
  const words = [...document.querySelectorAll('.w')].map(el => {
    const node = el.firstChild, drop = +(el.dataset.drop ?? -1), glyphs = []; let len = 0; // each letter waits for the one before it
    [...node.data].forEach((ch, i) => { const m = INK[i === drop ? ch + 0 : ch === '’' ? "'" : ch]; if (!m) return; glyphs.push({ i, m, x: 0, from: len }); len += m.len + .10; });
    const c = document.createElement('canvas'); c.className = 'ink'; c.setAttribute('aria-hidden', 'true'); el.append(c); return { el, node, c, g: c.getContext('2d'), glyphs, len, drop: glyphs.find(g => g.i === drop), pen: 0, t0: null, hot: 0, glint: -9, drawn: '', wait: +(el.dataset.wait || 0), speed: +(el.dataset.speed || 5.2), pale: !!el.closest('#stage') }; });
  return {
    words,
    layout() { const y0 = scrollY; for (const w of words) { const cs = getComputedStyle(w.el); w.em = parseFloat(cs.fontSize); const r = w.el.getBoundingClientRect(); ruler.font = `${w.em}px ${cs.fontFamily}`; const h = ruler.measureText('H'), a = h.fontBoundingBoxAscent, b = h.fontBoundingBoxDescent, base = (r.height - a - b) / 2 + a;
      let x0 = 9, y1 = -9, x1 = -9, y2 = 9, near = 0; for (const g of w.glyphs) { near += CLOSER[w.node.data.slice(g.i - 1, g.i + 1)] || 0; range.setStart(w.node, g.i); range.setEnd(w.node, g.i + 1); const [, , bw, bh] = g.m.box; g.x = (range.getBoundingClientRect().left - r.left) / w.em - near; x0 = Math.min(x0, g.x - g.m.ox); x1 = Math.max(x1, g.x - g.m.ox + bw / g.m.k); y1 = Math.max(y1, g.m.oy); y2 = Math.min(y2, g.m.oy - bh / g.m.k); }
      w.x = r.left; w.top = r.top + y0; w.y = w.top + base; w.w = r.width; w.x0 = x0; w.y1 = y1; const k = Math.min(devicePixelRatio || 1, w.em < 90 ? 3 : 2); w.c.width = Math.ceil((x1 - x0) * w.em * k); w.c.height = Math.ceil((y1 - y2) * w.em * k); w.pxem = w.em * k; w.wide = x1 - x0; w.c.style.cssText = `left:${(x0 * w.em).toFixed(2)}px;top:${(base - y1 * w.em).toFixed(2)}px;width:${(w.c.width / k).toFixed(2)}px;height:${(w.c.height / k).toFixed(2)}px`; w.drawn = ''; } },
    draw(w, light) {
      const L = w.em > 60 ? light : [.62, .78], key = [w.pen.toFixed(3), w.hot.toFixed(3), w.glint.toFixed(3), L[0].toFixed(2)].join(); if (key === w.drawn) return; w.drawn = key; const W = w.c.width, H = w.c.height; if (cv.width < W) cv.width = W; if (cv.height < H) cv.height = H;
      gl.viewport(0, cv.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.uLight, ...L); gl.uniform1f(u.uFat, w.hot * .008 + .010 * clamp((46 - w.em) / 30)); gl.uniform1f(u.uPxEm, w.pxem); gl.uniform1f(u.uPale, w.pale ? 1 : 0); gl.uniform1f(u.uGlint, w.glint); gl.uniform1f(u.uGloss, clamp((w.em + 14) / 130, .38, 1));
      for (const g of w.glyphs) { const pen = w.pen - g.from; if (pen <= 0) break; const [x, y, bw, bh] = g.m.box, k = g.m.k; gl.uniform4f(u.uUV, x, y, bw, bh); gl.uniform4f(u.uBox, (g.x - g.m.ox - w.x0) * w.pxem / W, (w.y1 - g.m.oy) * w.pxem / H, bw / k * w.pxem / W, bh / k * w.pxem / H); gl.uniform4f(u.uAt, g.x - g.m.ox - w.x0, w.y1 - g.m.oy, k, 0); gl.uniform2f(u.uPen, pen, g.m.len); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      w.g.globalCompositeOperation = 'copy'; w.g.drawImage(cv, 0, 0, W, H, 0, 0, W, H);
    },
  };
}
