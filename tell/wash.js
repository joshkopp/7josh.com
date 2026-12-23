// Wet ink on paper. The painting is a grid of how much blue, green and red ink there is, and this makes it look like it soaked in:
// it creeps along the fibres, pools in places and dries darker at its edges. The inks mix the way ink does, by what each one swallows.
const VS = 'attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 q;uniform vec2 px;uniform vec4 box;uniform vec3 dry[8],tint;uniform vec4 pool;uniform sampler2D ink,rough;uniform float t,k;
const vec3 BLUE=vec3(2.30,1.18,.12),GREEN=vec3(2.45,.50,1.14),RED=vec3(.07,1.60,1.72);
void main(){
  vec2 s=vec2(q.x,1.-q.y)*px,u=s/k;                                     // s: pixels from the top left, u: the same at any zoom
  vec4 a=texture2D(rough,u/760.+vec2(t*.0013,0.)),b=texture2D(rough,u.yx/430.+vec2(.37,t*-.0011)),g=texture2D(rough,u/190.);
  vec2 w=(vec2(a.r,a.g)-.5)*96.+(vec2(b.r,b.g)-.5)*44.+(vec2(g.r,g.g)-.5)*13.;
  vec2 at=(s+w*k-box.xy)/box.zw;vec3 f=texture2D(ink,at).rgb;
  // it was painted inside the edges of the sheet, by hand
  vec2 e=min(s+w*k*.42-box.xy,box.xy+box.zw-s-w*k*.42)/k;f*=smoothstep(-2.,26.,min(e.x,e.y)+(g.b-.5)*16.);
  // a spot of bare paper around every drone, so that it stands out
  for(int i=0;i<8;i++){vec3 o=dry[i];if(o.z>0.)f*=smoothstep(o.z*.78,o.z*1.22,length(s-o.xy+w*k*.16));}
  vec3 h=f+(vec3(b.b,a.b,b.r)-.5)*.42*smoothstep(0.,.3,f);
  vec3 body=smoothstep(.10,.98,h)*.62+smoothstep(.12,.21,h)*.10;
  vec3 rim=exp(-pow((h-.175)/.035,vec3(2.)))*.15*smoothstep(.06,.2,f);   // ink gathers at the edge of a wash as it dries
  vec3 d=max(body+rim,0.)*(.90+(g.b-.5)*.42+(b.a-.5)*.34);
  if(pool.w>0.){float e=length(s-pool.xy+w*k*.45)/pool.z;d+=tint*pool.w*(smoothstep(1.,.6,e)*(.85+(b.b-.5)*.5)+exp(-pow((e-.95)/.07,2.))*.25);} // a splash
  float fibre=(g.a-.5)*.018+(b.a-.5)*.012;
  vec3 paper=mix(vec3(.858,.874,.878),vec3(.945,.957,.957),clamp(1.-q.x*.42-(1.-q.y)*.58+.1,0.,1.))+fibre;
  gl_FragColor=vec4(paper*exp(-(d.r*BLUE+d.g*GREEN+d.b*RED)),1.);
}`;
const TILE = 256;
function rough() { // soft noise that tiles, four kinds side by side
  let s = 12345; const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) >>> 8) / 16777216, out = new Uint8Array(TILE * TILE * 4);
  for (let c = 0; c < 4; c++) {
    const v = new Float32Array(TILE * TILE); let amp = 1;
    for (let n = c === 3 ? 64 : c === 2 ? 16 : 4; n <= 128; n *= 2) { const g = new Float32Array(n * n).map(rnd), k = n / TILE; for (let y = 0; y < TILE; y++) { const fy = y * k, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = y0 * n, b = ((y0 + 1) % n) * n; for (let x = 0; x < TILE; x++) { const fx = x * k, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % n; v[y * TILE + x] += amp * ((g[a + x0] * (1 - sx) + g[a + x1] * sx) * (1 - sy) + (g[b + x0] * (1 - sx) + g[b + x1] * sx) * sy); } } amp *= 0.55; }
    let lo = 1e9, hi = -1e9; for (const x of v) { if (x < lo) lo = x; if (x > hi) hi = x; } for (let i = 0; i < v.length; i++) out[i * 4 + c] = (255 * (v[i] - lo)) / (hi - lo);
  }
  return out;
}
export class Wash {
  constructor(canvas, w, h) {
    this.canvas = canvas; this.w = w; this.h = h; this.ink = new Float32Array(w * h * 3); this.want = new Float32Array(w * h * 3); this.bytes = new Uint8Array(w * h * 4);
    this.gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!this.gl) { this.flat(); return; }
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.init(); }); this.init();
  }
  init() {
    const { gl, w, h } = this;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = {}; for (const n of ['px', 'box', 'dry', 'pool', 'tint', 'ink', 'rough', 't', 'k']) this.u[n] = gl.getUniformLocation(p, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit, w, h, data, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    tex(1, TILE, TILE, rough(), gl.REPEAT); this.tex = tex(0, w, h, this.bytes, gl.CLAMP_TO_EDGE); gl.uniform1i(this.u.ink, 0); gl.uniform1i(this.u.rough, 1); this.wet = true;
  }
  flat() { this.g = this.canvas.getContext('2d'); this.small = document.createElement('canvas'); this.small.width = this.w; this.small.height = this.h; } // no WebGL: the same painting, without the paper's grain
  soak(dt, tau = 0.13) { // it takes a moment to soak in
    const { ink, want, bytes } = this, k = 1 - Math.exp(-dt / tau); for (let i = 0, o = 0; i < ink.length; i += 3, o += 4) { ink[i] += (want[i] - ink[i]) * k; ink[i + 1] += (want[i + 1] - ink[i + 1]) * k; ink[i + 2] += (want[i + 2] - ink[i + 2]) * k; bytes[o] = ink[i] * 255; bytes[o + 1] = ink[i + 1] * 255; bytes[o + 2] = ink[i + 2] * 255; } this.wet = true;
  }
  size(w, h) { const c = this.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  // box: where on the sheet the painting goes, in canvas pixels. k: canvas pixels per page pixel. dry: spots to leave bare, [x, y, radius].
  // splat: a pool of one ink, { x, y, r, by, dark }
  draw(box, k, t, dry = [], splat = null) {
    const { gl, u, canvas: c, w, h } = this;
    if (!gl) { const g = this.small.getContext('2d'), im = g.createImageData(w, h), B = this.ink; for (let i = 0, o = 0; i < B.length; i += 3, o += 4) { const a = B[i], b = B[i + 1], d = B[i + 2]; im.data[o] = 232 * Math.exp(-(1.8 * a + 1.9 * b + 0.06 * d)); im.data[o + 1] = 236 * Math.exp(-(0.92 * a + 0.4 * b + 1.25 * d)); im.data[o + 2] = 237 * Math.exp(-(0.1 * a + 0.9 * b + 1.35 * d)); im.data[o + 3] = 255; } g.putImageData(im, 0, 0); this.g.fillStyle = '#e8ecec'; this.g.fillRect(0, 0, c.width, c.height); this.g.imageSmoothingEnabled = true; this.g.drawImage(this.small, ...box); return; }
    if (this.lost) return; if (this.wet) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, this.bytes); this.wet = false; }
    gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.px, c.width, c.height); gl.uniform4fv(u.box, box); gl.uniform1f(u.k, k); gl.uniform1f(u.t, t); const D = new Float32Array(24); dry.slice(0, 8).forEach((o, i) => D.set(o, i * 3)); gl.uniform3fv(u.dry, D); gl.uniform4f(u.pool, splat ? splat.x : 0, splat ? splat.y : 0, splat ? splat.r : 1, splat ? splat.dark : 0); gl.uniform3f(u.tint, splat && splat.by === 0 ? 1 : 0, splat && splat.by === 1 ? 1 : 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
