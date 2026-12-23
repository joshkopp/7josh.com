// The page: runs the world, paints it, and reads out of the taggers' heads what they're thinking. It only ever looks, it never tells them anything
import * as E from './engine.js';
import { likely } from './tell.js';
import { HABITS } from './habits.js';
import { Wash } from './wash.js';
import * as P from './paint.js';
import { NOTES } from './notes.js';
import { plot, GAIN, SOLO, WEAK } from './results.js';
const { DT, ROOM, clamp, dist, dot, len, sub } = E, { step } = P, $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), all = (s) => [...document.querySelectorAll(s)];

const opt = { red: 55, blue: 45, reds: 1, tell: true, team: true, slow: true, view: '' };
const N = 96, wash = new Wash($('wash'), N, N), ink = $('ink'), g = ink.getContext('2d'), V = new P.View(), eyes = [$('ea'), $('eb')].map((b) => b.querySelector('canvas').getContext('2d'));
let sim, W = 0, H = 0, K = 1, k0 = 1; // K: wash pixels per page pixel
let acc = 0, rate = 1, clock = 0, trails, prev, lead = 0, phase = 'look', got = null, shot = null, soakAt = 0, eyeAt = 0, noteAt = 0, air = null, sure = 0, lean = 0, said = '', saidAt = -9, playing = true;

function start(seed) {
  sim = new E.Sim({ seed: seed || Math.floor(Math.random() * 1e6), reds: opt.reds, speed: opt.blue, red: opt.red, tell: opt.tell, team: opt.team ? 'always' : false });
  prev = sim.balls.map(pose); trails = sim.balls.map(() => []); got = shot = air = null; acc = sure = 0; said = ''; V.at = null;
}
function size() {
  W = $('stage').clientWidth; H = $('stage').clientHeight; const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * k), h = Math.round(H * k); if (ink.width !== w || ink.height !== h) { ink.width = w; ink.height = h; g.setTransform(k, 0, 0, k, 0, 0); } K = k0 * Math.min(1, 1500 / W); wash.size(Math.round(W * K), Math.round(H * K));
  const top = document.querySelector('.top').getBoundingClientRect(), foot = document.querySelector('.foot').getBoundingClientRect(), y0 = top.bottom - $('stage').getBoundingClientRect().top + 8, low = foot.height + H - (foot.bottom - $('stage').getBoundingClientRect().top); ink.style.setProperty('--f', low + 'px'); V.frame([W > 760 ? 14 : 5, y0, W - (W > 760 ? 28 : 10), H - y0 - low - (W > 760 ? -26 : 6)]);
}

// ---------------- time ----------------
const pose = (b) => ({ p: b.p.slice(), q: b.drone.q.slice() });
const mat = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
const blend = (a, b, u) => { const s = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3] < 0 ? -1 : 1, q = a.q.map((x, k) => x + (b.q[k] * s - x) * u), l = Math.hypot(...q); return { p: a.p.map((x, k) => x + (b.p[k] - x) * u), m: mat(q.map((x) => x / l)) }; };
const now = (i) => blend(prev[i], { p: sim.balls[i].p, q: sim.balls[i].drone.q }, acc / DT); // in between two steps of the physics
const flying = () => sim.balls.map((b, i) => [b, i]).filter(([b]) => b.kind === 'red');
function tick(dt) {
  clock += dt; const [A, B] = sim.balls, since = got ? clock - got.t : 9; let d = 999; for (const [r] of flying()) d = Math.min(d, dist(r.p, A.p), dist(r.p, B.p));
  const to = since < 0.8 ? 0.35 : since < 1.6 ? 1.6 : opt.slow ? P.pace(d) : 1; rate += (to - rate) * (1 - Math.exp(-dt / 0.18)); acc += dt * rate;
  for (let n = 0; acc >= DT && n < 12; n++) {
    prev = sim.balls.map(pose); const before = sim.took.length; sim.step(); acc -= DT;
    sim.balls.forEach((b, i) => { const t = trails[i]; if (b.waiting || (t.length && dist(t[t.length - 1], b.p) > 20)) t.length = 0; if (b.waiting) return; t.push(b.p.slice()); if (t.length > 240) t.shift(); });
    if (sim.took.length > before) { const k = sim.took[sim.took.length - 1], b = sim.balls.find((x) => x.kind === 'out' && x.tagT === k.at); got = { t: clock, p: b.p.slice(), v: b.v.slice(), by: k.by, s: k.s, seed: sim.took.length * 7919 }; shot = null; }
  }
  if (acc >= DT) acc = 0; return dt * rate;
}

