/* Beam's sound back-channel: the phone tells the sender how it's doing, through the air.
 *
 * A message is 24 bits: status (2) · share of sent packets that arrived, 0-63 (6) · the sender's full
 * 16-bit session id (16), plus a CRC-8 over all three bytes. A phone only steers the sender whose
 * packets it is reading (two senders in a room share a session id 1 time in 65,536), and noise has
 * to pass both the CRC and the session match to be taken as a message.
 * It's sent as 10 tones of 40 ms with 10 ms gaps (500 ms): two preamble tones, then 8 data tones,
 * each one of 16 frequencies between 15.0 and 17.25 kHz (4 bits a tone). That band is high enough
 * to be barely audible, and low enough for ordinary phone speakers and laptop microphones.
 * Works in the browser (window.BeamSound) and in Node (module.exports) for tests.
 */
(function (G) {
  'use strict';
  var F0 = 15000, DF = 150, P1 = 17550, P2 = 14700;
  var TONE = 0.040, GAP = 0.010, SYM = TONE + GAP;
  var STATUS = { searching: 0, reading: 1, done: 2 };

  var ND = 8; // data tones per message
  var YMAX = 63; // 'yield' (share of sent packets that arrived) is sent as 0..63
  function crc8(bytes) { // CRC-8, polynomial 0x07, starting at 0x5A so an all-zero message isn't valid
    var c = 0x5A;
    for (var i = 0; i < bytes.length; i++) {
      c ^= bytes[i];
      for (var k = 0; k < 8; k++) c = c & 0x80 ? ((c << 1) ^ 0x07) & 255 : (c << 1) & 255;
    }
    return c;
  }
  function pack(m) {
    var b = [((m.status & 3) << 6) | (m.yield & 63), (m.session >> 8) & 255, m.session & 255];
    b.push(crc8(b));
    var nib = [];
    b.forEach(function (x) { nib.push(x >> 4, x & 15); });
    return nib;
  }
  function unpack(nib) {
    if (nib.length !== ND) return null;
    var b = [];
    for (var i = 0; i < 4; i++) b.push((nib[i * 2] << 4) | nib[i * 2 + 1]);
    if (crc8(b.slice(0, 3)) !== b[3]) return null;
    return { status: b[0] >> 6, yield: b[0] & 63, session: (b[1] << 8) | b[2] };
  }
  // The frequencies to play, in order (Hz). Each lasts TONE seconds, followed by GAP of silence.
  function tones(m) { return [P1, P2].concat(pack(m).map(function (n) { return F0 + n * DF; })); }

  /* ---------- phone: play a message (Web Audio) ---------- */
  function play(ctx, m, volume) {
    var t = ctx.currentTime + 0.03, fs = tones(m);
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; g.gain.value = 0;
    osc.connect(g); g.connect(ctx.destination);
    fs.forEach(function (f, i) {
      var t0 = t + i * SYM;
      osc.frequency.setValueAtTime(f, t0);
      // 5 ms fades, so the tones don't click
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(volume, t0 + 0.005);
      g.gain.setValueAtTime(volume, t0 + TONE - 0.005);
      g.gain.linearRampToValueAtTime(0, t0 + TONE);
    });
    osc.start(t); osc.stop(t + fs.length * SYM + 0.02);
    return fs.length * SYM;
  }

  /* ---------- sender: listen for messages ---------- */
  // Feed microphone samples in; onMessage(msg) is called for every message that passes its checksum.
  function Listener(sampleRate, onMessage) {
    var hop = Math.round(sampleRate * 0.005), win = Math.round(sampleRate * TONE);
    var freqs = [P1, P2];
    for (var i = 0; i < 16; i++) freqs.push(F0 + i * DF);
    var coef = freqs.map(function (f) { return 2 * Math.cos(2 * Math.PI * f / sampleRate); });
    var buf = new Float32Array(win + hop * 4), have = 0, sinceHop = 0;
    // Hann window: wider, flatter peaks, so a tone a little off pitch (clock drift between the phone's
    // speaker and the laptop's mic) still lands in its own slot
    var hann = new Float32Array(win), xw = new Float32Array(win);
    for (var hn = 0; hn < win; hn++) hann[hn] = 0.5 - 0.5 * Math.cos(2 * Math.PI * hn / (win - 1));
    var hist = []; // per hop: index of the dominant tone (0 = P1, 1 = P2, 2.. = data) or -1, and its strength
    var hopCount = 0;
    function goertzel(c) {
      var s0 = 0, s1 = 0, s2 = 0;
      for (var n = 0; n < win; n++) { s0 = xw[n] + c * s1 - s2; s2 = s1; s1 = s0; }
      return s1 * s1 + s2 * s2 - c * s1 * s2;
    }
    function analyse() {
      var start = have - win, best = -1, bp = 0, total = 0, p = new Float64Array(freqs.length);
      for (var n2 = 0; n2 < win; n2++) xw[n2] = buf[start + n2] * hann[n2];
      for (var k = 0; k < freqs.length; k++) { p[k] = goertzel(coef[k]); total += p[k]; if (p[k] > bp) { bp = p[k]; best = k; } }
      var rest = (total - bp) / (freqs.length - 1);
      // a tone counts if it stands well clear of every other candidate frequency
      var clear = bp > rest * 12 && bp > 2.5e-8 * win * win;
      hist.push({ k: clear ? best : -1, p: p });
      if (hist.length > 200) hist.shift();
      hopCount++;
      look();
    }
    var cooldown = 0;
    // Find "P1 then P2", then read the ND data tones at their expected times after P2.
    function look() {
      if (cooldown > 0) { cooldown--; return; }
      var hps = SYM / 0.005;                      // hops per symbol (10)
      var need = Math.round(hps * (ND + 1.5));    // P2 center + the data symbols must be in the history
      if (hist.length < need + hps * 2) return;
      // P2 run whose center sits exactly ND symbols + half a window before the newest hop
      var c2 = hist.length - 1 - Math.round(hps * ND) - Math.round(TONE / 0.005 / 2);
      if (c2 < hps) return;
      var runP2 = 0, runP1 = 0;
      for (var d = -2; d <= 2; d++) if (hist[c2 + d] && hist[c2 + d].k === 1) runP2++;
      for (d = -2; d <= 2; d++) if (hist[c2 - hps + d] && hist[c2 - hps + d].k === 0) runP1++;
      if (runP2 < 4 || runP1 < 3) return;
      // refine the center of P2 to the hop where it is strongest
      var bc = c2, bv = -1;
      for (d = -3; d <= 3; d++) { var h = hist[c2 + d]; if (h && h.p[1] > bv) { bv = h.p[1]; bc = c2 + d; } }
      var nib = [];
      for (var sIdx = 1; sIdx <= ND; sIdx++) {
        var at = bc + Math.round(sIdx * hps);
        var hh = hist[at];
        if (!hh) return;
        // strongest data tone around the expected center
        var bk = -1, bpow = 0;
        for (d = -1; d <= 1; d++) {
          var x = hist[at + d]; if (!x) continue;
          for (var k2 = 2; k2 < 18; k2++) if (x.p[k2] > bpow) { bpow = x.p[k2]; bk = k2; }
        }
        if (bk < 0) return;
        nib.push(bk - 2);
      }
      var m = unpack(nib);
      if (m) { cooldown = Math.round(hps * 3); onMessage(m); }
    }
    this.push = function (samples) {
      for (var i2 = 0; i2 < samples.length; i2++) {
        if (have === buf.length) { buf.copyWithin(0, hop); have -= hop; }
        buf[have++] = samples[i2];
        if (++sinceHop >= hop && have >= win) { sinceHop = 0; analyse(); }
      }
    };
  }

  // Synthesize a message as raw samples (tests; mirrors what play() schedules).
  function synth(m, sampleRate, volume) {
    var fs = tones(m), n = Math.round(fs.length * SYM * sampleRate), out = new Float32Array(n), ph = 0;
    for (var i = 0; i < n; i++) {
      var t = i / sampleRate, s = Math.floor(t / SYM), within = t - s * SYM;
      if (s >= fs.length || within >= TONE) { continue; }
      var env = Math.min(1, within / 0.005, (TONE - within) / 0.005);
      ph += 2 * Math.PI * fs[s] / sampleRate;
      out[i] = volume * env * Math.sin(ph);
    }
    return out;
  }

  var BeamSound = { STATUS: STATUS, play: play, Listener: Listener, synth: synth, pack: pack, unpack: unpack, tones: tones, LENGTH: (2 + ND) * SYM, YMAX: YMAX };
  if (typeof module !== 'undefined' && module.exports) module.exports = BeamSound;
  else G.BeamSound = BeamSound;
})(typeof self !== 'undefined' ? self : this);
