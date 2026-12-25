// node bench.mjs '{"tune":{},"o":{}}' nRed nSkilled nEachPilot firstSeed
import {pool,HOME} from './pool.mjs';
const more=JSON.parse(process.argv[2]||'{}'),[nr,ns,np,from]=[process.argv[3]??200,process.argv[4]??0,process.argv[5]??0,process.argv[6]??1000].map(Number);
const {names}=await import(HOME+'learn/pilots.mjs');const jobs=[];const j=(kind,k)=>jobs.push({kind,k,...more});
for(let i=0;i<nr;i++)j('red',from+i);for(let i=0;i<ns;i++)j('skilled',from+i);for(const n of names)for(let i=0;i<np;i++)j(n,from+4000+i);
const t0=Date.now(),p=pool(2);const R=await p.run(jobs);p.end();
process.stdout.on('error',()=>{});const pc=(L,f)=>{const q=L.filter(f).length/L.length;return `${(100*q).toFixed(1)}±${(100*Math.sqrt(Math.max(q*(1-q),1/L.length/4)/L.length)).toFixed(1)}%`;};
const line=(n,L)=>L.length&&console.log(n.padEnd(24),'ESC',pc(L,r=>r.how==='home').padEnd(12),'flat',pc(L,r=>r.how==='flat').padEnd(12),'secs',(L.reduce((a,r)=>a+r.s,0)/L.length).toFixed(1),'n',L.length,'AB used',(L.reduce((a,r)=>a+r.used,0)/L.length).toFixed(2));
line('red',R.filter(r=>r.kind==='red'));line('skilled',R.filter(r=>r.kind==='skilled'));const PP=R.filter(r=>names.includes(r.kind));if(process.argv[7])for(const n of names)line('  '+n,PP.filter(r=>r.kind===n));line('people',PP);console.log(((Date.now()-t0)/1000).toFixed(0)+' s');