// ---------------- the painting: who gets where first ----------------
// what the tagger nearest to it believes: where the red is, and where the two of them are. off: how wrong it is about its own position
function mind() {
  const near = (b) => { const t = b.brain.target; return t ? dist(b.brain.peek(t, sim.t).p, b.brain.nav.p) : 999; }, da = near(sim.balls[0]), db = near(sim.balls[1]); if (lead ? da < db - 3 : db < da - 3) lead = 1 - lead;
  const me = sim.balls[lead], br = me.brain, tr = br.target, T = br.tell, off = sub(br.nav.p, me.p); if (!tr || br.swarms.has(tr.key)) return { phase: tr ? 'lost' : 'look', br, off };
  const e = br.peek(tr, sim.t); return { phase: T && T.push && sim.t - T.t < 0.1 ? 'tell' : 'trap', br, tr, T, off, lead, p: sub(e.p, off), v: e.v, team: br.pair(sim.t).map((q) => ({ p: sub(q.p, off), v: q.v })), A: br.turnA, top: Math.max(br.top * 1.07, len(e.v)), S: br.spec.speed };
}
function soak(M) {
  const t = got ? clock - got.t : 9, c = t < 2 && V.see(got.p); wash.want.fill(0); phase = M.phase; if (M.p) P.land(wash.want, N, V, M); if (c) P.flood(wash.want, N, V, c, got.by, t);
  if (M.p) { let n = 0, r = 0; for (let x = 20; x < ROOM[0]; x += 40) for (let y = 18.5; y < ROOM[1]; y += 37) for (let z = 15; z < ROOM[2]; z += 30) { const [a, b, c] = P.race(M, x, y, z); n++; if (a < Math.min(b, c)) r++; } air = air === null ? r / n : air + (r / n - air) * 0.2; } // how much of the sky red still has
}
function draw(dt, ds) {
  const [a, b] = [now(0), now(1)], R = flying().map(([x, i]) => ({ ...now(i), v: x.v, i })), M = mind(), hold = got && clock - got.t < 1.05; let red = null, best = 1e9; for (const r of R) { const d = M.p ? dist(r.p, M.p) : dist(r.p, a.p); if (d < best) { best = d; red = r; } }
  const ride = opt.view ? (opt.view === 'a' ? a : b) : null; if (ride) V.ride(ride, hold ? got.p : red ? red.p : V.at || [200, 130, 60], dt); else V.follow(a.p, b.p, hold ? got.p : red ? red.p : got ? got.p : [200, 130, 60], hold || !red ? [0, 0, 0] : red.v, dt, ds);
  if ((soakAt -= dt) <= 0) { soak(M); soakAt = 0.045; } wash.soak(dt); const splat = got && clock - got.t < 2.4 ? V.see(got.p) : null;
  wash.draw(V.box.map((x) => x * K), K * clamp(Math.min(W, H) / 560, 0.72, 1.5), clock, P.spots(V, [a.p, b.p, ...R.map((n) => n.p)], K), splat && P.pool(splat, got.by, clock - got.t, K));
  g.clearRect(0, 0, W, H); P.place(g, V); [a, b].forEach((n, i) => P.plumb(g, V, n.p, P.INK[i])); for (const n of R) P.plumb(g, V, n.p, P.INK[2]);
  // guesses: a dozen futures, and where the two mean to be
  const T = M.T; if (phase === 'tell' && M.phase === 'tell' && (!shot || clock - shot.t > 0.14)) { shot = { t: clock, at: T.t, X: T.X.slice(), Y: T.Y.slice(), Z: T.pal ? T.Z.slice() : null, off: M.off, was: shot, cover: Array.from(T.mine, (m, i) => (m >= T.theirs[i] ? [lead, m] : [1 - lead, T.theirs[i]])), by: lead }; if (shot.was) shot.was.was = null; }
  if (shot && clock - shot.t < 0.5 && R.length) for (const s of [shot.was, shot]) { if (!s) continue; const f = s === shot ? step(0, 0.1, clock - s.t) * (1 - step(0.3, 0.5, clock - s.t)) : 1 - step(0, 0.12, clock - shot.t); if (f <= 0) continue; const from = Math.max(0, (sim.t - s.at) / E.STEP); P.futures(g, V, s.X, s.cover, from, 27, s.off, f); P.plan(g, V, s.Y, Math.floor(from), 24, s.off, P.INK[s.by], f); if (s.Z) P.plan(g, V, s.Z, Math.floor(from), 24, s.off, P.INK[1 - s.by], f); }
  // what happened
  const run = (i, c, p) => { const t = trails[i], q = [p]; for (let k = t.length - 2; k >= 0; k -= 3) q.push(t[k]); P.stroke(g, q.map((x) => V.see(x)).filter(Boolean), 1.1, P.INK[c], 0.62); };
  run(0, 0, a.p); run(1, 1, b.p); for (const n of R) run(n.i, 2, n.p); if (splat) P.splash(g, V, got.p, got.v, P.INK[got.by], clock - got.t, got.seed);
  sim.balls.forEach((x, i) => { if (x.kind === 'out' && !x.waiting && sim.t - x.tagT < 1.6) { const n = now(i); P.drone(g, V, n.p, n.m, P.INK[2], 4.4, 18, 0.6); } });
  [...R.map((n) => [n, 2]), [a, 0], [b, 1]].map(([n, c]) => [n, c, V.see(n.p)]).filter((x) => x[2]).sort((x, y) => y[2][3] - x[2][3]).forEach(([n, c]) => P.drone(g, V, n.p, n.m, P.INK[c]));
  // the title leans the way it leans
  if (red) { const u = [red.m[2], red.m[5], red.m[8]]; lean += (clamp(dot(u, V.R) * 34, -30, 30) - lean) * (1 - Math.exp(-dt / 0.1)); } else lean *= Math.exp(-dt / 0.3); $('word').style.transform = `skewX(${(-lean).toFixed(1)}deg)`;
  if (M.phase === 'tell') sure += (T.hope - sure) * (1 - Math.exp(-dt / 0.3)); tellThem(M); if ((eyeAt -= dt) <= 0) { eyeAt = 0.07; eyes.forEach(look); } if ((noteAt -= dt) <= 0) { noteAt = 0.1; jot(M); }
}

