// A gauntlet of nasty single reds against A and B. Every kind starts 150 m out like in kick.mjs.
// node gaunt.mjs '{"tune":{},"o":{}}' n first kinds   (P=path to the version)
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
const P=process.env.P||'/home/claude/7josh.com/pincerv2/';
export const KINDS=['wild','feint','orbit','dive','stopgo','seer','seer2'];
if(!isMainThread){const E=await import(P+'engine.js'),B=await import(P+'brain.js'),RD=await import(P+'red.js'),{SKILL}=await import(P+'skill.js'),G=await import(P+'guard.js');const base={...B.TUNE},set={...G.SET};
 const {PAD,sub,unit,len,dot,dist,clamp}=E,add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 const DOORS=G.DOORS.map(d=>[PAD[0]+d[0]*7,PAD[1]+d[1]*7,Math.max(.6,PAD[2]+d[2]*7)]);
 const DIR=[];for(const e of [-0.35,0,0.35,0.9])for(let k=0;k<10;k++){const a=k*Math.PI/5+(e>0?0.31:0),c=Math.cos(e);DIR.push([Math.cos(a)*c,Math.sin(a)*c,Math.sin(e)]);}
 // how much later than red would the better placed of the two be at red's best door? Above zero: it gets in. H: [{p,v}], lag: s before they answer
 const gapFor=(rp,rv,H,Ar,lag)=>{let bx=-99,bd=null;const sp=len(rv);for(const D of DOORS){const e=sub(D,rp),d=len(e);if(d<0.1)return{x:9,door:D};const n=unit(e),out=unit(sub(D,[PAD[0],PAD[1],0]));
   // time for red: turn its velocity toward the door, then flat out at 55
   const dv=Math.sqrt(Math.max(0,55*55+sp*sp-2*55*dot(rv,n))),T=dv/(2*Ar)+Math.max(0,d-0)/55+0.04;let w=99;
   for(const h of H){for(const back of [0,0.12]){const t=Math.max(0.02,T-back),X=add(D,n,-back*50),x=X[0]-h.p[0]-h.v[0]*t,y=X[1]-h.p[1]-h.v[1]*t,z=X[2]-h.p[2]-h.v[2]*t,s=Math.max(0,t-lag),need=Math.sqrt(x*x+y*y+z*z)-3-36*s*s;if(need<w)w=need;}}
   if(w>bx){bx=w;bd=D;}}return{x:bx,door:bd};};
 parentPort.on('message',({k,kind,tune,o,tag})=>{const {SET,...t}=tune||{};Object.assign(B.TUNE,base,t);Object.assign(G.SET,set,{tag:tag||3},SET||{});E.ENV.tag=tag||3;const r=E.mulberry32(k*7919+13+kind.length*101),solo=o&&o.solo;
  const skill=RD.tame(SKILL.w.map((x,i)=>x+RD.STEP[i]*2.5*E.gauss(r)));const s=new E.Sim({seed:k*97+5,skill,...o}),red=s.balls.find(b=>b.kind==='red'),q0=(r()-.5)*Math.PI*1.2,far=150,p=[PAD[0]+far*Math.cos(q0),PAD[1]+far*Math.sin(q0),6+50*r()],yaw=Math.PI+q0;s.fly(red,p,yaw);red.h=[Math.cos(yaw),Math.sin(yaw),0];red.from=E.toPad(p);for(let i=0;i<3;i++)red.v[i]=red.h[i]*45;
  s.balls.slice(0,2).forEach((b,i)=>{const a=q0+(i?-.35:.35),pp=(solo&&i)?[-3000,130,8]:[PAD[0]+22*Math.cos(a),PAD[1]+22*Math.sin(a),8];b.drone.p=pp;b.p=b.drone.p;b.brain.nav.p=pp.map((x,j)=>x+(b.drift[j]+s.shared[j]));b.dir=E.unit(E.sub(p,pp));b.fov=b.brain.fov=30;b.brain.look=b.dir.slice();b.brain.lookAt=0.4;});
  const C=[PAD[0],PAD[1],1.5],H=()=>s.balls.slice(0,solo?1:2).map(b=>({p:b.p.slice(),v:b.v.slice()})),pol=()=>{const e=sub(red.p,C);return{r:len(e),a:Math.atan2(e[1],e[0]),z:e[2]};},at=(r,a,el)=>[C[0]+r*Math.cos(a)*Math.cos(el),C[1]+r*Math.sin(a)*Math.cos(el),Math.max(2.5,C[2]+r*Math.sin(el))];
  let next=0,goal=null,n=0,until=0,speed=1,phase=0,left=1+Math.floor(r()*4),side=r()<.5?1:-1,ring=11+16*r(),el=r()*0.9,dash=false,tDash=0;const tEnd=20;
  const stick=(to,sp=1)=>{s.stick={go:unit(sub(to,red.p)),speed:sp};};
  while(!s.over.length&&s.t<tEnd){
   if(kind!=='wild'&&s.t>=next&&red.kind==='red'){next=s.t+(kind.startsWith('seer')?0.05:0.05);const L=pol();
    if(L.r>70&&kind!=='dive')stick(at(20,L.a+side*0.3,el*0.5));
    else if(kind==='feint'){ // fly at a few random points around the spot, then go for it
      if(s.t>until||(goal&&dist(red.p,goal)<4)){if(left-->0){const a=L.a+(r()-.5)*2.6;goal=at(9+16*r(),a,r()*1.1);until=s.t+0.25+0.7*r();speed=r()<.2?.4:1;}else{goal=add(C,[2*(r()-.5),2*(r()-.5),0]);until=s.t+1.6;speed=1;left=1+Math.floor(r()*4);}}stick(goal,speed);}
    else if(kind==='orbit'){ // round and round, then turn in when the angle's best
      if(!dash&&s.t>until+2.5+4*r()*0)dash=r()<0.12;if(dash){stick(C);if(!tDash)tDash=s.t;if(s.t-tDash>1.5){dash=false;tDash=0;until=s.t;side=r()<.5?1:-1;ring=11+16*r();}}else stick(at(ring,L.a+side*0.55,el*0.8));if(!until)until=s.t;}
    else if(kind==='dive'){const h=Math.hypot(red.p[0]-C[0],red.p[1]-C[1]);if(phase===0){const top=[C[0]+8*Math.cos(L.a),C[1]+8*Math.sin(L.a),45+60*el];stick(top);if(h<14+20*r())phase=1;}else stick(add(C,[side*3*Math.sin(s.t*5),3*Math.cos(s.t*4),0]));}
    else if(kind==='stopgo'){ // hang about just out of reach, then dash with a kink in it
      if(phase===0){stick(at(24+ring*0.6,L.a+side*0.12,0.15+el*0.4),L.r<34+ring*0.6?0.25:0.8);if(L.r<34+ring*0.6&&s.t>until){if(until){phase=1;tDash=s.t;goal=at(8,L.a+side*(0.5+1.2*r()),r()*0.9);}until=s.t+0.4+1.4*r();}}else{if(s.t-tDash<0.25+0.3*ring/27)stick(goal);else stick(C);if(s.t-tDash>2){phase=0;until=0;side=-side;}}}
    else{ // it knows where they are and tries out where to go, two moves deep
      const h=H(),Ar=62,now=gapFor(red.p,red.v,h,Ar,kind==='seer'?0.3:0.24),J=(x)=>x;let best=-1e9,bd=null;
      if(now.x>(kind==='seer'?0.6:0.2)&&L.r<60){stick(now.door);goal=now.door;until=s.t+0.15;}
      else if(goal&&s.t<until)stick(goal);
      else{goal=null;for(const d of DIR)for(const sp of [1,0.3]){for(const T of (kind==='seer'?[0.3]:[0.2,0.45])){const w=d.map(x=>x*55*sp),dv=sub(w,red.v),m=len(dv),f=Math.min(1,Ar*T/(m||1)),v2=add(red.v,dv,f),p2=add(add(red.p,red.v,T),dv,0.5*f*T);if(p2[2]<1.5)continue;const e2=sub(p2,C),R2=len(e2),u=unit(e2),lat=unit([u[1],-u[0],0]);
        const h2=h.map((b,i)=>{const slot=add(add(C,u,Math.min(10,R2*0.5)),lat,(i?-1:1)*(solo?0:3.5)),e=sub(slot,b.p),want=e.map(x=>clamp(x*4,-45,45)),dv=sub(want,b.v),mm=len(dv),ff=Math.min(1,60*Math.max(0,T-0.2)/(mm||1));return{p:add(add(b.p,b.v,T),dv,0.5*ff*Math.max(0,T-0.15)),v:add(b.v,dv,ff)};});
        const near=Math.min(...h2.map(b=>dist(p2,b.p))),x=gapFor(p2,v2,h2,Ar,0.26).x;const j=x-(near<9?(9-near)*0.6:0)-(R2>50?(R2-50)*0.05:0)-(R2<10?1:0)+0.5*r();if(j>best){best=j;bd=[d,sp];}}}
       if(bd)s.stick={go:bd[0],speed:bd[1]};}}
   }
   s.step();}
  const x=s.over[0]||{how:'flat',s:tEnd,nearest:0};parentPort.postMessage({k,kind,how:x.how,s:x.s,nearest:x.nearest,clash:s.clash});});
}else{process.stdout.on('error',()=>{});const cfgs=(process.argv[2]||'{}').split('@@').map(x=>JSON.parse(x)),n=+process.argv[3]||100,from=+process.argv[4]||60000,kinds=(process.argv[5]||KINDS.join(',')).split(','),W=[0,1].map(()=>new Worker(new URL(import.meta.url)));W.forEach(w=>w.on('error',e=>{console.log(e);process.exit(1);}));const run=(js)=>new Promise(ok=>{const out=[];let i=0,d=0;const nx=(w)=>{if(i>=js.length)return;w.once('message',m=>{out.push(m);if(++d===js.length)ok(out);else nx(w);});w.postMessage(js[i++]);};W.forEach(nx);});
 for(const c of cfgs){const t0=Date.now(),js=kinds.flatMap(kind=>Array.from({length:n},(_,i)=>({k:from+i,kind,tune:c.tune,o:c.o||{},tag:c.tag}))),R=await run(js);const line=kinds.map(kd=>{const L=R.filter(r=>r.kind===kd),h=L.filter(r=>r.how==='home').length;return `${kd} ${(100*h/L.length).toFixed(1)}%`;}).join('  '),h=R.filter(r=>r.how==='home').length/R.length;console.log(`ALL ${(100*h).toFixed(2)}±${(100*Math.sqrt(Math.max(h*(1-h),.25/R.length)/R.length)).toFixed(2)}% in | ${line} | caught ${(100*R.filter(r=>r.how==='caught').length/R.length).toFixed(0)}%, ${(R.reduce((a,r)=>a+r.s,0)/R.length).toFixed(1)} s, clashes ${R.reduce((a,r)=>a+r.clash,0)} (${((Date.now()-t0)/1000).toFixed(0)} s) ${JSON.stringify(c)}`);if(process.argv[6])console.log(R.filter(r=>r.how==='home').map(r=>r.kind+':'+r.k).join(' '));}process.exit();}
