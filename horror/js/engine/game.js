/* what all twenty games share: a clock, a level, you, some puppets, and an ending */
import * as T from '../three.js';
import { G, U, fx, setLook, resetFx, wipe, clamp, damp, lerp, mulberry } from './core.js';
import { Level } from './build.js';
import { Player } from './fp.js';
import { Puppet } from './people.js';
import { I, poll, endPoll, mode, pads, padAs, seat, drive, thumb, icon } from './input.js';
import { Hud } from './ui.js';
import * as A from './audio.js';
import { blank, clearTextures, flat } from './mats.js';
import { loose } from './build.js';
import { run, charm, curse } from './run.js';

export class Game {
  constructor(sh, meta) { this.sh = sh; this.meta = meta; this.time = 0; this.timers = []; this.puppets = []; this.things = []; this.over = false; this.seed = sh.seed ?? Math.floor(Math.random() * 1e9); this.r = mulberry(this.seed); this.hud = new Hud(sh.uiRoot); this.dread = 0; this.input = meta.input || 'fps';
    /* which night it is, and what that changes. nights is a list on each game's class */ const N = this.constructor.nights || []; this.night = run.night; this.endless = run.night > 5; this.cfg = { ...N[Math.min(run.night, N.length) - 1], ...(this.endless ? this.constructor.long : null) };
    /* charms and curses, as plain numbers */ this.pace = curse('quick') ? 1.13 : 1; this.slowT = charm('watch') ? 1.15 : 1; this.wick = (charm('wick') ? 1.35 : 1) * (curse('damp') ? .8 : 1); this.got = 0; this.hunters = []; this.stray = []; }
  /* games fill these in */
  async build() { } update() { } late() { }
  level(o) { return this.L = new Level({ r: mulberry(5), ...o }); }
  player(o) { this.P = new Player(this.L, o); this.P.onShort = () => this.hint('Hold your finger on it', 2.2); if (this.L.doors.length && !o?.nodoors) for (const d of this.L.doors) if (!d.noUse) this.P.door(d, o?.doors || {}); return this.P; }
  cast(spec, o = {}) { const p = new Puppet(spec, o); G.scene.add(p.g); this.puppets.push(p); if (this.rules?.heads) for (const k of ['head', 'neck']) p.b[k].scale.setScalar(k === 'head' ? 1.75 : 1.12); return p; }
  uncast(p) { const i = this.puppets.indexOf(p); if (i >= 0) this.puppets.splice(i, 1); p.dispose(); }
  after(t, fn) { const k = { t, fn }; this.timers.push(k); return k; } every(t, fn) { const k = { t, fn, e: t }; this.timers.push(k); return k; } cancel(k) { const i = this.timers.indexOf(k); if (i >= 0) this.timers.splice(i, 1); }
  goal(t) { this.hud.goal(t); } say(t, s, w) { this.hud.say(t, s, w); } hint(t, s) { this.hud.hint(t, s); }
  /* loose matches: lying about in the levels, or handed over for doing something risky */
  earn(n = 1, why) { if (this.over) return; this.got += n; this.hud.found(this.got, why || (n > 1 ? `${n} loose matches` : 'A loose match')); A.sfx('pickup', { v: .5, rate: 1.4, ui: true }); }
  scatter(n = 3, o = {}) {
    if (charm('magpie')) n++; const P = o.from || this.P || { x: 0, z: 0 }, S = [], see = charm('magpie'), m = flat('#c23a2c', { emit: '#ff7a3a', emitK: 1.6, grime: 0, rough: .5 }), w = flat('#e0c08a', { emit: '#e0a860', emitK: .5, grime: 0 });
    for (let t = 0; t < 300 && S.length < n; t++) { const q = o.at ? o.at(S.length, t) : this.nav.random(o.where); if (!q) break; const k = t < 220 ? 1 : .4; if (Math.hypot(q[0] - P.x, q[1] - P.z) < 6 * k || S.some(s => Math.hypot(s[0] - q[0], s[1] - q[1]) < 7 * k)) continue; if (!o.at && P.L && !this.nav.path(P.x, P.z, P.y || 0, q[0], q[1], q[2] || 0, { partial: false, keys: o.keys })) continue; S.push(q); }
    for (const q of S) { const g = loose(l => { l.box(w, 0, 0, 0, .013, .013, .17, { bev: .003 }); l.ball(m, 0, .007, .09, .016, 8, { sq: 1.2 }); }); g.position.set(q[0], (q[2] || 0) + .02 + (q[3] || 0), q[1]); g.rotation.y = Math.random() * 6.28; const s = new T.Sprite(new T.SpriteMaterial({ map: glint(), color: '#ffb060', transparent: true, depthWrite: false, depthTest: !see, blending: T.AdditiveBlending, toneMapped: false, opacity: .5 })); s.position.y = .06; s.scale.setScalar(.3); s.renderOrder = 6; g.add(s); G.scene.add(g); this.stray.push({ x: q[0], z: q[1], y: q[2] || 0, g, s, see, k: Math.random() * 6 }); }
  }
  strayTick() { const P = this.P; if (!P || this.over) return; for (let i = this.stray.length - 1; i >= 0; i--) { const s = this.stray[i], d = Math.hypot(s.x - P.x, s.z - P.z); s.s.material.opacity = (.32 + .3 * Math.sin(G.t * 2.6 + s.k)) * (s.see ? 1 : clamp(1.5 - d / 14)); s.s.scale.setScalar(s.see ? .2 + d * .022 : .3); if (d < .95 && Math.abs(s.y - (P.y || 0)) < 1.2 && !P.freeze) { s.g.removeFromParent(); this.stray.splice(i, 1); this.earn(1, this.stray.length ? `A loose match. ${this.stray.length} more somewhere` : 'That\u2019s all the loose matches'); } } }
  /* second strike: once a night the match relights, and whatever had you lets go */
  spared(o) { if ((this.net && !this.lone) || this.spent || !charm('second') || this.mercy(o) === false) return false; this.spent = true; if (this.P) this.P.freeze = false; this.keepGoing = false; A.sfx('strike', { v: 1, ui: true }); fx.flash = .7; fx.flashC = [1, .7, .35]; G.shake = 1.2; this.dread = .2; this.say('Second strike. That was your only one.', 3); return true; }
  mercy() { if (!this.hunters.length && !this.statues?.length) return false; for (const h of [...this.hunters, ...(this.statues || [])]) h.banish(this.P); }
  /* you got away with something. two of these a night pay out */
  close(t, why) { if (this.over || this.gone) return; A.sfx('breath', { v: .5, ui: true }); if ((this.calls = (this.calls || 0) + 1) <= 2) this.earn(1, why); }
  /* where it's coming from, for the cold neck charm */
  danger() { let b = null, d = 15; for (const h of [...this.hunters, ...(this.statues || [])]) { if (h.off || h.pup && !h.pup.g.visible) continue; const q = Math.hypot(h.x - this.P.x, h.z - this.P.z) + Math.abs(h.y - (this.P.y || 0)) * 2; if (q < d) { d = q; b = h; } } return b && { x: b.x, z: b.z, k: 1 - d / 15 }; }
  sfx(n, o) { return A.sfx(n, o); } at(n, p, o = {}) { return A.sfx(n, { x: p.x, y: p.y ?? 1, z: p.z, ...o }); }
  /* how close the bad thing is, 0..1. drives the picture, the drone and your heart */
  fear(v, dt) { this.dread = damp(this.dread, clamp(v), v > this.dread ? 3.5 : .9, dt); }
  tick(dt) {
    poll(); if (!this.over) this.time += dt; for (let i = this.timers.length - 1; i >= 0; i--) { const k = this.timers[i]; if (!k) continue; k.t -= dt; if (k.t <= 0) { if (k.e) k.t += k.e; else this.timers.splice(i, 1); k.fn(); } }
    this.L?.tick(dt); this.L?.vol?.tick(dt); if (this.P) { this.P.tick(dt); } if (!this.over || this.keepGoing) this.update(dt); for (const p of this.puppets) if (p.g.visible) p.tick(dt); this.late(dt); if (this.P && !this.noPrompt) this.hud.prompt(this.over ? null : this.P.pick || this.handy?.()); if (this.P?.near) this.hud.dots(this.over || I.last !== 'touch' || this.noPrompt ? [] : this.P.near, this.P.pick); if (this.stray.length) this.strayTick(); if (charm('neck') && this.P) { const d = this.over ? null : this.danger(); this.hud.neck(d ? Math.atan2(d.x - G.cam.position.x, d.z - G.cam.position.z) - G.cam.rotation.y - Math.PI : 0, d ? d.k : 0); } fx.dread = this.dread; A.tension(this.over ? 0 : this.dread); this.hud.tick(dt); A.tickAudio(dt); endPoll();
  }
  win(o = {}) { if (this.over) return; this.over = 'win'; this.P && (this.P.freeze = true); this.sh.end(true, { time: this.time, ...o }); }
  /* caught. if there is a puppet it gets right in your face first */
  lose(o = {}) {
    if (this.over || this.spared(o)) return; this.over = 'lose'; this.P && (this.P.freeze = true); this.keepGoing = false; const p = o.by; A.sfx('sting', { v: .95, ui: true }); if (o.sound !== null) A.sfx(o.sound || 'shriek', { v: .7, ui: true }); G.shake = 1.6; fx.flash = .25;
    this.face(o); this.sh.after(p ? 1050 : o.wait ?? 700, () => this.sh.end(false, { time: this.time, ...o }));
  }
  /* it's right in front of you */
  face(o = {}) {
    const p = o.by; if (p) { p.g.visible = true; p.fps = 24; p.anim = o.anim || 'attack'; p.a.k = 1; p.a.jaw = o.jaw ?? 1; p.sp = 0; p.look = null; p.snap = true; p.g.scale.setScalar(1); const c = G.cam, f = new T.Vector3(0, 0, -1).applyQuaternion(c.quaternion); f.y = 0; f.normalize(); const tm = { t: 0 }, near = (o.near ?? .5) * .82 * Math.max(1, p.h / 1.95), hv = new T.Vector3(); if (!p.g.parent) G.scene.add(p.g); p.g.parent !== G.scene && G.scene.attach(p.g); this.lunge = dt => { tm.t += dt; const k = Math.min(1, tm.t / .16), d = lerp(1.9, near, 1 - Math.pow(1 - k, 3)) - near * .22 * clamp((tm.t - .2) / .8); /* go by where its face really is. the tall ones lean in a long way */ p.g.rotation.set(0, Math.atan2(-f.x, -f.z) + Math.sin(tm.t * 37) * .05, 0); p.headPos(hv).sub(p.g.position); p.g.position.set(c.position.x + f.x * d - hv.x, c.position.y - (o.drop ?? .02) + Math.sin(tm.t * 50) * .012 - hv.y, c.position.z + f.z * d - hv.z); c.rotation.x = damp(c.rotation.x, 0, 14, dt); p.a.jaw = 1 + Math.sin(tm.t * 40) * .2; }; const kl = o.noLight ? null : this.faceLight(); this.scareLight = dt => { fx.flash = Math.max(0, fx.flash - dt * 2.4); if (this.P) { this.P.lit = false; if (this.P.light) this.P.light.intensity *= .3; } if (kl) { kl.position.set(c.position.x + f.x * .06 - f.z * .1, c.position.y - .3, c.position.z + f.z * .06 + f.x * .1); kl.color.set(o.light || '#ffdcb8'); kl.intensity = (o.lightK ?? .85) * (.8 + Math.random() * .4); } }; }
  }
  faceLight() { return this.P?.pl || this.spareL; }
  /* a spare light so death never recompiles the shaders mid scare */
  spare(color = '#ffd9b0') { this.spareL = new T.PointLight(color, 0, 4, 1.4); G.scene.add(this.spareL); }
  dispose() { this.gone = true; this.hud.clear(); this.stray.forEach(s => s.s.material.dispose()); this.stray = []; this.puppets.forEach(p => p.dispose()); this.puppets = []; this.L?.dispose(); this.unload?.(); wipe(); blank(); }
}
/* the scare runs after the game stops updating */
const T0 = Game.prototype.tick; Game.prototype.tick = function (dt) { T0.call(this, dt); if (this.over === 'lose') { this.lunge?.(dt); this.scareLight ? this.scareLight(dt) : fx.flash = Math.max(0, fx.flash - dt * 2.4); } };
let GL = null; const glint = () => GL ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.18, 'rgba(255,255,255,.5)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(31, 4, 2, 56); g.fillRect(4, 31, 56, 2); return new T.CanvasTexture(c); })();
export { charm, curse, run };
export { G, U, fx, I, A, T, mode, pads, padAs, seat, drive, thumb, icon, clamp, damp, lerp, mulberry };
