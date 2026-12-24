/* a phone or laptop being a camera. it's propped up across the room, so it talks in big letters */
import { Spoke, cleanCode } from './net.js'; import { Eye, Tilt, why, device, phone } from './see.js'; import { sticks } from './plan.js'; import { Demo, body, report } from './demo.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), keep = (k, v) => { try { if (v === undefined) return localStorage.getItem('live.' + k); localStorage.setItem('live.' + k, v); } catch (e) { } return null; };
/* ?pretend=1, 2 or 3: no camera, just a made-up room, the same one in every tab. for trying the joining without three phones */
class Pretend {
  constructor(n, on, solo) { Object.assign(this, { on, solo, k: 'd' + n, mirror: false }); }
  async open() { this.stop(); this.iv = setInterval(() => { const w = Date.now() / 1000, m = Math.floor(w / 120); if (m !== this.m) { this.m = m; this.D = new Demo(5); this.u = 0; this.at = w; this.sent = w; } const D = this.D, c = D.cams[this.k]; while (this.u + .02 <= w - m * 120) { D.live(.02); this.u += .02; const t = m * 120 + this.u; if (t - this.sent > .05 && w - t < 1.2) { this.sent = t; const who = this.solo() ? D.who.slice(0, 1) : D.who, cam = this.solo() ? (this.one ||= { ...c }) : c; this.on.frame({ t: performance.now() / 1000 - (w - t), w: c.w, h: c.h, p: report(cam, who.map(body), D.r, { size: who.map(p => p.H / 1.7) }) }); } } }, 40); }
  stop() { clearInterval(this.iv); }
}
export function camera(code) {
  code = cleanCode(code); document.body.className = 'cam'; $('#c-code').textContent = code; $('#c-motion').hidden = !phone; set('#c-kind', device() === 'Laptop' ? 'laptop' : device()); let me = Q.get('me') || keep('me'); if (!me) { me = 'cam' + Math.random().toString(36).slice(2, 10); keep('me', me); }
  let face = keep('face') || (phone ? 'environment' : ''), spoke = null, eye = null, tell = null, st = '', load = '', gt = 0; const v = $('#c-video'), cv = $('#c-over'), last = { raw: [], w: 4, h: 3 }, tilt = new Tilt();
  function set(q, t) { const e = $(q); if (e.textContent !== t) e.textContent = t; }
  const words = () => {
    let a = '', b = '', k = ''; const s = tell?.say, n = last.raw.length;
    if (st === 'gone' || st === 'net') { a = 'Lost the map'; b = 'Trying to get back to it'; } else if (st === 'none') { a = 'Can\u2019t find that map'; b = `Is the code still ${code}? Still looking.`; } else if (st === 'full') { a = 'This map already has six cameras'; } else if (st === 'old') { a = 'Reload this page'; }
    else if (load) a = load; else if (!spoke?.inn) a = 'Joining';
    else if (s === 'count') { a = String(tell.n); b = 'Stand where I can see you'; k = 'num1'; } else if (s === 'hold') { a = 'Turn around slowly'; b = n === 1 ? 'I can see you' : n ? 'I see more than one person' : 'I can\u2019t see you'; k = n === 1 ? 'ok' : ''; }
    else if (s === 'moved') { a = 'Put me down'; b = 'I\u2019ll find my place again'; } else if (s === 'ok') { a = tell.main ? 'Main camera' : tell.d != null ? `${tell.d} m away` : 'Placed'; b = tell.main || tell.d == null ? 'Don\u2019t move me' : 'From the main camera. Don\u2019t move me.'; k = 'ok'; } else if (s === 'many') { a = 'One person at a time'; b = 'Until I know where I am'; } else if (s === 'none') { a = 'Can\u2019t see anyone'; b = 'Point me at the middle of the room'; } else { a = 'I can see you'; b = s === 'one' ? 'Now add another camera' : 'Working out where I am'; }
    set('#c-big', a); set('#c-small', b); $('#c-big').className = k; document.body.classList.toggle('ok', k === 'ok');
  };
  const draw = () => { requestAnimationFrame(draw); if (last.new) { last.new = false; sticks(cv, last, '#a9c6d8', true); } }; requestAnimationFrame(draw);
  const flip = () => $('#c-live').classList.toggle('flip', !!eye?.mirror);
  const stop = t => { eye?.stop(); eye = null; spoke?.close(); spoke = null; tell = null; load = ''; st = ''; last.raw = []; last.new = true; document.body.classList.remove('on', 'ok'); const e = $('#c-err'); e.hidden = !t; e.textContent = t || ''; };
  const go = async () => {
    const b = $('#c-go'); $('#c-err').hidden = true; b.disabled = true; b.textContent = 'Starting'; const asked = tilt.ask(); /* phones only let a page ask while a tap is still fresh */
    const P = +Q.get('pretend'), on = { say: t => { load = t; words(); }, frame: m => { last.raw = m.p; last.w = m.w; last.h = m.h; last.new = true; const f = { t: m.t, w: m.w, h: m.h, p: m.p }, t = performance.now(); if (tilt.has) f.mv = tilt.moving ? 1 : 0; if (t - gt > 300) { gt = t; const g = tilt.up(eye?.front); if (g) f.g = g; } spoke?.send(f); }, end: () => stop('The camera was turned off.') };
    try { await asked; document.body.classList.add('on'); words(); eye = P ? new Pretend(Math.min(3, P), on, () => tell?.say !== 'ok') : new Eye(v, on); await eye.open(face); flip(); if (!spoke) spoke = new Spoke(code, me, Q.get('name') || device(), { in: () => { st = ''; words(); }, out: w => { st = w; tell = null; words(); if (w === 'kick') stop('The map disconnected this camera.'); }, tell: m => { tell = m; words(); }, how: () => words() }); } catch (e) { stop(why(e)); }
    b.disabled = false; b.textContent = 'Start the camera'; words();
  };
  $('#c-go').onclick = go; $('#c-stop').onclick = () => stop(''); $('#c-turn').hidden = !phone; $('#c-turn').onclick = async () => { face = eye?.front ? 'environment' : 'user'; keep('face', face); try { await eye.open(face); flip(); } catch (e) { stop(why(e)); } }; words(); window.LIVE = { get eye() { return eye; }, get spoke() { return spoke; }, last, tilt };
}
