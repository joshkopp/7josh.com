import { HEAD, LIGHT } from './light.js?v=7';
const FULL = HEAD + `in vec2 a; out vec2 uv; void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

/* ---------- the wall behind everything. It's soft all over, so it's drawn small. y runs down in this one, like on the page ---------- */
export const WALL_V = FULL;
export const WALL_F = HEAD + LIGHT + `in vec2 uv; out vec4 o; uniform vec4 uGlow, uSoftAtA, uSoftAtB, uBoxes[4], uBalls[6]; uniform vec3 uGlowC; uniform sampler2D uSoftA, uSoftB; uniform vec2 uThere; uniform float uFlash, uUp, uTable;
// uGlow: a pool of light: x, y, size, how bright   uSoft: where the letters are, blurred   uThere: how much of each is there   uBoxes: slabs, middle and half size   uBalls: marbles, place and size   uTable: what they lie on
vec2 soft(sampler2D t, vec4 at, vec2 p){ vec2 u = (p - at.xy) / at.zw; return texture(t, u).rg * step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); }
void main(){ vec2 px = uv * uSize - vec2(0., uPad), p = (px - uView.xy * .5 + vec2(0., uUp)) / max(min(uView.y, uView.x * 1.75), 1.) * vec2(1, -1), g = p - vec2(.02 + uLean.x * .05, -.035 + uLean.y * .04); float t = uView.w, R = min(uView.x, uView.y);
  float band = exp(-pow(abs(g.y + g.x * .10 + .012 * sin(p.x * 3. + t * .23)) * 6.4, 1.3)) * exp(-g.x * g.x * 3.6); vec3 c = vec3(.011, .014, .020) + vec3(.142, .178, .203) * band * (.94 + .06 * sin(t * .4)) + vec3(.034, .045, .055) * exp(-dot(g, g) * 4.6);
  float a = (p.x * .52 - p.y * .85 + .19 + uLean.x * .06 + .02 * sin(t * .17)) / .14; if (a > 0. && a < 1.) c += spectrum(a) * sin(a * 3.1416) * .062 * smoothstep(.8, 0., length(p - vec2(.22, -.1)));      // light that has been through a prism
  // glass throws a shadow, and next to it the light it has gathered
  vec2 off = vec2(.022, .034) * R; float sh = soft(uSoftA, uSoftAtA, px - off).r * uThere.x + soft(uSoftB, uSoftAtB, px - off).r * uThere.y, ca = soft(uSoftA, uSoftAtA, px - off * 1.9).g * uThere.x + soft(uSoftB, uSoftAtB, px - off * 1.9).g * uThere.y;
  for (int i = 0; i < 4; i++) { vec4 B = uBoxes[i]; if (B.z <= 0.) continue; vec2 q = abs(px - B.xy - off * 1.2) - B.zw + 26.; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 26.; sh += 1. - smoothstep(-.02 * R, .075 * R, d); ca += .5 * exp(-abs(d - .045 * R) / (.02 * R)) * step(B.y, px.y); }
  c = c * (1. - .62 * min(sh, 1.)) + (vec3(.115, .147, .168) * band + vec3(.014, .019, .024)) * ca * .6;
  for (int i = 0; i < 6; i++) { vec4 B = uBalls[i]; if (B.w <= 0.) continue; float up = max(uTable - B.y - B.z, 0.) / B.z, f = B.w / (1. + up * 1.6); vec2 q = (px - vec2(B.x, uTable)) / B.z; if (abs(q.x) > 3.) continue; q.y /= .26 + .1 * up; c *= 1. - .80 * exp(-dot(q, q) * 1.5) * f; vec2 k = (px - vec2(B.x + .34 * B.z * (1. + up), uTable + .10 * B.z)) / B.z; k.y /= .15; c += vec3(.50, .60, .66) * exp(-dot(k, k) * 2.6) * f * uLit; }
  c *= .25 + .75 * uLit; vec2 q = (px - uGlow.xy) / uGlow.z; c += uGlowC * exp(-dot(q, q)) * uGlow.w + vec3(.70, .82, .90) * uFlash; o = vec4(c, 1.); }`;
/* big words that lie flat on the wall. The marbles bend them */
const WORDS = `uniform sampler2D uWords; uniform vec4 uWordsAt; uniform float uSay;
vec3 behind(vec2 p){ vec2 u = (p - uWordsAt.xy) / uWordsAt.zw; float t = uSay > 0. && u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1. ? texture(uWords, u).a * uSay : 0.; return mix(wall(p), vec3(.60, .715, .785) * (.62 + .5 * exp(-pow((p.y - uView.y * .5) / uView.y * 2.4, 2.))), t); }
`;
export const BACK_F = HEAD + LIGHT + WORDS + `in vec2 uv; out vec4 o; void main(){ o = vec4(behind(vec2(uv.x, 1. - uv.y) * uSize - vec2(0., uPad)) * .5, 1.); }`;

/* ---------- a word made of glass, drawn once: which way the surface leans, how far in from the edge, how thick ---------- */
export const MAP_V = HEAD + `in vec2 a; uniform vec4 uAt, uUv, uIn; out vec2 vP, vU; void main(){ vec2 q = a * .5 + .5; vP = uAt.xy + q * uAt.zw; vU = uUv.xy + q * uUv.zw; gl_Position = vec4((vP - uIn.xy) / uIn.zw * 2. - 1., 0., 1.); }`;
export const MAP_F = HEAD + `in vec2 vP, vU; uniform vec4 uBox; uniform int uKind; uniform sampler2D uSheet; out vec4 o;
void main(){ vec2 n; float d, r;
  if (uKind == 0) { vec3 t = texture(uSheet, vU).rgb; n = (t.rg - .5) * 2.; d = (t.b - .5) * 2. * uBox.x; r = uBox.y; }                              // a letter
  else { n = (vP - uBox.xy) / uBox.z; float l = length(n); d = (1. - l) * uBox.z; if (l > .999) n *= .999 / l; r = uBox.z; }                            // a marble
  if (d < -6.) discard; gl_FragDepth = clamp(.5 - d / 4000., 0., 1.); o = vec4(n, d, r); }`;
export const SOFT_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uStep; uniform vec4 uCrop; uniform float uFirst;
vec2 at(vec2 u){ if (uFirst < .5) return texture(uT, u).rg; u = (u - uCrop.xy) / uCrop.zw; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec2(0.); return vec2(smoothstep(-1., 1., texture(uT, u).z)); }
void main(){ vec2 s = vec2(0.); float w = 0., v = 0.; for (int i = -9; i <= 9; i++) { float f = float(i), g = exp(-f * f / 26.), h = exp(-f * f / 7.); vec2 t = at(uv + uStep * f); s += t * vec2(g, h); w += g; v += h; } o = vec4(s / vec2(w, v), 0., 1.); }`;

