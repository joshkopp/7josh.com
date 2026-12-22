// 7josh.com, the journey. One canvas behind the page; how far you have scrolled decides what it shows.
//   0 to 1  night: one butterfly. Hold still and it comes to you.
//   1 to 2  day: one butterfly for each person
//   2 to 3  dusk: the scales of a wing, playing the two projects
//   3 to 4  night again: it lands beside the 7 and becomes the dot of the logo
import * as T from './three.min.js';
import { LIN, HEX } from './glsl.js';
import { Butterfly } from './butterfly.js';
import { Swarm } from './swarm.js';
import { Scales } from './scales.js';
import { Line } from './type.js';
import { makeSky, makeVeil, makeSeven, Dust } from './stage.js';

const d = document, html = d.documentElement, $ = id => d.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, win = (x, a, b, c, e) => ss(a, b, x) * (1 - ss(c, e, x)), mix = (a, b, t) => a + (b - a) * t;
const V3 = (x, y, z) => new T.Vector3(x, y, z), eul = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
const FOV = 30, TAN = Math.tan(FOV * Math.PI / 360), ZH = 9, ZT = -11.4;

export async function start() {
  const fine = matchMedia('(pointer: fine)').matches, low = !fine || Math.min(innerWidth, innerHeight) < 700;
  const canvas = $('gl'), renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.autoClear = false;
  const img = await (async () => { const i = new Image(); i.src = '/home/wing.webp'; await i.decode(); return i; })();
  const map = new T.Texture(img); map.flipY = false; map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); map.needsUpdate = true;
  await Promise.race([d.fonts.load('80px Gloock', "Hold still. hey, i'm josh."), new Promise(r => setTimeout(r, 3000))]);

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .02, 200), world = new T.Group(); world.matrixAutoUpdate = false;
  const shade = new T.WebGLRenderTarget(512, 512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: true }), shadeCam = new T.Camera(); shadeCam.layers.set(1);
  const sky = makeSky(), veil = makeVeil(LIN.ice), bf = new Butterfly(map, low), swarm = new Swarm(map, low), scales = new Scales(low), dust = new Dust(low ? 260 : 620), seven = makeSeven();
  bf.group.children.forEach(m => m.layers.enable(1));
  const words = [...d.querySelectorAll('[data-3d]')].map(el => new Line(el, el.dataset['3d'] === 'night' ? ZT : -15, shade.texture)), night = words.filter(w => w.z === ZT), day = words.filter(w => w.z !== ZT);
  night.forEach(w => w.u.uCol.value.set(...LIN.foam)); day.forEach(w => { w.u.uCol.value.set(...LIN.ink); w.u.uLit.value = 0; });
  swarm.setCount(window.reachCount || 1592); addEventListener('reach', () => swarm.setCount(window.reachCount));
  scales.mesh.position.y = -26.2; world.add(swarm.mesh, scales.mesh);
  scene.add(sky.mesh, world, bf.group, dust.mesh, seven.g, veil.mesh, ...words.map(w => w.mesh));

  /* ---------- size ---------- */
  let W = 0, H = 0, asp = 1, vh = 1, vw = 1, dprMax = Math.min(devicePixelRatio || 1, low ? 1.75 : 2), dpr = dprMax, S = 1, tall = false, tops = [], tittle = V3(0, 0, -ZH), clear = [];
  const secs = ['top', 'josh', 'now', 'links'].map($), rowsEl = [...d.querySelectorAll('.links a')], lede = $('lede'), fixes = [...d.querySelectorAll('[data-win]')].map(el => ({ el, w: el.dataset.win.split(',').map(Number), on: null }));
  const toView = (x, y, z) => V3((x / W * 2 - 1) * TAN * -z * asp, (1 - y / H * 2) * TAN * -z, z);
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; asp = W / H; tall = asp < .9; vh = 2 * TAN * ZH; vw = vh * asp; S = Math.min(tall ? 1.06 : 1.42, vw * .40);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = asp; cam.updateProjectionMatrix();
    words.forEach(w => w.layout(W, H, TAN, dpr)); tops = secs.map(s => [s.offsetTop, s.offsetHeight]);
    sky.u.uAsp.value = swarm.u.uAsp.value = asp; swarm.u.uTan.value = TAN; dust.u.uH.value = H * dpr;
    // the dot of the i in "still." is a good place to land: find it in the pixels
    const w = night[1], g = w.cv.getContext('2d'), r = d.createRange(), node = w.el.firstChild, i = node.data.indexOf('i'); r.setStart(node, i); r.setEnd(node, i + 1);
    const b = r.getBoundingClientRect(), all = w.el.getBoundingClientRect(), k = w.cv.width / (w.mesh.scale.x * H / (2 * TAN * -ZT)), pad = (w.cv.width / k - all.width) / 2, col = g.getImageData(Math.round((b.left - all.left + pad + b.width / 2) * k), 0, 1, w.cv.height).data;
    let y0 = 0; while (y0 < w.cv.height && col[y0 * 4 + 3] < 128) y0++; let y1 = y0; while (y1 < w.cv.height && col[y1 * 4 + 3] > 127) y1++;
    tittle = toView(b.left + b.width / 2, all.top + all.height / 2 + ((y0 + y1) / 2 - w.cv.height / 2) / k, -ZH);
    // keep clear air round the words in the day scene
    clear = [day.map(w => w.el.getBoundingClientRect()), [lede.getBoundingClientRect()]].map(rs => { const l = Math.min(...rs.map(q => q.left)), t = Math.min(...rs.map(q => q.top)), R = Math.max(...rs.map(q => q.right)), o = Math.max(...rs.map(q => q.bottom)); return [(l + R) / W - 1, 1 - (t + o) / H, (R - l) / W, (o - t) / H]; });
    swarm.u.uHole.value[0].set(clear[0][0], clear[0][1], clear[0][2] * .9, clear[0][3] * .62); swarm.u.uHole.value[1].set(clear[1][0], clear[1][1], clear[1][2] * 1.1, clear[1][3] * 1.2);
    // the 7: beside the links on a wide screen, above them on a tall one
    const m = tall ? Math.min(.33 * vh, .74 * vw) / 70 : Math.min(.60 * vh, .36 * vw) / 70; seven.g.scale.setScalar(m); seven.home = V3(tall ? vw * .065 : -vw * .215, tall ? vh * .222 : vh * .0, -ZH);
    scales.wide = tall ? 1.7 : 6.2; scales.u.uFlash.value = tall ? 2 : 3.2; scales.u.uCell.value.set(tall ? .8 : 1.8, tall ? 1.8 : 2.2);
  }
  layout();
  let lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130) return; lw = innerWidth; lh = innerHeight; layout(); });

  /* ---------- pointer ---------- */
  const ptr = { x: W / 2, y: H / 2, sx: 0, sy: 0, last: performance.now(), seen: false, down: false, heat: 0 };
  let landed = false, fright = 0, hover = null;
  addEventListener('pointermove', e => {
    const far = Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y); if (e.pointerType === 'touch' && !ptr.down) return;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; ptr.heat = Math.min(1, ptr.heat + far / 160); if (far > 3) { if (landed && far > 5) { fright = 1; landed = false; } ptr.last = performance.now(); }
  }, { passive: true });
  addEventListener('pointerdown', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = ptr.down = true; ptr.heat = 1; ptr.last = performance.now(); if (landed) { fright = 1; landed = false; } }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { ptr.down = false; }, { passive: true }));
  rowsEl.forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hover = a; }); a.addEventListener('pointerleave', () => { hover = null; }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hover = a; }); a.addEventListener('blur', () => { hover = null; }); });

  /* ---------- where am I in the story ---------- */
  const where = () => { const y = scrollY; for (let i = 3; i >= 0; i--) if (y >= tops[i][0] || !i) return i + clamp((y - tops[i][0]) / (i === 3 ? Math.max(1, tops[3][1] - innerHeight) : tops[i][1])); return 0; };
  let P = where(), born = 0, clock = 0, bodyDay = null;
  const track = $('track'), hero = { pos: V3(0, 0, -ZH), quat: eul(-.7, .4, .2), s: S, want: .5, perch: false }, tmpQ = new T.Quaternion(), camPos = V3(0, 0, 0), M = new T.Matrix4(), one = V3(1, 1, 1), ray = V3(0, 0, 0);
  bf.pos.set(0, 0, -ZH); bf.quat.copy(hero.quat);

  function direct(dt, now) {                              // tell the butterfly where to be
    const p = P, idle = (now - ptr.last) / 1000, h = hero; h.perch = false; h.want = .42; h.s = S; h.tight = 0;
    const t = clock, mx = ptr.sx, my = ptr.sy;
    if (p < 1.06) {
      const base = V3(vw * (tall ? 0 : .02) + Math.sin(t * .43) * .20 + mx * vw * .10, vh * (tall ? .055 : .13) + Math.sin(t * .61 + 1) * .13 + my * vh * .07, -ZH + Math.sin(t * .37) * .5);
      h.pos.copy(base); h.quat.copy(eul(-.72 + my * .28 + .10 * Math.sin(t * .5), .38 + mx * .55 + .16 * Math.sin(t * .31), .30 - mx * .35 + .08 * Math.sin(t * .4)));
      const calm = born > 3.4 && p < .22 && idle > (ptr.seen ? 1.0 : 3.2) && fright < .05;
      if (calm) {
        const at = ptr.seen ? toView(ptr.x, ptr.y, -ZH) : tittle, seat = V3(at.x, at.y + .16 * S, -ZH + .2), far = bf.pos.distanceTo(seat);
        h.pos.copy(seat); h.quat.copy(eul(-.86, ptr.seen ? .30 : -.42, ptr.seen ? .22 : -.12)); h.want = .55; h.perch = far < .22; if (h.perch) landed = true;
      }
      // then it turns, opens, and comes straight at you until its blue is all there is
      const a = ss(.24, .56, p), b = ss(.50, .97, p), z = mix(-ZH, -5.2, a), end = -.60 * S, zz = Math.exp(mix(Math.log(-z), Math.log(-end), b));
      const face = V3(mix(0, -.40 * S, ss(.55, .8, p)), mix(vh * .02 * (1 - b), -.12 * S, ss(.55, .8, p)), -zz);
      h.pos.lerp(face, a); h.quat.slerp(eul(mix(-.5, 0, b), mix(-.35, 0, b), mix(-.9, .06, a) * (1 - b)), a); h.tight = a; h.flat = ss(.42, .74, p); if (a > .02) h.want = mix(h.want, .75, a);
    } else if (p < 2.4) {
      const e = ss(1.10, 1.34, p), o = ss(1.60, 1.92, p), side = tall ? 0 : vw * .27, y = tall ? -vh * .235 : -vh * .10;
      h.s = S * (tall ? .74 : .84); h.flat = 0; h.tight = .55;
      h.pos.set(mix(vw * .85, side, e) + Math.sin(t * .5) * .22 + mx * .3 - o * vw * .5, mix(vh * .5, y, e) + Math.sin(t * .77) * .16 + my * .2 + o * vh * .95, -ZH + o * 5.4);
      h.quat.copy(eul(-.62 + .3 * o + my * .2, -.45 + mx * .4 + .15 * Math.sin(t * .4), .55 + .1 * Math.sin(t * .6) - .4 * o)); h.want = .5 + .4 * o;
    } else {
      const e = ss(3.12, 3.55, p), seat = seven.seat.clone().applyMatrix4(seven.g.matrixWorld), k = seven.g.scale.x; h.flat = 0; h.s = k * 14.5 * (1 + 2.2 * (1 - e));
      seat.y += .02; seat.z += .10 * h.s; h.tight = .4 * (1 - e);
      const from = V3(vw * .62, vh * .9, -ZH + 4.5); h.pos.copy(from).lerp(seat, e); h.pos.x += Math.sin(e * 3.14) * vw * .10; h.pos.y -= Math.sin(e * 3.14) * vh * .16;
      h.quat.copy(eul(mix(-1.1, -.42, e), mix(-.6, .26, e) + mx * .1, mix(.7, .16, e))); h.want = .6;
      const home = e > .995;
      if (home && hover) { const r = hover.getBoundingClientRect(), at = toView(tall ? r.right - 26 : r.left - r.height * .52, r.top + r.height * .5, -ZH); h.s = clamp(r.height / H * vh * .74, .30, .62); h.pos.set(at.x, at.y, -ZH + .3); h.quat.copy(eul(-.35, .30, -.45)); }
      h.perch = home && bf.pos.distanceTo(h.pos) < .10;
      seven.dot.scale.setScalar(Math.max(.001, ss(.25, .8, bf.pos.distanceTo(seat))));
    }
  }

  function fly(dt, now) {                                 // and let it get there like something with weight
    direct(dt, now); const h = hero; fright = Math.max(0, fright - dt * 1.3);
    if (fright > .97) bf.vel.add(V3((bf.pos.x - toView(ptr.x, ptr.y, -ZH).x) * 2 + (Math.random() - .5) * 3, 3.4, 1.4));
    const to = h.pos.clone().sub(bf.pos), dist = to.length(), stiff = h.perch ? 60 : 9 + 5 * (P > 3 ? 1 : 0), damp = h.perch ? 14 : 4.4;
    if (h.tight < .98 || dist > 3) bf.vel.addScaledVector(to, stiff * dt).multiplyScalar(Math.exp(-damp * dt)); bf.pos.addScaledVector(bf.vel, dt);
    const lock = 1 - Math.exp(-dt * (h.tight > .9 ? 30 : h.tight * 9)); bf.pos.lerp(h.pos, lock);
    bf.beat(dt, clamp(h.want + dist * .35 + bf.vel.y * .25 + fright, .12, 1.25), h.perch, P > 3 ? .5 : 1);
    const bob = Math.cos(bf.phase) * .035 * bf.flap.z * S, bank = clamp(-bf.vel.x * .16, -.55, .55) * (1 - h.tight), nose = clamp(bf.vel.y * .10, -.3, .3) * (1 - h.tight);
    tmpQ.copy(h.quat).multiply(eul(nose, bank * .6, bank)); bf.quat.slerp(tmpQ, 1 - Math.exp(-dt * (h.tight > .9 ? 24 : 4.2)));
    const f = bf.flap; if (h.flat) { f.y = mix(f.y, .07, h.flat); f.z *= 1 - .93 * h.flat; }
    const hatch = ss(0, 1.5, born); if (hatch < 1) { f.y = mix(1.50, f.y, ss(.35, 1.9, born)); f.z *= ss(.9, 2.2, born); }
    bf.s = bf.s ? mix(bf.s, h.s, h.tight > .9 ? 1 : 1 - Math.exp(-dt * 5)) : h.s;
    bf.group.position.copy(bf.pos); bf.group.position.y += bob; bf.group.quaternion.copy(bf.quat); bf.group.scale.setScalar(bf.s * mix(.05, 1, hatch));
  }

  function frame(dt, now) {
    clock += dt; born += dt; const target = where(); P += (target - P) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(target - P) > 1.2) P = target; const p = P;
    ptr.sx += ((ptr.seen ? ptr.x / W * 2 - 1 : 0) - ptr.sx) * (1 - Math.exp(-dt * 3)); ptr.sy += ((ptr.seen ? 1 - ptr.y / H * 2 : 0) - ptr.sy) * (1 - Math.exp(-dt * 3)); ptr.heat *= Math.exp(-dt * 1.6);
    const mx = ptr.sx, my = ptr.sy;

    /* the camera's road: level through the swarm, down to the wing, along it, then up as it comes apart */
    const down = ss(1.60, 2.06, p), rise = ss(2.92, 3.3, p), pitch = mix(-.30 * down, .05, rise) + my * .018;
    camPos.set(mx * .9, -20.6 * down + 5 * rise, -12 * ss(1, 1.7, p) * 1.2 - 16 * clamp(p - 1.9, 0, 1.3)); M.compose(camPos, eul(pitch, -mx * .035, -mx * .012 * down), one).invert(); world.matrix.copy(M); world.matrixWorldNeedsUpdate = true;

    /* light */
    const dayK = win(p, .985, 1.0, 1.60, 2.0), duskK = ss(1.60, 2.0, p) * (1 - ss(2.95, 3.3, p)), nightK = 1 - (p < 1.3 ? ss(.985, 1.0, p) : 1 - ss(2.95, 3.3, p));
    const fogDusk = LIN.ink.map((c, i) => c * .8 + LIN.blue[i] * .06), fog = LIN.ice.map((c, i) => mix(c, fogDusk[i], ss(1.60, 2.0, p)));
    sky.u.uMix.value.set(nightK, dayK, duskK, 1 - ss(1.55, 1.8, p)); sky.u.uFog.value.set(...fogDusk); sky.u.uHor.value = Math.tan(-pitch) / TAN; sky.u.uT.value = clock;
    const L = p < 2 ? bf.pos : seven.home; sky.u.uLamp.value.set(L.x / (TAN * ZH) * .6 + .12, L.y / (TAN * ZH) * .5 + .34, ss(.4, 2.2, born) * (p > 2 ? .8 : 1));

    /* one butterfly */
    const heroOn = p < 1.08 || (p > 1.09 && p < 1.96) || p > 3.08; bf.group.visible = heroOn;
    seven.g.visible = p > 3.12; const mk = ss(3.14, 3.66, p); seven.u.uIn.value = mk; seven.g.position.set(seven.home.x, seven.home.y - (1 - mk) * vh * .12, -ZH - (1 - mk) * 2.5); seven.g.rotation.set(-.06 - my * .10, .24 + mx * .20 - (1 - mk) * .5, 0); seven.g.updateMatrixWorld();
    fly(dt, now); seven.u.uFly.value.set(bf.pos.x, bf.pos.y, bf.pos.z, Math.max(.15, bf.s));
    bf.u.uKey.value.set(.30 + mx * .22, .70, .64 + my * .1).normalize(); bf.u.uGain.value = p < 1.05 ? mix(1, 1.12, ss(.5, .9, p)) : p < 2 ? 1.25 : 1.35;
    veil.u.uA.value = win(p, .83, .965, 1.0, 1.12); veil.mesh.visible = veil.u.uA.value > .002;

    /* many */
    swarm.mesh.visible = p > .97 && p < 2.2; swarm.mesh.position.y = camPos.y * .62; swarm.u.uT.value += dt; swarm.u.uFar.value = mix(mix(14, 78, ss(1.0, 1.24, p)), 26, ss(1.85, 2.14, p)); swarm.u.uFog.value.set(...fog);
    swarm.u.uHoleOn.value = win(p, 1.12, 1.26, 1.62, 1.8); swarm.u.uPoint.value.set(ptr.x / W * 2 - 1, 1 - ptr.y / H * 2, fine || ptr.down ? ptr.heat : 0, 0);

    /* one wing, close */
    scales.mesh.visible = p > 1.55 && p < 3.36; if (scales.mesh.visible) {
      const u = scales.u; scales.tick(dt); u.uCam.value.y = camPos.z; u.uFog.value.set(...fog); u.uHaze.value.set(mix(3, 13, down), mix(46, low ? 32 : 37, down)); u.uPeel.value = ss(2.90, 3.34, p); u.uMode.value = p > 2.54 ? 1 : 0; u.uSwap.value = Math.max(win(p, 2.06, 2.18, 2.46, 2.54), win(p, 2.54, 2.64, 2.90, 3.0));
      const dy = (1 - ptr.y / H * 2) * TAN, a = Math.atan(dy) + pitch; if (a < -.03 && ptr.seen) { const hgt = camPos.y + 26.2, dist = hgt / Math.tan(-a); ray.set((ptr.x / W * 2 - 1) * TAN * asp * Math.hypot(hgt, dist) * Math.cos(Math.atan(dy)) + camPos.x, -dist, 0); u.uPoint.value.x += (ray.x - u.uPoint.value.x) * .2; u.uPoint.value.y += (ray.y - u.uPoint.value.y) * .2; }
      u.uPoint.value.z = fine || ptr.down ? .25 * (fine ? 1 : 0) + ptr.heat * .8 : 0;
    }
    const gust = Math.max(0, -Math.cos(bf.phase)) * bf.flap.z * 9; dust.mesh.visible = nightK > .01 || duskK > .5; if (dust.mesh.visible) { dust.tick(dt, bf, bf.group.visible ? gust : 0); dust.u.uA.value = .62 * ss(.2, 2, born) * Math.max(nightK, duskK * .25) * (1 - ss(.7, .9, p) * (p < 2 ? 1 : 0)); dust.u.uLamp.value.copy(p < 2 ? bf.pos : seven.home); }

    /* words */
    const part = ss(.22, .62, p); night.forEach((w, i) => { w.u.uIn.value = ss(1.5, 3.6, born) ; w.u.uOut.value = ss(.38, .62, p); w.u.uLamp.value.set(bf.pos.x * -ZT / ZH, bf.pos.y * -ZT / ZH, .55); w.mesh.visible = p < .66; w.mesh.position.x = w.home[0] + (tall ? 0 : (i ? 1 : -1) * part * vw * .16) - mx * .05; w.mesh.position.y = w.home[1] + (tall ? (i ? -1 : 1) * part * vh * .10 : -part * vh * .04) - my * .04; });
    day.forEach((w, i) => { w.u.uIn.value = ss(1.05 + i * .03, 1.27 + i * .03, p); w.u.uOut.value = ss(1.60, 1.76, p); w.mesh.visible = p > 1.04 && p < 1.78; w.mesh.position.x = w.home[0] - mx * .10; w.mesh.position.y = w.home[1] - (1 - ss(1.1, 1.4, p)) * .3 - my * .06 + ss(1.58, 1.8, p) * .8; });
    fixes.forEach(f => { const [a, b, c, e] = f.w, o = win(p, a, b, c, e), on = o > .5; f.el.style.opacity = o.toFixed(3); f.el.style.setProperty('--in', o.toFixed(3)); if (on !== f.on) { f.on = on; f.el.classList.toggle('live', on); } });
    const isDay = p > .93 && p < 1.72; if (isDay !== bodyDay) { bodyDay = isDay; html.classList.toggle('day', isDay); $('tc').content = isDay ? HEX.ice : HEX.ink; }
    track.style.transform = `translateY(${(p / 4 * 100).toFixed(2)}%)`;

    /* draw */
    if (night[0].mesh.visible) {                           // the butterfly's shadow, thrown on the letters
      const hy = TAN * -ZT, hx = hy * asp, kx = .13, ky = .30, e = shadeCam.projectionMatrix.elements; e.fill(0); e[0] = 1 / hx; e[5] = 1 / hy; e[8] = -kx / hx; e[9] = -ky / hy; e[10] = -.02; e[12] = kx * ZT / hx; e[13] = ky * ZT / hy; e[15] = 1;
      bf.u.uShadow.value = 1; renderer.setRenderTarget(shade); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, shadeCam); renderer.setRenderTarget(null); bf.u.uShadow.value = 0;
    }
    renderer.clear(); renderer.render(scene, cam);
  }

  /* ---------- run, and drop resolution before dropping frames ---------- */
  let last = 0, raf = 0, slow = 0, seen = 0, held = false;
  const loop = now => { raf = requestAnimationFrame(loop); const ms = last ? now - last : 16; last = now; if (ms < 250) { seen++; slow += ms; } if (seen === 50) { const avg = slow / seen; seen = slow = 0; if (avg > 21 && dpr > .8) { dpr = Math.max(.8, dpr * (avg > 34 ? .7 : .84)); renderer.setPixelRatio(dpr); dust.u.uH.value = H * dpr; } } frame(Math.min(ms, 50) / 1000, now); };
  const go = () => { if (held || raf || d.hidden) return; last = 0; raf = requestAnimationFrame(loop); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  d.addEventListener('visibilitychange', () => d.hidden ? stop() : go());
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); html.classList.add('lost'); });
  canvas.addEventListener('webglcontextrestored', () => { html.classList.remove('lost'); go(); });
  renderer.compile(scene, cam); frame(0, performance.now());
  return { go, hatch() { born = 0; }, skip(s) { born = s; }, ptr, get landed() { return landed; }, where: () => P,
    // used to take stills: jump to a point in the story and run it for a while
    still(p, secs = 3, o = {}) { held = true; stop(); born = o.born ?? 9; if (o.at) Object.assign(ptr, { x: o.at[0], y: o.at[1], seen: true }); if (o.hover != null) hover = rowsEl[o.hover]; const i = Math.min(3, Math.floor(p)); scrollTo({ top: tops[i][0] + (p - i) * (i === 3 ? tops[3][1] - innerHeight : tops[i][1]), behavior: 'instant' }); P = p; const gl = renderer.render; renderer.render = () => {}; for (let k = 0; k < secs * 30; k++) frame(1 / 30, ptr.last + (o.idle ?? 0) * 1000 + k * 33); renderer.render = gl; if (o.born != null) born = o.born; frame(1 / 60, ptr.last + (o.idle ?? 0) * 1000 + secs * 1000); return P; } };
}
