// how far off its free path a hunter gets, s seconds after it decides to push another way: real rigid body against the simple formula
const P='/home/claude/7josh.com/pincerv2/';const {Drone,DRONE,SUB,authority,g}=await import(P+'drone.js');const G=await import(P+'geom.js');
const {kitOf,use,flyPush}=await import(P+'fly.js');const set={size:1,...DRONE},DT=1/120;
const real=(v0,first,then,secs)=>{const d=new Drone([0,0,200],0,set);d.v=v0.slice();const V=45;const go=(push,s)=>{const o=[];for(let i=0;i<Math.round(s*120);i++){const sp=Math.hypot(...d.v),a=push.slice();if(sp>.01){const al=G.dot(a,d.v)/sp,m=d.kv*(V-sp);if(al>m)for(let k=0;k<3;k++)a[k]-=(d.v[k]/sp)*(al-m);}const w=d.v.map((x,k)=>x+a[k]/d.kv);for(let k=0;k<SUB;k++){d.control(w,0);d.physics(DT/SUB);}o.push([d.p.slice(),d.v.slice()]);}return o;};go(first,.6);const p=d.p.slice(),v=d.v.slice();return {o:go(then,secs),p,v};};
const N=(d,a)=>d.map(x=>x*a/Math.hypot(...d));
for(const [name,v0,a,b] of [['hover, then sideways',[0,0,0],[0,0,0],[1,0,0]],['hover, then up',[0,0,0],[0,0,0],[0,0,1]],['hover, then down',[0,0,0],[0,0,0],[0,0,-1]],['pushing left, then right',[20,0,0],[-1,0,0],[1,0,0]],['pushing left, then up',[20,0,0],[-1,0,0],[0,0,1]],['pushing left, then forward',[20,0,0],[-1,0,0],[0,1,0]]]){
  const f=Math.hypot(...a)?N(a,80):[0,0,0],r=real(v0,f,N(b,95),.8);const acc0=f; // compare with coasting from the switch
  console.log(name.padEnd(28),[.1,.15,.2,.25,.3,.35,.4,.5,.6].map(s=>{const [p]=r.o[Math.round(s*120)-1],c=r.p.map((x,k)=>x+r.v[k]*s),e=p.map((x,k)=>x-c[k]);return s.toFixed(2)+': '+(G.dot(e,b)).toFixed(2);}).join('  '));
}
for(const sp of [0,20,35,50,55])console.log('red at',sp,'m/s can push sideways',authority(set,[sp,0,0],[0,1,0]).toFixed(0),'up',authority(set,[sp,0,0],[0,0,1]).toFixed(0),'back',authority(set,[sp,0,0],[-1,0,0]).toFixed(0),'on',authority(set,[sp,0,0],[1,0,0]).toFixed(0),'m/s2');
