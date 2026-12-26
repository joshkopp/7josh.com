/* the teachers. each one watches in their own way, and each has a way round them */
import * as T from '../../three.js';
import { G, clamp, damp, lerp, angDiff, view, renderView, torchFog, pick, shuffle } from '../../engine/core.js';
import { flat, canvasTex } from '../../engine/mats.js';
import { loose } from '../../engine/build.js';
import { S, sign, text } from '../../engine/kit.js';
import { clay } from '../../engine/sculpt.js';
import { POSES } from '../../engine/people.js';
import { SEAT, BZ } from './room.js';

const FL = { page: 1, air: 2, lean: 8, move: 16, stare: 32, floor: 64, under: 128, wall: 256 }, COR = [3.3, -4.0];
export { FL, COR };
POSES.board = (s, k) => { k.arm(0, 2.0 + Math.sin(s.t * 7) * .16 * (s.a.k ?? 1), .1 + Math.sin(s.t * 4.3) * .28 * (s.a.k ?? 1), .5); k.arm(1, .1, .2, 1.7); k.leg(1, .02, .03, .04); k.leg(0, -.03, .03, .04); };
POSES.loom = (s, k) => { const b = s.a.bend || 0, w = clamp(s.sp / .8); k.arm(0, -.5, .02, .75); k.arm(1, -.5, .02, .75); const f = s.phase; k.leg(1, Math.sin(f) * .42 * w, Math.max(0, -Math.cos(f)) * .7 * w, .1); k.leg(0, -Math.sin(f) * .42 * w, Math.max(0, Math.cos(f)) * .7 * w, .1); k.set('spine', b * .55, 0, 0); s.set('head', b * .25, 0, Math.sin(s.t * .9) * .06); };
const seatOf = i => [SEAT[i][0], SEAT[i][1] + .62];
/* who to bother next: anyone, but more often whoever has been at it */
const whose = (g, live, not) => { const o = live.filter(m => m.i !== not); if (!o.length) return live[0]; const w = o.map(m => 1 + g.H.sus[m.i] * 1.1 + (m.bot ? 0 : .5)); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i]; return o[0]; };

