// The three animated displays in the project cards. Each one lives in its own file and is only fetched when its card comes near.
const PARTS = { pincer: () => import('./display-pincer.js'), spacion: () => import('./display-spacion.js'), beam: () => import('./display-beam.js') };

export function start({ still = false } = {}) {
  const shows = [...document.querySelectorAll('canvas[data-display]')].filter(cv => PARTS[cv.dataset.display]).map(cv => show(cv, still)); let raf = 0, last = 0, checked = 0;
  const loop = now => {
    raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
    if (now - checked > 250) { checked = now; for (const s of shows) if (s.seen) s.under = covered(s.cv); }
    for (const s of shows) if (s.live && s.seen && !s.under) s.draw(dt); go();
  };
  const go = () => { const on = !still && !document.hidden && shows.some(s => s.live && s.seen); if (on && !raf) raf = requestAnimationFrame(loop); if (!on) { cancelAnimationFrame(raf); raf = 0; last = 0; } };
  for (const s of shows) s.changed = go; document.addEventListener('visibilitychange', go);
  // the inks swap when the page flips between dark and light. They may take a moment to get there, so keep reading for a second
  const flip = () => { const until = performance.now() + 1000, read = () => { for (const s of shows) s.inks() && (still || !s.seen || s.under) && s.draw(0); if (performance.now() < until) requestAnimationFrame(read); }; read(); };
  new MutationObserver(flip).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
  // a still picture that was drawn before the type arrived gets drawn again
  if (still && document.fonts) document.fonts.addEventListener('loadingdone', () => { for (const s of shows) s.draw(0); });
}

// The cards slide over each other. One that has another card on top of it doesn't need to move
function covered(cv) {
  const b = cv.getBoundingClientRect(), mine = cv.closest('.card'); let other = 0, any = 0;
  for (const [u, v] of [[.5, .12], [.2, .5], [.8, .5], [.5, .88]]) { const x = b.left + b.width * u, y = b.top + b.height * v; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; const c = document.elementFromPoint(x, y)?.closest('.card'); any++; if (c && c !== mine) other++; }
  return any > 0 && other === any;
}

// a moment when the page isn't busy, so that getting ready never holds up a scroll
const calm = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 30)));

function show(cv, still) {
  const g = cv.getContext('2d'), box = cv.closest('.card') || cv, s = { cv, g, W: 0, H: 0, ink: '', paper: '', seen: false, live: null, under: false, changed() {} }; let loading = false;
  const hex = c => { g.fillStyle = '#000'; g.fillStyle = c; return g.fillStyle; }, rgb = c => { const m = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); return m; };
  s.inks = () => {
    const c = getComputedStyle(box), ink = hex(c.getPropertyValue('--ck').trim() || c.color), paper = hex(c.getPropertyValue('--cb').trim() || c.backgroundColor); if (ink === s.ink && paper === s.paper) return false;
    const a = rgb(ink), b = rgb(paper), up = a[0] + a[1] + a[2] >= b[0] + b[1] + b[2]; Object.assign(s, { ink, paper, none: `rgba(${b.join()},0)`, light: up ? ink : paper, dark: up ? paper : ink, lit: up }); s.shade = u => `rgb(${b.map((x, i) => Math.round(x + (a[i] - x) * u)).join()})`; return true; // shade: from paper (0) to ink (1)
  };
  s.size = () => { const k = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return false; if (W === s.W && H === s.H && k === s.k) return false; Object.assign(s, { W, H, k }); cv.width = Math.round(W * k); cv.height = Math.round(H * k); return true; };
  // one that breaks stops by itself, the others go on
  s.draw = dt => { if (!s.live || !s.W) return; try { g.setTransform(s.k, 0, 0, s.k, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.clearRect(0, 0, s.W, s.H); s.live.paint(s, dt); } catch (e) { console.warn(`display ${cv.dataset.display}:`, e); s.live = null; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); s.changed(); } };
  const load = async () => { if (loading) return; loading = true; try { const m = await PARTS[cv.dataset.display](); await calm(); s.inks(); s.size(); s.live = m.default(); s.live.hold = still; s.draw(0); s.changed(); } catch (e) { console.warn(`display ${cv.dataset.display}:`, e); } };
  new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '700px' }).observe(cv);
  new IntersectionObserver(e => { s.seen = e[e.length - 1].isIntersecting; s.under = false; s.changed(); }).observe(cv);
  new ResizeObserver(() => { if (s.size()) s.draw(0); }).observe(cv); return s;
}
