/* rooms. supabase carries the first few notes between players, then everyone talks straight to whoever made the room */
const SB = 'nvfxdzxdlizznrknmunl.supabase.co', KEY = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC';
const LOCAL = new URLSearchParams(location.search).get('net') === 'local', NORTC = new URLSearchParams(location.search).has('nortc');
export const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], AZ = 'BCDFGHJKLMNPQRSTVWXZ';
export const VER = 3, newCode = () => Array.from({ length: 4 }, () => AZ[Math.floor(Math.random() * AZ.length)]).join(''), cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const rid = () => Math.random().toString(36).slice(2, 10), now = () => performance.now() / 1000;

/* both of these just shout to everyone on the same topic */
class Local { constructor(t, on, open) { this.c = new BroadcastChannel('m20.' + t); this.c.onmessage = e => on(JSON.parse(e.data)); setTimeout(open, 5); } send(m) { this.c.postMessage(JSON.stringify(m)); } close() { this.c.close(); } }
class Wire {
  constructor(t, on, open, bad) { Object.assign(this, { t: 'realtime:horror-' + t, on, open, bad, n: 1, q: [], tries: 0 }); this.dial(); }
  dial() {
    const w = this.w = new WebSocket(`wss://${SB}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`); this.up = false; w.onopen = () => { this.jr = String(this.n++); this.raw('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }, this.jr); clearInterval(this.hb); this.hb = setInterval(() => w.readyState === 1 && w.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(this.n++) })), 25000); };
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== this.t) return; if (m.event === 'phx_reply' && m.ref === this.jr) { if (m.payload?.status === 'ok') { this.up = true; this.tries = 0; this.q.splice(0).forEach(x => this.send(x)); this.open?.(); this.open = null; } else this.fail(); } else if (m.event === 'broadcast') this.on(m.payload?.payload); };
    w.onclose = () => { this.up = false; clearInterval(this.hb); if (this.dead) return; if (++this.tries > 4) this.fail(); else setTimeout(() => !this.dead && this.dial(), 400 * 2 ** this.tries); }; w.onerror = () => { };
  }
  fail() { if (!this.dead) { this.close(); this.bad?.(); } }
  raw(event, payload, ref) { this.w.readyState === 1 && this.w.send(JSON.stringify({ topic: this.t, event, payload, ref: ref || String(this.n++), join_ref: this.jr })); }
  send(m) { if (!this.up) { if (this.q.length < 60) this.q.push(m); return; } this.raw('broadcast', { type: 'broadcast', event: 'm', payload: m }); }
  close() { this.dead = true; clearInterval(this.hb); try { this.w.close(); } catch (e) { } }
}

/* one line between the host and one player. orders and resends what matters, throws away what doesn't */
class Peer {
  constructor(room, id) { Object.assign(this, { room, id, out: [], keep: [], seq: 0, got: 0, held: new Map(), heard: now(), born: now(), last: 0, lastR: 0, up: false, ping: 0 }); }
  rtc(first) {
    if (NORTC || !window.RTCPeerConnection || this.pc) return; const pc = this.pc = new RTCPeerConnection({ iceServers: ICE }), ice = []; let t = 0; const note = d => this.room.sig(this.id, 'rtc', d);
    pc.onicecandidate = e => { if (!e.candidate) return; ice.push(e.candidate.toJSON()); if (!t) t = setTimeout(() => { t = 0; note({ ice: ice.splice(0) }); }, 120); }; const hook = c => { c.binaryType = 'arraybuffer'; c.onmessage = e => { try { this.take(JSON.parse(e.data)); } catch (x) { console.error(x); } }; c.onopen = () => { if (this.r?.readyState === 'open' && this.u?.readyState === 'open') { this.up = true; this.lastR = 0; } }; c.onclose = () => { this.up = false; }; };
    if (first) { this.r = pc.createDataChannel('r'); this.u = pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 }); hook(this.r); hook(this.u); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => note({ sdp: pc.localDescription })).catch(() => { }); } else pc.ondatachannel = e => { this[e.channel.label] = e.channel; hook(e.channel); e.channel.readyState === 'open' && e.channel.onopen(); };
  }
  async note(d) { try { if (!this.pc) this.rtc(false); const pc = this.pc; if (!pc) return; if (d.sdp) { await pc.setRemoteDescription(d.sdp); (this.wait || []).forEach(c => pc.addIceCandidate(c).catch(() => { })); this.wait = null; this.sd = true; if (d.sdp.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); this.room.sig(this.id, 'rtc', { sdp: pc.localDescription }); } } if (d.ice) for (const c of d.ice) this.sd ? pc.addIceCandidate(c).catch(() => { }) : (this.wait ||= []).push(c); } catch (e) { } }
  send(k, d) { this.out.push([++this.seq, k, d]); }
  fast(k, d) { if (this.up && this.u.bufferedAmount < 40000) this.u.send(JSON.stringify({ f: 1, k, d })); else if (!this.up) (this.slow ||= {})[k] = d; }
  pump(t) {
    if (this.up) { if (this.out.length || (this.keep.length && t - this.lastR > 1.5) || t - this.last > 1) { const m = this.keep.length && t - this.lastR > 1.5 ? [...this.keep, ...this.out] : this.out; this.keep.push(...this.out); this.out = []; this.last = this.lastR = t; try { this.r.send(JSON.stringify({ a: this.got, m, t })); } catch (e) { this.up = false; } } }
    else if (t - this.last > (t - this.born > 5 ? .17 : .25) && (this.out.length || this.slow || t - this.last > 1.2)) { const re = this.keep.length && t - this.lastR > 1.1; const m = re ? [...this.keep, ...this.out] : this.out; if (m.length) this.lastR = t; this.keep.push(...this.out); this.out = []; const s = this.slow; this.slow = null; this.last = t; this.room.sig(this.id, 'd', { a: this.got, m, s, t }); }
  }
  take(p) { this.heard = now(); if (p.f) { this.room.hear(this, p.k, p.d, true); return; } if (p.a != null) while (this.keep.length && this.keep[0][0] <= p.a) this.keep.shift(); if (p.s) for (const k in p.s) this.room.hear(this, k, p.s[k], true); for (const m of p.m || []) if (m[0] > this.got && !this.held.has(m[0])) this.held.set(m[0], m); while (this.held.has(this.got + 1)) { const m = this.held.get(++this.got); this.held.delete(m[0]); this.room.hear(this, m[1], m[2], false); } }
  close() { this.gone = true; try { this.pc?.close(); } catch (e) { } }
}

