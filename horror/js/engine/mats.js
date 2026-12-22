/* surfaces and baked light. textures are painted on the GPU when a game loads, nothing is downloaded. */
import * as T from '../three.js';
import { G, U, draw, pass } from './core.js';

const V3 = T.Vector3, V4 = T.Vector4;
const lin = c => { const k = new T.Color(c); return new V3(k.r, k.g, k.b); };
U.uLv = { value: new Array(8).fill(1) };
/* a torch held a foot from a wall shouldn't burn a hole in the picture */
T.ShaderChunk.lights_pars_begin = T.ShaderChunk.lights_pars_begin.replace('getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay )', '(getDistanceAttenuation(lightDistance,spotLight.distance,spotLight.decay)*min(1.,pow(lightDistance*.417,1.3)))');

/* ---------- painted textures ---------- */
const LIB = `uniform vec3 c1,c2,c3;uniform vec4 P;uniform float seed,wear;
float H(vec2 p){p+=seed*7.13;vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 H2(vec2 p){return vec2(H(p),H(p+57.3));}
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(H(mod(i,per)),H(mod(i+vec2(1,0),per)),f.x),mix(H(mod(i+vec2(0,1),per)),H(mod(i+vec2(1),per)),f.x),f.y);}
float fbm(vec2 p,vec2 n){float a=0.,w=.5;vec2 q=p*n;for(int i=0;i<5;i++){a+=w*vn(q,n);q*=2.;n*=2.;w*=.5;}return a/.97;}
vec3 vor(vec2 p,float n){vec2 q=p*n,i=floor(q),f=q-i;float a=9.,b=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n);vec2 r=g+H2(c)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=H(c+3.1);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
float crk(vec2 p,float n,float w){p+=(vec2(fbm(p,vec2(8.)),fbm(p+.37,vec2(8.)))-.5)*.11;vec3 v=vor(p,n);return 1.-smoothstep(0.,w,v.y-v.x);}
float grain(vec2 p,vec2 n){float a=fbm(p,n),b=fbm(p,n*vec2(4.,1.));return a*.6+b*.4;}
`;
/* p is 0..1 over one tile. write a albedo (linear), r roughness, h height, k occlusion */
const KIND = {
  plain: `h=fbm(p,vec2(24.));a=c1*(.93+h*.14);r=P.x;`,
  plaster: `float n=fbm(p,vec2(4.)),m=fbm(p,vec2(40.));h=n*.3+m*.12;a=c1*(.82+n*.3);float s=smoothstep(.71-wear*.16,.8-wear*.14,fbm(p+.3,vec2(5.))+(m-.5)*.12)*(1.-P.x);a=mix(a,c2*(.8+m*.4),s*.8);h-=s*.16;a*=1.-wear*.22*smoothstep(.48,.78,fbm(p+.55,vec2(3.,2.)));float k1=crk(p,5.,.045)*smoothstep(.45,.62,n+wear*.12)*(1.-P.x);a*=1.-k1*.7;h-=k1*.5;r=.86-s*.1;a*=.86+.14*smoothstep(.2,.6,fbm(p+.7,vec2(3.)));`,
  paper: `vec2 n=P.xy;if(P.z>.5)n.x=max(2.,floor(n.x*.5+.5)*2.);vec2 q=p*n;q.y+=mod(floor(q.x),2.)*.5*step(.5,P.z);vec2 i=floor(q),f=q-i-.5;f.x=abs(f.x);float m=0.,rr=length(f*vec2(1.25,1.)),an=atan(f.x,f.y);
 if(P.z<.5){m=smoothstep(.02,.0,abs(f.x-.3)-.1)*.7+smoothstep(.01,.0,abs(f.x-.08)-.02);}
 else if(P.z<1.5){float d=rr-.30*(.72+.28*cos(an*4.));m=smoothstep(.02,0.,d)-smoothstep(.02,0.,d+.05)+smoothstep(.02,0.,d+.09)*.8;float l=length((f-vec2(.27,.27))*vec2(1.,.6))-.1;m+=smoothstep(.02,0.,l)*.8;l=length((f-vec2(.25,-.25))*vec2(.6,1.))-.09;m+=smoothstep(.02,0.,l)*.7;m+=smoothstep(.012,0.,abs(f.x-.02-.05*sin(f.y*12.))-.008)*step(.22,abs(f.y));}
 else if(P.z<2.5){float d=min(length(f-vec2(0.,.12))-.09,length(f-vec2(.12,-.02))-.07);d=min(d,length(f-vec2(.07,-.16))-.06);m=smoothstep(.02,0.,d);m+=.6*smoothstep(.015,0.,abs(f.x-f.y*.4-.02)-.007)*step(f.y,.0);}
 else{float d=fract(length(vec2(f.x,f.y+.5))*5.);m=step(d,.28)*step(length(vec2(f.x,f.y+.5)),1.);}
 m=clamp(m,0.,1.);float ag=fbm(p,vec2(3.)),fi=fbm(p,vec2(90.));a=mix(c1,c2,m*(.65+.35*fi));a*=.75+.4*ag;h=.5+m*.05+fi*.03;r=mix(.82,.55,m*.6);
 float seam=smoothstep(.004,0.,abs(fract(p.x*2.)-.5)-.001)*.5;a*=1.-seam*.4;a*=1.-wear*.4*smoothstep(.5,.8,fbm(p+.37,vec2(4.,2.)));
 vec3 pl=dot(c3,vec3(.333))<.095?mix(c1,vec3(.40,.35,.28),.72)*.6:c3;float tv=fbm(p+.17,vec2(7.,3.))+.14*(fbm(p+.6,vec2(26.,10.))-.5),th=.8-wear*.2,pe=smoothstep(th,th+.012,tv),rim=smoothstep(th-.022,th-.006,tv)*(1.-pe);a=mix(a,vec3(.42,.38,.31)*(.7+fi*.3),rim*.45);a=mix(a,pl*(.78+fi*.4),pe);a*=1.-.4*pe*(1.-smoothstep(th+.012,th+.05,tv));h+=rim*.08;h-=pe*.16;r=mix(r,.95,pe);`,
  planks: `float n=P.x,l=max(1.,P.y);float x=p.x*n,ix=floor(x),fx=x-ix;float y=p.y*l+H(vec2(ix,1.))*step(1.5,l);float iy=floor(y),fy=y-iy;float id=H(vec2(ix,mod(iy,l))+9.);vec2 gp=vec2(p.x+id*.37,p.y+id*.71);
 float g=grain(gp,vec2(n*7.,3.)),rg=sin((gp.x*n*2.2+fbm(gp,vec2(n,2.))*3.)*9.)*.5+.5;a=mix(c1,c2,clamp(g*.75+rg*.28+(id-.5)*.55,0.,1.));float gap=smoothstep(0.,.035,min(fx,1.-fx))*mix(1.,smoothstep(0.,.006*l,min(fy,1.-fy)),step(1.5,l));a*=.12+.88*gap;h=gap*(.72+g*.12)+id*.05;
 float wr=smoothstep(.45,.75,fbm(p,vec2(3.)))*wear;a=mix(a,c3*(.6+g*.7),wr*.6);r=mix(P.z,.92,wr*.7+(1.-gap)*.5)+g*.12;k=gap;`,
  wood: `float g=grain(p,vec2(18.,2.)),rg=sin((p.x*3.+fbm(p,vec2(2.,1.))*1.4)*20.943951)*.5+.5;a=mix(c1,c2,clamp(g*.8+rg*.25,0.,1.));h=g*.12+rg*.04;r=P.x+g*.18;a*=1.-wear*.3*smoothstep(.5,.8,fbm(p,vec2(5.)));`,
  parquet: `float n=P.x;vec2 q=p*n,i=floor(q),f=q-i;float o=mod(i.x+i.y,2.);if(o>.5)f=f.yx;float s=f.x*4.,is=floor(s),fs=s-is;float id=H(i*5.+is+o*31.);float g=grain(vec2(p.x+id,p.y),o>.5?vec2(4.,n*16.):vec2(n*16.,4.));a=mix(c1,c2,clamp(g*.7+(id-.5)*.7+.15,0.,1.));float gap=smoothstep(0.,.05,min(fs,1.-fs))*smoothstep(0.,.014,min(f.y,1.-f.y));a*=.2+.8*gap;h=gap*.7+g*.08;r=P.z+g*.15+(1.-gap)*.3;float w=smoothstep(.5,.8,fbm(p,vec2(3.)))*wear;a=mix(a,c3,w*.5);r+=w*.3;k=gap;`,
  tile: `vec2 n=P.xy,q=p*n;float brick=step(3.5,P.w);q.x+=mod(floor(q.y),2.)*.5*brick;vec2 i=floor(q),f=q-i;vec2 ii=mod(i,n);float id=H(ii),gw=P.z*.5;vec2 e=min(f,1.-f)/vec2(1.,n.x/n.y);e.y*=n.x/n.y;float ed=min(e.x*n.y/n.y,e.y*(n.x/n.y));float t=smoothstep(gw,gw+.035,ed);
 float mode=mod(P.w,4.);vec3 b=c1;if(mode>.5&&mode<1.5)b=mod(i.x+i.y,2.)<.5?c1:c3;else if(mode>1.5&&mode<2.5)b=id>.86?c3:c1;else if(mode>2.5)b=mod(ii.y,n.y)<1.?c3:c1;b*=.9+id*.18;float st=fbm(p,vec2(5.)),fi=fbm(p,vec2(60.));a=mix(c2*(.7+fi*.5),b*(.93+fi*.1),t);a*=1.-wear*.5*smoothstep(.45,.75,st);h=t*.6+id*.03+st*.03;r=mix(.92,.12+wear*.35*st+fi*.06,t);float ch=smoothstep(.93,.95,H(ii+7.))*smoothstep(.5,.56,fbm(p,vec2(20.)))*wear;a=mix(a,c2*.6,ch);h-=ch*.3;k=.55+.45*t;`,
  hex: `float n=P.x;vec2 s=vec2(1.,1.7320508),q=p*vec2(n,floor(n/1.7320508+.5)*1.7320508);vec4 hC=floor(vec4(q,q-vec2(.5,1.))/s.xyxy)+.5;vec4 hh=vec4(q-hC.xy*s,q-(hC.zw+.5)*s);vec4 g=dot(hh.xy,hh.xy)<dot(hh.zw,hh.zw)?vec4(hh.xy,hC.xy):vec4(hh.zw,hC.zw+9.73);vec2 b=abs(g.xy);float d=.5-max(dot(b,s*.5),b.x);float t=smoothstep(P.z*.5,P.z*.5+.05,d);vec2 gid=mod(g.zw,vec2(n,floor(n/1.732+.5)));float id=H(gid+1.),st=fbm(p,vec2(5.));vec3 cc=id>P.y?c3:c1;a=mix(c2,cc*(.88+id*.2),t);a*=1.-wear*.5*smoothstep(.45,.75,st);h=t*.5;r=mix(.9,.2+st*.2*wear,t);k=.6+.4*t;`,
  carpet: `vec2 q=p*max(1.,floor(P.x+.5));vec2 i=floor(q),f=q-i-.5;float m=0.;if(P.y<.5){float d=length(vec2(f.x,f.y+.5));m=step(fract(d*4.),.45);if(d>1.)m=.0;float d2=length(vec2(abs(f.x)-.5,f.y));if(d2<.5)m=step(fract(d2*4.+.3),.45);}else if(P.y<1.5){vec2 g=abs(f);float d=abs(g.x+g.y-.5);m=step(d,.07)+step(g.x+g.y,.18)+step(abs(max(g.x,g.y)-.42),.03);}else if(P.y<2.5){m=step(.5,fract(q.x*3.))*.8;}else{float w=sin(q.x*6.283+sin(q.y*6.283)*1.4);m=smoothstep(-.1,.1,w)*.9;}
 m=clamp(m,0.,1.);float fz=H(floor(p*420.)),st=fbm(p,vec2(4.));a=mix(c1,c2,m);if(P.z>.5)a=mix(a,c3,step(.86,H(i+4.))*m);a*=(.62+fz*.62)*(.75+st*.4);a*=1.-wear*.4*smoothstep(.5,.7,fbm(p+.4,vec2(6.)));h=fz*.5+m*.1;r=1.;`,
  concrete: `float n=fbm(p,vec2(5.)),m=fbm(p,vec2(48.));a=mix(c1,c2,smoothstep(.3,.75,n))*(.85+m*.3);float pit=smoothstep(.88,.95,vn(p*96.,vec2(96.)));a*=1.-pit*.25;h=n*.2+m*.2-pit*.2;float c=crk(p,3.,.03)*smoothstep(.42,.6,n);a*=1.-c*.6;h-=c*.4;r=.9-.15*n;if(P.x>.5){vec2 g=abs(fract(p*P.x)-.5);float l=smoothstep(.485,.497,max(g.x,g.y));a*=1.-l*.5;h-=l*.35;}a*=1.-wear*.4*smoothstep(.5,.7,fbm(p+.21,vec2(4.,2.)));`,
  brick: `vec2 n=P.xy,q=p*n;q.x+=mod(floor(q.y),2.)*.5;vec2 i=floor(q),f=q-i;float id=H(mod(i,n));f+=(vec2(fbm(p,vec2(30.)),fbm(p+.5,vec2(30.)))-.5)*.08;vec2 e=min(f,1.-f);float ed=min(e.x*2.4,e.y);float t=smoothstep(.05,.13,ed);float m=fbm(p,vec2(50.));a=mix(c3*(.7+m*.5),mix(c1,c2,id)*(.7+m*.55),t);h=t*.6+m*.18+id*.06;r=.92;a*=1.-wear*.45*smoothstep(.45,.7,fbm(p+.4,vec2(3.)));k=.5+.5*t;`,
  stone: `vec2 n=P.xy,q=p*n;q.x+=H(vec2(mod(floor(q.y),n.y),2.))*.7;q.x=mod(q.x,n.x);vec2 i=floor(q),f=q-i;float id=H(mod(i,n)+2.);f+=(vec2(fbm(p,vec2(14.)),fbm(p+.5,vec2(14.)))-.5)*.12;vec2 e=min(f,1.-f);float t=smoothstep(.03,.12,min(e.x*(n.y/n.x),e.y));float m=fbm(p,vec2(36.)),b=fbm(p,vec2(9.));a=mix(c3,mix(c1,c2,id*.7+b*.4)*(.65+m*.6),t);h=t*.6+b*.25+m*.14;r=.88-.1*b;k=.45+.55*t;a*=1.-wear*.4*smoothstep(.45,.7,fbm(p+.4,vec2(3.)));`,
  metal: `float n=fbm(p,vec2(6.)),m=fbm(p,vec2(60.));float ru=smoothstep(.72-wear*.17,.8-wear*.16,n*.55+fbm(p+.43,vec2(16.,11.))*.4+m*.17);a=c1*(.9+m*.16);h=.5+m*.03;r=P.y+m*.1;a*=1.-wear*.3*smoothstep(.45,.75,fbm(p+.8,vec2(5.,3.)));a=mix(a,vec3(.1,.042,.018),wear*.55*smoothstep(.56,.8,fbm(p+.2,vec2(34.,3.))));float sc=smoothstep(.985,1.,vn(vec2(p.x*220.,p.y*6.),vec2(220.,6.)))*.5;a=mix(a,c2,sc);vec3 rs=mix(vec3(.05,.021,.01),vec3(.17,.064,.022),m);a=mix(a,rs*(.6+m*.8),ru);r=mix(r,.95,ru);h-=ru*(.12+m*.2);if(P.x>.5){vec2 g=abs(fract(p*floor(P.x+.5))-.5);float l=smoothstep(.478,.49,max(g.x,g.y));h-=l*.4;a*=1.-l*.55;vec2 c=abs(g-.44);float rv=smoothstep(.022,.014,length(c));h+=rv*.35;}`,
  tread: `vec2 q=p*P.x;vec2 i=floor(q),f=q-i-.5;if(mod(i.x+i.y,2.)<.5)f=vec2(-f.y,f.x);f=mat2(.707,-.707,.707,.707)*f;float d=length(f*vec2(1.,3.6))-.36;float t=smoothstep(.06,-.04,d);float m=fbm(p,vec2(40.)),n=fbm(p,vec2(5.));a=mix(c1,c2,t*.7)*(.8+m*.35);h=t*.6+m*.05;r=mix(.55,.3,t)+m*.2;float ru=smoothstep(.7-wear*.2,.82-wear*.18,n*.6+m*.45);a=mix(a,vec3(.09,.036,.015)*(.6+m),ru);r=mix(r,.95,ru);`,
  fabric: `float w=P.x;float u=sin(p.x*6.2831*w)*.5+.5,z=sin(p.y*6.2831*w)*.5+.5;float ck=mod(floor(p.x*w)+floor(p.y*w),2.);h=mix(u,z,ck)*.5+fbm(p,vec2(30.))*.2;a=c1;if(P.y>.5&&P.y<1.5)a=mix(c1,c2,step(.5,fract(p.x*P.z)));if(P.y>1.5&&P.y<2.5){float s=step(.6,fract(p.x*P.z))+step(.6,fract(p.y*P.z));a=mix(c1,c2,s*.5);a=mix(a,c3,smoothstep(.02,.0,abs(fract(p.x*P.z+.3)-.5)-.02)*.8);}a*=.75+h*.4+fbm(p,vec2(4.))*.15;r=.95;`,
  curtain: `float f=sin(p.x*6.2831*P.x+fbm(p,vec2(4.,1.))*2.2)*.5+.5;f=pow(f,.8);h=f;a=c1*(.35+f*.8)*(.9+.2*fbm(p,vec2(80.,10.)));r=.8;k=.4+.6*f;`,
  ground: `float gn=max(1.,floor(P.x+.5));vec3 v=vor(p,gn),w=vor(p+.31,floor(gn*2.6+.5));float n=fbm(p,vec2(6.)),m=fbm(p,vec2(60.));float s=smoothstep(.42,.2,v.x)*step(.55,v.z),s2=smoothstep(.4,.18,w.x)*step(.6,w.z);a=mix(c1,c2,n)*(.7+m*.6);a=mix(a,c3*(.6+v.z*.7),s*P.y);a=mix(a,c3*(.5+w.z*.6),s2*P.y*.8);h=n*.35+m*.2+s*.5*P.y+s2*.25*P.y;r=.96;`,
  grass: `float n=fbm(p,vec2(5.)),b=fbm(vec2(p.x+fbm(p,vec2(9.))*.02,p.y),vec2(150.,26.)),d=fbm(p,vec2(70.));a=mix(c1,c2,b*.75+n*.35)*(.45+b*.9);a=mix(a,c3,smoothstep(.66,.8,d)*.5);h=b*.7+n*.3;r=1.;`,
  snow: `float n=fbm(p,vec2(3.,6.)),m=fbm(p,vec2(90.));h=n*.7+m*.06;a=mix(c2,c1,.55+n*.45);r=.75-.4*step(.985,H(floor(p*300.)));`,
  rock: `vec2 q=p+(vec2(fbm(p,vec2(5.)),fbm(p+.4,vec2(5.)))-.5)*.2;vec3 v=vor(q,P.x);float n=fbm(p,vec2(8.)),m=fbm(p,vec2(50.)),e=smoothstep(0.,.25,v.y-v.x);h=v.z*.35+e*.3+n*.4+m*.16;a=mix(c1,c2,n*.6+v.z*.5)*(.55+m*.6)*(.5+e*.5);float st=smoothstep(.5,.6,fbm(vec2(p.x,p.y),vec2(2.,14.)));a=mix(a,c3,st*P.y);r=.9-P.z*n;k=.4+.6*e;`,
  marble: `float n=fbm(p,vec2(3.));float v1=abs(fbm(p+n*.35,vec2(4.))-.5)*2.,v2=abs(fbm(p.yx+n*.3+.3,vec2(7.))-.5)*2.;float v0=smoothstep(.12,0.,v1)*.8+smoothstep(.06,0.,v2)*.5;a=mix(c1*(.88+n*.2),c2,clamp(v0,0.,1.));h=.5;r=P.z+n*.08;if(P.x>.5){vec2 g=abs(fract(p*P.x)-.5);float l=smoothstep(.488,.496,max(g.x,g.y));a=mix(a,c3,l);h-=l*.3;vec2 ii=floor(p*P.x);if(P.y>.5&&mod(ii.x+ii.y,2.)<.5)a=mix(a,c3*(.8+v0*.6),.93*(1.-l));}`,
  terrazzo: `vec3 v=vor(p,P.x),w=vor(p+.4,P.x*2.);a=c1*(.93+fbm(p,vec2(30.))*.12);float s=smoothstep(.34,.3,v.x+fbm(p,vec2(40.))*.14),s2=smoothstep(.3,.26,w.x);a=mix(a,mix(c2,c3,step(.5,v.z)),s*step(.25,v.z));a=mix(a,mix(c3,c2,step(.5,w.z)),s2*step(.5,w.z));a*=1.-wear*.4*smoothstep(.5,.75,fbm(p,vec2(4.)));h=.5;r=.22+wear*.3*fbm(p,vec2(6.));`,
  ceil: `vec2 q=p*P.x;vec2 i=floor(q),f=q-i;vec2 e=min(f,1.-f);float t=smoothstep(.012,.022,min(e.x,e.y));float id=H(i);float ho=smoothstep(.76,.9,vn(p*150.,vec2(150.)))*t;float st=smoothstep(.58,.72,fbm(p,vec2(3.)))*wear;a=mix(c2,c1*(.94+id*.08),t);a*=1.-ho*.4;a=mix(a,a*vec3(.62,.46,.3),st*.8);h=t*.5-ho*.3;r=.95;k=.6+.4*t;`,
  corr: `float s=sin(p.x*6.2831*P.x);float m=fbm(p,vec2(30.)),n=fbm(p,vec2(3.,7.));h=s*.5+.5;a=c1*(.75+m*.3)*(.7+h*.35);float ru=smoothstep(.7-wear*.2,.84-wear*.18,n*.65+m*.4);a=mix(a,vec3(.1,.04,.016)*(.6+m*.8),ru);a=mix(a,vec3(.1,.042,.018),wear*.4*smoothstep(.55,.8,fbm(p+.2,vec2(30.,2.))));r=mix(P.y,.95,ru);`,
  siding: `float q=p.y*P.x,i=floor(q),f=q-i;float g=grain(vec2(p.y+i*.13,p.x),vec2(P.x*5.,3.));a=mix(c1,c2,g*.5+H(vec2(i,3.))*.18);float e=smoothstep(0.,.1,f);a*=.35+.65*e;h=(1.-f)*.8*e+g*.05;float pe=smoothstep(.74-wear*.22,.8-wear*.2,fbm(p,vec2(14.,34.)));a=mix(a,c3*(.6+g*.6),pe*.85);r=.72+pe*.2;k=.5+.5*e;`,
  shingle: `vec2 n=P.xy,q=p*n;q.x+=mod(floor(q.y),2.)*.5;vec2 i=floor(q),f=q-i;float id=H(mod(i,n));float e=smoothstep(0.,.06,min(f.x,1.-f.x))*smoothstep(0.,.12,f.y);float m=fbm(p,vec2(60.));a=mix(c1,c2,id)*(.6+m*.6)*(.35+.65*e);h=(1.-f.y)*.6*e+m*.1;r=.95;`,
  books: `float y=p.y*P.y,iy=floor(y),fy=y-iy;float x=p.x*P.x+H(vec2(iy,8.))*3.;float ix=floor(x),fx=x-ix;vec2 id=vec2(mod(ix,P.x),iy);float ht=.66+H(id)*.24,wd=.03+H(id+3.)*.06;float in1=step(fy,ht)*step(wd*.5,fx)*step(fx,1.-wd*.3);vec3 cs=mix(c1,c2,H(id+1.));cs=mix(cs,c3,step(.78,H(id+2.)));cs*=.6+.55*H(id+5.);float band=step(abs(fy-ht*.8),.012)+step(abs(fy-ht*.2),.012)+step(abs(fy-ht*.72),.006);cs=mix(cs,vec3(.5,.36,.12),band*step(.4,H(id+6.))*.7);float rd=1.-pow(abs(fx-.5)*2.,3.)*.6;a=mix(vec3(.012,.009,.007),cs*rd,in1);float sh=smoothstep(.95,.97,fy);a=mix(a,vec3(.10,.055,.028),sh);h=in1*.7*rd+sh;r=.7;k=mix(.4,1.,in1);a*=.8+.3*fbm(p,vec2(40.));`,
  asphalt: `vec3 v=vor(p,90.);float n=fbm(p,vec2(4.)),m=fbm(p,vec2(70.));a=mix(c1,c2,v.z*.6+n*.3)*(.7+m*.5);float c=crk(p,3.,.022)*smoothstep(.45,.58,n);a*=1.-c*.7;h=smoothstep(.5,.1,v.x)*.4+m*.2-c*.6;r=.9-.35*smoothstep(.5,.75,n)*P.x;`,
  leather: `vec3 v=vor(p,P.x);h=smoothstep(0.,.35,v.y-v.x)*.5;a=c1*(.65+h*.6)*(.85+fbm(p,vec2(6.))*.3);r=.5+(.5-h)*.4;`,
  ice: `float n=fbm(p,vec2(3.)),c=crk(p,4.,.02),d=crk(p+.4,9.,.015);a=mix(c1,c2,n)+c*c3*.6+d*c3*.3;h=.5-c*.2;r=.08+c*.4+n*.12;`,
  cork: `vec3 v=vor(p,40.);float m=fbm(p,vec2(50.));a=mix(c1,c2,v.z)*(.7+m*.5);h=m*.4+v.z*.2;r=.95;`
};
export const cache = new Map(); let tmpRT = {};
/* what a texture falls back on when a game leaves something out. a missing number used to mean a black floor */
const DEF = { parquet: [6, 0, .35, 0], shingle: [8, 10, 0, 0], tile: [8, 8, .04, 0], planks: [8, 2, .5, 0], wood: [.45, 0, 0, 0], hex: [14, .82, .06, 0], carpet: [5, 1, 0, 0], brick: [5, 14, 0, 0], stone: [5, 8, 0, 0], rock: [6, .4, .3, 0], ground: [12, .5, 0, 0], tread: [8, 0, 0, 0], fabric: [40, 0, 4, 0], curtain: [8, 0, 0, 0], ceil: [4, 0, 0, 0], corr: [10, .5, 0, 0], siding: [9, 0, 0, 0], books: [22, 1, 0, 0], leather: [40, 0, 0, 0], terrazzo: [24, 0, 0, 0], paper: [6, 6, 0, 0], metal: [0, .45, 0, 0], asphalt: [.4, 0, 0, 0], marble: [0, 0, .2, 0] };
function paint(kind, o) {
  const size = o.size || 512, r = G.r, wrap = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false };
  const mk = () => { const t = new T.WebGLRenderTarget(size, size, { ...wrap, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); t.texture.anisotropy = Math.min(G.q > 1 ? 8 : 4, r.capabilities.getMaxAnisotropy()); return t; };
  const t = { A: mk(), B: mk(), kind, o }; ink(t); return t;
}
/* if the graphics card forgets everything (iPads do this when they need the room) the paint goes on again */
export function repaint() { cache.forEach(ink); }
function ink(t) {
  const { A, B, kind, o } = t;
  const size = o.size || 512, r = G.r;
  const un = { c1: { value: lin(o.c?.[0] || '#888') }, c2: { value: lin(o.c?.[1] || '#444') }, c3: { value: lin(o.c?.[2] || (kind === 'siding' ? '#6e6455' : '#222')) }, P: { value: new V4(...(DEF[kind] || [1, 1, 0, 0]).map((d, i) => o.p?.[i] ?? d)) }, seed: { value: o.seed ?? 1 }, wear: { value: o.wear ?? .4 }, A: { value: null }, e: { value: 1 / size }, b: { value: (o.bump ?? 1) * size / 512 } };
  const body = LIB + `void tx(vec2 p,out vec3 a,out float r,out float h,out float k){k=1.;a=vec3(.5);r=.8;h=.5;${KIND[kind]}}\n`;
  const p1 = pass(body + 'void main(){vec3 a;float r,h,k;tx(v,a,r,h,k);o=vec4(a,h);}', un);
  const p2 = pass('uniform sampler2D A;uniform float e,b;' + body + 'void main(){vec3 a;float r,h,k;tx(v,a,r,h,k);float x=texture(A,v+vec2(e,0)).a-texture(A,v-vec2(e,0)).a,y=texture(A,v+vec2(0,e)).a-texture(A,v-vec2(0,e)).a;vec3 n=normalize(vec3(-x*b*2.6,-y*b*2.6,1.));o=vec4(n.xy*.5+.5,clamp(r,.04,1.),k);}', un);
  const p3 = pass('uniform sampler2D A;void main(){vec4 t=texture(A,v);o=vec4(sqrt(clamp(t.rgb,0.,1.)),t.a);}', un);
  const wrap = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false };
  const tmp = tmpRT[size] ||= new T.WebGLRenderTarget(size, size, { ...wrap, type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  draw(p1, tmp); un.A.value = tmp.texture; draw(p2, B); draw(p3, A); r.setRenderTarget(null);
  p1.dispose(); p2.dispose(); p3.dispose();
}
export function clearTextures() { cache.forEach(t => { t.A.dispose(); t.B.dispose(); }); cache.clear(); matCache.clear(); Object.values(tmpRT).forEach(t => t.dispose()); tmpRT = {}; }

/* ---------- the one material, patched ---------- */
const VPAR = `varying vec3 vWP;varying vec3 vOP;
#ifdef H_MINI
uniform mat4 hMini;
#endif
#ifdef H_BEND
uniform vec4 uWind;uniform vec4 uPush[6];uniform float uTime;
#endif
#ifdef H_FACE
varying vec3 vBP;attribute vec3 aBP;
#endif
#ifdef H_TEX
varying vec2 vHU;
#endif
`;
const VMAIN = `
{vec4 hw=vec4(transformed,1.);
#ifdef USE_INSTANCING
hw=instanceMatrix*hw;
#endif
#ifdef H_MINI
vWP=(hMini*modelMatrix*hw).xyz;
#else
vWP=(modelMatrix*hw).xyz;
#endif
vOP=position;
#ifdef H_TEX
vHU=uv;
#endif
#ifdef H_FACE
vBP=aBP;
#endif
}`;
/* stalks, grass, seaweed: bend with the wind and away from whatever is pushing through */
const VBEND = `
#ifdef H_BEND
{vec4 b0=vec4(0.,0.,0.,1.);
#ifdef USE_INSTANCING
b0=instanceMatrix*b0;
#endif
vec3 bw=(modelMatrix*b0).xyz;float bh=position.y;float bk=bh*bh*.12;vec2 bo=uWind.xy*(uWind.z*(.55+.45*sin(uTime*1.3+bw.x*.35+bw.z*.22)))+vec2(sin(uTime*2.7+bw.x*3.1+bw.z),cos(uTime*2.3+bw.z*2.7))*.07*(1.+uWind.z);
for(int i=0;i<6;i++){vec2 d=bw.xz-uPush[i].xy;float l=length(d);float f=smoothstep(uPush[i].z,0.,l)*uPush[i].w;bo+=d/(l+.05)*f*2.2+vec2(sin(uTime*23.+bw.x*9.),cos(uTime*21.+bw.z*9.))*f*.55;}
vec3 bl=vec3(bo.x,0.,bo.y)*bk;
#ifdef USE_INSTANCING
bl=bl*mat3(instanceMatrix)/dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz);
#endif
transformed+=bl;transformed.y-=dot(bo,bo)*bk*.28;}
#endif
`;
const FPAR = `precision highp sampler3D;
varying vec3 vWP;varying vec3 vOP;
uniform float uTime;uniform sampler2D uNoise;uniform sampler3D uVolI,uVolJ,uVolD;uniform vec3 uVolMin,uVolInv,uVG[8],uAmb,uSky,uFogC;uniform vec4 uNear;uniform float uVolBias;uniform vec4 uFog;uniform float uLv[8];
vec3 hE=vec3(0.);float hK=1.;
vec3 hVol(vec3 g){vec4 I=texture(uVolI,g),J=texture(uVolJ,g);I*=I;J*=J;return I.x*uVG[0]+I.y*uVG[1]+I.z*uVG[2]+I.w*uVG[3]+J.x*uVG[4]+J.y*uVG[5]+J.z*uVG[6]+J.w*uVG[7];}
#ifdef H_TEX
varying vec2 vHU;uniform sampler2D hA,hB;uniform float hS,hBump;vec4 hBv;
#endif
#ifdef H_TRI
vec3 hTP;
#endif
#ifdef H_GRIME
uniform float hGrime,hWet;
#endif
#ifdef H_GLOW
uniform float hGroup;
#endif
#ifdef H_FACE
varying vec3 vBP;uniform sampler2D hFace;uniform vec4 hFaceR;uniform vec4 hPat;uniform vec3 hPatC;
#endif
`;
export function patch(m, o = {}) {
  const f = ['H_VOL']; const hu = m.userData.hu = m.userData.hu || {};
  if (o.tex) { f.push('H_TEX'); hu.hA = { value: o.tex.A.texture }; hu.hB = { value: o.tex.B.texture }; hu.hS = { value: 1 / (o.s || 2) }; hu.hBump = { value: 1 }; }
  if (o.tri) f.push('H_TRI');
  if (o.grime !== 0) { f.push('H_GRIME'); hu.hGrime = { value: o.grime ?? .35 }; hu.hWet = { value: o.wet ?? 0 }; }
  if (o.group != null) { f.push('H_GLOW'); hu.hGroup = { value: o.group }; }
  if (o.mini) { f.push('H_MINI'); hu.hMini = { value: o.mini }; }
  if (o.bend) f.push('H_BEND');
  if (o.face) { f.push('H_FACE'); Object.assign(hu, o.face); }
  if (o.gloss) f.push('H_GLOSS');
  if (o.nofog) f.push('H_NOFOG');
  if (o.rim) { f.push('H_RIM'); hu.hRim = { value: lin(o.rim).multiplyScalar(o.rimK ?? 1) }; }
  if (o.hook) f.push('H_HOOK' + o.hook.id);
  const defs = f.map(x => '#define ' + x + '\n').join('');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: U.uTime, uNoise: U.uNoise, uVolI: U.uVolI, uVolJ: U.uVolJ, uVolD: U.uVolD, uVolMin: U.uVolMin, uVolInv: U.uVolInv, uVolBias: U.uVolBias, uVG: U.uVG, uAmb: U.uAmb, uNear: U.uNear, uSky: U.uSky, uFogC: U.uFogC, uFog: U.uFog, uLv: U.uLv, uWind: U.uWind, uPush: U.uPush }, hu);
    s.vertexShader = defs + s.vertexShader.replace('#include <common>', '#include <common>\n' + VPAR + (o.hook?.vpar || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VBEND + (o.hook?.vert || '')).replace('#include <project_vertex>', '#include <project_vertex>\n' + VMAIN);
    s.fragmentShader = defs + s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FPAR + (o.rim ? 'uniform vec3 hRim;\n' : '') + (o.hook?.fpar || ''))
      .replace('#include <map_fragment>', `#include <map_fragment>
#ifdef H_TRI
/* rock is painted from three sides and blended, so there are no seams where the wall turns */
{vec3 w=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));w=pow(w,vec3(5.));w/=w.x+w.y+w.z;vec2 ux=vWP.zy*hS,uy=vWP.xz*hS,uz=vWP.xy*hS;vec4 t=texture2D(hA,ux)*w.x+texture2D(hA,uy)*w.y+texture2D(hA,uz)*w.z;diffuseColor.rgb*=t.rgb*t.rgb;vec4 bx=texture2D(hB,ux),by=texture2D(hB,uy),bz=texture2D(hB,uz);hBv=bx*w.x+by*w.y+bz*w.z;hK=hBv.a;bx=bx*2.-1.;by=by*2.-1.;bz=bz*2.-1.;hTP=w.x*vec3(0.,bx.y,bx.x)+w.y*vec3(by.x,0.,by.y)+w.z*vec3(bz.x,bz.y,0.);}
#elif defined(H_TEX)
{vec4 t=texture2D(hA,vHU*hS);diffuseColor.rgb*=t.rgb*t.rgb;hBv=texture2D(hB,vHU*hS);hK=hBv.a;}
#endif
#ifdef H_FACE
{vec2 fu=(vBP.xy-hFaceR.xy)*hFaceR.zw+.5;if(vBP.z>.0&&fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){vec4 ft=texture2D(hFace,fu);diffuseColor.rgb=mix(diffuseColor.rgb,ft.rgb*ft.rgb,ft.a);}
}
#endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef H_GRIME
{float g=texture2D(uNoise,vWP.xz*.11+vWP.y*vec2(.07,.13)).r,g2=texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y)*.43).r;diffuseColor.rgb*=mix(1.,.48+g*.62+g2*.22,hGrime);}
#endif
${o.hook?.color || ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;
#ifdef H_TEX
roughnessFactor*=hBv.b;
#endif
#ifdef H_GRIME
float hPud=0.;if(hWet>0.){float w=texture2D(uNoise,vWP.xz*.09).r;hPud=smoothstep(.62-hWet*.4,.7-hWet*.3,w);roughnessFactor=mix(roughnessFactor*(1.-hWet*.35),.05,hPud);diffuseColor.rgb*=1.-(.35*hWet+hPud*.35);}
#endif
${o.hook?.rough || ''}`)
      .replace('#include <normal_fragment_maps>', `
#ifdef H_TRI
normal=normalize((viewMatrix*vec4(inverseTransformDirection(normal,viewMatrix)+hTP*1.15,0.)).xyz);
#elif defined(H_TEX)
{vec3 mn=vec3(hBv.xy*2.-1.,0.);
#ifdef H_GRIME
mn.xy*=1.-hPud;
#endif
mn.z=sqrt(max(.02,1.-dot(mn.xy,mn.xy)));vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition);vec2 s0=dFdx(vHU),s1=dFdy(vHU);vec3 a1=cross(e1,normal),a0=cross(normal,e0);vec3 Tn=a1*s0.x+a0*s1.x,Bn=a1*s0.y+a0*s1.y;float dt=max(dot(Tn,Tn),dot(Bn,Bn));float sc=dt==0.?0.:inversesqrt(dt);normal=normalize(Tn*(mn.x*sc*hBump)+Bn*(mn.y*sc*hBump)+normal*mn.z);}
#endif
${o.hook?.normal || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef H_GLOW
totalEmissiveRadiance*=uLv[int(hGroup+.5)];
#endif
${o.hook?.emit || ''}`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
{vec3 hN=inverseTransformDirection(normal,viewMatrix),hG=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
vec3 g=(vWP+hG*uVolBias-uVolMin)*uVolInv;vec4 D=texture(uVolD,g);vec3 L=D.xyz*2.-1.;float lk=min(1.,length(L));hE=hVol(g);hK*=mix(.45,1.,D.a);
if(lk>.04){IncidentLight hl;hl.color=hE*lk*1.15;hl.direction=normalize((viewMatrix*vec4(L,0.)).xyz);hl.visible=true;RE_Direct(hl,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
irradiance+=hE*(1.-lk*.72)*(.72+.28*hN.y)+uAmb*(.65+.35*hN.y)+uSky*(.5+.5*hN.y);
/* what bounces back off a torch: the walls next to you are never just black */
if(uNear.x>0.){vec3 nv=cameraPosition-vWP;float nd=dot(nv,nv);irradiance+=uNear.rgb*exp(-nd*uNear.w)*(.4+.6*max(0.,dot(hN,nv)*inversesqrt(nd+1e-4)));}
#ifdef H_GLOSS
{vec3 R=reflect(normalize(vWP-cameraPosition),hN);float fr=.04+.55*pow(clamp(1.-dot(-normalize(vWP-cameraPosition),hN),0.,1.),4.);float gl=1.-smoothstep(.08,.6,roughnessFactor);vec3 rs=vec3(0.);rs+=hVol(g+R*uVolInv*.8)*.5;rs+=hVol(g+R*uVolInv*2.2)*.35;rs+=hVol(g+R*uVolInv*4.6)*.25;reflectedLight.directSpecular+=rs*fr*gl*.9;}
#endif
}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=hK;reflectedLight.directDiffuse*=mix(1.,hK,.5);
#ifdef H_RIM
{float rf=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=hRim*rf;}
#endif`)
      .replace('#include <fog_fragment>', `
#ifndef H_NOFOG
{float hd=length(vViewPosition);float df=hd*uFog.x;float hf=1.-exp(-pow(max(df,1e-5),uFog.y));if(uFog.w>0.)hf*=mix(1.,exp(-max(0.,vWP.y)*uFog.w),.8);gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC+hE*uFog.z*.06,hf);}
#endif
${o.hook?.end || ''}
/* a pixel that isn't a number turns into a black square once it's blurred */
if(!(gl_FragColor.r>=0.&&gl_FragColor.g>=0.&&gl_FragColor.b>=0.))gl_FragColor.rgb=vec3(0.);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(400.));`);
  };
  const key = f.join() + (o.hook?.id || ''); m.customProgramCacheKey = () => key;
  return m;
}
const matCache = new Map();
/* mat('planks', {c:[light,dark,worn], p:[...], s:metres per tile, wear, ...}) */
export function mat(kind, o = {}) {
  const key = kind + JSON.stringify({ ...o, mini: undefined, hook: o.hook?.id }); if (!o.mini && matCache.has(key)) return matCache.get(key);
  const tk = kind + JSON.stringify([o.c, o.p, o.seed, o.wear, o.size, o.bump]); let tex = cache.get(tk);
  if (!tex) { tex = paint(kind, o); cache.set(tk, tex); }
  const m = new T.MeshStandardMaterial({ color: o.tint || '#fff', roughness: o.rough ?? 1, metalness: o.metal ?? 0, vertexColors: o.vc ?? true, side: o.side ?? T.FrontSide, envMapIntensity: 0, transparent: !!o.alpha, opacity: o.alpha ?? 1 });
  if (o.emit) { m.emissive.set(o.emit); m.emissiveIntensity = o.emitK ?? 1; }
  patch(m, { ...o, tex, gloss: o.gloss ?? ((o.rough ?? 1) < .8 || ['tile', 'hex', 'marble', 'terrazzo', 'parquet', 'ice'].includes(kind) || o.wet) });
  m.userData.re = x => mat(kind, { ...o, ...x }); if (!o.mini) matCache.set(key, m); return m;
}
/* untextured surface */
export function flat(color, o = {}) {
  const key = 'f' + color + JSON.stringify({ ...o, hook: o.hook?.id, mini: undefined, map: undefined, emitMap: undefined, face: undefined }); if (!o.map && !o.mini && !o.emitMap && !o.face && matCache.has(key)) return matCache.get(key);
  const m = new T.MeshStandardMaterial({ color, roughness: o.rough ?? .7, metalness: o.metal ?? 0, vertexColors: o.vc ?? true, side: o.side ?? T.FrontSide, transparent: o.alpha != null, opacity: o.alpha ?? 1, depthWrite: o.depthWrite ?? o.alpha == null, map: o.map || null, alphaTest: o.alphaTest || 0, envMapIntensity: 0 });
  if (o.emit) { m.emissive.set(o.emit); m.emissiveIntensity = o.emitK ?? 1; if (o.emitMap) m.emissiveMap = o.emitMap; }
  patch(m, { grime: .2, ...o }); m.userData.re = x => flat(color, { ...o, ...x }); if (!o.map && !o.mini && !o.emitMap && !o.face) matCache.set(key, m); return m;
}
/* lamp glass: brightness follows a light group */
export function bulb(group, color = '#ffd9a0', k = 6) { return flat('#000', { emit: color, emitK: k, group, grime: 0, rough: .4 }); }
/* unlit screen or sign that ignores the dark */
export function screenMat(map, k = 1, o = {}) { const m = new T.MeshBasicMaterial({ map, color: new T.Color(k, k, k), side: o.side ?? T.FrontSide, transparent: !!o.transparent, blending: o.add ? T.AdditiveBlending : T.NormalBlending, depthWrite: !o.transparent, fog: false, toneMapped: false }); return m; }
export function canvasTex(w, h, fn, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; if (o.pixel) t.magFilter = T.NearestFilter;
  t.redraw = f => { f(g, w, h); t.needsUpdate = true; }; t.ctx = g; return t;
}

/* ---------- baked light volume ---------- */
export class Vol {
  /* storeys share one height; walls and slabs block light, doorways let it through */
  constructor(o) {
    this.o = o; this.min = o.min; this.max = o.max; this.cell = o.cell || [.4, .65, .4]; this.lights = []; this.sh = o.storey || 99; this.y0 = o.y0 || 0;
    this.lv = new Array(8).fill(1); this.col = Array.from({ length: 8 }, () => new V3(1, .8, .55)); this.mode = new Array(8).fill('on'); this.tm = new Array(8).fill(0); this.want = new Array(8).fill(1);
    this.n = [0, 1, 2].map(i => Math.max(2, Math.ceil((this.max[i] - this.min[i]) / this.cell[i])));
    this.b = .25; this.bw = Math.ceil((this.max[0] - this.min[0]) / this.b); this.bd = Math.ceil((this.max[2] - this.min[2]) / this.b); this.ns = Math.max(1, Math.min(4, Math.ceil((this.max[1] - this.y0) / this.sh)));
    this.lo = new Float32Array(this.bw * this.bd * this.ns); this.hi = new Float32Array(this.lo.length); this.hole = new Uint8Array(this.lo.length);
    for (let s = 0, i = 0; s < this.ns; s++) for (let k = 0; k < this.bw * this.bd; k++, i++) { this.lo[i] = this.y0 + s * this.sh - .01; this.hi[i] = this.y0 + (s + 1) * this.sh + .01; }
    this.halos = [];
  }
  block(x0, z0, x1, z1, y0, y1) {
    const b = this.b, m = this.min, a = Math.max(0, Math.floor((x0 - m[0]) / b + .02)), c = Math.min(this.bw - 1, Math.ceil((x1 - m[0]) / b - .02) - 1), d = Math.max(0, Math.floor((z0 - m[2]) / b + .02)), e = Math.min(this.bd - 1, Math.ceil((z1 - m[2]) / b - .02) - 1);
    const s = Math.max(0, Math.min(this.ns - 1, Math.floor((y0 - this.y0 + .05) / this.sh)));
    for (let z = d; z <= e; z++) for (let x = a; x <= c; x++) { const i = s * this.bw * this.bd + z * this.bw + x; if (y0 <= this.lo[i] + .12) this.lo[i] = Math.max(this.lo[i], y1); else if (y1 >= this.hi[i] - .12) this.hi[i] = Math.min(this.hi[i], y0); }
  }
  open(x0, z0, x1, z1, s) { const b = this.b, m = this.min; for (let z = Math.floor((z0 - m[2]) / b); z < (z1 - m[2]) / b; z++) for (let x = Math.floor((x0 - m[0]) / b); x < (x1 - m[0]) / b; x++) if (x >= 0 && z >= 0 && x < this.bw && z < this.bd) this.hole[s * this.bw * this.bd + z * this.bw + x] = 1; }
  /* i strength, r reach, g group 0..7 */
  light(x, y, z, o = {}) { this.lights.push({ x, y, z, i: o.i ?? 1, r: o.r ?? 7, g: o.g ?? 0, soft: o.soft ?? .25, dir: o.dir }); if (o.halo) this.halos.push([x, y, z, o.halo, o.g ?? 0]); return this; }
  color(g, c, k = 1) { this.col[g] = lin(c).multiplyScalar(k); return this; }
  see(ax, ay, az, bx, by, bz, skipA, skipB) {
    let dx = bx - ax, dy = by - ay, dz = bz - az; const L = Math.sqrt(dx * dx + dy * dy + dz * dz), n = Math.ceil(L / .2); if (L < .3) return 1; dx /= n; dy /= n; dz /= n; const st = L / n;
    const m = this.min, ib = 1 / this.b, A = this.bw * this.bd; let ps = -1;
    for (let i = 0; i <= n; i++) {
      const x = ax + dx * i, y = ay + dy * i, z = az + dz * i, cx = (x - m[0]) * ib | 0, cz = (z - m[2]) * ib | 0; if (cx < 0 || cz < 0 || cx >= this.bw || cz >= this.bd) continue;
      let s = (y - this.y0) / this.sh | 0; if (s < 0) s = 0; if (s >= this.ns) s = this.ns - 1; const k = s * A + cz * this.bw + cx;
      if (ps >= 0 && s !== ps && !this.hole[Math.min(s, ps) * A + cz * this.bw + cx]) return 0; ps = s;
      const t = i * st; if (t < skipA || L - t < skipB) continue; if (y < this.lo[k] || y > this.hi[k]) return 0;
    } return 1;
  }
  bake() {
    const [nx, ny, nz] = this.n, N = nx * ny * nz, E = new Float32Array(N * 8), D = new Float32Array(N * 4), [cx, cy, cz] = this.cell, m = this.min;
    const solid = new Uint8Array(N), A = this.bw * this.bd;
    for (let z = 0, i = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) {
      const wx = m[0] + (x + .5) * cx, wy = m[1] + (y + .5) * cy, wz = m[2] + (z + .5) * cz; const s = Math.max(0, Math.min(this.ns - 1, (wy - this.y0) / this.sh | 0)), k = s * A + Math.min(this.bd - 1, (wz - m[2]) / this.b | 0) * this.bw + Math.min(this.bw - 1, (wx - m[0]) / this.b | 0);
      if (wy < this.lo[k] || wy > this.hi[k]) solid[i] = 1;
    }
    const at = (x, y, z) => (z * ny + y) * nx + x;
    for (const l of this.lights) {
      const x0 = Math.max(0, Math.floor((l.x - l.r - m[0]) / cx)), x1 = Math.min(nx - 1, Math.ceil((l.x + l.r - m[0]) / cx)), z0 = Math.max(0, Math.floor((l.z - l.r - m[2]) / cz)), z1 = Math.min(nz - 1, Math.ceil((l.z + l.r - m[2]) / cz));
      const J = l.soft > 0 ? [[l.soft, 0, 0], [-l.soft * .5, 0, l.soft * .87], [-l.soft * .5, 0, -l.soft * .87]] : [[0, 0, 0]];
      for (let z = z0; z <= z1; z++) for (let y = 0; y < ny; y++) for (let x = x0; x <= x1; x++) {
        const i = at(x, y, z); if (solid[i]) continue; const wx = m[0] + (x + .5) * cx, wy = m[1] + (y + .5) * cy, wz = m[2] + (z + .5) * cz, dx = l.x - wx, dy = l.y - wy, dz = l.z - wz, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); if (d > l.r) continue;
        let f = (1 - (d / l.r) ** 4); f = f * f * l.i * 3 / (d2 + .55); if (l.dir) { const c = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / (d + .001); f *= Math.max(0, Math.min(1, (c - l.dir[3]) / (l.dir[4] - l.dir[3]))); } if (f < .002) continue;
        let v = 0; for (const j of J) v += this.see(l.x + j[0], l.y, l.z + j[2], wx, wy, wz, .4, .25); if (!v) continue; f *= v / J.length;
        E[i * 8 + l.g] += f; const w = f / (d + .001) * (l.dw ?? 1); D[i * 4] += dx * w; D[i * 4 + 1] += dy * w; D[i * 4 + 2] += dz * w; D[i * 4 + 3] += f;
      }
    }
    /* let it bounce between cells that can see each other */
    let S = E.slice(); const nb = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], B = new Float32Array(N * 8), open = new Float32Array(N);
    const link = (x, y, z, k) => { const [a, b, c] = nb[k], X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) return -1; const j = at(X, Y, Z); if (solid[j]) return -1; if (b && this.ns > 1) { const ya = this.y0 + Math.max(0, Math.floor((m[1] + (Math.min(y, Y) + .5) * cy - this.y0) / this.sh)) * this.sh, yb = this.y0 + Math.max(0, Math.floor((m[1] + (Math.max(y, Y) + .5) * cy - this.y0) / this.sh)) * this.sh; if (ya !== yb) return -1; } return j; };
    const L = new Int32Array(N * 6); for (let z = 0, i = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) for (let k = 0; k < 6; k++) { const j = solid[i] ? -1 : link(x, y, z, k); L[i * 6 + k] = j; if (j >= 0) open[i]++; else if (k === 2 || k === 3) open[i] += .6; }
    for (let it = 0; it < 7; it++) { const O = new Float32Array(N * 8); for (let i = 0; i < N; i++) { if (solid[i]) continue; for (let k = 0; k < 6; k++) { const j = L[i * 6 + k]; if (j < 0) continue; for (let g = 0; g < 8; g++) O[i * 8 + g] += S[j * 8 + g]; } for (let g = 0; g < 8; g++) { O[i * 8 + g] *= .158; B[i * 8 + g] += O[i * 8 + g]; } } S = O; }
    for (let i = 0; i < N * 8; i++) E[i] += B[i] * .16;
    /* solid cells borrow from their neighbours so walls have no dark halo */
    for (let z = 0, i = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) if (solid[i]) { let c = 0; for (const [a, b, q] of nb) { const X = x + a, Y = y + b, Z = z + q; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = at(X, Y, Z); if (solid[j]) continue; c++; for (let g = 0; g < 8; g++) E[i * 8 + g] += E[j * 8 + g]; for (let g = 0; g < 4; g++) D[i * 4 + g] += D[j * 4 + g]; open[i] += open[j]; } if (c) { for (let g = 0; g < 8; g++) E[i * 8 + g] /= c; for (let g = 0; g < 4; g++) D[i * 4 + g] /= c; open[i] /= c; } }
    this.scale = 6; const I = new Uint8Array(N * 4), J = new Uint8Array(N * 4), DD = new Uint8Array(N * 4), q = v => Math.min(255, Math.sqrt(v / this.scale) * 255);
    for (let i = 0; i < N; i++) { for (let g = 0; g < 4; g++) { I[i * 4 + g] = q(E[i * 8 + g]); J[i * 4 + g] = q(E[i * 8 + 4 + g]); } const w = D[i * 4 + 3] || 1, k = .85; DD[i * 4] = (D[i * 4] / w * k * .5 + .5) * 255; DD[i * 4 + 1] = (D[i * 4 + 1] / w * k * .5 + .5) * 255; DD[i * 4 + 2] = (D[i * 4 + 2] / w * k * .5 + .5) * 255; DD[i * 4 + 3] = Math.min(255, open[i] / 6 * 255); }
    const tex = d => { const t = new T.Data3DTexture(d, nx, ny, nz); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
    /* nothing past the edge of the box is lit by what's inside it */ if (this.o?.edge === 0) for (let z = 0, k = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, k += 4) if (!x || !z || !y || x === nx - 1 || z === nz - 1 || y === ny - 1) for (let c = 0; c < 4; c++) I[k + c] = J[k + c] = 0;
    this.tex = [tex(I), tex(J), tex(DD)]; this.E = E; this.use(); return this;
  }
  use() {
    [U.uVolI.value, U.uVolJ.value, U.uVolD.value] = this.tex; U.uVolMin.value.set(...this.min); U.uVolInv.value.set(1 / (this.n[0] * this.cell[0]), 1 / (this.n[1] * this.cell[1]), 1 / (this.n[2] * this.cell[2])); U.uVolBias.value = this.cell[0] * .8; G.vol = this; this.tick(0);
  }
  /* how lit is a point, 0..~3. used by things that hunt by sight */
  at(x, y, z) { const [nx, ny, nz] = this.n, c = this.cell, m = this.min, X = Math.max(0, Math.min(nx - 1, (x - m[0]) / c[0] | 0)), Y = Math.max(0, Math.min(ny - 1, (y - m[1]) / c[1] | 0)), Z = Math.max(0, Math.min(nz - 1, (z - m[2]) / c[2] | 0)), i = ((Z * ny + Y) * nx + X) * 8; let s = 0; for (let g = 0; g < 8; g++) s += this.E[i + g] * this.lv[g] * (this.col[g].x + this.col[g].y + this.col[g].z) / 3; return s; }
  set(g, mode, to = 1) { this.mode[g] = mode; this.want[g] = to; if (mode === 'on') this.lv[g] = to; if (mode === 'off') this.want[g] = 0; }
  tick(dt) {
    for (let g = 0; g < 8; g++) {
      const w = this.want[g]; let v = this.lv[g];
      switch (this.mode[g]) {
        case 'on': v = w; break; case 'off': v += (0 - v) * Math.min(1, dt * 14); break; case 'fade': v += (w - v) * Math.min(1, dt * 1.6); break;
        case 'flicker': if ((this.tm[g] -= dt) < 0) { this.tm[g] = Math.random() < .75 ? .03 + Math.random() * .09 : .6 + Math.random() * 2.6; v = Math.random() < .5 ? w : w * (.08 + Math.random() * .6); } break;
        case 'bad': if ((this.tm[g] -= dt) < 0) { this.tm[g] = .03 + Math.random() * .14; v = w * (Math.random() < .55 ? .05 : .4 + Math.random() * .7); } break;
        case 'pulse': this.tm[g] += dt; v = w * (.35 + .65 * (.5 + .5 * Math.sin(this.tm[g] * 2.4))); break;
        case 'alarm': this.tm[g] += dt; v = w * Math.pow(.5 + .5 * Math.sin(this.tm[g] * 5), 2); break;
        case 'candle': this.tm[g] += dt; v = w * (.86 + .1 * Math.sin(this.tm[g] * 11 + g) * Math.sin(this.tm[g] * 7.3) + .07 * Math.sin(this.tm[g] * 23.1 + g * 3)); break;
      }
      this.lv[g] = v; U.uLv.value[g] = v; U.uVG.value[g].copy(this.col[g]).multiplyScalar(v * this.scale || v);
    }
  }
  /* soft glow around each fixture */
  glow() {
    const n = this.halos.length; if (!n) return null; const p = new Float32Array(n * 12), c = new Float32Array(n * 8), h = new Float32Array(n * 8), ix = [];
    this.halos.forEach((a, i) => { for (let k = 0; k < 4; k++) { p.set(a.slice(0, 3), (i * 4 + k) * 3); c.set([k & 1 ? 1 : -1, k & 2 ? 1 : -1], (i * 4 + k) * 2); h.set([a[3], a[4]], (i * 4 + k) * 2); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('c', new T.BufferAttribute(c, 2)); g.setAttribute('h', new T.BufferAttribute(h, 2)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uVG: U.uVG, uFog: U.uFog }, vertexShader: 'attribute vec2 c,h;varying vec2 vc;varying vec3 k;uniform vec3 uVG[8];uniform vec4 uFog;void main(){vc=c;vec4 p=modelViewMatrix*vec4(position,1.);float d=length(p.xyz);k=uVG[int(h.y+.5)]*exp(-d*uFog.x*.6)*.03;p.xyz-=normalize(p.xyz)*.18;p.xy+=c*h.x;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 vc;varying vec3 k;void main(){float d=length(vc);float a=max(0.,1.-d);gl_FragColor=vec4(k*(a*a*a+.6*exp(-d*d*26.)),1.);}' }));
    m.frustumCulled = false; m.renderOrder = 5; return m;
  }
  dispose() { this.tex?.forEach(t => t.dispose()); if (G.vol === this) { G.vol = null; blank(); } }
}
/* games without baked light still need something bound */
let empty;
export function blank() {
  if (!empty) { empty = new T.Data3DTexture(new Uint8Array(32).fill(0), 2, 2, 2); empty.format = T.RGBAFormat; empty.needsUpdate = true; empty.minFilter = empty.magFilter = T.LinearFilter; const d = new Uint8Array(32).fill(128); for (let i = 3; i < 32; i += 4) d[i] = 255; empty.d = new T.Data3DTexture(d, 2, 2, 2); empty.d.format = T.RGBAFormat; empty.d.needsUpdate = true; empty.d.minFilter = empty.d.magFilter = T.LinearFilter; }
  U.uVolI.value = U.uVolJ.value = empty; U.uVolD.value = empty.d; U.uVolMin.value.set(0, 0, 0); U.uVolInv.value.set(.001, .001, .001); G.vol = null; U.uVG.value.forEach(v => v.set(0, 0, 0)); for (let i = 0; i < 8; i++) U.uLv.value[i] = 1;
}
