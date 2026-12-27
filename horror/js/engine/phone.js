/* the things a phone needs that a desk doesn't: a screen that stays on, the whole of it to play on, and somebody to show you where your thumbs go */
import { G } from './core.js';
import { I, tiltOn } from './input.js';

const D = document, R = D.documentElement;
export const standalone = () => matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone === true;
export const isIOS = () => /iPhone|iPod/.test(navigator.userAgent);
export const canFill = () => !!(R.requestFullscreen || R.webkitRequestFullscreen) && !isIOS();

/* the screen dims itself after half a minute of only looking, and half of this is only looking */
let lockW = null, want = false;
export async function awake(on) { want = on; try { if (on && !lockW && !D.hidden) { lockW = await navigator.wakeLock?.request('screen') || null; lockW?.addEventListener('release', () => { lockW = null; }); if (!want) { lockW?.release(); } } else if (!on && lockW) { await lockW.release(); lockW = null; } } catch (e) { lockW = null; } }
D.addEventListener('visibilitychange', () => { if (!D.hidden && want) awake(true); });

/* no address bar, where the phone lets a page do that, and turning by moving it if you've asked for that.
   both only work from a finger coming off the glass, so they wait for one */
let due = false;
export function strike() { if (!G.touch) return; due = true; }
function go() {
  if (!due) return; due = false; if (I.wantTilt) tiltOn().then(ok => { I.tilt = ok && I.wantTilt; });
  if (!G.phone || !canFill() || standalone() || I.fill === false || D.fullscreenElement) return; try { const p = (R.requestFullscreen || R.webkitRequestFullscreen).call(R, { navigationUI: 'hide' }); p?.catch?.(() => { }); } catch (e) { }
}
for (const k of ['touchend', 'click']) addEventListener(k, go, { passive: true });
export function unfill() { due = false; if (D.fullscreenElement) D.exitFullscreen?.().catch(() => { }); }

/* going back by accident is easy with a thumb at each edge. it pauses the first time */
let held = false; export const hold = () => { if (!G.phone || held) return; held = true; history.pushState({ night: 1 }, '', location.href); };
export function onBack(f) { addEventListener('popstate', () => { if (!held) return; held = false; if (f()) hold(); else history.back(); }); }

/* when the keyboard goes away an iPhone can leave the page pushed up a bit, and then every button is somewhere else */
addEventListener('focusout', () => { if (!G.touch) return; for (const t of [60, 350]) setTimeout(() => { if (!/INPUT|TEXTAREA/.test(D.activeElement?.tagName || '')) { scrollTo(0, 0); D.body.scrollTop = 0; } }, t); });
/* turning it round takes a moment to settle, and iPhones say the wrong size at first */
const size = () => innerWidth + 'x' + innerHeight; let was = size(); addEventListener('resize', () => { was = size(); });
for (const k of ['orientationchange', 'pageshow']) addEventListener(k, () => { for (const t of [120, 400, 900]) setTimeout(() => { if (size() !== was) dispatchEvent(new Event('resize')); else for (const f of G.onSize) f(); }, t); });

/* where your thumbs go. once, and each half goes away when you've done it */
export function coach(hud, o = {}) {
  let n = 0; try { n = +localStorage.getItem('match20.coach') || 0; } catch (e) { } if (!G.phone || n >= 2 || I.mode !== 'fps') return; const e = D.createElement('div'), L = I.seat ? '' : I.drive ? 'Put your thumb here to drive. Slide it to steer, pull it down to brake.' : 'Walk with this thumb. Push further out to run.', Rr = o.look || 'Drag anywhere over here to look. Tap a thing to use it.'; e.className = 'coach'; e.innerHTML = `${L ? '<p class="cl"></p>' : ''}<p class="cr"></p>`; const l = e.querySelector('.cl'), r = e.querySelector('.cr'); if (l) l.textContent = L; r.textContent = Rr; hud.el.append(e);
  let w = 0, k = 0, t = 0; const done = () => { e.classList.add('out'); setTimeout(() => e.remove(), 600); try { localStorage.setItem('match20.coach', n + 1); } catch (x) { } }, off = () => queueMicrotask(() => { const i = G.onFrame.indexOf(f); if (i >= 0) G.onFrame.splice(i, 1); }), f = dt => { if (!e.isConnected) { off(); return; } if (G.paused) return; t += dt; w += Math.hypot(I.mx, I.my) * dt; k += (Math.abs(I.turnT - f.t0 || 0) > 0 ? 1 : 0) * dt; f.t0 = I.turnT; l?.classList.toggle('ok', w > .8); r.classList.toggle('ok', k > .5); if (((w > .8 || !l) && k > .5) || t > 22) { off(); done(); } }; G.onFrame.push(f);
}
