// The water. Everything on the page lies on a pale floor under a thin sheet of it:
//   sim      ripples, as a real wave equation
//   caustic  light bent by the surface and gathered on the floor
//   ink      the handwriting, written along its own strokes
//   page     looks down through the surface at all of that, and draws the drops
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',');
export const HEX = { ink: '#0a0f19', ice: '#a9c6d8', foam: '#e6e9e9' };      // the logo's three colours
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
#define INK vec3(${lin(HEX.ink)})
#define ICE vec3(${lin(HEX.ice)})
#define FOAM vec3(${lin(HEX.foam)})
`;
// Slow swell that never stops. Returns how far light is pushed sideways, in px.
const SWELL = `
uniform float uT, uScroll, uSwell; uniform vec2 uRes;
vec2 swell(vec2 p){
  p.y += uScroll; vec2 g = vec2(0.); float a = 0.;
  p += 26. * vec2(sin(p.y * .0041 + uT * .11), cos(p.x * .0037 - uT * .09));
  for (int i = 0; i < 7; i++) {
    float f = float(i), k = 6.2832 / (380. - f * 42.); a += 2.39996; vec2 d = vec2(cos(a), sin(a));
    g += d * cos(dot(p, d) * k + uT * (.34 + f * .055) + f * 1.7) * (9.6 - f * 1.0);
  }
  return g * uSwell;
}
`;
export const QUAD = HEAD + `in vec2 a; out vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

export const SIM = HEAD + `
in vec2 v; out vec4 o; uniform sampler2D uH; uniform vec2 uPx, uShift, uSize; uniform vec4 uDip[10]; uniform vec4 uTo[10]; uniform int uN;
float h(vec2 p){ return texture(uH, clamp(p, uPx * .5, 1. - uPx * .5)).r; }
void main(){
  vec2 u = v + uShift; vec2 s = texture(uH, clamp(u, uPx * .5, 1. - uPx * .5)).rg; if (u.y < 0. || u.y > 1.) s = vec2(0.);
  float n = (h(u + vec2(uPx.x, 0)) + h(u - vec2(uPx.x, 0)) + h(u + vec2(0, uPx.y)) + h(u - vec2(0, uPx.y))) * .25;
  float d = (h(u + uPx) + h(u - uPx) + h(u + vec2(uPx.x, -uPx.y)) + h(u + vec2(-uPx.x, uPx.y))) * .25;
  s.g += (mix(n, d, .33) - s.r) * 1.35; s.g *= .984; s.r += s.g; s.r *= .9965;
  vec2 p = v * uSize;
  for (int i = 0; i < uN; i++) {                          // things touching the surface: a point, or a short stroke
    vec2 a = uDip[i].xy, b = uTo[i].xy - a; float t = clamp(dot(p - a, b) / max(dot(b, b), 1e-4), 0., 1.), q = length(p - a - b * t) / uDip[i].z;
    if (q < 3.) s.r += uDip[i].w * (1. - q * q * .9) * exp(-q * q * 1.6);
  }
  vec2 e = min(v, 1. - v) * uSize; s *= mix(.93, 1., smoothstep(0., 30., min(e.x, e.y)));
  o = vec4(clamp(s, -6., 6.), 0., 1.);
}`;

export const CAUSTIC_V = HEAD + SWELL + `
in vec2 a; uniform sampler2D uH; uniform vec2 uPx; uniform float uRip; out vec2 vOld, vNew;
void main(){
  vec2 u = a * 1.12 - .06, p = vec2(u.x, 1. - u.y) * uRes, c = clamp(u, 0., 1.);
  vec2 k = uPx * 2.5, g = vec2(0.); for (int i = -1; i < 2; i++) { float f = float(i) * 1.5; g += vec2(texture(uH, c + vec2(k.x, f * uPx.y)).r - texture(uH, c + vec2(-k.x, f * uPx.y)).r, texture(uH, c + vec2(f * uPx.x, -k.y)).r - texture(uH, c + vec2(f * uPx.x, k.y)).r); } g *= .16;
  vec2 q = p - swell(p) * 1.9 - g * uRip * 1.8;
  vOld = p; vNew = q; gl_Position = vec4(q.x / uRes.x * 2. - 1., 1. - q.y / uRes.y * 2., 0., 1.);
}`;
export const CAUSTIC_F = HEAD + `
in vec2 vOld, vNew; out vec4 o;
void main(){ float a = length(dFdx(vOld)) * length(dFdy(vOld)), b = length(dFdx(vNew)) * length(dFdy(vNew)); o = vec4(min(a / max(b, 1e-4), 6.) * .25, 0., 0., 1.); }`;

