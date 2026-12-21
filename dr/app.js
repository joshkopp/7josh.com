// Dot Runner: a pan-tilt camera tries to keep a runaway dot centered.
import * as T from './three.min.js';
import * as E from './engine.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};
const newSeed = () => 10000 + Math.floor(Math.random() * 90000);
const has = (o, k) => k != null && Object.prototype.hasOwnProperty.call(o, k);

// ---------------- state ----------------
const qs = new URLSearchParams(location.search);
const S = {
  seed: (() => { const n = parseInt(qs.get('seed'), 10); return n > 0 && n < 1e9 ? n : newSeed(); })(),
  rig: has(E.RIGS, qs.get('rig')) ? qs.get('rig') : 'cinema',
  mode: has(E.MODES, qs.get('mode')) ? qs.get('mode') : 'predictive',
  diff: has(E.DIFFS, qs.get('diff')) ? qs.get('diff') : 'normal',
  zoom: clamp(parseFloat(qs.get('zoom')) || 85, E.ZOOM_MIN, E.ZOOM_MAX),
  autoZoom: true,
  custom: false,
  view: 'studio', // which view is big: studio | camera
  phase: 'practice', // practice | countdown | take | result
  speed: 1,
};
S.spec = Object.assign({}, E.RIGS[S.rig]);
if (S.mode === 'you') S.view = 'camera';
const gainMem = {};
const gainsFor = (rig = S.rig, mode = S.mode) => {
  const k = rig + '/' + mode;
  return gainMem[k] || (gainMem[k] = E.defaultGains(rig, mode === 'you' ? 'predictive' : mode));
};

const app = $('#app');
const stage = $('#stage');
const glc = $('#gl');
const hud = $('#hud');
const hx = hud.getContext('2d');

// ---------------- three.js ----------------
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.body.classList.add('nogl');
  throw e;
}
const small = matchMedia('(max-width: 860px)').matches;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.autoClear = false;
renderer.localClippingEnabled = true;
renderer.shadowMap.autoUpdate = false; // one shadow pass per frame, shared by both views
const aniso = renderer.capabilities.getMaxAnisotropy();

const STUDIO = 1; // layer only the outside view sees (rig model, overlays, trails)
const scene = new T.Scene();
scene.background = new T.Color(0x0a090e);
scene.fog = new T.Fog(0x0a090e, 15, 32);

scene.add(new T.HemisphereLight(0xedf3f7, 0x0d1420, 0.75));
const key = new T.SpotLight(0xeaf1f6, 520, 0, 0.62, 0.8, 2);
key.position.set(-3.4, 6.4, 7.6);
key.target.position.set(0.2, 2.0, 0);
key.castShadow = true;
key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
key.shadow.bias = -0.0003;
key.shadow.normalBias = 0.01;
key.shadow.radius = 3;
key.shadow.camera.near = 3;
key.shadow.camera.far = 22;
key.shadow.camera.layers.enable(STUDIO);
scene.add(key, key.target);
const rim = new T.DirectionalLight(0xc9d4ff, 0.55);
rim.position.set(6, 3.5, 4);
scene.add(rim);
// a warm practical behind the camera rig so it doesn't vanish into the dark
const rigLight = new T.PointLight(0xd6e4ee, 7, 7, 1.6);
rigLight.position.set(1.4, 2.7, 8.6);
scene.add(rigLight);

function sevenPath(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  g.beginPath(); g.moveTo(36, 22); g.lineTo(80, 22); g.lineTo(56.5, 63); g.bezierCurveTo(50.5, 73.4, 40, 89, 23, 80);
  g.restore();
}

const wallCanvas = document.createElement('canvas');
function drawWall() {
  const PX = 256, Wm = E.WALL.w, Hm = E.WALL.h;
  const c = wallCanvas;
  c.width = Wm * PX; c.height = Hm * PX;
  const g = c.getContext('2d');
  const X = (x) => (x + Wm / 2) * PX, Y = (y) => (Hm - y) * PX;
  g.fillStyle = '#e6dfd2'; g.fillRect(0, 0, c.width, c.height);
  const rg = g.createRadialGradient(X(0), Y(2.4), 80, X(0), Y(2.4), 1300);
  rg.addColorStop(0, 'rgba(255,255,255,0.12)'); rg.addColorStop(1, 'rgba(70,58,48,0.18)');
  g.fillStyle = rg; g.fillRect(0, 0, c.width, c.height);
  const lines = (step, w, col) => {
    g.lineWidth = w; g.strokeStyle = col; g.beginPath();
    for (let x = -Wm / 2; x <= Wm / 2 + 1e-6; x += step) { g.moveTo(X(x), 0); g.lineTo(X(x), c.height); }
    for (let y = 0; y <= Hm + 1e-6; y += step) { g.moveTo(0, Y(y)); g.lineTo(c.width, Y(y)); }
    g.stroke();
  };
  lines(0.25, 2, 'rgba(48,40,36,0.11)');
  lines(1, 4, 'rgba(48,40,36,0.26)');
  // registration crosses + coordinates at each metre
  g.strokeStyle = 'rgba(14,22,34,0.7)'; g.lineWidth = 4.5;
  g.fillStyle = 'rgba(14,22,34,0.55)'; g.font = '600 27px "Familjen Grotesk", sans-serif';
  for (let x = -3; x <= 3; x++) for (let y = 1; y <= 4; y++) {
    g.beginPath(); g.moveTo(X(x) - 18, Y(y)); g.lineTo(X(x) + 18, Y(y)); g.moveTo(X(x), Y(y) - 18); g.lineTo(X(x), Y(y) + 18); g.stroke();
    g.fillText(`${x > 0 ? '+' : ''}${x}  ${y}`, X(x) + 12, Y(y) - 12);
  }
  // rulers along the bottom and left edge, 10 cm ticks
  g.strokeStyle = 'rgba(14,22,34,0.45)'; g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 80; i++) { const x = -4 + i * 0.1, l = i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 11; g.moveTo(X(x), c.height); g.lineTo(X(x), c.height - l); }
  for (let i = 0; i <= 45; i++) { const y = i * 0.1, l = i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 11; g.moveTo(0, Y(y)); g.lineTo(l, Y(y)); }
  g.stroke();
  // corner brackets
  g.strokeStyle = 'rgba(14,22,34,0.7)'; g.lineWidth = 6;
  const cb = (x, y, sx, sy) => { g.beginPath(); g.moveTo(x + sx * 70, y); g.lineTo(x, y); g.lineTo(x, y + sy * 70); g.stroke(); };
  cb(46, 46, 1, 1); cb(c.width - 46, 46, -1, 1); cb(46, c.height - 46, 1, -1); cb(c.width - 46, c.height - 46, -1, -1);
  // name plate
  g.fillStyle = 'rgba(14,22,34,0.16)';
  g.font = '800 84px "Martian Mono", ui-monospace, monospace';
  g.fillText('DOT RUNNER', X(-3.85), Y(0.32));
  g.fillStyle = 'rgba(14,22,34,0.32)';
  g.font = '700 22px "Familjen Grotesk", sans-serif';
  g.fillText('STAGE 7  ·  8.0 × 4.5 M  ·  GRID 25 CM', X(-3.83), Y(0.12));
  // the 7josh mark, top right, with its dot missing (it's out running)
  g.lineWidth = 12; g.strokeStyle = 'rgba(14,22,34,0.5)'; g.lineCap = 'butt';
  sevenPath(g, X(3.35), Y(4.33), 120); g.stroke();
  g.lineWidth = 3; g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,68,51,0.7)';
  g.beginPath(); g.arc(X(3.35) + 26, Y(4.33) + 26, 10, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  return c;
}

const wallTex = new T.CanvasTexture(drawWall());
wallTex.colorSpace = T.SRGBColorSpace;
wallTex.anisotropy = aniso;
// redraw the wall labels once the site fonts are in
if (document.fonts && document.fonts.load) {
  Promise.all([document.fonts.load('800 60px "Martian Mono"'), document.fonts.load('600 20px "Familjen Grotesk"')])
    .then(() => { drawWall(); wallTex.needsUpdate = true; }).catch(() => {});
}
const wall = new T.Mesh(new T.PlaneGeometry(E.WALL.w, E.WALL.h), new T.MeshStandardMaterial({ map: wallTex, roughness: 0.93 }));
wall.position.set(0, E.WALL.h / 2, 0);
wall.receiveShadow = true;
scene.add(wall);

