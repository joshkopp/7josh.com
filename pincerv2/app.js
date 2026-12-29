// The page: runs the chase, draws it, and reads out of the two drones' heads what they're thinking. It only ever looks, it never tells them anything.
import * as E from './engine.js';
import { likely } from './tell.js';
import { HABITS } from './habits.js';
import { TUNE } from './brain.js';
import { SET } from './guard.js';
import { Scene } from './scene.js?v=1';
import { View, Tail, Goal, Orbit, Shot, lens, step } from './view.js?v=1';
import { Ride, EYES, corners } from './ride.js?v=1';
import { Bubble } from './bubble.js?v=1';
import { Dome } from './dome.js?v=1';
import * as D from './show.js?v=1';
import * as U from './hud.js?v=1';
import * as I from './panel.js?v=1';
import { Likely, wayName } from './likely.js?v=1';
import { plot, chance, curve, GAIN, SOLO, MANY, WEAK } from './results.js?v=1';
import { Lessons, worth } from './red.js';
import { SKILL } from './skill.js';
import { Sound } from './sound.js';
import { Escape, REACH } from './escape.js?v=1';
const { DT, SPAN, DEG, WAYS, PAD, RING, clamp, dist, dot, len, sub, unit, toPad } = E, { INK, blend, craft } = D, $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), all = (s) => [...document.querySelectorAll(s)];

