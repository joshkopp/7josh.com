/* Beam audio mode: short text messages sent as sound, on one of six channels.
 *
 * A channel is its own band of 16 tones, 125 Hz apart (4 bits a tone), plus two start tones just
 * above and below it. Channel 1 sits around 1-3 kHz (clearly audible), channel 6 around 15-17 kHz
 * (a faint whine most adults barely hear). A listener only hears its own channel's tones, so six
 * conversations can share a room.
 *
 * Message on air: start tones, length (1 byte), payload, CRC-16, every byte as two tones.
 * Payload: flags (bit 0: locked with a code); if locked, a 1-byte code check and a 3-byte nonce,
 * then the text (UTF-8), AES-CTR encrypted with a key made from the code. Unlocked messages are
 * still scrambled with the channel number, so they don't read as plain bytes.
 * Tones are 32 ms with 8 ms gaps: 12.5 bytes a second.
 */
(function (G) {
  'use strict';
  var TONE = 0.032, GAP = 0.008, SYM = TONE + GAP, HOP = 0.005, DF = 125;
  var CHANNELS = [1250, 4000, 6750, 9500, 12250, 15000]; // lowest data tone of each channel
  var MAX = 120; // bytes of payload

  function band(ch) {
    var f0 = CHANNELS[ch], data = [];
    for (var i = 0; i < 16; i++) data.push(f0 + i * DF);
    return { p1: f0 + 18 * DF, p2: f0 - 3 * DF, data: data };
  }
  function crc16(b) {
    var c = 0xFFFF;
    for (var i = 0; i < b.length; i++) {
      c ^= b[i] << 8;
      for (var k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
    }
    return c;
  }
  function scramble(b, ch) { // a fixed keystream per channel (not secrecy; that's what the code is for)
    var s = (0x9E3779B1 ^ (ch + 1) * 0x85EBCA6B) | 0, out = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; out[i] = b[i] ^ (s & 255); }
    return out;
  }
  // bytes on air (after the start tones): [len][payload...][crc hi][crc lo]
  function frame(payload, ch) {
    if (payload.length > MAX) throw new Error('too long');
    var body = scramble(payload, ch), out = new Uint8Array(body.length + 3);
    out[0] = body.length; out.set(body, 1);
    var c = crc16(out.subarray(0, body.length + 1));
    out[body.length + 1] = c >> 8; out[body.length + 2] = c & 255;
    return out;
  }
  function tones(payload, ch) {
    var b = band(ch), f = [b.p1, b.p2], bytes = frame(payload, ch);
    for (var i = 0; i < bytes.length; i++) f.push(b.data[bytes[i] >> 4], b.data[bytes[i] & 15]);
    return f;
  }
  function seconds(payloadLen) { return (2 + (payloadLen + 3) * 2) * SYM; }

  /* ---------- the code: AES-CTR from PBKDF2 ---------- */
  var subtle = (typeof crypto !== 'undefined' && crypto.subtle) || null;
  var keys = {};
  async function keyFor(code) {
    if (keys[code]) return keys[code];
    var raw = new TextEncoder().encode(code);
    var base = await subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveKey', 'deriveBits']);
    var salt = new TextEncoder().encode('beam-audio-v1');
    var bits = new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: 60000, hash: 'SHA-256' }, base, 264));
    var key = await subtle.importKey('raw', bits.slice(0, 32), 'AES-CTR', false, ['encrypt', 'decrypt']);
    return (keys[code] = { key: key, check: bits[32] });
  }
  function counter(nonce) { var c = new Uint8Array(16); c.set(nonce); return c; }
  // text (+ optional code) -> payload bytes
  async function seal(text, code) {
    var t = new TextEncoder().encode(text);
    if (!code) { var p = new Uint8Array(t.length + 1); p[0] = 0; p.set(t, 1); return p; }
    var k = await keyFor(code), nonce = crypto.getRandomValues(new Uint8Array(3));
    var ct = new Uint8Array(await subtle.encrypt({ name: 'AES-CTR', counter: counter(nonce), length: 64 }, k.key, t));
    var out = new Uint8Array(5 + ct.length);
    out[0] = 1; out[1] = k.check; out.set(nonce, 2); out.set(ct, 5);
    return out;
  }
  // payload -> { text } | { locked: true } (no code, or the wrong one)
  async function open(payload, code) {
    if (!(payload[0] & 1)) return { text: new TextDecoder().decode(payload.subarray(1)) };
    if (!code || payload.length < 5) return { locked: true };
    var k = await keyFor(code);
    if (k.check !== payload[1]) return { locked: true, wrong: true };
    var pt = await subtle.decrypt({ name: 'AES-CTR', counter: counter(payload.subarray(2, 5)), length: 64 }, k.key, payload.subarray(5));
    return { text: new TextDecoder().decode(pt) };
  }

  /* ---------- play ---------- */
  function play(ctx, payload, ch, volume) {
    var fs = tones(payload, ch), t = ctx.currentTime + 0.05;
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; g.gain.value = 0;
    osc.connect(g); g.connect(ctx.destination);
    fs.forEach(function (f, i) {
      var t0 = t + i * SYM;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(volume, t0 + 0.004);
      g.gain.setValueAtTime(volume, t0 + TONE - 0.004);
      g.gain.linearRampToValueAtTime(0, t0 + TONE);
    });
    osc.start(t); osc.stop(t + fs.length * SYM + 0.02);
    return { start: t, seconds: fs.length * SYM, stop: function () { try { osc.stop(); } catch (_) {} } };
  }
  function synth(payload, ch, sampleRate, volume) { // tests
    var fs = tones(payload, ch), n = Math.round(fs.length * SYM * sampleRate), out = new Float32Array(n), ph = 0;
    for (var i = 0; i < n; i++) {
      var t = i / sampleRate, s = Math.floor(t / SYM), w = t - s * SYM;
      if (s >= fs.length || w >= TONE) continue;
      ph += 2 * Math.PI * fs[s] / sampleRate;
      out[i] = volume * Math.min(1, w / 0.004, (TONE - w) / 0.004) * Math.sin(ph);
    }
    return out;
  }

  /* ---------- listen ---------- */
  // events: onStart(), onProgress(0..1), onMessage(payload Uint8Array), onFail()
  function Listener(sampleRate, ch, ev) {
    var b = band(ch), freqs = [b.p1, b.p2].concat(b.data);
    var hop = Math.round(sampleRate * HOP), win = Math.round(sampleRate * TONE);
    var coef = freqs.map(function (f) { return 2 * Math.cos(2 * Math.PI * f / sampleRate); });
    var hann = new Float32Array(win), xw = new Float32Array(win);
    for (var i = 0; i < win; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (win - 1));
    var buf = new Float32Array(win + hop * 4), have = 0, since = 0;
    var hist = [], base = 0; // hist[j] is hop number base + j
    var HPS = SYM / HOP, HALF = Math.round(TONE / HOP / 2);
    var rx = null, cooldown = 0;
    function at(abs) { return hist[abs - base]; }
    function goertzel(c) {
      var s0 = 0, s1 = 0, s2 = 0;
      for (var n = 0; n < win; n++) { s0 = xw[n] + c * s1 - s2; s2 = s1; s1 = s0; }
      return s1 * s1 + s2 * s2 - c * s1 * s2;
    }
    function analyse() {
      var st = have - win, total = 0, best = -1, bp = 0, p = new Float32Array(freqs.length);
      for (var n = 0; n < win; n++) xw[n] = buf[st + n] * hann[n];
      for (var k = 0; k < freqs.length; k++) { p[k] = goertzel(coef[k]); total += p[k]; if (p[k] > bp) { bp = p[k]; best = k; } }
      var rest = (total - bp) / (freqs.length - 1);
      hist.push({ k: bp > rest * 10 && bp > 2e-8 * win * win ? best : -1, p: p });
      if (hist.length > 400 && !rx) { var cut = hist.length - 200; hist.splice(0, cut); base += cut; }
      step();
    }
    function now() { return base + hist.length - 1; }
    // strongest data tone near hop `c` (±1 hop); returns [nibble, hop it peaked at]
    function readAt(c) {
      var bk = -1, bp = 0, bh = c;
      for (var d = -1; d <= 1; d++) {
        var h = at(c + d); if (!h) continue;
        for (var k = 2; k < 18; k++) if (h.p[k] > bp) { bp = h.p[k]; bk = k - 2; bh = c + d; }
      }
      return [bk, bh];
    }
    function step() {
      if (cooldown > 0) { cooldown--; return; }
      var t = now();
      if (!rx) {
        // start tones: P2 centered HALF + 1 hops ago, P1 one symbol before it
        var c2 = t - HALF - 2, r2 = 0, r1 = 0, d;
        for (d = -2; d <= 2; d++) { var h2 = at(c2 + d), h1 = at(c2 - HPS + d); if (h2 && h2.k === 1) r2++; if (h1 && h1.k === 0) r1++; }
        if (r2 < 4 || r1 < 3) return;
        var bc = c2, bv = -1;
        for (d = -3; d <= 3; d++) { var h = at(c2 + d); if (h && h.p[1] > bv) { bv = h.p[1]; bc = c2 + d; } }
        rx = { pos: bc, nib: [], len: -1 };
        if (ev.onStart) ev.onStart();
        return;
      }
      // read each tone once its window has fully passed
      var next = rx.pos + HPS, c = Math.round(next);
      if (t < c + 2) return;
      var r = readAt(c);
      if (r[0] < 0) return fail();
      rx.nib.push(r[0]);
      // follow small timing drift: nudge toward where the tone actually peaked
      rx.pos = next + Math.max(-1, Math.min(1, r[1] - c)) * 0.3;
      var nb = rx.nib.length;
      if (nb === 2) {
        rx.len = (rx.nib[0] << 4) | rx.nib[1];
        if (rx.len < 1 || rx.len > MAX) return fail();
      }
      if (rx.len > 0) {
        var total = (rx.len + 3) * 2;
        if (ev.onProgress) ev.onProgress(nb / total);
        if (nb === total) finish();
      }
    }
    function finish() {
      var bytes = new Uint8Array(rx.nib.length / 2);
      for (var i2 = 0; i2 < bytes.length; i2++) bytes[i2] = (rx.nib[i2 * 2] << 4) | rx.nib[i2 * 2 + 1];
      var n = bytes.length - 2, c = crc16(bytes.subarray(0, n));
      rx = null; cooldown = Math.round(HPS * 2);
      if (((bytes[n] << 8) | bytes[n + 1]) !== c) { if (ev.onFail) ev.onFail(); return; }
      ev.onMessage(scramble(bytes.subarray(1, n), ch));
    }
    function fail() { rx = null; if (ev.onFail) ev.onFail(); }
    this.push = function (s) {
      for (var i2 = 0; i2 < s.length; i2++) {
        if (have === buf.length) { buf.copyWithin(0, hop); have -= hop; }
        buf[have++] = s[i2];
        if (++since >= hop && have >= win) { since = 0; analyse(); }
      }
    };
  }

  var BeamAudio = { CHANNELS: CHANNELS.length, MAX: MAX, band: band, seal: seal, open: open, play: play, synth: synth, Listener: Listener, seconds: seconds, frame: frame, tones: tones };
  if (typeof module !== 'undefined' && module.exports) module.exports = BeamAudio;
  else G.BeamAudio = BeamAudio;
})(typeof self !== 'undefined' ? self : this);