const mTrim = new T.MeshStandardMaterial({ color: 0x1b1921, roughness: 0.55, metalness: 0.4 });
const addBox = (w, h, d, mat, x, y, z, parent = scene) => {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
};
addBox(E.WALL.w + 0.16, 0.08, 0.12, mTrim, 0, E.WALL.h + 0.04, -0.02);
addBox(0.08, E.WALL.h + 0.08, 0.12, mTrim, -E.WALL.w / 2 - 0.04, E.WALL.h / 2, -0.02);
addBox(0.08, E.WALL.h + 0.08, 0.12, mTrim, E.WALL.w / 2 + 0.04, E.WALL.h / 2, -0.02);
addBox(E.WALL.w + 0.16, 0.05, 0.14, mTrim, 0, 0.025, 0.0);

const back = new T.Mesh(new T.PlaneGeometry(44, 16), new T.MeshStandardMaterial({ color: 0x121019, roughness: 1 }));
back.position.set(0, 8, -0.7);
scene.add(back);
function drawFloor() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#17141d'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(230,233,233,0.05)'; g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 1024; i += 128) { g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); }
  g.stroke();
  return c;
}
const floorTex = new T.CanvasTexture(drawFloor());
floorTex.colorSpace = T.SRGBColorSpace; floorTex.anisotropy = aniso;
floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(5.5, 5.5);
const floor = new T.Mesh(new T.PlaneGeometry(44, 44), new T.MeshStandardMaterial({ map: floorTex, roughness: 0.8, metalness: 0.1 }));
floor.rotation.x = -Math.PI / 2;
floor.position.z = 10;
floor.receiveShadow = true;
scene.add(floor);

{
  const tape = new T.MeshBasicMaterial({ color: 0xff4433, toneMapped: false, transparent: true, opacity: 0.85 });
  for (const [w, d, x, z] of [[0.5, 0.05, 0, 0], [0.05, 0.5, 0, 0]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), tape);
    m.rotation.x = -Math.PI / 2; m.position.set(E.CAM.x + x, 0.003, E.CAM.z + z); scene.add(m);
  }
}
function strut(a, b, r, mat) {
  const d = new T.Vector3().subVectors(b, a);
  const m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 12), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true;
  return m;
}
const mMetal = new T.MeshStandardMaterial({ color: 0x55505f, roughness: 0.32, metalness: 0.7 });
const mBody = new T.MeshStandardMaterial({ color: 0x2b2833, roughness: 0.45, metalness: 0.3 });
const mBone = new T.MeshStandardMaterial({ color: 0xe8e1d5, roughness: 0.5 });
const mRubber = new T.MeshStandardMaterial({ color: 0x0e0d12, roughness: 0.92 });

// ---- the dot ----
const dotG = new T.Group();
scene.add(dotG);
const puck = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.036, 48), [
  new T.MeshStandardMaterial({ color: 0xa8261b, roughness: 0.5 }),
  new T.MeshBasicMaterial({ color: 0xff4433, toneMapped: false }),
  new T.MeshBasicMaterial({ color: 0xff4433, toneMapped: false }),
]);
puck.rotation.x = Math.PI / 2;
puck.position.z = 0.019;
puck.castShadow = true;
dotG.add(puck);

// ---- studio-only overlays on the wall (dark ink so they read on the light wall) ----
const wallClip = [
  new T.Plane(new T.Vector3(1, 0, 0), E.WALL.w / 2), new T.Plane(new T.Vector3(-1, 0, 0), E.WALL.w / 2),
  new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Plane(new T.Vector3(0, -1, 0), E.WALL.h),
];
const mInk = new T.MeshBasicMaterial({ color: 0x0a0f19, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, clippingPlanes: wallClip });
const zone = new T.Mesh(new T.RingGeometry(E.CENTER_M - 0.012, E.CENTER_M, 72), mInk);
const pip = new T.Mesh(new T.CircleGeometry(0.016, 24), mInk);
// the camera's frame on the wall: four corner brackets + a faint tint
const brGeo = new T.BufferGeometry();
brGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(8 * 4 * 3), 3));
{
  const idx = [];
  for (let q = 0; q < 8; q++) { const o = q * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  brGeo.setIndex(idx);
}
const frameBr = new T.Mesh(brGeo, new T.MeshBasicMaterial({ color: 0x0a0f19, transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide, toneMapped: false, clippingPlanes: wallClip }));
const fillGeo = new T.BufferGeometry();
fillGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3));
fillGeo.setIndex([0, 1, 2, 0, 2, 3]);
const frameFill = new T.Mesh(fillGeo, new T.MeshBasicMaterial({ color: 0x0a0f19, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, toneMapped: false, clippingPlanes: wallClip }));
const errGeo = new T.BufferGeometry();
errGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
const errLine = new T.Line(errGeo, new T.LineBasicMaterial({ color: 0xff4433, transparent: true, opacity: 0.95, toneMapped: false }));
for (const o of [zone, pip, frameBr, frameFill, errLine]) {
  o.layers.set(STUDIO); o.frustumCulled = false; o.renderOrder = 2; scene.add(o);
}
// write the corner brackets of a quad (corners c[0..3] as x,y pairs) into the bracket geometry
function writeBrackets(c, len, w) {
  const a = brGeo.attributes.position.array;
  let q = 0;
  const put = (x0, y0, x1, y1, nx, ny) => {
    const o = q * 12;
    a[o] = x0; a[o + 1] = y0; a[o + 3] = x1; a[o + 4] = y1;
    a[o + 6] = x1 + nx * w; a[o + 7] = y1 + ny * w; a[o + 9] = x0 + nx * w; a[o + 10] = y0 + ny * w;
    a[o + 2] = a[o + 5] = a[o + 8] = a[o + 11] = 0.005;
    q++;
  };
  for (let i = 0; i < 4; i++) {
    const x = c[i * 2], y = c[i * 2 + 1];
    const nx1 = c[((i + 1) % 4) * 2] - x, ny1 = c[((i + 1) % 4) * 2 + 1] - y;
    const nx0 = c[((i + 3) % 4) * 2] - x, ny0 = c[((i + 3) % 4) * 2 + 1] - y;
    const l1 = Math.hypot(nx1, ny1) || 1, l0 = Math.hypot(nx0, ny0) || 1;
    const ux = nx1 / l1, uy = ny1 / l1, vx = nx0 / l0, vy = ny0 / l0;
    const L1 = Math.min(len, l1 * 0.3), L0 = Math.min(len, l0 * 0.3);
    put(x, y, x + ux * L1, y + uy * L1, vx, vy);
    put(x, y, x + vx * L0, y + vy * L0, ux, uy);
  }
  brGeo.attributes.position.needsUpdate = true;
}

class Trail {
  constructor(n, color, alpha) {
    this.n = n; this.pts = []; this.alpha = alpha;
    this.c = new T.Color(color);
    this.geo = new T.BufferGeometry();
    this.geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    this.geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4), 4));
    this.line = new T.Line(this.geo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
    this.line.layers.set(STUDIO); this.line.frustumCulled = false; this.line.renderOrder = 1;
    this.geo.setDrawRange(0, 0);
    scene.add(this.line);
  }
  reset() { this.pts.length = 0; this.geo.setDrawRange(0, 0); }
  push(x, y) {
    const p = this.pts;
    p.push(x, y);
    if (p.length > this.n * 2) p.splice(0, 2);
    const m = p.length / 2;
    const pos = this.geo.attributes.position.array, col = this.geo.attributes.color.array;
    for (let i = 0; i < m; i++) {
      pos[i * 3] = p[i * 2]; pos[i * 3 + 1] = p[i * 2 + 1]; pos[i * 3 + 2] = 0.006;
      const a = Math.pow(i / Math.max(1, m - 1), 1.7) * this.alpha;
      col[i * 4] = this.c.r; col[i * 4 + 1] = this.c.g; col[i * 4 + 2] = this.c.b; col[i * 4 + 3] = a;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
    this.geo.setDrawRange(0, m);
  }
}
const dotTrail = new Trail(80, 0xff4433, 0.85);
const aimTrail = new Trail(80, 0x0a0f19, 0.5);