/* ---------- a word in one piece ----------
   It starts as flat glass with a sharp edge. Where the heat has been it has pulled itself round, the way molten glass does, and cooled down again */
export const LETTER_V = HEAD + LIGHT + `in vec2 a; uniform vec4 uAt; out vec2 vP, vU; void main(){ vU = a * .5 + .5; vP = uAt.xy + vU * uAt.zw - vec2(0., uCam); gl_Position = place(vec3(vP, 0.)); }`;
export const LETTER_F = HEAD + LIGHT + `in vec2 vP, vU; out vec4 o; uniform sampler2D uMap; uniform float uDpr, uMould; uniform vec4 uAt, uMelt; uniform vec3 uSweep;
// uMelt: how far the heat has got, over how many px it does its work, 0 it goes to the right or 1 up   uMould: how much of just the outline shows   uSweep: a line of light running across: where, how wide, how bright
void main(){ vec4 m = texture(uMap, vU); if (m.z < -2.5) discard; vec2 q = vU * uAt.zw; float w = (uMelt.x - (uMelt.z < .5 ? q.x + .16 * q.y : uAt.w - q.y)) / uMelt.y, on = smoothstep(0., .24, w), run = smoothstep(0., .95, w), hot = smoothstep(-.10, .22, w) * (1. - smoothstep(.25, 2.2, w));
  float s0 = length(m.xy), u = clamp(1. - m.z / 4., 0., 1.), s = mix(pow(u, 1.6) * .96, s0, run); vec2 e = m.xy / max(s0, 1e-4), n = e * s + .13 * hot * run * vec2(sin(q.y * .055 + uView.w * 5. + q.x * .02), cos(q.x * .05 - uView.w * 4.)); float l = length(n); n *= min(l, .998) / max(l, 1e-4); vec3 N = vec3(n, sqrt(max(0., 1. - dot(n, n))));
  vec3 c = glass(N, vP, mix(3., m.w, run)); c += vec3(.62, .73, .80) * sheen(vP, vec3(0., 0., 1.)) * .11 * (1. - run) * uLit; { float under = .5 + .5 * dot(N, normalize(vec3(.25, .75, .35))), swirl = .5 + .5 * sin(q.x * .035 + q.y * .06 + 2.6 * sin(q.y * .03 + uView.w * 1.7) + uView.w * 2.); c = mix(c, c * vec3(1.1, .75, .55), hot); c += ember(hot * (.80 + .22 * under + .12 * swirl)) * mix(.55, (.16 + .62 * under * under + .30 * s * s + .10 * swirl), run) + vec3(1.5, 1.05, .62) * exp(-abs(w - .10) * 16.) * .55; }
  float k = (vP.x + vP.y * .35) / uView.x - uSweep.x; c += (vec3(.88, .95, 1.) + spectrum(clamp(k / uSweep.y * .5 + .5, 0., 1.)) * .4) * exp(-k * k / (uSweep.y * uSweep.y)) * uSweep.z * (.35 + 1.6 * dot(N.xy, N.xy));
  float a = smoothstep(-.6, .6, m.z * uDpr) * on, line = (1. - smoothstep(.35, 1.5, abs(m.z))) * uMould, A = max(a, line); if (A < .004) discard; o = vec4(mix(vec3(.66, .78, .85) * .62, c, a / A) * .5, A); }`;

