// Handwriting, the ink that floods the counting scene, and the drops. Every drop is a lens: the lamp goes in on one
// side and out on the other, and it leaves a shadow with a bright spot in it.
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',');
export const HEX = { ink: '#0a0f19', ice: '#a9c6d8', foam: '#e6e9e9' };      // the logo's three colours
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
#define INK vec3(${lin(HEX.ink)})
#define ICE vec3(${lin(HEX.ice)})
#define FOAM vec3(${lin(HEX.foam)})
`;
// uView: width, height, and how far down the page the canvas starts. Everything below is in page pixels.
const VIEW = `uniform vec3 uView; vec4 place(vec2 p){ return vec4(p.x / uView.x * 2. - 1., 1. - (p.y - uView.z) / uView.y * 2., 0., 1.); }`;

export const PEN_V = HEAD + `in vec2 a; uniform vec4 uUV; out vec2 vU; void main(){ vec2 u = a * .5 + .5; vU = uUV.xy + vec2(u.x, 1. - u.y) * uUV.zw; gl_Position = vec4(a, 0., 1.); }`;
export const PEN_F = HEAD + `
in vec2 vU; out vec4 o; uniform sampler2D uSheet; uniform float uPen, uFat, uPxEm; uniform vec3 uCol;
void main(){
  vec2 s = texture(uSheet, vU).rg; float d = (s.r - .5) * 2. * SPREAD, soft = .035, t = clamp((uPen * (1. + soft) - s.g) / soft, 0., 1.);
  float aa = max(.62 / uPxEm, .0004), c = smoothstep(-aa, aa, d + uFat - (1. - t) * .016) * step(.001, t); o = vec4(uCol * c, c);
}`;

export const FLOOD_V = HEAD + VIEW + `in vec2 a; uniform vec4 uBox; out vec2 vP; void main(){ vP = uBox.xy + (a * .5 + .5) * uBox.zw; gl_Position = place(vP); }`;
export const FLOOD_F = HEAD + `
in vec2 vP; out vec4 o; uniform vec4 uBox; uniform vec2 uHit, uLight; uniform vec3 uFlood;       // radius, bottom edge of the scene, how far it drips
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float grain(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(grain(i), grain(i+vec2(1,0)), f.x), mix(grain(i+vec2(0,1)), grain(i+vec2(1,1)), f.x), f.y); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
void main(){
  vec2 p = vP, r = p - uHit; float l = length(r); vec2 u = r / max(l, 1.);               // uneven, with a few specks thrown ahead of it
  float n = vn(u * 1.7 + 7.) * .55 + vn(u * 4.3 + 3.) * .30 + pow(vn(u * 9. + 11.), 3.) * .42, d = l - uFlood.x * (.66 + .62 * n);
  for (int k = 0; k < 9; k++) { float f = float(k), a = f * 2.4 + hash(f) * 1.2, q = uFlood.x * (1.08 + .42 * hash(f + 9.)); d = min(d, length(r - vec2(cos(a), sin(a)) * q) - uFlood.x * (.012 + .05 * hash(f + 21.) * hash(f + 5.))); }
  float dr = p.y - uFlood.y, w = clamp(uBox.z / 13., 54., 120.), i0 = floor(p.x / w);
  for (int k = -1; k < 2; k++) { float i = i0 + float(k), h1 = hash(i), h2 = hash(i + 40.), L = h1 * h1 * h1 * uFlood.z, wd = 4. + 8. * h2; vec2 q = vec2(p.x - (i + .5 + .32 * (h2 - .5)) * w, p.y - uFlood.y); q.y -= clamp(q.y, -60., L); dr = smin(dr, length(q) - wd * (1. + .35 * smoothstep(L - 18., L, p.y - uFlood.y)) - 40. + min(40., uFlood.z * 2.), 26.); }
  d = max(d, dr); vec2 c = (p - uBox.xy) / uBox.zw - .5; float k = smoothstep(.7, -.7, d); o = vec4((INK * (1.12 - .5 * dot(c, c) - .18 * dot(c, uLight)) + (grain(gl_FragCoord.xy) - .5) / 190.) * k, k);
}`;

const OUT = `out vec2 vR; flat out vec4 v0, v1; flat out float vDeep;
void drop(vec2 p, float r, float wob, vec2 st, float fill, float z, float deep, vec2 a){ float R = r * (1. + z * .75); vR = a * (R * (1.75 + z * 2.2) + 3.); v0 = vec4(p, R, wob); v1 = vec4(st, fill, z); vDeep = deep; gl_Position = r < .12 ? vec4(2., 2., 2., 1.) : place(p + vR); }`;
// drops that are moved one by one.  d0: x, y, radius, wobble   d1: stretch x, stretch y, dark page under it, height above the page
export const DROP_V = HEAD + VIEW + OUT + `in vec2 a; in vec4 d0, d1; void main(){ drop(d0.xy, d0.z, d0.w, d1.xy, d0.z < 16. ? .7 : .2, d1.w, d1.z, a); }`;

// Everyone. Their whole journey is a formula of time, so it's just as smooth however fast the screen refreshes:
// out of the splash, a breath, then into the number. Later they fall away, or run the same way back.
export const CROWD_V = HEAD + VIEW + OUT + `
in vec2 a; in vec4 d0, d1;                                 // d0: resting place, size there, luck   d1: place in the number, size there, luck
uniform vec4 uTime;                                        // seconds since the splash, seconds falling, how far back home (0 to 1), clock
uniform vec4 uStage, uPtr; uniform vec2 uHit;              // stage: x, y, w, h
uniform float uSwap;                                       // seconds since the number changed, -1 when it hasn't: then d0 is where they stood in the old one
float inOut(float t){ t = clamp(t, 0., 1.); return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) * .5; }
vec3 at(float t, float fall, float home, float swap){
  float b = d0.w, c = d1.w; if (swap >= 0.) { float g = inOut((swap - .30 * b) / 1.15); vec2 way = d1.xy - d0.xy; return vec3(mix(d0.xy, d1.xy, g) + vec2(-way.y, way.x) * sin(g * 3.14159) * .05 * (b > .5 ? 1. : -1.), mix(d0.z, d1.z, g)); }
  float e = 1. - pow(1. - clamp(t / (1.05 + .5 * c), 0., 1.), 4.), g = inOut((t - .95 - .46 * (d1.x / uStage.z) - .10 * b) / 1.25);
  vec2 out0 = d0.xy - uHit; float far = max(length(out0), 1.), ring = sqrt(c) * uStage.w * .62;       // leaves as a circle, ends up filling the screen
  vec2 s = uHit + out0 * e * mix(ring / far, 1., e * e), q = d1.xy, way = q - d0.xy; float r = mix(.5, d0.z, smoothstep(0., .55, e));
  s += vec2(sin(t * .9 + b * 40.), cos(t * .8 + c * 40.)) * 5. * e * (1. - g);
  vec2 p = mix(s, q, g) + vec2(-way.y, way.x) * sin(g * 3.14159) * (.03 + .05 * c) * (b > .5 ? 1. : -1.); r = mix(r, d1.z, g) * (1. + .22 * sin(g * 3.14159));
  p += vec2(sin(uTime.w * 1.1 + b * 50.), cos(uTime.w * .9 + c * 50.)) * .35 * g;
  float f = max(0., fall - b * .42 - (1. - (d1.y - uStage.y) / uStage.w) * .16); p.y += (900. + 1500. * c) * f * f * uStage.w / 800.; p.x += (c - .5) * 40. * f;
  home = home * home * (3. - 2. * home); return vec3(mix(p, uHit, home), r * (1. - home * .75) * step(home, .995));
}
void main(){
  vec3 p = at(uTime.x, uTime.y, uTime.z, uSwap), w = at(uTime.x - .016, max(0., uTime.y - .016), uTime.z, uSwap < 0. ? -1. : max(0., uSwap - .016)); vec2 v = (p.xy - w.xy) / .016; float sp = length(v);
  vec2 o = p.xy - uPtr.xy; float l = length(o); p.xy += o / max(l, 1.) * uPtr.z * uPtr.w * exp(-l * l / (uPtr.z * uPtr.z) * 1.4);
  drop(p.xy, uTime.x < 0. ? 0. : p.z, 0., sp > 20. ? v / sp * min(.45, sp / 2400.) : vec2(0.), 1., 0., 1. - smoothstep(uStage.y + uStage.w - 2., uStage.y + uStage.w + 12., p.y), a);
}`;

export const DROP_F = HEAD + `
in vec2 vR; flat in vec4 v0, v1; flat in float vDeep; out vec4 o; uniform vec2 uLight; uniform float uT;
void main(){
  float R = v0.z, z = v1.w, dp = vDeep; vec2 r = vR; float ang = atan(r.y, r.x), st = length(v1.xy); vec2 dir = st > 1e-3 ? v1.xy / st : vec2(1, 0), pr = vec2(-dir.y, dir.x);
  vec2 q = vec2(dot(r, dir) / (1. + st), dot(r, pr) / (1. - st * .42)) / R; float big = smoothstep(4., 14., R);
  q /= 1. + big * .035 * sin(ang * 3. + v0.x * .07 + uT * 1.3) * (.5 + abs(v0.w)) + v0.w * .16 * cos(ang * 2.);
  float l = length(q), fall = smoothstep(5.5, 3., z), aa = (1. + z * 6.) / R, e = min(l, .999);
  // shadow, with the light it gathers burning a spot in the middle
  vec2 sp = r - uLight * R * .42 * (1. + z * 2.4); float sr = .34 + z * .5, sh = (1. - smoothstep(1. - sr, 1. + sr, length(sp) / R)) * mix(.26, .34, dp) / (1. + z * .5) * fall;
  vec2 bs = sp - uLight * R * .22; float spot = exp(-dot(bs, bs) / (R * R * .085 * (1. + z))) * mix(.10, .42, dp) * fall / (1. + z);
  vec3 lamp = mix(vec3(1.), ICE, dp); vec4 under = vec4(lamp * spot, max(sh, spot));
  float steep = e / sqrt(1. - e * e * .965); vec2 w = dir * q.x + pr * q.y; vec3 N = normalize(vec3(w / max(e, 1e-3) * steep * .85, 1.));
  vec3 inside = mix(FOAM * mix(vec3(1.), ICE * 1.06, .62 + .25 * (1. - e)), INK + ICE * mix(.12, .92, v1.z) * (1. - e * .5), dp);
  float lit = dot(w, uLight); inside *= 1. - mix(.34, .12, dp) * smoothstep(.1, -.95, lit) * e; inside += lamp * smoothstep(.15, .95, lit) * e * mix(.24, .44, dp);
  float rim = smoothstep(.80, 1., e); inside *= 1. - rim * mix(.42, .15, dp) * (1. - .7 * smoothstep(-.2, .9, lit)); inside += ICE * rim * smoothstep(.35, 1., lit) * .35;
  vec2 hp = (w + uLight * .50) * mat2(.86, .5, -.5, .86); float win = mix(exp(-dot(w + uLight * .45, w + uLight * .45) * 14.), smoothstep(.26, .19, abs(hp.x) * 1.25) * smoothstep(.17, .10, abs(hp.y + hp.x * hp.x * .5)), big); inside += win * .92;
  inside += pow(max(dot(N, normalize(vec3(uLight * .8, .55))), 0.), 34.) * .30 * big;
  float k = smoothstep(1. + aa, 1. - aa, l) * fall; o = vec4(clamp(inside, 0., 1.) * k, k) + under * (1. - k);
}`;