const opt = { red: 55, blue: 45, reds: 1, tell: true, team: true, slow: true, view: 'auto', sound: false };
function kept(k, o) { try { if (o) localStorage.setItem(k, JSON.stringify(o)); else return JSON.parse(localStorage.getItem(k)); } catch { return null; } } // in this browser
const NAME = ['A', 'B'], NEAR = 4.7, MEETS = 0.25, FLAT = Math.sqrt((E.DRONE.power * E.BODY.m * E.g) / 4 / E.BODY.kf), LATE = E.CAM.latency / 1000;
const stage = $('stage'), hud = $('hud'), g = hud.getContext('2d'), cams = [$('ca'), $('cb')], V = new View(), skin = new Bubble(INK.flat()), dome = new Dome(E.DRONE, 45), ideas = new Likely(), tails = [new Tail(), new Tail()], seat = new Tail(0.22), behind = new Goal(), orbit = new Orbit(), shot = new Shot(), dust = new D.Dust(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, chase = new Ride(calm); let scene;
let sim, twin, low = false, W = 0, H = 0, k0 = 1, wide = true, slots = [[0, 0, 9, 9], [0, 0, 9, 9]], free = [0, 0, 9, 9], rim = free, busy = [], soft = null;
let knew = 0, acc = 0, rate = 1, clock = 0, trails, prev, falls = [], lead = 0, got = null, plan = null, look = null, lookAt = 0, domeAt = 0, panelAt = 0, sure = 0, heading = [1, 0, 0], said = '', saidAt = -9, playing = true, eye = [], phase = 'look', turned = 0, readA = 0;
let C = V, who = 0, swap = 0, swapped = -9, began = 0, circled = null, flew = [0, 0, 0], moved = [0, 0, 0], noise = null, gaps = [], missed = null; // the camera, whose tail it's on, since when, and the last close call
const esc = new Escape(stage, hud, { go: () => flight(), stop: () => escape(false), usual: () => opt.tell && opt.team && opt.red === 55 && opt.blue === 45, size: () => size(), news: (m) => numbers(m) }), riding = () => (esc.on || opt.view !== 'chase' ? [] : [...chase.who].map((c) => 'ab'.indexOf(c))), lessons = new Lessons(kept('pincer-red')), tries = new Map(), knows = () => esc.on && opt.tell && opt.team, you = (watching, flying) => (esc.on ? flying : watching); // is somebody flying red by hand? riding(): who's in big, in the chase view. knows(): and do they go by what they know about people? you(): the words for it

function start(seed) {
  const me = esc.on, o = { seed: seed || Math.floor(Math.random() * 1e6), reds: me ? 1 : opt.reds, speed: opt.blue, red: opt.red, team: opt.team ? 'always' : false, person: me, people: me ? esc.memory.book : null }; sim = new E.Sim({ ...o, tell: opt.tell, skill: seed ? SKILL.w : () => { const w = lessons.next(() => E.gauss(Math.random)); tries.set(w, lessons.eps); return w; } }); twin = me ? null : new E.Sim({ ...o, tell: !opt.tell }); if (me) heading = esc.sit(sim); seat.L = null; sums(knows() ? [['Likeliest', '–', 'r'], ['A would be there after', '–', 'a'], ['B would be there after', '–', 'b'], ['On average over all ways', '–'], ['so A flies (x, y, up)', '–']] : [['Ways in A can shut', '–', 'a'], ['Ways in B can shut', '–', 'b'], [you('Still open', 'Still open to you'), '–', 'r'], [you('Its head start on average', 'Your head start on average'), '–'], ['so A pushes (x, y, up)', '–']]);
  prev = sim.balls.map(pose); trails = sim.balls.map(() => []); falls = []; got = plan = look = missed = circled = null; acc = sure = 0; said = ''; V.at = null; tails.forEach((t) => { t.L = null; }); shot.cut(); chase.snap(); chase.rigs.forEach((r) => { r.tail.L = null; }); gaps = [[], []]; began = clock; swapped = -9; eye = [0, 1].map(() => ({ fov: 60, lock: 0, n: -1, dets: [], seen: [] })); skin.a = ideas.a = 0; ideas.p.fill(0);
}

// ---------------- time ----------------
// one that made it: it's still a real drone flying its own landing, this only keeps an eye on it
class Home { constructor(b) { this.b = b; this.down = 0; this.home = true; } get p() { return this.b.p; } step(ds) { if (this.b.kind !== 'safe') this.down += ds; } crafts() { return this.b.kind === 'red' ? [] : [craft({ p: this.b.p, ...blend(pose(this.b), pose(this.b), 0) }, 2, sim.t, this.b.size)]; } strings() {} }
const pose = (b) => ({ p: b.p.slice(), q: b.drone.q.slice() });
const now = (i) => blend(prev[i], { p: sim.balls[i].p, q: sim.balls[i].drone.q }, acc / DT); // in between two steps of the physics
const flying = () => sim.balls.map((b, i) => [b, i]).filter(([b]) => b.kind === 'red');
// Is somebody about to get it, or to miss it by a hair? 0 to 1. That's the moment to slow down for
function tense() {
  let k = 0; for (const [r] of flying()) for (const b of sim.balls.slice(0, 2)) { const e = sub(r.p, b.p), w = sub(r.v, b.v), t = clamp(-dot(e, w) / (dot(w, w) || 1e-6), 0, 0.5), m = len(e.map((x, i) => x + w[i] * t)); k = Math.max(k, step(7, 4, m) * step(0.32, 0.12, t)); } return k;
}
function tick(dt) {
  clock += dt; if (esc.on) { esc.time(dt); if (esc.frozen) { rate = 1; acc = 0; return 0; } } const since = got ? clock - got.t : 9, to = since < 0.7 ? 0.3 : since < 1.6 ? 0.6 : since < 2.5 ? 1.6 : opt.slow && !esc.on ? 1 - 0.64 * tense() : 1; // whoever flies gets no slow motion. Neither would a real pilot
  rate += (to - rate) * (1 - Math.exp(-dt / (to < rate ? 0.06 : 0.17))); acc += dt * rate;
  for (let n = 0; acc >= DT && n < 12; n++) {
    prev = sim.balls.map(pose); const before = sim.over.length; if (esc.flying) esc.steer(DT); sim.step(); if (twin) twin.step(); acc -= DT;
    sim.balls.forEach((b, i) => { const t = trails[i]; if (b.kind === 'out' || (t.length && dist(t[t.length - 1], b.p) > 20)) t.length = 0; if (b.kind === 'out') return; t.push(b.p.slice()); if (t.length > 220) t.shift(); });
    for (const [r, j] of flying()) for (const i of [0, 1]) { const d = dist(r.p, sim.balls[i].p), h = (gaps[i][j] = gaps[i][j] || [99, 99]); if (h[1] < h[0] && h[1] <= d && h[1] < NEAR && h[1] > E.ENV.tag) missed = { t: clock, by: i, m: h[1] - E.ENV.tag }; h[0] = h[1]; h[1] = d; } // it got close and it's further off again
    if (sim.over.length > before) {
      const k = sim.over[sim.over.length - 1], b = sim.balls.find((x) => x.id === k.id), home = k.how === 'home', caught = k.how === 'caught'; got = { ...k, t: clock, p: b.p.slice(), v: b.v.slice(), best: caught && sim.took.length > 1 && sim.took.every((x) => x.s >= k.s) };
      falls.push(home ? new Home(b) : Object.assign(new D.Fall(b.p, b.v, b.drone.q, b.drone.w, caught ? sim.balls[k.by].p : null, Math.max(0, k.by), b.size, caught ? sim.balls[k.by].v : undefined), { j: sim.balls.indexOf(b) })); if (falls.length > 7) falls.shift(); plan = missed = null; for (const h of gaps) h.length = 0; began = clock + 1.6; if (noise && opt.sound && caught) noise.caught(); if (esc.on) esc.end(k); else if (tries.has(k.w)) { if (opt.tell && opt.team && opt.red === 55 && opt.blue === 45) { lessons.hear(tries.get(k.w), worth(k.how, k.from, k.nearest, k.s)); kept('pincer-red', lessons.keep); } tries.delete(k.w); }
    }
  }
  if (acc >= DT) acc = 0; for (const f of falls) f.step(dt * rate); falls = falls.filter((f) => (f.down < 9 || esc.on) && !(f.home && f.b.kind === 'red')); return dt * rate;
}

// ---------------- what they're thinking ----------------
// The one nearest to its red: where it believes the red is, and where it believes the two of them are. off: how wrong it is about its own position
function mind() {
  const near = (b) => { const t = b.brain.target; return t ? dist(b.brain.peek(t, sim.t).p, b.brain.nav.p) : 999; }, da = near(sim.balls[0]), db = near(sim.balls[1]); if (lead ? da < db - 3 : db < da - 3) lead = 1 - lead;
  const me = sim.balls[lead], br = me.brain, tr = br.target, T = br.tell, off = sub(br.nav.p, me.p); if (!tr) return { phase: 'look', br, off }; if (br.swarms.has(tr.key)) return { phase: 'lost', br, off, tr, p: sub(br.peek(tr, sim.t).p, off), sig: br.sigma(tr, sim.t) };
  const e = br.peek(tr, sim.t), team = br.pair(sim.t).map((q) => ({ p: sub(q.p, off), v: q.v })); return { phase: !T ? 'trap' : T.push && br.how === 'go' && sim.t - T.t < 0.1 ? 'tell' : knows() && br.how === 'wait' && br.guard.go > 1.6 ? 'trap' : 'gate', br, tr, T, off, p: sub(e.p, off), v: e.v, team };
}
const shift = (P, off) => [P[0] - off[0], P[1] - off[1], P[2] - off[2]];

// ---------------- their cameras ----------------
// What was where a moment ago, for pictures that arrive late
function past(t) {
  const h = sim.hist; if (h.length < 2) return null; let k = h.length - 1; while (k > 1 && h[k - 1].t >= t) k--; const a = h[k - 1], b = h[k], u = clamp((t - a.t) / (b.t - a.t || 1), 0, 1); return { at: (j) => blend({ p: a.p[j], q: a.q[j] }, { p: b.p[j], q: b.q[j] }, u), dir: (i) => unit(a.dir[i].map((x, c) => x + (b.dir[i][c] - x) * u)) };
}
// Was red number j still flying in a picture taken at s? You only see it getting caught a moment later
const upAt = (j, s) => sim.balls[j].kind === 'red' || falls.some((f) => f.j === j && !f.then(s));
// go through a tagger's newest picture: which of the things in it is really a red?
function sight(i) {
  const b = sim.balls[i], fr = b.brain.last, me = eye[i]; if (!fr || fr.n === me.n) return; me.n = fr.n; const at = b.shots.find((s) => s.n === fr.n), P = at && past(fr.t - DT); if (!P) return;
  const ax = E.camAxes(at.dir), tn = Math.tan((at.fov * DEG) / 2), half = fr.cam.px / 2, D = fr.dets.map((d) => ({ x: d.x * half, y: (d.y * half) / E.ASPECT, dir: [0, 1, 2].map((c) => at.dir[c] + ax.right[c] * d.x * tn + (ax.up[c] * d.y * tn) / E.ASPECT), wide: (d.px * tn) / half, it: false }));
  for (let j = 2; j < sim.balls.length; j++) { if (!upAt(j, fr.t - DT)) continue; const e = sub(P.at(j).p, at.pos), z = dot(e, at.dir); if (z < 0.2) continue; const x = (dot(e, ax.right) / z / tn) * half, y = (dot(e, ax.up) / z / tn) * half; let n = null, m = 9; for (const d of D) { const q = Math.hypot(d.x - x, d.y - y); if (q < m) { m = q; n = d; } } if (n) { n.it = true; n.j = j; n.off = [((n.x - x) / half) * tn, ((n.y - y) / half) * tn]; me.seen[j] = sim.t; } } me.dets = D; me.at = sim.t;
}
const has = (i, j) => sim.t - (eye[i].seen[j] ?? -9) < 0.11;
// Its picture, cropped around where it thinks its red is. whole: how much more of it to show, up to all of it at 1, or null for the small ones
function through(i, w, h, ds, whole) {
  const b = sim.balls[i], me = eye[i], br = b.brain, t = sim.t - DT + acc - LATE, P = past(t); let pos = now(i).p, dir = b.dir, fov = b.fov; if (P) { pos = P.at(i).p; dir = P.dir(i); const s = b.shots.findLast((x) => x.t <= t); if (s) fov = s.fov; } const cam = { p: pos, dir, fov };
  const { crowd, view } = br, tr = !crowd ? br.target : view && view.key !== null ? br.tracks.find((x) => x.key === view.key) : null, down = P && netted(), known = tr && !br.swarms.has(tr.key) && tr.conf; let on = false, want = Math.min(fov, 58); // with several reds up, it doesn't always look at the one it's after
  if (known || down) { const e = sub(down && (!known || got.by === i) ? (down.then(t) || P.at(down.j)).p : sub(br.peek(tr, t).p, sub(br.nav.p, b.p)), pos), d = len(e), ax = E.camAxes(dir), k = dot(e, dir) * Math.tan((fov * DEG) / 2); on = Math.abs(dot(e, ax.right)) < k && Math.abs(dot(e, ax.up)) * E.ASPECT < k; if (on) { want = clamp((2 * Math.atan(SPAN / (d * 0.17))) / DEG, 3.4, 46); me.to = unit(e); } }
  me.lock += ((on ? 1 : 0) - me.lock) * (1 - Math.exp(-ds / 0.12)); const more = whole || 0; want *= (fov / want) ** more;
  me.fov *= Math.exp(Math.log(want / me.fov) * (1 - Math.exp(-ds / (more ? 0.1 : 0.22)))); const ax = E.camAxes(dir), T = Math.tan((fov * DEG) / 2), z = me.to ? dot(me.to, dir) * T : 0;
  if (me.lock > 0.02 && z > 0.02) { const edge = whole === null ? 9 : Math.max(0, 1 - Math.tan((me.fov * DEG) / 2) / T), k = me.lock * (1 - more), [x, y] = [dot(me.to, ax.right) / z, (dot(me.to, ax.up) / z) * E.ASPECT].map((q) => clamp(q * k, -edge, edge)); dir = unit(dir.map((q, c) => q + (ax.right[c] * x + (ax.up[c] * y) / E.ASPECT) * T)); } // in big it can't slide off what the camera really sees
  return { L: lens(pos, dir, me.fov, w, h), P, fov: me.fov, cam };
}

const netted = () => (got && got.how === 'caught' && clock - got.t < 1.6 ? falls[falls.length - 1] : null); // the red that was caught just now
// the red one of them is after, as long as it knows about where that is
function after(i, R) { const b = sim.balls[i], br = b.brain, tr = br.target; if (!tr || br.swarms.has(tr.key)) return null; const p = sub(br.peek(tr, sim.t).p, sub(br.nav.p, b.p)); let it = null, m = Math.max(30, 0.25 * dist(p, b.p)); for (const r of R) { const d = dist(r.p, p); if (d < m) { m = d; it = r; } } return it; }

// ---------------- the picture ----------------
function draw(dt, ds, blind) { // blind: think it through without drawing it
  const n = sim.balls.map((b, i) => (b.kind === 'out' ? null : now(i))), [a, b] = n, R = flying().map(([x, i]) => ({ ...n[i], v: x.v, i })), M = mind(), hold = got && (esc.on || clock - got.t < (got.how === 'home' ? 4.5 : 1.6)); [0, 1].forEach(sight); if (M.p && M.team && /trap|gate|tell/.test(phase) && phase !== M.phase && (turned += dt) < 0.25) M.phase = phase; else { phase = M.phase; turned = 0; } let red = null, best = 1e9; for (const r of R) { const d = M.p ? dist(r.p, M.p) : dist(r.p, a.p); if (d < best) { best = d; red = r; } }
  for (const f of falls) if (!f.home) f.keep(sim.t - DT + acc); const last = falls[falls.length - 1], big = riding().length > 0, S = scene, t = sim.t, reading = M.phase === 'tell'; soft = !V.at || !soft ? free.slice() : soft.map((x, i) => x + (free[i] - x) * (1 - Math.exp(-dt / 0.22))); V.frame(W, H, soft);
  V.follow(a.p, b.p, hold && last ? last.p : red ? red.p : got ? got.p : [200, 130, 60], hold || !red ? [0, 0, 0] : red.v, dt, ds, hold ? 26 : wide ? 44 : 50, clock, hold ? [] : skin.a > 0.05 ? WAYS.map((_, j) => { const t = skin.tip(j); return skin.at.map((x, c) => x + (t[c] - x) * 0.9 * skin.a); }) : plan && red && readA > 0.3 ? Array.from({ length: 12 }, (_, m) => red.p.map((x, c) => x + (plan.X[(m * 36 + 34) * 3 + c] - plan.off[c] - x) * 0.6 * readA)) : []);
  const pics = blind && !big ? [] : [0, 1].map((i) => { const s = chase.panes.find((p) => p.i === i)?.s || slots[i]; return { i, s, ...through(i, s[2], s[3], ds, big ? chase.whole : null) }; });
  const then = sim.t - DT + acc - LATE, views = big ? chase.panes.map((p) => { const it = after(p.i, R), at = hold && last ? last.p : it && it.p, { P, cam } = pics[p.i], old = !P || !at ? null : hold && last ? (last.home ? null : (last.then(then) || P.at(last.j)).p) : P.at(it.i).p; return { ...chase.view(p, pics[p.i], n[p.i].p, sim.balls[p.i].v, at, old, at || PAD, dt, ds), it, cam }; }) : [];
  const from = big ? (shot.cut(), (C = views[0].L), 'ride') : camera(a, b, red, M, hold && last ? last : null, dt, ds), eyes = big ? views.map((v) => v.L.eye) : [C.eye], tailing = from === 'tail0' ? 0 : from === 'tail1' ? 1 : -1, mine = from === 'me', least = from === 'run' ? 22 : from === 'above' || from === 'goal' ? (wide ? 34 : 27) : wide ? 28 : 22;
  S.t = t; S.clear(); const late = falls.map((f) => (f.home ? null : f.then(then))).filter(Boolean); for (const f of late) S.aside(() => f.strings(S, V, 0)); D.pad(S, t); [[a, 0], [b, 1], ...R.map((r) => [r, 2])].forEach(([o, i]) => { if (from === 'above' || from === 'goal') D.below(S, o.p, INK[i]); }); if (!big) dust.draw(S, C, flew, calm ? 0 : 0.34); for (const v of views) if (!v.own) dust.draw(S, v.L, v.move.map((x) => x * Math.min(1, rate) * 0.016), calm ? 0 : 0.34);
  const track = (i, c, p) => { const T = trails[i], L = [p]; for (let k = T.length - 2; k >= 0; k -= 4) L.push(T[k]); D.trail(S, L, INK[c], eyes); }; track(0, 0, a.p); track(1, 1, b.p); for (const r of R) track(r.i, 2, r.p);
  // from far: every way out, and who shuts it
  if (M.p && red && !M.T && (lookAt -= dt) <= 0) { lookAt = 0.045; look = M.br.bubble(M.tr, t); } if ((domeAt -= dt) <= 0) { domeAt = 0.045; if (M.p && M.T && red) dome.look(M.br, t); else dome.now = null; } dome.move(a.p, b.p, M.phase === 'gate' && !!red && !hold, Math.min(dt, 0.05)); if (from !== 'run') dome.draw(S, red && red.p, eyes); if (!M.p || M.T) look = null; skin.move(look, red ? red.p : skin.at, !!(M.phase === 'trap' && look && !hold), Math.min(dt, 0.05)); S.skin = from === 'run' ? null : skin; if (skin.a > 0.03 && look && red && from !== 'run') D.ways(S, skin, red.p, look);
  { const P = knows() && M.phase === 'trap' && !hold && red && M.br.plan; ideas.move(P && t - P.t < 0.2 ? P : null, lead, dt); if (red) ideas.draw(S, red.p, C.eye); } // or, with a person flying, the ways they think you'll take
  // up close: a dozen futures, and the path each of them has picked
  const T = M.T; if (reading && !hold && (!plan || clock - plan.t > 0.09)) plan = { t: clock, at: T.t, X: T.X.slice(), Y: T.Y.slice(), Z: T.pal ? T.Z.slice() : null, off: M.off, by: lead, cover: Array.from(T.mine, (m, i) => (m >= T.theirs[i] ? [lead, m] : [1 - lead, T.theirs[i]])) }; readA += ((reading && !hold ? 1 : 0) - readA) * (1 - Math.exp(-dt / 0.12));
  if (plan && red && readA > 0.03 && clock - plan.t < 0.6) {
    const q = plan, from = Math.max(0, (t - q.at) / E.STEP), at = (A, o, k, st) => { const i = Math.floor(k), u = k - i, x = o + i * st, y = o + Math.min(35, i + 1) * st; return [0, 1, 2].map((c) => A[x + c] + (A[y + c] - A[x + c]) * u - q.off[c]); };
    q.cover.forEach(([who, c], m) => { const L = [red.p]; for (let k = Math.max(from, 1) + 1; k < 32; k += 2) L.push(at(q.X, m * 108, k, 3)); if (L.length > 2) D.fan(S, L, c > MEETS ? who : 2, readA); });
    [[q.Y, q.by], [q.Z, 1 - q.by]].forEach(([A, i]) => { if (!A) return; const L = [n[i].p]; for (let k = from + 1; k < 30; k += 1.5) L.push(at(A, 0, k, 6)); D.dashes(S, L, INK[i], readA); });
  }
  const down = falls.flatMap((f) => f.crafts()), crafts = [craft(a, 0, t), craft(b, 1, t), ...R.map((r) => craft(r, 2, t, sim.balls[r.i].size)), ...down];
  if (blind) return; for (const f of falls) f.strings(S, C, least); S.ready(); g.clearRect(0, 0, W, H);
  const film = (v, least = 0) => { const P = v.P, L = P ? sim.balls.flatMap((x, j) => (j === v.i || (x.kind === 'out' && !upAt(j, then)) ? [] : [craft(P.at(j), Math.min(j, 2), t, x.size)])).concat(late.flatMap((f) => f.crafts())) : crafts.filter((c, j) => j !== v.i); S.draw(v.L, v.s, { crafts: L, bare: true, k: 0.8, least }); }, k = wide ? 1 : 0.85;
  if (big) for (const v of views) { if (v.own) film(v, 7); else S.draw(v.L, v.s, { crafts: crafts.filter((c, j) => j !== v.i || dist(c.p, v.L.eye) > 0.8), least, k }); } else { S.draw(C, [0, 0, W, H], { crafts, least, k }); pics.forEach((v) => film(v)); }
  write({ a, b, R, M, red, hold, views, pics, least, tailing, mine }); if ((panelAt -= dt) <= 0) { panelAt = 0.066; panel(M, red); tally(red); } speak(M, dt);
}

// ---------------- where to watch it from ----------------
// It opens from high up, so you can see the two of them closing in. Then it dives in behind whoever is nearest and stays on its tail.
// When it's caught it goes once round, and on to the next one. Fly red yourself and it's you it stays behind
function camera(a, b, red, M, caught, dt, ds) {
  const d = red ? [dist(a.p, red.p), dist(b.p, red.p)] : [99, 99], chasing = opt.view === 'auto'; if (!red && !got) began = clock;
  if (red && !caught) { if (!/^tail/.test(shot.what)) who = d[0] < d[1] ? 0 : 1; swap = d[who] > 22 && d[1 - who] < d[who] * 0.55 ? swap + dt : 0; if (swap > 0.25 && clock - swapped > 2.5) { who = 1 - who; swapped = clock; swap = 0; } }
  if (caught && circled !== caught) { circled = caught; orbit.start(C.eye || V.eye, caught.p); }
  const goal = chasing && !calm && opt.tell && red && !caught && clock - began > 1.6 && toPad(red.p) < (shot.what === 'goal' ? 260 : 205), run = !goal && chasing && !calm && red && !caught && Math.min(...d) > (shot.what === 'run' ? 125 : 165), dive = clock - began > 2 || (clock - began > 1.2 && Math.min(...d) < 55), f = Math.max(W / 2 / Math.tan(0.628), H / 2 / Math.tan(0.663)), px = clamp(Math.min(W, H) * 0.17, 56, 108), P = [a, b].map((n, i) => tails[i].follow(n.p, sim.balls[i].v, red ? red.p : null, dt, ds, f, px, V.turn, V.tip)), round = caught ? orbit.follow(caught.p, dt, f * 1.15, wide ? 6.5 : 8) : null, net = red ? behind.follow(red.p, a.p, b.p, dt, f * 1.05, free, V.turn, V.tip) : ((behind.az = null), null);
  const from = esc.on ? (caught ? 'catch' : !red || esc.step === 'card' || (!calm && clock - began < 0.3) ? 'above' : 'me') : !chasing ? 'above' : caught ? 'catch' : goal ? 'goal' : run ? 'run' : red && dive ? 'tail' + who : 'above', N = from === 'goal' ? net : from === 'above' ? { eye: V.eye.slice(), F: V.F, roll: 0, f: V.f } : from === 'catch' ? round : from === 'run' ? seat.follow(red.p, red.v, PAD, dt, ds, f, px * 0.8, V.turn, V.tip) : from === 'me' ? seat.follow(red.p, red.v, red.p.map((x, i) => x + 40 * esc.ahead[i]), dt, ds, f * (W > H * 1.8 ? 0.78 : wide ? 1 : 0.86), px) : P[who], was = C.eye, rides = from === 'me' || from === 'run' ? red.v : from.startsWith('tail') ? sim.balls[who].v : null; if (esc.on && calm && shot.what !== from) shot.cut();
  if (rides && !calm) { const k = clamp((len(rides) - 15) / 40, 0, 1) * (esc.on ? 0.0014 : 0.0022), s = sim.t; N.F = unit(N.F.map((x, i) => x + k * (Math.sin(s * 71 + i * 2.1) + Math.sin(s * 113 + i * 4.7)))); } // props shake things a little
  C = shot.take(from, N, dt, from === 'above' ? 1.2 : from === 'catch' ? 0.35 : from === 'me' ? 1.15 : from === 'run' ? 0.9 : from === 'goal' ? 1.5 : shot.what === 'above' || shot.u < 1 ? 1.25 : 1.05, V, caught ? caught.p : red ? red.p : got ? got.p : [200, 130, 60]); if (ds > 1e-4 && was) { moved = C.eye.map((x, i) => clamp((x - was[i]) / ds, -60, 60)); flew = moved.map((x) => x * Math.min(1, rate) * 0.016); } return from;
}

// ---------------- names and numbers over the picture ----------------
function write({ a, b, R, M, red, hold, views, pics, least, tailing, mine }) {
  if (views.length) { for (const v of views) { if (v.own) goggles(v, corners(v.L.eye, v.cam.dir, v.cam.fov, 50).map((p) => v.L.see(p)), v.sides); else onTail(v, [a, b], R, hold); } return; }
  const see = (p) => C.see(p), rad = (s) => (Math.max(least, s[2] * SPAN) / 2) * 1.05, close = tailing >= 0, out = (s) => !s || s[0] < 8 || s[0] > W - 8 || s[1] < free[1] - 12 || s[1] > H - 8 || slots.some((q) => s[0] > q[0] && s[0] < q[0] + q[2] && s[1] > q[1] && s[1] < q[1] + q[3]); // out: outside the picture, or behind one of the camera views
  const goal = (clear, taken) => { const s = see([PAD[0], PAD[1], 12]), say = red ? `${Math.round(Math.max(0, toPad(red.p) - RING))} m` : ''; if (hold || !red) return; if (s && !out(s)) U.goal(g, s, say); else { const q = sub(PAD, C.eye); U.edge(g, rim, [dot(q, C.R), dot(q, C.U) + Math.min(0, dot(q, C.F))], U.BONE, 'H', say, 1.1, clear, taken); } };
  if (esc.on) {
    const grip = esc.thumb || (esc.touch && !esc.used && { x0: W * 0.3, y0: H - (H > W ? 150 : 110), x: 0, y: 0 }), clear = grip && esc.touch ? [...busy, [grip.x0 - REACH, grip.y0 - REACH, 2 * REACH, 2 * REACH + (esc.thumb ? 0 : 26)]] : busy; // where the thumb is, or could go
    const s = red && see(red.p); if (mine && s) { const w = Math.max(24, rad(s) * 1.35), d = s[0] + w + 74 > W ? -1 : 1; U.lock(g, s, w, [has(0, red.i), has(1, red.i)], ''); [`${Math.round(len(red.v))} m/s`, `${Math.round(red.p[2])} m up`].forEach((t, k) => U.text(g, t, s[0] + d * (w + 9), s[1] + (k ? 13 : -4), 13, U.BONE, d > 0 ? 'left' : 'right')); } else if (s) U.text(g, 'you', s[0], s[1] - rad(s) - 12, 15, U.BONE, 'center', true);
    const taken = []; if (mine) goal(clear, taken); [[a, 0], [b, 1]].sort((p, q) => (red ? dist(p[0].p, red.p) - dist(q[0].p, red.p) : 0)).forEach(([n, i]) => {
      const at = see(n.p), e = red && sub(red.p, n.p), d = e && len(e); if (!mine || !out(at)) { if (at) U.tag(g, at, rad(at), i, mine ? [`${Math.round(d)} m`] : []); return; } // it's somewhere you're not looking. The bottom of the picture means behind you
      const q = sub(n.p, C.eye), t = d / Math.max(1, dot(sub(sim.balls[i].v, red.v), e) / d); U.edge(g, rim, [dot(q, C.R), dot(q, C.U) + Math.min(0, dot(q, C.F))], U.HUE[i], NAME[i], `${Math.round(d)} m`, 1 + 0.6 * step(1.8, 0.5, t), clear, taken);
    });
    if (got && got.how === 'caught' && clock - got.t < 1.5) { const s = see(falls[falls.length - 1].p), t = clock - got.t; if (s) U.ring(g, s, 16 + 74 * (1 - Math.exp(-t / 0.28)), U.HUE[got.by], (1 - step(0.35, 1.3, t)) * 0.95); }
    if (esc.flying && grip) U.stick(g, grip, REACH, esc.thumb ? undefined : 'drag anywhere to steer');
  } else {
    if (!close && shot.what !== 'goal') goal([], []);
    for (const r of R) {
      const s = see(r.p), it = red && r.i === red.i; if (hold) continue; if (close && it && out(s)) { const e = sub(r.p, C.eye); U.edge(g, free, [dot(e, C.R), dot(e, C.U)], U.HUE[2], '', `${Math.round(dist(r.p, close && tailing ? b.p : a.p))} m`); continue; } if (!s) continue; const on = [has(0, r.i), has(1, r.i)], w = Math.max(24, rad(s) * 1.5); if (!(on[0] || on[1] || (it && M.phase !== 'lost' && M.phase !== 'look'))) continue;
      if (it) { const near = [a, b].map((n) => see(n.p)).filter((q) => q && Math.abs(q[0] - s[0]) < 190 && Math.abs(q[1] - s[1]) < 150); if (near.length) low = near.reduce((t, q) => t + s[1] - q[1], 0) > 0; if (close) low = s[1] - w * 1.5 - 46 < free[1]; }
      if (close && it) { const me = tailing ? b : a, e = sub(r.p, me.p), d = len(e), c = dot(sub(sim.balls[tailing].v, r.v), e) / (d || 1); U.aim(g, s, w * (1 + 0.5 * step(20, 60, d)), on, d, c, low); } else U.lock(g, s, w, on, it && shot.what === 'goal' ? `${Math.round(Math.max(0, toPad(r.p) - RING))} m to go` : wide && it ? `${Math.round(len(r.v))} m/s, ${Math.round(r.p[2])} m up` : '', low);
    }
    if (M.phase === 'lost' && !hold && red) { const s = see(M.p); if (s) { const w = clamp(M.sig * s[2], 26, 150); U.lostAt(g, s, w); if (wide) U.text(g, 'could be here', s[0], s[1] - w - 9, 12, U.BONE, 'center'); } }
    [a, b].forEach((n, i) => {
      const s = see(n.p), v = sim.balls[i].v, e = s && see(n.p.map((x, k) => x + v[k] * 0.42)); if (close && i !== tailing && out(s)) { const q = sub(n.p, C.eye); U.edge(g, free, [dot(q, C.R), dot(q, C.U)], U.HUE[i], NAME[i], `${Math.round(dist(a.p, b.p))} m`); return; } if (!s) return;
      if (e && i !== tailing) { g.lineCap = 'round'; g.strokeStyle = U.HUE[i]; g.lineWidth = 2; const l = Math.hypot(e[0] - s[0], e[1] - s[1]), r = rad(s) * 1.1; if (l > r + 12) { g.beginPath(); g.moveTo(s[0] + ((e[0] - s[0]) / l) * r, s[1] + ((e[1] - s[1]) / l) * r); g.lineTo(e[0], e[1]); g.stroke(); U.arrow(g, s, e, U.HUE[i]); } }
      U.tag(g, s, rad(s), i, wide || i === tailing ? [`${Math.round(len(v))} m/s`, `${Math.round(n.p[2])} m up`] : []);
    });
    if (got && got.how === 'caught' && clock - got.t < 1.5 && !close) { const s = see(falls.length ? falls[falls.length - 1].p : got.p), t = clock - got.t; if (s) U.ring(g, s, 16 + 74 * (1 - Math.exp(-t / 0.28)), U.HUE[got.by], (1 - step(0.35, 1.3, t)) * 0.95); }
  }
  pics.forEach((v) => goggles(v));
}
// does it have a red in its pictures right now, or the other one, or is it only going by memory?
const word = (i) => ({ i, you: esc.on, got: netted() ? (got.by === i ? 1 : 2) : 0, has: flying().some(([, j]) => has(i, j)), told: flying().some(([, j]) => has(1 - i, j)), busy: !!sim.balls[i].brain.target });
// through its camera. In big, edge: the corners of everything it sees, sides: how far left and right that goes
function goggles(v, edge, sides) { const b = sim.balls[v.i], me = eye[v.i]; U.goggles(g, v.L, v.s[0], v.s[1], { ...word(v.i), big: !!edge, edge, sides, zoom: E.CAM.fov / me.fov, speed: len(b.v), height: b.p[2], dets: sim.t - (me.at ?? -9) < 0.12 ? me.dets.filter((d) => !d.it || upAt(d.j, sim.t - DT + acc - LATE)).map((d) => ({ ...d, p: d.it && v.P ? v.P.at(d.j).p : null })) : [], motors: b.drone.motors.map((m) => m / FLAT) }); }
// from behind it. The four corners show what its camera is looking at, if there's room for them
function onTail({ i, L, s: [x0, y0, w, h], box, it }, n, R, hold) {
  const me = n[i], mate = n[1 - i], ball = sim.balls[i], B = [box[0] + x0, box[1] + y0, box[2], box[3]], see = (p) => { const s = L.see(p); return s && [s[0] + x0, s[1] + y0, s[2], s[3]]; }, rad = (s) => (Math.max(22, s[2] * SPAN) / 2) * 1.05, taken = [];
  const out = (s) => !s || s[0] < x0 + 10 || s[0] > x0 + w - 10 || s[1] < B[1] - 12 || s[1] > B[1] + B[3] + 24, point = (p, hue, name) => { const e = sub(p, L.eye); U.edge(g, B, [dot(e, L.R), dot(e, L.U)], hue, name, `${Math.round(dist(p, me.p))} m`, 1, [], taken); };
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); const P = corners(me.p, ball.dir, ball.fov, it ? dist(it.p, me.p) : 60).map(see), red = it && see(it.p), fits = P.every(Boolean) ? Math.min(...P.map(([x, y]) => Math.min(x - x0, x0 + w - x, y - B[1], y0 + h - y)), red ? red[1] - Math.max(P[0][1], P[1][1]) - Math.max(21, rad(red) * 1.5) - 46 : 99) : 0; if (!hold && fits > 0) { g.globalAlpha = Math.min(1, fits / 30); U.finder(g, P, U.HUE[i]); g.globalAlpha = 1; }
  if (!hold) for (const r of R) {
    const s = see(r.p), its = it && it.i === r.i, on = [has(0, r.i), has(1, r.i)]; if (out(s)) { if (its) point(r.p, U.HUE[2], ''); continue; } const k = Math.max(21, rad(s) * 1.5);
    if (its) { const e = sub(r.p, me.p), d = len(e), low = s[1] - k - 46 < B[1]; if (B[3] < 200) U.lock(g, s, k, on, `${Math.round(d)} m`, low); else U.aim(g, s, k, on, d, dot(sub(ball.v, r.v), e) / (d || 1), low); } else if (on[0] || on[1]) U.lock(g, s, k, on, '');
  }
  { const s = see(mate.p); if (out(s)) point(mate.p, U.HUE[1 - i], NAME[1 - i]); else U.tag(g, s, rad(s), 1 - i, []); } { const s = see(me.p); if (s && !out(s)) U.tag(g, s, rad(s), i, [`${Math.round(len(ball.v))} m/s`, `${Math.round(me.p[2])} m up`]); }
  U.head(g, B[0], B[1] + 6, 13, word(i)); g.restore();
}
const put = (el, s) => { if (el.textContent !== s) el.textContent = s; };
function speak(M, dt) {
  const since = got ? clock - got.t : 9, open = look ? look.open : 0, gaps2 = dome.now ? dome.now.left : 0; if (M.phase === 'tell') sure += (chance(M.T.hope, esc.on) - sure) * (1 - Math.exp(-dt / 0.2)); let s;
  const r = flying()[0]?.[0], away = r ? toPad(r.p) : 0, by = r && sim.balls.slice(0, 2).every((q) => toPad(q.p) > away + 10); // by: is it past both of them?
  if (esc.on) s = got ? (got.how === 'home' ? 'You made it' : got.how === 'flat' ? 'Your battery’s empty' : `${NAME[got.by]} got you`) : esc.step === 'card' ? '\u00a0' : esc.step === 'ready' ? 'Get ready' : missed && clock - missed.t < 1 ? `${NAME[missed.by]} missed you by ${missed.m.toFixed(1)} m` : sim.t < 1.2 ? 'Go! Land on the light' : by ? 'You’re past them, go!' : r && r.drone.left < 0.2 ? 'Battery’s nearly empty' : M.phase === 'look' ? 'They haven’t seen you yet' : M.phase === 'lost' ? 'They lost you, go' : M.phase === 'tell' ? (sure > 0.5 ? 'You have nowhere left to go' : 'They’re coming for you') : M.phase === 'gate' ? (gaps2 ? `${ways(gaps2)} in still open` : 'Every way in is shut') : !opt.team ? 'Each on its own' : knows() ? (ideas.chance > 0.14 ? `They expect you to ${wayName(ideas.best)}` : 'They can’t tell where you’re going') : open ? `They’re shutting your ways in, ${open} left` : 'Every way in is shut';
  else if (missed && clock - missed.t < 1.2) s = `${NAME[missed.by]} ${missed.m < 0.1 ? 'only just missed' : `missed by ${missed.m.toFixed(1)} m`}`; else if (got && since < (got.how === 'home' ? 4.5 : 2)) s = got.how === 'home' ? `It got through in ${got.s.toFixed(1)} s` : got.how === 'flat' ? 'Its battery ran out' : `${NAME[got.by]} got it in ${got.s.toFixed(1)} s${got.best ? ', the fastest yet' : ''}`; else if (!r) s = 'Waiting for the next one'; else if (by) s = 'It’s past both of them'; else if (M.phase === 'look') s = 'Red wants to land'; else if (M.phase === 'lost') s = 'Lost it, minding the landing spot';
  else if (M.phase === 'tell') s = sure > 0.5 ? 'It has nowhere left to go' : 'Going for it'; else if (M.phase === 'gate') s = gaps2 ? `${ways(gaps2)} in still open` : 'Every way in is shut'; else s = !opt.team ? 'Each on its own' : open ? `Shutting its ways in, ${open} left` : 'Every way in is shut';
  if (s !== said && (clock - saidAt > 0.45 || esc.frozen || since < 0.1 || (missed && clock - missed.t < 0.1))) { said = s; saidAt = clock; $('say').textContent = s; $('say').classList.toggle('got', since < 2); }
}
function tally(red) { keys(red); // how long this one has been trying, and how it went for the ones before
  const since = got ? clock - got.t : 9, n = sim.took.length, home = sim.over.filter((x) => x.how === 'home').length, b = esc.best;
  if (esc.on) { put($('time'), got ? (got.how === 'home' ? `${got.s.toFixed(1)} s` : `${Math.round(Math.max(1, got.nearest - RING))} m short`) : red ? `${Math.round(Math.max(0, toPad(red.p) - RING))} m to go` : ''); const left = red ? sim.balls[red.i].drone.left : got ? got.left : 1; put($('count'), esc.step === 'fly' ? `battery ${Math.round(100 * left)}%` : b.home != null ? `landed ${b.won} of ${b.n}` : b.near != null ? `closest ${Math.round(b.near)} m` : 'not landed yet'); $('count').classList.toggle('low', esc.step === 'fly' && left < 0.25); return; }
  $('count').classList.remove('low'); put($('time'), `${(since < 1.6 ? got.s : red ? sim.t - sim.balls[red.i].upAt : 0).toFixed(1)} s`); put($('count'), n + home ? `${n} caught, ${home} landed` : 'none caught yet');
}

