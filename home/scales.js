// The surface of a wing from a millimetre away. Every scale is a tile that can lift and catch the light,
// so the whole field works as a screen: it plays Autonomous Tag, then Beam.
import * as T from './three.min.js';
import { COMMON } from './glsl.js';

export const TRAIL = 10;
const vert = COMMON + /* glsl */`
attribute vec2 cell; attribute float tip;
uniform float uT, uPeel, uMode, uSwap; uniform vec2 uGrid, uCam; uniform vec3 uDot; uniform vec2 uBots[2]; uniform vec3 uTrail[${TRAIL}]; uniform vec3 uPoint; uniform float uFlash; uniform vec2 uHaze, uCell; uniform float uSize;
varying vec2 vL; varying vec3 vN, vP; varying float vOn, vWarm, vRnd, vFog, vFade, vPool;
float finder(vec2 m){ // the same little code as Beam's icon: three solid corners, the rest keeps changing
  if (m.x < 0. || m.y < 0. || m.x > 4. || m.y > 4.) return -1.;
  float f = step(m.x, 1.) * step(m.y, 1.) + step(3., m.x) * step(m.y, 1.) + step(m.x, 1.) * step(3., m.y);
  return f;
}
float code(vec2 m, float n){ float f = finder(m); return f < 0. ? 0. : f > .5 ? 1. : step(.5, hash(m * 7.3 + n * 3.1)); }
void main(){
  vec2 c = cell; c.y = mod(c.y - uCam.y, uGrid.y) + uCam.y - uGrid.y - 5.;            // rows wrap round so the wing never ends
  float rowId = floor(mod(c.y / .82 + .5, 997.)), rnd = hash(vec2(cell.x * 3.7, cell.y)), rnd2 = hash(cell + 9.1);
  vec2 s = vec2(c.x, c.y - uCam.y);                                                   // place on the "screen"
  // tag: a bright runner, its wake, two hunters
  float d = length(s - uDot.xy), tag = 1.5 * exp(-d * d / .75), ice = 0.;
  for (int i = 0; i < ${TRAIL}; i++) { vec2 q = s - uTrail[i].xy; tag += uTrail[i].z * .55 * exp(-dot(q, q) / .22); }
  for (int i = 0; i < 2; i++) { float b = length(s - uBots[i]); ice += exp(-pow((b - 1.45) / .30, 2.)) + .9 * exp(-b * b / .30); }
  float ring = uDot.z * 9.; tag += (1. - uDot.z) * 1.2 * exp(-pow((d - ring) / .8, 2.)) * step(.001, uDot.z);
  // beam: big blocks of scales flip between light and dark
  vec2 m = floor(vec2((s.x + uFlash) / uCell.x, (s.y + 22.) / uCell.y)); float beat = uT * 1.7, n = floor(beat), fl = smoothstep(0., .4, fract(beat) * 1.7 - .13 * length(m - 2.));
  float qr = mix(code(m, n - 1.), code(m, n), fl);
  float on = mix(max(tag, ice * .74), qr * .95, uMode), warm = mix(clamp(tag, 0., 1.), .55 * qr, uMode); on *= uSwap; warm *= uSwap;
  float wave = .5 + .5 * sin(s.x * .35 - s.y * .5 + uT * .9 + 1.5 * sin(s.x * .13 + uT * .3));
  float pd = length(s - uPoint.xy), touch = uPoint.z * exp(-pd * pd / 5.);
  float lift =   .07 + .09 * wave + .07 * rnd * rnd + mix(.20, .02, uMode) * min(on, 1.2) + .80 * touch;
  // peeling: scales let go one by one and blow away upward
  float go = clamp(uPeel * 2.1 - rnd * .75 - (s.y + uGrid.y + 5.) / uGrid.y * .35, 0., 1.2);
  vec3 p = position; float v = p.y, x = p.x;                                          // y runs root 0 to tip 1
  float len = 2.35 * (.92 + .16 * rnd2);
  vec3 q = vec3(x * (.82 + .30 * sin(min(v * 1.25 + .25, 1.) * PI * .5)) * 1.22, .11 * (1. - 4. * x * x) * sin(v * PI * .85 + .3) + .05 * v * v, (v + tip * .045 * smoothstep(.8, 1., v)) * len);
  q *= uSize;
  float ca = cos(lift), sa = sin(lift); q.yz = vec2(q.y * ca + q.z * sa, q.z * ca - q.y * sa);
  float ro = (rnd - .5) * .16; q.xy = vec2(q.x * cos(ro) - q.y * sin(ro), q.x * sin(ro) + q.y * cos(ro));
  float g = go * go; float sp = g * (3. + 5. * rnd), c1 = cos(sp), s1 = sin(sp); q.yz = mat2(c1, s1, -s1, c1) * q.yz; q.xy = mat2(cos(sp * .7), sin(sp * .7), -sin(sp * .7), cos(sp * .7)) * q.xy;
  q *= 1. - .55 * min(go, 1.);
  vec3 w = q + vec3(c.x + (rnd - .5) * .07, (rnd2 - .5) * .04 + .10 * wave, c.y);
  w += vec3((rnd2 - .5) * 9. + 2. * sin(go * 5. + rnd * 6.), 15. + 9. * rnd, 5. * (rnd - .3)) * g;
  // normal from the same maths, cheaply: flat tile tilted by lift, arched across
  vec3 nn = normalize(vec3(x * 1.15, 1., -.16 * cos(v * 2.8))); nn.yz = vec2(nn.y * ca - nn.z * sa * -1., nn.z * ca - nn.y * sa); nn.xy = vec2(nn.x * cos(ro) - nn.y * sin(ro), nn.x * sin(ro) + nn.y * cos(ro));
  nn.yz = mat2(c1, s1, -s1, c1) * nn.yz;
  vec4 mv = modelViewMatrix * vec4(w, 1.);
  vL = vec2(x, v); vN = mat3(modelViewMatrix) * nn; vP = mv.xyz; vOn = on + touch * .42; vPool = exp(-dot((s - vec2(2.5, -15.5)) * vec2(.085, .13), (s - vec2(2.5, -15.5)) * vec2(.085, .13))) + .35 * touch + .5 * min(go, 1.); vWarm = warm; vRnd = rnd; vFog = smoothstep(uHaze.x, uHaze.y, -mv.z); vFade = smoothstep(.72, 1.1, go);
  gl_Position = projectionMatrix * mv;
}`;
const frag = COMMON + /* glsl */`
uniform vec3 uFog, uSun; 
varying vec2 vL; varying vec3 vN, vP; varying float vOn, vWarm, vRnd, vFog, vFade, vPool;
void main(){
  if (hash(gl_FragCoord.xy) < vFade) discard;
  vec3 V = normalize(-vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N;
  // ridges run the length of a real scale, joined by finer ribs. That spacing is what makes the blue.
  float rx = vL.x * 40., fr = 1. - smoothstep(.25, .8, fwidth(rx)), ridge = sin(rx * 6.2832 * .5), ry = vL.y * 60., fy = 1. - smoothstep(.25, .8, fwidth(ry));
  N = normalize(N + vec3(ridge * .24 * fr, 0., sin(ry * 6.2832) * .08 * fy));
  float nv = max(dot(N, V), 0.), k = max(dot(N, normalize(uSun + V)), 0.);
  float base = smoothstep(.0, .75, vL.y);                                              // tucked under its neighbours, so darker
  float t = (.05 + .05 * nv + .80 * pow(k, 9.) + .16 * vRnd * vRnd) * (.10 + .90 * base * base) * (.86 + .14 * ridge * fr) * (.20 + .52 * vPool);
  float o = clamp(vOn, 0., 1.6);
  t = t * (1. + .6 * o) + o * (.56 + .30 * vL.y) * (.30 + .70 * base) + vWarm * (.38 + .34 * vRnd) * base;
  vec3 c = irid(t); c += ICE * smoothstep(.10, .0, 1. - vL.y) * (.04 + .55 * k * k) * (.25 + .75 * vPool);
  c = mix(c, uFog, vFog * (1. - .35 * min(o, 1.)));
  gl_FragColor = vec4(toS(c), 1.);
}`;

