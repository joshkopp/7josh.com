/* 7josh.com home page: everything that moves, except the opening (intro.js) and the drawings in the cards (displays.js) */
(()=>{
const d=document.documentElement,$=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,DPR=Math.min(2,devicePixelRatio||1);
const isNeg=()=>d.classList.contains('neg'),fg=()=>isNeg()?'#000':'#fff';
const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
if(FINE)d.classList.add('fine');

/* grain */
{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),im=x.createImageData(160,160);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=Math.random()*255|0;im.data[i+3]=255}x.putImageData(im,0,0);document.querySelector('.grain').style.backgroundImage=`url(${c.toDataURL()})`}

$('year').textContent=new Date().getFullYear();

/* the WhatsApp number is stored backwards so bots skip it */
$$('a[data-n]').forEach(a=>{a.href='https://wa.me/'+[...a.dataset.n].reverse().join('')});

const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.k);toast.k=setTimeout(()=>t.classList.remove('show'),2200)};

/* split the hero name into letters */
const nameEl=$('name'),heroEl=$('top'),hcol=$('hcol'),big=$('ct-h');
nameEl.querySelectorAll('.ln').forEach((ln,li)=>{const t=ln.textContent;ln.textContent='';[...t].forEach((ch,i)=>{const s=document.createElement('span');s.className='c';s.textContent=ch;s.style.transitionDelay=(li*.12+i*.035)+'s';ln.append(s)})});
const letters=$$('#name .c');

/* fit the two big headings to the width of their column, whatever font they end up in.
   The name also has to fit between the bar on top and the line under it, on a phone held sideways */
const fitName=()=>{const w=hcol.clientWidth,cs=getComputedStyle(heroEl),tag=hcol.querySelector('.tag');
  nameEl.style.fontSize='400px';const wide=Math.max(...[...nameEl.children].map(l=>{const a=l.firstElementChild,b=l.lastElementChild;return b.offsetLeft+b.offsetWidth-a.offsetLeft}))/400;
  const room=heroEl.clientHeight-parseFloat(cs.paddingBottom)-tag.offsetHeight-parseFloat(getComputedStyle(tag).marginTop)-58;
  nameEl.style.fontSize=Math.min(w/wide*.995,heroEl.clientHeight*.42,room/1.76)+'px'};
const fitBig=()=>{const cs=getComputedStyle(big.parentElement),w=big.parentElement.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),r=document.createRange();
  big.style.fontSize='100px';const wide=Math.max(...[...big.querySelectorAll(':scope > .ln')].map(l=>{r.selectNodeContents(l);return r.getBoundingClientRect().width}));big.style.fontSize=(100*w/wide*.99)+'px'};
let spots=[];const measure=()=>{spots=letters.map(c=>({x:c.offsetLeft+c.offsetWidth/2,y:c.parentElement.offsetTop+c.offsetTop+c.offsetHeight*.55,h:c.offsetHeight}))};
let dirty=true;const fits=()=>{fitName();fitBig();measure();dirty=true};
fits();if(document.fonts){document.fonts.ready.then(fits);document.fonts.addEventListener('loadingdone',fits)}
/* a phone's address bar sliding away is a resize too, but nothing here depends on that height */
{let w=innerWidth,h=heroEl.clientHeight,k=0;addEventListener('resize',()=>{dirty=true;if(innerWidth===w&&heroEl.clientHeight===h)return;w=innerWidth;h=heroEl.clientHeight;clearTimeout(k);k=setTimeout(fits,150)})}

