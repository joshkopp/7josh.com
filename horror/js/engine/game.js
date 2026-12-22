/* what all twenty games share: a clock, a level, you, some puppets, and an ending */
import * as T from '../three.js';
import { G, U, fx, setLook, resetFx, wipe, clamp, damp, lerp, mulberry } from './core.js';
import { Level } from './build.js';
import { Player } from './fp.js';
import { Puppet } from './people.js';
import { I, poll, endPoll, mode, pads } from './input.js';
import { Hud } from './ui.js';
import * as A from './audio.js';
import { blank, clearTextures } from './mats.js';

export class Game {
  constructor(sh, meta) { this.sh = sh; this.meta = meta; this.time = 0; this.timers = []; this.puppets = []; this.things = []; this.over = false; this.seed = sh.seed ?? Math.floor(Math.random() * 1e9); this.r = mulberry(this.seed); this.hud = new Hud(sh.uiRoot); this.dread = 0; this.input = meta.input || 'fps'; }
  /* games fill these in */
  async build() { } update() { } late() { }
  level(o) { return this.L = new Level({ r: mulberry(5), ...o }); }
  player(o) { this.P = new Player(this.L, o); if (this.L.doors.length && !o?.nodoors) for (const d of this.L.doors) if (!d.noUse) this.P.door(d, o?.doors || {}); return this.P; }
  cast(spec, o = {}) { const p = new Puppet(spec, o); G.scene.add(p.g); this.puppets.push(p); return p; }
  uncast(p) { const i = this.puppets.indexOf(p); if (i >= 0) this.puppets.splice(i, 1); p.dispose(); }
  after(t, fn) { const k = { t, fn }; this.timers.push(k); return k; } every(t, fn) { const k = { t, fn, e: t }; this.timers.push(k); return k; } cancel(k) { const i = this.timers.indexOf(k); if (i >= 0) this.timers.splice(i, 1); }
  goal(t) { this.hud.goal(t); } say(t, s, w) { this.hud.say(t, s, w); } hint(t, s) { this.hud.hint(t, s); }
  sfx(n, o) { return A.sfx(n, o); } at(n, p, o = {}) { return A.sfx(n, { x: p.x, y: p.y ?? 1, z: p.z, ...o }); }
  /* how close the bad thing is, 0..1. drives the picture, the drone and your heart */
  fear(v, dt) { this.dread = damp(this.dread, clamp(v), v > this.dread ? 3.5 : .9, dt); }
  tick(dt) {
    poll(); if (!this.over) this.time += dt; for (let i = this.timers.length - 1; i >= 0; i--) { const k = this.timers[i]; if (!k) continue; k.t -= dt; if (k.t <= 0) { if (k.e) k.t += k.e; else this.timers.splice(i, 1); k.fn(); } }
    this.L?.tick(dt); this.L?.vol?.tick(dt); if (this.P) { this.P.tick(dt); } if (!this.over || this.keepGoing) this.update(dt); for (const p of this.puppets) if (p.g.visible) p.tick(dt); this.late(dt); if (this.P && !this.noPrompt) this.hud.prompt(this.over ? null : this.P.pick); fx.dread = this.dread; A.tension(this.over ? 0 : this.dread); this.hud.tick(dt); A.tickAudio(dt); endPoll();
  }
  win(o = {}) { if (this.over) return; this.over = 'win'; this.P && (this.P.freeze = true); this.sh.end(true, { time: this.time, ...o }); }
  /* caught. if there is a puppet it gets right in your face first */
  lose(o = {}) {
    if (this.over) return; this.over = 'lose'; this.P && (this.P.freeze = true); this.keepGoing = false; const p = o.by; A.sfx('sting', { v: .95, ui: true }); if (o.sound !== null) A.sfx(o.sound || 'shriek', { v: .7, ui: true }); G.shake = 1.6; fx.flash = .25;
    if (p) { p.g.visible = true; p.fps = 24; p.anim = o.anim || 'attack'; p.a.k = 1; p.a.jaw = o.jaw ?? 1; p.sp = 0; p.look = null; p.snap = true; p.g.scale.setScalar(1); const c = G.cam, f = new T.Vector3(0, 0, -1).applyQuaternion(c.quaternion); f.y = 0; f.normalize(); const face = p.p.J.head[1] + .1 * p.h / 1.72, tm = { t: 0 }; if (!p.g.parent) G.scene.add(p.g); p.g.parent !== G.scene && G.scene.attach(p.g); this.scare = dt => { tm.t += dt; const k = Math.min(1, tm.t / .16), d = lerp(1.7, o.near ?? .5, 1 - Math.pow(1 - k, 3)); p.g.position.set(c.position.x + f.x * d, c.position.y - face - (o.drop ?? .02) + Math.sin(tm.t * 50) * .012, c.position.z + f.z * d); p.g.rotation.set(0, Math.atan2(-f.x, -f.z) + Math.sin(tm.t * 37) * .05, 0); c.rotation.x = damp(c.rotation.x, 0, 14, dt); p.a.jaw = 1 + Math.sin(tm.t * 40) * .2; }; const kl = o.noLight ? null : this.faceLight(); this.scareLight = dt => { fx.flash = Math.max(0, fx.flash - dt * 2.4); if (this.P) { this.P.lit = false; if (this.P.light) this.P.light.intensity *= .3; } if (kl) { kl.position.set(c.position.x + f.x * .06 - f.z * .1, c.position.y - .3, c.position.z + f.z * .06 + f.x * .1); kl.color.set(o.light || '#ffdcb8'); kl.intensity = (o.lightK ?? .85) * (.8 + Math.random() * .4); } }; }
    this.sh.after(p ? 1050 : o.wait ?? 700, () => this.sh.end(false, { time: this.time, ...o }));
  }
  faceLight() { return this.P?.pl || this.spareL; }
  /* a spare light so death never recompiles the shaders mid scare */
  spare(color = '#ffd9b0') { this.spareL = new T.PointLight(color, 0, 4, 1.4); G.scene.add(this.spareL); }
  dispose() { this.gone = true; this.hud.clear(); this.puppets.forEach(p => p.dispose()); this.puppets = []; this.L?.dispose(); this.unload?.(); wipe(); blank(); }
}
/* the scare runs after the game stops updating */
const T0 = Game.prototype.tick; Game.prototype.tick = function (dt) { T0.call(this, dt); if (this.over === 'lose') { this.scare?.(dt); this.scareLight ? this.scareLight(dt) : fx.flash = Math.max(0, fx.flash - dt * 2.4); } };
export { G, U, fx, I, A, T, mode, pads, clamp, damp, lerp, mulberry };
