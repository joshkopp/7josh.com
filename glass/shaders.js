import { HEAD, LIGHT } from './light.js?v=5';
const FULL = HEAD + `in vec2 a; out vec2 uv; void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

/* ---------- the wall behind everything. It's soft all over, so it's drawn small. y runs down in this one, like on the page ---------- */
export const WALL_V = FULL;
export const WALL_F = HEAD + LIGHT + `in vec2 uv; out vec4 o; uniform vec4 uGlow; uniform sampler2D uSoftA, uSoftB; uniform vec2 uThere; uniform float uFlash, uUp;     // uGlow: a pool of light: x, y, size, how bright   uSoft: where the glass is, blurred   uThere: how much of each is in one piece
void main(){ vec2 px = uv * uView.xy, p = (px - uView.xy * .5 + vec2(0., uUp)) / max(min(uView.y, uView.x * 1.75), 1.) * vec2(1, -1), g = p - vec2(.02 + uLean.x * .05, -.035 + uLean.y * .04); float t = uView.w;
  float band = exp(-pow(abs(g.y + g.x * .10 + .012 * sin(p.x * 3. + t * .23)) * 6.4, 1.3)) * exp(-g.x * g.x * 3.6); vec3 c = vec3(.010, .015, .025) + vec3(.132, .186, .222) * band * (.94 + .06 * sin(t * .4)) + vec3(.030, .047, .064) * exp(-dot(g, g) * 4.6);
  float a = (p.x * .52 - p.y * .85 + .19 + uLean.x * .06 + .02 * sin(t * .17)) / .14; if (a > 0. && a < 1.) c += spectrum(a) * sin(a * 3.1416) * .080 * smoothstep(.8, 0., length(p - vec2(.22, -.1)));      // light that has been through a prism
  // glass throws a shadow, and next to it the light it has gathered
  vec2 off = vec2(.022, .034) * min(uView.x, uView.y); vec2 A = texture(uSoftA, (px - off) / uView.xy).rg, B = texture(uSoftB, (px - off) / uView.xy).rg, A2 = texture(uSoftA, (px - off * 1.9) / uView.xy).rg, B2 = texture(uSoftB, (px - off * 1.9) / uView.xy).rg;
  float sh = A.r * uThere.x + B.r * uThere.y, ca = A2.g * uThere.x + B2.g * uThere.y; c = c * (1. - .62 * sh) + (vec3(.10, .15, .18) * band + vec3(.012, .019, .025)) * ca * .6;
  c *= .25 + .75 * uLit; vec2 q = (px - uGlow.xy) / uGlow.z; c += vec3(.30, .46, .56) * exp(-dot(q, q)) * uGlow.w + vec3(.62, .80, .92) * uFlash; o = vec4(c, 1.); }`;
export const BACK_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uWall; void main(){ o = vec4(texture(uWall, vec2(uv.x, 1. - uv.y)).rgb * .5, 1.); }`;

/* ---------- the shapes of a screen, drawn once: which way the surface leans, how far in from the edge, how thick ---------- */
export const MAP_V = HEAD + `in vec2 a; uniform vec4 uAt, uUv; uniform vec2 uSize; out vec2 vP, vU; void main(){ vec2 q = a * .5 + .5; vP = uAt.xy + q * uAt.zw; vU = uUv.xy + q * uUv.zw; gl_Position = vec4(vP / uSize * 2. - 1., 0., 1.); }`;
export const MAP_F = HEAD + `in vec2 vP, vU; uniform vec4 uAt, uBox; uniform int uKind; uniform sampler2D uSheet; out vec4 o;
void main(){ vec2 n; float d, r;
  if (uKind == 0) { vec3 t = texture(uSheet, vU).rgb; n = (t.rg - .5) * 2.; d = (t.b - .5) * 2. * uBox.x; r = uBox.y; }                                              // a letter
  else if (uKind == 1) { n = (vP - uBox.xy) / uBox.z; float l = length(n); d = (1. - l) * uBox.z; if (l > .999) n *= .999 / l; r = uBox.z; }                            // a marble
  else { vec2 h = uAt.zw * .5, c = uAt.xy + h, v = vP - c, q = abs(v) - (h - uBox.z) + uBox.x; d = uBox.x - length(max(q, 0.)) - min(max(q.x, q.y), 0.); vec2 g = sign(v) * (q.x > 0. && q.y > 0. ? normalize(q) : q.x > q.y ? vec2(1, 0) : vec2(0, 1)); n = g * min(pow(clamp(1. - d / uBox.y, 0., 1.), 1.7), .998); r = uBox.y * .55; }      // a slab. uBox: corner, bevel, room around it
  if (d < -6.) discard; gl_FragDepth = clamp(.5 - d / 4000., 0., 1.); o = vec4(n, d, r); }`;
