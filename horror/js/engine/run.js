/* what carries over from night to night: loose matches, charms, and the ways you make it worse for yourself */
const KEY = 'match20.purse', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
export const purse = Object.assign({ m: 0, own: [], on: [], bad: [] }, read());
export const bank = () => { try { localStorage.setItem(KEY, JSON.stringify(purse)); } catch (e) { } };
/* id, name, what it does, price */
export const CHARMS = [
  ['shoes', 'Soft shoes', 'Your footsteps carry half as far.', 15],
  ['lungs', 'Deep breath', 'Run for longer, and get your breath back sooner.', 15],
  ['wick', 'Long wick', 'Torches, oil and candles last longer and reach further.', 20],
  ['hands', 'Quick hands', 'Anything you hold a button for takes less time.', 20],
  ['magpie', 'Magpie', 'Loose matches shine through walls, and there\u2019s one more of them.', 25],
  ['watch', 'Slow watch', 'Clocks that run against you run a bit slower.', 30],
  ['neck', 'Cold neck', 'The picture goes dark on the side it\u2019s coming from.', 35],
  ['second', 'Second strike', 'Once a night, getting caught isn\u2019t the end.', 60]
];
export const CURSES = [
  ['damp', 'Damp matches', 'Your light is weak and it flickers.'],
  ['quick', 'Short fuse', 'Whatever is after you is quicker.'],
  ['thick', 'Thick air', 'Fog. You see about half as far.'],
  ['quiet', 'No help', 'No hints, and nobody tells you what to do.']
];
export const SLOTS = 2;
/* tonight */
export const run = { night: 1, charms: new Set(), curses: new Set() };
export const charm = id => run.charms.has(id), curse = id => run.curses.has(id);
export function tonight(night, o = {}) { run.night = Math.min(6, Math.max(1, night || 1)); run.charms = new Set(o.charms ?? purse.on); run.curses = new Set(o.curses ?? purse.bad); }
/* what a night pays */
export const pay = (won, got, extra = 0) => Math.round(((won ? 3 + Math.min(run.night, 6) : 0) + got + extra) * (1 + run.curses.size * .5));
/* how far someone has got in one box. d is their record for it */
export const cleared = (d, n) => n === 1 ? !!(d?.nights?.[1]?.w || (d?.won > 0 && !d?.nights)) : !!d?.nights?.[n]?.w;
export const count = d => [1, 2, 3, 4, 5].filter(n => cleared(d, n)).length;
/* a night opens when the one before it is done, or has beaten you three times */
export const open = (d, n) => n === 1 || cleared(d, n - 1) || (d?.nights?.[n - 1]?.n || 0) >= 3 && n < 6;
export const next = d => { for (let n = 1; n < 6; n++) if (!cleared(d, n)) return n; return 6; };
