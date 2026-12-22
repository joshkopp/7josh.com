// Everything that isn't a butterfly: the air, the dust their wings move, and the 7 from the logo.
import * as T from './three.min.js';
import { COMMON } from './glsl.js';

export function makeSky() {
  const u = { uMix: { value: new T.Vector4(1, 0, 0, 0) }, uLamp: { value: new T.Vector3(0, 0, 1) }, uAsp: { value: 1 }, uHor: { value: 1 }, uT: { value: 0 }, uFog: { value: new T.Vector3() } };
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1., 1.); }`,
    fragmentShader: COMMON + /* glsl */`
    uniform vec4 uMix; uniform vec3 uLamp, uFog; uniform float uAsp, uHor, uT; varying vec2 v;
    void main(){
      vec2 p = v * vec2(uAsp, 1.); float dith = (hash(gl_FragCoord.xy) - .5) / 170.;
      // night: one lamp behind the butterfly, beams fanning down through the dust
      vec2 q = p - uLamp.xy; float d = length(q), a = atan(q.x, -q.y);
      float beam = noise(vec2(a * 5. + uT * .05, uT * .04)) * .6 + noise(vec2(a * 13. - uT * .07, 3.)) * .4;
      vec3 night = mix(ABYSS * .55, INK, smoothstep(1.3, -1., v.y) * .5) + (STEEL * .55 * exp(-d * d * 1.5) + BLUE * .20 * exp(-d * 2.1) * (.55 + .9 * beam)) * uLamp.z;
      // day: pale sun up and to the right, ice everywhere else
      float s = length(p - vec2(uAsp * .55, .95)); vec3 day = mix(ICE, FOAM, exp(-s * s * .85) * uMix.w); day = mix(day, mix(ICE, BLUE, .42), smoothstep(.2, -1.5, v.y) * .75);
      // dusk: the last light lying along the edge of the wing
      float h = v.y - uHor; vec3 dusk = mix(uFog, INK * .45, smoothstep(0., .75, h)); dusk = mix(dusk, ABYSS * .5, smoothstep(-.62, -.95, h)); dusk += ICE * .34 * exp(-abs(h) * 9.) * exp(-pow(p.x - .25, 2.) * .55) + BLUE * .24 * exp(-abs(h) * 4.2);
      vec3 c = night * uMix.x + day * uMix.y + dusk * uMix.z;
      gl_FragColor = vec4(toS(c) + dith, 1.);
    }` }));
  mesh.renderOrder = -10; mesh.frustumCulled = false; return { mesh, u };
}

export function makeVeil(col) {
  const u = { uA: { value: 0 }, uC: { value: new T.Vector3(...col) } };
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: COMMON + `uniform float uA; uniform vec3 uC; void main(){ gl_FragColor = vec4(toS(uC), uA); }` }));
  mesh.renderOrder = 99; mesh.frustumCulled = false; return { mesh, u };
}

export class Dust {
  constructor(n) {
    this.n = n; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.s = new Float32Array(n); const g = new T.BufferGeometry();
    for (let i = 0; i < n; i++) { this.p.set([(Math.random() - .5) * 11, (Math.random() - .5) * 6, -13 + Math.random() * 10.5], i * 3); this.s[i] = Math.random(); }
    g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('s', new T.BufferAttribute(this.s, 1));
    this.u = { uA: { value: 1 }, uH: { value: 900 }, uLamp: { value: new T.Vector3() } };
    this.mesh = new T.Points(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute float s; uniform float uH; uniform vec3 uLamp; varying float a, b; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); float blur = abs(m.z + 9.) * .012; float r = .010 + .014 * s * s + blur; a = (.35 + .65 * s) * pow(.022 / (.018 + blur), 1.7) * exp(-dot(m.xy - uLamp.xy, m.xy - uLamp.xy) * .10); b = blur; gl_Position = projectionMatrix * m; gl_PointSize = max(1.5, r * uH / -m.z * 3.7); }`,
      fragmentShader: COMMON + `uniform float uA; varying float a, b; void main(){ float d = length(gl_PointCoord - .5) * 2.; float k = mix(exp(-d * d * 5.), smoothstep(1., .82, d) * .6, smoothstep(.02, .06, b)); gl_FragColor = vec4(toS(ICE) * k * a * uA, 1.); }` }));
    this.mesh.renderOrder = 8; this.mesh.frustumCulled = false; this.t = 0;
  }
  // wings push air: each stroke shoves nearby dust out and away
  tick(dt, bf, gust) {
    const { p, v, n } = this; this.t += dt; const t = this.t, h = bf.pos, k = Math.exp(-dt * 1.5), S = bf.group.scale.x;
    for (let i = 0; i < n; i++) {
      const j = i * 3, dx = p[j] - h.x, dy = p[j + 1] - h.y, dz = p[j + 2] - h.z, d2 = dx * dx + dy * dy + dz * dz + .05, f = gust * S * Math.exp(-d2 * .55) * dt / Math.sqrt(d2);
      v[j] = v[j] * k + dx * f * 5 + bf.vel.x * f * .5 + Math.sin(p[j + 1] * .9 + t * .3 + i) * .05 * dt; v[j + 1] = v[j + 1] * k + dy * f * 3 - f * 1.6 + bf.vel.y * f * .5 - .012 * dt + Math.cos(p[j] * .7 + t * .23 + i) * .05 * dt; v[j + 2] = v[j + 2] * k + dz * f * 4;
      p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt;
      if (p[j + 1] < -3.4) p[j + 1] = 3.4; if (p[j + 1] > 3.5) p[j + 1] = -3.3; if (p[j] < -6) p[j] = 6; if (p[j] > 6) p[j] = -6; if (p[j + 2] > -1.5) p[j + 2] = -13; if (p[j + 2] < -13.5) p[j + 2] = -2;
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}

// The logo's 7, given thickness. Same path as the svg: M36 22 H80 L56.5 63 C50.5 73.4 40 89 23 80
export function makeSeven() {
  const pts = [[36, 22], [80, 22], [56.5, 63]], B = [[56.5, 63], [50.5, 73.4], [40, 89], [23, 80]], W = 5;
  for (let i = 1; i <= 40; i++) { const t = i / 40, s = 1 - t; pts.push([0, 1].map(k => s * s * s * B[0][k] + 3 * s * s * t * B[1][k] + 3 * s * t * t * B[2][k] + t * t * t * B[3][k])); }
  const L = [], R = [], dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  pts.forEach((p, i) => {
    const a = i ? dir(pts[i - 1], p) : dir(p, pts[1]), b = i < pts.length - 1 ? dir(p, pts[i + 1]) : a, n1 = [-a[1], a[0]], n2 = [-b[1], b[0]], m = [n1[0] + n2[0], n1[1] + n2[1]], k = 2 * W / (m[0] * m[0] + m[1] * m[1]);
    L.push([p[0] + m[0] * k, p[1] + m[1] * k]); R.push([p[0] - m[0] * k, p[1] - m[1] * k]);
  });
  const sh = new T.Shape(); [...L, ...R.reverse()].forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0] - 50, 50 - p[1]));
  const geo = new T.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: true, bevelThickness: .7, bevelSize: .5, bevelOffset: -.5, bevelSegments: 3, curveSegments: 1 }); geo.translate(0, 0, -9);
  const u = { uIn: { value: 0 }, uKey: { value: new T.Vector3(.5, .7, .55).normalize() }, uFly: { value: new T.Vector4(0, 0, -9, 1) } };
  const mat = dot => new T.ShaderMaterial({ uniforms: { ...u, uDotty: { value: dot } }, side: T.DoubleSide, vertexShader: `varying vec3 vN, vP; varying vec2 vO; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vP = m.xyz; vN = normalMatrix * normal; vO = position.xy; gl_Position = projectionMatrix * m; }`,
    fragmentShader: COMMON + /* glsl */`
    uniform float uIn, uDotty; uniform vec3 uKey; uniform vec4 uFly; varying vec3 vN, vP; varying vec2 vO;
    void main(){
      vec3 N = normalize(vN), V = normalize(-vP); if (dot(N, V) < 0.) N = -N;
      float sweep = uIn * 2.6 - (vO.x + 50.) / 100. - (50. - vO.y) / 110. * .8, lit = smoothstep(0., .5, sweep);
      float d = max(dot(N, uKey), 0.), s = pow(max(dot(N, normalize(uKey + V)), 0.), 30.), rim = pow(1. - max(dot(N, V), 0.), 3.);
      vec3 col = mix(FOAM, ICE, uDotty), c = col * (.05 + 1.12 * d) + col * s * .3 + BLUE * rim * .5;
      vec3 q = vP - uFly.xyz + vec3(.10, .16, 0.) * uFly.w; c *= 1. - .62 * exp(-dot(q.xy, q.xy) / (uFly.w * uFly.w * .55)) * smoothstep(1.6, .1, abs(q.z)) * (1. - uDotty);
      c *= mix(.24 + .95 * exp(-dot(q.xy, q.xy) / (uFly.w * uFly.w * 26.)), 1.1, uDotty); c = mix(ABYSS * .8 + STEEL * rim * .5, c, lit); if (uIn < .001) discard;
      gl_FragColor = vec4(toS(c), 1.);
    }` });
  const g = new T.Group(), seven = new T.Mesh(geo, mat(0)), dot = new T.Mesh(new T.SphereGeometry(7, 48, 32), mat(1)); dot.position.set(-28, 28, -4); g.add(seven, dot);
  return { g, u, dot, seat: new T.Vector3(-28, 28, 3) };
}
