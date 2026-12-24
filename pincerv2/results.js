// How many get through, by how fast red may fly. Every number comes from pincerv2/race.mjs: twelve skies of five minutes each, the same reds for both
export const RACE = {
  speed: [35, 45, 50, 55], // red's top speed, m/s. A and B do 45. 55 is all these motors have
  old: [[1.8, 0.7, 328], [46.5, 3.3, 228], [56.3, 3.3, 222], [51.2, 3.5, 209]], // percent that landed, standard error, how many reds
  tell: [[2.5, 0.9, 322], [5.7, 1.3, 299], [11.2, 1.8, 303], [14.1, 2.0, 291]],
  solo: { old: 74.7, tell: 52.1 }, none: 39.5, // at 55 m/s: each on its own, and with no habits learned
};
// What their score is worth. They rate a push from 0 to 1 by how many futures it meets, and this is how often a catch really came within
// a second of each score: 6,700 moments out of 40 minutes of chases, and 9,000 out of 192 flights by simulated people (pincerv2/learn/odds.mjs)
const SCORE = [0, 0.08, 0.13, 0.18, 0.22, 0.27, 0.32, 0.37, 0.44, 0.55, 0.65, 0.75, 0.85, 1], CAME = [[0.011, 0.011, 0.021, 0.031, 0.091, 0.210, 0.367, 0.518, 0.575, 0.625, 0.688, 0.746, 0.746, 0.746], [0.006, 0.018, 0.050, 0.078, 0.115, 0.150, 0.205, 0.234, 0.327, 0.389, 0.469, 0.616, 0.773, 0.773]];
export const chance = (s, person) => { const C = CAME[person ? 1 : 0]; let i = 1; while (i < SCORE.length - 1 && s > SCORE[i]) i++; const u = Math.min(1, Math.max(0, (s - SCORE[i - 1]) / (SCORE[i] - SCORE[i - 1]))); return C[i - 1] + (C[i] - C[i - 1]) * u; };
const pc = (x) => `${x < 10 ? +x.toFixed(1) : Math.round(x)}%`;
export const GAIN = `Out of a hundred reds at full speed, ${Math.round(RACE.old[3][0])} get past the first one and ${Math.round(RACE.tell[3][0])} get past V2.`;
export const SOLO = `When A and B don’t work together, it’s ${pc(RACE.solo.old)} for the first one and ${pc(RACE.solo.tell)} for V2.`;
export const WEAK = `With no habits learned, ${pc(RACE.none)} of red’s own flights get through instead of ${pc(RACE.tell[3][0])}.`;
const NS = 'http://www.w3.org/2000/svg', INK = '#eef2f4', OLD = '#8796ab';
let hide = () => {}; document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#plot')) hide(); }); // on a phone the readout stays until you tap somewhere else
export function plot(box, table) {
  const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; }, { speed: S, old, tell } = RACE;
  const W = box.clientWidth, H = box.clientHeight, L = 34, R = W < 520 ? 74 : 104, T = 30, B = 46, top = 5 * Math.ceil(Math.max(...old.map((d) => d[0] + d[1])) / 5), x = (v) => L + ((v - S[0] + 2) / (S[S.length - 1] - S[0] + 2)) * (W - L - R), y = (v) => H - B - (v / top) * (H - T - B);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `How many percent of reds land, by red's top speed. At 55 meters a second it's ${old[3][0].toFixed(0)} for the first Pincer and ${tell[3][0].toFixed(0)} for V2.` });
  for (let v = 0; v <= top; v += 5) { svg.append(el('line', { x1: L, x2: W - R + 8, y1: y(v), y2: y(v), stroke: INK, 'stroke-opacity': v ? 0.13 : 0.4 }), el('text', { x: L - 10, y: y(v) + 5, 'text-anchor': 'end' }, v)); }
  svg.append(el('text', { x: 0, y: 12 }, '% that got through')); S.forEach((v) => svg.append(el('text', { x: x(v), y: H - B + 22, 'text-anchor': 'middle' }, v))); svg.append(el('text', { x: L, y: H - 4 }, 'red’s top speed in m/s, A and B do 45'));
  const cross = el('line', { y1: T, y2: H - B, stroke: INK, 'stroke-opacity': 0.35, visibility: 'hidden' }); svg.append(cross);
  for (const [name, D, c, w] of [['first one', old, OLD, 2], ['V2', tell, INK, 3]]) {
    svg.append(el('path', { d: D.map((d, i) => `${i ? 'L' : 'M'}${x(S[i])} ${y(d[0])}`).join(''), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    D.forEach((d, i) => svg.append(el('line', { x1: x(S[i]), x2: x(S[i]), y1: y(d[0] - d[1]), y2: y(d[0] + d[1]), stroke: c, 'stroke-width': 1.5 }), el('circle', { cx: x(S[i]), cy: y(d[0]), r: 5.5, fill: c, stroke: '#0b1220', 'stroke-width': 2 })));
    const e = D[D.length - 1]; svg.append(el('text', { x: x(S[S.length - 1]) + 14, y: y(e[0]) + 5, class: 'big' }, name), el('text', { x: x(S[S.length - 1]) + 14, y: y(e[0]) + 23 }, `${e[0].toFixed(0)}%`));
  }
  const tip = document.createElement('div'); tip.className = 'tip'; box.replaceChildren(svg, tip);
  const row = (c, d, name) => { const p = document.createElement('div'), k = document.createElement('i'), b = document.createElement('b'); k.style.background = c; b.textContent = `${d[0].toFixed(1)}%`; p.append(k, b, name); return p; };
  const at = (e) => { const r = box.getBoundingClientRect(), X = e.clientX - r.left; let i = 0; S.forEach((v, k) => { if (Math.abs(x(v) - X) < Math.abs(x(S[i]) - X)) i = k; }); cross.setAttribute('x1', x(S[i])); cross.setAttribute('x2', x(S[i])); cross.setAttribute('visibility', 'visible'); const h = document.createElement('div'); h.textContent = `red at ${S[i]} m/s`; tip.replaceChildren(h, row(INK, tell[i], 'V2'), row(OLD, old[i], 'first one')); const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, x(S[i]) + (x(S[i]) + w + 16 > W ? -w - 12 : 12))) + 'px'; tip.style.top = y(tell[i][0]) + 14 - (y(tell[i][0]) + 100 > H - 6 ? 96 : 0) + 'px'; tip.style.visibility = 'visible'; };
  const off = () => { cross.setAttribute('visibility', 'hidden'); tip.style.visibility = 'hidden'; }; box.onpointermove = box.onpointerdown = at; box.onpointerleave = (e) => { if (e.pointerType === 'mouse') off(); }; hide = off;
  if (table) { const t = document.createElement('table'), cell = (n, s) => { const c = document.createElement(n); c.textContent = s; return c; }, line = (n, L) => { const r = document.createElement('tr'); r.append(...L.map((s) => cell(n, s))); return r; }, hd = document.createElement('thead'), bd = document.createElement('tbody'); hd.append(line('th', ['Red', 'First one', 'V2'])); S.forEach((v, i) => bd.append(line('td', [`${v} m/s`, `${old[i][0].toFixed(1)} ± ${old[i][1].toFixed(1)}%`, `${tell[i][0].toFixed(1)} ± ${tell[i][1].toFixed(1)}%`]))); t.append(hd, bd); table.replaceChildren(t); }
}

