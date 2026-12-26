// Draws the place and everything in it, in plain WebGL2. It's told where the camera is and what there is to see, and knows nothing about the chase.
import { grow, chart, MID, CLOSE, WIDE } from './land.js';
import { SPAN, mulberry32 } from './geom.js';

// ---------------- light ----------------
// Twenty minutes after sunset: a warm band where the sun went, deep blue everywhere else. Every shader gets its colours from here
const LIGHT = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec3 uE, uR, uU, uF; uniform vec4 uP; // the camera: where, its right, up and forward, and its lens
uniform sampler2D uNoise; uniform float uT;
const vec2 SUN = vec2(-.819, .573);
const vec3 COOL = vec3(.150, .215, .400), WARM = vec3(.62, .27, .13);
vec3 air(vec3 d) {
  float e = max(d.z, 0.), g = .5 + .5 * dot(normalize(d.xy + 1e-5), SUN), w = pow(g, 5.);
  vec3 c = mix(mix(vec3(.052, .076, .140), vec3(.72, .27, .11), w), mix(vec3(.056, .066, .135), vec3(.235, .150, .180), w), smoothstep(0., .15, e));
  c = mix(c, vec3(.024, .042, .108), smoothstep(.07, .42, e)); c = mix(c, vec3(.008, .016, .052), smoothstep(.34, .95, e));
  return c + vec3(1.2, .36, .08) * exp(-e * 24.) * pow(g, 18.) * .7;
}
float haze(float z) { return 1. - exp(-pow(z * 3.4e-4, 1.3)); }
vec3 show(vec3 c) { c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(.4545)); }
vec4 put(vec3 p) { vec3 e = p - uE; float z = dot(e, uF); return vec4(dot(e, uR) * uP.x + z * uP.y, dot(e, uU) * uP.z + z * uP.w, z * 1.0001 - .6, z); }
`;
const FAR_AWAY = `vec3 c = vC; vec3 e = vW - uE; float z = length(e); c = mix(c, air(vec3(e.xy / z, .03)) * .86, haze(z)); o = vec4(show(c), 1.);`;

// the sky and the ground, in one go: every pixel is a line of sight that either hits the ground or doesn't
const BACK = [LIGHT + `out vec2 vN; void main() { vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 4. - 1.; vN = q; gl_Position = vec4(q, 1., 1.); }`,
LIGHT + `in vec2 vN; uniform sampler2D uNear, uFar; uniform vec4 uMap; out vec4 o;
float n(vec2 p) { return texture(uNoise, p).r; }
void main() {
  vec3 d = normalize(uF + uR * ((vN.x - uP.y) / uP.x) + uU * ((vN.y - uP.w) / uP.z));
  float t = uE.z / max(-d.z, 2e-4); vec2 p = uE.xy + d.xy * t, q = (p - uMap.xy) / uMap.z, w = (p - uMap.xy) / uMap.w, f = abs(q);
  vec3 a = mix(texture(uFar, w + .5).rgb, texture(uNear, q + .5).rgb, smoothstep(.498, .47, max(f.x, f.y))); float wet = clamp((a.b - max(a.r, a.g)) * 1.7, 0., 1.);
  a.b = min(a.b, max(a.r, a.g) * .82); a *= a;
  vec2 j = vec2(p.x * .8 - p.y * .6, p.x * .6 + p.y * .8); float fine = n(j / 19.), mid = n(p / 173.), big = n(j / 1210.), slope = n((p + SUN * 2.) / 173.) - mid; a *= (.76 + .48 * fine) * (.84 + .32 * mid) * (.70 + .60 * big) * .74;
  vec3 c = a * (COOL * 1.3 + WARM * clamp(.5 + slope * 1.6, .2, .9) * .55);
  vec3 r = reflect(d, normalize(vec3((n(p / 17. + uT * .004) - .5) * .05, (n(p / 13. - uT * .005) - .5) * .05, 1.))); r.z = abs(r.z);
  c = mix(c, mix(vec3(.006, .011, .020), air(r), .06 + .94 * pow(1. - clamp(-d.z, 0., 1.), 4.)), wet);
  vec3 low = air(vec3(d.xy, .03)) * .86; c = mix(c, low, haze(t));
  // above: thin cloud, lit from under where the sun went, and three rows of hills
  vec2 k = d.xy / (max(d.z, 0.) + .10); float st = n(k * vec2(.060, .024) + .31) * .62 + n(k * vec2(.17, .075) + .7) * .38, cl = smoothstep(.50, .80, st) * smoothstep(.012, .11, d.z), g = pow(.5 + .5 * dot(normalize(d.xy + 1e-5), SUN), 3.);
  vec3 s = air(d); s = mix(s, mix(vec3(.050, .058, .110), vec3(.80, .26, .14), g) * mix(1., .30, smoothstep(.08, .6, d.z)), cl * .55);
  float az = atan(d.y, d.x) * .159155; for (int i = 0; i < 3; i++) { float j = float(i), h = (.0245 - j * .0075) * (.30 + 1.4 * n(vec2(az * (2. + j * 2.), .2 + j * .3))); s = mix(s, mix(low, vec3(.010, .017, .036), (.42 + j * .17) * smoothstep(-.1, .75, d.z / h)), smoothstep(h + .0009, h - .0009, d.z)); }
  c = mix(c, s, smoothstep(-.0006, .0006, d.z)); c = show(c);
  o = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 170., 1.);
}`];

const TREE = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec4 aI; out vec3 vC, vW, vN; out vec2 vQ; out float vZ;
void main() {
  float a = aI.w * 47., h = aI.z, r = h * (.29 + .13 * fract(aI.w * 7.3)); bool wood = aP.z < -2.; vec3 q = wood ? vec3(aP.xy, aP.z + 4.) : aP; q.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xy;
  vec3 p = wood ? vec3(aI.xy + q.xy * h * .022, max(q.z, 0.) * h * .3) : vec3(aI.xy + q.xy * r, h * .56 + q.z * h * .44); vN = wood ? vec3(q.xy, 0.) : normalize(vec3(q.xy, q.z * r / (h * .44)));
  vC = wood ? vec3(.030, .024, .018) : mix(vec3(.036, .056, .022), vec3(.094, .098, .036), fract(aI.w * 13.7)); vZ = wood ? 9. : q.z; vW = p; vQ = vec2(aP.x - aP.y * .7 + aP.z * .5, aP.z - aP.x * .4 + aP.y * .6) + aI.w * 9.; gl_Position = put(p);
}`, LIGHT + `in vec3 vC, vW, vN; in vec2 vQ; in float vZ; out vec4 o;
void main() {
  float a = texture(uNoise, vQ * .33).r, b = texture(uNoise, vQ * 1.31 + .4).r, k = a * .55 + b * .45; vec3 n = normalize(vN), c = vC, e = vW - uE; float z = length(e);
  if (vZ < 2.) { if (abs(dot(n, e / z)) < .74 * k) discard; n = normalize(n + vec3(a - .5, b - .5, k - .5) * 1.5); c *= (COOL * (.16 + .92 * smoothstep(-.6, 1., n.z)) + WARM * max(dot(n, normalize(vec3(SUN, .2))), 0.) * .8) * smoothstep(-1.5, .5, vZ) * (.30 + 1.5 * b); } else c *= COOL;
  c = mix(c, air(vec3(e.xy / z, .03)) * .86, haze(z)); o = vec4(show(c), 1.);
}`];

