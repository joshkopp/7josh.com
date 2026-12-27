/* renderer, frame loop, film look. everything else draws into this. */
import * as T from '../three.js';

const V2 = T.Vector2, V3 = T.Vector3, V4 = T.Vector4, C = T.Color;

/* uniforms every material in the collection shares */
export const U = {
  uTime: { value: 0 }, uNoise: { value: null },
  uVolI: { value: null }, uVolJ: { value: null }, uVolD: { value: null },
  uVolMin: { value: new V3() }, uVolInv: { value: new V3(1, 1, 1) }, uVolBias: { value: .3 },
  uVG: { value: Array.from({ length: 8 }, () => new V3()) },
  uAmb: { value: new V3(.02, .02, .025) }, uNear: { value: new T.Vector4(0, 0, 0, .04) }, uSky: { value: new V3() },
  uFogC: { value: new V3() }, uFog: { value: new V4(.03, 1.2, .5, 0) }, /* density, power, how much light tints it, height falloff */
  uWind: { value: new V4(1, 0, .4, 0) }, uPush: { value: Array.from({ length: 6 }, () => new V4(0, 0, 0, 0)) },
  uEye: { value: new V3() }
};

export const G = {
  T, U, r: null, canvas: null, scene: new T.Scene(), cam: new T.PerspectiveCamera(70, 1, .06, 260),
  t: 0, real: 0, dt: 0, frame: 0, game: null, paused: false, manual: false, W: 1, H: 1, q: 2, scale: 1, ms: 16,
  shake: 0, touch: false, phone: false, onFrame: [], onSize: [], stats: { calls: 0, tris: 0 }
};

const LOOK = {
  exposure: 1, contrast: 1.08, sat: .92, lift: [.0, .002, .008], gain: [1.02, 1, .96], grain: .042, vig: .9, ca: .0016, bloom: .55, bloomAt: .9,
  fog: [.035, 1.25, .5, 0], fogColor: [.008, .009, .012], amb: [.018, .018, .024], vol: .5, volStep: 14, fov: 70, halation: .35
};
export const look = { ...LOOK };
/* live effects the games push around */
export const fx = { dread: 0, blink: 0, frost: 0, water: 0, burn: 0, burnIn: 0, fade: 0, fadeC: [0, 0, 0], night: 0, flash: 0, flashC: [1, .95, .85], warp: 0, blur: 0, tilt: 0 };
export function setLook(o = {}) {
  Object.assign(look, LOOK, o);
  U.uFog.value.set(...look.fog); U.uFogC.value.set(...look.fogColor); U.uAmb.value.set(...look.amb); { const n = look.near || 0; U.uNear.value.set(n, n, n * 1.05, .04); }
  G.cam.fov = look.fov; G.cam.updateProjectionMatrix();
  G.scene.background = new C().setRGB(...look.fogColor);
}
export function resetFx() { Object.assign(fx, { dread: 0, blink: 0, frost: 0, water: 0, fade: 0, night: 0, flash: 0, warp: 0, blur: 0, tilt: 0 }); G.shake = 0; }

/* ---------- tiny full screen pass helper ---------- */
const tri = new T.BufferGeometry();
tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const passCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), passMesh = new T.Mesh(tri), passScene = new T.Scene();
passMesh.frustumCulled = false; passScene.add(passMesh);
export const FS_VERT = 'out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export function pass(frag, uniforms, extra = {}) {
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: FS_VERT, fragmentShader: 'precision highp float;in vec2 v;out vec4 o;\n' + frag, uniforms, depthTest: false, depthWrite: false, ...extra });
}
export function draw(mat, target = null) {
  const r = G.r, a = r.autoClear, s = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false;
  passMesh.material = mat; r.setRenderTarget(target); r.render(passScene, passCam);
  r.autoClear = a; r.shadowMap.autoUpdate = s;
}

/* ---------- targets ---------- */
let rt, volA, bl = [];
const hdr = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o });
function targets() {
  const w = Math.max(2, Math.round(G.W * G.scale)), h = Math.max(2, Math.round(G.H * G.scale));
  if (rt && rt.width === w && rt.height === h && rt.samples === [0, 2, 4][G.q]) return;
  rt?.dispose(); rt?.depthTexture?.dispose(); volA?.dispose(); bl.forEach(b => b.dispose());
  rt = hdr(w, h, { depthBuffer: true, samples: [0, 2, 4][G.q] });
  rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  volA = hdr(w / 4, h / 4);
  bl = []; let bw = w / 2, bh = h / 2;
  for (let i = 0; i < 5; i++) { bl.push(hdr(bw, bh)); bw /= 2; bh /= 2; }
}

