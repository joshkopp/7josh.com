/* the matchbox: menu, loading, pausing, endings. games plug into this */
import { G, fx, init, loop, step, render, resetFx, setQuality, setLook, damp, wipe, settle } from './engine/core.js';
import { initInput, mode, pads, placePads, clearInput, I, lock, seat, drive, tiltOn } from './engine/input.js';
import { awake, coach } from './engine/phone.js';
import * as A from './engine/audio.js';
import { clearTextures, blank, repaint } from './engine/mats.js';
import { tidy } from './engine/build.js';
import { GAMES, byId } from './list.js';
import { Session, patch } from './engine/net.js';
import { BOTS } from './engine/mp.js';
import { run, tonight, pay, purse, bank, curse, cleared } from './engine/run.js';

const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), TEST = Q.has('test');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('match20.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('match20.' + k, JSON.stringify(v)); } catch (e) { } } };
export const set = Object.assign({ sens: 1, vol: .9, bright: 1, q: -1, invert: false, bob: true, size: 1, lefty: false, tilt: false, buzz: true, fill: true }, store.get('set', {}));
export const done = store.get('done', {});
const applySet = () => { I.sens = set.sens; I.invert = set.invert; I.nobob = !set.bob; A.volume(set.vol); G.bright = set.bright; I.size = set.size; I.lefty = set.lefty; I.buzz = set.buzz; I.fill = set.fill; I.wantTilt = set.tilt; if (!set.tilt) I.tilt = false; placePads(); };

const sh = {
  uiRoot: $('#ui'), game: null, meta: null, state: 'hub', seed: null, timers: [], net: null,
  after(ms, fn) { const t = { t: ms / 1000, fn }; this.timers.push(t); return t; },
  progress(p) { this.onProgress?.(p); }
};
G.onFrame.push(dt => { for (let i = sh.timers.length - 1; i >= 0; i--) { const k = sh.timers[i]; if ((k.t -= dt) <= 0) { sh.timers.splice(i, 1); k.fn(); } } sh.tween?.(dt); });

/* a named font is only fetched when its game is opened */
const fonts = {};
export async function font(name) { if (!fonts[name]) { const f = new FontFace(name, `url(fonts/${name}.woff2)`); fonts[name] = f.load().then(x => { document.fonts.add(x); }).catch(() => { }); } return fonts[name]; }

async function build(meta, opt = {}) {
  sh.meta = meta; sh.state = 'loading'; sh.seed = opt.seed ?? null; sh.uiRoot.classList.add('off'); G.paused = false; G.t = 0; resetFx(); clearTextures(); blank(); clearInput(); G.cam.raw = false; seat(false); drive(false); I.steer = false; I.canLock = true; I.aim = false;
  await Promise.all([font(meta.font), document.fonts.load('700 20px Truculenta')]).catch(() => { }); document.documentElement.style.setProperty('--gf', `"${meta.font}"`); const mod = await import(`./games/${meta.id}.js`), NO = opt.net?.opt || opt.opt || {}, real = opt.net && !opt.net.solo; tonight(opt.night ?? NO.night, real ? { charms: purse.on.filter(c => /lungs|wick|hands|neck|magpie/.test(c)), curses: NO.curses || [] } : {}); const g = new mod.default(sh, meta); sh.building = g; if (meta.mp) { const n = opt.net || Session.solo(set.name || 'You', opt.bots ?? (meta.fill || 1) - 1, BOTS, opt.opt); if (opt.seed != null && !opt.net) n.seed = opt.seed; g.join(n); }
  /* fog, if you asked for it */ if (curse('thick') && g.look) { const f = g.look.fog || [.03, 1.4, .5, 0]; g.look = { ...g.look, fog: [f[0] * 2 + .02, f[1], f[2], f[3]] }; }
  setLook(g.look || {}); const p = (v) => new Promise(r => { sh.progress(v); TEST ? r() : requestAnimationFrame(() => setTimeout(r)); }); g.load = p; await p(.06); await g.build(p); if (sh.building !== g) { g.dispose(); return null; } tidy(G.scene); setLook(g.look || {}); await p(.88);
  G.game = null; sh.game = g; if (A.ctx) await A.warm(['step_wood', 'sting', 'shriek', 'heart', ...(g.warm || [])]);
  /* compile everything now so nothing stutters later */
  g.prime?.(); G.cam.updateMatrixWorld(); if (TEST) G.r.compile(G.scene, G.cam); else await Promise.race([G.r.compileAsync(G.scene, G.cam), new Promise(r => setTimeout(r, 25000))]).catch(() => { }); if (!TEST) render(); await p(1); g.ready?.(); return g;
}
/* a room: everyone builds the same thing from the same seed, then starts on the same beat */
export async function playNet(meta, net, onWait) {
  const R = net.room, built = new Set(); /* maps can take a while on an old tablet */ R.slow = true; setTimeout(() => { R.slow = false; }, 90000); R.on.built = (d, id) => { built.add(id); }; let goS = null, wake = null; R.on.go = s => { goS = s; wake?.(); }; const g = await build(meta, { net }); if (!g || R.dead) return null;
  if (net.host) { const t0 = performance.now(), need = () => net.seats.filter(s => !s.bot && s.id !== R.me && R.peers.has(s.id) && !built.has(s.id)); while (need().length && performance.now() - t0 < 60000) { onWait?.(need().map(s => s.name)); await new Promise(r => setTimeout(r, 120)); } R.all('go', g.S); } else { R.up('built', 1); onWait?.(null); if (!goS) await new Promise(r => { wake = r; sh.wake = r; }); sh.wake = null; if (!goS) return null; patch(g.S, goS); g.onState?.(goS); }
  if (sh.building !== g) return null; begin(); return g;
}
function begin() { const g = sh.game; if (!g) return; settle(); sh.state = 'play'; sh.uiRoot.classList.remove('off'); G.game = g; G.paused = false; fx.burn = 0; A.unlock(); A.hush(false); fx.burnIn = 1; let t = 0; sh.tween = dt => { t += dt / 1.1; fx.burnIn = Math.max(.001, 1 - (1 - Math.min(1, t)) ** 1.6) * 1.25; if (t >= 1) { fx.burnIn = 0; sh.tween = null; } }; if (sh.meta.nights) { const L = run.night > 5 ? sh.meta.long : sh.meta.nights[run.night - 1]; sh.after(700, () => { if (sh.game === g && !g.over) g.hud.title(run.night > 5 ? 'The long match' : `Night ${run.night}`, L[0], L[1]); }); } $('.pausebtn').classList.add('on'); mode(g.input); seat(g.still); pads(g.pads || ['use', 'run', 'crouch', 'light']); awake(true); g.start?.(); sh.after(sh.meta.nights ? 6400 : 1500, () => { if (sh.game === g && !g.over && !g.hud.pp) coach(g.hud, { look: g.coach }); }); }
function drop() { sh.state = 'hub'; awake(false); if (sh.game) { sh.game.dispose(); sh.game = null; } G.game = null; sh.building = null; fx.burn = fx.burnIn = 0; sh.timers.length = 0; sh.tween = null; A.quiet(); A.space('room'); mode('none'); sh.uiRoot.classList.add('off'); $('.pausebtn').classList.remove('on'); resetFx(); setLook({}); }
sh.end = (won, o) => {
  if (sh.state !== 'play') return; sh.state = 'end'; mode('none'); $('.pausebtn').classList.remove('on'); const m = sh.meta; if (sh.game?.net?.room) sh.game.net.room.slow = false; const d = done[m.id] ||= { n: 0, won: 0 }, first = d.won > 0 && !d.nights; d.n++;
  /* every night keeps its own record. the long match only counts how far you got */
  const N = run.night, ns = d.nights ||= {}, q = ns[N] ||= { n: 0, w: 0 }; if (first && N !== 1) (ns[1] ||= { n: 1, w: 0 }).w ||= 1; const fresh = won && N < 6 && !cleared(d, N); q.n++; let better = false;
  if (N > 5) { const v = o.depth ?? o.score ?? Math.floor(o.time); better = q.best == null || v > q.best; if (better) { q.best = v; q.t = o.depthText || ''; } } else { better = o.score != null ? q.best == null || o.score > q.best : q.best == null || o.time < q.best; if (won) { q.w++; if (better) q.best = o.score ?? o.time; } else if (o.score != null && better) q.best = o.score; }
  if (won) { d.won++; if (N < 6 && (o.score != null ? d.best == null || o.score > d.best : d.best == null || o.time < d.best)) d.best = o.score ?? o.time; } o.night = N; o.fresh = fresh; o.pay = o.plain ? 0 : pay(won, sh.game?.got || 0, (N > 5 ? Math.min(20, Math.floor((o.worth ?? 0))) : 0) + (fresh ? 2 : 0)); purse.m += o.pay; bank(); store.set('done', done);
  let t = 0; A.tension(0); A.A.heartRate = 0; if (!won) A.sfx('puff', { v: .6, ui: true, delay: .3 }); sh.tween = dt => { t += dt / (won ? 1.6 : .9); fx.burn = Math.min(1, t) * 1.1; if (t >= 1) { sh.tween = null; sh.uiRoot.classList.add('off'); ui.end(won, o, (won || N > 5) && better && q.n > 1); } };
};
export function pause(on = !G.paused) { if (sh.state !== 'play' || (on && sh.game.over)) return; if (sh.game?.net && !sh.game.net.solo) { if (on) { mode('none'); ui.pause(true); } else { mode(sh.game.input); ui.pause(false); } return; } G.paused = on; A.hush(on); if (on) { clearInput(); mode('none'); ui.pause(true); } else { ui.pause(false); mode(sh.game.input); } }

/* browsers only hand over the mouse after a click */
const grab = document.createElement('p'); grab.className = 'grab'; grab.textContent = 'Click to look around'; grab.hidden = true; document.body.append(grab);
G.onFrame.push(() => { const g = sh.game, w = sh.state === 'play' && !G.paused && I.mode === 'fps' && !I.locked && !I.noLock && !G.touch && I.last !== 'touch' && I.last !== 'pad' && !g?.over && !g?.hud.pp; if (grab.hidden === w) grab.hidden = !w; });

/* screens. the menu module can replace these */
export const ui = { end() { }, pause() { }, open() { } };
export { run, purse, sh, build, begin, drop, Session, store, applySet, Q, TEST, GAMES, byId };

if (TEST) G.manual = true;
try { init($('#gl')); } catch (e) { document.body.insertAdjacentHTML('beforeend', '<main class="nojs"><h1>Twenty Matches</h1><p>This browser can\u2019t draw in 3D right now, so there\u2019s nothing to light. Turn on hardware acceleration in its settings, or open this page in Safari, Chrome or Edge on a Mac, iPad, phone or PC.</p><p><a href="/">Back to 7josh</a></p></main>'); throw e; }
/* the graphics card can drop everything when a device runs short. hold the game, then paint it all again */
G.onLost = gone => { if (gone) { if (sh.state === 'play' && !(sh.game?.net && !sh.game.net.solo)) pause(true); } else { try { repaint(); sh.game?.repaint?.(); settle(3); } catch (e) { console.error(e); } } };
initInput($('#gl'), $('#ui'), () => pause(true)); applySet(); /* an Android will hand over the gyroscope straight away. an iPhone wants a tap first */ if (set.tilt && !window.DeviceOrientationEvent?.requestPermission) tiltOn().then(ok => { I.tilt = ok; }); blank(); $('.pausebtn').addEventListener('click', () => pause(true));
document.addEventListener('visibilitychange', () => { if (document.hidden && sh.state === 'play' && !(sh.game?.net && !sh.game.net.solo)) pause(true); });
/* if whoever made the room looks at another tab, the night carries on for everyone else */
let away = null; document.addEventListener('visibilitychange', () => {
  const n = sh.game?.net, need = document.hidden && sh.state === 'play' && n && !n.solo && n.host; if (!need) { away?.terminate(); away = null; return; } if (away) return;
  let last = performance.now(); try { away = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)']))); } catch (e) { return; } away.onmessage = () => { const t = performance.now(); let d = Math.min(.3, (t - last) / 1000); last = t; try { for (; d > .001; d -= .05) step(Math.min(.05, d)); n.room.pump(); } catch (e) { } };
});
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
addEventListener('pointerdown', () => A.unlock(), { capture: true }); addEventListener('touchend', () => A.unlock(), { capture: true });
if (set.q >= 0) setQuality(set.q);
if (TEST) window.__H = { playNet, Session, G, fx, sh, I, A, build, begin, drop, step, render, pause, GAMES, byId, ui, purse, run2: run, run: async (id, o) => { drop(); await build(byId[id], o); begin(); sh.tween = null; fx.burnIn = 0; return true; }, go(sec, dt = 1 / 30) { for (let i = 0; i < sec / dt; i++) step(dt); }, shot(q = .85) { render(); return G.canvas.toDataURL('image/jpeg', q); } };
else requestAnimationFrame(loop);
if (!Q.has('nohub')) import('./hub.js').then(m => m.start?.()).catch(e => console.error('hub', e));
