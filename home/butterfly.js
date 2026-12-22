// The butterfly up close: four wings that bend as they beat, a furred body, and the way it flies.
import * as T from './three.min.js';
import { COMMON } from './glsl.js';
import { FORE, HIND, SPAN, ROOT } from './wing-shape.js';

// A wing is a fan: `n` points round the outline, `m` rings from root to edge.
export function wingMesh(n, m, sides = [1, -1]) {
  const pos = [], side = [], idx = [];
  for (const s of sides) for (const hind of [1, 0]) {
    const P = hind ? HIND : FORE, N = P.length / 2, base = pos.length / 3;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const k = Math.min(N - 1, Math.round(i / n * (N - 1))), r = j / m;
      pos.push(P[k * 2] * r, P[k * 2 + 1] * r, hind); side.push(s);
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const a = base + j * (n + 1) + i, b = a + n + 1;
      if (j) idx.push(a, b, a + 1); idx.push(a + 1, b, b + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('side', new T.BufferAttribute(new Float32Array(side), 1));
  g.setIndex(idx);
  return g;
}

// position.xy = place on the flat wing, position.z = 1 for hindwings. Shared with the swarm.
export const WING_VERT = /* glsl */`
vec2 wingUV(vec2 q, float hind){
  vec2 o = hind > .5 ? vec2(${ROOT.hind.join(',')}) : vec2(${ROOT.fore.join(',')});
  vec2 u = (q + o) / ${SPAN.toFixed(3)};
  return vec2((u.x + hind) * .5, (1. - u.y) * .5);
}
// flap = phase, resting angle, amplitude, how far the tips trail behind the root
vec3 bend(vec2 q, float hind, vec4 flap, float sweep){
  float r = length(q), trail = max(0., q.x * .62 - q.y);
  float ph = flap.x - flap.w * (r * .9 + trail * .55) - hind * .35;
  float a = flap.y * (1. - hind * .12) + flap.z * (1. - hind * .22) * (sin(ph) + .16 * sin(2. * ph + .7));
  a = clamp(a, -.75, 1.53);
  float s = sweep * (hind > .5 ? -.55 : 1.), cs = cos(s), sn = sin(s);
  vec2 p = vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs);
  float load = flap.z * cos(ph);                           // air pushing back mid-stroke
  float z = .055 * sin(min(r, 1.) * PI) - .10 * load * r * r - .035 * q.y * q.x;
  return vec3(p.x * cos(a) - z * sin(a) + .045, p.y + (hind > .5 ? -.03 : .10), p.x * sin(a) + z * cos(a) + (hind > .5 ? .035 : .055));
}
`;

const wingVert = COMMON + WING_VERT + /* glsl */`
attribute float side;
uniform vec4 uFlap; uniform float uSweep;
varying vec3 vP, vT, vB; varying vec2 vQ, vUV; varying float vHind, vSide;
void main(){
  vec2 q = position.xy; float h = position.z, e = .012; vec3 S = vec3(side, 1., 1.);
  vec3 p = bend(q, h, uFlap, uSweep);
  vec3 tx = (bend(q + vec2(e, 0), h, uFlap, uSweep) - p) / e * S, ty = (bend(q + vec2(0, e), h, uFlap, uSweep) - p) / e * S;
  vec4 mv = modelViewMatrix * vec4(p * S, 1.);
  vP = mv.xyz; vT = mat3(modelViewMatrix) * tx; vB = mat3(modelViewMatrix) * ty;
  vQ = q; vUV = wingUV(q, h); vHind = h; vSide = side;
  gl_Position = projectionMatrix * mv;
}`;

const LIGHT = /* glsl */`
uniform vec3 uKey, uFill, uBack; uniform float uGain, uShadow, uDay;
`;

const wingFrag = COMMON + LIGHT + /* glsl */`
uniform sampler2D uMap;
varying vec3 vP, vT, vB; varying vec2 vQ, vUV; varying float vHind, vSide;
void main(){
  if (uShadow > .5) { gl_FragColor = vec4(0, 0, 0, 1); return; }
  vec3 X = normalize(vT), Y = normalize(vB), Ng = normalize(cross(vT, vB)) * vSide, V = normalize(-vP);
  float up = dot(Ng, V) >= 0. ? 1. : 0.;                    // are we looking at the upper side?
  vec2 uv = vUV + vec2(0., (1. - up) * .5), e = vec2(1.2 / 2048., 0.);
  float gx = texture2D(uMap, uv + e.xy).g - texture2D(uMap, uv - e.xy).g, gy = texture2D(uMap, uv - e.yx).g - texture2D(uMap, uv + e.yx).g;

  // single scales, laid like roof tiles. They fade in as the wing gets close enough to see them
  float ang = vHind > .5 ? -.72 : .42; mat2 turn = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)); vec2 s = turn * vQ;
  s += .012 * vec2(sin(s.y * 19.), sin(s.x * 13.));
  vec2 g = vec2(s.y * 205., s.x * 150.); float row = floor(g.y); g.x += .5 * mod(row, 2.) + hash(vec2(row, 3.)) * .3;
  vec2 id = vec2(floor(g.x), row), f = fract(g);
  float near = 1. - smoothstep(.22, .75, max(fwidth(s.x * 150.), fwidth(s.y * 205.)));
  // a real scale is one colour all over, so read the pattern once per scale, at its middle
  vec2 mid = (vec2((.5 - f.y) / 150., (.5 - f.x) / 205.) * turn) * vec2(.5, -.5) / 1.2 * near;
  vec3 m = texture2DGradEXT(uMap, uv + mid, dFdx(uv), dFdy(uv)).rgb;
  float rnd = hash(id), rnd2 = hash(id + 71.);
  float tip = f.y + .35 * pow(abs(f.x - .5) * 2., 2.);
  float tile = mix(1., (.55 + .62 * smoothstep(0., .8, tip)) * (1. - .75 * smoothstep(.93, 1.04, tip)) * (.93 + .07 * sin(f.x * 44.)) * (.86 + .26 * rnd), near);

  vec3 N = Ng * (up * 2. - 1.);
  N = normalize(N - (X * gx + Y * gy) * .55 + (X * (rnd - .5) + Y * (rnd2 - .5)) * .16 * near);
  float nv = abs(dot(N, V));
  float k1 = max(dot(N, normalize(uKey + V)), 0.), k2 = max(dot(N, normalize(uFill + V)), 0.);
  float dif = max(dot(N, uKey), 0.) * .8 + max(dot(N, uFill), 0.) * .35 + .12;
  float through = max(dot(-N, uBack), 0.) * .0 + max(dot(N, uBack), 0.) * .5 + max(-dot(N, uKey), 0.) * .35;
  float ao = mix(.28, 1., smoothstep(.02, .30, length(vQ))) * (vHind > .5 && up > .5 ? mix(.45, 1., smoothstep(.10, -.10, vQ.y - vQ.x * .06)) : 1.);

  // structural blue: broad and bright near the mirror angle, gone at the wrong one
  float t = .08 + .16 * nv + .84 * pow(k1, 8.) + .40 * pow(k2, 10.) + .55 * pow(k1, 70.);
  t *= (.55 + .45 * nv) * ao * uGain;
  vec3 blue = irid(t * tile);
  vec3 dark = ABYSS * .8 + STEEL * (.10 * dif + .35 * pow(k1, 14.)) * tile * ao + ICE * .16 * pow(1. - nv, 4.) * ao;
  vec3 pale = mix(ICE, FOAM, .5) * (.16 + .85 * dif) * tile;
  vec3 top = mix(mix(dark, blue, m.r), pale, m.b * .92);
  top += ICE * m.g * pow(k1, 26.) * .16;

  vec3 under = mix(STEEL * .55, BLUE * .55, .25 + .3 * m.r) * (.25 + .9 * dif) * tile;
  under = mix(under, ICE * (.10 + .55 * dif), m.r * .55); under = mix(under, ABYSS, m.g * .75); under = mix(under, FOAM * (.2 + .8 * dif), m.b * .85);
  under += ICE * .10 * pow(1. - nv, 3.) + STEEL * through * 1.4;

  vec3 c = mix(under, top, up) * mix(1., ao, .5);
  c += BLUE * through * .22 * m.r * up;
  gl_FragColor = vec4(toS(c), 1.);
}`;

/* ---------- body: head, thorax, abdomen, eyes, feelers, legs, fur ---------- */
function bodyMesh(hairs) {
  const pos = [], nor = [], part = [], idx = [], v = (p, n, k) => (pos.push(...p), nor.push(...n), part.push(k), pos.length / 3 - 1);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const blob = (c, r, k, ring) => {                       // stretched sphere; `ring` pinches the abdomen into segments
    const A = 26, B = 30, base = pos.length / 3;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      const u = i / A * Math.PI * 2, w = j / B * Math.PI, q = ring ? 1 - .07 * Math.pow(Math.abs(Math.sin(w * 4.5)), 6) : 1;
      const d = [Math.sin(w) * Math.cos(u), -Math.cos(w), Math.sin(w) * Math.sin(u)], taper = ring ? .62 + .38 * (d[1] * .5 + .5) : 1;
      const n = V(d[0] / r[0], d[1] / r[1] + (ring ? .9 * Math.cos(w * 9) : 0), d[2] / r[2]).normalize();
      v([c[0] + d[0] * r[0] * q * taper, c[1] + d[1] * r[1], c[2] + d[2] * r[2] * q * taper + (ring ? -.05 * (1 - d[1]) * (1 - d[1]) * .5 : 0)], [n.x, n.y, n.z], k);
    }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = base + j * (A + 1) + i, b = a + A + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  const tube = (pts, rad, k) => {
    const S = 7, base = pos.length / 3;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const s = V(0, 0, 1).cross(t); if (s.lengthSq() < .01) s.set(1, 0, 0); s.normalize(); const o = t.clone().cross(s), r = rad(i / (pts.length - 1));
      for (let j = 0; j < S; j++) { const c = Math.cos(j / S * 6.2832), q = Math.sin(j / S * 6.2832), n = [s.x * c + o.x * q, s.y * c + o.y * q, s.z * c + o.z * q]; v([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, k); }
    });
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < S; j++) { const a = base + i * S + j, b = base + i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  };
  blob([0, .06, .02], [.078, .155, .085], 0);             // thorax
  blob([0, -.36, .0], [.056, .315, .058], 0, true);       // abdomen
  blob([0, .245, .02], [.052, .055, .052], 0);            // head
  for (const s of [1, -1]) {
    blob([s * .043, .262, .028], [.030, .034, .034], 1);  // eyes
    tube([[s * .018, .285, -.005], [s * .02, .33, -.005], [s * .016, .365, .012]], t => .012 * (1 - .5 * t), 0);
    tube(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [s * (.022 + .23 * t + .03 * t * t), .285 + .50 * t - .10 * t * t, .045 + .10 * t - .05 * t * t]; }), t => .0052 - .0018 * t + .0085 * Math.pow(Math.max(0, (t - .84) / .16), .6) * (t > .985 ? .5 : 1), 2);
    [[.13, .10, .16], [.04, .14, .02], [-.03, .13, -.14]].forEach(([y, x, d]) => tube([[s * .03, y, -.04], [s * (.03 + x * .55), y + d * .35, -.075], [s * (.03 + x), y + d * .75, -.16], [s * (.045 + x), y + d, -.235]], t => .0068 * (1 - .55 * t), 2));
  }
  // fur: thin blades lying back along the body
  let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < hairs; i++) {
    const z = R(), th = z < .62, hd = z > .90, c = th ? [0, .06, .02] : hd ? [0, .245, .02] : [0, -.16, 0], r = th ? [.076, .15, .083] : hd ? [.050, .052, .050] : [.050, .16, .052];
    const u = R() * 6.2832, w = Math.acos(1 - 2 * R()), d = [Math.sin(w) * Math.cos(u), Math.cos(w), Math.sin(w) * Math.sin(u)];
    const p = V(c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]), n = V(...d), l = (th ? .062 : .034) * (.6 + .8 * R());
    const dir = n.clone().multiplyScalar(.75).add(V((R() - .5) * .5, hd ? .3 : -.75, (R() - .5) * .5)).normalize(), sd = dir.clone().cross(n).normalize().multiplyScalar(.0026), tipp = p.clone().addScaledVector(dir, l).add(V(0, hd ? 0 : -l * .25, 0));
    const nn = [n.x, n.y, n.z], a = v([p.x - sd.x, p.y - sd.y, p.z - sd.z], nn, 3), b = v([p.x + sd.x, p.y + sd.y, p.z + sd.z], nn, 3), e = v([tipp.x, tipp.y, tipp.z], nn, 4); idx.push(a, b, e);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('part', new T.BufferAttribute(new Float32Array(part), 1)); g.setIndex(idx);
  return g;
}
const bodyVert = /* glsl */`
attribute float part; varying vec3 vN, vP; varying float vK;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vP = mv.xyz; vN = normalMatrix * normal; vK = part; gl_Position = projectionMatrix * mv; }`;
const bodyFrag = COMMON + LIGHT + /* glsl */`
varying vec3 vN, vP; varying float vK;
void main(){
  if (uShadow > .5) { gl_FragColor = vec4(0, 0, 0, 1); return; }
  vec3 N = normalize(vN), V = normalize(-vP); float nv = max(dot(N, V), 0.), rim = pow(1. - nv, 3.);
  float d = max(dot(N, uKey), 0.), d2 = max(dot(N, uFill), 0.), s = pow(max(dot(N, normalize(uKey + V)), 0.), 40.);
  vec3 c = STEEL * (.05 + .42 * d + .16 * d2) + ICE * rim * (.05 + .22 * d);
  if (vK > .5 && vK < 1.5) c = ABYSS + ICE * (s * 1.6 + .25 * rim + .10 * d) ;
  else if (vK > 1.5 && vK < 2.5) c = ABYSS + STEEL * (.35 * d + .1) + ICE * (.22 * s + .22 * rim);
  else if (vK > 2.5) c = mix(STEEL * (.10 + .5 * d + .15 * d2), mix(BLUE, ICE, .45) * (.10 + .75 * d + .22 * d2), vK - 3.);
  gl_FragColor = vec4(toS(c), 1.);
}`;

