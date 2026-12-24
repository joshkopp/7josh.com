// Escape mode: you fly red. This is the hands and the scoreboard: thumbs and keys, the card before and after a flight, and how you compare to
// the real people before you. A and B hunt you with their own cameras, at real speed, and red has the motors it always had.
import { Stick } from './stick.js';
import { RING, clamp } from './geom.js';
import { Why } from './why.js';
import { compare } from './panel.js';
import { Memory } from './memory.js';

const $ = (id) => document.getElementById(id), KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'b' };
export const REACH = 62; // pixels from the middle to full stick
const get = () => { try { const o = JSON.parse(localStorage.getItem('pincer8')); if (o) return o; const { off, who } = JSON.parse(localStorage.getItem('pincer7')) || {}; return { off, who }; } catch { return {}; } }, put = (o) => { try { localStorage.setItem('pincer8', JSON.stringify({ ...get(), ...o })); } catch { /* private window */ } }; // pincer7: from before there was a landing spot. Those flights were another game, so all that counts from it is the switch
const FEW = 10; // under this many real flights there's nothing to compare anybody to

export class Escape {
  // stage: the part of the page it happens in, hud: what the thumb lands on. hooks: { go(), stop(), usual(), size(), news() }: a new flight, back to watching, are these the usual settings, something on the page moved, and the numbers have changed
  constructor(stage, hud, hooks) {
    this.on = false; this.step = ''; this.wait = 0; this.hooks = hooks; this.used = false; this.held = new Set(); this.thumb = null; this.second = null; this.x = this.y = 0; this.flights = 0; this.best = get().best || {}; this.memory = new Memory({ get, put }, () => this.news()); this.shown = 0; this.touch = matchMedia('(pointer: coarse)').matches;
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
  turn(on) { this.leave(); this.on = on; this.let(); this.flights = 0; this.to(on ? 'card' : ''); if (on) { scrollTo({ top: 0, behavior: 'instant' }); this.memory.load(); this.intro(); } }
  // a new flight: into red's seat, facing the landing spot
  sit(sim) { this.sim = sim; this.steered = this.done = false; const red = (this.red = sim.balls.find((b) => b.kind === 'red')), yaw = red.drone.yaw; this.stick = sim.stick = new Stick(yaw); this.why = new Why(sim.o.red, sim.o.speed); this.x = this.y = 0; return [Math.cos(yaw), Math.sin(yaw), 0]; }
  ready(secs) { this.let(); this.to('ready', secs); document.activeElement?.blur?.(); }
  // where the seat faces: the way it's flying, but not all the way up or down
  get ahead() { const v = this.red.v, e = 0.8 * Math.atan2(v[2], Math.max(12, Math.hypot(v[0], v[1]))), c = Math.cos(e); return [Math.cos(this.stick.yaw) * c, Math.sin(this.stick.yaw) * c, Math.sin(e)]; }
  // dt: seconds here
  time(dt) {
    if (this.step === 'ready' && (this.wait -= dt) <= 0) this.to('fly'); if (this.step === 'over' && this.wait > 0 && (this.wait -= dt) <= 0) this.result();
    const h = this.held, t = this.thumb, x = clamp((h.has('r') ? 1 : 0) - (h.has('l') ? 1 : 0) + (t ? t.x : 0), -1, 1), y = clamp((h.has('u') ? 1 : 0) - (h.has('d') ? 1 : 0) + (t ? t.y : 0), -1, 1), k = 1 - Math.exp(-dt / 0.05); this.x += (x - this.x) * k; this.y += (y - this.y) * k;
  }
  // ds: seconds in the sky
  steer(ds) { const s = this.stick; if (this.braking || Math.abs(this.x) + Math.abs(this.y) > 0.3) this.steered = true; s.x = this.x; s.y = this.y; s.brake = this.braking; s.step(this.red.v, ds); const [A, B] = this.sim.balls; this.why.see(this.sim.tick, this.sim.t, this.red, A, B, s, this.red.drone.left); }
  // ---- what they get out of it ----
  // A flight only counts if somebody was really flying, with the usual settings. how: 'caught', 'home', 'flat' or 'left'
  tell(secs, how, near, leaving) { this.done = true; return this.steered && this.hooks.usual() ? this.memory.over(this.sim.balls[0].brain.notes.rows, secs, how, near, leaving) : null; }
  leave(closing) { if (this.on && this.step === 'fly' && !this.done && this.sim.t > 3) this.tell(this.sim.t, 'left', Math.max(0, this.red.nearest - RING), closing); } // you stopped, or closed the page
  // it's over. o: see end() in engine.js
  end(o) {
    const usual = this.hooks.usual() && this.steered, near = o.how === 'home' ? 0 : Math.max(1, o.nearest - RING), was = this.best, first = was.near == null, best = usual && (o.how === 'home' ? was.home == null || o.s < was.home : was.home == null && (first || near < was.near)); this.let(); this.to('over', o.how === 'home' ? 4 : 1.5);
    this.last = { ...o, near, best, was, usual: this.hooks.usual(), steered: this.steered, before: this.better, why: this.why.tell(o.how, o.by, o.s) }; this.last.seen = this.tell(o.s, o.how, near); if (this.last.seen) this.better = this.last.seen.better; this.flights++;
    if (usual) { this.best = { home: o.how === 'home' ? Math.min(was.home ?? 1e9, +o.s.toFixed(2)) : was.home, near: first ? near : Math.min(was.near, near), won: (was.won || 0) + (o.how === 'home' ? 1 : 0), n: (was.n || 0) + 1 }; put({ best: this.best }); }
  }
  news() { this.hooks.news(this.memory); if (this.step === 'over' && !$('card').hidden) this.result(true); } // the server answered

  // ---- the card ----
  card(title, lines, go, chart, again) { $('ct').textContent = title; $('cp').replaceChildren(...lines.map((s) => { const p = document.createElement('p'); if (s.b) { const b = document.createElement('b'); b.textContent = s.b; p.className = 'why'; p.append(b, s.t ? ` ${s.t}` : ''); } else p.textContent = s; return p; })); $('cg').textContent = go; $('cv').hidden = !chart; this.show(); if (again) return; this.shown = performance.now(); $('cg').focus({ preventScroll: true }); }
  intro() { this.card('You’re red now', ['Get to the landing spot. A and B will try to stop you. They’re slower than you, but there are two of them.', this.touch ? 'Drag anywhere to steer. Hold Brake to turn on the spot.' : 'Steer with the arrow keys or WASD, or drag with the mouse. Space brakes, so you can turn on the spot.', ...(this.memory.on ? ['They learn from your flights. Those get saved without your name.'] : [])], 'Start'); }
  result(again) {
    const { how, s: secs, by, near, best, was, usual, steered, seen, before, why } = this.last, all = this.memory.all, n = all?.near?.length || 0, enough = n >= FEW, home = how === 'home', x = seen && seen.better, m = (d) => `${Math.round(d)} m`, share = enough ? (100 * all.near.filter((d) => d <= 0).length) / n : 0;
    const title = home ? 'You landed' : how === 'flat' ? 'Battery’s empty' : `${'AB'[by]} got you`, less = enough ? Math.round((100 * all.near.filter((d) => d > near).length) / n) : 0;
    const rank = !usual ? 'You changed the settings, so this one doesn’t count.' : !steered ? 'You didn’t steer, so this one doesn’t count.' : home ? `It took you ${secs.toFixed(1)} s.${best && was.home != null ? ' That’s your fastest.' : was.home != null ? ` Your fastest is ${was.home.toFixed(1)} s.` : ''}${enough ? ` Only ${share < 1 ? 'one in a hundred' : `${Math.max(1, Math.round(share))}%`} of all real flights made it.` : ''}` : `You had ${m(near)} to go.${enough ? ` That’s closer than ${less}% of ${n.toLocaleString('en-US')} real flights.` : ''}${best && was.near != null ? ' You’ve never been closer.' : was.home != null ? '' : was.near != null ? ` Your closest was ${m(Math.min(was.near, near))}.` : ''}`;
    const guessed = !x ? '' : x < 0.87 ? 'They guessed your moves worse than chance. Now they’ve learned from this flight.' : x < 1.15 ? 'They couldn’t guess your moves any better than chance. Now they’ve learned from this flight.' : `They guessed your moves ${x.toFixed(1)} times better than chance${before && Math.abs(before - x) >= 0.15 ? `, last time it was ${before.toFixed(1)}` : ''}.`;
    this.card(title, [why.say ? { b: why.say, t: why.tip } : '', rank, guessed].filter(Boolean), home ? 'Fly again' : 'Try again', usual && enough, again); if (usual && enough) compare($('cv'), all.near, near);
  }
}
