// Tag: page code. engine.js is the world, brain.js is each tagger. This file only draws and reads.
import * as T from '../dr/three.min.js';
import * as E from './engine.js';

const { clamp, R, ROOM, DEG } = E;
const $ = (s) => document.querySelector(s);
const newSeed = () => 1000 + Math.floor(Math.random() * 899000);
const n2 = (v) => (v < -0.004 ? '−' : '') + Math.abs(v).toFixed(2);
const NAME = ['A', 'B'], COL = ['#6b97ff', '#3ecfa3'], BONE = '239,232,220';

// ---------------- state ----------------
const DEF = { reds: 12, dodge: false, wild: 1, speed: 2.6, arena: 'blocks', algo: 'imm', share: true, cam: 'normal', tscale: 1, math: true, mind: true, hide: false };
const S = Object.assign({}, DEF, { cs: Object.assign({}, E.CAMS.normal), paused: false, me: 0, main: 0 });
const seedIn = parseInt(new URLSearchParams(location.search).get('seed'), 10);
let seed = seedIn > 0 ? seedIn : newSeed();
const app = $('#app'), stage = $('#stage');
let sim, acc = 0, shown = false, trails = [];
function start() {
  sim = new E.Sim({ seed, reds: S.reds, dodge: S.dodge, wild: S.wild, speed: S.speed, arena: S.arena, algo: S.algo, share: S.share, cam: Object.assign({}, S.cs) });
  acc = 0; shown = false; trails = sim.balls.map(() => []);
  $('#done').hidden = true; build(); paintMath();
}
const fresh = () => { seed = newSeed(); setPaused(false); start(); };

// ---------------- 3D scene (z is up, same metres as the engine) ----------------
let renderer = null;
try { renderer = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); } catch (e) {
  const m = document.createElement('div'); m.className = 'msg'; m.textContent = 'Tag needs WebGL. Try another browser, or turn on hardware acceleration.'; stage.appendChild(m);
}
const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.03, 120); cam.up.set(0, 0, 1);
const obsG = new T.Group(), ballsG = new T.Group(), BG = 0x0b0910, RAYS = 48;
let mats, sphere, meshes = [], cone;
if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.background = new T.Color(BG); scene.fog = new T.Fog(BG, 100, 200);
  const hemi = new T.HemisphereLight(0xf6f1e8, 0x4a4358, 1.7); hemi.position.set(0, 0, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff4e2, 2.1); sun.position.set(6.8, 3.2, 16); sun.target.position.set(6, 4, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 2, far: 20 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.001; scene.add(sun, sun.target);
  // the room: every face points inward, so from outside you look through the near ones
  const face = (w, h, col, line, pos, rx, ry) => {
    const c = document.createElement('canvas'), k = 96; c.width = w * k; c.height = h * k; const g = c.getContext('2d');
    g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = line; g.lineWidth = 2.5; g.beginPath();
    for (let i = 0; i <= w; i++) { g.moveTo(i * k, 0); g.lineTo(i * k, c.height); } for (let j = 0; j <= h; j++) { g.moveTo(0, j * k); g.lineTo(c.width, j * k); } g.stroke();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(...pos); m.rotation.set(rx, ry, 0); m.receiveShadow = true; scene.add(m);
  };
  const [X, Y, Z] = ROOM, H = Math.PI / 2, ln = `rgba(${BONE},.13)`;
  face(X, Y, '#463e56', ln, [X / 2, Y / 2, 0], 0, 0); face(X, Y, '#2b2636', ln, [X / 2, Y / 2, Z], Math.PI, 0);
  face(Z, Y, '#332d40', ln, [0, Y / 2, Z / 2], 0, H); face(Z, Y, '#332d40', ln, [X, Y / 2, Z / 2], 0, -H);
  face(X, Z, '#393248', ln, [X / 2, 0, Z / 2], -H, 0); face(X, Z, '#393248', ln, [X / 2, Y, Z / 2], H, 0);
  const std = (color, glow, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.4, emissive: color, emissiveIntensity: glow }, o));
  mats = { red: std(0xff4433, 0.25), t0: std(0x4f82ff, 0.25), t1: std(0x25b98c, 0.25), out: std(0xffffff, 0.5), eye: std(0xffffff, 0.3), lens: std(0x0e0c13, 0),
    solid: new T.MeshStandardMaterial({ color: 0x6d6483, roughness: 0.8 }), glass: new T.MeshStandardMaterial({ color: 0x8379a0, roughness: 0.8, transparent: true, opacity: 0.42, depthWrite: false }) };
  sphere = new T.SphereGeometry(R, 32, 20);
  // the slice of the room the selected tagger's camera covers, cut off by walls and obstacles
  cone = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0x6b97ff, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, fog: false }));
  const idx = []; for (let i = 0; i < RAYS; i++) idx.push(0, i + 1, ((i + 1) % RAYS) + 1);
  cone.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array((RAYS + 1) * 3), 3)); cone.geometry.setIndex(idx); cone.frustumCulled = false; scene.add(cone);
  scene.add(obsG, ballsG);
}
function build() {
  if (!renderer) return;
  for (const o of [...obsG.children]) { obsG.remove(o); o.geometry.dispose(); }
  for (const o of sim.obs) {
    const m = new T.Mesh(o.r ? new T.SphereGeometry(o.r, 48, 32) : new T.BoxGeometry(...o.hi.map((h, i) => h - o.lo[i])), mats.glass);
    m.position.set(...(o.r ? o.c : o.lo.map((l, i) => (l + o.hi[i]) / 2))); m.castShadow = true; obsG.add(m);
  }
  for (const o of [...ballsG.children]) ballsG.remove(o);
  meshes = sim.balls.map((b) => {
    const g = new T.Group(), m = new T.Mesh(sphere, b.kind === 'red' ? mats.red : mats['t' + b.id]); m.castShadow = true; g.add(m); g.userData.m = m;
    if (b.kind === 'tagger') { const e = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), mats.eye), l = new T.Mesh(new T.SphereGeometry(0.058, 16, 12), mats.lens); e.position.z = -R * 0.82; l.position.z = -R * 1.12; g.add(e, l); }
    ballsG.add(g); return g;
  });
}

