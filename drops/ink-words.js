// Handwriting. Each word is its own small picture inside the page, so it scrolls exactly with everything else.
// One hidden canvas does the drawing, and only while a word is being written or hovered.
import { SHEET, SPREAD, INK } from './ink.js?v=2';
import { PEN_V, PEN_F } from './shaders.js';

export function program(gl, vs, fs, at) {
  const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
  at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export async function makeWords() {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no webgl2');
  const { p, u } = program(gl, PEN_V, PEN_F.replaceAll('SPREAD', SPREAD.toFixed(4)), ['a']), img = new Image(); img.src = '/drops/ink.webp?v=2'; await img.decode();
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.useProgram(p); gl.disable(gl.BLEND);
  const ruler = document.createElement('canvas').getContext('2d');
  const words = [...document.querySelectorAll('[data-ink]')].map(el => { const c = document.createElement('canvas'); c.className = 'ink'; c.setAttribute('aria-hidden', 'true'); el.append(c); return { el, c, g: c.getContext('2d'), k: el.dataset.ink, m: INK[el.dataset.ink], pen: 0, t0: null, hot: 0, drawn: '', wait: +(el.dataset.wait || 0), speed: +(el.dataset.speed || 5.2), pale: !!el.closest('#stage') }; });
  return {
    words, by: Object.fromEntries(words.map(w => [w.k, w])),
    layout() { const y0 = scrollY; for (const w of words) { const cs = getComputedStyle(w.el); w.em = parseFloat(cs.fontSize); w.el.style.width = w.m.adv + 'em'; const r = w.el.getBoundingClientRect(); ruler.font = `${w.em}px ${cs.fontFamily}`; const m = ruler.measureText('H'), a = m.fontBoundingBoxAscent, b = m.fontBoundingBoxDescent, base = (r.height - a - b) / 2 + a;
      w.x = r.left; w.top = r.top + y0; w.y = w.top + base; w.w = w.m.adv * w.em; const [, , bw, bh] = w.m.box, s = w.em / w.m.k, k = Math.min(devicePixelRatio || 1, 2); w.c.width = Math.ceil(bw * s * k); w.c.height = Math.ceil(bh * s * k); w.c.style.cssText = `left:${(-w.m.ox * w.em).toFixed(2)}px;top:${(base - w.m.oy * w.em).toFixed(2)}px;width:${(bw * s).toFixed(2)}px;height:${(bh * s).toFixed(2)}px`; w.pxem = w.em * k; w.drawn = ''; } },
    draw(w) {
      const fat = w.hot * .006 + .009 - .005 * clamp((w.em - 40) / 200), key = w.pen.toFixed(4) + fat.toFixed(5); if (key === w.drawn) return; w.drawn = key; const W = w.c.width, H = w.c.height; if (cv.width < W) cv.width = W; if (cv.height < H) cv.height = H;
      const [x, y, bw, bh] = w.m.box; gl.viewport(0, cv.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.uUV, x / SHEET[0], y / SHEET[1], bw / SHEET[0], bh / SHEET[1]); gl.uniform1f(u.uPen, w.pen); gl.uniform1f(u.uFat, fat); gl.uniform1f(u.uPxEm, w.pxem); w.pale ? gl.uniform3f(u.uCol, 230 / 255, 233 / 255, 233 / 255) : gl.uniform3f(u.uCol, 10 / 255, 15 / 255, 25 / 255); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      w.g.globalCompositeOperation = 'copy'; w.g.drawImage(cv, 0, 0, W, H, 0, 0, W, H);
    },
  };
}
