// The nastiest red I can think of. It knows exactly where A and B are and how they move (a real one wouldn't), works out for every door on the ring
// whether either could still get there, and goes for the one they'd be latest to. No door open? Then it flies whatever will open one soonest.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
const P=(process.env.P||'/home/claude/7josh.com/pincerv2/');
if(!isMainThread){const E=await import(P+'engine.js'),B=await import(P+'brain.js'),G=await import(P+'guard.js'),D=await import(P+'drone.js');const {PAD,sub,add,unit,len,dot,dist,clamp}={...E,add:(a,b,k=1)=>a.map((x,i)=>x+b[i]*k)};const base={...B.TUNE},set={...G.SET};
 const AR=[];for(const e of [-0.25,0.15,0.6])for(let k=0;k<10;k++){const a=k*Math.PI/5+(e>0.3?0.3:0),c=Math.cos(e);AR.push([Math.cos(a)*c,Math.sin(a)*c,Math.sin(e)]);}
 parentPort.on('message',({k,tune,o,mode})=>{Object.assign(B.TUNE,base,tune);Object.assign(G.SET,set,tune.SET||{});const M={need:0.45,ahead:0.4,late:0,noise:0.06,...mode};const r=E.mulberry32(k*131+7);
  const s=new E.Sim({seed:k*97+5,...o}),red=s.balls.find(b=>b.kind==='red'),q0=(r()-.5)*Math.PI*1.2,far=150,p=[PAD[0]+far*Math.cos(q0),PAD[1]+far*Math.sin(q0),6+50*r()],yaw=Math.PI+q0;s.fly(red,p,yaw);red.from=E.toPad(p);for(let i=0;i<3;i++)red.v[i]=[Math.cos(yaw),Math.sin(yaw),0][i]*45;
  s.balls.slice(0,2).forEach((b,i)=>{const a=q0+(i?-.35:.35),pp=[PAD[0]+22*Math.cos(a),PAD[1]+22*Math.sin(a),8];b.drone.p=pp;b.p=b.drone.p;b.brain.nav.p=pp.map((x,j)=>x+(b.drift[j]+s.shared[j]));b.dir=E.unit(E.sub(p,pp));b.fov=b.brain.fov=30;b.brain.look=b.dir.slice();b.brain.lookAt=0.4;});
  const g=new G.Guard(s.set,45),hist=[];s.stick={go:[Math.cos(yaw),Math.sin(yaw),0],speed:1};let aim=null,next=0,passes=0,goAt=-9,last=[0,0,0],t0=performance.now();
  const bodyOf=(b,p=b.p,v=b.v)=>{const R=b.drone.R,w=b.drone.w;const ww=[R[0]*w[0]+R[1]*w[1]+R[2]*w[2],R[3]*w[0]+R[4]*w[1]+R[5]*w[2],R[6]*w[0]+R[7]*w[1]+R[8]*w[2]];return [...p,...v,R[2],R[5],R[8],...ww,b.drone.thrust/0.7||9.8];};
  // chance of getting in through the best door if red goes for it from (rp, rv, ra), with A and B in bodies H, both answering as well as they can
  const best=(rp,rv,ra,H)=>{if(!g.ways({p:rp,v:rv,a:ra},red.set,55,0))return {x:0,m:-1};const n=g.n,mn=[new Float64Array(n).fill(1),new Float64Array(n).fill(1)];for(let h=0;h<2;h++){const nc=g.cover(h,H[h],null);for(let c=0;c<nc;c++)for(let m=0;m<n;m++){const x=g.P[h][c*64+m];if(x<mn[h][m])mn[h][m]=x;}}let bx=-1,bm=-1;for(let m=0;m<n;m++){const x=mn[0][m]*mn[1][m];if(x>bx){bx=x;bm=m;}}return {x:bx,m:bm,door:g.door(bm)};};
  while(!s.over.length&&s.t<35){
   if(s.t>=next&&red.kind==='red'){next=s.t+0.08;const H=s.balls.slice(0,2).map(b=>bodyOf(b)),a=red.v.map((x,i)=>(x-last[i])/0.08);if(E.toPad(red.p)<75){const now=best(red.p,red.v,a.map(x=>clamp(x,-90,90)),H);
     if(now.x>M.need){aim=now.door;goAt=s.t;}else if(s.t-goAt>0.25)aim=null;
     if(aim){s.stick={go:unit(sub(aim,red.p)),speed:1};}
     else{ // nothing open: which way opens something?
      let bj=-1e9,bd=null;const T=M.ahead;for(const d of AR){for(const sp of [1,0.35]){const w=d.map(x=>x*55*sp),dv=sub(w,red.v),m=len(dv),A=65,f=Math.min(1,A*T/(m||1)),v2=add(red.v,dv,f),p2=add(add(red.p,red.v,T),dv,0.5*f*T);if(p2[2]<1.5)continue;const D2=E.toPad(p2);const c=[PAD[0],PAD[1],2],u=unit(sub(p2,c)),lat=unit([u[1],-u[0],0]);
        const H2=H.map((b,i)=>{const slot=add(add(c,u,10),lat,(i?-1:1)*4),e=sub(slot,b.slice(0,3)),want=e.map(x=>clamp(x*4,-45,45)),dv=sub(want,b.slice(3,6)),mm=len(dv),ff=Math.min(1,60*Math.max(0,T-0.15)/(mm||1)),nv=add(b.slice(3,6),dv,ff),np=add(add(b.slice(0,3),b.slice(3,6),T),dv,0.5*ff*(T-0.1));return [...np,...nv,...b.slice(6)];});
        const near=Math.min(...H2.map(b=>dist(p2,b))),x=best(p2,v2,[0,0,0],H2).x;const J=x-(near<9?(9-near)*0.25:0)-(D2>45?(D2-45)*0.01:0)-(D2<11?0.3:0)+M.noise*r();if(J>bj){bj=J;bd=[d,sp];}}}
      if(bd)s.stick={go:bd[0],speed:bd[1]};}
    }else{const g0=unit(sub([PAD[0],PAD[1],8],red.p));s.stick={go:g0,speed:1};} last=red.v.slice();}
   s.step();}
  const x=s.over[0]||{how:'flat',s:35,nearest:0};parentPort.postMessage({k,how:x.how,s:x.s,nearest:x.nearest});});
}else{process.stdout.on('error',()=>{});const cfgs=process.argv[2].split('@@').map(x=>JSON.parse(x)),n=+process.argv[3]||200,from=+process.argv[4]||50000,W=[0,1].map(()=>new Worker(new URL(import.meta.url)));W.forEach(w=>w.on('error',e=>{console.log(e);process.exit(1);}));const run=(js)=>new Promise(ok=>{const out=[];let i=0,d=0;const nx=(w)=>{if(i>=js.length)return;w.once('message',m=>{out.push(m);if(++d===js.length)ok(out);else nx(w);});w.postMessage(js[i++]);};W.forEach(nx);});
 for(const c of cfgs){const {o,mode,...tune}=c,t0=Date.now(),R=await run(Array.from({length:n},(_,i)=>({k:from+i,tune,o:o||{},mode:mode||{}}))),h=R.filter(r=>r.how==='home').length/n,f=R.filter(r=>r.how==='flat').length/n;console.log(`NEMESIS ${(100*h).toFixed(1)}±${(100*Math.sqrt(Math.max(h*(1-h),.25/n)/n)).toFixed(1)}% in  ${(100*f).toFixed(0)}% flat  ${(R.reduce((a,r)=>a+r.s,0)/n).toFixed(1)} s  (${((Date.now()-t0)/1000).toFixed(0)} s)  ${JSON.stringify(c)}`);}process.exit();}
