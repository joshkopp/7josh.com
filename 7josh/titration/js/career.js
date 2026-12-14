// The Last Shift: your employee file. Clearance level, two perk slots and a torch lens. Saved as lastshift-career, synced by the JK account.
const KEY = 'lastshift-career';
export const PERKS = { lungs: ['Smoker’s lungs, quit', 'Sprint a third longer', 2], cells: ['Stolen batteries', 'Torch lasts much longer', 3], plan: ['Floor plan', 'Hints recharge twice as fast', 4], soles: ['Felt soles', 'Footsteps carry less', 5], medic: ['First aid badge', 'Revive in half the time', 6], legs: ['Running shoes', 'Sprint a little faster', 8] };
export const LENS = { warm: ['#fff1dc', 1], cold: ['#cfe4ff', 3], uv: ['#a07bff', 7], blood: ['#ff5a4a', 10] };
export const CONDS = { none: ['Ordinary night', '', 1], fog: ['Fog', 'You can barely see past your torch.', 1.25], dying: ['Bad batteries', 'Torches drain twice as fast.', 1.35], quiet: ['Paper walls', 'It hears everything.', 1.4], hunt: ['Feeding time', 'Faster, hungrier, won’t let go.', 1.6] };
const d = Object.assign({ xp: 0, shifts: 0, out: 0, taken: 0, perks: [], lens: 'warm' }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
const need = l => Math.round(90 * Math.pow(l - 1, 1.5)); // total XP to be level l
export const Career = {
  d, get level() { let l = 1; while (d.xp >= need(l + 1)) l++; return l; },
  has(p) { return d.perks.includes(p) && PERKS[p][2] <= this.level; },
  get lens() { return (LENS[d.lens] && LENS[d.lens][1] <= this.level ? LENS[d.lens] : LENS.warm)[0]; },
  bar() { const l = this.level; return (d.xp - need(l)) / (need(l + 1) - need(l)); }, next() { return need(this.level + 1) - d.xp; },
  toggle(p) { if (PERKS[p][2] > this.level) return; if (d.perks.includes(p)) d.perks = d.perks.filter(x => x !== p); else d.perks = [...d.perks, p].slice(-2); save(); }, setLens(k) { if (LENS[k][1] <= this.level) { d.lens = k; save(); } },
  clockOut({ win, found, power, diff, cond, escaped, taken }) { const was = this.level, mult = ({ easy: .7, normal: 1, hard: 1.4, nightmare: 2 }[diff] || 1) * (CONDS[cond] || CONDS.none)[2], xp = Math.round(((win ? 120 : 20) + (escaped ? 40 : 0) + found * 12 + (power ? 30 : 0)) * mult); d.xp += xp; d.shifts++; if (escaped) d.out++; if (taken) d.taken++; save(); return { xp, up: this.level > was, unlocked: Object.values(PERKS).filter(p => p[2] > was && p[2] <= this.level).map(p => p[0]).concat(Object.entries(LENS).filter(([, v]) => v[1] > was && v[1] <= this.level).map(([k]) => k + ' lens')) }; },
};
const TITLES = [[1, 'Trainee'], [3, 'Porter'], [5, 'Night guard'], [8, 'Shift lead'], [12, 'Site manager'], [18, 'The one who stays']];
/** the ID badge on the main menu: hangs from a lanyard, flips over to pick perks */
export function drawBadge(el, name, esc) {
  const l = Career.level, t = TITLES.filter(x => x[0] <= l).pop()[1]; let bars = ''; for (let i = 0, s = [...name].reduce((h, c) => h * 31 + c.charCodeAt(0) >>> 0, 7); i < 34; i++) { s = s * 16807 % 2147483647; bars += `<i style="width:${1 + s % 4}px"></i>`; }
  el.innerHTML = `<div class="lan"></div><div class="idc"><div class="idf"><div class="idh">Night staff</div><svg viewBox="0 0 100 92" class="idp"><rect width="100" height="92" fill="#0e1113"/><path d="M50 18c12 0 18 9 18 20s-7 21-18 21-18-10-18-21 6-20 18-20ZM12 92c2-20 18-28 38-28s36 8 38 28Z" fill="#2c3338"/><g fill="#e01e2b" opacity="${Math.min(.95, d.taken * .06)}"><circle cx="43" cy="38" r="2.5"/><circle cx="57" cy="38" r="2.5"/></g></svg><b>${esc(name || 'No name')}</b><span>${t}, clearance ${l}</span><div class="idb"><u style="width:${Career.bar() * 100}%"></u></div><span>${d.out} escaped of ${d.shifts} shifts</span><div class="idx">${bars}</div><em>Turn over</em></div>
    <div class="idk"><div class="idh">Carry two</div>${Object.entries(PERKS).map(([k, p]) => `<button data-p="${k}" class="${Career.has(k) ? 'on' : ''}" ${p[2] > l ? 'disabled' : ''}><b>${p[0]}</b><span>${p[2] > l ? 'Clearance ' + p[2] : p[1]}</span></button>`).join('')}<div class="lens">${Object.entries(LENS).map(([k, v]) => `<button data-l="${k}" class="${d.lens === k ? 'on' : ''}" ${v[1] > l ? `disabled title="Clearance ${v[1]}"` : `title="${k} lens"`} style="--c:${v[0]}" aria-label="${k} lens"></button>`).join('')}</div></div></div>`;
  el.onclick = e => { const b = e.target.closest('button'); if (b) { if (b.disabled) return; b.dataset.p ? Career.toggle(b.dataset.p) : Career.setLens(b.dataset.l); drawBadge(el, name, esc); return; } el.classList.toggle('flip'); };
}
