// Does learning from people's flights really help A and B? There's no way to measure that on real people beforehand, so this uses the twelve
// kinds of simulated ones in pilots.mjs. First A and B guard against them knowing nothing but common sense. Then they learn from A's notes
// about some flights, exactly like on the page, and try again in new skies.
// Run: node pincerv2/learn/school.mjs [flights each] [first sky]
import * as E from '../engine.js';
import { NOBODY } from '../people.js';
import { digest, guess, learn } from '../learn.js';
import { flight, names } from './pilots.mjs';
const EACH = +process.argv[2] || 24, FROM = +process.argv[3] || 5001, mean = (L) => L.reduce((a, b) => a + b, 0) / L.length;
function test(what, bookFor) { // everybody flies EACH times in skies they've never been in
  const all = [], each = names.map((n) => { const T = []; for (let k = 0; k < EACH; k++) T.push(flight(n, FROM + k, bookFor(n))); all.push(...T.map(({ how, secs }) => ({ how, secs }))); return mean(T.map((x) => (x.how === 'home' ? 100 : 0))); }), p = mean(all.map((x) => (x.how === 'home' ? 1 : 0)));
  console.log(`${what}: ${(100 * p).toFixed(1)}% landed, give or take ${(100 * Math.sqrt((p * (1 - p)) / all.length)).toFixed(1)}, ${mean(all.map((x) => (x.how === 'flat' ? 100 : 0))).toFixed(0)}% ran out of battery, ${mean(all.map((x) => x.secs)).toFixed(1)} s each, ${all.length} flights\n   ${names.map((n, i) => `${n} ${each[i].toFixed(0)}%`).join(', ')}`);
}
test('With common sense only', () => NOBODY());
const r = E.mulberry32(99), own = Object.fromEntries(names.map((n) => [n, []])); let book = NOBODY(), k = 1; const moments = (n, k, b) => digest(flight(n, k, b).rows);
for (const stop of [12, 60]) { // now they learn, one flight after the other, by whoever comes along
  const seen = []; while (book.n < stop) { const m = moments(names[Math.floor(r() * names.length)], k++, book); if (m.length) seen.push(guess(book.b, m)); book = learn(book, m); }
  console.log(`   (they guessed those flights ${Math.exp(mean(seen)).toFixed(2)} times better than chance before learning from them)`); test(`After ${stop} flights`, () => book);
}
for (const n of names) while (own[n].length < 6) own[n].push(moments(n, 900 + own[n].length, book));
test('And remembering six flights by the same pilot', (n) => { const q = Math.min(1, 3 / book.n); let b = { n: book.n, b: book.b.slice(), H: book.H.map((x) => x * q) }; for (const m of own[n]) b = learn(b, m, 1, 1); return b; });
