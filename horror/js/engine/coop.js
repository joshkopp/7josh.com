/* the ten that used to be for one. anybody can come along now, and getting caught isn't the end while there's somebody left to come and look for you.
   on your own (this.lone) nothing here changes: caught is caught */
import * as T from '../three.js';
import { MP, G, fx, I, A, clamp, damp, lerp, angDiff } from './mp.js';
import { V } from './voice.js';
import { padAs } from './input.js';

export class Coop extends MP {
  /* how many times somebody can be fetched back, how long they last, how long it takes, and how they look while they wait */
  lives = 2; lasts = 80; holdT = 2.4; heldAs = 'cower'; heldEye = .9; fetch = n => `Get ${n} up`;
  phrases = ['Over here', 'Wait for me', 'It\u2019s here', 'Come and get me'];
  join(net) { super.join(net); this.lone = this.N === 1; this.S.d = {}; }
  /* where everybody stands at the start. spread out a bit, everybody can work out everybody else's */
  line(x, z, yaw = 0, o = {}) { const w = o.gap ?? .75, l = this.mates; l.forEach((m, i) => { const k = i - (l.length - 1) / 2, px = o.at ? o.at[i % o.at.length] : [x + Math.cos(yaw) * k * w, z - Math.sin(yaw) * k * w]; m.x = px[0]; m.z = px[1]; m.y = o.y || 0; m.yaw = yaw + Math.PI; }); const m = this.P2; this.P?.at(m.x, m.z, yaw, m.y); return m; }
  /* everybody who can still be got */
  prey() { return this.mates.filter(m => this.can(m)); }
  can(m) { return !m.out && !m.gone && !this.S.d[m.i] && !(m.safe > 0); }
  busy(m) { return !!this.S.d[m.i]; }
  get free() { return !this.P2.out && !this.S.d[this.me]; }
  /* who something is after. it sticks with whoever it picked unless somebody else gets a lot closer */
  mark(h, f) { let b = null, bd = 1e9; for (const m of this.mates) { if (!this.can(m) || (f && !f(m))) continue; const d = (Math.hypot(m.x - h.x, m.z - h.z) + Math.abs(m.y - (h.y || 0)) * 2) * (m === h.mk ? .68 : 1); if (d < bd) { bd = d; b = m; } } h.mk = b; return b; }
  /* is anybody at all looking at it */
  eyes(h) { return this.prey().some(m => !this.blind?.(h, m) && Math.abs(h.y - m.y) < 3 && (this.looks(m, h.x, h.y + 1.3, h.z, h.range || 26) || this.looks(m, h.x, h.y + .5, h.z, h.range || 26))); }

  /* what everybody else needs to know about something that hunts: is it after somebody, who, and is it creeping */
  brief(n, s) { n.br = true; n.ex[0] = s.st === 'chase' ? 1 : s.st === 'patrol' || s.st === 'feint' || s.st === 'sneak' ? 0 : 2; n.ex[1] = s.prey?.i ?? -1; n.ex[2] = s.hush < 1 ? 1 : 0; n.an = s.pup.anim; }
  npcStep(n, dt) { if (n.br) n.hush = n.ex[2] ? .1 : 1; super.npcStep(n, dt); }
  /* how worried to be, going by what's in front of you */
  dreadOf(n) { const P = this.P, d = Math.hypot(P.x - n.x, P.z - n.z) + Math.abs(P.y - n.y) * 2, h = n.ex[0] === 1; return clamp((h ? .55 : n.ex[0] === 2 ? .15 : 0) + clamp(1 - d / (h ? 16 : 9)) * .75); }

