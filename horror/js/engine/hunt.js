/* the mind behind most of the things that chase you: it looks, listens, remembers and gives up */
import { G, clamp, damp, angDiff } from './core.js';
import { Walker } from './nav.js';
import { sfx } from './audio.js';
export class Stalker extends Walker {
  constructor(game, nav, pup, o = {}) {
    super(game.L, nav, { max: 1.4, turn: 5, r: .28, openTime: .55 }); this.game = game; this.pup = pup; this.sm = { walk: 1.35, search: 2, hunt: 3.5, ...o.speed }; this.st = 'patrol'; this.aware = 0; this.fov = 1.15; this.range = 11; this.hears = 13; this.reachD = .95; this.patience = 3; this.think = 0; this.pause = 0; this.lost = 0; this.stepD = 0; this.stepS = 'step_wood'; this.stepV = .5; this.stepLen = .75; this.spots = []; this.targets = () => [game.P]; Object.assign(this, o); this.speed = undefined; this.sync(0);
  }
  sync(dt) { const p = this.pup; if (!p) return; p.g.position.set(this.x, this.y, this.z); p.g.rotation.y = this.yaw; p.sp = this.sp; }
  set(st) { if (this.st === st) return; const w = this.st; this.st = st; this.think = 0; this.onState?.(st, w); }
  /* something made a noise. loud is 0..1 */
  hear(x, z, y, loud) { if (this.off || this.st === 'chase' || loud < .06) return false; const d = Math.hypot(x - this.x, z - this.z) + Math.abs(y - this.y) * 1.6, R = loud * this.hears; if (d > R) return false; const e = (d / R) * 2; this.last = { x: x + (Math.random() - .5) * e, z: z + (Math.random() - .5) * e, y }; this.set('go'); this.pause = Math.max(0, .5 - loud * .4); return true; }
  /* how clearly can it see someone, 0 is not at all */
  view(t) { if (t.hidden || t.out) return 0; const eyeY = (t.eyeY ?? (t.y || 0) + 1.5), d = Math.hypot(t.x - this.x, t.z - this.z), lit = (this.light ? this.light(t) : 1), R = this.range * lit; if (d > R || Math.abs((t.y || 0) - this.y) > 2.2) return 0; const a = Math.abs(angDiff(this.yaw + (this.headYaw || 0), Math.atan2(t.x - this.x, t.z - this.z))); if (d > (this.nearR ?? 1.4) && a > this.fov) return 0; if (!this.L.clear(this.x, this.y + (this.eye || 1.6), this.z, t.x, eyeY - .1, t.z)) return 0; return clamp((1 - d / R) * 1.6 + .25) * (a > this.fov * .6 ? .55 : 1) * (t.cr > .5 ? .6 : 1); }
  tick(dt) {
    if (this.off) { this.sync(dt); return; } if (this.stun > 0) { this.stun -= dt; this.sp = 0; this.sync(dt); return; }
    let best = null, bv = 0; for (const t of this.targets()) { const v = this.view(t); if (v > bv) { bv = v; best = t; } } this.seeing = bv;
    if (bv) { this.aware = Math.min(1.2, this.aware + dt * bv * (this.st === 'patrol' ? 2.1 : 4)); this.lastSeen = best; if (this.aware > .35 && this.st === 'patrol') { this.last = { x: best.x, z: best.z, y: best.y || 0 }; this.set('go'); this.pause = .25; } if (this.aware >= 1 || (this.st === 'chase')) { this.last = { x: best.x, z: best.z, y: best.y || 0, vx: best.vx || 0, vz: best.vz || 0 }; this.prey = best; this.lost = 0; if (this.st !== 'chase') { this.set('chase'); this.onSpot?.(best); } } } else { this.aware = Math.max(0, this.aware - dt * .22); if (this.st === 'chase') { this.lost += dt; if (this.lost < .7 && this.prey) this.last = { x: this.prey.x, z: this.prey.z, y: this.prey.y || 0 }; } }
    this.think -= dt; const L = this.last;
    if (this.st === 'chase') { this.max = this.sm.hunt; if (this.think <= 0) { this.think = .22; this.go(L.x, L.z, L.y, { re: 0 }); } if (this.lost > this.patience || (this.lost > .8 && this.done)) { this.set('search'); this.nS = 0; } if (this.prey && !this.prey.hidden && !this.prey.out) { const d = Math.hypot(this.prey.x - this.x, this.prey.z - this.z); if (d < this.reachD && Math.abs((this.prey.y || 0) - this.y) < 1.3 && this.L.clear(this.x, this.y + 1.1, this.z, this.prey.x, (this.prey.y || 0) + 1, this.prey.z)) this.onCatch?.(this.prey); } }
    else if (this.st === 'go') { this.max = this.sm.search; if (this.pause > 0) { this.pause -= dt; if (this.path) this.stop(); } else { if (this.think <= 0) { this.think = 1; this.go(L.x, L.z, L.y); } if (this.done && Math.hypot(L.x - this.x, L.z - this.z) < 1.6 || (this.done && this.think < .5)) { this.set('search'); this.nS = 0; } } }
    else if (this.st === 'search') { this.max = this.sm.search * .9; if (this.done) { if (this.pause > 0) { this.pause -= dt; this.look = Math.sin(this.pause * 3) * .9; } else if (++this.nS > (this.searches ?? 3)) { this.set('patrol'); this.onGiveUp?.(); } else { const b = this.searchAt ? this.searchAt(L) : this.nav.random((x, z, y) => Math.abs(y - (L?.y ?? this.y)) < 1 && Math.hypot(x - (L?.x ?? this.x), z - (L?.z ?? this.z)) < 5); if (b) this.go(b[0], b[1], b[2]); this.pause = .8 + Math.random() * 1.3; } } }
    else { this.max = this.sm.walk; if (this.done) { if (this.pause > 0) this.pause -= dt; else { const b = this.patrol ? this.patrol() : this.nav.random(); if (b) this.go(b[0], b[1], b[2] || 0); this.pause = .6 + Math.random() * 2.4; } } }
    const mv = this.move; super.tick(dt); this.stepD += this.move - mv; if (this.stepD > this.stepLen) { this.stepD = 0; if (this.stepS) sfx(this.stepS, { x: this.x, y: this.y, z: this.z, v: this.stepV * (this.st === 'chase' ? 1.4 : 1), ref: 2.2, rate: this.stepR || .82, hrtf: true }); this.onStep?.(); } this.sync(dt);
  }
  /* 0..1, for the dread meter */
  threat(P) { const d = Math.hypot(P.x - this.x, P.z - this.z) + Math.abs((P.y || 0) - this.y) * 2; return clamp((this.st === 'chase' ? .55 : this.st === 'patrol' ? 0 : .15) + clamp(1 - d / (this.st === 'chase' ? 16 : 9)) * .75); }
}
