/* keyboard, mouse, touch and gamepad all end up as the same few numbers */
import { G } from './core.js';

export const I = { mx: 0, my: 0, lx: 0, ly: 0, run: false, crouch: false, use: false, px: 0, py: 0, sx: 0, sy: 0, down: false, mode: 'none', locked: false, sens: 1, invert: false, keys: new Set(), hit: new Set(), btn: {}, wheel: 0, last: 'kb' };
const MAP = { KeyE: 'use', KeyF: 'light', ShiftLeft: 'run', ShiftRight: 'run', KeyC: 'crouch', ControlLeft: 'crouch', Space: 'jump', KeyQ: 'alt', KeyR: 'alt2', Tab: 'tab', KeyG: 'drop', KeyT: 'chat', KeyV: 'mic', KeyX: 'point', KeyB: 'move', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5', Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9' };
let el, onPause = () => {}, stick = null, look = null, drag = null, uiRoot, stickEl, nubEl, lockEl, btnWrap;
const taps = []; I.taps = taps;
const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
const press = a => { I.hit.add(a); I.btn[a] = true; }, lift = a => { I.btn[a] = false; };

export function initInput(canvas, root, pause) {
  el = canvas; onPause = pause; uiRoot = root;
  addEventListener('keydown', e => { if (typing()) return; if (e.code === 'Escape' && I.mode !== 'none') { onPause(); return; } if (I.mode === 'none') return; I.last = 'kb'; if (!e.repeat) { I.keys.add(e.code); I.hit.add(e.code); const a = MAP[e.code]; if (a) press(a); } if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => { I.keys.delete(e.code); const a = MAP[e.code]; if (a) lift(a); });
  addEventListener('blur', () => { I.keys.clear(); I.btn = {}; I.down = false; drag = null; });
  document.addEventListener('pointerlockchange', () => { const was = I.locked; I.locked = document.pointerLockElement === el; if (was && !I.locked && I.mode === 'fps' && !I.unlocking) onPause(); I.unlocking = false; });
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; I.last = 'mouse'; setP(e); if (I.mode === 'cursor') { I.down = true; taps.push([I.px, I.py]); press('click'); return; } if (I.mode !== 'fps') return; if (!I.locked && el.requestPointerLock && !I.noLock) { lock(); if (!I.triedLock) { I.triedLock = true; setTimeout(() => { if (!I.locked) I.noLock = true; }, 900); } drag = [e.clientX, e.clientY]; } else if (!I.locked) drag = [e.clientX, e.clientY, 0]; press(e.button === 2 ? 'alt' : 'click'); });
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') return; I.down = false; drag = null; lift('click'); lift('alt'); });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; setP(e); const k = .0021 * I.sens; if (I.locked) { I.lx -= clampM(e.movementX) * k; I.ly -= clampM(e.movementY) * k * (I.invert ? -1 : 1); } else if (I.mode === 'fps' && drag) { I.lx -= (e.clientX - drag[0]) * k * 1.7; I.ly -= (e.clientY - drag[1]) * k * 1.7 * (I.invert ? -1 : 1); drag[0] = e.clientX; drag[1] = e.clientY; } });
  el.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('wheel', e => { if (I.mode !== 'none') I.wheel += Math.sign(e.deltaY); }, { passive: true });
  touch(root); if (G.phone) I.last = 'touch';
}
const clampM = v => Math.max(-160, Math.min(160, v || 0));
const setP = e => { I.sx = e.clientX; I.sy = e.clientY; I.px = e.clientX / innerWidth * 2 - 1; I.py = -(e.clientY / innerHeight) * 2 + 1; };
export function lock() { if (I.mode === 'fps' && !G.touch && el.requestPointerLock) { try { const p = el.requestPointerLock(); p?.catch?.(() => {}); } catch (e) {} } }
export function unlock() { if (document.pointerLockElement) { I.unlocking = true; document.exitPointerLock(); } }
export function mode(m) { if (I.mode === m) return; I.mode = m; if (stickEl && m !== 'fps') { halt(); if (stick) shut(); look = null; I.press = null; } I.taps.length = 0; I.hit.clear(); if (m === 'fps') { if (I.last !== 'touch') lock(); } else unlock(); document.body.classList.toggle('cur', m === 'cursor'); uiRoot.classList.toggle('pad-fps', m === 'fps'); uiRoot.classList.toggle('pad-cur', m === 'cursor'); }

