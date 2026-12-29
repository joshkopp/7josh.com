/* The heavy loops of Beam's color decoder, for WebAssembly with SIMD: deciding the cells, and LDPC.
 * turbo.js has the same steps in plain JavaScript, for browsers without SIMD, and explains them.
 * Built without a C library; see README.md here.
 */
#include <wasm_simd128.h>
#define EXPORT(name) __attribute__((export_name(name)))
typedef unsigned char u8; typedef unsigned int u32; typedef int i32; typedef short i16;
extern u8 __heap_base;
static u8 *top;

/* A plain bump allocator: the page sets everything up once and keeps it. */
EXPORT("alloc") void *alloc(u32 bytes) {
  if (!top) top = &__heap_base;
  u8 *p = (u8 *)(((u32)top + 15) & ~15u);
  top = p + bytes;
  u32 have = __builtin_wasm_memory_size(0) * 65536u;
  if ((u32)top > have && __builtin_wasm_memory_grow(0, ((u32)top - have + 65535) / 65536) == (u32)-1) return 0;
  return p;
}

static inline float least(v128_t v) { /* smallest of four */
  v = wasm_f32x4_pmin(v, wasm_i32x4_shuffle(v, v, 2, 3, 0, 1));
  return wasm_f32x4_extract_lane(wasm_f32x4_pmin(v, wasm_i32x4_shuffle(v, v, 1, 0, 3, 2)), 0);
}
static inline float add(v128_t v) {
  v = wasm_f32x4_add(v, wasm_i32x4_shuffle(v, v, 2, 3, 0, 1));
  return wasm_f32x4_extract_lane(wasm_f32x4_add(v, wasm_i32x4_shuffle(v, v, 1, 0, 3, 2)), 0);
}
static inline float clip(float x) { return x > 30 ? 30 : x < -30 ? -30 : x; }

/* redecide() of turbo.js, one look at every cell. nc: 8 or 64 colors. z: the frame as Y, C1, C2 (three
 * planes of dx * dy). e, soft: the likeliest and the expected color, with one cell around the frame.
 * p: beta[3], gamma[3], 1/(2 sigma^2)[3], then three rows of nc: where each color lands, and three
 * rows: what it bleeds. lb: a confidence per bit. out: per color the sums of what was measured [3 nc]
 * and how many [nc]; the leftover squared per component [3]; the cells seen; how many changed; and
 * per line (rows, or columns if turned) the leftover and the cells. */