  /* ---- getting caught ---- */
  /* o is what lose() takes, with by as a name in npcs (or nothing). */
  nab(m, o = {}) {
    if (!this.host || this.over || this.fin || !this.can(m)) return false; m.tale.got++; if (this.lone) { this.lose({ ...o, by: o.pup || this.npcs[o.by]?.pup }); return !!this.over; }
    const n = m.nd = (m.nd || 0) + 1, last = this.rules.once || n > this.lives, p = this.keepAt?.(m, o) || [m.x, m.z, m.y, m.yaw]; this.S.d[m.i] = { x: p[0], z: p[1], y: p[2] || 0, r: p[3] ?? m.yaw, t: this.lasts, g: last ? 1 : 0 }; const { pup, ...q } = o; this.ev('down', m.i, q, last ? 1 : 0); this.onDown?.(m, o); for (const h of this.hunters) if (h.prey === m) { h.prey = null; h.aware = 0; h.leave?.(9); } return true;
  }
  do_fetch(i, k) { const d = this.S.d[k], a = this.mates[i]; if (!d || d.g || !this.can(a) || Math.hypot(a.x - d.x, a.z - d.z) > 4.2) return; a.tale.saved++; this.back(k, i); }
  do_slip(i) { const d = this.S.d[i]; if (d && !d.g) this.back(i, i); }
  back(k, i) { delete this.S.d[k]; this.mates[k].safe = 4; this.ev('up', k, i); this.onUp?.(this.mates[k]); }
  ev_down(i, o, last) {
    const m = this.mates[i]; m.sos = !last; if (last) m.out = true; m.cutT = 1; if (!m.me) { this.at('shriek', m, { y: m.y + 1.5, v: .55, rate: 1.25, ref: 5 }); this.hud.toast(last ? `${m.name} isn\u2019t coming back` : `It\u2019s got ${m.name}`); return; }
    /* it still gets right in your face. then it puts you somewhere */
    const P = this.P, p = o.by && this.npcs[o.by]?.pup; A.sfx('sting', { v: .9, ui: true }); if (o.sound !== null) A.sfx(o.sound || 'shriek', { v: .65, ui: true }); G.shake = 1.5; fx.flash = .25; P.freeze = true; this.wr = 0; this.lt0 = P.lit; if (p) { this.hug = p; this.keep = { fps: p.fps, jaw: p.a.jaw, anim: p.anim }; } this.face({ ...o, by: p }); this.hd = { t: 0, last, o }; this.onHeld?.(o);
  }
  ev_up(k, i) { const m = this.mates[k]; m.sos = false; this.at('good', m, { v: .5, ref: 5 }); if (!m.me) { this.hud.toast(i === k ? `${m.name} got loose` : `${this.mates[i].me ? 'You\u2019ve' : this.mates[i].name + ' has'} got ${m.name} back`); return; } this.letgo(); padAs('light'); const P = this.P, a = this.mates[i]; P.tied = P.hidden = false; P.on = true; P.freeze = false; P.lit = this.lt0 ?? true; if (i !== k) { const d = Math.hypot(a.x - P.x, a.z - P.z) || 1; P.x += (a.x - P.x) / d * .5; P.z += (a.z - P.z) / d * .5; P.y = a.y; } this.hd = null; this.hud.meter('held', null); this.say(i === k ? 'You got loose.' : `${a.name} got you back.`, 2.4); this.onFreed?.(); }
  ev_lost(i) { const m = this.mates[i]; m.sos = false; m.out = true; if (m.me) { this.say('Nobody came.', 3); this.hud.meter('held', null); } else this.hud.toast(`Too late for ${m.name}`); this.sfx('groan', { v: .6, ui: true }); }
  letgo() { const p = this.hug, k = this.keep; this.hug = this.keep = null; if (!p || !k) return; p.fps = k.fps; p.a.jaw = k.jaw || 0; p.a.k = 0; p.snap = false; p.anim = k.anim; this.lunge = this.scareLight = null; fx.flash = 0; if (this.spareL) this.spareL.intensity = 0; }
  /* one for each friend, wherever they've been left */
  helpers(o = {}) { for (const m of this.mates) if (!m.me) m.hk = this.P.add({ x: 0, y: -99, z: 0, r: o.r || 2.4, wide: .6, pri: 2, hold: this.holdT, label: () => this.fetch(m.name), can: () => this.free && !!this.S.d[m.i] && !this.S.d[m.i].g, use: () => this.act('fetch', m.i) }); }