const HOUSE = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec4 aI; layout(location = 3) in vec4 aJ; out vec3 vC, vW, vL; flat out vec4 vK; out float vS;
void main() {
  float c = cos(aI.z), s = sin(aI.z); mat2 m = mat2(c, s, -s, c); vec3 q = vec3(aP.x * aJ.y, aP.y * aJ.x, min(aP.z, 1.) * aJ.z + max(aP.z - 1., 0.) * aJ.x * .46), n = normalize(vec3(m * aN.xy, aN.z)), p = vec3(aI.xy + m * q.xy, q.z);
  bool roof = aN.z > .1; vec3 k = roof ? mix(vec3(.075, .060, .055), vec3(.120, .062, .045), fract(aI.w * 5.1)) : mix(vec3(.34, .31, .27), vec3(.22, .15, .11), step(.6, fract(aI.w * 3.7)));
  vC = k * (COOL * (.45 + .55 * n.z) + WARM * max(dot(n, normalize(vec3(SUN, .14))), 0.) * .8); vW = p; vL = vec3(abs(aN.x) > .5 ? q.y + aJ.x * .5 : q.x + aJ.y * .5, q.z, abs(aN.x) > .5 ? aJ.x : aJ.y); vK = vec4(aI.w, aJ.w, aJ.z, sign(aN.x + aN.y)); vS = roof ? 0. : 1.; gl_Position = put(p);
}`, LIGHT + `in vec3 vC, vW, vL; flat in vec4 vK; in float vS; out vec4 o;
void main() { ` + FAR_AWAY.replace(/o = .*$/, '') + `
  if (vS > .5) { float w = vK.z < 3. ? 1.5 : 2.9, n = max(1., floor(vL.z / w)), x = vL.x / vL.z * n, f = vK.z < 3. ? vL.y / 2.2 : vL.y / 2.7; vec2 i = floor(vec2(x, f)), q = fract(vec2(x, f)); float on = step(fract(sin(dot(i + vK.x * 91. + vK.w * 7., vec2(41.3, 17.9))) * 9731.7), vK.y * .55), a = step(.27, q.x) * step(q.x, .73) * step(.36, q.y) * step(q.y, .80) * step(i.y, 1.) * step(vL.y, vK.z);
    c = mix(c, mix(vec3(.02, .03, .05), vec3(1.25, .56, .17), on) * exp(-z / 5200.), a); }
  o = vec4(show(c), 1.); }`];

// ---------------- drones ----------------
const CRAFT = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in float aM; uniform mat3 uM; uniform vec3 uO; uniform float uS; out vec3 vN, vW; flat out float vM;
void main() { vec3 p = uO + uM * aP * uS; vN = uM * aN; vW = p; vM = aM; gl_Position = put(p); }`,
LIGHT + `in vec3 vN, vW; flat in float vM; uniform vec3 uC; uniform float uL; out vec4 o;
void main() {
  vec3 n = normalize(gl_FrontFacing ? vN : -vN), v = normalize(uE - vW), k = vM < .5 ? vec3(.070, .078, .092) : vM < 1.5 ? mix(vec3(.62, .65, .68), uC, .20) : vM < 2.5 ? uC * .12 : vM < 3.5 ? vec3(.012) : vM < 4.5 ? vec3(.80, .80, .77) : vec3(.85, .27, .05);
  vec3 h = normalize(v + normalize(vec3(SUN, .22))); vec3 c = k * (COOL * (.62 + .58 * n.z) + WARM * max(dot(n, normalize(vec3(SUN, .22))), 0.) * 1.25 + .05) + (air(reflect(-v, n)) * .10 + WARM * pow(max(dot(n, h), 0.), 40.) * .5) * (vM > 3.5 ? .1 : 1.);
  if (vM > 1.5 && vM < 2.5) c += uC * uL * 1.15;
  float z = length(vW - uE); c = mix(c, air(vec3((vW - uE).xy / z, .03)) * .86, haze(z)); o = vec4(show(c), 1.);
}`];
const PROP = [LIGHT + `layout(location = 0) in vec2 aQ; layout(location = 1) in vec3 aO; uniform mat3 uM; uniform vec3 uO; uniform float uS; out vec2 vQ; out float vD;
void main() { vQ = aQ; vD = aO.z; vec3 p = uO + uM * vec3(aO.xy * .097 + aQ * .079, .0135) * uS; gl_Position = put(p); }`,
LIGHT + `in vec2 vQ; in float vD; uniform vec3 uC; uniform float uL; out vec4 o;
void main() { float r = length(vQ), a = atan(vQ.y, vQ.x); if (r > 1.) discard; float s = .5 + .5 * cos(3. * (a - vD * uT * 23.)), k = (.10 + .16 * s * s) * smoothstep(.10, .3, r) * uL + .10 * smoothstep(.80, .97, r); vec3 c = mix(vec3(.62, .68, .78), uC, .35); o = vec4(show(c * .8) * k, k * .8); }`];