// ---- the pan-tilt camera rig ----
const C = E.CAM;
const rigG = new T.Group();
scene.add(rigG);
const headY = C.y - 0.25;
for (let i = 0; i < 3; i++) {
  const a = i * (Math.PI * 2 / 3) + Math.PI / 6;
  const top = new T.Vector3(C.x + Math.sin(a) * 0.07, headY - 0.12, C.z + Math.cos(a) * 0.07);
  const foot = new T.Vector3(C.x + Math.sin(a) * 0.74, 0.02, C.z + Math.cos(a) * 0.74);
  rigG.add(strut(top, foot, 0.019, mMetal));
  const f = new T.Mesh(new T.SphereGeometry(0.032, 14, 10), mRubber);
  f.position.copy(foot); f.castShadow = true; rigG.add(f);
  const mid = top.clone().lerp(foot, 0.42);
  rigG.add(strut(mid, new T.Vector3(C.x, 0.72, C.z), 0.008, mMetal));
}
rigG.add(strut(new T.Vector3(C.x, 0.6, C.z), new T.Vector3(C.x, headY, C.z), 0.026, mMetal));
const cyl = (rt, rb, h, mat, segs = 32) => { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, segs), mat); m.castShadow = true; return m; };
{
  const hub = cyl(0.055, 0.06, 0.09, mBody); hub.position.set(C.x, headY - 0.12, C.z); rigG.add(hub);
  const pm = cyl(0.088, 0.094, 0.085, mBody); pm.position.set(C.x, headY + 0.02, C.z); rigG.add(pm);
  const ring = cyl(0.091, 0.091, 0.012, mBone); ring.position.set(C.x, headY + 0.068, C.z); rigG.add(ring);
}
const panG = new T.Group();
panG.position.set(C.x, C.y, C.z);
rigG.add(panG);
addBox(0.38, 0.03, 0.11, mBody, 0, -0.165, 0, panG);
addBox(0.03, 0.2, 0.09, mBody, -0.175, -0.065, 0, panG);
addBox(0.03, 0.2, 0.09, mBody, 0.175, -0.065, 0, panG);
for (const sx of [-1, 1]) {
  const tm = cyl(0.052, 0.052, 0.045, mMetal); tm.rotation.z = Math.PI / 2; tm.position.set(sx * 0.2, 0, 0); panG.add(tm);
  const cap = cyl(0.03, 0.03, 0.008, mBone); cap.rotation.z = Math.PI / 2; cap.position.set(sx * 0.226, 0, 0); panG.add(cap);
}
const tiltG = new T.Group();
panG.add(tiltG);
addBox(0.15, 0.135, 0.23, mBody, 0, 0.012, 0.035, tiltG);
addBox(0.045, 0.028, 0.17, mRubber, 0, 0.108, 0.02, tiltG);
addBox(0.016, 0.03, 0.016, mRubber, 0, 0.09, -0.05, tiltG);
addBox(0.016, 0.03, 0.016, mRubber, 0, 0.09, 0.09, tiltG);
{
  const lens = cyl(0.05, 0.052, 0.19, mRubber, 40); lens.rotation.x = Math.PI / 2; lens.position.z = -0.17; tiltG.add(lens);
  const fr = cyl(0.056, 0.056, 0.035, mMetal, 40); fr.rotation.x = Math.PI / 2; fr.position.z = -0.14; tiltG.add(fr);
  const br = cyl(0.054, 0.054, 0.008, mBone, 40); br.rotation.x = Math.PI / 2; br.position.z = -0.215; tiltG.add(br);
  const hood = new T.Mesh(new T.CylinderGeometry(0.07, 0.056, 0.06, 40, 1, true), mRubber);
  hood.rotation.x = Math.PI / 2; hood.position.z = -0.29; hood.castShadow = true; tiltG.add(hood);
  const glass = new T.Mesh(new T.CircleGeometry(0.047, 40), new T.MeshStandardMaterial({ color: 0x101018, roughness: 0.06, metalness: 1 }));
  glass.rotation.y = Math.PI; glass.position.z = -0.265; tiltG.add(glass);
}
const tally = new T.Mesh(new T.SphereGeometry(0.009, 12, 8), new T.MeshBasicMaterial({ color: 0xff4433, toneMapped: false }));
tally.position.set(0.055, 0.082, -0.075);
tiltG.add(tally);
{
  // little monitor on the back: a centered red dot
  const sc = document.createElement('canvas'); sc.width = 160; sc.height = 100;
  const g = sc.getContext('2d');
  g.fillStyle = '#0d0c12'; g.fillRect(0, 0, 160, 100);
  g.strokeStyle = 'rgba(230,233,233,.35)'; g.lineWidth = 2;
  g.strokeRect(10, 10, 140, 80);
  g.beginPath(); g.arc(80, 50, 14, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#ff4433'; g.beginPath(); g.arc(80, 50, 6, 0, Math.PI * 2); g.fill();
  const tex = new T.CanvasTexture(sc); tex.colorSpace = T.SRGBColorSpace;
  const scr = new T.Mesh(new T.PlaneGeometry(0.12, 0.075), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.position.set(0, 0.015, 0.151);
  tiltG.add(scr);
}
rigG.traverse((o) => { if (o.isMesh) o.layers.set(STUDIO); });

// cameras
const studioCam = new T.PerspectiveCamera(36, 1, 0.05, 90);
studioCam.layers.enable(STUDIO);
const povCam = new T.PerspectiveCamera(20, 16 / 9, 0.05, 70);
povCam.rotation.order = 'YXZ';
povCam.position.set(C.x, C.y, C.z);

// ---------------- layout ----------------
const L = { W: 1, H: 1, full: null, inset: null, big: null };
let hudDpr = 1;
const insetEl = $('#inset');
function layout() {
  const W = stage.clientWidth, H = stage.clientHeight;
  if (!W || !H) return;
  L.W = W; L.H = H;
  renderer.setSize(W, H, false);
  hudDpr = Math.min(window.devicePixelRatio || 1, 2);
  hud.width = Math.round(W * hudDpr); hud.height = Math.round(H * hudDpr);
  const iw = Math.round(clamp(W * (W < 700 ? 0.42 : 0.3), 140, 430)), ih = Math.round(iw * 9 / 16);
  L.inset = { x: W - iw - 12, y: 12, w: iw, h: ih };
  let bw = W, bh = W * 9 / 16;
  if (bh > H) { bh = H; bw = H * 16 / 9; }
  L.big = { x: Math.round((W - bw) / 2), y: Math.round((H - bh) / 2), w: Math.round(bw), h: Math.round(bh) };
  L.full = { x: 0, y: 0, w: W, h: H };
  Object.assign(insetEl.style, { left: L.inset.x + 'px', top: L.inset.y + 'px', width: L.inset.w + 'px', height: L.inset.h + 'px' });
  insetEl.setAttribute('aria-label', S.view === 'studio' ? 'Show camera view big' : 'Show studio view big');
}
new ResizeObserver(layout).observe(stage);

// orbit for the outside view
const ORB = { az: 0.2, el: 0.11, dist: 8.6 };
const orbit = { az: ORB.az, el: ORB.el, dist: ORB.dist, tAz: ORB.az, tEl: ORB.el, tDist: ORB.dist, touched: false };
const orbitTarget = new T.Vector3(-0.15, 1.95, 1.8);
function placeStudioCam(now, r) {
  const k = 0.14;
  orbit.az += (orbit.tAz - orbit.az) * k;
  orbit.el += (orbit.tEl - orbit.el) * k;
  orbit.dist += (orbit.tDist - orbit.dist) * k;
  const drift = orbit.touched || reduced ? 0 : Math.sin(now * 0.00006) * 0.1;
  const aspect = r.w / r.h;
  const d = orbit.dist * clamp(1.5 / aspect, 1, 1.9);
  const az = orbit.az + drift, el = orbit.el;
  studioCam.position.set(
    orbitTarget.x + d * Math.sin(az) * Math.cos(el),
    orbitTarget.y + d * Math.sin(el),
    orbitTarget.z + d * Math.cos(az) * Math.cos(el),
  );
  studioCam.lookAt(orbitTarget);
}

// ---------------- simulation ----------------
let sim;
let acc = 0;
function buildSim() {
  sim = new E.Sim({
    seed: S.seed, rig: S.rig, rigSpec: S.spec, mode: S.mode, diff: S.diff,
    zoom: S.zoom, autoZoom: S.autoZoom, gains: Object.assign({}, gainsFor()),
  });
  acc = 0;
  dotTrail.reset(); aimTrail.reset();
  offEma = 0;
  $('#pathLbl').textContent = 'Path #' + S.seed;
}

// ---------------- sync scene to sim ----------------
const tmpA = {}, frameArr = new Float32Array(8);
function sync(now) {
  dotG.position.set(sim.dot.x, sim.dot.y, 0);
  panG.rotation.y = -sim.cp;
  tiltG.rotation.x = sim.ct;
  povCam.rotation.set(sim.ct, -sim.cp, 0);
  povCam.fov = (E.vfov(sim.fmm) * 180) / Math.PI;
  const a = E.axisOnWall(sim.cp, sim.ct, tmpA);
  zone.position.set(a.x, a.y, 0.005);
  pip.position.set(a.x, a.y, 0.005);
  mInk.opacity = sim.cen ? 0.9 : 0.55;
  E.frameOnWall(sim.cp, sim.ct, sim.fmm, frameArr);
  const ff = fillGeo.attributes.position.array;
  for (let i = 0; i < 4; i++) {
    ff[i * 3] = frameArr[i * 2]; ff[i * 3 + 1] = frameArr[i * 2 + 1]; ff[i * 3 + 2] = 0.004;
  }
  fillGeo.attributes.position.needsUpdate = true;
  const fw = Math.hypot(frameArr[2] - frameArr[0], frameArr[3] - frameArr[1]);
  writeBrackets(frameArr, fw * 0.12, Math.max(0.012, fw * 0.006));
  const ep = errGeo.attributes.position.array;
  ep[0] = a.x; ep[1] = a.y; ep[2] = 0.007; ep[3] = sim.dot.x; ep[4] = sim.dot.y; ep[5] = 0.007;
  errGeo.attributes.position.needsUpdate = true;
  errLine.visible = !sim.cen;
  if (S.phase === 'practice' || S.phase === 'take') {
    dotTrail.push(sim.dot.x, sim.dot.y);
    aimTrail.push(a.x, a.y);
  }
  tally.visible = S.phase === 'take' ? Math.floor(now / 500) % 2 === 0 : true;
}

// ---------------- render ----------------
function view(cam, r) {
  const y = L.H - r.y - r.h;
  renderer.setViewport(r.x, y, r.w, r.h);
  renderer.setScissor(r.x, y, r.w, r.h);
  if (cam === studioCam) cam.aspect = r.w / r.h;
  cam.updateProjectionMatrix();
  renderer.render(scene, cam);
}
function render(now) {
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, L.W, L.H);
  renderer.setScissor(0, 0, L.W, L.H);
  renderer.setClearColor(0x05080f, 1);
  renderer.clear();
  renderer.shadowMap.needsUpdate = true;
  if (S.view === 'studio') {
    placeStudioCam(now, L.full);
    view(studioCam, L.full);
    view(povCam, L.inset);
  } else {
    view(povCam, L.big);
    placeStudioCam(now, L.inset);
    view(studioCam, L.inset);
  }
}

// ---------------- viewfinder overlay ----------------
const tmpP = {};
function projBearing(pan, tilt) {
  const ct = Math.cos(tilt);
  return E.projectPoint(sim.cp, sim.ct, sim.fmm, C.x + Math.sin(pan) * ct * 10, C.y + Math.sin(tilt) * 10, C.z - Math.cos(pan) * ct * 10, tmpP);
}
function corners(x, y, s, len) {
  hx.beginPath();
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    hx.moveTo(x + sx * s, y + sy * (s - len)); hx.lineTo(x + sx * s, y + sy * s); hx.lineTo(x + sx * (s - len), y + sy * s);
  }
  hx.stroke();
}
function tc(t, fps) {
  const s = Math.floor(t), f = Math.floor((t - s) * Math.min(fps, 30));
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(f)}`;
}
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };
}
const LIGHT = 'rgba(230,233,233,.95)', DARK = 'rgba(10,9,14,.55)';
function dual(path, w, light = LIGHT, dash) {
  hx.lineCap = 'round'; hx.lineJoin = 'round';
  if (dash) hx.setLineDash(dash);
  path(); hx.strokeStyle = DARK; hx.lineWidth = w + 2.2; hx.stroke();
  path(); hx.strokeStyle = light; hx.lineWidth = w; hx.stroke();
  hx.setLineDash([]);
}
function pill(text, x, y, alignRight, fs, color = LIGHT, dot) {
  hx.font = `700 ${Math.round(fs)}px "Familjen Grotesk", system-ui, sans-serif`;
  const padX = fs * 0.62, h = fs * 1.75, dotW = dot ? fs * 0.95 : 0;
  const w = hx.measureText(text).width + padX * 2 + dotW;
  const x0 = alignRight ? x - w : x;
  hx.fillStyle = 'rgba(10,9,14,.62)';
  hx.beginPath(); hx.roundRect(x0, y, w, h, h / 2); hx.fill();
  if (dot) { hx.fillStyle = dot; hx.beginPath(); hx.arc(x0 + padX + fs * 0.32, y + h / 2, fs * 0.3, 0, Math.PI * 2); hx.fill(); }
  hx.fillStyle = color; hx.textBaseline = 'middle'; hx.textAlign = 'left';
  hx.fillText(text, x0 + padX + dotW, y + h / 2 + 0.5);
  return w;
}
function drawHUD(now) {
  hx.setTransform(hudDpr, 0, 0, hudDpr, 0, 0);
  hx.clearRect(0, 0, L.W, L.H);
  const big = S.view === 'camera';
  const r = big ? L.big : L.inset;
  const k = r.w / 640;
  hx.save();
  hx.beginPath(); hx.rect(r.x, r.y, r.w, r.h); hx.clip();
  const cx0 = r.x + r.w / 2, cy0 = r.y + r.h / 2;
  const th = 18 / sim.fmm;
  const a = E.axisOnWall(sim.cp, sim.ct, tmpA);
  const D = Math.hypot(a.x - C.x, a.y - C.y, C.z);
  const ppt = r.w / 2 / th; // px per unit tangent
  const lw = Math.max(1.1, 1.5 * k);
  if (big) {
    dual(() => {
      hx.beginPath();
      for (const f of [1 / 3, 2 / 3]) { hx.moveTo(r.x + r.w * f, r.y); hx.lineTo(r.x + r.w * f, r.y + r.h); hx.moveTo(r.x, r.y + r.h * f); hx.lineTo(r.x + r.w, r.y + r.h * f); }
    }, 0.8, 'rgba(230,233,233,.35)');
  }
  // the centered zone: 8 cm on the wall
  const rz = Math.max(4, (E.CENTER_M / D) * ppt);
  dual(() => { hx.beginPath(); hx.arc(cx0, cy0, rz, 0, Math.PI * 2); }, lw, LIGHT, sim.cen ? null : [Math.max(2, 5 * k), Math.max(3, 6 * k)]);
  dual(() => corners(cx0, cy0, rz * 1.9 + 6 * k, Math.max(4, 10 * k)), lw);

  const dotR = (0.06 / D) * ppt;
  if (S.mode !== 'you' && big) {
    const b = sim.belief();
    const fs = Math.max(11, 13 * k);
    if (b.tgt && S.mode === 'predictive') {
      const p = projBearing(b.tgt.pan, b.tgt.tilt);
      if (p.zc > 0) {
        const x = r.x + (p.x + 1) / 2 * r.w, y = r.y + (1 - p.y) / 2 * r.h;
        const s = Math.max(dotR * 1.75, 8 * k + 3), sb = Math.max(dotR * 2.4, 10 * k + 4);
        dual(() => { hx.beginPath(); hx.arc(x, y, s, 0, Math.PI * 2); }, Math.max(1.3, 2 * k), '#ff4433', [Math.max(2, 4 * k), Math.max(2, 3.5 * k)]);
        pill('predicted', x - sb - 10, y - sb - fs * 1.75 - 4, true, fs, '#ff8a7d');
      }
    }
    if (b.meas) {
      const p = projBearing(b.meas.pan, b.meas.tilt);
      if (p.zc > 0) {
        const x = r.x + (p.x + 1) / 2 * r.w, y = r.y + (1 - p.y) / 2 * r.h;
        const s = Math.max(dotR * 2.4, 10 * k + 4);
        dual(() => corners(x, y, s, Math.max(4, s * 0.42)), lw);
        pill(`seen ${Math.max(0, Math.round((sim.t - b.meas.t) * 1000))} ms ago`, x + s + 8, y + s * 0.3, false, fs);
      }
    }
  } else if (S.mode === 'you' && !sim.inF) {
    // you're the operator: show which way the dot went
    const bt = E.bearingTo(sim.dot.x, sim.dot.y);
    let dx = bt.pan - sim.cp, dy = bt.tilt - sim.ct;
    const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    const m = 24 * Math.max(0.6, k);
    const ex = clamp(cx0 + dx * r.w, r.x + m, r.x + r.w - m), ey = clamp(cy0 - dy * r.h, r.y + m, r.y + r.h - m);
    hx.save(); hx.translate(ex, ey); hx.rotate(Math.atan2(-dy, dx));
    const s = 13 * Math.max(0.7, k);
    hx.beginPath(); hx.moveTo(s, 0); hx.lineTo(-s * 0.7, s * 0.78); hx.lineTo(-s * 0.7, -s * 0.78); hx.closePath();
    hx.fillStyle = '#ff4433'; hx.strokeStyle = DARK; hx.lineWidth = 2.5; hx.stroke(); hx.fill();
    hx.restore();
  }

  if (big) {
    const fs = Math.max(11, 13 * k), pad = Math.max(10, 14 * k);
    const live = S.phase === 'take';
    const blink = Math.floor(now / 500) % 2 === 0;
    const speed = S.speed < 1 && !live ? `  ${S.speed === 0.5 ? '½' : '¼'}×` : '';
    pill(`${live ? 'REC' : 'LIVE'}${speed}   ${Math.round(sim.fmm)}mm   ${Math.round(sim.fps)}fps`, r.x + pad, r.y + pad, false, fs, LIGHT, live ? (blink ? '#ff4433' : 'rgba(255,68,51,.25)') : null);
    pill(tc(sim.t, sim.fps), r.x + pad, r.y + r.h - pad - fs * 1.75, false, fs);
    let st = S.mode === 'you' ? 'YOU' : 'TRACKING', col = LIGHT;
    if (sim.zoomOut) { st = 'ZOOMING OUT'; col = '#ffc2b9'; }
    if ((S.mode === 'you' ? !sim.inF : sim.lost) && sim.t > 0.3) { st = 'LOST'; col = Math.floor(now / 300) % 2 ? '#ff4433' : '#ff9a8f'; }
    pill(st, r.x + r.w - pad, r.y + r.h - pad - fs * 1.75, true, fs, col);
  }
  hx.restore();
  if (big) {
    hx.strokeStyle = 'rgba(230,233,233,.22)'; hx.lineWidth = 1;
    hx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  }
}

// ---------------- panel: readout + chart ----------------
const chart = $('#chart');
const cx = chart.getContext('2d');
let chartDpr = 1;
function sizeChart() {
  const b = chart.getBoundingClientRect();
  chartDpr = Math.min(window.devicePixelRatio || 1, 2);
  chart.width = Math.max(1, Math.round(b.width * chartDpr));
  chart.height = Math.max(1, Math.round(b.height * chartDpr));
}
new ResizeObserver(sizeChart).observe(chart);
const histBuf = { err: new Float32Array(600), flag: new Uint8Array(600) };
const take = { err: new Float32Array(600), flag: new Uint8Array(600), n: 0 };
let ghost = store.get('dr.ghost', null);

function drawChart() {
  const w = chart.width / chartDpr, h = chart.height / chartDpr;
  if (w < 2) return;
  cx.setTransform(chartDpr, 0, 0, chartDpr, 0, 0);
  cx.clearRect(0, 0, w, h);
  const l = 10, rr = w - 10, top = 10, bot = h - 12;
  const maxM = 0.3;
  const Y = (m) => bot - Math.sqrt(Math.min(m, maxM) / maxM) * (bot - top);
  cx.font = '600 10.5px "Familjen Grotesk", system-ui, sans-serif';
  cx.textBaseline = 'middle'; cx.textAlign = 'right';
  cx.strokeStyle = 'rgba(230,233,233,.08)'; cx.lineWidth = 1;
  cx.beginPath(); cx.moveTo(l, Y(0.02)); cx.lineTo(rr, Y(0.02)); cx.moveTo(l, Y(0.2)); cx.lineTo(rr, Y(0.2)); cx.stroke();
  cx.strokeStyle = 'rgba(255,68,51,.7)'; cx.setLineDash([3, 4]);
  cx.beginPath(); cx.moveTo(l, Y(E.CENTER_M)); cx.lineTo(rr, Y(E.CENTER_M)); cx.stroke(); cx.setLineDash([]);
  cx.fillStyle = 'rgba(255,106,92,.9)'; cx.fillText('8 cm', rr - 2, Y(E.CENTER_M) - 7);
  cx.fillStyle = 'rgba(230,233,233,.35)'; cx.fillText('20 cm', rr - 2, Y(0.2) - 7);

  const series = (err, flag, n, total, color, dashed, fill) => {
    if (n < 2) return;
    const X = (i) => l + (i / (total - 1)) * (rr - l);
    if (flag) {
      cx.fillStyle = 'rgba(255,68,51,.22)';
      for (let i = 0; i < n; i++) if (flag[i] & 4) cx.fillRect(X(i) - 0.5, top, Math.max(1, (rr - l) / total + 0.5), bot - top);
    }
    cx.beginPath();
    for (let i = 0; i < n; i++) { const x = X(i), y = Y(err[i]); if (i) cx.lineTo(x, y); else cx.moveTo(x, y); }
    if (fill) {
      cx.save(); cx.lineTo(X(n - 1), bot); cx.lineTo(X(0), bot); cx.closePath();
      const g = cx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(230,233,233,.22)'); g.addColorStop(1, 'rgba(230,233,233,0)');
      cx.fillStyle = g; cx.fill(); cx.restore();
      cx.beginPath();
      for (let i = 0; i < n; i++) { const x = X(i), y = Y(err[i]); if (i) cx.lineTo(x, y); else cx.moveTo(x, y); }
    }
    cx.strokeStyle = color; cx.lineWidth = 1.6; cx.lineJoin = 'round';
    if (dashed) cx.setLineDash([3, 3]);
    cx.stroke(); cx.setLineDash([]);
  };
  if (S.phase === 'take' || S.phase === 'result' || S.phase === 'countdown') {
    if (ghost && ghost.seed === S.seed && ghost.diff === S.diff && ghost.err) series(ghost.err, null, ghost.err.length, 600, 'rgba(230,233,233,.32)', true, false);
    series(take.err, take.flag, take.n, 600, 'rgba(230,233,233,.95)', false, true);
    cx.textAlign = 'left'; cx.fillStyle = 'rgba(230,233,233,.4)';
    cx.fillText('0s', l, h - 6); cx.textAlign = 'right'; cx.fillText('60s', rr, h - 6);
  } else {
    const n = sim.history(histBuf);
    const off = 600 - n;
    const Xs = (i) => l + ((i + off) / 599) * (rr - l);
    cx.fillStyle = 'rgba(255,68,51,.22)';
    for (let i = 0; i < n; i++) if (histBuf.flag[i] & 4) cx.fillRect(Xs(i) - 0.5, top, Math.max(1, (rr - l) / 600 + 0.5), bot - top);
    if (n > 1) {
      const path = () => { cx.beginPath(); for (let i = 0; i < n; i++) { const x = Xs(i), y = Y(histBuf.err[i]); if (i) cx.lineTo(x, y); else cx.moveTo(x, y); } };
      path(); cx.lineTo(Xs(n - 1), bot); cx.lineTo(Xs(0), bot); cx.closePath();
      const g = cx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(230,233,233,.22)'); g.addColorStop(1, 'rgba(230,233,233,0)');
      cx.fillStyle = g; cx.fill();
      path(); cx.strokeStyle = 'rgba(230,233,233,.95)'; cx.lineWidth = 1.6; cx.lineJoin = 'round'; cx.stroke();
    }
    cx.textAlign = 'left'; cx.fillStyle = 'rgba(230,233,233,.4)';
    cx.fillText('last 12s', l, h - 6);
  }
}

const offV = $('#offV'), offU = $('#offU'), cenV = $('#cenV'), infV = $('#infV'), avgV = $('#avgV'), scV = $('#scV'), scL = $('#scL');
const behT = $('#behT'), spdT = $('#spdT'), recT = $('#recT');
let offEma = 0;
function fmtLen(m) {
  if (m < 0.01) return [(m * 1000).toFixed(1), 'mm'];
  if (m < 1) return [(m * 100).toFixed(1), 'cm'];
  return [m.toFixed(2), 'm'];
}
function readout() {
  const [ov, ou] = fmtLen(offEma);
  offV.textContent = ov; offU.textContent = ou;
  const st = S.phase === 'take' || S.phase === 'result' ? sim.stats : sim.rolling();
  cenV.innerHTML = `${Math.round(st.centered * 100)}<sup>%</sup>`;
  infV.innerHTML = `${Math.round(st.inFrame * 100)}<sup>%</sup>`;
  const [av, au] = fmtLen(st.rms);
  avgV.innerHTML = `${av}<sup>${au}</sup>`;
  const sc = E.scoreOf(st);
  scV.innerHTML = `${sc}<em>${E.gradeOf(sc)}</em>`;
  scL.textContent = S.phase === 'take' ? 'take score' : 'live score';
  behT.textContent = E.BEHAVIORS[sim.dot.kind] || '';
  spdT.textContent = Math.hypot(sim.dot.vx, sim.dot.vy).toFixed(1) + ' m/s';
  if (S.phase === 'take') {
    const left = Math.max(0, E.TAKE_SECONDS - sim.t);
    recT.textContent = `0:${String(Math.ceil(left)).padStart(2, '0')}`;
  }
}

// ---------------- controls ----------------
function seg(id, get, set) {
  const el = $(id);
  const paint = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(get()))));
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.v === String(get())) return; set(b.dataset.v); paint(); });
  paint();
  return paint;
}
const scales = {
  lin: (o) => [(v) => ((v - o.min) / (o.max - o.min)) * 1000, (p) => o.min + (p / 1000) * (o.max - o.min)],
  log: (o) => [(v) => (Math.log(v / o.min) / Math.log(o.max / o.min)) * 1000, (p) => o.min * Math.pow(o.max / o.min, p / 1000)],
  zlog: (o) => [
    (v) => (v <= 0 ? 0 : 40 + (Math.log(Math.max(v, o.lo) / o.lo) / Math.log(o.max / o.lo)) * 960),
    (p) => (p < 20 ? 0 : o.lo * Math.pow(o.max / o.lo, Math.max(0, p - 40) / 960)),
  ],
};
function slider(host, o) {
  const wrap = document.createElement('div');
  wrap.className = 's' + (o.cls ? ' ' + o.cls : '');
  const id = 'sl-' + o.key;
  wrap.innerHTML = `<label for="${id}">${o.label}</label><output for="${id}"></output><input type="range" id="${id}" min="0" max="1000" step="1">`;
  const inp = wrap.querySelector('input'), out = wrap.querySelector('output');
  const [toP, fromP] = scales[o.scale || 'lin'](o);
  const paint = (v) => { out.textContent = o.fmt(v); inp.style.setProperty('--p', (+inp.value / 10) + '%'); };
  inp.addEventListener('input', () => {
    let v = fromP(+inp.value);
    if (o.step) v = Math.round(v / o.step) * o.step;
    if (o.round) v = o.round(v);
    o.set(v); paint(v);
  });
  host.appendChild(wrap);
  const api = {
    sync() { const v = o.get(); inp.value = String(Math.round(clamp(toP(v), 0, 1000))); paint(v); },
    show(on) { wrap.style.display = on ? '' : 'none'; },
    inp,
  };
  api.sync();
  return api;
}

const specDefs = [
  { key: 'fps', label: 'Frame rate', min: 15, max: 240, step: 1, fmt: (v) => `${Math.round(v)} fps` },
  { key: 'latency', label: 'Delay', min: 0, max: 250, step: 1, fmt: (v) => `${Math.round(v)} ms` },
  { key: 'noise', label: 'Detection noise', min: 0, max: 8, step: 0.1, fmt: (v) => `${v.toFixed(1)} px` },
  { key: 'dropout', label: 'Missed frames', min: 0, max: 30, step: 0.5, fmt: (v) => `${+v.toFixed(1)}%` },
  { key: 'maxRate', label: 'Motor speed', min: 30, max: 360, step: 5, fmt: (v) => `${Math.round(v)}°/s` },
  { key: 'maxAcc', label: 'Motor accel', min: 100, max: 3000, step: 50, fmt: (v) => `${Math.round(v)}°/s²` },
  { key: 'tau', label: 'Motor lag', min: 2, max: 120, step: 1, fmt: (v) => `${Math.round(v)} ms` },
  { key: 'slop', label: 'Gear slop', min: 0, max: 2, step: 0.05, fmt: (v) => `${v.toFixed(2)}°` },
];
const specSl = specDefs.map((d) => slider($('#specSl'), Object.assign({}, d, {
  get: () => S.spec[d.key],
  set: (v) => { S.spec[d.key] = v; S.custom = true; sim.setRig(S.spec); paintSpecSum(); },
})));
function paintSpecSum() {
  $('#specSum').textContent = `${S.custom ? 'Custom · ' : ''}${Math.round(S.spec.fps)} fps · ${Math.round(S.spec.latency)} ms delay`;
}

const p2 = (v) => (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2));
const gainDefs = [
  { key: 'kp', label: 'P · how hard it chases', scale: 'log', min: 0.2, max: 60, fmt: p2, round: (v) => +v.toPrecision(2) },
  { key: 'ki', label: 'I · fixes steady lag', scale: 'zlog', lo: 0.1, max: 30, fmt: (v) => (v === 0 ? 'off' : p2(v)), round: (v) => (v === 0 ? 0 : +v.toPrecision(2)) },
  { key: 'kd', label: 'D · damps overshoot', scale: 'zlog', lo: 0.005, max: 1.5, fmt: (v) => (v === 0 ? 'off' : v.toFixed(v < 0.1 ? 3 : 2)), round: (v) => (v === 0 ? 0 : +v.toPrecision(2)) },
  { key: 'kff', label: 'Feedforward · leads the dot', scale: 'lin', min: 0, max: 1.6, step: 0.01, fmt: (v) => (v === 0 ? 'off' : v.toFixed(2)), cls: 'pred-only' },
  { key: 'q', label: 'Filter agility · trusts new data', scale: 'log', min: 1, max: 200000, fmt: (v) => (v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : Math.round(v)), round: (v) => +v.toPrecision(2), cls: 'pred-only' },
];
const gainSl = gainDefs.map((d) => slider($('#gainSl'), Object.assign({}, d, {
  get: () => gainsFor()[d.key],
  set: (v) => { gainsFor()[d.key] = v; sim.setGains({ [d.key]: v }); },
})));
const syncGains = () => gainSl.forEach((s) => s.sync());

const zoomSl = slider($('#lensSl'), {
  key: 'zoom', label: 'Focal length', scale: 'log', min: E.ZOOM_MIN, max: E.ZOOM_MAX, fmt: (v) => `${Math.round(v)} mm`,
  round: (v) => Math.round(v), get: () => S.zoom, set: (v) => { S.zoom = v; sim.setZoom(v); },
});

const paintMode = seg('#modeSeg', () => S.mode, (v) => setMode(v));
const paintRig = seg('#rigSeg', () => (S.custom ? '' : S.rig), (v) => setRig(v));
const paintDiff = seg('#diffSeg', () => S.diff, (v) => { S.diff = v; buildSim(); });
const paintSpeed = seg('#speedSeg', () => String(S.speed), (v) => { S.speed = +v; });

function refreshMode() {
  app.classList.remove('you', 'basic', 'predictive');
  app.classList.add(S.mode);
  $('#modeLine').textContent = E.MODES[S.mode].line;
  syncGains();
}
function setMode(m) {
  const was = S.mode;
  S.mode = m;
  sim.setMode(m);
  sim.setGains(Object.assign({}, gainsFor()));
  refreshMode();
  if (m === 'you') {
    if (S.view !== 'camera') { S.view = 'camera'; layout(); }
    hint();
  } else if (was === 'you' && S.view === 'camera') {
    S.view = 'studio'; layout();
  }
}
function setRig(r) {
  S.rig = r; S.spec = Object.assign({}, E.RIGS[r]); S.custom = false;
  sim.setRig(S.spec);
  sim.setGains(Object.assign({}, gainsFor()));
  specSl.forEach((s) => s.sync()); paintSpecSum(); syncGains(); paintRig();
}
$('#azT').addEventListener('change', (e) => { S.autoZoom = e.target.checked; sim.autoZoom = S.autoZoom; });
$('#resetG').addEventListener('click', () => {
  const k = S.rig + '/' + S.mode;
  delete gainMem[k];
  sim.setGains(Object.assign({}, gainsFor()));
  syncGains();
  toast('Gains reset');
});
$('#newPath').addEventListener('click', () => { S.seed = newSeed(); buildSim(); });
$('#restart').addEventListener('click', () => buildSim());
$('#share').addEventListener('click', share);

let hintT = 0;
function hint() {
  const h = $('#hint');
  h.textContent = matchMedia('(pointer: coarse)').matches ? 'Drag to aim the camera' : 'Drag to aim. Arrow keys work too.';
  h.classList.add('on');
  clearTimeout(hintT);
  hintT = setTimeout(() => h.classList.remove('on'), 2600);
}
let toastT = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
function linkUrl() {
  const u = new URL(location.origin + location.pathname);
  u.searchParams.set('seed', S.seed);
  if (S.rig !== 'cinema') u.searchParams.set('rig', S.rig);
  if (S.mode !== 'predictive') u.searchParams.set('mode', S.mode);
  if (S.diff !== 'normal') u.searchParams.set('diff', S.diff);
  if (Math.round(S.zoom) !== 85) u.searchParams.set('zoom', Math.round(S.zoom));
  return u.toString();
}
async function share() {
  const url = linkUrl();
  try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) {
    try { if (navigator.share) { await navigator.share({ title: 'Dot Runner', url }); return; } } catch (e2) { return; }
    toast(url);
  }
}

// ---------------- takes ----------------
const takeBtn = $('#takeBtn'), takeL = $('#takeL'), cd = $('#cd');
let cdT = 0;
function setTaking(on) {
  app.classList.toggle('taking', on);
  app.classList.toggle('locked', on);
  stage.classList.toggle('taking', on);
  takeL.textContent = on ? 'Stop take' : 'Start 60s take';
}
function showCount(n) {
  cd.innerHTML = '';
  const s = document.createElement('span');
  s.textContent = n;
  cd.appendChild(s);
}
function startTake() {
  if (tuning) return;
  closeResult(true);
  buildSim();
  take.n = 0; take.err.fill(0); take.flag.fill(0);
  S.phase = 'countdown';
  setTaking(true);
  let n = 3;
  showCount(n);
  const step = () => {
    n--;
    if (n > 0) { showCount(n); cdT = setTimeout(step, 700); } else { cd.innerHTML = ''; S.phase = 'take'; acc = 0; }
  };
  cdT = setTimeout(step, 700);
}
function stopTake() {
  clearTimeout(cdT);
  cd.innerHTML = '';
  S.phase = 'practice';
  setTaking(false);
}
takeBtn.addEventListener('click', () => (S.phase === 'take' || S.phase === 'countdown' ? stopTake() : startTake()));

function recordTake() {
  const i = Math.round(sim.tick / 100) - 1;
  if (i >= 0 && i < 600) {
    take.err[i] = sim.err;
    take.flag[i] = (sim.inF ? 1 : 0) | ((S.mode === 'you' ? !sim.inF : sim.lost) ? 4 : 0);
    take.n = i + 1;
  }
}

const result = $('#result');
function closeResult(silent) {
  result.classList.remove('on');
  if (!silent && S.phase === 'result') { S.phase = 'practice'; setTaking(false); }
}
function finishTake() {
  S.phase = 'result';
  setTaking(false);
  app.classList.add('locked');
  const st = sim.stats.summary();
  const score = E.scoreOf(sim.stats), grade = E.gradeOf(score);
  const best = store.get('dr.best', {});
  const bk = S.mode;
  const prev = best[bk];
  const isBest = !prev || score > prev.score;
  if (isBest) { best[bk] = { score, grade, rig: S.rig, diff: S.diff, seed: S.seed }; store.set('dr.best', best); }
  ghost = { seed: S.seed, diff: S.diff, err: Array.from(take.err.subarray(0, take.n), (v) => +v.toFixed(4)) };
  store.set('dr.ghost', ghost);

  const g = $('#rGrade');
  g.textContent = grade; g.className = 'grade ' + grade;
  $('#rScore').innerHTML = `${score}${isBest && prev ? '<span class="nb">NEW BEST</span>' : ''}`;
  $('#rMeta').textContent = `${S.custom ? 'Custom' : E.RIGS[S.rig].label} · ${E.MODES[S.mode].label} · ${E.DIFFS[S.diff].label} · Path #${S.seed}${!isBest && prev ? ` · best ${prev.score}` : ''}`;
  const [rv, ru] = fmtLen(st.rms), [wv, wu] = fmtLen(st.max);
  const rows = [
    ['Centered', st.centered, `${Math.round(st.centered * 100)}%`],
    ['In frame', st.inFrame, `${Math.round(st.inFrame * 100)}%`],
    ['Avg off', Math.max(0, 1 - st.rms / 0.3), `${rv} ${ru}`],
    ['Worst', Math.max(0, 1 - st.max / 1.5), `${wv} ${wu}`],
    ['Lost it', st.lost ? Math.min(1, st.lost / 10) : 0, `${st.lost}×`],
  ];
  $('#rBd').innerHTML = rows.map(([n, f, v]) => `<div><span>${n}</span><s style="--w:${Math.round(f * 100)}%"></s><b>${v}</b></div>`).join('');
  // replay the same path with the other trackers (fast, headless)
  const cmp = $('#rCmp');
  const list = [['predictive', 'Predictive'], ['basic', 'Basic']];
  if (S.mode === 'you') list.push(['you', 'You']);
  const scores = { [S.mode]: score };
  const paintCmp = () => {
    cmp.innerHTML = list.map(([m, lab]) => {
      const v = scores[m];
      return `<div class="r${m === S.mode ? ' me' : ''}"><span>${lab}</span><s style="--w:${v == null ? 0 : v}%"></s><b>${v == null ? '…' : v}</b></div>`;
    }).join('');
  };
  paintCmp();
  result.classList.add('on');
  let qi = 0;
  const others = list.map((x) => x[0]).filter((m) => m !== S.mode && m !== 'you');
  const opts = { seed: S.seed, rig: S.rig, rigSpec: Object.assign({}, S.spec), diff: S.diff, zoom: S.zoom, autoZoom: S.autoZoom };
  const runNext = () => {
    if (qi >= others.length || S.phase !== 'result') return;
    const m = others[qi++];
    const s2 = new E.Sim(Object.assign({}, opts, { mode: m, gains: Object.assign({}, gainsFor(S.rig, m)) }));
    s2.advance(E.TAKE_SECONDS);
    scores[m] = E.scoreOf(s2.stats);
    paintCmp();
    setTimeout(runNext, 30);
  };
  setTimeout(runNext, 350);
  setTimeout(() => $('#rAgain').focus({ preventScroll: true }), 50);
}
$('#rAgain').addEventListener('click', () => { app.classList.remove('locked'); startTake(); });
$('#rNew').addEventListener('click', () => { app.classList.remove('locked'); S.seed = newSeed(); startTake(); });
$('#rClose').addEventListener('click', () => { app.classList.remove('locked'); closeResult(false); });
result.addEventListener('click', (e) => { if (e.target === result) { app.classList.remove('locked'); closeResult(false); } });

