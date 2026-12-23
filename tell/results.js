// How long a catch takes, by how fast red may fly. Every number comes from tell/race.mjs: twelve skies of five minutes each, the same ones for both
export const RACE = {
  speed: [35, 45, 55, 60], // red's top speed, m/s. Blue and green do 45. Red can't really go past 60 or so, that's all these motors have
  old: [[10.43, 0.29, 299], [14.92, 0.59, 218], [15.87, 0.74, 206], [17.34, 0.85, 190]], // mean seconds, standard error, catches
  tell: [[6.93, 0.11, 422], [9.68, 0.29, 319], [11.12, 0.45, 283], [13.15, 0.58, 244]],
  solo: { old: 61.55, tell: 15.46 }, none: 29.16, // at 55 m/s: each on its own, and with no habits learned
};
const cut = RACE.speed.map((_, i) => 100 * (1 - RACE.tell[i][0] / RACE.old[i][0])), near = (x) => Math.round(x / 5) * 5;
export const GAIN = `The tell takes ${near(Math.min(...cut))} to ${near(Math.max(...cut))}% less time per catch.`;
export const SOLO = `When they don’t work together, the old way needs ${Math.round(RACE.solo.old)} s a catch and the tell ${Math.round(RACE.solo.tell)}.`;
export const WEAK = `Its weak spot is the habits. With none learned a catch takes ${Math.round(RACE.none)} s, longer than the old way’s ${Math.round(RACE.old[2][0])}.`;
const NS = 'http://www.w3.org/2000/svg', INK = '#0a0f19', OLD = '#66727d';
let hide = () => {}; document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#plot')) hide(); }); // on a phone the readout stays until you tap somewhere else
export function plot(box, table) {
  const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; }, { speed: S, old, tell } = RACE;
  const W = box.clientWidth, H = box.clientHeight, L = 34, R = W < 520 ? 74 : 104, T = 30, B = 46, top = 5 * Math.ceil(Math.max(...old.map((d) => d[0] + d[1])) / 5), x = (v) => L + ((v - S[0] + 2) / (S[S.length - 1] - S[0] + 2)) * (W - L - R), y = (v) => H - B - (v / top) * (H - T - B);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Seconds per catch by red's top speed. At 55 meters a second the old pincer needs ${old[2][0].toFixed(1)} and the tell ${tell[2][0].toFixed(1)}.` });
  for (let v = 0; v <= top; v += 5) { svg.append(el('line', { x1: L, x2: W - R + 8, y1: y(v), y2: y(v), stroke: INK, 'stroke-opacity': v ? 0.13 : 0.4 }), el('text', { x: L - 10, y: y(v) + 5, 'text-anchor': 'end' }, v)); }
  svg.append(el('text', { x: 0, y: 12 }, 'seconds per catch')); S.forEach((v) => svg.append(el('text', { x: x(v), y: H - B + 22, 'text-anchor': 'middle' }, v))); svg.append(el('text', { x: L, y: H - 4 }, 'red’s top speed in m/s, blue and green do 45'));
  const cross = el('line', { y1: T, y2: H - B, stroke: INK, 'stroke-opacity': 0.35, visibility: 'hidden' }); svg.append(cross);
  for (const [name, D, c, w] of [['old pincer', old, OLD, 2], ['the tell', tell, INK, 3]]) {
    svg.append(el('path', { d: D.map((d, i) => `${i ? 'L' : 'M'}${x(S[i])} ${y(d[0])}`).join(''), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    D.forEach((d, i) => svg.append(el('line', { x1: x(S[i]), x2: x(S[i]), y1: y(d[0] - d[1]), y2: y(d[0] + d[1]), stroke: c, 'stroke-width': 1.5 }), el('circle', { cx: x(S[i]), cy: y(d[0]), r: 5.5, fill: c, stroke: '#e9eded', 'stroke-width': 2 })));
    const e = D[D.length - 1]; svg.append(el('text', { x: x(S[S.length - 1]) + 14, y: y(e[0]) + 5, class: 'big' }, name), el('text', { x: x(S[S.length - 1]) + 14, y: y(e[0]) + 23 }, `${e[0].toFixed(1)} s`));
  }
  const tip = document.createElement('div'); tip.className = 'tip'; box.replaceChildren(svg, tip);
  const row = (c, d, name) => { const p = document.createElement('div'), k = document.createElement('i'), b = document.createElement('b'); k.style.background = c; b.textContent = `${d[0].toFixed(1)} s`; p.append(k, b, name); return p; };
  const at = (e) => { const r = box.getBoundingClientRect(), X = e.clientX - r.left; let i = 0; S.forEach((v, k) => { if (Math.abs(x(v) - X) < Math.abs(x(S[i]) - X)) i = k; }); cross.setAttribute('x1', x(S[i])); cross.setAttribute('x2', x(S[i])); cross.setAttribute('visibility', 'visible'); const h = document.createElement('div'); h.textContent = `red at ${S[i]} m/s`; tip.replaceChildren(h, row(OLD, old[i], 'old pincer'), row(INK, tell[i], 'the tell')); const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, x(S[i]) + (x(S[i]) + w + 16 > W ? -w - 12 : 12))) + 'px'; tip.style.top = y(tell[i][0]) + 14 - (y(tell[i][0]) + 100 > H - 6 ? 96 : 0) + 'px'; tip.style.visibility = 'visible'; };
  const off = () => { cross.setAttribute('visibility', 'hidden'); tip.style.visibility = 'hidden'; }; box.onpointermove = box.onpointerdown = at; box.onpointerleave = (e) => { if (e.pointerType === 'mouse') off(); }; hide = off;
  if (table) { const t = document.createElement('table'), cell = (n, s) => { const c = document.createElement(n); c.textContent = s; return c; }, line = (n, L) => { const r = document.createElement('tr'); r.append(...L.map((s) => cell(n, s))); return r; }, hd = document.createElement('thead'), bd = document.createElement('tbody'); hd.append(line('th', ['Red', 'Old pincer', 'The tell'])); S.forEach((v, i) => bd.append(line('td', [`${v} m/s`, `${old[i][0].toFixed(1)} ± ${old[i][1].toFixed(1)} s`, `${tell[i][0].toFixed(1)} ± ${tell[i][1].toFixed(1)} s`]))); t.append(hd, bd); table.replaceChildren(t); }
}
