/* keyboard, mouse, touch and gamepad all end up as the same few numbers */
import { G } from './core.js';

export const I = { mx: 0, my: 0, lx: 0, ly: 0, run: false, crouch: false, use: false, px: 0, py: 0, sx: 0, sy: 0, down: false, mode: 'none', locked: false, sens: 1, invert: false, keys: new Set(), hit: new Set(), btn: {}, wheel: 0, last: 'kb' };
const MAP = { KeyE: 'use', KeyF: 'light', ShiftLeft: 'run', ShiftRight: 'run', KeyC: 'crouch', ControlLeft: 'crouch', Space: 'jump', KeyQ: 'alt', KeyR: 'alt2', Tab: 'tab', KeyG: 'drop', KeyT: 'chat', KeyV: 'mic', KeyX: 'point', KeyB: 'move', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5', Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9' };
let el, onPause = () => {}, stick = null, look = null, ox = 0, oy = 0, drag = null, uiRoot, stickEl, nubEl, btnWrap;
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
  touch(root);
}
const clampM = v => Math.max(-160, Math.min(160, v || 0));
const setP = e => { I.sx = e.clientX; I.sy = e.clientY; I.px = e.clientX / innerWidth * 2 - 1; I.py = -(e.clientY / innerHeight) * 2 + 1; };
export function lock() { if (I.mode === 'fps' && !G.touch && el.requestPointerLock) { try { const p = el.requestPointerLock(); p?.catch?.(() => {}); } catch (e) {} } }
export function unlock() { if (document.pointerLockElement) { I.unlocking = true; document.exitPointerLock(); } }
export function mode(m) { if (I.mode === m) return; I.mode = m; I.taps.length = 0; I.hit.clear(); if (m === 'fps') { if (I.last !== 'touch') lock(); } else unlock(); document.body.classList.toggle('cur', m === 'cursor'); uiRoot.classList.toggle('pad-fps', m === 'fps'); uiRoot.classList.toggle('pad-cur', m === 'cursor'); }

/* ---- touch: left thumb walks, right thumb looks, buttons on the right edge ---- */
const ICON = {
  use: '<path d="M9 12V5.5a1.5 1.5 0 013 0V11m0-1V4.2a1.5 1.5 0 013 0V11m0-.5V6a1.5 1.5 0 013 0v8.5c0 4-2.4 6.5-6 6.5-3 0-4.4-1.4-5.8-4L4 12.600a1.500 1.500 0 012.500-1.500L9 14"/>',
  run: '<path d="M13 4.500a1.500 1.500 0 103 0 1.500 1.500 0 00-3 0M6 11l3.500-3L13 9l-2 5 3.500 2.500L14 21M9 14l-1.500 3.500L4 18M14.500 11l2 1.500H20"/>',
  crouch: '<path d="M12 5v11m0 0l-4.500-4.500M12 16l4.500-4.500M5 20h14"/>', light: '<path d="M4 9h7l5-3.500v13L11 15H4zM19 9l2-1.500M19 12h2.500M19 15l2 1.500"/>', jump: '<path d="M12 19V8m0 0L7.500 12.500M12 8l4.500 4.500M5 4h14"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', throw: '<path d="M4 20c1-8 6-12 14-13m0 0l-4.500-3.500M18 7l-3 5"/>', bell: '<path d="M5 17h14l-1.500-2.500V10a5.500 5.500 0 00-11 0v4.500zM10 20h4"/>', drop: '<path d="M12 4v10m0 0l-4-4m4 4l4-4M5 19h14"/>', pose: '<circle cx="12" cy="4.500" r="2"/><path d="M12 7v7m0-5L6 6m6 3l6 3m-6 2l-4 6m4-6l4 6"/>', ping: '<circle cx="12" cy="12" r="2"/><path d="M7 17a7 7 0 010-10m10 0a7 7 0 010 10M4 20A11.300 11.300 0 014 4m16 0a11.300 11.300 0 010 16"/>', chat: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>', horn: '<path d="M4 10v4h3l6 4V6L7 10zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>', up: '<path d="M12 19V5m0 0l-6 6m6-6l6 6"/>', down: '<path d="M12 5v14m0 0l-6-6m6 6l6-6"/>', paper: '<path d="M6 3h9l4 4v14H6zM9 10h7M9 13.500h7M9 17h4"/>', mirror: '<rect x="3" y="7" width="18" height="8" rx="3"/><path d="M12 15v4"/>', brake: '<circle cx="12" cy="12" r="7"/><path d="M12 8v5m0 2.500v.1M3 7a11 11 0 000 10m18-10a11 11 0 010 10"/>', gas: '<path d="M7 21l3-17h4l3 17zM9 9h6M8.300 14h7.400"/>'
};
function touch(root) {
  stickEl = document.createElement('div'); stickEl.className = 'stick'; nubEl = document.createElement('i'); stickEl.append(nubEl); btnWrap = document.createElement('div'); btnWrap.className = 'pads'; root.append(stickEl, btnWrap);
  const R = 58; let curId = null;
  el.addEventListener('touchstart', e => { e.preventDefault(); I.last = 'touch'; document.body.classList.add('touch'); for (const t of e.changedTouches) { if (I.mode === 'cursor') { curId = t.identifier; setP(t); I.down = true; taps.push([I.px, I.py]); press('click'); continue; } if (I.mode !== 'fps') continue; const left = t.clientX < innerWidth * .42; if (left && !stick) { stick = t.identifier; ox = t.clientX; oy = t.clientY; stickEl.style.transform = `translate(${ox - 62}px,${oy - 62}px)`; stickEl.classList.add('on'); nubEl.style.transform = ''; } else if (!look) { look = { id: t.identifier, x: t.clientX, y: t.clientY, t: performance.now(), m: 0 }; } } }, { passive: false });
  el.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { if (I.mode === 'cursor') { if (t.identifier === curId) setP(t); continue; } if (t.identifier === stick) { let dx = t.clientX - ox, dy = t.clientY - oy; const l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / R); I.tx = dx / l * k; I.ty = -dy / l * k; I.trun = l > R * 1.22; const m = Math.min(l, R * 1.1); nubEl.style.transform = `translate(${dx / l * m}px,${dy / l * m}px)`; stickEl.classList.toggle('fast', I.trun); } else if (look && t.identifier === look.id) { const dx = t.clientX - look.x, dy = t.clientY - look.y; look.x = t.clientX; look.y = t.clientY; look.m += Math.abs(dx) + Math.abs(dy); const k = .0052 * I.sens * Math.min(1.5, 900 / innerWidth + .35); I.lx -= dx * k; I.ly -= dy * k * .85 * (I.invert ? -1 : 1); } } }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { if (t.identifier === stick) { stick = null; I.tx = I.ty = 0; I.trun = false; stickEl.classList.remove('on', 'fast'); } if (look && t.identifier === look.id) { if (look.m < 9 && performance.now() - look.t < 260) { I.hit.add('tap'); I.tap = [look.x / innerWidth * 2 - 1, 1 - look.y / innerHeight * 2]; } look = null; } if (t.identifier === curId) { curId = null; I.down = false; lift('click'); } } }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
