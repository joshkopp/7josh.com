// What A and B remember from one escape flight to the next: what everybody taught them, and you.
//
// When a flight is over, A's notes about it (people.js) get learned from right here in your browser, so they're wiser the very next time.
// Then they go to the server, which does the same for everybody. What gets sent: those notes, how long it lasted, and a random number that
// says it's the same browser again. No name, nothing you typed, not what your thumb did. There's a switch for it in the settings.
import { NOBODY, K, pack, unpack } from './people.js';
import { digest, guess, learn } from './learn.js';
const HOST = 'https://nvfxdzxdlizznrknmunl.supabase.co', KEY = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC'; // the public key, it only opens pincer_now()
const REAL = /^(www\.)?7josh\.com$/.test(location.hostname) && !navigator.webdriver && !new URLSearchParams(location.search).has('test'); // tests and copies of this page don't count as people
const MINE = 8, WORTH = 3; // flights of yours it keeps, and how many of those everybody else together counts as much as
const fine = (q) => q && Array.isArray(q.b) && q.b.length === K && Array.isArray(q.H) && q.H.length === (K * (K + 1)) / 2 && q.b.every(Number.isFinite) && q.H.every(Number.isFinite);

export class Memory {
  // box: { get(), put(object) }, where things are kept in this browser. changed: called when there's something new to show
  constructor(box, changed) {
    this.box = box; this.changed = changed; const kept = box.get(); this.on = !kept.off; this.all = null; this.asked = null; this.mine = []; this.last = null; this.book = NOBODY(); // book: what they go by next time
    if (this.on) for (const s of kept.mine || []) try { this.mine.push(digest(unpack(s))); } catch { /* from an older version */ } this.mix();
  }
  // everybody first, then your own flights on top. All the others together are only worth three of yours, because nobody flies more like you than you
  mix() {
    const from = fine(this.all?.book) ? this.all.book : NOBODY(), k = Math.min(1, WORTH / Math.max(1, from.n)); let b = { n: from.n, b: from.b.slice(), H: from.H.map((x) => x * k) }; for (const m of this.mine) b = learn(b, m, 1, 1); this.book = b;
  }
  // what the server knows. Without it they start from common sense, and from you
  load() {
    return (this.asked = this.asked || fetch(`${HOST}/rest/v1/rpc/pincer_now`, { headers: { apikey: KEY } }).then((r) => (r.ok ? r.json() : null)).then((q) => { if (q && Array.isArray(q.times)) this.hear(q); }).catch(() => {}));
  }
  hear(q) { this.all = q; this.mix(); this.changed(); }
  // a flight is over. rows: A's notes, secs: how long it lasted, caught: or did you stop before that. Gives back how well they saw it coming: how many times better than chance
  over(rows, secs, caught, leaving = false) {
    this.last = null; if (!this.on || rows.length < 8 || secs < 1.5) return null; const notes = pack(rows), moments = digest(unpack(notes)); if (moments.length > 2) { this.last = { better: Math.exp(guess(this.book.b, moments)), sent: false }; this.mine.push(moments); if (this.mine.length > MINE) this.mine.shift(); if (!leaving) this.mix(); }
    const kept = this.box.get(), who = kept.who || crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)), mine = [...(kept.mine || []), notes].slice(-MINE); while (mine.join('').length > 9e4) mine.shift(); this.box.put({ who, mine }); // (older browsers have no randomUUID)
    if (REAL) fetch(`${HOST}/functions/v1/pincer-learn`, { method: 'POST', keepalive: leaving, headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ who, secs: +secs.toFixed(2), caught, notes }) }).then((r) => (r.ok ? r.json() : null)).then((q) => { if (!q || !Array.isArray(q.times)) return; if (this.last) this.last.sent = true; this.hear(q); }).catch(() => {});
    return this.last;
  }
  // and while you're still flying: how well are they doing with you, over the last few seconds?
  live(rows) { const m = digest(rows.slice(-45)); return m.length > 3 ? Math.exp(guess(this.book.b, m)) : null; }
  // the switch. Off means off: they forget your flights, and nothing gets sent any more
  turn(on) { this.on = on; if (on) this.box.put({ off: false }); else { this.box.put({ off: true, who: undefined, mine: undefined }); this.mine = []; this.last = null; } this.mix(); this.changed(); }
}

// ---------------- how long do people last? ----------------
// Some stop before anybody gets them. All that says is that they lasted at least that long, so count them until then and no further
// (Kaplan and Meier's way). times: tenths of a second, below zero for those. Gives back the share still flying after t seconds
export function lasts(times) {
  const T = times.map((x) => [Math.abs(x) / 10, x > 0]).sort((a, b) => a[0] - b[0]), S = []; let left = T.length, s = 1; for (let i = 0; i < T.length; ) { let j = i, d = 0; while (j < T.length && T[j][0] === T[i][0]) d += T[j++][1] ? 1 : 0; if (d) S.push([T[i][0], (s *= 1 - d / left)]); left -= j - i; i = j; }
  const still = (t) => { let q = 1; for (const [x, y] of S) { if (x > t) break; q = y; } return q; }, by = (share) => { for (const [x, y] of S) if (y <= 1 - share + 1e-9) return x; return null; }; return { n: T.length, still, by, longest: T.length ? T[T.length - 1][0] : 0 }; // by(0.5): when half were caught
}
