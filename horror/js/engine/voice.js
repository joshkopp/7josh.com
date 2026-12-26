/* talking out loud. it's off until you turn it on, and then only the people in your room can hear you, from wherever you're standing.
   the things in the games can hear you too. some of them copy: they play back a second or two of somebody they heard earlier.
   those clips live in memory on the machines in the room and go when the room does. nothing is ever sent anywhere else or kept. */
import { A, unlock, graph, sfx, voice as speak } from './audio.js';
import { G, clamp, damp } from './core.js';
import { ICE } from './net.js';

export const V = { on: false, mute: false, level: 0, floor: .004, copy: true, room: null, lines: new Map(), who: new Map(), err: '', onChange: null };
let stream = null, track = null, mine = null, tap = null;
const buf = new Float32Array(1024), session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } };
export const canTalk = () => !!(navigator.mediaDevices?.getUserMedia);

/* 0 to 1, once the hiss of the room has been taken off */
function loud(o, an, dt) { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; const r = Math.sqrt(s / buf.length); o.floor = Math.min(.02, damp(o.floor, r, r < o.floor ? 4 : .04, dt)); const v = clamp((r - o.floor * 2.4 - .004) / .1); o.level = damp(o.level, v, v > o.level ? 24 : 8, dt); return r; }

export async function micOn(o = {}) {
  if (V.on) return true; V.err = ''; if (!canTalk()) { V.err = 'This browser won\u2019t share a microphone.'; return false; }
  unlock(); session('play-and-record'); try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { session('playback'); V.err = e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this site in your browser, then try again.' : 'Couldn\u2019t find a microphone.'; return false; }
  track = stream.getAudioTracks()[0]; track.onended = () => micOff(); if (o.copy != null) V.copy = o.copy; const g = graph(); if (g) { mine = { src: g.ctx.createMediaStreamSource(stream), an: g.ctx.createAnalyser() }; mine.an.fftSize = 1024; mine.src.connect(mine.an); }
  V.on = true; V.mute = false; for (const id of V.who.keys()) line(id); tell(); for (const l of V.lines.values()) l.feed(); V.onChange?.(); return true;
}
export function micOff() { if (!V.on) return; V.on = false; V.level = 0; mine?.src.disconnect(); mine = null; stream?.getTracks().forEach(t => t.stop()); stream = track = null; session('playback'); tell(); for (const l of V.lines.values()) l.feed(); V.onChange?.(); }
export function mute(v = !V.mute) { if (!V.on) return; V.mute = v; if (track) track.enabled = !v; tell(); V.onChange?.(); }

/* ---- the room ---- */
const flag = () => ({ on: V.on && !V.mute ? 1 : V.on ? 2 : 0, copy: V.copy ? 1 : 0 });
function tell(id) { const R = V.room; if (!R) return; const f = flag(); if (id) R.whisper(id, 'mic', f); else (R.people || []).forEach(p => p.id !== R.me && R.whisper(p.id, 'mic', f)); }
export function join(R) {
  if (V.room === R) return; leave(); V.room = R; R.on.vs = (d, id) => (V.lines.get(id) || line(id))?.note(d); R.on.mic = (f, id) => { const was = V.who.get(id); V.who.set(id, f); if (!f.copy) V.lines.get(id)?.forget(); if (f.on || V.on) line(id); if (!was) tell(id); V.onChange?.(); };
  R.crowd = l => { for (const p of l) if (p.id !== R.me && !V.who.has(p.id)) { V.who.set(p.id, null); if (V.on) tell(p.id); } for (const id of [...V.who.keys()]) if (!l.some(p => p.id === id)) { V.who.delete(id); V.lines.get(id)?.close(); V.lines.delete(id); } }; R.onClose = () => { if (V.room === R) leave(); }; if (R.people) R.crowd(R.people);
}
export function leave() { for (const l of V.lines.values()) l.close(); V.lines.clear(); V.who.clear(); V.room = null; }
function line(id) { let l = V.lines.get(id); if (!l && window.RTCPeerConnection && V.room && !new URLSearchParams(location.search).has('nortc')) V.lines.set(id, l = new Line(id)); return l; }

/* one voice. whoever has the lower name rings first */
class Line {
  constructor(id) { Object.assign(this, { id, level: 0, floor: .004, clips: [], rec: [], quiet: 0, first: V.room.me < id }); this.ring(); }
  ring() {
    const pc = this.pc = new RTCPeerConnection({ iceServers: ICE }); this.ice = []; this.sd = false; pc.onicecandidate = e => e.candidate && this.say({ ice: e.candidate.toJSON() }); pc.ontrack = e => this.hear(e.track); pc.onconnectionstatechange = () => { if (pc === this.pc && pc.connectionState === 'connected') this.fails = 0; if (pc === this.pc && pc.connectionState === 'failed') this.fails = (this.fails || 0) + 1; if (pc === this.pc && pc.connectionState === 'failed' && this.first && !this.dead) setTimeout(() => { if (!this.dead && pc === this.pc) { pc.close(); this.ring(); } }, 1500); };
    if (this.first) { this.tx = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; this.feed(); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => this.say({ sdp: pc.localDescription })).catch(() => { }); }
  }
  say(d) { V.room?.whisper(this.id, 'vs', d); }
  async note(d) {
    try {
      if (d.sdp) { if (d.sdp.type === 'offer' && this.sd) { this.pc.close(); this.ring(); } const pc = this.pc; await pc.setRemoteDescription(d.sdp); this.sd = true; if (d.sdp.type === 'offer') { const t = pc.getTransceivers()[0]; t.direction = 'sendrecv'; this.tx = t.sender; await this.feed(); await pc.setLocalDescription(await pc.createAnswer()); this.say({ sdp: pc.localDescription }); } for (const c of this.ice.splice(0)) pc.addIceCandidate(c).catch(() => { }); }
      else if (d.ice) { if (this.sd) this.pc.addIceCandidate(d.ice).catch(() => { }); else this.ice.push(d.ice); }
    } catch (e) { }
  }
  feed() { return this.tx?.replaceTrack(V.on ? track : null).catch(() => { }); }
  hear(tr) {
    this.unplug(); unlock(); const g = graph(); if (!g) return; const c = g.ctx, st = new MediaStream([tr]); /* some browsers won't let a voice through unless something is also "playing" it */ const el = this.el = new Audio(); el.muted = true; el.srcObject = st; el.play?.().catch(() => { });
    const n = this.n = { src: c.createMediaStreamSource(st), an: c.createAnalyser(), hp: c.createBiquadFilter(), lp: c.createBiquadFilter(), g: c.createGain(), p: c.createPanner(), w: c.createGain() }; n.an.fftSize = 1024; n.hp.type = 'highpass'; n.hp.frequency.value = 20; n.lp.type = 'lowpass'; n.lp.frequency.value = 20000; n.g.gain.value = 0; n.p.panningModel = 'HRTF'; n.p.rolloffFactor = 0; n.w.gain.value = .1;
    n.src.connect(n.an); n.src.connect(n.hp); n.hp.connect(n.lp); n.lp.connect(n.g); n.g.connect(n.p); n.p.connect(g.talk); n.g.connect(n.w); n.w.connect(g.talkW); listen(this, c, n.src);
  }
  /* where it's coming from and how much of it gets here. k is 0 to 1 */
  place(x, y, z, k = 1, o = {}) { this.put = true; const n = this.n; if (!n) return; const t = A.ctx.currentTime, p = n.p; if (p.positionX) { p.positionX.setTargetAtTime(x, t, .03); p.positionY.setTargetAtTime(y, t, .03); p.positionZ.setTargetAtTime(z, t, .03); } else p.setPosition(x, y, z); n.g.gain.setTargetAtTime(k * 1.5, t, o.cut ? .02 : .06); n.lp.frequency.setTargetAtTime(o.lp || 20000, t, .08); n.hp.frequency.setTargetAtTime(o.hp || 20, t, .08); n.w.gain.setTargetAtTime(o.wet ?? .1, t, .1); }
  /* keep the last few things they said, if they don't mind */
  chunk(b) { if (!V.who.get(this.id)?.copy) return; const on = this.level > .2; if (on) { this.rec.push(b); this.quiet = 0; this.hot = (this.hot || 0) + 1; } else if (this.rec.length) { this.rec.push(b); if (++this.quiet > 6) this.keep(); } if (this.rec.length > 58) this.keep(); }
  keep() { const r = this.rec, h = this.hot; this.rec = []; this.hot = this.quiet = 0; if (h < 8 || !A.ctx) return; const n = r.reduce((a, b) => a + b.length, 0), b = A.ctx.createBuffer(1, n, A.ctx.sampleRate), d = b.getChannelData(0); let o = 0, m = 0; for (const c of r) { d.set(c, o); o += c.length; } for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); const f = Math.min(1500, n >> 2); for (let i = 0; i < n; i++) d[i] *= .75 / (m || 1) * Math.min(1, i / f, (n - i) / f); if (this.clips.length < 6) this.clips.push(b); else this.clips[Math.floor(Math.random() * 6)] = b; }
  forget() { this.clips = []; this.rec = []; }
  unplug() { try { this.tapN?.disconnect(); this.n?.src.disconnect(); this.n?.p.disconnect(); this.n?.w.disconnect(); if (this.el) { this.el.srcObject = null; } } catch (e) { } this.n = this.tapN = null; }
  close() { this.dead = true; this.forget(); this.unplug(); try { this.pc.close(); } catch (e) { } }
}
/* a little reel that hands over sound as it goes past */
const REEL = 'registerProcessor("reel",class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const c=i[0][0];if(c){this.b.set(c,this.n);this.n+=c.length;if(this.n>=2048){this.port.postMessage(this.b.slice(0));this.n=0}}return true}})';
async function listen(l, c, src) { if (!c.audioWorklet) return; try { await (tap ||= c.audioWorklet.addModule(URL.createObjectURL(new Blob([REEL], { type: 'text/javascript' })))); if (l.dead || l.n?.src !== src) return; const w = l.tapN = new AudioWorkletNode(c, 'reel', { numberOfOutputs: 0 }); w.port.onmessage = e => l.chunk(e.data); src.connect(w); } catch (e) { } }

