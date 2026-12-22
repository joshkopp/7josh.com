// One butterfly for every person who has used something Josh made. Each flies its own path, worked out on the GPU.
import * as T from './three.min.js';
import { COMMON } from './glsl.js';
import { wingMesh, WING_VERT } from './butterfly.js';

const vert = COMMON + WING_VERT + /* glsl */`
attribute float side; attribute vec4 seed; attribute vec4 trait;
uniform float uT, uAsp, uTan, uFar; uniform vec4 uHole[2]; uniform float uHoleOn; uniform vec4 uPoint;
varying vec3 vN, vV; varying vec2 vUV, vQ; varying float vFog, vHind, vTone;
uniform vec3 uBox;
vec3 route(float t){
  vec4 w = seed * 6.2832; float k = .7 + trait.x * .8;
  return (seed.xyz - .5) * uBox + vec3(
    2.6 * sin(t * .31 * k + w.x) + 1.1 * sin(t * .83 * k + w.y) + (trait.y - .5) * 2.4 * t,
    1.5 * sin(t * .47 * k + w.z) + .55 * sin(t * 1.27 * k + w.w) + .12 * sin(t * 5. + w.x),
    2.2 * sin(t * .27 * k + w.w) + (1.3 + 2.1 * trait.z) * t);
}
void main(){
  vec3 a = route(uT), v = route(uT + .06) - a;
  vec3 c = mod(a + uBox * .5, uBox) - uBox * .5; c.z -= uBox.z * .5 - 6.;
  vec3 f = normalize(v * vec3(1., .8, 1.)), r = normalize(cross(f, vec3(.25 * sin(uT * .9 + seed.x * 6.28), 1., 0.))), u = cross(r, f);
  // take off steeply, body hanging a little below the wings
  f = normalize(f + u * .35); u = cross(r, f);
  float glide = smoothstep(-.2, .5, sin(uT * (.5 + trait.x * .6) + seed.w * 6.28));
  float ph = uT * (9. + 6. * trait.w) + seed.y * 40., S = .46 + .34 * trait.w;
  vec3 q = vec3(position.xy, 0.); float isBody = step(1.5, position.z), h = position.z > .5 ? 1. : 0.;
  vec3 p = isBody > .5 ? vec3(position.x, position.y, position.z - 2.) : bend(position.xy, h, vec4(ph, .30, mix(.16, .85, glide), 1.1), 0.) * vec3(side, 1., 1.);
  vec3 p2 = isBody > .5 ? p + vec3(0, 0, 1) : bend(position.xy + vec2(.02, 0), h, vec4(ph, .30, mix(.16, .85, glide), 1.1), 0.) * vec3(side, 1., 1.);
  vec3 p3 = isBody > .5 ? p : bend(position.xy + vec2(0, .02), h, vec4(ph, .30, mix(.16, .85, glide), 1.1), 0.) * vec3(side, 1., 1.);
  vec3 n = isBody > .5 ? vec3(0, 0, 1) : normalize(cross(p2 - p, p3 - p)) * side;

  vec4 mc = modelViewMatrix * vec4(c, 1.);
  float d = max(-mc.z, .01); vec2 nd = mc.xy / (d * uTan) / vec2(uAsp, 1.);
  // leave clear air around the words, and shy away from the pointer
  for (int i = 0; i < 2; i++) { vec2 z = uHole[i].zw + S * .85 / (d * uTan) / vec2(uAsp, 1.), o = (nd - uHole[i].xy) / z; float l = length(o); if (l < 1.) nd = mix(nd, uHole[i].xy + o / max(l, .02) * (.84 + .16 * l) * z, uHoleOn); }
  vec2 o = (nd - uPoint.xy) * vec2(uAsp, 1.); float l = length(o); nd += o / max(l, .02) / vec2(uAsp, 1.) * uPoint.z * .20 * exp(-l * l * 16.);
  mc.xy = nd * vec2(uAsp, 1.) * d * uTan;

  vec3 w = (r * p.x + f * p.y + u * p.z) * S; vec3 wn = r * n.x + f * n.y + u * n.z;
  vec4 mv = mc + vec4(mat3(modelViewMatrix) * w, 0.);
  vN = mat3(modelViewMatrix) * wn; vV = normalize(-mv.xyz); vUV = isBody > .5 ? vec2(-1.) : wingUV(position.xy, h); vQ = position.xy; vHind = h; vTone = trait.y;
  vFog = smoothstep(uFar * .12, uFar, d);
  gl_Position = projectionMatrix * mv;
  if (d < 3.4) gl_Position = vec4(2., 2., 2., 1.);       // never right in your face
}`;
const frag = COMMON + /* glsl */`
uniform sampler2D uMap; uniform vec3 uFog, uSun; uniform float uDay;
varying vec3 vN, vV; varying vec2 vUV, vQ; varying float vFog, vHind, vTone;
void main(){
  vec3 N = normalize(vN), V = normalize(vV); float up = dot(N, V) > 0. ? 1. : 0.; vec3 Nf = N * (up * 2. - 1.);
  vec3 c = INK * .7;
  if (vUV.x >= 0.) {
    vec3 m = texture2D(uMap, vUV + vec2(0., (1. - up) * .5)).rgb;
    float k = pow(max(dot(Nf, normalize(uSun + V)), 0.), 6.), th = max(-dot(Nf, uSun), 0.), nv = abs(dot(N, V));
    vec3 top = mix(ABYSS + STEEL * .25 * k, irid(.10 + .16 * nv + .85 * k), m.r); top = mix(top, ICE * (.35 + .6 * k), m.b * .8);
    vec3 und = mix(INK, STEEL, .4 + .4 * m.r) * (1. - .6 * m.g) + BLUE * .55 * m.r; und = mix(und, ICE * .6, m.b * .6);
    c = mix(und, top, up) + mix(BLUE, ICE, .3) * th * .38 * (1. - m.g * .8) * (.35 + .65 * texture2D(uMap, vUV).r);
  }
  c = mix(c, uFog, vFog);
  gl_FragColor = vec4(toS(c), 1.);
}`;

