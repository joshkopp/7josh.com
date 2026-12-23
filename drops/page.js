// The page around the drops: links, the "used by" count, moving around.
import { play } from './demos.js';
const d = document, html = d.documentElement, $ = id => d.getElementById(id), fine = matchMedia('(pointer: fine)').matches;

/* WhatsApp number is stored reversed so bots skip it */
d.querySelectorAll('a[data-n]').forEach(a => { a.href = 'https://wa.me/' + [...a.dataset.n].reverse().join(''); });

/* used by (same total as joshkoppanalil.com: site visitors + accounts + YouTube subscribers) */
{
  const SB = 'https://nvfxdzxdlizznrknmunl.supabase.co', SBH = { apikey: 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC' }, MONYX = 40, YT = 1483;
  const site = fetch('https://joshkopp.goatcounter.com/counter/TOTAL.json').then(r => r.json()).then(j => (parseInt(String(j.count).replace(/\D/g, ''), 10) || 0) + 359);
  const accts = fetch(SB + '/rest/v1/rpc/reach_count', { method: 'POST', headers: { ...SBH, 'Content-Type': 'application/json' }, body: '{}' })
    .then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => Object.values(j).reduce((t, v) => t + (+v || 0), 0))
    .catch(() => fetch(SB + '/rest/v1/profiles?select=id', { method: 'HEAD', headers: { ...SBH, Prefer: 'count=exact' } })
      .then(r => { const m = /\/(\d+)$/.exec(r.headers.get('content-range') || ''); if (!m) throw 0; return +m[1] + MONYX; }));
  Promise.allSettled([site, accts]).then(rs => { if (!rs.every(r => r.status === 'fulfilled')) return; const n = YT + rs[0].value + rs[1].value; $('num').textContent = n.toLocaleString('en-US'); window.peopleCount = n; dispatchEvent(new Event('people')); if (n > 9000) d.querySelector('.each').remove(); });
}

play(matchMedia('(prefers-reduced-motion: reduce)').matches);

if (html.classList.contains('gl')) {
  const dry = e => { if (e) console.error(e); html.classList.remove('gl'); html.classList.add('flat'); };
  let up = false; const late = setTimeout(() => { if (!up) dry(); }, 15000);
  import('./app.js').then(m => m.start()).then(app => {
    up = true; clearTimeout(late); if (!html.classList.contains('gl')) return; window.drops7 = app; app.go();

    let flight = 0; const flyTo = y => { cancelAnimationFrame(flight); const y0 = scrollY, dist = y - y0, T = Math.min(2600, 600 + Math.abs(dist) * .42), t0 = performance.now(); const f = t => { const u = Math.min(1, (t - t0) / T), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo({ top: y0 + dist * e, behavior: 'instant' }); if (u < 1) flight = requestAnimationFrame(f); }; flight = requestAnimationFrame(f); };
    ['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, () => cancelAnimationFrame(flight), { passive: true }));
    d.querySelector('.logo').addEventListener('click', e => { e.preventDefault(); flyTo(0); });

    /* leaving: the drop you clicked spreads over the page */
    d.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !/^http/.test(a.href) || a.getAttribute('href')[0] === '#') return;
      e.preventDefault(); html.style.setProperty('--ox', (e.clientX || innerWidth / 2) + 'px'); html.style.setProperty('--oy', (e.clientY || innerHeight / 2) + 'px'); html.classList.add('leave'); setTimeout(() => { location.href = a.href; }, 540);
    });
    addEventListener('pageshow', () => html.classList.remove('leave'));
  }).catch(dry);
}