/* which buttons a game wants on glass: ['use','run',{id:'alt',icon:'throw',label:'Throw'}] */
export function pads(list = []) {
  btnWrap.innerHTML = ''; list.forEach((b, i) => { if (typeof b === 'string') b = { id: b }; const d = document.createElement('button'); d.className = 'pad p' + i + (b.id === 'use' ? ' big' : ''); d.dataset.id = b.id; d.setAttribute('aria-label', b.label || b.id); d.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[b.icon || b.id] || ICON.use}</svg>`; const on = e => { e.preventDefault(); I.last = 'touch'; document.body.classList.add('touch'); if (b.toggle) { I.btn[b.id] = !I.btn[b.id]; I.hit.add(b.id); d.classList.toggle('on', I.btn[b.id]); } else { press(b.id); d.classList.add('on'); } }, off = () => { if (!b.toggle) { lift(b.id); d.classList.remove('on'); } }; d.addEventListener('pointerdown', on); d.addEventListener('pointerup', off); d.addEventListener('pointercancel', off); d.addEventListener('pointerleave', off); btnWrap.append(d); });
}
export function padState(id, on, dim) { const d = btnWrap.querySelector(`[data-id="${id}"]`); if (d) { if (on != null) d.classList.toggle('on', on); if (dim != null) d.classList.toggle('dim', dim); } }

/* read everything once per frame */
let gpPrev = [];
export function poll() {
  const k = I.keys, d = (a, b) => k.has(a) || k.has(b) ? 1 : 0; let x = d('KeyD', 'ArrowRight') - d('KeyA', 'ArrowLeft'), y = d('KeyW', 'ArrowUp') - d('KeyS', 'ArrowDown'); let run = !!I.btn.run; if (I.tx || I.ty) { x += I.tx; y += I.ty; run = run || I.trun; }
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) { if (!p || !p.connected) continue; const dz = v => Math.abs(v) < .16 ? 0 : v; const ax = dz(p.axes[0] || 0), ay = dz(p.axes[1] || 0), rx = dz(p.axes[2] || 0), ry = dz(p.axes[3] || 0); if (ax || ay || rx || ry) I.last = 'pad'; x += ax; y -= ay; I.lx -= rx * Math.abs(rx) * .052 * I.sens; I.ly -= ry * Math.abs(ry) * .038 * I.sens * (I.invert ? -1 : 1); [['use', 0], ['crouch', 1], ['alt', 2], ['light', 3], ['alt2', 5], ['run', 10], ['click', 7]].forEach(([a, b]) => { const v = !!p.buttons[b]?.pressed; if (v && !gpPrev[b]) { press(a); I.last = 'pad'; } if (!v && gpPrev[b]) lift(a); gpPrev[b] = v; }); if (p.buttons[9]?.pressed && !gpPrev[9]) onPause(); gpPrev[9] = !!p.buttons[9]?.pressed; if (I.btn.run) run = true; break; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y; I.run = run; I.use = !!I.btn.use || (I.mode === 'fps' && !!I.btn.click); I.used = I.hit.has('use') || (I.mode === 'fps' && (I.hit.has('click') || I.hit.has('tap'))); I.crouch = !!I.btn.crouch;
}
export function endPoll() { I.hit.clear(); taps.length = 0; I.lx = I.ly = 0; I.wheel = 0; }
export function clearInput() { I.keys.clear(); I.btn = {}; I.hit.clear(); taps.length = 0; I.tx = I.ty = 0; I.trun = false; stick = look = null; stickEl?.classList.remove('on'); }
export const keyName = a => I.last === 'touch' ? '' : I.last === 'pad' ? { use: 'A', light: 'Y', alt: 'X', crouch: 'B' }[a] || '' : { use: 'E', light: 'F', alt: 'Q', alt2: 'R', crouch: 'C', jump: 'Space', drop: 'G', run: 'Shift' }[a] || a.toUpperCase();