EXPORT("cells") void cells(i32 nc, i32 dx, i32 dy, const float *z, u8 *e, const u8 *data, const u8 *fixed, float *soft, float *lb, const float *p, i32 first, i32 turned, float *out) {
  i32 n = dx * dy, w2 = dx + 2, plane = w2 * (dy + 2), bits = nc == 64 ? 6 : 3, vs = nc / 4;
  const v128_t *K = (const v128_t *)(p + 12), *C = K + 3 * vs; /* (p + 9 to 11: unused, for alignment) */
  const float *Kf = p + 12, *Cf = Kf + 3 * nc;
  float *cnt = out + 3 * nc, *sq = cnt + nc, *line = sq + 5;
  i32 lines = turned ? dx : dy;
  for (i32 i = 0; i < 4 * nc + 5 + 2 * lines; i++) out[i] = 0;
  const v128_t h0 = wasm_f32x4_splat(p[6]), h1 = wasm_f32x4_splat(p[7]), h2 = wasm_f32x4_splat(p[8]);
  /* soft is read around each cell while the new one is written: the row above and the cell to the left
   * are already this look's values, which only makes it settle faster */
  for (i32 y = 0, q = 0; y < dy; y++) for (i32 x = 0, j = (y + 1) * w2 + 1; x < dx; x++, q++, j++) {
    i32 c = e[j];
    if (fixed[q]) for (i32 k = 0; k < 3; k++) soft[k * plane + j] = Cf[k * nc + c];
    if (!data[q]) continue;
    float w[3];
    for (i32 k = 0; k < 3; k++) {
      const float *s = soft + k * plane + j;
      w[k] = z[k * n + q];
      if (!first) w[k] -= p[k] * (s[-1] + s[1] + s[-w2] + s[w2]) + p[3 + k] * (s[-w2 - 1] + s[-w2 + 1] + s[w2 - 1] + s[w2 + 1]);
    }
    if (!fixed[q]) {
      v128_t D[16], w0 = wasm_f32x4_splat(w[0]), w1 = wasm_f32x4_splat(w[1]), w2v = wasm_f32x4_splat(w[2]), m = wasm_f32x4_splat(1e9f);
      for (i32 i = 0; i < vs; i++) {
        v128_t a = wasm_f32x4_sub(w0, K[i]), b = wasm_f32x4_sub(w1, K[vs + i]), g = wasm_f32x4_sub(w2v, K[2 * vs + i]);
        D[i] = wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(wasm_f32x4_mul(a, a), h0), wasm_f32x4_mul(wasm_f32x4_mul(b, b), h1)), wasm_f32x4_mul(wasm_f32x4_mul(g, g), h2));
        m = wasm_f32x4_pmin(m, D[i]);
      }
      float best = least(m), *l = lb + q * bits; i32 bc = 0;
      v128_t bv = wasm_f32x4_splat(best);
      for (i32 i = 0; i < vs; i++) { i32 t = wasm_i32x4_bitmask(wasm_f32x4_eq(D[i], bv)); if (t) { bc = i * 4 + __builtin_ctz(t); break; } }
      if (nc == 64) {
        /* the best color for each level of each channel; color = (red * 4 + green) * 4 + blue */
        float r[4], g[4], b[4]; v128_t vb = wasm_f32x4_splat(1e9f);
        for (i32 i = 0; i < 4; i++) {
          v128_t vr = wasm_f32x4_pmin(wasm_f32x4_pmin(D[i * 4], D[i * 4 + 1]), wasm_f32x4_pmin(D[i * 4 + 2], D[i * 4 + 3]));
          r[i] = least(vr); vb = wasm_f32x4_pmin(vb, vr);
          g[i] = least(wasm_f32x4_pmin(wasm_f32x4_pmin(D[i], D[i + 4]), wasm_f32x4_pmin(D[i + 8], D[i + 12])));
        }
        wasm_v128_store(b, vb);
        const float *ch[3] = { r, g, b };
        #define MIN(a, b) ((a) < (b) ? (a) : (b))
        for (i32 k = 0; k < 3; k++) { const float *a = ch[k]; l[k * 2] = clip(MIN(a[2], a[3]) - MIN(a[0], a[1])); l[k * 2 + 1] = clip(MIN(a[1], a[2]) - MIN(a[0], a[3])); }
      } else {
        v128_t t = wasm_f32x4_pmin(D[0], D[1]); /* over red: black, blue, green, cyan */
        float a[4]; wasm_v128_store(a, t);
        l[0] = clip(least(D[1]) - least(D[0])); l[1] = clip(MIN(a[2], a[3]) - MIN(a[0], a[1])); l[2] = clip(MIN(a[1], a[3]) - MIN(a[0], a[2]));
      }
      /* the color to expect: every color by its likelihood, e^-x as (1 - x/16)^16 */
      v128_t sum = wasm_f32x4_splat(0), t0 = sum, t1 = sum, t2 = sum, one = wasm_f32x4_splat(1), zero = sum, six = wasm_f32x4_splat(1 / 16.0f);
      for (i32 i = 0; i < vs; i++) {
        v128_t t = wasm_f32x4_pmax(zero, wasm_f32x4_sub(one, wasm_f32x4_mul(wasm_f32x4_sub(D[i], bv), six)));
        t = wasm_f32x4_mul(t, t); t = wasm_f32x4_mul(t, t); t = wasm_f32x4_mul(t, t); t = wasm_f32x4_mul(t, t);
        sum = wasm_f32x4_add(sum, t); t0 = wasm_f32x4_add(t0, wasm_f32x4_mul(t, C[i])); t1 = wasm_f32x4_add(t1, wasm_f32x4_mul(t, C[vs + i])); t2 = wasm_f32x4_add(t2, wasm_f32x4_mul(t, C[2 * vs + i]));
      }
      float is = 1 / add(sum);
      soft[j] = add(t0) * is; soft[plane + j] = add(t1) * is; soft[2 * plane + j] = add(t2) * is;
      if (bc != c) { sq[4]++; e[j] = bc; c = bc; }
    }
    float off = 0;
    for (i32 k = 0; k < 3; k++) { out[c * 3 + k] += w[k]; float d = w[k] - Kf[k * nc + c]; sq[k] += d * d; off += d * d * p[6 + k]; }
    cnt[c]++; sq[3]++;
    i32 ln = turned ? x : y; line[ln] += off; line[lines + ln]++;
  }
}

/* One tile's confidences out of the frame's, cell after cell, with the trust of its lines (see tileLlr). */
EXPORT("tile") void tile(float *dst, const float *lb, i32 dx, i32 ox, i32 oy, i32 side, i32 bits, const float *trust, i32 turned) {
  for (i32 y = 0; y < side; y++) for (i32 x = 0; x < side; x++) {
    const float *s = lb + ((oy + y) * dx + ox + x) * bits; float f = trust[turned ? ox + x : oy + y];
    for (i32 b = 0; b < bits; b++) *dst++ = s[b] * f;
  }
}

/* One tile's confidences (floats, one per bit of its cells) into lane `lane` of L: put back in the
 * code's order (perm) and with the whitening undone (flip: 0 or -1 per bit). */