export const INK_V = HEAD + `
in vec2 a; uniform vec4 uBox, uUV; uniform vec2 uRes; out vec2 vU; out vec2 vS;
void main(){ vec2 u = a * .5 + .5, p = uBox.xy + u * uBox.zw; vU = uUV.xy + u * uUV.zw; vS = u; gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.); }`;
export const INK_F = HEAD + `
in vec2 vU, vS; out vec4 o; uniform sampler2D uSheet; uniform float uPen, uShade, uFat, uPxEm, uDim;
void main(){
  vec2 s = texture(uSheet, vU).rg; float d = (s.r - .5) * 2. * SPREAD, soft = .035, t = clamp((uPen * (1. + soft) - s.g) / soft, 0., 1.);
  float fat = uFat - (1. - t) * .016;                     // a stroke starts thin and fills as the ink runs into it
  if (uShade > .5) { o = vec4(0., smoothstep(-SPREAD * .95, SPREAD * .35, d + uFat) * smoothstep(.0, .9, t) * uDim, 0., 1.); return; }
  float aa = max(.62 / uPxEm, .0004); float c = smoothstep(-aa, aa, d + fat) * step(.001, t);
  o = vec4(c * uDim, 0., c * smoothstep(-.002, .020, d + fat), 1.);       // blue: how deep into the stroke, for its roundness
}`;