// ---------------- auto-tune ----------------
let tuning = null;
let worker;
function getWorker() {
  if (worker !== undefined) return worker;
  try { worker = new Worker(new URL('./tune-worker.js', import.meta.url), { type: 'module' }); } catch (e) { worker = null; }
  return worker;
}
const autoBtn = $('#autoBtn'), autoL = $('#autoL'), autoBar = autoBtn.querySelector('i');
function tuneProgress(p) { autoBar.style.width = Math.round(p * 100) + '%'; autoL.textContent = `Tuning… ${Math.round(p * 100)}%`; }
function tuneDone(res) {
  const t = tuning;
  tuning = null;
  autoBtn.disabled = false;
  app.classList.remove('tuning', 'locked');
  autoBar.style.width = '0%';
  autoL.textContent = 'Auto-tune';
  if (!res) return;
  const target = gainMem[t.key] || (gainMem[t.key] = Object.assign({}, res.gains));
  const from = Object.assign({}, target);
  const to = res.gains;
  const t0 = performance.now();
  const anim = (now) => {
    const k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3);
    for (const key in to) {
      const a = from[key], b = to[key];
      target[key] = (a > 0 && b > 0 && key !== 'kff') ? a * Math.pow(b / a, e) : a + (b - a) * e;
    }
    if (S.rig + '/' + S.mode === t.key) { sim.setGains(Object.assign({}, target)); syncGains(); }
    if (k < 1) requestAnimationFrame(anim); else Object.assign(target, to);
  };
  requestAnimationFrame(anim);
  const a = Math.round(res.start), b = Math.round(res.score);
  toast(b > a ? `Tuned: score ${a} → ${b}` : 'Already about as good as it gets');
}
autoBtn.addEventListener('click', () => {
  if (tuning || S.mode === 'you' || S.phase !== 'practice') return;
  const key = S.rig + '/' + S.mode;
  const base = {
    seed: S.seed, rig: S.rig, rigSpec: Object.assign({}, S.spec), mode: S.mode, diff: S.diff,
    zoom: S.zoom, autoZoom: S.autoZoom, gains: Object.assign({}, gainsFor()),
  };
  const opts = { seeds: [S.seed, S.seed + 101, S.seed + 202], seconds: 14, maxEvals: 48 };
  tuning = { key };
  autoBtn.disabled = true;
  app.classList.add('tuning', 'locked');
  tuneProgress(0);
  const w = getWorker();
  if (w) {
    w.onmessage = (e) => {
      const d = e.data;
      if (d.type === 'p') tuneProgress(d.p);
      else if (d.type === 'done') tuneDone(d);
    };
    w.onerror = () => { worker = null; runTuneHere(base, opts); };
    w.postMessage({ base, opts });
  } else runTuneHere(base, opts);
});
function runTuneHere(base, opts) {
  const gen = E.autotune(base, opts);
  const pump = () => {
    const t0 = performance.now();
    while (performance.now() - t0 < 30) {
      const r = gen.next();
      if (r.done) { tuneDone(r.value); return; }
      tuneProgress(r.value.p);
    }
    setTimeout(pump, 0);
  };
  pump();
}