const PICK = `vec2 pick(vec2 a, vec2 b, vec2 c, int i){ return i == 0 ? a : i == 1 ? b : c; }
vec3 tall(vec2 a, vec2 b, vec2 c, float twice, int i){ return i == 0 ? vec3(twice / max(length(c - b), .01), 0., 0.) : i == 1 ? vec3(0., twice / max(length(c - a), .01), 0.) : vec3(0., 0., twice / max(length(b - a), .01)); }
vec4 spin(vec2 ax, float t){ return vec4(ax * sin(t * .5), 0., cos(t * .5)); }
`;      // one corner out of three, how far it is from the side across from it, and a turn around an axis in the screen
const CHIP = `
// a loose piece: flat, see-through, bright at its edges, and now and then it catches a lamp
vec3 chip(vec3 N, vec3 E, vec3 P, float luck){ float dm = min(E.x, min(E.y, E.z)); vec2 g = vec2(dFdx(dm), -dFdy(dm)); g = -g / max(length(g), 1e-4); float bevel = smoothstep(clamp(min(uView.x, uView.y) * .0034, 1.9, 3.2), .2, dm); vec3 V = normalize(vec3(uView.xy * .5, uView.z) - P); if (dot(N, V) < 0.) N = -N; vec3 Nb = normalize(N + vec3(g, .1) * bevel * 1.1);
  vec3 R = reflect(-V, Nb); float F = .06 + .94 * graze(dot(Nb, V)); vec3 c = wall(P.xy - N.xy * 60.) * vec3(.86, .94, .98) + vec3(.013, .018, .023); c += min(sky(R, .5) * F * 1.25, vec3(1.5)); c += sky(vec3(-Nb.xy * .9, -.45), 1.) * bevel * .60 + spectrum(fract(luck * 3. + dm * .3)) * bevel * .04; return c; }
`;
/* ---------- the same glass in pieces, falling out of one word and into the next ----------
   A: the three corners where a piece comes from   B: where it ends up   aWhen: when it lets go, and when it lands. In between there's only gravity */
