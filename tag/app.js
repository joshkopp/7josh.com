// Tag: page code. The game and the chasers' brains live in engine.js.
import * as T from '../dr/three.min.js';
import * as E from './engine.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const newSeed = () => 1000 + Math.floor(Math.random() * 899000);
const n2 = (v) => (v < -0.004 ? '−' : '') + Math.abs(v).toFixed(2);
const name = (id) => String.fromCharCode(65 + (id % 26)) + (id > 25 ? Math.floor(id / 26) : '');

// ---------------- state ----------------
const DEF = { reds: 12, chasers: 2, join: false, dodge: false, wild: 1, speed: 2.7, arena: 'pillars', algo: 'imm', radio: true, cam: 'normal', tscale: 1, view: 'arena', math: true, mind: true };
const S = Object.assign({}, DEF, { cs: Object.assign({}, E.CAMS.normal), paused: false, sel: 0 });
const qs = new URLSearchParams(location.search);
let seed = parseInt(qs.get('seed'), 10) > 0 ? parseInt(qs.get('seed'), 10) : newSeed();
const app = $('#app'), stage = $('#stage');
let sim, acc = 0, shown = false, trails = [];
function start() {
  sim = new E.Sim({ seed, reds: S.reds, chasers: S.chasers, join: S.join, dodge: S.dodge, wild: S.wild, speed: S.speed, arena: S.arena, algo: S.algo, radio: S.radio, cam: Object.assign({}, S.cs) });
  S.sel = 0; acc = 0; shown = false; trails = sim.balls.map(() => []);
  $('#done').hidden = true;
  build();
}
const fresh = () => { seed = newSeed(); setPaused(false); start(); };
const chasers = () => sim.balls.filter((b) => b.kind === 'chaser');
const sel = () => { const b = sim.balls[S.sel]; return b && b.kind === 'chaser' ? b : sim.balls[(S.sel = 0)]; };

