/* Beam page, part 2 of 6: switching between screens, the start screen, the speed picker, and how the
   controls make room for the code. The parts are plain scripts, loaded in this order, and share their
   top-level names. */
'use strict';

/* ---------- dark and light ---------- */
const root = document.documentElement;
function sayFlip() { $('flip').setAttribute('aria-pressed', root.classList.contains('neg')); }
$('flip').addEventListener('click', () => {
  const on = !root.classList.contains('neg');
  neg7(on); sayFlip();
  try { localStorage.setItem('j7-neg', on ? '1' : '0'); } catch (_) {}
});
addEventListener('pageshow', e => { if (e.persisted) try { neg7(localStorage.getItem('j7-neg') === '1'); sayFlip(); } catch (_) {} }); // back from a page where it was switched
sayFlip();

/* ---------- views ---------- */
const views = ['vHome', 'vPick', 'vBeam', 'vRecv', 'vDone', 'vAudio'];
let nowShowing = '';
function show(v) {
  views.forEach(id => { $(id).hidden = id !== v; });
  const chrome = v === 'vHome' || v === 'vPick' || v === 'vDone' || v === 'vAudio';
  $('hdr').hidden = !chrome; $('ftr').hidden = !chrome;
  // sending and receiving are always dark, and so is the browser around them
  root.classList.toggle('dark', !chrome);
  document.querySelector('meta[name=theme-color]').content = chrome && root.classList.contains('neg') ? '#ffffff' : '#000000';
  if (v === 'vHome') fitHome(); else demo.stop();
  if (v === 'vBeam') { fillRates(); pickOpen(false); runClock(); }
  if (v === 'vRecv') watchCamera();
  // the button that was just pressed is gone: keyboards and screen readers go on from the new screen
  if (nowShowing && nowShowing !== v) $(v).focus({ preventScroll: true });
  nowShowing = v;
  window.scrollTo(0, 0);
}
views.forEach(id => { $(id).tabIndex = -1; });
document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', home));
function home() { stopBeam(); stopRecv(); stopAudio(); show('vHome'); }
if (mobile) $('pick').prepend($('goRecv')); // on a phone receiving comes first
(mobile ? $('goRecv') : $('goSend')).classList.add('pri');
function say(text, kind = '') { $('pickMsg').className = 'msg ' + kind; $('pickMsg').textContent = text; }
$('goSend').addEventListener('click', () => { $('textBox').hidden = true; show('vPick'); say(''); });
$('goRecv').addEventListener('click', () => startRecv());
$('maxSize').textContent = fmtBytes(MAX_BYTES).replace('.0 ', ' ');
// a file or some text: one at a time
new MutationObserver(() => {
  const text = !$('textBox').hidden;
  $('drop').hidden = text;
  $('textToggle').textContent = text ? 'Send a file instead' : 'Send text or a link instead';
}).observe($('textBox'), { attributes: true, attributeFilter: ['hidden'] });