export class Room {
  /* o: {host, code, name, max, info} */
  constructor(o) {
    Object.assign(this, { me: rid(), peers: new Map(), on: {}, state: 'open', max: 8, names: new Map(), busy: false }, o); this.names.set(this.me, this.name); const W = LOCAL ? Local : Wire; this.wire = new W(this.code, m => this.got(m), () => this.opened(), () => { if (this.state === 'room' && this.peers.size && this.direct) return; this.fire('bad', 'net'); });
    this.iv = setInterval(() => this.pump(), 33); this.bye = () => this.close(); addEventListener('pagehide', this.bye);
  }
  opened() { if (this.host) { this.sig(null, 'who', 0); this.tm = setTimeout(() => { this.state = 'room'; this.fire('ready'); }, LOCAL ? 60 : 650); } else { const say = () => { if (this.state !== 'open' || this.dead) return; if (++this.asked > 7) { this.fire('bad', 'none'); return; } this.sig(null, 'hi', { name: this.name, v: VER }); setTimeout(say, 1100); }; this.asked = 0; say(); } }
  sig(to, k, d) { this.wire.send({ f: this.me, to, k, d }); }
  got(m) {
    if (!m || m.f === this.me || (m.to && m.to !== this.me) || this.dead) return; const { f, k, d } = m;
    if (this.host) {
      if (k === 'who') { this.sig(f, 'taken', 0); return; } if (k === 'taken') { clearTimeout(this.tm); this.fire('bad', 'taken'); return; }
      if (k === 'hi') { if (d.v !== VER) { this.sig(f, 'no', 'old'); return; } if (!this.peers.has(f)) { if (this.peers.size + 1 >= this.max) { this.sig(f, 'no', 'full'); return; } this.peers.set(f, new Peer(this, f)); this.names.set(f, String(d.name || 'Player').slice(0, 14)); this.fire('join', f); this.list(); } this.sig(f, 'ok', { busy: this.busy, info: this.info }); return; }
    } else { if (k === 'ok' && this.state === 'open') { this.state = 'room'; this.hid = f; this.info = d.info; this.busy = d.busy; const p = new Peer(this, f); this.peers.set(f, p); p.rtc(true); this.fire('ready'); return; } if (k === 'no' && this.state === 'open') { this.state = 'no'; this.fire('bad', d); return; } if (k === 'ok') return; }
    const p = this.peers.get(f); if (!p) { if (k === 'd' || k === 'rtc') this.sig(f, 'lost', 0); return; } if (k === 'rtc') p.note(d); else if (k === 'd') p.take(d); else if (k === 'bye') this.lose(f, 'left'); else if (k === 'lost' && !this.host) this.lose(f, 'lost');
  }
  pump() { const t = now(), gap = t - (this.lp || t); this.lp = t; /* if this machine was the one that stalled, that's nobody else's fault */ for (const [id, p] of this.peers) { if (gap > 1.2) p.heard += gap; p.pump(t); if (t - p.heard > (this.slow ? 60 : 14)) this.lose(id, 'lost'); } }
  lose(id, why) { const p = this.peers.get(id); if (!p) return; p.close(); this.peers.delete(id); if (this.host) { this.names.delete(id); this.fire('left', id); this.list(); } else this.fire('bad', why === 'left' ? 'hostleft' : 'lost'); }
  list() { const l = [...this.names].map(([id, name]) => ({ id, name })); this.people = l; this.all('who', l); this.crowd?.(l); this.fire('who', l); }
  hear(p, k, d, fast) {
    /* notes from one guest to another go by way of the host. only ever about microphones */ if ((k === 'via' || k === 'from') && !['vs', 'mic'].includes(d?.[1])) return; if (k === 'via' && this.host) { if (d[0] === this.me) this.fire(d[1], d[2], p.id); else this.to(d[0], 'from', [p.id, d[1], d[2]]); return; } if (k === 'from' && !this.host) { this.fire(d[1], d[2], d[0]); return; }
    if (k === 'who' && !this.host) { this.people = d; this.names = new Map(d.map(x => [x.id, x.name])); this.crowd?.(d); } this.fire(k, d, p.id, fast);
  }
  whisper(id, k, d) { if (id === this.me) return; if (this.host) this.to(id, k, d); else if (id === this.hid) this.up(k, d); else this.up('via', [id, k, d]); }
  fire(k, ...a) { const f = this.on[k]; if (f) f(...a); }
  to(id, k, d) { this.peers.get(id)?.send(k, d); } all(k, d) { for (const p of this.peers.values()) p.send(k, d); } up(k, d) { this.peers.get(this.hid)?.send(k, d); }
  fastAll(k, d) { for (const p of this.peers.values()) p.fast(k, d); } fastUp(k, d) { this.peers.get(this.hid)?.fast(k, d); }
  get direct() { return [...this.peers.values()].every(p => p.up); }
  close() { if (this.dead) return; this.sig(null, 'bye', 0); this.dead = true; clearInterval(this.iv); clearTimeout(this.tm); this.onClose?.(); removeEventListener('pagehide', this.bye); for (const p of this.peers.values()) p.close(); setTimeout(() => this.wire.close(), 80); }
}