export const BITS_V = HEAD + LIGHT + `in vec4 a0; in vec2 a1; in vec4 b0; in vec2 b1; in vec4 aLuck; in vec2 aWhen; uniform float uQ, uFused, uSplit; uniform vec4 uTap[6];
out vec3 vP, vE; out vec2 vL; flat out vec4 vQ, vK;
` + PICK + `void main(){
  vec2 cA = (a0.xy + a0.zw + a1) / 3., cB = (b0.xy + b0.zw + b1) / 3.; int i = gl_VertexID; vec2 Ai = pick(a0.xy, a0.zw, a1, i), Bi = pick(b0.xy, b0.zw, b1, i); float u = clamp((uQ - aWhen.x) / (aWhen.y - aWhen.x), 0., 1.), w = step(.5, u), mid = sin(3.14159 * u), R = min(uView.x, uView.y), s = uQ - aWhen.y;
  vec2 c = vec2(mix(cA.x, cB.x, u * u * (3. - 2. * u)), mix(cA.y, cB.y, u * u)), L = w < .5 ? Ai - cA : Bi - cB, ax = vec2(cos(aLuck.y * 6.2832), sin(aLuck.y * 6.2832)); c.x += (aLuck.x - .5) * R * .20 * mid; float z = mid * R * (.03 + .60 * aLuck.w * aLuck.w), loose = smoothstep(aWhen.x - .13, aWhen.x - .02, uQ), hot = 0.;
  c += (aLuck.zw - .5) * loose * 2.4 * (1. - u); vec4 q = spin(ax, 3.14159 * (1. + 2. * floor(aLuck.z * 3.99)) * (u - w) + (aLuck.w - .5) * .30 * loose * step(u, 0.));
  if (s > 0.) { float k = exp(-s * 7.); c.y -= abs(sin(s * 19.)) * k * R * .024 * aLuck.x; q = mul(spin(ax, (aLuck.w - .5) * (1.6 * k * cos(s * 31.) + .55) * (1. - uFused)), q); loose = 1. - uFused; }
  // a tap cracks it open around your finger. Then it closes again, glowing
  vec2 home = w < .5 ? cA : cB; for (int k = 0; k < 6; k++) { vec4 T = uTap[k]; if (T.w <= 0.) continue; vec2 d = home - T.xy; float r = length(d), rr = R * (.07 + .11 * T.w), f = exp(-r * r / (rr * rr)) * T.w, tau = T.z - r / (R * 6.); if (tau <= 0. || f < .01) continue; float open = (1. - exp(-tau * 40.)) * exp(-tau * tau * 9.), m = f * open; c += d / max(r, 1.) * m * R * .030 * (.4 + aLuck.z); z += m * R * .10 * aLuck.w; q = mul(spin(ax, m * (aLuck.x - .5) * 2.2), q); loose = max(loose, min(1., m * 5.)); hot = max(hot, min(1., f * 1.5) * smoothstep(.10, .30, tau) * exp(-max(tau - .30, 0.) * 3.4)); }
  vec2 P0 = w < .5 ? a0.xy : b0.xy, P1 = w < .5 ? a0.zw : b0.zw, P2 = w < .5 ? a1 : b1; float twice = abs((P1.x - P0.x) * (P2.y - P0.y) - (P1.y - P0.y) * (P2.x - P0.x)), grow = 1. + mid * clamp(uSplit / sqrt(max(twice * .5, .5)) - 1., 0., .9); L *= grow; vE = tall(P0, P1, P2, twice * grow, i);
  vP = vec3(c.x, c.y - uCam, z) + turn(q, vec3(L, 0.)); vL = w < .5 ? Ai : Bi; vQ = q; vK = vec4(loose, w, aLuck.y, hot); gl_Position = place(vP); }`;       // vK: how loose, which of the two words, luck, how hot
export const BITS_F = HEAD + LIGHT + CHIP + `in vec3 vP, vE; in vec2 vL; flat in vec4 vQ, vK; out vec4 o; uniform sampler2D uMapA, uMapB; uniform vec4 uAtA, uAtB; uniform float uDpr;
void main(){ vec4 m = vK.y < .5 ? texture(uMapA, (vL - uAtA.xy) / uAtA.zw) : texture(uMapB, (vL - uAtB.xy) / uAtB.zw); float a = smoothstep(-.6, .6, m.z * uDpr); if (a <= 0.) discard; vec3 N = vec3(m.xy, sqrt(max(0., 1. - dot(m.xy, m.xy)))), M = turn(vQ, N), c = vec3(0.); if (M.z < 0.) M = -M;
  if (vK.x < .995) c = glass(M, vP.xy, m.w); if (vK.x > .005) c = mix(c, chip(turn(vQ, normalize(vec3(m.xy * .35, 1.))), vE, vP, vK.z), vK.x); if (vK.w > .01) { float dm = min(vE.x, min(vE.y, vE.z)); c += ember(vK.w) * (.16 + 1.1 * exp(-dm / 1.4)); } o = vec4(c * .5, a); }`;

/* crumbs: little loose triangles that fly wherever they're told to */
export const CRUMB_V = HEAD + LIGHT + PICK + `in vec4 aC, aQ, aS; out vec3 vP, vE; flat out vec4 vQ, vK; void main(){ int i = gl_VertexID; vec2 A = vec2(-aS.x, aS.y) * .6, B = vec2(aS.x, aS.y * .5) * .6, C = vec2(aS.z, -aS.x) * .7, L = pick(A, B, C, i); float twice = abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)); vE = tall(A, B, C, twice, i); vP = vec3(aC.x, aC.y - uCam, aC.z) + turn(aQ, vec3(L, 0.)); vQ = aQ; vK = vec4(aC.w, 0., aS.w, 0.); gl_Position = place(vP); }`;
export const CRUMB_F = HEAD + LIGHT + CHIP + `in vec3 vP, vE; flat in vec4 vQ, vK; out vec4 o; void main(){ o = vec4(chip(turn(vQ, vec3(0., 0., 1.)), vE, vP, vK.z) * .5, vK.x); }`;

