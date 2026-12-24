// Escape mode: you fly red. This is the hands and the scoreboard: thumbs and keys, the card before and after a flight, and how you compare to
// the real people before you. A and B hunt you with their own cameras, at real speed, and red has the motors it always had.
import { Stick } from './stick.js';
import { ROOM, clamp } from './geom.js';
import { compare } from './panel.js';
import { Memory, lasts } from './memory.js';

const $ = (id) => document.getElementById(id), KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'b' };
export const REACH = 62; // pixels from the middle to full stick
const get = () => { try { return JSON.parse(localStorage.getItem('pincer7')) || {}; } catch { return {}; } }, put = (o) => { try { localStorage.setItem('pincer7', JSON.stringify({ ...get(), ...o })); } catch { /* private window */ } };
const FEW = 10; // under this many real flights there's nothing to compare anybody to

export class Escape {
  // stage: the part of the page it happens in, hud: what the thumb lands on. hooks: { go(), stop(), usual(), size(), news() }: a new flight, back to watching, are these the usual settings, something on the page moved, and the numbers have changed
  constructor(stage, hud, hooks) {
    this.on = false; this.step = ''; this.wait = 0; this.hooks = hooks; this.used = false; this.held = new Set(); this.thumb = null; this.second = null; this.x = this.y = 0; this.flights = []; this.best = get().best || 0; this.memory = new Memory({ get, put }, () => this.news()); this.shown = 0; this.touch = matchMedia('(pointer: coarse)').matches;
    addEventListener('keydown', (e) => { if (!this.on || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return; const k = KEYS[e.code]; if (e.code === 'Escape') return hooks.stop(); if (this.step === 'over' || this.step === 'card') { if (k === 'b' && e.repeat) e.preventDefault(); return; } if (k) { e.preventDefault(); this.held.add(k); } });
    addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) this.held.delete(k); }); addEventListener('blur', () => this.let());
    hud.addEventListener('pointerdown', (e) => { if (!this.flying) return; e.preventDefault(); hud.setPointerCapture(e.pointerId); if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.show(); } if (!this.thumb) { const r = hud.getBoundingClientRect(); this.thumb = { id: e.pointerId, mouse: e.pointerType === 'mouse', l: r.left, t: r.top, x0: e.clientX - r.left, y0: e.clientY - r.top, x: 0, y: 0 }; this.used = true; } else this.second = e.pointerId; });
    hud.addEventListener('pointermove', (e) => { const t = this.thumb; if (!t || e.pointerId !== t.id) return; let x = e.clientX - t.l - t.x0, y = e.clientY - t.t - t.y0; const l = Math.hypot(x, y); if (l > REACH) { t.x0 += x * (1 - REACH / l); t.y0 += y * (1 - REACH / l); x *= REACH / l; y *= REACH / l; } t.x = x / REACH; t.y = -y / REACH; }); // go too far and the stick comes along
    for (const n of ['pointerup', 'pointercancel']) hud.addEventListener(n, (e) => { if (this.thumb?.id === e.pointerId) this.thumb = null; if (this.second === e.pointerId) this.second = null; });
    hud.addEventListener('touchmove', (e) => { if (this.on) e.preventDefault(); }, { passive: false });
    const b = $('brake'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.pedal = true; b.classList.add('down'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { this.pedal = false; b.classList.remove('down'); });
    addEventListener('pagehide', () => this.leave(true)); b.addEventListener('contextmenu', (e) => e.preventDefault()); $('cg').onclick = () => { if (performance.now() - this.shown > 350) hooks.go(); }; $('cs').onclick = () => hooks.stop();
  }
  get flying() { return this.on && (this.step === 'ready' || this.step === 'fly'); }
  get frozen() { return this.step === 'card' || this.step === 'ready'; } // the sky holds its breath until you're in your seat
  get braking() { return this.held.has('b') || this.second !== null || !!this.pedal; }
  let() { this.held.clear(); this.thumb = this.second = null; this.pedal = false; }
  show() { const c = document.documentElement.classList; c.toggle('fly', this.on); c.toggle('thumbs', this.on && this.touch); c.toggle('air', this.flying); const ask = this.on && (this.step === 'card' || (this.step === 'over' && this.wait <= 0)); $('card').hidden = !ask; c.toggle('ask', ask); $('fly').textContent = this.on ? 'Stop' : 'Try to escape'; this.hooks.size(); } // the page's side of it
  to(step, wait = 0) { this.step = step; this.wait = wait; this.show(); }
  turn(on) { this.leave(); this.on = on; this.let(); this.flights = []; this.to(on ? 'card' : ''); if (on) { scrollTo({ top: 0, behavior: 'instant' }); this.memory.load(); this.intro(); } }
  // a new flight: into red's seat, pointed at the most open air that isn't toward them
  sit(sim) {
    this.sim = sim; this.steered = this.done = false; const red = (this.red = sim.balls.find((b) => b.kind === 'red')), [a, b] = sim.balls, mid = [0, 1].map((i) => (a.p[i] + b.p[i]) / 2), away = [red.p[0] - mid[0], red.p[1] - mid[1]], l = Math.hypot(...away) || 1; let best = -9, yaw = 0;
    for (let k = 0; k < 24; k++) { const q = (k * Math.PI) / 12, d = [Math.cos(q), Math.sin(q)], air = Math.min(...[0, 1].map((i) => (d[i] > 1e-3 ? (ROOM[i] - red.p[i]) / d[i] : d[i] < -1e-3 ? -red.p[i] / d[i] : 1e9))), J = Math.min(air, 220) / 220 + (0.6 * (d[0] * away[0] + d[1] * away[1])) / l; if (J > best) { best = J; yaw = q; } }
    sim.fly(red, red.p.slice(), yaw); this.stick = sim.stick = new Stick(yaw); this.x = this.y = 0; return [Math.cos(yaw), Math.sin(yaw), 0];
  }
  ready(secs) { this.let(); this.to('ready', secs); document.activeElement?.blur?.(); }
  // where the seat faces: the way it's flying, but not all the way up or down
  get ahead() { const v = this.red.v, e = 0.8 * Math.atan2(v[2], Math.max(12, Math.hypot(v[0], v[1]))), c = Math.cos(e); return [Math.cos(this.stick.yaw) * c, Math.sin(this.stick.yaw) * c, Math.sin(e)]; }
  get wall() { const { p, v } = this.red; return Math.min(...[0, 1, 2].map((i) => (v[i] > 4 ? (ROOM[i] - p[i]) / v[i] : v[i] < -4 && i < 2 ? -p[i] / v[i] : 99))); } // seconds to the edge of the sky
  // dt: seconds here
  time(dt) {
    if (this.step === 'ready' && (this.wait -= dt) <= 0) this.to('fly'); if (this.step === 'over' && this.wait > 0 && (this.wait -= dt) <= 0) this.result();
    const h = this.held, t = this.thumb, x = clamp((h.has('r') ? 1 : 0) - (h.has('l') ? 1 : 0) + (t ? t.x : 0), -1, 1), y = clamp((h.has('u') ? 1 : 0) - (h.has('d') ? 1 : 0) + (t ? t.y : 0), -1, 1), k = 1 - Math.exp(-dt / 0.05); this.x += (x - this.x) * k; this.y += (y - this.y) * k;
  }
  // ds: seconds in the sky
  steer(ds) { const s = this.stick; if (this.braking || Math.abs(this.x) + Math.abs(this.y) > 0.3) this.steered = true; s.x = this.x; s.y = this.y; s.brake = this.braking; s.step(this.red.v, ds); }
  // ---- what they get out of it ----
  // A flight only counts if somebody was really flying, with the usual settings
  tell(secs, caught, leaving) { this.done = true; return this.steered && this.hooks.usual() ? this.memory.over(this.sim.balls[0].brain.notes.rows, secs, caught, leaving) : null; }
  leave(closing) { if (this.on && this.step === 'fly' && !this.done && this.sim.t > 3) this.tell(this.sim.t, false, closing); } // you stopped, or closed the page
  caught(secs, by) { this.let(); this.to('over', 1.5); const usual = this.hooks.usual(), best = usual && this.steered && secs > this.best; this.last = { secs, by, best, usual, steered: this.steered, before: this.better }; this.last.seen = this.tell(secs, true); if (this.last.seen) this.better = this.last.seen.better; this.flights.push(secs); if (best) { this.best = secs; put({ best: +secs.toFixed(2) }); } }
  news() { this.hooks.news(this.memory); if (this.step === 'over' && !$('card').hidden) this.result(true); } // the server answered

  // ---- the card ----
  card(title, lines, go, chart, again) { $('ct').textContent = title; $('cp').replaceChildren(...lines.map((s) => { const p = document.createElement('p'); p.textContent = s; return p; })); $('cg').textContent = go; $('cv').hidden = !chart; this.show(); if (again) return; this.shown = performance.now(); $('cg').focus({ preventScroll: true }); }
  intro() { this.card('You’re red now', ['You’re faster than both of them. See how long you last.', this.touch ? 'Drag anywhere to steer. Hold Brake to turn on the spot.' : 'Steer with the arrow keys or WASD, or drag with the mouse. Space brakes, so you can turn on the spot.', ...(this.memory.on ? ['They learn from your flights. Those get saved without your name.'] : [])], 'Start'); }
  result(again) {
    const { secs, by, best, usual, steered, seen, before } = this.last, all = this.memory.all, L = lasts(all?.times || []), enough = L.n >= FEW, n = Math.round((1 - L.still(secs - 0.05)) * 100), x = seen && seen.better, first = `${'AB'[by]} got you.`;
    const rank = !usual ? ' You changed the settings, so this one doesn’t count.' : !steered ? ' You didn’t steer, so this one doesn’t count.' : enough ? (n < 1 ? ' Every real flight before yours lasted longer.' : n > 99 ? ' Nobody has ever lasted that long.' : ` You lasted longer than ${n}% of ${L.n.toLocaleString('en-US')} real flights.`) : seen?.sent ? ` That was real flight number ${all.n}.` : '';
    const guessed = !x ? '' : x < 0.87 ? 'You surprised them. They guessed your moves worse than chance, and now they’ve learned from it.' : x < 1.15 ? 'They couldn’t guess your moves any better than chance. Now they’ve learned from this flight.' : `They guessed your moves ${x.toFixed(1)} times better than chance${before && Math.abs(before - x) >= 0.15 ? `, last time it was ${before.toFixed(1)}` : ''}. Now they’ve learned from this flight too.`;
    this.card(`${secs.toFixed(1)} s`, [first + rank, guessed, usual && steered && (this.flights.length > 1 || !best) ? (best ? 'That’s your best so far.' : `Your best is ${this.best.toFixed(1)} s.`) : ''].filter(Boolean), 'Try again', usual && enough, again); if (usual && enough) compare($('cv'), all.times, secs);
  }
}