/* ------------------------------------------------ Miss Longstaff. she stays at the board. her head doesn't */
class Longstaff {
  third = [0, 1, 2, 3];
  who = 'Miss Longstaff'; voice = [210, 'whisper'];
  say = { look: 'Eyes on your own paper.', air: 'Paper on the desk.', write: 'Pencil down when I look.', lean: 'Sit up.', me: 'Don\u2019t look at me.', still: 'Sit still.', gone: 'Why is this chair empty?', floor: 'What are you doing down there?', ball: 'Who threw that?', talk: 'No talking.', hush: 'Who is that talking?' };
  tip = 'She stops writing about a second before she turns. When the chalk goes quiet, look down.';
  constructor(g) { this.g = g; this.s0 = { ph: 'write', g: -1 }; this.h = { t: 9, v: [], in: 0 }; }
  async build(step, a, b) {
    const g = this.g, tb = this.tb = g.cast({ h: 1.86, fem: 1, build: .05, neck: 1.2, head: .5, arm: 1.12, finger: 1.4, skin: '#d8ccb8', noface: 1, noears: 1, hair: { style: 'none' }, top: { type: 'dress', color: '#3a2a3a', len: 1.5 }, bottom: { type: 'dress' }, buttons: '#c8a040', tights: '#1c1620', shoes: '#0c0a0c' }, { m: { rim: '#c8d0a0', rimK: .1 } }); tb.pos(-.6, BZ + .28, 0, Math.PI); tb.anim = 'board'; tb.b.head.scale.setScalar(.02); await step(a); const sk = '#d8ccb8', hr = '#5a5a5e', P = [{ c: [0, .02, 0], e: [.112, .15, .12], col: sk, k: .03 }, { c: [0, -.1, .045], e: [.07, .06, .07], col: sk, k: .04 }, { a: [0, .02, .1], b: [0, -.045, .155], r: .02, r2: .021, k: .02, col: sk }, { c: [0, .1, -.03], e: [.128, .105, .135], col: hr, k: .02 }, { c: [0, .22, -.07], e: [.072, .062, .072], col: hr, k: .025 }, { a: [-.034, -.088, .108], b: [.034, -.088, .108], r: .0085, col: '#7a2f2a', k: .008 }]; for (const q of [-1, 1]) P.push({ c: [q * .048, .03, .094], e: [.028, .022, .02], cut: true, k: .012, col: '#8a7468' }, { c: [q * .116, .005, -.005], e: [.016, .036, .024], col: sk, k: .01 }); const h = this.hd = new T.Group(), m = new T.Mesh(clay(P, { cell: .0125, ao: .35 }), flat('#fff', { rough: .75, grime: .1, rim: '#d8e0b0', rimK: .12 })); m.castShadow = true; h.add(m); this.ey = [-1, 1].map(q => { const e = new T.Group(); e.position.set(q * .048, .03, .088); const b = new T.Mesh(new T.SphereGeometry(.0235, 14, 12), flat('#f4f0e0', { rough: .15, vc: false, grime: 0 })), p = new T.Mesh(new T.SphereGeometry(.0095, 10, 8), flat('#0a0806', { rough: .1, vc: false, grime: 0 })); p.position.z = .0185; e.add(b, p); h.add(e); return e; }); h.add(loose(l => { const g = S.brass(); for (const q of [-1, 1]) { l.geo(g, new T.TorusGeometry(.037, .0035, 6, 22), q * .048, .03, .122); l.tube(g, [[q * .085, .035, .118], [q * .118, .04, .04], [q * .12, .02, -.02]], .0028, 4); } l.tube(g, [[-.011, .034, .124], [0, .04, .127], [.011, .034, .124]], .003, 4); })); h.scale.setScalar(1.35); G.scene.add(h); const NS = 34, NR = 9, q = new T.BufferGeometry(), id = []; for (const [k, c] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) q.setAttribute(k, new T.BufferAttribute(new Float32Array((NS + 1) * (NR + 1) * c).fill(k === 'color' ? .62 : 0), c)); for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; id.push(a, a + 1, b + 1, a, b + 1, b); } q.setIndex(id); this.nk = new T.Mesh(q, flat('#d8ccb8', { rough: .75, grime: .15, rim: '#d8e0b0', rimK: .12 })); this.nk.frustumCulled = false; this.nk.castShadow = true; G.scene.add(this.nk); this.NS = NS; this.NR = NR; this.hp = new T.Vector3(-.6, 1.86, BZ + .28); this.hl = new T.Vector3(-.6, 1.6, BZ - 1); await step(b);
  }
  show(v) { this.tb.g.visible = this.hd.visible = this.nk.visible = v; if (!v) this.hp.set(-.6, 1.86, BZ + .28); }
  reset() { Object.assign(this.s, { ph: 'write', g: -1 }); this.h = { t: 5, v: [], in: 0 }; }
  get s() { return this.g.S.w.neck; }
  neck() { const g = this.nk.geometry, p = g.attributes.position.array, n = g.attributes.normal.array, h = this.hp, d = Math.hypot(h.x + .6, h.z - BZ - .28), up = clamp(d / 2) * 1.0, bx = -.6, by = 1.56, bz = BZ + .28; const f = this.hf ||= new T.Vector3(); f.set(0, 0, 1).applyQuaternion(this.hd.quaternion); const c1 = [bx, by + .35 + up * .55, bz + .05], c2 = [h.x - f.x * (.2 + up * .55), Math.min(2.86, h.y + .1 + up * .75), h.z - f.z * (.2 + up * .55)], e = [h.x - f.x * .06, h.y - .13, h.z - f.z * .06], P = (t, o) => { const u = 1 - t; for (let i = 0; i < 3; i++) o[i] = u * u * u * [bx, by, bz][i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * e[i]; return o; }; const q = [0, 0, 0], q2 = [0, 0, 0], tn = this.tn ||= new T.Vector3(), s = this.sd ||= new T.Vector3(), b = this.bn ||= new T.Vector3(); let k = 0; for (let i = 0; i <= this.NS; i++) { const t = i / this.NS; P(t, q); P(Math.min(1, t + .01), q2); if (t > .99) { P(t - .01, q2); tn.set(q[0] - q2[0], q[1] - q2[1], q[2] - q2[2]); } else tn.set(q2[0] - q[0], q2[1] - q[1], q2[2] - q[2]); tn.normalize(); s.set(1, 0, .001).cross(tn).normalize(); b.copy(tn).cross(s); const R = lerp(.068, .058, t) * (1 + Math.sin(t * 60) * .05 * clamp(d)) * (1 + Math.max(0, .06 - Math.abs(t - .03)) * 2); for (let j = 0; j <= this.NR; j++) { const an = j / this.NR * 6.283, x = Math.cos(an), y = Math.sin(an); n[k] = s.x * x + b.x * y; n[k + 1] = s.y * x + b.y * y; n[k + 2] = s.z * x + b.z * y; p[k] = q[0] + n[k] * R; p[k + 1] = q[1] + n[k + 1] * R; p[k + 2] = q[2] + n[k + 2] * R; k += 3; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
  host(dt, live, pr) {
    const g = this.g, s = this.s, h = this.h; h.t -= dt * g.brisk;
    if (s.ph === 'write') { if (h.t <= 0) { if (Math.random() < .24 && !h.fk) { h.fk = 1; h.t = .7; s.ph = 'fake'; } else { h.fk = 0; s.ph = 'stop'; h.t = lerp(1.1, .75, pr); } } }
    else if (s.ph === 'fake') { if (h.t <= 0) { s.ph = 'write'; h.t = 1.6 + Math.random() * 4.5; } }
    else if (s.ph === 'stop') { if (h.t <= 0) { s.ph = 'look'; const n = Math.min(live.length, 2 + Math.floor(pr * 3 + Math.random() * 1.6)); h.v = shuffle(live.map(m => [g.H.sus[m.i] + Math.random() * 1.6 + (m.bot ? 0 : .35), m.i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(a => a[1])); h.t = .75; s.g = h.v.shift(); h.in = 0; } }
    else { const m = g.mates[s.g]; if (m && !g.S.out[m.i]) { h.in += dt; if (h.in > .62) { const w = m.fl & FL.floor ? 'gone' : g.broke(m); if (w) { g.caught(m, w, this); h.t = 1.6; h.in = -9; } } if (h.in > .4) { const [x, z] = seatOf(s.g); for (const c of live) if (c !== m && c.fl & FL.floor && !(c.fl & FL.under) && Math.hypot(c.x - x, c.z - z) < 1.3) { g.caught(c, 'floor', this); h.t = 1.4; h.in = -9; } } } if (h.t <= 0) { if (h.v.length) { s.g = h.v.shift(); h.t = lerp(1.5, 1.1, pr); h.in = 0; } else { s.ph = 'write'; s.g = -1; h.t = lerp(9, 5.2, pr) + Math.random() * 5; } } }
  }
  alert(m) { const s = this.s, h = this.h; if (s.ph === 'look' && s.g === m.i) return; s.ph = 'look'; s.g = m.i; h.v = []; h.t = 1.7; h.in = -.25; }
  /* somebody in the corner has made a noise. off she goes to have a look at them */
  lure(i) { const s = this.s, h = this.h; s.ph = 'look'; s.g = i; h.v = []; h.t = 3.4; h.in = 0; h.fk = 0; }
  near(m) { const s = this.s; if (s.ph === 'look' && this.g.S.out[s.g]) return .1; return s.ph === 'look' ? s.g === m.i ? 1 : .8 : s.ph === 'stop' ? .7 : 0; }
  draw(dt, on) {
    if (!on) return; const g = this.g, s = this.s, ph = s.ph, lk = ph === 'look' && s.g >= 0, t = g.mates[s.g], hp = this.hp, H1 = this.h1 ||= new T.Vector3(), L1 = this.l1 ||= new T.Vector3(); if (lk && t && g.S.out[t.i]) { H1.set(COR[0] - .62, 1.6, COR[1] + .5); L1.set(COR[0], 1.5, COR[1]); } else if (lk && t) { const [x, z] = SEAT[t.i]; H1.set(x * .78, 1.72, z - .72); L1.set(x, 1.02, z + .5); } else if (ph === 'stop') { H1.set(-.6, 2.0, BZ + .5); L1.set(0, 1.2, 2); } else { H1.set(-.6 + Math.sin(G.t * 4.3) * .02, 1.86, BZ + .26); L1.set(-.3 + Math.sin(G.t * 1.7) * .4, 1.7, BZ - .8); } const sp = lk ? 6.5 : 4; for (const k of ['x', 'y', 'z']) { hp[k] = damp(hp[k], H1[k], sp, dt); this.hl[k] = damp(this.hl[k], L1[k], sp + 2, dt); } const hd = this.hd; hd.position.copy(hp); hd.up.set(Math.sin(G.t * .8) * .12, 1, 0); hd.lookAt(this.hl); for (const y of this.ey) y.rotation.set(Math.sin(G.t * 2.3) * .05, Math.sin(G.t * 3.1) * .12, 0); this.neck();
    const wr = ph === 'write'; this.tb.a.k = wr ? 1 : 0; this.tb.anim = 'board'; if (wr && (this.ct = (this.ct || 0) - dt) < 0) { this.ct = .22 + Math.random() * .5; g.at('chalk', { x: -.4, y: 1.6, z: BZ }, { v: .8, ref: 3 }); } if (ph !== this.lp) { if (ph === 'stop') g.at('creak', { x: -.4, y: 1.8, z: BZ }, { v: .9, rate: .7, ref: 4 }); if (ph === 'look') g.at('groan', { x: 0, y: 2, z: -2 }, { v: .3, rate: 1.8 }); this.lp = ph; }
  }
  fear(e) { const s = this.s, d = Math.hypot(this.hp.x - e[0], this.hp.z - e[2]); if (s.ph === 'look' && this.g.S.out[s.g]) return .12; return s.ph === 'look' ? clamp(1.25 - d / 4.5) : s.ph === 'stop' ? .4 : 0; }
}

/* ------------------------------------------------ a body that walks the aisles. used by two of them */
const AX = .88, BACK = 3.55, FRONT = -2.35;
class Walk {
  constructor(o) { Object.assign(this, { x: 0, y: 0, z: BACK, yaw: 0, sp: 0, max: 1, path: [], wait: 1 }, o); }
  /* down an aisle, along the back or the front, and up the next */
  to(x, z) { const P = [], sx = this.x; if (Math.abs(x - sx) > .2) { const via = Math.abs(this.z - BACK) + Math.abs(z - BACK) <= Math.abs(this.z - FRONT) + Math.abs(z - FRONT) ? BACK : FRONT; P.push([sx, via], [x, via]); } P.push([x, z]); this.path = P; }
  beside(i) { const [x, z] = seatOf(i), q = x < -.5 ? -1 : x > .5 ? 1 : this.x < 0 ? -1 : 1; this.to(q * AX, z + .28); this.face = [x, z - .3]; }
  tick(dt) { const p = this.path[0]; if (!p) { this.sp = damp(this.sp, 0, 9, dt); if (this.face) this.yaw += clamp(angDiff(this.yaw, Math.atan2(this.face[0] - this.x, this.face[1] - this.z)), -4 * dt, 4 * dt); return true; } const dx = p[0] - this.x, dz = p[1] - this.z, d = Math.hypot(dx, dz); if (d < .06) { this.path.shift(); return false; } this.yaw += clamp(angDiff(this.yaw, Math.atan2(dx, dz)), -7 * dt, 7 * dt); this.sp = damp(this.sp, this.max, 6, dt); const m = Math.min(d, this.sp * dt); this.x += dx / d * m; this.z += dz / d * m; return false; }
  /* who is in front of this one, close enough to be seen */
  sees(m, R, fov) { const dx = m.x - this.x, dz = m.z - this.z, d = Math.hypot(dx, dz); return d < R && (d < .7 || Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) < fov); }
}

/* ------------------------------------------------ Mr. Pound and Mr. Pound. one in front, one behind. there's a mirror over the board */
class Pounds {
  third = [0, 1, 3];
  who = 'Mr. Pound'; voice = [105, 'whisper'];
  say = { look: 'Is that your paper?', air: 'We both saw that.', write: 'Pencil down.', lean: 'Sit up straight.', me: 'Look down, please.', still: 'Stop fidgeting.', gone: 'There was a child here.', floor: 'Is that a child on the floor?', ball: 'Litter.', talk: 'No talking. Either of you.', hush: 'We can hear somebody.' };
  tip = 'There are two of them. The one behind you shows up in the mirror over the board, and his shoes squeak.';
  constructor(g) { this.g = g; this.s0 = { a: 0, c: 0, b: -1 }; this.h = { t: 6, see: 0 }; this.w = new Walk({ x: AX, z: BACK, max: .95 }); }
  get s() { return this.g.S.w.pair; }
  async build(step, a, b) {
    const g = this.g, man = i => { const p = g.cast({ h: 1.66, build: .95, head: 1.16, skin: '#d8b098', hair: { style: 'balding', color: '#3a3230' }, top: { type: 'suit', color: '#4c4a50' }, bottom: { type: 'trousers', color: '#4c4a50' }, tie: '#8a2a1e', shoes: '#1a1210', glasses: '#15110d', round: 1, belt: 1 }, { m: { rim: '#b8c8d0', rimK: .1 }, a: { noblink: true, smile: 1 } }); p.anim = 'idle'; return p; };
    this.A = man(0); this.A.pos(.3, BZ + .42, 0, Math.PI); await step(a); this.B = man(1); this.n = g.npc('pb', this.B, this.w);
    /* the mirror. it shows what's behind you */
    this.rt = view(560, 212); this.mc = new T.PerspectiveCamera(56, 560 / 212, .1, 16); this.mc.position.set(0, 2.68, BZ + .1); this.mc.lookAt(0, .72, 2.4); const mm = this.mir = new T.Mesh(new T.PlaneGeometry(1.86, .7), new T.MeshBasicMaterial({ map: this.rt.texture, toneMapped: false, side: T.DoubleSide })); mm.scale.x = -1; mm.position.set(0, 2.7, BZ - .14); mm.rotation.x = .2; G.scene.add(mm); this.fr = loose(l => { const w = S.walnut(); for (const q of [-1, 1]) { l.box(w, q * .955, -.38, 0, .05, .76, .05, { bev: .01 }); l.box(w, 0, q * .37 - .025, 0, 1.96, .05, .05, { bev: .01 }); } l.box(w, 0, -.36, -.03, 1.9, .72, .02); }); this.fr.position.copy(mm.position); this.fr.rotation.x = .2; G.scene.add(this.fr); await step(b);
  }
  show(v) { this.A.g.visible = this.B.g.visible = this.mir.visible = this.fr.visible = v; this.up = v; }
  reset() { Object.assign(this.s, { a: 0, c: 0, b: -1 }); this.h = { t: 5, see: 0 }; this.w.x = AX; this.w.z = BACK; this.w.path = []; this.w.wait = 1.5; }
  host(dt, live, pr) {
    const g = this.g, s = this.s, h = this.h, w = this.w; h.t -= dt * g.brisk;
    /* the front one writes, clears his throat, then checks a column */
    if (h.t <= 0) { if (s.a === 0) { s.a = 1; h.t = lerp(1, .75, pr); s.c = pick([-1, 0, 1].filter(c => live.some(m => Math.sign(SEAT[m.i][0]) === c)).concat(live.filter(m => !m.bot).map(m => Math.sign(SEAT[m.i][0])))); } else if (s.a === 1) { s.a = 2; h.t = 1.5; h.in = 0; } else { s.a = 0; h.t = lerp(11, 6.5, pr) + Math.random() * 4; } }
    if (s.a === 2) { h.in += dt; if (h.in > .5) for (const m of live) { if (Math.sign(SEAT[m.i][0]) !== s.c) continue; const v = m.fl & FL.floor ? (m.z < .6 && !(m.fl & FL.under) ? 'floor' : h.in > 1 ? 'gone' : null) : g.broke(m); if (v) { g.caught(m, v, this); h.in = -9; break; } } }
    /* the back one goes from chair to chair */
    w.max = lerp(.9, 1.25, pr) * g.brisk; const there = w.tick(dt); if (there) { w.wait -= dt; const m = g.mates[s.b]; if (m && s.b >= 0 && m.fl & FL.floor && w.wait < 1 && !g.S.out[m.i]) { g.caught(m, 'gone', this); w.wait = 0; } if (w.wait <= 0) { const n = whose(g, live, s.b); if (n) { s.b = n.i; w.beside(n.i); w.wait = 1.5 + Math.random() * 1.1; } } }
    let v = null; for (const m of live) { if (m.fl & FL.under || !w.sees(m, m.fl & FL.floor ? 1.9 : 2.05, .9)) continue; const q = m.fl & FL.floor ? 'floor' : g.broke(m); if (q) { v = [m, q]; if (!m.bot) break; } } h.see = v ? h.see + dt : Math.max(0, h.see - dt * 2); if (v && h.see > .6) { h.see = -1.8; g.caught(v[0], v[1], this); }
  }
  lure() { const s = this.s, w = this.w; s.a = 0; this.h.t = 6; s.b = -1; w.to(2.2, FRONT); w.face = COR; w.wait = 3; }
  alert(m) { const s = this.s, h = this.h; s.a = 2; s.c = Math.sign(SEAT[m.i][0]); h.t = 1.7; h.in = -.1; s.b = m.i; this.w.beside(m.i); this.w.wait = 1.6; }
  near(m) { const s = this.s, w = this.g.host ? this.w : this.n, d = Math.hypot(w.x - m.x, w.z - m.z), a = Math.abs(angDiff(w.yaw, Math.atan2(m.x - w.x, m.z - w.z))); return Math.max(s.a && Math.sign(SEAT[m.i][0]) === s.c ? s.a === 2 ? 1 : .7 : 0, d < 3.3 && a < 1.35 ? clamp(1.45 - d / 3.3) : 0, s.b === m.i && d < 1.9 ? .8 : 0); }
  draw(dt, on) {
    if (!on) return; const g = this.g, s = this.s, A1 = this.A, n = this.n; A1.a.k = s.a ? 0 : 1; A1.anim = s.a ? 'idle' : 'board'; this.ay = damp(this.ay ?? Math.PI, s.a === 2 ? Math.atan2(s.c * 1.75 - .3, 4.6) : Math.PI + (s.a === 1 ? -.5 : 0), s.a === 2 ? 9 : 5, dt); A1.pos(.3, BZ + .42, 0, this.ay); A1.look = s.a === 2 ? { x: s.c * 1.75, y: 1.1, z: .8 } : null; A1.a.jaw = s.a === 1 ? .35 : .06; if (!s.a && (this.ct = (this.ct || 0) - dt) < 0) { this.ct = .3 + Math.random() * .6; g.at('chalk', { x: .3, y: 1.6, z: BZ }, { v: .6, ref: 3 }); } if (s.a !== this.la) { if (s.a === 1) g.at('growl', { x: .3, y: 1.6, z: BZ }, { v: .5, rate: 1.9, ref: 4 }); this.la = s.a; }
    const B = this.B; n.an = 'loom'; B.a.bend = damp(B.a.bend || 0, n.sp < .25 && s.b >= 0 ? 1 : 0, 4, dt); B.a.jaw = .08; const t = g.mates[s.b]; B.look = n.sp < .25 && t ? { x: SEAT[t.i][0], y: .8, z: SEAT[t.i][1] } : null; this.sd = (this.sd || 0) + n.sp * dt; if (this.sd > .62) { this.sd = 0; this.ft = !this.ft; g.at('step_wood', n, { v: .4, ref: 1.8 }); g.at('creak', { x: n.x, y: 0, z: n.z }, { v: .22, rate: this.ft ? 2.5 : 2.2, ref: 1.4 }); }
    if ((this.fk = (this.fk || 0) + 1) % 2 === 0 || !this.did) { this.did = true; const me = g.P2.pup; if (me) me.g.visible = !(g.P2.fl & FL.floor) && !g.S.out[g.me]; this.mir.visible = this.fr.visible = false; renderView(this.rt, this.mc); this.mir.visible = this.fr.visible = true; if (me) me.g.visible = false; }
  }
  fear(e, m) { return this.near(m) * .85; }
}

/* ------------------------------------------------ the supply teacher. nobody has seen him */
class Supply {
  third = [0, 1, 3];
  who = 'The supply teacher'; voice = [150, 'whisper'];
  say = { look: 'I\u2019m right here.', air: 'Put that down.', write: 'Stop writing.', lean: 'Careful. You nearly touched me.', me: 'You\u2019re looking straight at me.', still: 'Keep still.', gone: 'I was talking to this one.', floor: 'You crawled between my feet.', ball: 'I caught it.', talk: 'I was listening.', hush: 'Is somebody talking to me?' };
  tip = 'You can\u2019t see him. You can see his footprints in the chalk dust, and the cane when he taps it on a desk.';
  constructor(g) { this.g = g; this.s0 = { b: -1, tap: 0, wr: 1 }; this.h = { see: 0, wr: 6 }; this.w = new Walk({ x: -AX, z: FRONT, max: .95 }); this.pr = []; }
  get s() { return this.g.S.w.unseen; }
  async build(step, a, b) {
    const g = this.g; this.n = g.npc('un', null, this.w); const t = canvasTex(64, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 52, 21, 44, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(32, 128, 17, 24, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(0,0,0,${.2 + Math.random() * .7})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }); const geo = new T.PlaneGeometry(.11, .28).rotateX(-Math.PI / 2); for (let i = 0; i < 40; i++) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, color: '#b9c0ac', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.renderOrder = 2; m.visible = false; G.scene.add(m); this.pr.push({ m, a: 0 }); } await step(a);
    this.cane = loose(l => { l.cyl(S.walnut(), 0, -.5, 0, .011, .84, 8); l.cyl(S.brass(), 0, -.53, 0, .013, .05, 8); l.ball(S.brass(), 0, .36, 0, .024, 10); }); this.chk = loose(l => l.cyl(flat('#f4f4ec', { emit: '#fff', emitK: .3 }), 0, -.03, 0, .008, .06, 7)); G.scene.add(this.cane, this.chk); this.cane.visible = this.chk.visible = false; await step(b);
  }
  show(v) { if (!v) { this.cane.visible = this.chk.visible = false; for (const p of this.pr) { p.a = 0; p.m.visible = false; } } }
  reset() { Object.assign(this.s, { b: -1, tap: 0, wr: 1 }); this.h = { see: 0, wr: 4 }; this.w.x = -AX; this.w.z = FRONT; this.w.path = []; }
  host(dt, live, pr) {
    const g = this.g, s = this.s, h = this.h, w = this.w; w.max = lerp(.95, 1.35, pr) * g.brisk; if (s.wr) { h.wr -= dt * g.brisk; if (h.wr <= 0) { s.wr = 0; w.wait = 0; } return; }
    const there = w.tick(dt); s.tap = there && s.b >= 0 && w.wait > .25 && !h.sly ? 1 : 0; if (there) { w.wait -= dt; const m = g.mates[s.b]; if (m && s.b >= 0 && m.fl & FL.floor && w.wait < .9 && !g.S.out[m.i]) { g.caught(m, 'gone', this); w.wait = 0; } if (w.wait <= 0) { if (Math.random() < .2) { s.b = -1; w.to(-AX, FRONT); w.face = null; h.go = 1; w.wait = .1; if (Math.abs(w.x + AX) < .1 && Math.abs(w.z - FRONT) < .1) { s.wr = 1; h.wr = 3 + Math.random() * 4; } } else { const n = whose(g, live, s.b); if (n) { s.b = n.i; w.beside(n.i); h.sly = g.hard > .6 && Math.random() < .3; w.wait = 1.4 + Math.random() * 1.8; } } } }
    let v = null; for (const m of live) { if (m.fl & FL.under || !w.sees(m, m.fl & FL.floor ? 1.4 : 1.6, 1.05)) continue; const q = m.fl & FL.floor ? 'floor' : g.broke(m); if (q) { v = [m, q]; if (!m.bot) break; } } h.see = v ? h.see + dt : Math.max(0, h.see - dt * 2); if (v && h.see > .6) { h.see = -1.9; g.caught(v[0], v[1], this); }
  }
  lure() { const s = this.s, w = this.w; s.wr = 0; s.b = -1; w.to(2.2, FRONT); w.face = COR; w.wait = 3; }
  alert(m) { const s = this.s; s.wr = 0; s.b = m.i; this.w.beside(m.i); this.w.wait = 1.8; this.w.max = 1.7; }
  near(m) { const s = this.s; if (s.wr) return 0; const w = this.g.host ? this.w : this.n, d = Math.hypot(w.x - m.x, w.z - m.z), a = Math.abs(angDiff(w.yaw, Math.atan2(m.x - w.x, m.z - w.z))); return Math.max(d < 2.4 && a < 1.45 ? clamp(1.4 - d / 2.4) : 0, s.b === m.i && d < 2 ? .8 : 0); }
  draw(dt, on) {
    if (!on) return; const g = this.g, s = this.s, n = this.n; for (const p of this.pr) if (p.a > 0) { p.a -= dt / 8; p.m.material.opacity = clamp(p.a * 1.5) * .8; p.m.visible = p.a > 0; }
    if (!s.wr) { this.d = (this.d || 0) + n.sp * dt; if (this.d > .52) { this.d = 0; this.f = -(this.f || 1); const p = this.pr[this.pi = ((this.pi || 0) + 1) % this.pr.length], c = Math.cos(n.yaw), q = Math.sin(n.yaw); p.m.position.set(n.x + c * .085 * this.f, .013, n.z - q * .085 * this.f); p.m.rotation.y = n.yaw + Math.PI; p.a = 1; g.at('step_wood', n, { v: .3, rate: .92, ref: 1.6 }); } }
    const t = g.mates[s.b], tp = s.tap && t; this.cane.visible = !!tp; if (tp) { const [x, z] = SEAT[t.i], q = n.x > x ? 1 : -1, k = (G.t * 1.5) % 1, dn = k < .16 ? 1 - k / .16 : clamp((k - .16) / .3); this.cane.position.set(x + q * .47, 1.27 + dn * .12, z + .16); this.cane.rotation.z = -q * .3; if (k < this.lk) g.at('knock', { x: x + q * .47, y: .75, z }, { v: .42, rate: 1.7, ref: 2 }); this.lk = k; }
    this.chk.visible = !!s.wr; if (s.wr) { this.chk.position.set(-.9 + Math.sin(G.t * .7) * .9, 1.7 + Math.sin(G.t * 9) * .07, BZ - .24); this.chk.rotation.x = 1.2; if ((this.ct = (this.ct || 0) - dt) < 0) { this.ct = .2 + Math.random() * .4; g.at('chalk', { x: -.6, y: 1.6, z: BZ }, { v: .8, ref: 3 }); } }
  }
  fear(e, m) { return this.near(m) * .8; }
}

/* ------------------------------------------------ Maestro Tack. his head is a metronome and there's an eye on the end of it */
class Tack {
  third = [1];
  who = 'Maestro Tack'; voice = [80, 'whisper'];
  say = { look: 'You came in early.', air: 'That is not sheet music.', write: 'Rest means rest.', lean: 'Posture.', me: 'Eyes down. Count.', still: 'You are not in time.', gone: 'We are missing a voice.', floor: 'There is a mouse in the percussion.', ball: 'Wrong note.', talk: 'That was not your solo.', hush: 'Somebody is flat.' };
  tip = 'His light swings back and forth in time. Cheat between the beats, and use the rests.';
  constructor(g) { this.g = g; this.s0 = { rest: 0, bpm: 28, hold: -1 }; this.h = { p: 0, n: 0, t: 0 }; this.x = -.3; this.z = BZ + .95; this.ctl = { x: this.x, y: 0, z: this.z, yaw: 0, sp: 0 }; }
  get s() { return this.g.S.w.tack; }
  async build(step, a, b) {
    const g = this.g, p = this.b = g.cast({ h: 1.92, build: .05, arm: 1.1, head: .5, skin: '#c8b090', noface: 1, noears: 1, hair: { style: 'none' }, top: { type: 'suit', color: '#16141a' }, bottom: { type: 'trousers', color: '#16141a' }, tie: '#e8e0d0', shoes: '#0c0a0c', gloves: '#e8e4d8' }, { m: { rim: '#ffc880', rimK: .14 } }); p.b.head.scale.setScalar(.02); this.n = g.npc('tk', p, this.ctl); this.n.ex = [0]; await step(a);
    const cone = new T.CylinderGeometry(.075, .185, .44, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); cone.computeVertexNormals(); this.hd = loose(l => { const w = S.wood('#6a2e16', '#2c1008', .25), br = S.brass(); l.geo(w, cone, 0, .24, 0); l.box(w, 0, -.01, 0, .3, .04, .3, { bev: .012 }); l.lathe(br, 0, .45, 0, [[.05, 0], [.03, .03], [.012, .05], [.014, .07], [0, .085]], 12); for (const q of [-1, 1]) l.ball(br, q * .11, -.025, .11, .018, 8); l.quad(sign(140, 420, (c, w, h) => { c.fillStyle = '#e8d8a8'; c.fillRect(0, 0, w, h); ['Presto', 'Allegro', 'Andante', 'Adagio', 'Largo', 'Still'].forEach((t, i) => { c.fillStyle = '#4a2a14'; c.fillRect(8, 44 + i * 64, 22, 3); text(c, t, 38, 46 + i * 64, '600 27px Truculenta', '#4a2a14', 'left', 98); }); }), [-.045, .05, .134], [.045, .05, .134], [.03, .4, .068], [-.03, .4, .068], { fit: true }); }); this.hd.scale.setScalar(1.18); G.scene.add(this.hd); this.arm = new T.Group(); this.arm.add(loose(l => { const br = S.brass(); l.cyl(br, 0, -.02, 0, .0055, .5, 6); l.box(br, 0, .28, 0, .075, .085, .03, { bev: .012 }); })); this.eyeM = flat('#fff4d8', { emit: '#ffd890', emitK: 6, group: 6, vc: false, grime: 0 }); const e = new T.Mesh(new T.SphereGeometry(.036, 16, 12), this.eyeM), pu = new T.Mesh(new T.SphereGeometry(.014, 10, 8), flat('#120804', { vc: false, grime: 0 })); e.position.set(0, .322, .02); pu.position.set(0, .322, .053); this.arm.add(e, pu); this.hd.add(this.arm); this.arm.position.set(0, .04, .15);
    const ck = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); const d = c.createLinearGradient(36, 0, 92, 0); d.addColorStop(0, '#000'); d.addColorStop(.28, '#fff'); d.addColorStop(.72, '#fff'); d.addColorStop(1, '#000'); c.fillStyle = d; c.fillRect(36, 0, 56, h); }); const l = this.lt = new T.SpotLight('#ffd890', 0, 15, .62, .35, 1.1); l.map = ck; l.castShadow = false; G.scene.add(l, l.target); await step(b);
  }
  show(v) { this.b.g.visible = this.hd.visible = v; this.lt.intensity = 0; if (!v) torchFog.uTorchC.value.set(0, 0, 0); }
  reset() { Object.assign(this.s, { rest: 0, bpm: 30, hold: -1 }); this.h = { p: 0, n: 0, t: 0 }; }
  lure(i) { this.s.rest = 0; this.s.hold = i; this.h.t = 3; }
  ang(m) { const [x, z] = this.g.S.out[m.i] ? COR : m.fl & FL.floor ? [m.x, m.z] : [SEAT[m.i][0], SEAT[m.i][1] + .4]; return Math.atan2(x - this.x, z - this.z); }
  host(dt, live, pr) {
    const g = this.g, s = this.s, h = this.h; if (s.hold >= 0) { h.t -= dt; const m = g.mates[s.hold]; if (m) this.n.ex[0] = damp(this.n.ex[0], this.ang(m), 12, dt); if (h.t <= 0) s.hold = -1; } else if (s.rest) { h.t -= dt; this.n.ex[0] = damp(this.n.ex[0], 0, 8, dt); if (h.t <= 0) { s.rest = 0; h.n = 0; h.p = 0; s.bpm = Math.round(lerp(28, 58, clamp(pr * .8 + g.hard * .25 + (Math.random() - .5) * .4))); } } else { const o = Math.floor(h.p); h.p += dt * s.bpm / 60; this.n.ex[0] = Math.sin(h.p * Math.PI) * .62; if (Math.floor(h.p) !== o && ++h.n >= 5 + Math.floor(Math.random() * 3)) { s.rest = 1; h.t = lerp(3.4, 2.3, pr); } }
    if (s.rest) return; const a = this.n.ex[0]; for (const m of live) { h[m.i] = Math.max(0, h[m.i] || 0); if (m.fl & FL.under) continue; const lit = Math.abs(angDiff(a, this.ang(m))) < (m.fl & FL.floor ? .13 : .165), w = lit && (m.fl & FL.floor ? 'floor' : g.broke(m)); h[m.i] = w ? h[m.i] + dt : 0; if (w && h[m.i] > (m.bot ? .45 : .3)) { h[m.i] = -2; s.hold = m.i; h.t = 1.4; g.caught(m, w, this); break; } }
  }
  alert(m) { this.s.rest = 0; this.s.hold = m.i; this.h.t = 2.2; }
  near(m) { const s = this.s; if (s.rest || (s.hold >= 0 && this.g.S.out[s.hold])) return 0; if (s.hold === m.i) return 1; const d = angDiff(this.n.ex[0] || 0, this.ang(m)), v = this.v || 0; if (Math.abs(d) < .175) return 1; /* on its way round to you */ return d * v > 0 && (Math.abs(d) - .165) / Math.max(.05, Math.abs(v)) < .75 ? .7 : 0; }
  draw(dt, on) {
    if (!on) return; const g = this.g, s = this.s, a0 = this.a || 0, a = this.a = damp(a0, this.n.ex[0] || 0, 24, dt), b = this.b; this.v = damp(this.v || 0, (a - a0) / Math.max(dt, .001), 14, dt); b.anim = 'idle'; b.over = (q, k) => { k.arm(0, .1, .25, 1.6); k.arm(1, .1, .25, 1.6); }; b.pos(this.x, this.z, 0, 0); this.hd.position.set(this.x, 1.6, this.z + .02); this.hd.rotation.y = a * .35; this.arm.rotation.z = -a * 1.15; const k = this.lk1 = damp(this.lk1 ?? 1, s.rest ? 0 : 1, 9, dt); this.eyeM.emissiveIntensity = .3 + k * 6;
    const l = this.lt, y = 1.86; l.position.set(this.x + Math.sin(a) * .2, y, this.z + .2); l.target.position.set(this.x + Math.sin(a) * 6, .2, this.z + Math.cos(a) * 6); l.target.updateMatrixWorld(); l.intensity = 95 * k; const u = torchFog, d = this.dv ||= new T.Vector3(); u.uTorchP.value.copy(l.position); d.copy(l.target.position).sub(l.position).normalize(); u.uTorchD.value.copy(d); u.uTorchC.value.set(.1 * k, .08 * k, .05 * k); u.uTorchK.value.set(Math.cos(.17), Math.cos(.06), 0, 0);
    const side = a > .02 ? 1 : a < -.02 ? -1 : this.sd0 || 1; if (side !== this.sd0 && !s.rest && s.hold < 0) { this.sd0 = side; g.at('knock', { x: this.x, y: 1.9, z: this.z }, { v: .55, rate: side > 0 ? 1.9 : 1.5, ref: 4 }); } if (s.rest !== this.lr) { if (s.rest) g.at('latch', { x: this.x, y: 1.9, z: this.z }, { v: .7, rate: 1.2, ref: 4 }); this.lr = s.rest; }
  }
  fear(e, m) { return this.near(m) * .8; }
}
export const STAFF = { neck: Longstaff, pair: Pounds, unseen: Supply, tack: Tack };