/* ---------- a slab: thick flat glass with a round edge ---------- */
export const SLAB_V = HEAD + LIGHT + `in vec2 a; uniform vec4 uBox; uniform vec2 uTilt; out vec2 vB, vP; void main(){ vB = a * (uBox.zw + 4.); float cx = cos(uTilt.x), sx = sin(uTilt.x), cy = cos(uTilt.y), sy = sin(uTilt.y); vec3 q = vec3(vB.x * cy, vB.y, -vB.x * sy); q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx); vec2 c = uBox.xy - vec2(0., uCam); gl_Position = seen(c, q, 1400.); vP = c + q.xy; }`;      // uBox: middle and half size   uTilt: the same two angles its text gets from CSS
export const SLAB_F = HEAD + LIGHT + `in vec2 vB, vP; out vec4 o; uniform vec4 uBox, uBody; uniform vec3 uShape, uSweep; uniform vec2 uTilt; uniform vec4 uTouch; uniform float uDpr;      // uShape: corner, bevel   uBody: haze, its colour   uTouch: a ring of light where you touched it: x, y, how long ago, how hard
void main(){ vec2 q = abs(vB) - uBox.zw + uShape.x; float d = uShape.x - length(max(q, 0.)) - min(max(q.x, q.y), 0.), a = smoothstep(-.6, .6, d * uDpr); if (a <= 0.) discard; vec2 g = sign(vB) * (q.x > 0. && q.y > 0. ? normalize(q) : q.x > q.y ? vec2(1, 0) : vec2(0, 1)), n = g * min(pow(clamp(1. - d / uShape.y, 0., 1.), 1.7), .998); n += vec2(sin(uTilt.y), sin(uTilt.x)) * .8;
  float l = length(n); n *= min(l, .998) / max(l, 1e-4); vec3 N = vec3(n, sqrt(max(0., 1. - dot(n, n)))), c = glass(N, vP, uShape.y * .55); float flat_ = 1. - smoothstep(0., .25, length(n)); c = mix(c, c * .72 + uBody.yzw * (1.25 - .5 * vP.y / uView.y), uBody.x * flat_); c += vec3(.62, .73, .80) * sheen(vP, vec3(n * .35, 1.)) * .060 * flat_ * uLit;
  if (uTouch.w > 0.) { float r = length(vB + uBox.xy - uTouch.xy) - uTouch.z * 900.; c += (vec3(.8, .9, 1.) + spectrum(clamp(r / 60. + .5, 0., 1.)) * .6) * exp(-r * r / 900.) * uTouch.w * exp(-uTouch.z * 4.5) * .20; }
  float s = (vP.x + vP.y * .35) / uView.x - uSweep.x; c += vec3(.88, .95, 1.) * exp(-s * s / (uSweep.y * uSweep.y)) * uSweep.z * (.25 + 1.8 * dot(N.xy, N.xy)); o = vec4(c * .5, a); }`;

/* ---------- a marble. Solid, so what's behind it shows upside down ---------- */
export const BALL_V = HEAD + LIGHT + `in vec2 a; uniform vec4 uBall; out vec2 vN; void main(){ vN = a * 1.02; vec2 c = uBall.xy + vec2(0., -uCam) + vec2(1., uBall.w) * vN * uBall.z; gl_Position = seen(c, vec3(0.), 1000.); }`;      // uBall: place, size, 1 or -1 for its reflection in the table
export const BALL_F = HEAD + LIGHT + WORDS + `in vec2 vN; out vec4 o; uniform vec4 uBall, uBalls[6]; uniform vec2 uHeat; uniform float uDpr, uMirror;
void main(){ float r = uBall.z, s = length(vN), a = 1. - smoothstep(1. - 1.3 / (r * uDpr), 1., s); if (a <= 0.) discard; s = min(s, .9985); vec2 e = vN / max(length(vN), 1e-4), c = uBall.xy - vec2(0., uCam); float cz = sqrt(1. - s * s), th = asin(s), D = 2.5 * r; vec3 tt = asin(s / vec3(1.455, 1.50, 1.545)), bend = th - tt, out_ = 2. * bend, T;
  // in at the front, through, out at the back, and on to the wall. Each colour a little differently
  vec3 ch = 2. * r * cos(tt), rad = s * r - sin(bend) * ch, z = cz * r - cos(bend) * ch, hit = rad - tan(min(out_, vec3(1.35))) * (z + D); vec3 near = vec3(behind(c + e * hit.x).r, behind(c + e * hit.y).g, behind(c + e * hit.z).b), away = vec3(sky(vec3(-e * sin(out_.x), -cos(out_.x)), 0.).r, sky(vec3(-e * sin(out_.y), -cos(out_.y)), 0.).g, sky(vec3(-e * sin(out_.z), -cos(out_.z)), 0.).b);
  T = mix(near * 1.12, away * 1.05, smoothstep(.70, .93, s)); T = T * exp(-vec3(.13, .06, .04) * cos(tt.y)) * (1. - .30 * exp(-s * s * 3.2)) + vec3(.016, .022, .028) * uLit;
  vec3 N = vec3(e * s, cz), R = sky(vec3(2. * cz * N.xy, 2. * cz * cz - 1.), 0.); float F = .04 + .96 * graze(cz), ph = 4. * tt.y - 2. * th; vec3 I = sky(vec3(-e * sin(ph), cos(ph)), .5), col = T * (1. - F) + min(R * F * 1.2, vec3(2.2)) * smoothstep(.55, .82, s) + I * .085 * (1. - F) * smoothstep(.40, .75, s);
  // the window, up on the left where it doesn't get in the way of what's inside, bent the way the glass is
  { vec2 k = vN - vec2(-.475, -.585), t = vec2(dot(k, vec2(.776, -.630)), dot(k, vec2(.630, .776))); t.y -= t.x * t.x * .62; vec2 b = abs(t) - vec2(.150, .040); float w = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .032; col += vec3(1.) * (1. - smoothstep(-.012, .022, w)) * (.92 - .5 * smoothstep(-.15, .15, t.x)) * uLit; }
  // light it has gathered, on the inside of the far edge, and its neighbours in the way of it
  { vec2 k = vN - vec2(.34, .50); col += vec3(.62, .74, .80) * exp(-dot(k, k) * 7.) * smoothstep(1., .72, s) * .42 * uLit; } for (int i = 0; i < 6; i++) { vec4 B = uBalls[i]; if (B.w <= 0.) continue; vec2 v = B.xy - c; float L = length(v); if (L < 2.) continue; float x = dot(e * s, v / L), gap = max(L - r - B.z, 0.) / r; col *= 1. - .62 * smoothstep(.72, 1., x) * exp(-gap * 5.); }
  col += ember(uHeat.x) * (.25 + s * s); if (uMirror > 0.) a *= uMirror * .36 * exp(-(1. - vN.y) * 1.1); o = vec4(col * .5, a); }`;

