// The studio everything on the page is lit in. Glass has no look of its own, it only shows what's around it. So this is what's around it:
// a wall with a band of light on it, and lamps where a photographer puts them for glass, behind it on both sides, above it, and one window in front.
const lamp = (x, c, w, s) => { const t = Math.max(0, Math.min(1, (w + s - Math.abs(x - c)) / (2 * s))); return t * t * (3 - 2 * t); }, add = (o, c, k) => { o[0] += c[0] * k; o[1] += c[1] * k; o[2] += c[2] * k; };
function studio(x, y, z) { // az 0 is straight behind the glass, plus to the right. el is up
  const az = Math.atan2(x, -z), el = Math.asin(Math.max(-1, Math.min(1, y))), fz = Math.atan2(x, z), u = Math.max(0, Math.min(1, (el + 1) / 2)), c = [.009 + .030 * u, .012 + .038 * u, .017 + .046 * u];
  add(c, [.52, .63, .71], Math.exp(-((az / .95) ** 2) - (el / .42) ** 2) * .19);                    // the wall itself, wide and dim
  add(c, [1, .995, .985], lamp(az, .80, .24, .04) * lamp(el, .02, .95, .25) * 1.18);                // tall and behind, right
  add(c, [.80, .90, .97], lamp(az, -.86, .12, .03) * lamp(el, 0, .85, .25) * .98);                  // narrow, cooler and behind, left
  add(c, [.96, .985, 1], lamp(el, .84, .10, .04) * lamp(az, 0, .75, .3) * .90);                     // above
  add(c, [.55, .64, .71], lamp(el, -.80, .10, .05) * lamp(az, .1, .7, .4) * .50);                   // the table gives a little back
  if (z > 0) { add(c, [1, 1, 1], lamp(fz, -.62, .26, .012) * lamp(el, .60, .19, .012) * 17); add(c, [.88, .94, 1], lamp(fz, .95, .10, .05) * lamp(el, .1, .7, .3) * 1.8); }         // the window in front. It only ever shows as a reflection
  return c;
}
export function makeSky(gl, S = 128) { // worked out once, with smaller and smaller copies for small or rough glass
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); const D = [(s, t) => [1, -t, -s], (s, t) => [-1, -t, s], (s, t) => [s, 1, t], (s, t) => [s, -1, -t], (s, t) => [s, -t, 1], (s, t) => [-s, -t, -1]];
  D.forEach((dir, f) => { let a = new Float32Array(S * S * 4), n = S; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const d = dir((i + .5) / S * 2 - 1, (j + .5) / S * 2 - 1), l = Math.hypot(...d); a.set(studio(d[0] / l, d[1] / l, d[2] / l), (j * S + i) * 4); a[(j * S + i) * 4 + 3] = 1; }
    for (let m = 0; ; m++) { gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, m, gl.RGBA16F, n, n, 0, gl.RGBA, gl.FLOAT, a); if (n === 1) break; const h = n >> 1, b = new Float32Array(h * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < h; i++) for (let c = 0; c < 4; c++) b[(j * h + i) * 4 + c] = (a[(2 * j * n + 2 * i) * 4 + c] + a[(2 * j * n + 2 * i + 1) * 4 + c] + a[((2 * j + 1) * n + 2 * i) * 4 + c] + a[((2 * j + 1) * n + 2 * i + 1) * 4 + c]) / 4; a = b; n = h; } });
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
}

export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp samplerCube; precision highp sampler2D;
`;
// Places are in CSS pixels, y down, z toward you. On the page: from the top of the page. On the screen: that minus uCam, how far it's scrolled.
// uView: the screen's width and height, how far away the eye is, clock   uSize, uPad: the canvas is taller than the screen, by uPad above and below   uLean: where the light leans, -1 to 1
export const LIGHT = `
uniform vec4 uView; uniform vec2 uSize, uLean; uniform float uPad, uCam, uLit; uniform samplerCube uSky; uniform sampler2D uWall;      // uLit: 0 the lamps are off, 1 on
vec3 spectrum(float x){ return clamp(vec3(1.5 - abs(4. * x - 1.), 1.5 - abs(4. * x - 2.), 1.5 - abs(4. * x - 3.)), 0., 1.); }
vec3 sky(vec3 d, float blur){ d.y = -d.y; float a = uLean.x * .34, b = uLean.y * .20; d.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * d.xz; d.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * d.yz; return textureLod(uSky, d, blur).rgb * uLit; }
vec3 wall(vec2 px){ return texture(uWall, (px + vec2(0., uPad)) / uSize).rgb; }
float graze(float c){ c = clamp(1. - c, 0., 1.); return c * c * c * c * c; }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 seen(vec2 c, vec3 q, float eye){ float w = max((eye - q.z) / eye, .02); vec2 m = (c + vec2(0., uPad)) / uSize * 2. - 1.; return vec4((m * w + q.xy * 2. / uSize) * vec2(1., -1.), -q.z / 6000. * w, w); }      // something at q from the point c, looked at from straight in front of c
vec4 place(vec3 p){ vec2 c = uView.xy * .5; return seen(c, vec3(p.xy - c, p.z), uView.z); }
vec3 turn(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 mul(vec4 a, vec4 b){ return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
// a long soft reflection of the window blinds across everything flat
float sheen(vec2 p, vec3 N){ float s = (p.x * .80 + p.y * .42) / uView.y + N.x * 5. + N.y * 3. + uLean.x * .10; return smoothstep(.36, .363, s) * smoothstep(.60, .597, s) * .55 + smoothstep(.63, .633, s) * smoothstep(.672, .669, s) * .4; }
// glass that's hot enough shines by itself. 1 is about to run
vec3 ember(float h){ h = clamp(h, 0., 1.3); return vec3(1.12, .30, .055) * h * h + vec3(.34, .36, .20) * h * h * h * h; }
// solid glass. N: which way the surface faces   r: how thick it is there, in px. Light bends going in and coming out, each colour a little differently
vec3 glass(vec3 N, vec2 p, float r){
  float s = min(length(N.xy), .9995), cz = sqrt(1. - s * s), th = asin(s); vec2 e = N.xy / max(s, 1e-4); vec3 T;
  vec3 tt = asin(s / vec3(1.445, 1.50, 1.555)), dev = 2. * (th - tt), sd = sin(dev), cd = cos(dev); float far = smoothstep(.16, .60, s), k = .55 * r * 6.;
  vec2 q0 = p - e * sd.x / max(.25, cd.x) * k, q1 = p - e * sd.y / max(.25, cd.y) * k, q2 = p - e * sd.z / max(.25, cd.z) * k;
  T = mix(vec3(wall(q0).r, wall(q1).g, wall(q2).b) * 1.12, vec3(sky(vec3(-e * sd.x, -cd.x), 0.).r, sky(vec3(-e * sd.y, -cd.y), 0.).g, sky(vec3(-e * sd.z, -cd.z), 0.).b), far);
  float chord = cos(tt.y); T *= exp(-vec3(.17, .08, .05) * chord); T += vec3(.017, .023, .029) * chord * uLit;
  float F = .04 + .96 * graze(cz); vec3 R = sky(vec3(2. * cz * N.xy, 2. * cz * cz - 1.), 0.); float ph = 4. * tt.y - 2. * th; vec3 I = sky(vec3(-e * sin(ph), cos(ph)), 1.);
  return T * (1. - F) + R * F * 1.15 + I * .06 * (1. - F); }
`;
