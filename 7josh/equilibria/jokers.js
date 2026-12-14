/* The Joker Press: chips in, Jokers out. Jokers are the JK-wide currency (skins, pet spins) and this is the only press.
   The server does the trade (jk_mint): it takes the chips, adds the Jokers and sets the next price. */
window.Jokers = (() => {
  'use strict';
  let st = { jokers: 0, packs: 0, packMax: 12, packCost: 2500 }, busy = false;
  const money = n => { n = Number(n); if (n < 1e6) return fmt(n); const U = ['M', 'B', 'T', 'Qa']; let i = -1; n /= 1000; while (n >= 1000 && i < 3) { n /= 1000; i++; } return '$' + (n >= 100 ? n.toFixed(0) : n.toFixed(1)) + U[i]; };
  const css = document.createElement('style'); css.textContent = `
.jkj{display:flex;align-items:center;gap:8px;background:none;border:0;color:#f4e5bd;font:800 18px/1 "DM Sans",sans-serif;cursor:pointer;padding:6px 4px}.jkj i{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#0b0b0c;border:3px solid #fff;color:#fff;font:700 18px/1 "Playfair Display",serif;font-style:normal;transition:transform .6s cubic-bezier(.3,1.6,.5,1)}.jkj:hover i{transform:rotateY(360deg)}.jkj.pop i{transform:rotateY(720deg) scale(1.3)}
.jp{position:fixed;inset:0;z-index:120;display:grid;place-items:center;background:radial-gradient(90% 80% at 50% 45%,rgba(90,8,24,.93),rgba(14,2,5,.98));overflow:hidden;animation:jpin .35s}.jp[hidden]{display:none}@keyframes jpin{from{opacity:0}}
.jp:before{content:"";position:absolute;inset:-10%;background:repeating-linear-gradient(90deg,rgba(0,0,0,.32) 0 26px,rgba(255,60,90,.05) 48px,rgba(0,0,0,.32) 78px);animation:jpc 9s ease-in-out infinite alternate}@keyframes jpc{to{transform:translateX(26px) skewX(-1.2deg)}}
.jpm{position:relative;width:min(470px,74vw);padding-top:min(38vh,290px);margin-right:min(60px,8vw)}
.jpb{position:relative;z-index:2;border-radius:22px 22px 10px 10px;background:linear-gradient(#2a2420,#0c0a09 40%,#171310);box-shadow:inset 0 2px 0 rgba(255,235,190,.35),inset 0 0 0 4px #b78d3e,inset 0 0 0 6px #3a2a0e,0 40px 80px #000;padding:20px 26px 30px;text-align:center;color:#f4e5bd}
.jpr{height:34px;border-radius:17px;margin:0 6px 8px;background:repeating-linear-gradient(90deg,#e7c676 0 10px,#9b7326 14px,#f5e0a0 22px);box-shadow:inset 0 10px 10px rgba(255,255,255,.35),inset 0 -12px 12px rgba(0,0,0,.55)}.jpr.r{background:repeating-linear-gradient(90deg,#d4143a 0 10px,#7a0c20 14px,#f0506c 22px)}.jp.go .jpr{animation:jpr .25s linear infinite}.jp.go .jpr.r{animation-direction:reverse}@keyframes jpr{to{background-position:22px 0}}.jp.go .jpb{animation:jps .12s infinite}@keyframes jps{50%{transform:translate(1px,2px) rotate(.2deg)}}
.jpn{display:flex;justify-content:center;gap:3px;margin:16px 0 10px;font:700 clamp(30px,7vw,46px)/1 "Playfair Display",serif}.jpn span{min-width:.72em;padding:.18em .06em;border-radius:7px;background:linear-gradient(#f6efdd 49%,#d9cfb8 50%,#efe6d0);color:#1a120a;box-shadow:inset 0 0 8px rgba(0,0,0,.35)}.jpn .c{min-width:0;background:none;color:#f4e5bd;box-shadow:none}
.jpb p{margin:6px 0 0;font:500 16px/1.4 "DM Sans",sans-serif;color:#d9c9a5}.jpb p b{color:#fff}
.jpl{position:absolute;z-index:1;right:-58px;bottom:46px;width:64px;height:200px;border:0;background:none;cursor:grab;touch-action:none;transform-origin:50% 100%;transform:rotate(var(--a,14deg));transition:transform .5s cubic-bezier(.3,1.7,.4,1)}.jpl.drag{transition:none;cursor:grabbing}.jpl:before{content:"";position:absolute;left:25px;top:40px;bottom:0;width:14px;border-radius:7px;background:linear-gradient(90deg,#6d4f17,#f4dc9a,#7a5a1c)}.jpl:after{content:"";position:absolute;left:4px;top:0;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ff9aae,#d4143a 45%,#5e0717);box-shadow:0 6px 14px #000}.jpl:focus-visible{outline:3px solid #fff;outline-offset:6px;border-radius:30px}
.jpl:disabled{filter:saturate(.25);cursor:default}
.jpk{position:absolute;z-index:1;left:50%;top:min(38vh,290px);width:0;height:0}.jpk i{position:absolute;width:92px;height:130px;margin:-4px 0 0 -46px;border-radius:9px;background:#fff;color:#d4143a;display:grid;place-items:center;font:900 66px/1 "Playfair Display",serif;font-style:normal;box-shadow:0 8px 20px rgba(0,0,0,.5)}
.jpx{position:absolute;left:24px;top:max(20px,env(safe-area-inset-top));border:0;background:none;color:#f4e5bd;font:600 17px "DM Sans",sans-serif;cursor:pointer;min-height:44px;z-index:3}.jpx:hover{color:#fff}
.jpj{position:absolute;right:28px;top:max(20px,env(safe-area-inset-top));z-index:3;color:#fff;font:700 40px/1 "Playfair Display",serif}
@media(max-width:640px){.jkj{font-size:15px}.jkj i{width:26px;height:26px;font-size:14px}.jpl{right:-46px}}@media(prefers-reduced-motion:reduce){.jp:before,.jp.go *{animation:none!important}}`; document.head.append(css);
  const b = document.createElement('button'); b.className = 'jkj'; b.title = 'Jokers: press more here, spend them in the JK lobby'; b.innerHTML = '<i>J</i><span>0</span>'; $('#purse').before(b); b.onclick = () => open();
  const o = document.createElement('div'); o.className = 'jp'; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'The Joker Press'); o.innerHTML = `<button class="jpx">Step back</button><div class="jpj"></div><div class="jpm"><div class="jpk"></div><div class="jpb"><div class="jpr"></div><div class="jpr r"></div><div class="jpr"></div><div class="jpn"></div><p class="jpt"></p></div><button class="jpl" aria-label="Pull the lever"></button></div>`; document.body.append(o);
  const q = s => o.querySelector(s), lever = q('.jpl'); q('.jpx').onclick = close; function close() { if (!busy) o.hidden = true; } addEventListener('keydown', e => { if (!o.hidden && e.key === 'Escape') { e.stopImmediatePropagation(); close(); } }, true);
  function paint() {
    b.querySelector('span').textContent = st.jokers; q('.jpj').textContent = st.jokers + ' J'; const left = st.packMax - st.packs, short = Bank.bal < st.packCost;
    q('.jpn').innerHTML = [...(left ? money(st.packCost) : 'DONE')].map(c => `<span class="${/[,.]/.test(c) ? 'c' : ''}">${c}</span>`).join(''); lever.disabled = busy || !left || short || Bank.busy;
    q('.jpt').innerHTML = !left ? 'The ink is dry. It refills at midnight.' : Bank.busy ? 'Finish your round first.' : short ? `You’re <b>${money(st.packCost - Bank.bal)}</b> short of five Jokers.` : `Pull for <b>five Jokers</b>. The price triples each time, ${left} pull${left > 1 ? 's' : ''} left today.`;
  }
  function state(m) { if (!m) return; st = { ...st, ...Object.fromEntries(['jokers', 'packs', 'packMax', 'packCost'].filter(k => m[k] != null).map(k => [k, Number(m[k])])) }; paint(); }
  async function open() { o.hidden = false; paint(); if (window.JK) try { state(await JK.rpc('jk_me')); } catch (e) {} }
  async function pull() {
    if (busy || lever.disabled) return; busy = true; lever.style.setProperty('--a', '78deg'); SFX.boom(); o.classList.add('go'); let r = null, err = null;
    try { await Acct.flush(); r = await JK.rpc('jk_mint'); } catch (e) { err = e; }
    for (let i = 0; i < 10; i++) { SFX.tick(.7 + i * .05); await sleep(90); } lever.style.setProperty('--a', '14deg'); o.classList.remove('go');
    if (err) { busy = false; SFX.lose(); toast(/chips/.test(err.message) ? 'Not enough chips.' : /ink/.test(err.message) ? 'Out of ink until tomorrow.' : 'The press jammed. Try again.'); try { state(await JK.rpc('jk_me')); } catch (e) {} return paint(); }
    Bank.set(Number(r.balance)); const k = q('.jpk'), to = q('.jpj').getBoundingClientRect(), from = k.getBoundingClientRect();
    await Promise.all([0, 1, 2, 3, 4].map(i => { const c = el('i', '', 'J'); k.append(c); SFX.card(); return c.animate([{ transform: 'translateY(0)' }, { transform: `translate(${(i - 2) * 76}px,-${150 + (i % 2) * 24}px) rotate(${(i - 2) * 9}deg)`, offset: .42, easing: 'cubic-bezier(.2,1.5,.4,1)' }, { transform: `translate(${(i - 2) * 76}px,-${158 + (i % 2) * 24}px) rotate(${(i - 2) * 9}deg) rotateY(360deg)`, offset: .66, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${to.left - from.left + 30}px,${to.top - from.top}px) rotate(220deg) scale(.15)`, opacity: .6 }], { duration: 1700, delay: i * 110, fill: 'both' }).finished.then(() => { c.remove(); SFX.gem(); }); }));
    state(r); SFX.win(5); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 700); FX.burst(to.left + 30, to.top + 20, { n: 40, type: 'gem', colors: ['#fff', '#d4143a', '#111'] }); busy = false; paint();
  }
  let y0 = 0, dragging = false; lever.addEventListener('pointerdown', e => { if (lever.disabled) return; dragging = true; y0 = e.clientY; lever.setPointerCapture(e.pointerId); lever.classList.add('drag'); });
  lever.addEventListener('pointermove', e => { if (!dragging) return; const a = Math.max(14, Math.min(82, 14 + (e.clientY - y0) * .5)); lever.style.setProperty('--a', a + 'deg'); if (a > 70) { dragging = false; lever.classList.remove('drag'); lever.dataset.did = 1; pull(); } });
  const end = () => { if (!dragging) return; dragging = false; lever.classList.remove('drag'); lever.style.setProperty('--a', '14deg'); }; lever.addEventListener('pointerup', end); lever.addEventListener('pointercancel', end);
  lever.onclick = () => { if (lever.dataset.did) { delete lever.dataset.did; return; } pull(); };
  addEventListener('br-round', () => { if (!o.hidden) paint(); });
  return { open, state };
})();
