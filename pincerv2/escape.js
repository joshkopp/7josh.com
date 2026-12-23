// Escape mode: you fly red. This is the hands and the scoreboard: thumbs and keys, the card before and after a flight, and how you compare.
// The chase itself doesn't change. A and B hunt you with their own cameras, and red has the motors it always had.
import { Stick } from './stick.js';
import { ROOM, clamp } from './geom.js';
import { TESTERS } from './results.js';
import { compare } from './panel.js';

const $ = (id) => document.getElementById(id), KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'b' };
export const REACH = 62; // pixels from the middle to full stick
const get = () => { try { return JSON.parse(localStorage.getItem('pincer7')) || {}; } catch { return {}; } }, put = (o) => { try { localStorage.setItem('pincer7', JSON.stringify(o)); } catch { /* private window */ } };
export const beats = (s) => TESTERS.filter((t) => t < s).length / TESTERS.length; // the share of simulated pilots that were caught sooner

export class Escape {
  // stage: the part of the page it happens in, hud: what the thumb lands on. hooks: { go(), stop(), usual(), size() }: a new flight, back to watching, are these the settings the test pilots flew with, and something on the page moved
  constructor(stage, hud, hooks) {
    this.on = false; this.step = ''; this.wait = 0; this.hooks = hooks; this.used = false; this.held = new Set(); this.thumb = null; this.second = null; this.x = this.y = 0; this.flights = []; this.shut = []; this.best = get().best || 0; this.shown = 0; this.touch = matchMedia('(pointer: coarse)').matches;
    addEventListener('keydown', (e) => { if (!this.on || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return; const k = KEYS[e.code]; if (e.code === 'Escape') return hooks.stop(); if (this.step === 'over' || this.step === 'card') { if (k === 'b' && e.repeat) e.preventDefault(); return; } if (k) { e.preventDefault(); this.held.add(k); } });
    addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) this.held.delete(k); }); addEventListener('blur', () => this.let());
    hud.addEventListener('pointerdown', (e) => { if (!this.flying) return; e.preventDefault(); hud.setPointerCapture(e.pointerId); if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.show(); } if (!this.thumb) { const r = hud.getBoundingClientRect(); this.thumb = { id: e.pointerId, mouse: e.pointerType === 'mouse', l: r.left, t: r.top, x0: e.clientX - r.left, y0: e.clientY - r.top, x: 0, y: 0 }; this.used = true; } else this.second = e.pointerId; });
    hud.addEventListener('pointermove', (e) => { const t = this.thumb; if (!t || e.pointerId !== t.id) return; let x = e.clientX - t.l - t.x0, y = e.clientY - t.t - t.y0; const l = Math.hypot(x, y); if (l > REACH) { t.x0 += x * (1 - REACH / l); t.y0 += y * (1 - REACH / l); x *= REACH / l; y *= REACH / l; } t.x = x / REACH; t.y = -y / REACH; }); // go too far and the stick comes along
    for (const n of ['pointerup', 'pointercancel']) hud.addEventListener(n, (e) => { if (this.thumb?.id === e.pointerId) this.thumb = null; if (this.second === e.pointerId) this.second = null; });
    hud.addEventListener('touchmove', (e) => { if (this.on) e.preventDefault(); }, { passive: false });
    const b = $('brake'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.pedal = true; b.classList.add('down'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { this.pedal = false; b.classList.remove('down'); });
    b.addEventListener('contextmenu', (e) => e.preventDefault()); $('cg').onclick = () => { if (performance.now() - this.shown > 350) hooks.go(); }; $('cs').onclick = () => hooks.stop();
  }
  get flying() { return this.on && (this.step === 'ready' || this.step === 'fly'); }
  get frozen() { return this.step === 'card' || this.step === 'ready'; } // the sky holds its breath until you're in your seat
  get braking() { return this.held.has('b') || this.second !== null || !!this.pedal; }
  let() { this.held.clear(); this.thumb = this.second = null; this.pedal = false; }
  show() { const c = document.documentElement.classList; c.toggle('fly', this.on); c.toggle('thumbs', this.on && this.touch); c.toggle('air', this.flying); const ask = this.on && (this.step === 'card' || (this.step === 'over' && this.wait <= 0)); $('card').hidden = !ask; c.toggle('ask', ask); $('fly').textContent = this.on ? 'Stop' : 'Try to escape'; this.hooks.size(); } // the page's side of it
  to(step, wait = 0) { this.step = step; this.wait = wait; this.show(); }
  turn(on) { this.on = on; this.let(); this.flights = []; this.to(on ? 'card' : ''); if (on) { scrollTo({ top: 0, behavior: 'instant' }); this.intro(); } }
  // a new flight: into red's seat, pointed at the most open air that isn't toward them
  sit(sim) {
    const red = (this.red = sim.balls.find((b) => b.kind === 'red')), [a, b] = sim.balls, mid = [0, 1].map((i) => (a.p[i] + b.p[i]) / 2), away = [red.p[0] - mid[0], red.p[1] - mid[1]], l = Math.hypot(...away) || 1; let best = -9, yaw = 0;
    for (let k = 0; k < 24; k++) { const q = (k * Math.PI) / 12, d = [Math.cos(q), Math.sin(q)], air = Math.min(...[0, 1].map((i) => (d[i] > 1e-3 ? (ROOM[i] - red.p[i]) / d[i] : d[i] < -1e-3 ? -red.p[i] / d[i] : 1e9))), J = Math.min(air, 220) / 220 + (0.6 * (d[0] * away[0] + d[1] * away[1])) / l; if (J > best) { best = J; yaw = q; } }
    sim.fly(red, red.p.slice(), yaw); this.stick = sim.stick = new Stick(yaw); this.x = this.y = 0; this.shut = []; return [Math.cos(yaw), Math.sin(yaw), 0];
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
  steer(ds) { const s = this.stick; s.x = this.x; s.y = this.y; s.brake = this.braking; s.step(this.red.v, ds); }
  covered(t, n) { this.shut.push([t, n]); if (this.shut.length > 90) this.shut.shift(); } // n of your twelve futures that they can meet, at that moment
  caught(secs, by, t) { this.let(); this.to('over', 1.5); const q = this.shut.findLast(([at]) => at <= t - 0.3); const usual = this.hooks.usual(), best = usual && secs > this.best; this.last = { secs, by, best, usual, had: q && q[0] > t - 0.45 ? q[1] : null }; this.flights.push(secs); if (best) { this.best = secs; put({ best: +secs.toFixed(2) }); } }

  // ---- the card ----
  card(title, lines, go, chart) { $('ct').textContent = title; $('cp').replaceChildren(...lines.map((s) => { const p = document.createElement('p'); p.textContent = s; return p; })); $('cg').textContent = go; $('cv').hidden = !chart; this.show(); this.shown = performance.now(); $('cg').focus({ preventScroll: true }); }
  intro() { this.card('You’re red now', ['You’re faster than both of them. See how long you last.', this.touch ? 'Drag anywhere to steer. Hold Brake to turn on the spot.' : 'Steer with the arrow keys or WASD, or drag with the mouse. Space brakes, so you can turn on the spot.'], 'Start'); }
  result() {
    const { secs, by, best, usual, had } = this.last, n = Math.round(beats(secs) * 100), L = [`${'AB'[by]} got you.${usual ? n < 1 ? ' Every simulated pilot lasted longer.' : n > 99 ? ' No simulated pilot lasted that long.' : ` You lasted longer than ${n}% of our simulated pilots.` : ''}`];
    if (had !== null) L.push(had > 5 ? `0.3 s before that, they already had ${had > 11 ? 'all 12 of your next' : `${had} of your 12 next`} moves covered.` : `0.3 s before that, you still had ${12 - had} of 12 ways out.`); // 0.3 s is about as fast as anybody reacts
    if (!usual) L.push('You changed the settings, so this one doesn’t count for your best.'); else if (this.flights.length > 1 || !best) L.push(best ? 'That’s your best so far.' : `Your best is ${this.best.toFixed(1)} s.`); this.card(`${secs.toFixed(1)} s`, L, 'Try again', usual); if (usual) compare($('cv'), TESTERS, secs);
  }
}
