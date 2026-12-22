// Tag: page code. engine.js is the world, brain.js is each tagger. This file only draws and reads.
import * as T from '../dr/three.min.js';
import * as E from './engine.js';

const { clamp, R, ROOM, DEG } = E;
const $ = (s) => document.querySelector(s);
const newSeed = () => 1000 + Math.floor(Math.random() * 899000);
const n2 = (v) => (v < -0.004 ? '−' : '') + Math.abs(v).toFixed(2);
const NAME = ['A', 'B'], COL = ['#6b97ff', '#3ecfa3'], RED = '#ff4433', BONE = '230,233,233';

// ---------------- state ----------------
const DEF = { reds: 12, react: true, wild: 1, obstacles: true, algo: 'lean', share: true, team: true, gps: 1, cam: 'normal', tscale: 1, math: true, mind: true, hide: false };
// Three ways to play: the room, the sky, and the pincer: open sky, one red at a time, faster than both taggers
const MODES = { room: 'Autonomous Tag', sky: 'Autonomous Tag', pincer: 'Pincer' }, modeIn = () => { const h = location.hash.slice(1); return MODES[h] ? h : 'room'; };
const S = Object.assign({}, DEF, { mode: modeIn(), size: 'room', cs: {}, ds: {}, paused: false, me: 0, main: 0 }), PIN = { reds: 4, relay: true, obstacles: false, react: true, red: 55 };
const USUAL = 'At these speeds they usually get about 17 in five minutes together, and 5 on their own.'; // 80 minutes of each
// each place comes with its own speeds, drone build and cameras
function kit() { S.size = S.mode === 'room' ? 'room' : 'sky'; const k = E.SIZES[S.size]; S.speed = k.blue; S.red = S.mode === 'pincer' ? PIN.red : k.red; Object.assign(S.ds, k.drone); Object.assign(S.cs, E.camFor(S.cam || 'normal', S.size)); }
kit();
const seedIn = parseInt(new URLSearchParams(location.search).get('seed'), 10);
let seed = seedIn > 0 ? seedIn : newSeed();
const app = $('#app'), stage = $('#stage');
// the escape bubble: everywhere a red can still get to first. Its corners are the ways out, joined up into a surface:
// every triangle that has all the other corners behind it (nudged a hair, so no four of them line up)
const bub = { key: null, on: false, pts: E.WAYS.map(() => [0, 0, 0]), data: null, tris: [], edges: [] };
{
  const W = E.WAYS.map((w, i) => w.map((x, k) => x + 1e-4 * Math.sin(i * 12.9 + k * 78.2))), n = W.length, seen = new Set();
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const m = E.cross(E.sub(W[j], W[i]), E.sub(W[k], W[i])), d = E.dot(m, W[i]); let up = false, down = false; for (let q = 0; q < n && !(up && down); q++) if (q !== i && q !== j && q !== k) { if (E.dot(m, W[q]) > d) up = true; else down = true; }
    if (up && down) continue; bub.tris.push(i, j, k); for (const [a, b] of [[i, j], [j, k], [i, k]]) if (!seen.has(a * n + b)) { seen.add(a * n + b); bub.edges.push([a, b]); }
  }
}
let sim, acc = 0, shown = false, trails = [], spin = [], falls = [], noted = 0, counted = 0, tally;
const noTally = () => { tally = [{ n: 0, s: 0 }, { n: 0, s: 0 }]; }; noTally(); // catches and seconds: each on its own, together
function start() {
  sim = new E.Sim(Object.assign({ seed, reds: S.reds, react: S.react, gps: S.gps, wild: S.wild, speed: S.speed, red: S.red, size: S.size, obstacles: S.obstacles, algo: S.algo, share: S.share, team: S.team, cam: Object.assign({}, S.cs), drone: S.ds }, S.mode === 'pincer' && { ...PIN, red: S.red, team: S.team && 'always' }));
  acc = 0; counted = 0; bub.key = null; shown = false; trails = sim.balls.map(() => []); falls = sim.balls.map(() => []); noted = 0; spin = sim.balls.map(() => [0, 1, 2, 3]);
  $('#done').hidden = true; build(); paintMath();
}
const fresh = () => { seed = newSeed(); setPaused(false); start(); };

