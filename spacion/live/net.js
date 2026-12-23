/* rooms. a few notes go through supabase so devices can find each other, then each camera talks straight to the map.
   same idea as the horror games' net.js, cut down to one-way traffic: cameras talk, the map listens */
const SB = 'nvfxdzxdlizznrknmunl.supabase.co', KEY = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC', Q = new URLSearchParams(location.search), LOCAL = Q.get('net') === 'local', NORTC = Q.has('nortc');
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], AZ = 'BCDFGHJKLMNPQRSTVWXZ', VER = 1;
export const newCode = () => { const r = crypto.getRandomValues(new Uint32Array(5)); return [...r].map(v => AZ[v % AZ.length]).join(''); }, cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
const now = () => performance.now() / 1000;

class Local { constructor(t, on, open) { this.c = new BroadcastChannel('spacion.' + t); this.c.onmessage = e => on(JSON.parse(e.data)); setTimeout(open, 5); } send(m) { this.c.postMessage(JSON.stringify(m)); } close() { this.c.close(); } }
class Wire {
  constructor(t, on, open, bad) { Object.assign(this, { t: 'realtime:spacion-' + t, on, open, bad, n: 1, q: [], tries: 0 }); this.dial(); }
  dial() {
    const w = this.w = new WebSocket(`wss://${SB}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`); this.up = false;
    w.onopen = () => { this.jr = String(this.n++); this.raw('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }, this.jr); clearInterval(this.hb); this.hb = setInterval(() => w.readyState === 1 && w.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(this.n++) })), 25000); };
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== this.t) return; if (m.event === 'phx_reply' && m.ref === this.jr) { if (m.payload?.status === 'ok') { this.up = true; this.tries = 0; this.q.splice(0).forEach(x => this.send(x)); this.open?.(); this.open = null; } } else if (m.event === 'broadcast') this.on(m.payload?.payload); };
    /* keep trying for as long as the page is open: a phone walking between rooms drops off all the time */
    w.onclose = () => { this.up = false; clearInterval(this.hb); if (this.dead) return; if (++this.tries === 4) this.bad?.(); setTimeout(() => !this.dead && this.dial(), Math.min(8000, 400 * 2 ** this.tries)); }; w.onerror = () => { };
  }
  raw(event, payload, ref) { this.w.readyState === 1 && this.w.send(JSON.stringify({ topic: this.t, event, payload, ref: ref || String(this.n++), join_ref: this.jr })); }
  send(m) { if (!this.up) { if (this.q.length < 40) this.q.push(m); return; } this.raw('broadcast', { type: 'broadcast', event: 'm', payload: m }); }
  close() { this.dead = true; clearInterval(this.hb); try { this.w.close(); } catch (e) { } }
}

