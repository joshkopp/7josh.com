// Why did they get you? While you fly this writes down what happened, twenty times a second, and afterwards it looks for the one thing that
// cost you the flight. Every number it gives you is measured from your own flight. No DOM in here, so it can be tested (learn/why-test.mjs).
import { PAD, RING, clamp, dist, dot, len, sub, toPad } from './geom.js';
const NAME = ['A', 'B'], EVERY = 6, HZ = 120 / EVERY, ONE = 1 / HZ, NEED = 0.5; // NEED: s from a full stick to 3 m off the old course, at 50 m/s (drone-test.mjs measures it)
const n0 = (x) => Math.round(x).toLocaleString('en-US'), s1 = (x) => x.toFixed(1);

export class Why {
  constructor(top = 55, foe = 45) { this.top = top; this.foe = foe; this.L = []; this.dodge = null; this.was = [0, 0]; }
  // red, A, B: { p, v }. stick: { x, y, brake }. left: share of battery
  see(tick, t, red, A, B, stick, left) {
    const e = [A, B].map((q) => { const d = sub(red.p, q.p), l = len(d) || 1; return { d: l, shut: dot(sub(q.v, red.v), d) / l }; }), i = e[0].d < e[1].d ? 0 : 1;
    if (Math.hypot(stick.x - this.was[0], stick.y - this.was[1]) > 0.7) { this.dodge = { t, d: e[i].d, shut: e[i].shut }; this.was = [stick.x, stick.y]; } // a real change of mind
    if (tick % EVERY) return; const h = Math.hypot(red.v[0], red.v[1]); this.L.push({ t, p: red.p.slice(), v: red.v.slice(), sp: len(red.v), yaw: h > 4 ? Math.atan2(red.v[1], red.v[0]) : null, d: [e[0].d, e[1].d], shut: [e[0].shut, e[1].shut], q: [A.p.slice(), B.p.slice()], pad: toPad(red.p), foe: [toPad(A.p), toPad(B.p)], turn: Math.max(Math.abs(stick.x), 0.6 * Math.abs(stick.y)) > 0.45, brake: !!stick.brake, left });
  }
  // how: 'caught', 'home' or 'flat'. by: who got you. secs: how long it lasted. Gives back { say, tip }, and all: everything it could have said, best first
  tell(how, by, secs) {
    const L = this.L, n = L.length; if (n < 10) return { say: '', tip: '', all: [] }; const end = L[n - 1], fly = L.filter((q) => q.t > 2.5 || q.sp > 40), mean = (f, A = fly) => A.reduce((a, q) => a + f(q), 0) / (A.length || 1), out = [], add = (k, id, say, tip) => k > 0 && out.push({ k, id, say, tip });
    const speed = mean((q) => q.sp), turns = mean((q) => (q.turn ? 1 : 0)), far = L.reduce((a, q, i) => a + (i ? dist(q.p, L[i - 1].p) : 0), 0), near = Math.min(...L.map((q) => q.pad)), start = L[0].pad, X = NAME[by], Y = NAME[1 - by];
    if (how === 'home') {
      const c = L.reduce((a, q) => { const i = q.d[0] < q.d[1] ? 0 : 1; return q.d[i] < a.d ? { d: q.d[i], i } : a; }, { d: 1e9, i: 0 }), high = Math.max(...L.map((q) => q.p[2])), o = L[0].p, gx = PAD[0] - o[0], gy = PAD[1] - o[1], wide = Math.max(...L.map((q) => Math.abs((q.p[0] - o[0]) * gy - (q.p[1] - o[1]) * gx) / Math.hypot(gx, gy))); // how high, and how far off the straight line
      add(1, 'home', high > 100 ? `You went over the top, up to ${n0(high)} m, and dropped in.` : wide > 70 ? `You went ${n0(wide)} m out to the side and came round behind them.` : 'You went right through the middle of them.', c.d < 40 ? `The closest they got was ${s1(Math.max(0, c.d - 3))} m, that was ${NAME[c.i]}.` : `Neither of them ever got within ${n0(c.d - (c.d % 10))} m.`); return { ...out[0], all: out };
    }
    if (how === 'flat') { add(1, 'flat', `You flew ${n0(far)} m on a trip of ${n0(start)} m, and the battery ran out with ${n0(Math.max(1, end.pad - RING))} m to go.`, 'Full throttle empties it in under half a minute, and every hard turn needs full throttle. Fly gently while they’re far off.'); return { ...out[0], all: out }; }
    // got past them, and then?
    let past = -1; for (let i = 0; i < n; i++) if (L[i].pad + 12 < Math.min(...L[i].foe) && L[i].pad < start - 60) { past = i; break; }
    if (past >= 0) { const S = L.slice(past), sp = mean((q) => q.sp, S), t = end.t - S[0].t, wrong = mean((q) => dot(q.v, sub(PAD, q.p)) / (q.pad * Math.max(q.sp, 1)), S); if (t > 0.5) add(wrong < 0.8 || sp < 47 ? 3.2 : 2, 'past', `You were already past both of them, with ${n0(S[0].pad)} m to go. ${sp < 47 ? `Then you averaged ${n0(sp)} m/s, and they do ${this.foe}.` : `Then ${X} still caught you from behind.`}`, wrong < 0.8 ? 'Once they’re behind you, fly straight at the landing spot. They can’t catch up.' : 'Once they’re behind you, every turn lets them catch up.'); }
    // straight at one of them
    const i1 = Math.max(0, n - 1 - Math.round(0.8 * HZ)), shut = L[i1].shut[by], last = L.slice(Math.max(0, n - Math.round(1.6 * HZ))); let bend = 0; for (let i = 1; i < last.length; i++) if (last[i].yaw !== null && last[i - 1].yaw !== null) bend += Math.abs(Math.atan2(Math.sin(last[i].yaw - last[i - 1].yaw), Math.cos(last[i].yaw - last[i - 1].yaw))); bend *= 57.3;
    const lead = this.dodge ? end.t - this.dodge.t : 99, still = lead > 1.3 && bend < 28;
    if (still) { let s = 0; for (let i = n - 1; i > 0 && L[i].yaw !== null; i--) { if (Math.abs(Math.atan2(Math.sin(L[i].yaw - end.yaw), Math.cos(L[i].yaw - end.yaw))) > 0.3) break; s = end.t - L[i].t; } add(1.6 + clamp(s / 3, 0, 1), 'straight', `You flew straight for the last ${s1(Math.max(s, 1.3))} s, so ${X} knew where you’d be${shut > 75 ? ` and came at you head-on, ${n0(shut)} m/s together` : ''}.`, `Dodge when ${X} is about ${n0(clamp(0.8 * Math.max(shut, 30), 25, 80))} m away. Later is too late, and earlier they just follow.`); }
    else if (lead < NEED) add(2.3, 'late', `You dodged ${lead < 0.095 ? 'less than 0.1' : s1(lead)} s before ${X} got you. A drone has to lean over first, so it takes about ${NEED} s to get 3 m out of the way.`, `Next time go when ${X} is still about ${n0(clamp(0.8 * Math.max(this.dodge.shut, 30), 25, 80))} m away.`);
    else if (this.dodge && lead > 1.1 && lead < 3 && this.dodge.d > 60) add(1.5, 'early', `Your last move was ${s1(lead)} s before the end, with ${n0(this.dodge.d)} m between you. That left them time to follow it.`, 'Wait longer, or go one way and straight back the other.');
    // turning costs speed
    if (speed < this.top - 9) { const slow = this.top - speed, br = L.filter((q) => q.brake).length * ONE; if (br > 0.8) add(1.2 + slow / 16, 'brake', `You braked for ${s1(br)} s and averaged ${n0(speed)} m/s. Red can do ${this.top}, and they do ${this.foe}.`, 'Braking works for one sharp turn. After that you need your speed back.'); else if (turns > 0.4) add(1.1 + slow / 13, 'turning', `You kept turning, so you averaged ${n0(speed)} m/s. Red can do ${this.top}, and they do ${this.foe}.`, 'One hard turn at the right moment beats ten small ones.'); }
    // from both sides
    { const a = sub(end.q[0], end.p), b = sub(end.q[1], end.p), c = dot(a, b) / (len(a) * len(b) || 1), other = end.d[1 - by]; if (other < 45 && c < -0.35) add(2.1 + (45 - other) / 60, 'both', `${Y} was ${n0(other)} m away on the other side, so whichever way you dodged, somebody was there.`, 'Don’t fly in between them. Pick one and go round the outside of it.'); }
    // away from where it wants to go
    { const back = mean((q) => (dot(q.v, sub(PAD, q.p)) < 0 ? 1 : 0)); if (back > 0.4 && end.pad > 150) add(1 + back, 'away', `You spent ${s1(back * secs)} s flying away from the landing spot, and they used it to come out to you.`, 'The closer they are to you, the emptier the landing spot is. That’s the moment to go round.'); }
    if (end.p[2] < 14 && end.pad > 45) add(1.9, 'low', `You were only ${n0(end.p[2])} m up, so you couldn’t dodge down.`, 'A bit higher and there’s one more way out.');
    if (near < 60) add(2.2, 'close', `You were ${n0(Math.max(1, near - RING))} m from landing.`, `${X} waited there for you. Get both of them away from it first.`);
    add(0.5, 'plain', `${X} was closing in at ${n0(Math.max(0, L[i1].shut[by]))} m/s, with ${n0(end.pad)} m left to the landing spot.`, 'Get them both on one side of you, then go round the other.');
    out.sort((a, b) => b.k - a.k); return { ...out[0], all: out };
  }
}