  /* ---- every frame ---- */
  tick(dt) { super.tick(dt); if (this.over || this.gone) return; const h = this.hd; if (h && h.t < 1.05) { this.lunge?.(dt); this.scareLight?.(dt); } }
  sync(dt) {
    for (const m of this.mates) { if (m.safe > 0) m.safe -= dt; if (m.cutT > 0) m.cutT -= dt; const d = this.S.d[m.i]; if (m.me) continue; m.an = d ? this.heldAs : null; m.nolight = !!d; if (m.torch) m.torch.visible = !d; m.hide = m.hidden && !d; if (d) { m.sp = 0; m.x = d.x; m.z = d.z; m.y = d.y; m.yaw = d.r; m.cr = 0; if (m.hk) { const q = this.hook?.(m, d); [m.hk.x, m.hk.y, m.hk.z] = q || [d.x, d.y + .9, d.z]; } } }
    super.sync(dt); if (this.host && !this.over && !this.lone) this.keepTime(dt); this.held(dt);
  }
  keepTime(dt) {
    this.kt = (this.kt || 0) + dt; if (this.kt < 1) return; this.kt -= 1; const l = this.mates.filter(m => !m.gone); for (const m of l) { const d = this.S.d[m.i]; if (!d || d.g) continue; d.t = Math.max(0, d.t - 1); if (!d.t) { d.g = 1; m.out = true; this.ev('lost', m.i); } } if (l.every(m => m.out || this.S.d[m.i])) { this.dn = (this.dn || 0) + 1; if (this.dn > 2) this.finish(false, { sound: null, ...this.allGone?.() }); } else this.dn = 0;
  }
  /* what it's like for whoever got caught */
  held(dt) {
    const d = this.S.d[this.me], P = this.P, h = this.hd; if (!P) return; if (this.P2.out && (!h || h.t > 2.2)) { this.letgo(); if (h) { this.hd = null; P.lift = 0; this.onLost?.(); } P.on = false; P.freeze = false; P.tied = true; P.lit = false; this.noPrompt = true; this.spectate(dt); return; } if (!h) return; h.t += dt; if (h.t < 1.05) return; if (this.hug) { this.letgo(); fx.fade = 1; }
    fx.fade = damp(fx.fade, 0, 1.7, dt); fx.flash = 0; if (!d) return; P.freeze = false; P.on = false; P.tied = true; P.lit = false; P.hidden = true; if (!h.put) { h.put = true; P.yaw = d.r + Math.PI; P.pitch = 0; P.cr = 0; } P.x = d.x; P.z = d.z; P.y = d.y; if (this.heldView) this.heldView(dt, d, h); else P.lift = damp(P.lift, this.heldEye - P.eye, 6, dt);
    this.noPrompt = true; if (d.g) { this.hud.prompt(null); return; } this.hud.meter('held', d.t / this.lasts, { label: 'Hold on', low: .3 }); /* you can work yourself loose, but it's slow and it isn't quiet */
    const T0 = 24 + (this.P2.tale.got || this.tn || 0) * 9; if (I.use) { this.wr += dt; if ((this.wn = (this.wn || 0) - dt) < 0) { this.wn = 2.4; this.sfx('rope', { v: .5 }); P.noise = Math.max(P.noise, .6); } } this.hud.prompt({ label: 'Struggle', hold: 1, prog: this.wr / T0 }); if (this.wr >= T0) { this.wr = 0; this.act('slip'); }
  }
  ev_end(...a) { this.letgo(); if (this.P) this.P.lift = 0; super.ev_end(...a); }

  /* ---- leaving ---- */
  /* nobody goes until everybody who can walk is there, or somebody loses patience. returns who made it, once */
  muster(dt, inside, wait = 24) {
    const up = this.prey(), inn = up.filter(inside), rest = this.mates.filter(m => !m.gone && !m.out && !inn.includes(m)); if (!inn.length) { this.mu = null; if (this.S.mu) this.S.mu = 0; return null; } if (!rest.length) return inn; this.mu = (this.mu ?? wait) - dt; const v = Math.max(1, Math.ceil(this.mu)); if (this.S.mu !== v) this.S.mu = v; return this.mu <= 0 ? inn : null;
  }
  /* a line for the corner of the screen while that's going on */
  waitLine() { const s = this.S.mu; if (!s) return null; const l = this.mates.filter(m => !m.gone && !m.out && this.S.d[m.i]); return l.length ? `${l.map(m => m.name).join(' and ')} ${l.length > 1 ? 'are' : 'is'} still in there. Leaving in ${s}` : `Waiting for everybody. Leaving in ${s}`; }
}
export * from './mp.js';
