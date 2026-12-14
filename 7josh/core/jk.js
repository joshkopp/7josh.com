/* JK accounts inside the 7josh lab. Same accounts, saves and rules as joshkoppanalil.com/jk/jk.js, but the games run
   in the lab's game layer: no login → the lab asks for one, links home and the side tab close the game, and a game
   opened on its own goes back to the lab. Without data-game (the lab itself) it only handles the login. */
window.JK = (() => {
  'use strict';
  const API = 'https://nvfxdzxdlizznrknmunl.supabase.co', PK = 'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC', DOM = '@players.joshkoppanalil.com';
  const framed = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
  const me = document.currentScript, game = me && me.dataset.game || '', keys = (me && me.dataset.keys || '').split(',').filter(Boolean);
  // every game's save keys, so a different player (or the old, pre-JK saves) never leak into this account
  const ALL = ['jkstrike-', 'lastshift-', 'lost-property', 'backroom', 'br3d', 'jkgp-', 'jk-throttle', 'jkpd-', 'jkn-', 'jkb_', 'recess-', 'jkml-', 'jk-val', 'jk-stamp-'];
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const local = () => { const a = []; try { for (let i = 0; i < localStorage.length; i++) a.push(localStorage.key(i)); } catch (e) {} return a; };
  const S = (() => { try { return JSON.parse(LS.get('jk-acct') || 'null') || {}; } catch (e) { return {}; } })(); // one shared object: the casino's account.js writes to it too
  const keep = () => { S.id ? LS.set('jk-acct', JSON.stringify(S)) : LS.del('jk-acct'); };

  async function req(path, { method = 'GET', body, tok, extra, beacon } = {}) {
    const h = { apikey: PK, 'Content-Type': 'application/json', ...extra }; if (tok) h.Authorization = 'Bearer ' + tok;
    const r = await fetch(API + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), keepalive: !!beacon });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { const e = new Error(j && (j.msg || j.message || j.error_description || j.error) || 'HTTP ' + r.status); e.status = r.status; e.code = j && (j.error_code || j.code); throw e; }
    return j;
  }
  function setSession(j) {
    Object.assign(S, { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, id: j.user.id, name: S.id === j.user.id && S.name || j.user.user_metadata && j.user.user_metadata.username || 'player' }); keep(); own();
  }
  let refreshing = null;
  async function token() {
    if (!S.id) return null; if (S.exp - Date.now() > 60000) return S.at;
    // another tab may have refreshed already
    try { const o = JSON.parse(LS.get('jk-acct') || 'null'); if (o && o.id === S.id && o.exp > S.exp) { Object.assign(S, o); if (S.exp - Date.now() > 60000) return S.at; } } catch (e) {}
    refreshing = refreshing || req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: S.rt } }).then(j => { setSession(j); return S.at; }).catch(e => {
      if (e.status >= 400 && e.status < 500 && e.status !== 429) { forget(); if (game) toPlay(); } return null; }).finally(() => { refreshing = null; });
    return refreshing;
  }
  const rpc = async (fn, body = {}) => { const t = await token(); if (!t) throw new Error('Not signed in'); return req('/rest/v1/rpc/' + fn, { method: 'POST', body, tok: t }); };

  /* ---- signing in. Any password works: short ones are padded so the server accepts them. */
  const pad = p => p.length >= 6 ? p : p + '·jk·tile';
  const nameStatus = n => req('/rest/v1/rpc/jk_name_status', { method: 'POST', body: { n } });
  async function auth(up, name, pass) {
    const email = name.toLowerCase() + DOM, password = pad(pass);
    try { setSession(up ? await req('/auth/v1/signup', { method: 'POST', body: { email, password, data: { username: name } } }) : await req('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } })); }
    catch (e) {
      if (e.code === 'invalid_credentials' || /invalid login/i.test(e.message)) throw new Error('wrong');
      if (e.code === 'user_already_exists' || /already/i.test(e.message)) throw new Error('taken');
      if (e.status === 429) throw new Error('slow'); if (e instanceof TypeError) throw new Error('offline'); throw e;
    }
  }
  function wipeLocal() { local().forEach(k => { if (ALL.some(p => k.startsWith(p))) LS.del(k); }); LS.del('br-acct'); }
  function own() { if (LS.get('jk-owner') !== S.id) { wipeLocal(); LS.set('jk-owner', S.id); } }
  function forget() { for (const k in S) delete S[k]; keep(); }
  // tell the lab what to do: 'leave' closes the game, 'signin' asks for a login. A game opened on its own goes back to the lab.
  const ask7 = t => { if (!game) return; if (framed) { try { parent.postMessage({ j7: t }, location.origin); } catch (e) {} } else location.replace('/7josh/'); };
  async function signOut() { await push(); forget(); wipeLocal(); LS.del('jk-owner'); ask7('signin'); }
  const toPlay = () => ask7('signin');

  /* ---- cloud saves */
  const mine = k => keys.some(p => k.startsWith(p));
  const pack = () => { const o = {}; local().filter(mine).sort().forEach(k => { const v = LS.get(k); if (v != null && v.length < 40000) o[k] = v; }); return o; };
  let last = null, off = false;
  async function push(leaving) {
    if (!game || !S.id || last === null || off) return; const d = pack(), s = JSON.stringify(d); if (s === last) return;
    const t = leaving ? (S.exp > Date.now() ? S.at : null) : await token(); if (!t) return;
    const stamp = Date.now(), old = last; last = s; LS.set('jk-stamp-' + game, stamp);
    try { await req('/rest/v1/jk_saves?on_conflict=id,game', { method: 'POST', tok: t, body: { id: S.id, game, data: d, stamp, updated_at: new Date().toISOString() }, extra: { Prefer: 'resolution=merge-duplicates,return=minimal' }, beacon: leaving && s.length < 55000 }); }
    catch (e) { if (!leaving) last = old; }
  }
  async function pull() {
    const t = await token(); if (!t) return true;
    const [row] = await req('/rest/v1/jk_saves?select=data,stamp&game=eq.' + game + '&id=eq.' + S.id, { tok: t });
    if (row && Number(row.stamp) > Number(LS.get('jk-stamp-' + game) || 0)) { // newest save wins; a local one that never made it up is pushed instead
      off = true; local().filter(mine).forEach(k => LS.del(k)); for (const k in row.data) if (mine(k)) LS.set(k, row.data[k]); LS.set('jk-stamp-' + game, row.stamp);
      try { Storage.prototype.setItem = Storage.prototype.removeItem = () => {}; } catch (e) {} // the half-booted game must not write its blank save over the one that just arrived
      location.reload(); return false;
    }
    last = row ? JSON.stringify(Object.fromEntries(Object.keys(row.data).sort().map(k => [k, row.data[k]]))) : ''; return true;
  }
  // games that ask for a name get the JK one
  const asJSON = (k, f) => { let o = {}; try { o = JSON.parse(LS.get(k) || '{}') || {}; } catch (e) {} f(o); LS.set(k, JSON.stringify(o)); };
  function giveName() {
    const n = S.name.slice(0, 14);
    if (game === 'jet') LS.set('jkstrike-name', JSON.stringify(n)); if (game === 'lastshift') asJSON('lastshift-settings', o => { o.name = n; });
    if (game === 'bike') asJSON('jk-throttle', o => { o.rider = { ...o.rider, name: S.name.slice(0, 12) }; });
    if (game === 'recess') asJSON('recess-settings', o => { o.name = n; }); if (game === 'jkml') asJSON('jkml-prefs', o => { o.name = n; });
  }

  /* ---- the curtain: a spinning JK tile while the save is fetched */
  let curtain = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  function drop() {
    const st = document.createElement('style'); st.textContent = `#jkc{position:fixed;inset:0;z-index:2147483000;background:#000;display:grid;place-items:center;transition:clip-path .6s cubic-bezier(.7,0,.2,1);clip-path:circle(150% at 50% 50%);perspective:700px}
#jkc.up{clip-path:circle(0% at 50% 50%)}#jkc svg{width:110px;height:110px;animation:jkc 1.5s cubic-bezier(.6,0,.3,1) infinite}@keyframes jkc{to{transform:rotateY(360deg)}}#jkc p{position:absolute;top:calc(50% + 84px);left:0;right:0;text-align:center;margin:0;color:#fff;font:600 15px/1.3 system-ui,sans-serif}
#jkb{position:fixed;left:0;top:50%;z-index:2147482000;width:38px;height:54px;margin-top:-27px;border-radius:0 14px 14px 0;background:#fff;color:#000;display:grid;place-items:center;transform:translateX(-24px);transition:transform .25s cubic-bezier(.3,1.6,.5,1);box-shadow:0 4px 18px rgba(0,0,0,.35);text-decoration:none}#jkb:hover,#jkb:focus{transform:none}#jkb svg{width:26px;height:26px}`;
    curtain = document.createElement('div'); curtain.id = 'jkc'; curtain.innerHTML = MARK('#fff') + `<p>Opening ${esc(S.name)}’s save</p>`;
    document.documentElement.append(st, curtain);
  }
  const MARK = c => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="22" cy="22" r="7" fill="#ff3b30"/><path d="M36 22H80L56.5 63C50.5 73.4 40 89 23 80" fill="none" stroke="${c}" stroke-width="10"/></svg>`;
  const TILE = '<svg viewBox="32 32 136 136" aria-hidden="true"><mask id="jkm"><rect x="32" y="32" width="136" height="136" fill="#fff"/><g fill="none" stroke="#000" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path d="M68 64H96V118Q96 140 76 140Q64 140 60 130M96 108L138 64M114 89L140 140"/></g></mask><rect x="32" y="32" width="136" height="136" rx="34" fill="#fff" mask="url(#jkm)"/></svg>';
  const raise = () => { if (!curtain) return; curtain.classList.add('up'); setTimeout(() => curtain.remove(), 700); };

  if (S.id) own();
  if (game && !framed) { document.documentElement.style.visibility = 'hidden'; ask7('leave'); }
  else if (game) {
    if (!S.id) { document.documentElement.style.visibility = 'hidden'; toPlay(); }
    else {
      drop(); giveName();
      Promise.race([pull(), new Promise(r => setTimeout(() => r(true), 5000))]).catch(() => true).then(ok => { if (ok) raise(); });
      setInterval(() => { if (!document.hidden) push(); }, 20000);
      // who is playing what, for the counters over the lobby doorways
      const here = () => { if (!document.hidden) rpc('jk_here', { g: game }).catch(() => {}); }; setTimeout(here, 2500); setInterval(here, 50000); document.addEventListener('visibilitychange', () => { if (!document.hidden) here(); });
      addEventListener('pagehide', () => { push(true); if (S.at && S.exp > Date.now()) req('/rest/v1/rpc/jk_here', { method: 'POST', body: { g: '' }, tok: S.at, beacon: true }).catch(() => {}); }); document.addEventListener('visibilitychange', () => { if (document.hidden) push(true); });
    }
    addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('a[href="/"]').forEach(a => { a.title = 'Back to the lab'; if (/joshkoppanalil\.com/.test(a.textContent)) a.textContent = a.textContent.replace('joshkoppanalil.com', 'the lab'); });
      document.querySelectorAll('input#name,input#mpName').forEach(i => { i.value = S.name || i.value; i.readOnly = true; i.title = 'Your JK name'; });
      const b = document.createElement('a'); b.id = 'jkb'; b.href = '/'; b.title = 'Back to the lab'; b.setAttribute('aria-label', 'Back to the lab'); b.innerHTML = MARK('#000'); document.body.append(b);
      document.addEventListener('pointerlockchange', () => { b.style.display = document.pointerLockElement ? 'none' : ''; });
    });
    // anything that would leave for the JK lobby or the home page closes the game instead
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href');
      if (h === '/' || /^\/(study|7josh)(\/|$|\?)/.test(h)) { e.preventDefault(); e.stopPropagation(); ask7('leave'); } }, true);
  }
  let adm = null; const isAdmin = async () => { if (adm !== null) return adm; try { adm = !!(await rpc('jk_me')).admin; } catch (e) { adm = false; } return adm; };
  return { S, API, PK, TILE, token, rpc, isAdmin, req, auth, nameStatus, signOut, push, signin: () => ask7('signin'), leave: () => ask7('leave'), get name() { return S.name; }, get id() { return S.id; } };
})();