export class Scales {
  constructor(low) {
    const k = low ? .68 : 1, cols = low ? 66 : 88, rows = low ? 92 : 74, NX = low ? 6 : 8, NY = low ? 3 : 5, dx = .60 * k, dz = .50 * k;
    const pos = [], tip = [], idx = [], teeth = [-.9, .2, -.2, .7, 0, 1, .1, .6, -.3, .3, -.9];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = i / NX - .5; pos.push(x, j / NY, 0); tip.push(teeth[Math.round(i / NX * 10)] - 5 * Math.pow(Math.abs(x) * 1.55, 3)); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.InstancedBufferGeometry(), cell = [];
    for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < cols; i++) cell.push((i - cols / 2 + (j % 2) * .5) * dx, j * dz);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('tip', new T.BufferAttribute(new Float32Array(tip), 1)); g.setIndex(idx);
    g.setAttribute('cell', new T.InstancedBufferAttribute(new Float32Array(cell), 2)); g.instanceCount = cols * rows;
    this.u = { uT: { value: 0 }, uPeel: { value: 0 }, uMode: { value: 0 }, uSwap: { value: 0 }, uGrid: { value: new T.Vector2(cols * dx, rows * dz) }, uCam: { value: new T.Vector2() }, uDot: { value: new T.Vector3(0, -12, 0) }, uBots: { value: [new T.Vector2(-5, -12), new T.Vector2(5, -12)] },
      uTrail: { value: Array.from({ length: TRAIL }, () => new T.Vector3(0, -12, 0)) }, uPoint: { value: new T.Vector3(0, -12, 0) }, uFlash: { value: 5.1 }, uFog: { value: new T.Vector3() }, uSun: { value: new T.Vector3(.25, .62, -.74).normalize() }, uSize: { value: .64 * k }, uCell: { value: new T.Vector2(1.8, 2.2) }, uHaze: { value: new T.Vector2(12, 34) } };
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u, side: T.DoubleSide })); this.mesh.frustumCulled = false;
    this.run = { x: 1, y: -16, a: .6, clock: 3 }; this.pop = 0; this.acc = 0; this.wide = 5.5;
  }
  // two hunters: one goes where the runner is, one goes where it will be
  tick(dt) {
    this.u.uT.value += dt; this.acc += Math.min(dt, .1);
    const r = this.run, B = this.u.uBots.value, D = this.u.uDot.value, tr = this.u.uTrail.value, W = this.wide, y0 = -19.5, y1 = -11;
    while (this.acc > 1 / 60) {
      this.acc -= 1 / 60; r.clock += .024;
      r.a += (Math.sin(r.clock * 1.7) * .16 + Math.sin(r.clock * .6) * .08) * .5;
      const sp = .068 + .028 * Math.sin(r.clock * 2.3), vx = Math.cos(r.a) * sp, vy = Math.sin(r.a) * sp; r.x += vx; r.y += vy;
      if (Math.abs(r.x) > W) { r.a = Math.PI - r.a; r.x = Math.sign(r.x) * W; } if (r.y < y0 || r.y > y1) { r.a = -r.a; r.y = Math.max(y0, Math.min(y1, r.y)); }
      const go = (b, tx, ty) => { const l = Math.hypot(tx - b.x, ty - b.y) || 1, k = Math.min(1, l / 1.5); b.x += (tx - b.x) / l * .062 * k; b.y += (ty - b.y) / l * .062 * k; };
      go(B[0], Math.max(-W, Math.min(W, r.x + vx * 34)), r.y + vy * 34); go(B[1], r.x, r.y);
      const sx = B[1].x - B[0].x, sy = B[1].y - B[0].y, sl = Math.hypot(sx, sy) || 1; if (sl < 3.6) { const k = (3.6 - sl) * .03; B[0].x -= sx / sl * k; B[0].y -= sy / sl * k; B[1].x += sx / sl * k; B[1].y += sy / sl * k; }
      if (this.pop > 0) { this.pop += 1 / 42; if (this.pop >= 1) { this.pop = 0; r.x = -Math.sign(B[0].x + B[1].x || 1) * W * .9; r.y = B[0].y < -16 ? y1 : y0; tr.forEach(t => t.set(r.x, r.y, 0)); } }
      else if (B.some(b => Math.hypot(b.x - r.x, b.y - r.y) < .85)) this.pop = .02;
      if (this.pop > 0) { r.x -= vx; r.y -= vy; }
      this.n = (this.n || 0) + 1; if (this.n % 7 === 0) { for (let i = tr.length - 1; i > 0; i--) tr[i].copy(tr[i - 1]); tr[0].set(r.x, r.y, 1); tr.forEach((t, i) => { t.z = Math.min(t.z, 1 - i / tr.length) * (this.pop ? .7 : 1); }); }
    }
    D.set(r.x, r.y, this.pop);
  }
}