export const PAGE = HEAD + SWELL + `
in vec2 v; out vec4 o;
uniform sampler2D uH, uCaus, uInk; uniform vec2 uPx, uLight; uniform float uRip, uEdge, uSlosh, uBeam; uniform vec4 uDrop[3], uBend[3]; uniform vec4 uSrc;
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 rip(vec2 p){ vec2 c = vec2(p.x, uRes.y - p.y) / uRes; return vec2(texture(uH, c + vec2(uPx.x, 0)).r - texture(uH, c - vec2(uPx.x, 0)).r, texture(uH, c - vec2(0, uPx.y)).r - texture(uH, c + vec2(0, uPx.y)).r) * uRip; }
float level(vec2 p){                                      // where the pale water ends and the deep water starts
  float x = p.x, h = texture(uH, vec2(p.x, uRes.y - p.y) / uRes).r;
  return p.y - uEdge - (9. + uSlosh * .5) * sin(x * .0052 + uT * .55) - (6. + uSlosh * .35) * sin(x * .0113 - uT * .8 + 1.3) - 3. * sin(x * .023 + uT * 1.2) - uSlosh * sin(x / uRes.x * 3.1416) - h * 9.;
}
vec4 inkAt(vec2 p){ return texture(uInk, vec2(p.x, uRes.y - p.y) / uRes); }
float torch(vec2 p){                                      // the light that carries Beam's message
  vec2 r = p - uSrc.xy; float s = r.x; if (s < 0.) return 0.; float w = 16. + s * .30, c = smoothstep(w, w * .55, abs(r.y - s * uSrc.w)); float q = length(r) / 58. - uT * 5.2, i = floor(q), f = fract(q);
  float bit = step(.42, hash(i)), was = step(.42, hash(i - 1.)), will = step(.42, hash(i + 1.)); bit *= mix(was, 1., smoothstep(0., .22, f)) * mix(will, 1., smoothstep(1., .78, f));
  return c * (.16 + .84 * bit) * exp(-s / uRes.x * .55) * smoothstep(0., 40., s);
}
// the floor and what is written on it, seen from p
vec3 below(vec2 p, vec2 off, float deepen){
  float lv = level(p), deep = smoothstep(-.8, .8, lv), near = exp(-abs(lv) / 20.);
  vec2 q = p + off + vec2(0., near * 7. * sign(lv));
  vec2 cu = vec2(q.x, uRes.y - q.y); float ca = texture(uCaus, (cu + vec2(2.6, .9)) / uRes).r + texture(uCaus, (cu + vec2(-.9, 2.6)) / uRes).r + texture(uCaus, (cu + vec2(-2.6, -.9)) / uRes).r + texture(uCaus, (cu + vec2(.9, -2.6)) / uRes).r;
  vec4 k = inkAt(q); float kr = inkAt(q + off * .07 + vec2(.2, 0)).r, kb = inkAt(q - off * .07 - vec2(.2, 0)).r;
  vec2 c = p / uRes - .5; float lamp = 1. - .06 * dot(c, -uLight) - .05 * dot(c, c) * 2.;
  float web = clamp(ca - 1., -.75, 2.2);
  // pale side
  float sh = inkAt(q - uLight * vec2(1., 1.) * 11.).g;
  vec3 hi = FOAM * (.985 * lamp + .046 * web); hi = mix(hi, hi * mix(ICE, vec3(1.), .45), .13 + .16 * smoothstep(0., .8, -web));
  hi *= 1. - .125 * sh; hi *= 1. - .20 * exp(min(lv, 0.) / 30.);
  // deep side
  float to = uBeam > .001 ? torch(q) * uBeam : 0.;
  vec3 lo = INK * (.98 + .14 * lamp) + ICE * (.008 + .034 * max(web, 0.)) + ICE * to * (.15 + .10 * max(web, -.4));
  lo += ICE * (.55 * exp(-max(lv, 0.) / 1.5) + .10 * exp(-max(lv, 0.) / 34.));
  // ink: dark on pale, pale on dark. Thick strokes are rounded and catch a little light along one side
  vec3 cov = vec3(kr, k.r, kb); float side = clamp((inkAt(q + uLight * 2.2).b - inkAt(q - uLight * 2.2).b), -1., 1.);
  vec3 wet = INK + ICE * (.05 + .20 * max(-side, 0.) + .05 * max(web, 0.)) * k.b, dry = mix(FOAM * .97, vec3(1.), clamp(.12 * web + .16 * max(-side, 0.) + to * .8, 0., 1.)); if (uBeam > .001) dry *= mix(1., .80 + .3 * clamp(to * 1.6, 0., 1.), uBeam);
  return mix(mix(hi, wet, cov), mix(lo, dry, cov), deep);
}
void main(){
  vec2 p = vec2(v.x, 1. - v.y) * uRes, g = rip(p), sw = swell(p), off = -(g * .62 + sw * .16);
  vec3 col = below(p, off, 0.);
  // the surface itself: the crests of ripples pick up the sky
  vec2 n = g * .035 + sw * .006; float cr = dot(n, uLight); float deep = smoothstep(-.8, .8, level(p));
  col += mix(vec3(1.), ICE, deep) * (smoothstep(.10, .55, cr) * mix(.16, .22, deep) + smoothstep(.5, .9, cr) * .35); col *= 1. - smoothstep(.12, .7, -cr) * .10;

  for (int i = 0; i < 3; i++) {
    vec4 D = uDrop[i], B = uBend[i]; if (D.z < .5) continue; float z = D.w, R = D.z * (1. + z * .75), dark = B.w;
    vec2 r = p - D.xy; float ang = atan(r.y, r.x);
    vec2 ax = B.xy; float st = length(ax); vec2 dir = st > 1e-3 ? ax / st : vec2(1, 0), pr = vec2(-dir.y, dir.x);
    vec2 q = vec2(dot(r, dir) / (1. + st), dot(r, pr) / (1. - st * .42)) / R; q /= 1. + .035 * sin(ang * 3. + uT * 1.7) * (.35 + abs(B.z)) + B.z * .16 * cos(ang * 2.);
    float l = length(q), fall = smoothstep(5.5, 3., z), aa = 1.3 / R * (1. + z * 7.);
    float dp = smoothstep(-.8, .8, level(D.xy));
    // shadow, with the light it gathers burning a spot in the middle
    vec2 sp = r - uLight * R * vec2(.42, .42) * (1. + z * 2.4); float sl = length(sp) / R, sr = .34 + z * .5;
    float inShadow = (1. - smoothstep(1. - sr, 1. + sr, sl)) * fall; col = mix(col, col * mix(vec3(.60, .66, .70), vec3(.5), dp), inShadow * .62 / (1. + z * .5));
    float spot = exp(-dot(sp - uLight * R * .22, sp - uLight * R * .22) / (R * R * .085 * (1. + z))) * (1. - dark); col += mix(vec3(1., 1., .995), ICE, dp) * spot * mix(.34, .55, dp) * fall / (1. + z);
    if (l < 1. + aa * 2.) {
      float e = min(l, .999), steep = e / sqrt(1. - e * e * .965); vec2 w = (dir * q.x + pr * q.y), nn = w * (.55 + .45 * e * e);
      vec3 N = normalize(vec3(w / max(e, 1e-3) * steep * .85, 1.)); 
      // a lens: near the rim it shows the world upside down and small
      float lens = .42 * e * e + 1.35 * pow(e, 7.); vec3 inside = below(D.xy + r * (1. - lens) , -w * R * .10, 1.);
      vec3 tint = mix(vec3(1.), ICE * 1.06, .62 + .25 * (1. - e)); inside = mix(inside * tint, inside + ICE * mix(.62, .13, smoothstep(9., 32., D.z)) * (1. - e * .5), dp);
      if (dark > .5) inside = mix(INK, inside, .10);
      float lit = dot(w, uLight);                          // + is away from the lamp, where the light comes out
      inside *= 1. - (1. - dark) * mix(.34, .1, dp) * smoothstep(.1, -.95, lit) * e; inside += mix(vec3(1.), ICE, dp) * smoothstep(.15, .95, lit) * e * mix(.24, .42, dp) * mix(1., .45, dark);
      float rim = smoothstep(.80, 1., e); inside *= 1. - rim * mix(.42, .15, dp) * (1. - .7 * smoothstep(-.2, .9, lit)); inside += ICE * rim * smoothstep(.35, 1., lit) * .35;
      vec2 hp = (w + uLight * .50) * mat2(.86, .5, -.5, .86); float win = smoothstep(.26, .19, abs(hp.x) * 1.25) * smoothstep(.17, .10, abs(hp.y + hp.x * hp.x * .5)); inside += win * .92; 
      inside += pow(max(dot(N, normalize(vec3(uLight * .8, .55))), 0.), 34.) * .30;
      col = mix(col, inside, smoothstep(1. + aa, 1. - aa, l) * fall);
    }
  }
  col += (hash2(gl_FragCoord.xy) - .5) / 190.;
  o = vec4(col, 1.);
}`;
