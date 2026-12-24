// Learning where people go, one flight at a time. The same code runs in your browser right after your flight and on the server that keeps
// what everybody taught them.
//
// For three moments of every second it asks: what did this look like to them, and where was red really a second or two later? The ways that
// ended up closest get the credit. Then the 30 numbers move to where those ways would have been likelier, but only as far as this one
// flight can speak against all the ones before it.
import { M, K, T, WHEN, PATH, Past, paths, reasons, chances } from './people.js';
import { authority } from './drone.js';
import { SKY, clamp } from './geom.js';
const AT = [2, 3, 4, 5], OFF = [6, 11, 20, 34], EACH = 0.3, MOST = 45; // compared after 0.8, 1.2, 1.7 and 2.3 s, and how far off counts as close by then (m). EACH: moments that are 0.3 s apart mostly say the same thing. MOST: and no single flight says more than this many
const V = SKY.blue, TOP = SKY.red * 1.03 * 1.07, push = (sp) => 0.94 * authority(SKY.drone, [0.6 * sp, 0, 0], [0, 1, 0]), A = push(V); // how fast and how nimble they expect everybody to be

// rows: see Notes in people.js. Gives back every moment that can be learned from: F, what spoke for each way, and L, how well each way fits what it then did
export function digest(rows) {
  const out = [], H = new Past(), last = rows.length ? rows[rows.length - 1][0] : 0, x = new Float64Array(M * PATH); let i = 0;
  const where = (t) => { let k = 1; while (k < rows.length - 1 && rows[k][0] < t) k++; const a = rows[k - 1], b = rows[k]; if (!a || b[0] < t - 0.06 || b[0] - a[0] > 0.4) return null; const u = clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1.5); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; };
  for (const r of rows) {
    H.see(r[0], [r[4], r[5], r[6]]); if (i++ < 3 || i % 3 || r[0] + 0.8 > last) continue;
    const L = new Float32Array(M), e = { p: [r[1], r[2], r[3]], v: [r[4], r[5], r[6]] }, E = [{ p: [r[7], r[8], r[9]], v: [r[10], r[11], r[12]] }]; if (r[16] || r[17] || r[18]) E.push({ p: [r[13], r[14], r[15]], v: [r[16], r[17], r[18]] });
    paths(e, H.w, TOP, A, x); let n = 0; AT.forEach((k, c) => { const q = where(r[0] + WHEN[k]); if (!q) return; n++; for (let j = 0; j < M; j++) { const o = j * PATH + k * 3, a = x[o] - q[0], b = x[o + 1] - q[1], d = x[o + 2] - q[2]; L[j] -= (a * a + b * b + d * d) / (2 * OFF[c] ** 2); } }); if (!n) continue;
    const F = new Float32Array(M * K); reasons(e, H, TOP, E, V, A, x, F); for (let j = 0; j < M; j++) L[j] = Math.exp((L[j] * 1.6) / n); out.push({ F, L });
  }
  return out;
}
const P = new Float64Array(M), Q = new Float64Array(M), S = new Float64Array(K);
// How well did they see it coming? How many times likelier the ways it really took were to them than if every way were alike. As a logarithm
export function guess(b, moments) { let s = 0; for (const { F, L } of moments) { chances(b, F, P); let a = 0, c = 0; for (let j = 0; j < M; j++) { a += P[j] * L[j]; c += L[j] / M; } s += Math.log((a + 1e-6) / (c + 1e-6)); } return moments.length ? s / moments.length : 0; }
const unfold = (h) => { const H = new Float64Array(K * K); let i = 0; for (let a = 0; a < K; a++) for (let c = a; c < K; c++) H[a * K + c] = H[c * K + a] = h[i++]; return H; }, fold = (H) => { const h = []; for (let a = 0; a < K; a++) for (let c = a; c < K; c++) h.push(H[a * K + c]); return h; };
// One flight later. What was known before is a bell curve around book.b, as narrow as book.H says. The new numbers are the top of that curve
// times how likely they make this flight (Newton's method), and the curve gets a bit narrower. weight: how much this flight counts
export function learn(book, moments, weight = 1, keep = 1 - 1 / 300) {
  if (!moments.length) return book; const H = unfold(book.H), b0 = Float64Array.from(book.b), b = Float64Array.from(b0), g = new Float64Array(K), C = new Float64Array(K * K), each = EACH * weight * Math.min(1, MOST / moments.length);
  const pull = (F, L) => { chances(b, F, P); let s = 0; for (let j = 0; j < M; j++) s += Q[j] = P[j] * L[j] + 1e-9; S.fill(0); for (let j = 0, o = 0; j < M; j++, o += K) { const r = Q[j] / s - P[j]; for (let a = 0; a < K; a++) S[a] += r * F[o + a]; } return S; }; // which way this moment pulls each number
  for (let round = 0; round < 8; round++) {
    C.set(H); for (let a = 0; a < K; a++) { g[a] = 0; for (let c = 0; c < K; c++) g[a] -= H[a * K + c] * (b[c] - b0[c]); }
    for (const { F, L } of moments) {
      pull(F, L); for (let a = 0; a < K; a++) { g[a] += each * S[a]; S[a] = 0; } for (let j = 0, o = 0; j < M; j++, o += K) for (let a = 0; a < K; a++) S[a] += P[j] * F[o + a];
      for (let j = 0, o = 0; j < M; j++, o += K) { const p = each * P[j]; if (p < 3e-5) continue; for (let a = 0; a < K; a++) { const u = p * (F[o + a] - S[a]); if (u) for (let c = a; c < K; c++) C[a * K + c] += u * (F[o + c] - S[c]); } }
    }
    for (let a = 0; a < K; a++) for (let c = 0; c < a; c++) C[a * K + c] = C[c * K + a]; const d = solve(C, g); let most = 0; for (const x of d) most = Math.max(most, Math.abs(x)); const k = Math.min(1, 1 / (most || 1)); for (let a = 0; a < K; a++) b[a] = clamp(b[a] + d[a] * k, -12, 12); if (most < 2e-3) break;
  }
  for (let i = 0; i < K * K; i++) H[i] *= keep; for (let a = 0; a < K; a++) H[a * K + a] += (1 - keep) * 3; // old flights fade a little, or nothing new would ever count
  for (const { F, L } of moments) { pull(F, L); for (let a = 0; a < K; a++) for (let c = 0; c < K; c++) H[a * K + c] += each * S[a] * S[c]; } const cut = (x, d) => +x.toFixed(d);
  return { n: book.n + 1, b: Array.from(b, (x) => cut(x, 4)), H: fold(H).map((x) => cut(x, 3)) };
}
function solve(C, g) { // Cholesky: C is symmetric and positive
  const L = new Float64Array(K * K), y = new Float64Array(K); for (let i = 0; i < K; i++) for (let j = 0; j <= i; j++) { let s = C[i * K + j]; for (let k = 0; k < j; k++) s -= L[i * K + k] * L[j * K + k]; L[i * K + j] = i === j ? Math.sqrt(Math.max(1e-6, s)) : s / L[j * K + j]; }
  for (let i = 0; i < K; i++) { let s = g[i]; for (let k = 0; k < i; k++) s -= L[i * K + k] * y[k]; y[i] = s / L[i * K + i]; } for (let i = K - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < K; k++) s -= L[k * K + i] * y[k]; y[i] = s / L[i * K + i]; } return y;
}
export { T };
