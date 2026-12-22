/* the few words and marks that sit on top of a game */
import { G, clamp } from './core.js';
import { I, keyName } from './input.js';
import { ui as beep } from './audio.js';
import { curse } from './run.js';
const mk = (c, p, tag = 'div') => { const e = document.createElement(tag); if (c) e.className = c; p?.append(e); return e; };
export class Hud {
  constructor(root) {
    this.root = root; this.el = mk('hud', root); this.el.innerHTML = '<i class="dot"></i><div class="act" hidden><b></b><span></span><s><u></u></s></div><p class="goal"></p><p class="say"></p><p class="hint"></p><div class="mets"></div><div class="extra"></div>'; const q = s => this.el.querySelector(s); this.dot = q('.dot'); this.act = q('.act'); this.actB = q('.act b'); this.actS = q('.act span'); this.actU = q('.act u'); this.g = q('.goal'); this.s = q('.say'); this.h = q('.hint'); this.mets = q('.mets'); this.extra = q('.extra'); this.m = {}; this.st = 0; this.ht = 0; this.q = [];
  }
  goal(t) { if (curse('quiet') && !this.must) t = ''; if (this.gt === t) return; this.gt = t; this.g.classList.remove('in'); void this.g.offsetWidth; this.g.textContent = t || ''; if (t) this.g.classList.add('in'); }
  say(t, sec, who) { this.s.innerHTML = ''; if (who) { const b = document.createElement('b'); b.textContent = who; this.s.append(b); } this.s.append(t); this.s.classList.toggle('on', !!t); this.st = sec ?? Math.max(2.4, t.length * .062); }
  hint(t, sec = 6) { if (curse('quiet')) t = ''; this.h.textContent = t; this.h.classList.toggle('on', !!t); this.ht = sec; }
  prompt(p) { const has = !!p; if (this.act.hidden === has) this.act.hidden = !has; this.dot.classList.toggle('hot', has); if (!has) { this.lt = null; return; } const l = typeof p.label === 'function' ? p.label() : p.label, k = keyName('use'); if (l !== this.lt || k !== this.lk) { this.lt = l; this.lk = k; this.actS.textContent = l; this.actB.textContent = k; this.actB.hidden = !k; } const h = p.hold ? clamp(p.prog) : 0; if (h !== this.hh) { this.hh = h; this.actU.style.transform = `scaleX(${h})`; this.act.classList.toggle('hold', !!p.hold && h > 0); } }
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