/* ---------- start screen: the title and the live code ---------- */
// The title is as wide as its column whatever font it ends up in, and the code is a whole number of
// screen pixels a module, so it stays sharp.
function fitHome() {
  if ($('vHome').hidden) return;
  const h = $('title'), word = h.firstElementChild, box = h.parentElement;
  const cv = $('demo'), db = $('demoBox'), live = getComputedStyle(db).display !== 'none';
  cv.style.display = 'none';
  h.style.setProperty('--h1', '100px');
  const wide = h.clientWidth / word.getBoundingClientRect().width * 100, side = box.clientWidth > innerWidth * 0.8;
  const tall = innerHeight * (innerHeight < 480 ? 0.9 : side ? 0.44 : 0.5);
  h.style.setProperty('--h1', Math.floor(Math.min(wide * 0.995, tall)) + 'px');
  cv.style.display = '';
  if (!live) { demo.stop(); return; }
  const cs = getComputedStyle(db), dpr = window.devicePixelRatio || 1, n = cv.width;
  const w = db.clientWidth - parseFloat(cs.paddingLeft) * 2, room = db.clientHeight - parseFloat(cs.paddingTop) * 2 - db.lastElementChild.offsetHeight;
  const stacked = side ? Math.min(w, 460) : Math.min(w, room);
  cv.style.width = cv.style.height = Math.max(1, Math.floor(stacked * dpr / n)) * n / dpr + 'px';
  onPixels(cv);
  demo.start();
}
addEventListener('resize', fitHome);
// Centering can put a code between two pixels of the screen, and then some of its modules come out a pixel
// wider than others. This moves it onto whole pixels (by less than one).
function onPixels(cv) {
  const dpr = window.devicePixelRatio || 1;
  cv.style.left = cv.style.top = '0px';
  const r = cv.getBoundingClientRect();
  cv.style.left = Math.round(r.left * dpr) / dpr - r.left + 'px';
  cv.style.top = Math.round((r.top + scrollY) * dpr) / dpr - r.top - scrollY + 'px';
}
if (document.fonts) document.fonts.ready.then(fitHome);
// a real beam of a short message
const demo = (() => {
  let enc = null, id = 0, timer = 0;
  const cv = $('demo');
  function tick() {
    if (!enc) {
      const msg = new TextEncoder().encode('You just received this by light. Now open 7josh.com/beam on a computer and send yourself a file.');
      enc = new B.Encoder(B.packBlob({ kind: 1, name: 'Message', type: 'text/plain', size: msg.length }, msg), B.UNIT_S);
    }
    const n = qrUnits(); paint(qrFor(enc.textUnits(id, n)), cv); id += n;
  }
  return {
    start() { if (!timer) { tick(); timer = setInterval(tick, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1500 : 400); } },
    stop() { clearInterval(timer); timer = 0; }
  };
})();

/* ---------- sending: room for the code ---------- */
// send.js calls this right before it measures the room for the code. In landscape the controls stand in
// a rail beside it. The rail gets what the code can't use: as wide as possible without making a module
// of the code smaller than it would be next to the narrowest rail.
// Where a rail of 112 px makes the modules at least a quarter bigger, it's that narrow (Ludicrous at 1024x768).
const RAIL = { tight: 112, min: 146, max: 340, pick: 330 };
function roomForCode(w, h) {
  const el = $('vBeam');
  if (S.fill || innerWidth < innerHeight) {
    el.style.removeProperty('--rail');
    // the reminder on how to leave Fill goes beside a square code, not on it
    $('fillTip').classList.toggle('aside', w === h && innerWidth - innerHeight > 400);
    return;
  }
  const cs = getComputedStyle(el), dpr = window.devicePixelRatio || 1;
  const W = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4, H = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4;
  const fit = r => Math.max(1, Math.floor(Math.min((W - r) * dpr / w, H * dpr / h)));
  const min = fit(RAIL.tight) >= fit(RAIL.min) * 1.25 ? RAIL.tight : RAIL.min, mod = fit(min);
  let rail = Math.max(min, Math.min(RAIL.max, Math.floor(W - mod * w / dpr)));
  if (rail < 240 && rail > 180) rail = 180; // between narrow and roomy the rail only looks lost
  if (!$('picker').hidden) rail = Math.max(rail, RAIL.pick);
  el.style.setProperty('--rail', rail + 'px');
}
window.roomForCode = roomForCode;
// The controls can change height by themselves (a longer hint, the offer of a smaller photo). Only when
// that changes the size of the code is it laid out again.
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => {
    if ($('vBeam').hidden || !S.enc) return;
    const box = $('qrbox').getBoundingClientRect(), dpr = window.devicePixelRatio || 1, [a, b] = codeSize(), [w, h] = S.rot ? [b, a] : [a, b];
    const mod = Math.max(1, Math.floor(Math.min((box.width - 4) * dpr / w, (box.height - 4) * dpr / h)));
    if ($('qr').width !== mod * w) layout();
    onPixels($('qr'));
  });
  ro.observe($('qrbox')); ro.observe($('qr'));
}

