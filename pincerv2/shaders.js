// The shaders behind the picture: a flying field at night, in graphite. The landing spot is the brightest thing in it, and the only colors are
// the three drones' own. scene.js runs these.

// ---------------- light ----------------
// What's left of the day is a pale band low in the sky, and a bit of light from high up. Every shader takes its light from here
const LIGHT = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec3 uE, uR, uU, uF; uniform vec4 uP; // the camera: where, its right, up and forward, and its lens
uniform sampler2D uNoise; uniform float uT;
const vec2 DUSK = vec2(-.819, .573); // where the pale band is
const vec3 KEY = vec3(.384, -.480, .789); // the light from high up
const vec3 PAD = vec3(20., 130., 0.); // the landing spot
const vec3 SKYLIGHT = vec3(.165, .186, .212), DUSKLIGHT = vec3(.30, .32, .345), LAMP = vec3(1., .985, .955);
vec3 air(vec3 d) { // how bright the sky is that way
  float e = max(d.z, 0.), g = .5 + .5 * dot(normalize(d.xy + 1e-5), DUSK), w = g * g * g;
  vec3 low = mix(vec3(.040, .046, .054), vec3(.155, .168, .182), w), high = vec3(.0052, .0064, .0084);
  vec3 c = mix(low, vec3(.017, .0205, .026), smoothstep(0., .20, e)); c = mix(c, high, smoothstep(.10, .62, e));
  return c + vec3(.24, .25, .26) * exp(-e * 26.) * pow(g, 12.);
}
float haze(float z) { return 1. - exp(-pow(z * 4.2e-4, 1.25)); }
vec3 far(vec3 d) { return air(vec3(d.xy, .02)) * .80; } // what things fade into, a long way off
vec3 show(vec3 c) { c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(.4545)); }
float grain(vec2 p) { return (fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5) / 128.; } // breaks up the steps in a dark gradient
vec4 put(vec3 p) { vec3 e = p - uE; float z = dot(e, uF); return vec4(dot(e, uR) * uP.x + z * uP.y, dot(e, uU) * uP.z + z * uP.w, z * 1.0001 - .6, z); }
`;

// ---------------- the sky ----------------
export const SKY = [LIGHT + `layout(location = 0) in vec3 aP; out vec3 vD; void main() { vD = aP; gl_Position = put(uE + aP * 900.); }`,
LIGHT + `in vec3 vD; out vec4 o;
float n(vec2 p) { return texture(uNoise, p).r; }
void main() {
  vec3 d = normalize(vD), s = air(d), low = far(d); float g = .5 + .5 * dot(normalize(d.xy + 1e-5), DUSK);
  // thin cloud in long streaks, a little lighter where the sun went down
  vec2 k = d.xy / (max(d.z, 0.) + .14); float a = n(k * vec2(.050, .021) + .31), b = n(k * vec2(.150, .052) + .7), f = n(k * vec2(.47, .13) + .2);
  float cl = smoothstep(.46, .86, a * .56 + b * .30 + f * .14) * smoothstep(.012, .15, d.z); s = mix(s, mix(vec3(.022, .026, .032), vec3(.118, .126, .136), g * g) * mix(1., .42, smoothstep(.10, .7, d.z)), cl * .62);
  float az = atan(d.y, d.x) * .159155; for (int i = 0; i < 3; i++) { float j = float(i), h = (.0265 - j * .0080) * (.30 + 1.4 * n(vec2(az * (2. + j * 2.), .2 + j * .3))); s = mix(s, mix(low, vec3(.0060, .0072, .0092), (.36 + j * .17) * smoothstep(-.1, .8, d.z / h)), smoothstep(h + .0009, h - .0009, d.z)); } // three rows of hills
  o = vec4(show(s) + grain(gl_FragCoord.xy), 1.);
}`];

// ---------------- the ground ----------------
export const GROUND = [LIGHT + `layout(location = 0) in vec2 aP; out vec2 vP; void main() { vP = uE.xy + aP; gl_Position = put(vec3(vP, 0.)); }`,
LIGHT + `in vec2 vP; uniform sampler2D uNear, uFar; uniform vec4 uMap; uniform vec3 uD[3], uDC[3]; out vec4 o;
float n(vec2 p) { return texture(uNoise, p).r; }
float cover(float edge, float w) { return clamp(.5 - edge / w, 0., 1.); } // how much of a pixel lies inside an edge
void main() {
  vec2 p = vP, q = (p - uMap.xy) / uMap.z, w = (p - uMap.xy) / uMap.w, f = abs(q); vec3 e = vec3(p, 0.) - uE; float t = length(e); vec3 d = e / t;
  vec3 a = mix(texture(uFar, w + .5).rgb, texture(uNear, q + .5).rgb, smoothstep(.498, .47, max(f.x, f.y))); float wet = clamp((a.b - max(a.r, a.g)) * 1.7, 0., 1.), v = max(a.r, a.g); v *= v;
  vec2 j = vec2(p.x * .8 - p.y * .6, p.x * .6 + p.y * .8); float blade = n(vec2(p.x * .99972 + p.y * .0240, p.y * .99972 - p.x * .0240) * vec2(.09, .31)), fine = n(j / 23.), mid = n(p / 173.), big = n(j / 1210.), rise = n((p + DUSK * 2.4) / 173.) - mid, bump = n((j + DUSK * .32) / 23.) - fine;
  v *= (.84 + .32 * blade) * (.90 + .20 * fine) * (.78 + .44 * mid) * (.62 + .76 * big);
  vec3 c = v * (SKYLIGHT + DUSKLIGHT * clamp(.42 + rise * 1.7 + bump * .5, .10, 1.)) * .62;
  vec2 r = p - PAD.xy; float R = length(r), px = max(length(vec2(dFdx(R), dFdy(R))), 1e-4);
  c += v * LAMP * (.62 / (1. + R * R / 150.) + .10 / (1. + R * R / 2600.)); // light spills out of the landing spot
  for (int i = 0; i < 3; i++) { vec3 s = uD[i] - vec3(p, 0.); c += v * uDC[i] * 1.6 / (2. + dot(s, s) * .42); } // and a little out of each drone that's low
  if (R > 24. && R < 420.) { // a ring every 50 m, to judge distances by
    float x = R / 50., m = abs(fract(x - .5) - .5) * 50., w = mod(floor(x + .5), 2.) < .5 ? .40 : .24; c += vec3(.080, .087, .094) * min(1., w / px) * cover(m - w * .5, px) * smoothstep(420., 330., R);
  }
  if (R < 13.) { // the landing spot itself: dark ground, a bright edge and an H
    vec2 h = abs(vec2(r.x * .819 + r.y * .573, r.y * .819 - r.x * .573)); float bar = min(max(abs(h.x - 1.62) - .36, h.y - 2.35), max(h.x - 1.4, h.y - .36)), A = atan(r.y, r.x) * 5.7296, tick = max(abs(fract(A - .5) - .5) / 5.7296 * R - .055, abs(R - 8.35) - .45);
    float in7 = cover(R - 7.02, px); c = mix(c, vec3(.030, .032, .035) * (.9 + .5 * fine) + LAMP * .075 * smoothstep(3.6, 7., R), in7);
    c = mix(c, LAMP * .55, cover(bar, px)); c = mix(c, LAMP * .34, cover(abs(R - 3.75) - .05, px) * min(1., .1 / px)); c = mix(c, LAMP * .50, cover(tick, px) * min(1., .16 / px)); c = mix(c, LAMP * 1.7, cover(abs(R - 7.02) - .15, px));
  }
  for (int i = 0; i < 2; i++) { vec2 b = p - vec2(38., i == 0 ? 120. : 140.); float B = length(b); if (B > 6.) continue; float x = max(length(vec2(dFdx(B), dFdy(B))), 1e-4); c = mix(c, vec3(.034, .036, .040), cover(B - 3.4, x)); c = mix(c, (i == 0 ? vec3(.13, .33, .88) : vec3(.22, .72, .48)) * .42, cover(abs(B - 3.4) - .10, x)); } // where blue and green took off
  if (wet > .01) { vec3 m = reflect(d, normalize(vec3((n(p / 17. + uT * .004) - .5) * .05, (n(p / 13. - uT * .005) - .5) * .05, 1.))); m.z = abs(m.z); c = mix(c, mix(vec3(.004, .005, .007), air(m), .06 + .94 * pow(1. - clamp(-d.z, 0., 1.), 4.)), wet); }
  o = vec4(show(mix(c, far(d), haze(t))) + grain(gl_FragCoord.xy), 1.);
}`];

// ---------------- trees and houses ----------------
export const TREE = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec4 aI; out vec3 vC, vW, vN; out vec2 vQ; out float vZ;
void main() {
  float a = aI.w * 47., h = aI.z, r = h * (.29 + .13 * fract(aI.w * 7.3)); bool wood = aP.z < -2.; vec3 q = wood ? vec3(aP.xy, aP.z + 4.) : aP; q.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xy;
  vec3 p = wood ? vec3(aI.xy + q.xy * h * .022, max(q.z, 0.) * h * .3) : vec3(aI.xy + q.xy * r, h * .56 + q.z * h * .44); vN = wood ? vec3(q.xy, 0.) : normalize(vec3(q.xy, q.z * r / (h * .44)));
  vC = wood ? vec3(.020) : vec3(mix(.040, .066, fract(aI.w * 13.7))); vZ = wood ? 9. : q.z; vW = p; vQ = vec2(aP.x - aP.y * .7 + aP.z * .5, aP.z - aP.x * .4 + aP.y * .6) + aI.w * 9.; gl_Position = put(p);
}`, LIGHT + `in vec3 vC, vW, vN; in vec2 vQ; in float vZ; uniform float uCut; out vec4 o;
void main() {
  vec3 n = normalize(vN), c = vC, e = vW - uE; float z = length(e), k = 1.; vec3 d = e / z;
  if (vZ < 2.) {
    float a = texture(uNoise, vQ * .33).r, b = texture(uNoise, vQ * 1.31 + .4).r, m = a * .55 + b * .45, s = abs(dot(n, d)) - .74 * m; k = clamp(s / max(fwidth(s), 1e-4) + .5, 0., 1.); // ragged at the edge. The edge fades within a pixel, so it doesn't crawl
    if (k < uCut) discard;
    n = normalize(n + vec3(a - .5, b - .5, m - .5) * 1.5); c *= (SKYLIGHT * (.20 + 1.0 * smoothstep(-.6, 1., n.z)) + DUSKLIGHT * max(dot(n, normalize(vec3(DUSK, .2))), 0.) * 1.1) * smoothstep(-1.5, .5, vZ) * (.35 + 1.4 * b);
  } else c *= SKYLIGHT;
  o = vec4(show(mix(c, far(d), haze(z))), k);
}`];
export const HOUSE = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec4 aI; layout(location = 3) in vec4 aJ; out vec3 vC, vW, vL; flat out vec4 vK; out float vS;
void main() {
  float c = cos(aI.z), s = sin(aI.z); mat2 m = mat2(c, s, -s, c); vec3 q = vec3(aP.x * aJ.y, aP.y * aJ.x, min(aP.z, 1.) * aJ.z + max(aP.z - 1., 0.) * aJ.x * .46), n = normalize(vec3(m * aN.xy, aN.z)), p = vec3(aI.xy + m * q.xy, q.z);
  bool roof = aN.z > .1; float k = roof ? mix(.055, .095, fract(aI.w * 5.1)) : mix(.20, .13, step(.6, fract(aI.w * 3.7)));
  vC = k * (SKYLIGHT * (.45 + .55 * n.z) + DUSKLIGHT * max(dot(n, normalize(vec3(DUSK, .14))), 0.) * 1.1); vW = p; vL = vec3(abs(aN.x) > .5 ? q.y + aJ.x * .5 : q.x + aJ.y * .5, q.z, abs(aN.x) > .5 ? aJ.x : aJ.y); vK = vec4(aI.w, aJ.w, aJ.z, sign(aN.x + aN.y)); vS = roof ? 0. : 1.; gl_Position = put(p);
}`, LIGHT + `in vec3 vC, vW, vL; flat in vec4 vK; in float vS; out vec4 o;
void main() {
  vec3 e = vW - uE; float z = length(e); vec3 d = e / z, c = mix(vC, far(d), haze(z));
  if (vS > .5) { float w = vK.z < 3. ? 1.5 : 2.9, n = max(1., floor(vL.z / w)), x = vL.x / vL.z * n, f = vK.z < 3. ? vL.y / 2.2 : vL.y / 2.7; vec2 i = floor(vec2(x, f)), q = fract(vec2(x, f)); float on = step(fract(sin(dot(i + vK.x * 91. + vK.w * 7., vec2(41.3, 17.9))) * 9731.7), vK.y * .40), a = step(.27, q.x) * step(q.x, .73) * step(.36, q.y) * step(q.y, .80) * step(i.y, 1.) * step(vL.y, vK.z);
    c = mix(c, mix(vec3(.008, .009, .011), vec3(.62, .59, .53), on) * exp(-z / 4200.), a); }
  o = vec4(show(c), 1.);
}`];

// ---------------- drones ----------------
// What each part is made of: 0 carbon, 1 the shell, 2 a strip of light, 3 the camera's lens, 4 metal, 5 and 6 the parachute, 7 metal in the drone's color, 8 rubber, 9 the guards
export const CRAFT = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec2 aM; uniform mat3 uM; uniform vec3 uO; uniform float uS; out vec3 vN, vW, vP; flat out float vM; out float vA;
void main() { vec3 p = uO + uM * aP * uS; vN = uM * aN; vW = p; vP = aP; vM = aM.x; vA = aM.y; gl_Position = put(p); }`,
LIGHT + `in vec3 vN, vW, vP; flat in float vM; in float vA; uniform vec3 uC; uniform float uL, uWho; out vec4 o;
// a photo studio around it: a big soft light above, a long one low on the side where the sun went, and the sky
vec3 studio(vec3 r, float rough) {
  float s = .05 + rough * .8; vec3 c = mix(vec3(.010, .011, .012), vec3(.042, .048, .056), smoothstep(-.25 - s, .35 + s, r.z));
  c += vec3(.98, 1., 1.02) * 1.55 * smoothstep(.80 - s * .55, .90 + s * .10, dot(r, KEY)) / (1. + rough * 3.2);
  float side = dot(normalize(r.xy + 1e-4), DUSK); c += vec3(.40, .42, .45) * smoothstep(-.1 - s, .7 + s, side) * exp(-pow((r.z - .10) / (.13 + s * .55), 2.)) * 1.7 / (1. + rough * 1.6);
  return c;
}
void main() {
  vec3 e = vW - uE; float z = length(e); vec3 v = -e / z, n = normalize(gl_FrontFacing ? vN : -vN), k = vec3(.030, .032, .035); float metal = 0., rough = .34, coat = 1., glow = 0.;
  if (vM < .5) { // carbon: a twill weave, as long as it's big enough on screen to be seen
    vec2 q = vec2(vP.x + vP.y, vP.x - vP.y) * 290.; vec2 i = floor(q); float over = step(mod(i.x + i.y, 4.), 1.5), px = length(fwidth(q)), fade = smoothstep(.9, .25, px); vec2 b = fract(q) - .5; k *= 1. + fade * (over * 1.15 - .5 + (.25 - dot(b, b)) * .8); rough = mix(.36, mix(.30, .46, over), fade);
  } else if (vM < 1.5) { // the shell. A has one band around it, B two
    float x = vP.x + .004, band = uWho < .5 ? abs(x) - .0075 : uWho < 1.5 ? abs(abs(x) - .0105) - .0058 : 9., w = fwidth(x); k = uWho < 1.5 ? vec3(.36, .375, .395) : mix(vec3(.050, .052, .056), uC, .52); float on = clamp(.5 - band / max(w, 1e-5), 0., 1.); k = mix(k, uC * .82, on); glow = on * .22; rough = .30;
  } else if (vM < 2.5) { k = uC * .10; vec2 a = vP.xy - sign(vP.xy) * .097; float gap = uWho > .5 && uWho < 1.5 ? step(.16, abs(fract(atan(a.y, a.x) * .4774 + .25) - .5)) : 1.; glow = gap; rough = .4; } // B's rings of light have gaps in them
  else if (vM < 3.5) { k = vec3(.004); rough = .06; coat = 2.6; }
  else if (vM < 4.5) { k = vec3(.42, .43, .45); metal = 1.; rough = .27; }
  else if (vM < 6.5) { k = vM < 5.5 ? vec3(.62, .63, .64) : vec3(.085, .088, .094); rough = .95; coat = .25; }
  else if (vM < 7.5) { k = uC; metal = 1.; rough = .24; glow = .05; }
  else if (vM < 8.5) { k = vec3(.012); rough = .8; coat = .4; }
  else { k = vec3(.022, .0235, .0255); rough = .42; coat = 1.4; }
  vec3 dn = fwidth(n); rough = sqrt(min(1., rough * rough + min(.16, dot(dn, dn) * .30))); // a sharp edge this small would flicker
  float nv = clamp(dot(n, v), 1e-3, 1.); vec3 f0 = mix(vec3(.04) * coat, k, metal), F = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.), r = reflect(-v, n);
  vec3 lamp = PAD + vec3(0., 0., .5) - vW; float l = dot(lamp, lamp); lamp /= sqrt(l); vec3 below = LAMP * 26. / (30. + l);
  vec3 light = mix(vec3(.030, .032, .036), SKYLIGHT * 1.5, n.z * .5 + .5) + vec3(1.02, 1.04, 1.06) * max(dot(n, KEY), 0.) + DUSKLIGHT * 1.0 * max(dot(n, normalize(vec3(DUSK, .16))), 0.) + below * max(dot(n, lamp), 0.);
  vec3 c = k * (1. - metal) * light * vA + (studio(r, rough) + below * pow(max(dot(r, lamp), 0.), 24.) * .5) * F * mix(.35, 1., vA);
  if (vM < 1.5 || vM > 3.5) c += uC * uL * .055 * smoothstep(.35, -.6, n.z) * vA; // its own light, on its own underside
  c += uC * glow * uL * mix(.95, 1.25, vM > 1.5 ? pow(nv, 1.5) : 0.); o = vec4(show(mix(c, far(-v), haze(z))), 1.);
}`];
// A spinning prop is a blur: a pale disc, three darker arms that wander round, and a glint where the blades catch the light. Switched off, you see the blades
export const PROP = [LIGHT + `layout(location = 0) in vec2 aQ; layout(location = 1) in vec3 aO; uniform mat3 uM; uniform vec3 uO; uniform float uS; out vec2 vQ; out vec3 vW; flat out float vD; flat out vec3 vN;
void main() { vQ = aQ; vD = aO.z; vec3 p = uO + uM * vec3(aO.xy * .097 + aQ * .078, .0150) * uS; vW = p; vN = uM * vec3(0., 0., 1.); gl_Position = put(p); }`,
LIGHT + `in vec2 vQ; in vec3 vW; flat in float vD; flat in vec3 vN; uniform mat3 uM; uniform vec3 uC; uniform float uL; out vec4 o;
void main() {
  float r = length(vQ), w = fwidth(r); if (r > 1.) discard; vec2 q = vQ / max(r, 1e-3); float a = atan(vQ.y, vQ.x) * vD, edge = smoothstep(1., 1. - 2. * w - .01, r), root = smoothstep(.10, .24, r);
  if (uL < .5) { float s = abs(fract((a + r * .5) * .47746) - .5) * 2.0944 * r, b = (.13 * smoothstep(1., .55, r) + .05) * root; float k = clamp((b - s) / max(w, 1e-4) + .5, 0., 1.) * edge; o = vec4(show(vec3(.05, .052, .056)) * k, k); return; }
  float u = fract((a - uT * 21.) * .47746), arm = pow(1. - u, 2.2) * smoothstep(0., .10, u); // sharp in front, fading behind
  vec3 v = normalize(uE - vW), h = normalize(v + KEY), t = uM * vec3(-q.y, q.x, 0.); float along = dot(t, h), glint = pow(max(0., 1. - along * along), 28.) * abs(dot(vN, h)); // the blades are thin and long, so they shine across, not along
  float body = (.050 + .27 * arm) * root * mix(1., .55, r), tip = smoothstep(.925 - w, .955, r) * .20; float k = (body + tip) * edge; vec3 c = mix(vec3(.30, .32, .34), uC, tip / (body + tip) * .75) + glint * vec3(.95) * smoothstep(.15, .5, r);
  o = vec4(show(c) * k, k * .85) + vec4(vec3(.16) * glint * root * edge, 0.);
}`];

