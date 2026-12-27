/* you: a body, a pair of eyes, a torch and whatever is in reach */
import * as T from '../three.js';
import { G, U, fx, look, clamp, damp, lerp, torchFog, angDiff } from './core.js';
import { I, buzz } from './input.js';
import { sfx } from './audio.js';
import { canvasTex } from './mats.js';
import { charm, curse } from './run.js';

const V = new T.Vector3(), W = new T.Vector3(), Q = new T.Quaternion();
export class Player {
  constructor(L, o = {}) {
    Object.assign(this, { L, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, r: .26, eye: 1.6, walk: 2.5, run: 4.5, creep: 1.15, vx: 0, vz: 0, cr: 0, stam: 1, bob: 0, stepD: 0, on: true, freeze: false, canRun: true, canCrouch: true, maxPitch: 1.42, items: [], pick: null, held: 0, hand: null, swayX: 0, swayY: 0, noise: 0, speed: 0, moving: false, kick: 0, surfOf: null, tired: false, lift: 0 }, o);
    /* what you brought with you */ this.hush = charm('shoes') ? .5 : 1; this.lung = charm('lungs') ? 1.6 : 1; this.quick = charm('hands') ? 1.55 : 1;
  }
  at(x, z, yaw = this.yaw, y = 0) { this.x = x; this.z = z; this.yaw = yaw; this.y = y; this.vx = this.vz = 0; this.pitch = 0; this.camera(0); return this; }
  /* torch with a real shadow. in the dark this is most of what you see */
  torch(o = {}) {
    if (charm('wick')) o = { ...o, k: (o.k ?? 34) * 1.25, dist: (o.dist || 22) * 1.15, glow: o.glow && o.glow * 1.2 }; if (curse('damp')) { o = { ...o, k: (o.k ?? 34) * .55, glow: o.glow && o.glow * .6 }; this.damp = 4; }
    const l = this.light = new T.SpotLight(o.color || '#ffe9c8', o.k ?? 34, o.dist || 22, o.angle || .46, o.soft ?? .75, o.decay ?? 1.6); l.castShadow = o.shadow !== false; l.shadow.mapSize.set(G.q > 1 ? 1024 : 768, G.q > 1 ? 1024 : 768); l.shadow.camera.near = .12; l.shadow.bias = -.0016; l.shadow.normalBias = .025; l.shadow.radius = 2.4; l.shadow.camera.far = o.dist || 22; if (o.cookie !== false) l.map = canvasTex(256, 256, (g, w) => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 126); d.addColorStop(0, '#fff'); d.addColorStop(.3, '#e4e4e4'); d.addColorStop(.46, '#b4b4b4'); d.addColorStop(.52, '#bcbcbc'); d.addColorStop(.68, '#6c6c6c'); d.addColorStop(1, '#000'); g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.fillStyle = d; g.fillRect(0, 0, w, w); g.globalAlpha = .035; g.strokeStyle = '#000'; for (let i = 0; i < 7; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); g.arc(120 + i * 3, 131 - i * 2, 16 + i * 15, 0, 7); g.stroke(); } });
    this.lk = o.k ?? 34; this.lo = o; this.lit = o.lit ?? true; this.lq = new T.Quaternion(); this.fogK = o.fog ?? .5; G.scene.add(l, l.target); if (o.glow) { this.pl = new T.PointLight(o.color || '#ffd9a0', o.glow, o.glowR || 5, 1.7); G.scene.add(this.pl); this.gk = o.glow; } this.flick = 0; return l;
  }
  toggleTorch(v = !this.lit) { this.lit = v; sfx('click', { v: .5, ui: true }); }
  /* something you can use. label may be a function; hold is seconds */
  add(o) { this.items.push(Object.assign({ r: 1.75, on: true, y: 1, prog: 0, wide: .86 }, o)); return this.items[this.items.length - 1]; }
  drop(i) { const k = this.items.indexOf(i); if (k >= 0) this.items.splice(k, 1); if (this.pick === i) this.pick = null; }
  door(d, o = {}) { return this.add({ door: d, x: d.x, y: d.y + 1.05, z: d.z, r: 1.9, wide: .8, label: () => d.locked ? (o.lockedLabel || 'Locked') : d.to ? 'Close' : 'Open', use: () => { if (d.locked) { sfx('locked', { x: d.x, y: 1, z: d.z, v: .8 }); o.onLocked?.(d); return; } this.L.toggle(d, this); sfx(d.to ? 'latch' : 'thud', { x: d.x, y: 1, z: d.z, v: d.to ? .7 : .55 }); if (d.to) sfx('creak', { x: d.x, y: 1, z: d.z, v: .3 }); this.noise = Math.max(this.noise, d.to ? .45 : .6); o.onUse?.(d); }, ...o }); }
  tick(dt) {
    if (!this.freeze) { this.yaw += I.lx; this.pitch = clamp(this.pitch + I.ly, -this.maxPitch, this.maxPitch); this.swayX = damp(this.swayX, clamp(I.lx * 3, -.12, .12), 9, dt); this.swayY = damp(this.swayY, clamp(I.ly * 3, -.1, .1), 9, dt); }
    if (this.on && !this.freeze) this.walkTick(dt); else { this.speed = damp(this.speed, 0, 10, dt); this.moving = false; }
    /* running with one thumb, your eyes come back up to where you're going */ if (this.running && I.last === 'touch' && !I.tilt && Math.abs(this.pitch) > .16 && performance.now() - (I.turnT || 0) > 900) this.pitch = damp(this.pitch, Math.sign(this.pitch) * .14, 1.5, dt);
    this.noise = Math.max(0, this.noise - dt * 1.6); this.camera(dt); this.reach(dt); this.beam(dt);
  }
  walkTick(dt) {
    const wantC = this.canCrouch && I.crouch; this.cr = damp(this.cr, wantC ? 1 : 0, 11, dt); const mag = Math.hypot(I.mx, I.my), run = this.canRun && I.run && !wantC && I.my > -.3 && mag > .4 && !this.tired; this.running = run;
    if (run && mag > .1) { this.stam = Math.max(0, this.stam - dt / ((this.stamT || 6) * this.lung)); if (this.stam <= 0) this.tired = true; } else { this.stam = Math.min(1, this.stam + dt / ((this.stamR || 5) / this.lung)); if (this.tired && this.stam > .35) this.tired = false; }
    let sp = lerp(run ? this.run : this.walk, this.creep, this.cr) * (this.slow ?? 1); if (I.my < -.1) sp *= .8; const s = Math.sin(this.yaw), c = Math.cos(this.yaw), wx = (-s * I.my + c * I.mx) * sp, wz = (-c * I.my - s * I.mx) * sp, k = mag > .05 ? 11 : 13; this.vx = damp(this.vx, wx, k, dt); this.vz = damp(this.vz, wz, k, dt);
    const ox = this.x, oz = this.z, n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .12)); for (let i = 0; i < n; i++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; this.L.resolve(this, this.r, this.y, 1.7 - this.cr * .7); this.limit?.(this); }
    const mv = Math.hypot(this.x - ox, this.z - oz); this.speed = mv / Math.max(dt, 1e-4); this.moving = this.speed > .25; const gy = this.L.ground(this.x, this.z, this.y); this.y = Math.abs(gy - this.y) < (this.dropH ?? .6) ? damp(this.y, gy, this.fall ?? 16, dt) : gy;
    this.stepD += mv; const st = run ? 1.45 : wantC ? .95 : .92; this.bob += mv / st * Math.PI; if (this.stepD > st && this.moving) { this.stepD = 0; const sf = this.surfOf ? this.surfOf(this) : this.surface(), v = run ? .75 : wantC ? .1 : .34; sfx('step_' + sf, { v: v * (this.stepV ?? 1) * (.5 + this.hush * .5), pan: (this.foot = -(this.foot || 1)) * .12, wet: .7 }); this.noise = Math.max(this.noise, (run ? 1 : wantC ? .08 : .34) * this.hush); this.onStep?.(sf, run, this.foot); }
  }
  surface() { let y = -9, s = this.L.surf; for (const f of this.L.floors) if (this.x >= f.x0 && this.x <= f.x1 && this.z >= f.z0 && this.z <= f.z1 && f.y <= this.y + .3 && f.y > y) { y = f.y; s = f.surf || s; } return s; }
  camera(dt) {
    const c = G.cam, amp = clamp(this.speed / 3, 0, 1.3) * (I.nobob ? 0 : 1); this.ba = damp(this.ba || 0, amp, 7, dt || .016); const by = Math.abs(Math.sin(this.bob)) * .038 * this.ba, bx = Math.sin(this.bob) * .02 * this.ba; this.eyeY = this.y + lerp(this.eye, this.eye * .56, this.cr) + by - .02 * this.ba + this.lift + Math.sin(G.t * 1.3) * .003;
    c.position.set(this.x + Math.cos(this.yaw) * bx, this.eyeY, this.z - Math.sin(this.yaw) * bx); c.rotation.set(this.pitch + this.kick * .1, this.yaw, Math.sin(this.bob) * .0035 * this.ba + (this.roll || 0), 'YXZ'); this.kick = damp(this.kick, 0, 8, dt || .016);
  }
  beam(dt) {
    const l = this.light; if (!l) { torchFog.uTorchC.value.set(0, 0, 0); return; } const c = G.cam; c.updateMatrixWorld(); if (dt) this.lq.slerp(c.quaternion, 1 - Math.exp(-(this.lo.lag || 15) * dt)); else this.lq.copy(c.quaternion);
    const off = this.lo.off || [.16, -.16, -.05]; V.set(...off).applyQuaternion(c.quaternion).add(c.position); l.position.copy(V); W.set(0, -.02, -1).applyQuaternion(this.lq); l.target.position.copy(V).add(W); l.target.updateMatrixWorld(); if (this.damp && (this.damp -= dt) <= 0) { this.damp = 3 + Math.random() * 9; this.flick = Math.max(this.flick, .3 + Math.random() * .7); } if (this.flick > 0) { this.flick -= dt; this.fv = Math.random() < .5 ? .1 + Math.random() * .3 : 1; } else this.fv = 1; const on = this.lit ? (this.power ?? 1) * this.fv : 0; this.lvl = damp(this.lvl ?? on, on, 26, dt || 1); l.intensity = this.lk * this.lvl; if (this.pl) { this.pl.position.copy(V).addScaledVector(W, .25); this.pl.intensity = this.gk * this.lvl * (this.lo.candle ? .88 + .12 * Math.sin(G.t * 13) * Math.sin(G.t * 7.7) : 1); }
    if (!this.pl) { const n = this.lo.near ?? .34, q = .035 + n * this.lvl; U.uNear.value.set(l.color.r * q, l.color.g * q, l.color.b * q, .05); } const u = torchFog; u.uTorchP.value.copy(V); u.uTorchD.value.copy(W); const k = this.fogK * this.lvl * .11; u.uTorchC.value.set(l.color.r * k, l.color.g * k, l.color.b * k); u.uTorchK.value.set(Math.cos(l.angle), Math.cos(l.angle * .35), 0, 0);
  }
  reach(dt) {
    let best = null, bs = -9, use = I.use, used = I.used; const c = G.cam, tch = I.last === 'touch', tap = tch && I.hit.has('tap') && I.tap, tp = tap || (tch && I.press); let tb = null, ts = 1e9; W.set(0, 0, -1).applyQuaternion(c.quaternion); let aim = false; if (this.near) this.near.length = 0;
    if (!this.freeze) for (const i of this.items) {
      if (!i.on || (this.tied && !i.tied)) continue; aim = true; if (i.can && !i.can()) continue; const ox = i.obj ? V.setFromMatrixPosition(i.obj.matrixWorld).x : i.x, oy = i.obj ? V.y : i.y, oz = i.obj ? V.z : i.z; const dx = ox - c.position.x, dy = oy - c.position.y, dz = oz - c.position.z, d = Math.hypot(dx, dy, dz); if (d > i.r + (tp ? .75 : .35) || d < .001) continue; const dot = (dx * W.x + dy * W.y + dz * W.z) / d;
      /* on glass you put your finger on the thing itself. big things take a bigger finger, but the nearest one wins */
      if (tp && dot > .1) { V.set(ox, oy, oz).project(c); const h = innerHeight / 2, q = Math.hypot((V.x - tp[0]) * innerWidth / 2, (V.y - tp[1]) * h), far = clamp(.5 * h / (d * Math.tan(c.fov * Math.PI / 360)), 62, 170); if (q < far && q < ts && !(i.los && !this.L.clear(c.position.x, c.position.y, c.position.z, ox, oy, oz))) { ts = q; tb = i; } }
      if (d > i.r + .35) continue; if (this.near && tch && dot > .2) this.near.push(i); /* a thumb doesn't aim as well as a mouse */ const w = tch ? i.wide - (1 - i.wide) * 1.1 : i.wide; if (dot < (d < .75 ? .35 : w)) continue; const s = dot * 2.2 - d * .3 + (i.pri || 0); if (s > bs) { if (i.los && !this.L.clear(c.position.x, c.position.y, c.position.z, ox, oy, oz)) continue; bs = s; best = i; }
    }
    /* with things about, a tap has to be on one of them. with none, it's the button */ I.aim = aim; if (tb) { best = tb; if (!tap) { use = I.grip = true; if (I.pressed && !tb.hold) used = true; } else if (tb.hold) this.onShort?.(); else if (!I.tapHeld) used = true; }
    if (best !== this.pick) { if (this.pick) this.pick.prog = 0; this.pick = best; } if (!best) { this.lock = this.lock && use; return; } if (!use) this.lock = false;
    if (best.hold) { if (use && !this.lock) { best.prog += dt / best.hold * this.quick; best.during?.(best.prog, dt); if (best.prog >= 1) { best.prog = 0; this.lock = true; buzz(18); best.use(best); } } else { best.prog = Math.max(0, best.prog - dt * 2.5); } } else if (used) { I.used = false; buzz(10); best.use(best); }
  }
  facing(x, z) { return Math.abs(angDiff(this.yaw + Math.PI, Math.atan2(x - this.x, z - this.z))); }
  /* is a point on screen and not behind a wall */
  sees(x, y, z, pad = 1.02, solid = true) { V.set(x, y, z).applyMatrix4(G.cam.matrixWorldInverse.copy(G.cam.matrixWorld).invert()); if (V.z > -.1) return false; V.applyMatrix4(G.cam.projectionMatrix); if (Math.abs(V.x) > pad || Math.abs(V.y) > pad) return false; return !solid || this.L.clear(G.cam.position.x, G.cam.position.y, G.cam.position.z, x, y, z); }
}