export class Butterfly {
  constructor(map, low) {
    this.u = {
      uMap: { value: map }, uFlap: { value: new T.Vector4(0, .3, .6, 1.1) }, uSweep: { value: 0 }, uShadow: { value: 0 }, uGain: { value: 1 }, uDay: { value: 0 },
      uKey: { value: new T.Vector3(.35, .72, .62).normalize() }, uFill: { value: new T.Vector3(-.72, .15, .68).normalize() }, uBack: { value: new T.Vector3(.2, .45, -.87).normalize() },
    };
    const mat = (vertexShader, fragmentShader) => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.u, side: T.DoubleSide });
    this.group = new T.Group();
    this.group.add(new T.Mesh(wingMesh(low ? 90 : 179, low ? 18 : 30), mat(wingVert, wingFrag)), new T.Mesh(bodyMesh(low ? 1100 : 2600), mat(bodyVert, bodyFrag)));
    this.group.children.forEach(m => { m.frustumCulled = false; });
    this.pos = new T.Vector3(); this.vel = new T.Vector3(); this.quat = new T.Quaternion();
    this.phase = 0; this.effort = .5; this.open = .3; this.amp = .6; this.rest = 0;
  }
  get flap() { return this.u.uFlap.value; }
  // Muscles, not a loop: it beats harder when it has to climb or catch up, and glides when it doesn't.
  beat(dt, want, perched, bow = 1) {
    const k = 1 - Math.exp(-dt * 5);
    this.effort += (want - this.effort) * k;
    this.rest += ((perched ? 1 : 0) - this.rest) * (1 - Math.exp(-dt * 3.2));
    this.phase += dt * (5.2 + 9.5 * this.effort) * (1 - this.rest * .985);
    this.sway = (this.sway || 0) + dt;
    const bask = .72 + .60 * Math.sin(this.sway * .9) + .10 * Math.sin(this.sway * 2.3);     // slow open and close at rest
    const f = this.flap; f.x = this.phase; f.z = (.34 + .52 * this.effort) * (1 - this.rest); f.y = (.34 + .08 * Math.sin(this.sway * .7)) * (1 - this.rest) + bask * bow * this.rest; f.w = 1.25;
    this.u.uSweep.value = (.10 * Math.sin(this.phase + 1.2) * f.z + .03) * (1 - this.rest);
  }
}
