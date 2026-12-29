/* Beam page, part 6 of 6: what to open first, and working offline.
   The parts are plain scripts, loaded in this order, and share their top-level names. */
'use strict';

new MutationObserver(speedChanged).observe($('speed'), { attributes: true, attributeFilter: ['aria-checked'], subtree: true });
speedChanged();

/* ---------- opened from a scanned code: start receiving straight away ---------- */
const pk = location.hash.length > 20 ? B.parse(location.hash) : null;
if (pk) {
  history.replaceState(null, '', location.pathname);
  startRecv(pk);
} else if (location.hash === '#r' || location.hash === '#debug') {
  if (location.hash === '#debug') DBG.on = true;
  history.replaceState(null, '', location.pathname);
  startRecv();
} else if (location.hash === '#audio') {
  history.replaceState(null, '', location.pathname);
  openAudio();
} else {
  show('vHome');
}

/* ---------- offline: keep a copy of Beam on this device ---------- */
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/beam-sw.js', { scope: '/' }).then(() => navigator.serviceWorker.ready).then(() => {
    $('offline').hidden = false;
  }).catch(() => {});
}
// for tests
window.beamDebug = { S, A, R, MODES, LADDER, onPhoneStatus, take, AU, DBG, PV };
