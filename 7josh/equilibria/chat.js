/* The Back Room: live table talk.
   Reads + realtime via supabase-js (loaded from a CDN, falls back to polling); posts over REST with the player's token.
   The database fills in who sent it, rate-limits to one message per 2 s and honours the "muted" flag. */
(() => {
  const API = 'https://nvfxdzxdlizznrknmunl.supabase.co', PK = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC', MAX = 80;
  const q = s => document.querySelector(s);
  const BAD = ['fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'retard', 'whore', 'slut', 'dick', 'pussy', 'asshole'];
  const badRe = new RegExp('(' + BAD.map(w => w.split('').join('[^a-z0-9]?')).join('|') + ')', 'gi');
  const clean = t => t.replace(badRe, m => m[0] + '*'.repeat(m.length - 1));

  /* ---------------- UI */
  const fab = document.createElement('button'); fab.className = 'chfab'; fab.id = 'chfab'; fab.setAttribute('aria-label', 'Open chat');
  fab.innerHTML = '<span class="chico">💬</span><span class="chlbl">Chat</span><b class="chbad" id="chbad" hidden>0</b>';
  const pn = document.createElement('aside'); pn.className = 'chp'; pn.id = 'chp'; pn.setAttribute('aria-label', 'Live chat');
  pn.innerHTML = `<header><div><div class="chk"><i class="chdot" id="chdot"></i><span id="chst">Connecting…</span></div><h3>Table Talk</h3></div><button class="chx" id="chx" aria-label="Close chat">×</button></header>
    <ol class="chl" id="chl"><li class="chsys">Loading…</li></ol><button class="chnew" id="chnew" hidden>New messages ↓</button>
    <form class="chf" id="chf"><input id="chi" maxlength="200" autocomplete="off" placeholder="Say something…" aria-label="Message"><button class="btn sm" id="chs" type="submit">Send</button></form>
    <div class="chout" id="chout"><button class="btn sm" id="chin" type="button">Sign in to chat</button></div>`;
  document.body.append(fab, pn);
  const list = q('#chl');
  let open = false, unread = 0, msgs = [], seen = new Set(), lastId = 0;
  const atBottom = () => list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  const toBottom = () => { list.scrollTop = list.scrollHeight; q('#chnew').hidden = true; };
  function setOpen(v) { open = v; pn.classList.toggle('on', v); document.body.classList.toggle('chopen', v); fab.setAttribute('aria-expanded', v);
    if (v) { unread = 0; badge(); setTimeout(toBottom, 30); if (Acct.user) setTimeout(() => q('#chi').focus(), 250); } }
  const badge = () => { const b = q('#chbad'); b.hidden = !unread; b.textContent = unread > 9 ? '9+' : unread; };
  fab.onclick = () => setOpen(!open); q('#chx').onclick = () => setOpen(false);
  q('#chnew').onclick = toBottom; list.addEventListener('scroll', () => { if (atBottom()) q('#chnew').hidden = true; });
  q('#chin').onclick = () => Acct.open('in');
  addEventListener('keydown', e => { if (e.key === 'Escape' && open && document.activeElement === q('#chi')) setOpen(false); });
  // keep game hotkeys (space, R…) from firing while typing
  q('#chi').addEventListener('keydown', e => e.stopPropagation());
  let authKey = null;
  function authUI() { const u = Acct.user, k = u + '|' + Acct.admin; if (k === authKey) return; authKey = k; q('#chf').hidden = !u; q('#chout').hidden = !!u; q('#chi').placeholder = Acct.admin ? 'Message, or /help for admin commands' : 'Say something…'; paintAll(); }
  addEventListener('acct', authUI);

  const time = d => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  function row(m) {
    const li = document.createElement('li'); li.className = 'chm' + (m.kind === 'win' ? ' win' : '') + (Acct.user && m.username === Acct.user ? ' me' : '');
    const n = document.createElement('b'); n.textContent = m.username; n.style.color = `hsl(${[...m.username].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)},70%,72%)`;
    const t = document.createElement('span'); t.className = 'cht'; t.textContent = clean(m.body);
    const tm = document.createElement('time'); tm.textContent = time(m.created_at);
    if (m.admin) { li.classList.add('chadm'); const a = document.createElement('i'); a.className = 'chtag'; a.textContent = 'ADMIN'; n.prepend(a); }
    if ((m.username || '').toLowerCase() === 'bean') { const pt = document.createElement('i'); pt.className = 'chtag poop'; pt.textContent = 'POOP'; n.prepend(pt); }
    if (m.kind === 'win') { li.append('🏆 ', n, ' ', t, tm); } else li.append(n, t, tm);
    if (Acct.admin) { const x = document.createElement('button'); x.className = 'chdel'; x.title = 'Delete message'; x.textContent = '×'; x.onclick = () => del(m.id); li.append(x); }
    return li;
  }
  function paintAll() { if (!msgs.length) { list.innerHTML = '<li class="chsys">No messages yet. Say hi 👋</li>'; return; } list.replaceChildren(...msgs.map(row)); }
  function drop(id) { const i = msgs.findIndex(m => m.id === id); if (i < 0) return; msgs.splice(i, 1); seen.delete(id); paintAll(); }
  function add(m, live) {
    if (m && m.kind === 'win') return; // chat is just for talking now
    if (seen.has(m.id)) return; seen.add(m.id); lastId = Math.max(lastId, m.id);
    const stick = atBottom(); msgs.push(m); msgs.sort((a, b) => a.id - b.id);
    if (msgs.length > MAX) { msgs.splice(0, msgs.length - MAX); }
    if (list.querySelector('.chsys') || msgs[msgs.length - 1] !== m || list.children.length >= MAX) paintAll(); else list.append(row(m));
    if (stick || (Acct.user && m.username === Acct.user)) toBottom(); else if (live) q('#chnew').hidden = false;
    if (live && !open && !(Acct.user && m.username === Acct.user)) { unread++; badge(); fab.classList.remove('ping'); void fab.offsetWidth; fab.classList.add('ping'); }
  }

  /* ---------------- data */
  const H = { apikey: PK };
  async function load(since) {
    const url = since ? `/rest/v1/messages?select=id,username,body,kind,admin,created_at&kind=neq.win&id=gt.${since}&order=id.asc&limit=${MAX}`
      : `/rest/v1/messages?select=id,username,body,kind,admin,created_at&kind=neq.win&order=id.desc&limit=${MAX}`;
    try { const r = await fetch(API + url, { headers: H }); if (!r.ok) throw 0; let rows = await r.json(); if (!since) rows.reverse();
      rows.forEach(m => add(m, !!since)); if (!since && !rows.length) paintAll(); return true; }
    catch (e) { if (!since) list.innerHTML = '<li class="chsys">Chat is offline right now.</li>'; return false; }
  }
  let live = false;
  function status(s) { live = s === 'live'; q('#chdot').className = 'chdot ' + s; q('#chst').textContent = s === 'live' ? 'Live' : s === 'poll' ? 'Online' : 'Connecting…'; }
  function realtime() {
    const sb = window.supabase; if (!sb || !sb.createClient) { status('poll'); return; }
    const c = window.ChatSB = window.ChatSB || sb.createClient(API, PK, { auth: { persistSession: false, autoRefreshToken: false }, realtime: { params: { eventsPerSecond: 20 } } }); // one shared client: two cause the 'Multiple GoTrueClient' warning
    // pings only, no data: a ping just says "go look", and what shows up always comes from the database. Cheaper than
    // database change feeds, which make Supabase read through every write in the project.
    const ch = c.channel('jk-chat', { config: { broadcast: { self: false } } }); let pend = 0;
    const nudge = full => { if (pend) return; pend = setTimeout(() => { pend = 0; full ? resync() : load(lastId); }, 200 + Math.random() * 600); };
    window.ChatPing = ev => { try { ch.send({ type: 'broadcast', event: ev, payload: {} }); } catch (e) {} };
    ch.on('broadcast', { event: 'new' }, () => nudge(false)).on('broadcast', { event: 'gone' }, () => nudge(true))
      .on('broadcast', { event: 'frz' }, () => { window.Fun && Fun.check(); window.ChatPing && ChatPing('frz'); })
      .subscribe(st => { if (st === 'SUBSCRIBED') { status('live'); load(lastId); } else if (st !== 'JOINING') status('poll'); });
  }
  // safety net: catch up every few seconds if realtime isn't connected, slowly otherwise
  let tick = 0; setInterval(() => { tick++; if (document.hidden) return; if (tick % 6 === 0) resync(); else if (!live) load(lastId); }, 5000);
  // full refresh picks up messages an admin deleted
  async function resync() { try { const r = await fetch(API + `/rest/v1/messages?select=id,username,body,kind,admin,created_at&kind=neq.win&order=id.desc&limit=${MAX}`, { headers: H }); if (!r.ok) return;
    const rows = (await r.json()).reverse(), ids = new Set(rows.map(m => m.id)); let gone = false; msgs = msgs.filter(m => ids.has(m.id) || !(gone = true));
    if (gone) { seen = new Set(msgs.map(m => m.id)); paintAll(); } rows.forEach(m => add(m, true)); } catch (e) {} }

  /* ---------------- admin tools */
  async function rest(path, opt = {}) { const t = await Acct.token(); const r = await fetch(API + path, { ...opt, headers: { ...H, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', ...(opt.headers || {}) } });
    let j = null; try { j = await r.json(); } catch (e) {} if (!r.ok) throw new Error((j && j.message) || 'Failed'); return j; }
  async function del(id) { try { await rest('/rest/v1/rpc/admin_action', { method: 'POST', body: JSON.stringify({ action: 'delmsg', target: String(id) }) }); drop(id); window.ChatPing && ChatPing('gone'); } catch (e) { toast(e.message); } }
  window.ChatResync = () => resync();
  const HELP = '/freeze · /unfreeze · /mute · /unmute · /give name amt · /reset · /purge · /clear · luck: /luck name 80 30m · /bless name 5g · /curse name next · /unluck name · trolls: /fakewin /jumpscare /fakeban /fakebroke /flip /shake /spin /glitch /rain + name|random|all';
  async function command(v) {
    let [c, ...a] = v.slice(1).trim().split(/\s+/), target = a.join(' '), amount = null;
    if (c === 'give') { c = 'setbal'; amount = Number((a[1] || '').replace(/[$,]/g, '').replace(/k$/i, 'e3').replace(/m$/i, 'e6').replace(/b$/i, 'e9').replace(/t$/i, 'e12')); target = a[0]; if (!target || !isFinite(amount)) { toast('Use: /give name amount'); return; } }
    if (!c || c === 'help') { toast(HELP); return; }
    if (c === 'luck' || c === 'unluck' || c === 'bless' || c === 'curse') {
      const who = a[0]; if (!who) { toast('Use: /luck name 80 30m   ·   /curse name next   ·   /unluck name'); return; }
      let pct = c === 'bless' ? 90 : c === 'curse' ? -90 : c === 'unluck' ? 0 : Number(a[1]), d = (c === 'luck' ? a[2] : a[1]) || 'next', mins = null, rounds = null;
      if (!isFinite(pct)) { toast('Luck is -100 to 100'); return; }
      const m = /^(\d+)\s*(m|min|h|g|games?)?$/i.exec(d); if (d === 'next' || !m) rounds = 1; else if (/^g/i.test(m[2] || '')) rounds = +m[1]; else mins = +m[1] * (/^h/i.test(m[2] || '') ? 60 : 1);
      toast(String(await rest('/rest/v1/rpc/admin_luck', { method: 'POST', body: JSON.stringify({ target: who, luck: pct, minutes: mins, rounds, visible: false }) }))); return; }
    if (c === 'freeze' || c === 'unfreeze') { toast(String(await rest('/rest/v1/rpc/admin_freeze', { method: 'POST', body: JSON.stringify({ on_: c === 'freeze' }) }))); window.Fun && Fun.check(); window.ChatPing && ChatPing('frz'); return; }
    if (window.Fun && Fun.KINDS[c]) { if (!target) { toast(`Use: /${c} name  (or random / all)`); return; }
      const amt = c === 'fakewin' ? (Number((a[1] || '').replace(/[$,]/g, '').replace(/k$/i, 'e3').replace(/m$/i, 'e6').replace(/b$/i, 'e9').replace(/t$/i, 'e12')) || null) : null;
      toast(String(await rest('/rest/v1/rpc/admin_troll', { method: 'POST', body: JSON.stringify({ kind: c, target: a[0], amount: amt }) }))); return; }
    if (!['mute', 'unmute', 'reset', 'purge', 'clear', 'setbal'].includes(c)) { toast('Unknown command. Try /help'); return; }
    if (c === 'clear' && !confirm('Delete every chat message?')) return;
    const r = await rest('/rest/v1/rpc/admin_action', { method: 'POST', body: JSON.stringify({ action: c, target: target || null, amount }) });
    toast(String(r)); if (c === 'clear' || c === 'purge') { resync(); window.ChatPing && ChatPing('gone'); } if (c === 'reset' || c === 'setbal') Acct.board();
  }

  async function send(text) {
    const t = await Acct.token(); if (!t) { Acct.open('in'); throw new Error('Sign in to chat.'); }
    const r = await fetch(API + '/rest/v1/messages?select=id,username,body,kind,admin,created_at', { method: 'POST', headers: { ...H, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(text) });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { const m = (j && j.message) || ''; throw new Error(/slow down/.test(m) ? 'Slow down a little.' : /muted/.test(m) ? 'You are muted.' : /frozen/.test(m) ? 'Chat is frozen ❄' : 'Could not send. Try again.'); }
    if (j && j[0]) { add(j[0], false); window.ChatPing && ChatPing('new'); }
  }
  q('#chf').onsubmit = async e => {
    e.preventDefault(); const i = q('#chi'), v = i.value.trim(); if (!v) return;
    q('#chs').disabled = true;
    try { if (v[0] === '/' && !Acct.admin) { toast('Commands are admin-only.'); return; }
      if (v[0] === '/') await command(v); else await send({ body: v.slice(0, 200) }); i.value = ''; } catch (err) { if (typeof toast === 'function') toast(/frozen/.test(err.message) ? 'Chat is frozen ❄' : err.message); }
    finally { q('#chs').disabled = false; if (!pn.classList.contains('frozen') || Acct.admin) i.focus(); }
  };


  authUI(); load(0).then(realtime);
})();