// ---------------- input ----------------
function local(e) { const b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const ptrs = new Map();
let pinch0 = 0;
function swapView() { S.view = S.view === 'studio' ? 'camera' : 'studio'; layout(); }
stage.addEventListener('pointerdown', (e) => {
  const p = local(e);
  const inInset = inside(p, L.inset);
  const povR = S.view === 'studio' ? L.inset : L.big;
  const onPov = S.view === 'studio' ? inInset : !inInset;
  let kind = 'none';
  if (S.mode === 'you' && onPov && (S.phase === 'practice' || S.phase === 'take')) kind = 'aim';
  else if (!inInset && S.view === 'studio') kind = 'orbit';
  ptrs.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y, t: performance.now(), inInset, kind, w: povR.w, moved: false });
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    pinch0 = Math.hypot(a.x - b.x, a.y - b.y);
  }
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  const d = ptrs.get(e.pointerId);
  if (!d) return;
  const p = local(e);
  const dx = p.x - d.x, dy = p.y - d.y;
  d.x = p.x; d.y = p.y;
  if (Math.hypot(p.x - d.sx, p.y - d.sy) > 6) d.moved = true;
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch0 > 0 && S.view === 'studio') { orbit.tDist = clamp(orbit.tDist * (pinch0 / dist), 5, 20); orbit.touched = true; }
    pinch0 = dist;
    return;
  }
  if (d.kind === 'aim') {
    const th = 18 / sim.fmm, k = th / (d.w / 2);
    sim.manP -= dx * k;
    sim.manT += dy * k;
  } else if (d.kind === 'orbit') {
    orbit.tAz = clamp(orbit.tAz - dx * 0.005, -1.35, 1.35);
    orbit.tEl = clamp(orbit.tEl + dy * 0.004, 0.02, 0.95);
    orbit.touched = true;
  }
});
const endPtr = (e) => {
  const d = ptrs.get(e.pointerId);
  if (!d) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch0 = 0;
  if (!d.moved && d.inInset && performance.now() - d.t < 450) swapView();
};
stage.addEventListener('pointerup', endPtr);
stage.addEventListener('pointercancel', (e) => ptrs.delete(e.pointerId));
stage.addEventListener('dblclick', (e) => {
  if (inside(local(e), L.inset)) return;
  if (S.view === 'studio') { orbit.tAz = ORB.az; orbit.tEl = ORB.el; orbit.tDist = ORB.dist; }
});
stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  const p = local(e);
  const onPov = S.view === 'studio' ? inside(p, L.inset) : !inside(p, L.inset);
  if (onPov && S.phase !== 'take') {
    S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * 0.0015), E.ZOOM_MIN, E.ZOOM_MAX);
    sim.setZoom(S.zoom); zoomSl.sync();
  } else if (!onPov && S.view === 'studio') {
    orbit.tDist = clamp(orbit.tDist * Math.exp(e.deltaY * 0.001), 5, 20); orbit.touched = true;
  }
}, { passive: false });
insetEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swapView(); } });

