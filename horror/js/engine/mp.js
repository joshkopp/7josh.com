/* what the ten shared games have in common: seats, avatars, one source of truth, bots, chat */
import * as T from '../three.js';
import { Game, G, U, fx, I, A, clamp, damp, lerp, mulberry } from './game.js';
import { makePerson, Puppet, SKIN } from './people.js';
import { canvasTex, flat } from './mats.js';
import { diff, patch, copy, Smooth, Session } from './net.js';
import { Walker } from './nav.js';
import { angDiff } from './core.js';
import { S as Mat } from './kit.js';
import { loose } from './build.js';

export const TINT = ['#d9482f', '#3b86bd', '#e2b02e', '#4f9f63', '#9264c4', '#e08334', '#d5749c', '#59b3a9'];
export const BOTS = ['Mabel', 'Otis', 'June', 'Walt', 'Dot', 'Gus', 'Ida', 'Hank'];
/* seat colour is on the clothes, so you can tell who's who in the dark */
const LOOK = [
  { h: 1.7, skin: SKIN[2], hair: { style: 'short', color: '#2c1c12' }, top: { type: 'hoodie' }, bottom: { type: 'trousers', color: '#2a3040' }, shoes: '#d8d4c8' }, { h: 1.66, fem: 1, skin: SKIN[0], hair: { style: 'bob', color: '#8d2f16' }, top: { type: 'jumper' }, bottom: { type: 'trousers', color: '#3a3230' }, shoes: '#2a1a12', glasses: 1 },
  { h: 1.79, skin: SKIN[5], hair: { style: 'afro', color: '#17110d' }, top: { type: 'shirt' }, bottom: { type: 'trousers', color: '#4a4436' }, shoes: '#1a1614' }, { h: 1.63, fem: 1, skin: SKIN[3], hair: { style: 'long', color: '#17110d' }, top: { type: 'hoodie' }, bottom: { type: 'skirt', color: '#26283a' }, tights: '#1c1a20', shoes: '#4a1a1a' },
  { h: 1.84, build: .3, skin: SKIN[1], hair: { style: 'short', color: '#b98a4a' }, beard: 1, top: { type: 'jumper' }, bottom: { type: 'trousers', color: '#30302c' }, shoes: '#3a2418' }, { h: 1.68, fem: 1, skin: SKIN[4], hair: { style: 'bun', color: '#1c120c' }, top: { type: 'jumper' }, bottom: { type: 'trousers', color: '#1e2a34' }, shoes: '#c8c0b0' },
  { h: 1.74, skin: SKIN[6], hair: { style: 'long', color: '#4a2f1b' }, top: { type: 'tee' }, bottom: { type: 'trousers', color: '#37302a' }, shoes: '#20242a' }, { h: 1.6, fem: 1, skin: SKIN[7], hair: { style: 'short', color: '#17110d' }, top: { type: 'hoodie' }, bottom: { type: 'shorts', color: '#2a2c38' }, tights: '#2a2c38', shoes: '#d0c8b8' }
];
export const crew = (i, o = {}) => { const l = LOOK[i % 8]; return { ...l, ...o, top: { ...l.top, color: TINT[i % 8], ...o.top } }; };
const r3 = v => Math.round(v * 1000) / 1000;