/* ---------- the pane, and its big pieces ----------
   aPos: corner, z is 0 for the front and -1 for the back   aEdge: distance to the edge, which hit made it (-1 the rim, -2 the outline of a letter), front 0 / side 1 / back 2, which piece   aOut: which way the edge faces, and 1 this is inside a letter / -1 around the letters / 0 not cut yet */
export const PANE_V = HEAD + LIGHT + `
in vec3 aPos; in vec4 aEdge; in vec3 aOut; uniform highp sampler2D uPose; uniform vec3 uShake; uniform float uThick, uSlide;
out vec3 vP; out vec2 vL; out float vE, vZ; flat out vec3 vB; flat out vec3 vN, vOut; flat out vec4 vS, vQ;
void main(){ int i = int(aEdge.w); vec4 A = texelFetch(uPose, ivec2(i, 0), 0), q = texelFetch(uPose, ivec2(i, 1), 0), C = texelFetch(uPose, ivec2(i, 2), 0);    // A: moved by, how bright   q: turned by   C: its middle, how loose, luck
  vec3 r = turn(q, vec3(aPos.xy - C.xy, aPos.z * uThick + uThick * .5)); r.z -= uThick * .5; vP = vec3(C.xy, 0.) + r + A.xyz; vP.y += uSlide - uCam; vL = aPos.xy; vE = aEdge.x; vZ = aPos.z; vB = vec3(aEdge.y, aEdge.z, aOut.z); vS = vec4(A.w, C.z, C.w, 0.); vQ = q;
  vN = turn(q, aEdge.z == 1. ? vec3(aOut.xy, 0.) : vec3(0., 0., aEdge.z == 0. ? 1. : -1.)); vOut = turn(q, vec3(aOut.xy, 0.)); vec3 p = vP; p.xy = (p.xy - uView.xy * .5) * uShake.z + uView.xy * .5 + uShake.xy; gl_Position = place(p); }`;
