/* The lab's game layer. It opens over the lab without touching the URL, and closing it (or leaving a game) always
   goes back to the lab, so the only way back in is typing 7j again. Games run from this site in a frame and use the
   same JK accounts as joshkoppanalil.com. */
const GAMES = {
  strike: { name: 'J Strike', src: '/7josh/kinetics/' },
  casino: { name: 'Casino', src: '/7josh/equilibria/' },
  shift: { name: 'The Last Shift', src: '/7josh/titration/' },
  lost: { name: 'Lost Property', src: '/7josh/spectra/' },
};
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.7,0,.2,1)', SPRING = 'cubic-bezier(.2,1.3,.4,1)';
const ms = t => (RM.matches ? 0 : t);
const html = document.documentElement;
let root, q, state = 'off', frame = null, cur = null, pending = null, jkLoad = null, dot = { x: 30, y: 30 }, spinning = false;

const MARK = (c, cls = '') => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="${cls}" cx="22" cy="22" r="7" fill="#ff3b30"/><path d="M36 22H80L56.5 63C50.5 73.4 40 89 23 80" fill="none" stroke="${c}" stroke-width="10"/></svg>`;

/* ---------- art: square pictures; ground, floors and walls run past the edges so any tile shape is filled ---------- */
const reel = (x, syms) => `<g class="reel" style="--n:${syms.length - 1}">${syms.map((s, i) => {
  const y = 192 + (syms.length - 1 - i) * 104;
  return s === '•' ? `<circle cx="${x}" cy="${y}" r="21" fill="#ff3b30"/>` : `<text x="${x}" y="${y}" fill="${s === '♦' ? '#ff3b30' : '#000'}">${s}</text>`;
}).join('')}</g>`;
const ART = {
  strike: `<svg viewBox="0 0 400 400" aria-hidden="true">
    <g class="sl" stroke="#000" stroke-width="3.5" stroke-linecap="round"><path d="M30 120h56"/><path d="M8 168h44"/><path d="M40 214h62"/></g>
    <circle cx="292" cy="290" r="74" fill="#ff3b30"/>
    <path d="M-400 292S-200 262 -60 284S120 262 214 286S330 300 400 274S600 246 800 272V1000H-400Z" fill="#e4e4e4"/>
    <path d="M-400 322S-180 298 -40 312S110 298 182 314S300 330 400 306S640 288 800 308V1000H-400Z" fill="#000"/>
    <g class="fly"><g class="bob"><g transform="translate(186 150) rotate(-14) scale(1.36)">
      <g class="burn" fill="#ff3b30"><path d="M-74 -6L-100 -3.5L-74 -1Z"/><path d="M-74 1L-100 3.5L-74 6Z"/></g>
      <path d="M75 0L48 -7L20 -9L8 -52L-14 -52L-22 -14L-34 -14L-50 -40L-66 -40L-62 -9L-75 -6L-75 6L-62 9L-66 40L-50 40L-34 14L-22 14L-14 52L8 52L20 9L48 7Z" fill="#000"/>
      <path d="M-30 -11L-57 -23M-30 11L-57 23M8 -9L-2 -40M8 9L-2 40" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="40" cy="0" rx="13" ry="3.6" fill="#fff"/>
    </g></g></g>
    <path class="lock" d="M80 52H60V72M292 52H312V72M80 250H60V230M292 250H312V230" fill="none" stroke="#ff3b30" stroke-width="4.5"/>
  </svg>`,
  casino: `<svg viewBox="0 0 400 400" aria-hidden="true">
    <defs><clipPath id="g7win"><rect x="94" y="140" width="192" height="104" rx="12"/></clipPath></defs>
    <g class="chips"><ellipse cx="52" cy="350" rx="30" ry="9" fill="#000"/><ellipse cx="52" cy="339" rx="30" ry="9" fill="#ff3b30" stroke="#000" stroke-width="2.5"/><ellipse cx="52" cy="328" rx="30" ry="9" fill="#fff" stroke="#000" stroke-width="2.5"/><ellipse cx="52" cy="328" rx="17" ry="4.5" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="5 4"/>
      <ellipse cx="350" cy="356" rx="26" ry="8" fill="#000"/><ellipse cx="350" cy="346" rx="26" ry="8" fill="#fff" stroke="#000" stroke-width="2.5"/></g>
    <rect x="70" y="60" width="240" height="272" rx="28" fill="#000"/>
    <rect x="94" y="80" width="192" height="38" rx="19" fill="#fff"/>
    <g class="bulbs" fill="#ff3b30"><circle cx="116" cy="99" r="7"/><circle cx="146" cy="99" r="7"/><circle cx="176" cy="99" r="7"/><circle cx="206" cy="99" r="7"/><circle cx="236" cy="99" r="7"/><circle cx="266" cy="99" r="7"/></g>
    <rect x="94" y="140" width="192" height="104" rx="12" fill="#fff"/>
    <g clip-path="url(#g7win)">${reel(126, ['J', '♦', '7', '♣', '•', 'J', '♦', '7'])}${reel(190, ['7', '•', '♣', '7', '♦', '•', '7', '♣', '♦', 'J'])}${reel(254, ['♦', '7', 'J', '♣', '7', '♦', 'J', '♣', '7', 'J', '♦', '•'])}</g>
    <path d="M158 140v104M222 140v104" stroke="#000" stroke-width="3.5"/>
    <rect x="94" y="140" width="192" height="104" rx="12" fill="none" stroke="#000" stroke-width="3.5"/>
    <rect x="120" y="270" width="140" height="18" rx="9" fill="#fff"/>
    <g class="lever"><path d="M310 222H338V146" fill="none" stroke="#000" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="338" cy="132" r="17" fill="#ff3b30" stroke="#000" stroke-width="3.5"/></g>
  </svg>`,
  scary: `<svg viewBox="0 0 400 400" aria-hidden="true">
    <defs><linearGradient id="g7spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path class="spill" d="M240 340H262L470 460H252Z" fill="url(#g7spill)"/>
    <rect x="138" y="62" width="124" height="278" fill="#151515"/>
    <g class="eyes" fill="#ff3b30"><circle cx="246" cy="182" r="3.6"/><circle cx="256" cy="182" r="3.6"/></g>
    <rect x="135" y="59" width="130" height="282" fill="none" stroke="#fff" stroke-width="3.5"/>
    <g class="door"><path d="M138 62L238 76V324L138 340Z" fill="#000" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="224" cy="206" r="4.5" fill="#fff"/></g>
    <path d="M-400 340H800" stroke="#fff" stroke-width="3"/>
  </svg>`,
  shift: `<svg viewBox="0 0 400 400" aria-hidden="true">
    <defs><linearGradient id="g7beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient></defs>
    <path d="M164 140L-268 -340M236 140L668 -340M164 220L-268 700M236 220L668 700" stroke="#fff" stroke-width="2.5"/>
    <rect x="164" y="140" width="72" height="80" fill="#0c0c0c" stroke="#fff" stroke-width="2.5"/>
    <path d="M0 -42V402M80 47V313M120 91V269M280 91V269M320 47V313M400 -42V402" stroke="#fff" stroke-width="1.6" opacity=".35"/>
    <g class="lights" fill="#fff"><rect x="172" y="36" width="56" height="9" rx="3"/><rect x="184" y="90" width="32" height="5" rx="2"/><rect x="192" y="119" width="16" height="3" rx="1"/></g>
    <g class="fig"><path d="M200 156c-5.5 0-9 4.5-9 10 0 4 2 7.5 4.5 9-6.5 2-10 8.5-11 17l-2 28h35l-2-28c-1-8.5-4.5-15-11-17 2.5-1.5 4.5-5 4.5-9 0-5.5-3.5-10-9-10z" fill="#000" stroke="#fff" stroke-width="1.4"/><circle cx="197" cy="165" r="1.7" fill="#ff3b30"/><circle cx="203" cy="165" r="1.7" fill="#ff3b30"/></g>
    <path class="beam" d="M200 440L144 200H256Z" fill="url(#g7beam)"/>
  </svg>`,
  lost: `<svg viewBox="0 0 400 400" aria-hidden="true">
    <defs><pattern id="g7scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#fff" opacity=".07"/></pattern><clipPath id="g7scr"><rect x="88" y="88" width="224" height="164" rx="10"/></clipPath></defs>
    <rect x="88" y="88" width="224" height="164" rx="10" fill="#161616"/>
    <g clip-path="url(#g7scr)">
      <path d="M88 222H312" stroke="#444" stroke-width="2"/><path d="M100 150H196" stroke="#3a3a3a" stroke-width="3"/>
      <rect x="106" y="170" width="46" height="52" fill="#2b2b2b"/><rect x="116" y="152" width="30" height="18" fill="#353535"/>
      <circle cx="200" cy="212" r="10" fill="#333"/><circle cx="195" cy="202" r="4.5" fill="#333"/><circle cx="205" cy="202" r="4.5" fill="#333"/>
      <g class="lurk"><path d="M286 252V190c0-11 6-19 15-21-6-3-9-9-9-15 0-10 8-18 18-18s18 8 18 18c0 6-3 12-9 15 9 2 15 10 15 21v62Z" fill="#050505"/><circle cx="304" cy="154" r="2.2" fill="#fff"/><circle cx="315" cy="154" r="2.2" fill="#fff"/></g>
      <rect x="88" y="88" width="224" height="164" fill="url(#g7scan)"/><rect class="roll" x="88" y="66" width="224" height="20" fill="#fff" opacity=".07"/>
    </g>
    <text x="102" y="110" fill="#fff" opacity=".85" font-size="13" font-family="ui-monospace,Menlo,monospace">CAM 3</text>
    <g class="rec"><circle cx="262" cy="106" r="5" fill="#ff3b30"/><text x="272" y="110" fill="#ff3b30" font-size="13" font-family="ui-monospace,Menlo,monospace">REC</text></g>
    <rect x="70" y="70" width="260" height="200" rx="24" fill="none" stroke="#fff" stroke-width="3.5"/>
    <path d="M186 270L176 304H224L214 270M146 304H254" fill="none" stroke="#fff" stroke-width="3.5"/>
  </svg>`,
};
const tile = (id, name, sub, dark) => `<button class="tile${dark ? ' dk' : ''}" type="button" data-g="${id}"><span class="art">${ART[id]}</span><span class="tx"><span class="nm">${name}</span><span class="sb">${sub}</span></span></button>`;

const CSS = `
#g7{position:fixed;inset:0;z-index:200;display:none;color:#fff;font:400 16px/1.5 "Schibsted Grotesk",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
#g7.on{display:block}
#g7 .fl{position:absolute;inset:0}
#g7 .fr{background:#ff3b30}
#g7 .fk{background:#000 radial-gradient(circle,#2a2a2a 1.1px,transparent 1.5px) 0 0/22px 22px}
#g7 .wrap{position:absolute;top:0;bottom:0;left:0;right:var(--sw,0px);display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain}
#g7 button{font:inherit;color:inherit}
#g7 :focus-visible{outline:3px solid #fff;outline-offset:4px}
#g7 .top{display:flex;align-items:center;gap:12px;width:100%;max-width:1320px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) var(--g,24px) 6px}
#g7 .brand{display:inline-flex;align-items:center;gap:8px;padding:8px 0;font:800 20px/1 Anybody,"Arial Black",sans-serif;font-stretch:125%;letter-spacing:-.02em}
#g7 .brand svg{width:28px;height:28px;overflow:visible}
#g7 .pill{padding:5px 12px;border:2px solid #fff;border-radius:999px;background:#fff;color:#000;font:800 13px/1 Anybody,"Arial Black",sans-serif;font-stretch:112%}
#g7 .who{margin-left:auto;font-size:14px;color:#a3a3a3;white-space:nowrap}
#g7 .who b{color:#fff;font-weight:700}
#g7 .who button{margin-left:2px;padding:6px 2px;border:0;background:none;color:#fff;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-size:14px}
#g7 .x{display:grid;place-items:center;width:44px;height:44px;flex:none;margin-left:8px;border:2px solid #fff;border-radius:12px;background:none;cursor:pointer}
#g7 .who[hidden]+.x{margin-left:auto}
#g7 .x svg{width:18px;height:18px}
#g7 .x:hover{background:#fff;color:#000}
#g7 .panes{flex:1;display:flex;flex-direction:column;justify-content:center;justify-content:safe center;width:100%;max-width:1320px;margin:0 auto;padding:clamp(14px,3vh,34px) var(--g,24px) calc(clamp(24px,5vh,56px) + env(safe-area-inset-bottom))}
#g7 .grid{display:grid;gap:clamp(16px,2vw,28px);height:clamp(400px,calc(100vh - 210px),560px)}
#g7 .g3{grid-template-columns:repeat(3,minmax(0,1fr))}
#g7 .g2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:1060px;margin:0 auto}
#g7 .tile{position:relative;display:flex;flex-direction:column;min-width:0;padding:0;border:2.5px solid #fff;border-radius:22px;background:#fff;color:#000;box-shadow:6px 6px 0 #ff3b30;text-align:left;cursor:pointer;overflow:hidden;transition:transform .14s,box-shadow .14s}
#g7 .tile:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 #ff3b30}
#g7 .tile:active{transform:translate(3px,3px);box-shadow:2px 2px 0 #ff3b30}
#g7 .tile.dk{background:#000;color:#fff}
#g7 .art{position:relative;display:block;flex:1;min-height:0;border-bottom:2.5px solid #000;overflow:hidden}
#g7 .dk .art{border-bottom-color:#fff}
#g7 .art svg{position:absolute;inset:0;width:100%;height:100%}
#g7 .tx{display:block;min-width:0}
#g7 .nm{display:block;padding:16px 20px 0;font:800 clamp(26px,2.5vw,44px)/.95 Anybody,"Arial Black",sans-serif;font-stretch:115%;letter-spacing:-.02em;white-space:nowrap}
#g7 .sb{display:block;padding:8px 20px 18px;font-size:15px;line-height:1.35;color:#5e5e5e}
#g7 .dk .sb{color:#a3a3a3}
#g7 .sh{display:flex;align-items:center;gap:16px;max-width:1060px;margin:0 auto 18px}
#g7 .sh h2{margin:0;font:800 clamp(28px,3vw,42px)/1 Anybody,"Arial Black",sans-serif;font-stretch:125%;letter-spacing:-.02em}
#g7 .back{height:40px;padding:0 14px;border:2px solid #fff;border-radius:999px;background:none;cursor:pointer;font-weight:600}
#g7 .back:hover{background:#fff;color:#000}

/* sign in */
#g7 .card{width:min(520px,100%);margin:clamp(12px,14vh,150px) auto 0;padding:26px 24px 22px;background:#fff;color:#000;border:2.5px solid #fff;border-radius:22px;box-shadow:6px 6px 0 #ff3b30}
#g7 .card h2{margin:0;font:800 clamp(28px,3vw,40px)/1 Anybody,"Arial Black",sans-serif;font-stretch:118%;letter-spacing:-.01em}
#g7 .say{min-height:24px;margin:10px 0 18px;color:#5e5e5e}
#g7 .say.bad{color:#d92b20}
#g7 .fld{display:flex;align-items:center;gap:8px;padding:5px 5px 5px 16px;border:2.5px solid #000;border-radius:16px;box-shadow:4px 4px 0 #000;transition:box-shadow .15s}
#g7 .fld:focus-within{box-shadow:4px 4px 0 #ff3b30}
#g7 .fld input{flex:1;min-width:0;height:46px;border:0;outline:0;background:transparent;color:#000;font:600 19px/1 "Schibsted Grotesk",sans-serif}
#g7 .fld input::placeholder{color:#9a9a9a;font-weight:500}
#g7 .go{height:46px;padding:0 20px;flex:none;border:0;border-radius:11px;background:#000;color:#fff;font:800 16px/1 Anybody,"Arial Black",sans-serif;font-stretch:112%;cursor:pointer}
#g7 .go:hover{background:#ff3b30}
#g7 .card.busy .go{opacity:.55;pointer-events:none}
#g7 .card.shake{animation:g7shake .4s}
#g7 .alt{margin-top:12px;padding:8px 0;border:0;background:none;color:#000;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-size:14px}

/* the game itself */
#g7 .game{position:absolute;inset:0;z-index:5;background:#000}
#g7 .game iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent}
#g7 .ld{position:absolute;left:50%;top:50%;display:grid;justify-items:center;gap:16px;transform:translate(-50%,-50%)}
#g7 .ld svg{width:76px;height:76px;overflow:visible}
#g7 .ld .hop{animation:g7hop .42s cubic-bezier(.3,0,.7,1) infinite alternate}
#g7 .ld b{font:800 24px/1 Anybody,"Arial Black",sans-serif;font-stretch:118%;white-space:nowrap}

/* art motion */
#g7 .bob{animation:g7bob 3.2s ease-in-out infinite}
#g7 .fly{transition:transform .5s cubic-bezier(.2,.8,.2,1)}
#g7 .tile:hover .fly,#g7 .tile:focus-visible .fly{transform:translate(14px,-8px)}
#g7 .burn{transform-box:fill-box;transform-origin:right center;animation:g7burn .11s steps(2) infinite alternate}
#g7 .lock{transform-box:view-box;transform-origin:186px 151px;animation:g7pulse 1.4s ease-in-out infinite;transition:transform .35s cubic-bezier(.2,1.4,.4,1)}
#g7 .tile:hover .lock,#g7 .tile:focus-visible .lock{transform:translate(14px,-8px) scale(.84);animation-duration:.35s}
#g7 .sl path{animation:g7streak 1.6s linear infinite}
#g7 .sl path:nth-child(2){animation-delay:-.6s}
#g7 .sl path:nth-child(3){animation-delay:-1.1s}
#g7 .reel text{font:800 76px/1 Anybody,"Arial Black",sans-serif;text-anchor:middle;dominant-baseline:central}
#g7 .spin .reel{animation:g7reel 1.25s cubic-bezier(.25,.6,.3,1.06) both}
#g7 .spin .reel:nth-child(2){animation-duration:1.55s}
#g7 .spin .reel:nth-child(3){animation-duration:1.85s}
#g7 .bulbs circle{animation:g7bulb 1.2s steps(1) infinite}
#g7 .bulbs circle:nth-child(even){animation-delay:-.6s}
#g7 .lever{transform-box:view-box;transform-origin:338px 222px}
#g7 .spin .lever{animation:g7lever .7s cubic-bezier(.3,0,.3,1)}
#g7 .eyes{transform-box:fill-box;transform-origin:center;animation:g7blink 4.2s infinite}
#g7 .door{transform-box:view-box;transform-origin:138px 200px;transition:transform .7s cubic-bezier(.2,.8,.2,1)}
#g7 .tile:hover .door,#g7 .tile:focus-visible .door{transform:scaleX(.8)}
#g7 .spill{animation:g7flick 3.6s infinite}
#g7 .beam,#g7 .lights rect:nth-child(2){animation:g7flick 2.8s infinite}
#g7 .fig{transform-box:fill-box;transform-origin:center bottom;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
#g7 .tile:hover .fig,#g7 .tile:focus-visible .fig{transform:scale(1.5)}
#g7 .rec{animation:g7bulb 1.1s steps(1) infinite}
#g7 .roll{animation:g7roll 3.2s linear infinite}
#g7 .lurk{transition:transform .9s cubic-bezier(.2,.8,.2,1)}
#g7 .tile:hover .lurk,#g7 .tile:focus-visible .lurk{transform:translateX(-74px)}
@keyframes g7bob{50%{transform:translateY(-5px)}}
@keyframes g7burn{to{transform:scaleX(.55)}}
@keyframes g7pulse{50%{opacity:.45}}
@keyframes g7streak{from{transform:translateX(90px);opacity:0}25%{opacity:1}to{transform:translateX(-130px);opacity:0}}
@keyframes g7reel{from{transform:translateY(calc(var(--n) * -104px))}to{transform:none}}
@keyframes g7bulb{50%{opacity:.25}}
@keyframes g7lever{45%{transform:scaleY(-.75)}}
@keyframes g7blink{0%,92%,100%{transform:none}95%{transform:scaleY(.1)}}
@keyframes g7flick{0%,100%{opacity:1}47%{opacity:1}48%{opacity:.35}50%{opacity:1}52%{opacity:.5}53%{opacity:1}}
@keyframes g7roll{from{transform:translateY(0)}to{transform:translateY(200px)}}
@keyframes g7hop{to{transform:translateY(-18px)}}
@keyframes g7shake{25%{transform:translateX(-7px)}50%{transform:translateX(7px)}75%{transform:translateX(-3px)}}
#g7 .spill{animation-name:g7flickdim}
@keyframes g7flickdim{0%,100%{opacity:1}48%{opacity:.3}50%{opacity:1}52%{opacity:.5}}

@media (max-width:900px){
  #g7 .grid{height:auto;gap:14px}
  #g7 .g3,#g7 .g2{grid-template-columns:minmax(0,1fr)}
  #g7 .tile{flex-direction:row;align-items:center;border-radius:18px;box-shadow:5px 5px 0 #ff3b30}
  #g7 .art{flex:none;width:clamp(104px,30vw,150px);aspect-ratio:1;border-bottom:0;border-right:2.5px solid #000}
  #g7 .dk .art{border-right-color:#fff}
  #g7 .nm{padding:0 16px;font-size:clamp(24px,7vw,32px);white-space:normal}
  #g7 .sb{padding:6px 16px 0;font-size:14px}
  #g7 .who{font-size:13px}
  #g7 .sh{margin-bottom:14px}
}
@media (prefers-reduced-motion:reduce){#g7 *,#g7 *::before,#g7 *::after{animation:none!important;transition:none!important}}
`;

/* ---------- build once ---------- */
function build() {
  if (root) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  root = document.createElement('div'); root.id = 'g7'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Games');
  root.innerHTML = `<div class="fl fr"></div><div class="fl fk"></div>
  <div class="wrap">
    <header class="top">
      <span class="brand">${MARK('#fff')}7josh</span><span class="pill">games</span>
      <span class="who" hidden>playing as <b></b> <button type="button" class="sw">switch</button></span>
      <button class="x" type="button" aria-label="Close games"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2L16 16M16 2L2 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
    </header>
    <main class="panes">
      <section class="pane" data-p="three"><div class="grid g3">
        ${tile('strike', 'J Strike', 'fighter jets over the desert, solo or with friends')}
        ${tile('casino', 'Casino', 'blackjack, roulette, slots and more, play money only')}
        ${tile('scary', 'Scary Stories', 'two horror games, alone or with friends', true)}
      </div></section>
      <section class="pane" data-p="scary" hidden>
        <div class="sh"><button class="back" type="button">← back</button><h2>Scary Stories</h2></div>
        <div class="grid g2">
          ${tile('shift', 'The Last Shift', 'co-op with 2 to 4 friends. something in the building is hunting you', true)}
          ${tile('lost', 'Lost Property', 'solo night shift. watch the cameras and keep the doors shut', true)}
        </div>
      </section>
      <section class="pane" data-p="sign" hidden>
        <form class="card" novalidate>
          <h2>Sign in to play</h2>
          <p class="say" aria-live="polite"></p>
          <div class="fld">
            <input class="u" name="username" autocomplete="username" maxlength="16" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="next" placeholder="your name" aria-label="Name">
            <input class="p" name="password" type="password" autocomplete="current-password" enterkeyhint="go" placeholder="password" aria-label="Password" hidden>
            <button class="go" type="submit">Next</button>
          </div>
          <button class="alt" type="button" hidden>use a different name</button>
        </form>
      </section>
    </main>
  </div>
  <div class="game" hidden><div class="ld">${MARK('#fff', 'hop')}<b></b></div></div>`;
  document.body.append(root);
  q = s => root.querySelector(s);

  q('.x').onclick = () => close();
  q('.back').onclick = () => pane('three');
  q('.sw').onclick = async () => { const J = await jk().catch(() => null); if (J) await J.signOut().catch(() => {}); who(); pending = null; signPane(); };
  root.querySelectorAll('.tile').forEach(t => t.addEventListener('click', () => pick(t.dataset.g, t)));
  const ca = q('[data-g="casino"]'); ca.addEventListener('pointerenter', spin); ca.addEventListener('focus', spin);
  setupSign();
  addEventListener('keydown', e => {
    if (state !== 'on' || frame || e.key !== 'Escape') return;
    e.preventDefault(); const p = shown(); if (p === 'three') close(); else pane('three');
  });
  addEventListener('message', e => {
    if (!frame || e.origin !== location.origin || e.source !== frame.contentWindow) return;
    const t = e.data && e.data.j7;
    if (t === 'leave') shut();
    else if (t === 'signin') { const g = cur; endGame(); q('.game').hidden = true; pending = g; signPane('Sign in again to keep playing.'); }
  });
}

/* ---------- open / close ---------- */
const shown = () => [...root.querySelectorAll('.pane')].find(p => !p.hidden).dataset.p;
function clip(el, from, to, opt) { el.getAnimations().forEach(a => a.cancel()); el.style.clipPath = to; return el.animate([{ clipPath: from }, { clipPath: to }], { easing: EASE, ...opt }).finished.catch(() => {}); }
const circle = r => `circle(${r}px at ${dot.x}px ${dot.y}px)`;
function lockLab(on) {
  for (const el of document.body.children) if (el !== root && el.tagName !== 'SCRIPT') el.inert = on;
  if (on) { const sw = innerWidth - html.clientWidth; root.style.setProperty('--sw', sw + 'px'); html.style.overflow = 'hidden'; html.style.paddingRight = sw ? sw + 'px' : ''; }
  else { html.style.overflow = ''; html.style.paddingRight = ''; }
  dispatchEvent(new CustomEvent('g7', { detail: on }));
}

export function open() {
  build();
  if (state !== 'off') return;
  state = 'on';
  const d = document.querySelector('.bar svg circle'), b = d ? d.getBoundingClientRect() : null;
  if (b) dot = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  lockLab(true);
  root.classList.add('on'); q('.game').hidden = true; pane('three', true); who();
  const R = Math.hypot(Math.max(dot.x, innerWidth - dot.x), Math.max(dot.y, innerHeight - dot.y)) + 30;
  if (d && !RM.matches) { d.style.transformBox = 'fill-box'; d.style.transformOrigin = 'center'; d.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); }
  clip(q('.fr'), circle(0), circle(R), { duration: ms(560) });
  clip(q('.fk'), circle(0), circle(R), { duration: ms(560), delay: ms(110) });
  q('.wrap').animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms(240), delay: ms(380), fill: 'backwards' });
  drop(q('[data-p="three"]'), ms(430));
  setTimeout(spin, ms(640));
  setTimeout(() => { if (state === 'on' && !frame) q('[data-g="strike"]').focus({ preventScroll: true }); }, ms(700));
  jk().then(who).catch(() => {});
}

export async function close(fast) {
  if (state !== 'on') return;
  state = 'closing';
  const R = Math.hypot(Math.max(dot.x, innerWidth - dot.x), Math.max(dot.y, innerHeight - dot.y)) + 30;
  if (fast) q('.wrap').animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards' });
  else await q('.wrap').animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms(160), fill: 'forwards' }).finished.catch(() => {});
  q('.game').hidden = true;
  clip(q('.fk'), circle(R), circle(0), { duration: ms(440) });
  await clip(q('.fr'), circle(R), circle(0), { duration: ms(440), delay: ms(70) });
  root.classList.remove('on'); q('.wrap').getAnimations().forEach(a => a.cancel());
  lockLab(false); state = 'off'; pending = null;
  const inp = document.getElementById('q'); if (inp && matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true });
}

function pane(n, quiet) {
  root.querySelectorAll('.pane').forEach(p => { p.hidden = p.dataset.p !== n; });
  const p = q(`[data-p="${n}"]`);
  if (!quiet) { drop(p, 0); const f = p.querySelector('.tile, input:not([hidden])'); if (f) setTimeout(() => f.focus({ preventScroll: true }), ms(80)); }
  q('.wrap').scrollTop = 0;
}
function drop(p, delay) {
  if (RM.matches) return;
  p.querySelectorAll('.tile, .card').forEach((t, i) => t.animate([{ transform: `translateY(90px) rotate(${i % 2 ? -3 : 3}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 640, delay: delay + i * 90, easing: SPRING, fill: 'backwards' }));
}
function spin() {
  if (spinning || RM.matches) return; const a = q('[data-g="casino"] .art'); spinning = true;
  a.classList.remove('spin'); void a.offsetWidth; a.classList.add('spin'); setTimeout(() => { spinning = false; }, 1900);
}