// ---------------- words ----------------
function tellThem(M) {
  const since = got ? clock - got.t : 9, NAME = ['blue', 'green']; let s, t = '';
  if (since < 1.7) { s = `${NAME[got.by]} got it`; t = `in ${got.s.toFixed(1)} seconds`; }
  else if (M.phase === 'look') s = 'looking for the next one';
  else if (M.phase === 'lost') { s = 'lost sight of it'; t = 'Checking where it could be'; }
  else if (M.phase === 'tell') { s = sure > 0.55 ? 'nowhere left to go' : 'reading its next dodge'; t = `${Math.round(sure * 20) * 5}% sure to catch it in the next second`; }
  else { s = opt.team ? 'closing in from both sides' : 'each on its own'; if (air !== null) t = `Red gets to ${Math.round(air * 100)}% of the sky first`; }
  if (s !== said && (clock - saidAt > 0.8 || since < 0.1)) { said = s; saidAt = clock; $('say').textContent = s; } if (s === said) put($('sub'), t || '\u00a0');
  const n = sim.took.length; put($('tally'), n ? `${n} caught, ` + (opt.reds > 1 ? `one every ${(sim.t / n).toFixed(1)} s` : `${(sim.took.reduce((q, x) => q + x.s, 0) / n).toFixed(1)} s each`) : opt.slow && rate < 0.6 ? 'In slow motion' : '\u00a0');
}
const put = (el, s) => { if (el.textContent !== s) el.textContent = s; };