/* ---- touch: one thumb walks, the other looks, and the buttons sit round the one that looks ---- */
const ICON = {
  use: '<path d="M9 12V5.5a1.5 1.5 0 013 0V11m0-1V4.2a1.5 1.5 0 013 0V11m0-.5V6a1.5 1.5 0 013 0v8.5c0 4-2.4 6.5-6 6.5-3 0-4.4-1.4-5.8-4L4 12.600a1.500 1.500 0 012.500-1.500L9 14"/>',
  run: '<path d="M13 4.500a1.500 1.500 0 103 0 1.500 1.500 0 00-3 0M6 11l3.500-3L13 9l-2 5 3.500 2.500L14 21M9 14l-1.500 3.500L4 18M14.500 11l2 1.500H20"/>',
  crouch: '<path d="M12 5v11m0 0l-4.500-4.500M12 16l4.500-4.500M5 20h14"/>', light: '<path d="M9.500 21.500h5V13l2-3.500h-9l2 3.500zM11.300 16h1.400M12 2.500v3M6.300 4l1.400 2.300M17.700 4l-1.400 2.300"/>', lamp: '<path d="M8 20h8M9 20v-9m6 9v-9M7.500 11h9M9.500 11c0-3 .5-5 2.500-7 2 2 2.500 4 2.500 7M12 13.500v4"/>', jump: '<path d="M12 19V8m0 0L7.500 12.500M12 8l4.500 4.500M5 4h14"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', throw: '<path d="M4 20c1-8 6-12 14-13m0 0l-4.500-3.500M18 7l-3 5"/>', bell: '<path d="M5 17h14l-1.500-2.500V10a5.500 5.500 0 00-11 0v4.500zM10 20h4"/>', drop: '<path d="M12 4v10m0 0l-4-4m4 4l4-4M5 19h14"/>', pose: '<circle cx="12" cy="4.500" r="2"/><path d="M12 7v7m0-5L6 6m6 3l6 3m-6 2l-4 6m4-6l4 6"/>', ping: '<circle cx="12" cy="12" r="2"/><path d="M7 17a7 7 0 010-10m10 0a7 7 0 010 10M4 20A11.300 11.300 0 014 4m16 0a11.300 11.300 0 010 16"/>', chat: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>', horn: '<path d="M4 10v4h3l6 4V6L7 10zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>', up: '<path d="M12 19V5m0 0l-6 6m6-6l6 6"/>', down: '<path d="M12 5v14m0 0l-6-6m6 6l6-6"/>', paper: '<path d="M6 3h9l4 4v14H6zM9 10h7M9 13.500h7M9 17h4"/>', mirror: '<rect x="3" y="7" width="18" height="8" rx="3"/><path d="M12 15v4"/>', brake: '<circle cx="12" cy="12" r="7"/><path d="M12 8v5m0 2.500v.1M3 7a11 11 0 000 10m18-10a11 11 0 010 10"/>', gas: '<path d="M7 21l3-17h4l3 17zM9 9h6M8.300 14h7.400"/>', knock: '<path d="M7 12V8.500a1.500 1.500 0 013 0V10m0-1.500v-1a1.500 1.500 0 013 0V10m0-2a1.500 1.500 0 013 0v2.500m0-1a1.500 1.500 0 013 0V15c0 3-2 5-5 5h-2c-3 0-5-2-5-5v-3M2.500 5l2 1.500M6.500 2.500l.8 2M2.500 9.500l1.800-.3"/>', foot: '<path d="M9 3v7l-3 5v3h9.500c2.500 0 4-.8 4-2.300 0-1.200-1-1.900-2.500-2.200L13 12.500V3M2 8h3M1.500 12H4"/>',
  /* the six ways to stand like a waxwork */ p1: '<circle cx="12" cy="4" r="2"/><path d="M12 6.500V14m0-5l5 2.500-3.500 2.500M12 9l-3 5m3 0l-2.500 7m2.500-7l2.500 7"/>', p2: '<circle cx="12" cy="4" r="2"/><path d="M12 6.500V14m0-5l5.500-6M12 9l-3 5m3 0l-2 7m2-7l2 7"/>', p3: '<circle cx="11" cy="4" r="2"/><path d="M11 6.500V14m0-5h9M11 9l-3.500 4.500M11 14l-4 7m4-7l4 7"/>', p4: '<circle cx="12" cy="4" r="2"/><path d="M12 6.500V14m0-5l4 3.500L13 6.800M12 9l-3.500 3.500 5 1M12 14l-2 7m2-7l2 7"/>', p5: '<circle cx="18" cy="8.500" r="2"/><path d="M15.500 9.500L9 12.500m3-1.500l3.500 5M9 12.500L6.500 21M9 12.500l4 3L12 21"/>', p6: '<circle cx="12" cy="4" r="2"/><path d="M12 6.500V14m0-5l5 2.500-3.500 2.500M12 9l-5 2.500L10.500 14m1.500 0l-2.500 7m2.500-7l2.500 7"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ICON.use}</svg>`; export { svg as icon };
const CAP = { run: 'Run', crouch: 'Crouch', light: 'Torch' };
/* which thumb does what, for when a game has to say so */
export const thumb = walk => !!I.lefty === !!walk ? 'right' : 'left';
const now = () => performance.now(), ndc = (x, y) => [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2];
/* a little knock you can feel. iPhones don't let a page do this, so nothing depends on it */
export const buzz = p => { if (I.buzz === false || I.last !== 'touch') return; try { navigator.vibrate?.(p); } catch (e) { } };
/* how far a thumb has to go to walk flat out. past that you run */
const reach = () => (G.phone ? 48 : 58) * (I.size || 1);
const walkSide = (x, y) => { const W = innerWidth, H = innerHeight, w = I.lefty ? W - x : x; return w < W * (W > H ? .42 : .5) && (!G.phone || y > H * (W > H ? .2 : .36)); };
const ringAt = (x, y) => { const h = stickEl.offsetWidth / 2 || 62; stickEl.style.transform = `translate(${(x - h).toFixed(1)}px,${(y - h).toFixed(1)}px)`; };
/* how much of each edge belongs to the phone: top, right, bottom, left */
let probe; I.edge = [0, 0, 0, 0]; const edges = () => { if (!probe) { probe = document.createElement('i'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:var(--st) var(--sr) var(--sb) var(--sl)'; document.body.append(probe); } const c = getComputedStyle(probe); I.edge = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(v => parseFloat(v) || 0); };
/* where the ring waits when nobody's touching it, so you can see where your thumb goes */
function restRing() { if (!stickEl) return; const k = I.size || 1, st = stickEl.offsetWidth / 2 || 62, x = (I.lefty ? I.edge[1] : I.edge[3]) + st + (innerWidth > innerHeight ? 22 : 12), y = innerHeight - I.edge[2] - st - (innerWidth > innerHeight ? 10 : 26) * k; ringAt(I.lefty ? innerWidth - x : x, y); nubEl.style.transform = ''; }
/* holding your finger on a thing. thumbs wobble, so once it's got hold it takes a proper pull to let go */
const off0 = f => Math.hypot((f.x ?? f.x0) - f.x0, (f.y ?? f.y0) - f.y0), gripped = f => f && f.held && I.grip && off0(f) < 34;
/* turning. slow is exact, and a flick goes most of the way round, because sometimes it's behind you */
function turn(f, x, y, t = now()) {
  const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy), ms = Math.max(4, t - f.lt), v = f.v = (f.v || 0) * .6 + d / ms * .4; f.x = x; f.y = y; f.lt = t; f.m += d; if (gripped(f)) return;
  const g = v < .1 ? .82 : 1 + Math.min(1, Math.max(0, v - .55) / 1.7) * .95, k = .0052 * I.sens * Math.min(1.5, 900 / innerWidth + .35) * g; I.lx -= dx * k; I.ly -= dy * k * .85 * (I.invert ? -1 : 1); I.turnT = t;
}
function shut() { stick = null; I.tx = I.ty = 0; I.trun = false; stickEl.classList.remove('on', 'fast', 'arm'); restRing(); }
export function halt() { if (!I.auto) return; I.auto = false; stickEl.classList.remove('auto'); if (!stick) restRing(); }
function touch(root) {
  stickEl = document.createElement('div'); stickEl.className = 'stick'; nubEl = document.createElement('i'); lockEl = document.createElement('b'); lockEl.innerHTML = svg('run'); stickEl.append(nubEl, lockEl); btnWrap = document.createElement('div'); btnWrap.className = 'pads'; root.append(stickEl, btnWrap);
  let curId = null;
  el.addEventListener('touchstart', e => {
    e.preventDefault(); I.last = 'touch'; document.body.classList.add('touch'); for (const t of e.changedTouches) {
      if (I.mode === 'cursor') { curId = t.identifier; setP(t); I.down = true; taps.push([I.px, I.py]); press('click'); continue; } if (I.mode !== 'fps') continue; const x = t.clientX, y = t.clientY;
      if (!stick && !I.seat && walkSide(x, y)) { halt(); stick = { id: t.identifier, ox: x, oy: y, x0: x, y0: y, t: now(), m: 0 }; ringAt(x, y); nubEl.style.transform = ''; stickEl.classList.add('on'); if (I.drive) { I.tx = 0; I.ty = 1; } }
      else if (!look) look = { id: t.identifier, x, y, x0: x, y0: y, t: now(), lt: now(), m: 0 };
    }
  }, { passive: false });
  el.addEventListener('touchmove', e => {
    e.preventDefault(); for (const t of e.changedTouches) {
      if (I.mode === 'cursor') { if (t.identifier === curId) setP(t); continue; } const x = t.clientX, y = t.clientY;
      if (stick && t.identifier === stick.id) {
        const R = reach(); let dx = x - stick.ox, dy = y - stick.oy, l = Math.hypot(dx, dy) || 1; stick.m = Math.max(stick.m, l); stick.x = x; stick.y = y; if (gripped(stick)) { I.tx = I.ty = 0; continue; }
        /* the wheel of a car: sideways steers, thumb down is gas, pull it towards you to brake */ if (I.drive) { const w = R * 1.25; if (Math.abs(dx) > w * 1.25) { stick.ox = x - Math.sign(dx) * w * 1.25; ringAt(stick.ox, stick.oy); dx = x - stick.ox; } const q = Math.max(-1, Math.min(1, dx / w)); I.tx = Math.sign(q) * Math.pow(Math.abs(q), 1.2); I.ty = dy > R * .7 ? -Math.min(1, .35 + (dy - R * .7) / R) : 1; I.trun = false; nubEl.style.transform = `translate(${Math.max(-R, Math.min(R, dx))}px,${Math.max(0, Math.min(R, dy))}px)`; stickEl.classList.toggle('fast', I.ty < 0); continue; }
        const dz = 5, k = Math.min(1, Math.max(0, l - dz) / (R - dz)), kk = k < 1 ? Math.pow(k, 1.3) : 1; I.tx = dx / l * kk; I.ty = -dy / l * kk; const was = I.trun; I.trun = l > R * (was ? 1.16 : 1.36); if (I.trun && !was) { buzz(8); standUp(); }
        /* straight up and well past the ring: let go there and you keep running */ const up = -(y - stick.y0), arm = I.trun && I.canLock !== false && up > R * 2.15 && Math.abs(x - stick.x0) < up * .75; if (arm !== stick.arm) { stick.arm = arm; stickEl.classList.toggle('arm', arm); if (arm) buzz(14); }
        /* the ring comes along if you drag it, so turning back never means travelling back first */ const far = R * 1.75; if (l > far && dy > -l * .8) { stick.ox += dx / l * (l - far); stick.oy += dy / l * (l - far); ringAt(stick.ox, stick.oy); }
        const m = Math.min(l, R * 1.08); nubEl.style.transform = `translate(${dx / l * m}px,${dy / l * m}px)`; stickEl.classList.toggle('fast', I.trun);
      } else if (look && t.identifier === look.id) turn(look, x, y);
    }
  }, { passive: false });
  const tapAt = f => { I.hit.add('tap'); I.tap = ndc(f.x ?? f.x0, f.y ?? f.y0); I.tapHeld = !!f.held && I.grip; };
  const end = e => { for (const t of e.changedTouches) { if (stick && t.identifier === stick.id) { const s = stick; if (e.type === 'touchend') { if (s.arm) { I.auto = true; stickEl.classList.add('auto'); } else if (s.m < 8 && now() - s.t < 230 && !I.drive) tapAt(s); } shut(); if (I.auto) ringAt(s.ox, s.oy); } if (look && t.identifier === look.id) { if (e.type === 'touchend' && look.m < 9 && now() - look.t < 260) tapAt(look); look = null; } if (t.identifier === curId) { curId = null; I.down = false; lift('click'); } } }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  G.onSize.push(place); place();
}
/* which buttons a game wants on glass: ['use','run',{id:'alt',icon:'throw',label:'Throw'}] */
export function pads(list = []) {
  btnWrap.innerHTML = ''; /* on a phone you run by pushing further, so that button can go */ if (G.phone) list = list.filter(b => b !== 'run');
  if (I.last === 'touch') I.btn.crouch = false;
  list.forEach((b, i) => {
    /* ducking is a tap to go down and a tap to get up, or down for as long as you hold it. your thumb's needed for other things */ const duck = b === 'crouch'; if (typeof b === 'string') b = { id: b }; const d = document.createElement('button'), big = b.id === 'use'; d.className = 'pad p' + i + (big ? ' big' : ''); d.dataset.id = b.id; d.setAttribute('aria-label', b.label || { use: 'Use', run: 'Run', crouch: 'Crouch', light: 'Torch' }[b.id] || b.id); d.innerHTML = `${big ? '<s></s>' : ''}${svg(b.icon || b.id)}<em>${b.cap || CAP[b.id] || ''}</em>`; d._b = b; let f = null;
    const on = e => { e.preventDefault(); I.last = 'touch'; document.body.classList.add('touch'); f = { x: e.clientX, y: e.clientY, lt: now(), t: now(), m: 0, up: d._down }; if (b.toggle) { I.btn[b.id] = !I.btn[b.id]; I.hit.add(b.id); d.classList.toggle('on', I.btn[b.id]); } else { press(b.id); d.classList.add('on'); } buzz(6); }, off = () => { const g = f; f = null; if (duck && g && !g.up && now() - g.t < 320) { d._down = true; return; } if (!g && d._down) return; d._down = false; if (!b.toggle) { lift(b.id); d.classList.remove('on'); } };
    /* a thumb that lands on a button can still turn your head */ const go = e => { if (!f || I.mode !== 'fps') return; if (f.m < 7) { f.m += Math.hypot(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; f.lt = now(); return; } turn(f, e.clientX, e.clientY); };
    d.addEventListener('pointerdown', on); d.addEventListener('pointermove', go); d.addEventListener('pointerup', off); d.addEventListener('pointercancel', off); d.addEventListener('pointerleave', off); d.addEventListener('contextmenu', e => e.preventDefault()); d.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); btnWrap.append(d);
  }); place();
}
/* running gets you up again */
function standUp() { const d = btnWrap.querySelector('[data-id=crouch]'); if (d?._down) { d._down = false; d.classList.remove('on'); lift('crouch'); } }
/* the big one goes under your thumb and the rest go round it. the torch is always in the same place */
const ARC = [[], [180], [180, 112], [180, 135, 90], [180, 135, 90, 157], [180, 135, 90, 157, 112]];
function place() {
  if (!btnWrap) return; edges(); const k = I.size || 1; uiRoot.style.setProperty('--k', k); uiRoot.classList.toggle('lefty', !!I.lefty); const ds = [...btnWrap.children], B = 78 * k, S = 56 * k, r = (B + S) / 2 + 9 * k, tall = innerHeight > innerWidth, cx = (tall ? 18 : 10) + B / 2, cy = (tall ? 24 : 8) + B / 2, first = ds[0]?.classList.contains('big') ? 1 : 0, A = [...ARC[Math.min(5, ds.length - first)] || []], at = ds.slice(first).map(d => d._b?.at ?? (d.dataset.id === 'light' && ds.length - first < 3 ? 112 : null)), left = A.filter(a => !at.includes(a)); at.forEach((a, i) => { if (a == null) at[i] = left.shift() ?? 90; });
  ds.forEach((d, i) => { if (!G.phone) { d.style.cssText = ''; return; } const big = first && !i, w = big ? B : S, a = (at[i - first] ?? 90) * Math.PI / 180, q = i - first > 2 ? r + S * .95 : r, x = big ? cx : cx - Math.cos(a) * q, y = big ? cy : cy + Math.sin(a) * q; d.style.cssText = `width:${w}px;height:${w}px;${I.lefty ? 'left' : 'right'}:calc(${(x - w / 2).toFixed(1)}px + var(${I.lefty ? '--sl' : '--sr'}));${I.lefty ? 'right' : 'left'}:auto;bottom:calc(${(y - w / 2).toFixed(1)}px + var(--sb))`; });
  if (!stick && !I.auto) restRing();
}
export { place as placePads };
/* the same button can mean something else for a while. the torch, when you're locked in a boot, is your foot */
export function padAs(id, icon, cap) { const d = btnWrap.querySelector(`[data-id="${id}"]`); if (!d || d._as === cap) return; d._as = cap; const b = d._b || {}, c = cap || b.cap || CAP[id] || ''; d.innerHTML = `${d.classList.contains('big') ? '<s></s>' : ''}${svg(icon || b.icon || id)}<em>${c}</em>`; d.setAttribute('aria-label', cap || b.label || c || id); }
export function padState(id, on, dim) { const d = btnWrap.querySelector(`[data-id="${id}"]`); if (d) { if (on != null) d.classList.toggle('on', on); if (dim != null) d.classList.toggle('dim', dim); } }
/* the big button wakes up when there's something to use, and fills up while you hold it */
let bigHot = null, bigK = -1, bigEl = null;
export function bigPad(hot, k = 0) { const d = btnWrap?.firstChild; if (!d?.classList.contains('big')) return; if (d !== bigEl) { bigEl = d; bigHot = null; bigK = -1; } if (hot !== bigHot) { bigHot = hot; d.classList.toggle('idle', !hot); } if (Math.abs(k - bigK) > .008) { bigK = k; d.style.setProperty('--u', k.toFixed(3)); } }
/* some games you sit still in, and one you drive. both change what the left thumb is for */
export function seat(v) { v = !!v; if (I.seat === v) return; I.seat = v; uiRoot.classList.toggle('seat', v); if (v && stickEl) { halt(); if (stick) shut(); } }
export function drive(v) { v = !!v; if (I.drive === v) return; I.drive = v; uiRoot.classList.toggle('drive', v); if (stickEl) { halt(); if (stick) shut(); } }

/* ---- turning by moving the phone. off until you ask for it ---- */
const Z = { q: null, on: false, asked: false };
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const rot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
function tilted(e) {
  if (e.beta == null || e.alpha == null) return; const D = Math.PI / 180, a = e.alpha * D / 2, b = e.beta * D / 2, g = -e.gamma * D / 2, so = -((screen.orientation?.angle ?? window.orientation ?? 0) * D) / 2, c1 = Math.cos(b), c2 = Math.cos(a), c3 = Math.cos(g), s1 = Math.sin(b), s2 = Math.sin(a), s3 = Math.sin(g);
  /* yaw, then pitch, then roll. then swing it round so the back of the phone is forwards, and allow for which way up it's held */ let q = [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3]; q = qmul(q, [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]); q = qmul(q, [0, 0, Math.sin(so), Math.cos(so)]);
  const f = rot(q, [0, 0, -1]), r = rot(q, [1, 0, 0]), yaw = Math.atan2(-f[0], -f[2]), pit = Math.asin(Math.max(-1, Math.min(1, f[1]))); I.roll = Math.asin(Math.max(-1, Math.min(1, -r[1]))); Z.live = now();
  if (Z.q && I.tilt && I.mode === 'fps' && !I.drive) { let dy = yaw - Z.q[0]; if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI; const dp = pit - Z.q[1]; /* pointing straight up or down, left and right stop meaning anything */ if (Math.abs(dy) < .6 && Math.abs(f[1]) < .93) I.lx += dy * 1.25; if (Math.abs(dp) < .6) I.ly += dp * 1.15; } Z.q = [yaw, pit];
}
/* has to be called from a real tap, or an iPhone says no without asking */
export async function tiltOn() { const E = window.DeviceOrientationEvent; if (!E) return false; if (Z.on) return true; try { if (E.requestPermission && await E.requestPermission() !== 'granted') return false; } catch (e) { return false; } Z.on = true; addEventListener('deviceorientation', tilted); return true; }
export const tiltLive = () => Z.on && now() - (Z.live || 0) < 1500;

/* read everything once per frame */
let gpPrev = [];
export function poll() {
  const k = I.keys, d = (a, b) => k.has(a) || k.has(b) ? 1 : 0; let x = d('KeyD', 'ArrowRight') - d('KeyA', 'ArrowLeft'), y = d('KeyW', 'ArrowUp') - d('KeyS', 'ArrowDown'); let run = !!I.btn.run; if (I.auto && (I.seat || I.btn.crouch || I.drive)) halt(); if (I.tx || I.ty) { x += I.tx; y += I.ty; run = run || I.trun; } else if (I.auto) { y += 1; run = true; } /* a finger that's stopped still is holding on to something */ const still = f => f && (gripped(f) || (f.m < 11 && now() - f.t > 190)), pr = still(look) ? look : still(stick) && !I.drive ? stick : null; I.pressed = !!pr && !pr.held; if (pr) pr.held = true; I.press = pr ? ndc(pr.x0, pr.y0) : null; const onLab = q => { if (!q || !I.lab) return false; const [a, b, c, e] = I.lab, X = (q[0] + 1) / 2 * innerWidth, Y = (1 - q[1]) / 2 * innerHeight; return X > a && X < c && Y > b && Y < e; }, tapL = I.hit.has('tap') && onLab(I.tap), holdL = onLab(I.press); if (!pr) I.grip = false; else if (holdL) I.grip = true;
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) { if (!p || !p.connected) continue; const dz = v => Math.abs(v) < .16 ? 0 : v; const ax = dz(p.axes[0] || 0), ay = dz(p.axes[1] || 0), rx = dz(p.axes[2] || 0), ry = dz(p.axes[3] || 0); if (ax || ay || rx || ry) I.last = 'pad'; x += ax; y -= ay; I.lx -= rx * Math.abs(rx) * .052 * I.sens; I.ly -= ry * Math.abs(ry) * .038 * I.sens * (I.invert ? -1 : 1); [['use', 0], ['crouch', 1], ['alt', 2], ['light', 3], ['alt2', 5], ['run', 10], ['click', 7]].forEach(([a, b]) => { const v = !!p.buttons[b]?.pressed; if (v && !gpPrev[b]) { press(a); I.last = 'pad'; } if (!v && gpPrev[b]) lift(a); gpPrev[b] = v; }); if (p.buttons[9]?.pressed && !gpPrev[9]) onPause(); gpPrev[9] = !!p.buttons[9]?.pressed; if (I.btn.run) run = true; break; }
  if (I.steer && I.tilt && tiltLive()) { const r = I.roll || 0; x += Math.sign(r) * Math.min(1, Math.max(0, Math.abs(r) - .05) / .42); } const l = Math.hypot(x, y); if (I.drive) { x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y)); } else if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y; I.run = run; I.use = !!I.btn.use || holdL || (I.mode === 'fps' && !!I.btn.click); I.used = I.hit.has('use') || (I.mode === 'fps' && (I.hit.has('click') || (I.hit.has('tap') && (!I.aim || tapL)))); I.crouch = !!I.btn.crouch;
}
export function endPoll() { I.hit.clear(); taps.length = 0; I.lx = I.ly = 0; I.wheel = 0; }
export function clearInput() { I.keys.clear(); I.btn = {}; I.hit.clear(); taps.length = 0; I.tx = I.ty = 0; I.trun = false; stick = look = null; I.press = null; if (stickEl) { halt(); shut(); for (const d of btnWrap.children) { d._down = false; d.classList.remove('on'); } } }
export const keyName = a => I.last === 'touch' ? '' : I.last === 'pad' ? { use: 'A', light: 'Y', alt: 'X', crouch: 'B' }[a] || '' : { use: 'E', light: 'F', alt: 'Q', alt2: 'R', crouch: 'C', jump: 'Space', drop: 'G', run: 'Shift' }[a] || a.toUpperCase();
