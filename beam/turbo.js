/* Beam Turbo: a custom color barcode built for screen-to-camera speed.
 *
 * Frame layout (in cells, NX×NY, square or widescreen):
 *   white margin (3) · black ring (2) · color reference ring of 2×2 blocks (2) · interior (TX×TY tiles)
 * The margin, rings and the top-left tile (a small QR link to the receiver) never change,
 * so the camera always has a steady edge to lock onto and known colors to calibrate against.
 * The other tiles flash. Each one holds one or two whole fountain-code packets with their own error
 * correction (LDPC) and CRC, so when a camera catches the screen mid-refresh (rolling shutter), every tile that
 * came through clean still counts.
 *
 * Each cell's R, G and B are set independently to one of L levels:
 *   L = 2 -> 8 colors, 3 bits a cell (Turbo, Max)
 *   L = 4 -> 64 colors, 6 bits a cell (Hyper, Ludicrous)
 * The decoder learns how the camera mixes the screen's colors (a 3×3 matrix) from the reference ring
 * and un-mixes every cell. Then it takes out blur and uneven light, and weighs each cell against every
 * color in brightness and color together, round after round, while LDPC locks the tiles that are right.
 * The heavy loops also exist in C (color.wasm, source in beam/color/).
 *
 * Works in the browser (self.Turbo) and in Node (module.exports).
 */
