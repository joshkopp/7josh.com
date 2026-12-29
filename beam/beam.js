/* Beam core: turns a file into an endless stream of QR frames and back.
 *
 * Each frame is one packet of a fountain code. The first K packets are the
 * file's chunks in order; every packet after that is a repair packet. The
 * receiver can miss any frames it likes: once it has caught about K good ones,
 * it can solve for the whole file.
 *
 * Two codes: RaptorQ (RFC 6330, packets version 3, from rq.wasm), which needs
 * exactly K packets almost every time (K+1 nearly always), and the older LT
 * code (version 2, plain JS), which needs a few percent more. Senders use
 * RaptorQ when rq.wasm has loaded; receivers read both.
 *
 * Each frame is also a working link to the receiver page:
 *   https://7josh.com/beam/#<packet in a URL-safe base-43 alphabet>
 * The base-43 alphabet is a subset of the QR "alphanumeric" mode, so it costs
 * almost nothing over raw bytes, and a normal phone camera app opens it.
 *
 * Works in the browser (window.Beam) and in Node (module.exports) for tests.
 */
(function (G) {
  'use strict';

  var VERSION = 2;    // LT packets (2: new degree mix for big files; v1 pages can't read them)
  var VERSION_RQ = 3; // RaptorQ packets
  var HEADER = 11;   // ver u8, session u16, blob length u32, packet id u32
  var TRAILER = 4;   // crc32 of header + payload
  var LINK = 'https://7josh.com/beam/#';
  var UNIT_S = 284, UNIT = HEADER + UNIT_S + TRAILER; // the packet size every mode shares

  /* ---------- CRC32 ---------- */
  var CRC_T = new Uint32Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    CRC_T[n] = c >>> 0;
  }
  function crc32(bytes, start, end) {
    var c = 0xFFFFFFFF;
    for (var i = start || 0, e = end == null ? bytes.length : end; i < e; i++) c = CRC_T[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  /* ---------- base 43 (QR alphanumeric minus space and %) ---------- */
  var A43 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$*+-./:';
  var R43 = new Int16Array(128).fill(-1);
  for (var a = 0; a < 43; a++) R43[A43.charCodeAt(a)] = a;

  function enc43(b) {
    var out = '', i = 0, v;
    for (; i + 1 < b.length; i += 2) {
      v = b[i] * 256 + b[i + 1];
      out += A43[v % 43] + A43[((v / 43) | 0) % 43] + A43[(v / 1849) | 0];
    }
    if (i < b.length) { v = b[i]; out += A43[v % 43] + A43[(v / 43) | 0]; }
    return out;
  }
  function dec43(s) {
    var r = s.length % 3;
    if (r === 1) return null;
    var out = new Uint8Array(((s.length / 3) | 0) * 2 + (r ? 1 : 0)), o = 0, i = 0, x, y, z, v;
    for (; i + 2 < s.length; i += 3) {
      x = R43[s.charCodeAt(i) & 127]; y = R43[s.charCodeAt(i + 1) & 127]; z = R43[s.charCodeAt(i + 2) & 127];
      if (x < 0 || y < 0 || z < 0) return null;
      v = x + y * 43 + z * 1849;
      if (v > 65535) return null;
      out[o++] = v >> 8; out[o++] = v & 255;
    }
    if (r) {
      x = R43[s.charCodeAt(i) & 127]; y = R43[s.charCodeAt(i + 1) & 127];
      if (x < 0 || y < 0) return null;
      v = x + y * 43;
      if (v > 255) return null;
      out[o++] = v;
    }
    return out;
  }

  /* ---------- seeded randomness for the fountain ---------- */
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Robust soliton degree distribution, as a CDF. Cached per K.
  var cdfCache = {};
  function degreeCdf(K) {
    if (cdfCache[K]) return cdfCache[K];
    // Big files (over 2,000 chunks, ~570 KB) use c = 0.02: fewer high-degree packets, so less overhead
    // (measured packets needed / chunks, median of 8: K=3000 1.072 -> 1.050, K=5000 1.090 -> 1.064).
    // Smaller ones keep 0.05, which the solver finishes more reliably (worst case at K=300: 1.05 vs 1.32).
    var c = K > 2000 ? 0.02 : 0.05, delta = 0.5;
    var R = Math.max(1, c * Math.log(K / delta) * Math.sqrt(K));
    var spike = Math.max(1, Math.min(K, Math.round(K / R)));
    var p = new Float64Array(K + 1), sum = 0, d;
    p[1] = 1 / K;
    for (d = 2; d <= K; d++) p[d] = 1 / (d * (d - 1));
    for (d = 1; d < spike; d++) p[d] += R / (d * K);
    p[spike] += R * Math.log(R / delta) / K;
    for (d = 1; d <= K; d++) { if (p[d] < 0) p[d] = 0; sum += p[d]; }
    var cdf = new Float64Array(K + 1), acc = 0;
    for (d = 1; d <= K; d++) { acc += p[d] / sum; cdf[d] = acc; }
    cdf[K] = 1;
    return (cdfCache[K] = cdf);
  }

  // Which chunks are XORed into packet `id`. Both ends compute the same list.
  // Small files: dense random mixes (solved by elimination, needs ~K+2 frames).
  // Bigger files: robust soliton degrees, mostly solved by cheap peeling.
  var DENSE_MAX = 128;
  function indicesFor(id, K, session) {
    if (K === 1) return [0];
    var r = rng(Math.imul(id + 1, 0x9E3779B1) ^ Math.imul(K, 0x85EBCA6B) ^ Math.imul((session | 0) + 7, 0xC2B2AE35));
    if (K <= DENSE_MAX) {
      var out = [];
      for (var c = 0; c < K; c++) if (r() < 0.5) out.push(c);
      if (!out.length) out.push((r() * K) | 0);
      return out;
    }
    var cdf = degreeCdf(K), u = r(), d = 1;
    // binary search the CDF
    var lo = 1, hi = K;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid + 1; else hi = mid; }
    d = lo;
    // Mid-size files (up to 1,000 chunks, ~280 KB) are finished by the solver, which only fails when a
    // chunk is in too few packets. Two more chunks a packet fixes that tail: worst case over 8 seeds,
    // packets needed / chunks at K=1000 went 1.19 -> 1.02 and at K=200 1.14 -> 1.04 (medians unchanged).
    if (K <= 1000) d = Math.min(K, d + 2);
    var out2 = [];
    if (d <= 24) { // most packets: a few chunks, so a plain array check beats a Set (same order, same picks)
      while (out2.length < d) { var x = (r() * K) | 0; if (out2.indexOf(x) < 0) out2.push(x); }
      return out2;
    }
    var picked = new Set();
    while (picked.size < d) picked.add((r() * K) | 0);
    return Array.from(picked);
  }

  function xorInto(dst, src) {
    if (dst.length % 4 === 0 && dst.byteOffset % 4 === 0 && src.byteOffset % 4 === 0) {
      var d32 = new Uint32Array(dst.buffer, dst.byteOffset, dst.length >> 2);
      var s32 = new Uint32Array(src.buffer, src.byteOffset, dst.length >> 2);
      for (var i = 0; i < d32.length; i++) d32[i] ^= s32[i];
    } else {
      for (var j = 0; j < dst.length; j++) dst[j] ^= src[j];
    }
  }

  /* ---------- the blob: what actually gets beamed ---------- */
  // [kind u8][flags u8][nameLen u16][name][typeLen u8][type][size u32][data...][crc32]
  // kind 0 = file, 1 = text. flags bit 0 = deflate-raw compressed, bit 1 = zstd compressed.
  var te = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  var td = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

  function packBlob(meta, data) {
    var name = te.encode((meta.name || '').slice(0, 200));
    var type = te.encode((meta.type || '').slice(0, 100));
    var L = 1 + 1 + 2 + name.length + 1 + type.length + 4 + data.length + 4;
    var b = new Uint8Array(L), v = new DataView(b.buffer), o = 0;
    b[o++] = meta.kind || 0;
    b[o++] = (meta.deflated ? 1 : 0) | (meta.zstd ? 2 : 0);
    v.setUint16(o, name.length); o += 2; b.set(name, o); o += name.length;
    b[o++] = type.length; b.set(type, o); o += type.length;
    v.setUint32(o, meta.size >>> 0); o += 4;
    b.set(data, o); o += data.length;
    v.setUint32(o, crc32(b, 0, o));
    return b;
  }
  function unpackBlob(b) {
    if (b.length < 13) return null;
    var v = new DataView(b.buffer, b.byteOffset, b.length);
    if (v.getUint32(b.length - 4) !== crc32(b, 0, b.length - 4)) return null;
    var o = 0, kind = b[o++], flags = b[o++];
    var nl = v.getUint16(o); o += 2;
    var name = td.decode(b.subarray(o, o + nl)); o += nl;
    var tl = b[o++];
    var type = td.decode(b.subarray(o, o + tl)); o += tl;
    var size = v.getUint32(o); o += 4;
    return { kind: kind, deflated: !!(flags & 1), zstd: !!(flags & 2), name: name, type: type, size: size, data: b.subarray(o, b.length - 4) };
  }

  /* ---------- QR capacity ---------- */
  // Largest payload (bytes per frame) that fits a QR of `version` at `ecl`.
  // Bytes of packet body that fit in one QR of this version and level, worked out once (it's a
  // binary search of trial encodes, far too slow to repeat for every frame).
  var capCache = {};
  function capacity(qrcode, version, ecl) {
    var key = version + ecl;
    if (!(key in capCache)) capCache[key] = measure(qrcode, version, ecl);
    return capCache[key];
  }
  function measure(qrcode, version, ecl) {
    function fits(S) {
      try {
        var q = qrcode(version, ecl);
        q.addData(LINK, 'Byte');
        q.addData(enc43(new Uint8Array(HEADER + S + TRAILER)), 'Alphanumeric');
        if (q.makeWithMask) q.makeWithMask(0); else q.make(); // any mask: only whether it fits matters
        return true;
      } catch (e) { return false; }
    }
    var lo = 1, hi = 3000;
    if (!fits(lo)) return 0;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (fits(mid)) lo = mid; else hi = mid - 1; }
    return lo;
  }

  /* ---------- RaptorQ (rq.wasm) ---------- */
  // A tiny WebAssembly module around the `raptorq` crate (source in beam/rq/). Loaded once; until it
  // is, senders use the LT code and RaptorQ packets wait.
  var RQ = null;
  function rqInit(bytes) {
    var inst = new WebAssembly.Instance(new WebAssembly.Module(bytes), {});
    RQ = inst.exports;
    return true;
  }
  var rqLoading = null;
  function rqLoad(url) {
    if (RQ) return Promise.resolve(true);
    if (!rqLoading) {
      rqLoading = fetch(url).then(function (r) { if (!r.ok) throw new Error('rq.wasm ' + r.status); return r.arrayBuffer(); })
        .then(function (b) { return WebAssembly.instantiate(b, {}); })
        .then(function (res) { RQ = res.instance.exports; return true; })
        .catch(function () { rqLoading = null; return false; });
    }
    return rqLoading;
  }
  function rqMem() { return new Uint8Array(RQ.memory.buffer); }
  // RaptorQ symbols go out whitened (XORed with a stream from session and id), so a file of zeros
  // (or the zero padding at the end of the last block) still makes busy, scannable codes.
  function whiten(body, session, id) {
    var w = new Uint32Array(body.buffer, body.byteOffset, body.length >> 2);
    var x = (Math.imul(session + 1, 0x9E3779B1) ^ Math.imul(id + 0x632BE5AB, 0x85EBCA77)) | 0;
    if (!x) x = 1;
    for (var i = 0; i < w.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; w[i] ^= x; }
  }

  /* ---------- Encoder ---------- */
  function Encoder(blob, S) {
    if (RQ && S % 4 === 0 && blob.length < 0x7fffffff) return this.initRQ(blob, S);
    this.blob = blob;
    this.S = S;
    this.L = blob.length;
    this.K = Math.max(1, Math.ceil(blob.length / S));
    this.session = (Math.random() * 65536) | 0;
    // Chunks are read straight out of the file (no copies). Only a short last chunk gets its own
    // padded copy, padded with noise, not zeros, so short messages still look (and scan) like a normal code.
    this.tail = null;
    var full = Math.floor(blob.length / S);
    if (full < this.K) {
      this.tail = new Uint8Array(S);
      this.tail.set(blob.subarray(full * S));
      var pr = rng(this.session + 99);
      for (var j = blob.length - full * S; j < S; j++) this.tail[j] = (pr() * 256) | 0;
    }
    if (blob.byteOffset % 4) this.blob = blob.slice(); // XOR 32 bits at a time needs aligned chunks
    this.body = new Uint8Array(S); // scratch, aligned for the same reason
  }
  // RaptorQ: the blocks' repair symbols are made in rq.wasm; source symbols come straight from the file.
  Encoder.prototype.initRQ = function (blob, S) {
    this.rq = true; this.blob = blob; this.S = S; this.L = blob.length;
    this.K = Math.max(1, Math.ceil(blob.length / S));
    this.session = (Math.random() * 65536) | 0;
    var p = RQ.rq_alloc(blob.length);
    rqMem().set(blob, p);
    this.h = RQ.rq_enc_new(p, blob.length, S); // takes the copy and frees it once set up
    this.Z = RQ.rq_blocks(blob.length, S);
    this.start = []; this.bk = [];
    for (var b = 0; b < this.Z; b++) { this.start.push(RQ.rq_enc_block_start(this.h, b)); this.bk.push(RQ.rq_enc_block_k(this.h, b)); }
    this.buf = RQ.rq_alloc(S);
    this.body = new Uint8Array(S);
  };
  Encoder.prototype.close = function () {
    if (this.rq && this.h && RQ) { RQ.rq_enc_drop(this.h); RQ.rq_free(this.buf, this.S); this.h = 0; }
  };
  Encoder.prototype.symbolRQ = function (id) { // whitened symbol `id` in this.body
    var S = this.S, z = this.Z, sbn = id % z, esi = Math.floor(id / z), body = this.body;
    if (esi < this.bk[sbn]) {
      var from = this.start[sbn] + esi * S, to = Math.min(this.L, from + S);
      body.fill(0);
      if (from < to) body.set(this.blob.subarray(from, to));
    } else {
      RQ.rq_enc_repair(this.h, sbn, esi, this.buf);
      body.set(rqMem().subarray(this.buf, this.buf + S));
    }
    whiten(body, this.session, id);
    return body;
  };
  Encoder.prototype.chunk = function (i) {
    return this.tail && i === this.K - 1 ? this.tail : this.blob.subarray(i * this.S, (i + 1) * this.S);
  };
  Encoder.prototype.packet = function (id) {
    var S = this.S, p = new Uint8Array(HEADER + S + TRAILER), v = new DataView(p.buffer);
    p[0] = (this.rq ? VERSION_RQ : VERSION) | (this.listening ? 0x80 : 0); // top bit: the sender is listening for the phone (Auto)
    v.setUint16(1, this.session);
    v.setUint32(3, this.L);
    v.setUint32(7, id >>> 0);
    var body = this.body;
    if (this.rq) this.symbolRQ(id >>> 0);
    else {
      var idx = indicesFor(id >>> 0, this.K, this.session);
      body.fill(0);
      for (var i = 0; i < idx.length; i++) xorInto(body, this.chunk(idx[i]));
    }
    p.set(body, HEADER); // the packet's body sits at an odd offset, so it's built aligned and copied in
    v.setUint32(HEADER + S, crc32(p, 0, HEADER + S));
    return p;
  };
  Encoder.prototype.text = function (id) { return enc43(this.packet(id)); };
  // n packets back to back (ids id..id+n-1) as one QR payload
  Encoder.prototype.textUnits = function (id, n) {
    var parts = [], len = 0, i;
    for (i = 0; i < n; i++) { var p = this.packet(id + i); parts.push(p); len += p.length; }
    var all = new Uint8Array(len), o = 0;
    for (i = 0; i < n; i++) { all.set(parts[i], o); o += parts[i].length; }
    return enc43(all);
  };

  /* ---------- parse one scanned QR ---------- */
  function parse(text) {
    if (!text) return null;
    var h = text.indexOf('#');
    var s = h >= 0 ? text.slice(h + 1) : text;
    var b = dec43(s);
    if (!b) return null;
    // one QR can carry several shared-size units (299 bytes each); otherwise it's a single packet
    if (b.length >= UNIT && b.length % UNIT === 0) {
      var out = [];
      for (var i = 0; i < b.length; i += UNIT) { var pk = parseBytes(b.subarray(i, i + UNIT)); if (pk) out.push(pk); }
      return out.length ? out : null;
    }
    var one = parseBytes(b);
    return one ? [one] : null;
  }
  // A raw packet (header + body + crc32), from a QR frame or a Turbo tile.
  function parseBytes(p) {
    if (!p || p.length < HEADER + TRAILER + 1) return null;
    var v = new DataView(p.buffer, p.byteOffset, p.length);
    var S = p.length - HEADER - TRAILER;
    if (v.getUint32(HEADER + S) !== crc32(p, 0, HEADER + S)) return null;
    var ver = p[0] & 0x7F;
    if (ver !== VERSION && ver !== VERSION_RQ) { Beam.otherVersion = ver; return null; } // a real Beam packet from an older/newer page
    var L = v.getUint32(3);
    if (L < 13 || L > 64 * 1024 * 1024) return null;
    return { v: ver, session: v.getUint16(1), L: L, S: S, K: Math.max(1, Math.ceil(L / S)), id: v.getUint32(7), body: p.subarray(HEADER, HEADER + S), listening: !!(p[0] & 0x80) };
  }

  /* ---------- Decoder ---------- */
  // Packet ids already seen, as a bitset (a bit per id instead of a Set entry). Ids count up from
  // wherever the sender was when we joined, so the bits cover a window starting at the first id seen
  // and grow as needed; ids far outside it (a huge jump, or long before it) go in a small Set.
  var SEEN_MAX_BITS = 1 << 26; // 8 MB of bits at most
  function SeenSet() { this.base = -1; this.bits = null; this.extra = null; }
  SeenSet.prototype.add = function (id) { // true if it was new
    if (this.base < 0) { this.base = Math.max(0, id - 4096) & ~31; this.bits = new Uint32Array(1024); }
    var off = id - this.base;
    if (off >= 0 && off < SEEN_MAX_BITS) {
      var w = off >>> 5;
      if (w >= this.bits.length) {
        var nb = new Uint32Array(Math.min(SEEN_MAX_BITS >>> 5, Math.max(w + 1, this.bits.length * 2)));
        nb.set(this.bits); this.bits = nb;
      }
      var m = 1 << (off & 31);
      if (this.bits[w] & m) return false;
      this.bits[w] |= m;
      return true;
    }
    if (!this.extra) this.extra = new Set();
    if (this.extra.has(id)) return false;
    this.extra.add(id);
    return true;
  };

  function Decoder() { this.reset(); }
  Decoder.prototype.reset = function () {
    if (this.rqh && RQ) { RQ.rq_dec_drop(this.rqh); RQ.rq_free(this.rqbuf, this.S); }
    this.rqh = 0; this.v = 0;
    this.session = null; this.K = 0; this.S = 0; this.L = 0;
    this.chunks = null; this.known = 0;
    // Packets still waiting on 2+ unknown chunks. Each keeps a count and the XOR of its unknown chunk
    // numbers, so when the count reaches 1 the XOR *is* the last one: no per-packet Sets to update.
    this.recs = []; this.alive = 0; this.byChunk = null;
    // Chunks still missing, as a compact list (miss) plus each chunk's place in it (pos, -1 = known),
    // so the solver works from the few hundred missing chunks instead of scanning all K.
    this.miss = null; this.pos = null;
    this.seen = new SeenSet(); this.useful = 0; this.total = 0;
    this.stranger = null; this.strangerHits = 0;
    this.lastSolveAt = 0; this.blob = null;
    this.solveRows = null; this.solveData = null; // scratch reused between solve attempts
    this.solveAttempts = 0; this.solveMs = 0;
  };
  Decoder.prototype.start = function (pk) {
    this.reset();
    this.session = pk.session; this.K = pk.K; this.S = pk.S; this.L = pk.L; this.v = pk.v;
    if (pk.v === VERSION_RQ) { // RaptorQ: rq.wasm keeps the packets and solves each block when it has enough
      this.rqh = RQ.rq_dec_new(pk.L, pk.S); this.rqbuf = RQ.rq_alloc(pk.S);
      return;
    }
    this.chunks = new Array(pk.K).fill(null);
    this.byChunk = new Array(pk.K).fill(null); // lists of waiting packets per chunk, made on first use
    this.miss = new Int32Array(pk.K); this.pos = new Int32Array(pk.K);
    for (var i = 0; i < pk.K; i++) { this.miss[i] = i; this.pos[i] = i; }
    this.nMiss = pk.K;
  };
  Decoder.prototype.know = function (ci, data) { // chunk ci is now known
    this.chunks[ci] = data; this.known++;
    var p = this.pos[ci], last = this.miss[--this.nMiss];
    this.miss[p] = last; this.pos[last] = p; this.pos[ci] = -1;
  };
  // Feed one parsed packet. Returns 'new' | 'dup' | 'switched' | 'other' | 'done'.
  Decoder.prototype.push = function (pk) {
    if (!pk) return 'other';
    if (pk.v === VERSION_RQ && !RQ) return 'other'; // rq.wasm still loading
    var switched = false;
    if (this.session === null) { this.start(pk); }
    else if (pk.session !== this.session || pk.L !== this.L || pk.S !== this.S || pk.v !== this.v) {
      // A different transfer. Switch after a few in a row, so one stray frame can't wipe progress.
      if (this.stranger === pk.session) this.strangerHits++; else { this.stranger = pk.session; this.strangerHits = 1; }
      if (this.strangerHits < 3) return 'other';
      this.start(pk); switched = true;
    }
    this.stranger = null; this.strangerHits = 0;
    if (this.blob) return 'done';
    this.total++;
    if (!this.seen.add(pk.id)) return 'dup';
    if (this.rqh) return this.pushRQ(pk, switched);

    var idx = indicesFor(pk.id, this.K, this.session), data = new Uint8Array(pk.body), unknown = [];
    for (var i = 0; i < idx.length; i++) {
      var c = this.chunks[idx[i]];
      if (c) xorInto(data, c); else unknown.push(idx[i]);
    }
    if (unknown.length === 0) return switched ? 'switched' : 'dup';
    this.useful++;
    if (unknown.length === 1) this.learn(unknown[0], data);
    else {
      var ri = this.recs.length, x = 0;
      for (var j = 0; j < unknown.length; j++) {
        var u = unknown[j]; x ^= u;
        (this.byChunk[u] || (this.byChunk[u] = [])).push(ri);
      }
      this.recs.push({ idx: unknown, cnt: unknown.length, x: x, data: data });
      this.alive++;
      this.maybeSolve();
    }
    this.finish();
    return this.blob ? 'done' : (switched ? 'switched' : 'new');
  };
  Decoder.prototype.pushRQ = function (pk, switched) {
    this.useful++;
    var body = new Uint8Array(pk.body); // aligned copy
    whiten(body, this.session, pk.id);
    rqMem().set(body, this.rqbuf);
    if (RQ.rq_dec_add(this.rqh, pk.id, this.rqbuf)) {
      var r = RQ.rq_dec_result(this.rqh), b = rqMem().slice(r, r + this.L);
      var blob = unpackBlob(b);
      RQ.rq_dec_drop(this.rqh); RQ.rq_free(this.rqbuf, this.S); this.rqh = 0; // done: give the memory back
      if (!blob) { this.reset(); return 'other'; }
      this.blob = blob; this.known = this.K; this.seen = new SeenSet();
      return 'done';
    }
    return switched ? 'switched' : 'new';
  };
  // Peeling: a chunk is known, so strip it out of every packet that uses it.
  Decoder.prototype.learn = function (first, firstData) {
    var qc = [first], qd = [firstData], recs = this.recs;
    while (qc.length) {
      var ci = qc.pop(), cd = qd.pop();
      if (this.chunks[ci]) continue;
      this.know(ci, cd);
      var users = this.byChunk[ci]; this.byChunk[ci] = null;
      if (!users) continue;
      for (var k = 0; k < users.length; k++) {
        var rec = recs[users[k]];
        if (!rec || !rec.cnt) continue; // already solved
        xorInto(rec.data, cd);
        rec.cnt--; rec.x ^= ci;
        if (rec.cnt === 1) { qc.push(rec.x); qd.push(rec.data); } // the one chunk it still needs
        if (rec.cnt <= 1) { rec.cnt = 0; recs[users[k]] = null; this.alive--; }
      }
    }
  };
  // When peeling stalls but we hold enough packets, solve the rest by Gaussian elimination.
  Decoder.prototype.maybeSolve = function () {
    var missing = this.nMiss;
    if (missing <= 0 || this.alive < missing) return;
    if (missing > 1500) return; // bigger is too slow for the main thread; peeling gets it there first
    var step = Math.max(1, Math.ceil(missing * 0.02));
    if (this.useful < this.lastSolveAt + step) return;
    this.lastSolveAt = this.useful;
    var t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.solveAttempts++;
    var ok = this.solve();
    this.solveMs += (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return ok;
  };
  Decoder.prototype.solve = function () {
    // Columns are the missing chunks in list order: chunk c is column pos[c]. No K-sized scan.
    var n = this.nMiss, W = (n + 31) >> 5, S = this.S, pos = this.pos, recs = this.recs;
    var nr = this.alive;
    // scratch for the matrix (rows x W words) and the row data (rows x S bytes), kept between attempts
    if (!this.solveRows || this.solveRows.length < nr * W) this.solveRows = new Uint32Array(Math.max(nr * W, 1024));
    if (!this.solveData || this.solveData.length < nr * S) this.solveData = new Uint8Array(Math.max(nr * S, 4096));
    var M = this.solveRows, D = this.solveData, SW = S >> 2, D32 = new Uint32Array(D.buffer, D.byteOffset, D.length >> 2);
    M.fill(0, 0, nr * W);
    var r0 = 0;
    for (var ri = 0; ri < recs.length && r0 < nr; ri++) {
      var rec = recs[ri];
      if (!rec) continue;
      for (var q = 0; q < rec.idx.length; q++) { var k0 = pos[rec.idx[q]]; if (k0 >= 0) M[r0 * W + (k0 >> 5)] |= 1 << (k0 & 31); }
      D.set(rec.data, r0 * S);
      r0++;
    }
    nr = r0;
    var order = new Int32Array(nr); // row permutation, instead of moving rows around
    for (var i = 0; i < nr; i++) order[i] = i;
    var r = 0;
    for (var col = 0; col < n && r < nr; col++) {
      var w = col >> 5, m = 1 << (col & 31), piv = -1;
      for (i = r; i < nr; i++) if (M[order[i] * W + w] & m) { piv = i; break; }
      if (piv < 0) return false; // rank-deficient: need more packets
      var tmp = order[r]; order[r] = order[piv]; order[piv] = tmp;
      var P = order[r], po = P * W, pdo = P * SW;
      for (var i2 = 0; i2 < nr; i2++) {
        var R2 = order[i2];
        if (i2 !== r && (M[R2 * W + w] & m)) {
          var ro = R2 * W, rdo = R2 * SW;
          for (var x = w; x < W; x++) M[ro + x] ^= M[po + x];
          if (S & 3) xorInto(D.subarray(R2 * S, R2 * S + S), D.subarray(P * S, P * S + S));
          else for (var y = 0; y < SW; y++) D32[rdo + y] ^= D32[pdo + y]; // whole words (Beam's S = 284)
        }
      }
      r++;
    }
    if (r < n) return false;
    // row r holds column r's chunk; copy out of the scratch (it gets reused)
    var cols = this.miss.slice(0, n);
    for (var k = 0; k < n; k++) { var row = order[k]; this.chunks[cols[k]] = D.slice(row * S, row * S + S); }
    this.known = this.K; this.nMiss = 0;
    this.recs = []; this.alive = 0;
    return true;
  };
  Decoder.prototype.finish = function () {
    if (this.known < this.K || this.blob) return;
    var b = new Uint8Array(this.K * this.S);
    for (var i = 0; i < this.K; i++) b.set(this.chunks[i], i * this.S);
    var blob = unpackBlob(b.subarray(0, this.L));
    if (!blob) { this.reset(); return; } // corrupted somehow: start over cleanly
    this.blob = blob;
    // Done and checked: drop everything only the decoding needed (for a 50 MB file, well over 100 MB).
    // After this only blob, K, S, L, useful, total and session are read.
    this.chunks = null; this.byChunk = null; this.recs = []; this.alive = 0;
    this.miss = null; this.pos = null; this.seen = new SeenSet();
    this.solveRows = null; this.solveData = null;
  };
  // 0..1. Counts useful packets, so it moves smoothly even before peeling cascades.
  Decoder.prototype.progress = function () {
    if (!this.K) return 0;
    if (this.blob) return 1;
    if (this.v === VERSION_RQ) return Math.min(0.99, this.useful / this.K);
    return Math.min(0.99, Math.max(this.known / this.K, this.useful / (this.K * 1.04)));
  };

  var Beam = {
    LINK: LINK, HEADER: HEADER, TRAILER: TRAILER, UNIT: UNIT, UNIT_S: UNIT_S,
    crc32: crc32, enc43: enc43, dec43: dec43, indicesFor: indicesFor,
    packBlob: packBlob, unpackBlob: unpackBlob, capacity: capacity,
    Encoder: Encoder, Decoder: Decoder, parse: parse, parseBytes: parseBytes,
    loadRQ: rqLoad, initRQ: rqInit, hasRQ: function () { return !!RQ; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Beam;
  else G.Beam = Beam;
})(typeof self !== 'undefined' ? self : this);
