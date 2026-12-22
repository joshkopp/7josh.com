// The page around the art: loading, links, pointer, and the "used by" count.
const d = document, html = d.documentElement, $ = id => d.getElementById(id), gl = html.classList.contains('gl'), fine = matchMedia('(pointer: fine)').matches;

/* WhatsApp number is stored reversed so bots skip it */
d.querySelectorAll('a[data-n]').forEach(a => { a.href = 'https://wa.me/' + [...a.dataset.n].reverse().join(''); });

/* ---------- used by (same total as joshkoppanalil.com: site visitors + accounts + YouTube subscribers) ---------- */
{
  const el = $('reach'), SB = 'https://nvfxdzxdlizznrknmunl.supabase.co', SBH = { apikey: 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC' }, MONYX = 40, YT = 1483;
  if (!gl) $('each').remove();
  const site = fetch('https://joshkopp.goatcounter.com/counter/TOTAL.json').then(r => r.json()).then(j => (parseInt(String(j.count).replace(/\D/g, ''), 10) || 0) + 359);
  const accts = fetch(SB + '/rest/v1/rpc/reach_count', { method: 'POST', headers: { ...SBH, 'Content-Type': 'application/json' }, body: '{}' })
    .then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => Object.values(j).reduce((t, v) => t + (+v || 0), 0))
    .catch(() => fetch(SB + '/rest/v1/profiles?select=id', { method: 'HEAD', headers: { ...SBH, Prefer: 'count=exact' } })
      .then(r => { const m = /\/(\d+)$/.exec(r.headers.get('content-range') || ''); if (!m) throw 0; return +m[1] + MONYX; }));
  Promise.allSettled([site, accts]).then(rs => {
    const ok = rs.filter(r => r.status === 'fulfilled'); if (!ok.length) return;
    const n = YT + ok.reduce((t, r) => t + r.value, 0); el.textContent = n.toLocaleString('en-US');
    if (n > 9000 && $('each')) $('each').remove();          // that's as many as the sky holds
    window.reachCount = n; dispatchEvent(new Event('reach'));
  });
}

