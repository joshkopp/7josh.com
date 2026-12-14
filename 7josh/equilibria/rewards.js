/* The Back Room: rewards.
   Levels and VIP tiers, a daily spin with a streak, free chips every 3 hours, three daily missions,
   badges, a progressive jackpot that grows with every bet, win streaks, a live win feed and a cosmetics shop.
   Everything is play money and saved on this device, per signed-in player. */
window.Rewards = (() => {
  'use strict';
  const API = 'https://nvfxdzxdlizznrknmunl.supabase.co', PK = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
  const short = n => { n = Math.round(Number(n) || 0); if (n < 10000) return fmt(n); let i = 0; while (n >= 1000 && i < UNITS.length - 1) { n /= 1000; i++; } return '$' + (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + UNITS[i]; };
  const r100 = n => Math.max(100, Math.round(n / 100) * 100);
  const today = (o = 0) => { const d = new Date(Date.now() + o * 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  /* ------------------------------------------------------------ tiers */
  const TIERS = [
    { n: 'Bronze', lv: 1, c: '#c98a52', m: 1, cb: .10 },
    { n: 'Silver', lv: 5, c: '#d7dde4', m: 1.5, cb: .10 },
    { n: 'Gold', lv: 10, c: '#e8c46a', m: 2, cb: .12 },
    { n: 'Platinum', lv: 20, c: '#bfe6f2', m: 3, cb: .14 },
    { n: 'Diamond', lv: 35, c: '#9fd8ff', m: 5, cb: .17 },
    { n: 'Black Card', lv: 50, c: '#f4f1ea', m: 10, cb: .20 },
  ];
  const need = L => Math.round(120 * Math.pow(L, 1.35));

  /* ------------------------------------------------------------ state */
  const keyOf = () => KEY + '-rw-' + ((window.Acct && Acct.user) || 'guest');
  const blank = () => ({ xp: 0, lv: 1, spinDay: '', streak: 0, hourAt: 0, miss: null, ach: {}, games: {}, run: 0, bestRun: 0, jp: 250000, owned: { felt: ['emerald'], back: ['classic'] }, felt: 'emerald', back: 'classic', vipSeen: false });
  let curKey = keyOf(), D = load();
  function load() { const d = Object.assign(blank(), store.get(curKey, {})); d.owned = Object.assign(blank().owned, d.owned || {}); return d; }
  const save = () => store.set(curKey, D);
  const tier = () => { let t = TIERS[0]; for (const x of TIERS) if (D.lv >= x.lv) t = x; return t; };
  const tierIdx = () => TIERS.indexOf(tier());

  /* ------------------------------------------------------------ the hot game: one game a day earns double XP */
  const hotGame = () => { const list = GAMES.filter(g => !g.vip); let h = 0; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list.length ? list[h % list.length].id : ''; };

  /* ------------------------------------------------------------ header widgets */
  const q = s => document.querySelector(s);
  const hdr = document.createElement('div'); hdr.className = 'rwhdr';
  hdr.innerHTML = `<span class="rwfire" id="rwfire" hidden title="Win streak">🔥<b>0</b></span>
    <button class="rwlv" id="rwlv" aria-label="Your level and VIP tier"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" class="t"/><circle cx="18" cy="18" r="15.5" class="p" pathLength="100"/></svg><b id="rwlvn">1</b></button>
    <button class="rwgift" id="rwgift" aria-label="Rewards"><span aria-hidden="true">🎁</span><i class="dot" hidden></i></button>`;
  q('#purse').before(hdr);

  /* ------------------------------------------------------------ lobby strip: jackpot, daily spin, live wins */
  const strip = document.createElement('section'); strip.className = 'rwstrip'; strip.id = 'rwstrip';
  strip.innerHTML = `<div class="rwjp"><span class="k">Back Room Jackpot</span><b id="rwjp">$250,000</b><span class="s">Grows with every bet. Any round can hit it.</span></div>
    <button class="rwcta" id="rwcta"><span class="w" aria-hidden="true"></span><span class="t"><b id="rwctab">Daily spin ready</b><small id="rwctas">Spin for up to $100K</small></span></button>
    <div class="rwtick" aria-label="Recent big wins"><span class="k">Live wins</span><div class="rwtrk"><div class="rwtin" id="rwtin"><span>Big wins from the floor show up here.</span></div></div></div>`;
  q('.pstats').before(strip);
  q('#rwcta').onclick = () => open('daily');

  /* ------------------------------------------------------------ modal */
  const M = document.createElement('div'); M.className = 'rwm'; M.hidden = true;
  M.innerHTML = `<div class="rwbox" role="dialog" aria-modal="true" aria-labelledby="rwh">
    <button class="ax rwx" aria-label="Close">×</button>
    <div class="rwhead"><div class="rwbadge" id="rwbadge"></div><div><h3 id="rwh">Rewards</h3><p class="asub" id="rwsub"></p><div class="rwxp"><i id="rwxpb"></i></div><small id="rwxpt"></small></div></div>
    <nav class="rwtabs">${[['daily', 'Daily'], ['missions', 'Missions'], ['vip', 'VIP'], ['badges', 'Badges'], ['shop', 'Shop']].map(([k, t]) => `<button data-t="${k}">${t}<i hidden></i></button>`).join('')}</nav>
    <div class="rwbody" id="rwbody"></div></div>`;
  document.body.appendChild(M);
  let tab = 'daily';
  const close = () => { M.hidden = true; };
  M.addEventListener('click', e => { if (e.target === M) close(); }); M.querySelector('.rwx').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape' && !M.hidden) close(); });
  M.querySelectorAll('.rwtabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; SFX.click(); render(); });
  q('#rwgift').onclick = () => open(); q('#rwlv').onclick = () => open('vip');
  function open(t) { if (t) tab = t; else tab = spinReady() ? 'daily' : missionClaimable() ? 'missions' : tab; M.hidden = false; render(); }

  /* ------------------------------------------------------------ daily spin */
  const PRIZES = [[1000, 30], [2500, 25], [5000, 20], [10000, 12], [25000, 8], [50000, 4], [100000, 1]];
  const spinReady = () => D.spinDay !== today();
  const streakNext = () => D.spinDay === today(-1) ? Math.min(D.streak + 1, 99) : 1;
  const streakMult = s => 1 + Math.min(6, s - 1) * .1;
  let spinning = false;
  function wheelSVG() {
    const segs = []; PRIZES.forEach(([v], i) => segs.push(v)); const order = [1000, 25000, 2500, 5000, 100000, 1000, 10000, 2500, 50000, 5000, 1000, 10000, 2500, 25000, 5000, 1000];
    const n = order.length, R = 120, col = v => v >= 100000 ? '#f4e5bd' : v >= 50000 ? '#a61d36' : v >= 25000 ? '#7a2bd6' : v >= 10000 ? '#1b7a52' : v >= 5000 ? '#24508f' : v >= 2500 ? '#2a2a2a' : '#5f4724';
    let p = '';
    order.forEach((v, i) => { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, x0 = 130 + R * Math.cos(a0), y0 = 130 + R * Math.sin(a0), x1 = 130 + R * Math.cos(a1), y1 = 130 + R * Math.sin(a1), am = (a0 + a1) / 2;
      p += `<path d="M130 130 L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${col(v)}" stroke="#d4b26a" stroke-width="1.2"/>`;
      p += `<text x="${(130 + 82 * Math.cos(am)).toFixed(1)}" y="${(130 + 82 * Math.sin(am)).toFixed(1)}" transform="rotate(${(am * 180 / Math.PI + 90).toFixed(1)} ${(130 + 82 * Math.cos(am)).toFixed(1)} ${(130 + 82 * Math.sin(am)).toFixed(1)})" text-anchor="middle" dominant-baseline="middle" fill="${v >= 100000 ? '#3a2406' : '#f3ebdb'}" font-size="${v >= 100000 ? 15 : 13}" font-weight="800" font-family="DM Sans,sans-serif">${v >= 1000 ? (v / 1000) + 'K' : v}</text>`; });
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI - Math.PI / 2; p += `<circle cx="${(130 + 124 * Math.cos(a)).toFixed(1)}" cy="${(130 + 124 * Math.sin(a)).toFixed(1)}" r="3" fill="#f4e5bd"/>`; }
    return { order, svg: `<svg viewBox="0 0 260 260" class="rwwheel" id="rwwheel"><circle cx="130" cy="130" r="128" fill="#120d08" stroke="#d4b26a" stroke-width="3"/>${p}<circle cx="130" cy="130" r="26" fill="#0d0b08" stroke="#d4b26a" stroke-width="3"/><text x="130" y="131" text-anchor="middle" dominant-baseline="middle" fill="#d4b26a" font-size="15" font-weight="900" font-family="Playfair Display,serif">JK</text></svg>` };
  }
  async function spin() {
    if (spinning || !spinReady()) return; spinning = true;
    const W = q('#rwwheel'), { order } = wheelSVG();
    let tot = 0; for (const [, w] of PRIZES) tot += w; let r = Math.random() * tot, prize = 1000; for (const [v, w] of PRIZES) { if ((r -= w) < 0) { prize = v; break; } }
    const slots = order.map((v, i) => [v, i]).filter(([v]) => v === prize), idx = slots[rnd(slots.length)][1], n = order.length;
    const target = 360 * 7 + (360 - (idx + .5) * 360 / n) + (Math.random() - .5) * (300 / n);
    const btn = q('#rwspin'); if (btn) btn.disabled = true; SFX.whoosh();
    let lastSeg = -1; const t0 = performance.now(), Dur = RM ? 300 : 4600;
    await new Promise(res => { (function f(t) { const k = Math.min(1, (t - t0) / Dur), e = 1 - Math.pow(1 - k, 4), a = target * e; W.style.transform = `rotate(${a}deg)`; const seg = Math.floor(((a % 360) / 360) * n); if (seg !== lastSeg) { lastSeg = seg; SFX.tick(1 + (1 - k) * .4); } if (k < 1) requestAnimationFrame(f); else res(); })(t0); });
    const st = streakNext(), amt = r100(prize * tier().m * streakMult(st));
    D.streak = st; D.spinDay = today(); save();
    Bank.give(amt, W); SFX.big(); FX.rain(prize >= 25000 ? 140 : 70, 'coin');
    const out = q('#rwspinout'); if (out) out.innerHTML = `<b>${fmt(amt)}</b><span>${fmt(prize)} × ${tier().n} ${tier().m}×${st > 1 ? ` × day ${st} streak` : ''}</span>`;
    check(); spinning = false; paint(); setTimeout(() => { if (!M.hidden && tab === 'daily') render(); }, 2600);
  }

  /* ------------------------------------------------------------ free chips every 3 hours */
  const HOUR = 3 * 3600e3;
  const hourAmt = () => r100(2000 * tier().m * (1 + D.lv * .05));
  const hourLeft = () => Math.max(0, D.hourAt + HOUR - Date.now());
  function claimHour(src) { if (hourLeft() > 0) return; D.hourAt = Date.now(); save(); const a = hourAmt(); Bank.give(a, src); SFX.coin(); FX.burst(center(src).x, center(src).y, { n: 40, up: true }); paint(); render(); }

  /* ------------------------------------------------------------ missions */
  const POOL = [
    { k: 'rounds', t: n => `Play ${n} rounds`, n: () => pick([20, 30, 40]) },
    { k: 'wins', t: n => `Win ${n} rounds`, n: () => pick([8, 12, 15]) },
    { k: 'wager', t: n => `Bet ${short(n)} in total`, n: b => r100(b * pick([3, 5, 8])) },
    { k: 'mult', t: n => `Land a ${n}× win or better`, n: () => pick([5, 10, 20]) },
    { k: 'variety', t: n => `Play ${n} different games`, n: () => pick([3, 4, 5]) },
    { k: 'bigwin', t: n => `Win ${short(n)} in one round`, n: b => r100(b * pick([.5, 1, 2])) },
    { k: 'hot', t: (n, g) => `Play ${n} rounds of ${g}`, n: () => pick([8, 12]) },
    { k: 'run', t: n => `Win ${n} rounds in a row`, n: () => pick([3, 4]) },
  ];
  function missions() {
    if (D.miss && D.miss.day === today()) return D.miss.list;
    const base = Math.max(1000, Math.min(Bank.bal, 5e9)), pool = shuffle(POOL.slice()).slice(0, 3);
    D.miss = { day: today(), list: pool.map(p => ({ k: p.k, n: p.n(base), p: 0, done: false, claimed: false, set: [] })) }; save(); return D.miss.list;
  }
  const missTitle = m => { const p = POOL.find(x => x.k === m.k), g = GAMES.find(x => x.id === hotGame()); return p.t(m.n, g ? g.name : 'the hot game'); };
  const missReward = () => r100(1500 * tier().m * (1 + D.lv * .08));
  const missionClaimable = () => missions().some(m => m.done && !m.claimed);
  function claimMission(i, src) { const m = missions()[i]; if (!m || !m.done || m.claimed) return; m.claimed = true; save(); const a = missReward(); Bank.give(a, src); addXP(150); SFX.win(5); paint(); render();
    if (missions().every(x => x.claimed)) setTimeout(() => { const b = r100(missReward() * 2); Bank.give(b, src); toast(`All three missions done: bonus ${fmt(b)}!`); FX.rain(80, 'conf'); }, 700); }

  /* ------------------------------------------------------------ badges */
  const ACH = [
    ['first', 'First blood', 'Win your first round', 1000],
    ['r100', 'Regular', 'Play 100 rounds', 2500],
    ['r1000', 'Lives here now', 'Play 1,000 rounds', 25000],
    ['x10', 'Ten bagger', 'Win 10× your bet', 2500],
    ['x100', 'Hundred club', 'Win 100× your bet', 25000],
    ['x1000', 'Thousandaire', 'Win 1,000× your bet', 250000],
    ['w10k', 'Big night', 'Win $10,000 in one round', 5000],
    ['w1m', 'Millionaire round', 'Win $1,000,000 in one round', 100000],
    ['b100k', 'Six figures', 'Reach a $100,000 bankroll', 10000],
    ['b1m', 'Millionaire', 'Reach a $1,000,000 bankroll', 50000],
    ['b1b', 'Billionaire', 'Reach a $1,000,000,000 bankroll', 5000000],
    ['all', 'Tourist', 'Play every game on the floor', 20000],
    ['run5', 'On fire', 'Win 5 rounds in a row', 5000],
    ['run10', 'Unstoppable', 'Win 10 rounds in a row', 50000],
    ['vip', 'Velvet rope', 'Enter the High Roller Lounge', 25000],
    ['jackpot', 'Jackpot!', 'Hit the Back Room Jackpot', 100000],
    ['daily7', 'Creature of habit', 'Spin the daily wheel 7 days running', 50000],
    ['lv10', 'Gold member', 'Reach level 10', 20000],
    ['lv25', 'Made it', 'Reach level 25', 100000],
    ['lv50', 'Black Card', 'Reach level 50', 1000000],
  ];
  const ICONS = { first: '🩸', r100: '🎟', r1000: '🏠', x10: '🔟', x100: '💯', x1000: '🚀', w10k: '🌙', w1m: '💰', b100k: '📈', b1m: '🤑', b1b: '🏦', all: '🗺', run5: '🔥', run10: '⚡', vip: '👑', jackpot: '🎰', daily7: '📅', lv10: '🥇', lv25: '🏅', lv50: '🖤' };
  const queue = []; let showing = false;
  function unlock(id) { if (D.ach[id]) return; const a = ACH.find(x => x[0] === id); if (!a) return; D.ach[id] = Date.now(); save(); queue.push(a); if (!showing) nextBadge(); }
  function nextBadge() { const a = queue.shift(); if (!a) { showing = false; return; } showing = true;
    const c = el('div', 'rwach', `<div class="i">${ICONS[a[0]] || '🏆'}</div><div><small>Badge unlocked</small><b>${esc(a[1])}</b><span>${esc(a[2])} · +${fmt(a[3])}</span></div>`); document.body.appendChild(c);
    SFX.gem(); setTimeout(() => { Bank.give(a[3], c, true); toast(`${a[1]}: +${fmt(a[3])}`); }, 500);
    setTimeout(() => c.classList.add('out'), 3600); setTimeout(() => { c.remove(); nextBadge(); }, 4100); }
  function check(ev) {
    const s = Stats.s;
    if (s.played >= 100) unlock('r100'); if (s.played >= 1000) unlock('r1000');
    if (Bank.bal >= 1e5) unlock('b100k'); if (Bank.bal >= 1e6) unlock('b1m'); if (Bank.bal >= 1e9) unlock('b1b');
    if (D.lv >= 10) unlock('lv10'); if (D.lv >= 25) unlock('lv25'); if (D.lv >= 50) unlock('lv50');
    if (D.streak >= 7) unlock('daily7');
    if (GAMES.filter(g => !g.vip).every(g => D.games[g.id])) unlock('all');
    if (D.run >= 5) unlock('run5'); if (D.run >= 10) unlock('run10');
    if (ev) { const { bet, payout } = ev, m = bet ? payout / bet : 0, net = payout - bet;
      if (net > 0) unlock('first'); if (m >= 10) unlock('x10'); if (m >= 100) unlock('x100'); if (m >= 1000) unlock('x1000');
      if (net >= 1e4) unlock('w10k'); if (net >= 1e6) unlock('w1m'); }
  }

  /* ------------------------------------------------------------ levels */
  function addXP(n) { D.xp += n; let up = 0; while (D.xp >= need(D.lv)) { D.xp -= need(D.lv); D.lv++; up++; } save(); if (up) levelUp(); paint(); }
  function levelUp() {
    const L = D.lv, t = tier(), newTier = t.lv === L, amt = r100(500 * L * t.m);
    const o = el('div', 'rwlvup' + (newTier ? ' tier' : ''), `<div class="rays"></div><div class="in"><small>${newTier ? 'New VIP tier' : 'Level up'}</small><h3>${newTier ? esc(t.n) : 'Level ' + L}</h3>${newTier ? `<p>Level ${L} · daily spin ×${t.m} · lounge cashback ${Math.round(t.cb * 100)}%</p>` : ''}<b>+${fmt(amt)}</b><span class="tap">tap to continue</span></div>`);
    o.style.setProperty('--tc', t.c); document.body.appendChild(o); SFX.big(); FX.rain(newTier ? 140 : 70, 'conf');
    Bank.give(amt, null, true); const done = () => { o.classList.add('out'); setTimeout(() => o.remove(), 400); }; o.onclick = done; setTimeout(done, 3400);
  }

  /* ------------------------------------------------------------ jackpot */
  const JSEED = 250000;
  function jackpot(bet) {
    D.jp = Math.min(D.jp + bet * .015, 1e15);
    const p = Math.min(1 / 2000, bet / (D.jp * 25));
    if (Math.random() < p) { const amt = Math.round(D.jp); D.jp = JSEED * tier().m; save(); setTimeout(() => hitJackpot(amt), 1200); }
  }
  function hitJackpot(amt) {
    const o = el('div', 'rwjhit', `<div class="rays"></div><div class="in"><small>The Back Room</small><h3>JACKPOT</h3><b>$0</b><span class="tap">tap to collect</span></div>`); document.body.appendChild(o);
    SFX.big(); setTimeout(() => SFX.big(), 900); for (let i = 0; i < 5; i++) setTimeout(() => FX.rain(160, i % 2 ? 'conf' : 'coin'), i * 400);
    const b = o.querySelector('b'), t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 2600), e = 1 - Math.pow(1 - k, 4); b.textContent = fmt(amt * e); if (k < 1 && o.isConnected) requestAnimationFrame(f); })(t0);
    let paid = false; const pay = () => { if (paid) return; paid = true; Bank.give(amt, o.querySelector('h3')); unlock('jackpot'); o.classList.add('out'); setTimeout(() => o.remove(), 500); };
    o.onclick = pay; setTimeout(pay, 6500); paint();
  }

  /* ------------------------------------------------------------ every round */
  addEventListener('br-round', e => {
    const { id, bet, payout } = e.detail || {}; if (!(bet > 0)) return;
    const g = GAMES.find(x => x.id === id), m = payout / bet, win = payout > bet, lose = payout < bet;
    addXP(Math.round((10 + Math.floor(10 * Math.log10(1 + bet))) * (id && id === hotGame() ? 2 : 1)));
    if (id) D.games[id] = (D.games[id] || 0) + 1;
    if (win) { D.run++; D.bestRun = Math.max(D.bestRun, D.run); } else if (lose) D.run = 0;
    for (const x of missions()) { if (x.done) continue;
      if (x.k === 'rounds') x.p++; else if (x.k === 'wins' && win) x.p++; else if (x.k === 'wager') x.p += bet;
      else if (x.k === 'mult' && m >= x.n) x.p = x.n; else if (x.k === 'bigwin' && payout - bet >= x.n) x.p = x.n;
      else if (x.k === 'variety' && id && !x.set.includes(id)) { x.set.push(id); x.p = x.set.length; }
      else if (x.k === 'hot' && id === hotGame()) x.p++; else if (x.k === 'run') x.p = Math.max(x.p, Math.min(x.n, D.run));
      if (x.p >= x.n) { x.p = x.n; x.done = true; setTimeout(() => { toast(`Mission complete: ${missTitle(x)}`); SFX.bell(); }, 600); }
    }
    jackpot(bet); save(); check({ bet, payout }); paint();
    if (g && g.vip && window.Lounge) Lounge.round(bet, payout);
  });

  /* ------------------------------------------------------------ live win feed (real big wins posted by players) */
  async function feed() {
    try { const r = await fetch(API + '/rest/v1/messages?select=username,body&kind=eq.win&order=id.desc&limit=14', { headers: { apikey: PK } }); if (!r.ok) return;
      const rows = await r.json(); if (!rows.length) return;
      const html = rows.map(x => `<span>🏆 <b>${esc(x.username)}</b> ${esc(x.body)}</span>`).join('');
      q('#rwtin').innerHTML = html + html; q('#rwtin').style.setProperty('--n', rows.length);
    } catch (e) {}
  }
  feed(); setInterval(() => { if (!document.hidden && !q('#lobby').hidden) feed(); }, 45000);

  /* ------------------------------------------------------------ shop: felts and card backs */
  const SHOP = {
    felt: [['emerald', 'Emerald', 0, '#0f4c39'], ['royal', 'Royal blue', 50000, '#173a73'], ['burgundy', 'Burgundy', 50000, '#5a1020'], ['midnight', 'Midnight', 250000, '#121826'], ['violet', 'Velvet violet', 500000, '#3a1856'], ['gold', 'Gold leaf', 5000000, '#8a6a26']],
    back: [['classic', 'Classic red', 0, '#7d1527'], ['jk', 'JK monogram', 25000, '#0d0d0d'], ['navy', 'Navy lattice', 100000, '#17305a'], ['emerald', 'Emerald', 100000, '#0f4c39'], ['gold', 'Gold foil', 1000000, '#c99a3a'], ['holo', 'Holographic', 10000000, '#7a6cff']],
  };
  function applyCosm() { document.body.dataset.felt = D.felt; document.body.dataset.back = D.back; }
  function buy(kind, id, src) {
    const it = SHOP[kind].find(x => x[0] === id); if (!it) return;
    if (D.owned[kind].includes(id)) { D[kind] = id; save(); applyCosm(); SFX.chip(); render(); return; }
    if (Bank.busy) { toast('Finish your current round first.'); return; }
    if (Bank.bal < it[2]) { toast(`You need ${fmt(it[2])} for ${it[1]}.`); return; }
    Bank.set(Bank.bal - it[2]); D.owned[kind].push(id); D[kind] = id; save(); applyCosm(); SFX.gem(); FX.burst(center(src).x, center(src).y, { n: 30, type: 'gem', up: true }); toast(`${it[1]} unlocked.`); render();
  }

  /* ------------------------------------------------------------ painting */
  function paint() {
    const t = tier(), pct = Math.round(D.xp / need(D.lv) * 100);
    q('#rwlvn').textContent = D.lv; const lv = q('#rwlv'); lv.style.setProperty('--tc', t.c); lv.style.setProperty('--p', pct); lv.title = `Level ${D.lv} · ${t.n}`;
    const f = q('#rwfire'); f.hidden = D.run < 3; f.querySelector('b').textContent = D.run; f.classList.toggle('hot', D.run >= 6);
    const ready = spinReady() || hourLeft() === 0 || missionClaimable(); q('#rwgift .dot').hidden = !ready; q('#rwgift').classList.toggle('ready', ready);
    q('#rwjp').textContent = fmt(D.jp);
    const ctaB = q('#rwctab'), ctaS = q('#rwctas'), cta = q('#rwcta');
    if (spinReady()) { ctaB.textContent = 'Daily spin ready'; ctaS.textContent = `Up to ${short(100000 * t.m * streakMult(streakNext()))} · day ${streakNext()} streak`; cta.classList.add('ready'); }
    else if (hourLeft() === 0) { ctaB.textContent = 'Free chips ready'; ctaS.textContent = `Collect ${fmt(hourAmt())}`; cta.classList.add('ready'); cta.onclick = () => open('daily'); }
    else { const ms = missions(), d = ms.filter(m => m.done).length; ctaB.textContent = `Missions ${d}/3`; ctaS.textContent = `Next free chips in ${dur(hourLeft())}`; cta.classList.remove('ready'); }
    M.querySelectorAll('.rwtabs button').forEach(b => { b.classList.toggle('on', b.dataset.t === tab); const i = b.querySelector('i'); i.hidden = !((b.dataset.t === 'daily' && (spinReady() || hourLeft() === 0)) || (b.dataset.t === 'missions' && missionClaimable())); });
  }
  const dur = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}h ${m}m` : m ? `${m}m ${x}s` : `${x}s`; };
  function render() {
    if (M.hidden) return; paint();
    const t = tier(), nx = TIERS[tierIdx() + 1];
    q('#rwbadge').innerHTML = `<span style="--tc:${t.c}">${D.lv}</span>`; q('#rwh').textContent = `${t.n} · Level ${D.lv}`;
    q('#rwsub').textContent = nx ? `${nx.lv - D.lv} level${nx.lv - D.lv > 1 ? 's' : ''} to ${nx.n}` : 'Top tier. The house salutes you.';
    q('#rwxpb').style.width = Math.round(D.xp / need(D.lv) * 100) + '%'; q('#rwxpt').textContent = `${D.xp.toLocaleString()} / ${need(D.lv).toLocaleString()} XP · ${GAMES.find(g => g.id === hotGame())?.name || ''} gives 2× XP today`;
    const B = q('#rwbody');
    if (tab === 'daily') {
      const { svg } = wheelSVG(), ready = spinReady(), hl = hourLeft();
      B.innerHTML = `<div class="rwdaily"><div class="rwwrap"><div class="rwptr"></div>${svg}</div>
        <div class="rwdside"><h4>Daily spin</h4><p>${ready ? `One free spin a day. Your ${esc(t.n)} tier multiplies it by ${t.m}×, and day ${streakNext()} of your streak adds ${Math.round((streakMult(streakNext()) - 1) * 100)}%.` : `Spun today. Come back tomorrow to keep your ${D.streak}-day streak going.`}</p>
          <button class="btn big" id="rwspin" ${ready ? '' : 'disabled'}>${ready ? 'Spin' : 'Back tomorrow'}</button><div class="rwout" id="rwspinout"></div>
          <div class="rwhour"><div><b>Free chips</b><span>${hl ? `Next ${fmt(hourAmt())} in ${dur(hl)}` : `${fmt(hourAmt())} waiting for you`}</span></div><button class="btn sm grn" id="rwhourb" ${hl ? 'disabled' : ''}>${hl ? 'Soon' : 'Collect'}</button></div>
          <div class="rwstreak">${[1, 2, 3, 4, 5, 6, 7].map(d => `<i class="${d <= (ready ? D.streak && D.spinDay === today(-1) ? D.streak : 0 : D.streak) ? 'on' : ''}">${d}</i>`).join('')}<span>day streak</span></div></div></div>`;
      const sb = q('#rwspin'); if (sb) sb.onclick = spin; const hb = q('#rwhourb'); if (hb) hb.onclick = () => claimHour(hb);
    } else if (tab === 'missions') {
      const ms = missions(), rw = missReward();
      B.innerHTML = `<p class="rwnote">Three new missions every day. Each pays <b>${fmt(rw)}</b> and 150 XP. Finish all three for a <b>${fmt(rw * 2)}</b> bonus.</p>` + ms.map((m, i) => `<div class="rwmis ${m.done ? 'done' : ''} ${m.claimed ? 'claimed' : ''}"><div class="t"><b>${esc(missTitle(m))}</b><div class="bar"><i style="width:${Math.min(100, m.p / m.n * 100)}%"></i></div><small>${m.k === 'wager' || m.k === 'bigwin' ? `${short(m.p)} / ${short(m.n)}` : `${Math.floor(m.p)} / ${m.n}`}</small></div><button class="btn sm ${m.done && !m.claimed ? 'grn' : ''}" data-i="${i}" ${m.done && !m.claimed ? '' : 'disabled'}>${m.claimed ? 'Claimed' : m.done ? 'Claim' : fmt(rw)}</button></div>`).join('') + `<p class="rwnote dim">New missions in ${dur(new Date(new Date().setHours(24, 0, 0, 0)) - Date.now())}.</p>`;
      B.querySelectorAll('[data-i]').forEach(b => b.onclick = () => claimMission(+b.dataset.i, b));
    } else if (tab === 'vip') {
      B.innerHTML = `<p class="rwnote">Every bet earns XP: bigger bets earn more, and today's hot game pays double. Each level pays chips, and every tier boosts your daily spin, free chips and missions.</p><div class="rwtiers">` + TIERS.map((x, i) => `<div class="rwtier ${x === t ? 'cur' : ''} ${D.lv >= x.lv ? 'got' : ''}" style="--tc:${x.c}"><div class="card"><b>${x.n}</b><span>Level ${x.lv}+</span></div><ul><li>Daily spin ×${x.m}</li><li>Free chips ${fmt(r100(2000 * x.m))}+</li><li>Lounge cashback ${Math.round(x.cb * 100)}%</li></ul></div>`).join('') + `</div>`;
    } else if (tab === 'badges') {
      const got = ACH.filter(a => D.ach[a[0]]).length;
      B.innerHTML = `<p class="rwnote">${got} of ${ACH.length} badges. Each one pays out the first time you earn it.</p><div class="rwbadges">` + ACH.map(a => `<div class="rwb ${D.ach[a[0]] ? 'got' : ''}"><div class="i">${ICONS[a[0]]}</div><b>${esc(a[1])}</b><span>${esc(a[2])}</span><em>${fmt(a[3])}</em></div>`).join('') + `</div>`;
    } else if (tab === 'shop') {
      const row = (kind, title) => `<h4>${title}</h4><div class="rwshop">` + SHOP[kind].map(([id, n, p, c]) => { const own = D.owned[kind].includes(id), on = D[kind] === id; return `<button class="rwitem ${on ? 'on' : ''}" data-k="${kind}" data-id="${id}"><span class="sw ${kind}" style="--sc:${c}"></span><b>${n}</b><small>${on ? 'In use' : own ? 'Owned · use' : p ? fmt(p) : 'Free'}</small></button>`; }).join('') + `</div>`;
      B.innerHTML = `<p class="rwnote">Spend chips on how your tables look. Bought items are yours to switch between.</p>` + row('felt', 'Table felt') + row('back', 'Card backs');
      B.querySelectorAll('.rwitem').forEach(b => b.onclick = () => buy(b.dataset.k, b.dataset.id, b));
    }
  }

  /* ------------------------------------------------------------ start */
  addEventListener('acct', () => { const k = keyOf(); if (k === curKey) return; curKey = k; D = load(); applyCosm(); paint(); });
  missions(); applyCosm(); paint(); check();
  setInterval(() => { paint(); if (!M.hidden && tab === 'daily') { const s = q('#rwhourb'); if (s && s.disabled && hourLeft() === 0) render(); } }, 1000);
  if (spinReady() && Stats.s.played > 0) setTimeout(() => { if (q('#lobby').hidden === false && !document.body.classList.contains('w-loading')) toast('🎁 Your daily spin is ready.'); }, 2500);

  return { open, tier, tiers: TIERS, get level() { return D.lv; }, unlock, get data() { return D; }, short, hotGame };
})();