EXPORT("load") void load(i16 *L, i32 lane, const float *llr, i32 n, const i32 *perm, const i32 *flip) {
  L += lane;
  for (i32 i = 0; i + 4 <= n; i += 4) {
    v128_t x = wasm_f32x4_make(llr[perm[i]], llr[perm[i + 1]], llr[perm[i + 2]], llr[perm[i + 3]]), s = wasm_v128_load(flip + i);
    x = wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_mul(x, wasm_f32x4_splat(64)));
    x = wasm_i32x4_sub(wasm_v128_xor(x, s), s);
    L[i * 8] = wasm_i32x4_extract_lane(x, 0); L[i * 8 + 8] = wasm_i32x4_extract_lane(x, 1);
    L[i * 8 + 16] = wasm_i32x4_extract_lane(x, 2); L[i * 8 + 24] = wasm_i32x4_extract_lane(x, 3);
  }
  for (i32 i = n & ~3; i < n; i++) { i32 x = (i32)(llr[perm[i]] * 64); L[i * 8] = (x ^ flip[i]) - flip[i]; }
}

/* How many of each tile's checks fail on the current guesses (the signs of L). */
static void failed(const v128_t *L, i32 m, const i32 *start, const i32 *ev, i32 *bad) {
  v128_t sum = wasm_i16x8_splat(0);
  for (i32 j = 0; j < m; j++) {
    v128_t x = L[ev[start[j]]];
    for (i32 e = start[j] + 1; e < start[j + 1]; e++) x = wasm_v128_xor(x, L[ev[e]]);
    sum = wasm_i16x8_sub(sum, wasm_i16x8_shr(x, 15)); /* the sign is set where the check fails */
  }
  i16 a[8];
  wasm_v128_store(a, sum);
  for (i32 i = 0; i < 8; i++) bad[i] = a[i];
}

/* L: n vectors, the confidence of every bit (above 0: the bit is 0). R: scratch, one vector per edge.
 * limit: a tile with more failed checks than this to start with is given up at once. Returns a mask
 * of the tiles that decoded; their bits are the signs of L. */
EXPORT("decode") u32 decode(v128_t *L, v128_t *R, i32 m, const i32 *start, const i32 *ev, i32 lanes, i32 rounds, i32 limit) {
  i32 bad[8], was[8]; u32 done = 0, live = (1u << lanes) - 1;
  failed(L, m, start, ev, bad);
  for (i32 i = 0; i < lanes; i++) {
    was[i] = bad[i];
    if (!bad[i]) done |= 1u << i;
    if (!bad[i] || bad[i] > limit) live &= ~(1u << i);
  }
  if (!live) return done;
  for (i32 e = 0; e < start[m]; e++) R[e] = wasm_i16x8_splat(0);
  const v128_t norm = wasm_i16x8_splat(26214); /* 0.8: min-sum is a little too sure of itself */
  v128_t Q[64];
  for (i32 it = 0; it < rounds && live; it++) {
    for (i32 j = 0; j < m; j++) {
      i32 d = start[j + 1] - start[j];
      const i32 *v = ev + start[j]; v128_t *r = R + start[j];
      v128_t m1 = wasm_i16x8_splat(32767), m2 = m1, sg = wasm_i16x8_splat(0);
      for (i32 k = 0; k < d; k++) {
        v128_t q = wasm_i16x8_sub_sat(L[v[k]], r[k]), a = wasm_i16x8_abs(q);
        Q[k] = q; sg = wasm_v128_xor(sg, q);
        m2 = wasm_i16x8_min(m2, wasm_i16x8_max(a, m1)); m1 = wasm_i16x8_min(m1, a);
      }
      v128_t n1 = wasm_i16x8_q15mulr_sat(m1, norm), n2 = wasm_i16x8_q15mulr_sat(m2, norm);
      for (i32 k = 0; k < d; k++) {
        v128_t q = Q[k], mag = wasm_v128_bitselect(n2, n1, wasm_i16x8_eq(wasm_i16x8_abs(q), m1));
        v128_t s = wasm_i16x8_shr(wasm_v128_xor(sg, q), 15), x = wasm_i16x8_sub(wasm_v128_xor(mag, s), s);
        r[k] = x; L[v[k]] = wasm_i16x8_add_sat(q, x);
      }
    }
    failed(L, m, start, ev, bad);
    for (i32 i = 0; i < lanes; i++) if (live >> i & 1) {
      if (!bad[i]) { done |= 1u << i; live &= ~(1u << i); }
      /* a tile that's going to work keeps cutting its failed checks; one that won't, stalls */
      else if ((it & 7) == 7) { if (bad[i] * 4 > was[i] * 3) live &= ~(1u << i); was[i] = bad[i]; }
    }
  }
  return done;
}

/* The first `bytes` bytes of the tile in one lane, from the signs of L. */
EXPORT("bits") void bits(const i16 *L, i32 lane, u8 *out, i32 bytes) {
  L += lane;
  for (i32 i = 0; i < bytes; i++) { u32 b = 0; for (i32 k = 0; k < 8; k++, L += 8) b = b << 1 | (*L < 0); out[i] = b; }
}