// ---------------- 3D ----------------
const RED = 0xff4433, BLUE = 0x4f82ff, W2 = E.FIELD.w / 2, H2 = E.FIELD.h / 2;
const X = (x) => x - W2, Z = (y) => y - H2;
let renderer = null;
try { renderer = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); } catch (e) {
  const m = document.createElement('div'); m.className = 'msg'; m.textContent = 'Tag needs WebGL. Try another browser, or turn on hardware acceleration.'; stage.appendChild(m);
}
const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 120);
const obsG = new T.Group(), ballsG = new T.Group();
const RAYS = 90;
let cone, mats, sphere, meshes = [];
if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  scene.background = new T.Color(0x0b0910);
  scene.add(new T.HemisphereLight(0xf4efe6, 0x2a2536, 1.5));
  const sun = new T.DirectionalLight(0xfff4e2, 2.6);
  sun.position.set(-6, 14, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 6.5, bottom: -6.5, near: 2, far: 30 });
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0005; scene.add(sun);
  const fc = document.createElement('canvas'); fc.width = 2048; fc.height = 1024;
  const g = fc.getContext('2d'), k = 128;
  g.fillStyle = '#2a2536'; g.fillRect(0, 0, 2048, 1024);
  g.strokeStyle = 'rgba(239,232,220,.075)'; g.lineWidth = 2; g.beginPath();
  for (let i = 1; i < 16; i++) { g.moveTo(i * k, 0); g.lineTo(i * k, 1024); }
  for (let j = 1; j < 8; j++) { g.moveTo(0, j * k); g.lineTo(2048, j * k); }
  g.stroke();
  const ft = new T.CanvasTexture(fc); ft.colorSpace = T.SRGBColorSpace; ft.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const floor = new T.Mesh(new T.PlaneGeometry(E.FIELD.w, E.FIELD.h), new T.MeshStandardMaterial({ map: ft, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const railM = new T.MeshStandardMaterial({ color: 0xefe8dc, roughness: 0.6 });
  const rail = (w, d, x, z) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.16, d), railM); m.position.set(x, 0.08, z); m.castShadow = true; scene.add(m); };
  rail(E.FIELD.w + 0.2, 0.1, 0, -H2 - 0.05); rail(E.FIELD.w + 0.2, 0.1, 0, H2 + 0.05);
  rail(0.1, E.FIELD.h, -W2 - 0.05, 0); rail(0.1, E.FIELD.h, W2 + 0.05, 0);
  mats = {
    red: new T.MeshStandardMaterial({ color: RED, roughness: 0.4, emissive: RED, emissiveIntensity: 0.18 }),
    chaser: new T.MeshStandardMaterial({ color: BLUE, roughness: 0.35, emissive: BLUE, emissiveIntensity: 0.22 }),
    out: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.5 }),
    eye: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }),
    obs: new T.MeshStandardMaterial({ color: 0x57506a, roughness: 0.75 }),
  };
  sphere = new T.SphereGeometry(E.R, 32, 20);
  cone = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.17, depthWrite: false, side: T.DoubleSide }));
  const idx = []; for (let i = 1; i <= RAYS; i++) idx.push(0, i, i + 1);
  cone.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array((RAYS + 2) * 3), 3)); cone.geometry.setIndex(idx);
  cone.frustumCulled = false; scene.add(cone);
  scene.add(obsG, ballsG);
}
function build() {
  if (!renderer) return;
  for (const o of [...obsG.children]) { obsG.remove(o); o.geometry.dispose(); }
  for (const o of sim.obs) {
    const m = new T.Mesh(o.k === 'c' ? new T.CylinderGeometry(o.r, o.r, 0.7, 56) : new T.BoxGeometry(o.w, 0.7, o.h), mats.obs);
    m.position.set(X(o.x), 0.35, Z(o.y)); m.castShadow = m.receiveShadow = true; obsG.add(m);
  }
  for (const o of [...ballsG.children]) ballsG.remove(o);
  meshes = sim.balls.map(() => {
    const g = new T.Group(), m = new T.Mesh(sphere, mats.red), eye = new T.Mesh(new T.SphereGeometry(0.07, 16, 12), mats.eye), pivot = new T.Group();
    m.castShadow = true; m.position.y = E.R; eye.position.set(E.R * 0.86, E.R * 1.3, 0); pivot.add(eye); g.add(m, pivot);
    g.userData = { m, pivot }; ballsG.add(g); return g;
  });
}
// what the camera can actually see: its view cone, cut short by walls and pillars
function sight(c) {
  const a = cone.geometry.attributes.position.array, half = (sim.cam.fov * Math.PI) / 360;
  a[0] = X(c.x); a[1] = 0.012; a[2] = Z(c.y);
  for (let i = 0; i <= RAYS; i++) {
    const t = c.cam - half + (2 * half * i) / RAYS, dx = Math.cos(t), dy = Math.sin(t);
    let d = sim.cam.range;
    if (dx) d = Math.min(d, ((dx > 0 ? E.FIELD.w : 0) - c.x) / dx);
    if (dy) d = Math.min(d, ((dy > 0 ? E.FIELD.h : 0) - c.y) / dy);
    for (const o of sim.obs) {
      if (o.k === 'c') {
        const fx = o.x - c.x, fy = o.y - c.y, along = fx * dx + fy * dy, off = o.r * o.r - (fx * fx + fy * fy - along * along);
        if (along > 0 && off > 0) d = Math.min(d, along - Math.sqrt(off));
      } else {
        const x1 = (o.x0 - c.x) / dx, x2 = (o.x1 - c.x) / dx, y1 = (o.y0 - c.y) / dy, y2 = (o.y1 - c.y) / dy;
        const n = Math.max(Math.min(x1, x2), Math.min(y1, y2)), f = Math.min(Math.max(x1, x2), Math.max(y1, y2));
        if (n > 0 && n < f) d = Math.min(d, n);
      }
    }
    const k = i * 3 + 3; a[k] = X(c.x + dx * d); a[k + 1] = 0.012; a[k + 2] = Z(c.y + dy * d);
  }
  cone.geometry.attributes.position.needsUpdate = true;
}

