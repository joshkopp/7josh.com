// The page around the drops: links, the "used by" count, moving around.
import { play } from './demos.js';
import { play as playSpacion } from './demo-spacion.js';
const d = document, html = d.documentElement, $ = id => d.getElementById(id), fine = matchMedia('(pointer: fine)').matches;

/* WhatsApp number is stored reversed so bots skip it */
d.querySelectorAll('a[data-n]').forEach(a => { a.href = 'https://wa.me/' + [...a.dataset.n].reverse().join(''); });

/* used by: site visitors + accounts + YouTube subscribers, the same total as joshkoppanalil.com, kept up to date while the page is open.
   GoatCounter's visitor total is up to four hours old. So anybody who walks in while you're here (or did in the last hours) is counted
   on top until it has caught up. Who's here goes over a Supabase channel, and all it knows about anybody is a random number */
{
  const SB = 'nvfxdzxdlizznrknmunl.supabase.co', KEY = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC', MONYX = 40, YT = 1483, HOUR = 36e5, num = $('num'), each = $('each'), first = each.textContent, now = () => Date.now();
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
  const mem = { site: 0, accts: 0, more: [], ...get('people7', {}) }; let shown = 0; mem.more = mem.more.filter(t => now() - t < 4.5 * HOUR);
  const show = () => { put('people7', mem); if (!mem.site || !mem.accts) return; const n = YT + mem.site + mem.accts + mem.more.length; if (n === shown) return; shown = n; num.textContent = n.toLocaleString('en-US'); window.peopleCount = n; dispatchEvent(new Event('people')); each.hidden = n > 9000; };
  const site = () => fetch('https://joshkopp.goatcounter.com/counter/TOTAL.json', { cache: 'no-store' }).then(r => r.json()).then(j => { const n = (parseInt(String(j.count).replace(/\D/g, ''), 10) || 0) + 359; if (n < 360) return; if (mem.site && n > mem.site) mem.more.splice(0, n - mem.site); mem.site = n; });
  const accts = () => fetch(`https://${SB}/rest/v1/profiles?select=id`, { method: 'HEAD', cache: 'no-store', headers: { apikey: KEY, Prefer: 'count=exact' } }).then(r => { const m = /\/(\d+)$/.exec(r.headers.get('content-range') || ''); if (m) mem.accts = +m[1] + MONYX; });
  let asked = 0; const ask = () => { if (d.hidden || now() - asked < 5e4) return; asked = now(); Promise.allSettled([site(), accts()]).then(show); }; ask(); setInterval(ask, 6e4);

  // who's here right now
  const id = get('id7') || Math.random().toString(36).slice(2, 12), fresh = now() - get('last7', 0) > 8 * HOUR, met = new Set([id]); put('id7', id); put('last7', now()); if (fresh) { mem.more.push(now()); show(); }
  let ws = null, beat = 0, wait = 2e3, bye = 0; const here = new Map(), say = () => { const n = here.size; each.textContent = first + (n > 1 ? ` ${n} are here right now.` : n ? ' You’re here right now.' : ''); };
  const join = () => {
    if (ws || d.hidden || !window.WebSocket) return; const T = 'realtime:7josh', s = ws = new WebSocket(`wss://${SB}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`); let ref = 0; const send = (topic, event, payload) => { if (s.readyState === 1) s.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: '1' })); };
    s.onopen = () => { send(T, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: id, enabled: true }, postgres_changes: [], private: false } }); beat = setInterval(() => send('phoenix', 'heartbeat', {}), 25e3); };
    s.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } const { event, payload: p } = m; if (event === 'phx_reply' && m.ref === '1') { if (p.status !== 'ok') { s.close(); return; } wait = 2e3; send(T, 'presence', { type: 'presence', event: 'track', payload: { fresh } }); }
      if (event === 'presence_state') { here.clear(); for (const k in p) { here.set(k, p[k].metas?.length || 1); met.add(k); } say(); }
      if (event === 'presence_diff') { // the same browser can be here twice, in two tabs
        for (const k in p.joins || {}) { const M = p.joins[k].metas || []; here.set(k, (here.get(k) || 0) + M.length); if (!met.has(k)) { met.add(k); if (M.some(q => q.fresh)) { mem.more.push(now()); show(); } } }
        for (const k in p.leaves || {}) { const n = (here.get(k) || 0) - (p.leaves[k].metas || []).length; n > 0 ? here.set(k, n) : here.delete(k); } say(); } };
    s.onclose = () => { clearInterval(beat); if (ws === s) ws = null; here.clear(); say(); if (!d.hidden) setTimeout(join, wait = Math.min(wait * 2, 12e4)); };
  };
  join(); d.addEventListener('visibilitychange', () => { clearTimeout(bye); if (d.hidden) bye = setTimeout(() => ws?.close(), 3e4); else { join(); ask(); } });
}

{ const still = matchMedia('(prefers-reduced-motion: reduce)').matches; play(still); playSpacion(still); }

if (html.classList.contains('gl')) {
  const dry = e => { if (e) console.error(e); html.classList.remove('gl'); html.classList.add('flat'); };
  let up = false; const late = setTimeout(() => { if (!up) dry(); }, 15000);
  import('./app.js').then(m => m.start()).then(app => {
    up = true; clearTimeout(late); if (!html.classList.contains('gl')) return; window.drops7 = app; app.go();

    d.querySelector('.logo').addEventListener('click', e => { e.preventDefault(); app.toTop(); });

    /* leaving: the drop you clicked spreads over the page */
    d.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !/^http/.test(a.href) || a.getAttribute('href')[0] === '#') return;
      e.preventDefault(); html.style.setProperty('--ox', (e.clientX || innerWidth / 2) + 'px'); html.style.setProperty('--oy', (e.clientY || innerHeight / 2) + 'px'); html.classList.add('leave'); setTimeout(() => { location.href = a.href; }, 540);
    });
    addEventListener('pageshow', () => html.classList.remove('leave'));
  }).catch(dry);
}
