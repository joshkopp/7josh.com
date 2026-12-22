/* the few words and marks that sit on top of a game */
import { G, clamp } from './core.js';
import { I, keyName } from './input.js';
import { ui as beep } from './audio.js';
const mk = (c, p, tag = 'div') => { const e = document.createElement(tag); if (c) e.className = c; p?.append(e); return e; };
export class Hud {
  constructor(root) {
    this.root = root; this.el = mk('hud', root); this.el.innerHTML = '<i class="dot"></i><div class="act" hidden><b></b><span></span><s><u></u></s></div><p class="goal"></p><p class="say"></p><p class="hint"></p><div class="mets"></div><div class="extra"></div>'; const q = s => this.el.querySelector(s); this.dot = q('.dot'); this.act = q('.act'); this.actB = q('.act b'); this.actS = q('.act span'); this.actU = q('.act u'); this.g = q('.goal'); this.s = q('.say'); this.h = q('.hint'); this.mets = q('.mets'); this.extra = q('.extra'); this.m = {}; this.st = 0; this.ht = 0; this.q = [];
  }
  goal(t) { if (this.gt === t) return; this.gt = t; this.g.classList.remove('in'); void this.g.offsetWidth; this.g.textContent = t || ''; if (t) this.g.classList.add('in'); }
  say(t, sec, who) { this.s.innerHTML = ''; if (who) { const b = document.createElement('b'); b.textContent = who; this.s.append(b); } this.s.append(t); this.s.classList.toggle('on', !!t); this.st = sec ?? Math.max(2.4, t.length * .062); }
  hint(t, sec = 6) { this.h.textContent = t; this.h.classList.toggle('on', !!t); this.ht = sec; }
  prompt(p) { const has = !!p; if (this.act.hidden === has) this.act.hidden = !has; this.dot.classList.toggle('hot', has); if (!has) { this.lt = null; return; } const l = typeof p.label === 'function' ? p.label() : p.label, k = keyName('use'); if (l !== this.lt || k !== this.lk) { this.lt = l; this.lk = k; this.actS.textContent = l; this.actB.textContent = k; this.actB.hidden = !k; } const h = p.hold ? clamp(p.prog) : 0; if (h !== this.hh) { this.hh = h; this.actU.style.transform = `scaleX(${h})`; this.act.classList.toggle('hold', !!p.hold && h > 0); } }
  meter(id, v, o = {}) { let m = this.m[id]; if (v == null) { m?.e.remove(); delete this.m[id]; return; } if (!m) { const e = mk('met ' + (o.cls || ''), this.mets); e.innerHTML = `${o.label ? `<span>${o.label}</span>` : ''}<s><u></u></s>`; m = this.m[id] = { e, u: e.querySelector('u') }; if (o.color) e.style.setProperty('--mc', o.color); } v = clamp(v); if (Math.abs(v - (m.v ?? -1)) > .004) { m.v = v; m.u.style.transform = `scaleX(${v})`; m.e.classList.toggle('low', v < (o.low ?? .25)); } }
  add(cls, html = '') { const e = mk(cls, this.extra); e.innerHTML = html; return e; }
  toast(t) { const e = mk('toast', this.el, 'p'); e.textContent = t; setTimeout(() => e.classList.add('out'), 2300); setTimeout(() => e.remove(), 2900); }
  reticle(on) { this.dot.hidden = !on; }
  /* a sheet of paper you can pick up and read */
  paper(html, o = {}) { this.closePaper(); const e = this.pp = mk('paper ' + (o.cls || ''), this.root); e.innerHTML = `<div class="sheet">${html}</div><button class="putdown">${o.close || 'Put it down'}</button>`; beep('paper', .5); const c = () => { this.closePaper(); o.onClose?.(); }; e.querySelector('.putdown').addEventListener('click', c); e.addEventListener('pointerdown', x => { if (x.target === e) c(); }); this.pc = c; return e; }
  closePaper() { if (this.pp) { this.pp.remove(); this.pp = null; this.pc = null; } }
  tick(dt) { if (this.st > 0 && (this.st -= dt) <= 0) this.s.classList.remove('on'); if (this.ht > 0 && (this.ht -= dt) <= 0) this.h.classList.remove('on'); if (this.pp && (I.hit.has('use') || I.hit.has('Space') || I.hit.has('Escape'))) { I.hit.delete('use'); I.used = false; this.pc(); } }
  clear() { this.el.remove(); this.closePaper(); }
}
export { mk };