// ---------------- camera: fits the arena to any screen, long side up on phones ----------------
const V = { W: 1, H: 1, dpr: 1, az: 0, el: 1, zoom: 1, dist: 14, dy: 0, key: '' };
const v3 = new T.Vector3();
let userAz = 0, userEl = null;
const F = { x: 0, z: 0, a: 0, on: false };
function fit() {
  const tall = V.W / V.H < 1.15;
  V.az = (tall ? Math.PI / 2 : 0) + userAz; V.el = userEl === null ? (tall ? 0.86 : clamp(1.62 - 0.36 * (V.W / V.H), 0.9, 1.22)) : userEl;
  const key = [V.W, V.H, V.az, V.el, V.zoom].join();
  if (key === V.key) return;
  V.key = key;
  const top = 66, bot = 18, side = 12;
  cam.clearViewOffset(); cam.aspect = V.W / V.H; cam.updateProjectionMatrix();
  let lo = 4, hi = 80, box;
  const measure = (d) => {
    cam.position.set(d * Math.sin(V.az) * Math.cos(V.el), d * Math.sin(V.el), d * Math.cos(V.az) * Math.cos(V.el));
    cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    let x = 0, a = 1e9, b = -1e9, ok = true;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      v3.set(sx * (W2 + 0.1), 0, sz * (H2 + 0.1)).project(cam);
      if (v3.z > 1) ok = false;
      x = Math.max(x, (Math.abs(v3.x) * V.W) / 2); const y = ((1 - v3.y) * V.H) / 2; a = Math.min(a, y); b = Math.max(b, y);
    }
    return { a, b, ok: ok && x <= V.W / 2 - side && b - a <= V.H - top - bot };
  };
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (measure(m).ok) hi = m; else lo = m; }
  V.dist = hi / V.zoom; box = measure(hi);
  V.dy = (box.a + box.b) / 2 - (top + V.H - bot) / 2;
}
function placeCam(dt) {
  if (S.view === 'follow') {
    const c = sel(), k = F.on ? 1 - Math.exp(-dt * 5) : 1;
    let d = c.cam - F.a; d = Math.atan2(Math.sin(d), Math.cos(d));
    F.a += d * (F.on ? 1 - Math.exp(-dt * 2) : 1); F.x += (X(c.x) - F.x) * k; F.z += (Z(c.y) - F.z) * k; F.on = true; V.key = '';
    const a = F.a + userAz, r = 5.4 / V.zoom, h = 3.6 / V.zoom;
    cam.clearViewOffset(); cam.aspect = V.W / V.H;
    cam.position.set(F.x - Math.cos(a) * r, h, F.z - Math.sin(a) * r);
    cam.lookAt(F.x + Math.cos(a) * 1.6, 0, F.z + Math.sin(a) * 1.6);
  } else {
    F.on = false; fit();
    const d = V.dist;
    cam.position.set(d * Math.sin(V.az) * Math.cos(V.el), d * Math.sin(V.el), d * Math.cos(V.az) * Math.cos(V.el));
    cam.lookAt(0, 0, 0); cam.setViewOffset(V.W, V.H, 0, V.dy, V.W, V.H);
  }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// ---------------- what the chaser is thinking, drawn over the arena ----------------
const hud = $('#hud'), g = hud.getContext('2d');
function P(x, y, h = 0.02) { v3.set(X(x), h, Z(y)).project(cam); return v3.z > 1 || v3.z < -1 ? null : [((v3.x + 1) / 2) * V.W, ((1 - v3.y) / 2) * V.H]; }
function line(pts) { let on = false; g.beginPath(); for (const p of pts) { if (!p) { on = false; continue; } if (on) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); on = true; } g.stroke(); }
function ring(x, y, r) { const p = []; for (let i = 0; i <= 36; i++) p.push(P(x + r * Math.cos((i / 18) * Math.PI), y + r * Math.sin((i / 18) * Math.PI))); line(p); }
function tag(txt, p, dy, col, bold) {
  if (!p) return;
  g.font = `${bold ? 700 : 600} 12.5px "Schibsted Grotesk",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 4; g.strokeStyle = 'rgba(14,12,19,.85)'; g.lineJoin = 'round'; g.strokeText(txt, p[0], p[1] + dy); g.fillStyle = col; g.fillText(txt, p[0], p[1] + dy);
}
function drawHud() {
  g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.clearRect(0, 0, V.W, V.H);
  // trails: one mark every 0.1 s, so wide gaps mean fast
  g.fillStyle = '#ff4433';
  sim.balls.forEach((b, i) => {
    if (b.kind !== 'red') return;
    const tr = trails[i];
    for (let k = 0; k < tr.length; k++) { const p = P(tr[k][0], tr[k][1]); if (!p) continue; g.globalAlpha = 0.55 * ((k + 1) / tr.length); g.beginPath(); g.arc(p[0], p[1], 1.8, 0, 7); g.fill(); }
  });
  g.globalAlpha = 1;
  const c = sel(), br = c.brain, now = sim.t;
  const cs = chasers();
  if (cs.length > 1) for (const b of cs) tag(name(b.id), P(b.x, b.y, 0.45), -9, b === c ? '#fff' : '#a9c1ff', b === c);
  if (!S.mind) return;
  g.lineWidth = 1.2;
  for (const tr of br.tracks) {
    if (!tr.conf || tr === br.target) continue;
    const p = br.peek(tr, now), s = br.sigma(tr, now);
    g.strokeStyle = `rgba(239,232,220,${clamp(0.6 - s * 0.3, 0.15, 0.6)})`; g.lineWidth = 1.2; ring(p.x, p.y, clamp(2 * s, 0.32, 1.3));
    tag(String(tr.id), P(p.x, p.y, 0.45), -9, '#cfc8bd');
  }
  if (br.mode !== 'chase' || !br.target) return;
  const t = br.target, roll = br.roll;
  // its route
  g.strokeStyle = 'rgba(239,232,220,.75)'; g.lineWidth = 1.6; g.setLineDash([2, 5]); g.lineCap = 'round';
  line([[c.x, c.y], ...(br.path ? br.path.slice(br.pathI || 0) : []), br.aim].map((q) => P(q[0], q[1]))); g.setLineDash([]);
  if (roll) {
    // predicted path, with the doubt growing along it
    const kEnd = Math.min(roll.length / 2 - 1, Math.max(20, br.hit.k + 6)), pts = [];
    for (let k = 0; k <= kEnd; k++) pts.push(P(roll[k * 2], roll[k * 2 + 1]));
    g.strokeStyle = '#6b97ff'; g.lineWidth = 2.6; line(pts);
    for (let k = 10; k <= kEnd; k += 10) { g.strokeStyle = `rgba(107,151,255,${0.6 - k / 90})`; g.lineWidth = 1.3; ring(roll[k * 2], roll[k * 2 + 1], clamp(br.sigma(t, now + k * E.ROLL_DT), 0.1, 2)); }
    g.strokeStyle = '#fff'; g.lineWidth = 2; ring(roll[0], roll[1], clamp(2 * br.sigma(t, now), 0.32, 1.3));
    tag(String(t.id), P(roll[0], roll[1], 0.45), -9, '#fff', true);
  }
  const h = P(br.hit.x, br.hit.y);
  if (h) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(h[0], h[1] - 7); g.lineTo(h[0] + 7, h[1]); g.lineTo(h[0], h[1] + 7); g.lineTo(h[0] - 7, h[1]); g.fill(); if (roll) tag(`${br.hit.tau.toFixed(1)} s`, h, 17, '#fff', true); }
}

// ---------------- live math ----------------
const el = {}; for (const id of ['math', 'who', 'next', 'kx', 'ky', 'kn', 'mu', 'muS', 'mv', 'fut', 'fn', 'hit', 'cost', 'team', 'tn', 'left', 'time', 'sMu', 'sPred', 'sHit', 'plot']) el[id] = $('#' + id);
el.fut.innerHTML = [0, 0.5, 1, 1.5].map((t) => `<tr><td>${t ? t + ' s' : 'now'}</td><td></td><td></td><td></td></tr>`).join('');
const futC = [...el.fut.rows].map((r) => [...r.cells]), muR = [...el.mu.children];
const plot = el.plot, pg = plot.getContext('2d');
function drawPlot(br) {
  const w = plot.clientWidth, h = plot.clientHeight, d = V.dpr;
  if (!w || !br.need) return;
  if (plot.width !== Math.round(w * d)) { plot.width = Math.round(w * d); plot.height = Math.round(h * d); }
  const c = pg, L = 4, B = 20, TT = 8, M = 3, x = (t) => L + (t / M) * (w - L - 6), y = (v) => h - B - (Math.min(v, M * 1.1) / M) * (h - B - TT);
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  c.font = '12.5px "Schibsted Grotesk",system-ui,sans-serif'; c.fillStyle = '#a49d93'; c.textBaseline = 'alphabetic';
  c.strokeStyle = 'rgba(239,232,220,.1)'; c.lineWidth = 1; c.beginPath();
  for (let t = 0; t <= M; t++) { c.moveTo(x(t), TT); c.lineTo(x(t), h - B); c.textAlign = t === 0 ? 'left' : t === M ? 'right' : 'center'; c.fillText(t + ' s', x(t), h - 4); }
  c.stroke();
  c.lineWidth = 2; c.strokeStyle = '#a49d93'; c.beginPath(); c.moveTo(x(0), y(0)); c.lineTo(x(M), y(M)); c.stroke();
  c.save(); c.beginPath(); c.rect(0, 0, w, h - B); c.clip();
  c.strokeStyle = '#6b97ff'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); br.need.forEach((v, k) => { const a = x(k * E.ROLL_DT), b = y(v); if (k) c.lineTo(a, b); else c.moveTo(a, b); }); c.stroke(); c.restore();
  if (!br.hit.late) { const a = x(br.hit.tau), b = y(br.hit.tau); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(a, b); c.lineTo(a, h - B); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, 5, 0, 7); c.fill(); }
  const e = y(br.need[br.need.length - 1]); // label the curve at its right end, on whichever side has room
  c.textAlign = 'right'; c.fillStyle = '#6b97ff'; c.fillText('drive time', x(M) - 4, e + 18 < h - B ? e + 17 : e - 9);
  c.fillStyle = '#a49d93'; c.fillText('t', x(2.6) - 4, y(2.6) - 4);
}
const median = (a) => { const s = [...a].sort((p, q) => p - q); return s[s.length >> 1]; };
function paintMath() {
  const c = sel(), br = c.brain, t = br.target, now = sim.t, many = chasers().length > 1;
  el.next.hidden = !many || sim.done;
  const chase = br.mode === 'chase' && t && br.hit;
  el.math.classList.toggle('idle', !chase);
  const me = many ? `<i>${name(c.id)}</i> ` : '';
  el.who.innerHTML = sim.done ? 'Round over' : me + (many ? br.say[0].toLowerCase() + br.say.slice(1) : br.say);
  if (!chase) return;
  const f = t.fix, algo = sim.algo;
  if (f) {
    const m3 = (v) => v.toFixed(3), row = (a, x, gx, k, z) => `${a} &nbsp;<b>${m3(x)}</b> = ${m3(gx)} + ${k.toFixed(2)} · (<i>${m3(z)}</i> − ${m3(gx)})`;
    el.kx.innerHTML = row('x', f.x, f.gx, f.kx, f.zx); el.ky.innerHTML = row('y', f.y, f.gy, f.ky, f.zy);
    const late = Math.round((now - t.lastSeen) * 1000);
    el.kn.textContent = t.src === 'radio' ? 'Position came from a teammate by radio.' : `Seen ${late < 1000 ? late + ' ms' : (late / 1000).toFixed(1) + ' s'} ago, camera good to ±${(f.R * 100).toFixed(1)} cm.`;
  }
  el.sMu.hidden = algo !== 'imm'; el.sPred.hidden = el.sHit.hidden = algo === 'off';
  if (algo === 'imm') {
    const top = t.mu.indexOf(Math.max(...t.mu));
    muR.forEach((r, i) => { r.classList.toggle('on', i === top); r.children[1].style.setProperty('--w', t.mu[i].toFixed(3)); r.children[2].textContent = Math.round(t.mu[i] * 100) + '%'; });
    el.muS.textContent = t.acc < 0 ? 'Slowing down' : 'Speeding up';
    const w = (t.om * 180) / Math.PI;
    el.mv.innerHTML = `<div><b>${t.sp.toFixed(2)}</b> <span>m/s</span> &nbsp; ${t.acc < -0.005 ? '−' : '+'}${Math.abs(t.acc).toFixed(2)} <span>m/s²</span> &nbsp; ${w < 0 ? '−' : '+'}${Math.abs(w).toFixed(0)}<span>°/s</span></div>`;
  }
  if (algo !== 'off' && br.roll) {
    [0, 10, 20, 30].forEach((k, i) => { const r = futC[i]; r[1].textContent = n2(br.roll[k * 2]); r[2].textContent = n2(br.roll[k * 2 + 1]); r[3].textContent = '±' + br.sigma(t, now + k * E.ROLL_DT).toFixed(2) + ' m'; });
    const m = sim.stats.miss;
    el.fn.textContent = m.length > 3 ? `Checked against the real dots, a 1 s guess is typically ${Math.round(median(m) * 100)} cm off.` : 'Checking its guesses against the real dots…';
    drawPlot(br);
    const need = br.need[br.hit.k];
    el.hit.innerHTML = br.hit.late ? '<div>Can’t reach it within 3 s yet</div>' : `<div>${need.toFixed(2)} ≤ <b>${br.hit.tau.toFixed(2)} s</b> <span>at</span> (${n2(br.hit.x)}, ${n2(br.hit.y)})</div>`;
  }
  const q = br.scores.find((s) => s.tr === t);
  if (q) el.cost.innerHTML = `<div><span>dot ${q.id}</span> &nbsp;<b>${n2(q.J)}</b> = ${q.tau.toFixed(2)} + ${(0.25 * q.age).toFixed(2)} + ${(0.6 * q.sig).toFixed(2)} − ${q.stick.toFixed(1)}</div>`;
  // the cost table: mine only, or everyone's with the split
  const pl = br.plan;
  const rows = pl ? pl.rows : [{ id: c.id, c: br.scores.map((s) => s.J), give: br.scores.findIndex((s) => s.tr === t) }];
  const ids = br.scores.map((s) => s.id), mineI = pl ? pl.me : 0;
  let cols = ids.map((_, i) => i).sort((a, b) => rows[mineI].c[a] - rows[mineI].c[b]);
  const must = rows.map((r) => r.give).filter((i) => i >= 0);
  cols = [...new Set([...must, ...cols])].slice(0, 5).sort((a, b) => ids[a] - ids[b]);
  const show = rows.length > 5 ? [rows[mineI], ...rows.filter((_, i) => i !== mineI).slice(0, 4)] : rows;
  el.team.innerHTML = `<tr><th>dot</th>${cols.map((i) => `<th>${ids[i]}</th>`).join('')}</tr>` + show.map((r) => `<tr class="${r === rows[mineI] ? 'me' : ''}"><td>${name(r.id)}</td>${cols.map((i) => `<td class="${r.give === i ? 'on' : ''}">${r.c[i] > 99 ? '–' : n2(r.c[i])}</td>`).join('')}</tr>`).join('');
  el.tn.textContent = pl ? (pl.extra ? 'More chasers than dots, so this one cuts it off further ahead.' : 'Blue is the split with the lowest total cost (Hungarian algorithm).') : 'Lowest cost wins.';
}

// ---------------- controls ----------------
function setPaused(v) {
  S.paused = v; $('#pp').setAttribute('aria-label', v ? 'Play' : 'Pause');
  $('#ppI').setAttribute('d', v ? 'M4 2.2l9.5 5.8L4 13.8z' : 'M4 2.5h3v11H4zM9 2.5h3v11H9z');
}
$('#pp').addEventListener('click', () => setPaused(!S.paused));
$('#fresh').addEventListener('click', fresh); $('#dN').addEventListener('click', fresh); $('#dR').addEventListener('click', start);
el.next.addEventListener('click', () => { const cs = chasers(), i = cs.findIndex((b) => b.id === S.sel); S.sel = cs[(i + 1) % cs.length].id; paintMath(); });
const dlg = $('#set');
$('#open').addEventListener('click', () => dlg.showModal());
$('#close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target !== dlg) return; const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) dlg.close(); });
addEventListener('keydown', (e) => { if (e.code === 'Space' && !dlg.open && e.target === document.body) { e.preventDefault(); setPaused(!S.paused); } });

const NEEDS_START = new Set(['reds', 'chasers', 'join', 'arena', 'algo']), sync = [];
function apply(k) {
  if (NEEDS_START.has(k)) start();
  else if (k === 'math') { app.classList.toggle('nomath', !S.math); layout(); } else if (k === 'view') { userAz = 0; userEl = null; V.zoom = 1; V.key = ''; } else if (k in sim && k !== 'cam') sim[k] = S[k];
}
for (const s of dlg.querySelectorAll('.s')) {
  const { k, c, min, max, step, u = '' } = s.dataset, label = s.textContent, id = 'r-' + (k || c), dec = step.includes('.') ? 1 : 0;
  s.innerHTML = `<label for="${id}">${label}</label><output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`;
  const inp = s.querySelector('input'), out = s.querySelector('output');
  const paint = () => { out.textContent = (+inp.value).toFixed(dec) + u; inp.style.setProperty('--p', ((inp.value - min) / (max - min)) * 100 + '%'); };
  inp.addEventListener('input', () => { if (c) { S.cs[c] = sim.cam[c] = +inp.value; S.cam = ''; sync.forEach((f) => f()); } else { S[k] = +inp.value; if (!NEEDS_START.has(k)) apply(k); } paint(); });
  if (k && NEEDS_START.has(k)) inp.addEventListener('change', () => apply(k));
  sync.push(() => { inp.value = c ? S.cs[c] : S[k]; paint(); });
}
for (const s of dlg.querySelectorAll('.seg')) {
  const k = s.dataset.k, bs = [...s.querySelectorAll('button')];
  const paint = () => bs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(S[k]))));
  s.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S[k] = k === 'tscale' ? +b.dataset.v : b.dataset.v;
    if (k === 'cam') { Object.assign(S.cs, E.CAMS[S.cam]); Object.assign(sim.cam, S.cs); } else apply(k);
    sync.forEach((f) => f());
  });
  sync.push(paint);
}
for (const i of dlg.querySelectorAll('.tg input')) { i.addEventListener('change', () => { S[i.dataset.k] = i.checked; apply(i.dataset.k); }); sync.push(() => { i.checked = S[i.dataset.k]; }); }
$('#reset').addEventListener('click', () => { Object.assign(S, DEF); Object.assign(S.cs, E.CAMS.normal); apply('math'); apply('view'); sync.forEach((f) => f()); start(); });
sync.forEach((f) => f());

// drag to turn, pinch or scroll to zoom, tap a chaser to read its mind
const ptr = new Map(); let moved = 0, pinch = 0;
stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button,a,.done')) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); stage.setPointerCapture(e.pointerId); if (ptr.size === 1) moved = 0; pinch = 0; });
stage.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) V.zoom = clamp((V.zoom * d) / pinch, 0.6, 3); pinch = d; moved = 99; } else if (moved > 6) { userAz -= dx * 0.006; userEl = clamp((userEl === null ? V.el : userEl) + dy * 0.005, 0.25, 1.5); }
});
const up = (e) => {
  if (!ptr.delete(e.pointerId) || moved > 6 || e.type !== 'pointerup') return;
  const r = stage.getBoundingClientRect(); let best = null, bd = 40;
  for (const b of chasers()) { const p = P(b.x, b.y, E.R); if (!p) continue; const d = Math.hypot(p[0] - e.clientX + r.left, p[1] - e.clientY + r.top); if (d < bd) { bd = d; best = b; } }
  if (best) { S.sel = best.id; paintMath(); }
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('wheel', (e) => { e.preventDefault(); V.zoom = clamp(V.zoom * Math.exp(-e.deltaY * 0.001), 0.6, 3); }, { passive: false });
stage.addEventListener('dblclick', (e) => { if (e.target.closest('button,a,.done')) return; userAz = 0; userEl = null; V.zoom = 1; });

// ---------------- loop ----------------
function layout() {
  V.W = stage.clientWidth || 1; V.H = stage.clientHeight || 1; V.dpr = Math.min(window.devicePixelRatio || 1, 2); V.key = '';
  hud.width = Math.round(V.W * V.dpr); hud.height = Math.round(V.H * V.dpr);
  if (renderer) renderer.setSize(V.W, V.H, false);
}
new ResizeObserver(layout).observe(stage);
function finish() {
  shown = true;
  const r = sim.summary();
  $('#dT').textContent = r.t.toFixed(1) + ' s';
  $('#dS').textContent = r.cleared ? `to tag ${r.total === 1 ? 'the dot' : `all ${r.total}`}` : `Time ran out with ${r.total - r.tagged} left`;
  $('#done').hidden = false; paintMath();
}
function draw(dt) {
  const c = sel();
  sim.balls.forEach((b, i) => { const m = meshes[i], u = m.userData; m.position.set(X(b.x), 0, Z(b.y)); u.m.material = mats[b.kind]; u.pivot.visible = b.kind === 'chaser'; if (b.kind === 'out') { const k = clamp(1 - (sim.t - b.tagT) / 0.35, 0, 1); m.visible = k > 0; m.scale.setScalar(Math.max(k, 0.01)); } u.pivot.rotation.y = -b.cam; });
  cone.visible = S.mind; if (S.mind) sight(c);
  placeCam(dt); renderer.render(scene, cam); drawHud();
}
function steps(n) {
  while (n-- > 0 && !sim.done) {
    sim.step();
    if (sim.tick % 12 === 0) sim.balls.forEach((b, i) => { if (b.kind !== 'red') return; const t = trails[i]; t.push([b.x, b.y]); if (t.length > 14) t.shift(); });
  }
}
let last = performance.now(), ui = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (!S.paused && !sim.done) { acc += dt * S.tscale; const n = Math.floor(acc / E.DT); acc -= n * E.DT; steps(n); }
  if (sim.done && !shown) finish();
  if (renderer && !window.tagHold) draw(dt);
  if (now - ui > 110) { ui = now; el.left.textContent = `${sim.redsLeft} left`; el.time.textContent = sim.t.toFixed(1) + ' s'; if (S.math && !S.paused && !sim.done) paintMath(); }
}
start(); layout();
requestAnimationFrame(loop);
window.tagGame = { get sim() { return sim; }, S, steps, draw, paintMath, setPaused };