// The four numbers that tell the story: how far red still has to go, how many ways in are open, how soon it could be in, and who is nearest to it
function keys(red) {
  const d = dome.now, live = red && !(got && esc.on), far = live ? [0, 1].map((i) => Math.min(...flying().map(([r]) => dist(r.p, sim.balls[i].p)))) : null, who = far && far[1] < far[0] ? 1 : 0;
  put($('k0'), live ? `${Math.round(Math.max(0, toPad(red.p) - RING))} m` : '–'); put($('k1'), live && d ? `${d.left} of ${d.n}` : live && look ? `${look.open} of ${WAYS.length}` : '–'); put($('k2'), live && d && d.go < 6 ? `${d.go.toFixed(1)} s` : '–'); put($('k3'), far ? `${NAME[who]} ${far[who] < 10 ? far[who].toFixed(1) : Math.round(far[who])} m` : '–');
  put($('l0k'), you('Red to the ring', 'You to the ring')); put($('l2k'), you('Red could be in after', 'You could be in after')); put($('l3k'), you('Nearest to red', 'Nearest to you')); put($('v0'), far ? far.map((x, i) => `${NAME[i]} ${Math.round(x)} m`).join('  ') : '');
}

// ---------------- the instruments ----------------
const rows = all('#sums div').map((d) => [d, d.querySelector('span'), d.querySelector('b')]), sums = (L) => rows.forEach(([d, a, b], i) => { const r = L[i]; if (!r) return; put(a, r[0]); put(b, r[1]); if (d.className !== (r[2] || '')) d.className = r[2] || ''; }), three = (v) => v.map((x) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(1)).join(', ');
const ways = (n) => `${n} ${n === 1 ? 'way' : 'ways'}`;
function panel(M, red) {
  const far = [0, 1].map((i) => (red ? Math.min(...flying().map(([r]) => dist(r.p, sim.balls[i].p))) : null)); I.track($('track'), { d: far, phase: M.phase, read: opt.tell ? 28 : 43, words: you(['Shut its ways in', opt.tell ? 'Go for it' : 'Chase it'], ['Shut you out', opt.tell ? 'Go for you' : 'Chase you']) });
  const live = /trap|gate|tell/.test(M.phase); $('math').classList.toggle('asleep', !live); if (live && len(M.v) > 1) { const v = unit(M.v); heading = unit(heading.map((x, i) => x + (v[i] - x) * 0.35 + 1e-6)); }
  const from = live ? [0, 1].map((i) => { const q = M.team[lead === i ? 0 : 1]; return q ? sub(q.p, M.p) : null; }) : [null, null]; let read = null;
  if (M.phase === 'tell') {
    const { tr, T, br } = M, A = tr.mind?.A, S = E.SIZE; let b = 0; if (A) for (let j = 1; j < tr.mind.n; j++) if (A[j * S + 21] > A[b * S + 21]) b = j; const F = br.leanOf(tr.v, tr.a, tr), push = Math.min(len(F), 0.92 * E.DRONE.power * tr.k * E.g), drag = br.leanOf(tr.v, [0, 0, 0], tr), pull = tr.up.map((u, i) => u * push - drag[i]), sp = Math.max(3, len(tr.v)), al = dot(pull, tr.v) / sp / sp, bends = len(pull.map((x, i) => x - tr.v[i] * al)) / sp / DEG;
    const cover = Array.from(T.mine, (m, i) => (m >= T.theirs[i] ? [lead, m] : [1 - lead, T.theirs[i]])), at = (m, k) => T.X.subarray((m * 36 + k) * 3, (m * 36 + k) * 3 + 3); read = { ways: A && likely(br.world, sim.t, tr.p, tr.v, A[b * S + 20]), lean: unit(pull), g: push / E.g, futures: cover.map(([by, c], m) => ({ by, cover: c, dir: unit([0, 1, 2].map((k) => at(m, 35)[k] - at(m, 30)[k])) })) }; panel.read = read;
    const mine = [0, 1].map((i) => cover.filter(([w, c]) => w === i && c > MEETS).length); put($('what'), you('Which way will it dodge?', 'Which way will you dodge?')); put($('how1'), you('A glow is where its habits say it goes, a mark is one of 12 futures.', 'A mark is one of 12 futures your motors still allow. Blue and green ones are taken.')); sums([[you('It’s leaning', 'You’re leaning'), `${Math.round(Math.acos(clamp(tr.up[2], -1, 1)) / DEG)}°`], [you('so it’s turning', 'so you’re turning'), `${Math.round(bends)}° a second`, 'r'], ['Futures A can meet', `${mine[0]} of 12`, 'a'], ['Futures B can meet', `${mine[1]} of 12`, 'b'], ['A catch in the next second', `${Math.round(sure * 100)}%`]]);
  } else if (M.phase === 'gate' && dome.now) {
    const d = dome.now; put($('what'), you('Can it still get in?', 'Can you still get in?')); put($('how1'), you('49 spots around the light. How soon could red be at each, and who’d be there first?', '49 spots around the light. How soon could you be at each, and who’d be there first?'));
    sums([[you('Spots it could still reach', 'Spots you could still reach'), `${d.n} of 49`, 'r'], ['A or B shuts', String(d.n - d.left)], ['Still open', String(d.left), d.left ? 'r' : ''], [you('It could be in after', 'You could be in after'), d.go < 6 ? `${d.go.toFixed(1)} s` : '–'], [`${NAME[lead]} pushes (x, y, up)`, `${three(sim.balls[lead].cmd.acc.map((x) => x / E.g))} g`]]);
  } else if (M.phase === 'trap' && knows() && M.br.plan) {
    const P = M.br.plan, j = ideas.best, i = P.id.indexOf(j), t = [P.mine[i], P.theirs[i]], q = P.head || [0, 0, 0], n = M.br.book.n, soon = (x) => (x < 4 ? `${x.toFixed(1)} s` : 'not in time'); panel.read = { ways: Array.from(P.id, (id, k) => ({ dir: ideas.dir(id), chance: P.w[k] })) };
    put($('what'), 'Where are you going?'); put($('how1'), n ? `A glow is a way they think you’ll take, from ${n.toLocaleString('en-US')} real ${n === 1 ? 'flight' : 'flights'}${esc.memory.mine.length ? ' and what you did before' : ''}.` : esc.memory.mine.length ? 'A glow is a way they think you’ll take, from what you did before.' : 'A glow is a way they think you’ll take. They haven’t met anybody yet, so that’s only common sense.');
    if (i >= 0) sums([[`Likeliest: ${wayName(j)}`, `${Math.round(P.P[j] * 100)}%`, 'r'], ['A would be there after', soon(t[lead]), 'a'], ['B would be there after', soon(t[1 - lead]), 'b'], ['On average over all ways', `${P.secs.toFixed(1)} s`], [`so ${NAME[lead]} flies (x, y, up)`, `${three(q.map((x) => x * opt.blue))}`]]);
  } else if (M.phase === 'trap' && look) {
    const c = [0, 1].map((i) => look.who.filter((w) => w === i).length), q = sim.balls[lead].cmd.acc; put($('what'), you('Which ways in are still open?', 'Which ways in are still open to you?')); put($('how1'), you('Head start = our flight time − its flight time, for 44 ways to the landing spot.', 'Head start = their flight time − yours, for 44 ways to the landing spot.')); sums([['Ways in A can shut', ways(c[0]), 'a'], ['Ways in B can shut', ways(c[1]), 'b'], [you('Still open', 'Still open to you'), ways(look.open), 'r'], [you('Its head start on average', 'Your head start on average'), `${(look.mean < 0 ? '−' : '+') + Math.abs(look.mean).toFixed(2)} s`], [`so ${NAME[lead]} pushes (x, y, up)`, `${three(q.map((x) => x / E.g))} g`]]);
  } else if (esc.on && got) { put($('what'), got.how === 'home' ? 'You got past them' : got.how === 'flat' ? 'Your battery ran out' : 'They got you'); put($('how1'), got.how === 'home' ? 'Inside the ring the autopilot brakes and lands by itself.' : got.how === 'flat' ? 'Red carries 83 kJ. Flat out that’s gone in 27 seconds.' : 'Whoever gets within 3 m of you fires a net.'); }
  else if (!live) { const gone = M.phase === 'lost' && red; put($('what'), gone ? you('Where did it go?', 'Where did you go?') : you('Where’s the next one?', 'Where are you?')); put($('how1'), gone ? you('It keeps flying in their heads until a camera has it again.', 'You keep flying in their heads until a camera has you again.') : you('Both cameras sweep the sky. Whoever sees it first tells the other.', 'Both cameras sweep the sky. Whoever sees you first tells the other.')); }
  { const off = [0, 1].map((i) => len(sub(sim.balls[i].brain.nav.p, sim.balls[i].p))), fr = sim.balls[lead].brain.last; put($('v2'), M.tr ? `±${M.br.sigma(M.tr, sim.t).toFixed(1)} m` : ''); $('kr').textContent = M.tr ? `to ±${M.br.sigma(M.tr, sim.t).toFixed(1)} m` : 'no idea'; $('ka').textContent = `off by ${Math.round(off[0] * 100)} cm`; $('kb').textContent = `off by ${Math.round(off[1] * 100)} cm`; if (fr) $('kp').textContent = `${Math.round((sim.t - fr.t) * 1000)} ms old`; }
  if (knows() && clock > knew + 0.4 && $('you').offsetParent) { knew = clock; const m = esc.memory, x = esc.flying ? m.live(sim.balls[0].brain.notes.rows) : null; put($('y0'), m.all ? (m.all.n || 'none yet').toLocaleString('en-US') : '–'); put($('y1'), m.on ? String(m.mine.length || 'none yet') : 'turned off'); if (x) put($('y2'), `${x.toFixed(1)} × chance`); else if (sim.t < 1) put($('y2'), '–'); }
  if (red && M.phase === 'gate') { const [a, b] = [0, 1].map((i) => sub(sim.balls[i].p, PAD)); I.above($('dial'), { doors: dome.doors, red: sub(M.p, PAD), A: a, B: b, a: Math.max(0.25, dome.on) }); } else I.dial($('dial'), { v: heading, trap: skin, a: skin.a, read: panel.read, b: Math.max(readA, ideas.a), from });
  if (!twin) return; const N = [opt.tell ? sim : twin, opt.tell ? twin : sim]; I.race($('race'), { t: sim.t, rows: N.map((s) => s.over) }); N.forEach((s, i) => { const n = s.took.length, h = s.over.filter((x) => x.how === 'home').length; put($('r' + i), `${n} caught`); put($('e' + i), `${h} through`); }); put($('v3'), N.map((s, i) => `V${2 - i} ${s.took.length}`).join('  ')); put($('l0'), `Red has practised ${(SKILL.flights + lessons.n).toLocaleString('en-US')} flights${lessons.n ? `, ${lessons.n.toLocaleString('en-US')} of them here` : ''}.`);
}

