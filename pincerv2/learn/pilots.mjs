// Twelve kinds of simulated people, to see beforehand whether something works on somebody who isn't red's own pilot. They fly red with the same
// stick a visitor gets and see everything 0.3 s late, like a person. None of this ever goes into the real book: only real flights count.
import * as E from '../engine.js';
import { Stick } from '../stick.js';
import { pack, unpack } from '../people.js';
const { DT, PAD, clamp, dist, dot, len, sub, mulberry32, toPad } = E, LATE = 0.3, CAP = 90;
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// m: what a pilot has in its head: the time, itself (p, v, yaw), the nearest tagger as it looked 0.3 s ago, and a few notes. Out: stick right, stick up, brake
const to = (m, a, k = 1.4) => clamp(-turn(a - m.yaw) * k, -1, 1), home = (m) => Math.atan2(PAD[1] - m.p[1], PAD[0] - m.p[0]), down = (m, z) => clamp((z - m.p[2]) / 14, -1, 1), D = (m) => Math.hypot(PAD[0] - m.p[0], PAD[1] - m.p[1]);
const glide = (m, z) => (D(m) < 2.6 * m.p[2] + 45 ? clamp((-Math.atan2(m.p[2] - 4, D(m)) * 57.3) / 60, -1, 1) : down(m, z)); // come down in time
const away = (m) => { const e = sub(m.p, m.near.p); return Math.atan2(e[1], e[0]); }, off = (m) => (m.near ? dist(m.p, m.near.p) : 99), soon = (m) => { if (!m.near) return 9; const e = sub(m.p, m.near.p), d = len(e); return (d - 3) / Math.max(dot(sub(m.near.v, m.v), e) / d, 11); };
const past = (m) => m.near && turn(away(m) - home(m)) ** 2 < 1; // is the nearest one behind it by now?
const dodge = (m, x, y) => { if (m.t < m.hold) return m.a; if (soon(m) > 0.85) return [x, y, 0]; m.a = [dot(m.near.v, [Math.sin(m.yaw), -Math.cos(m.yaw), 0]) > 0 ? -1 : 1, m.r() < 0.5 ? 0.7 : -0.5, m.r() < 0.2 ? 1 : 0]; m.hold = m.t + 0.45; return m.a; };
export const PILOTS = {
  'straight for it': (m) => [to(m, home(m)), glide(m, 40), 0],
  'weaving in': (m) => [clamp(to(m, home(m)) + 0.8 * Math.sin(m.t * 3.2), -1, 1), clamp(glide(m, 40) + 0.4 * Math.sin(m.t * 2.1), -1, 1), 0],
  'round one side': (m) => { m.side = m.side || (m.r() < 0.5 ? 1 : -1); return dodge(m, to(m, home(m) + m.side * clamp((D(m) - 90) / 160, 0, 1.25)), glide(m, 35)); },
  'over the top': (m) => dodge(m, to(m, home(m)), glide(m, 130)),
  'low and fast': (m) => dodge(m, to(m, home(m)), glide(m, 7)),
  'dodging late': (m) => dodge(m, to(m, home(m)), glide(m, 45)),
  'getting them out first': (m) => { m.side = m.side || (m.r() < 0.5 ? 1 : -1); if (!m.go && (m.t > 9 || (off(m) < 45 && m.t > 5))) m.go = 1; return m.go ? dodge(m, to(m, home(m)), glide(m, 40)) : [to(m, home(m) + m.side * 1.6), down(m, 60), 0]; },
  random: (m) => { if (m.t > m.next) { m.next = m.t + 0.35 + 0.5 * m.r(); m.a = [clamp(to(m, home(m)) + (m.r() * 2 - 1) * 1.1, -1, 1), clamp(glide(m, 45) + (m.r() * 2 - 1) * 0.8, -1, 1), m.r() < 0.1 ? 1 : 0]; } return m.a; },
  'running away': (m) => (m.near && off(m) < 75 && !past(m) ? [to(m, away(m), 1.2), clamp((m.p[2] - m.near.p[2]) / 20, -0.6, 0.6), 0] : [to(m, home(m)), glide(m, 50), 0]),
  'a nervous thumb': (m) => { if (m.t > m.next) { m.next = m.t + 0.25 + 0.7 * m.r(); const q = PILOTS['running away'](m); m.a = [clamp(q[0] * 0.7 + (m.r() * 2 - 1) * 0.9, -1, 1), clamp(q[1] * 0.6 + (m.r() * 2 - 1) * 0.7, -1, 1), m.r() < 0.08 ? 1 : 0]; } m.x += (m.a[0] - m.x) * 0.25; m.y += (m.a[1] - m.y) * 0.25; return [m.x, m.y, m.a[2]]; },
  keys: (m) => { if (m.t > m.next) { m.next = m.t + (off(m) < 40 ? 0.2 + 0.3 * m.r() : 0.3 + 0.5 * m.r()); const x = to(m, home(m), 2), y = glide(m, 40), s = soon(m) < 1 ? (m.r() < 0.5 ? 1 : -1) : 0; m.a = [s || (Math.abs(x) > 0.4 ? Math.sign(x) : 0), Math.abs(y) > 0.4 ? Math.sign(y) : 0, s && m.r() < 0.15 ? 1 : 0]; } return m.a; },
  'brake and turn': (m) => { if (m.t > m.next) { if (off(m) < 35 && m.r() < 0.6) { m.a = [m.r() < 0.5 ? -1 : 1, 0, 1]; m.next = m.t + 0.5; } else { m.a = [to(m, home(m)), glide(m, 40), 0]; m.next = m.t + 0.15; } } return m.a; },
};
export const names = Object.keys(PILOTS);
// one flight in sky number k. Gives back how it went and what A wrote down. each: called after every step
export function flight(name, k, book, more = {}, each) {
  const sim = new E.Sim({ seed: k * 131 + 7, speed: 45, red: 55, person: true, people: book, ...more }), red = sim.balls.find((b) => b.kind === 'red'), [A, B] = sim.balls, stick = (sim.stick = new Stick(Math.atan2(red.v[1], red.v[0] || -1))), late = [], m = { next: 0, hold: 0, a: [0, 0, 0], x: 0, y: 0, side: 0, r: mulberry32(k * 7 + 1) };
  stick.yaw = red.drone.yaw;
  while (sim.t < CAP && !sim.over.length) {
    late.push([A, B].map((b) => ({ p: b.p.slice(), v: b.v.slice() }))); if (late.length > LATE / DT) late.shift();
    if (sim.tick % 2 === 0) {
      const near = late[0].map((q) => ({ p: q.p.map((x, i) => x + q.v[i] * LATE), v: q.v })).sort((a, b) => dist(a.p, red.p) - dist(b.p, red.p))[0]; Object.assign(m, { t: sim.t, p: red.p, v: red.v, yaw: stick.yaw, near: dist(near.p, red.p) < 150 ? near : null }); let [x, y, brake] = PILOTS[name](m);
      stick.x = x; stick.y = red.p[2] < 6 && toPad(red.p) > 60 ? Math.max(y, 0.3) : y; stick.brake = !!brake; stick.step(red.v, DT * 2);
    }
    sim.step(); if (each) each(sim, red);
  }
  const o = sim.over[0] || { how: 'flat', s: CAP, nearest: 999, left: 0, by: -1 }; return { ...o, secs: o.s, sim, rows: A.brain.notes ? unpack(pack(A.brain.notes.rows)) : [] };
}
