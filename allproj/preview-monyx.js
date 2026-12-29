// Monyx: somebody says who to pay, and it becomes a payment that's written out, checked, and only then sent.
// The sentence is the one on Monyx's own pages, and the payment is what its voice-parse.js makes of it: { intent: 'pay', amount: 20, people: ['josh'], note: 'Pizza' }. The voice is a drawing, not a recording.
import { TAU, clamp, mix, ease, seeded, span, snap, out, ink, path, block, spot, tickmark, say, wide, small, foot, readout, quiet, tick } from './preview-kit.js';

const SAID = [['', 3], ['send', 9], ['', 2], ['Josh', 10], ['', 2], ['twenty', 12], ['', 2], ['for', 7], ['', 2], ['pizza', 12], ['', 3]], BARS = SAID.reduce((n, w) => n + w[1], 0), LOOP = 10.8, TALK = 2.5; // each word and how many bars it takes
const SLOT = { Josh: ['To', 'Josh'], twenty: ['Amount', '$20.00'], pizza: ['For', 'pizza'] }, ORDER = ['Josh', 'twenty', 'pizza'], TIERS = ['High', 'Medium', 'Normal'], STEPS = ['heard', 'read back', 'checked', 'sent'];
const VOICE = [], WORDS = []; { const r = seeded(8); for (const [word, n] of SAID) { if (word) WORDS.push({ word, a: VOICE.length, b: VOICE.length + n }); const beats = /twenty|pizza/.test(word) ? 2 : 1; for (let i = 0; i < n; i++) { const u = (i + .5) / n, e = word ? Math.abs(Math.sin(u * Math.PI * beats)) ** .6 * (1 - .3 * u) : 0; VOICE.push({ h: word ? clamp(.16 + e * (.5 + .5 * r())) : .02, word }); } } }