// ---------------- sound ----------------
const hush = () => { if (noise) noise.on(opt.sound && playing && seen.size > 0 && !document.hidden); };
function sound(on) { opt.sound = on; try { if (on && !noise) noise = new Sound(new (window.AudioContext || window.webkitAudioContext)()); if (on) noise.A.resume(); } catch (e) { console.error(e); } hush(); }
function ears() { // from where the camera is. Loudest matter first: the one it rides with, the other one, and the nearest red
  const big = riding(), me = big.length === 1 ? big[0] : who, at = big.length ? { eye: sim.balls[me].p, R: E.camAxes(sim.balls[me].dir).right } : C, near = flying().map(([b]) => b).sort((a, b) => dist(a.p, at.eye) - dist(b.p, at.eye))[0], voice = (b) => b && { p: b.p, v: b.v, motors: b.drone.motors, on: b.kind !== 'out' };
  if (esc.on) { const [x, y] = sim.balls.slice(0, 2).sort((a, b) => dist(a.p, C.eye) - dist(b.p, C.eye)); return { list: [near, x, y].map(voice), at: C, move: moved, rate: clamp(rate, 0.1, 1.3) }; } // your own motors, and theirs coming closer
  return { list: [sim.balls[me], sim.balls[1 - me], near].map(voice), at, move: big.length ? sim.balls[me].v : moved, rate: clamp(rate, 0.1, 1.3) };
}