// ---------------- views: arena and the two taggers' cameras, any one of them big ----------------
const V = { W: 1, H: 1, dpr: 1, rects: [], key: '', dist: 20, dy: 0 }, view = [...document.querySelectorAll('.view')], cap = $('#cap');
const ORB = { az: -1.22, el: 0.36, zoom: 1 }, orb = Object.assign({}, ORB), v3 = new T.Vector3(), mid = ROOM.map((v) => v / 2);
function layout() {
  const W = (V.W = stage.clientWidth || 1), H = (V.H = stage.clientHeight || 1); V.dpr = Math.min(window.devicePixelRatio || 1, 2); V.key = '';
  hud.width = Math.round(W * V.dpr); hud.height = Math.round(H * V.dpr); if (renderer) renderer.setSize(W, H, false);
  const pad = W < 700 ? 12 : 16, w = Math.round(Math.min((W - pad * 2 - 8) / 2, W < 700 ? 230 : clamp(W * 0.33, 200, 360), (H * 0.36 * 4) / 3)), h = Math.round((w * 3) / 4), top = 64;
  const small = [0, 1, 2].filter((i) => i !== S.main), free = H - top - h - pad - 8;
  V.rects[small[0]] = { x: pad, y: H - h - pad, w, h }; V.rects[small[1]] = { x: W - pad - w, y: H - h - pad, w, h };
  if (S.main === 0) V.rects[0] = { x: 0, y: 0, w: W, h: H, top, bot: h + pad + 4 };
  else { const mw = Math.floor(Math.min(W - pad * 2, ((free - 22) * 4) / 3)), mh = Math.floor((mw * 3) / 4), y = Math.round(top + (free - 22 - mh) / 2); V.rects[S.main] = { x: Math.round((W - mw) / 2), y, w: mw, h: mh }; cap.style.top = y + mh + 5 + 'px'; }
  cap.hidden = S.main === 0;
  view.forEach((b, i) => { const r = V.rects[i]; b.classList.toggle('main', i === S.main); b.tabIndex = i === S.main ? -1 : 0; Object.assign(b.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); });
}
function orbit(r) {
  const big = r.top !== undefined, top = big ? r.top : 6, bot = big ? r.bot : 6, az = orb.az, el = orb.el, key = [r.w, r.h, az, el, orb.zoom, big].join();
  const put = (d) => { cam.position.set(mid[0] + d * Math.cos(el) * Math.cos(az), mid[1] + d * Math.cos(el) * Math.sin(az), mid[2] + d * Math.sin(el)); cam.lookAt(...mid); };
  cam.fov = 34; cam.aspect = r.w / r.h; cam.clearViewOffset(); cam.updateProjectionMatrix();
  if (key !== V.key) {
    V.key = key; let lo = 6, hi = 90, a, b;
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
// exactly the frame the brain last got: that camera position, and the world as it was when the shutter clicked
function robotEye(i, r) {
  const b = sim.balls[i], f = b.brain.last || { t: sim.t, pos: b.p, dir: b.dir, cam: sim.spec.cam, dets: [] };
  cam.clearViewOffset(); cam.aspect = r.w / r.h; cam.fov = (2 * Math.atan(Math.tan((f.cam.fov * DEG) / 2) / E.ASPECT)) / DEG;
  cam.position.set(...f.pos); cam.lookAt(f.pos[0] + f.dir[0], f.pos[1] + f.dir[1], f.pos[2] + f.dir[2]);
  return f;
}
function pose(P, t) {
  sim.balls.forEach((b, i) => {
    const m = meshes[i]; m.position.set(...P[i]);
    if (b.kind === 'tagger') { m.lookAt(P[i][0] - b.dir[0], P[i][1] - b.dir[1], P[i][2] - b.dir[2]); return; }
    const k = b.tagT === null || t < b.tagT ? 1 : clamp(1 - (t - b.tagT) / 0.35, 0, 1); m.visible = k > 0; m.scale.setScalar(Math.max(k, 0.01)); m.userData.m.material = k < 1 ? mats.out : mats.red;
  });
}
function frustum(b) {
  const a = cone.geometry.attributes.position.array, c = sim.spec.cam, ax = E.camAxes(b.dir), t = Math.tan((c.fov * DEG) / 2), side = RAYS / 4; a[0] = b.p[0]; a[1] = b.p[1]; a[2] = b.p[2];
  for (let i = 0; i < RAYS; i++) {
    const u = ((i % side) / side) * 2 - 1, q = Math.floor(i / side), x = [u, 1, -u, -1][q], y = [1, -u, -1, u][q];
    const d = E.unit(b.dir.map((f, k) => f + ax.right[k] * x * t + (ax.up[k] * y * t) / E.ASPECT)); let L = c.range;
    for (let k = 0; k < 3; k++) if (d[k]) L = Math.min(L, ((d[k] > 0 ? ROOM[k] : 0) - b.p[k]) / d[k]);
    L = E.rayHit(sim.obs, b.p, d, L); for (let k = 0; k < 3; k++) a[(i + 1) * 3 + k] = b.p[k] + d[k] * L;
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
    if (i === 0) { orbit(r); pose(sim.balls.map((b) => b.p), sim.t); } else {
      f = robotEye(i - 1, r); let h = null; for (const e of sim.hist) if (!h || Math.abs(e.t - f.t) < Math.abs(h.t - f.t)) h = e;
      pose(h ? h.p : sim.balls.map((b) => b.p), h ? h.t : sim.t);
    }
    if (i && meshes[i - 1]) meshes[i - 1].visible = false;
    if (i === 0) { if (S.hide) sim.balls.forEach((b, k) => { if (b.kind !== 'tagger') meshes[k].visible = false; }); if (S.mind) frustum(sim.balls[S.me]); }
    if (i) sim.balls.forEach((b, k) => { if (k !== i - 1 && meshes[k].position.distanceTo(cam.position) > f.cam.range) meshes[k].visible = false; }); // too far for its camera to make out
    cone.visible = i === 0 && S.mind; for (const o of obsG.children) o.material = i ? mats.solid : mats.glass;
    scene.fog.near = i ? f.cam.range * 0.8 : 100; scene.fog.far = i ? f.cam.range * 3.6 : 200;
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
function txt(s, x, y, col, size = 12.5) { g.font = `700 ${size}px "Schibsted Grotesk",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(14,12,19,.85)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
function gem(p, k) { g.beginPath(); g.moveTo(p[0], p[1] - k); g.lineTo(p[0] + k, p[1]); g.lineTo(p[0], p[1] + k); g.lineTo(p[0] - k, p[1]); g.fill(); }
const secondHand = (tr, id) => tr.mate - tr.own > 0.15; // the teammate has the fresher look
function drawArena(r) {
  rc = r; const big = S.main === 0, now = sim.t, me = sim.balls[S.me], br = me.brain, C = (i) => [i & 1 ? ROOM[0] : 0, i & 2 ? ROOM[1] : 0, i & 4 ? ROOM[2] : 0];
  g.strokeStyle = `rgba(${BONE},.3)`; g.lineWidth = 1; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) line([P(C(i)), P(C(i | b))]);
  // stems down to the floor show how high everything is flying
  sim.balls.forEach((b, i) => {
    if (b.kind === 'out' || (S.hide && b.kind === 'red')) return;
    const f = P([b.p[0], b.p[1], 0]); g.strokeStyle = b.kind === 'red' ? 'rgba(255,68,51,.38)' : COL[b.id] + '88'; g.lineWidth = 1; line([P(b.p), f]); if (f) { g.fillStyle = g.strokeStyle; circle(f, 2); g.fill(); }
    if (b.kind !== 'red' || !big) return;
    g.fillStyle = '#ff4433'; const tr = trails[i]; tr.forEach((q, k) => { const p = P(q); if (!p) return; g.globalAlpha = (0.55 * (k + 1)) / tr.length; circle(p, 1.7); g.fill(); }); g.globalAlpha = 1;
  });
  const pa = P(sim.balls[0].p), pb = P(sim.balls[1].p);
  if (S.share && pa && pb) { // the radio: a pulse each way whenever the last picture had something in it
    g.strokeStyle = `rgba(${BONE},.28)`; g.lineWidth = 1; g.setLineDash([2, 5]); line([pa, pb]); g.setLineDash([]);
    for (const i of [0, 1]) { const l = sim.balls[i].brain.last; if (!l || !l.dets.some((d) => d.red)) continue; const [s, e] = i ? [pb, pa] : [pa, pb]; for (let k = 0; k < 3; k++) { const u = (now * 1.4 + k / 3) % 1; g.fillStyle = COL[i]; circle([s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u], 2.6); g.fill(); } }
  }
  if (big) [pa, pb].forEach((p, i) => p && txt(NAME[i], p[0], p[1] - px(sim.balls[i].p, R) - 10, COL[i], 14));
  if (!S.mind || !big) return;
  for (const tr of br.tracks) {
    if (!tr.conf) continue;
    const q = br.peek(tr, now).p, p = P(q); if (!p) continue;
    const s = br.sigma(tr, now), tgt = tr.key === br.key, col = COL[secondHand(tr) ? 1 - S.me : S.me];
    g.strokeStyle = tgt ? '#fff' : col; g.lineWidth = tgt ? 2 : 1.4; g.globalAlpha = tgt ? 1 : clamp(1 - s * 0.45, 0.3, 0.9); circle(p, px(q, clamp(2 * s, 0.32, 1.2)));
    if (S.hide) { g.fillStyle = 'rgba(255,68,51,.3)'; g.fill(); } g.stroke(); txt(br.label(tr), p[0], p[1] - px(q, 0.32) - 8, tgt ? '#fff' : col); g.globalAlpha = 1;
  }
  if (br.mode === 'chase' && br.hit && br.aim) {
    const c = COL[S.me]; g.strokeStyle = `rgba(${BONE},.75)`; g.lineWidth = 1.5; g.setLineDash([2, 5]); line([me.p, ...(br.path ? br.path.slice(br.pathI) : []), br.aim].map(P)); g.setLineDash([]);
    if (br.roll) { g.strokeStyle = c; g.lineWidth = 2.6; line(br.roll.slice(0, Math.max(20, br.hit.k + 6)).map(P)); }
    const h = P(br.hit.p); if (h) { g.fillStyle = '#fff'; gem(h, 6); if (br.roll) txt(br.hit.tau.toFixed(1) + ' s', h[0], h[1] + 16, '#fff'); }
  }
}
function drawEye(i, r, f) {
  rc = r; const br = sim.balls[i].brain, big = S.main === i + 1, fs = big ? 13 : 11.5, seen = [];
  g.lineWidth = big ? 2 : 1.5;
  for (const d of f.dets) { // what the detector reported for this frame, errors and all
    const p = P(d.p); if (!p) continue; const s = Math.max(5, px(d.p, R * 1.3)); g.strokeStyle = d.red ? '#ff6a5c' : COL[1 - i]; g.strokeRect(p[0] - s, p[1] - s, s * 2, s * 2); if (d.red) seen.push(p);
  }
  if (S.mind) for (const tr of br.tracks) {
    if (!tr.conf) continue; const q = tr.t < f.t ? br.peek(tr, f.t).p : tr.p, p = P(q); if (!p || p[0] < r.x || p[0] > r.x + r.w || p[1] < r.y || p[1] > r.y + r.h) continue;
    const tgt = tr.key === br.key, sec = secondHand(tr), col = tgt ? '#fff' : sec ? COL[1 - i] : COL[i], s = Math.max(6, px(q, R * 1.5));
    if (sec) { g.strokeStyle = col; g.lineWidth = big ? 2 : 1.5; g.setLineDash([4, 3]); circle(p, s); g.stroke(); g.setLineDash([]); } // can't see it, but the teammate told it
    if (tgt && br.roll) { g.strokeStyle = COL[i]; g.lineWidth = 2; line(br.roll.slice(0, br.hit.k + 1).map(P)); const h = P(br.hit.p); if (h) { g.fillStyle = '#fff'; gem(h, big ? 6 : 4); } }
    txt(br.label(tr), p[0], p[1] - s - 8, col, fs);
  }
  if (big) cap.textContent = `What ${NAME[i]} got ${Math.round((sim.t - f.t) * 1000)} ms after it happened. Dashed: told by ${NAME[1 - i]}.`;
}

// ---------------- live math ----------------
const el = {}; for (const id of ['math', 'who', 'k0', 'k1', 'k2', 'kn', 'mu', 'muS', 'mv', 'fut', 'fn', 'hit', 'cost', 'team', 'tn', 'left', 'time', 'sMu', 'sPred', 'sHit', 'plot', 'know', 'hm', 'radio']) el[id] = $('#' + id);
el.fut.innerHTML = [0, 0.5, 1, 1.5].map((t) => `<tr><td>${t ? t + ' s' : 'now'}</td><td></td><td></td><td></td><td></td></tr>`).join('');
const KN = 6, kb = el.know.tBodies[0]; kb.innerHTML = '<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>'.repeat(KN);
const futC = [...el.fut.rows].map((r) => [...r.cells]), knC = [...kb.rows], muR = [...el.mu.children], plot = el.plot, pg = plot.getContext('2d');
function drawPlot(br) {
  const w = plot.clientWidth, h = plot.clientHeight, d = V.dpr; if (!w || !br.need) return;
  if (plot.width !== Math.round(w * d)) { plot.width = Math.round(w * d); plot.height = Math.round(h * d); }
  const c = pg, L = 4, B = 20, TT = 8, M = 3, x = (t) => L + (t / M) * (w - L - 6), y = (v) => h - B - (Math.min(v, M * 1.1) / M) * (h - B - TT), me = COL[S.me];
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.font = '12.5px "Schibsted Grotesk",system-ui,sans-serif'; c.fillStyle = '#a49d93'; c.strokeStyle = `rgba(${BONE},.1)`; c.lineWidth = 1; c.beginPath();
  for (let t = 0; t <= M; t++) { c.moveTo(x(t), TT); c.lineTo(x(t), h - B); c.textAlign = t === 0 ? 'left' : t === M ? 'right' : 'center'; c.fillText(t + ' s', x(t), h - 4); } c.stroke();
  c.lineWidth = 2; c.strokeStyle = '#a49d93'; c.beginPath(); c.moveTo(x(0), y(0)); c.lineTo(x(M), y(M)); c.stroke();
  c.save(); c.beginPath(); c.rect(0, 0, w, h - B); c.clip(); c.strokeStyle = me; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); br.need.forEach((v, k) => c[k ? 'lineTo' : 'moveTo'](x(k * E.ROLL_DT), y(v))); c.stroke(); c.restore();
  if (!br.hit.late) { const a = x(br.hit.tau), b = y(br.hit.tau); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(a, b); c.lineTo(a, h - B); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, 5, 0, 7); c.fill(); }
  const e = y(br.need[br.need.length - 1]); c.textAlign = 'right'; c.fillStyle = me; { const ly = e + 26 < h - B ? e + 24 : e - 14; c.lineWidth = 5; c.strokeStyle = '#0e0c13'; c.strokeText('fly time', x(M) - 4, ly); c.fillText('fly time', x(M) - 4, ly); } c.fillStyle = '#a49d93'; c.fillText('t', x(2.6) - 4, y(2.6) - 4);
}
const median = (a) => [...a].sort((p, q) => p - q)[a.length >> 1];
const ago = (now, t) => (now - t > 8 ? '–' : now - t < 0.95 ? Math.round((now - t) * 1000) + ' ms ago' : (now - t).toFixed(1) + ' s ago');
function paintMath() {
  const br = sim.balls[S.me].brain, t = br.target, now = sim.t, mate = NAME[1 - S.me];
  app.dataset.me = S.me; document.querySelectorAll('.ab button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === S.me)));
  el.who.textContent = sim.done ? 'Round over' : br.say; el.hm.textContent = mate + ' saw it';
  // everything in this tagger's memory, and whose camera it came from
  const known = br.tracks.filter((x) => x.conf).map((x) => ({ x, l: br.label(x), s: br.sigma(x, now) })).sort((a, b) => (b.x === t) - (a.x === t) || a.s - b.s), only = known.filter((q) => now - q.x.own > 5).length;
  knC.forEach((r, i) => { const q = known[i], c = r.cells; r.className = q && q.x === t ? 'pick' : ''; c[0].textContent = q ? q.l : '\u00a0'; c[1].textContent = q ? ago(now, q.x.own) : ''; c[2].textContent = q ? ago(now, q.x.mate) : ''; c[3].textContent = q ? '±' + q.s.toFixed(2) + ' m' : ''; });
  el.radio.textContent = !S.share ? 'Radio is off, so it only knows what it saw itself.' : `${known.length > KN ? `${known.length - KN} more. ` : ''}${br.got.dots} sightings received from ${mate}. ${only ? `${only} of these dots ${only > 1 ? 'are' : 'is'} known only from ${mate}.` : ''}`;
  const chase = br.mode === 'chase' && t && br.hit && br.why; el.math.classList.toggle('idle', !chase); if (!chase) return;
  const f = t.fix, algo = sim.o.algo, m3 = (v) => v.toFixed(3);
  if (f) {
    for (let i = 0; i < 3; i++) el['k' + i].innerHTML = `${'xyz'[i]} &nbsp;<b>${m3(f.est[i])}</b> = ${m3(f.guess[i])} + ${f.k[i].toFixed(2)} · (<i>${m3(f.z[i])}</i> − ${m3(f.guess[i])})`;
    el.kn.textContent = `Last seen by ${f.mine ? 'my' : mate + '’s'} camera, ${ago(now, f.t)}. Good to ±${(Math.min(...f.r) * 100).toFixed(1)} to ${(Math.max(...f.r) * 100).toFixed(1)} cm.`;
  }
  el.sMu.hidden = algo !== 'imm'; el.sPred.hidden = el.sHit.hidden = algo === 'off';
  if (algo === 'imm') {
    const top = t.mu.indexOf(Math.max(...t.mu)); muR.forEach((r, i) => { r.classList.toggle('on', i === top); r.children[1].style.setProperty('--w', t.mu[i].toFixed(3)); r.children[2].textContent = Math.round(t.mu[i] * 100) + '%'; });
    el.muS.textContent = t.acc < 0 ? 'Slowing down' : 'Speeding up'; const up = t.v[2];
    el.mv.innerHTML = `<div><b>${t.sp.toFixed(2)}</b> <span>m/s</span> &nbsp; ${up < 0 ? '↓' : '↑'} ${Math.abs(up).toFixed(2)} <span>m/s</span> &nbsp; ${((E.len(t.w) * 180) / Math.PI).toFixed(0)}<span>°/s turn</span></div>`;
  }
  if (algo !== 'off' && br.roll) {
    [0, 10, 20, 30].forEach((k, i) => { const r = futC[i], p = br.roll[k]; for (let a = 0; a < 3; a++) r[a + 1].textContent = n2(p[a]); r[4].textContent = '±' + br.sigma(t, now + k * E.ROLL_DT).toFixed(2) + ' m'; });
    const m = sim.stats.miss; el.fn.textContent = m.length > 3 ? `Checked against the real dots, a 1 s guess is typically ${Math.round(median(m) * 100)} cm off.` : 'Checking its guesses against the real dots…';
    drawPlot(br); const h = br.hit; el.hit.innerHTML = h.late ? '<div>Can’t reach it within 3 s yet</div>' : `<div>${br.need[h.k].toFixed(2)} ≤ <b>${h.tau.toFixed(2)} s</b> <span>at</span> (${h.p.map(n2).join(', ')})</div>`;
  }
  const q = br.why; el.cost.innerHTML = `<div><span>dot ${q.label}</span> &nbsp;<b>${n2(q.J)}</b> = ${q.tau.toFixed(2)} + ${(0.25 * q.age).toFixed(2)} + ${(0.6 * q.sig).toFixed(2)} − ${q.stick.toFixed(1)}</div>`;
  const pl = br.plan, rows = pl ? pl.rows : [br.scores.map((s) => s.J)], give = pl ? pl.give : [br.scores.indexOf(q)], meI = pl ? pl.me : 0, labels = br.scores.map((s) => s.label);
  let cols = labels.map((_, i) => i).sort((a, b) => rows[meI][a] - rows[meI][b]); cols = [...new Set([...give.filter((i) => i >= 0), ...cols])].slice(0, 5).sort((a, b) => a - b);
  el.team.innerHTML = `<tr><th>dot</th>${cols.map((i) => `<th>${labels[i]}</th>`).join('')}</tr>` + rows.map((r, k) => `<tr class="${k === meI ? 'me' : ''}"><td>${NAME[pl ? k : S.me]}</td>${cols.map((i) => `<td class="${give[k] === i ? 'on' : ''}">${n2(r[i])}</td>`).join('')}</tr>`).join('');
  el.tn.textContent = pl ? 'Highlighted: the split with the lowest total cost (Hungarian algorithm).' : 'Lowest cost wins.';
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
const RESTART = new Set(['reds', 'arena', 'algo', 'share']), sync = [];
function apply(k) { if (RESTART.has(k)) start(); else if (k === 'math') { app.classList.toggle('nomath', !S.math); layout(); } else if (k === 'speed') sim.spec.speed = S.speed; else if (k === 'wild' || k === 'dodge') sim[k] = S[k]; }
for (const s of dlg.querySelectorAll('.s')) {
  const { k, c, min, max, step, u = '' } = s.dataset, id = 'r-' + (k || c), dec = step.includes('.') ? 1 : 0;
  s.innerHTML = `<label for="${id}">${s.textContent}</label><output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`;
  const inp = s.querySelector('input'), out = s.querySelector('output'), paint = () => { out.textContent = (+inp.value).toFixed(dec) + u; inp.style.setProperty('--p', ((inp.value - min) / (max - min)) * 100 + '%'); };
  inp.addEventListener('input', () => { if (c) { S.cs[c] = sim.spec.cam[c] = +inp.value; S.cam = ''; sync.forEach((f) => f()); } else { S[k] = +inp.value; if (!RESTART.has(k)) apply(k); } paint(); });
  if (k && RESTART.has(k)) inp.addEventListener('change', () => apply(k));
  sync.push(() => { inp.value = c ? S.cs[c] : S[k]; paint(); });
}
for (const s of dlg.querySelectorAll('.seg')) {
  const k = s.dataset.k;
  s.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S[k] = k === 'tscale' ? +b.dataset.v : b.dataset.v; if (k === 'cam') { Object.assign(S.cs, E.CAMS[S.cam]); Object.assign(sim.spec.cam, S.cs); } else apply(k); sync.forEach((f) => f()); });
  sync.push(() => s.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(S[k])))));
}
for (const i of dlg.querySelectorAll('.tg input')) { i.addEventListener('change', () => { S[i.dataset.k] = i.checked; apply(i.dataset.k); }); sync.push(() => { i.checked = S[i.dataset.k]; }); }
$('#reset').addEventListener('click', () => { Object.assign(S, DEF, { main: 0 }); Object.assign(S.cs, E.CAMS.normal); Object.assign(orb, ORB); apply('math'); sync.forEach((f) => f()); start(); });
sync.forEach((f) => f());

// drag to turn the arena, pinch or scroll to zoom
const ptr = new Map(); let pinch = 0;
stage.addEventListener('pointerdown', (e) => { if (S.main || e.target.closest('button,a,.done')) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); stage.setPointerCapture(e.pointerId); pinch = 0; });
stage.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orb.zoom = clamp((orb.zoom * d) / pinch, 0.6, 3); pinch = d; } else { orb.az -= dx * 0.007; orb.el = clamp(orb.el + dy * 0.006, -0.2, 1.5); }
});
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, (e) => { ptr.delete(e.pointerId); pinch = 0; });
stage.addEventListener('wheel', (e) => { e.preventDefault(); if (!S.main) orb.zoom = clamp(orb.zoom * Math.exp(-e.deltaY * 0.001), 0.6, 3); }, { passive: false });
stage.addEventListener('dblclick', (e) => { if (!e.target.closest('button,a,.done')) Object.assign(orb, ORB); });

// ---------------- loop ----------------
new ResizeObserver(layout).observe(stage);
function finish() {
  shown = true; const n = sim.stats.tags, all = n[0] + n[1];
  $('#dT').textContent = sim.t.toFixed(1) + ' s'; $('#dS').textContent = sim.cleared ? `A tagged ${n[0]}, B tagged ${n[1]}` : `Time ran out with ${S.reds - all} left`; $('#done').hidden = false; paintMath();
}
function steps(n) { while (n-- > 0 && !sim.done) { sim.step(); if (sim.tick % 12 === 0) sim.balls.forEach((b, i) => { if (b.kind === 'red') { trails[i].push(b.p.slice()); if (trails[i].length > 12) trails[i].shift(); } }); } }
let last = performance.now(), ui = 0;
function loop(now) {
  requestAnimationFrame(loop); const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  if (!S.paused && !sim.done) { acc += dt * S.tscale; const n = Math.floor(acc / E.DT); acc -= n * E.DT; steps(n); }
  if (sim.done && !shown) finish();
  if (renderer && !window.tagHold) render();
  if (now - ui > 110) { ui = now; el.left.textContent = `${sim.redsLeft} left`; el.time.textContent = sim.t.toFixed(1) + ' s'; if (S.math && !S.paused && !sim.done) paintMath(); }
}
start(); layout(); requestAnimationFrame(loop);
window.tagGame = { get sim() { return sim; }, S, steps, render, paintMath, setPaused };