// ---------------- what the page adds on top ----------------
// how far red could still get (the first Pincer's way of looking at it): a thin skin with a line every 10 m of height
export const SKIN = [LIGHT + `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec3 aB; layout(location = 3) in vec3 aC; out vec3 vW, vN, vB, vC; void main() { vW = aP; vN = aN; vB = aB; vC = aC; gl_Position = put(aP); }`,
LIGHT + `in vec3 vW, vN, vB, vC; uniform mat3 uQ; uniform float uA, uSide; out vec4 o;
void main() {
  vec3 v = normalize(uE - vW), n = normalize(vN); float f = abs(dot(v, n)), rim = pow(1. - f, 3.), open = smoothstep(.35, .75, vC.z / (vC.x + vC.y + vC.z + 1e-4)); vec3 w = vC * vC * vC, c = uQ * (w / (w.x + w.y + w.z + 1e-4));
  vec3 g = vB / fwidth(vB); float wire = 1. - smoothstep(.2, 1.2, min(g.x, min(g.y, g.z))), lv = vW.z / 10., cut = abs(fract(lv - .5) - .5) / fwidth(lv), level = 1. - smoothstep(.2, 1.2, cut);
  float a = (.045 + .55 * rim + .16 * open) * uSide + wire * (.055 + .16 * open) * uSide + level * .16;
  c = mix(c, vec3(1.), .06 + .30 * rim); o = vec4(c, .62) * a * uA;
}`];
// Lines of any width, with an edge that's exactly one pixel soft. The points of all of them sit in one buffer, and each piece looks at four in a row to get its corners right
export const LINE = [LIGHT + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; layout(location = 3) in vec4 a3; layout(location = 4) in vec4 c1; layout(location = 5) in vec4 c2; uniform vec2 uV; uniform float uK; out vec4 vC; out vec2 vQ;
void main() {
  vec2 s = vec2(float(gl_VertexID & 1) * 2. - 1., float(gl_VertexID >> 1)); vC = vec4(0); vQ = vec2(0); gl_Position = vec4(2, 2, 2, 1); if (a1.w < 0. || a2.w < 0. || a1.xyz == a2.xyz) return;
  vec3 A = a1.xyz, B = a2.xyz; float za = dot(A - uE, uF), zb = dot(B - uE, uF), n = .5; if (za < n && zb < n) return; if (za < n) A = mix(B, A, (zb - n) / (zb - za)); if (zb < n) B = mix(a1.xyz, B, (za - n) / (za - zb));
  vec4 p = put(A), q = put(B); vec2 P = p.xy / p.w * uV, Q = q.xy / q.w * uV, d = Q - P; float l = length(d); d = l > 1e-3 ? d / l : vec2(1, 0); vec2 m = vec2(-d.y, d.x), k = m; float w = mix(a1.w, a2.w, s.y) * uK * .5, g = w + 1.5 + 2.2 * uK;
  vec4 e = s.y < .5 ? a0 : a3; if (e.w >= 0. && dot(e.xyz - uE, uF) > n) { vec4 t = put(e.xyz); vec2 T = t.xy / t.w * uV, f = s.y < .5 ? P - T : T - Q; float j = length(f); if (j > .5) { f /= j; vec2 u = vec2(-f.y, f.x) + m; float h = dot(u, u); if (h > .5) { u = normalize(u); k = u / max(.45, dot(u, m)); } } }
  vec4 b = s.y < .5 ? p : q; b.xy += k * s.x * g / uV * b.w; gl_Position = b; vC = mix(c1, c2, s.y); vQ = vec2(s.x * g, w); if (vC.a < 0.) { vec3 e = A - uE; float z = length(e); vC.rgb = show(mix(vC.rgb, far(e / z), haze(z))); }
}`, LIGHT + `in vec4 vC; in vec2 vQ; uniform float uK; out vec4 o; void main() { float x = abs(vQ.x), a = clamp(vQ.y + .5 - x, 0., 1.) * min(1., vQ.y * 2.), s = vQ.y + 1.1 * uK, g = exp(-x * x / (s * s)) * .16; o = vC.a < 0. ? vec4(vC.rgb, 1.) * a * -vC.a : vec4(vC.rgb * (a + g), a * .9) * vC.a; }`];
// Lights and marks. aC.a: up to 1 it's a light (0 a point, 1 only a glow). 2 is a dot, 3 a square and 4 an open diamond, and then aP.w is how many pixels from the middle to the edge
export const GLOW = [LIGHT + `layout(location = 0) in vec4 aP; layout(location = 1) in vec4 aC; uniform vec2 uV; uniform float uK; out vec2 vQ; out vec4 vC; flat out float vR;
void main() { vec2 s = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; vC = aC; vec4 p = put(aP.xyz); float z = p.w, r = aC.a > 1.5 ? aP.w * uK + 1. : max(abs(aP.w) * uP.x * uV.x / max(z, .1), (aP.w < 0. ? 0. : 1.4) * uK); vR = r; vQ = aC.a > 1.5 ? s * r : s; if (aC.a < 1.5) vC.rgb *= (1. - haze(z) * .7); p.xy += s * r / uV * z; p.z -= .02 * z; gl_Position = z < .5 ? vec4(2, 2, 2, 1) : p; }`,
LIGHT + `in vec2 vQ; in vec4 vC; flat in float vR; uniform float uK; out vec4 o; void main() {
  if (vC.a > 1.5) { float R = vR - 1., s = vC.a < 2.5 ? length(vQ) - R : vC.a < 3.5 ? max(abs(vQ.x), abs(vQ.y)) - R * .86 : abs((abs(vQ.x) + abs(vQ.y)) * .7071 - R * .80) - .75 * uK, a = clamp(.5 - s, 0., 1.), m = max(vC.r, max(vC.g, vC.b)); if (a < .01) discard; o = vec4(vC.rgb, min(1., m * 1.4)) * a; return; }
  float r = dot(vQ, vQ); if (r > 1.) discard; float k = 1. - r; o = vec4(vC.rgb * (k * k * k * vC.a + pow(k, 24.) * (1. - vC.a) * 1.5), 0.); }`];
// the light standing up from the edge of the landing spot, brightest at the ground
export const WALL = [LIGHT + `layout(location = 0) in vec3 aP; uniform float uH; out float vH; out vec3 vW; void main() { vH = aP.z; vW = PAD + vec3(aP.xy * 7.02, aP.z * uH); gl_Position = put(vW); }`,
LIGHT + `in float vH; in vec3 vW; uniform float uA; out vec4 o; void main() { vec3 e = vW - uE; float z = length(e), f = abs(dot(e.xy / max(length(e.xy), 1e-3), normalize(vW.xy - PAD.xy))), h = 1. - vH; o = vec4(LAMP * (h * h * h * .10 + pow(h, 12.) * .20) * smoothstep(0., .55, f) * uA * smoothstep(1., 9., z), 0.); }`];
