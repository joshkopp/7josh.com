// Two kinds of drawing: the page (paper, handwriting, and the ink that floods the counting scene),
// and the drops that sit on it. Every drop is a lens: it bends the page underneath, catches the lamp on one side,
// lets it out on the other, and leaves a shadow with a bright spot in it.
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',');
export const HEX = { ink: '#0a0f19', ice: '#a9c6d8', foam: '#e6e9e9' };      // the logo's three colours
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
#define INK vec3(${lin(HEX.ink)})
#define ICE vec3(${lin(HEX.ice)})
#define FOAM vec3(${lin(HEX.foam)})
`;
export const QUAD = HEAD + `in vec2 a; out vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

export const PAPER = HEAD + `
in vec2 v; out vec4 o; uniform vec2 uRes, uLight, uHit; uniform vec3 uStage; uniform float uFlood;
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float grain(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(grain(i), grain(i+vec2(1,0)), f.x), mix(grain(i+vec2(0,1)), grain(i+vec2(1,1)), f.x), f.y); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
void main(){
  vec2 p = vec2(v.x, 1. - v.y) * uRes, c = v - .5; c.y = -c.y;
  vec3 col = FOAM * (1.015 - .055 * dot(c, uLight) - .05 * dot(c, c));
  if (uFlood > 0.) {                                      // a drop of ink hits the page and spreads
    vec2 r = p - uHit; float l = length(r); vec2 u = r / max(l, 1.);              // uneven, with a few specks thrown ahead of it
    float n = vn(u * 1.7 + 7.) * .55 + vn(u * 4.3 + 3.) * .30 + pow(vn(u * 9. + 11.), 3.) * .42, d = l - uFlood * (.66 + .62 * n);
    for (int k = 0; k < 9; k++) { float f = float(k), a = f * 2.4 + hash(f) * 1.2, q = uFlood * (1.08 + .42 * hash(f + 9.)); d = min(d, length(r - vec2(cos(a), sin(a)) * q) - uFlood * (.012 + .05 * hash(f + 21.) * hash(f + 5.))); }
    float end = uStage.y, dr = p.y - end;
    float w = clamp(uRes.x / 13., 54., 120.), i0 = floor(p.x / w);         // when the scene scrolls away, its edge drips
    for (int k = -1; k < 2; k++) { float i = i0 + float(k), h1 = hash(i), h2 = hash(i + 40.), L = h1 * h1 * h1 * uStage.z, wd = 4. + 8. * h2; vec2 q = vec2(p.x - (i + .5 + .32 * (h2 - .5)) * w, p.y - end); q.y -= clamp(q.y, -60., L); dr = smin(dr, length(q) - wd * (1. + .35 * smoothstep(L - 18., L, p.y - end)), 26.); }
    d = max(d, max(dr, uStage.x - p.y)); col = mix(col, INK * (1.12 - .5 * dot(c, c) - .18 * dot(c, uLight)), smoothstep(.7, -.7, d));
  }
  o = vec4(col + (grain(gl_FragCoord.xy) - .5) / 190., 1.);
}`;

export const INK_V = HEAD + `
in vec2 a; uniform vec4 uBox, uUV; uniform vec2 uRes; out vec2 vU;
void main(){ vec2 u = a * .5 + .5, p = uBox.xy + u * uBox.zw; vU = uUV.xy + u * uUV.zw; gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.); }`;
export const INK_F = HEAD + `
in vec2 vU; out vec4 o; uniform sampler2D uSheet; uniform float uPen, uFat, uPxEm, uDim; uniform vec3 uCol;
void main(){
  vec2 s = texture(uSheet, vU).rg; float d = (s.r - .5) * 2. * SPREAD, soft = .035, t = clamp((uPen * (1. + soft) - s.g) / soft, 0., 1.);
  float aa = max(.62 / uPxEm, .0004), c = smoothstep(-aa, aa, d + uFat - (1. - t) * .016) * step(.001, t) * uDim; o = vec4(uCol * c, c);
}`;

export const BLIT = HEAD + `in vec2 v; out vec4 o; uniform sampler2D uPage; void main(){ o = vec4(texture(uPage, v).rgb, 1.); }`;