const keys = new Set();
let shift = false;
const AIM_KEYS = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' };
addEventListener('keydown', (e) => {
  shift = e.shiftKey;
  const tag = e.target && e.target.tagName;
  const k = e.key.toLowerCase();
  if (result.classList.contains('on')) {
    if (k === 'escape') { app.classList.remove('locked'); closeResult(false); }
    return;
  }
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (AIM_KEYS[k] && S.mode === 'you') { keys.add(AIM_KEYS[k]); e.preventDefault(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (k === ' ' && tag !== 'BUTTON') { e.preventDefault(); takeBtn.click(); }
  else if (k === 'v') swapView();
  else if (k === 'n' && S.phase === 'practice') { S.seed = newSeed(); buildSim(); }
  else if (k === 'r' && S.phase === 'practice') buildSim();
});
addEventListener('keyup', (e) => {
  shift = e.shiftKey;
  const k = AIM_KEYS[e.key.toLowerCase()];
  if (k) keys.delete(k);
});
addEventListener('blur', () => keys.clear());
function applyKeys() {
  const rate = 2 * Math.atan(18 / sim.fmm) * (shift ? 0.3 : 0.95);
  sim.manRP = ((keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0)) * rate;
  sim.manRT = ((keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0)) * rate;
}

// ---------------- loop ----------------
buildSim();
refreshMode();
paintSpecSum();
if (S.mode === 'you') hint();
layout();
sizeChart();
function stepSim(n) {
  const end = Math.round(E.TAKE_SECONDS / E.DT);
  while (n-- > 0) {
    sim.step();
    if (S.phase === 'take') {
      if (sim.tick % 100 === 0) recordTake();
      if (sim.tick >= end) { finishTake(); break; }
    }
  }
}
let last = performance.now(), uiT = 0, chartT = 0, first = true;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.1) dt = 0.1;
  if (dt < 0) dt = 0;
  if (S.mode === 'you') applyKeys();
  if (S.phase === 'practice' || S.phase === 'take') {
    acc += dt * (S.phase === 'take' ? 1 : S.speed);
    const n = Math.floor(acc / E.DT);
    acc -= n * E.DT;
    stepSim(n);
    offEma += (sim.err - offEma) * Math.min(1, dt * 10);
  }
  sync(now);
  render(now);
  drawHUD(now);
  if (now - chartT > 40) { drawChart(); chartT = now; }
  if (now - uiT > 120) { readout(); uiT = now; }
  if (first) { first = false; document.body.classList.add('ready'); }
}
requestAnimationFrame(loop);

// handy for poking at it from the console
window.dotRunner = { get sim() { return sim; }, S, E, orbit, orbitTarget, swapView, setMode, setRig, ff: (sec) => stepSim(Math.round(sec / E.DT)) };