// ---------------- are they learning? ----------------
// Before they learn from a flight they get to guess it: how many times better than chance did they see that person coming? One dot is the
// average of a stretch of real flights. C: [first flight, last flight, with what they learned, with nothing but common sense], both as logarithms
export function curve(box, C) {
  const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; }, D = C.map(([a, b, s, c]) => ({ a, b, m: (a + b) / 2, s: Math.exp(s), c: Math.exp(c) })), end = D[D.length - 1];
  const W = box.clientWidth, H = box.clientHeight, L = 34, R = W < 520 ? 96 : 118, T = 30, B = 46, big = Math.max(...D.flatMap((d) => [d.s, d.c])), tick = big > 6 ? 2 : big > 3 ? 1 : 0.5, top = tick * Math.ceil((big + 0.05) / tick), x = (v) => L + ((v - 0) / end.b) * (W - L - R), y = (v) => H - B - (v / top) * (H - T - B); if (W < 60) return;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `How many times better than chance A and B guess somebody they haven't met. Lately ${end.s.toFixed(1)} times with what they learned, ${end.c.toFixed(1)} times with common sense alone.` });
  for (let v = 0; v <= top + 1e-6; v += tick) svg.append(el('line', { x1: L, x2: W - R + 8, y1: y(v), y2: y(v), stroke: INK, 'stroke-opacity': v ? 0.13 : 0.4 }), el('text', { x: L - 10, y: y(v) + 5, 'text-anchor': 'end' }, +v.toFixed(1))); svg.append(el('text', { x: 0, y: 12 }, 'times better than chance'));
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((q) => end.b / q <= (W < 520 ? 4 : 6)) || 10000; for (let v = 0; v <= end.b; v += step) svg.append(el('text', { x: x(v), y: H - B + 22, 'text-anchor': 'middle' }, v.toLocaleString('en-US'))); svg.append(el('text', { x: L, y: H - 4 }, 'real flights'));
  const cross = el('line', { y1: T, y2: H - B, stroke: INK, 'stroke-opacity': 0.35, visibility: 'hidden' }); svg.append(cross); const apart = Math.abs(y(end.s) - y(end.c)) < 40 ? (end.s >= end.c ? 1 : -1) * (40 - Math.abs(y(end.s) - y(end.c))) / 2 : 0;
  for (const [name, k, c, w, off] of [['common', 'c', OLD, 2, apart], ['learned', 's', INK, 3, -apart]]) { svg.append(el('path', { d: D.map((d, i) => `${i ? 'L' : 'M'}${x(d.m)} ${y(d[k])}`).join(''), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); for (const d of D) svg.append(el('circle', { cx: x(d.m), cy: y(d[k]), r: 4.5, fill: c, stroke: '#0b1220', 'stroke-width': 2 })); svg.append(el('text', { x: x(end.m) + 14, y: y(end[k]) + off + 1, class: 'big' }, k === 's' ? 'learned' : 'common'), el('text', { x: x(end.m) + 14, y: y(end[k]) + off + 18 }, k === 's' ? `${end.s.toFixed(1)} times` : `sense, ${end.c.toFixed(1)}`)); }
  const tip = document.createElement('div'); tip.className = 'tip'; box.replaceChildren(svg, tip); const row = (c, v, name) => { const p = document.createElement('div'), k = document.createElement('i'), b = document.createElement('b'); k.style.background = c; b.textContent = v.toFixed(1); p.append(k, b, name); return p; };
  box.onpointermove = box.onpointerdown = (e) => { const X = e.clientX - box.getBoundingClientRect().left; let d = D[0]; for (const q of D) if (Math.abs(x(q.m) - X) < Math.abs(x(d.m) - X)) d = q; cross.setAttribute('x1', x(d.m)); cross.setAttribute('x2', x(d.m)); cross.setAttribute('visibility', 'visible'); const h = document.createElement('div'); h.textContent = d.a === d.b ? `flight ${d.a}` : `flights ${d.a} to ${d.b}`; tip.replaceChildren(h, row(INK, d.s, 'learned'), row(OLD, d.c, 'common sense')); const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, x(d.m) + (x(d.m) + w + 16 > W ? -w - 12 : 12))) + 'px'; tip.style.top = T + 'px'; tip.style.visibility = 'visible'; };
  box.onpointerleave = () => { cross.setAttribute('visibility', 'hidden'); tip.style.visibility = 'hidden'; };
}
