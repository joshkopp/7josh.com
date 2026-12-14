/* The Back Room: the High Roller Lounge.
   A members-only room behind a velvet rope: $10,000 minimum bets, a high-limit chip rack, cashback on
   lounge losses, and three games you only find in here: Mega Wheel, Hi-Lo Royale and Casino War.
   Play money only. */
'use strict';
const VIP_MIN = 10000, VIP_GATE = 100000;
const VIP_RACK = [[10000, 'c10k'], [50000, 'c50k'], [100000, 'c100k'], [500000, 'c500k'], [1000000, 'c1m'], [5000000, 'c5m']];
const STD_RACK = [[1, 'c1'], [5, 'c5'], [25, 'c25'], [100, 'c100'], [500, 'c500'], [1000, 'c1k'], [5000, 'c5k']];
const rackHTML = list => list.map(([v, c]) => `<button class="chip ${c}" data-v="${v}" aria-label="${v} chip">${v >= 1e6 ? v / 1e6 + 'M' : v >= 1000 ? v / 1000 + 'K' : v}</button>`).join('');
const vipEnter = () => { document.body.classList.add('vipmode'); $('#rack').innerHTML = rackHTML(VIP_RACK); if (Bet.v < VIP_MIN) Bet.set(VIP_MIN); Bet.show(); };
const vipLeave = () => { document.body.classList.remove('vipmode'); $('#rack').innerHTML = rackHTML(STD_RACK); Bet.show(); };
const VIPART = (glyph, sub) => `<div class="a-vip"><b>${glyph}</b><span>${sub}</span></div>`;

