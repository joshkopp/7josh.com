// Does a drone obey physics? Run: node pincerv2/drone-test.mjs
import { Drone, DRONE, BODY, HOVER, RHO, g, grip } from './drone.js';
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
check('steady 2 m/s: speed', d.v[0], 2, 0.02);
check('steady 2 m/s: leans just enough to beat drag, deg', d.tilt * deg, Math.atan(((BODY.rotor + BODY.edge * 2) * 2) / (BODY.m * g)) * deg, 0.1); // slow and nearly level, only its edge and its props catch air
d = fresh(); let first = null, most = 0; fly(d, [3, 0, 0], 2, (t) => { if (first === null && d.v[0] > 0.1) first = t; most = Math.max(most, d.tilt * deg); });
console.log(`     asked for 3 m/s from a hover: ${(first * 1000).toFixed(0)} ms before it moves at 0.1 m/s, leans up to ${most.toFixed(0)} deg`);
let t3 = 0, x0 = d.p[0]; fly(d, [0, 0, 0], 2, (t) => { if (!t3 && d.v[0] < 0.1) t3 = t; });
console.log(`     asked to stop from 3 m/s: ${t3.toFixed(2)} s, ${(d.p[0] - x0).toFixed(2)} m`);
for (const lag of [0.02, 0.1]) { d = fresh({ lag }); fly(d, [2, 1, 0.5], 6); check(`stable with ${lag * 1000} ms motors, speed error`, Math.hypot(d.v[0] - 2, d.v[1] - 1, d.v[2] - 0.5), 0, 0.05); }
d = fresh(); d.q = [Math.cos(1.2), Math.sin(1.2), 0, 0]; d.mat(); fly(d, [0, 0, 0], 3); check('knocked over 137 deg: rights itself, tilt deg', d.tilt * deg, 0, 1);