export class MP extends Game {
  /* called before build, so building can depend on who's here */
  join(net) {
    this.net = net; this.me = net.me; this.host = net.host; this.solo = net.solo; this.seed = net.seed; this.r = mulberry(net.seed); this.S = {}; this.npcs = {}; this.sent = 0; this.st = 0; this.bots = []; this.mates = net.seats.map((s, i) => ({ i, name: s.name, bot: !!s.bot, me: i === net.me, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, sp: 0, cr: 0, lit: true, fl: 0, ex: [], buf: new Smooth([3]), out: false })); this.N = this.mates.length; const R = net.room; if (!R) return;
    R.on.act = (d, id) => { const s = net.seatOf(id); if (s >= 0 && !this.gone) this['do_' + d[0]]?.(s, ...d.slice(1)); }; R.on.ev = d => { this['ev_' + d[0]]?.(...d.slice(1)); }; R.on.st = p => { patch(this.S, p); this.onState?.(p); }; R.on.pos = (d, id) => { const m = this.mates[net.seatOf(id)]; if (m) m.buf.push(d[0], d[1]); }; R.on.snap = d => { for (const k in d.m) this.mates[k]?.buf.push(d.t, d.m[k]); for (const k in d.n) { const n = this.npcs[k]; n?.buf.push(d.t, d.n[k]); } };
    R.on.say = (d, id) => { if (this.host) { const s = net.seatOf(id); R.all('say', [s, d]); this.heard(s, d); } else this.heard(d[0], d[1]); }; /* somebody left. a bot takes the chair if the game has one to spare */ R.on.left = id => { const s = net.seatOf(id); if (s < 0) return; const m = this.mates[s], b = !this.over && !m.gone && !m.out && !!this.takeSeat?.(m); if (b) m.bot = true; this.ev('left', s, b); this.onLeft?.(s); }; R.on.bad = why => this.hostGone(why);
  }
  get P2() { return this.mates[this.me]; }
  /* ask the host for something / tell everyone something */
  act(n, ...a) { if (this.host) this['do_' + n]?.(this.me, ...a); else this.net.room.up('act', [n, ...a]); }
  ev(n, ...a) { if (!this.host) return; this.net.room?.all('ev', [n, ...a]); this['ev_' + n]?.(...a); }
  ev_left(s, bot) { const m = this.mates[s]; if (!m || m.gone) return; if (bot) { m.bot = true; this.hud.toast(`${m.name} left. A bot has their seat`); return; } m.gone = m.out = true; if (m.pup) m.pup.g.visible = false; this.hud.toast(m.name + ' left'); this.onGone?.(s); }
  hostGone(why) { const L = this.sh.state === 'loading'; this.sh.lost?.(why); if (L || this.over || this.gone) return; this.over = 'lose'; this.P && (this.P.freeze = true); this.hud.say('The connection to the host dropped.', 4); this.sh.after(1800, () => this.sh.end(false, { time: this.time, text: 'The host left, so the room closed.', plain: true })); }
  /* finish for everyone. won: true, false or a list of seats */
  finish(won, o = {}) { if (!this.host || this.fin) return; this.fin = true; this.ev('end', won, o); }
  ev_end(won, o) { if (this.over) return; const w = Array.isArray(won) ? won.includes(this.me) : !!won, t = Array.isArray(o.text) ? o.text[w ? 0 : 1] : o.text, rows = o.rows, x = o.more || {}; if (w) this.win({ text: t, rows, score: o.score?.[this.me], ...x }); else this.lose({ text: t, rows, score: o.score?.[this.me], tip: o.tip, ...x, by: o.by && !this.P2?.out ? this.npcs[o.by]?.pup : null, sound: o.by ? undefined : null, ...o.scare }); }