// ---------------- 3D scene (z is up, same metres as the engine) ----------------
let renderer = null, bubble = null;
try { renderer = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); } catch (e) {
  const m = document.createElement('div'); m.className = 'msg'; m.textContent = 'Tag needs WebGL. Try another browser, or turn on hardware acceleration.'; stage.appendChild(m);
}
const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.05, 5000); cam.up.set(0, 0, 1);
const roomG = new T.Group(), obsG = new T.Group(), ballsG = new T.Group(), BG = 0x080d16, RAYS = 48;
let sun, dome = null, roomFor = '', mats, geo, meshes = [], cone;
if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.background = new T.Color(BG); scene.fog = new T.Fog(BG, 1000, 2000);
  const hemi = new T.HemisphereLight(0xeef2f4, 0x3e4d60, 1.7); hemi.position.set(0, 0, 1); scene.add(hemi);
  sun = new T.DirectionalLight(0xeef4f8, 2.1); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.001; scene.add(sun, sun.target);
  const std = (color, glow, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.4, emissive: color, emissiveIntensity: glow }, o));
  mats = { red: std(0xff4433, 0.25), t0: std(0x4f82ff, 0.25), t1: std(0x25b98c, 0.25), out: std(0x6d7a88, 0.05), frame: new T.MeshStandardMaterial({ color: 0x27303c, roughness: 0.6 }), prop: new T.MeshBasicMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), eye: std(0xffffff, 0.3), lens: std(0x0a0f19, 0),
    solid: new T.MeshStandardMaterial({ color: 0x5f7488, roughness: 0.8 }), glass: new T.MeshStandardMaterial({ color: 0x7a8fa3, roughness: 0.8, transparent: true, opacity: 0.42, depthWrite: false }),
    cloud: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfd3e6, emissiveIntensity: 0.35 }), haze: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfd3e6, emissiveIntensity: 0.35, transparent: true, opacity: 0.62 }) };
  // a small quadcopter: shell and prop guards in its colour, dark arms and motors, blurred props
  const A = E.BODY.l * 1.16, four = [[A, -A], [A, A], [-A, A], [-A, -A]];
  const tube = (r1, r2, h, x, y, z, open) => new T.CylinderGeometry(r1, r2, h, open ? 28 : 12, 1, open).rotateX(Math.PI / 2).translate(x, y, z);
  geo = {
    shell: join([new T.SphereGeometry(0.082, 24, 16).scale(1.1, 1, 0.62), new T.BoxGeometry(0.05, 0.03, 0.02).translate(0.09, 0, 0.012), ...four.flatMap(([x, y]) => [tube(0.089, 0.089, 0.034, x, y, 0.022, true), tube(0.094, 0.094, 0.034, x, y, 0.022, true)])]),
    frame: join([...four.map(([x, y]) => new T.BoxGeometry(A * 1.42, 0.022, 0.014).translate(A * 0.71, 0, 0).rotateZ(Math.atan2(y, x))), ...four.map(([x, y]) => tube(0.018, 0.02, 0.036, x, y, 0.012))]),
    prop: join(four.map(([x, y]) => new T.CircleGeometry(0.083, 24).translate(x, y, 0.034))),
    blade: new T.BoxGeometry(0.158, 0.014, 0.003), eye: new T.SphereGeometry(0.052, 20, 14), lens: new T.SphereGeometry(0.03, 16, 12), four,
  };
  // the slice of the room the selected tagger's camera covers, cut off by walls and obstacles
  cone = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0x6b97ff, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, fog: false }));
  const idx = []; for (let i = 0; i < RAYS; i++) idx.push(0, i + 1, ((i + 1) % RAYS) + 1);
  cone.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array((RAYS + 1) * 3), 3)); cone.geometry.setIndex(idx); cone.frustumCulled = false; scene.add(cone);
  bubble = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, fog: false }));
  for (const a of ['position', 'color']) bubble.geometry.setAttribute(a, new T.BufferAttribute(new Float32Array(E.WAYS.length * 3), 3)); bubble.geometry.setIndex(bub.tris); bubble.frustumCulled = false; bubble.visible = false; scene.add(bubble);
  scene.add(roomG, obsG, ballsG);
}
const tint = [...COL, RED].map((c) => new T.Color(c)), owner = (w) => (w < 0 ? 2 : w);
// work it out from what the selected tagger knows, and ease toward it so it doesn't jump with every picture
function blow() {
  const br = sim.balls[S.me].brain, t = br.target; bub.on = !!(S.mind && t && br.mode === 'chase' && !sim.done && !br.swarms.has(t.key) && (br.traps || S.mode === 'pincer')); if (!bub.on) { bub.key = null; return; }
  const d = (bub.data = br.bubble(t, sim.t)), key = t.key + S.me, k = bub.key === key ? 0.3 : 1; bub.key = key; d.end.forEach((e, i) => { for (let c = 0; c < 3; c++) bub.pts[i][c] += (e[c] - bub.pts[i][c]) * k; });
  const p = bubble.geometry.attributes.position, q = bubble.geometry.attributes.color; bub.pts.forEach((e, i) => { const c = tint[owner(d.who[i])]; for (let a = 0; a < 3; a++) p.array[i * 3 + a] = e[a]; q.array[i * 3] = c.r; q.array[i * 3 + 1] = c.g; q.array[i * 3 + 2] = c.b; }); p.needsUpdate = q.needsUpdate = true; bubble.material.opacity = S.mode === 'pincer' ? 0.3 : 0.15; // the big sky has enough going on
}
const canvasTex = (w, h, paint) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); paint(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
function buildRoom() {
  if (roomFor === S.size) return; roomFor = S.size; dome = null;
  for (const o of [...roomG.children]) { roomG.remove(o); o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); }
  const [X, Y, Z] = ROOM, H = Math.PI / 2, sky = S.size === 'sky', b = X * 0.625, air = sky ? 0xa8c8df : BG;
  scene.background.set(air); scene.fog.color.set(air);
  sun.position.set(X * 0.567, Y * 0.4, Z * 2.67); sun.target.position.set(X / 2, Y / 2, 0); Object.assign(sun.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: Z * 0.4, far: Z * 3.4 }); sun.shadow.camera.updateProjectionMatrix();
  if (sky) { // open air: farmland running to the horizon under a daytime sky
    let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    const land = canvasTex(1024, 1024, (g, w) => {
      const cols = ['#5f7f4d', '#6d8b52', '#7c9559', '#8a9a5f', '#56764a', '#94995f', '#668650']; g.fillStyle = cols[0]; g.fillRect(0, 0, w, w);
      const split = (x, y, a, c, d) => { if (d && (a > 150 || c > 150 || r() < 0.5)) { const k = 0.35 + r() * 0.3; if (a > c) { split(x, y, a * k, c, d - 1); split(x + a * k, y, a * (1 - k), c, d - 1); } else { split(x, y, a, c * k, d - 1); split(x, y + c * k, a, c * (1 - k), d - 1); } return; } g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y, a, c); g.strokeStyle = 'rgba(38,58,34,.55)'; g.lineWidth = 2; g.strokeRect(x, y, a, c); };
      split(0, 0, w, w, 7); g.strokeStyle = '#a7a492'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, w * 0.3); g.lineTo(w, w * 0.3); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.62, w); g.stroke();
    });
    land.wrapS = land.wrapT = T.RepeatWrapping; land.repeat.set(16, 16);
    const m = new T.Mesh(new T.PlaneGeometry(6400, 6400), new T.MeshStandardMaterial({ map: land, roughness: 1 })); m.position.set(X / 2, Y / 2, 0); m.receiveShadow = true;
    const air2 = canvasTex(4, 512, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#1d5a9e'); k.addColorStop(0.3, '#3f82c2'); k.addColorStop(0.46, '#86b4d6'); k.addColorStop(0.5, '#a8c8df'); k.addColorStop(1, '#a8c8df'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
    dome = new T.Mesh(new T.SphereGeometry(4000, 32, 24).rotateX(H), new T.MeshBasicMaterial({ map: air2, side: 1, fog: false, depthWrite: false })); dome.frustumCulled = false; dome.renderOrder = -1; roomG.add(dome, m); return;
  }
  // the room: every face points inward, so from outside you look through the near ones
  const k = 96, face = (w, h, col, pos, rx, ry) => {
    const t = canvasTex(w * k, h * k, (g, a, c) => { g.fillStyle = col; g.fillRect(0, 0, a, c); g.strokeStyle = `rgba(${BONE},.13)`; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= w; i++) { g.moveTo(i * k, 0); g.lineTo(i * k, c); } for (let j = 0; j <= h; j++) { g.moveTo(0, j * k); g.lineTo(a, j * k); } g.stroke(); });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(...pos); m.rotation.set(rx, ry, 0); m.receiveShadow = true; roomG.add(m);
  };
  face(X, Y, '#3a4a5e', [X / 2, Y / 2, 0], 0, 0); face(X, Y, '#223041', [X / 2, Y / 2, Z], Math.PI, 0);
  face(Z, Y, '#2a394c', [0, Y / 2, Z / 2], 0, H); face(Z, Y, '#2a394c', [X, Y / 2, Z / 2], 0, -H);
  face(X, Z, '#2e3d50', [X / 2, 0, Z / 2], -H, 0); face(X, Z, '#2e3d50', [X / 2, Y, Z / 2], H, 0);
}
// glue shapes into one mesh
function join(list) {
  const pos = [], nor = [], idx = []; for (const q of list) { const n = pos.length / 3; for (const v of q.attributes.position.array) pos.push(v); for (const v of q.attributes.normal.array) nor.push(v); for (const i of q.index.array) idx.push(i + n); q.dispose(); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); q.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); q.setIndex(idx); return q;
}
function build() {
  if (!renderer) return;
  buildRoom();
  for (const o of [...obsG.children]) { obsG.remove(o); o.geometry.dispose(); }
  for (const o of sim.obs) {
    const m = new T.Mesh(o.r ? new T.SphereGeometry(o.r, 48, 32) : new T.BoxGeometry(...o.hi.map((h, i) => h - o.lo[i])), mats.glass);
    m.position.set(...(o.r ? o.c : o.lo.map((l, i) => (l + o.hi[i]) / 2))); m.castShadow = true; obsG.add(m);
  }
  const puffs = sim.sight.slice(sim.obs.length); if (puffs.length) { const m = new T.Mesh(join(puffs.map((o) => new T.SphereGeometry(o.r, 28, 18).translate(...o.c))), mats.haze); m.castShadow = true; m.userData.cloud = true; obsG.add(m); }
  for (const o of [...ballsG.children]) ballsG.remove(o);
  meshes = sim.balls.map((b) => {
    const g = new T.Group(), body = new T.Group(), m = new T.Mesh(geo.shell, b.kind === 'red' ? mats.red : mats['t' + b.id]), f = new T.Mesh(geo.frame, mats.frame), prop = new T.Mesh(geo.prop, mats.prop);
    m.castShadow = f.castShadow = true; body.add(m, f, prop);
    const blades = geo.four.map(([x, y]) => { const q = new T.Mesh(geo.blade, mats.frame); q.position.set(x, y, 0.036); body.add(q); return q; }), u = (g.userData = { m, body, blades, prop }); g.add(body);
    // the camera hangs on a gimbal under the body and points wherever it likes
    if (b.kind === 'tagger') { u.gim = new T.Group(); const l = new T.Mesh(geo.lens, mats.lens); l.position.z = -0.034; u.gim.add(new T.Mesh(geo.eye, mats.eye), l); g.add(u.gim); }
    ballsG.add(g); return g;
  });
}

