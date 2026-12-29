/* Beam page, part 5 of 6: short messages as sound.
   The parts are plain scripts, loaded in this order, and share their top-level names. */
'use strict';

/* ---------- audio mode: short messages as sound, on six channels ---------- */
const AU = { tab: 'send', ch: 0, ctx: null, playing: null, stream: null, node: null, listener: null, inbox: [] };
const CH_HINT = ['low and easy to hear', 'a bright chirp', 'high', 'very high', 'a thin whistle', 'a faint whine most adults barely hear'];
for (let i = 0; i < BeamAudio.CHANNELS; i++) {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.ch = i; b.textContent = i + 1;
  b.setAttribute('aria-checked', i === 0); $('aChan').appendChild(b);
}
function audioCtx(kind) {
  // iPhones: 'playback' plays even with the silent switch on; listening needs 'play-and-record'
  try { if (navigator.audioSession) navigator.audioSession.type = kind; } catch (_) {}
  if (!AU.ctx) {
    try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { AU.ctx = null; }
  }
  if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {});
  return AU.ctx;
}
function setChan(ch) {
  AU.ch = ch;
  $('aChan').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', +b.dataset.ch === ch));
  const lo = BeamAudio.band(ch).p2, hi = BeamAudio.band(ch).p1;
  $('aChanHint').textContent = `Channel ${ch + 1}: ${CH_HINT[ch]} (${(lo / 1000).toFixed(1)}–${(hi / 1000).toFixed(1)} kHz).`;
  if (AU.listener) makeListener();
}
$('aChan').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setChan(+b.dataset.ch); });
$('aTab').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  AU.tab = b.dataset.tab;
  $('aTab').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
  $('aSendBox').hidden = AU.tab !== 'send'; $('aListenBox').hidden = AU.tab !== 'listen';
  $('aMsg').textContent = '';
  if (AU.tab === 'send') stopListening();
});
$('goAudio').addEventListener('click', openAudio);
function openAudio() { show('vAudio'); setChan(AU.ch); aCount(); }
function stopAudio() { stopListening(); if (AU.playing) { AU.playing.stop(); AU.playing = null; } }

// --- send
const enc = new TextEncoder();
function room() { return BeamAudio.MAX - 1 - ($('aCode').value ? 4 : 0); } // bytes of text that fit
function aCount() {
  const used = enc.encode($('aText').value).length, left = room() - used;
  $('aCount').textContent = left < 0 ? `${-left} too many` : `${left} left, plays for about ${Math.max(1, Math.round(BeamAudio.seconds(Math.max(1, used) + 1 + ($('aCode').value ? 4 : 0))))} s`;
  $('aCount').classList.toggle('over', left < 0);
}
$('aText').addEventListener('input', aCount);
$('aCode').addEventListener('input', () => { aCount(); reopenInbox(); });
$('aPlay').addEventListener('click', async () => {
  const ctx = audioCtx('playback');
  if (AU.playing) { AU.playing.stop(); AU.playing = null; endPlay(); return; }
  const text = $('aText').value.trim();
  $('aMsg').textContent = '';
  if (!text) { $('aMsg').textContent = 'Type a message first.'; return; }
  if (enc.encode(text).length > room()) { $('aMsg').textContent = 'That message is too long. Shorten it a little.'; return; }
  if (!ctx) { $('aMsg').textContent = 'This browser can\'t play sound here.'; return; }
  let payload;
  try { payload = await BeamAudio.seal(text, $('aCode').value); }
  catch (_) { $('aMsg').textContent = 'Codes need a secure page. Open 7josh.com/beam.'; return; }
  const p = AU.playing = BeamAudio.play(ctx, payload, AU.ch, 0.5);
  $('aPlay').textContent = 'Stop'; $('aSendStat').hidden = false;
  const bar = $('aSendBar'), t0 = performance.now();
  (function tick() {
    if (AU.playing !== p) return;
    const f = Math.min(1, (performance.now() - t0) / 1000 / (p.seconds + 0.05));
    bar.style.width = (f * 100) + '%';
    if (f < 1) requestAnimationFrame(tick); else { AU.playing = null; endPlay(); }
  })();
});
function endPlay() { $('aPlay').textContent = 'Play it'; $('aSendStat').hidden = true; $('aSendBar').style.width = '0'; }