/* contact heading: a second, lit copy that shows around the pointer */
{const lit=document.createElement('span');lit.className='lit';lit.setAttribute('aria-hidden','true');lit.innerHTML=big.innerHTML;big.querySelectorAll(':scope > .ln').forEach(l=>l.classList.add('dim'));big.append(lit);
 let r=0,tr=0,mx=0,my=0,raf=0;const put=()=>{lit.style.setProperty('--r',r.toFixed(1)+'px');lit.style.setProperty('--mx',mx.toFixed(1)+'px');lit.style.setProperty('--my',my.toFixed(1)+'px')};
 const tick=()=>{r+=(tr-r)*.12;put();raf=Math.abs(tr-r)>.5?requestAnimationFrame(tick):0},go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 if(FINE){big.addEventListener('pointermove',e=>{const b=big.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;tr=Math.max(140,b.height*.55);go()});big.addEventListener('pointerleave',()=>{tr=0;go()})}
 /* touch: a slow sweep across while it's on screen. Without motion, all of it is lit */
 else if(!RM){let on=false,t0=0,w=0,h=0;const sweep=()=>{if(!on)return;const p=((performance.now()-t0)/3200)%1;mx=w*(p*1.4-.2);my=h*(.3+.4*Math.sin(p*6.283));r=h*.6;put();requestAnimationFrame(sweep)};
   new IntersectionObserver(es=>{const was=on;on=es[es.length-1].isIntersecting;if(on&&!was){t0=performance.now();w=big.clientWidth;h=big.clientHeight;sweep()}}).observe(big)}
 else{r=9999;put()}}

/* about: split the sentence into words that light up as you read */
const readEl=$('read');
{const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(w);return}const s=document.createElement('span');s.className='w';s.textContent=w;f.append(s)});c.replaceWith(f)}else if(c.nodeType===1)walk(c)})};walk(readEl)}
const words=$$('#read .w');

/* stats: odometer digits */
const buildOdo=b=>{const n=b.dataset.n,sup=b.querySelector('sup');b.textContent='';[...n].forEach(ch=>{const od=document.createElement('span');od.className='od';const col=document.createElement('span');let s='';for(let k=0;k<30;k++)s+=`<i>${k%10}</i>`;col.innerHTML=s;col.dataset.t=20+ +ch;od.append(col);b.append(od)});if(sup)b.append(sup);b.setAttribute('aria-label',n+(sup?'+':''));b.classList.toggle('long',n.length>3)};
const roll=b=>b.querySelectorAll('.od>span').forEach((c,i)=>{c.style.transitionDelay=(i*.12)+'s';c.style.transform=`translateY(${-c.dataset.t*.9}em)`});
const odo=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;odo.unobserve(e.target);e.target.dataset.rolled=1;roll(e.target)}),{threshold:.5});
$$('.num b').forEach(b=>{buildOdo(b);if(RM)roll(b);else odo.observe(b)});
/* users: GoatCounter visitors on my sites (+359 from before tracking) + signed-up users + Monyx users + YouTube subscribers, same as joshkoppanalil.com.
   It only ever grows, so a smaller answer means one of the two didn't get through, and the number already there stays */
{const b=$('reach'),SB='https://nvfxdzxdlizznrknmunl.supabase.co',H={apikey:'sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC'},MONYX=40,YT=1483;
 const site=fetch('https://joshkopp.goatcounter.com/counter/TOTAL.json').then(r=>r.json()).then(j=>(parseInt(String(j.count).replace(/\D/g,''),10)||0)+359);
 const accts=fetch(SB+'/rest/v1/rpc/reach_count',{method:'POST',headers:{...H,'Content-Type':'application/json'},body:'{}'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>Object.values(j).reduce((t,v)=>t+(+v||0),0))
  .catch(()=>fetch(SB+'/rest/v1/profiles?select=id',{method:'HEAD',headers:{...H,Prefer:'count=exact'}}).then(r=>{const m=/\/(\d+)$/.exec(r.headers.get('content-range')||'');if(!m)throw 0;return +m[1]+MONYX}));
 Promise.allSettled([site,accts]).then(rs=>{const n=rs.reduce((t,r)=>t+(r.status==='fulfilled'?r.value:0),YT);if(n<=+b.dataset.n)return;b.dataset.n=String(n);buildOdo(b);if(b.dataset.rolled||RM)requestAnimationFrame(()=>requestAnimationFrame(()=>roll(b)))})}

/* halftone field behind the hero */
const field=(()=>{const cv=$('field'),x=cv.getContext('2d');let w=0,h=0,gap=22,mx=-999,my=-999,on=true,col=fg(),raf=0,fading=0,ready=!d.classList.contains('intro');
  const size=()=>{const W=cv.clientWidth,H=cv.clientHeight;if(W===w&&H===h)return;w=W;h=H;cv.width=w*DPR;cv.height=h*DPR;gap=w<700?26:22;if(RM)draw(0)};
  const draw=T=>{x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,w,h);x.fillStyle=col;
    for(let yy=gap/2;yy<h;yy+=gap)for(let xx=gap/2;xx<w;xx+=gap){const dx=xx-mx,dy=yy-my,dd=Math.sqrt(dx*dx+dy*dy);
      let r=.55+.9*(.5+.5*Math.sin(xx*.012+yy*.018-T*3))*(.5+.5*Math.sin(yy*.01-T*2+xx*.004))*(yy/h);
      if(dd<180)r+=(1-dd/180)*5.5;if(r<.35)continue;x.globalAlpha=Math.min(.55,.18+r*.07);x.beginPath();x.arc(xx,yy,r,0,6.283);x.fill()}
    x.globalAlpha=1};
  const f=t=>{raf=0;if(!on||!ready)return;if(fading)col=getComputedStyle(d).getPropertyValue('--fg').trim()||fg();draw(t*.0006);raf=requestAnimationFrame(f)};
  const run=()=>{if(!RM&&!raf)raf=requestAnimationFrame(f)};
  size();addEventListener('resize',size);
  if(!RM){heroEl.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top},{passive:true});heroEl.addEventListener('pointerleave',()=>{mx=my=-999});
    new IntersectionObserver(es=>{on=es[es.length-1].isIntersecting;if(on)run()}).observe(cv)}
  return{wake:()=>{ready=true;run()},fade:()=>{if(RM){col=fg();draw(0);return}clearTimeout(fading);fading=setTimeout(()=>{fading=0;col=fg()},1000)}}})();