// ---------------- what their cameras see ----------------
// the last picture each one got, a tenth of a second old, cropped to the middle of the action. These are its real pixels
function look(c, i) {
  const b = sim.balls[i], fr = b.brain.last, at = fr && b.shots.find((s) => s.n === fr.n), n = c.canvas.width, h = sim.hist, t0 = fr ? fr.t - DT : 0, k = h.findIndex((x) => x.t >= t0 - 1e-6), blank = () => { if (c.at === undefined || Math.abs(sim.t - c.at) > 0.4) { c.fillStyle = '#eef2f2'; c.fillRect(0, 0, n, n); } }; if (!at || k < 1) return blank();
  const u = clamp((t0 - h[k - 1].t) / (h[k].t - h[k - 1].t || 1), 0, 1), f = E.focal(fr.cam.px, at.fov), ax = E.camAxes(at.dir), half = fr.cam.px / 2, was = (j) => blend({ p: h[k - 1].p[j], q: h[k - 1].q[j] }, { p: h[k].p[j], q: h[k].q[j] }, u), px = (p) => { const e = sub(p, at.pos), q = dot(e, at.dir); return q < 0.2 ? null : [(dot(e, ax.right) / q) * f, (dot(e, ax.up) / q) * f, f / q, q]; };
  let d = null, near = 9; for (const [, j] of flying()) { const s = px(was(j).p); if (s) for (const x of fr.dets) { const m = Math.hypot(x.x * half - s[0], (x.y * half) / E.ASPECT - s[1]); if (m < near) { near = m; d = x; } } } if (!d) return blank(); // it missed it in this one: leave the last one up
  c.at = sim.t; c.fillStyle = '#eef2f2'; c.fillRect(0, 0, n, n); const z = Math.min(1, (n * 0.62) / d.px), see = (p) => { const s = px(p); return s && [n / 2 + (s[0] - d.x * half) * z, n / 2 - (s[1] - (d.y * half) / E.ASPECT) * z, s[2] * z, s[3]]; };
  sim.balls.forEach((x, j) => { if (j === i || x.waiting) return; const o = was(j), s = see(o.p); if (s && Math.abs(s[0] - n / 2) < n && Math.abs(s[1] - n / 2) < n) P.pixels(c, see, o.p, o.m, P.INK[x.kind === 'tagger' ? j : 2]); });
}

// ---------------- the notes ----------------
const notes = all('.note').map((el) => { const c = el.querySelector('canvas'); return { el, c, g: c.getContext('2d'), live: el.querySelector('.live'), on: false, ...NOTES[el.id] }; });
$('seen').textContent = HABITS.seen.toLocaleString('en-US'); $('gain').textContent = GAIN; $('solo').textContent = SOLO; $('weak').textContent = WEAK;
function jot(M) { // everything the sketches need, straight out of the brain that's nearest
  const show = notes.filter((n) => n.on); if (!show.length) return; const T = M.T, br = M.br, ok = M.phase === 'tell' && M.tr.mind; if (!ok) { if (said !== 'reading its next dodge') show.forEach((n) => { n.el.classList.add('asleep'); if (!n.live.textContent) n.live.textContent = 'Waiting for them to get close.'; }); return; }
  const { tr, off } = M, S = 22, A = tr.mind.A, t = sim.t, F = br.leanOf(tr.v, tr.a), G = len(F), E1 = new Float64Array(12), n = br.past(t - E.WAIT, E1, 0), red = flying()[0], path = red ? trails[red[1]] : [], X = Float64Array.from(T.X, (x, i) => x - off[i % 3]); let b = 0; for (let j = 1; j < tr.mind.n; j++) if (A[j * S + 21] > A[b * S + 21]) b = j;
  const saw = []; for (let i = 0; i < n; i++) saw.push([0, 1, 2].map((c) => E1[i * 6 + c] - E1[i * 6 + 3 + c] * E.WAIT - off[c]));
  const push = Math.min(G, 0.92 * E.DRONE.power * E.g), drag = br.leanOf(tr.v, [0, 0, 0]), pull = tr.up.map((u, i) => u * push - drag[i]), sp = Math.max(3, len(tr.v)), along = dot(pull, tr.v) / sp / sp, bend = len(pull.map((x, i) => x - tr.v[i] * along)) / sp / E.DEG; // where that push will take it
  const s = { bend, lead, who: [lead, 1 - lead], R: V.R, U: V.U, p: M.p, v: M.v, up: tr.up, tilt: Math.acos(clamp(tr.up[2], -1, 1)) / E.DEG, g: push / E.g, trail: path.slice(-72).filter((_, i) => i % 6 === 0).reverse(), X, team: M.team, saw: saw.slice(0, M.team.length), ways: likely(br.world, t, tr.p, tr.v, A[b * S + 20]), cover: Array.from(T.mine, (m, i) => (lead ? [T.theirs[i], m] : [m, T.theirs[i]])) };
  for (const n of show) { if (n.el.id === 'habit' && !s.ways) continue; const k = Math.min(devicePixelRatio || 1, 2), w = n.c.clientWidth, h = n.c.clientHeight; if (n.c.width !== Math.round(w * k) || n.c.height !== Math.round(h * k)) { n.c.width = Math.round(w * k); n.c.height = Math.round(h * k); } n.g.setTransform(k, 0, 0, k, 0, 0); n.g.clearRect(0, 0, w, h); n.draw(n.g, w, h, s); if (clock - (n.at || -9) > 0.35) { n.at = clock; n.live.innerHTML = n.say(s); } n.el.classList.remove('asleep'); }
}

