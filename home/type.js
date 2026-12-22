// The big headlines are real text in the page. This draws the same letters, pixel for pixel, into the 3D scene,
// so butterflies can pass in front of them, behind them, and drop a shadow on them.
import * as T from './three.min.js';
import { COMMON } from './glsl.js';

const vert = /* glsl */`varying vec2 vUv, vS; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vS = mv.xy; gl_Position = projectionMatrix * mv; }`;
const frag = COMMON + /* glsl */`
uniform sampler2D uText, uShade; uniform vec3 uCol, uLamp; uniform vec2 uHalf; uniform float uIn, uOut, uLit; varying vec2 vUv, vS;
void main(){
  float a = texture2D(uText, vUv).a; if (a < .004) discard;
  vec2 s = vS / uHalf * .5 + .5; float sh = 0.; for (int i = 0; i < 5; i++) sh += texture2D(uShade, s + vec2(cos(float(i) * 1.257), sin(float(i) * 1.257)) * .006, 2.2).r; sh /= 5.;
  float d = length(vS - uLamp.xy) / uHalf.y, lamp = mix(1., .34 + .80 * exp(-d * d * uLamp.z), uLit);
  float n = noise(vS * 3.1) * .35, w = smoothstep(0., .5, uIn * 1.9 - d * .42 - n) * (1. - smoothstep(0., .5, uOut * 1.7 - (1.2 - d * .5) * .2 - n * .25));
  gl_FragColor = vec4(toS(uCol * lamp * mix(1., mix(.13, 1., sh), uLit)), a * w);
}`;

export class Line {
  constructor(el, z, shade) {
    this.el = el; this.z = z; this.cv = document.createElement('canvas'); this.tex = new T.CanvasTexture(this.cv); this.tex.generateMipmaps = false; this.tex.minFilter = T.LinearFilter; this.tex.premultiplyAlpha = false;
    this.u = { uText: { value: this.tex }, uShade: { value: shade }, uCol: { value: new T.Vector3(1, 1, 1) }, uLamp: { value: new T.Vector3(0, 0, .5) }, uHalf: { value: new T.Vector2(1, 1) }, uIn: { value: 0 }, uOut: { value: 0 }, uLit: { value: 1 } };
    this.mesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u, transparent: true, depthWrite: false })); this.mesh.renderOrder = 5; this.mesh.frustumCulled = false;
  }
  layout(W, H, tan, dpr) {
    const cs = getComputedStyle(this.el), node = this.el.firstChild, r = document.createRange(), size = parseFloat(cs.fontSize), pad = size * .35; r.selectNodeContents(this.el);
    const box = r.getBoundingClientRect(), cv = this.cv, k = Math.min(dpr, 4000 / (box.width + pad * 2)), g = cv.getContext('2d');
    cv.width = Math.ceil((box.width + pad * 2) * k); cv.height = Math.ceil((box.height + pad * 2) * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 9999, 9999); g.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    const m = g.measureText('H'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent, base = (box.height - asc - desc) / 2 + asc;
    // letter by letter, where the browser itself put them (keeps kerning and tracking)
    [...node.data].forEach((ch, i) => { r.setStart(node, i); r.setEnd(node, i + 1); g.fillText(ch, r.getBoundingClientRect().left - box.left + pad, base + pad); });
    this.tex.dispose(); this.tex.needsUpdate = true;
    const hy = tan * -this.z, u = 2 * hy / H, w = cv.width / k, h = cv.height / k;
    this.mesh.scale.set(w * u, h * u, 1); this.home = [(box.left - pad + w / 2 - W / 2) * u, (H / 2 - (box.top - pad + h / 2)) * u]; this.mesh.position.set(...this.home, this.z); this.u.uHalf.value.set(hy * W / H, hy);
  }
}