export const SOFT_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uStep; uniform float uFirst;
vec2 at(vec2 u){ vec4 m = texture(uT, u); return uFirst > .5 ? vec2(smoothstep(-1., 1., m.z), smoothstep(-1., 1., m.z)) : m.rg; }
void main(){ vec2 s = vec2(0.); float w = 0., v = 0.; for (int i = -9; i <= 9; i++) { float f = float(i), g = exp(-f * f / 26.), h = exp(-f * f / 7.); vec2 t = at(uv + uStep * f); s += t * vec2(g, h); w += g; v += h; } o = vec4(s / vec2(w, v), 0., 1.); }`;

/* ---------- a screen's glass when nothing is moving: whole ---------- */
const FINISH = `uniform vec4 uBodyA, uBodyB; uniform vec3 uSweep;       // uBody: haze in flat glass, and its colour   uSweep: a line of light running across: where, how wide, how bright
vec3 lit(vec3 c, vec3 N, vec2 p, vec4 uBody){ float flat_ = 1. - smoothstep(0., .25, length(N.xy)); c = mix(c, c * .72 + uBody.yzw * (1.25 - .5 * p.y / uView.y), uBody.x * flat_); c += vec3(.55, .72, .82) * sheen(p, vec3(0., 0., 1.)) * .055 * flat_ * step(.001, uBody.x) * uLit;
  float s = (p.x + p.y * .35) / uView.x - uSweep.x; c += (vec3(.8, .93, 1.) + spectrum(clamp(s / uSweep.y * .5 + .5, 0., 1.)) * .5) * exp(-s * s / (uSweep.y * uSweep.y)) * uSweep.z * (.35 + 1.6 * dot(N.xy, N.xy)); return c; }
