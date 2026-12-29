/* The opening. The dot drops in, bounces once, then shoots off along the 7 from its tail and draws it:
   up the stem, off the corner, back along the bar, and it snaps into place as the dot of the j.
   A tile bursts out of the dot, spreads into a sheet, and the camera dives through the dot to the page.
   One canvas, and every frame is worked out from the time alone, so 60 Hz, 120 Hz and dropped frames all match. */
(() => {
const ICE='#a9c6d8', R=8.5, FLOOR=88.5, HOME=22;           // the dot, the line it lands on, and its resting x and y

/* when each thing happens, in seconds. the quick cut skips the bounce and tightens the rest */
const FULL={land:.4,hop:.47,land2:.75,launch:.87,corner:1.06,turn:1.095,far:1.28,snap:1.37,still:1.6,tile:2.1,sheet:2.36,dive:2.48,peek:2.56,go:2.88,end:3.2};
const QUICK={land:.22,hop:.22,land2:.22,launch:.32,corner:.46,turn:.485,far:.61,snap:.68,still:.86,tile:.98,sheet:1.14,dive:1.2,peek:1.28,go:1.46,end:1.72};

const clamp=v=>Math.min(1,Math.max(0,v)), seg=(t,a,b)=>clamp((t-a)/(b-a)), lerp=(a,b,k)=>a+(b-a)*k;
const out=p=>1-(1-p)**3, inOut=p=>p<.5?4*p*p*p:1-(2-2*p)**3/2, back=p=>1+2.6*(p-1)**3+1.6*(p-1)**2;

/* the curve and stem of the 7 as points from the tail to the corner, so the dot can ride them */
const RIDE=[];
for(let i=0,len=0;i<=41;i++){
  const p=i/40,q=1-p;
  const x=i>40?80:q*q*q*23+3*q*q*p*40+3*q*p*p*50.5+p*p*p*56.5, y=i>40?22:q*q*q*80+3*q*q*p*89+3*q*p*p*73.4+p*p*p*63;
  if(i)len+=Math.hypot(x-RIDE[i-1].x,y-RIDE[i-1].y);
  RIDE.push({x,y,len});
}
const STEM=RIDE[41].len;
const ride=s=>{let i=1;while(i<41&&RIDE[i].len<s)i++;const a=RIDE[i-1],b=RIDE[i],p=(s-a.len)/(b.len-a.len);
  return{x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p),a:Math.atan2(b.y-a.y,b.x-a.x)}};

window.intro7=({box,canvas,backdrop,quick,onPeek,onGo,onDone})=>{
  const calls=[onPeek,onGo,onDone];let called=0;
  const call=n=>{while(called<n){const f=calls[called++];try{f&&f()}catch(e){console.error(e)}}};
  const T=quick?QUICK:FULL;
  let c,W,H,D,stale=true,last,t=0;
  const resized=()=>{stale=true};
  const finish=()=>{removeEventListener('resize',resized);backdrop.style.opacity='0';root.style.background='';if(c){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height)}call(3)};

  /* the dot at time t: where it is, and its stretch k (over 1 long, under 1 squashed) along the angle a */
  const dotAt=(t,drop)=>{
    const floor=(k,h,x=HOME)=>({x,y:FLOOR-R*k-h,k,a:Math.PI/2});
    let p;
    if(t<T.land){p=t/T.land;return floor(1.2+.7*p,drop*(1-p*(.5+.5*p)))}
    if(t<T.hop){p=seg(t,T.land,T.hop);return floor(p<.35?lerp(1.1,.5,out(p/.35)):lerp(.5,1.26,seg(p,.35,1)),0)}
    if(t<T.land2){p=seg(t,T.hop,T.land2);return floor(.98+.28*(2*p-1)**2,25*4*p*(1-p))}
    if(t<T.launch){p=seg(t,T.land2,T.launch);return floor(p<.3?lerp(1.1,.58,out(p/.3)):lerp(.58,.48,seg(p,.3,1)),0,HOME-3*p*p)}
    if(t<T.corner){p=seg(t,T.launch,T.corner);return{...ride(STEM*p*(1.2-.2*p)),k:1.3}}
    if(t<T.turn){p=seg(t,T.corner,T.turn);return{x:80+1.6,y:HOME-.9,k:lerp(.55,.7,p),a:-Math.PI/6}}
    if(t<T.far){p=seg(t,T.turn,T.far);return{x:lerp(80,6,1-(1-p)**2),y:HOME,k:1.1+.4*(1-p),a:0}}
    if(t<T.snap){p=seg(t,T.far,T.snap);return{x:lerp(6,HOME,p*p*p),y:HOME,k:1.1+.3*p,a:0}}
    p=seg(t,T.snap,T.still);
    return{x:HOME,y:HOME,k:1-.42*(1-p)**2*Math.cos(p*9),a:0};
  };

  const draw=()=>{
    if(stale){stale=false;D=Math.min(devicePixelRatio||1,2);W=box.clientWidth||innerWidth;H=box.clientHeight||innerHeight;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
    c.fillStyle=c.strokeStyle=INK;
    const size=Math.min(340,Math.min(W,H)*.5)/100, cx=W/2, cy=H/2;
    const u=size*lerp(1.32,1,inOut(seg(t,T.tile-.05,T.tile+.13)));   // px per unit of the logo: it's bigger until the tile takes it
    const kick=(at,amp,len=.24)=>{const p=(t-at)/len;return p<0||p>1?0:amp*(1-p)**2*Math.cos(p*8)};

    /* camera: small knocks on the hits, a pull back as the sheet spreads, then the dive */
    const z=seg(t,T.dive,T.end), dive=z**1.75, far=1.08*Math.hypot(W,H)/2/(R*.9*u);
    const zoom=(1-.09*Math.sin(Math.PI*seg(t,T.sheet,T.dive+.16)))*far**dive*(1+kick(T.snap,.07));
    const px=lerp(cx+(HOME-1-50)*u,cx,inOut(clamp(z*1.5))), py=lerp(cy+(HOME-2-50)*u,cy,inOut(clamp(z*1.5)));
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
    c.translate(px,py+kick(T.land,2.4*u)+kick(T.land2,1.2*u));c.rotate(-.5*dive);c.scale(u*zoom,u*zoom);c.translate(-HOME,-HOME);
    // from here on, one unit is one unit of favicon.svg

    /* shock rings */
    const ring=(at,len,y,r,flat)=>{const p=seg(t,at,at+len);if(p<=0||p>=1)return;const e=1-(1-p)**2;
      c.save();c.translate(HOME,y);c.scale(1,flat);c.lineWidth=5*(1-p);c.beginPath();c.arc(0,0,lerp(R,r,e),0,7);c.stroke();c.restore()};
    ring(T.land,quick?.2:.3,FLOOR,50,.24);ring(T.snap,T.still-T.snap,HOME,46,1);

    /* once the sheet is full it goes underneath, with the 7 solid on it, so the page only shows through the dot */
    const full=t>=T.peek;
    if(full){c.save();c.setTransform(D,0,0,D,0,0);c.fillRect(0,0,W,H);c.restore();c.strokeStyle=PAPER}

    /* the 7: the dot pulls it out behind it, and it leans when it's hit */
    const d=dotAt(t,cy/u+FLOOR-52+8);
    if(t>T.launch){
      const lean=kick(T.corner,.05)+kick(T.snap,.075), barAt=t<T.turn?80:d.x>31&&t<T.far?d.x:36-kick(T.turn+.08,5,.2);
      c.save();c.transform(1,0,-lean,1,lean*86,0);
      c.lineWidth=12+kick(T.snap,2.5);
      const trace=end=>{c.beginPath();c.moveTo(23,80);c.bezierCurveTo(40,89,50.5,73.4,56.5,63);c.lineTo(80,22);if(end<80)c.lineTo(end,22);c.stroke()};
      if(t<T.corner){const p=seg(t,T.launch,T.corner);c.setLineDash([STEM*p*(1.2-.2*p),999])}
      if(t>T.snap&&t<T.still){   // a gap around the 7 where the ring passes behind it
        const w=c.lineWidth;c.lineWidth=w+7;c.globalCompositeOperation='destination-out';trace(barAt-3.5);c.lineWidth=w;c.globalCompositeOperation='source-over'}
      trace(barAt);c.setLineDash([]);c.restore();
    }

    /* the tile, spreading into the sheet. xor flips the 7 wherever it's covered */
    if(t>T.tile&&!full){
      const e=back(seg(t,T.tile,T.tile+.24)), s=inOut(seg(t,T.sheet,T.peek));
      const m=Math.max(W,H)/u*.75, x0=lerp(lerp(22,1,e),51-m,s), y0=lerp(lerp(22,2,e),52-m,s), x1=lerp(lerp(22,101,e),51+m,s), y1=lerp(lerp(22,102,e),52+m,s);
      const w=x1-x0,h=y1-y0,r=Math.min(w,h)*lerp(.5,.22,clamp(e));
      c.globalCompositeOperation='xor';
      c.beginPath();c.moveTo(x0+r,y0);c.arcTo(x1,y0,x1,y1,r);c.arcTo(x1,y1,x0,y1,r);c.arcTo(x0,y1,x0,y0,r);c.arcTo(x0,y0,x1,y0,r);c.fill();
      c.globalCompositeOperation='source-over';
    }

    /* the dot, and the hole that opens in it */
    const blob=(r,k)=>{c.beginPath();c.ellipse(d.x,d.y,r*k,r*k**(k>1?-.45:-.7),d.a,0,7);c.fill()};
    c.fillStyle=ICE;blob(R,d.k);
    const hole=out(seg(t,T.peek,T.peek+.26));
    if(hole>0){c.globalCompositeOperation='destination-out';blob(R*.9*hole,1);c.globalCompositeOperation='source-over'}
    backdrop.style.opacity=full?'0':'1';   // the sheet covers everything by now
    root.style.background=t<T.dive?PAPER:INK;   // only seen beside the page, in the space kept for a scrollbar
  };

  const root=document.documentElement, light=root.classList.contains('neg'), INK=light?'#000':'#fff', PAPER=light?'#fff':'#000';
  const frame=now=>{
    /* a gap over a tenth of a second (a hidden tab, a long stall) pauses it instead of skipping ahead */
    t+=Math.min(now-(last??now),100)/1000;last=now;
    try{
      if(t>=T.end)return finish();
      draw();
      if(t>=T.go)call(2);else if(t>=T.peek)call(1);
      requestAnimationFrame(frame);
    }catch(e){console.error(e);finish()}
  };
  try{
    c=canvas.getContext('2d');backdrop.style.background=PAPER;
    addEventListener('resize',resized);requestAnimationFrame(frame);
  }catch(e){console.error(e);finish()}
};
})();