// ---------------- what the page adds on top: the bubble, lines and lights ----------------
const SKIN = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec3 aB; layout(location = 3) in vec3 aC; out vec3 vW, vN, vB, vC; void main() { vW = aP; vN = aN; vB = aB; vC = aC; gl_Position = put(aP); }`,
LIGHT + `in vec3 vW, vN, vB, vC; uniform mat3 uQ; uniform float uA, uSide; out vec4 o;
void main() {
  vec3 v = normalize(uE - vW), n = normalize(vN); float f = abs(dot(v, n)), rim = pow(1. - f, 2.4), open = smoothstep(.35, .75, vC.z / (vC.x + vC.y + vC.z + 1e-4)); vec3 w = vC * vC * vC, c = uQ * (w / (w.x + w.y + w.z + 1e-4));
  vec3 g = vB / fwidth(vB); float wire = 1. - smoothstep(.4, 1.5, min(g.x, min(g.y, g.z))), lv = vW.z / 5., cut = abs(fract(lv - .5) - .5) / fwidth(lv), level = 1. - smoothstep(.3, 1.3, cut);
  float a = (.055 + .52 * rim + .11 * open) * uSide + wire * (.17 + .26 * open) * uSide + level * .055;
  c = mix(c, vec3(1.), .10 + .25 * rim); o = vec4(c, .55) * a * uA;
}`];
// Lines of any width with a soft glow. The points of all of them sit in one buffer, and each piece looks at four in a row to get its corners right
const LINE = [LIGHT + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; layout(location = 3) in vec4 a3; layout(location = 4) in vec4 c1; layout(location = 5) in vec4 c2; uniform vec2 uV; uniform float uK; out vec4 vC; out vec2 vQ;
void main() {
  vec2 s = vec2(float(gl_VertexID & 1) * 2. - 1., float(gl_VertexID >> 1)); vC = vec4(0); vQ = vec2(0); gl_Position = vec4(2, 2, 2, 1); if (a1.w < 0. || a2.w < 0. || a1.xyz == a2.xyz) return;
  vec3 A = a1.xyz, B = a2.xyz; float za = dot(A - uE, uF), zb = dot(B - uE, uF), n = .5; if (za < n && zb < n) return; if (za < n) A = mix(B, A, (zb - n) / (zb - za)); if (zb < n) B = mix(a1.xyz, B, (za - n) / (za - zb));
  vec4 p = put(A), q = put(B); vec2 P = p.xy / p.w * uV, Q = q.xy / q.w * uV, d = Q - P; float l = length(d); d = l > 1e-3 ? d / l : vec2(1, 0); vec2 m = vec2(-d.y, d.x), k = m; float w = mix(a1.w, a2.w, s.y) * uK * .5, g = w + 3.5 * uK + w * 1.2;
  vec4 e = s.y < .5 ? a0 : a3; if (e.w >= 0. && dot(e.xyz - uE, uF) > n) { vec4 t = put(e.xyz); vec2 T = t.xy / t.w * uV, f = s.y < .5 ? P - T : T - Q; float j = length(f); if (j > .5) { f /= j; vec2 u = vec2(-f.y, f.x) + m; float h = dot(u, u); if (h > .5) { u = normalize(u); k = u / max(.45, dot(u, m)); } } }
  vec4 b = s.y < .5 ? p : q; b.xy += k * s.x * g / uV * b.w; gl_Position = b; vC = mix(c1, c2, s.y); vQ = vec2(s.x * g, w); if (vC.a < 0.) { vec3 e = A - uE; float z = length(e); vC.rgb = show(mix(vC.rgb, air(vec3(e.xy / z, .03)) * .86, haze(z))); }
}`, LIGHT + `in vec4 vC; in vec2 vQ; out vec4 o; void main() { float x = abs(vQ.x), a = smoothstep(vQ.y + .7, vQ.y - .7, x) * min(1., vQ.y * 2.), g = exp(-x * x / (2. * pow(vQ.y + 1.6, 2.))) * .30; o = vC.a < 0. ? vec4(vC.rgb, 1.) * a * -vC.a : vec4(vC.rgb * (a * 1.1 + g), a * .78) * vC.a; }`];
const GLOW = [LIGHT + `layout(location = 0) in vec4 aP; layout(location = 1) in vec4 aC; uniform vec2 uV; uniform float uK; out vec2 vQ; out vec4 vC;
void main() { vec2 s = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; vQ = s; vC = aC; vec4 p = put(aP.xyz); float z = p.w, r = max(abs(aP.w) * uP.x * uV.x / max(z, .1), (aP.w < 0. ? 0. : 1.6) * uK); vC.rgb *= (1. - haze(z) * .7); p.xy += s * r / uV * z; p.z -= .02 * z; gl_Position = z < .5 ? vec4(2, 2, 2, 1) : p; }`,
LIGHT + `in vec2 vQ; in vec4 vC; out vec4 o; void main() { float r = dot(vQ, vQ); if (r > 1.) discard; float k = 1. - r; o = vec4(vC.rgb * (k * k * k * vC.a + pow(k, 24.) * (1. - vC.a) * 1.5), 0.); }`];

