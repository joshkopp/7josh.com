// Pincer V2's memory (Supabase Edge Function "pincer-land"). When somebody's escape flight is over, the page sends what A wrote down about
// it. This checks that it could be a real flight, works out how well A and B saw it coming, learns from it, and puts both away. It runs the
// very same learning code as the page, and the page can only read the result, never change it.
import { NOBODY, K, pack, unpack } from '../people.js';
import { digest, guess, learn } from '../learn.js';
import { PAD, RING } from '../geom.js';

const HOST = Deno.env.get('SUPABASE_URL'), KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', VERSION = 2;
const SITES = (Deno.env.get('PINCER_SITES') || 'https://7josh.com,https://www.7josh.com').split(',');
const rpc = async (name: string, args: unknown) => {
  const r = await fetch(`${HOST}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: KEY, authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${name}: ${r.status}`); return await r.json();
};

type Flight = { who: string; secs: number; how: string; near: number; notes: string };
// Could this be a real flight? Says what's wrong with it, or nothing. rows: see Notes in people.js
const wrong = (f: Flight, rows: number[][]): string => {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(f.who)) return 'who'; if (!(f.secs >= 1.5 && f.secs <= 900) || !['caught', 'home', 'flat', 'left'].includes(f.how)) return 'secs'; if (!(f.near >= 0 && f.near < 1500) || (f.how === 'home') !== (f.near === 0)) return 'near';
  const n = rows.length, last = rows[n - 1]; if (n < 8 || n > 900) return 'length'; let odd = 0; if (rows[0][0] < 0 || last[0] > f.secs + 0.6 || Math.min(f.secs, 88) - last[0] > (f.how === 'left' ? 6 : 2.5)) return 'times'; // A stops writing after 900 lines, that's 90 s
  const out = (r: number[], c: number) => Math.abs(r[c] - 200) > 900 || Math.abs(r[c + 1] - 130) > 900 || r[c + 2] < -9 || r[c + 2] > 700, pad = (r: number[], c = 1) => Math.hypot(r[c] - PAD[0], r[c + 1] - PAD[1], r[c + 2] - PAD[2]); let off = 0; // nothing gets further than that on one battery and comes back
  for (let i = 0; i < n; i++) {
    const r = rows[i], q = rows[i - 1], fast = Math.hypot(r[4], r[5], r[6]); if (Math.hypot(r[10], r[11], r[12]) > 65 || Math.hypot(r[16], r[17], r[18]) > 65) return 'speed'; if (out(r, 7) || (r[16] || r[17] || r[18] ? out(r, 13) : false)) return 'place'; if (fast > 80 || out(r, 1)) off++;
    if (q) { const dt = r[0] - q[0]; if (dt < 0.05) return 'times'; if (dt < 0.2) odd += [1, 7].filter((c) => Math.hypot(r[c] - q[c] - r[c + 3] * dt, r[c + 1] - q[c + 1] - r[c + 4] * dt, r[c + 2] - q[c + 2] - r[c + 5] * dt) > 5).length; }
  }
  if (off > 3 + n * 0.05) return 'place';
  if (odd > n * 0.2) return 'path'; if (rows[0][0] < 2 && rows.slice(0, 9).filter((r) => pad(r) < 150).length > 6) return 'start'; const reach = Math.min(...rows.map((r) => pad(r))); if (f.near < reach - RING - 12 - 60 * Math.max(0, f.secs - last[0])) return 'near'; // it starts far away, and what A saw has to fit how near it says it got
  if (f.how === 'caught' && f.secs < 88) { const near = Math.min(...[7, 13].map((c) => Math.hypot(last[1] - last[c], last[2] - last[c + 1], last[3] - last[c + 2]))); if (near > 14 + 110 * (f.secs - last[0])) return 'catch'; } return '';
};
async function put(f: Flight, dry: boolean) {
  const rows = unpack(f.notes) as number[][], no = wrong(f, rows); if (no) return { no }; const moments = digest(rows), some = moments.length > 2;
  for (let k = 0; k < 12; k++) { // somebody else's flight may get in first. Then learn from this one again, on top of theirs
    if (k) await new Promise((r) => setTimeout(r, 40 + 60 * k * Math.random()));
    const { n, book, mine } = await rpc('pincer_land_take', { p_who: f.who }), was = book?.b?.length === K ? book : { ...NOBODY(), n }, // (after a change to what they look at, the old numbers mean nothing any more)
      seen = some ? +guess(was.b, moments).toFixed(4) : null, sense = some ? +guess(NOBODY().b, moments).toFixed(4) : null;
    const now = learn(was, moments, 1 / (1 + mine / 6)); // one person who flies a lot shouldn't drown out everybody else
    const got = await rpc('pincer_land_save', { p_n: n, p_book: now, p_who: f.who, p_secs: f.secs, p_how: f.how, p_near: f.near, p_seen: seen, p_sense: sense, p_version: VERSION, p_notes: f.notes, p_dry: dry }); if (!got.again) return { ...got, seen, sense };
  }
  return { no: 'busy' };
}
// Open this function's address to see if everything still works: it makes a flight up, goes through all of it and undoes it again
const check = async () => {
  const t0 = performance.now(), rows = Array.from({ length: 60 }, (_, i) => { const t = 0.5 + i / 10; return [t, 390 - 40 * t, 130 + 15 * Math.sin(t), 60, -40, 15 * Math.cos(t), 0, 60 + 20 * t, 120, 60, 20, 0, 0, 60 + 15 * t, 150, 60, 15, 0, 0]; });
  const got = await put({ who: '00000000-0000-4000-8000-000000000000', secs: 6.6, how: 'left', near: 110, notes: pack(rows) }, true); return { ok: !got.no, no: got.no, flights: got.n && got.n - 1, seen: got.seen, ms: Math.round(performance.now() - t0) };
};
Deno.serve(async (req: Request) => {
  const from = req.headers.get('origin') || '', head = { 'access-control-allow-origin': SITES.includes(from) ? from : SITES[0], 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', vary: 'origin', 'content-type': 'application/json', 'cache-control': 'no-store' };
  const say = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: head }); if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
  try {
    if (req.method !== 'POST') return say(await check());
    const text = await req.text(); if (text.length > 70000) return say({ no: 'too long' }, 413); let q; try { q = JSON.parse(text); } catch { return say({ no: 'not a flight' }, 400); } if (typeof q?.notes !== 'string' || !/^[A-Za-z0-9+/=]*$/.test(q.notes) || typeof q.who !== 'string') return say({ no: 'notes' }, 400);
    const got = await put({ who: q.who, secs: +(+q.secs).toFixed(2), how: String(q.how), near: +q.near, notes: q.notes }, q.dry === true); return say(got, got.no ? 400 : 200);
  } catch (e) { console.error(e); return say({ no: 'something broke' }, 500); }
});