export const PANE_F = HEAD + LIGHT + `
in vec3 vP; in vec2 vL; in float vE, vZ; flat in vec3 vB; flat in vec3 vN, vOut; flat in vec4 vS, vQ; out vec4 o;
uniform vec4 uHit[6]; uniform sampler2D uEtch, uMap; uniform vec4 uEtchAt, uPress, uAt; uniform vec4 uBox; uniform float uFlash, uClear, uRim, uAsk, uCorner, uCut, uDpr;       // uHit: x, y, how far its cracks have run, how hard   uPress: x, y, how hard, 0   uClear: how much of the smoke has gone   uAsk: a shine that runs over the words   uBox, uCorner: the whole pane, for its rim   uCut: 1 if the letters are being cut out, which uMap and uAt say where they are
void main(){
  vec3 eye = vec3(uView.xy * .5, uView.z), V = normalize(eye - vP), N = normalize(vN), Out = normalize(vOut); if (dot(N, V) < 0.) N = -N;
  // has the crack that made this edge got here yet?
  int k = int(vB.x + .5); float cracked = 1., near = 1e3, rim = step(vB.x, -.5); if (rim < .5) { vec4 h = uHit[k]; near = length(vL - h.xy); cracked = smoothstep(h.z, h.z - 26., near); }
  // the outline of a letter runs through here, or this is only the part inside it, or only the part around it
  vec4 m = vec4(0., 0., -1000., 0.); if (uCut > .5) { vec2 u = (vL - uAt.xy) / uAt.zw; if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) m = texture(uMap, u); } float al = 1.; if (vB.z != 0. && vB.x > -1.5) { al = smoothstep(-.6, .6, m.z * vB.z * uDpr); if (al <= 0.) discard; }
  if (vB.y == 1.) { // broken edges are where glass is brightest: light runs along inside the pane and comes out here
    vec3 R = reflect(-V, N); float f = .08 + .92 * graze(dot(N, V)), z = abs(vZ * 2. + 1.), tip = abs(dot(Out.xy, normalize(vec2(-.62, -.78)))); vec3 in_ = refract(-V, N, .667); vec3 c = vec3(sky(in_ + vec3(.022, 0., 0.), 1.).r, sky(in_, 1.).g, sky(in_ - vec3(.022, 0., 0.), 1.).b); c = mix(vec3(dot(c, vec3(.3, .5, .2))), c, .5) * vec3(.62, .83, .90) * .72 + wall(vP.xy + in_.xy * 70.) * vec3(1.15, 1.35, 1.4) + vec3(.026, .050, .058); c *= .42 + .58 * z * z + .35 * tip; c += sky(R, 0.) * f; o = vec4((mix(vec3(0.), c, max(cracked, rim)) + uFlash * .12) * .5, al); return; }
  // the rim is ground round. It's worked out for the pane as a whole, so it runs on across the cracks
  vec2 h2 = uBox.zw * .5, v = vL - uBox.xy - h2, q2 = abs(v) - h2 + uCorner, g2 = sign(v) * (q2.x > 0. && q2.y > 0. ? normalize(q2) : q2.x > q2.y ? vec2(1, 0) : vec2(0, 1)); float rd = uCorner - length(max(q2, 0.)) - min(max(q2.x, q2.y), 0.), ru = clamp(1. - rd / uRim, 0., 1.), rb = ru * ru * (3. - 2. * ru); vec3 RO = turn(vQ, vec3(g2, 0.));
  float u = rim > .5 ? 0. : clamp(1. - vE / 2.6, 0., 1.), bevel = u * u * (3. - 2. * u) * cracked, cut = 0.; vec3 Nb = normalize(mix(mix(N, RO, rb * .86), Out, bevel * .55)); if (uCut > .5 && abs(m.z) < 5.) { vec2 e = m.xy / max(length(m.xy), 1e-4); float w = clamp(1. - abs(m.z) / 4., 0., 1.); cut = w * w * (3. - 2. * w) * (vB.z != 0. ? 1. : 0.); Nb = normalize(mix(Nb, turn(vQ, vec3(e * (vB.z < 0. ? -1. : 1.), 0.)), cut * .60)); }
  // through it: a dark, slightly smoked pane. A loose piece leans, so what's behind it jumps
  float be = max(max(bevel, rb), cut); vec2 at = vP.xy - N.xy * 150. - Nb.xy * be * 90., d = Nb.xy * 22. * be + N.xy * 10.; vec3 through = vec3(wall(at - d).r, wall(at).g, wall(at + d).b), smoke = mix(vec3(.64, .70, .74), vec3(.92, .96, .98), max(uClear, vS.y * .6)); vec3 c = through * smoke + (vec3(.0065, .0090, .0115) + vec3(.028, .045, .053) * exp(-rd / (uRim * 1.7))) * uLit;
  // on it: the window, the lamps, and a long soft reflection across the whole pane
  vec3 R = reflect(-V, Nb); float F = .045 + .955 * graze(dot(Nb, V)); c += min(sky(R, 0.) * F, vec3(mix(.55, 9., be))) * (1. + rb * 1.5); if (rb > .01 || cut > .01) { vec3 T = refract(-V, Nb, .667); c += vec3(sky(T + vec3(.04, 0., 0.), 0.).r, sky(T, 0.).g, sky(T - vec3(.04, 0., 0.), 0.).b) * max(rb * .85, cut * .95) + vec3(.68, .82, .90) * smoothstep(1.4, .2, rd) * .22 * uLit; }
  c += vec3(.62, .73, .80) * sheen(vP.xy, N) * mix(.120, .042, smoothstep(0., 1., vP.y / uView.y)) * uLit;
  // cut into it: what to do
  { vec2 q = (vL - uEtchAt.xy) / uEtchAt.zw; if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { float t = texture(uEtch, q).a, t2 = texture(uEtch, q + vec2(1.3) / uEtchAt.zw).a, sh = q.x + q.y * .25 - uAsk; vec3 frost = vec3(.54, .63, .69) * (.55 + .45 * sky(vec3(.3, -.4, .85), 5.).g) + vec3(.82, .92, 1.) * exp(-sh * sh * 60.) * .75; c = mix(c, c * .5 + frost, t * .90); c += vec3(.92, .97, 1.) * max(t2 - t, 0.) * .32; c -= max(t - t2, 0.) * .12; } }
  // glass under strain splits light into rings of colour
  if (uPress.z > .001) { vec2 q = vL - uPress.xy; float r = length(q), s = uPress.z / (1. + r * r / 2600.), lobes = .45 + .55 * abs(sin(2. * atan(q.y, q.x) + .6)); vec3 ring = .5 - .5 * cos(6.2832 * s * vec3(1.55, 1.85, 2.2)); ring = mix(vec3(dot(ring, vec3(.33))), ring, .62); c += ring * lobes * smoothstep(.02, .45, s) * .26; c += vec3(.8, .92, 1.) * exp(-r * r / 500.) * uPress.z * .30; }
  // the crack itself: a hairline of light. How bright depends on which way it runs
  if (rim < .5) { float way = dot(Out.xy, normalize(vec2(.62, .78))); way *= way; float back = dot(wall(vP.xy), vec3(.5)) * 5., l = (.12 + .70 * way) * (.55 + back) * cracked; c += vec3(.90, .96, 1.) * l * (smoothstep(1.15, .1, vE) * .95 + exp(-vE / 5.) * .07) + mix(vec3(.6, .82, 1.), spectrum(clamp((vE - .8) / 4.6 + .12, 0., 1.)), .55) * smoothstep(5.6, .8, vE) * l * .15; c += vec3(.86, .95, 1.) * smoothstep(2.2, 0., vE) * cracked * smoothstep(uHit[k].z - 70., uHit[k].z, near) * step(near, uHit[k].z) * 1.6 * step(uHit[k].z, 4000.); }
  if (uCut > .5 && vB.z == 0.) { float n = length(vL - uHit[3].xy), w = smoothstep(uHit[3].z, uHit[3].z - 40., n); c = mix(c, vec3(.95, .985, 1.) * 1.05, (1. - smoothstep(.4, 1.6, abs(m.z))) * w); c *= 1. - .35 * w * step(m.z, -1.6) * (1. - smoothstep(6., 40., -m.z)); }
  if (vB.z > 0.) c += vec3(.80, .90, .96) * (1. - smoothstep(.3, 1.7, m.z)) * .55 * uLit;
  // crushed glass where it was hit
  for (int i = 0; i < 6; i++) { vec4 h = uHit[i]; if (h.w <= 0.) continue; vec2 q = vL - h.xy; float r = length(q) / (9. + 9. * h.w); if (r > 2.6) continue; float g = hash(floor(vL * 1.3)), rays = pow(abs(sin(atan(q.y, q.x) * 13. + h.x)), 6.); c += vec3(.90, .95, 1.) * (smoothstep(1.3, .1, r) * (.25 + .85 * g * g) + rays * smoothstep(2.6, .5, r) * .35) * .85; }
  c += vS.x * vec3(.8, .92, 1.) + uFlash * vec3(.38, .45, .5); o = vec4(c * .5, al);
}`;

/* ---------- glow: whatever is very bright spills over ---------- */
export const DOWN_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 d){ vec3 c = texture(uT, uv + d * uPx).rgb; if (uFirst > .5) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(.30, .62, m); } return c; } void main(){ o = vec4((s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1))) * .25, 1.); }`;
export const UP_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uK; vec3 s(vec2 d){ return texture(uT, uv + d * uPx).rgb; } void main(){ vec3 c = s(vec2(0)) * 4. + (s(vec2(1, 0)) + s(vec2(-1, 0)) + s(vec2(0, 1)) + s(vec2(0, -1))) * 2. + s(vec2(1, 1)) + s(vec2(-1, 1)) + s(vec2(1, -1)) + s(vec2(-1, -1)); o = vec4(c / 16. * uK, 1.); }`;
export const LAST_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT, uB; uniform float uGlowK; float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ vec3 c = texture(uT, uv).rgb * 2. + texture(uB, uv).rgb * 2. * uGlowK; float m = max(c.r, max(c.g, c.b)); c *= m > .8 ? (1. - .2 * exp(-(m - .8) * 5.)) / m : 1.; o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 200., 1.); }`;