(function (G) {
  'use strict';

  /* ---------- constants shared by every layout ---------- */
  var M = 3;                 // white margin
  var TILE = 31;             // cells per tile side
  var IN0 = M + 4;           // first interior cell (after the 2-cell black ring and the 2-cell reference ring)
  var LINK = 'HTTPS://7JOSH.COM/B';     // QR alphanumeric mode; /B redirects to the receiver
  // Every mode speaks the same packet unit: 11-byte header + 284 data bytes + CRC32 = 299 bytes.
  // A frame or tile carries a whole number of units, so switching modes never restarts a transfer.
  var UNIT_S = 284, UNIT = UNIT_S + 15;
  var CRC_T = new Uint32Array(256);
  (function () { for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c >>> 0; } })();
  function crc32(b, s, e) { var c = 0xFFFFFFFF; for (var i = s; i < e; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  /* ---------- receiver: find the frame in a camera image ---------- */
  function luma(d, w, h) {
    var L = new Uint8Array(w * h);
    for (var i = 0, j = 0; i < L.length; i++, j += 4) L[i] = (d[j] + 2 * d[j + 1] + d[j + 2]) >> 2;
    return L;
  }
  // Walk inward from the image edge along one line; return [outer edge, inner edge] of the white margin.
  function scan(L, w, h, x0, y0, dx, dy, len) {
    var prof = new Float32Array(len), i, x = x0, y = y0;
    for (i = 0; i < len; i++, x += dx, y += dy) {
      var xi = x | 0, yi = y | 0;
      if (xi < 1 || yi < 1 || xi >= w - 1 || yi >= h - 1) { prof[i] = -1; continue; }
      var k = (yi * w + xi) * 4, o2 = dx ? w * 4 : 4;
      // brightness of this pixel and its two neighbours across the line, read straight from RGBA
      prof[i] = (L[k - o2] + 2 * L[k - o2 + 1] + L[k - o2 + 2] + 2 * (L[k] + 2 * L[k + 1] + L[k + 2]) + L[k + o2] + 2 * L[k + o2 + 1] + L[k + o2 + 2]) / 16;
    }
    var lo = 255, hi = 0;
    for (i = 0; i < len; i++) { if (prof[i] < 0) continue; if (prof[i] > hi) hi = prof[i]; }
    if (hi < 90) return null;
    // the dark level outside: the minimum before the first bright point
    var first = -1;
    for (i = 0; i < len; i++) { if (prof[i] >= 0 && prof[i] < lo) lo = prof[i]; if (prof[i] > lo + 0.6 * (hi - lo) && hi - lo > 60) { first = i; break; } }
    if (first < 0) return null;
    var thr = (lo + hi) / 2;
    // outer edge: dark -> bright crossing at/just before `first`
    var a = first; while (a > 0 && prof[a - 1] >= thr) a--;
    if (a === 0) return null;
    var e1 = a - 1 + (thr - prof[a - 1]) / (prof[a] - prof[a - 1] || 1);
    // inner edge: bright -> dark (the black ring)
    var b = a; while (b < len - 1 && prof[b + 1] >= thr) b++;
    if (b >= len - 1) return null;
    var e2 = b + (prof[b] - thr) / (prof[b] - prof[b + 1] || 1);
    return [e1, e2];
  }
  function fitLine(pts) { // pts: [t, s] where s = a*t + b. RANSAC then least squares.
    if (pts.length < 5) return null;
    var best = null, bestN = 0, it, i;
    for (it = 0; it < 40; it++) {
      var p = pts[(Math.random() * pts.length) | 0], q = pts[(Math.random() * pts.length) | 0];
      if (Math.abs(p[0] - q[0]) < 1e-6) continue;
      var a = (q[1] - p[1]) / (q[0] - p[0]), b = p[1] - a * p[0], n = 0;
      for (i = 0; i < pts.length; i++) if (Math.abs(a * pts[i][0] + b - pts[i][1]) < 1.6) n++;
      if (n > bestN) { bestN = n; best = [a, b]; }
    }
    if (!best || bestN < Math.max(5, pts.length * 0.45)) return null;
    var st = 0, ss = 0, stt = 0, sts = 0, c = 0;
    for (i = 0; i < pts.length; i++) {
      if (Math.abs(best[0] * pts[i][0] + best[1] - pts[i][1]) >= 1.6) continue;
      var t = pts[i][0], s = pts[i][1]; st += t; ss += s; stt += t * t; sts += t * s; c++;
    }
    var den = c * stt - st * st;
    if (!den) return null;
    var A = (c * sts - st * ss) / den;
    return [A, (ss - A * st) / c];
  }
  // left/right lines are x = a*y + b; top/bottom lines are y = a*x + b
  function meet(v, hz) { // v: x = a1*y + b1, hz: y = a2*x + b2
    var x = (v[0] * hz[1] + v[1]) / (1 - v[0] * hz[0]);
    return [x, hz[0] * x + hz[1]];
  }
  function homography(src, dst) { // 4+ point pairs, least squares with h33 = 1
    var A = [], B = [], i;
    for (i = 0; i < src.length; i++) {
      var u = src[i][0], v = src[i][1], x = dst[i][0], y = dst[i][1];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); B.push(x);
      A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); B.push(y);
    }
    var NM = [], NB = [], r, c, k;
    for (r = 0; r < 8; r++) { NM.push(new Array(8).fill(0)); NB.push(0); }
    for (k = 0; k < A.length; k++) for (r = 0; r < 8; r++) { NB[r] += A[k][r] * B[k]; for (c = 0; c < 8; c++) NM[r][c] += A[k][r] * A[k][c]; }
    for (c = 0; c < 8; c++) {
      var piv = c; for (r = c + 1; r < 8; r++) if (Math.abs(NM[r][c]) > Math.abs(NM[piv][c])) piv = r;
      if (Math.abs(NM[piv][c]) < 1e-12) return null;
      var tm = NM[c]; NM[c] = NM[piv]; NM[piv] = tm; var tb = NB[c]; NB[c] = NB[piv]; NB[piv] = tb;
      for (r = 0; r < 8; r++) if (r !== c) { var f = NM[r][c] / NM[c][c]; if (!f) continue; for (k = c; k < 8; k++) NM[r][k] -= f * NM[c][k]; NB[r] -= f * NB[c]; }
    }
    var h = []; for (r = 0; r < 8; r++) h.push(NB[r] / NM[r][r]);
    h.push(1);
    return h;
  }
  // Find the white margin's outer and inner edges on all four sides -> 8 corners in camera pixels.
  function findCorners(L, w, h) {
    var lines = 28, sides = [[], [], [], []], inner = [[], [], [], []], i;
    var reach = 0.55;
    for (i = 0; i < lines; i++) {
      var f = 0.1 + 0.8 * i / (lines - 1), e;
      var yy = f * h, xx = f * w;
      if ((e = scan(L, w, h, 0, yy, 1, 0, (w * reach) | 0))) { sides[3].push([yy, e[0]]); inner[3].push([yy, e[1]]); }
      if ((e = scan(L, w, h, w - 1, yy, -1, 0, (w * reach) | 0))) { sides[1].push([yy, w - 1 - e[0]]); inner[1].push([yy, w - 1 - e[1]]); }
      if ((e = scan(L, w, h, xx, 0, 0, 1, (h * reach) | 0))) { sides[0].push([xx, e[0]]); inner[0].push([xx, e[1]]); }
      if ((e = scan(L, w, h, xx, h - 1, 0, -1, (h * reach) | 0))) { sides[2].push([xx, h - 1 - e[0]]); inner[2].push([xx, h - 1 - e[1]]); }
    }
    var O = sides.map(fitLine), I = inner.map(fitLine);
    if (O.some(function (l) { return !l; }) || I.some(function (l) { return !l; })) return null;
    // corners: top-left, top-right, bottom-right, bottom-left
    var oc = [meet(O[3], O[0]), meet(O[1], O[0]), meet(O[1], O[2]), meet(O[3], O[2])];
    var ic = [meet(I[3], I[0]), meet(I[1], I[0]), meet(I[1], I[2]), meet(I[3], I[2])];
    var width = (Math.hypot(oc[1][0] - oc[0][0], oc[1][1] - oc[0][1]) + Math.hypot(oc[2][0] - oc[3][0], oc[2][1] - oc[3][1])) / 2;
    var height = (Math.hypot(oc[3][0] - oc[0][0], oc[3][1] - oc[0][1]) + Math.hypot(oc[2][0] - oc[1][0], oc[2][1] - oc[1][1])) / 2, side = Math.max(width, height);
    var margin = (Math.hypot(ic[0][0] - oc[0][0], ic[0][1] - oc[0][1]) + Math.hypot(ic[2][0] - oc[2][0], ic[2][1] - oc[2][1])) / (2 * Math.SQRT2);
    return { oc: oc, ic: ic, side: side, width: width, height: height, margin: margin };
  }
  function project(H, u, v) {
    var z = H[6] * u + H[7] * v + 1;
    return [(H[0] * u + H[1] * v + H[2]) / z, (H[3] * u + H[4] * v + H[5]) / z];
  }

  /* LDPC (irregular repeat-accumulate) for Beam tiles.
   * Every info bit joins DV random checks; check j also links parity bits p[j-1] and p[j]
   * (the "accumulator"), so encoding is linear-time: p[j] = p[j-1] ^ xor(info bits in check j).
   * Decoding: layered normalized min-sum on log-likelihood ratios (positive = bit 0), stopping as soon
   * as every check is satisfied. */
  function makeLdpc(n, k, seed) {
    var m = n - k, DV = 3, i, j;
    // deterministic PRNG
    var s = seed >>> 0 || 1;
    function rnd() { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }
    // spread info-bit edges evenly over checks: DV copies of each info bit, shuffled, dealt to checks
    var slots = new Int32Array(k * DV);
    for (i = 0; i < k * DV; i++) slots[i] = i % k;
    for (i = slots.length - 1; i > 0; i--) { j = (rnd() * (i + 1)) | 0; var t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
    var chkInfo = []; for (j = 0; j < m; j++) chkInfo.push([]);
    for (i = 0; i < slots.length; i++) {
      var c = i % m, v = slots[i], tries = 0;
      while (chkInfo[c].indexOf(v) >= 0 && tries++ < m) c = (c + 1) % m; // no repeated bit in one check
      chkInfo[c].push(v);
    }
    // CSR: for check j, variables = its info bits, then parity j-1 (if j>0) and parity j. Parity bit j is variable k + j.
    var start = new Int32Array(m + 1), edges = [];
    for (j = 0; j < m; j++) {
      start[j] = edges.length;
      for (i = 0; i < chkInfo[j].length; i++) edges.push(chkInfo[j][i]);
      if (j > 0) edges.push(k + j - 1);
      edges.push(k + j);
    }
    start[m] = edges.length;
    var EV = Int32Array.from(edges), E = EV.length;
    var infoChecks = chkInfo.map(function (a) { return Int32Array.from(a); });

    function encode(u) { // u: Uint8Array(k) of 0/1 -> codeword Uint8Array(n)
      var cw = new Uint8Array(n); cw.set(u);
      var p = 0;
      for (var j2 = 0; j2 < m; j2++) {
        var x = p, a = infoChecks[j2];
        for (var q = 0; q < a.length; q++) x ^= u[a[q]];
        cw[k + j2] = x; p = x;
      }
      return cw;
    }
    function checksOk(bits) {
      for (var j2 = 0; j2 < m; j2++) { var x = 0; for (var e = start[j2]; e < start[j2 + 1]; e++) x ^= bits[EV[e]]; if (x) return false; }
      return true;
    }
    var Lp = new Float32Array(n), R = new Float32Array(E), Q = new Float32Array(64), hard = new Uint8Array(n);
    // llr: Float32Array(n), positive means "bit is 0". Returns the k info bits, or null.
    // maxUnsat: give up straight away if more than this share of checks fail on the raw guesses
    // (past about a third, the tile is too damaged for LDPC to recover, so don't spend time on it).
    function decode(llr, maxIter, maxUnsat) {
      for (var v = 0; v < n; v++) { Lp[v] = llr[v]; hard[v] = llr[v] < 0 ? 1 : 0; }
      var bad = 0;
      for (var j3 = 0; j3 < m; j3++) { var x3 = 0; for (var e3 = start[j3]; e3 < start[j3 + 1]; e3++) x3 ^= hard[EV[e3]]; bad += x3; }
      if (!bad) return hard.slice(0, k);
      if (maxUnsat && bad > m * maxUnsat) return null;
      R.fill(0);
      for (var it = 0; it < maxIter; it++) {
        for (var j2 = 0; j2 < m; j2++) {
          var e0 = start[j2], e1 = start[j2 + 1], min1 = 1e9, min2 = 1e9, idx = -1, sgn = 0, d;
          for (var e = e0, q = 0; e < e1; e++, q++) {
            var qv = Lp[EV[e]] - R[e]; Q[q] = qv;
            if (qv < 0) { sgn ^= 1; qv = -qv; }
            if (qv < min1) { min2 = min1; min1 = qv; idx = q; } else if (qv < min2) min2 = qv;
          }
          for (e = e0, q = 0; e < e1; e++, q++) {
            var qq = Q[q], mag = (q === idx ? min2 : min1) * 0.8, neg = sgn ^ (qq < 0 ? 1 : 0);
            var r = neg ? -mag : mag;
            R[e] = r; Lp[EV[e]] = qq + r;
          }
        }
        for (v = 0; v < n; v++) hard[v] = Lp[v] < 0 ? 1 : 0;
        if (checksOk(hard)) return hard.slice(0, k);
        // A decode that's going to work keeps cutting the failed checks; one that won't stalls.
        // Every 8 rounds, give up unless they've dropped by a quarter. (Measured: tiles that succeed
        // take ~7-10 rounds; this cuts ~40% of the time spent on tiles that never would.)
        if ((it & 7) === 7) {
          var nb = unsatisfied(hard);
          if (nb > bad * 0.75) return null;
          bad = nb;
        }
      }
      return null;
    }
    function unsatisfied(bits) {
      var bad = 0;
      for (var j2 = 0; j2 < m; j2++) { var x = 0; for (var e = start[j2]; e < start[j2 + 1]; e++) x ^= bits[EV[e]]; bad += x; }
      return bad;
    }
    return { n: n, k: k, m: m, edges: E, start: start, ev: EV, encode: encode, decode: decode, unsatisfied: unsatisfied };
  }

  /* ---------- whitening, so no tile ever shows big flat areas ---------- */
  var WHITE = [], WHITE_LEN = 1024;
  function white(t) {
    while (WHITE.length <= t) {
      var a = new Uint8Array(WHITE_LEN), s = (0x2545F491 ^ Math.imul(WHITE.length + 1, 0x9E3779B1)) | 0;
      if (!s) s = 1;
      for (var i = 0; i < WHITE_LEN; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; a[i] = s & 255; }
      WHITE.push(a);
    }
    return WHITE[t];
  }

  // a fixed shuffle of codeword bits across a tile's cells, so one bad cell hits many different checks
  function shuffle(n) {
    var p = new Int32Array(n), s = 0x13572468 ^ n, i, j;
    for (i = 0; i < n; i++) p[i] = i;
    for (i = n - 1; i > 0; i--) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; j = (s >>> 0) % (i + 1); var t = p[i]; p[i] = p[j]; p[j] = t; }
    return p;
  }

  /* ---------- LDPC for many tiles: color.wasm, 8 at a time (source in beam/color/), or one by one here ---------- */
  var FAST = null; // the module's exports, once it's loaded and the browser has WebAssembly SIMD
  function loadFast(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('color.wasm ' + r.status); return r.arrayBuffer(); }).then(initFast).catch(function () { return false; });
  }
  function initFast(bytes) { return WebAssembly.instantiate(bytes, {}).then(function (m) { FAST = m.instance.exports; return true; }); }
  // batches(code, perm)(n, rounds, llr, flip): decode n tiles. llr(k) gives tile k's confidences, one per bit
  // of its cells, flip(k) the bits the whitening turned over. Returns each tile's bytes, or null.
  function batches(ld, perm) {
    var n = ld.n, bytes = ld.k >> 3, one = null, at = null;
    function put(Ctor, a) { var p = FAST.alloc(a.length * 4); new Ctor(FAST.memory.buffer, p, a.length).set(a); return p; }
    return function (count, rounds, llr, flip) {
      var out = new Array(count).fill(null), k, i;
      if (!FAST) {
        if (!one) one = new Float32Array(n);
        for (k = 0; k < count; k++) {
          var l = llr(k), f = flip(k);
          for (i = 0; i < n; i++) one[i] = f[i] ? -l[perm[i]] : l[perm[i]];
          var u = ld.decode(one, rounds, 0.47);
          if (u) { out[k] = new Uint8Array(bytes); for (i = 0; i < ld.k; i++) if (u[i]) out[k][i >> 3] |= 1 << (7 - (i & 7)); }
        }
        return out;
      }
      if (!at) at = { start: put(Int32Array, ld.start), ev: put(Int32Array, ld.ev), perm: put(Int32Array, perm), L: FAST.alloc(n * 16), R: FAST.alloc(ld.edges * 16), llr: FAST.alloc(n * 4), out: FAST.alloc(bytes), flip: new Map() };
      for (k = 0; k < count; k += 8) {
        var m = Math.min(8, count - k);
        for (i = 0; i < m; i++) {
          var fl = flip(k + i);
          if (!at.flip.has(fl)) at.flip.set(fl, put(Int32Array, fl));
          var given = llr(k + i, at.llr); // or null: it has written them there itself
          if (given) new Float32Array(FAST.memory.buffer, at.llr, n).set(given);
          FAST.load(at.L, i, at.llr, n, at.perm, at.flip.get(fl));
        }
        var ok = FAST.decode(at.L, at.R, ld.m, at.start, at.ev, m, rounds, ld.m);
        for (i = 0; i < m; i++) if (ok >> i & 1) { FAST.bits(at.L, i, at.out, bytes); out[k + i] = new Uint8Array(FAST.memory.buffer, at.out, bytes).slice(); }
      }
      return out;
    };
  }

  /* ---------- one layout = TX×TY tiles at L levels per channel ---------- */
  function make(TX, TY, L) {
  var BITS = L === 4 ? 6 : 3, CMASK = (1 << BITS) - 1, NC = 1 << BITS;
  // Each tile is one LDPC codeword: TILE²·BITS bits, carrying 1 (8 colors) or 2 (64 colors) shared units
  // at about rate 0.83, with soft decisions from every cell's measured color.
  var NBITS = TILE * TILE * BITS, UNITS = L === 4 ? 2 : 1, PACKET = UNITS * UNIT, KBITS = PACKET * 8;
  var LD = makeLdpc(NBITS, KBITS, 0x5EED ^ (NBITS * 2654435761));
  var PERM = shuffle(NBITS); LD.many = batches(LD, PERM);
  var DX = TILE * TX, DY = TILE * TY, NX = DX + IN0 * 2, NY = DY + IN0 * 2, NN = DX * DY;
  var QR_TILE = 0, DATA_TILES = [];
  for (var t = 0; t < TX * TY; t++) if (t !== QR_TILE) DATA_TILES.push(t);
  // screen value of each level, and of each color index c = (r*L + g)*L + b
  var LEVELS = L === 4 ? [0, 85, 170, 255] : [0, 255];
  var PAL = new Uint8Array(NC * 3), LVL = new Uint8Array(NC * 3);
  for (var c0 = 0; c0 < NC; c0++) {
    var lr = (c0 / (L * L)) | 0, lg = ((c0 / L) | 0) % L, lb = c0 % L;
    LVL[c0 * 3] = lr; LVL[c0 * 3 + 1] = lg; LVL[c0 * 3 + 2] = lb;
    PAL[c0 * 3] = LEVELS[lr]; PAL[c0 * 3 + 1] = LEVELS[lg]; PAL[c0 * 3 + 2] = LEVELS[lb];
  }
  // each color's bits, first bit lowest: per channel its level as a Gray code (as in tileCells)
  var GRAY = new Uint8Array(NC);
  for (c0 = 0; c0 < NC; c0++) for (var g0 = 0; g0 < 3; g0++) { var gl = LVL[c0 * 3 + g0]; GRAY[c0] |= L === 2 ? gl << g0 : (gl >> 1) << (g0 * 2) | ((gl ^ (gl >> 1)) & 1) << (g0 * 2 + 1); }
  var WHITE_IDX = NC - 1;

  /* ---------- tile <-> cells ---------- */
  // Bits in a cell: per channel, its level as a Gray code (8 colors: 1 bit; 64 colors: 2 bits),
  // so a level read one step off flips only one bit.
  function wbit(t, i) { var w = white(t); return (w[i >> 3] >> (7 - (i & 7))) & 1; }
  // packet bytes -> the tile's cells (color indexes)
  function tileCells(packet, t, out) {
    var u = new Uint8Array(KBITS), i, c, ch;
    for (i = 0; i < KBITS; i++) u[i] = (packet[i >> 3] >> (7 - (i & 7))) & 1;
    var cw = LD.encode(u), cellBits = new Uint8Array(NBITS), w = white(t);
    for (i = 0; i < NBITS; i++) cellBits[PERM[i]] = cw[i] ^ ((w[i >> 3] >> (7 - (i & 7))) & 1);
    for (c = 0; c < TILE * TILE; c++) {
      var col = 0, o = c * BITS;
      if (L === 2) col = (cellBits[o] << 2) | (cellBits[o + 1] << 1) | cellBits[o + 2];
      else for (ch = 0; ch < 3; ch++) { var g = (cellBits[o + ch * 2] << 1) | cellBits[o + ch * 2 + 1]; col = col * 4 + (g ^ (g >> 1)); }
      out[c] = col;
    }
    return out;
  }
  // For the LDPC decoder, per tile: which of its cells' bits is bit i of the codeword (PERM), and -1
  // where the whitening flips it.
  var ORDER = [];
  function order(t) {
    if (!ORDER[t]) { var f = new Int32Array(NBITS), w = white(t); for (var i = 0; i < NBITS; i++) f[i] = -((w[i >> 3] >> (7 - (i & 7))) & 1); ORDER[t] = f; }
    return ORDER[t];
  }
  /* ---------- the static part of the frame ---------- */
  var REF = [], STATIC = null, QRMAP = null;
  function buildStatic(qrcode) {
    if (STATIC) return STATIC;
    var s = new Uint8Array(NX * NY).fill(255), x, y;
    for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) {
      var d = Math.min(x, y, NX - 1 - x, NY - 1 - y);
      if (d < M) s[y * NX + x] = WHITE_IDX;
      else if (d <= M + 1) s[y * NX + x] = 0;
    }
    // reference ring: 2×2 blocks walked clockwise, stepping through every color.
    // Sampled at a block's center, a reference color stays pure even when the camera blurs.
    var lo = M + 2, hiX = NX - M - 4, hiY = NY - M - 4, k = 0, pts = [], step = NC === 8 ? 3 : 23;
    for (x = lo; x < hiX; x += 2) pts.push([x, lo, 0]);
    for (y = lo; y < hiY; y += 2) pts.push([hiX, y, 1]);
    for (x = hiX; x > lo; x -= 2) pts.push([x, hiY, 2]);
    for (y = hiY; y > lo; y -= 2) pts.push([lo, y, 3]);
    REF.length = 0;
    pts.forEach(function (p) {
      var c = (k++ * step) % NC;
      for (var j = 0; j < 4; j++) s[(p[1] + (j >> 1)) * NX + p[0] + (j & 1)] = c;
      REF.push({ x: p[0] + 0.5, y: p[1] + 0.5, c: c, side: p[2] });
    });
    // QR link in the top-left tile, 1 module per cell, centered with a light quiet zone
    var q = qrcode(2, 'M'); q.addData(LINK, 'Alphanumeric'); q.make();
    var n = q.getModuleCount(), off = (TILE - n) >> 1;
    QRMAP = new Uint8Array(TILE * TILE);
    for (y = 0; y < TILE; y++) for (x = 0; x < TILE; x++) {
      var qy = y - off, qx = x - off;
      var dark = qy >= 0 && qx >= 0 && qy < n && qx < n && q.isDark(qy, qx);
      QRMAP[y * TILE + x] = dark ? 0 : 1;
      s[(IN0 + y) * NX + IN0 + x] = dark ? 0 : WHITE_IDX;
    }
    return (STATIC = s);
  }
  function tileOrigin(t) { return [IN0 + (t % TX) * TILE, IN0 + ((t / TX) | 0) * TILE]; }

  /* ---------- sender: draw a frame (1 px per cell) ---------- */
  var tmpCells = new Uint8Array(TILE * TILE), base = null;
  // img: ImageData NX×NY; units: PER_FRAME·UNITS shared packet units, filled tile by tile
  function render(img, units, qrcode) {
    var s = buildStatic(qrcode || qrLib), d = img.data, i, x, y;
    if (!base) {
      base = new Uint8ClampedArray(NX * NY * 4);
      for (i = 0; i < NX * NY; i++) {
        var c = s[i]; base[i * 4 + 3] = 255; if (c === 255) continue;
        base[i * 4] = PAL[c * 3]; base[i * 4 + 1] = PAL[c * 3 + 1]; base[i * 4 + 2] = PAL[c * 3 + 2];
      }
    }
    d.set(base);
    for (var k = 0; k < DATA_TILES.length; k++) {
      var t = DATA_TILES[k], o = tileOrigin(t);
      var pk = new Uint8Array(PACKET);
      for (var u = 0; u < UNITS; u++) pk.set(units[k * UNITS + u], u * UNIT);
      tileCells(pk, t, tmpCells);
      for (y = 0; y < TILE; y++) {
        var j = ((o[1] + y) * NX + o[0]) * 4, r0 = y * TILE;
        for (x = 0; x < TILE; x++, j += 4) { var cc = tmpCells[r0 + x] * 3; d[j] = PAL[cc]; d[j + 1] = PAL[cc + 1]; d[j + 2] = PAL[cc + 2]; }
      }
    }
    return img;
  }

  /* ---------- receiver ---------- */
  // Sample one camera frame through homography H at rotation r. Returns what later steps need.
  // Sample one camera frame through a homography. `swap`: the frame appears turned 90° in the image.
  // wide: average each cell over at least 3×3 camera pixels. Phone cameras can alias the screen's RGB
  // subpixel stripes into false colors (moiré); a single-pixel sample then reads nonsense, while an
  // average over the cell's middle cancels most of it. It costs some sharpness on blurry frames, so
  // the worker picks per phone (see wideSampling in worker.js).
  function sampler(d, w, h, geo, swap, wide) {
    var OW = swap ? NY : NX, OH = swap ? NX : NY;
    var src = [[0, 0], [OW, 0], [OW, OH], [0, OH], [M, M], [OW - M, M], [OW - M, OH - M], [M, OH - M]];
    var H = homography(src, geo.oc.concat(geo.ic));
    if (!H) return null;
    var cellPx = (geo.width / OW + geo.height / OH) / 2, rad = Math.max(wide ? 1 : 0, Math.min(2, Math.floor(cellPx * 0.2)));
    var H0 = H[0], H1 = H[1], H2 = H[2], H3 = H[3], H4 = H[4], H5 = H[5], H6 = H[6], H7 = H[7];
    function into(x, y, r, out, o) { // average RGB around the center of frame cell (x, y)
      var cx0 = x + 0.5, cy0 = y + 0.5, u, v;
      if (r === 0) { u = cx0; v = cy0; } else if (r === 1) { u = NY - cy0; v = cx0; } else if (r === 2) { u = NX - cx0; v = NY - cy0; } else { u = cy0; v = NX - cx0; }
      var z = H6 * u + H7 * v + 1, cx = Math.round((H0 * u + H1 * v + H2) / z), cy = Math.round((H3 * u + H4 * v + H5) / z);
      var R = 0, Gr = 0, B = 0, n = 0;
      for (var yy = cy - rad; yy <= cy + rad; yy++) {
        if (yy < 0 || yy >= h) continue;
        for (var xx = cx - rad; xx <= cx + rad; xx++) {
          if (xx < 0 || xx >= w) continue;
          var k = (yy * w + xx) * 4; R += d[k]; Gr += d[k + 1]; B += d[k + 2]; n++;
        }
      }
      if (n) { out[o] = R / n; out[o + 1] = Gr / n; out[o + 2] = B / n; } else out[o] = out[o + 1] = out[o + 2] = 0;
    }
    // Every interior cell at once, RGB after RGB into `out`.
    function grid(r, out) {
      // the same turn as in into(), folded into the homography: frame cell -> camera pixel
      var a, b, c;
      function turn(p, q, t) {
        if (r === 0) return [p, q, t];
        if (r === 1) return [q, -p, t + p * NY];
        if (r === 2) return [-p, -q, t + p * NX + q * NY];
        return [-q, p, t + q * NX];
      }
      a = turn(H0, H1, H2); b = turn(H3, H4, H5); c = turn(H6, H7, 1);
      var a0 = a[0], a1 = a[1], a2 = a[2], b0 = b[0], b1 = b[1], b2 = b[2], c0 = c[0], c1 = c[1], c2 = c[2], side = 2 * rad + 1, scale = 1 / (side * side), w4 = w * 4;
      for (var y = 0, o = 0; y < DY; y++) {
        for (var x = 0; x < DX; x++, o += 3) {
          var u = IN0 + x + 0.5, v = IN0 + y + 0.5;
          var z = 1 / (c0 * u + c1 * v + c2), cx = (a0 * u + a1 * v + a2) * z + 0.5 | 0, cy = (b0 * u + b1 * v + b2) * z + 0.5 | 0;
          if (cx < rad) cx = rad; else if (cx >= w - rad) cx = w - rad - 1;
          if (cy < rad) cy = rad; else if (cy >= h - rad) cy = h - rad - 1;
          var k = (cy * w + cx) * 4;
          if (!rad) { out[o] = d[k]; out[o + 1] = d[k + 1]; out[o + 2] = d[k + 2]; continue; }
          var R = 0, Gr = 0, B = 0;
          for (var yy = 0, k2 = k - rad * (w4 + 4); yy < side; yy++, k2 += w4 - side * 4) for (var xx = 0; xx < side; xx++, k2 += 4) { R += d[k2]; Gr += d[k2 + 1]; B += d[k2 + 2]; }
          out[o] = R * scale; out[o + 1] = Gr * scale; out[o + 2] = B * scale;
        }
      }
    }
    return { into: into, grid: grid, cellPx: cellPx, swap: !!swap };
  }
  // Which way up is it? Correlate the QR tile's brightness with the known QR pattern at each rotation.
  function orient(S) {
    if (!STATIC) buildStatic(qrLib);
    var rots = NX === NY ? [0, 1, 2, 3] : S.swap ? [1, 3] : [0, 2];
    var best = -1, score = -1, second = -1, tmp = new Float32Array(3);
    rots.forEach(function (r) {
      var sl = 0, sp = 0, sll = 0, slp = 0, nq = 0;
      for (var y = 0; y < TILE; y += 1) for (var x = 0; x < TILE; x += 1) {
        S.into(IN0 + x, IN0 + y, r, tmp, 0);
        var l = (tmp[0] + 2 * tmp[1] + tmp[2]) / 4, pv = QRMAP[y * TILE + x];
        sl += l; sp += pv; sll += l * l; slp += l * pv; nq++;
      }
      var cov = slp / nq - (sl / nq) * (sp / nq), vl = sll / nq - (sl / nq) * (sl / nq), vp = sp / nq - (sp / nq) * (sp / nq);
      var corr = vl > 0 && vp > 0 ? cov / Math.sqrt(vl * vp) : 0;
      if (corr > score) { second = score; score = corr; best = r; } else if (corr > second) second = corr;
    });
    // for 2 candidate rotations, how clearly the winner beats the loser; for 4, beats the runner-up
    return { r: best, score: score - Math.max(0, second) };
  }
  // Sample the reference blocks; fit how the camera maps screen colors: obs = A·v + b.
  // Returns the fit and its error (used to tell 8-color from 64-color frames apart).
  function calibrate(S, r) {
    if (!STATIC) buildStatic(qrLib);
    var n = REF.length, obs = new Float32Array(n * 3), i, a, b2, ch;
    for (i = 0; i < n; i++) S.into(REF[i].x, REF[i].y, r, obs, i * 3);
    // least squares per output channel: obs_ch = A[ch]·[v_r, v_g, v_b] + b_ch
    var XtX = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], XtY = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    for (i = 0; i < n; i++) {
      var c = REF[i].c, xv = [PAL[c * 3] / 255, PAL[c * 3 + 1] / 255, PAL[c * 3 + 2] / 255, 1];
      for (a = 0; a < 4; a++) { for (b2 = 0; b2 < 4; b2++) XtX[a][b2] += xv[a] * xv[b2]; for (ch = 0; ch < 3; ch++) XtY[ch][a] += xv[a] * obs[i * 3 + ch]; }
    }
    var coef = [];
    for (ch = 0; ch < 3; ch++) { var sol = solve(XtX, XtY[ch]); if (!sol) return null; coef.push(sol); }
    var err = 0;
    for (i = 0; i < n; i++) {
      var c2 = REF[i].c, x0 = PAL[c2 * 3] / 255, x1 = PAL[c2 * 3 + 1] / 255, x2 = PAL[c2 * 3 + 2] / 255;
      for (ch = 0; ch < 3; ch++) { var e = obs[i * 3 + ch] - (coef[ch][0] * x0 + coef[ch][1] * x1 + coef[ch][2] * x2 + coef[ch][3]); err += e * e; }
    }
    return { coef: coef, obs: obs, err: Math.sqrt(err / (n * 3)) };
  }

  // Decode one camera frame, given where the margin's corners are (and optionally the orientation).
  // The scratch arrays are kept between frames instead of allocated fresh each time.
  var POOL = {};
  function arr(name, Ctor, len) { return POOL[name] || (POOL[name] = new Ctor(len)); }
  var MEM = null; // where the frame's arrays are in color.wasm
  function decodeAt(d, w, h, geo, pre) {
    var S = pre && pre.S || sampler(d, w, h, geo, false);
    if (!S) return { found: false };
    if (S.cellPx < 2.4) return { found: true, far: true, packets: [] };
    var o0 = pre && pre.o || orient(S);
    if (o0.score < 0.25) return { found: true, packets: [], lost: true };
    var r = o0.r, cal = pre && pre.cal || calibrate(S, r);
    if (!cal) return { found: true, packets: [], lost: true };
    var A = cal.coef, i, x, y, q, ch, c, e, ldpcMs = 0;
    // contrast check: white minus black, in green
    if (A[1][0] + A[1][1] + A[1][2] < 40) return { found: true, packets: [], lost: true };
    // invert the 3×3 color mixing: v = Minv · (obs - b)
    var Mi = inv3([[A[0][0], A[0][1], A[0][2]], [A[1][0], A[1][1], A[1][2]], [A[2][0], A[2][1], A[2][2]]]);
    if (!Mi) return { found: true, packets: [], lost: true };
    var B0 = A[0][3], B1 = A[1][3], B2 = A[2][3];
    var I0 = Mi[0][0], I1 = Mi[0][1], I2 = Mi[0][2], I3 = Mi[1][0], I4 = Mi[1][1], I5 = Mi[1][2], I6 = Mi[2][0], I7 = Mi[2][1], I8 = Mi[2][2];
    function unmix(a, n3) { // in place
      for (var o = 0; o < n3; o += 3) {
        var a0 = a[o] - B0, a1 = a[o + 1] - B1, a2 = a[o + 2] - B2;
        a[o] = I0 * a0 + I1 * a1 + I2 * a2; a[o + 1] = I3 * a0 + I4 * a1 + I5 * a2; a[o + 2] = I6 * a0 + I7 * a1 + I8 * a2;
      }
    }
    // per-channel level values as the camera actually sees them (handles its tone curve), and where each
    // color actually lands. Measured centers absorb whatever non-linear color mixing the camera does that
    // the 3×3 matrix can't; they lean on the per-channel levels where the ring shows a color only a few times.
    var LV = new Float32Array(3 * L), LN = new Float32Array(3 * L), CV = new Float32Array(NC * 3), CN = new Float32Array(NC), ref = Float32Array.from(cal.obs);
    unmix(ref, ref.length);
    for (i = 0; i < REF.length; i++) {
      c = REF[i].c; CN[c]++;
      for (ch = 0; ch < 3; ch++) { var lv = ch * L + LVL[c * 3 + ch], rv = ref[i * 3 + ch]; LV[lv] += rv; LN[lv]++; CV[c * 3 + ch] += rv; }
    }
    for (i = 0; i < 3 * L; i++) LV[i] = LN[i] ? LV[i] / LN[i] : LEVELS[i % L] / 255;
    for (c = 0; c < NC; c++) for (ch = 0; ch < 3; ch++) CV[c * 3 + ch] = (CV[c * 3 + ch] + LV[ch * L + LVL[c * 3 + ch]]) / (CN[c] + 1);

    // E: the color of every interior cell and the ring of cells around them, W2 a row.
    // isData: a cell carrying data (used in fits). isFixed: its value is known (static, or in a verified tile).
    var W2 = DX + 2, E = arr('E', Uint8Array, W2 * (DY + 2)), isData = arr('isData', Uint8Array, NN), isFixed = arr('isFixed', Uint8Array, NN);
    for (y = -1; y <= DY; y++) for (x = -1; x <= DX; x++) {
      var st = STATIC[(IN0 + y) * NX + IN0 + x];
      E[(y + 1) * W2 + x + 1] = st === 255 ? 0 : st;
      if (x >= 0 && y >= 0 && x < DX && y < DY) { q = y * DX + x; isData[q] = st === 255 ? 1 : 0; isFixed[q] = 1 - isData[q]; }
    }
    // Regions, for whatever changes slowly over the frame. Values are bilinear between region centers:
    // for every column and row, the region to its left (or above) and how far it is towards the next.
    var RGX = Math.max(4, TX + 2), RGY = Math.max(4, TY + 2), NR = RGX * RGY, colI = arr('colI', Int32Array, DX), colF = arr('colF', Float32Array, DX), rowI = arr('rowI', Int32Array, DY), rowF = arr('rowF', Float32Array, DY), colR = arr('colR', Int32Array, DX);
    for (x = 0; x < DX; x++) { var uu = Math.max(0, Math.min(RGX - 1.001, (x + 0.5) * RGX / DX - 0.5)); colI[x] = uu | 0; colF[x] = uu - colI[x]; colR[x] = Math.min(RGX - 1, (x * RGX / DX) | 0); }
    for (y = 0; y < DY; y++) { var vv = Math.max(0, Math.min(RGY - 1.001, (y + 0.5) * RGY / DY - 0.5)); rowI[y] = vv | 0; rowF[y] = vv - rowI[y]; }
    function rowRegion(y2) { return Math.min(RGY - 1, (y2 * RGY / DY) | 0) * RGX; }

    var U = arr('U', Float32Array, NN * 3);
    S.grid(r, U); unmix(U, NN * 3);

    // Regional gain per channel (glare, vignetting, tint across the frame). Start by matching each
    // region's spread of values to the spread the levels should have.
    var gainA = new Float32Array(NR * 3).fill(1), gainB = new Float32Array(NR * 3);
    (function () {
      var s1 = new Float64Array(NR * 3), s2 = new Float64Array(NR * 3), cnt = new Float64Array(NR);
      for (y = 0, q = 0; y < DY; y++) { var r0 = rowRegion(y); for (x = 0; x < DX; x++, q++) {
        if (!isData[q]) continue;
        var rg = r0 + colR[x]; cnt[rg]++;
        for (var c2 = 0; c2 < 3; c2++) { var v = U[q * 3 + c2]; s1[rg * 3 + c2] += v; s2[rg * 3 + c2] += v * v; }
      } }
      for (var c3 = 0; c3 < 3; c3++) {
        var em = 0, ev = 0;
        for (var l = 0; l < L; l++) em += LV[c3 * L + l] / L;
        for (l = 0; l < L; l++) ev += Math.pow(LV[c3 * L + l] - em, 2) / L;
        for (var rg2 = 0; rg2 < NR; rg2++) {
          var n2 = cnt[rg2]; if (n2 < 30) continue;
          var m = s1[rg2 * 3 + c3] / n2, va = s2[rg2 * 3 + c3] / n2 - m * m;
          if (va <= 0 || ev <= 0) continue;
          var a = Math.sqrt(va / ev) * 1.12; // blur shrinks the spread a little; refined below
          if (a < 0.3 || a > 3) continue;
          gainA[rg2 * 3 + c3] = a; gainB[rg2 * 3 + c3] = m - a * em;
        }
      }
    })();
    // Blur is handled in a brightness/color basis (an orthonormal YCbCr-like rotation of RGB), with its
    // own strength per component: cameras keep color at half the resolution of brightness (4:2:0), so
    // color smears across cells about twice as far.
    var S3 = Math.sqrt(3), S2 = Math.sqrt(2), S6 = Math.sqrt(6), t3 = 1 / S3, t2 = 1 / S2, t6 = 1 / S6;
    var CW = [new Float32Array(NC), new Float32Array(NC), new Float32Array(NC)]; // each color as Y, C1, C2
    for (c = 0; c < NC; c++) {
      CW[0][c] = t3 * (CV[c * 3] + CV[c * 3 + 1] + CV[c * 3 + 2]);
      CW[1][c] = t2 * (CV[c * 3] - CV[c * 3 + 1]);
      CW[2][c] = t6 * (CV[c * 3] + CV[c * 3 + 1] - 2 * CV[c * 3 + 2]);
    }
    // the measured frame in that basis, with the regional gains taken out: ZW[component][cell]
    var ZW = [arr('Z0', Float32Array, NN), arr('Z1', Float32Array, NN), arr('Z2', Float32Array, NN)];
    function normalize() {
      var Z0 = ZW[0], Z1 = ZW[1], Z2 = ZW[2], ga = new Float32Array((RGX + 1) * 6);
      for (var y1 = 0, q1 = 0; y1 < DY; y1++) {
        var a0 = rowI[y1] * RGX * 3, a1 = a0 + RGX * 3, fv = rowF[y1];
        for (var k = 0; k < RGX * 3; k++) { ga[k * 2] = gainA[a0 + k] * (1 - fv) + gainA[a1 + k] * fv; ga[k * 2 + 1] = gainB[a0 + k] * (1 - fv) + gainB[a1 + k] * fv; }
        for (var x1 = 0; x1 < DX; x1++, q1++) {
          var g = colI[x1] * 6, f = colF[x1], o = q1 * 3;
          var z0 = (U[o] - ga[g + 1] - f * (ga[g + 7] - ga[g + 1])) / (ga[g] + f * (ga[g + 6] - ga[g]));
          var z1 = (U[o + 1] - ga[g + 3] - f * (ga[g + 9] - ga[g + 3])) / (ga[g + 2] + f * (ga[g + 8] - ga[g + 2]));
          var z2 = (U[o + 2] - ga[g + 5] - f * (ga[g + 11] - ga[g + 5])) / (ga[g + 4] + f * (ga[g + 10] - ga[g + 4]));
          Z0[q1] = t3 * (z0 + z1 + z2); Z1[q1] = t2 * (z0 - z1); Z2[q1] = t6 * (z0 + z1 - 2 * z2);
        }
      }
    }
    // Per component: what the four neighbours beside a cell and the four at its corners add up to.
    var NB4 = [arr('N0', Float32Array, NN), arr('N1', Float32Array, NN), arr('N2', Float32Array, NN)], NBD = [arr('D0', Float32Array, NN), arr('D1', Float32Array, NN), arr('D2', Float32Array, NN)];
    var PL = [arr('P0', Float32Array, W2 * (DY + 2)), arr('P1', Float32Array, W2 * (DY + 2)), arr('P2', Float32Array, W2 * (DY + 2))];
    var beta = [0, 0, 0], gamma = [0, 0, 0], keep = [1, 1, 1];
    // 1. how much neighbours bleed in, per component (beta: beside, gamma: corners)
    function fitBlur(k) {
      var P = PL[k], T = CW[k], Z = ZW[k], F = NB4[k], G2 = NBD[k], n = W2 * (DY + 2), A11 = 0, A12 = 0, A22 = 0, b1 = 0, b2 = 0;
      for (var j = 0; j < n; j++) P[j] = T[E[j]];
      for (var y1 = 0, q1 = 0; y1 < DY; y1++) {
        var j1 = (y1 + 1) * W2 + 1, left = P[j1 - W2 - 1] + P[j1 + W2 - 1], mid = P[j1 - W2] + P[j1 + W2];
        for (var x1 = 0; x1 < DX; x1++, q1++, j1++) {
          var right = P[j1 - W2 + 1] + P[j1 + W2 + 1], s4 = mid + P[j1 - 1] + P[j1 + 1], sd = left + right;
          F[q1] = s4; G2[q1] = sd; left = mid; mid = right;
          if (!isData[q1]) continue;
          var self = P[j1], yv = Z[q1] - self, u1 = s4 - 4 * self, u2 = sd - 4 * self;
          A11 += u1 * u1; A12 += u1 * u2; A22 += u2 * u2; b1 += u1 * yv; b2 += u2 * yv;
        }
      }
      var det = A11 * A22 - A12 * A12, bt = 0, gm = 0;
      if (det) { bt = (b1 * A22 - b2 * A12) / det; gm = (A11 * b2 - A12 * b1) / det; }
      beta[k] = bt = Math.max(-0.08, Math.min(0.22, bt)); gamma[k] = gm = Math.max(-0.05, Math.min(0.12, gm));
      keep[k] = 1 - 4 * bt - 4 * gm;
    }
    // 2. regional gains, refit against what each cell should look like given its neighbours:
    //    U = a * (blurred color, back in RGB) + b
    function fitGains() {
      var acc = new Float64Array(NR * 15), P0 = PL[0], P1 = PL[1], P2 = PL[2], F0 = NB4[0], F1 = NB4[1], F2 = NB4[2], D0 = NBD[0], D1 = NBD[1], D2 = NBD[2];
      var b0 = beta[0], b1 = beta[1], b2 = beta[2], g0 = gamma[0], g1 = gamma[1], g2 = gamma[2], k0 = keep[0], k1 = keep[1], k2 = keep[2];
      for (var y1 = 0, q1 = 0; y1 < DY; y1++) {
        var r0 = rowRegion(y1), j1 = (y1 + 1) * W2 + 1;
        for (var x1 = 0; x1 < DX; x1++, q1++, j1++) {
          var w0 = t3 * (k0 * P0[j1] + b0 * F0[q1] + g0 * D0[q1]), w1 = t2 * (k1 * P1[j1] + b1 * F1[q1] + g1 * D1[q1]), w2 = t6 * (k2 * P2[j1] + b2 * F2[q1] + g2 * D2[q1]), a5 = (r0 + colR[x1]) * 15;
          for (var c4 = 0; c4 < 3; c4++, a5 += 5) {
            var pr = c4 === 0 ? w0 + w1 + w2 : c4 === 1 ? w0 - w1 + w2 : w0 - 2 * w2, ov = U[q1 * 3 + c4];
            acc[a5] += pr; acc[a5 + 1] += ov; acc[a5 + 2] += pr * pr; acc[a5 + 3] += pr * ov; acc[a5 + 4]++;
          }
        }
      }
      for (var i5 = 0; i5 < NR * 3; i5++) {
        var n5 = acc[i5 * 5 + 4], sx = acc[i5 * 5], sy = acc[i5 * 5 + 1], sxx = acc[i5 * 5 + 2], sxy = acc[i5 * 5 + 3], den5 = n5 * sxx - sx * sx;
        if (n5 < 20 || den5 <= 0) continue;
        var aa = (n5 * sxy - sx * sy) / den5;
        if (aa < 0.3 || aa > 3) continue;
        gainA[i5] = aa; gainB[i5] = (sy - aa * sx) / n5;
      }
    }
    // 3. subtract the bleed, and weigh every color a cell could be against what's left: all three
    //    components together, each trusted as far as its own noise allows. That gives a confidence for
    //    every bit (LB), the likeliest color (E), and the color to expect on average (SOFT): a cell that
    //    could be either of two colors bleeds into its neighbours as something in between, so one wrong
    //    guess doesn't pull its neighbours along.
    var LB = arr('LB', Float32Array, NN * BITS), SOFT = [arr('S0', Float32Array, W2 * (DY + 2)), arr('S1', Float32Array, W2 * (DY + 2)), arr('S2', Float32Array, W2 * (DY + 2))];
    var SIG = [0.09, 0.03, 0.03], D = new Float32Array(NC), m0 = new Float32Array(BITS), m1 = new Float32Array(BITS), K0 = new Float32Array(NC), K1 = new Float32Array(NC), K2 = new Float32Array(NC);
    var MS = new Float64Array(NC * 3), MN = new Float64Array(NC);
    // Where each color lands with the bleed gone, measured on the cells of that color. With 8 colors
    // that's the average of each. With 64 there are fewer cells of each and more wrong guesses among
    // them, so it's a smooth fit: a step per level of each channel, and how pairs of channels interact.
    function fitCenters(A, B, C) {
      var KK = [A, B, C], c, k, i, j;
      if (L === 2) { for (c = 0; c < NC; c++) for (k = 0; k < 3; k++) KK[k][c] = (KK[k][c] * 20 + MN[c] * MS[c * 3 + k]) / (20 + MN[c]); return; }
      var F = [], n = 13;
      for (c = 0; c < NC; c++) {
        var a = LVL[c * 3], b = LVL[c * 3 + 1], g = LVL[c * 3 + 2], x = a / 3, y = b / 3, z = g / 3;
        F.push([1, +(a === 1), +(a === 2), +(a === 3), +(b === 1), +(b === 2), +(b === 3), +(g === 1), +(g === 2), +(g === 3), x * y, y * z, x * z]);
      }
      for (k = 0; k < 3; k++) {
        var M = [], v = new Array(n).fill(0);
        for (i = 0; i < n; i++) M.push(new Array(n).fill(0));
        for (c = 0; c < NC; c++) { var wt = MN[c], res = MS[c * 3 + k] - KK[k][c]; for (i = 0; i < n; i++) { v[i] += wt * F[c][i] * res; for (j = 0; j < n; j++) M[i][j] += wt * F[c][i] * F[c][j]; } }
        for (i = 0; i < n; i++) M[i][i] += 20;
        var sol = solve(M, v);
        if (sol) for (c = 0; c < NC; c++) for (i = 0; i < n; i++) KK[k][c] += sol[i] * F[c][i];
      }
    }
    function redecide(first) {
      var Z0 = ZW[0], Z1 = ZW[1], Z2 = ZW[2], T0 = SOFT[0], T1 = SOFT[1], T2 = SOFT[2], C0 = CW[0], C1 = CW[1], C2 = CW[2];
      var F0 = NB4[0], F1 = NB4[1], F2 = NB4[2], D0 = NBD[0], D1 = NBD[1], D2 = NBD[2];
      var b0 = beta[0], b1 = beta[1], b2 = beta[2], g0 = gamma[0], g1 = gamma[1], g2 = gamma[2], h0 = 0.5 / SIG[0], h1 = 0.5 / SIG[1], h2 = 0.5 / SIG[2];
      var s0 = 0, s1 = 0, s2 = 0, n = 0, changed = 0, c, b;
      for (c = 0; c < NC; c++) { K0[c] = keep[0] * C0[c]; K1[c] = keep[1] * C1[c]; K2[c] = keep[2] * C2[c]; }
      if (!first) fitCenters(K0, K1, K2);
      if (FAST) return redecideFast(first, [K0, K1, K2]);
      var A0 = new Float64Array(NC * 3); MN.fill(0); OFF.fill(0); OFN.fill(0);
      if (!first) for (var k = 0; k < 3; k++) neighbours(SOFT[k], NB4[k], NBD[k]);
      for (var y1 = 0, q1 = 0; y1 < DY; y1++) for (var x1 = 0, j1 = (y1 + 1) * W2 + 1; x1 < DX; x1++, q1++, j1++) {
        if (isFixed[q1]) { c = E[j1]; T0[j1] = C0[c]; T1[j1] = C1[c]; T2[j1] = C2[c]; }
        if (!isData[q1]) continue;
        var w0 = Z0[q1], w1 = Z1[q1], w2 = Z2[q1];
        if (!first) { w0 -= b0 * F0[q1] + g0 * D0[q1]; w1 -= b1 * F1[q1] + g1 * D1[q1]; w2 -= b2 * F2[q1] + g2 * D2[q1]; }
        var best = 1e9, bc = E[j1];
        if (!isFixed[q1]) {
          for (c = 0; c < NC; c++) {
            var e0 = w0 - K0[c], e1 = w1 - K1[c], e2 = w2 - K2[c], dd = e0 * e0 * h0 + e1 * e1 * h1 + e2 * e2 * h2;
            D[c] = dd; if (dd < best) { best = dd; bc = c; }
          }
          for (b = 0; b < BITS; b++) m0[b] = m1[b] = 1e9;
          var sum = 0, t0 = 0, t1 = 0, t2 = 0;
          for (c = 0; c < NC; c++) {
            dd = D[c] - best;
            var bits = GRAY[c];
            for (b = 0; b < BITS; b++) if (bits >> b & 1) { if (dd < m1[b]) m1[b] = dd; } else if (dd < m0[b]) m0[b] = dd;
            if (dd < 6) { var p = Math.exp(-dd); sum += p; t0 += p * C0[c]; t1 += p * C1[c]; t2 += p * C2[c]; }
          }
          T0[j1] = t0 / sum; T1[j1] = t1 / sum; T2[j1] = t2 / sum;
          for (b = 0; b < BITS; b++) { var l = m1[b] - m0[b]; LB[q1 * BITS + b] = l > 30 ? 30 : l < -30 ? -30 : l; }
          if (bc !== E[j1]) { changed++; E[j1] = bc; }
        }
        A0[bc * 3] += w0; A0[bc * 3 + 1] += w1; A0[bc * 3 + 2] += w2; MN[bc]++;
        w0 -= K0[bc]; w1 -= K1[bc]; w2 -= K2[bc];
        s0 += w0 * w0; s1 += w1 * w1; s2 += w2 * w2; n++;
        var oo = turned ? DY + x1 : y1; OFF[oo] += w0 * w0 * h0 + w1 * w1 * h1 + w2 * w2 * h2; OFN[oo]++;
      }
      for (c = 0; c < NC * 3; c++) MS[c] = A0[c] / (MN[(c / 3) | 0] || 1);
      return settle(s0 / n, s1 / n, s2 / n, changed);
    }
    function settle(s0, s1, s2, changed) { // the noise that's left; never trust a value to better than 1% of black to white
      var room = (CW[0][NC - 1] - CW[0][0]) * 0.01;
      SIG[0] = Math.max(s0, room * room); SIG[1] = Math.max(s1, room * room); SIG[2] = Math.max(s2, room * room);
      return changed;
    }
    // The same in color.wasm (about 15 times faster). Its memory is copied in and out, not shared: it
    // moves whenever the module needs more of it.
    function redecideFast(first, K) {
      var W = MEM || (MEM = { z: FAST.alloc(NN * 12), e: FAST.alloc(E.length), data: FAST.alloc(NN), fixed: FAST.alloc(NN), soft: FAST.alloc(E.length * 12), lb: FAST.alloc(NN * BITS * 4), p: FAST.alloc((12 + 6 * NC) * 4), out: FAST.alloc((4 * NC + 5 + 2 * DX) * 4), trust: FAST.alloc(DX * 4) }), k, i;
      var u8 = new Uint8Array(FAST.memory.buffer), f32 = new Float32Array(FAST.memory.buffer), n = E.length;
      for (k = 0; k < 3; k++) f32.set(ZW[k], (W.z >> 2) + k * NN);
      if (first) for (k = 0; k < 3; k++) f32.set(SOFT[k], (W.soft >> 2) + k * n);
      u8.set(E, W.e); u8.set(isData, W.data); u8.set(isFixed, W.fixed);
      f32.set(beta, W.p >> 2); f32.set(gamma, (W.p >> 2) + 3); f32.set([0.5 / SIG[0], 0.5 / SIG[1], 0.5 / SIG[2]], (W.p >> 2) + 6);
      for (k = 0; k < 3; k++) { f32.set(K[k], (W.p >> 2) + 12 + k * NC); f32.set(CW[k], (W.p >> 2) + 12 + (3 + k) * NC); }
      FAST.cells(NC, DX, DY, W.z, W.e, W.data, W.fixed, W.soft, W.lb, W.p, first ? 1 : 0, turned, W.out);
      E.set(u8.subarray(W.e, W.e + n));
      var o = W.out >> 2, sq = o + 4 * NC, lines = turned ? DX : DY;
      for (i = 0; i < NC; i++) { MN[i] = f32[o + 3 * NC + i]; for (k = 0; k < 3; k++) MS[i * 3 + k] = f32[o + i * 3 + k] / (MN[i] || 1); }
      for (i = 0; i < lines; i++) f32[(W.trust >> 2) + i] = trust(f32[sq + 5 + i], f32[sq + 5 + lines + i]);
      return settle(f32[sq] / f32[sq + 3], f32[sq + 1] / f32[sq + 3], f32[sq + 2] / f32[sq + 3], f32[sq + 4]);
    }
    // A line of cells (along the camera's rows) that fits much worse than the rest was probably caught
    // while the screen changed: its bits count for less.
    function trust(off, n) { var a = off / (n || 1); return a > 1.5 ? 1.5 / a : 1; }
    function neighbours(P, F, G2) {
      for (var y1 = 0, q1 = 0; y1 < DY; y1++) {
        var j1 = (y1 + 1) * W2 + 1, left = P[j1 - W2 - 1] + P[j1 + W2 - 1], mid = P[j1 - W2] + P[j1 + W2];
        for (var x1 = 0; x1 < DX; x1++, q1++, j1++) { var right = P[j1 - W2 + 1] + P[j1 + W2 + 1]; F[q1] = mid + P[j1 - 1] + P[j1 + 1]; G2[q1] = left + right; left = mid; mid = right; }
      }
    }
    var turned = r & 1, OFF = new Float32Array(DX + DY), OFN = new Float32Array(DX + DY);
    var CLLR = arr('CLLR', Float32Array, NBITS);
    function tileLlr(ox2, oy2) { // one tile's confidences, cell by cell
      for (var yy = 0; yy < TILE; yy++) for (var xx = 0; xx < TILE; xx++) {
        var ln = turned ? DY + ox2 + xx : oy2 + yy, f = trust(OFF[ln], OFN[ln]), o = ((oy2 + yy) * DX + ox2 + xx) * BITS, o2 = (yy * TILE + xx) * BITS;
        for (var b = 0; b < BITS; b++) CLLR[o2 + b] = LB[o + b] * f;
      }
    }
    // Try every open tile with soft LDPC decoding; any that passes LDPC + CRC is locked: its exact
    // cells are written back, so the next pass sees perfectly known neighbours.
    var DONE = new Array(DATA_TILES.length), cells = new Uint8Array(TILE * TILE), locked = 0;
    function lockTiles(rounds) {
      var todo = [];
      for (var ti = 0; ti < DATA_TILES.length; ti++) if (!DONE[ti]) todo.push(ti);
      var t0 = now(), outs = LD.many(todo.length, rounds, function (k, ptr) {
        var o3 = tileOrigin(DATA_TILES[todo[k]]);
        if (ptr) { FAST.tile(ptr, MEM.lb, DX, o3[0] - IN0, o3[1] - IN0, TILE, BITS, MEM.trust, turned); return null; }
        tileLlr(o3[0] - IN0, o3[1] - IN0); return CLLR;
      }, function (k) { return order(DATA_TILES[todo[k]]); });
      ldpcMs += now() - t0;
      for (var k = 0; k < todo.length; k++) {
        if (!outs[k] || !unitsOk(outs[k])) continue;
        var t2 = DATA_TILES[todo[k]], o3 = tileOrigin(t2), ox2 = o3[0] - IN0, oy2 = o3[1] - IN0;
        DONE[todo[k]] = outs[k]; locked++;
        tileCells(outs[k], t2, cells);
        for (var yy = 0; yy < TILE; yy++) for (var xx = 0; xx < TILE; xx++) { E[(oy2 + yy + 1) * W2 + ox2 + xx + 1] = cells[yy * TILE + xx]; isFixed[(oy2 + yy) * DX + ox2 + xx] = 1; }
      }
      return locked;
    }

    // First guess of every cell; then blur, gains and cells take turns, each better for the others.
    for (e = 0; e < E.length; e++) for (ch = 0; ch < 3; ch++) SOFT[ch][e] = CW[ch][E[e]]; // (the ring around the tiles)
    normalize(); redecide(true);
    var PASSES = 5, all = DATA_TILES.length;
    for (var pass = 0; pass < PASSES && locked < all; pass++) {
      for (ch = 0; ch < 3; ch++) fitBlur(ch);
      fitGains(); normalize();
      var changed = redecide(false); if (pass < 3) changed += redecide(false); // (once to measure the colors with the bleed gone, once to use that)
      lockTiles(pass === PASSES - 1 ? 40 : 12);
      if (pass >= 2 && changed < NN * 0.0005) break; // settled
      if (pass >= 1 && !locked) break; // two rounds without a single good tile: this frame won't get there
    }
    var packets = [];
    for (i = 0; i < all; i++) if (DONE[i]) for (e = 0; e < UNITS; e++) packets.push(DONE[i].slice(e * UNIT, (e + 1) * UNIT));
    return { found: true, packets: packets, tiles: all, good: locked, ldpcMs: ldpcMs };
  }
  // every unit in a tile must carry a good CRC32 (catches the rare wrong LDPC result)
  function unitsOk(p) {
    for (var u = 0; u < UNITS; u++) {
      var o = u * UNIT, c = crc32(p, o, o + UNIT - 4);
      if (((p[o + UNIT - 4] << 24) | (p[o + UNIT - 3] << 16) | (p[o + UNIT - 2] << 8) | p[o + UNIT - 1]) >>> 0 !== c) return false;
    }
    return true;
  }
  return {
    TX: TX, TY: TY, L: L, BITS: BITS, NX: NX, NY: NY, N: Math.max(NX, NY), PER_FRAME: DATA_TILES.length, UNITS: UNITS, S: UNIT_S,
    build: buildStatic, render: render, decodeAt: decodeAt, sampler: sampler, orient: orient, calibrate: calibrate,
    tileCells: tileCells, NBITS: NBITS, KBITS: KBITS
  };
  }

  function solve(A, b) { // linear solve (Gaussian elimination with pivoting)
    var M4 = A.map(function (r, i) { return r.slice().concat([b[i]]); }), n = b.length, i, j, k;
    for (i = 0; i < n; i++) {
      var p = i; for (j = i + 1; j < n; j++) if (Math.abs(M4[j][i]) > Math.abs(M4[p][i])) p = j;
      if (Math.abs(M4[p][i]) < 1e-9) return null;
      var tmp = M4[i]; M4[i] = M4[p]; M4[p] = tmp;
      for (j = 0; j < n; j++) if (j !== i) { var f = M4[j][i] / M4[i][i]; for (k = i; k <= n; k++) M4[j][k] -= f * M4[i][k]; }
    }
    var x = []; for (i = 0; i < n; i++) x.push(M4[i][n] / M4[i][i]);
    return x;
  }
  function inv3(m) {
    var a = m[0][0], b = m[0][1], c = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2], g = m[2][0], h = m[2][1], k = m[2][2];
    var A = e * k - f * h, B = -(d * k - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    if (Math.abs(det) < 1e-6) return null;
    return [[A / det, -(b * k - c * h) / det, (b * f - c * e) / det], [B / det, (a * k - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
  }

  var qrLib = (typeof qrcode !== 'undefined') ? qrcode : null;
  var LAYOUTS = {};
  function layout(TX, TY, L) {
    if (L === undefined) { L = TY; TY = TX; } // layout(T, L): square
    var key = TX + 'x' + TY + 'x' + (L || 2);
    return LAYOUTS[key] || (LAYOUTS[key] = make(TX, TY, L || 2));
  }
  // Every layout a sender may show: [tiles across, tiles down, levels per channel]
  var KNOWN = [[10, 6, 2], [10, 6, 4], [14, 8, 4], [6, 6, 2], [6, 6, 4], [8, 8, 4]];
  var now = typeof performance !== 'undefined' ? function () { return performance.now(); } : Date.now;
  // Decode one camera frame: find the margin, work out which layout it is, read every tile.
  function decode(d, w, h, opt) {
    var wide = !!(opt && opt.wide);
    var geo = findCorners(d, w, h);
    if (!geo) return { found: false };
    // The margin is M cells wide, so it gives the cell size; width and height then give the grid.
    var cell = geo.margin / M, gx = geo.width / cell, gy = geo.height / cell;
    var shapes = [];
    KNOWN.forEach(function (k) {
      var key = k[0] + 'x' + k[1];
      if (shapes.some(function (s2) { return s2.key === key; })) return;
      var NXk = TILE * k[0] + IN0 * 2, NYk = TILE * k[1] + IN0 * 2;
      shapes.push({ key: key, tx: k[0], ty: k[1], swap: false, err: Math.abs(NXk - gx) + Math.abs(NYk - gy) });
      if (NXk !== NYk) shapes.push({ key: key + 's', tx: k[0], ty: k[1], swap: true, err: Math.abs(NYk - gx) + Math.abs(NXk - gy) });
    });
    shapes.sort(function (a2, b2) { return a2.err - b2.err; });
    var cand = shapes.filter(function (s2) { return s2.err < shapes[0].err + 16; }).slice(0, 3);
    // geometry + orientation per candidate shape; best QR correlation wins
    var best = null;
    cand.forEach(function (c) {
      var Ly = layout(c.tx, c.ty, 2), S = Ly.sampler(d, w, h, geo, c.swap, wide);
      if (!S) return;
      if (S.cellPx < 2.4) { if (!best) best = { far: true }; return; }
      var o = Ly.orient(S);
      if (!best || best.far || o.score > best.o.score) best = { tx: c.tx, ty: c.ty, S: S, o: o };
    });
    if (!best) return { found: false };
    if (best.far) return { found: true, far: true, packets: [] };
    if (best.o.score < 0.25) return { found: true, packets: [], lost: true };
    // 8 or 64 colors? The reference ring fits one color model far better than the other.
    var pick = null;
    KNOWN.forEach(function (k) {
      if (k[0] !== best.tx || k[1] !== best.ty) return;
      var Ly = layout(k[0], k[1], k[2]), cal = Ly.calibrate(best.S, best.o.r);
      if (cal && (!pick || cal.err < pick.cal.err)) pick = { Ly: Ly, cal: cal };
    });
    if (!pick) return { found: true, packets: [], lost: true };
    var r = pick.Ly.decodeAt(d, w, h, geo, { S: best.S, o: best.o, cal: pick.cal });
    r.tx = pick.Ly.TX; r.ty = pick.Ly.TY; r.levels = pick.Ly.L; r.layout = pick.Ly.TX + 'x' + pick.Ly.TY;
    r.cellPx = best.S.cellPx; // camera pixels per cell: how much the receiver could scale frames down
    return r;
  }
  var Turbo = {
    M: M, TILE: TILE, IN0: IN0, LINK: LINK, UNIT: UNIT, UNIT_S: UNIT_S, KNOWN: KNOWN,
    layout: layout,
    useQR: function (q) { qrLib = q; },
    decode: decode, findCorners: findCorners,
    loadFast: loadFast, initFast: initFast, hasFast: function () { return !!FAST; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Turbo;
  else G.Turbo = Turbo;
})(typeof self !== 'undefined' ? self : this);