// ---- against measurements of real parts (where they're from is in drone.js) ----
// the motor on its maker's test stand: rpm and grams at 20 to 100% throttle
for (const [rpm, gram] of [[12799, 211.7], [19412, 530.8], [23895, 814.8], [28746, 1186], [33459, 1586.4]]) check(`one prop at ${rpm} rpm: thrust, grams`, (BODY.kf * (rpm * Math.PI / 30) ** 2 / g) * 1000, gram, gram * (rpm < 15000 ? 0.1 : 0.045)); // (turning slowly, a real prop is a bit worse than its own formula)
check('its torque at full throttle, N m, from 41.2 A through a 1950KV motor', BODY.km * 3504 ** 2, ((41.18 - 1.5) * 30) / (1950 * Math.PI), 0.003);
check('all four flat out standing still, in times its weight', (4 * BODY.kf * 3504 ** 2) / (BODY.m * g), DRONE.power, 0.1);
// how thrust fades as a three-blade 5 inch prop screws forward, in a wind tunnel. J0: where it stops pushing
const J0 = 0.696, CT0 = 0.127; for (const [J, CT] of [[0.18, 0.1056], [0.3, 0.091], [0.421, 0.0663], [0.512, 0.0439], [0.6, 0.022]]) { d = fresh(); const w = 3000, u = (J / J0) * w * DRONE.pitch; d.motors.fill(w); d.v = [0, 0, u]; d.f.fill(1e9); d.set = { ...DRONE, lag: 1e9 }; d.physics(dt); check(`thrust at ${Math.round((100 * J) / J0)}% of the speed where it stops pushing, share of standing still`, d.thrust / (4 * BODY.kf * w * w), CT / CT0, 0.05); }
// and motor, battery and prop together: what's left flat out at speed. Solved here from the motor's voltage, current and resistance, step by step
for (const u of [15, 30, 45, 55]) { const KV = (1950 * Math.PI) / 30, Kt = 1 / KV, Rm = (24.6 - 3504 / KV) / 41.18; let a = 0, b = 6000; for (let i = 0; i < 50; i++) { const w = (a + b) / 2, x = u / w / DRONE.pitch; if (Kt * ((24.6 - w / KV) / Rm - 1.5) > BODY.km * w * w * (1 - 0.73 * x * x)) a = w; else b = w; } const x = u / a / DRONE.pitch; check(`flat out with ${u} m/s of air through the props, share of thrust left`, grip(DRONE, u), ((a / 3504) ** 2) * (1 - 0.36 * x - 0.64 * x * x), 0.01); }
// flat out and level: the speed where what's left of the thrust just holds it up and beats the drag
const sky = SKY.drone; let lo = 0; for (let v = 20; v < 90; v += 0.1) { let ok = false; for (let a = 0.3; a < 1.57 && !ok; a += 0.004) { const u = v * Math.sin(a), s = v * Math.cos(a), T = 0.92 * sky.power * BODY.m * g * grip(sky, u) - BODY.flat * v * u, D = (BODY.edge * v + BODY.rotor) * s; ok = T * Math.sin(a) - D * Math.cos(a) >= 0 && T * Math.cos(a) + D * Math.sin(a) >= BODY.m * g; } if (ok) lo = v; else break; }
d = fresh(sky); d.p[2] = 50; fly(d, [90, 0, 0], 15); check('flat out: top speed, m/s', Math.hypot(...d.v), lo, 1.5); check('  and how far it leans, deg', d.tilt * deg, 75, 12);
// drag: motors off, falling flat. Terminal speed from CdA by hand
d = fresh(); d.on = false; d.motors.fill(0); for (let i = 0; i < 480 * 12; i++) { d.physics(dt); d.w = [0, 0, 0]; } check('falling flat with the motors off: top speed, m/s', -d.v[2], Math.sqrt((2 * BODY.m * g) / (RHO * 0.014)), 0.3);
// battery: 6S 1300 mAh, 80% of it
d = fresh(); fly(d, [0, 0, 0], 20); console.log(`     hovering takes ${(d.used / 20).toFixed(0)} W, so a battery lasts ${(BODY.cell / (d.used / 20) / 60).toFixed(1)} min`); d = fresh(sky); fly(d, [90, 0, 0], 20); console.log(`     flat out takes ${(d.used / 20 / 1000).toFixed(1)} kW, so a battery lasts ${(BODY.cell / (d.used / 20)).toFixed(0)} s`);
// full stick at 50 m/s: how long until it's 3 m off its old course? (why.js tells people this number)
d = fresh(sky); d.p[2] = 50; fly(d, [50, 0, 0], 8); { const v = d.v[1], y = d.p[1]; let s = 0; fly(d, [55 * Math.cos(1.47), 55 * Math.sin(1.47), 0], 1.5, (t) => { if (!s && d.p[1] - y - v * t > 3) s = t; }); check('full stick at 50 m/s: 3 m off the old course after, s', s, 0.5, 0.04); }
let over = 0; d = fresh(sky); fly(d, [0, 0, -30], 0.8, () => { over = Math.max(over, d.tilt * deg); }); const down = d.v[2]; fly(d, [0, 0, 0], 3);
console.log(`     told to dive at 30 m/s: rolls to ${over.toFixed(0)} deg and pulls itself down to ${(-down).toFixed(0)} m/s in 0.8 s (falling alone gives ${(g * 0.8).toFixed(0)})`);
check('  then rights itself, tilt deg', d.tilt * deg, 0, 1); check('  and holds still, m/s', Math.hypot(...d.v), 0, 0.05);
// crashed, on its back, and still being told to chase something: it has to get upright before it can lean that way again
d = fresh(sky); d.p = [0, 0, R]; d.q = [Math.cos(1.45), Math.sin(1.45), 0, 0]; d.mat(); d.hits = 0.3; let again = null;
for (let i = 0; i < 480 * 10 && again === null; i++) { d.control([25, -18, 8], 0); d.physics(dt); if (d.p[2] < R) { d.p[2] = R; d.bump([0, 0, 1], R); } if (d.p[2] > 3) again = i * dt; }
console.log(`     crashed on its back while chasing: back in the air after ${again === null ? 'never' : again.toFixed(1) + ' s'}`); check('  which takes less than 5 s', again !== null && again < 5 ? 1 : 0, 1, 0);
if (bad) process.exit(1);
