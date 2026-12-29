// What the previews on the all-projects page share, on top of what the home page's displays already have.
import { TAU, clamp, mix, ease } from '../home/display-kit.js';
export * from '../home/display-kit.js';

// moves the clock of a preview along and says where in its loop it is. hold: the one good moment, for people who asked for less motion
export const tick = (me, dt, len, hold) => (me.t = me.hold ? hold : (me.t + dt) % len);
// in, stay, out: 0 before a, 1 from b to c, 0 after d
export const span = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));
// arrives a touch too far and settles, for things that snap into place
export const snap = (a, b, t) => { const u = clamp((t - a) / (b - a)) - 1; return u * u * (2.4 * u + 1.4) + 1; };
export const out = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;

// lines with their own width and strength
export const ink = (g, w, a = 1, dash) => { if (a < .015) return; if (dash) g.setLineDash(dash); g.lineWidth = w; g.globalAlpha = a; g.stroke(); if (dash) g.setLineDash([]); };
export const path = (g, L, shut) => { for (let i = 0; i < L.length; i++) g[i ? 'lineTo' : 'moveTo'](L[i][0], L[i][1]); if (shut) g.closePath(); };
export const block = (g, x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
export const spot = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
// a tick, drawn u of the way
export const tickmark = (g, x, y, r, u) => { const P = [[-.5, .04], [-.12, .42], [.56, -.4]], a = clamp(u * 2.6), b = clamp(u * 1.6 - .6); if (!a) return; g.moveTo(x + P[0][0] * r, y + P[0][1] * r); g.lineTo(x + mix(P[0][0], P[1][0], a) * r, y + mix(P[0][1], P[1][1], a) * r); if (b) g.lineTo(x + mix(P[1][0], P[2][0], b) * r, y + mix(P[1][1], P[2][1], b) * r); };

// a camera looking at `at` from az and el (radians), far away: y is up. Gives a function from a point to [x, y, depth] on the canvas. z: pixels for one unit at the middle, d: how far off it stands
export function lens({ az, el, at = [0, 0, 0], x, y, z, d }) {
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  return p => { const a = p[0] - at[0], b = p[1] - at[1], c = p[2] - at[2], u = a * ca - c * sa, w = a * sa + c * ca, q = d / (d - (w * ce + b * se)); return [x + u * z * q, y - (b * ce - w * se) * z * q, q]; };
}