/* dark and light. The pages under /how/ read the same key */
const paint=()=>{$('negb').setAttribute('aria-pressed',isNeg());document.querySelector('meta[name=theme-color]').content=isNeg()?'#ffffff':'#000000';document.querySelector('meta[name=color-scheme]').content=isNeg()?'light':'dark'};
const setNeg=on=>{d.classList.toggle('neg',on);paint();try{localStorage.setItem('j7-neg',on?'1':'0')}catch(_){}field.fade()};
paint();$('negb').addEventListener('click',()=>setNeg(!isNeg()));
/* back from a page where it was switched */
addEventListener('pageshow',e=>{if(!e.persisted)return;let on=isNeg();try{on=localStorage.getItem('j7-neg')==='1'}catch(_){}if(on!==isNeg())setNeg(on)});

/* logo: spins when clicked. The 7 and its dot are in two layers, so both get it */
{const tops=$$('.top');let k=0;document.querySelector('.brand').addEventListener('click',()=>{clearTimeout(k);tops.forEach(t=>{t.classList.remove('spin');void t.offsetWidth;t.classList.add('spin')});k=setTimeout(()=>tops.forEach(t=>t.classList.remove('spin')),900)})}

/* konami: strobes the negative a few times */
{const K=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let k=0;addEventListener('keydown',e=>{k=e.key===K[k]?k+1:(e.key===K[0]?1:0);if(k===K.length){k=0;if(RM){setNeg(!isNeg());toast('1-bit mode unlocked');return}let n=0;const s=setInterval(()=>{d.classList.toggle('neg');if(++n>=7){clearInterval(s);setNeg(isNeg());toast('1-bit mode unlocked')}},110)}})}

/* cursor */
if(FINE){const c=document.querySelector('.cur'),ci=c.firstElementChild,vf=c.querySelector('.vf');let mx=-100,my=-100,cx=-100,cy=-100,raf=0;const ease=RM?1:.22;
  const step=()=>{cx+=(mx-cx)*ease;cy+=(my-cy)*ease;const far=Math.abs(mx-cx)+Math.abs(my-cy)>.1;ci.style.translate=vf.style.translate=`${cx}px ${cy}px`;raf=far?requestAnimationFrame(step):0};
  addEventListener('pointermove',e=>{if(cx===-100){cx=e.clientX;cy=e.clientY}mx=e.clientX;my=e.clientY;if(!raf)raf=requestAnimationFrame(step)},{passive:true});
  addEventListener('pointerdown',()=>c.classList.add('down'));addEventListener('pointerup',()=>c.classList.remove('down'));
  document.addEventListener('pointerover',e=>{const t=e.target.closest('a,button');c.classList.toggle('on',!!t&&t.dataset.cur!=='big');c.classList.toggle('big',!!t&&t.dataset.cur==='big');c.classList.toggle('vfon',!t&&!!e.target.closest('#about'))})}

