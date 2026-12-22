// Does a drone obey physics? Run: node tag/drone-test.mjs
import { Drone, DRONE, BODY, HOVER, g } from './drone.js';
const dt = 1 / 480, deg = 180 / Math.PI;
let bad = 0;
const check = (what, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${got.toFixed(3)} (expect ${want.toFixed(3)})`); };
const fresh = (set = {}) => new Drone([0, 0, 0], 0, Object.assign({}, DRONE, set));
const fly = (d, want, secs, each) => { for (let i = 0; i < secs / dt; i++) { d.control(want, 0); d.physics(dt); if (each) each(i * dt); } };

let d = fresh(); d.motors.fill(HOVER); d.f.fill(BODY.kf * HOVER ** 2); for (let i = 0; i < 480; i++) d.physics(dt);
check('hover speed on all four motors holds height, m', d.p[2], 0, 1e-6);
d = fresh(); d.on = false; d.motors.fill(0); for (let i = 0; i < 48; i++) d.physics(dt);
check('motors off for 0.1 s: falls, m/s', d.v[2], -g * 0.1, 0.02);
d = fresh(); d.f.fill(BODY.kf * (HOVER * 1.2) ** 2); for (let i = 0; i < Math.round(DRONE.lag / dt); i++) d.physics(dt);
check('motor covers 63% of a change in one lag', (d.motors[0] - HOVER) / (HOVER * 0.2), 0.632, 0.01);
d = fresh(); d.motors = [1.05, 0.95, 1.05, 0.95].map((k) => k * HOVER); d.f = d.motors.map((w) => BODY.kf * w * w); for (let i = 0; i < 48; i++) d.physics(dt);
check('counter-clockwise pair faster: yaws clockwise, rad/s', d.w[2], (-BODY.km * 0.4 * HOVER ** 2 * 0.1) / BODY.I[2], 0.01);
d = fresh(); fly(d, [2, 0, 0], 4);
const D = BODY.lin + DRONE.quad * 2;
check('steady 2 m/s: speed', d.v[0], 2, 0.02);
check('steady 2 m/s: leans just enough to beat drag, deg', d.tilt * deg, Math.atan((D * 2) / (BODY.m * g)) * deg, 0.2);
d = fresh(); let first = null, most = 0; fly(d, [3, 0, 0], 2, (t) => { if (first === null && d.v[0] > 0.1) first = t; most = Math.max(most, d.tilt * deg); });
console.log(`     asked for 3 m/s from a hover: ${(first * 1000).toFixed(0)} ms before it moves at 0.1 m/s, leans up to ${most.toFixed(0)} deg`);
let t3 = 0, x0 = d.p[0]; fly(d, [0, 0, 0], 2, (t) => { if (!t3 && d.v[0] < 0.1) t3 = t; });
console.log(`     asked to stop from 3 m/s: ${t3.toFixed(2)} s, ${(d.p[0] - x0).toFixed(2)} m`);
for (const lag of [0.02, 0.1]) { d = fresh({ lag }); fly(d, [2, 1, 0.5], 6); check(`stable with ${lag * 1000} ms motors, speed error`, Math.hypot(d.v[0] - 2, d.v[1] - 1, d.v[2] - 0.5), 0, 0.05); }
d = fresh(); d.q = [Math.cos(1.2), Math.sin(1.2), 0, 0]; d.mat(); fly(d, [0, 0, 0], 3); check('knocked over 137 deg: rights itself, tilt deg', d.tilt * deg, 0, 1);
if (bad) process.exit(1);