/* ---------- accounts ---------- */
function jk() {
  if (window.JK) return Promise.resolve(window.JK);
  return jkLoad || (jkLoad = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = '/7josh/core/jk.js?v=1';
    s.onload = () => (window.JK ? res(window.JK) : rej(new Error('offline'))); s.onerror = () => { jkLoad = null; s.remove(); rej(new Error('offline')); };
    document.head.append(s);
  }));
}
function who() {
  const w = q('.who'), J = window.JK, n = J && J.id ? J.name : '';
  w.hidden = !n; if (n) w.querySelector('b').textContent = n;
}
let step = 'name', mode = 'in', busy = false;
function setStep(n) {
  step = n; const pw = n === 'pass', u = q('.u'), p = q('.p');
  u.hidden = pw; p.hidden = !pw; q('.alt').hidden = !pw; q('.go').textContent = pw ? (mode === 'up' ? 'Make it' : 'Let me in') : 'Next';
  p.autocomplete = mode === 'up' ? 'new-password' : 'current-password'; (pw ? p : u).focus({ preventScroll: true });
}
function setupSign() {
  const f = q('.card'), u = q('.u'), p = q('.p');
  u.addEventListener('input', () => { const v = u.value.replace(/[^A-Za-z0-9_]/g, ''); if (v !== u.value) u.value = v; });
  q('.alt').onclick = () => { p.value = ''; say('What do we call you?'); setStep('name'); };
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; busy = true; f.classList.add('busy');
    try {
      const J = await jk();
      if (step === 'name') {
        const n = u.value.trim();
        if (n.length < 3) nope('At least three letters');
        else {
          const st = await J.nameStatus(n);
          if (st === 'format') nope('Letters, numbers and _ only');
          else if (st === 'blocked') { nope('Not that one. Keep it clean'); u.value = ''; }
          else { mode = st === 'ok' ? 'up' : 'in'; say(mode === 'up' ? `${n} is free. Pick a password to make it yours` : `${n} is taken. If that’s you, what’s your password?`); setStep('pass'); }
        }
      } else if (!p.value) nope('Type a password');
      else {
        await J.auth(mode === 'up', u.value.trim(), p.value);
        p.value = ''; who(); say(mode === 'up' ? 'Account made. You’re in' : 'You’re in');
        setTimeout(() => { const g = pending; pending = null; if (g) pick(g, f); else pane('three'); }, ms(450));
      }
    } catch (err) {
      const m = err && err.message;
      if (m === 'taken') { mode = 'in'; nope('Somebody just took that name'); setStep('name'); }
      else { nope(m === 'wrong' ? 'Wrong password. Try again' : m === 'slow' ? 'Too many tries. Wait a minute' : m === 'offline' || err instanceof TypeError ? 'Can’t reach JK. Check your connection' : 'That didn’t work. Try again'); if (m === 'wrong') p.value = ''; }
    } finally { busy = false; f.classList.remove('busy'); }
  });
}
function say(t, bad) { const s = q('.say'); s.textContent = t; s.classList.toggle('bad', !!bad); }
function nope(t) { say(t, true); const c = q('.card'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
function signPane(msg) {
  q('.p').value = ''; say(msg || 'Use your JK account, or pick a new name to make one.'); pane('sign'); setStep('name');
}

/* ---------- games ---------- */
async function pick(id, from) {
  if (id === 'scary') { pane('scary'); return; }
  const g = GAMES[id]; if (!g || frame) return;
  let J = null; try { J = await jk(); } catch (e) {}
  if (!J) { pending = id; signPane('Can’t reach JK right now. Check your connection and try again.'); return; }
  if (!J.id) { pending = id; signPane(); return; }
  cur = id;
  const lay = q('.game'), r = from.getBoundingClientRect();
  lay.querySelector('b').textContent = g.name; lay.hidden = false;
  clip(lay, `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 22px)`, 'inset(0px 0px 0px 0px round 0px)', { duration: ms(520) });
  frame = document.createElement('iframe');
  frame.src = g.src; frame.title = g.name; frame.allow = 'fullscreen; autoplay; microphone; gamepad; clipboard-write'; frame.allowFullscreen = true;
  frame.addEventListener('load', () => { try { frame.contentWindow.focus(); } catch (e) {} }, { once: true });
  lay.append(frame);
}
function endGame() {
  if (!frame) return; const f = frame; frame = null; cur = null;
  try { f.contentWindow.location.replace('about:blank'); } catch (e) {} // runs the game's pagehide, so its save goes up first
  setTimeout(() => f.remove(), 80);
}
function shut() { endGame(); close(true); }