/* ---------- shaders ---------- */
const NOISE2 = 'float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}\n';
const down = pass(`uniform sampler2D s;uniform vec2 px;uniform float at;
vec3 ok(vec3 c){return c.r>=0.&&c.g>=0.&&c.b>=0.?min(c,vec3(400.)):vec3(0.);}
void main(){vec3 c=texture(s,v).rgb*4.;c+=texture(s,v+px*vec2(-1,-1)).rgb+texture(s,v+px*vec2(1,-1)).rgb+texture(s,v+px*vec2(-1,1)).rgb+texture(s,v+px*vec2(1,1)).rgb;c=ok(c/8.);
if(at>0.){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(at*.6,at*2.2,l);}o=vec4(c,1.);}`, { s: { value: null }, px: { value: new V2() }, at: { value: 0 } });
const up = pass(`uniform sampler2D s;uniform vec2 px;uniform float k;
void main(){vec3 c=texture(s,v+px*vec2(-1,0)).rgb+texture(s,v+px*vec2(1,0)).rgb+texture(s,v+px*vec2(0,-1)).rgb+texture(s,v+px*vec2(0,1)).rgb;c*=2.;
c+=texture(s,v+px*vec2(-1,-1)).rgb+texture(s,v+px*vec2(1,-1)).rgb+texture(s,v+px*vec2(-1,1)).rgb+texture(s,v+px*vec2(1,1)).rgb;o=vec4(c/12.*k,1.);}`,
  { s: { value: null }, px: { value: new V2() }, k: { value: 1 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });

/* light in the air: walks the baked light volume and the torch cone */
const volP = pass(`precision highp sampler3D;
uniform sampler2D uDepth,uNoise;uniform sampler3D uVolI,uVolJ;uniform vec3 uVolMin,uVolInv,uVG[8],uCamP,uTorchP,uTorchD,uTorchC;uniform vec4 uTorchK;uniform mat4 uInv;uniform float uTime,uAmt,uSteps,uHas,uFrame;
${NOISE2}
void main(){float d=texture(uDepth,v).r;vec4 q=uInv*vec4(v*2.-1.,d*2.-1.,1.);vec3 e=q.xyz/q.w,dir=e-uCamP;float L=clamp(length(dir),.001,34.);dir=normalize(dir);dir=mix(dir,vec3(1e-4),lessThan(abs(dir),vec3(1e-4)));
if(uHas>.5){vec3 iv=1./dir,a0=(uVolMin-uCamP)*iv,a1=(uVolMin+1./uVolInv-uCamP)*iv,mx=max(a0,a1);L=min(L,max(0.,min(mx.x,min(mx.y,mx.z)))+2.);}
float n=uSteps,st=L/n,t=st*fract(h12(gl_FragCoord.xy)+uFrame*.618);vec3 a=vec3(0.);
for(float i=0.;i<n;i++){vec3 p=uCamP+dir*t;vec3 c=vec3(0.);
 if(uHas>.5){vec3 g=(p-uVolMin)*uVolInv;if(all(greaterThan(g,vec3(0.)))&&all(lessThan(g,vec3(1.)))){vec4 I=textureLod(uVolI,g,0.),J=textureLod(uVolJ,g,0.);I*=I;J*=J;
 c=I.x*uVG[0]+I.y*uVG[1]+I.z*uVG[2]+I.w*uVG[3]+J.x*uVG[4]+J.y*uVG[5]+J.z*uVG[6]+J.w*uVG[7];c*=.022;}}
 vec3 w=p-uTorchP;float wl=length(w)+.001,cs=dot(w/wl,uTorchD);float k=smoothstep(uTorchK.x,uTorchK.y,cs)/(1.+wl*wl*.22);c+=uTorchC*k;
 float m=textureLod(uNoise,p.xz*.05+vec2(uTime*.006,p.y*.11),0.).r*textureLod(uNoise,p.xy*.043+vec2(p.z*.07,-uTime*.009),0.).r;
 a+=c*(.35+m*2.1)*exp(-t*.045);t+=st;}
a*=st*uAmt;o=vec4(a.r>=0.&&a.g>=0.&&a.b>=0.?min(a,vec3(60.)):vec3(0.),1.);}`,
  { uDepth: { value: null }, uNoise: U.uNoise, uVolI: U.uVolI, uVolJ: U.uVolJ, uVolMin: U.uVolMin, uVolInv: U.uVolInv, uVG: U.uVG, uCamP: { value: new V3() }, uTorchP: { value: new V3() }, uTorchD: { value: new V3(0, 0, -1) }, uTorchC: { value: new V3() }, uTorchK: { value: new V4(.9, .97, 0, 0) }, uInv: { value: new T.Matrix4() }, uTime: U.uTime, uAmt: { value: 1 }, uSteps: { value: 14 }, uHas: { value: 0 }, uFrame: { value: 0 } });
export const torchFog = volP.uniforms;

const comp = pass(`uniform sampler2D s,b,a,uNoise;uniform vec2 px;uniform float uTime,uExp,uCon,uSat,uGrain,uVig,uCA,uBloom,uHal,uDread,uBlink,uFrost,uWater,uBurn,uBurnIn,uFade,uNight,uFlash,uWarp,uBlur,uAsp;uniform vec3 uLift,uGain,uFadeC,uFlashC;
${NOISE2}
vec3 S(vec2 p){vec2 k=px*3.;return textureLod(s,p,0.).rgb+(textureLod(a,p+k,0.).rgb+textureLod(a,p-k,0.).rgb+textureLod(a,p+vec2(k.x,-k.y),0.).rgb+textureLod(a,p-vec2(k.x,-k.y),0.).rgb)*.25;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=v,q=p-.5;float r2=dot(q*vec2(min(uAsp,1.9)/1.6,1.),q*vec2(min(uAsp,1.9)/1.6,1.));
 if(uWater>0.)p+=vec2(sin(p.y*17.+uTime*1.7)+sin(p.y*41.-uTime*2.3)*.4,cos(p.x*15.+uTime*1.3))*.0032*uWater;
 if(uWarp>0.){float w=texture(uNoise,p*.6+uTime*.11).r-.5;p+=q*w*.16*uWarp+vec2(w,0.)*.02*uWarp;}
 float ca=uCA*(1.+uDread*3.+uWarp*9.)*(.35+r2*4.);vec3 c;
 if(uBlur>0.){c=vec3(0.);for(float i=0.;i<9.;i++){float an=i*2.4,ra=sqrt((i+.5)/9.)*uBlur*.018;c+=S(p+vec2(cos(an),sin(an)*uAsp)*ra);}c/=9.;}
 else c=vec3(S(p+q*ca).r,S(p).g,S(p-q*ca).b);
 vec3 bl=texture(b,p).rgb;c+=bl*uBloom;c+=bl*vec3(1.,.22,.05)*uHal*uBloom;
 if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);float br=.5+.5*sin(uTime*7.);c*=uExp;
 float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,uSat*(1.-uDread*.35)));
 c=pow(max(c,vec3(1e-5))/.18,vec3(uCon))*.18;c=aces(c*.92);c=c*uGain+uLift*(1.-c)*(1.-c);
 if(uNight>0.){float g=dot(c,vec3(.3,.6,.1))*1.5+.03;g*=.86+.14*sin(v.y*900.);c=mix(c,vec3(.62,.95,.74)*g,uNight);}
 float vg=1.-smoothstep(.16,.95,r2*(1.15+uDread*(1.+br*.35))*uVig*2.);c*=mix(1.,vg,min(1.,uVig));
 if(uFrost>0.){float n1=texture(uNoise,v*vec2(uAsp,1.)*1.6).r,n2=texture(uNoise,v*vec2(uAsp,1.)*4.7+.3).r,e=max(abs(q.x)*2.,abs(q.y)*2.);float f=smoothstep(1.12-uFrost*.75,1.2-uFrost*.25,e+(n1-.5)*.55+(n2-.5)*.4);c=mix(c,vec3(.80,.88,.95)*(.62+n2*.5),f*.92);}
 c=mix(c,uFlashC,uFlash);
 float gt=floor(uTime*24.);float gr=h12(gl_FragCoord.xy+gt*17.3)+h12(gl_FragCoord.xy*.5+gt*5.1)-1.;l=dot(c,vec3(.33));c+=gr*uGrain*(.35+.65*(1.-l))*(.25+l*2.2);
 if(uBlink>0.){float lid=.5-abs(v.y-.5)+(q.x*q.x)*-.16;float e=mix(-.09,.56,uBlink);c*=smoothstep(e,e+.07,lid);}
 c=mix(c,uFadeC,uFade);
 float bn=max(uBurn,uBurnIn);if(bn>0.){float n=texture(uNoise,v*vec2(uAsp,1.)*.55).r*.62+texture(uNoise,v*vec2(uAsp,1.)*2.3).r*.26+length(q*vec2(uAsp,1.))*.34;float k=bn*1.32;
  float hole=k-n;if(uBurn>0.){float edge=smoothstep(-.10,0.,hole)*(1.-smoothstep(0.,.045,hole));c*=1.-smoothstep(-.16,-.01,hole)*.93;c=mix(c,vec3(0.),step(0.,hole));c+=edge*vec3(1.5,.5,.1)*(.6+.4*h12(gl_FragCoord.xy+gt));}
  else{float edge=smoothstep(-.02,0.,hole)*(1.-smoothstep(0.,.09,hole));c*=step(0.,hole);c*=mix(.1,1.,smoothstep(.0,.2,hole));c+=edge*vec3(1.4,.48,.1);}}
 c+=(h12(gl_FragCoord.xy+.5)-.5)/255.;o=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`,
  { s: { value: null }, b: { value: null }, a: { value: null }, uNoise: U.uNoise, px: { value: new V2() }, uTime: U.uTime, uAsp: { value: 1 }, uExp: { value: 1 }, uCon: { value: 1 }, uSat: { value: 1 }, uGrain: { value: 0 }, uVig: { value: 0 }, uCA: { value: 0 }, uBloom: { value: 0 }, uHal: { value: 0 }, uDread: { value: 0 }, uBlink: { value: 0 }, uFrost: { value: 0 }, uWater: { value: 0 }, uBurn: { value: 0 }, uBurnIn: { value: 0 }, uFade: { value: 0 }, uFadeC: { value: new V3() }, uNight: { value: 0 }, uFlash: { value: 0 }, uFlashC: { value: new V3(1, 1, 1) }, uWarp: { value: 0 }, uBlur: { value: 0 }, uLift: { value: new V3() }, uGain: { value: new V3(1, 1, 1) } });

/* held upright, a screen would only see a slot. open the view up until it's about as wide as it would be on its side */
{ const c = G.cam, up = c.updateProjectionMatrix; c.updateProjectionMatrix = function () { const f = this.fov; if (this.aspect < 1.2 && !this.raw) this.fov = Math.min(102, Math.atan(Math.tan(f * Math.PI / 360) * Math.min(1.95, 1.2 / this.aspect)) * 360 / Math.PI); up.call(this); this.fov = f; }; }

/* ---------- start up ---------- */
export function init(canvas) {
  G.canvas = canvas;
  const r = G.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: !!G.manual });
  r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = false; r.toneMapping = T.NoToneMapping;
  const ua = navigator.userAgent, ipad = /iPad|iPhone|Android/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
  G.touch = ipad || matchMedia('(pointer: coarse)').matches; G.q = ipad ? 1 : 2;
  try { const k = JSON.parse(localStorage.getItem('match20.scale')); if (k && k[0] <= G.q) { G.q = k[0]; G.scale = clamp(k[1], .5, 1); top = clamp(k[2], .5, 1); } } catch (e) { }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); G.lost = true; G.onLost?.(true); }); canvas.addEventListener('webglcontextrestored', () => { G.lost = false; resize(); G.onLost?.(false); });
  makeNoise(); resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
  setLook();
  return r;
}
let maxPx = 0;
export function resize() {
  /* a phone, going by the screen and not the window, because a keyboard can halve the window */ const w = innerWidth, h = innerHeight; G.phone = G.touch && Math.min(screen.width || w, screen.height || h) < 540; { const c = document.documentElement.classList; c.toggle('phone', G.phone); c.toggle('side', w > h); if (G.phone) document.body.classList.add('touch'); }
  const dpr = Math.min(devicePixelRatio || 1, 2);
  maxPx = [0.9e6, 1.75e6, 2.7e6][G.q];
  const full = w * h * dpr * dpr, k = Math.min(1, Math.sqrt(maxPx / full));
  G.W = Math.round(w * dpr * k); G.H = Math.round(h * dpr * k);
  G.r.setSize(G.W, G.H, false); G.canvas.style.width = w + 'px'; G.canvas.style.height = h + 'px';
  G.cam.aspect = w / h; G.cam.updateProjectionMatrix(); targets(); for (const f of G.onSize) f();
}
export function setQuality(q) { G.q = q; G.auto = false; G.scale = 1; resize(); }