// ---------------- buttons ----------------
const ICON = { stop: 'M8 5v14M16 5v14', go: 'M7 4.5v15l12-7.5z' };
function play(on) { playing = on; $('play').setAttribute('aria-label', on ? 'Pause' : 'Play'); $('play').querySelector('path').setAttribute('d', on ? ICON.stop : ICON.go); if (on) wake(); }
function view(v) { opt.view = v; [$('ea'), $('eb')].forEach((b, i) => b.setAttribute('aria-pressed', v === 'ab'[i])); all('[name=view]').forEach((r) => (r.checked = r.value === v)); if (!playing) draw(0.001, 0); }
const speeds = () => { for (const k of ['red', 'blue']) $(k + 'o').textContent = `${opt[k]} m/s (${Math.round(opt[k] * 2.237)} mph)`; };
$('play').onclick = () => play(!playing); $('open').onclick = () => $('set').showModal(); $('shut').onclick = () => $('set').close(); $('set').onclick = (e) => { if (e.target === $('set')) $('set').close(); };
$('ea').onclick = () => view(opt.view === 'a' ? '' : 'a'); $('eb').onclick = () => view(opt.view === 'b' ? '' : 'b'); $('again').onclick = () => { $('set').close(); start(); play(true); };
all('#set input').forEach((el) => { const k = el.name || el.id, drag = el.type === 'range', set = () => { if (k === 'view') return view(el.value); opt[k] = drag || k === 'reds' ? +el.value : !!el.value; if (drag) speeds(); }, go = () => { if (k === 'view' || k === 'slow') return; start(); play(true); }; el.oninput = () => { set(); if (!drag) go(); }; if (drag) el.onchange = go; });
addEventListener('keydown', (e) => { if (e.key === ' ' && !e.target.closest('button,input,a,dialog')) { e.preventDefault(); play(!playing); } }); const chart = () => plot($('plot'), $('table')); let wide = 0; addEventListener('resize', () => { size(); if (!playing) draw(0, 0); if (wide !== innerWidth) { wide = innerWidth; chart(); } });

// ---------------- go ----------------
let raf = 0, last = 0, seen = new Set(['stage']), slowFor = 0; const test = Q.has('test');
function frame(t) {
  raf = 0; if (!playing || !seen.size) return; const gap = last ? (t - last) / 1000 : 0.016, dt = Math.min(0.05, gap); last = t; wake();
  slowFor = gap > 0.028 && gap < 0.3 ? slowFor + gap : Math.max(0, slowFor - gap); if (slowFor > 1.5 && k0 > 0.5) { k0 *= 0.8; slowFor = 0; size(); } // too much for this device: paint a little coarser
  const ds = tick(dt); draw(dt, ds);
}
function wake() { if (!raf && !test && playing && seen.size) raf = requestAnimationFrame(frame); }
const io = new IntersectionObserver((L) => { for (const e of L) { const n = notes.find((x) => x.el === e.target); if (n) n.on = e.isIntersecting; e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id); } last = 0; wake(); }, { rootMargin: '40px' }); io.observe($('stage')); notes.forEach((n) => io.observe(n.el));
speeds(); start(+Q.get('seed')); size(); document.fonts?.ready.then(() => { size(); chart(); });
const run = (secs, dt = 1 / 30) => { for (let i = 0; i < secs / dt; i++) { const ds = tick(dt); draw(dt, ds); } return { t: +sim.t.toFixed(2), phase, air, sure, took: sim.took.length }; };
if (matchMedia('(prefers-reduced-motion: reduce)').matches && !test) { run(3.2); play(false); } else wake();
if (test) window.tell = { get sim() { return sim; }, V, wash, opt, run, start, view, notes, seen };
