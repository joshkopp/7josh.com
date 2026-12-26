// The numbers on the page: the first Pincer against V2, with the same reds in the same skies. Run: node pincerv2/race.mjs [worlds] [seconds each] [cases]
import * as E from './engine.js';
const worlds = +process.argv[2] || 12, secs = +process.argv[3] || 300, NONE = new E.Habits({ w: new Array(176).fill(0), h: new Array(96).fill(0.25) });
const CASES = [35, 45, 50, 55].flatMap((red) => [[`red ${red} m/s, first Pincer`, { red, tell: false }], [`red ${red} m/s, V2`, { red }]]).concat([['red 55 m/s, V2 with no habits learned', { habits: NONE }], ['red 55 m/s, V2, each on its own', { team: false }], ['red 55 m/s, first Pincer, each on its own', { team: false, tell: false }], ['three reds at once, first Pincer', { reds: 3, tell: false }], ['three reds at once, V2', { reds: 3 }], ['six reds at once, first Pincer', { reds: 6, tell: false }], ['six reds at once, V2', { reds: 6 }]]);
const only = process.argv[4]; for (const [i, [name, o]] of CASES.entries()) {
  if (only && !only.split(',').includes(String(i))) continue; const L = [], t0 = process.cpuUsage().user;
  for (let k = 0; k < worlds; k++) { const s = new E.Sim({ seed: (301 + k) * 97 + 5, speed: 45, red: 55, ...o }); while (s.t < secs) s.step(); L.push(...s.over); }
  const n = L.length || 1, share = (how) => L.filter((x) => x.how === how).length / n, p = share('home'), T = L.filter((x) => x.how === 'caught').map((x) => x.s), m = T.reduce((a, b) => a + b, 0) / (T.length || 1);
  console.log(`${name}: ${(100 * p).toFixed(1)}% got through, give or take ${(100 * Math.sqrt((p * (1 - p)) / n)).toFixed(1)}, ${(100 * share('flat')).toFixed(1)}% ran out of battery, ${n} reds. A catch took ${m.toFixed(1)} s (${((process.cpuUsage().user - t0) / 1000 / worlds / secs).toFixed(0)} ms of computing per second)`);
}
