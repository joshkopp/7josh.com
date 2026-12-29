// The small moving pictures on the all-projects page. Built like home/displays.js: every canvas[data-preview] gets its own drawing,
// the code for it is only fetched when it comes near the screen, one loop draws whatever is on screen, and one that breaks stops by itself.
const only = (file, name) => async () => (await file())[name], A = () => import('./preview-small-a.js'), B = () => import('./preview-small-b.js'), one = file => async () => (await file()).default;
const PARTS = {
  spacionlive: one(() => import('./preview-spacionlive.js')), autotag: one(() => import('./preview-autotag.js')), monyx: one(() => import('./preview-monyx.js')), room: one(() => import('./preview-room.js')),
  notes: one(() => import('./preview-notes.js')), predictor: one(() => import('./preview-predictor.js')), matches: one(() => import('./preview-matches.js')), building: one(() => import('./preview-building.js')),
  dot: only(A, 'dot'), digits: only(A, 'digits'), trees: only(A, 'trees'), dice: only(A, 'dice'), chem: only(A, 'chem'),
  argmap: only(B, 'argmap'), sorting: only(B, 'sorting'), brilliant: only(B, 'brilliant'), password: only(B, 'password'), mla: only(B, 'mla'), cards: only(B, 'cards'),
};

export function start({ still = false } = {}) {
  const shows = [...document.querySelectorAll('canvas[data-preview]')].filter(cv => Object.hasOwn(PARTS, cv.dataset.preview)).map(cv => show(cv, still)); let raf = 0, last = 0;
  const loop = now => { raf = requestAnimationFrame(loop); const dt = last ? now - last : 16; if (dt < 11) return; last = now; for (const s of shows) if (s.live && s.seen) s.draw(Math.min(.05, dt / 1000)); }; // 60 times a second is plenty, also on a screen that does 120
  const go = () => { const on = !still && !document.hidden && shows.some(s => s.live && s.seen); if (on && !raf) { last = 0; raf = requestAnimationFrame(loop); } if (!on) { cancelAnimationFrame(raf); raf = 0; } };
  for (const s of shows) s.changed = go; document.addEventListener('visibilitychange', go);
  // the inks swap when the page flips between dark and light. They may take a moment to get there, so keep reading for a second
  let until = 0, reading = false; const read = () => { reading = false; for (const s of shows) if (s.live && s.inks() && (still || !s.seen)) s.draw(0); if (performance.now() < until) { reading = true; requestAnimationFrame(read); } };
  new MutationObserver(() => { until = performance.now() + 1100; if (!reading) read(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
  // a still picture that was drawn before the type arrived gets drawn again
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { for (const s of shows) if (s.live && (still || !s.seen)) s.draw(0); });
}

// a moment when the page isn't busy, so that getting ready never holds up a scroll
const calm = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 500 }) : setTimeout(r, 30)));

function show(cv, still) {
  const g = cv.getContext('2d'), s = { cv, g, W: 0, H: 0, k: 1, ink: '', paper: '', seen: false, live: null, changed() {} }; let loading = false;
  const hex = c => { g.fillStyle = '#000'; g.fillStyle = c; return g.fillStyle; }, rgb = c => (c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number));
  // --ck and --cb come down from whichever card or row this one sits in
  s.inks = () => {
    const c = getComputedStyle(cv), ink = hex(c.getPropertyValue('--ck').trim() || c.color), paper = hex(c.getPropertyValue('--cb').trim() || c.getPropertyValue('--bg').trim() || '#000'); if (ink === s.ink && paper === s.paper) return false;
    const a = rgb(ink), b = rgb(paper), up = a[0] + a[1] + a[2] >= b[0] + b[1] + b[2]; Object.assign(s, { ink, paper, none: `rgba(${b.join()},0)`, light: up ? ink : paper, dark: up ? paper : ink, lit: up }); s.shade = u => `rgb(${b.map((x, i) => Math.round(x + (a[i] - x) * u)).join()})`; return true; // shade: from paper (0) to ink (1)
  };
  s.size = () => { const k = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H || (W === s.W && H === s.H && k === s.k)) return false; Object.assign(s, { W, H, k }); cv.width = Math.round(W * k); cv.height = Math.round(H * k); return true; };
  s.draw = dt => { if (!s.live || !s.W) return; try { g.setTransform(s.k, 0, 0, s.k, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.clearRect(0, 0, s.W, s.H); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = s.ink; s.live.paint(s, dt); } catch (e) { console.warn(`preview ${cv.dataset.preview}:`, e); s.live = null; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); s.changed(); } };
  const load = async () => { if (loading) return; loading = true; try { const make = await PARTS[cv.dataset.preview](); await calm(); s.inks(); s.size(); const live = make(); live.hold = still; s.live = live; s.draw(0); s.changed(); } catch (e) { console.warn(`preview ${cv.dataset.preview}:`, e); } };
  new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '600px' }).observe(cv);
  new IntersectionObserver(e => { s.seen = e[e.length - 1].isIntersecting; s.changed(); }).observe(cv);
  new ResizeObserver(() => { if (s.size()) s.draw(0); }).observe(cv); return s;
}