/* cards: how tall each one is, so CSS can let a tall one scroll through before it sticks */
const stack=$('stack'),cards=[...stack.children],tall=cards.map(()=>0);
{const ro=new ResizeObserver(()=>{cards.forEach((c,i)=>{const h=c.offsetHeight;if(h!==tall[i]){tall[i]=h;c.style.setProperty('--h',h+'px')}});dirty=true});cards.forEach(c=>ro.observe(c));ro.observe(document.body)}
/* tabbing into a card that's under the others brings it to the front */
cards.forEach((c,i)=>c.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;const gap=parseFloat(getComputedStyle(stack).rowGap)||0;let y=stack.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(c).top);for(let k=0;k<i;k++)y+=tall[k]+gap;scrollTo(0,y)}));

/* hero name: liquid. Each letter is a jelly spring the pointer drags through,
   and a ripple swells with how fast you move (not on touch, where the filter would cost the scroll its frames) */
const liqT=$('liqT'),liqD=$('liqD'),liq={x:-9999,y:-9999,px:null,py:null,vx:0,vy:0,on:false,amp:0,t:0};
const jelly=letters.map(()=>({x:0,y:0,sk:0,sx:1,sy:1,vx:0,vy:0,vsk:0,vsx:0,vsy:0,css:''}));
heroEl.addEventListener('pointermove',e=>{if(liq.px!==null){liq.vx+=((e.clientX-liq.px)-liq.vx)*.5;liq.vy+=((e.clientY-liq.py)-liq.vy)*.5}liq.px=liq.x=e.clientX;liq.py=liq.y=e.clientY;liq.on=true},{passive:true});
heroEl.addEventListener('pointerleave',()=>{liq.on=false;liq.px=liq.py=null});
const melt=p=>{const hb=liq.on&&hcol.getBoundingClientRect(),sp=Math.hypot(liq.vx,liq.vy);
  letters.forEach((c,i)=>{const o=spots[i],s=jelly[i],st=1+p*(.35+((i*7)%5)*.18);let k=0;
    if(liq.on){const dx=liq.x-(hb.left+o.x),dy=liq.y-(hb.top+o.y),R=o.h*.95;k=Math.exp(-(dx*dx+dy*dy)/(R*R))}
    const lim=o.h*.32,tx=clamp(liq.vx*k*1.6,lim),ty=clamp(liq.vy*k*1.2,lim*.6),tsk=clamp(-liq.vx*k*.9,22),tsx=1+k*.1+Math.min(.18,sp*k*.006),tsy=1-k*.05;
    s.vx=(s.vx+(tx-s.x)*.13)*.8;s.x+=s.vx;s.vy=(s.vy+(ty-s.y)*.13)*.8;s.y+=s.vy;
    s.vsk=(s.vsk+(tsk-s.sk)*.12)*.8;s.sk+=s.vsk;s.vsx=(s.vsx+(tsx-s.sx)*.16)*.78;s.sx+=s.vsx;s.vsy=(s.vsy+(tsy-s.sy)*.16)*.78;s.sy+=s.vsy;
    const css=`translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px) skewX(${s.sk.toFixed(2)}deg) scale(${s.sx.toFixed(4)},${(s.sy*st).toFixed(4)})`;
    if(css!==s.css)c.style.transform=s.css=css});
  liq.vx*=.86;liq.vy*=.86;if(!FINE)return;
  const ta=liq.on?Math.min(34,sp*2.2):0;liq.amp+=(ta-liq.amp)*(ta>liq.amp?.25:.07);liq.t+=.016;
  if(liq.amp>.4){nameEl.classList.add('liq');liqD.setAttribute('scale',liq.amp.toFixed(1));liqT.setAttribute('baseFrequency',`${(.0045+.0015*Math.sin(liq.t*1.7)).toFixed(4)} ${(.012+.004*Math.cos(liq.t*1.3)).toFixed(4)}`)}
  else if(nameEl.classList.contains('liq')){nameEl.classList.remove('liq');liqD.setAttribute('scale','0')}};