export default function () {
  const me = { t: 1.2, hold: false, paint };
  function paint(s, dt) {
    const { g, W } = s, n = small(s), f = foot(s), t = tick(me, dt, LOOP, 6.6), low = f.top, mid = low * (n ? .44 : .45), z = n ? 12 : 17; quiet(s, .85);
    const heard = .35 + TALK, open = ease(heard + .75, heard + 1.55, t), pay = ease(8.05, 8.65, t), leave = ease(9.35, 10.05, t), cell = f.w / BARS;
    // the voice. Once it's all been said, only the words that matter stay up
    const head = (t - .35) / TALK * BARS, sink = ease(heard + .1, heard + .5, t), gone = ease(heard + .5, heard + 1, t), tall = low * (n ? .3 : .32);
    if (gone < 1) for (const key of [0, 1]) { g.beginPath(); VOICE.forEach((v, i) => { if (+(v.word in SLOT) !== key) return; const a = clamp((head - i) / 2.5), live = 1 + .16 * Math.sin(t * 23 + i * 1.9) * clamp(1 - (head - i) / 14), h = Math.max(n ? 1.6 : 2.4, tall * 2 * v.h * live * (a * a * (3 - 2 * a)) * (1 - (key ? gone : sink))), w = cell * .5; block(g, f.x + (i + .25) * cell, mid - h / 2, w, h, w / 2); }); g.globalAlpha = 1 - gone; g.fill(); }
    if (t > 9.9) { const a = ease(10.05, 10.5, t); g.beginPath(); VOICE.forEach((_, i) => { const w = cell * .5, h = n ? 1.6 : 2.4; block(g, f.x + (i + .25) * cell, mid - h / 2, w, h, w / 2); }); g.globalAlpha = a; g.fill(); }

    // the slip of paper it gets written on
    const w = n ? 226 : 350, h = n ? 124 : 192, x = (W - w) / 2, y = mid - h / 2 + (n ? 8 : 10), shut = 1 - leave, cy = y + h / 2, row = i => y + h * [.2, .4, .6][i], pad = n ? 14 : 22, base = z * .34;
    const slip = ink1 => {
      const label = { size: n ? 10 : 12, color: ink1 };
      ORDER.forEach((k, i) => { const a = ease(heard + 1.15 + i * .1, heard + 1.6 + i * .1, t); say(s, SLOT[k][0], x + pad, row(i) + base, { ...label, alpha: a * .8 }); g.strokeStyle = ink1; g.beginPath(); path(g, [[x + pad + wide(s, SLOT[k][0], label.size) + 8, row(i) + base - 1], [x + w - pad - wide(s, SLOT[k][1], z, 500) - 8, row(i) + base - 1]]); ink(g, 1, .55 * a, [1, 4]); });
      g.beginPath(); path(g, [[x, y + h * .74], [x + w, y + h * .74]]); ink(g, 1.2, open); const c = y + h * .87 + label.size * .34;
      const scan = clamp((t - 5.35) / 1.5), look = scan < .3 ? 0 : scan < .6 ? 1 : 2, step = [ease(.24, .36, scan), ease(.54, .66, scan)], place = i => x + w * [.2, .48, .78][i], at = mix(mix(place(0), place(1), step[0]), place(2), step[1]), a = ease(heard + 1.6, heard + 2, t);
      TIERS.forEach((q, i) => say(s, q, place(i), c, { ...label, align: 'center', alpha: a * (t > 5.3 && look === i ? 1 : .5) })); const show = ease(5.2, 5.4, t), ww = wide(s, 'Medium', label.size) + (n ? 14 : 20), hh = h * .15; g.beginPath(); block(g, at - ww / 2, y + h * .87 - hh / 2, ww, hh, hh / 2); ink(g, n ? 1.3 : 1.8, show);
    };
    if (open > .03 && leave < 1) {
      g.save(); g.translate(W / 2, cy); const k = mix(1, .04, ease(0, .8, leave)); g.scale(k, k * open); g.translate(-W / 2, -cy); g.beginPath(); block(g, x, y, w, h, n ? 12 : 18); g.globalAlpha = 1; g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; if (leave < .7) ink(g, n ? 1.5 : 2, 1);
      if (open > .9 && leave === 0) { slip(s.ink); } if (pay > 0) { g.save(); g.beginPath(); block(g, x, y, w, h, n ? 12 : 18); g.clip(); g.beginPath(); g.rect(x - 1, y + h * (1 - pay) - 1, w + 2, h * pay + 2); g.globalAlpha = 1; g.fillStyle = s.ink; g.fill(); g.clip(); const r = n ? 17 : 26, u = clamp((t - 8.45) / .45); g.strokeStyle = s.paper; g.beginPath(); tickmark(g, W / 2, cy - (n ? 14 : 22), r * 1.5, u); ink(g, n ? 3 : 4.5, 1); say(s, '$20.00', W / 2, cy + (n ? 30 : 46), { size: n ? 17 : 26, weight: 500, align: 'center', color: s.paper, alpha: ease(8.35, 8.7, t) }); g.restore(); g.strokeStyle = s.ink; }
      g.restore(); g.globalAlpha = 1;
    }
    // each word, from where it was said to where it belongs
    for (const o of WORDS) { const i = ORDER.indexOf(o.word), born = .35 + (o.a + 2) / BARS * TALK, a = ease(born, born + .18, t), x0 = f.x + (o.a + o.b) / 2 * cell, y0 = mid + tall + (n ? 17 : 27); if (i < 0) { say(s, o.word, x0, y0, { size: z, align: 'center', alpha: a * (1 - .62 * sink) * (1 - gone) }); continue; } if (pay >= .9) continue; const u = ease(heard + .85 + i * .1, heard + 1.55 + i * .1, t), to = SLOT[o.word][1], ww = wide(s, to, z, 500), x1 = x + w - pad - ww / 2, y1 = row(i) + base, X = mix(x0, x1, u), Y = mix(y0, y1, u) - Math.sin(u * Math.PI) * (n ? 6 : 12), other = to !== o.word, cover = pay > 0 && y + h * (1 - pay) < Y - z * .4; if (cover) continue;
      if (other) { say(s, o.word, X, Y, { size: z, weight: 500, align: 'center', alpha: a * (1 - ease(.35, .6, u)) }); say(s, to, X, Y, { size: z, weight: 500, align: 'center', alpha: ease(.45, .75, u) }); } else say(s, o.word, X, Y, { size: z, weight: 500, align: 'center', alpha: a }); }
    // and off it goes
    if (leave > .6) { const u = clamp((t - 9.8) / .55), X = mix(W / 2, W + 30, u * u); g.beginPath(); path(g, [[mix(W / 2, W + 30, Math.max(0, u - .22) ** 2 * 1.6), cy], [X, cy]]); ink(g, n ? 2 : 3, u < 1 ? 1 : 0); if (u < 1) { g.beginPath(); spot(g, X, cy, n ? 3.5 : 5.5); g.globalAlpha = 1; g.fill(); } const v = clamp((t - 9.85) / .7); if (v > 0 && v < 1) { g.beginPath(); spot(g, W / 2, cy, (n ? 30 : 48) * (1 - (1 - v) ** 3)); ink(g, 1.4, 1 - v); } }

    const gap = n ? 3 : 6, c4 = (f.w + gap) / 4, when = [heard, heard + 1.75, 6.95, 8.5], fade = 1 - ease(10.2, 10.7, t); STEPS.forEach((q, i) => { const X = f.x + i * c4, wd = c4 - gap, Y = f.bottom - f.tall, a = me.hold && i < 2 ? 1 : ease(when[i] - .3, when[i], t) * fade; g.beginPath(); g.rect(X + .5, Y + .5, wd - 1, f.tall - 1); g.globalAlpha = 1; g.fillStyle = s.paper; g.fill(); g.fillStyle = s.ink; g.globalAlpha = a; g.fill(); ink(g, 1, mix(.45, 1, a)); say(s, q, X + wd / 2, f.bottom - f.tall / 2 + (n ? 3.1 : 4), { align: 'center', size: n ? 9 : 11, color: a > .5 ? s.paper : s.ink, alpha: a > .5 ? 1 : .65 }); });
    readout(s, t < heard ? 'Listening' : t < 6.95 ? 'You’re sending 20 dollars to Josh' : t < 8.5 ? 'You’ve paid Josh before.' : 'You paid Josh $20.00', t > 6.95 && t < 8.5 ? 'Normal risk' : '');
  }
  return me;
}
