// fingerprint of a few flights, to see whether a change left the single-red game exactly as it was
const P=process.env.P||'/home/claude/7josh.com/pincerv2/';const E=await import(P+'engine.js');let h=0;const o=JSON.parse(process.argv[2]||'{}');
for(let k=0;k<(+process.argv[3]||8);k++){const s=new E.Sim({seed:k*97+5,...o});while(!s.over.length&&s.t<25)s.step();for(const b of s.balls.slice(0,3))for(const x of b.p)h=(Math.imul(h^Math.round(x*1e6),2654435761)+0x9e3779b9)>>>0;}console.log(JSON.stringify(o),h);