export class Swarm {
  constructor(map, low) {
    this.low = low;
    this.u = { uMap: { value: map }, uBox: { value: new T.Vector3(54, 30, 92) }, uT: { value: 40 }, uAsp: { value: 1 }, uTan: { value: 1 }, uFar: { value: 80 }, uFog: { value: new T.Vector3() }, uSun: { value: new T.Vector3(.35, .8, -.3).normalize() }, uDay: { value: 1 },
      uHole: { value: [new T.Vector4(9, 9, 1, 1), new T.Vector4(9, 9, 1, 1)] }, uHoleOn: { value: 0 }, uPoint: { value: new T.Vector4(9, 9, 0, 0) } };
    this.mat = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u, side: T.DoubleSide });
    this.mesh = new T.Mesh(new T.BufferGeometry(), this.mat); this.mesh.frustumCulled = false; this.count = 0;
  }
  setCount(n) {
    n = Math.min(n, 9000); if (n === this.count) return; this.count = n;
    const k = Math.cbrt(Math.max(1, n / 1600)); this.u.uBox.value.set(54 * k, 30 * k, 92 * k);     // more people, more sky, same crowding
    const src = wingMesh(this.low ? 16 : 24, this.low ? 1 : 2), g = new T.InstancedBufferGeometry();
    const P = [...src.attributes.position.array], S = [...src.attributes.side.array], I = [...src.index.array];
    // a slim body: one long diamond, marked with z >= 2
    const b = P.length / 3; [[0, .34, 0], [.05, .06, .03], [0, .06, .09], [-.05, .06, .03], [0, -.62, 0], [0, .06, -.03]].forEach(q => { P.push(q[0], q[1], q[2] + 2.05); S.push(1); });
    [[0, 1, 2], [0, 2, 3], [4, 2, 1], [4, 3, 2], [0, 5, 1], [0, 3, 5], [4, 1, 5], [4, 5, 3]].forEach(t => I.push(...t.map(i => i + b)));
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('side', new T.BufferAttribute(new Float32Array(S), 1)); g.setIndex(I);
    let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, A = new Float32Array(n * 4).map(R), B = new Float32Array(n * 4).map(R);
    g.setAttribute('seed', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('trait', new T.InstancedBufferAttribute(B, 4)); g.instanceCount = n;
    this.mesh.geometry.dispose(); this.mesh.geometry = g;
  }
}