// ---------------- shapes ----------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const face = (V, m, ...p) => { const n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0]))); for (let i = 2; i < p.length; i++) for (const q of [p[0], p[i - 1], p[i]]) V.push(...q, ...n, m); };
const loft = (V, rings, m) => { const n = rings[0].length; for (let r = 1; r < rings.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(V, m, rings[r - 1][i], rings[r - 1][j], rings[r][j], rings[r][i]); } face(V, m, ...rings[rings.length - 1]); face(V, m, ...[...rings[0]].reverse()); };
const oct = (z, l, w, c, x = 0, y = 0) => [[l, -w + c], [l, w - c], [l - c, w], [-l + c, w], [-l, w - c], [-l, -w + c], [-l + c, -w], [l - c, -w]].map(([a, b]) => [a + x, b + y, z]);
const bar = (V, a, b, w, h, m) => { const d = unit(sub(b, a)), s = unit(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), u = cross(s, d), at = (p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => p.map((x, k) => x + s[k] * i * w + u[k] * j * h)); loft(V, [at(a), at(b)].map((r) => r.reverse()), m); };
const pole = (V, x, y, z0, z1, r, m, n = 10) => loft(V, [z0, z1].map((z) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * 6.2832) / n), y + r * Math.sin((i * 6.2832) / n), z])), m);
const ball = (V, c, r, m, n = 8) => { for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const p = (a, b) => { const t = (a * Math.PI) / n, f = (b * Math.PI) / n; return [c[0] + r * Math.sin(t) * Math.cos(f), c[1] + r * Math.sin(t) * Math.sin(f), c[2] + r * Math.cos(t)]; }; const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) V.push(...q[k], ...unit(sub(q[k], c)), m); } };
// a prop guard: carbon below, a strip of light along the top
const guard = (V, x, y, n = 30) => { const R = 0.083, r = 0.0088, K = 6, at = (i, j) => { const a = (i * 6.2832) / n, b = (j * 6.2832) / K, c = Math.cos(b); return [[x + (R + r * 0.62 * c) * Math.cos(a), y + (R + r * 0.62 * c) * Math.sin(a), 0.012 + r * Math.sin(b)], [c * Math.cos(a), c * Math.sin(a), Math.sin(b)]]; }; for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) V.push(...q[k][0], ...q[k][1], j < 3 ? 2 : 0); } };
const ARM = 0.097, CORNERS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
function tagger() {
  const V = []; loft(V, [oct(-0.02, 0.052, 0.024, 0.012), oct(-0.008, 0.07, 0.034, 0.016), oct(0.008, 0.07, 0.034, 0.016)], 0); loft(V, [oct(0.008, 0.07, 0.034, 0.016), oct(0.018, 0.063, 0.029, 0.015), oct(0.026, 0.044, 0.018, 0.01)], 1);
  for (const [i, j] of CORNERS) { bar(V, [i * 0.045, j * 0.026, 0], [i * ARM, j * ARM, 0.002], 0.0075, 0.005, 0); pole(V, i * ARM, j * ARM, -0.012, 0.012, 0.0145, 0); guard(V, i * ARM, j * ARM); }
  ball(V, [0.079, 0, -0.017], 0.0165, 0); pole(V, 0.079, 0, -0.004, 0.004, 0.006, 0, 6); ball(V, [0.0895, 0, -0.0185], 0.0098, 3, 6); for (const s of [1, -1]) { bar(V, [-0.05, s * 0.03, -0.05], [0.05, s * 0.03, -0.05], 0.003, 0.003, 0); bar(V, [-0.026, s * 0.024, -0.016], [-0.032, s * 0.03, -0.05], 0.003, 0.003, 0); bar(V, [0.026, s * 0.024, -0.016], [0.032, s * 0.03, -0.05], 0.003, 0.003, 0); bar(V, [-0.06, s * 0.018, 0.012], [-0.078, s * 0.03, 0.062], 0.0022, 0.0022, 4); } return V;
}
function racer() {
  const V = []; loft(V, [oct(-0.012, 0.062, 0.016, 0.007), oct(-0.004, 0.08, 0.021, 0.01), oct(0.006, 0.08, 0.021, 0.01)], 0); loft(V, [oct(0.006, 0.05, 0.02, 0.006, -0.012), oct(0.03, 0.046, 0.018, 0.006, -0.012), oct(0.034, 0.042, 0.014, 0.006, -0.012)], 1);
  loft(V, [oct(0.004, 0.018, 0.017, 0.005, 0.058), oct(0.034, 0.013, 0.015, 0.005, 0.05)], 0); ball(V, [0.07, 0, 0.022], 0.0095, 3, 6); bar(V, [-0.068, 0, 0.008], [-0.098, 0, 0.058], 0.0032, 0.0032, 2);
  for (const [i, j] of CORNERS) { bar(V, [i * 0.03, j * 0.012, 0], [i * ARM, j * ARM, 0.002], 0.0065, 0.004, 0); pole(V, i * ARM, j * ARM, -0.01, 0.012, 0.0135, 0); guard(V, i * ARM, j * ARM); } return V;
}
function canopy() { const V = [], n = 12, k = 5, at = (i, j) => { const a = (i * 6.2832) / n, b = (j / k) * 1.35, f = 1 + 0.05 * Math.cos(6.2832 * i); return [Math.sin(b) * Math.cos(a) * f, Math.sin(b) * Math.sin(a) * f, Math.cos(b) * 0.72]; }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]; for (const s of [0, 1, 2, 0, 2, 3]) V.push(...q[s], ...unit([q[s][0], q[s][1], q[s][2] + 0.2]), i % 2 ? 5 : 4); } return V; }
function blob(level, r) { // a rough ball for a tree crown
  const t = 1.618, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit); let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) { const mid = new Map(), m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { mid.set(k, P.length); P.push(unit(P[a].map((x, i) => x + P[b][i]))); } return mid.get(k); }; F = F.flatMap(([a, b, c]) => { const x = m(a, b), y = m(b, c), z = m(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); }
  const Q = P.map((p) => { const k = level ? 0.80 + 0.34 * r() : 0.92; return p.map((x) => x * k); }); const V = F.flatMap((f) => f.flatMap((i) => Q[i])); for (let i = 0; i < 3; i++) { const c = (k, z) => [Math.cos(k * 2.094), Math.sin(k * 2.094), z - 4], q = [c(i, 0), c(i + 1, 0), c(i + 1, 1), c(i, 1)]; for (const j of [0, 1, 2, 0, 2, 3]) V.push(...q[j]); } return Float32Array.from(V); // and a trunk, set apart by its height
}
function hut() { const V = [], b = (a, c) => [[-a, -c], [a, -c], [a, c], [-a, c]], q = b(0.5, 0.5); for (let i = 0; i < 4; i++) { const p = q[i], s = q[(i + 1) % 4]; face(V, 0, [...p, 0], [...s, 0], [...s, 1], [...p, 1]); } face(V, 0, [0.5, -0.5, 1], [0.5, 0.5, 1], [0.5, 0, 2]); face(V, 0, [-0.5, 0.5, 1], [-0.5, -0.5, 1], [-0.5, 0, 2]); face(V, 1, [-0.54, -0.56, 0.96], [0.54, -0.56, 0.96], [0.54, 0, 2], [-0.54, 0, 2]); face(V, 1, [0.54, 0.56, 0.96], [-0.54, 0.56, 0.96], [-0.54, 0, 2], [0.54, 0, 2]); return V; }
function grain(n = 256) { // soft noise that repeats without a seam
  const r = mulberry32(3), out = new Uint8Array(n * n), sum = new Float32Array(n * n); let amp = 1, all = 0;
  for (let c = 8; c <= 128; c *= 2) { const g = Float32Array.from({ length: c * c }, r), s = c / n; for (let y = 0; y < n; y++) { const v = y * s, j = v | 0, b = v - j, w = b * b * (3 - 2 * b), j0 = j * c, j1 = ((j + 1) % c) * c; for (let x = 0; x < n; x++) { const u = x * s, i = u | 0, a = u - i, q = a * a * (3 - 2 * a), k = (i + 1) % c; sum[y * n + x] += amp * ((g[j0 + i] * (1 - q) + g[j0 + k] * q) * (1 - w) + (g[j1 + i] * (1 - q) + g[j1 + k] * q) * w); } } all += amp; amp *= 0.62; }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, ((sum[i] / all - 0.5) * 2.1 + 0.5) * 255)); return out;
}

