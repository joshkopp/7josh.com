// Does learning from people's flights really help A and B? There's no way to measure that on real people beforehand, so this uses twelve kinds
// of simulated ones. They fly red with the same stick a visitor gets and see everything 0.3 s late, like a person. First A and B hunt them
// knowing nothing but common sense. Then they learn from A's notes about some flights, exactly like on the page, and hunt again in new skies.
// Run: node pincerv2/learn/school.mjs [flights each] [first sky]
// None of this ever goes into the real book. That one starts empty and only real flights count.
import * as E from '../engine.js';
import { Stick } from '../stick.js';
import { NOBODY, pack, unpack } from '../people.js';
import { digest, guess, learn } from '../learn.js';
const { DT, ROOM, clamp, dist, dot, len, sub, mulberry32 } = E, LATE = 0.3, EACH = +process.argv[2] || 24, FROM = +process.argv[3] || 5001, CAP = 60;
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), air = (p, a) => { const d = [Math.cos(a), Math.sin(a)]; return Math.min(...[0, 1].map((i) => (d[i] > 1e-3 ? (ROOM[i] - p[i]) / d[i] : d[i] < -1e-3 ? -p[i] / d[i] : 1e9))); };
// m: what a pilot has in its head: the time, itself (p, v, yaw), the nearest tagger as it looked 0.3 s ago, and a few notes. Out: stick right, stick up, brake
const away = (m) => { const e = sub(m.p, m.near.p); return turn(Math.atan2(e[1], e[0]) - m.yaw); }, off = (m) => (m.near ? dist(m.p, m.near.p) : 99);
const PILOTS = {
  'straight on': () => [0, 0, 0], 'in circles': () => [1, 0, 0], 'wide turns': () => [0.5, 0, 0], 'climbing turns': (m) => [0.45, 0.35 * Math.sin(m.t * 0.9), 0], weaving: (m) => [Math.sin(m.t * 3.5), 0.5 * Math.sin(m.t * 2.1), 0],
  random: (m) => { if (m.t > m.next) { m.next = m.t + 0.35 + 0.5 * m.r(); m.a = [m.r() < 0.5 ? -1 : 1, m.r() * 2 - 1, m.r() < 0.15 ? 1 : 0]; } return m.a; },
  'running away': (m) => (m.near ? [clamp(-away(m) * 1.2, -1, 1), clamp((m.p[2] - m.near.p[2]) / 20, -1, 1) * 0.6, 0] : [0, 0, 0]),
  'dodging late': (m) => {
    if (!m.near) return [0, 0, 0]; if (m.t < m.hold) return m.a; const e = sub(m.p, m.near.p), d = len(e), shut = dot(sub(m.near.v, m.v), e) / d; if ((d - 3) / Math.max(shut, 11) > 0.85) return [clamp(-away(m), -1, 1), 0, 0];
    m.a = [dot(m.near.v, [Math.sin(m.yaw), -Math.cos(m.yaw), 0]) > 0 ? -1 : 1, m.r() < 0.5 ? 0.7 : -0.7, shut > 30 && m.r() < 0.4 ? 1 : 0]; m.hold = m.t + 0.45; return m.a;
  },
  'a nervous thumb': (m) => { if (m.t > m.next) { m.next = m.t + 0.25 + 0.7 * m.r(); const q = PILOTS['running away'](m); m.a = [clamp(q[0] * 0.7 + (m.r() * 2 - 1) * 0.9, -1, 1), clamp(q[1] * 0.5 + (m.r() * 2 - 1) * 0.8, -1, 1), m.r() < 0.08 ? 1 : 0]; } m.x += (m.a[0] - m.x) * 0.25; m.y += (m.a[1] - m.y) * 0.25; return [m.x, m.y, m.a[2]]; },
  keys: (m) => { if (m.t > m.next) { const d = off(m), a = m.near ? away(m) : 0; m.next = m.t + (d < 40 ? 0.2 + 0.4 * m.r() : 0.5 + 1.2 * m.r()); m.a = [d < 70 ? (a > 0.3 ? -1 : a < -0.3 ? 1 : m.r() < 0.7 ? -1 : 1) : [0, 0, -1, 1][Math.floor(m.r() * 4)], [0, 0, 0, 1, -1][Math.floor(m.r() * 5)], d < 25 && m.r() < 0.15 ? 1 : 0]; } return m.a; },
  'left and up': (m) => { if (m.t > m.next) { if (off(m) < 30) { m.a = [-1, m.p[2] < 85 ? 1 : -1, 0]; m.next = m.t + 0.5 + 0.3 * m.r(); } else { m.a = [m.r() < 0.5 ? -0.3 : 0, 0, 0]; m.next = m.t + 0.3; } } return m.a; },
  'brake and turn': (m) => { if (m.t > m.next) { if (off(m) < 35 && m.r() < 0.6) { m.a = [m.r() < 0.5 ? -1 : 1, 0, 1]; m.next = m.t + 0.5; } else { m.a = [(m.r() * 2 - 1) * 0.6, 0, 0]; m.next = m.t + 0.4 + 0.5 * m.r(); } } return m.a; },
};
function flight(name, k, book) { // one flight in sky number k. Gives back how long it lasted and A's notes
  const sim = new E.Sim({ seed: k * 131 + 7, speed: 45, red: 55, person: true, people: book }), red = sim.balls.find((b) => b.kind === 'red'), [A, B] = sim.balls, stick = (sim.stick = new Stick(Math.atan2(red.p[1] - (A.p[1] + B.p[1]) / 2, red.p[0] - (A.p[0] + B.p[0]) / 2))), late = [], m = { next: 0, hold: 0, a: [0, 0, 0], x: 0, y: 0, side: 0, r: mulberry32(k * 7 + 1) };
  while (sim.t < CAP && !sim.took.length) {
    late.push([A, B].map((b) => ({ p: b.p.slice(), v: b.v.slice() }))); if (late.length > LATE / DT) late.shift();
    if (sim.tick % 2 === 0) {
      const near = late[0].map((q) => ({ p: q.p.map((x, i) => x + q.v[i] * LATE), v: q.v })).sort((a, b) => dist(a.p, red.p) - dist(b.p, red.p))[0]; Object.assign(m, { t: sim.t, p: red.p, v: red.v, yaw: stick.yaw, near: dist(near.p, red.p) < 150 ? near : null }); let [x, y, brake] = PILOTS[name](m);
      if (name !== 'in circles') { if (air(red.p, m.yaw) < 70) x = m.side = m.side || (air(red.p, m.yaw - 0.9) > air(red.p, m.yaw + 0.9) ? 1 : -1); else m.side = 0; } // everybody sees the edge coming
      stick.x = x; stick.y = red.p[2] < 18 ? Math.max(y, 0.5) : red.p[2] > 100 ? Math.min(y, -0.5) : y; stick.brake = !!brake; stick.step(red.v, DT * 2);
    }
    sim.step();
  }
  return { secs: sim.took.length ? sim.took[0].s : CAP, moments: digest(unpack(pack(A.brain.notes.rows))) };
}
const names = Object.keys(PILOTS), mean = (L) => L.reduce((a, b) => a + b, 0) / L.length, give = (L) => { const m = mean(L); return Math.sqrt(L.reduce((a, x) => a + (x - m) ** 2, 0)) / L.length; };
function test(what, bookFor) { // everybody flies EACH times in skies they've never been in
  const all = []; const each = names.map((n) => { const T = []; for (let k = 0; k < EACH; k++) T.push(flight(n, FROM + k, bookFor(n)).secs); all.push(...T); return mean(T); }); all.sort((a, b) => a - b);
  console.log(`${what}: ${mean(all).toFixed(2)} s, give or take ${give(all).toFixed(2)}, half within ${all[all.length >> 1].toFixed(1)}, ${all.length} flights\n   ${names.map((n, i) => `${n} ${each[i].toFixed(1)}`).join(', ')}`);
}
test('With common sense only', () => NOBODY());
const r = mulberry32(99), own = Object.fromEntries(names.map((n) => [n, []])); let book = NOBODY(), k = 1;
for (const stop of [12, 60]) { // now they learn, one flight after the other, by whoever comes along
  const seen = []; while (book.n < stop) { const n = names[Math.floor(r() * names.length)], f = flight(n, k++, book); if (f.moments.length) seen.push(guess(book.b, f.moments)); book = learn(book, f.moments); }
  console.log(`   (they guessed those flights ${Math.exp(mean(seen)).toFixed(2)} times better than chance before learning from them)`); test(`After ${stop} flights`, () => book);
}
for (const n of names) while (own[n].length < 6) own[n].push(flight(n, 900 + own[n].length, book).moments);
test('And remembering six flights by the same pilot', (n) => { const q = Math.min(1, 3 / book.n); let b = { n: book.n, b: book.b.slice(), H: book.H.map((x) => x * q) }; for (const m of own[n]) b = learn(b, m, 1, 1); return b; });
