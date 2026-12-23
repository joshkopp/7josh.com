// The numbers on the page: the old pincer against the tell, in the same skies. Run: node tell/race.mjs [worlds] [seconds each]
import * as E from './engine.js';
const worlds = +process.argv[2] || 12, secs = +process.argv[3] || 300, NONE = new E.Habits({ w: new Array(176).fill(0), h: new Array(96).fill(0.25) });
const CASES = [35, 45, 55, 60].flatMap((red) => [[`red ${red} m/s, old pincer`, { red, tell: false }], [`red ${red} m/s, the tell`, { red }]]).concat([['red 55 m/s, the tell with no habits learned', { habits: NONE }], ['red 55 m/s, the tell, each on its own', { team: false }], ['red 55 m/s, old way, each on its own', { team: false, tell: false }]]);
const only = process.argv[4]; for (const [i, [name, o]] of CASES.entries()) {
  if (only && !only.split(',').includes(String(i))) continue; const T = [], t0 = process.cpuUsage().user; let open = 0;
  for (let k = 0; k < worlds; k++) { const s = new E.Sim({ seed: (301 + k) * 97 + 5, speed: 45, red: 55, ...o }); while (s.t < secs) s.step(); T.push(...s.took.map((x) => x.s)); for (const b of s.balls) if (b.kind === 'red') open += s.t - b.upAt; }
  const n = T.length || 1, m = (T.reduce((a, b) => a + b, 0) + open) / n, se = Math.sqrt(T.reduce((a, b) => a + (b - m) ** 2, 0) / n / n); // the ones still flying at the end count too
  console.log(`${name}: ${m.toFixed(2)} s a catch, give or take ${se.toFixed(2)} (${T.length} catches, ${((process.cpuUsage().user - t0) / 1000 / worlds / secs).toFixed(0)} ms of computing per second)`);
}