/* once a frame */
export function hark(dt) {
  if (mine && A.ctx) { if (V.mute) V.level = 0; else loud(V, mine.an, dt); } const c = G.cam.matrixWorld.elements;
  for (const l of V.lines.values()) { if (l.n) loud(l, l.n.an, dt); /* nobody said where they are, so they're right here */ if (!l.put) { l.place(c[12], c[13], c[14] + .01, 1); } l.put = false; }
}
/* something does an impression of somebody. a real one if it's heard them, and if not it has a go anyway */
const TRY = [n => `${n}?`, n => `${n}. over here`, () => 'over here', () => 'wait for me', () => 'is that you?', n => `help me, ${n}`, () => 'come and look at this', () => 'it\u2019s gone. come out'];
export function mimic(id, i, name, p, o = {}) {
  const l = V.lines.get(id)?.clips; if (l?.length && A.ctx) { const b = l[Math.floor(Math.random() * l.length)]; sfx('', { buf: b, x: p.x, y: (p.y || 0) + 1.5, z: p.z, v: o.v ?? 1, rate: o.rate || .91 + Math.random() * .06, exact: true, hrtf: true, ref: 3.4, roll: .9, lp: 4600, wet: 1.7 }); return b.duration; }
  return speak(TRY[Math.floor(Math.random() * TRY.length)](name || 'hello'), { x: p.x, y: (p.y || 0) + 1.5, z: p.z, v: o.v ?? .9, pitch: 96 + (i * 37 % 90), speed: .82, wob: .03, ref: 3.4, lp: 3600, wet: 1.6 });
}
