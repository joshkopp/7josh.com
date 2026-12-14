/* The Back Room: bankroll sync + global leaderboard, on top of the player's JK account (/7josh/core/jk.js). */
window.Acct = (() => {
  const q = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // the JK account (/7josh/core/jk.js) owns the session; S is its live session object
  const S = window.JK && JK.id ? JK.S : null; if (S && !S.best) S.best = 0;
  const save = () => { try { if (S && S.id) localStorage.setItem('jk-acct', JSON.stringify(S)); } catch (e) {} };
  const req = window.JK ? (p, { keep, ...o } = {}) => JK.req(p, { ...o, beacon: keep }) : async () => { throw new Error('offline'); };
  const tok = () => S ? JK.token() : Promise.resolve(null);

  /* ------------------------------------------------ syncing the bankroll */
  let last = null, timer = 0, applying = false;
  function sync(bal) {
    if (!S || applying) return;
    if (!isFinite(bal)) return; last = Math.max(0, Math.floor(bal)); if (last > S.best) { S.best = last; save(); }
    clearTimeout(timer); timer = setTimeout(flush, 5000);
  }
  async function flush(now) {
    clearTimeout(timer); if (!S || last == null) return;
    const t = now ? (S.exp > Date.now() ? S.at : null) : await tok(); if (!t) return;
    const sent = last;
    try {
      const ok = Number(await req('/rest/v1/rpc/save_progress', { method: 'POST', tok: t, body: { new_balance: sent }, keep: true }));
      // the server refused an impossible jump: snap back to what it accepted
      if (!now && isFinite(ok) && Math.abs(ok - sent) >= 1 && last === sent) { applying = true; Bank.set(ok); applying = false; last = ok; S.best = Math.max(0, ok); save(); if (typeof toast === 'function') toast('That balance couldn\'t be verified, so it was rolled back.'); }
      if (!now) board();
    } catch (e) {}
  }
  addEventListener('pagehide', () => flush(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(true); });

  async function pull() {
    const t = await tok(); if (!t) return;
    try {
      const p = (await req('/rest/v1/profiles?id=eq.' + S.id + '&select=username,best,balance,is_admin', { tok: t }))[0]; if (!p) return;
      S.name = p.username; S.admin = !!p.is_admin;
      if (p.balance != null && Math.abs(p.balance - Bank.bal) >= 1) { applying = true; Bank.set(p.balance); applying = false; }
      S.best = Math.max(p.best || 0, Math.floor(Bank.bal)); save(); paint(); sync(Bank.bal);
    } catch (e) {}
  }

  async function signOut() { await flush(true); JK.signOut(); }

  /* ------------------------------------------------ UI */
  const btn = document.createElement('button'); btn.className = 'acctb'; btn.id = 'acct';
  q('#refill').after(btn);
  const lb = document.createElement('section'); lb.className = 'lb'; lb.id = 'lb';
  lb.innerHTML = `<div class="lbh"><div><div class="lbk">Leaderboard</div><h2>High Rollers</h2></div><button class="lbr" id="lbr" aria-label="Refresh">↻</button></div>
    <ol class="lbl" id="lbl"><li class="lbmsg">Loading…</li></ol><div class="lbf" id="lbf"></div>`;
  q('.pstats').after(lb);
  const m = document.createElement('div'); m.className = 'amodal'; m.id = 'am'; m.hidden = true;
  m.innerHTML = `<div class="abox" role="dialog" aria-modal="true" aria-labelledby="amt">
    <button class="ax" id="amx" aria-label="Close">×</button>
    <div class="acoin">JK</div>
    <div id="amout"><h3>Your JK account</h3><p class="asub">Playing as <b id="amn"></b></p>
      <div class="astats"><div><b id="amb"></b><span>Best bankroll</span></div><div><b id="amr">—</b><span>Rank</span></div></div>
      <p><a class="btn sm" href="/">Back to the lab</a> <button class="btn red sm" id="amso" type="button">Switch player</button></p></div></div>`;
  document.body.appendChild(m);
  function open() { if (!S) { JK.signin(); return; } m.hidden = false; paint(); }
  const close = () => { m.hidden = true; };
  m.addEventListener('click', e => { if (e.target === m) close(); }); q('#amx').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) close(); });
  q('#amso').onclick = () => { signOut(); close(); };
  btn.onclick = () => open(); q('#lbr').onclick = () => board();

  const UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  const big = n => { n = Number(n) || 0; if (n < 1e6) return fmt(n); let i = 0; while (n >= 1000 && i < UNITS.length - 1) { n /= 1000; i++; }
    return n >= 1000 ? '$' + (n * 1000 ** i).toExponential(2).replace('e+', 'e') : '$' + (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + UNITS[i]; };
  let rows = [];
  function paint() {
    dispatchEvent(new Event('acct'));
    btn.innerHTML = S ? `<i>♠</i><span>${esc(S.name)}</span>` : '<span>Sign in</span>'; btn.classList.toggle('in', !!S);
    if (S) { q('#amn').textContent = S.name; q('#amb').textContent = big(S.best); const r = rows.findIndex(x => x.username === S.name); q('#amr').textContent = r >= 0 ? '#' + (r + 1) : 'Top 10?'; }
    const f = q('#lbf');
    if (S) f.innerHTML = `<span class="lbnote">You: <b>${esc(S.name)}</b> · best <b>${big(S.best)}</b></span>`;
    else { f.innerHTML = '<button class="btn sm" id="lbjoin">Sign in to join the board</button>'; q('#lbjoin').onclick = () => open('up'); }
  }
  async function board() {
    const ol = q('#lbl');
    try {
      rows = await req('/rest/v1/profiles?select=username,best&best=gt.0&suspended=is.false&order=best.desc,updated_at.asc&limit=10');
      ol.innerHTML = rows.length ? rows.map((r, i) => `<li class="${S && r.username === S.name ? 'me' : ''} ${i < 3 ? 'p' + (i + 1) : ''}"><span class="rk">${i + 1}</span><span class="nm">${esc(r.username)}</span><b title="${fmt(r.best)}">${big(r.best)}</b></li>`).join('')
        : '<li class="lbmsg">No high rollers yet. Be the first.</li>';
    } catch (e) { ol.innerHTML = '<li class="lbmsg">Leaderboard is offline right now.</li>'; }
    paint();
  }
  paint(); board(); if (S) pull();
  setInterval(() => { if (!document.hidden && !q('#lobby').hidden) board(); }, 30000);
  q('#back').addEventListener('click', () => board());
  return { sync, board, flush, token: tok, open, get user() { return S && S.name; }, get id() { return S && S.id; }, get admin() { return !!(S && S.admin); } };
})();