/* one tiling noise texture everything samples */
function makeNoise() {
  const N = 256, d = new Uint8Array(N * N * 4), rnd = mulberry(7), g = {};
  const grid = p => g[p] || (g[p] = Float32Array.from({ length: p * p }, rnd));
  const sm = t => t * t * (3 - 2 * t);
  const val = (x, y, p, k) => { const a = grid(p + k * 1000 > 1e6 ? p : p), X = Math.floor(x), Y = Math.floor(y), fx = sm(x - X), fy = sm(y - Y), i = (u, w) => a[((w + p * 4) % p) * p + ((u + p * 4) % p)]; return (i(X, Y) * (1 - fx) + i(X + 1, Y) * fx) * (1 - fy) + (i(X, Y + 1) * (1 - fx) + i(X + 1, Y + 1) * fx) * fy; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = 0, w = .5, s = 0; for (let p = 8; p <= 128; p *= 2) { a += val(x / N * p, y / N * p, p) * w; s += w; w *= .55; } a /= s;
    let b = 0; w = .5; s = 0; for (let p = 4; p <= 64; p *= 2) { b += Math.abs(val(x / N * p + 3.3, y / N * p + 1.7, p) * 2 - 1) * w; s += w; w *= .5; } b /= s;
    const i = (y * N + x) * 4; d[i] = Math.max(0, Math.min(1, (a - .5) * 1.9 + .5)) * 255; d[i + 1] = b * 255; d[i + 2] = rnd() * 255; d[i + 3] = val(x / N * 16, y / N * 16, 16) * 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  U.uNoise.value = t;
}
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- frame ---------- */
const jit = new V3(), keep = new T.Euler(), tmpQ = new T.Quaternion(), tmpM = new T.Matrix4();
export function render() {
  const r = G.r, cam = G.cam, q = cam.quaternion;
  const oq = tmpQ.copy(q);
  if (G.shake > .001 || fx.tilt) { const s = G.shake * .03, t = G.real * 31; keep.set(Math.sin(t) * s, Math.cos(t * 1.3) * s, Math.sin(t * .7) * s * .8 + fx.tilt); q.multiply(new T.Quaternion().setFromEuler(keep)); }
  r.info.reset(); cam.updateMatrixWorld(); U.uEye.value.setFromMatrixPosition(cam.matrixWorld);
  r.setRenderTarget(rt); r.clear(); r.render(G.scene, cam);
  const useVol = look.vol > 0 && G.q > 0;
  if (useVol) {
    const u = volP.uniforms; u.uDepth.value = rt.depthTexture; u.uCamP.value.setFromMatrixPosition(cam.matrixWorld);
    u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); u.uAmt.value = look.vol; u.uSteps.value = look.volStep; u.uHas.value = U.uVolI.value && G.vol ? 1 : 0; u.uFrame.value = G.frame % 64;
    draw(volP, volA);
  } else { r.setRenderTarget(volA); r.setClearColor(0, 1); r.clear(); }
  /* bloom */
  let src = rt; for (let i = 0; i < bl.length; i++) { down.uniforms.s.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.at.value = i ? 0 : look.bloomAt; draw(down, bl[i]); src = bl[i]; }
  for (let i = bl.length - 1; i > 0; i--) { up.uniforms.s.value = bl[i].texture; up.uniforms.px.value.set(1 / bl[i].width, 1 / bl[i].height); up.uniforms.k.value = .8; draw(up, bl[i - 1]); }
  const c = comp.uniforms;
  c.s.value = rt.texture; c.a.value = volA.texture; c.b.value = bl[0].texture; c.uAsp.value = G.W / G.H; c.px.value.set(1 / rt.width, 1 / rt.height); c.uExp.value = look.exposure * (G.bright || 1); c.uCon.value = look.contrast; c.uSat.value = look.sat; c.uGrain.value = look.grain; c.uVig.value = look.vig; c.uCA.value = look.ca; c.uBloom.value = look.bloom * .3; c.uHal.value = look.halation; c.uLift.value.set(...look.lift); c.uGain.value.set(...look.gain);
  c.uDread.value = fx.dread; c.uBlink.value = fx.blink; c.uFrost.value = fx.frost; c.uWater.value = fx.water; c.uBurn.value = fx.burn; c.uBurnIn.value = fx.burnIn; c.uFade.value = fx.fade; c.uFadeC.value.set(...fx.fadeC); c.uNight.value = fx.night; c.uFlash.value = fx.flash; c.uFlashC.value.set(...fx.flashC); c.uWarp.value = fx.warp; c.uBlur.value = fx.blur;
  draw(comp, null);
  G.stats.calls = r.info.render.calls; G.stats.tris = r.info.render.triangles; q.copy(oq);
}
/* draw the scene from another camera into a small texture (mirrors, screens, x-rays) */
export function view(w, h, o = {}) { return new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o }); }
export function renderView(target, cam, scene = G.scene) { const r = G.r, s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; cam.updateMatrixWorld(); r.setRenderTarget(target); r.clear(); r.render(scene, cam); r.shadowMap.autoUpdate = s; r.setRenderTarget(null); }