  /* ---- other people ---- */
  avatars(o = {}) {
    const spec = o.spec || crew; for (const m of this.mates) { if (m.me && !o.self) continue; const p = m.pup = this.cast(spec(m.i, m), { fps: 12, ...(o.pup || {}) }); p.a.ease = 13; m.an = null; if (o.torch !== false) { const l = m.lens = new T.Mesh(new T.CircleGeometry(.026, 14).translate(0, 0, .1), flat('#000', { emit: '#fff0d0', emitK: 9, grime: 0 })), h = new T.Group(); h.add(loose(l => { l.cyl(Mat.iron(), 0, 0, -.06, .019, .13, 10, { rx: Math.PI / 2 }); l.cyl(Mat.iron(), 0, 0, .05, .028, .05, 12, { rx: Math.PI / 2 }); }), l); m.torch = h; p.hold(h, 'R', [0, -.09, .03], [1.35, 0, 0]); } if (o.tag !== false) this.tag(m); m.anchor = new T.Object3D(); m.anchor.position.y = 1.1; p.g.add(m.anchor); }
    if (o.torch !== false) this.ml = [0, 1].map(() => { const l = new T.SpotLight('#ffe9c8', 0, 16, .5, .8, 1.5); G.scene.add(l, l.target); return l; });
  }
  tag(m) { const t = canvasTex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '700 38px Truculenta'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,5,8,.85)'; g.strokeText(m.name, w / 2, h / 2 + 2); g.fillStyle = TINT[m.i % 8]; g.fillText(m.name, w / 2, h / 2 + 2); }); const s = m.tag = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(.86, .215, 1); s.renderOrder = 8; G.scene.add(s); return s; }
  avatarTick(m, dt) {
    const p = m.pup; if (!p) return; const v = !m.gone && !m.hide; p.g.visible = v; if (m.tag) m.tag.visible = v && !m.notag; if (!v) return; p.pos(m.x, m.z, m.y, m.yaw); p.sp = m.sp; p.a.crouch = m.cr; p.anim = m.an || 'idle'; p.look = null; p.a.ex = 0; p.over = m.an || !m.torch ? null : (s, k) => { if (m.lit) k.arm(0, .55 + m.pitch * .7, .05, 1.0); s.set('head', -m.pitch * .55, 0, 0); };
    if (m.sp > .3 && !m.an) { m.stp = (m.stp || 0) + m.sp * dt; const run = m.sp > 3; if (m.stp > (run ? 1.45 : .92)) { m.stp = 0; this.at('step_' + (this.surfAt?.(m) || this.L?.surf || 'tile'), { x: m.x, y: m.y, z: m.z }, { v: run ? .5 : m.cr > .5 ? .05 : .22, ref: 1.6 }); } }
    if (m.lens) m.lens.visible = m.lit; if (m.tag) { const c = G.cam.position, d = Math.hypot(m.x - c.x, m.z - c.z), h = m.y + (m.tagY ?? (m.pup.h + .2 - m.cr * .5)); m.tag.position.set(m.x, h, m.z); const k = clamp(d / 5, .6, 2.4); m.tag.scale.set(.86 * k, .215 * k, 1); m.tag.material.depthTest = !m.sos; m.tag.material.opacity = d < .9 ? 0 : clamp(1.2 - d / (m.sos ? 60 : 22)); }
  }
  /* the two nearest torches get to be real lights */
  mateLights() { if (!this.ml) return; const c = G.cam.position, l = this.mates.filter(m => m.pup && !m.gone && m.lit && m.pup.g.visible && !m.nolight).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z)); this.ml.forEach((s, i) => { const m = l[i]; if (!m) { s.intensity = 0; return; } const fx1 = Math.sin(m.yaw), fz = Math.cos(m.yaw), y = m.y + 1.15 - m.cr * .4; s.position.set(m.x + fx1 * .35, y, m.z + fz * .35); s.target.position.set(m.x + fx1 * 4, y + Math.tan(clamp(m.pitch, -1, 1)) * 4, m.z + fz * 4); s.intensity = this.mateK ?? 22; }); }

  /* ---- keeping everyone in step ---- */
  npc(id, pup, ctl) { return this.npcs[id] = { id, pup, ctl, buf: new Smooth([3]), x: 0, y: 0, z: 0, yaw: 0, sp: 0, an: null, ex: [] }; }
  pack(m) { return [r3(m.x), r3(m.y), r3(m.z), r3(m.yaw), r3(m.pitch), (m.lit ? 1 : 0) | (m.cr > .5 ? 2 : 0) | (m.fl << 2), ...m.ex.map(v => typeof v === 'number' ? r3(v) : v)]; }
  unpack(m, v, dt) { const ox = m.x, oz = m.z; m.x = v[0]; m.y = v[1]; m.z = v[2]; m.yaw = v[3]; m.pitch = v[4]; m.lit = !!(v[5] & 1); m.cr = damp(m.cr, v[5] & 2 ? 1 : 0, 9, dt); m.fl = v[5] >> 2; for (let i = 6; i < v.length; i++) m.ex[i - 6] = v[i]; const s = Math.hypot(m.x - ox, m.z - oz) / Math.max(dt, .001); m.sp = damp(m.sp, s > 14 ? 0 : s, 9, dt); m.noise = m.sp > 3 ? 1 : m.cr > .5 ? .08 : m.sp > .5 ? .34 : 0; }
  mine() { const m = this.P2, P = this.P; if (!m || !P) return; m.x = P.x; m.y = P.y; m.z = P.z; m.yaw = P.yaw + Math.PI; m.pitch = P.pitch; m.lit = P.light ? P.lit : false; m.cr = P.cr; m.sp = P.speed; m.noise = P.noise; }
  tick(dt) {
    if (this.net && !this.gone) { for (const m of this.mates) { if (m.me || (m.bot && this.host)) continue; const v = m.buf.get(dt); if (v) this.unpack(m, v, dt); } if (!this.host) for (const k in this.npcs) { const n = this.npcs[k], v = n.buf.get(dt); if (v) { n.x = v[0]; n.y = v[1]; n.z = v[2]; n.yaw = v[3]; n.sp = v[4]; n.an = v[5] || null; n.ex = v.slice(6); } } }
    super.tick(dt);
  }
  /* games call this from update, after moving things */
  sync(dt) {
    this.mine(); if (this.host && !this.over) { for (const b of this.bots) { const m = b.m; if (m.out && !b.ghosty) { m.sp = 0; continue; } this.botTick?.(b, m, dt); b.tick(dt); m.x = b.x; m.y = b.y; m.z = b.z; m.yaw = b.yaw; m.sp = b.sp; } this.hostTick?.(dt); for (const k in this.npcs) { const n = this.npcs[k], c = n.ctl; if (c) { n.x = c.x; n.y = c.y; n.z = c.z; n.yaw = c.yaw; n.sp = c.sp; } } }
    for (const m of this.mates) if (!m.me || m.selfie) this.avatarTick(m, dt); this.mateLights(); for (const k in this.npcs) { const n = this.npcs[k]; if (n.pup && !this.over) { n.pup.pos(n.x, n.z, n.y, n.yaw); n.pup.sp = n.sp; if (n.an) n.pup.anim = n.an; } } const R = this.net.room; if (!R || this.over) return; this.sent += dt; this.st += dt; const direct = R.direct;
    if (this.sent > (direct ? .055 : .16)) { this.sent = 0; if (this.host) { const s = { t: r3(G.t), m: {}, n: {} }; for (const m of this.mates) if (!m.gone) s.m[m.i] = this.pack(m); for (const k in this.npcs) { const n = this.npcs[k]; s.n[k] = [r3(n.x), r3(n.y), r3(n.z), r3(n.yaw), r3(n.sp), n.an || 0, ...n.ex.map(v => typeof v === 'number' ? r3(v) : v)]; } R.fastAll('snap', s); } else R.fastUp('pos', [r3(G.t), this.pack(this.P2)]); }
    if (this.host && this.st > .07) { this.st = 0; this.S0 ||= {}; const d = diff(this.S0, this.S); if (d) { patch(this.S0, copy(d)); R.all('st', d); } }
  }
  /* call at the end of build, once S holds the opening position */
  ready() { this.S0 = copy(this.S); }
  bot(m, nav, o = {}) { const b = new Walker(this.L, nav, { max: 2.2, ...o }); b.m = m; b.x = m.x; b.y = m.y; b.z = m.z; b.yaw = m.yaw; this.bots.push(b); return b; }
  /* somewhere to run to that doesn't go past the thing you're running from */
  flee(b, n, far = 14, v = 3.2) { let best = null, bs = -1e9; for (let i = 0; i < 12; i++) { const q = this.nav.random((x, z) => Math.hypot(x - b.x, z - b.z) < far && Math.hypot(x - n.x, z - n.z) > 4); if (!q) continue; const p = this.nav.path(b.x, b.z, b.y, q[0], q[1], q[2] || 0, { partial: false, keys: b.keys }); if (!p) continue; let mn = 9, L = 0; for (let k = 1; k < p.length && L < 10; k++) { L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); mn = Math.min(mn, Math.hypot(p[k][0] - n.x, p[k][1] - n.z) - L / 4.1 * v); } const s = mn + Math.min(9, Math.hypot(q[0] - n.x, q[1] - n.z)) * .25; if (s > bs) { bs = s; best = q; } } return best; }
  /* guests don't run the monsters, so go by what they can be shown */
  danger() { let b = null, d = 15; const P = this.P; for (const k in this.npcs) { const n = this.npcs[k]; if (!n.pup || !n.pup.g.visible) continue; const q = Math.hypot(n.x - P.x, n.z - P.z) + Math.abs(n.y - (P.y || 0)) * 2; if (q < d) { d = q; b = n; } } return b && { x: b.x, z: b.z, k: 1 - d / 15 }; }
  alive() { return this.mates.filter(m => !m.out && !m.gone); }
  nearest(x, z, f = () => true) { let b = null, d = 1e9; for (const m of this.mates) { if (m.gone || !f(m)) continue; const q = Math.hypot(m.x - x, m.z - z); if (q < d) { d = q; b = m; } } return b && { m: b, d }; }
  /* watch whoever's left */
  spectate(dt) { const l = this.alive().filter(m => !m.me); if (!l.length) return false; if (I.used || this.spi == null) { this.spi = ((this.spi ?? -1) + 1) % l.length; I.used = false; } const m = l[this.spi % l.length], c = G.cam; this.oy = (this.oy ?? m.yaw + Math.PI) + I.lx; this.op = clamp((this.op ?? -.25) + I.ly, -1.1, .3); const bx = Math.sin(this.oy), bz = Math.cos(this.oy); let d = 2.6; while (d > .5 && this.L && !this.L.clear(m.x, m.y + 1.5, m.z, m.x + bx * d, m.y + 1.6 - Math.sin(this.op) * d, m.z + bz * d)) d -= .3; c.position.set(damp(c.position.x, m.x + bx * d, 9, dt), damp(c.position.y, m.y + 1.55 - Math.sin(this.op) * d, 9, dt), damp(c.position.z, m.z + bz * d, 9, dt)); c.rotation.set(this.op, this.oy, 0, 'YXZ'); this.hud.prompt({ label: 'Watching ' + m.name }); return m; }

  /* ---- talking ---- */
  heard(s, t) { const m = this.mates[s]; if (!m) return; const p = this.chatEl ||= this.hud.add('chat'), e = document.createElement('p'), b = document.createElement('b'); b.textContent = m.name; b.style.color = TINT[s % 8]; e.append(b, String(t).slice(0, 90)); p.append(e); while (p.children.length > 5) p.firstChild.remove(); setTimeout(() => e.classList.add('out'), 7000); setTimeout(() => e.remove(), 7700); A.ui('stamp', .25, 1.5); this.onChat?.(s, t); }
  talk(t) { t = String(t || '').trim().slice(0, 90); if (!t) return; const R = this.net.room; if (this.host) { R?.all('say', [this.me, t]); this.heard(this.me, t); } else R.up('say', t); }
  chatBox() { if (this.box || this.solo) return; const f = this.box = document.createElement('form'); f.className = 'chatbox'; f.innerHTML = `<div>${(this.phrases || ['Over here', 'Wait', 'Run', 'Help']).map(p => `<button type="button">${p}</button>`).join('')}</div><input maxlength="90" enterkeyhint="send" autocomplete="off" placeholder="Say something">`; const inp = f.querySelector('input'), end = () => { f.remove(); this.box = null; this.regrab?.(); }; f.addEventListener('submit', e => { e.preventDefault(); this.talk(inp.value); end(); }); f.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { this.talk(b.textContent); end(); })); inp.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); end(); } }); this.hud.el.append(f); I.keys.clear(); inp.focus(); setTimeout(() => inp.focus(), 30); }
  late(dt) { if (!this.solo && I.hit.has('chat')) this.chatBox(); if (!this.solo && !this.chb) { const b = this.chb = document.createElement('button'); b.className = 'chatbtn'; b.setAttribute('aria-label', 'Chat'); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11h-9l-4 4v-4H4z"/></svg>'; b.addEventListener('click', () => this.chatBox()); this.hud.el.append(b); } }
  dispose() { const R = this.net?.room; if (R) for (const k of ['act', 'ev', 'st', 'pos', 'snap', 'say']) delete R.on[k]; super.dispose(); }
}
export { G, U, fx, I, A, T, clamp, damp, lerp, mulberry, angDiff, Walker, Puppet, makePerson };
