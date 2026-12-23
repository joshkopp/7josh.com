import { cleanCode } from './net.js';
const code = cleanCode(new URLSearchParams(location.search).get('j'));
if (code.length === 5) (await import('./cam.js')).camera(code);
else { document.body.className = 'map'; await new Promise(r => { const s = document.createElement('script'); s.src = '../js/three.min.js?v=2'; s.onload = s.onerror = r; document.head.append(s); }); const { Host } = await import('./host.js'); window.LIVE = new Host(); }
document.body.classList.add('up');