export function step(dt) {
  G.dt = dt; G.real += dt; G.frame++;
  if (!G.paused) { G.t += dt; U.uTime.value = G.t; }
  G.shake = Math.max(0, G.shake - dt * 1.8 * Math.max(.3, G.shake));
  for (const f of G.onFrame) f(dt);
  if (G.game && !G.paused) G.game.tick(dt);
}
let last = 0, acc = 0, n = 0, cool = 3, bad = 0, top = 1, upAt = -1e9, cap = false, low = false, from = 1;
G.auto = true;
/* remember what this machine can manage, so the picture isn't resized over and over */
const keepScale = () => { try { localStorage.setItem('match20.scale', JSON.stringify([G.q, +G.scale.toFixed(2), +top.toFixed(2)])); } catch (e) { } };
export function settle(k = 2) { acc = n = 0; cool = k; }
export function loop(now) {
  requestAnimationFrame(loop);
  if (G.manual || G.lost) return;
  /* sixty a second is plenty, and it keeps fast screens cool */ if (now - last < 10.5) return;
  const raw = Math.min(250, now - last); last = now; if (document.hidden) return;
  /* one bad frame shouldn't end the night */ try { step(Math.min(.05, raw / 1000 || .016)); render(); } catch (e) { if (bad++ < 5) console.error(e); }
  /* keep it smooth: trade resolution before frames */
  if (raw < 200) { acc += raw; n++; }
  if (n >= 45) {
    G.ms = acc / n; acc = n = 0; cool--; const thirty = G.ms > 31.4 && G.ms < 35.6; if (cap && G.ms < 26) cap = false;
    if (G.auto && cool <= 0) {
      /* a phone saving its battery draws thirty a second whatever it's given. if a much smaller picture made no difference, have the big one back */ if (thirty && !cap && G.scale <= .62) { cap = true; low = false; G.scale = from; targets(); cool = 6; keepScale(); return; } if (cap && G.ms < 37) return; if (G.ms <= 21) low = false; else if (!low) { low = true; from = G.scale; }
      if (G.ms > 21 && G.scale > .5) { if (G.frame - upAt < 1500) top = Math.max(.5, G.scale - .1); G.scale = Math.max(.5, G.scale - (G.ms > 30 ? .2 : .1)); targets(); cool = 3; keepScale(); }
      else if (G.ms > 26 && G.scale <= .5 && G.q > 0) { G.q--; G.scale = .8; top = 1; resize(); cool = 5; keepScale(); }
      else if (G.ms < 17.4 && G.scale + .1 <= top + .01) { G.scale = Math.min(1, G.scale + .1); upAt = G.frame; targets(); cool = 12; keepScale(); }
    }
  }
}
/* throw away everything a game made */
export function wipe(root = G.scene) {
  const seen = new Set();
  root.traverse(o => { if (o.geometry && !o.geometry.keep) seen.add(o.geometry); const m = o.material; if (m) for (const x of Array.isArray(m) ? m : [m]) if (!x.keep) seen.add(x); if (o.isInstancedMesh || o.skeleton) seen.add(o.skeleton || o); });
  root.clear(); seen.forEach(x => { for (const k of ['map', 'emissiveMap']) { const t = x[k]; if (t?.isCanvasTexture && !t.keep) t.dispose(); } x.dispose?.(); });
}
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