// ---------------- views: arena and the two taggers' cameras, any one of them big ----------------
const V = { W: 1, H: 1, dpr: 1, rects: [], key: '', dist: 20, dy: 0 }, view = [...document.querySelectorAll('.view')], cap = $('#cap');
const ORB = { az: -1.22, el: 0.36, zoom: 1 }, orb = Object.assign({}, ORB), v3 = new T.Vector3(), mid = [6, 4, 3];
function layout() {
  const W = (V.W = stage.clientWidth || 1), H = (V.H = stage.clientHeight || 1); V.dpr = Math.min(window.devicePixelRatio || 1, 2); V.key = '';
  hud.width = Math.round(W * V.dpr); hud.height = Math.round(H * V.dpr); if (renderer) renderer.setSize(W, H, false);
  const pad = W < 700 ? 12 : 16, w = Math.round(Math.min((W - pad * 2 - 8) / 2, W < 700 ? 230 : clamp(W * 0.33, 200, 360), (H * 0.36 * 4) / 3)), h = Math.round((w * 3) / 4), strip = $('.modes'), top = strip.offsetTop + strip.offsetHeight + 14;
  const small = [0, 1, 2].filter((i) => i !== S.main), free = H - top - h - pad - 8;
  V.rects[small[0]] = { x: pad, y: H - h - pad, w, h }; V.rects[small[1]] = { x: W - pad - w, y: H - h - pad, w, h };
  if (S.main === 0) V.rects[0] = { x: 0, y: 0, w: W, h: H, top, bot: h + pad + 4 };
  else { const mw = Math.floor(Math.min(W - pad * 2, ((free - 22) * 4) / 3)), mh = Math.floor((mw * 3) / 4), y = Math.round(top + (free - 22 - mh) / 2); V.rects[S.main] = { x: Math.round((W - mw) / 2), y, w: mw, h: mh }; cap.style.top = y + mh + 5 + 'px'; }
  const tell = S.mode === 'pincer' && S.main === 0; if (tell) { cap.textContent = 'The bubble is everywhere it can still get to first.'; cap.style.top = V.rects[small[0]].y - 28 + 'px'; }
  cap.hidden = S.main === 0 && !tell;
  view.forEach((b, i) => { const r = V.rects[i]; b.classList.toggle('main', i === S.main); b.tabIndex = i === S.main ? -1 : 0; Object.assign(b.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); });
}
function orbit(r) {
  ROOM.forEach((v, i) => { mid[i] = v / 2; });
  const big = r.top !== undefined, top = big ? r.top : 6, bot = big ? r.bot : 6, az = orb.az, el = orb.el, key = [r.w, r.h, az, el, orb.zoom, big, S.size].join();
  const put = (d) => { cam.position.set(mid[0] + d * Math.cos(el) * Math.cos(az), mid[1] + d * Math.cos(el) * Math.sin(az), mid[2] + d * Math.sin(el)); cam.lookAt(...mid); };
  cam.fov = 34; cam.aspect = r.w / r.h; cam.clearViewOffset(); cam.updateProjectionMatrix();
  if (key !== V.key) {
    V.key = key; let lo = 6 * E.ENV.len, hi = 90 * E.ENV.len, a, b;
    const ok = (d) => {
      put(d); cam.updateMatrixWorld(); let x = 0; a = 1e9; b = -1e9;
      for (let i = 0; i < 8; i++) { v3.set(i & 1 ? ROOM[0] : 0, i & 2 ? ROOM[1] : 0, i & 4 ? ROOM[2] : 0).project(cam); if (v3.z > 1) return false; x = Math.max(x, (Math.abs(v3.x) * r.w) / 2); const y = ((1 - v3.y) * r.h) / 2; a = Math.min(a, y); b = Math.max(b, y); }
      return x < r.w / 2 - 8 && b - a < r.h - top - bot;
    };
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    ok(hi); V.dy = (a + b) / 2 - (top + r.h - bot) / 2; V.dist = hi / orb.zoom;
  }
  put(V.dist); cam.setViewOffset(r.w, r.h, 0, V.dy, r.w, r.h);
}
// exactly the frame the brain last got: from where the camera really was, zoomed as it was, and the world as it
// was when the shutter clicked
function robotEye(i, r) {
  const b = sim.balls[i], f = b.brain.last, shot = (f && b.shots.find((q) => q.n === f.n)) || { t: sim.t, pos: b.p, dir: b.dir, fov: b.fov }, e = { t: shot.t, pos: shot.pos, dir: shot.dir, fov: shot.fov, dets: f ? f.dets : [], off: f ? E.sub(shot.pos, f.pos) : [0, 0, 0] };
  cam.clearViewOffset(); cam.aspect = r.w / r.h; cam.fov = (2 * Math.atan(Math.tan((e.fov * DEG) / 2) / E.ASPECT)) / DEG;
  cam.position.set(...e.pos); cam.lookAt(e.pos[0] + e.dir[0], e.pos[1] + e.dir[1], e.pos[2] + e.dir[2]);
  return e;
}
// how far away a drone can be and still be four pixels wide
const reach = (fov) => (E.focal(sim.spec.cam.px, fov) * E.SPAN) / 4;
function pose(P, Q, D, t) {
  sim.balls.forEach((b, i) => {
    const m = meshes[i], u = m.userData, [w, x, y, z] = Q[i]; m.position.set(...P[i]); u.body.quaternion.set(x, y, z, w);
    b.drone.motors.forEach((s, k) => { u.blades[k].rotation.z = spin[i][k]; });
    if (b.kind === 'tagger') { const g = [0.075 * 2 * (x * z + w * y), 0.075 * 2 * (y * z - w * x), 0.075 * (1 - 2 * (x * x + y * y))], c = P[i].map((v, k) => v - g[k]); u.gim.position.set(-g[0], -g[1], -g[2]); m.updateMatrixWorld(); u.gim.lookAt(c[0] - D[i][0], c[1] - D[i][1], c[2] - D[i][2]); return; }
    // tagged: motors cut, it goes grey, drops, and fades out on the floor
    const dead = b.tagT !== null && t >= b.tagT, k = !dead ? 1 : S.size === 'sky' ? (b.downT === null ? 1 : clamp((1.5 - (t - b.downT)) / 0.4, 0, 1)) : clamp((2.2 - (t - b.tagT)) / 0.4, 0, 1); m.visible = k > 0; m.scale.setScalar(Math.max(k, 0.01)); u.m.material = dead ? mats.out : mats.red; u.prop.visible = !dead;
  });
}
function frustum(b) {
  const a = cone.geometry.attributes.position.array, far = reach(b.fov), ax = E.camAxes(b.dir), t = Math.tan((b.fov * DEG) / 2), side = RAYS / 4; a[0] = b.p[0]; a[1] = b.p[1]; a[2] = b.p[2];
  for (let i = 0; i < RAYS; i++) {
    const u = ((i % side) / side) * 2 - 1, q = Math.floor(i / side), x = [u, 1, -u, -1][q], y = [1, -u, -1, u][q];
    const d = E.unit(b.dir.map((f, k) => f + ax.right[k] * x * t + (ax.up[k] * y * t) / E.ASPECT)); let L = far;
    for (let k = 0; k < 3; k++) if (d[k]) L = Math.min(L, ((d[k] > 0 ? ROOM[k] : 0) - b.p[k]) / d[k]);
    L = E.rayHit(sim.sight, b.p, d, L); for (let k = 0; k < 3; k++) a[(i + 1) * 3 + k] = b.p[k] + d[k] * L;
  }
  cone.geometry.attributes.position.needsUpdate = true; cone.material.color.set(COL[b.id]);
}
function render() {
  const H = V.H, order = [S.main, ...[0, 1, 2].filter((i) => i !== S.main)];
  g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.clearRect(0, 0, V.W, H);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, V.W, H); renderer.setClearColor(BG, 1); renderer.clear(); renderer.setScissorTest(true);
  for (const i of order) {
    const r = V.rects[i]; renderer.setViewport(r.x, H - r.y - r.h, r.w, r.h); renderer.setScissor(r.x, H - r.y - r.h, r.w, r.h);
    let f = null;
    if (i === 0) { blow(); orbit(r); pose(sim.balls.map((b) => b.p), sim.balls.map((b) => b.drone.q), [sim.balls[0].dir, sim.balls[1].dir], sim.t + sim.extra); } else {
      f = robotEye(i - 1, r); let h = null; for (const e of sim.hist) if (!h || Math.abs(e.t - f.t) < Math.abs(h.t - f.t)) h = e;
      h = h || { t: sim.t, p: sim.balls.map((b) => b.p), q: sim.balls.map((b) => b.drone.q), dir: [sim.balls[0].dir, sim.balls[1].dir] }; pose(h.p, h.q, h.dir, h.t);
    }
    if (i && meshes[i - 1]) meshes[i - 1].visible = false;
    if (i === 0) { if (S.hide) sim.balls.forEach((b, k) => { if (b.kind !== 'tagger') meshes[k].visible = false; }); if (S.mind) frustum(sim.balls[S.me]); }
    cone.visible = i === 0 && S.mind && !(bub.on && S.mode === 'pincer'); bubble.visible = i === 0 && bub.on; for (const o of obsG.children) o.material = o.userData.cloud ? (i ? mats.cloud : mats.haze) : i ? mats.solid : mats.glass;
    const sky = S.size === 'sky'; scene.fog.near = i ? (sky ? 250 : 9) : 1200; scene.fog.far = i ? (sky ? 2600 : 40) : 3200; cam.near = sky && !i ? 20 : 0.05;
    if (dome) dome.position.copy(cam.position);
    renderer.shadowMap.needsUpdate = i === order[0]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); renderer.clear(); renderer.render(scene, cam);
    for (const b of [0, 1]) meshes[b].visible = true;
    g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    if (i) { g.clearRect(r.x, r.y, r.w, r.h); drawEye(i - 1, r, f); } else { g.clearRect(r.x, r.y, r.w, r.h); drawArena(r); }
    g.restore();
  }
}

