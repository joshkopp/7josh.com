/* there's one too many of you. it's got somebody's clothes on and it nearly has their name right, and it walks up to whoever has gone off on their own.
   it doesn't hurt anybody. it just makes sure everything else knows where you are */
import * as T from '../three.js';
import { G, fx, clamp, damp, angDiff, mulberry } from './core.js';
import { Walker } from './nav.js';
import { canvasTex } from './mats.js';
import * as A from './audio.js';

/* close, but look at the name */
export const nearly = n => { const c = [...n]; if (c.length < 3) return n + n.slice(-1); const i = 1 + (n.length * 7 % Math.max(1, c.length - 2)); if (c[i] !== c[i + 1] && c[i + 1]) [c[i], c[i + 1]] = [c[i + 1], c[i]]; else c.splice(i, 0, c[i]); return c.join(''); };
export class Double {
  /* o: spec(i) for the clothes, step sound, first/gap in seconds, how many times a night */
  constructor(g, o = {}) {
    const real = g.mates.filter(m => !m.bot), r = mulberry(g.seed + 77), as = real[Math.floor(r() * real.length)]; Object.assign(this, { g, as, st: 0, t: 0, n: 0, next: 48 + r() * 40, gap: 60, max: 3, near: 1.75, sp: 1.28 }, o); g.dbl = this; g.S.db = 0;
    const p = this.pup = g.cast(o.spec(as.i, as), { fps: 9, a: { noblink: true, ease: 7 } }); p.g.visible = false; const t = this.tex = canvasTex(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = '700 38px Truculenta'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,5,8,.85)'; c.strokeText(nearly(as.name), w / 2, h / 2 + 2); c.fillStyle = o.tint || '#d9d2c0'; c.fillText(nearly(as.name), w / 2, h / 2 + 2); }); this.tag = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); this.tag.renderOrder = 8; this.tag.visible = false; G.scene.add(this.tag);
    this.w = g.host ? new Walker(g.L, g.nav, { max: this.sp, turn: 4, r: .24 }) : null; if (this.w && !g.nav) this.w.go = null; this.npc = g.npc('dbl', p, this.w, { s: o.step || 'step_tile', v: .16, len: .8, r: .9, host: 1 });
  }
  who() { return this.g.prey ? this.g.prey() : this.g.alive().filter(m => !this.g.busy?.(m)); }
  /* only the host decides anything */
  tick(dt) {
    const g = this.g, w = this.w, S = g.S; if (!w || g.fin) return; if (this.st === 0) { if (this.n >= this.max || (this.next -= dt) > 0) return; this.next = 4; const l = this.who().filter(m => !m.bot); if (!l.length) return; let v = null, bd = -1; for (const m of l) { let d = 30; for (const q of l) if (q !== m) d = Math.min(d, Math.hypot(q.x - m.x, q.z - m.z)); d += Math.random() * 4; if (d > bd) { bd = d; v = m; } } if (l.length > 1 && bd < 7) return; if (v === this.as && l.length > 1 && Math.random() < .7) return; if (v !== this.as && Math.hypot(v.x - this.as.x, v.z - this.as.z) < 9) return; const q = this.spot(v, l); if (!q) return; Object.assign(w, { x: q[0], z: q[1], y: q[2] || 0, sp: 0, yaw: Math.atan2(v.x - q[0], v.z - q[1]) }); w.stop(); this.v = v; this.st = S.db = 1; this.t = 0; this.wv = this.said = false; return; }
    this.t += dt; if (this.st === 2) { w.sp = 0; if (this.t > 1.15) { this.st = S.db = 0; this.n++; this.next = this.gap * (.7 + Math.random() * .6); } return; }
    const v = this.v, d = Math.hypot(v.x - w.x, v.z - w.z), alive = this.who(); if (!alive.includes(v) || Math.abs(v.y - w.y) > 2.4) { if (!alive.some(m => g.looks(m, w.x, w.y + 1.3, w.z))) { this.st = S.db = 0; this.next = 20; } return; }
    if (!this.said && this.t > 1.4) { this.said = true; g.imitate(this.as, w); this.npc.pup.say?.(1.4); } const seen = g.looks(v, w.x, w.y + 1.4, w.z, 14); if (seen && d < 9 && !this.wv && d > 3) { this.wv = true; this.hold = 1.7; }
    if (this.hold > 0) { this.hold -= dt; w.sp = 0; w.yaw += clamp(angDiff(w.yaw, Math.atan2(v.x - w.x, v.z - w.z)), -4 * dt, 4 * dt); this.npc.an = 'wave'; } else { this.npc.an = d < 4.5 ? 'stiff' : null; w.max = d > 9 ? this.sp * 1.5 : d < 4 ? this.sp * .8 : this.sp; this.move(dt, v); }
    /* found out: too close, or the one it's pretending to be turns up */
    const A2 = this.as; if (d < this.near) this.out(v); else if (v !== A2 && alive.includes(A2) && Math.hypot(A2.x - w.x, A2.z - w.z) < 4.5 && g.looks(A2, w.x, w.y + 1.4, w.z)) this.out(A2); else if (this.t > 46) { if (!alive.some(m => g.looks(m, w.x, w.y + 1.3, w.z))) { this.st = S.db = 0; this.next = 25; } else if (this.t > 70) this.out(v); }
  }
  move(dt, v) { const g = this.g, w = this.w; if (g.nav) { if ((this.re = (this.re || 0) - dt) < 0) { this.re = .6; w.go(v.x, v.z, v.y, { re: 0 }); } w.tick(dt); return; } const a = Math.atan2(v.x - w.x, v.z - w.z); w.yaw += clamp(angDiff(w.yaw, a), -4 * dt, 4 * dt); w.sp = damp(w.sp, w.max, 5, dt); const q = { x: w.x + Math.sin(w.yaw) * w.sp * dt, z: w.z + Math.cos(w.yaw) * w.sp * dt }; g.L.resolve(q, .26, w.y); w.x = q.x; w.z = q.z; w.y = g.L.ground(w.x, w.z, w.y); }
  /* somewhere close that nobody can see from where they are */
  spot(v, l) { const g = this.g; for (let i = 0; i < 40; i++) { let q; if (g.nav) q = g.nav.random((x, z, y) => { const d = Math.hypot(x - v.x, z - v.z); return d > 8 && d < 17 && Math.abs(y - v.y) < 1; }); else { const a = Math.random() * 6.28, d = 10 + Math.random() * 7, p = { x: v.x + Math.cos(a) * d, z: v.z + Math.sin(a) * d }; g.L.resolve(p, .4, v.y); q = [p.x, p.z, v.y]; if (this.ok && !this.ok(p.x, p.z)) continue; } if (!q) return null; if (l.some(m => g.looks(m, q[0], (q[2] || 0) + 1.4, q[1], 40))) continue; if (g.nav && !g.nav.path(q[0], q[1], q[2] || 0, v.x, v.z, v.y, { partial: false })) continue; return q; } return null; }
  out(m) { const g = this.g, w = this.w; this.st = g.S.db = 2; this.t = 0; this.npc.an = 'attack'; g.ev('double', m.i, Math.round(w.x * 100) / 100, Math.round(w.y * 100) / 100, Math.round(w.z * 100) / 100); for (const h of g.hunters) h.hear?.(w.x, w.z, w.y, 1.8); g.heardVoice?.(w, 1.5); }
  /* everybody sees this part */
  show(dt) {
    const g = this.g, p = this.pup, n = this.npc, s = g.S.db; const on = s > 0 && !(s === 2 && (this.ot || 0) > 1); p.g.visible = on; this.ot = s === 2 ? (this.ot || 0) + dt : 0; if (!on) { this.tag.visible = false; return; } if (s === 2) { p.anim = 'attack'; p.a.jaw = 1.5; p.fps = 24; p.g.position.y += (Math.random() - .5) * .04; } else { p.a.jaw = 0; p.fps = 9; if (!n.an) p.anim = 'idle'; } const c = G.cam.position, h = n.y + p.h + .2, d = Math.hypot(n.x - c.x, n.z - c.z), k = clamp(d / 5, .6, 2.4); this.tag.visible = g.rules.tags; this.tag.position.set(n.x, h, n.z); this.tag.scale.set(.86 * k, .215 * k, 1); this.tag.material.opacity = d < .9 ? 0 : clamp(1.2 - d / 22);
  }
  dispose() { this.tag.material.dispose(); }
}
