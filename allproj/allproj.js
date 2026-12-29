/* 7josh.com/allproj: the dark/light switch, the heading, and starting the drawings */
(()=>{
const d=document.documentElement,$=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('year').textContent=new Date().getFullYear();

/* the heading was fitted before the first paint. Once its real font is here, or the page gets a new width, that happens again */
const fit=window.fit7;fit();if(document.fonts){document.fonts.ready.then(fit);document.fonts.addEventListener('loadingdone',fit)}
{let w=innerWidth,k=0;addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(k);k=setTimeout(fit,100)})}

/* dark and light. The home page and the pages under /how/ read the same key */
const b=$('flip'),isNeg=()=>d.classList.contains('neg'),say=()=>b.setAttribute('aria-pressed',isNeg());say();
b.addEventListener('click',()=>{neg7(!isNeg());say();try{localStorage.setItem('j7-neg',isNeg()?'1':'0')}catch(_){}});
/* back from a page where it was switched */
addEventListener('pageshow',e=>{if(e.persisted)try{neg7(localStorage.getItem('j7-neg')==='1');say()}catch(_){}});

/* without this, Safari on a phone doesn't show the fill while a row is pressed */
document.addEventListener('touchstart',()=>{},{passive:true});

/* one column of cards swaps black and white in a different order than two (turn a phone sideways). Touching the style tells the drawings to read their ink again */
matchMedia('(min-width:700px)').addEventListener('change',e=>d.style.setProperty('--two',e.matches?1:0));

/* the drawings: the first three are the home page's, the rest live here. Without them the page still says everything it needs to */
for(const f of ['/home/displays.js?v=1','/allproj/previews.js?v=1'])import(f).then(m=>m.start({still})).catch(e=>console.warn(f,e));
})();