// ---------------- fly red yourself ----------------
let changed = false;
function flight() { esc.leave(); start(); esc.ready(calm ? 0.8 : 1.6); play(true); }
function escape(on) { if (on === esc.on) return; esc.turn(on); view(opt.view); start(); size(); play(true); if (!test) history.replaceState(null, '', on ? '?escape' : location.pathname); }
$('fly').onclick = () => escape(!esc.on); $('now').onclick = () => escape(true);
$('set').addEventListener('close', () => { if (!esc.on) return; $('open').blur(); if (changed && esc.step !== 'card') flight(); else { if (changed) start(); play(true); } changed = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden && esc.flying) play(false); });

// ---------------- buttons ----------------
const ICON = { stop: 'M8 5v14M16 5v14', go: 'M7 4.5v15l12-7.5z' };
function play(on) { playing = on; $('play').setAttribute('aria-label', on ? 'Pause' : 'Play'); $('play').querySelector('path').setAttribute('d', on ? ICON.stop : ICON.go); if (on) wake(); hush(); }
// v: 'auto', where it finds the best spot by itself, 'above', or 'chase', so in big what they see. who: 'a', 'b', or 'ab' for both of them
function view(v, who) {
  const was = riding().length > 0, from = C.eye && playing && !calm ? { eye: C.eye.slice(), F: C.F.slice(), roll: 0, f: C.f } : null; opt.view = v; if (who) chase.set({ who }); const big = riding(); if (big.length) chase.start(from); else if (was) shot.begin(from);
  stage.classList.toggle('ride', big.length > 0); stage.classList.toggle('both', big.length > 1); for (const r of all('[name=view],[name=who]')) r.checked = r.value === (r.name === 'who' ? chase.who : v); if (scene) size(); reach(); still();
}
const still = () => { if (!playing && scene) { chase.snap(); draw(0.001, 0); } }; // it's paused, so nobody else draws the picture again
function reach() { $('back').value = Math.round(100 * chase.z); const m = chase.back; $('back').setAttribute('aria-valuetext', ($('backo').textContent = !chase.inside ? `${m < 9.5 ? m.toFixed(1) : Math.round(m)} m behind` : chase.z < 0.03 ? 'close up' : riding().length > 1 ? 'their cameras' : 'its camera')); }
const speeds = () => { for (const k of ['red', 'blue']) $(k + 'o').textContent = `${opt[k]} m/s, ${Math.round(opt[k] * 2.237)} mph`; };
$('play').onclick = () => { play(!playing); if (esc.flying) $('play').blur(); }; // or Space would press it again instead of braking
$('open').onclick = () => { if (esc.on) { esc.let(); play(false); } $('set').showModal(); }; $('shut').onclick = () => $('set').close(); $('set').onclick = (e) => { if (e.target === $('set')) $('set').close(); }; cams.forEach((b, i) => (b.onclick = () => esc.on || view('chase', 'ab'[i]))); $('again').onclick = () => { changed = esc.on; $('set').close(); if (!esc.on) { start(); play(true); } };
all('#set input').forEach((el) => { const k = el.name || el.id, drag = el.type === 'range', set = () => { if (k === 'sound') return sound(!!el.value); if (k === 'learn') return esc.memory.turn(!!el.value); if (k === 'page') return page(!!el.value); opt[k] = drag || k === 'reds' ? +el.value : !!el.value; if (drag) speeds(); }, go = () => { if (/^(slow|sound|learn|page)$/.test(k)) return; if (esc.on) { changed = true; return; } start(); play(true); }; el.oninput = () => { set(); if (!drag) go(); }; if (drag) el.onchange = go; });
// dark or light, the same switch as on every other page here
const lit = () => document.documentElement.classList.contains('neg');
function page(on, keep = true) { window.neg7(on); if (keep) try { localStorage.setItem('j7-neg', on ? '1' : '0'); } catch { /* private window */ } I.paint(on); all('[name=page]').forEach((r) => (r.checked = !!r.value === on)); $('flip').setAttribute('aria-pressed', on); if (scene) { still(); numbers(esc.memory); } }
$('flip').onclick = () => page(!lit()); addEventListener('pageshow', (e) => { if (e.persisted) try { page(localStorage.getItem('j7-neg') === '1', false); } catch { /* private window */ } });
// the data: groups that remember if they're open, and on a phone a sheet that comes up from below
function sheet(on) { document.documentElement.classList.toggle('sheet', on); $('more').setAttribute('aria-expanded', on); if (on) { still(); $('less').focus({ preventScroll: true }); } else if ($('panel').contains(document.activeElement)) $('more').focus({ preventScroll: true }); }
$('more').onclick = () => sheet(!document.documentElement.classList.contains('sheet')); $('less').onclick = () => sheet(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) sheet(false); });
{ const was = kept('pincer-panel') || {}, room = innerHeight > 980; for (const d of all('.grp')) { const k = d.dataset.k; d.open = was[k] ?? (d.open || (k === 'race' && innerHeight > 860) || room); let tapped = false; d.firstElementChild.addEventListener('click', () => { tapped = true; }); d.addEventListener('toggle', () => { if (tapped) kept('pincer-panel', { ...(kept('pincer-panel') || {}), [k]: d.open }); still(); }); } }
addEventListener('keydown', (e) => { if ((e.key === ' ' && !esc.on || e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey && !e.target.closest('button,input,a,dialog,summary')) { e.preventDefault(); play(!playing); } });
const zoom = (d) => { chase.set({ z: chase.z + d }); reach(); still(); };
{ // Drag the picture to look around. In big, two fingers also take you nearer or further back, and a double tap looks straight ahead again
  const P = new Map(); let rig = null, gap = 0, tap = [-1e9, 0, 0], far = 0; const at = (e) => { const r = hud.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, wide = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  hud.addEventListener('pointerdown', (e) => { if (esc.on || P.size > 1) return; const p = at(e); P.set(e.pointerId, p); hud.setPointerCapture(e.pointerId); if (P.size > 1) { gap = wide(); return; } far = 0; const on = riding().length && chase.at(...p); rig = on ? chase.rigs[on.i] : null; if (rig) rig.held = true; });
  hud.addEventListener('pointermove', (e) => { const o = P.get(e.pointerId); if (!o) return; const p = at(e), x = (p[0] - o[0]) / P.size, y = (p[1] - o[1]) / P.size; P.set(e.pointerId, p); far += Math.hypot(x, y); if (!rig) V.drag(x, y, clock); else { rig.turn -= x * 0.0055; rig.tip = clamp(rig.tip - y * 0.004, -1.3, 1.3); if (P.size > 1) { const d = wide(); zoom(-0.32 * Math.log(Math.max(20, d) / Math.max(20, gap))); gap = d; } } still(); });
  for (const t of ['pointerup', 'pointercancel']) hud.addEventListener(t, (e) => { if (!P.delete(e.pointerId) || P.size) return; const p = at(e), now = performance.now(); if (rig && t === 'pointerup' && far < 9) { if (now - tap[0] < 340 && Math.hypot(p[0] - tap[1], p[1] - tap[2]) < 30) { rig.turn = rig.tip = 0; still(); } tap = [now, ...p]; } if (rig) rig.held = false; rig = null; });
  hud.addEventListener('wheel', (e) => { if (!riding().length || !e.ctrlKey) return; e.preventDefault(); zoom(e.deltaY * 0.004); }, { passive: false }); // that's what pinching on a trackpad is. Just scrolling still scrolls the page
}
{ // who to watch, and from how far back
  let mouse = false; $('watch').addEventListener('pointerdown', () => { mouse = true; }); $('watch').addEventListener('keydown', () => { mouse = false; });
  for (const r of all('[name=view],[name=who]')) { r.onclick = () => { if (r.name === 'who' && r.value === chase.who) { chase.straight(); still(); } }; r.onchange = () => { if (r.name === 'who') view('chase', r.value); else view(r.value); if (mouse) r.blur(); }; } $('back').oninput = (e) => zoom(e.target.value / 100 - chase.z); $('back').onchange = () => { if (mouse) $('back').blur(); };
  const line = $('cut'), to = (k) => { chase.set({ cut: k }); size(); still(); }; let on = false; line.addEventListener('pointerdown', (e) => { e.preventDefault(); line.setPointerCapture(e.pointerId); on = true; }); line.addEventListener('pointermove', (e) => { if (!on) return; const r = stage.getBoundingClientRect(); to(chase.row ? (e.clientX - r.left) / W : (e.clientY - r.top) / H); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) line.addEventListener(t, () => { on = false; }); line.ondblclick = () => to(0.5); line.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); to(chase.k + d * 0.03); } });
}