`;
export const SOLID_V = HEAD + LIGHT + `in vec2 a; uniform vec4 uRegion; out vec2 vP; void main(){ vP = uRegion.xy + (a * .5 + .5) * uRegion.zw; gl_Position = place(vec3(vP, 0.)); }`;
export const SOLID_F = HEAD + LIGHT + FINISH + `in vec2 vP; out vec4 o; uniform sampler2D uMapA; uniform float uDpr;
void main(){ vec4 m = texture(uMapA, vP / uView.xy); float a = smoothstep(-.6, .6, m.z * uDpr); if (a <= 0.) discard; vec3 N = vec3(m.xy, sqrt(max(0., 1. - dot(m.xy, m.xy)))); o = vec4(lit(glass(N, vP, m.w), N, vP, uBodyA) * .5, a); }`;

// one corner out of three, and how far it is from the side across from it
const PICK = `vec2 pick(vec2 a, vec2 b, vec2 c, int i){ return i == 0 ? a : i == 1 ? b : c; }
vec3 tall(vec2 a, vec2 b, vec2 c, float twice, int i){ return i == 0 ? vec3(twice / max(length(c - b), .01), 0., 0.) : i == 1 ? vec3(0., twice / max(length(c - a), .01), 0.) : vec3(0., 0., twice / max(length(b - a), .01)); }
`;

/* ---------- the same glass in pieces, on their way from one screen to the next ----------
   A: the three corners in the screen it leaves   B: in the one it goes to. Halfway it's edge on, and that's when it changes from one to the other */
export const BITS_V = HEAD + LIGHT + `in vec4 a0; in vec2 a1; in vec4 b0; in vec2 b1; in vec4 aLuck; uniform float uF, uSplit; uniform vec4 uTap[6], uHover;
out vec3 vP, vE; out vec2 vL; flat out vec4 vQ, vK;
vec4 spin(vec2 ax, float t){ return vec4(ax * sin(t * .5), 0., cos(t * .5)); }
` + PICK + `void main(){
  vec2 cA = (a0.xy + a0.zw + a1) / 3., cB = (b0.xy + b0.zw + b1) / 3.; int i = gl_VertexID; vec2 Ai = pick(a0.xy, a0.zw, a1, i), Bi = pick(b0.xy, b0.zw, b1, i); float S = .55, late = clamp((1. - cA.y / uView.y) * .74 + aLuck.x * .26, 0., 1.), t = clamp(uF * (1. + S) - S * late, 0., 1.), e = t * t * t * (t * (t * 6. - 15.) + 10.), mid = sin(3.14159 * t), w = step(.5, t);
  vec2 c = mix(cA, cB, e), go = cB - cA, L = w < .5 ? Ai - cA : Bi - cB, ax = vec2(cos(aLuck.y * 6.2832), sin(aLuck.y * 6.2832)); float turns = aLuck.z < .5 ? 1. : 3., R = min(uView.x, uView.y);
  c += vec2(-go.y, go.x) * (aLuck.w - .5) * .7 * mid + (aLuck.zx - .5) * R * .34 * mid; float z = mid * R * (.10 + .75 * aLuck.w * aLuck.w), loose = smoothstep(0., .10, t) * smoothstep(1., .90, t); vec4 q = spin(ax, 3.14159 * turns * (e - w));
  // a tap throws the pieces around it up, and they fall back in. The pointer only lifts them
  vec2 home = w < .5 ? cA : cB; float calm = 1. - loose; for (int k = 0; k < 6; k++) { vec4 T = uTap[k]; if (T.w <= 0.) continue; vec2 d = home - T.xy; float r = length(d), rr = R * (.10 + .13 * T.w), tau = T.z - r / (R * 4.2) - aLuck.x * .05; if (tau <= 0.) continue; float f = exp(-r * r / (rr * rr)) * T.w * calm; if (f < .004) continue; float up = (1. - exp(-tau * 26.)) * exp(-tau * tau * 7.5), s = f * up; z += s * R * (.16 + .42 * aLuck.w); c += d / max(r, 1.) * s * R * .10 * (.3 + aLuck.z); q = mul(spin(ax, s * (2.2 + 3. * aLuck.z)), q); loose = max(loose, min(1., s * 6.)); }
  { vec2 d = home - uHover.xy; float r = length(d), f = exp(-r * r / (uHover.z * uHover.z)) * uHover.w * calm; if (f > .004) { z += f * R * .030; q = mul(spin(vec2(-d.y, d.x) / max(r, 1.), f * .34 + (aLuck.x - .5) * f * .34), q); loose = max(loose, min(.62, f * .9)); } }
  vec2 P0 = w < .5 ? a0.xy : b0.xy, P1 = w < .5 ? a0.zw : b0.zw, P2 = w < .5 ? a1 : b1; float twice = abs((P1.x - P0.x) * (P2.y - P0.y) - (P1.y - P0.y) * (P2.x - P0.x)), grow = 1. + mid * clamp(uSplit / sqrt(max(twice * .5, .5)) - 1., 0., 1.8); L *= grow; vE = tall(P0, P1, P2, twice * grow, i);
  vP = vec3(c, z) + turn(q, vec3(L, 0.)); vL = w < .5 ? Ai : Bi; vQ = q; vK = vec4(loose, w, aLuck.y, 1.); gl_Position = place(vP); }`;       // vK: how loose, which of the two screens, luck, how much of its edges shows
const CHIP = `
// a loose chip: flat, see-through, bright at its edges, and now and then it catches a lamp. uHot: how much brighter than that, the moment it breaks
uniform float uHot;
vec3 chip(vec3 N, vec3 E, vec3 P, float luck, float edges){ float dm = min(E.x, min(E.y, E.z)); vec2 g = vec2(dFdx(dm), -dFdy(dm)); g = -g / max(length(g), 1e-4); float bevel = smoothstep(clamp(min(uView.x, uView.y) * .0034, 1.9, 3.2), .2, dm) * edges; vec3 V = normalize(vec3(uView.xy * .5, uView.z) - P); if (dot(N, V) < 0.) N = -N; vec3 Nb = normalize(N + vec3(g, .1) * bevel * 1.1);
  vec3 R = reflect(-V, Nb); float F = .06 + .94 * graze(dot(Nb, V)); vec3 c = wall(P.xy - N.xy * 60.) * vec3(.80, .92, .98) + vec3(.010, .018, .024); c += sky(R, .5) * F * 1.25; c += sky(vec3(-Nb.xy * .9, -.45), 1.) * bevel * .60 + spectrum(fract(luck * 3. + dm * .3)) * bevel * .05; return c + uHot * vec3(.10, .15, .18); }