/* ---------- the still version stops here ---------- */
const flat = () => { html.classList.remove('gl', 'load', 'ready', 'day'); html.classList.add('flat'); $('each')?.remove(); d.querySelectorAll('.pin').forEach(p => p.removeAttribute('style')); };
if (gl) {
  history.scrollRestoration = 'auto';
  const ld = $('ld'), seven = ld.querySelector('.seven'), t0 = performance.now(); let k = 0, ready = false, seenIt = false;
  try { seenIt = !!sessionStorage.getItem('7jb'); sessionStorage.setItem('7jb', '1'); } catch (e) {}
  const draw = () => { if (ready && k > .995) return; k += ((ready ? 1 : Math.min(.86, (performance.now() - t0) / 2400)) - k) * .12; seven.style.setProperty('--k', k.toFixed(3)); requestAnimationFrame(draw); }; draw();
  const giveUp = setTimeout(() => { if (!ready) flat(); }, 20000);
  import('./app.js').then(m => m.start()).then(app => {
    if (!html.classList.contains('gl')) return; clearTimeout(giveUp); window.wing = app; ready = true;
    const deep = scrollY > innerHeight * .5, wait = seenIt || deep ? 350 : Math.max(700, 1700 - (performance.now() - t0));
    setTimeout(() => {
      ld.classList.add('go'); html.classList.remove('load'); html.classList.add('ready'); app.go();
      if (deep) app.skip(9); else app.hatch();
      const box = ld.querySelector('svg').clientWidth || 1, dot = ld.querySelector('.dot'), r = dot.getBoundingClientRect(), o = { fill: 'forwards', easing: 'cubic-bezier(.6,0,.2,1)' };
      dot.style.animation = 'none'; seven.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, ...o });
      if (!deep) dot.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(innerWidth / 2 - r.left - r.width / 2) / box * 100}px,${(innerHeight * .40 - r.top - r.height / 2) / box * 100}px) scale(1.25)`, opacity: 1, offset: .55 }, { transform: `translate(${(innerWidth / 2 - r.left - r.width / 2) / box * 100}px,${(innerHeight * .40 - r.top - r.height / 2) / box * 100}px) scale(.1)`, opacity: 0 }], { duration: 1150, ...o });
      else dot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, ...o });
      ld.animate([{ backgroundColor: '#0a0f19' }, { backgroundColor: 'rgba(10,15,25,0)' }], { duration: 1000, ...o }).finished.then(() => ld.remove());
    }, wait);
    ui(app);
  }).catch(e => { console.error(e); clearTimeout(giveUp); flat(); });
}

function ui(app) {
  /* jumping to the links flies through everything on the way */
  let flight = 0;
  const flyTo = y => { cancelAnimationFrame(flight); const y0 = scrollY, dist = y - y0, T = Math.min(3400, 700 + Math.abs(dist) * .38), t0 = performance.now(); const f = t => { const u = Math.min(1, (t - t0) / T), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo({ top: y0 + dist * e, behavior: 'instant' }); if (u < 1) flight = requestAnimationFrame(f); }; flight = requestAnimationFrame(f); };
  ['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, () => cancelAnimationFrame(flight), { passive: true }));
  d.querySelector('.jump').addEventListener('click', e => { e.preventDefault(); flyTo(d.documentElement.scrollHeight - innerHeight); });
  d.querySelector('.logo').addEventListener('click', e => { e.preventDefault(); flyTo(0); });
  if (location.hash === '#links') scrollTo({ top: 1e6, behavior: 'instant' });

  /* tabbing to a link brings its scene with it */
  const at = p => { const s = ['top', 'josh', 'now', 'links'].map($), i = Math.min(3, Math.floor(p)); return i === 3 ? s[3].offsetTop + (p - 3) * (s[3].offsetHeight - innerHeight) : s[i].offsetTop + (p - i) * s[i].offsetHeight; };
  d.addEventListener('focusin', e => { const pin = e.target.closest('.pin'); if (!pin || pin.classList.contains('live') || !e.target.matches(':focus-visible')) return; const [, b, c] = pin.dataset.win.split(',').map(Number); scrollTo({ top: at(c > 4 ? 4 : (b + c) / 2), behavior: 'instant' }); });

  /* links lean toward the pointer */
  if (fine) d.querySelectorAll('.links a,.jump,.logo').forEach(a => {
    let x = 0, y = 0, tx = 0, ty = 0, run = 0; const step = () => { x += (tx - x) * .14; y += (ty - y) * .14; a.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`; run = Math.abs(tx - x) + Math.abs(ty - y) > .05 ? requestAnimationFrame(step) : 0; };
    a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(), s = Math.min(.22, 14 / r.width * 2.2); tx = (e.clientX - r.left - r.width / 2) * s; ty = (e.clientY - r.top - r.height / 2) * .22; if (!run) run = requestAnimationFrame(step); });
    a.addEventListener('pointerleave', () => { tx = ty = 0; if (!run) run = requestAnimationFrame(step); });
  });

  /* the pointer */
  if (fine) {
    const cur = $('cur'), ring = cur.querySelector('.r'); cur.style.opacity = 0;
    addEventListener('pointermove', e => { cur.style.opacity = 1; cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cur.classList.toggle('on-a', !!e.target.closest?.('a')); }, { passive: true });
    d.addEventListener('pointerleave', () => { cur.style.opacity = 0; });
    const tick = () => { const s = (performance.now() - app.ptr.last) / 1000, on = app.where() < .22 && s > .25 && app.ptr.seen; ring.style.opacity = on && !app.landed ? .8 : 0; ring.style.strokeDashoffset = on ? Math.max(0, 1 - (s - .25) / 1.5) : 1; requestAnimationFrame(tick); }; tick();
  }

  /* leaving closes the page into the dot */
  d.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !/^http/.test(a.href) || a.getAttribute('href')[0] === '#') return;
    e.preventDefault(); html.style.setProperty('--ox', (e.clientX || innerWidth / 2) + 'px'); html.style.setProperty('--oy', (e.clientY || innerHeight / 2) + 'px'); html.classList.add('leave'); setTimeout(() => { location.href = a.href; }, 560);
  });
  addEventListener('pageshow', () => html.classList.remove('leave'));
}
