/* the few words and marks that sit on top of a game */
import { Vector3 } from '../three.js';
import { G, clamp } from './core.js';
import { I, keyName, bigPad } from './input.js';
import { ui as beep } from './audio.js';
import { curse } from './run.js';
const PV = new Vector3(), mk = (c, p, tag = 'div') => { const e = document.createElement(tag); if (c) e.className = c; p?.append(e); return e; };
export class Hud {
  constructor(root) {
    this.root = root; this.el = mk('hud', root); this.el.innerHTML = '<i class="dot"></i><i class="ring" hidden></i><div class="act" hidden><b></b><span></span><s><u></u></s></div><p class="goal"></p><p class="say"></p><p class="hint"></p><div class="mets"></div><div class="extra"></div>'; const q = s => this.el.querySelector(s); this.dot = q('.dot'); this.ring = q('.ring'); this.act = q('.act'); this.actB = q('.act b'); this.actS = q('.act span'); this.actU = q('.act u'); this.g = q('.goal'); this.s = q('.say'); this.h = q('.hint'); this.mets = q('.mets'); this.extra = q('.extra'); this.m = {}; this.st = 0; this.ht = 0; this.q = [];
  }
  goal(t) { if (curse('quiet') && !this.must) t = ''; if (this.gt === t) return; this.gt = t; this.g.classList.remove('in'); void this.g.offsetWidth; this.g.textContent = t || ''; if (t) this.g.classList.add('in'); }
  say(t, sec, who) { this.s.innerHTML = ''; if (who) { const b = document.createElement('b'); b.textContent = who; this.s.append(b); } mk('', this.s, 'span').textContent = t; this.s.classList.toggle('on', !!t); if (G.phone) this.sh = this.s.offsetHeight; this.st = sec ?? Math.max(2.4, t.length * .062); }
  hint(t, sec = 6) { if (curse('quiet')) t = ''; this.h.innerHTML = ''; mk('', this.h, 'span').textContent = t; this.h.classList.toggle('on', !!t); this.ht = sec; }
  prompt(p) {
    const has = !!p, tch = I.last === 'touch'; if (this.act.hidden === has) this.act.hidden = !has; this.dot.classList.toggle('hot', has && !tch); if (tch) bigPad(has, has && p.hold ? clamp(p.prog) : 0); if (!has) { this.lt = I.lab = null; this.ring.hidden = true; return; }
    const l = typeof p.label === 'function' ? p.label() : p.label, k = keyName('use'); if (l !== this.lt || k !== this.lk) { this.lt = l; this.lk = k; this.actS.textContent = l; this.actB.textContent = k; this.actB.hidden = !k; this.aw = 0; } const h = p.hold ? clamp(p.prog) : 0; if (h !== this.hh) { this.hh = h; this.actU.style.transform = `scaleX(${h})`; this.act.classList.toggle('hold', !!p.hold && h > 0); this.ring.style.setProperty('--u', h.toFixed(3)); }
    if (tch !== this.pinned) { this.pinned = tch; this.act.classList.toggle('pin', tch); this.act.style.transform = ''; this.aw = 0; } if (tch) this.pin(p); else { this.ring.hidden = true; I.lab = null; }
  }
  /* on glass the words sit on the thing they're about, and stay out from under your thumbs and off the talking */
  pin(p) {
    const W = innerWidth, H = innerHeight, tall = H > W, [t, r, b, l] = I.edge, k = I.size || 1, on = p.obj || p.x != null; let X = W / 2, Y = H / 2 + 6, far = !on; if (on) { if (p.obj) PV.setFromMatrixPosition(p.obj.matrixWorld); else PV.set(p.x, p.y, p.z); PV.project(G.cam); far = PV.z > 1; if (!far) { X = (PV.x + 1) / 2 * W; Y = (1 - PV.y) / 2 * H; } }
    if (!this.aw || this.aW !== W) { this.aW = W; this.aw = this.act.offsetWidth; this.ah = this.act.offsetHeight; } const talk = G.phone && this.s.classList.contains('on') ? this.sh || 0 : 0, w = this.aw / 2 + 10, top = t + (tall ? 96 : 50), bot = H - b - this.ah - (G.phone ? tall ? talk ? 196 * k + talk : 222 * k : talk ? talk + 16 : 52 : 60); let y = Y + 28; if (y > bot) y = Math.min(bot, on ? Y - 28 - this.ah : bot); y = Math.max(y, top);
    const low = !tall && y > H - b - 176 * k, L = l + w + (low ? (I.lefty ? 164 : 150) * k : 0), R = W - r - w - (low ? (I.lefty ? 150 : 164) * k : 0), x = clamp(X, Math.min(L, W / 2), Math.max(R, W / 2)); this.act.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`; this.ring.hidden = far || X < 0 || X > W || Y < 0 || Y > H; if (!this.ring.hidden) this.ring.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; if (this.nb !== this.ring.hidden) { this.nb = this.ring.hidden; this.act.classList.toggle('bar', this.nb); } const q = this.aw / 2 + 14; I.lab = [x - q, y - 12, x + q, y + this.ah + 14];
  }
  /* behind a desk covered in things, a dot on each one a finger could use */
  dots(l, pick) {
    const D = this.dz ||= []; let n = 0; for (const i of l) { if (i === pick || n > 15) continue; if (i.obj) PV.setFromMatrixPosition(i.obj.matrixWorld); else PV.set(i.x, i.y, i.z); PV.project(G.cam); if (PV.z > 1 || Math.abs(PV.x) > .98 || Math.abs(PV.y) > .96) continue; const e = D[n++] ||= mk('dz', this.extra, 'i'); e.hidden = false; e.style.transform = `translate(${((PV.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - PV.y) / 2 * innerHeight).toFixed(1)}px)`; } for (; n < D.length; n++) D[n].hidden = true;
  }
  meter(id, v, o = {}) { let m = this.m[id]; if (v == null) { m?.e.remove(); delete this.m[id]; return; } if (!m) { const e = mk('met ' + (o.cls || ''), this.mets); e.innerHTML = `${o.label ? `<span>${o.label}</span>` : ''}<s><u></u></s>`; m = this.m[id] = { e, u: e.querySelector('u') }; if (o.color) e.style.setProperty('--mc', o.color); } v = clamp(v); if (Math.abs(v - (m.v ?? -1)) > .004) { m.v = v; m.u.style.transform = `scaleX(${v})`; m.e.classList.toggle('low', v < (o.low ?? .25)); } }
  add(cls, html = '') { const e = mk(cls, this.extra); e.innerHTML = html; return e; }
  /* newest at the bottom, three at most, never on top of each other */
  toast(t) { const b = this.tb ||= mk('toasts', this.el); while (b.children.length > 2) b.firstChild.remove(); const e = mk('toast', b, 'p'); e.textContent = t; setTimeout(() => e.classList.add('out'), 2300); setTimeout(() => e.remove(), 2900); }
  /* the card at the start of a night */
  title(n, t, line) { const e = mk('night', this.el); for (const [tag, v] of [['b', n], ['h2', t], ['p', line]]) if (v) { const c = document.createElement(tag); c.textContent = v; e.append(c); } setTimeout(() => e.classList.add('out'), 5200); setTimeout(() => e.remove(), 6200); this.el.classList.add('titled'); setTimeout(() => this.el.classList.remove('titled'), 5600); }
  /* how many loose matches you've got on you */
  found(n, why) { if (!this.fe) this.fe = mk('found', this.el); this.fe.innerHTML = '<i></i>'.repeat(Math.min(n, 12)); const p = mk('', this.fe, 'span'); p.textContent = why || ''; this.fe.classList.remove('new'); void this.fe.offsetWidth; this.fe.classList.add('new'); }
  neck(a, k) { if (!this.nk) this.nk = mk('neck', this.root); this.nkv = (this.nkv || 0) + (k - (this.nkv || 0)) * .08; this.nk.style.opacity = this.nkv.toFixed(3); this.nk.style.transform = `rotate(${(-a).toFixed(3)}rad)`; }
  reticle(on) { this.dot.hidden = !on; }
  /* a sheet of paper you can pick up and read */
  paper(html, o = {}) { this.closePaper(); const e = this.pp = mk('paper ' + (o.cls || ''), this.root); e.innerHTML = `<div class="sheet">${html}</div><button class="putdown">${o.close || 'Put it down'}</button>`; beep('paper', .5); const c = () => { this.closePaper(); o.onClose?.(); }; e.querySelector('.putdown').addEventListener('click', c); e.addEventListener('pointerdown', x => { if (x.target === e) c(); }); this.pc = c; return e; }
  closePaper() { if (this.pp) { this.pp.remove(); this.pp = null; this.pc = null; } }
  tick(dt) { if (this.st > 0 && (this.st -= dt) <= 0) this.s.classList.remove('on'); if (this.ht > 0 && !this.el.classList.contains('titled') && (this.ht -= dt) <= 0) this.h.classList.remove('on'); if (this.pp && (I.hit.has('use') || I.hit.has('Space') || I.hit.has('Escape'))) { I.hit.delete('use'); I.used = false; this.pc(); } }
  clear() { this.nk?.remove(); this.el.remove(); this.closePaper(); }
}
export { mk };
