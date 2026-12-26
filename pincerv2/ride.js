// The chase view: what A and B see, as big as it gets. Who to watch is up to you, one of them or both, and so is how close: right on red, the whole
// picture its camera takes, or out of the drone and behind it, as far back as you like. This only decides where to look from, app.js draws it
import { ASPECT, DEG, camAxes, clamp, dist } from './geom.js';
import { Shot, Tail, View, basis } from './view.js';

export const EYES = 0.36; // up to here on the slider you look through its camera, from there on you're behind it
const BACK = 15; // all the way back is this many times as far as right behind it
const get = () => { try { return JSON.parse(localStorage.getItem('pincer-ride')) || {}; } catch { return {}; } }, put = (o) => { try { localStorage.setItem('pincer-ride', JSON.stringify(o)); } catch { /* private window */ } };

export class Ride {
  constructor(calm) { const { z, cut, who } = get(); this.who = /^(a|b|ab)$/.test(who) ? who : 'ab'; this.z = clamp(z ?? 0.14, 0, 1); this.cut = clamp(cut ?? 0.5, 0.25, 0.75); this.calm = calm; this.panes = []; this.row = true; this.rigs = [0, 1].map(() => ({ shot: new Shot(), tail: new Tail(), turn: 0, tip: 0, held: false, back: 3 })); }
  get inside() { return this.z <= EYES; }
  get whole() { return clamp(this.z / EYES, 0, 1); } // how much of its camera's picture there is to see: 0 is close up on red, 1 is all of it
  set(o) { Object.assign(this, o); this.z = clamp(this.z, 0, 1); this.cut = clamp(this.cut, 0.25, 0.75); put({ who: this.who, z: +this.z.toFixed(3), cut: +this.cut.toFixed(3) }); } // who: 'a', 'b', or 'ab' for both. cut: how much of the page the first one gets then
  start(from) { for (const c of this.who) { const i = 'ab'.indexOf(c), r = this.rigs[i]; if (this.panes.some((p) => p.i === i)) continue; r.turn = r.tip = 0; r.tail.L = null; r.shot.begin(from && { ...from }); } } // whoever wasn't there yet flies in from `from`
  snap() { for (const r of this.rigs) r.shot.cut(); } // no flying over, just be there
  straight() { for (const r of this.rigs) r.turn = r.tip = 0; }
  // Where on the page each of them goes. W, H: the whole picture, y0, y1: between the bar on top and the words at the bottom, side: how much room to leave left and right
  lay(who, W, H, y0, y1, side) {
    this.row = W > H * 0.95; const k = this.cut, pane = (i, s, top, low) => ({ i, s, box: [side, top, s[2] - 2 * side, Math.max(90, low - top)] });
    this.panes = who.length < 2 ? who.map((i) => pane(i, [0, 0, W, H], y0, y1)) : this.row ? [pane(0, [0, 0, W * k, H], y0, y1), pane(1, [W * k, 0, W * (1 - k), H], y0, y1)] : [pane(0, [0, 0, W, H * k], y0, H * k - 8), pane(1, [0, H * k, W, H * (1 - k)], 10, y1 - H * k)]; return this.panes;
  }
  at(x, y) { return this.panes.find(({ s }) => x >= s[0] && x < s[0] + s[2] && y >= s[1] && y < s[1] + s[3]); }
  // p: one of the panes. pic: what its camera took { L, P, fov }. me, v: where it is and how fast. it: the red it's after, or null. at: what to keep in sight while the view changes
  view(p, pic, me, v, it, at, dt, ds) {
    const r = this.rigs[p.i], [, , w, h] = p.s, { box } = p, room = { cx: box[0] + box[2] / 2, cy: box[1] + box[3] / 2, w, h, box }, { inside } = this; let P;
    if (inside) { // you can look around in there too, but let go and it's back to what the camera sees
      if (!r.held) { const k = Math.exp(-dt / 0.22); r.turn *= k; r.tip *= k; } const { eye, F } = pic.L, a = Math.atan2(F[1], F[0]) + r.turn, e = clamp(Math.asin(clamp(F[2], -1, 1)) + r.tip, -1.5, 1.5), c = Math.cos(e);
      P = { eye, F: Math.abs(r.turn) + Math.abs(r.tip) < 1e-3 ? F : [Math.cos(a) * c, Math.sin(a) * c, Math.sin(e)], roll: 0, f: Math.min(box[2], box[3] * (1.75 - 0.42 * this.whole)) / 2 / Math.tan((pic.fov * DEG) / 2) };
    } else { const f = Math.max(w / 2 / Math.tan(0.628), h / 2 / Math.tan(0.663)); P = r.tail.follow(me, v, it, dt, ds, f, clamp(Math.min(w, h) * 0.17, 50, 108) * BACK ** -((this.z - EYES) / (1 - EYES)), r.turn, r.tip); r.back = dist(P.eye, me); }
    let L = r.shot.take(inside ? 'eyes' : 'behind', P, dt, this.calm ? 1e-3 : 0.6, room, at); const own = inside && r.shot.u >= 1; if (own) L = Object.assign(Object.create(View.prototype), { eye: P.eye, f: P.f, ...room, ...basis(P.F) }); // own: exactly what its camera sees
    if (ds > 1e-4 && r.was) r.move = L.eye.map((x, i) => clamp((x - r.was[i]) / ds, -60, 60)); r.was = L.eye.slice(); return { ...p, L, own, P: own ? pic.P : null, move: r.move || [0, 0, 0] };
  }
}
// The corners of what a camera at p gets to see, `far` meters out. dir: the way it points, fov: degrees across
export function corners(p, dir, fov, far) { const { right: R, up: U } = camAxes(dir), t = Math.tan((fov * DEG) / 2); return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => p.map((o, i) => o + far * (dir[i] + R[i] * x * t + (U[i] * y * t) / ASPECT))); }