/* who is sitting where for one game. room is null when it's just you */
export class Session {
  constructor(o) { Object.assign(this, { room: null, host: true, me: 0, seats: [], seed: 1, opt: {} }, o); this.solo = !this.room; }
  static solo(name, bots, names, opt) { return new Session({ seats: [{ name: name || 'You', id: 'me' }, ...Array.from({ length: bots }, (_, i) => ({ name: names[i % names.length], bot: true }))], seed: Math.floor(Math.random() * 1e9), opt }); }
  seatOf(id) { return this.seats.findIndex(s => s.id === id); }
}

/* only what changed goes over the line */
const obj = v => v && typeof v === 'object' && !Array.isArray(v);
export const diff = (a, b) => { let o = null; for (const k in b) { const x = a[k], y = b[k]; if (x === y) continue; if (obj(x) && obj(y)) { const d = diff(x, y); if (d) (o ||= {})[k] = d; } else if (typeof y !== 'object' || y === null || JSON.stringify(x) !== JSON.stringify(y)) (o ||= {})[k] = y === undefined ? null : y; } for (const k in a) if (!(k in b)) { o ||= {}; (o.$x ||= []).push(k); } return o; };
export const patch = (a, p) => { for (const k in p) { if (k === '$x') continue; const y = p[k]; if (obj(y) && obj(a[k])) patch(a[k], y); else a[k] = y; } if (p.$x) for (const k of p.$x) delete a[k]; return a; };
export const copy = v => JSON.parse(JSON.stringify(v));
/* smooth out numbers that arrive in lumps. angles: which slots wrap round */
export class Smooth {
  constructor(ang = [3]) { this.b = []; this.c = null; this.ang = ang; }
  push(t, v) { const b = this.b; if (b.length && t <= b[b.length - 1][0]) { if (t < b[b.length - 1][0] - 3) { b.length = 0; this.c = null; } else return; } b.push([t, v]); if (b.length > 14) b.shift(); }
  get(dt, lag = .11) { const b = this.b, n = b.length; if (!n) return null; if (n > 2) { const g = (b[n - 1][0] - b[Math.max(0, n - 6)][0]) / Math.min(5, n - 1); this.gap = g; lag = Math.max(lag, Math.min(.5, g * 1.9)); } const want = b[n - 1][0] - lag; if (this.c == null || Math.abs(want - this.c) > 1.2) this.c = want; this.c += dt; this.c += (want + dt - this.c) * Math.min(1, dt * 1.6); let i = n - 1; while (i > 0 && b[i][0] > this.c) i--; const p = b[i], q = b[Math.min(n - 1, i + 1)], k = q[0] > p[0] ? Math.min(1.25, Math.max(0, (this.c - p[0]) / (q[0] - p[0]))) : 0, o = p[1].slice(); for (let j = 0; j < o.length; j++) { const x = p[1][j], y = q[1][j]; /* whole numbers past the first five are switches, not places. there's no halfway */ if (typeof x !== 'number' || typeof y !== 'number' || (j > 4 && Number.isInteger(x) && Number.isInteger(y))) { o[j] = k > .5 ? y : x; continue; } let d = y - x; if (this.ang.includes(j)) d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; o[j] = x + d * k; } return o; }
}