// ---------------- drawing on top ----------------
const hud = $('#hud'), g = hud.getContext('2d');
let rc = null;
const P = (p) => { v3.set(p[0], p[1], p[2]).project(cam); return v3.z > 1 || v3.z < -1 ? null : [rc.x + ((v3.x + 1) / 2) * rc.w, rc.y + ((1 - v3.y) / 2) * rc.h]; };
const px = (p, m) => { v3.set(p[0], p[1], p[2]); return (m * rc.h) / 2 / Math.tan((cam.fov * DEG) / 2) / Math.max(0.05, v3.distanceTo(cam.position)); };
function line(pts) { let on = false; g.beginPath(); for (const p of pts) { if (!p) { on = false; continue; } if (on) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); on = true; } g.stroke(); }
function circle(p, r) { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); }
function txt(s, x, y, col, size = 12.5) { g.font = `700 ${size}px "Familjen Grotesk",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,15,25,.85)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
function gem(p, k) { g.beginPath(); g.moveTo(p[0], p[1] - k); g.lineTo(p[0] + k, p[1]); g.lineTo(p[0], p[1] + k); g.lineTo(p[0] - k, p[1]); g.fill(); }
const secondHand = (tr, id) => tr.mate - tr.own > 0.15; // the teammate has the fresher look
function drawArena(r) {
  rc = r; const big = S.main === 0, len = E.ENV.len, now = sim.t, me = sim.balls[S.me], br = me.brain, C = (i) => [i & 1 ? ROOM[0] : 0, i & 2 ? ROOM[1] : 0, i & 4 ? ROOM[2] : 0];
  const sky = len > 1; // the sky view stays bare: only the chase and the takedowns get marked
  g.strokeStyle = `rgba(${BONE},${sky ? 0.16 : 0.3})`; g.lineWidth = 1; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) line([P(C(i)), P(C(i | b))]);
  // stems down to the floor show how high everything is flying
  sim.balls.forEach((b, i) => {
    if (b.kind === 'out' || (S.hide && b.kind === 'red')) return;
    const f = P([b.p[0], b.p[1], 0]); g.strokeStyle = b.kind === 'red' ? sky ? 'rgba(255,68,51,.45)' : 'rgba(255,68,51,.38)' : COL[b.id] + (sky ? 'aa' : '88'); g.lineWidth = 1; line([P(b.p), f]); if (f) { g.fillStyle = g.strokeStyle; circle(f, sky ? 1.5 : 2); g.fill(); }
    const at = P(b.p); if (at && sky) { g.fillStyle = b.kind === 'red' ? '#ff4433' : COL[b.id]; circle(at, big ? 3.6 : 2.6); g.fill(); } // too small to see from out here
    if (at && big && b.kind === 'red' && b.act !== 'calm') txt('!', at[0], at[1] - (sky ? 11 : px(b.p, R) + 9), '#ffb1a6', 14); // it has noticed them
    if (b.kind !== 'red' || !big) return;
    g.fillStyle = '#ff4433'; const tr = trails[i]; tr.forEach((q, k) => { const p = P(q); if (!p) return; g.globalAlpha = (0.55 * (k + 1)) / tr.length; circle(p, 1.7); g.fill(); }); g.globalAlpha = 1;
  });
  if (sky) drawDowns(now + sim.extra, big);
  const pa = P(sim.balls[0].p), pb = P(sim.balls[1].p);
  if (S.share && pa && pb) { // the radio: a pulse each way whenever the last picture had something in it
    g.strokeStyle = `rgba(${BONE},.28)`; g.lineWidth = 1; g.setLineDash([2, 5]); line([pa, pb]); g.setLineDash([]);
    for (const i of [0, 1]) { const l = sim.balls[i].brain.last; if (!l || !l.dets.length) continue; const [s, e] = i ? [pb, pa] : [pa, pb]; for (let k = 0; k < 3; k++) { const u = (now * 1.4 + k / 3) % 1; g.fillStyle = COL[i]; circle([s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u], 2.6); g.fill(); } }
  }
  if (big) [pa, pb].forEach((p, i) => p && txt(NAME[i], p[0] - px(sim.balls[i].p, R) - 8, p[1], COL[i], 14));
  if (!S.mind || !big) return;
  // out of sight: every place it could be by now
  for (const [key, w] of br.swarms) { const tgt = key === br.key; if (!tgt && !S.hide) continue; g.fillStyle = tgt ? '#fff' : COL[S.me]; for (let i = 0; i < E.GUESSES; i++) { const p = P([w.x[i * 9], w.x[i * 9 + 1], w.x[i * 9 + 2]]); if (!p) continue; g.globalAlpha = clamp(w.w[i] * E.GUESSES * 0.4, 0.12, 0.6); circle(p, sky ? 1.5 : 1.8); g.fill(); } g.globalAlpha = 1; }
  if (bub.on) drawBubble();
  for (const tr of br.tracks) {
    if (!tr.conf || br.swarms.has(tr.key) || (sky && tr.key !== br.key && !S.hide)) continue;
    const q = br.peek(tr, now).p, p = P(q); if (!p) continue;
    const s = br.sigma(tr, now), tgt = tr.key === br.key, col = COL[secondHand(tr) ? 1 - S.me : S.me];
    g.strokeStyle = tgt ? '#fff' : col; g.lineWidth = tgt ? 2 : 1.4; g.globalAlpha = tgt ? 1 : clamp(1 - (s / len) * 0.45, 0.3, 0.9); circle(p, px(q, clamp(2 * s, 0.32 * Math.min(len, 14), 1.2 * len)));
    if (S.hide) { g.fillStyle = 'rgba(255,68,51,.3)'; g.fill(); } g.stroke(); txt(br.label(tr), p[0], p[1] - px(q, 0.32 * Math.min(len, 14)) - 8, tgt ? '#fff' : col); g.globalAlpha = 1;
  }
  if (!sky) { // its thrust, along its own up: the only push it has
    const d = me.drone, k = (d.thrust / (E.BODY.m * E.g * sim.set.power)) * 1.95 * Math.min(len, 25), a = P(me.p), b = P([me.p[0] + d.R[2] * k, me.p[1] + d.R[5] * k, me.p[2] + d.R[8] * k]);
    if (a && b) { g.strokeStyle = '#fff'; g.lineWidth = 2; line([a, b]); const h = Math.atan2(b[1] - a[1], b[0] - a[0]); line([[b[0] - 6 * Math.cos(h - 0.5), b[1] - 6 * Math.sin(h - 0.5)], b, [b[0] - 6 * Math.cos(h + 0.5), b[1] - 6 * Math.sin(h + 0.5)]]); }
  }
  if (br.team && br.slope) { // trapping: no meeting point, each just flies down its own slope
    for (const b of sim.balls.slice(0, 2)) { const s = b.brain.slope; if (!s) continue; const k = (-0.6 * sim.spec.speed) / (E.len(s) || 1), a = P(b.p), e = P(b.p.map((x, i) => x + s[i] * k)); if (a && e) arrow(a, e, COL[b.id]); }
  } else if (br.mode === 'chase' && br.hit && br.aim) {
    const c = COL[S.me]; g.strokeStyle = `rgba(${BONE},.75)`; g.lineWidth = 1.5; g.setLineDash([2, 5]); line([me.p, ...(br.path ? br.path.slice(br.pathI) : []), br.aim].map(P)); g.setLineDash([]);
    if (br.roll) { g.strokeStyle = c; g.lineWidth = 2.6; line(br.roll.slice(0, Math.max(20, br.hit.k + 6)).map(P)); }
    const h = P(br.hit.p); if (h) { g.fillStyle = '#fff'; gem(h, 6); if (br.roll) txt(br.hit.tau.toFixed(1) + ' s', h[0], h[1] + 16, '#fff'); }
  }
}
function arrow(a, b, col) {
  const h = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 9) return; const o = [a[0] + 6 * Math.cos(h), a[1] + 6 * Math.sin(h)];
  for (const [w, c] of [[5, 'rgba(10,15,25,.55)'], [2.6, col]]) { g.lineWidth = w; g.strokeStyle = c; line([o, b]); line([[b[0] - 8 * Math.cos(h - 0.55), b[1] - 8 * Math.sin(h - 0.55)], b, [b[0] - 8 * Math.cos(h + 0.55), b[1] - 8 * Math.sin(h + 0.55)]]); }
}
// the bubble's frame, in the colour of whoever closes that way. Red corners are still open
function drawBubble() {
  const w = bub.data.who, at = bub.pts.map(P), sets = [[], [], [], []]; for (const [a, b] of bub.edges) if (at[a] && at[b]) sets[owner(w[a]) === owner(w[b]) ? owner(w[a]) : 3].push([at[a], at[b]]);
  g.lineWidth = 1; sets.forEach((l, i) => { g.strokeStyle = [...COL, RED, '#ffffff'][i]; g.globalAlpha = (i === 3 ? 0.3 : 0.6) * (S.mode === 'pincer' ? 1 : 0.6); g.beginPath(); for (const [a, b] of l) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke(); });
  g.globalAlpha = 1; at.forEach((p, i) => { if (!p) return; g.fillStyle = w[i] < 0 ? RED : COL[w[i]]; circle(p, w[i] < 0 ? 2.8 : 1.7); g.fill(); });
}
// a drone going down in the sky: a burst in the colour of whoever got it, smoke on the way down, dust
// where it lands and a small cross that stays there
function drawDowns(t, big) {
  sim.balls.forEach((b, i) => {
    if (!b.tagT || b.waiting || t < b.tagT || !falls[i].length) return;
    const age = t - b.tagT, col = COL[b.by], landed = b.downT !== null && t >= b.downT, size = big ? 34 : 18, puff = falls[i];
    g.fillStyle = '#eef2f4';
    for (const [q, at] of puff) { const o = t - at; if (o < 0 || o > 3.2) continue; const p = P(q); if (!p) continue; g.globalAlpha = 0.5 * (1 - o / 3.2); circle(p, (big ? 2.2 : 1.4) + o * (big ? 2.4 : 1.3)); g.fill(); }
    g.globalAlpha = 1;
    if (!landed) { let q = puff[0][0]; for (const e of puff) if (e[1] <= t) q = e[0]; if (t > sim.t - 0.03) q = b.p; const p = P(q); if (p) { g.fillStyle = '#39424c'; circle(p, big ? 3.4 : 2.2); g.fill(); } } else {
      const o = t - b.downT, x = P([b.p[0], b.p[1], 0]);
      if (o < 0.9) { const u = 1 - (1 - o / 0.9) ** 3, ring = []; for (let k = 0; k <= 28; k++) ring.push(P([b.p[0] + Math.cos(k / 28 * 2 * Math.PI) * 11 * u, b.p[1] + Math.sin(k / 28 * 2 * Math.PI) * 11 * u, 0])); g.globalAlpha = 1 - o / 0.9; g.strokeStyle = '#fff'; g.lineWidth = 2; line(ring); g.globalAlpha = 1; }
      if (x) { const k = big ? 5 : 2.5; g.globalAlpha = 0.95; g.strokeStyle = col; g.lineWidth = big ? 2.2 : 1.5; line([[x[0] - k, x[1] - k], [x[0] + k, x[1] + k]]); line([[x[0] + k, x[1] - k], [x[0] - k, x[1] + k]]); g.globalAlpha = 1; }
    }
    const c = P(puff[0][0]); if (!c) return;
    if (age < 0.7) {
      const u = 1 - (1 - age / 0.7) ** 3, a = 1 - age / 0.7; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 1 + 3 * a; circle(c, 5 + size * u); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 1.6; for (let k = 0; k < 8; k++) { const w = (k * Math.PI) / 4 + i, r0 = 4 + size * 0.75 * u, r1 = r0 + size * 0.3 * a; line([[c[0] + Math.cos(w) * r0, c[1] + Math.sin(w) * r0], [c[0] + Math.cos(w) * r1, c[1] + Math.sin(w) * r1]]); }
      if (age < 0.16) { g.fillStyle = '#fff'; circle(c, size * 0.32); g.fill(); }
    }
    g.globalAlpha = 1;
  });
}
// where each tagged drone has fallen, for its smoke
function noteFalls() {
  const t = sim.t + sim.extra; sim.balls.forEach((b, i) => { if (b.kind === 'red') { if (falls[i].length) falls[i] = []; } else if (b.kind === 'out' && !b.waiting && !falls[i].length) falls[i].push([b.p.slice(), b.tagT]); });
  if (t - noted < 0.07) return; noted = t; sim.balls.forEach((b, i) => { if (b.kind === 'out' && b.downT === null) falls[i].push([b.p.slice(), t]); });
}
function drawEye(i, r, f) {
  rc = r; const b = sim.balls[i], br = b.brain, big = S.main === i + 1, fs = big ? 13 : 11.5, wide = sim.spec.cam.px, at = (p) => P(p.map((x, k) => x + f.off[k])); // its map is a little off, so line that up with what the lens saw
  g.lineWidth = big ? 2 : 1.5;
  for (const d of f.dets) { // what the detector reported: a spot in the picture and a size in pixels, nothing else
    const x = r.x + ((d.x + 1) / 2) * r.w, y = r.y + ((1 - d.y) / 2) * r.h, k = Math.max(5, ((d.px / wide) * r.w) / 2 + 3); g.strokeStyle = d.col === 'blue' ? COL[1 - i] : d.col === 'red' ? '#ff6a5c' : '#c9d2d6'; g.strokeRect(x - k, y - k, k * 2, k * 2);
  }
  if (S.size === 'sky') drawDowns(f.t, big);
  if (S.mind) {
    const hunt = br.swarms.get(br.key); if (hunt) { g.fillStyle = '#fff'; g.strokeStyle = 'rgba(10,15,25,.55)'; g.lineWidth = 1; g.globalAlpha = 0.85; for (let j = 0; j < E.GUESSES; j++) { const p = at([hunt.x[j * 9], hunt.x[j * 9 + 1], hunt.x[j * 9 + 2]]); if (!p) continue; circle(p, big ? 3 : 2.1); g.fill(); g.stroke(); } g.globalAlpha = 1; }
    for (const tr of br.tracks) {
      if (!tr.conf || br.swarms.has(tr.key)) continue; const q = tr.t < f.t ? br.peek(tr, f.t).p : tr.p, p = at(q); if (!p || p[0] < r.x || p[0] > r.x + r.w || p[1] < r.y || p[1] > r.y + r.h) continue;
      const tgt = tr.key === br.key, sec = secondHand(tr), col = tgt ? '#fff' : sec ? COL[1 - i] : COL[i], k = Math.max(8, px(q, R) + 6);
      if (sec) { g.strokeStyle = col; g.lineWidth = big ? 2 : 1.5; g.setLineDash([4, 3]); circle(p, k); g.stroke(); g.setLineDash([]); } // can't see it, but the teammate told it
      if (tgt && br.roll) { g.strokeStyle = COL[i]; g.lineWidth = 2; line(br.roll.slice(0, Math.min(br.hit.k, 24) + 1).map(at)); }
      if (tgt) { g.strokeStyle = '#fff'; g.lineWidth = big ? 2.4 : 1.8; const m = k + 3, c = m * 0.45; for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line([[p[0] + u * m, p[1] + w * (m - c)], [p[0] + u * m, p[1] + w * m], [p[0] + u * (m - c), p[1] + w * m]]); }
      if (tgt || big || S.size !== 'sky') txt(br.label(tr) + (tgt && tr.fix && big ? ` · ${tr.fix.far.toFixed(S.size === 'sky' ? 0 : 1)} m` : ''), p[0], Math.max(r.y + 12, p[1] - k - 11), col, fs);
    }
  }
  const zoom = Math.tan((sim.spec.cam.fov * DEG) / 2) / Math.tan((f.fov * DEG) / 2); if (sim.spec.cam.zoom > 1) { g.font = `700 ${big ? 14 : 12.5}px system-ui,sans-serif`; g.textAlign = 'right'; g.textBaseline = 'top'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,15,25,.8)'; const t = `${zoom.toFixed(1)}×`; g.strokeText(t, r.x + r.w - 9, r.y + 7); g.fillStyle = '#fff'; g.fillText(t, r.x + r.w - 9, r.y + 7); }
  if (big) cap.textContent = `What ${NAME[i]} got ${Math.round((sim.t - f.t) * 1000)} ms after it happened. Dashed: told by ${NAME[1 - i]}.`;
}

// ---------------- live math ----------------
const el = {}; for (const id of ['math', 'who', 'n0', 'n1', 'nn', 'fixN', 'k0', 'k1', 'kn', 'mu', 'mv', 'hitE', 'fut', 'fn', 'hit', 'cost', 'team', 'tn', 'left', 'time', 'sMu', 'sPred', 'sHit', 'plot', 'know', 'hm', 'radio', 'mot', 'ax', 'ay', 'az', 'lift', 'fl', 'sDuel', 'vs', 'vsN', 'sTrap', 'exits', 'ex0', 'ex1', 'exN']) el[id] = $('#' + id);
el.fut.innerHTML = [0, 0.25, 0.5, 1].map((t) => `<tr><td>${t ? t + ' s' : 'now'}</td><td></td><td></td><td></td><td></td></tr>`).join('');
const KN = 6, kb = el.know.tBodies[0]; kb.innerHTML = '<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>'.repeat(KN);
const futC = [...el.fut.rows].map((r) => [...r.cells]), knC = [...kb.rows], muR = [...el.mu.children], plot = el.plot, pg = plot.getContext('2d');
function drawPlot(br) {
  const w = plot.clientWidth, h = plot.clientHeight, d = V.dpr; if (!w || !br.roll) return; const need = br.intercept(br.roll, true);
  if (plot.width !== Math.round(w * d)) { plot.width = Math.round(w * d); plot.height = Math.round(h * d); }
  const c = pg, L = 4, B = 20, TT = 8, M = 3, x = (t) => L + (t / M) * (w - L - 6), y = (v) => h - B - (Math.min(v, M * 1.1) / M) * (h - B - TT), me = COL[S.me];
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.font = '12.5px "Familjen Grotesk",system-ui,sans-serif'; c.fillStyle = '#9aa6ae'; c.strokeStyle = `rgba(${BONE},.1)`; c.lineWidth = 1; c.beginPath();
  for (let t = 0; t <= M; t++) { c.moveTo(x(t), TT); c.lineTo(x(t), h - B); c.textAlign = t === 0 ? 'left' : t === M ? 'right' : 'center'; c.fillText(t + ' s', x(t), h - 4); } c.stroke();
  c.lineWidth = 2; c.strokeStyle = '#9aa6ae'; c.beginPath(); c.moveTo(x(0), y(0)); c.lineTo(x(M), y(M)); c.stroke();
  c.save(); c.beginPath(); c.rect(0, 0, w, h - B); c.clip(); c.strokeStyle = me; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); need.forEach((v, k) => c[k ? 'lineTo' : 'moveTo'](x(k * E.ROLL_DT), y(v))); c.stroke(); c.restore();
  if (!br.hit.late) { const a = x(br.hit.tau), b = y(br.hit.tau); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(a, b); c.lineTo(a, h - B); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, 5, 0, 7); c.fill(); }
  const e = y(need[need.length - 1]); c.textAlign = 'right'; c.fillStyle = me; { const ly = e + 26 < h - B ? e + 24 : e - 14; c.lineWidth = 5; c.strokeStyle = '#0a0f19'; c.strokeText('fly time', x(M) - 4, ly); c.fillText('fly time', x(M) - 4, ly); } c.fillStyle = '#9aa6ae'; c.fillText('t', x(2.6) - 4, y(2.6) - 4);
}
el.mot.innerHTML = ['Front left', 'Front right', 'Back left', 'Back right'].map((n) => `<div><span>${n}</span><s></s><b></b></div>`).join('');
const motR = [...el.mot.children], ORDER = [1, 0, 2, 3];
// where it thinks it is, and how wrong that really is
function paintNav() {
  const b = sim.balls[S.me], { nav } = b.brain, fix = nav.fix, sky = S.size === 'sky', d1 = sky ? 1 : 2, f = (a) => a.map((v) => v.toFixed(d1)).join(', '), off = E.dist(nav.p, b.p); el.fixN.textContent = sky ? 'GPS' : 'beacons';
  el.n0.innerHTML = `<b>${f(nav.p)}</b> <span>±${nav.rough.toFixed(d1)} m</span>`; el.n1.innerHTML = fix ? `<span>${sky ? 'last GPS fix' : 'last beacon fix'}</span> <i>${f(fix.p)}</i> <span>${Math.round((sim.t - fix.t) * 1000)} ms old</span>` : '&nbsp;';
  el.nn.textContent = S.gps ? `Motion sensors are quick but drift, ${sky ? 'GPS' : 'the beacons'} ${sky ? 'is' : 'are'} rough and late. It’s really ${off < 0.995 ? Math.round(off * 100) + ' cm' : off.toFixed(1) + ' m'} off right now, but has no way to tell.` : 'Position error is turned off in the settings.';
}
// the selected tagger's rigid body, straight from the physics
function paintFlight() {
  const b = sim.balls[S.me], d = b.drone, { m, kf, lin } = E.BODY, quad = sim.set.quad, top = (sim.set.power * m * E.g) / 4, D = lin + quad * E.len(d.v), up = [d.R[2], d.R[5], d.R[8]];
  const bite = (w) => clamp(w - d.inflow / sim.set.pitch, -0.1 * w, 1.5 * w); // the part of the spin that's still faster than the air
  ORDER.forEach((i, k) => { const w = d.motors[i], f = w > 0 ? kf * w * bite(w) : 0, c = motR[k].children; c[1].style.setProperty('--w', clamp(Math.abs(f) / top, 0, 1).toFixed(3)); c[2].textContent = `${Math.round((Math.abs(w) * 30) / Math.PI / 100) * 100} rpm`; });
  const w = d.motors[1], c = w - bite(w); el.lift.innerHTML = `<div>front left: 6×10⁻⁷ · ${Math.round(w)} · (${Math.round(w)} ${c < 0 ? '+' : '−'} ${Math.abs(Math.round(c))}) = <b>${(kf * w * bite(w)).toFixed(2)} N</b></div>`;
  ['ax', 'ay', 'az'].forEach((id, i) => { const T = up[i] * d.thrust, q = -D * d.v[i]; el[id].innerHTML = `${'xyz'[i]} &nbsp;<b>${n2((T + q) / m - (i === 2 ? E.g : 0))}</b> = (${n2(T)} ${q < 0 ? '−' : '+'} ${Math.abs(q).toFixed(2)}) / ${m}${i === 2 ? ` − ${E.g}` : ''}`; });
  let yaw = Math.atan2(b.dir[1], b.dir[0]) - Math.atan2(d.R[3], d.R[0]); yaw = Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw)) / DEG);
  el.fl.textContent = d.turtle ? 'Crashed. Spinning motors backwards to flip itself upright.' : `Leaning ${(d.tilt / DEG).toFixed(0)}° at ${E.len(d.v).toFixed(1)} m/s. Air rushing through the props leaves ${Math.round(100 * E.grip(sim.set, d.inflow))}% of their full push. The camera is on a gimbal, turned ${yaw.toFixed(0)}° from its nose.`;
}
// how do they trap it: a map of every way out, seen from the red. Left to right is all the way round, top is up
const exc = el.exits.getContext('2d');
function paintTrap(br, t) {
  const d = br.bubble(t, sim.t), w = el.exits.clientWidth, h = el.exits.clientHeight, k = V.dpr, c = exc, n = [0, 0], sky = S.size === 'sky'; if (!w) return; d.who.forEach((x) => { if (x >= 0) n[x]++; });
  if (el.exits.width !== Math.round(w * k)) { el.exits.width = Math.round(w * k); el.exits.height = Math.round(h * k); }
  const at = (u) => [((Math.atan2(u[1], u[0]) / Math.PI + 1) / 2) * (w - 18) + 9, h / 2 - Math.asin(clamp(u[2], -1, 1)) * (h - 22) / Math.PI * 1.25];
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); c.strokeStyle = `rgba(${BONE},.1)`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
  E.WAYS.forEach((u, i) => { const p = at(u), o = d.who[i] < 0, r = o ? 4 + clamp(d.gap[i] * 5, 0, 5) : 2.4 + clamp(-d.gap[i] * 1.6, 0, 4); c.globalAlpha = o ? 1 : 0.8; c.fillStyle = o ? RED : COL[d.who[i]]; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }); c.globalAlpha = 1;
  c.font = '800 13px "Martian Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#0a0f19'; c.lineJoin = 'round';
  br.pair(sim.t).forEach((q, i) => { const id = i ? 1 - S.me : S.me, p = at(E.unit(E.sub(q.p, d.p))); c.strokeText(NAME[id], p[0], p[1]); c.fillStyle = '#fff'; c.fillText(NAME[id], p[0], p[1]); });
  el.ex0.innerHTML = `<div><span style="color:${COL[0]}">A closes</span> <b style="color:${COL[0]}">${n[0]}</b> &nbsp; <span style="color:${COL[1]}">B closes</span> <b style="color:${COL[1]}">${n[1]}</b> &nbsp; <i>open <b style="color:inherit">${d.open}</b></i></div>`;
  const s = br.team && br.slope, v = s && E.len(s) ? s.map((x) => (-x * sim.spec.speed) / E.len(s)) : null, f = (x) => (x < 0 ? '−' : '+') + Math.abs(x * 1000).toFixed(0);
  el.ex1.innerHTML = v ? `<div><span>1 m along x, y, up:</span> ${s.map(f).join(', ')} <span>ms</span></div><div><span>so I fly</span> <b>(${v.map((x) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(sky ? 0 : 1)).join(', ')})</b> <span>m/s</span></div>` : '';
  el.exN.textContent = v ? 'Each dot is a way it could bolt, left to right all the way round, top is up. Both taggers fly downhill on its average head start. Nobody tells them to come from two sides, that’s just where the ways out are.' : br.team ? 'Close enough: going for the catch.' : 'Each dot is a way it could bolt, left to right all the way round, top is up. Chasing on their own, both end up behind it, so the far side stays open.';
}
// pincer only: does working together pay off? Counts every chase since the speeds were last changed
function paintDuel() {
  const row = (i) => { const q = tally[i]; return `<tr class="${+!!S.team === i ? 'pick' : ''}"><td>${i ? 'Together' : 'Each on its own'}</td><td>${q.n}</td><td>${q.n ? (q.s / q.n).toFixed(1) + ' s' : '–'}</td></tr>`; };
  el.vs.innerHTML = '<tr><th></th><th>caught</th><th>average</th></tr>' + row(1) + row(0);
  const usual = S.speed === E.SIZES.sky.blue && S.red === PIN.red; el.vsN.textContent = usual ? USUAL : `Red can do ${S.red} m/s, blue ${S.speed}.`;
}
const median = (a) => [...a].sort((p, q) => p - q)[a.length >> 1];
const ago = (now, t) => (now - t > 8 ? '–' : now - t < 0.95 ? Math.round((now - t) * 1000) + ' ms ago' : (now - t).toFixed(1) + ' s ago');
function paintMath() {
  const br = sim.balls[S.me].brain, t = br.target, now = sim.t, mate = NAME[1 - S.me];
  app.dataset.me = S.me; document.querySelectorAll('.ab button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === S.me)));
  el.who.textContent = sim.done ? 'Round over' : br.say; el.hm.textContent = mate + ' saw it';
  paintNav(); paintFlight();
  // everything in this tagger's memory, and whose camera it came from
  const lost = (x) => br.swarms.has(x.key), known = br.tracks.filter((x) => x.conf).map((x) => ({ x, l: br.label(x), s: br.sigma(x, now) })).sort((a, b) => (b.x === t) - (a.x === t) || a.s - b.s), sky = S.size === 'sky';
  knC.forEach((r, i) => { const q = known[i], c = r.cells; r.className = q && q.x === t ? 'pick' : ''; c[0].textContent = q ? q.l : '\u00a0'; c[1].textContent = q ? ago(now, q.x.own) : ''; c[2].textContent = q ? ago(now, q.x.mate) : ''; c[3].textContent = q ? (lost(q.x) ? 'guessing' : '±' + q.s.toFixed(sky ? 1 : 2) + ' m') : ''; });
  const relay = sim.o.relay, unseen = Math.max(0, S.reds - br.caught - known.length); el.radio.textContent = (relay ? `${br.caught} caught so far, one at a time. ` : `${S.reds} to catch: ${br.caught} done, ${known.length} on this list, ${unseen} not found yet. `) + (S.share ? `${br.got.dots} sightings came in from ${mate}.` : 'Radio is off, so it only knows what it saw itself.');
  const chase = br.mode === 'chase' && t && br.why, pin = S.mode === 'pincer', net = chase && !lost(t) && (br.traps || pin); el.sDuel.hidden = !pin; if (pin) paintDuel(); el.sTrap.hidden = !(pin || (sky && br.fast && (br.traps || !el.sTrap.hidden) && S.reds > br.caught)); el.math.classList.toggle('idle', !chase); if (!chase) return; if (net) paintTrap(br, t);
  const f = t.fix, algo = sim.o.algo, gone = lost(t), one = (a) => a.map((v) => v.toFixed(sky ? 1 : 2)).join(', ');
  if (f) {
    el.k0.innerHTML = `${E.SPAN} · ${Math.round(f.f * f.wide)} / <i>${f.px.toFixed(1)} px</i> = <b>${f.d.toFixed(sky ? 1 : 2)} m</b> <span>±${f.sd.toFixed(sky ? 1 : 2)}</span>`;
    el.k1.innerHTML = `<span>so it’s at</span> <b>${one(f.est)}</b>`;
    el.kn.textContent = gone ? `Lost sight of it ${(now - t.lastSeen).toFixed(1)} s ago. Every white dot is a place it could be by now. Dots the camera checks and finds empty get crossed off.` : `Last seen by ${f.mine ? 'my' : mate + '’s'} camera, ${ago(now, f.t)}. The direction is good to ±${Math.max(1, Math.round((100 * f.far * 0.7) / f.f))} cm, only the distance is vague. A second viewing angle fixes that.`;
  }
  el.sMu.hidden = algo !== 'lean' || gone; el.sPred.hidden = algo === 'off' || gone; el.sHit.hidden = algo === 'off' || gone || !el.sTrap.hidden;
  if (algo === 'lean' && !gone) {
    const up = t.up, lean = Math.acos(clamp(up[2], -1, 1)) / DEG, roll = E.len(t.roll) / DEG, F = E.len(br.leanOf(t.v, t.a)) / E.g, seen = now - t.leant < 0.3, set = (i, v, txt) => { muR[i].children[1].style.setProperty('--w', clamp(v, 0, 1).toFixed(3)); muR[i].children[2].textContent = txt; };
    set(0, seen ? lean / 120 : 0, seen ? `${Math.round(lean)}°` : 'too small'); set(1, seen ? roll / 900 : 0, seen ? `${Math.round(roll / 10) * 10}°/s` : 'to tell'); set(2, F / (sim.set.power * 0.92), F.toFixed(1) + ' g');
    el.mv.innerHTML = `<div><b>${t.sp.toFixed(1)}</b> <span>m/s</span> &nbsp; ${t.v[2] < 0 ? '↓' : '↑'} ${Math.abs(t.v[2]).toFixed(1)} <span>m/s</span> &nbsp; <span>${!seen ? '' : roll > 260 ? 'rolling: a turn is coming' : lean > 95 ? 'diving' : F > 0.45 * sim.set.power ? 'pushing hard' : 'flying steady'}</span></div>`;
  }
  if (algo !== 'off' && !gone && br.roll && br.hit) {
    [0, 5, 10, 20].forEach((k, i) => { const r = futC[i], p = br.roll[k]; for (let a = 0; a < 3; a++) r[a + 1].textContent = sky ? p[a].toFixed(1) : n2(p[a]); r[4].textContent = '±' + br.sigma(t, now + k * E.ROLL_DT).toFixed(sky ? 1 : 2) + ' m'; });
    const m = sim.stats.miss, md = m.length ? median(m) : 0; el.fn.textContent = m.length > 3 ? `Checked against the real drones, a half-second guess is typically ${md < 0.995 ? Math.round(md * 100) + ' cm' : md.toFixed(1) + ' m'} off.` : 'Checking its guesses against the real drones…';
    const w = br.close, h = br.hit; plot.hidden = !!w; el.hitE.innerHTML = w ? 'Close now: <var>my velocity</var> = <var>its velocity</var> + <var>all the speed I have left</var>, straight at it' : 'first <var>t</var> where <var>fly time</var> ≤ <var>t</var>';
    if (w) el.hit.innerHTML = `<div>gaining <b>${n2(w.shut)}</b> <span>m/s</span> &nbsp; ${w.shut > 0.5 ? `contact in <b>${w.tti.toFixed(1)}</b> <span>s</span>` : ''}</div><div><span>line to it turns</span> <b>${Math.round(w.turn)}°/s</b> <span>(0 means they must meet)</span></div>`;
    else { drawPlot(br); el.hit.innerHTML = h.late ? '<div>Can’t reach it within 3 s yet</div>' : `<div>in <b>${h.tau.toFixed(1)} s</b> <span>at</span> (${one(h.p)})</div>`; }
  }
  const q = br.why, gain = br.gain; el.cost.innerHTML = `<div><span>drone ${q.label}</span> &nbsp;<b>${n2(q.J)}</b> = ${q.far.toFixed(sky ? 0 : 1)} / ${gain.toFixed(sky ? 0 : 1)} + ${q.hid.toFixed(1)} + ${q.doubt.toFixed(1)} − ${q.stick.toFixed(1)}</div>`;
  const pl = br.plan, rows = pl ? pl.rows : [br.scores.map((s) => s.J)], give = pl ? pl.give : [br.scores.indexOf(q)], meI = pl ? pl.me : 0, labels = br.scores.map((s) => s.label);
  let cols = labels.map((_, i) => i).sort((a, b) => Math.min(...rows.map((r) => r[a])) - Math.min(...rows.map((r) => r[b]))); cols = [...new Set([...give.filter((i) => i >= 0), ...cols])].slice(0, 4).sort((a, b) => a - b);
  el.team.innerHTML = `<tr><th>drone</th>${cols.map((i) => `<th>${labels[i]}</th>`).join('')}${pl ? '<th>look for more</th>' : ''}</tr>` + rows.map((r, k) => `<tr class="${k === meI ? 'me' : ''}"><td>${NAME[pl ? k : S.me]}</td>${cols.map((i) => `<td class="${give[k] === i ? 'on' : ''}">${n2(r[i])}</td>`).join('')}${pl ? `<td class="go ${give[k] < 0 ? 'on' : ''}">${n2(pl.seek)}</td>` : ''}</tr>`).join('');
  el.tn.textContent = br.team ? `Too fast for one of us alone (up to ${br.top.toFixed(sky ? 0 : 1)} m/s, we do ${sim.spec.speed}), so both go for the one with the lowest total.` : pl ? 'Lower is better. Highlighted: the split with the lowest total (Hungarian algorithm).' : 'Lowest cost wins.';
}

// ---------------- controls ----------------
function setPaused(v) { S.paused = v; $('#pp').setAttribute('aria-label', v ? 'Play' : 'Pause'); $('#ppI').setAttribute('d', v ? 'M4 2.2l9.5 5.8L4 13.8z' : 'M4 2.5h3v11H4zM9 2.5h3v11H9z'); }
$('#pp').addEventListener('click', () => setPaused(!S.paused));
$('#fresh').addEventListener('click', fresh); $('#dN').addEventListener('click', fresh); $('#dR').addEventListener('click', start);
document.querySelectorAll('.ab button').forEach((b, i) => b.addEventListener('click', () => { S.me = i; if (S.main) { S.main = i + 1; layout(); } paintMath(); }));
view.forEach((b, i) => b.addEventListener('click', () => { S.main = i; if (i) S.me = i - 1; layout(); paintMath(); }));
const dlg = $('#set');
$('#open').addEventListener('click', () => dlg.showModal()); $('#close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target !== dlg) return; const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) dlg.close(); });
addEventListener('keydown', (e) => { if (e.code === 'Space' && !dlg.open && e.target === document.body) { e.preventDefault(); setPaused(!S.paused); } });
const RESTART = new Set(['reds', 'obstacles', 'algo', 'share', 'team']), sync = [];
// slider ranges that suit the place
const home = () => (S.size === 'sky' ? 0.17 : ORB.el); // low in the sky, so the horizon shows
function limits() { const sky = S.size === 'sky'; for (const [id, a, b, st] of [['r-speed', sky ? 10 : 1, sky ? 60 : 8, sky ? 1 : 0.1], ['r-red', sky ? 5 : 1, sky ? 60 : 8, sky ? 1 : 0.1]]) { const i = $('#' + id); i.min = a; i.max = b; i.step = st; } sync.forEach((f) => f()); }
// what the page wears in each mode: its own title and its own link
function dress() { app.classList.toggle('sky', S.size === 'sky'); app.classList.toggle('pin', S.mode === 'pincer'); dlg.classList.toggle('pin', S.mode === 'pincer'); document.title = MODES[S.mode] + ' | 7josh'; try { history.replaceState(null, '', location.pathname + location.search + (S.mode === 'room' ? '' : '#' + S.mode)); } catch (e) {} }
addEventListener('hashchange', () => { if (modeIn() !== S.mode) { S.mode = modeIn(); apply('mode'); sync.forEach((f) => f()); } });
function apply(k) {
  if (k === 'mode') { kit(); noTally(); limits(); Object.assign(orb, ORB, { el: home() }); dress(); start(); layout(); return; }
  if (S.mode === 'pincer' && k !== 'math') { if (k === 'speed' || k === 'red') noTally(); if (k === 'team') seed = newSeed(); }
  if (RESTART.has(k)) start(); else if (k === 'math') { app.classList.toggle('nomath', !S.math); layout(); } else if (k === 'speed') sim.spec.speed = S.speed; else if (k === 'red') sim.o.red = S.red; else if (k === 'wild' || k === 'react') sim[k] = S[k]; else if (k === 'gps') sim.o.gps = sim.spec.nav.gps = S.gps;
}
for (const s of document.querySelectorAll('.s')) {
  const { k, c, d, min, max, step, u = '' } = s.dataset, by = d === 'lag' ? 1000 : 1, id = 'r-' + (k || c || d), dec = () => (inp.step.includes('.') ? 1 : 0);
  s.innerHTML = `<label for="${id}">${s.textContent}</label><output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`;
  const inp = s.querySelector('input'), out = s.querySelector('output'), paint = () => { out.innerHTML = (+inp.value).toFixed(dec()) + `<i>${u}</i>`; inp.style.setProperty('--p', ((inp.value - inp.min) / (inp.max - inp.min)) * 100 + '%'); };
  inp.addEventListener('input', () => { if (d) S.ds[d] = sim.set[d] = +inp.value / by; else if (c) { S.cs[c] = sim.spec.cam[c] = +inp.value; S.cam = ''; sync.forEach((f) => f()); } else { S[k] = +inp.value; if (!RESTART.has(k)) apply(k); } paint(); });
  if (k && RESTART.has(k)) inp.addEventListener('change', () => apply(k));
  sync.push(() => { inp.value = d ? Math.round(S.ds[d] * by * 10) / 10 : c ? S.cs[c] : S[k]; paint(); });
}
for (const s of document.querySelectorAll('.seg')) {
  const k = s.dataset.k;
  s.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; if (String(S[k]) === v && k !== 'cam') return; S[k] = k === 'tscale' ? +v : k === 'team' ? v === 'true' : v; if (k === 'cam') { Object.assign(S.cs, E.camFor(S.cam, S.size)); Object.assign(sim.spec.cam, S.cs); } else apply(k); sync.forEach((f) => f()); });
  sync.push(() => s.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(S[k])))));
}
for (const i of dlg.querySelectorAll('.tg input')) { const { k, d } = i.dataset; i.addEventListener('change', () => { if (d) S.ds[d] = sim.set[d] = i.checked; else { S[k] = i.checked; apply(k); sync.forEach((f) => f()); } }); sync.push(() => { i.checked = d ? S.ds[d] : S[k]; }); }
$('#reset').addEventListener('click', () => { Object.assign(S, DEF, { main: 0 }); kit(); noTally(); limits(); Object.assign(orb, ORB, { el: home() }); apply('math'); sync.forEach((f) => f()); start(); });
sync.forEach((f) => f());

// drag to turn the arena, pinch or scroll to zoom
const ptr = new Map(); let pinch = 0;
stage.addEventListener('pointerdown', (e) => { if (S.main || e.target.closest('button,a,.done,.modes')) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); stage.setPointerCapture(e.pointerId); pinch = 0; });
stage.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orb.zoom = clamp((orb.zoom * d) / pinch, 0.6, 3); pinch = d; } else { orb.az -= dx * 0.007; orb.el = clamp(orb.el + dy * 0.006, -0.2, 1.5); }
});
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, (e) => { ptr.delete(e.pointerId); pinch = 0; });
stage.addEventListener('wheel', (e) => { e.preventDefault(); if (!S.main) orb.zoom = clamp(orb.zoom * Math.exp(-e.deltaY * 0.001), 0.6, 3); }, { passive: false });
stage.addEventListener('dblclick', (e) => { if (!e.target.closest('button,a,.done,.modes')) Object.assign(orb, ORB, { el: home() }); });

// ---------------- loop ----------------
new ResizeObserver(layout).observe(stage);
function finish() {
  shown = true; const n = sim.stats.tags, all = n[0] + n[1];
  $('#dT').textContent = sim.t.toFixed(1) + ' s'; $('#dS').textContent = sim.cleared ? `A tagged ${n[0]}, B tagged ${n[1]}` : `Time ran out with ${S.reds - all} left`; $('#done').hidden = false; paintMath();
}
function steps(n) { while (n-- > 0 && !sim.done) { sim.step(); if (S.size === 'sky') noteFalls(); if (sim.tick % 12 === 0) sim.balls.forEach((b, i) => { if (b.kind === 'red') { trails[i].push(b.p.slice()); if (trails[i].length > 12) trails[i].shift(); } }); } }
// pincer: note down every catch, and how long this one has been going
function score() {
  const q = tally[+!!S.team]; for (; counted < sim.took.length; counted++) { q.n++; q.s += sim.took[counted].s; }
  el.left.textContent = `${tally[0].n + tally[1].n} caught`; el.time.textContent = sim.nextUp === null ? `${(sim.t - sim.upAt).toFixed(1)} s on this one` : `took ${sim.took[sim.took.length - 1].s.toFixed(1)} s`;
}
let last = performance.now(), ui = 0;
function loop(now) {
  requestAnimationFrame(loop); const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  if (!S.paused && !sim.done) { acc += dt * S.tscale; const n = Math.floor(acc / E.DT); acc -= n * E.DT; steps(n); }
  if (sim.done && !S.paused && sim.extra < (S.size === 'sky' ? 9 : 2.4)) { acc += dt * S.tscale; const n = Math.floor(acc / E.DT); acc -= n * E.DT; for (let i = 0; i < n; i++) { sim.coda(); if (S.size === 'sky') noteFalls(); } }
  if (!S.paused) sim.balls.forEach((b, i) => { for (let k = 0; k < 4; k++) spin[i][k] += ((k % 2 ? -1 : 1) * b.drone.motors[k] * dt * S.tscale) / 30; }); // slowed down so the eye can follow
  if (sim.done && !shown && (S.size !== 'sky' || !sim.cleared || sim.extra > 1.4)) finish(); // let the last takedown play out
  if (renderer && !window.tagHold) render();
  if (now - ui > 110) { ui = now; if (S.mode === 'pincer') score(); else el.left.textContent = `${sim.redsLeft} left`, el.time.innerHTML = `${sim.t.toFixed(1)} s <b style="color:${COL[0]}">A ${sim.stats.tags[0]}</b> <b style="color:${COL[1]}">B ${sim.stats.tags[1]}</b>`; if (S.math && !S.paused && !sim.done) paintMath(); }
}
limits(); orb.el = home(); dress(); start(); layout(); requestAnimationFrame(loop);
window.tagGame = { get sim() { return sim; }, S, steps, render, paintMath, setPaused };