/* ---------- sending: picking a speed ---------- */
// what each mode carries comes from the running code, not from a list
let rated = false;
function perSec(mode) { return fmtBytes(Math.round(modeRate(mode) * B.UNIT_S)) + '/s'; }
function fillRates() {
  if (rated) return;
  rated = true;
  $('speed').querySelectorAll('button').forEach(b => { if (b.dataset.mode !== 'auto') b.lastElementChild.textContent = perSec(MODES[b.dataset.mode]); });
}
function pickOpen(on) {
  if ($('picker').hidden === !on) return;
  const back = !on && $('picker').contains(document.activeElement);
  $('picker').hidden = !on;
  $('side').classList.toggle('pickon', on);
  $('speedBtn').setAttribute('aria-expanded', on);
  if (on) { const c = $('speed').querySelector('[aria-checked=true]'); if (c) c.focus({ focusVisible: false }); }
  else if (back) $('speedBtn').focus();
  if (S.enc) layout();
}
$('speedBtn').addEventListener('click', () => pickOpen($('picker').hidden));
$('speed').addEventListener('click', e => { if (e.target.closest('button')) setTimeout(() => pickOpen(false)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('picker').hidden) pickOpen(false); });
$('autoBtn').addEventListener('click', () => { $('speed').querySelector('[data-mode=auto]').click(); });
// The button says which speed is on, and Auto is offered until it's on, or refused, or somebody picked
// a speed by hand. (Speeds also change without a tap: a refused microphone, a new transfer.)
let autoTried = false;
function speedChanged() {
  const c = $('speed').querySelector('[aria-checked=true]'), mode = c ? c.dataset.mode : 'normal';
  $('speedNow').textContent = c ? c.firstElementChild.textContent : '';
  if (mode === 'auto') autoTried = true;
  $('autoBtn').hidden = mode !== 'normal' || picked === 'normal' || (autoTried && picked === null);
}

/* ---------- groups where one choice is on: arrow keys move, one stop for Tab ---------- */
function radios(box, choose) {
  const all = () => [...box.querySelectorAll('[role=radio]')];
  const sync = () => { const l = all(), on = l.find(b => b.getAttribute('aria-checked') === 'true') || l[0]; l.forEach(b => { b.tabIndex = b === on ? 0 : -1; }); };
  box.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], l = all(), i = l.indexOf(document.activeElement);
    if (!d || i < 0) return;
    e.preventDefault();
    const b = l[(i + d + l.length) % l.length];
    b.focus();
    if (choose) b.click(); // the speeds wait for Enter: one of them asks for the microphone
  });
  new MutationObserver(sync).observe(box, { attributes: true, attributeFilter: ['aria-checked'], subtree: true, childList: true });
  sync();
}
radios($('speed'), false); radios($('aTab'), true); radios($('aChan'), true);

/* ---------- sending: how long it's been ---------- */
let clock = 0;
function runClock() {
  clearInterval(clock);
  const tick = () => {
    if ($('vBeam').hidden) { clearInterval(clock); return; }
    $('bFor').textContent = fmtTime(S.started ? (performance.now() - S.started) / 1000 : 0);
  };
  tick(); clock = setInterval(tick, 1000);
}

/* ---------- receiving: before the camera runs, and the phone's voice ---------- */
let camWait = 0, camTimer = 0;
const TIP = { start: 'Starting the camera', allow: 'Allow the camera when your browser asks', aim: 'Point at the code on the other screen' };
function watchCamera() {
  $('vRecv').classList.toggle('live', !!R.stream);
  $('rSound').hidden = true;
  clearTimeout(camWait); clearInterval(camTimer);
  camWait = setTimeout(() => { if (!R.stream && !R.early.length && $('rErr').hidden) setTip(TIP.allow); }, 1400);
  // An Auto sender listens for this phone, but a phone may only make sound after a tap. A phone that
  // came here from a scanned code hasn't had one, so ask for it.
  camTimer = setInterval(() => {
    if ($('vRecv').hidden) { clearInterval(camTimer); return; }
    $('rSound').hidden = !(R.on && R.listening && performance.now() - R.listening < 3000 && !(R.actx && R.actx.state === 'running'));
  }, 500);
}
$('cam').addEventListener('playing', () => {
  $('vRecv').classList.add('live');
  if ($('rTip').textContent === TIP.start || $('rTip').textContent === TIP.allow) setTip(TIP.aim);
});
