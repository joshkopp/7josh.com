// Does a drone obey physics? Run: node pincerv2/drone-test.mjs
import { Drone, DRONE, BODY, HOVER, g } from './drone.js';
import { SKY, R } from './geom.js';
const dt = 1 / 480, deg = 180 / Math.PI;
let bad = 0;
const check = (what, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${got.toFixed(3)} (expect ${want.toFixed(3)})`); };
const fresh = (set = {}) => new Drone([0, 0, 0], 0, Object.assign({}, DRONE, set));
const fly = (d, want, secs, each) => { for (let i = 0; i < secs / dt; i++) { d.control(want, 0); d.physics(dt); if (each) each(i * dt); } };

let d = fresh(); d.motors.fill(HOVER); d.f.fill(BODY.kf * HOVER ** 2); for (let i = 0; i < 480; i++) d.physics(dt);
check('hover speed on all four motors holds height, m', d.p[2], 0, 1e-6);
d = fresh(); d.on = false; d.motors.fill(0); for (let i = 0; i < 48; i++) d.physics(dt);
check('motors off for 0.1 s: falls, m/s', d.v[2], -g * 0.1, 0.02);
d = fresh(); d.f.fill(BODY.kf * (HOVER * 1.2) ** 2); const n = Math.round(DRONE.lag / dt); for (let i = 0; i < n; i++) { d.physics(dt); d.v = [0, 0, 0]; }
check('motor covers 63% of a change in one lag', (d.motors[0] - HOVER) / (HOVER * 0.2), 1 - Math.exp((-n * dt) / DRONE.lag), 0.005);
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

// props lose grip as air rushes through them: thrust = kf * w * (w - u / pitch)
d = fresh(); { const w = 2200, u = 10, each = BODY.kf * w * (w - u / DRONE.pitch); d.motors.fill(w); d.v = [0, 0, u]; d.f.fill(each); d.physics(dt); check('climbing at 10 m/s: thrust left, N', d.thrust, 4 * each, 0.01); check('  which is this share of standing still', d.thrust / (4 * BODY.kf * w * w), 1 - u / DRONE.pitch / w, 0.005); }
// racing drone flat out and level: the speed where what's left of its thrust just holds it up and beats the drag
const sky = SKY.drone, spin = Math.sqrt((sky.power * BODY.m * g) / 4 / BODY.kf); let lo = 20, hi = 100;
for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2, drag = (BODY.lin + sky.quad * v) * v, need = Math.hypot(drag, BODY.m * g), lean = drag / need, have = 0.92 * sky.power * BODY.m * g * (1 - (v * lean) / sky.pitch / spin); if (have > need) lo = v; else hi = v; }
d = fresh(sky); fly(d, [90, 0, 0], 12); check('sky drone flat out: top speed, m/s', Math.hypot(...d.v), lo, 1.5);
let over = 0; d = fresh(sky); fly(d, [0, 0, -30], 0.8, () => { over = Math.max(over, d.tilt * deg); }); const down = d.v[2]; fly(d, [0, 0, 0], 3);
console.log(`     told to dive at 30 m/s: rolls to ${over.toFixed(0)} deg and pulls itself down to ${(-down).toFixed(0)} m/s in 0.8 s (falling alone gives ${(g * 0.8).toFixed(0)})`);
check('  then rights itself, tilt deg', d.tilt * deg, 0, 1); check('  and holds still, m/s', Math.hypot(...d.v), 0, 0.05);
// crashed, on its back, and still being told to chase something: it has to get upright before it can lean that way again
d = fresh(sky); d.p = [0, 0, R]; d.q = [Math.cos(1.45), Math.sin(1.45), 0, 0]; d.mat(); d.hits = 0.3; let again = null;
for (let i = 0; i < 480 * 10 && again === null; i++) { d.control([25, -18, 8], 0); d.physics(dt); if (d.p[2] < R) { d.p[2] = R; d.bump([0, 0, 1], R); } if (d.p[2] > 3) again = i * dt; }
console.log(`     crashed on its back while chasing: back in the air after ${again === null ? 'never' : again.toFixed(1) + ' s'}`); check('  which takes less than 5 s', again !== null && again < 5 ? 1 : 0, 1, 0);
if (bad) process.exit(1);