export const DROP_V = HEAD + `
in vec2 a; in vec4 d0, d1; uniform vec2 uRes; out vec2 vR; flat out vec4 v0, v1; flat out float vDeep; uniform sampler2D uPage;
void main(){
  float R = d0.z * (1. + d1.w * .75), ext = R * (1.75 + d1.w * 2.2) + 3.; vR = a * ext; v0 = vec4(d0.xy, R, d0.w); v1 = d1;
  vec3 c = textureLod(uPage, vec2(d0.x, uRes.y - d0.y) / uRes, 0.).rgb, c2 = textureLod(uPage, vec2(d0.x + R * 1.3, uRes.y - d0.y + R * 1.3) / uRes, 0.).rgb;
  vDeep = 1. - smoothstep(.16, .62, max(c.g, c2.g)); vec2 p = d0.xy + vR; gl_Position = d0.z < .15 ? vec4(2., 2., 2., 1.) : vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
}`;
// d0: x, y, radius, wobble   d1: stretch x, stretch y, how lit from within, height above the page
export const DROP_F = HEAD + `
in vec2 vR; flat in vec4 v0, v1; flat in float vDeep; out vec4 o; uniform sampler2D uPage; uniform vec2 uRes, uLight; uniform float uT;
vec3 page(vec2 p){ return texture(uPage, vec2(p.x, uRes.y - p.y) / uRes).rgb; }
void main(){
  float R = v0.z, z = v1.w, dp = vDeep; vec2 r = vR; float ang = atan(r.y, r.x), st = length(v1.xy); vec2 dir = st > 1e-3 ? v1.xy / st : vec2(1, 0), pr = vec2(-dir.y, dir.x);
  vec2 q = vec2(dot(r, dir) / (1. + st), dot(r, pr) / (1. - st * .42)) / R; float big = smoothstep(4., 14., R);
  q /= 1. + big * .035 * sin(ang * 3. + v0.x * .07 + uT * 1.3) * (.5 + abs(v0.w)) + v0.w * .16 * cos(ang * 2.);
  float l = length(q), fall = smoothstep(5.5, 3., z), aa = (1. + z * 6.) / R, e = min(l, .999);
  // shadow, with the light it gathers burning a spot in the middle
  vec2 sp = r - uLight * R * .42 * (1. + z * 2.4); float sr = .34 + z * .5, sh = (1. - smoothstep(1. - sr, 1. + sr, length(sp) / R)) * mix(.26, .34, dp) / (1. + z * .5) * fall;
  vec2 bs = sp - uLight * R * .22; float spot = exp(-dot(bs, bs) / (R * R * .085 * (1. + z))) * mix(.30, .42, dp) * fall / (1. + z);
  vec3 lamp = mix(vec3(1.), ICE, dp); vec4 under = vec4(lamp * spot, sh);
  // the lens: near the rim it shows the world upside down and small
  float steep = e / sqrt(1. - e * e * .965), lens = .42 * e * e + 1.35 * pow(e, 7.); vec2 w = dir * q.x + pr * q.y; vec3 N = normalize(vec3(w / max(e, 1e-3) * steep * .85, 1.));
  vec3 inside = page(v0.xy + r * (1. - lens)); inside = mix(inside * mix(vec3(1.), ICE * 1.06, .62 + .25 * (1. - e)), inside + ICE * mix(.12, .92, v1.z) * (1. - e * .5), dp);
  float lit = dot(w, uLight); inside *= 1. - mix(.34, .12, dp) * smoothstep(.1, -.95, lit) * e; inside += lamp * smoothstep(.15, .95, lit) * e * mix(.24, .44, dp);
  float rim = smoothstep(.80, 1., e); inside *= 1. - rim * mix(.42, .15, dp) * (1. - .7 * smoothstep(-.2, .9, lit)); inside += ICE * rim * smoothstep(.35, 1., lit) * .35;
  vec2 hp = (w + uLight * .50) * mat2(.86, .5, -.5, .86); float win = mix(exp(-dot(w + uLight * .45, w + uLight * .45) * 14.), smoothstep(.26, .19, abs(hp.x) * 1.25) * smoothstep(.17, .10, abs(hp.y + hp.x * hp.x * .5)), big); inside += win * .92;
  inside += pow(max(dot(N, normalize(vec3(uLight * .8, .55))), 0.), 34.) * .30 * big;
  float k = smoothstep(1. + aa, 1. - aa, l) * fall; o = vec4(clamp(inside, 0., 1.) * k, k) + under * (1. - k);
}`;
