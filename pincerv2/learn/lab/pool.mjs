// tiny worker pool. job: {kind:'red'|'skilled'|pilot name, k, o:{sim options}, tune:{}, w:[...], book, diag}
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
export const HOME=process.env.P||'/home/claude/7josh.com/pincerv2/';
export function pool(n=2,P=HOME){
  const W=Array.from({length:n},()=>new Worker(new URL(import.meta.url),{workerData:{P}}));
  const run=(jobs,each)=>new Promise((ok,no)=>{const out=new Array(jobs.length);let i=0,d=0;if(!jobs.length)ok(out);const next=(w)=>{if(i>=jobs.length)return;const j=i++;w.removeAllListeners('message');w.once('message',(m)=>{out[j]=m;d++;if(each)each(m,d);if(d===jobs.length)ok(out);else next(w);});w.postMessage(jobs[j]);};W.forEach((w)=>{w.removeAllListeners('error');w.on('error',no);next(w);});});
  return {run,end:()=>W.forEach((w)=>w.terminate())};
}
if(!isMainThread){
  const {P}=workerData;const E=await import(P+'engine.js'),B=await import(P+'brain.js'),PI=await import(P+'learn/pilots.mjs'),PE=await import(P+'people.js'),{worth}=await import(P+'red.js');let G=null;try{G=await import(P+'guard.js');}catch{}const base={...B.TUNE},set=G?{...G.SET}:null;
  parentPort.on('message',(j)=>{
    {const {SET,...t}=j.tune||{};Object.assign(B.TUNE,base,t);E.ENV.tag=j.tag||3;if(G)Object.assign(G.SET,set,{tag:j.tag||3},SET||{});}const o={...(j.o||{})};if(j.nav)Object.assign(E.SKY.nav,j.nav);if(j.w)o.skill=j.w;if(j.habits)o.habits=new E.Habits(j.habits);let over,sim,trace=[];
    const look=(s)=>{ if(!j.diag||s.tick%4)return; const r=s.balls.find((b)=>b.kind==='red');if(!r)return;const row={t:s.t,p:r.p.slice(),v:r.v.slice(),h:s.balls.slice(0,2).map((b)=>{const br=b.brain,tr=br.target,est=tr?br.peek(tr,s.t).p:null;return {p:b.p.slice(),v:b.v.slice(),nav:E.sub(br.nav.p,b.p),err:est?E.sub(est,r.p.map((x,i)=>x+br.nav.p[i]-b.p[i])):null,mode:br.mode,close:br.close>s.t-0.03,swarm:!!(tr&&br.swarms.has(tr.key)),sig:tr?br.sigma(tr,s.t):null,own:tr?s.t-tr.own:9};})};trace.push(row);if(trace.length>75)trace.shift();};
    if(j.kind==='red'||j.kind==='skilled'){sim=new E.Sim({seed:j.k*97+5,...(j.kind==='skilled'?{person:true}:{}),...o});while(!sim.over.length&&sim.t<70){sim.step();look(sim);}over=sim.over[0]||{how:'flat',s:70,from:380,nearest:380,by:-1};}
    else{const f=PI.flight(j.kind,j.k,j.book||PE.NOBODY(),o,look);over=f;sim=f.sim;}
    parentPort.postMessage({kind:j.kind,k:j.k,how:over.how,s:over.s??over.secs,by:over.by,nearest:over.nearest,J:worth(over.how,over.from||380,over.nearest,0),used:Math.max(sim.balls[0].drone.used,sim.balls[1].drone.used)/83000,trace:j.diag&&(j.diag==='all'||over.how==='home')?trace:null,took:sim.took.length?sim.balls.slice(0,2).map((b)=>E.toPad(b.p)):null});
  });
}
