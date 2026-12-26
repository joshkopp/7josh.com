// Handwriting, the ink that floods the counting scene, and the drops. Every drop is a lens: the lamp goes in on one
// side and out on the other, and it leaves a shadow with a bright spot in it.
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',');
export const HEX = { ink: '#0a0f19', ice: '#a9c6d8', foam: '#e6e9e9' };      // the logo's three colours
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
#define INK vec3(${lin(HEX.ink)})
#define ICE vec3(${lin(HEX.ice)})
#define FOAM vec3(${lin(HEX.foam)})
vec3 hue(float x){ return .5 + .5 * cos(6.2832 * (vec3(.02, .30, .58) + x)); }                  // white light taken apart, the way water does it
`;
// uView: width, height, and how far down the page the canvas starts. Everything below is in page pixels.
const VIEW = `uniform vec3 uView; vec4 place(vec2 p){ return vec4(p.x / uView.x * 2. - 1., 1. - (p.y - uView.z) / uView.y * 2., 0., 1.); }`;

export const PEN_V = HEAD + `in vec2 a; uniform vec4 uUV, uBox, uAt; uniform vec2 uSheetPx; out vec2 vU, vP;
void main(){ vec2 u = a * .5 + .5, q = uBox.xy + u * uBox.zw; vU = (uUV.xy + u * uUV.zw) / uSheetPx; vP = uAt.xy + u * uUV.zw / uAt.z; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.); }`;
// Wet ink: it stands up round, so it has a bright side, a dark side and a window in it, like the drops
export const PEN_F = HEAD + `
in vec2 vU, vP; out vec4 o; uniform sampler2D uSheet; uniform vec4 uAt; uniform vec2 uSheetPx, uPen, uLight; uniform float uFat, uPxEm, uPale, uGlint, uGloss;
const float HALF = .064;                                   // half a stroke, in em
float ink(vec2 off){                                       // how far inside the ink that's already on the page. The end the pen is at stays round
  vec3 s = texture(uSheet, vU + off).rgb; vec2 e = 1.5 / uSheetPx; float g = (s.g * 2. + texture(uSheet, vU + off + vec2(e.x, 0)).g + texture(uSheet, vU + off - vec2(e.x, 0)).g + texture(uSheet, vU + off + vec2(0, e.y)).g + texture(uSheet, vU + off - vec2(0, e.y)).g) / 6.;
  float d = (s.r - .5) * 2. * SPREAD, back = uPen.x - g * uPen.y; return min(d, HALF - length(vec2(HALF - d, max(HALF - back, 0.))));
}
float stands(float x, float y){ return texture(uSheet, vU + vec2(x, y) * 1.3 / uSheetPx).b * HIGH; }
void main(){
  float aa = .62 / uPxEm, d = ink(vec2(0)) + uFat, c = smoothstep(-aa, aa, d); vec2 L = uLight;
  float a0 = stands(-1., -1.), a1 = stands(0., -1.), a2 = stands(1., -1.), b0 = stands(-1., 0.), b2 = stands(1., 0.), c0 = stands(-1., 1.), c1 = stands(0., 1.), c2 = stands(1., 1.);
  vec2 way = vec2(a0 + 2. * b0 + c0 - a2 - 2. * b2 - c2, a0 + 2. * a1 + a2 - c0 - 2. * c1 - c2) * uAt.z / 20.8; float up = max(stands(0., 0.), 1e-5);
  vec3 N = vec3(way, sqrt(up)) / sqrt(up + dot(way, way)); float lit = -dot(N.xy, L), side = abs(dot(N.xy, vec2(-L.y, L.x)));     // lit: toward the lamp
  // dark on the lamp's side, the light comes out on the other
  vec3 deep = INK * .9, col = mix(deep, vec3(.085, .165, .235), smoothstep(.05, .95, -lit) * .9); col += ICE * pow(smoothstep(.45, 1., -lit), 2.) * .42;
  float win = smoothstep(.38, .45, lit) * smoothstep(.76, .66, lit) * smoothstep(.86, .60, side); col += vec3(.93, .97, 1.) * win * .92;
  col += ICE * (1. - N.z) * (1. - N.z) * .08;
  vec3 pale = mix(FOAM, ICE * .78, smoothstep(.1, .95, -lit) * .85); pale = mix(pale, vec3(1.), smoothstep(.25, .7, lit) * .9);
  // light running over it
  float run = vP.x - vP.y * .32 - uGlint, band = exp(-run * run * 26.); col += (hue(run * .85) * .55 + ICE * .30) * band * (.35 + .65 * smoothstep(-.2, .9, lit)) + win * band * .3;
  col = mix(INK, col, uGloss); col = mix(col, pale + band * .15, uPale);
  float sh = smoothstep(-.070, .035, ink(-L * vec2(.034 * uAt.z) / uSheetPx)) * .26 * (1. - uPale) * uGloss;
  o = vec4(clamp(col, 0., 1.) * c, c) + vec4(INK * .8, 1.) * sh * (1. - c);
}`;

export const FLOOD_V = HEAD + VIEW + `in vec2 a; uniform vec4 uBox; out vec2 vP; void main(){ vP = uBox.xy + (a * .5 + .5) * uBox.zw; gl_Position = place(vP); }`;
export const FLOOD_F = HEAD + `
in vec2 vP; out vec4 o; uniform vec4 uBox, uLamp; uniform vec2 uHit, uLight; uniform float uShine; uniform sampler2D uHalo; uniform vec3 uFlood;       // radius, bottom edge of the scene, how far it drips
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
  d = max(d, dr); vec2 c = (p - uBox.xy) / uBox.zw - .5; float k = smoothstep(.7, -.7, d); vec2 at = (p - uLamp.xy) / uLamp.zw; float h = at.x > 0. && at.y > 0. && at.x < 1. && at.y < 1. ? texture(uHalo, at).r : 0.; vec2 g = c * vec2(1., uBox.w / uBox.z * 1.5) * 2.1; o = vec4((INK * (1.12 - .5 * dot(c, c) - .18 * dot(c, uLight)) + vec3(.016, .050, .078) * exp(-dot(g, g) * 1.5) + vec3(.16, .36, .47) * h * h * uShine * .9 + (grain(gl_FragCoord.xy) - .5) / 190.) * k, k);
}`;

const OUT = `out vec2 vR; flat out vec4 v0, v1, vGlow; flat out float vDeep;
void drop(vec2 p, float r, float wob, vec2 st, float fill, float z, float deep, vec4 glow, vec2 a){ float R = r * (1. + z * .75); vR = a * (R * (1.75 + z * 2.2) + 3.); v0 = vec4(p, R, wob); v1 = vec4(st, fill, z); vDeep = deep; vGlow = glow; gl_Position = r < .12 ? vec4(2., 2., 2., 1.) : place(p + vR); }`;
// drops that are moved one by one.  d0: x, y, radius, wobble   d1: stretch x, stretch y, dark page under it, height above the page
export const DROP_V = HEAD + VIEW + OUT + `in vec2 a; in vec4 d0, d1; void main(){ drop(d0.xy, d0.z, d0.w, d1.xy, d0.z < 16. ? .7 : .2, d1.w, d1.z, vec4(0.), a); }`;

// Everyone. Their whole journey is a formula of time, so it's just as smooth however fast the screen refreshes:
// out of the splash, a breath, then into the number. Later they fall away, or run the same way back.
export const CROWD_V = HEAD + VIEW + OUT + `
in vec2 a; in vec4 d0, d1;                                 // d0: resting place, size there, luck   d1: place in the number, size there, luck (and before the point: how far that place faces the lamp, 0 to 20)
uniform vec4 uTime;                                        // seconds since the splash, seconds falling, how far back home (0 to 1), clock
uniform vec4 uStage, uPtr, uNum; uniform vec2 uHit;        // stage and number: x, y, w, h
uniform float uSwap;                                       // seconds since the number changed, -1 when it hasn't: then d0 is where they stood in the old one
uniform vec4 uRing[3];                                     // rings from a touch: x, y, seconds since, how strong
float inOut(float t){ t = clamp(t, 0., 1.); return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) * .5; }
float snap(float t){ t = clamp(t, 0., 1.); float u = 2. * t - 2.; return t < .5 ? 8. * t * t * t * t : 1. + (2. * u + 1.) * u * u * .5; }     // goes a touch too far and comes back
float due(float t){ return (t - .95 - .46 * (d1.x / uStage.z) - .10 * d0.w) / 1.25; }              // 0: sets off   1: there
vec3 at(float t, float fall, float home, float swap){
  float b = d0.w, c = fract(d1.w); if (swap >= 0.) { float g = inOut((swap - .30 * b) / 1.15); vec2 way = d1.xy - d0.xy; return vec3(mix(d0.xy, d1.xy, g) + vec2(-way.y, way.x) * sin(g * 3.14159) * .05 * (b > .5 ? 1. : -1.), mix(d0.z, d1.z, g)); }
  float e = 1. - pow(1. - clamp(t / (1.05 + .5 * c), 0., 1.), 4.), k = due(t), g = snap(k);
  vec2 out0 = d0.xy - uHit; float far = max(length(out0), 1.), ring = sqrt(c) * uStage.w * .62;       // leaves as a circle, ends up filling the screen
  vec2 s = uHit + out0 * e * mix(ring / far, 1., e * e), q = d1.xy, way = q - d0.xy; float r = mix(.5, d0.z, smoothstep(0., .55, e));
  s += vec2(sin(t * .9 + b * 40.), cos(t * .8 + c * 40.)) * 5. * e * (1. - g);
  float hop = max(0., k - .84) * 1.25; vec2 p = mix(s, q, g) + vec2(-way.y, way.x) * sin(min(g, 1.) * 3.14159) * (.03 + .05 * c) * (b > .5 ? 1. : -1.); r = mix(r, d1.z, g) * (1. + .22 * sin(min(g, 1.) * 3.14159) + .42 * exp(-hop * 7.) * sin(hop * 15.));
  p += vec2(sin(uTime.w * 1.1 + b * 50.), cos(uTime.w * .9 + c * 50.)) * .22 * min(g, 1.);
  float f = max(0., fall - b * .42 - (1. - (d1.y - uStage.y) / uStage.w) * .16); p.y += (900. + 1500. * c) * f * f * uStage.w / 800.; p.x += (c - .5) * 40. * f;
  home = home * home * (3. - 2. * home); return vec3(mix(p, uHit, home), r * (1. - home * .75) * step(home, .995));
}
void main(){
  vec3 p = at(uTime.x, uTime.y, uTime.z, uSwap), w = at(uTime.x - .016, max(0., uTime.y - .016), uTime.z, uSwap < 0. ? -1. : max(0., uSwap - .016)); vec2 v = (p.xy - w.xy) / .016; float sp = length(v), still = uSwap < 0. ? smoothstep(.95, 1.05, due(uTime.x)) * smoothstep(.06, 0., uTime.y + uTime.z) : 1.;
  float u = (p.x - uNum.x - (uNum.y + uNum.w - p.y) * .12) / uNum.z;                              // where in the number
  // each one flashes when it gets there, and every few seconds light runs through all of them
  float got = due(uTime.x) - .84, lit = got > 0. ? exp(-got * 5.5) * step(uSwap, -.5) : 0.; float run = u - mix(-.35, 1.35, fract((uTime.x - 3.1) / 5.2) * 5.2 / 1.9), band = uTime.x > 3.1 ? exp(-run * run * 138.) * still : 0.;
  p.y -= band * p.z * .9; p.z *= 1. + .20 * band; vec3 glow = hue(run * 3.2 + .10) * band * .75;
  for (int i = 0; i < 3; i++) { vec4 q = uRing[i]; if (q.w <= 0.) continue; vec2 o = p.xy - q.xy; float l = length(o), x = (l - q.z * 520.) / 34., k = exp(-x * x) * exp(-q.z * 1.9) * q.w; p.xy += o / max(l, 1.) * k * 15.; p.z *= 1. + k * .55; glow += hue(x * .22 + q.z * .5) * k * .9; lit += k * .35; }
  // white light flies apart when it bursts
  if (uTime.x < 2.5 && uSwap < 0.) glow += hue(atan(p.y - uHit.y, p.x - uHit.x) / 6.2832 + length(p.xy - uHit) / uStage.w * .8) * .62 * exp(-uTime.x * 1.7) * (1. - uTime.z);
  // the number stands up round, like the letters: bright toward the lamp, deep on the other side, cool here and warm there like a pearl
  float tone = floor(d1.w) / 20., here = snap(due(uTime.x)); glow += (mix(vec3(-.08, .08, .13), vec3(.36, .17, .12), smoothstep(.12, .95, .5 + .5 * sin(6.2832 * (u * .75 + (p.y - uNum.y) / uNum.w * .28 - uTime.w * .035)))) + vec3(.34, .38, .38) * smoothstep(.55, 1., tone)) * here;
  vec2 o = p.xy - uPtr.xy; float l = length(o), near = exp(-l * l / (uPtr.z * uPtr.z) * 1.4) * uPtr.w; p.xy += o / max(l, 1.) * uPtr.z * near; glow += hue(l / uPtr.z * .5 + .55) * near * .55;
  drop(p.xy, uTime.x < 0. ? 0. : p.z, 0., sp > 20. ? v / sp * min(.45, sp / 2400.) : vec2(0.), mix(1., .86, smoothstep(2.5, 9., p.z)) * mix(1., mix(.50, 1.26, tone), here), 0., 1. - smoothstep(uStage.y + uStage.w - 2., uStage.y + uStage.w + 12., p.y), vec4(glow, lit), a);
}`;

export const DROP_F = HEAD + `
in vec2 vR; flat in vec4 v0, v1, vGlow; flat in float vDeep; out vec4 o; uniform vec2 uLight; uniform float uT;
void main(){
  float R = v0.z, z = v1.w, dp = vDeep; vec2 r = vR; float ang = atan(r.y, r.x), st = length(v1.xy); vec2 dir = st > 1e-3 ? v1.xy / st : vec2(1, 0), pr = vec2(-dir.y, dir.x);
  vec2 q = vec2(dot(r, dir) / (1. + st), dot(r, pr) / (1. - st * .42)) / R; float big = smoothstep(4., 14., R);
  q /= 1. + big * .035 * sin(ang * 3. + v0.x * .07 + uT * 1.3) * (.5 + abs(v0.w)) * (1. - dp * .7) + v0.w * .16 * cos(ang * 2.);
  float l = length(q), fall = smoothstep(5.5, 3., z), aa = (1. + z * 6.) / R, e = min(l, .999);
  // shadow, with the light it gathers burning a spot in the middle. The edge of that spot is a rainbow
  vec2 sp = r - uLight * R * .42 * (1. + z * 2.4); float sr = .34 + z * .5, sh = (1. - smoothstep(1. - sr, 1. + sr, length(sp) / R)) * mix(.26, .34, dp) / (1. + z * .5) * fall;
  vec2 s0 = sp - uLight * R * .34, s1 = sp - uLight * R * .23, s2 = sp - uLight * R * .12; vec3 spot = exp(-vec3(dot(s0, s0), dot(s1, s1), dot(s2, s2)) / (R * R * .085 * (1. + z))) * mix(.16, .30, dp) * fall / (1. + z);
  vec3 lamp = mix(vec3(1.), ICE, dp); vec4 under = vec4(lamp * spot, max(sh, max(spot.x, max(spot.y, spot.z))));
  float steep = e / sqrt(1. - e * e * .965); vec2 w = dir * q.x + pr * q.y; vec3 N = normalize(vec3(w / max(e, 1e-3) * steep * .85, 1.));
  vec3 inside = mix(FOAM * mix(vec3(1.), ICE * 1.06, .62 + .25 * (1. - e)), INK + mix(vec3(.12, .47, .66), ICE * 1.06, clamp(v1.z * 1.2 - .22, 0., 1.)) * mix(.14, 1., v1.z) * (1. - e * .40), dp);
  float lit = dot(w, uLight), glass = dp * smoothstep(2.4, 8., R), out1 = smoothstep(-.15, .98, lit) * e; inside *= 1. - glass * .22 * (1. - .75 * out1); inside *= 1. - mix(.34, .30, dp) * smoothstep(.1, -.95, lit) * e; inside += lamp * smoothstep(.15, .95, lit) * e * mix(.24, .52, dp);
  float rim = smoothstep(.80, 1., e); inside *= 1. - rim * mix(.42, .30, dp) * (1. - .7 * smoothstep(-.2, .9, lit)); inside += ICE * rim * smoothstep(.35, 1., lit) * .35;
  inside += (hue(lit * .9 + .25) - .5) * smoothstep(.35, .9, e) * smoothstep(-.1, .8, lit) * mix(.20, .26, dp) * smoothstep(3., 9., R);
  inside += vGlow.rgb * mix(.45 + .75 * smoothstep(-.6, .9, lit), .34 + 1.6 * out1 * out1, glass) + lamp * glass * pow(out1, 3.) * .55 + vec3(.80, .92, 1.) * vGlow.w * (.35 + .65 * (1. - e));
  vec2 hp = (w + uLight * .50) * mat2(.86, .5, -.5, .86); float win = mix(exp(-dot(w + uLight * .45, w + uLight * .45) * 14.), smoothstep(.26, .19, abs(hp.x) * 1.25) * smoothstep(.17, .10, abs(hp.y + hp.x * hp.x * .5)), big); inside += win * .92;
  inside += pow(max(dot(N, normalize(vec3(uLight * .8, .55))), 0.), 34.) * .30 * big;
  float k = smoothstep(1. + aa, 1. - aa, l) * fall; o = vec4(clamp(inside, 0., 1.) * k, k) + under * (1. - k);
}`;