/* one loop for everything that follows the page. It reads first and writes after, and only works when something moved */
const rail=$('rail'),railB=rail.querySelector('b');let lastY=-1,lit=-1;const shade=cards.map(()=>-1);
const follow=(y,vh)=>{
  const rb=readEl.getBoundingClientRect(),tops=RM?null:cards.map(c=>c.getBoundingClientRect().top),full=d.scrollHeight,rh=railB.clientHeight;
  // about: words light in reading order
  const n=Math.round(Math.min(1,Math.max(0,(vh*.92-rb.top)/(rb.height*.8+vh*.22)))*words.length);
  if(n!==lit){lit=n;words.forEach((w,i)=>w.classList.toggle('on',i<n))}
  // cards: the one underneath shrinks and darkens as the next one stacks on it
  if(tops)cards.forEach((c,i)=>{if(i===cards.length-1)return;const q=Math.min(1,Math.max(0,1-(tops[i+1]-tops[i])/(tall[i]||1)));if(Math.abs(q-shade[i])<.0005)return;shade[i]=q;c.style.transform=`scale(${1-q*.06})`;c.style.setProperty('--sh',(q*.5).toFixed(3))});
  // rail
  const th=Math.max(14,Math.min(1,vh/full)*rh);rail.style.setProperty('--th',th+'px');rail.style.setProperty('--ty',((rh-th)*Math.min(1,Math.max(0,y/Math.max(1,full-vh))))+'px');rail.classList.toggle('at-top',y<40)};
const loop=()=>{const y=scrollY,vh=innerHeight,moved=y!==lastY||dirty;
  if(moved)follow(y,vh);
  // hero: the name lifts and stretches as you leave it
  if(!RM&&y<vh*1.1){const p=Math.min(1,Math.max(0,y/vh));if(moved)hcol.style.transform=`translate3d(0,${-p*vh*.22}px,0)`;if(d.classList.contains('go'))melt(p)}
  lastY=y;dirty=false;requestAnimationFrame(loop)};
requestAnimationFrame(loop);

/* once the name has risen in, its letters follow the scroll directly */
const settle=()=>setTimeout(()=>{letters.forEach(c=>{c.style.transition='none'});nameEl.classList.add('settled')},1700);

/* the drawings in the cards. Without them the cards still say everything they need to */
const draw=()=>{import('/home/displays.js?v=1').then(m=>m.start({still:RM})).catch(e=>console.warn('displays:',e))};

/* ---------- the opening ----------
   intro.js draws it and says when the page shows through, when the name rises and when it's over.
   Whatever goes wrong in there, all three happen */
if(!d.classList.contains('intro')){settle();draw()}
else{window.__intro=1;const st={};const once=(k,f)=>()=>{if(!st[k]){st[k]=1;f()}};
  const peek=once('peek',field.wake),go=once('go',()=>{d.classList.add('go');settle()}),done=once('done',()=>{peek();go();d.classList.remove('intro');dirty=true;draw()});
  let quick=false;try{quick=sessionStorage.getItem('j7-intro')==='1';sessionStorage.setItem('j7-intro','1')}catch(_){}
  // a tab opened in the background doesn't draw, so its seven seconds start when you look at it
  const late=()=>setTimeout(()=>{if(d.ownerDocument.hidden)document.addEventListener('visibilitychange',late,{once:true});else done()},7000);
  late();const box=$('intro');
  try{window.intro7({box,canvas:$('ixc'),backdrop:box.querySelector('.ib'),quick,onPeek:peek,onGo:go,onDone:done})}catch(e){console.warn('intro:',e);done()}}
})();