`;
export const BITS_F = HEAD + LIGHT + FINISH + CHIP + `in vec3 vP, vE; in vec2 vL; flat in vec4 vQ, vK; out vec4 o; uniform sampler2D uMapA, uMapB; uniform float uDpr;
void main(){ vec4 m = vK.y < .5 ? texture(uMapA, vL / uView.xy) : texture(uMapB, vL / uView.xy); float a = smoothstep(-.6, .6, m.z * uDpr); if (a <= 0.) discard; vec3 N = vec3(m.xy, sqrt(max(0., 1. - dot(m.xy, m.xy)))), M = turn(vQ, N), c = vec3(0.); if (M.z < 0.) M = -M;
  if (vK.x < .995) c = lit(glass(M, vP.xy, m.w), M, vP.xy, vK.y < .5 ? uBodyA : uBodyB); if (vK.x > .005) c = mix(c, chip(turn(vQ, normalize(vec3(m.xy * .35 * (2. - vK.w), 1.))), vE, vP, vK.z, vK.w), vK.x); o = vec4(c * .5, a); }`;

/* the pieces of the pane, from wherever they are in the air to their place in the name. aFrom: where, luck   aTurn: how it's turned   A: its corners around that */
export const FLY_V = HEAD + LIGHT + `in vec4 a0; in vec2 a1; in vec4 b0; in vec2 b1; in vec4 aLuck, aFrom, aTurn; uniform float uF, uSplit;
out vec3 vP, vE; out vec2 vL; flat out vec4 vQ, vK;
` + PICK + `void main(){ vec2 cB = (b0.xy + b0.zw + b1) / 3.; int i = gl_VertexID; float S = .75, R = min(uView.x, uView.y), t = clamp(uF * (1. + S) - S * (.55 * aLuck.x + .45 * clamp(cB.x / uView.x, 0., 1.)), 0., 1.), e = t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) * .5, mid = sin(3.14159 * t), sh = smoothstep(.10, .80, t);
  vec3 from = aFrom.xyz, c = mix(from, vec3(cB, 0.), e); vec2 d = c.xy - uView.xy * .5; float sw = (1. - e) * e * 2.6; c.xy += vec2(-d.y, d.x) * sw * .55; c.z += mid * R * .35 * aLuck.w;
  vec2 P0 = mix(a0.xy, b0.xy - cB, sh), P1 = mix(a0.zw, b0.zw - cB, sh), P2 = mix(a1, b1 - cB, sh); float grow = 1. + mid * .5; vec2 L = pick(P0, P1, P2, i) * grow; vec4 q0 = aTurn.w < 0. ? -aTurn : aTurn, q = normalize(mix(q0, vec4(0., 0., 0., 1.), smoothstep(0., .92, t))); float an = 6.2832 * (aLuck.z < .5 ? 1. : 2.) * e * .5; vec2 ax = vec2(cos(aLuck.y * 6.2832), sin(aLuck.y * 6.2832)); q = mul(vec4(ax * sin(an), 0., cos(an)), q);
  vE = tall(P0, P1, P2, abs((P1.x - P0.x) * (P2.y - P0.y) - (P1.y - P0.y) * (P2.x - P0.x)) * grow, i);
  vP = c + turn(q, vec3(L, 0.)); vL = pick(b0.xy, b0.zw, b1, i); vQ = q; vK = vec4(1. - smoothstep(.93, 1., t), 1., aLuck.y, smoothstep(.01, .16, t)); gl_Position = place(vP); if (t < 1.) vK.y = 1. + (1. - smoothstep(.62, .97, t)); }`;
export const FLY_F = BITS_F.replace('m.z * uDpr)', '(max(m.z, -6.) + (vK.y - 1.) * 60.) * uDpr)').replace('vK.y < .5 ? texture(uMapA, vL / uView.xy) : texture(uMapB, vL / uView.xy)', 'texture(uMapB, vL / uView.xy)').replace('o = vec4(c * .5, a);', 'o = vec4(c * .5, a * uIn);').replace('uniform float uDpr;', 'uniform float uDpr, uIn;');

/* ---------- the pane, and its big pieces ----------
   aPos: corner, z is 0 for the front and -1 for the back   aEdge: distance to the edge, which hit made it (-1 the rim), front 0 / side 1 / back 2, which piece   aOut: which way the edge faces */
export const PANE_V = HEAD + LIGHT + `
in vec3 aPos; in vec4 aEdge; in vec2 aOut; uniform highp sampler2D uPose; uniform vec3 uShake; uniform float uThick;
out vec3 vP; out vec2 vL; out float vE, vZ; flat out vec2 vB; flat out vec3 vN, vOut; flat out vec4 vS, vQ;
void main(){ int i = int(aEdge.w); vec4 A = texelFetch(uPose, ivec2(i, 0), 0), q = texelFetch(uPose, ivec2(i, 1), 0), C = texelFetch(uPose, ivec2(i, 2), 0);    // A: moved by, how bright   q: turned by   C: its middle, how loose, luck
  vec3 r = turn(q, vec3(aPos.xy - C.xy, aPos.z * uThick + uThick * .5)); r.z -= uThick * .5; vP = vec3(C.xy, 0.) + r + A.xyz; vL = aPos.xy; vE = aEdge.x; vZ = aPos.z; vB = vec2(aEdge.y, aEdge.z); vS = vec4(A.w, C.z, C.w, 0.); vQ = q;
  vN = turn(q, aEdge.z == 1. ? vec3(aOut, 0.) : vec3(0., 0., aEdge.z == 0. ? 1. : -1.)); vOut = turn(q, vec3(aOut, 0.)); vec3 p = vP; p.xy = (p.xy - uView.xy * .5) * uShake.z + uView.xy * .5 + uShake.xy; gl_Position = place(p); }`;
export const PANE_F = HEAD + LIGHT + `
in vec3 vP; in vec2 vL; in float vE, vZ; flat in vec2 vB; flat in vec3 vN, vOut; flat in vec4 vS, vQ; out vec4 o;
uniform vec4 uHit[6]; uniform sampler2D uEtch; uniform vec4 uEtchAt, uPress; uniform vec4 uBox; uniform float uFlash, uClear, uRim, uAsk, uCorner, uAlpha;       // uHit: x, y, how far its cracks have run, how hard   uPress: x, y, how hard, 0   uClear: how much of the smoke has gone   uAsk: a shine that runs over the words   uBox, uCorner: the whole pane, for its rim
void main(){
  vec3 eye = vec3(uView.xy * .5, uView.z), V = normalize(eye - vP), N = normalize(vN), Out = normalize(vOut); if (dot(N, V) < 0.) N = -N;
  // has the crack that made this edge got here yet?
  int k = int(vB.x + .5); float cracked = 1., near = 1e3, rim = step(vB.x, -.5); if (rim < .5) { vec4 h = uHit[k]; near = length(vL - h.xy); cracked = smoothstep(h.z, h.z - 26., near); }
  if (vB.y == 1.) { // broken edges are where glass is brightest: light runs along inside the pane and comes out here
    vec3 R = reflect(-V, N); float f = .08 + .92 * graze(dot(N, V)), z = abs(vZ * 2. + 1.), tip = abs(dot(Out.xy, normalize(vec2(-.62, -.78)))); vec3 in_ = refract(-V, N, .667); vec3 c = vec3(sky(in_ + vec3(.022, 0., 0.), 1.).r, sky(in_, 1.).g, sky(in_ - vec3(.022, 0., 0.), 1.).b); c = mix(vec3(dot(c, vec3(.3, .5, .2))), c, .5) * vec3(.50, .80, .90) * .70 + wall(vP.xy + in_.xy * 70.) * vec3(1.1, 1.35, 1.4) + vec3(.020, .055, .066); c *= .42 + .58 * z * z + .35 * tip; c += sky(R, 0.) * f; o = vec4((mix(vec3(0.), c, max(cracked, rim)) + uFlash * .12) * .5, uAlpha); return; }
  // the rim is ground round. It's worked out for the pane as a whole, so it runs on across the cracks
  vec2 h2 = uBox.zw * .5, v = vL - uBox.xy - h2, q2 = abs(v) - h2 + uCorner, g2 = sign(v) * (q2.x > 0. && q2.y > 0. ? normalize(q2) : q2.x > q2.y ? vec2(1, 0) : vec2(0, 1)); float rd = uCorner - length(max(q2, 0.)) - min(max(q2.x, q2.y), 0.), ru = clamp(1. - rd / uRim, 0., 1.), rb = ru * ru * (3. - 2. * ru); vec3 RO = turn(vQ, vec3(g2, 0.));
  float u = rim > .5 ? 0. : clamp(1. - vE / 2.6, 0., 1.), bevel = u * u * (3. - 2. * u) * cracked; vec3 Nb = normalize(mix(mix(N, RO, rb * .86), Out, bevel * .55));
  // through it: a dark, slightly smoked pane. A loose piece leans, so what's behind it jumps
  float be = max(bevel, rb); vec2 at = vP.xy - N.xy * 150. - Nb.xy * be * 90., d = Nb.xy * 26. * be + N.xy * 10.; vec3 through = vec3(wall(at - d).r, wall(at).g, wall(at + d).b), smoke = mix(vec3(.62, .70, .74), vec3(.90, .96, .98), max(uClear, vS.y * .6)); vec3 c = through * smoke + (vec3(.0055, .0090, .0125) + vec3(.020, .046, .056) * exp(-rd / (uRim * 1.7))) * uLit;
  // on it: the window, the lamps, and a long soft reflection across the whole pane
  vec3 R = reflect(-V, Nb); float F = .045 + .955 * graze(dot(Nb, V)); c += min(sky(R, 0.) * F, vec3(mix(.60, 9., be))) * (1. + rb * 1.5); if (rb > .01) { vec3 T = refract(-V, Nb, .667); c += vec3(sky(T + vec3(.05, 0., 0.), 0.).r, sky(T, 0.).g, sky(T - vec3(.05, 0., 0.), 0.).b) * rb * .85 + vec3(.55, .80, .90) * smoothstep(1.4, .2, rd) * .22 * uLit; }
  c += vec3(.55, .72, .82) * sheen(vP.xy, N) * mix(.125, .040, smoothstep(0., 1., vP.y / uView.y)) * uLit;
  // cut into it: the logo and what to do
  { vec2 q = (vL - uEtchAt.xy) / uEtchAt.zw; if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { float t = texture(uEtch, q).a, t2 = texture(uEtch, q + vec2(1.3) / uEtchAt.zw).a, sh = q.x + q.y * .25 - uAsk; vec3 frost = vec3(.50, .63, .70) * (.55 + .45 * sky(vec3(.3, -.4, .85), 5.).g) + vec3(.75, .9, 1.) * exp(-sh * sh * 60.) * .75; c = mix(c, c * .5 + frost, t * .90); c += vec3(.9, .97, 1.) * max(t2 - t, 0.) * .32; c -= max(t - t2, 0.) * .12; } }
  // glass under strain splits light into rings of colour
  if (uPress.z > .001) { vec2 q = vL - uPress.xy; float r = length(q), s = uPress.z / (1. + r * r / 2600.), lobes = .45 + .55 * abs(sin(2. * atan(q.y, q.x) + .6)); vec3 ring = .5 - .5 * cos(6.2832 * s * vec3(1.55, 1.85, 2.2)); ring = mix(vec3(dot(ring, vec3(.33))), ring, .62); c += ring * lobes * smoothstep(.02, .45, s) * .26; c += vec3(.75, .92, 1.) * exp(-r * r / 500.) * uPress.z * .30; }
  // the crack itself: a hairline of light. How bright depends on which way it runs
  if (rim < .5) { float way = dot(Out.xy, normalize(vec2(.62, .78))); way *= way; float back = dot(wall(vP.xy), vec3(.5)) * 5., l = (.12 + .70 * way) * (.55 + back) * cracked; c += vec3(.86, .96, 1.) * l * (smoothstep(1.15, .1, vE) * .95 + exp(-vE / 5.) * .07) + mix(vec3(.5, .8, 1.), spectrum(clamp((vE - .8) / 4.6 + .12, 0., 1.)), .55) * smoothstep(5.6, .8, vE) * l * .17; c += vec3(.8, .95, 1.) * smoothstep(2.2, 0., vE) * cracked * smoothstep(uHit[k].z - 70., uHit[k].z, near) * step(near, uHit[k].z) * 1.6 * step(uHit[k].z, 4000.); }
  // crushed glass where it was hit
  for (int i = 0; i < 6; i++) { vec4 h = uHit[i]; if (h.w <= 0.) continue; vec2 q = vL - h.xy; float r = length(q) / (9. + 9. * h.w); if (r > 2.6) continue; float g = hash(floor(vL * 1.3)), rays = pow(abs(sin(atan(q.y, q.x) * 13. + h.x)), 6.); c += vec3(.86, .95, 1.) * (smoothstep(1.3, .1, r) * (.25 + .85 * g * g) + rays * smoothstep(2.6, .5, r) * .35) * .85; }
  c += vS.x * vec3(.75, .9, 1.) + uFlash * vec3(.35, .45, .5); o = vec4(c * .5, uAlpha);
}`;

/* ---------- glow: whatever is very bright spills over ---------- */
export const DOWN_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 d){ vec3 c = texture(uT, uv + d * uPx).rgb; if (uFirst > .5) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(.30, .62, m); } return c; } void main(){ o = vec4((s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1))) * .25, 1.); }`;
export const UP_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uK; vec3 s(vec2 d){ return texture(uT, uv + d * uPx).rgb; } void main(){ vec3 c = s(vec2(0)) * 4. + (s(vec2(1, 0)) + s(vec2(-1, 0)) + s(vec2(0, 1)) + s(vec2(0, -1))) * 2. + s(vec2(1, 1)) + s(vec2(-1, 1)) + s(vec2(1, -1)) + s(vec2(-1, -1)); o = vec4(c / 16. * uK, 1.); }`;
export const LAST_F = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT, uB; uniform float uGlowK, uFade; float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ vec3 c = texture(uT, uv).rgb * 2. + texture(uB, uv).rgb * 2. * uGlowK; float m = max(c.r, max(c.g, c.b)); c *= m > .8 ? (1. - .2 * exp(-(m - .8) * 5.)) / m : 1.; vec2 v = uv - .5; c *= 1. - dot(v, v) * .28; o = vec4(c * uFade + (hash(gl_FragCoord.xy) - .5) / 200., 1.); }`;