// ---------------- go ----------------
function size() {
  W = stage.clientWidth; H = stage.clientHeight; wide = W > 640; const dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(dpr, Math.sqrt(3.6e6 / (W * H))) * k0; scene.size(W, H, k); const w = Math.round(W * dpr), h = Math.round(H * dpr); if (hud.width !== w || hud.height !== h) { hud.width = w; hud.height = h; } g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const o = stage.getBoundingClientRect(), box = (el) => { const r = el.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.width, r.height]; }, big = riding(), thumbs = esc.on && esc.touch, slim = W < 860 && H > 500, css = (k, x) => stage.style.setProperty(k, x); stage.classList.toggle('slim', slim); stage.classList.toggle('tight', W < 760); slots = cams.map(box); // slim: no room for buttons and words between the two cameras, so they go above them
  css('--low', `${slim && !thumbs && !big.length ? slots[0][3] + 10 : 0}px`); css('--bar', `${esc.on ? 0 : box($('watch'))[3] + 12}px`); const top = box($('score')), say = box($('say')), y0 = thumbs ? Math.max(say[1] + say[3], top[1] + top[3]) + 6 : top[1] + top[3] + 6, y1 = thumbs ? H - (H > W ? 215 : 64) : wide && !slim && !big.length ? Math.min(say[1], slots[0][1] + slots[0][3] * 0.45) : say[1] - 6; free = [wide ? 26 : 12, y0, W - (wide ? 52 : 24), Math.max(120, y1 - y0)];
  rim = thumbs && W > H ? [12, y0, W - 24, H - 6 - y0] : free; busy = thumbs && esc.flying ? [...slots, top, box($('brake'))] : slots; // where arrows may go, and what they keep clear of
  chase.lay(big, W, H, y0, y1, wide ? 24 : 12); stage.classList.toggle('row', chase.row); css('--cut', chase.k); $('cut').setAttribute('aria-orientation', chase.row ? 'vertical' : 'horizontal'); $('cut').setAttribute('aria-valuenow', Math.round(100 * chase.k));
  if (esc.on && !$('card').hidden) { const c = box($('card').firstElementChild); free = c[2] < W * 0.62 ? [c[0] + c[2] + 14, y0, W - c[0] - c[2] - 40, Math.max(120, (thumbs ? H - 20 : y1) - y0)] : [12, y0, W - 24, Math.max(90, c[1] - y0 - 8)]; }
}
let raf = 0, last = 0, seen = new Set(['stage']), slowFor = 0; const test = Q.has('test');
function frame(t) {
  raf = 0; if (!playing || !seen.size || scene.lost) return; const gap = last ? (t - last) / 1000 : 0.016, dt = Math.min(0.05, gap); last = t; wake();
  slowFor = gap > 0.026 && gap < 0.3 ? slowFor + gap : Math.max(0, slowFor - gap); if (slowFor > 1.2 && k0 > 0.45) { k0 *= 0.8; scene.crowd *= 0.75; slowFor = 0; size(); } // too much for this device: draw it a little coarser
  const ds = tick(dt); draw(dt, ds); if (noise && opt.sound) { const e = ears(); noise.play(e.list, e.at, e.move, e.rate); }
}
function wake() { if (!raf && !test && playing && seen.size) raf = requestAnimationFrame(frame); }
const chart = () => { plot($('plot'), $('table')); numbers(esc.memory); }; let was = 0;
// what real people did so far, and how much better they've got at guessing them. Nothing in here is simulated
function numbers(m) {
  const all = m.all, N = all?.near || [], n = N.length, many = (x, w) => `${x.toLocaleString('en-US')} ${w}${x === 1 ? '' : 's'}`, home = all?.landed || 0, mid = N.slice().sort((a, b) => a - b)[n >> 1];
  $('people').textContent = !all ? 'The numbers from real flights aren’t here yet.' : !n ? 'Nobody has flown a counted flight yet, so you’d be the very first.' : n < 10 ? `So far there ${n === 1 ? 'has' : 'have'} been ${many(all.n, 'real flight')}, and ${home ? `${home} of them landed` : 'none of them landed'}.` : `${many(all.n, 'real flight')} by ${many(all.people, 'person').replace('persons', 'people')} so far, and ${home ? `${many(home, 'flight')} landed` : 'not one landed'}. ${mid > 0 ? `Half got closer than ${Math.round(mid)} m.` : ''}${all.fast ? ` The fastest took ${all.fast.toFixed(1)} s.` : ''}`;
  $('crowd').hidden = n < 10; if (n >= 10) I.compare($('crowd'), N, null); const C = all?.curve || [], ok = n >= 20 && C.length > 1; $('better').hidden = !ok; if (ok) curve($('curve'), C);
}
function go() {
  new IntersectionObserver((L, o) => { if (L.some((e) => e.isIntersecting)) { o.disconnect(); esc.memory.load(); } }, { rootMargin: '900px' }).observe($('away')); numbers(esc.memory);
  try { scene = new Scene($('sky')); } catch (e) { console.error(e); document.documentElement.classList.add('flat'); $('say').textContent = 'This needs WebGL 2, and this browser doesn’t have it.'; chart(); return; }
  $('sky').addEventListener('webglcontextrestored', () => setTimeout(() => { size(); last = 0; wake(); }, 0)); start(+Q.get('seed')); size(); new ResizeObserver(() => { size(); if (!playing) draw(0.001, 0); if (was !== innerWidth) { was = innerWidth; chart(); } }).observe(stage); document.fonts?.ready.then(() => { size(); chart(); });
  new IntersectionObserver((L) => { for (const e of L) e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id); last = 0; wake(); hush(); }, { rootMargin: '40px' }).observe(stage); document.addEventListener('visibilitychange', hush);
  if (calm && !test) { view('above'); run(3.2); play(false); } else wake(); // the chase swings around too much for whoever asked for less motion
}
const run = (secs, dt = 1 / 30) => { const n = Math.ceil(secs / dt); for (let i = 1; i <= n; i++) draw(dt, tick(dt), i < n - 3); return { t: +sim.t.toFixed(2), phase, open: look && look.open, sure: +sure.toFixed(2), took: sim.took.length, twin: twin && twin.took.length, step: esc.step }; };
for (const [k, v] of [['s1', SET.s1.toFixed(1)], ['sT', SET.sT.toFixed(1)], ['fore', Math.round(100 * TUNE.fore)], ['safe', Math.round(100 * TUNE.gSafe)]]) all('.' + k).forEach((e) => (e.textContent = v)); // straight from the code, so the page can't get it wrong
$('seen').textContent = HABITS.seen.toLocaleString('en-US'); $('gain').textContent = GAIN; $('solo').textContent = SOLO; $('many').textContent = MANY; $('weak').textContent = WEAK; $('prac').textContent = SKILL.flights.toLocaleString('en-US'); { const [a, b, c] = SKILL.rounds[SKILL.rounds.length - 1]; $('arms').textContent = `That got it from ${a}% to ${b}%, and back to ${c}% once they knew its new habits. Since they shut every door, practice doesn’t help it any more: six more reds have trained against that, and in 1,800 flights 4 of them got in.`; } all('[name=learn]').forEach((r) => (r.checked = !!r.value === esc.memory.on)); page(lit(), false); speeds(); go(); if (Q.has('escape') && scene) escape(true);
if (test) window.pincer = { ears, riding, esc, ideas, numbers, flight, escape, get missed() { return missed; }, get dome() { return dome; }, get read() { return panel.read; }, get C() { return C; }, chase, zoom, get rate() { return rate; }, shot, get sim() { return sim; }, get twin() { return twin; }, get scene() { return scene; }, V, opt, run, start, view, tick, draw, size };