// ---------------- the drawing ----------------
const LATE = 1100; // the first points of all lines are set aside, see aside()
export const grown = (z, f, least) => Math.max(1, (least * z) / (f * SPAN)); // drones are drawn at least this many pixels wide, or nobody would find them
let place = null, soft = null; const maps = {}; // made once, however many scenes there are
const map = (size, detail) => { const k = size + '_' + detail; if (!maps[k]) { const c = document.createElement('canvas'); c.width = c.height = detail; maps[k] = chart(c, place, size); } return maps[k]; };
// make the slow parts ahead of time, taking a break in between so the page stays smooth
export async function prepare(detail, rest) { for (const f of [() => (place = place || grow()), () => (soft = soft || grain()), () => map(CLOSE, detail), () => map(WIDE, detail)]) { await rest(); f(); } await rest(); }
export class Scene {
  constructor(canvas, { detail = 2048 } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })); if (!gl) throw new Error('This browser has no WebGL 2');
    this.canvas = canvas; this.detail = Math.min(detail, gl.getParameter(gl.MAX_TEXTURE_SIZE)); this.L = place = place || grow(); this.crowd = 1;
    this.lines = new Float32Array(8 * 9000); this.glows = new Float32Array(8 * 700); this.halo = new Float32Array(8 * 40); this.px = 1; this.crafts = []; this.skin = null; this.t = 0; this.build();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.build(); this.lost = false; });
  }
  build() {
    const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = ([v, f]) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    this.P = { back: prog(BACK), tree: prog(TREE), house: prog(HOUSE), craft: prog(CRAFT), prop: prog(PROP), skin: prog(SKIN), line: prog(LINE), glow: prog(GLOW) };
    const buf = (d, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, use); return b; }, vao = (L) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [i, b, n, stride, off, div] of L) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return v; };
    const { L } = this, r = mulberry32(9), wood = (g, I) => ({ v: vao([[0, buf(g), 3, 3, 0], [1, buf(Float32Array.from(I)), 4, 4, 0, 1]]), n: g.length / 3, k: I.length / 4 }); this.near = wood(blob(1, r), L.trees); this.far = wood(blob(0, r), L.far);
    const H = hut(), J = []; for (let i = 0; i < H.length; i += 7) J.push(...H.slice(i, i + 6)); const hb = buf(Float32Array.from(J)), hi = buf(Float32Array.from(L.houses)); this.huts = { v: vao([[0, hb, 3, 6, 0], [1, hb, 3, 6, 3], [2, hi, 4, 8, 0, 1], [3, hi, 4, 8, 4, 1]]), n: J.length / 6, k: L.houses.length / 8 };
    this.shape = [tagger(), racer(), canopy()].map((V) => { const b = buf(Float32Array.from(V)); return { v: vao([[0, b, 3, 7, 0], [1, b, 3, 7, 3], [2, b, 1, 7, 6]]), n: V.length / 7 }; });
    const q = [], o = []; CORNERS.forEach(([i, j]) => { for (const c of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { q.push(...c); o.push(i, j, i * j); } }); this.props = vao([[0, buf(Float32Array.from(q)), 2, 2, 0], [1, buf(Float32Array.from(o)), 3, 3, 0]]);
    this.lb = buf(this.lines.byteLength, gl.DYNAMIC_DRAW); [this.lv, this.av] = [LATE * 8, 0].map((from) => vao([0, 1, 2, 3].map((i) => [i, this.lb, 4, 8, from + i * 8, 1]).concat([[4, this.lb, 4, 8, from + 12, 1], [5, this.lb, 4, 8, from + 20, 1]]))); this.gb = buf(this.glows.byteLength, gl.DYNAMIC_DRAW); this.gv = vao([[0, this.gb, 4, 8, 0, 1], [1, this.gb, 4, 8, 4, 1]]); this.hb = buf(this.halo.byteLength, gl.DYNAMIC_DRAW); this.hv = vao([[0, this.hb, 4, 8, 0, 1], [1, this.hb, 4, 8, 4, 1]]); this.none = gl.createVertexArray(); this.sb = null;
    const any = gl.getExtension('EXT_texture_filter_anisotropic'), tex = (unit, src, n, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (n) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(any.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; };
    soft = soft || grain(); tex(0, soft, 256, gl.REPEAT); tex(1, map(CLOSE, this.detail), 0, gl.CLAMP_TO_EDGE); tex(2, map(WIDE, this.detail), 0, gl.MIRRORED_REPEAT);
    for (const k in this.P) { const { p, u } = this.P[k]; gl.useProgram(p); if (u.uNoise) gl.uniform1i(u.uNoise, 0); if (u.uNear) { gl.uniform1i(u.uNear, 1); gl.uniform1i(u.uFar, 2); gl.uniform4f(u.uMap, ...MID, CLOSE, WIDE); } }
    gl.enable(gl.SCISSOR_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // ---- what there is to see this time. Lines and lights are made anew for every picture
  clear() { this.late = this.gn = 0; this.ln = LATE; this.lamps(); this.real = [this.ln, this.gn]; }
  // For what only the drones' own cameras get to see, because their pictures are a moment old. add: draws it
  aside(add) { if (this.late > LATE - 200) return; const n = this.ln; this.ln = this.late; add(); this.late = this.ln; this.ln = n; }
  // P: points. w: pixels wide. c: colour, 0 to 1. fade(u): how strong it is along the way
  line(P, w, c, fade = 1) { const L = this.lines, n = P.length; if (n < 2 || (this.ln + n + 2) * 8 > L.length) return; const at = (p, w, a) => { const o = this.ln++ * 8; L[o] = p[0]; L[o + 1] = p[1]; L[o + 2] = p[2]; L[o + 3] = w; L[o + 4] = c[0]; L[o + 5] = c[1]; L[o + 6] = c[2]; L[o + 7] = a; }; at(P[0], -1, 0); for (let i = 0; i < n; i++) { const u = i / (n - 1); at(P[i], typeof w === 'function' ? w(u) : w, typeof fade === 'function' ? fade(u) : fade); } at(P[n - 1], -1, 0); }
  // r: metres. soft: 0 is a hard point of light, 1 only a glow
  glow(p, r, c, soft = 0.5, k = 1) { if ((this.gn + 1) * 8 > this.glows.length) return; const o = this.gn++ * 8, G = this.glows; G[o] = p[0]; G[o + 1] = p[1]; G[o + 2] = p[2]; G[o + 3] = r; G[o + 4] = c[0] * k; G[o + 5] = c[1] * k; G[o + 6] = c[2] * k; G[o + 7] = soft; }
  lamps() { // lights of the farms, and the windmills
    const { lamps: A, mills: M } = this.L; for (let i = 0; i < A.length; i += 5) this.glow([A[i], A[i + 1], A[i + 2]], 3.4 * A[i + 3], A[i + 4] < 0.7 ? [1, 0.62, 0.28] : [0.86, 0.92, 1], 0.55, 0.85);
    const on = this.t % 1.6 < 0.5 ? 1 : 0.06; for (const [x, y, h, a] of M) { const c = [0.20, 0.22, 0.27], hub = [x, y, h], s = this.t * 0.9 + a; this.line([[x, y, 0], hub], (u) => 2.4 - u, c, -1); for (let k = 0; k < 3; k++) { const b = s + k * 2.0944, l = h * 0.56; this.line([hub, [x + Math.cos(b) * l * 0.8, y + Math.cos(b) * l * 0.6, h + Math.sin(b) * l]], (u) => 2 - u, c, -1); } this.glow([x, y, h + 3], 5, [1, 0.12, 0.07], 0.4, on); }
  }
  size(w, h, px = 1) { this.px = px; const W = Math.max(1, Math.round(w * px)), H = Math.max(1, Math.round(h * px)); if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; } } // in page pixels, px: screen pixels in each
  // send this picture's lines and lights to the graphics card. Call once, after everything has been added
  ready() { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.lb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lines, 0, this.ln * 8); gl.bindBuffer(gl.ARRAY_BUFFER, this.gb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.glows, 0, this.gn * 8); if (this.skin) { if (!this.sb) { this.sb = gl.createBuffer(); this.sv = gl.createVertexArray(); gl.bindVertexArray(this.sv); gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); [0, 1, 2, 3].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.skin.index, gl.STATIC_DRAW); gl.bindVertexArray(null); } gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferData(gl.ARRAY_BUFFER, this.skin.data, gl.DYNAMIC_DRAW); } }
  // V: the camera: eye, F, R, U, f (pixels), cx, cy. box: where on the page. bare: only what's really there. least: how small a drone may get
  draw(V, box, { crafts = this.crafts, bare = false, least = 0, k = 1 } = {}) {
    const gl = this.gl, [x, y, w, h] = box, P = this.P, Z = this.px, X = Math.round(x * Z), Y = Math.round(y * Z), wide = Math.round(w * Z), high = Math.round(h * Z), use = (o) => { gl.useProgram(o.p); const u = o.u; gl.uniform3fv(u.uE, V.eye); gl.uniform3fv(u.uF, V.F); gl.uniform3fv(u.uR, V.R); gl.uniform3fv(u.uU, V.U); gl.uniform4f(u.uP, (2 * V.f) / w, (2 * V.cx) / w - 1, (2 * V.f) / h, 1 - (2 * V.cy) / h); if (u.uT) gl.uniform1f(u.uT, this.t); if (u.uV) gl.uniform2f(u.uV, wide / 2, high / 2); if (u.uK) gl.uniform1f(u.uK, k * Z); return u; };
    gl.viewport(X, this.canvas.height - Y - high, wide, high); gl.scissor(X, this.canvas.height - Y - high, wide, high); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST); use(P.back); gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE); use(P.tree); for (const t of [this.near, this.far]) { gl.bindVertexArray(t.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, t.n, Math.round(t.k * (bare ? Math.min(1, this.crowd * 0.8) : this.crowd))); } gl.disable(gl.CULL_FACE);
    use(P.house); gl.bindVertexArray(this.huts.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, this.huts.n, this.huts.k);
    const seen = crafts.map((c) => { const z = (c.p[0] - V.eye[0]) * V.F[0] + (c.p[1] - V.eye[1]) * V.F[1] + (c.p[2] - V.eye[2]) * V.F[2]; return { ...c, z, s: grown(z, V.f, least) * (c.big || 1) }; }).filter((c) => c.z > 0.1);
    let u = use(P.craft); const each = (c, u, s = c.s) => { const m = c.m; gl.uniformMatrix3fv(u.uM, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]); const l = (c.lift || 0) * s; gl.uniform3f(u.uO, c.p[0] + m[2] * l, c.p[1] + m[5] * l, c.p[2] + m[8] * l); gl.uniform1f(u.uS, s * (c.size || 1)); gl.uniform3fv(u.uC, c.c); gl.uniform1f(u.uL, c.on); };
    for (const c of seen) { each(c, u); gl.bindVertexArray(this.shape[c.shape].v); gl.drawArrays(gl.TRIANGLES, 0, this.shape[c.shape].n); }
    gl.enable(gl.BLEND); gl.depthMask(false); u = use(P.prop); gl.bindVertexArray(this.props); for (const c of seen) if (c.shape < 2) { each(c, u); gl.drawArrays(gl.TRIANGLES, 0, 24); }
    if (!bare && this.skin && this.skin.a > 0.004) { u = use(P.skin); gl.uniformMatrix3fv(u.uQ, false, this.skin.colors); gl.uniform1f(u.uA, this.skin.a); gl.bindVertexArray(this.sv); gl.enable(gl.CULL_FACE); for (const back of [1, 0]) { gl.cullFace(back ? gl.FRONT : gl.BACK); gl.uniform1f(u.uSide, back ? 0.55 : 1); gl.drawElements(gl.TRIANGLES, this.skin.index.length, gl.UNSIGNED_SHORT, 0); } gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE); }
    const nl = (bare ? this.real[0] : this.ln) - LATE, ng = bare ? this.real[1] : this.gn;
    let n = 0; const G = this.halo; for (const c of seen) { if (!c.on || n > 38) continue; const m = c.m, one = (h, r, q, s, k) => { const o = n++ * 8; G[o] = c.p[0] + m[2] * h * c.s; G[o + 1] = c.p[1] + m[5] * h * c.s; G[o + 2] = c.p[2] + m[8] * h * c.s; G[o + 3] = r * c.s; G[o + 4] = q[0] * k; G[o + 5] = q[1] * k; G[o + 6] = q[2] * k; G[o + 7] = s; }; one(0.01, 0.50, c.c, 1, (bare ? 0.22 : 0.45) * c.on * Math.min(1, Math.max(0.22, (34 * c.z) / (V.f * SPAN * c.s)))); if (c.flash) one(0.05, 0.22, [1, 1, 1], 0.4, (bare ? 0.5 : 0.8) * Math.min(1, Math.max(0.35, (50 * c.z) / (V.f * SPAN * c.s)))); } use(P.line); gl.bindVertexArray(this.lv); if (nl > 3) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nl - 3); if (bare && this.late > 3) { gl.bindVertexArray(this.av); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.late - 3); } use(P.glow); gl.bindVertexArray(this.gv); if (ng) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, this.hb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G, 0, n * 8); gl.bindVertexArray(this.hv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } gl.bindVertexArray(null); gl.depthMask(true);
    return seen;
  }
}