/* one direct line. two channels: one that never loses anything, one that never waits */
class Line {
  constructor(sig, hear, up) { Object.assign(this, { sig, hear, onup: up, up: false, born: now(), heard: now(), ice: [], wait: [] }); }
  start(first) {
    if (NORTC || !window.RTCPeerConnection || this.pc) return; const pc = this.pc = new RTCPeerConnection({ iceServers: ICE }); let t = 0;
    pc.onicecandidate = e => { if (!e.candidate) return; this.ice.push(e.candidate.toJSON()); if (!t) t = setTimeout(() => { t = 0; this.sig({ ice: this.ice.splice(0) }); }, 120); };
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.set(false); };
    const hook = c => { c.onmessage = e => { this.heard = now(); try { this.hear(JSON.parse(e.data), true); } catch (x) { console.error(x); } }; c.onopen = () => this.set(this.a?.readyState === 'open' && this.b?.readyState === 'open'); c.onclose = () => this.set(false); };
    if (first) { hook(this.a = pc.createDataChannel('a')); hook(this.b = pc.createDataChannel('b', { ordered: false, maxRetransmits: 0 })); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => this.sig({ sdp: pc.localDescription })).catch(() => { }); }
    else pc.ondatachannel = e => { this[e.channel.label] = e.channel; hook(e.channel); if (e.channel.readyState === 'open') e.channel.onopen(); };
  }
  set(v) { if (this.up !== v) { this.up = v; this.onup?.(v); } }
  async note(d) { try { if (d.sdp && this.pc && d.sdp.type === 'offer' && this.sd) { this.pc.close(); this.pc = null; this.sd = false; this.set(false); } this.start(false); const pc = this.pc; if (!pc) return; if (d.sdp) { await pc.setRemoteDescription(d.sdp); this.sd = true; this.wait.splice(0).forEach(c => pc.addIceCandidate(c).catch(() => { })); if (d.sdp.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); this.sig({ sdp: pc.localDescription }); } } if (d.ice) for (const c of d.ice) this.sd ? pc.addIceCandidate(c).catch(() => { }) : this.wait.push(c); } catch (e) { } }
  send(m, must) { const c = must ? this.a : this.b; if (!this.up || c?.readyState !== 'open') return false; if (!must && c.bufferedAmount > 30000) return true; try { c.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
  close() { try { this.pc?.close(); } catch (e) { } }
}

/* the map's side. on: ready, bad, join(id, name), left(id), see(id, message), how(id) */
export class Hub {
  constructor(code, on) { Object.assign(this, { code, on, me: 'map' + Math.random().toString(36).slice(2, 9), cams: new Map() }); this.wire = new (LOCAL ? Local : Wire)(code, m => this.got(m), () => { this.say(null, 'who', 0); this.tm = setTimeout(() => { this.live = true; on.ready?.(); this.say(null, 'here', 0); }, LOCAL ? 80 : 700); }, () => on.bad?.('net')); this.iv = setInterval(() => this.beat(), 500); this.bye = () => { this.say(null, 'gone', 0); }; addEventListener('pagehide', this.bye); }
  say(to, k, d) { this.wire.send({ f: this.me, to, k, d }); }
  got(m) {
    if (!m || m.f === this.me || (m.to && m.to !== this.me)) return; const { f, k, d } = m; if (k === 'who' && this.live) { this.say(f, 'taken', 0); return; } if (k === 'taken' && !this.live) { clearTimeout(this.tm); this.on.bad?.('taken'); return; } if (!this.live) return;
    if (k === 'hi') { if (d?.v !== VER) { this.say(f, 'no', 'old'); return; } const had = this.cams.get(f); if (!had && this.cams.size >= 6) { this.say(f, 'no', 'full'); return; } if (!had) { const c = { id: f, name: String(d.name || 'Camera').slice(0, 22), off: null, rtt: 9, n: 0, heard: now() }; c.line = new Line(s => this.say(f, 'rtc', s), x => this.take(c, x, true), () => this.on.how?.(f)); this.cams.set(f, c); this.on.join?.(f, c.name); } this.say(f, 'ok', 0); return; }
    const c = this.cams.get(f); if (!c) { if (k === 'x' || k === 'rtc') this.say(f, 'again', 0); return; } c.heard = now(); if (k === 'rtc') c.line.note(d); else if (k === 'x') this.take(c, d, false); else if (k === 'bye') this.lose(f);
  }
  /* clocks: ask what time it is there, and believe the answers that came back quickest */
  take(c, x, direct) { c.heard = now(); if (x.pong != null) { const t = now(), rtt = t - x.pong, off = x.t - (t + x.pong) / 2; if (c.off != null && Math.abs(off - c.off) > .15 + rtt) { c.pings = []; c.off = off; } /* its clock jumped */ (c.pings ||= []).push([rtt, off]); if (c.pings.length > 24) c.pings.shift(); const b = c.pings.slice().sort((a, b) => a[0] - b[0]).slice(0, 3); c.rtt = b[0][0]; const o = b.reduce((a, p) => a + p[1], 0) / b.length; c.off = c.off == null || Math.abs(o - c.off) > .25 ? o : c.off + (o - c.off) * .3; return; } if (x.t != null && c.off != null) x.at = x.t - c.off; this.on.see?.(c.id, x, direct); }
  beat() { const t = now(); for (const [id, c] of this.cams) { if (t - c.heard > 9) { this.lose(id); continue; } if (t - (c.ask || 0) > (c.pings?.length > 8 ? 2 : .4)) { c.ask = t; const m = { ping: t }; if (!c.line.send(m, true)) this.say(id, 'x', m); } } }
  tell(id, m) { const c = this.cams.get(id); if (c && !c.line.send(m, true)) this.say(id, 'x', m); }
  lose(id, kick) { const c = this.cams.get(id); if (!c) return; if (kick) this.say(id, 'no', 'kick'); c.line.close(); this.cams.delete(id); this.on.left?.(id); }
  close() { this.bye(); clearInterval(this.iv); clearTimeout(this.tm); removeEventListener('pagehide', this.bye); for (const c of this.cams.values()) c.line.close(); setTimeout(() => this.wire.close(), 100); }
}

/* a camera's side. on: in, out(why), tell(message), how(direct) */
export class Spoke {
  constructor(code, id, name, on) { Object.assign(this, { code, me: id, name, on, inn: false, last: 0 }); this.fresh(); this.wire = new (LOCAL ? Local : Wire)(code, m => this.got(m), () => this.hi(), () => on.out?.('net')); this.iv = setInterval(() => this.beat(), 1200); this.bye = () => { this.say('bye', 0); }; addEventListener('pagehide', this.bye); }
  fresh() { this.line?.close(); this.line = new Line(s => this.say('rtc', s), m => this.hear(m), v => this.on.how?.(v)); }
  say(k, d) { this.wire.send({ f: this.me, to: this.map || null, k, d }); }
  hi() { if (!this.no) this.wire.send({ f: this.me, to: null, k: 'hi', d: { v: VER, name: this.name } }); }
  got(m) { if (!m || m.f === this.me || (m.to && m.to !== this.me)) return; const { f, k, d } = m; if (!String(f).startsWith('map')) return; this.heard = now(); if (k === 'ok') { const same = this.map === f && this.inn; this.map = f; if (!same) { this.inn = true; this.asked = 0; this.fresh(); this.line.start(true); this.on.in?.(); } } else if (k === 'no') { this.no = d; this.inn = false; this.on.out?.(d); } else if (k === 'here' || (k === 'again' && f === this.map)) { this.inn = false; this.hi(); } else if (f !== this.map) return; else if (k === 'gone') { this.inn = false; this.on.out?.('gone'); } else if (k === 'rtc') this.line.note(d); else if (k === 'x') this.hear(d); }
  hear(m) { this.heard = now(); if (m.ping != null) { const r = { pong: m.ping, t: now() }; if (!this.line.send(r, true)) this.say('x', r); return; } this.on.tell?.(m); }
  beat() { if (this.no) return; if (this.inn && now() - this.heard > 9) { this.inn = false; this.on.out?.('gone'); } if (!this.inn) { this.hi(); if (++this.asked === 5) this.on.out?.('none'); return; } if (!this.line.up && now() - this.line.born > 14) { this.fresh(); this.line.start(true); } }
  asked = 0;
  /* every frame goes straight across. if there's no straight line, a few a second go the long way */
  send(m, must) { if (!this.inn) return; if (this.line.send(m, must)) return; const t = now(); if (must || t - this.last > .22) { if (!must) this.last = t; this.say('x', m); } }
  close() { this.bye(); clearInterval(this.iv); removeEventListener('pagehide', this.bye); this.line.close(); setTimeout(() => this.wire.close(), 100); }
}