/* =============================================================== MEGA WHEEL */
reg((() => {
  const SPOTS = [1, 2, 5, 10, 20, 50], COUNT = { 1: 24, 2: 15, 5: 8, 10: 4, 20: 2, 50: 1 };
  const COL = { 1: '#e8c46a', 2: '#3f7fd8', 5: '#d0457a', 10: '#7a4ad6', 20: '#2a9a6a', 50: '#c22d3e' };
  const BOOST = [[2, .5], [3, .25], [5, .15], [10, .07], [25, .025], [50, .005]];
  // a fixed layout that spreads the big numbers around the rim
  // spread every number evenly around the rim: each slot goes to whichever number is furthest behind its share
  const SEGS = (() => { const tot = 54, out = [], placed = {}; SPOTS.forEach(v => placed[v] = 0);
    for (let k = 0; k < tot; k++) { let best = 1, gap = -1e9; for (const v of SPOTS) { const g = COUNT[v] * (k + 1) / tot - placed[v]; if (g > gap) { gap = g; best = v; } } placed[best]++; out.push(best); }
    return out; })();
  const N = SEGS.length;
  const G = { id: 'mwheel', name: 'Mega Wheel', cat: 'High Roller', vip: true, minBet: VIP_MIN, desc: 'Pick a number and spin the big wheel. A random Top Slot can multiply your number up to 50×.', edge: 'VIP', tc: 'rgba(80,50,10,.95)', art: VIPART('☸', 'Top Slot to 50×') };
  let R, pickV = 1, busy = false, rot = 0, hist = [];
  function wheel() {
    const c = 200, r = 188; let s = '';
    SEGS.forEach((v, i) => { const a0 = i / N * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / N * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
      s += `<path d="M${c} ${c} L${(c + r * Math.cos(a0)).toFixed(2)} ${(c + r * Math.sin(a0)).toFixed(2)} A${r} ${r} 0 0 1 ${(c + r * Math.cos(a1)).toFixed(2)} ${(c + r * Math.sin(a1)).toFixed(2)}Z" fill="${COL[v]}" stroke="#1a1208" stroke-width="1"/>`;
      const tx = c + 160 * Math.cos(am), ty = c + 160 * Math.sin(am);
      s += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${(am * 180 / Math.PI + 90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="${v >= 10 ? 13 : 15}" font-weight="900" font-family="DM Sans,sans-serif" fill="${v === 1 ? '#2a1a04' : '#fff'}">${v}</text>`;
      s += `<circle cx="${(c + 194 * Math.cos(a0)).toFixed(1)}" cy="${(c + 194 * Math.sin(a0)).toFixed(1)}" r="2.6" fill="#f4e5bd"/>`; });
    return `<svg viewBox="0 0 400 400" class="mwsvg" id="mwW"><circle cx="200" cy="200" r="199" fill="#140d06" stroke="#d4b26a" stroke-width="2"/>${s}<circle cx="200" cy="200" r="118" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><circle cx="200" cy="200" r="64" fill="#0d0a06" stroke="#d4b26a" stroke-width="4"/><text x="200" y="196" text-anchor="middle" font-size="22" font-weight="900" font-family="Playfair Display,serif" fill="#d4b26a">MEGA</text><text x="200" y="220" text-anchor="middle" font-size="12" letter-spacing="3" font-weight="700" font-family="DM Sans,sans-serif" fill="#b9ad95">WHEEL</text></svg>`;
  }
  const drawBoost = () => { let r = Math.random(), t = 0; for (const [b, p] of BOOST) { t += p; if (r < t) return b; } return 2; };
  async function spin() {
    if (busy) return; const bet = Bet.take(); if (!bet) return; busy = true; $$('.mwspot,.mwgo', R).forEach(b => b.disabled = true); banner($('#mwM'), '');
    // Top Slot: one spin in five lights a random number with a multiplier
    const top = Math.random() < .2 ? { v: pick(SPOTS), b: drawBoost() } : null;
    const ts = $('#mwTop'); ts.className = 'mwtop spin'; ts.innerHTML = '<span>Top Slot</span><b>…</b>';
    await sleep(RM ? 50 : 900);
    if (top) { ts.className = 'mwtop hit'; ts.innerHTML = `<span>Top Slot</span><b style="--c:${COL[top.v]}">${top.v} · ${top.b}×</b>`; SFX.bell(); } else { ts.className = 'mwtop'; ts.innerHTML = '<span>Top Slot</span><b>no boost</b>'; }
    const payFor = i => SEGS[i] === pickV ? bet * (pickV + 1) * (top && top.v === pickV ? top.b : 1) : 0;
    const idx = tilt(4, () => rnd(N), payFor), W = $('#mwW');
    const target = rot - (rot % 360) + 360 * 6 + (360 - (idx + .5) * 360 / N) + (Math.random() - .5) * (280 / N);
    const t0 = performance.now(), Dur = RM ? 200 : 5200, start = rot; let last = -1;
    await new Promise(res => { (function f(t) { const k = Math.min(1, (t - t0) / Dur), e = 1 - Math.pow(1 - k, 4), a = start + (target - start) * e; W.style.transform = `rotate(${a}deg)`;
      const seg = Math.floor((((360 - (a % 360)) % 360) / 360) * N); if (seg !== last) { last = seg; SFX.tick(1 + (1 - k) * .3); const p = $('#mwPtr'); p.classList.remove('k'); void p.offsetWidth; p.classList.add('k'); }
      if (k < 1) requestAnimationFrame(f); else res(); })(t0); });
    rot = target; SFX.stop(); const v = SEGS[idx], pay = payFor(idx);
    settle(bet, pay, W, { big: 20 });
    hist.unshift(v); hist = hist.slice(0, 18); $('#mwH').innerHTML = hist.map(x => `<span class="mwd" style="--c:${COL[x]}">${x}</span>`).join('');
    banner($('#mwM'), `Landed on ${v}. ` + (pay ? `+${fmt(pay - bet)}${top && top.v === pickV ? ` with the ${top.b}× Top Slot!` : ''}` : `−${fmt(bet)}`), pay ? 'win' : 'lose');
    busy = false; $$('.mwspot,.mwgo', R).forEach(b => b.disabled = false);
  }
  G.init = root => { R = root; root.innerHTML = `<div class="ghead vipg"><div><span class="vipk">High Roller Lounge</span><h2 class="gtxt">Mega Wheel</h2><p>Pick a number. If the wheel stops on it you get paid that many times your bet, plus your stake back. One spin in five, the Top Slot boosts a random number up to 50×.</p></div></div>
    <div class="felt vipf mwfelt"><div class="mwstage"><div class="mwptr" id="mwPtr"></div><div class="mwrim">${wheel()}</div><div class="mwtop" id="mwTop"><span>Top Slot</span><b>ready</b></div></div>
      <div class="mwspots">${SPOTS.map(v => `<button class="mwspot${v === 1 ? ' on' : ''}" data-v="${v}" style="--c:${COL[v]}"><b>${v}</b><small>pays ${v}:1 · ${COUNT[v]}/54</small></button>`).join('')}</div>
      <div class="row ctr"><button class="btn big mwgo">Spin the wheel</button></div>
      <div class="banner" id="mwM"></div><div class="hist" id="mwH"></div></div>`;
    $$('.mwspot', root).forEach(b => b.onclick = () => { pickV = +b.dataset.v; $$('.mwspot', root).forEach(x => x.classList.toggle('on', x === b)); SFX.chip(); });
    $('.mwgo', root).onclick = spin; };
  G.enter = vipEnter; G.leave = vipLeave;
  return G; })());

/* =============================================================== HI-LO ROYALE */
reg((() => {
  const G = { id: 'hilo', name: 'Hi-Lo Royale', cat: 'High Roller', vip: true, minBet: VIP_MIN, desc: 'Call the next card higher or lower. Every right call multiplies your stake. Cash out any time.', edge: 'VIP', tc: 'rgba(90,16,32,.95)', art: VIPART('♠', 'Higher or lower') };
  let R, bet = 0, mult = 1, card = null, live = false, busy = false, steps = 0, skips = 0;
  const rv = c => RANKS.indexOf(c.r) + 1, newCard = () => ({ r: pick(RANKS), s: pick(SUITS) });
  const pHi = c => (14 - rv(c)) / 13, pLo = c => rv(c) / 13, step = p => Math.min(1000, .97 / p);
  function paintBtns() {
    const hi = $('#hlHi'), lo = $('#hlLo'), co = $('#hlCash'), sk = $('#hlSkip'), dl = $('#hlDeal');
    dl.hidden = live; hi.hidden = lo.hidden = co.hidden = sk.hidden = !live;
    if (live && card) { const r = rv(card);
      hi.innerHTML = r === 13 ? `Same · ${fmtx(step(1 / 13))}` : `Higher or same · ${fmtx(step(pHi(card)))}`;
      lo.innerHTML = r === 1 ? `Same · ${fmtx(step(1 / 13))}` : `Lower or same · ${fmtx(step(pLo(card)))}`;
      co.innerHTML = steps ? `Cash out ${fmt(bet * mult)}` : 'Cash out'; co.disabled = !steps || busy; sk.disabled = busy || skips >= 3; sk.textContent = `Skip card (${3 - skips} left)`;
      hi.disabled = lo.disabled = busy; }
    $('#hlMult').textContent = fmtx(mult); $('#hlWin').textContent = live ? fmt(bet * mult) : '—'; $('#hlStep').textContent = steps;
  }
  async function show(c, into = $('#hlCard')) { into.innerHTML = ''; await dealCard(into, c, { from: $('#hlShoe') }); }
  async function deal() { if (live || busy) return; bet = Bet.take(); if (!bet) return; live = true; busy = true; mult = 1; steps = 0; skips = 0; $('#hlTrail').innerHTML = ''; banner($('#hlM'), ''); card = newCard(); paintBtns(); await show(card); busy = false; paintBtns(); }
  async function guess(up) {
    if (!live || busy) return; busy = true; paintBtns();
    const r = rv(card), ok = c => up ? (r === 13 ? rv(c) === 13 : rv(c) >= r) : (r === 1 ? rv(c) === 1 : rv(c) <= r);
    const p = up ? (r === 13 ? 1 / 13 : pHi(card)) : (r === 1 ? 1 / 13 : pLo(card)), nx = tilt(3, newCard, c => ok(c) ? 1 : 0);
    const t = el('div', 'hltr', ''); t.appendChild(cardEl(card, true)); t.insertAdjacentHTML('beforeend', `<i>${up ? '▲' : '▼'}</i>`); $('#hlTrail').appendChild(t);
    card = nx; await show(card);
    if (ok(card)) { mult = Math.min(MAXX, mult * step(p)); steps++; SFX.pop(500 + steps * 60); const c = center($('#hlCard')); FX.sparks(c.x, c.y, '#e8c46a', 18); t.classList.add('w');
      if (mult >= MAXX || steps >= 25) { busy = false; return cash(); } }
    else { t.classList.add('l'); live = false; settle(bet, 0, $('#hlCard')); banner($('#hlM'), `${card.r}${card.s}. Wrong call: −${fmt(bet)}`, 'lose'); $('#hlCard').classList.add('bust'); setTimeout(() => $('#hlCard').classList.remove('bust'), 600); }
    busy = false; paintBtns(); }
  async function skip() { if (!live || busy || skips >= 3) return; skips++; busy = true; SFX.whoosh(); card = newCard(); await show(card); busy = false; paintBtns(); }
  function cash() { if (!live || busy || !steps) return; live = false; const pay = bet * mult; settle(bet, pay, $('#hlCard'), { big: 15 }); banner($('#hlM'), `Cashed out at ${fmtx(mult)}: +${fmt(pay - bet)}`, 'win'); paintBtns(); }
  G.init = root => { R = root; root.innerHTML = `<div class="ghead vipg"><div><span class="vipk">High Roller Lounge</span><h2 class="gtxt">Hi-Lo Royale</h2><p>Aces are low, kings are high. Call whether the next card is higher or lower; ties count as a win. Every right call multiplies your stake by the fair odds. Cash out whenever you like, or skip up to three cards a hand.</p></div></div>
    <div class="felt vipf hlfelt"><div class="hlrow"><div class="hldeck" id="hlShoe" aria-hidden="true"><i></i><i></i><i></i></div><div class="hlcard" id="hlCard"><div class="hlempty">Deal to start</div></div>
      <div class="hlstats"><div><small>Multiplier</small><b id="hlMult">1.00×</b></div><div><small>Cash-out value</small><b id="hlWin">—</b></div><div><small>Right calls</small><b id="hlStep">0</b></div></div></div>
      <div class="row ctr hlbtns"><button class="btn big" id="hlDeal">Deal</button><button class="btn big grn" id="hlHi" hidden></button><button class="btn big red" id="hlLo" hidden></button></div>
      <div class="row ctr"><button class="btn" id="hlCash" hidden>Cash out</button><button class="btn ghost" id="hlSkip" hidden>Skip card</button></div>
      <div class="banner" id="hlM"></div><div class="hltrail" id="hlTrail"></div></div>`;
    $('#hlDeal', root).onclick = deal; $('#hlHi', root).onclick = () => guess(true); $('#hlLo', root).onclick = () => guess(false); $('#hlCash', root).onclick = cash; $('#hlSkip', root).onclick = skip; paintBtns(); };
  G.enter = vipEnter; G.leave = () => { if (live && !busy) { if (steps) cash(); else { live = false; settle(bet, bet, null, { fx: false, silent: true, mute: true }); } } vipLeave(); };
  return G; })());

/* =============================================================== CASINO WAR */
reg((() => {
  const G = { id: 'war', name: 'Casino War', cat: 'High Roller', vip: true, minBet: VIP_MIN, desc: 'One card each, high card wins even money. Tie? Surrender half or go to war.', edge: 'VIP', tc: 'rgba(16,40,70,.95)', art: VIPART('⚔', 'High card wins') };
  let R, bet = 0, busy = false, tie = false, rec = { w: 0, l: 0, war: 0 };
  const rv = c => c.r === 'A' ? 14 : RANKS.indexOf(c.r) + 1, nc = () => ({ r: pick(RANKS), s: pick(SUITS) });
  const btns = () => { $('#wrDeal').hidden = tie; $('#wrWar').hidden = $('#wrSur').hidden = !tie; $$('#g-war .btn').forEach(b => b.disabled = busy); };
  async function deal() {
    if (busy || tie) return; bet = Bet.take(); if (!bet) return; busy = true; btns(); banner($('#wrM'), ''); $('#wrP').innerHTML = ''; $('#wrD').innerHTML = ''; $('#wrX').innerHTML = '';
    const pair = tilt(3, () => [nc(), nc()], ([p, d]) => rv(p) > rv(d) ? 2 : rv(p) === rv(d) ? 1 : 0);
    await dealCard($('#wrP'), pair[0], { from: $('#wrShoe') }); await dealCard($('#wrD'), pair[1], { from: $('#wrShoe'), delay: 120 });
    const p = rv(pair[0]), d = rv(pair[1]);
    if (p > d) { rec.w++; settle(bet, bet * 2, $('#wrP')); banner($('#wrM'), `${pair[0].r} beats ${pair[1].r}: +${fmt(bet)}`, 'win'); }
    else if (p < d) { rec.l++; settle(bet, 0, $('#wrD')); banner($('#wrM'), `Dealer's ${pair[1].r} wins: −${fmt(bet)}`, 'lose'); }
    else { tie = true; SFX.bell(); banner($('#wrM'), `Tie on ${pair[0].r}s! Go to war for another ${fmt(bet)}, or surrender half.`, ''); $('.wrfelt').classList.add('tie'); }
    stats(); busy = false; btns(); }
  async function war() {
    if (!tie || busy) return;
    if (Bank.bal < bet) { banner($('#wrM'), `You need ${fmt(bet)} more to go to war.`, 'lose'); return; }
    Bank.take(bet); busy = true; btns(); rec.war++; SFX.whoosh();
    $('#wrX').innerHTML = '<div class="wrburn"><span></span><span></span><span></span></div>';
    await sleep(RM ? 50 : 700);
    const pair = tilt(3, () => [nc(), nc()], ([p, d]) => rv(p) >= rv(d) ? 1 : 0);
    const pb = el('div', 'wrwar'), db = el('div', 'wrwar'); $('#wrP').appendChild(pb); $('#wrD').appendChild(db);
    await dealCard(pb, pair[0], { from: $('#wrShoe') }); await dealCard(db, pair[1], { from: $('#wrShoe'), delay: 120 });
    tie = false; $('.wrfelt').classList.remove('tie');
    // going to war and winning (or tying again) pays even money on both bets
    if (rv(pair[0]) >= rv(pair[1])) { rec.w++; settle(bet * 2, bet * 4, $('#wrP'), { big: 5 }); banner($('#wrM'), `War won! +${fmt(bet * 2)}`, 'win'); }
    else { rec.l++; settle(bet * 2, 0, $('#wrD')); banner($('#wrM'), `Lost the war: −${fmt(bet * 2)}`, 'lose'); }
    stats(); busy = false; btns(); }
  function surrender() { if (!tie || busy) return; tie = false; $('.wrfelt').classList.remove('tie'); rec.l++; settle(bet, bet / 2, $('#wrP'), { silent: true }); banner($('#wrM'), `Surrendered: half your bet back (${fmt(bet / 2)}).`, 'lose'); stats(); btns(); }
  const stats = () => { $('#wrS').innerHTML = `<span>Won <b>${rec.w}</b></span><span>Lost <b>${rec.l}</b></span><span>Wars <b>${rec.war}</b></span><span>Pays <b>1:1</b></span>`; };
  G.init = root => { R = root; root.innerHTML = `<div class="ghead vipg"><div><span class="vipk">High Roller Lounge</span><h2 class="gtxt">Casino War</h2><p>You and the dealer get one card each and the high card wins even money. Aces are high. On a tie, surrender for half your bet back, or go to war: match your bet, three cards are burned, and if your next card ties or beats the dealer's you win even money on both bets.</p></div></div>
    <div class="felt vipf navy wrfelt"><div class="shoe wrshoe" id="wrShoe"></div><div class="wrtab"><div class="wrside"><small>Dealer</small><div class="wrcards" id="wrD"></div></div><div class="wrx" id="wrX"></div><div class="wrside"><small>You</small><div class="wrcards" id="wrP"></div></div></div>
      <div class="row ctr"><button class="btn big" id="wrDeal">Deal</button><button class="btn big red" id="wrWar" hidden>Go to war</button><button class="btn big ghost" id="wrSur" hidden>Surrender</button></div>
      <div class="banner" id="wrM"></div><div class="statline" id="wrS"></div></div>`;
    $('#wrDeal', root).onclick = deal; $('#wrWar', root).onclick = war; $('#wrSur', root).onclick = surrender; stats(); };
  G.enter = vipEnter; G.leave = () => { if (tie && !busy) surrender(); vipLeave(); };
  return G; })());

/* =============================================================== the lounge itself */
window.Lounge = (() => {
  const LK = () => KEY + '-lounge-' + ((window.Acct && Acct.user) || 'guest');
  let L = store.get(LK(), { member: false, loss: 0, paid: 0 });
  const save = () => store.set(LK(), L);
  const rate = () => window.Rewards ? Rewards.tier().cb : .1;
  const owed = () => Math.max(0, Math.floor(L.loss * rate()));
  const tierLv = () => window.Rewards ? Rewards.level : 1;
  const unlocked = () => L.member || Bank.bal >= VIP_GATE || tierLv() >= 10;
  const vipGames = () => GAMES.filter(g => g.vip);

  /* lobby banner */
  const ban = el('section', 'vipban', ''); ban.id = 'vipban';
  const paintBan = () => {
    const u = unlocked(), pct = Math.min(100, Bank.bal / VIP_GATE * 100);
    ban.classList.toggle('open', u);
    ban.innerHTML = `<div class="vipcrown" aria-hidden="true">♛</div><div class="vipt"><span class="vipk">Members only · ${fmt(VIP_MIN)} minimum</span><h2>The High Roller Lounge</h2>
      <p>${u ? `Mega Wheel, Hi-Lo Royale and Casino War, a high-limit rack up to $5M chips, and ${Math.round(rate() * 100)}% cashback on what you lose in here.` : `Get your bankroll to ${fmt(VIP_GATE)} or reach Gold (level 10) and the rope opens.`}</p>
      ${u ? '' : `<div class="vipbar"><i style="width:${pct}%"></i></div><small>${fmt(Bank.bal)} of ${fmt(VIP_GATE)}</small>`}</div>
      <button class="btn vipgo">${u ? 'Enter the lounge' : '🔒 Locked'}</button>`;
    ban.querySelector('.vipgo').onclick = () => open();
  };
  $('#cats').before(ban);

  /* the room */
  const O = el('div', 'vipov', ''); O.hidden = true; document.body.appendChild(O);
  function render() {
    const u = unlocked(), name = (window.Acct && Acct.user) || 'guest', t = window.Rewards ? Rewards.tier() : { n: 'Bronze', c: '#c98a52' };
    O.innerHTML = `<div class="vipdoors" aria-hidden="true"><i></i><i></i></div><div class="viproom" role="dialog" aria-modal="true" aria-labelledby="viph">
      <button class="ax vipx" aria-label="Leave the lounge">×</button>
      <div class="viphead"><div class="vipcrown big" aria-hidden="true">♛</div><span class="vipk">The Back Room presents</span><h2 id="viph">The High Roller Lounge</h2>
        <p class="viphost">${u ? `Good evening, <b>${esc(name)}</b>. Your table is ready.` : 'The velvet rope is closed to you, for now.'}</p>
        <div class="vipcard" style="--tc:${t.c}"><span>${esc(t.n)} member</span><b>${esc(name)}</b><em>Bankroll ${fmt(Bank.bal)}</em></div></div>
      ${u ? `<div class="vipperks"><div><b>${fmt(VIP_MIN)}</b><span>table minimum</span></div><div><b>$5M</b><span>top chip</span></div><div><b>${Math.round(rate() * 100)}%</b><span>cashback on losses</span></div></div>
        <div class="vipcash"><div><small>Cashback waiting</small><b>${fmt(owed())}</b><span>${Math.round(rate() * 100)}% of what you've lost in the lounge since your last claim. Higher tiers get more.</span></div><button class="btn grn" id="vipclaim" ${owed() >= 100 ? '' : 'disabled'}>Claim</button></div>
        <div class="vipgames">${vipGames().map(g => `<button class="vipgame" data-g="${g.id}" style="--tc:${g.tc}">${g.art}<div><h3>${esc(g.name)}</h3><p>${esc(g.desc)}</p><span>Play from ${fmt(VIP_MIN)}</span></div></button>`).join('')}</div>`
      : `<div class="viplock"><p>Members get in two ways:</p><ul><li>Have <b>${fmt(VIP_GATE)}</b> in chips <em>(you have ${fmt(Bank.bal)})</em></li><li>Reach <b>Gold</b>, level 10 <em>(you're level ${tierLv()})</em></li></ul><button class="btn" id="viprw">See how to level up</button></div>`}
      <p class="vipfine">Play money only. Nothing in the lounge can be bought, cashed out or won for real.</p></div>`;
    O.querySelector('.vipx').onclick = close;
    O.querySelectorAll('.vipgame').forEach(b => b.onclick = () => play(b.dataset.g));
    const c = O.querySelector('#vipclaim'); if (c) c.onclick = () => claim(c);
    const r = O.querySelector('#viprw'); if (r) r.onclick = () => { close(); window.Rewards && Rewards.open('vip'); };
  }
  function open() {
    if (unlocked() && !L.member) { L.member = true; save(); }
    render(); O.hidden = false; O.classList.remove('in'); void O.offsetWidth; O.classList.add('in');
    if (typeof SFX !== 'undefined') { SFX.whoosh(); setTimeout(() => unlocked() && SFX.bell(), 500); }
    if (unlocked() && window.Rewards) Rewards.unlock('vip');
  }
  function close() { O.classList.remove('in'); setTimeout(() => { O.hidden = true; }, 350); }
  function play(id) {
    if (Bank.bal < VIP_MIN) { toast(`You need at least ${fmt(VIP_MIN)} to sit at a lounge table.`); return; }
    close(); setTimeout(() => openGame(id), 200);
  }
  function claim(src) { const a = owed(); if (a < 100) return; L.loss = 0; L.paid += a; save(); Bank.give(a, src); SFX.win(5); toast(`Cashback paid: ${fmt(a)}`); render(); }
  function round(bet, payout) { L.loss = Math.max(0, L.loss + (bet - payout)); save(); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !O.hidden) close(); });
  O.addEventListener('click', e => { if (e.target === O) close(); });

  // leaving a lounge game drops you back at the lounge door, not the main floor
  $('#back').addEventListener('click', () => { if (document.body.classList.contains('vipmode') || (current && current.vip)) setTimeout(open, 50); }, true);
  addEventListener('acct', () => { const k = LK(); if (k === LK.last) return; LK.last = k; L = store.get(k, { member: false, loss: 0, paid: 0 }); paintBan(); }); LK.last = LK();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  paintBan(); setInterval(() => { if (!$('#lobby').hidden) paintBan(); }, 4000);
  return { open, close, round, get unlocked() { return unlocked(); } };
})();
