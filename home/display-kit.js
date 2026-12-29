// What the three displays in the project cards share: small math, type, and the readout along the bottom of each one.
export const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, u) => a + (b - a) * u, ease = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0)), shorts = b64 => new Int16Array(bytes(b64).buffer);
// the same random numbers every time
export const seeded = a => () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const MONO = '"Martian Mono",ui-monospace,Menlo,Consolas,monospace';
// s, the stage a display draws on: { g, W, H, ink, paper, light, dark }, all sizes in CSS pixels. light and dark are ink and paper, whichever way round they are right now
export const small = s => s.W < 480;
export const type = s => (small(s) ? 10 : 12);
// a label. halo: how much paper to leave around it, so lines behind it don't run through the letters
export function say(s, str, x, y, { size = type(s), align = 'left', alpha = 1, halo = 0, color = s.ink, weight = 400 } = {}) {
  const { g } = s; if (alpha <= .01) return; g.font = `${weight} ${size}px ${MONO}`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.globalAlpha = alpha;
  if (halo) { g.strokeStyle = s.paper; g.lineWidth = halo * 2; g.lineJoin = 'round'; g.setLineDash([]); g.strokeText(str, x, y); g.strokeStyle = s.ink; } g.fillStyle = color; g.fillText(str, x, y); g.fillStyle = s.ink; g.globalAlpha = 1;
}
export const wide = (s, str, size = type(s), weight = 400) => { s.g.font = `${weight} ${size}px ${MONO}`; return s.g.measureText(str).width; };

// Where the readout sits: a row of marks, and a line of type under it
export function foot(s) { const n = small(s), x = n ? 20 : 32, base = s.H - (n ? 17 : 30), tall = n ? 13 : 22; return { x, w: s.W - x * 2, base, tall, bottom: base - (n ? 16 : 23), top: base - (n ? 16 : 23) - tall }; }
export function readout(s, left, right, alpha = 1) { const f = foot(s); say(s, left, f.x, f.base, { alpha }); if (right) say(s, right, f.x + f.w, f.base, { align: 'right', alpha }); }
// what the hollow and the solid marks mean, at the right end of the readout. L: [mark, words], where mark is 'o' (hollow), '.' (solid), '+' (a cross) or nothing
export function key(s, L, alpha = 1) {
  const f = foot(s), { g } = s, z = type(s), r = z * .34; let x = f.x + f.w; g.strokeStyle = g.fillStyle = s.ink; g.setLineDash([]);
  for (const [m, words] of [...L].reverse()) { say(s, words, x, f.base, { align: 'right', alpha }); x -= wide(s, words); if (!m) { x -= z * 1.1; continue; } x -= z * .5 + r; g.globalAlpha = alpha; g.beginPath(); if (m === '+') { const y = f.base - z * .36, q = r * 1.25; g.moveTo(x - q, y); g.lineTo(x + q, y); g.moveTo(x, y - q); g.lineTo(x, y + q); g.lineWidth = 1.4; g.stroke(); x -= r + z * 1.1; continue; } g.arc(x, f.base - z * .36, r, 0, TAU); if (m === 'o') { g.lineWidth = small(s) ? 1.1 : 1.4; g.stroke(); } else g.fill(); x -= r + z * 1.1; } g.globalAlpha = 1;
}
// turns the card's dots down behind a drawing, so they don't run through it
export function quiet(s, alpha) { const { g, W, H } = s; g.globalAlpha = alpha; g.fillStyle = s.paper; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.fillStyle = s.ink; }
// and lets it run out before it gets to the readout
export function settle(s) { const { g, W, H } = s, f = foot(s), a = f.top - (small(s) ? 26 : 46), b = f.top - 5, G = g.createLinearGradient(0, a, 0, b); G.addColorStop(0, s.none); G.addColorStop(1, s.paper); g.globalAlpha = 1; g.fillStyle = G; g.fillRect(0, a, W, H - a); g.fillStyle = s.ink; }
