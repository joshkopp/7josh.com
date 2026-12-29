// The chase view: what A and B see, as big as it gets. Who to watch is up to you, one of them or both, and so is how close: right on red, the whole
// picture its camera takes, or out of the drone and behind it, as far back as you like. This only decides where to look from, app.js draws it
import { ASPECT, DEG, SPAN, camAxes, clamp, dot, len, sub } from './geom.js';
import { Shot, Tail, View, basis } from './view.js?v=1';

export const EYES = 0.36; // up to here on the slider you look through its camera, from there on you're behind it
const NEAR = 2.8, FAR = 42; // how far behind it you can go, in meters
const get = () => { try { return JSON.parse(localStorage.getItem('pincer-ride')) || {}; } catch { return {}; } }, put = (o) => { try { localStorage.setItem('pincer-ride', JSON.stringify(o)); } catch { /* private window */ } };

export class Ride {
  constructor(calm) { this.k = 0.5; const { z, cut, who } = get(); this.who = /^(a|b|ab)$/.test(who) ? who : 'ab'; this.z = clamp(z ?? 0.14, 0, 1); this.cut = clamp(cut ?? 0.5, 0.25, 0.75); this.calm = calm; this.panes = []; this.row = true; this.rigs = [0, 1].map(() => ({ shot: new Shot(), tail: new Tail(), turn: 0, tip: 0, held: false })); }
  get inside() { return this.z <= EYES; }
  get back() { return NEAR * (FAR / NEAR) ** ((this.z - EYES) / (1 - EYES)); }
  get whole() { return clamp(this.z / EYES, 0, 1) ** 1.5; } // how much of its camera's picture there is to see: 0 is close up on red, 1 is all of it
  set(o) { Object.assign(this, o); this.z = clamp(this.z, 0, 1); this.cut = clamp(this.cut, 0.25, 0.75); put({ who: this.who, z: +this.z.toFixed(3), cut: +this.cut.toFixed(3) }); } // who: 'a', 'b', or 'ab' for both. cut: how much of the page the first one gets then
  start(from) { for (const c of this.who) { const i = 'ab'.indexOf(c), r = this.rigs[i]; if (this.panes.some((p) => p.i === i)) continue; r.turn = r.tip = 0; r.tail.L = null; r.shot.begin(from && { ...from }); } } // whoever wasn't there yet flies in from `from`
  snap() { for (const r of this.rigs) r.shot.cut(); } // no flying over, just be there
  straight() { for (const r of this.rigs) r.turn = r.tip = 0; }
  // Where on the page each of them goes. k: where that splits it, which leaves both enough room. W, H: the whole picture, y0, y1: between the bar on top and the words at the bottom, side: how much room to leave left and right
  lay(who, W, H, y0, y1, side) {
    this.row = W > H * 0.95; const k = (this.k = this.row ? this.cut : clamp(this.cut, Math.min(0.5, (y0 + 140) / H), Math.max(0.5, (y1 - 140) / H))), pane = (i, s, top, low) => ({ i, s, box: [side, top, s[2] - 2 * side, Math.max(90, low - top)] });
    this.panes = who.length < 2 ? who.map((i) => pane(i, [0, 0, W, H], y0, y1)) : this.row ? [pane(0, [0, 0, W * k, H], y0, y1), pane(1, [W * k, 0, W * (1 - k), H], y0, y1)] : [pane(0, [0, 0, W, H * k], y0, H * k - 8), pane(1, [0, H * k, W, H * (1 - k)], 10, y1 - H * k)]; return this.panes;
  }
  at(x, y) { return this.panes.find(({ s }) => x >= s[0] && x < s[0] + s[2] && y >= s[1] && y < s[1] + s[3]); }
  // p: one of the panes. pic: what its camera took { L, P, fov, cam }. me, v: where it is and how fast. at: where the red it's after is, old: where that is in the picture, or null. mind: what to keep in sight meanwhile
  view(p, pic, me, v, at, old, mind, dt, ds) {
    const r = this.rigs[p.i], [, , w, h] = p.s, { box } = p, room = { cx: box[0] + box[2] / 2, cy: box[1] + box[3] / 2, w, h, box }, { inside } = this, S = r.shot, there = S.what === 'eyes' && S.u >= 1; let P, to;
    if (inside) { // you can look around in there too, but let go and it's back to what the camera sees
      if (!r.held) { const k = Math.exp(-dt / 0.22); r.turn *= k; r.tip *= k; } const [a, e] = angles(pic.L.F);
      to = P = { eye: pic.L.eye, F: Math.abs(r.turn) + Math.abs(r.tip) < 1e-3 ? pic.L.F : facing(a + r.turn, clamp(e + r.tip, -1.5, 1.5)), roll: 0, f: Math.min(box[2], box[3] * (1.75 - 0.42 * this.whole)) / 2 / Math.tan((pic.fov * DEG) / 2) }; if (!there && S.what !== null) to = live(P, me, at, old); r.eyes = P;
    } else {
      if (there) S.now = live(r.eyes, me, at, old); const f = Math.min(Math.max(w / 2 / Math.tan(0.628), h / 2 / Math.tan(0.663)), Math.max(w / 2 / Math.tan(0.78), (box[3] / 2 - 26) / 0.22)); to = P = r.tail.follow(me, v, at, dt, ds, f, (SPAN * f) / this.back, r.turn, r.tip);
    }
    let L = S.take(inside ? 'eyes' : 'behind', to, dt, this.calm ? 1e-3 : 0.6, room, mind); const own = inside && S.u >= 1; if (own) L = Object.assign(Object.create(View.prototype), { eye: P.eye, f: P.f, ...room, ...basis(P.F) }); // own: exactly what its camera sees
    if (ds > 1e-4 && r.was) r.move = L.eye.map((x, i) => clamp((x - r.was[i]) / ds, -60, 60)); r.was = L.eye.slice(); return { ...p, L, own, sides: own ? sides(pic.L.F, P.f, pic.cam) : null, P: own ? pic.P : null, move: r.move || [0, 0, 0] };
  }
}
const angles = (F) => [Math.atan2(F[1], F[0]), Math.asin(clamp(F[2] / (len(F) || 1), -1, 1))], facing = (a, e) => { const c = Math.cos(e); return [Math.cos(a) * c, Math.sin(a) * c, Math.sin(e)]; };
// What its camera sees is a moment old, but on the way in and out you see everything live. So for that it's turned to where red is by now, or red would slip out of sight
function live(P, me, at, old) { if (!at || !old) return { ...P, eye: me.slice() }; const [a, e] = angles(P.F), [a0, e0] = angles(sub(old, P.eye)), [a1, e1] = angles(sub(at, me)); return { ...P, eye: me.slice(), F: facing(a + a1 - a0, clamp(e + e1 - e0, -1.5, 1.5)) }; }
// where the left and right edge of all its camera sees are, in pixels from the middle, as long as nobody turns the view
function sides(F, f, { dir, fov }) { const { R } = basis(F), t = Math.tan((fov * DEG) / 2), Q = camAxes(dir).right; return [-1, 1].map((s) => { const d = dir.map((x, i) => x + Q[i] * s * t), z = dot(d, F); return z > 0.05 ? (f * dot(d, R)) / z : s * 1e4; }); }
// The corners of what a camera at p gets to see, `far` meters out. dir: the way it points, fov: degrees across
export function corners(p, dir, fov, far) { const { right: R, up: U } = camAxes(dir), t = Math.tan((fov * DEG) / 2); return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => p.map((o, i) => o + far * (dir[i] + R[i] * x * t + (U[i] * y * t) / ASPECT))); }
