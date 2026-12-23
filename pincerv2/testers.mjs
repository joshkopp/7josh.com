// How long does anybody last in escape mode? Nine kinds of simple pilots fly red with the same stick a visitor gets, and see everything
// 0.3 s late, like a person. The numbers the page compares you to come from here. Run: node pincerv2/testers.mjs [flights each] [first] [names]
// Flights 1 to 100 are the ones A and B were tuned on, so it starts at 101
import * as E from './engine.js';
import { Stick } from './stick.js';
const { DT, ROOM, clamp, dist, dot, len, sub, mulberry32 } = E, LATE = 0.3, EACH = +process.argv[2] || 40, FROM = +process.argv[3] || 101, ONLY = process.argv[4]?.split(','), CAP = 180;
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), air = (p, a) => { const d = [Math.cos(a), Math.sin(a)]; return Math.min(...[0, 1].map((i) => (d[i] > 1e-3 ? (ROOM[i] - p[i]) / d[i] : d[i] < -1e-3 ? -p[i] / d[i] : 1e9))); };
// m: what a pilot has in its head: the time, itself (p, v, yaw), the nearest tagger as it looked 0.3 s ago, and a few notes. Out: stick right, stick up, brake
const away = (m) => { const e = sub(m.p, m.near.p); return turn(Math.atan2(e[1], e[0]) - m.yaw); };
const PILOTS = {
  'straight on': () => [0, 0, 0], 'in circles': () => [1, 0, 0], 'wide turns': () => [0.5, 0, 0], 'climbing turns': (m) => [0.45, 0.35 * Math.sin(m.t * 0.9), 0], weaving: (m) => [Math.sin(m.t * 3.5), 0.5 * Math.sin(m.t * 2.1), 0],
  random: (m) => { if (m.t > m.next) { m.next = m.t + 0.35 + 0.5 * m.r(); m.a = [m.r() < 0.5 ? -1 : 1, m.r() * 2 - 1, m.r() < 0.15 ? 1 : 0]; } return m.a; },
  'running away': (m) => (m.near ? [clamp(-away(m) * 1.2, -1, 1), clamp((m.p[2] - m.near.p[2]) / 20, -1, 1) * 0.6, 0] : [0, 0, 0]),
  'dodging late': (m) => {
    if (!m.near) return [0, 0, 0]; if (m.t < m.hold) return m.a; const e = sub(m.p, m.near.p), d = len(e), shut = dot(sub(m.near.v, m.v), e) / d; if ((d - 3) / Math.max(shut, 11) > 0.85) return [clamp(-away(m), -1, 1), 0, 0];
    m.a = [dot(m.near.v, [Math.sin(m.yaw), -Math.cos(m.yaw), 0]) > 0 ? -1 : 1, m.r() < 0.5 ? 0.7 : -0.7, shut > 30 && m.r() < 0.4 ? 1 : 0]; m.hold = m.t + 0.45; return m.a;
  },
  'a nervous thumb': (m) => { if (m.t > m.next) { m.next = m.t + 0.25 + 0.7 * m.r(); const q = PILOTS['running away'](m); m.a = [clamp(q[0] * 0.7 + (m.r() * 2 - 1) * 0.9, -1, 1), clamp(q[1] * 0.5 + (m.r() * 2 - 1) * 0.8, -1, 1), m.r() < 0.08 ? 1 : 0]; } m.x += (m.a[0] - m.x) * 0.25; m.y += (m.a[1] - m.y) * 0.25; return [m.x, m.y, m.a[2]]; },
};
const every = [];
for (const [name, fly] of Object.entries(PILOTS)) {
  if (ONLY && !ONLY.includes(name)) continue; const T = [];
  for (let k = FROM; k < FROM + EACH; k++) {
    const sim = new E.Sim({ seed: k * 131 + 7, speed: 45, red: 55, person: true }), red = sim.balls.find((b) => b.kind === 'red'), [A, B] = sim.balls, stick = (sim.stick = new Stick(Math.atan2(red.p[1] - (A.p[1] + B.p[1]) / 2, red.p[0] - (A.p[0] + B.p[0]) / 2))), late = [], m = { next: 0, hold: 0, a: [0, 0, 0], x: 0, y: 0, side: 0, r: mulberry32(k * 7 + 1) };
    while (sim.t < CAP && !sim.took.length) {
      late.push([A, B].map((b) => ({ p: b.p.slice(), v: b.v.slice() }))); if (late.length > LATE / DT) late.shift();
      if (sim.tick % 2 === 0) {
        const near = late[0].map((q) => ({ p: q.p.map((x, i) => x + q.v[i] * LATE), v: q.v })).sort((a, b) => dist(a.p, red.p) - dist(b.p, red.p))[0]; Object.assign(m, { t: sim.t, p: red.p, v: red.v, yaw: stick.yaw, near: dist(near.p, red.p) < 150 ? near : null }); let [x, y, brake] = fly(m);
        if (name !== 'in circles') { if (air(red.p, m.yaw) < 70) x = m.side = m.side || (air(red.p, m.yaw - 0.9) > air(red.p, m.yaw + 0.9) ? 1 : -1); else m.side = 0; } // everybody sees the edge coming
        stick.x = x; stick.y = red.p[2] < 18 ? Math.max(y, 0.5) : red.p[2] > 100 ? Math.min(y, -0.5) : y; stick.brake = !!brake; stick.step(red.v, DT * 2);
      }
      sim.step();
    }
    T.push(sim.took.length ? sim.took[0].s : CAP);
  }
  every.push(...T); T.sort((a, b) => a - b); console.log(`${name.padEnd(16)} ${(T.reduce((a, b) => a + b, 0) / T.length).toFixed(1)} s on average, longest ${T[T.length - 1].toFixed(1)}`);
}
every.sort((a, b) => a - b); console.log(JSON.stringify(every.map((x) => +x.toFixed(2))));