// --- listen
function aStat(html) { $('aStat').hidden = !html; $('aStat').innerHTML = html || ''; }
function makeListener() {
  const ctx = AU.ctx;
  AU.listener = new BeamAudio.Listener(ctx.sampleRate, AU.ch, {
    onStart: () => aStat('<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>Hearing a message</span><div class="prog"><i id="aBar"></i></div>'),
    onProgress: f => { const b = $('aBar'); if (b) b.style.width = (f * 100).toFixed(0) + '%'; },
    onMessage: payload => { listening(); addMessage(payload); },
    onFail: () => { aStat('<span>Missed part of that one. Ask them to play it again, a bit louder.</span>'); setTimeout(() => { if (AU.listener) listening(); }, 3500); }
  });
  listening();
}
function listening() { aStat(`<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>Listening on channel ${AU.ch + 1}</span>`); }
$('aListen').addEventListener('click', async () => {
  if (AU.stream) { stopListening(); return; }
  const ctx = audioCtx('play-and-record');
  $('aMsg').textContent = '';
  if (!ctx || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('aMsg').textContent = 'This browser can\'t use the microphone here.'; return; }
  try {
    AU.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (_) { $('aMsg').textContent = 'Listening needs the microphone. Allow it, then try again.'; return; }
  if ($('vAudio').hidden || AU.tab !== 'listen') { stopListening(); return; }
  const src = ctx.createMediaStreamSource(AU.stream);
  makeListener();
  try {
    await ctx.audioWorklet.addModule('/beam/mic.js');
    AU.node = new AudioWorkletNode(ctx, 'beam-mic');
    AU.node.port.onmessage = e => AU.listener && AU.listener.push(e.data);
  } catch (_) {
    AU.node = ctx.createScriptProcessor(2048, 1, 1);
    AU.node.onaudioprocess = e => AU.listener && AU.listener.push(e.inputBuffer.getChannelData(0));
  }
  const mute = ctx.createGain(); mute.gain.value = 0;
  src.connect(AU.node); AU.node.connect(mute); mute.connect(ctx.destination);
  $('aListen').textContent = 'Stop listening';
  keepAwake(true);
});
function stopListening() {
  AU.listener = null;
  try { AU.node && AU.node.disconnect(); } catch (_) {}
  AU.node = null;
  if (AU.stream) { AU.stream.getTracks().forEach(t => t.stop()); AU.stream = null; keepAwake(false); }
  $('aListen').textContent = 'Start listening';
  aStat('');
}
async function addMessage(payload) {
  const item = { payload, ch: AU.ch, at: new Date(), li: document.createElement('li') };
  AU.inbox.unshift(item);
  $('aInbox').prepend(item.li);
  if (navigator.vibrate) navigator.vibrate(20);
  await render(item);
}
async function render(item) {
  let r;
  try { r = await BeamAudio.open(item.payload, $('aCode').value); } catch (_) { r = { locked: true }; }
  const when = item.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  item.li.className = r.locked ? 'locked' : '';
  item.li.innerHTML = '';
  const meta = document.createElement('small');
  meta.textContent = `Channel ${item.ch + 1}, ${when}`;
  item.li.appendChild(meta);
  item.li.appendChild(document.createTextNode(r.locked ? (r.wrong ? 'Locked. That code doesn\'t open it.' : 'Locked. Type the secret code above to read it.') : r.text));
}
let reopenT = 0;
function reopenInbox() { clearTimeout(reopenT); reopenT = setTimeout(() => AU.inbox.forEach(render), 300); }
