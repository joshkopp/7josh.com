var Nf=0,mu=1,Uf=2;var Xs=1,Ff=2,Vr=3,wi=0,en=1,In=2,Ys=0,_s=1,$t=2,gu=3,xu=4,Of=5;var $s=100,Bf=101,kf=102,zf=103,Hf=104,Gf=200,Vf=201,Wf=202,qf=203,_u=204,yu=205,Xf=206,Yf=207,$f=208,Zf=209,Jf=210,Kf=211,jf=212,Qf=213,ep=214,yl=0,vl=1,Ml=2,Cr=3,Sl=4,bl=5,El=6,Tl=7,ec=0,tp=1,np=2,Ai=0,vu=1,Mu=2,Su=3,ia=4,bu=5,Eu=6,Tu=7;var wu=300,Zs=301,Wr=302,tc=303,nc=304,hi=1e3,Si=1001,wl=1002,hn=1003,ip=1004;var sa=1005;var Cn=1006,ic=1007;var Zi=1008;var Un=1009,Au=1010,Ru=1011,qr=1012,sc=1013,di=1014,jn=1015,fi=1016,rc=1017,oc=1018,Js=1020,Cu=35902,Pu=35899,Iu=1021,Lu=1022,pi=1023,Wi=1026,Ji=1027,ac=1028,lc=1029,ys=1030,cc=1031;var hc=1033,ra=33776,oa=33777,aa=33778,la=33779,uc=35840,dc=35841,fc=35842,pc=35843,mc=36196,gc=37492,xc=37496,_c=37488,yc=37489,ca=37490,vc=37491,Mc=37808,Sc=37809,bc=37810,Ec=37811,Tc=37812,wc=37813,Ac=37814,Rc=37815,Cc=37816,Pc=37817,Ic=37818,Lc=37819,Dc=37820,Nc=37821,Uc=36492,Fc=36494,Oc=36495,Bc=36283,kc=36284,ha=36285,zc=36286;var So=2300,Al=2301,xl=2302,iu=2303,su=2400,ru=2401,ou=2402;var sp=3200;var ua=0,rp=1,Ki="",It="srgb",bo="srgb-linear",Eo="linear",Et="srgb";var _l=7680;var op=519,ap=512,lp=513,cp=514,Du=515,hp=516,up=517,Nu=518,Uu=519,Fu=35044,Ks=35048;var Ou="300 es",Jn=2e3,Pr=2001;function _0(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function y0(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function To(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function dp(){let n=To("canvas");return n.style.display="block",n}var Kd={},Ir=null;function wo(...n){let e="THREE."+n.shift();Ir?Ir("log",e,...n):console.log(e,...n)}function fp(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ye(...n){n=fp(n);let e="THREE."+n.shift();if(Ir)Ir("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function $e(...n){n=fp(n);let e="THREE."+n.shift();if(Ir)Ir("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ks(...n){let e=n.join(" ");e in Kd||(Kd[e]=!0,Ye(...n))}function pp(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var mp={[yl]:yl,[Ml]:El,[Sl]:Sl,[Cr]:bl,[vl]:vl,[El]:Ml,[Tl]:Tl,[bl]:Cr},bi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Mn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ih=Math.PI/180,Rl=180/Math.PI;function vs(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Mn[n&255]+Mn[n>>8&255]+Mn[n>>16&255]+Mn[n>>24&255]+"-"+Mn[e&255]+Mn[e>>8&255]+"-"+Mn[e>>16&15|64]+Mn[e>>24&255]+"-"+Mn[t&63|128]+Mn[t>>8&255]+"-"+Mn[t>>16&255]+Mn[t>>24&255]+Mn[i&255]+Mn[i>>8&255]+Mn[i>>16&255]+Mn[i>>24&255]).toLowerCase()}function ot(n,e,t){return Math.max(e,Math.min(t,n))}function v0(n,e){return(n%e+e)%e}function Lh(n,e,t){return(1-t)*n+t*e}function gp(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Hc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function xp(n,e){if(e.constructor===Float32Array)return n;let t=Hc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function _p(n,e){if(e.constructor===Float32Array)return n;let t=Hc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var Vu=class Vu{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Vu.prototype.isVector2=!0;var oe=Vu,At=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[o+0],f=r[o+1],p=r[o+2],M=r[o+3];if(u!==M||l!==d||c!==f||h!==p){let m=l*d+c*f+h*p+u*M;m<0&&(d=-d,f=-f,p=-p,M=-M,m=-m);let g=1-a;if(m<.9995){let y=Math.acos(m),v=Math.sin(y);g=Math.sin(g*y)/v,a=Math.sin(a*y)/v,l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+M*a}else{l=l*g+d*a,c=c*g+f*a,h=h*g+p*a,u=u*g+M*a;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return e[t]=a*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-a*f,e[t+2]=c*p+h*f+a*d-l*u,e[t+3]=h*p-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),u=a(r/2),d=l(i/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Ye("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>u){let f=2*Math.sqrt(1+i-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-i-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Wu=class Wu{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(jd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(jd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),u=2*(r*i-o*t);return this.x=t+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Dh.copy(this).projectOnVector(e),this.sub(Dh)}reflect(e){return this.sub(Dh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Wu.prototype.isVector3=!0;var I=Wu,Dh=new I,jd=new At,qu=class qu{constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],p=i[8],M=s[0],m=s[3],g=s[6],y=s[1],v=s[4],S=s[7],A=s[2],T=s[5],_=s[8];return r[0]=o*M+a*y+l*A,r[3]=o*m+a*v+l*T,r[6]=o*g+a*S+l*_,r[1]=c*M+h*y+u*A,r[4]=c*m+h*v+u*T,r[7]=c*g+h*S+u*_,r[2]=d*M+f*y+p*A,r[5]=d*m+f*v+p*T,r[8]=d*g+f*S+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,p=t*u+i*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/p;return e[0]=u*M,e[1]=(s*c-h*i)*M,e[2]=(a*i-s*o)*M,e[3]=d*M,e[4]=(h*t-s*l)*M,e[5]=(s*r-a*t)*M,e[6]=f*M,e[7]=(i*l-c*t)*M,e[8]=(o*t-i*r)*M,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return ks("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Nh.makeScale(e,t)),this}rotate(e){return ks("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Nh.makeRotation(-e)),this}translate(e,t){return ks("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Nh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};qu.prototype.isMatrix3=!0;var Ke=qu,Nh=new Ke,Qd=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ef=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function M0(){let n={enabled:!0,workingColorSpace:bo,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Et&&(s.r=Vi(s.r),s.g=Vi(s.g),s.b=Vi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Et&&(s.r=Rr(s.r),s.g=Rr(s.g),s.b=Rr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ki?Eo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[bo]:{primaries:e,whitePoint:i,transfer:Eo,toXYZ:Qd,fromXYZ:ef,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:It},outputColorSpaceConfig:{drawingBufferColorSpace:It}},[It]:{primaries:e,whitePoint:i,transfer:Et,toXYZ:Qd,fromXYZ:ef,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:It}}}),n}var mt=M0();function Vi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Rr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var hr,Cl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{hr===void 0&&(hr=To("canvas")),hr.width=e.width,hr.height=e.height;let s=hr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=hr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=To("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Vi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Vi(t[i]/255)*255):t[i]=Vi(t[i]);return{data:t,width:e.width,height:e.height}}else return Ye("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},S0=0,Lr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:S0++}),this.uuid=vs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Uh(s[o].image)):r.push(Uh(s[o]))}else r=Uh(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Uh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Cl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ye("Texture: Unable to serialize Texture."),{})}var b0=0,Fh=new I,Pn=class n extends bi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Si,s=Si,r=Cn,o=Zi,a=pi,l=Un,c=n.DEFAULT_ANISOTROPY,h=Ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:b0++}),this.uuid=vs(),this.name="",this.source=new Lr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Fh).x}get height(){return this.source.getSize(Fh).y}get depth(){return this.source.getSize(Fh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Ye(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ye(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==wu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case hi:e.x=e.x-Math.floor(e.x);break;case Si:e.x=e.x<0?0:1;break;case wl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case hi:e.y=e.y-Math.floor(e.y);break;case Si:e.y=e.y<0?0:1;break;case wl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Pn.DEFAULT_IMAGE=null;Pn.DEFAULT_MAPPING=wu;Pn.DEFAULT_ANISOTROPY=1;var Xu=class Xu{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],M=l[2],m=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-M)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+M)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(c+1)/2,S=(f+1)/2,A=(g+1)/2,T=(h+d)/4,_=(u+M)/4,b=(p+m)/4;return v>S&&v>A?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=T/i,r=_/i):S>A?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=T/s,r=b/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=_/r,s=b/r),this.set(i,s,r,t),this}let y=Math.sqrt((m-p)*(m-p)+(u-M)*(u-M)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-M)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Xu.prototype.isVector4=!0;var Dt=Xu,Pl=class extends bi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Dt(0,0,e,t),this.scissorTest=!1,this.viewport=new Dt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Pn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Lr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gn=class extends Pl{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ao=class extends Pn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=hn,this.minFilter=hn,this.wrapR=Si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Il=class extends Pn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=hn,this.minFilter=hn,this.wrapR=Si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ql=class Ql{constructor(e,t,i,s,r,o,a,l,c,h,u,d,f,p,M,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,u,d,f,p,M,m)}set(e,t,i,s,r,o,a,l,c,h,u,d,f,p,M,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=M,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ql().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/ur.setFromMatrixColumn(e,0).length(),r=1/ur.setFromMatrixColumn(e,1).length(),o=1/ur.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,p=a*h,M=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-M*c,t[9]=-a*l,t[2]=M-d*c,t[6]=p+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,M=c*u;t[0]=d+M*a,t[4]=p*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-p,t[6]=M+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,M=c*u;t[0]=d-M*a,t[4]=-o*u,t[8]=p+f*a,t[1]=f+p*a,t[5]=o*h,t[9]=M-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,p=a*h,M=a*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+M,t[1]=l*u,t[5]=M*c+d,t[9]=f*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,p=a*l,M=a*c;t[0]=l*h,t[4]=M-d*u,t[8]=p*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-M*u}else if(e.order==="XZY"){let d=o*l,f=o*c,p=a*l,M=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+M,t[5]=o*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=a*h,t[10]=M*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(E0,e,T0)}lookAt(e,t,i){let s=this.elements;return zn.subVectors(e,t),zn.lengthSq()===0&&(zn.z=1),zn.normalize(),os.crossVectors(i,zn),os.lengthSq()===0&&(Math.abs(i.z)===1?zn.x+=1e-4:zn.z+=1e-4,zn.normalize(),os.crossVectors(i,zn)),os.normalize(),Va.crossVectors(zn,os),s[0]=os.x,s[4]=Va.x,s[8]=zn.x,s[1]=os.y,s[5]=Va.y,s[9]=zn.y,s[2]=os.z,s[6]=Va.z,s[10]=zn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],p=i[2],M=i[6],m=i[10],g=i[14],y=i[3],v=i[7],S=i[11],A=i[15],T=s[0],_=s[4],b=s[8],L=s[12],C=s[1],D=s[5],z=s[9],W=s[13],R=s[2],B=s[6],U=s[10],O=s[14],Z=s[3],V=s[7],K=s[11],ne=s[15];return r[0]=o*T+a*C+l*R+c*Z,r[4]=o*_+a*D+l*B+c*V,r[8]=o*b+a*z+l*U+c*K,r[12]=o*L+a*W+l*O+c*ne,r[1]=h*T+u*C+d*R+f*Z,r[5]=h*_+u*D+d*B+f*V,r[9]=h*b+u*z+d*U+f*K,r[13]=h*L+u*W+d*O+f*ne,r[2]=p*T+M*C+m*R+g*Z,r[6]=p*_+M*D+m*B+g*V,r[10]=p*b+M*z+m*U+g*K,r[14]=p*L+M*W+m*O+g*ne,r[3]=y*T+v*C+S*R+A*Z,r[7]=y*_+v*D+S*B+A*V,r[11]=y*b+v*z+S*U+A*K,r[15]=y*L+v*W+S*O+A*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],M=e[7],m=e[11],g=e[15],y=l*f-c*d,v=a*f-c*u,S=a*d-l*u,A=o*f-c*h,T=o*d-l*h,_=o*u-a*h;return t*(M*y-m*v+g*S)-i*(p*y-m*A+g*T)+s*(p*v-M*A+g*_)-r*(p*S-M*T+m*_)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],M=e[13],m=e[14],g=e[15],y=t*a-i*o,v=t*l-s*o,S=t*c-r*o,A=i*l-s*a,T=i*c-r*a,_=s*c-r*l,b=h*M-u*p,L=h*m-d*p,C=h*g-f*p,D=u*m-d*M,z=u*g-f*M,W=d*g-f*m,R=y*W-v*z+S*D+A*C-T*L+_*b;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/R;return e[0]=(a*W-l*z+c*D)*B,e[1]=(s*z-i*W-r*D)*B,e[2]=(M*_-m*T+g*A)*B,e[3]=(d*T-u*_-f*A)*B,e[4]=(l*C-o*W-c*L)*B,e[5]=(t*W-s*C+r*L)*B,e[6]=(m*S-p*_-g*v)*B,e[7]=(h*_-d*S+f*v)*B,e[8]=(o*z-a*C+c*b)*B,e[9]=(i*C-t*z-r*b)*B,e[10]=(p*T-M*S+g*y)*B,e[11]=(u*S-h*T-f*y)*B,e[12]=(a*L-o*D-l*b)*B,e[13]=(t*D-i*L+s*b)*B,e[14]=(M*v-p*A-m*y)*B,e[15]=(h*A-u*v+d*y)*B,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,p=r*u,M=o*h,m=o*u,g=a*u,y=l*c,v=l*h,S=l*u,A=i.x,T=i.y,_=i.z;return s[0]=(1-(M+g))*A,s[1]=(f+S)*A,s[2]=(p-v)*A,s[3]=0,s[4]=(f-S)*T,s[5]=(1-(d+g))*T,s[6]=(m+y)*T,s[7]=0,s[8]=(p+v)*_,s[9]=(m-y)*_,s[10]=(1-(d+M))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=ur.set(s[0],s[1],s[2]).length(),a=ur.set(s[4],s[5],s[6]).length(),l=ur.set(s[8],s[9],s[10]).length();r<0&&(o=-o),oi.copy(this);let c=1/o,h=1/a,u=1/l;return oi.elements[0]*=c,oi.elements[1]*=c,oi.elements[2]*=c,oi.elements[4]*=h,oi.elements[5]*=h,oi.elements[6]*=h,oi.elements[8]*=u,oi.elements[9]*=u,oi.elements[10]*=u,t.setFromRotationMatrix(oi),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=Jn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),d=(t+e)/(t-e),f=(i+s)/(i-s),p,M;if(l)p=r/(o-r),M=o*r/(o-r);else if(a===Jn)p=-(o+r)/(o-r),M=-2*o*r/(o-r);else if(a===Pr)p=-o/(o-r),M=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Jn,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),d=-(t+e)/(t-e),f=-(i+s)/(i-s),p,M;if(l)p=1/(o-r),M=o/(o-r);else if(a===Jn)p=-2/(o-r),M=-(o+r)/(o-r);else if(a===Pr)p=-1/(o-r),M=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Ql.prototype.isMatrix4=!0;var lt=Ql,ur=new I,oi=new lt,E0=new I(0,0,0),T0=new I(1,1,1),os=new I,Va=new I,zn=new I,tf=new lt,nf=new At,mn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ye("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return tf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(tf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return nf.setFromEuler(this),this.setFromQuaternion(nf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mn.DEFAULT_ORDER="XYZ";var Ro=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},w0=0,sf=new I,dr=new At,Oi=new lt,Wa=new I,co=new I,A0=new I,R0=new At,rf=new I(1,0,0),of=new I(0,1,0),af=new I(0,0,1),lf={type:"added"},C0={type:"removed"},fr={type:"childadded",child:null},Oh={type:"childremoved",child:null},kt=class n extends bi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=vs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new I,t=new mn,i=new At,s=new I(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new Ke}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ro,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return dr.setFromAxisAngle(e,t),this.quaternion.multiply(dr),this}rotateOnWorldAxis(e,t){return dr.setFromAxisAngle(e,t),this.quaternion.premultiply(dr),this}rotateX(e){return this.rotateOnAxis(rf,e)}rotateY(e){return this.rotateOnAxis(of,e)}rotateZ(e){return this.rotateOnAxis(af,e)}translateOnAxis(e,t){return sf.copy(e).applyQuaternion(this.quaternion),this.position.add(sf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(rf,e)}translateY(e){return this.translateOnAxis(of,e)}translateZ(e){return this.translateOnAxis(af,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Oi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Wa.copy(e):Wa.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),co.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Oi.lookAt(co,Wa,this.up):Oi.lookAt(Wa,co,this.up),this.quaternion.setFromRotationMatrix(Oi),s&&(Oi.extractRotation(s.matrixWorld),dr.setFromRotationMatrix(Oi),this.quaternion.premultiply(dr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?($e("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lf),fr.child=e,this.dispatchEvent(fr),fr.child=null):$e("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(C0),Oh.child=e,this.dispatchEvent(Oh),Oh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Oi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Oi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Oi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lf),fr.child=e,this.dispatchEvent(fr),fr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(co,e,A0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(co,R0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),p=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};kt.DEFAULT_UP=new I(0,1,0);kt.DEFAULT_MATRIX_AUTO_UPDATE=!0;kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ft=class extends kt{constructor(){super(),this.isGroup=!0,this.type="Group"}},P0={type:"move"},Dr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ft,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ft,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ft,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let M of e.hand.values()){let m=t.getJointPose(M,i),g=this._getHandJoint(c,M);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(P0)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Ft;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},yp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},as={h:0,s:0,l:0},qa={h:0,s:0,l:0};function Bh(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Le=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,mt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=mt.workingColorSpace){return this.r=e,this.g=t,this.b=i,mt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=mt.workingColorSpace){if(e=v0(e,1),t=ot(t,0,1),i=ot(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Bh(o,r,e+1/3),this.g=Bh(o,r,e),this.b=Bh(o,r,e-1/3)}return mt.colorSpaceToWorking(this,s),this}setStyle(e,t=It){function i(r){r!==void 0&&parseFloat(r)<1&&Ye("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ye("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ye("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){let i=yp[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ye("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Vi(e.r),this.g=Vi(e.g),this.b=Vi(e.b),this}copyLinearToSRGB(e){return this.r=Rr(e.r),this.g=Rr(e.g),this.b=Rr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return mt.workingToColorSpace(Sn.copy(this),e),Math.round(ot(Sn.r*255,0,255))*65536+Math.round(ot(Sn.g*255,0,255))*256+Math.round(ot(Sn.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=mt.workingColorSpace){mt.workingToColorSpace(Sn.copy(this),t);let i=Sn.r,s=Sn.g,r=Sn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=mt.workingColorSpace){return mt.workingToColorSpace(Sn.copy(this),t),e.r=Sn.r,e.g=Sn.g,e.b=Sn.b,e}getStyle(e=It){mt.workingToColorSpace(Sn.copy(this),e);let t=Sn.r,i=Sn.g,s=Sn.b;return e!==It?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(as),this.setHSL(as.h+e,as.s+t,as.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(as),e.getHSL(qa);let i=Lh(as.h,qa.h,t),s=Lh(as.s,qa.s,t),r=Lh(as.l,qa.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Sn=new Le;Le.NAMES=yp;var Co=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Le(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},zs=class extends kt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mn,this.environmentIntensity=1,this.environmentRotation=new mn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ai=new I,Bi=new I,kh=new I,ki=new I,pr=new I,mr=new I,cf=new I,zh=new I,Hh=new I,Gh=new I,Vh=new Dt,Wh=new Dt,qh=new Dt,Gi=class n{constructor(e=new I,t=new I,i=new I){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),ai.subVectors(e,t),s.cross(ai);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){ai.subVectors(s,t),Bi.subVectors(i,t),kh.subVectors(e,t);let o=ai.dot(ai),a=ai.dot(Bi),l=ai.dot(kh),c=Bi.dot(Bi),h=Bi.dot(kh),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,p=(o*h-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,ki)===null?!1:ki.x>=0&&ki.y>=0&&ki.x+ki.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,ki)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ki.x),l.addScaledVector(o,ki.y),l.addScaledVector(a,ki.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Vh.setScalar(0),Wh.setScalar(0),qh.setScalar(0),Vh.fromBufferAttribute(e,t),Wh.fromBufferAttribute(e,i),qh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Vh,r.x),o.addScaledVector(Wh,r.y),o.addScaledVector(qh,r.z),o}static isFrontFacing(e,t,i,s){return ai.subVectors(i,t),Bi.subVectors(e,t),ai.cross(Bi).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ai.subVectors(this.c,this.b),Bi.subVectors(this.a,this.b),ai.cross(Bi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;pr.subVectors(s,i),mr.subVectors(r,i),zh.subVectors(e,i);let l=pr.dot(zh),c=mr.dot(zh);if(l<=0&&c<=0)return t.copy(i);Hh.subVectors(e,s);let h=pr.dot(Hh),u=mr.dot(Hh);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(pr,o);Gh.subVectors(e,r);let f=pr.dot(Gh),p=mr.dot(Gh);if(p>=0&&f<=p)return t.copy(r);let M=f*c-l*p;if(M<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(i).addScaledVector(mr,a);let m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return cf.subVectors(r,s),a=(u-h)/(u-h+(f-p)),t.copy(s).addScaledVector(cf,a);let g=1/(m+M+d);return o=M*g,a=d*g,t.copy(i).addScaledVector(pr,o).addScaledVector(mr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ei=class{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(li.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(li.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=li.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,li):li.fromBufferAttribute(r,o),li.applyMatrix4(e.matrixWorld),this.expandByPoint(li);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Xa.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Xa.copy(i.boundingBox)),Xa.applyMatrix4(e.matrixWorld),this.union(Xa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,li),li.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ho),Ya.subVectors(this.max,ho),gr.subVectors(e.a,ho),xr.subVectors(e.b,ho),_r.subVectors(e.c,ho),ls.subVectors(xr,gr),cs.subVectors(_r,xr),Ns.subVectors(gr,_r);let t=[0,-ls.z,ls.y,0,-cs.z,cs.y,0,-Ns.z,Ns.y,ls.z,0,-ls.x,cs.z,0,-cs.x,Ns.z,0,-Ns.x,-ls.y,ls.x,0,-cs.y,cs.x,0,-Ns.y,Ns.x,0];return!Xh(t,gr,xr,_r,Ya)||(t=[1,0,0,0,1,0,0,0,1],!Xh(t,gr,xr,_r,Ya))?!1:($a.crossVectors(ls,cs),t=[$a.x,$a.y,$a.z],Xh(t,gr,xr,_r,Ya))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,li).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(li).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},zi=[new I,new I,new I,new I,new I,new I,new I,new I],li=new I,Xa=new Ei,gr=new I,xr=new I,_r=new I,ls=new I,cs=new I,Ns=new I,ho=new I,Ya=new I,$a=new I,Us=new I;function Xh(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Us.fromArray(n,r);let a=s.x*Math.abs(Us.x)+s.y*Math.abs(Us.y)+s.z*Math.abs(Us.z),l=e.dot(Us),c=t.dot(Us),h=i.dot(Us);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Kt=new I,Za=new oe,I0=0,Bt=class extends bi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:I0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Fu,this.updateRanges=[],this.gpuType=jn,this.version=0,this._normalizationScale=e!==void 0?Hc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Za.fromBufferAttribute(this,t),Za.applyMatrix3(e),this.setXY(t,Za.x,Za.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix3(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix4(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyNormalMatrix(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.transformDirection(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):xp(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):_p(e,this.array)}};var Po=class extends Bt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Io=class extends Bt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Ze=class extends Bt{constructor(e,t,i){super(new Float32Array(e),t,i)}},L0=new Ei,uo=new I,Yh=new I,qi=class{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):L0.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;uo.subVectors(e,this.center);let t=uo.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(uo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Yh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(uo.copy(e.center).add(Yh)),this.expandByPoint(uo.copy(e.center).sub(Yh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},D0=0,Zn=new lt,$h=new kt,yr=new I,Hn=new Ei,fo=new Ei,cn=new I,Tt=class n extends bi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:D0++}),this.uuid=vs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(_0(e)?Io:Po)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ke().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Zn.makeRotationFromQuaternion(e),this.applyMatrix4(Zn),this}rotateX(e){return Zn.makeRotationX(e),this.applyMatrix4(Zn),this}rotateY(e){return Zn.makeRotationY(e),this.applyMatrix4(Zn),this}rotateZ(e){return Zn.makeRotationZ(e),this.applyMatrix4(Zn),this}translate(e,t,i){return Zn.makeTranslation(e,t,i),this.applyMatrix4(Zn),this}scale(e,t,i){return Zn.makeScale(e,t,i),this.applyMatrix4(Zn),this}lookAt(e){return $h.lookAt(e),$h.updateMatrix(),this.applyMatrix4($h.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(yr).negate(),this.translate(yr.x,yr.y,yr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ze(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ye("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ei);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){$e("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Hn.setFromBufferAttribute(r),this.morphTargetsRelative?(cn.addVectors(this.boundingBox.min,Hn.min),this.boundingBox.expandByPoint(cn),cn.addVectors(this.boundingBox.max,Hn.max),this.boundingBox.expandByPoint(cn)):(this.boundingBox.expandByPoint(Hn.min),this.boundingBox.expandByPoint(Hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&$e('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){$e("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){let i=this.boundingSphere.center;if(Hn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];fo.setFromBufferAttribute(a),this.morphTargetsRelative?(cn.addVectors(Hn.min,fo.min),Hn.expandByPoint(cn),cn.addVectors(Hn.max,fo.max),Hn.expandByPoint(cn)):(Hn.expandByPoint(fo.min),Hn.expandByPoint(fo.max))}Hn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)cn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(cn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)cn.fromBufferAttribute(a,c),l&&(yr.fromBufferAttribute(e,c),cn.add(yr)),s=Math.max(s,i.distanceToSquared(cn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&$e('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){$e("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Bt(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let L=0;L<i.count;L++)a[L]=new I,l[L]=new I;let h=new I,u=new I,d=new I,f=new oe,p=new oe,M=new oe,m=new I,g=new I;function y(L,C,D){c[L]=c[C]=c[D]=1,h.fromBufferAttribute(i,L),u.fromBufferAttribute(i,C),d.fromBufferAttribute(i,D),f.fromBufferAttribute(r,L),p.fromBufferAttribute(r,C),M.fromBufferAttribute(r,D),u.sub(h),d.sub(h),p.sub(f),M.sub(f);let z=1/(p.x*M.y-M.x*p.y);isFinite(z)&&(m.copy(u).multiplyScalar(M.y).addScaledVector(d,-p.y).multiplyScalar(z),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-M.x).multiplyScalar(z),a[L].add(m),a[C].add(m),a[D].add(m),l[L].add(g),l[C].add(g),l[D].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let L=0,C=v.length;L<C;++L){let D=v[L],z=D.start,W=D.count;for(let R=z,B=z+W;R<B;R+=3)y(e.getX(R+0),e.getX(R+1),e.getX(R+2))}let S=new I,A=new I,T=new I,_=new I;function b(L){T.fromBufferAttribute(s,L),_.copy(T);let C=a[L];S.copy(C),S.sub(T.multiplyScalar(T.dot(C))).normalize(),A.crossVectors(_,C);let z=A.dot(l[L])<0?-1:1;o.setXYZW(L,S.x,S.y,S.z,z)}for(let L=0,C=i.count;L<C;++L)c[L]&&b(L);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Bt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let s=new I,r=new I,o=new I,a=new I,l=new I,c=new I,h=new I,u=new I;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),M=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,M),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,M),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(M,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)cn.fromBufferAttribute(e,t),cn.normalize(),e.setXYZ(t,cn.x,cn.y,cn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let M=0,m=l.length;M<m;M++){a.isInterleavedBufferAttribute?f=l[M]*a.data.stride+a.offset:f=l[M]*h;for(let g=0;g<h;g++)d[p++]=c[f++]}return new Bt(d,h,u)}if(this.index===null)return Ye("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Lo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Fu,this.updateRanges=[],this.version=0,this.uuid=vs()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=hf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=hf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function hf(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=vs()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var Rn=new I,Nr=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?Hc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Rn.fromBufferAttribute(this,t),Rn.applyMatrix4(e),this.setXYZ(t,Rn.x,Rn.y,Rn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Rn.fromBufferAttribute(this,t),Rn.applyNormalMatrix(e),this.setXYZ(t,Rn.x,Rn.y,Rn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Rn.fromBufferAttribute(this,t),Rn.transformDirection(e),this.setXYZ(t,Rn.x,Rn.y,Rn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){wo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Bt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){wo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):xp(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):_p(e,this.data.array)}},Zh=new I,N0=new I,U0=new Ke,ci=class{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Zh.subVectors(i,t).cross(N0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Zh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||U0.getNormalMatrix(e),s=this.coplanarPoint(Zh).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},F0=0,ui=class extends bi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=vs(),this.name="",this.type="Material",this.blending=_s,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_u,this.blendDst=yu,this.blendEquation=$s,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Le(0,0,0),this.blendAlpha=0,this.depthFunc=Cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=op,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_l,this.stencilZFail=_l,this.stencilZPass=_l,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Ye(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ye(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Le().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new ci().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new oe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new oe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Kn=class extends ui{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Le(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},vr,po=new I,Mr=new I,Sr=new I,br=new oe,mo=new oe,vp=new lt,Ja=new I,go=new I,Ka=new I,uf=new oe,Jh=new oe,df=new oe,Ti=class extends kt{constructor(e=new Kn){if(super(),this.isSprite=!0,this.type="Sprite",vr===void 0){vr=new Tt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Lo(t,5);vr.setIndex([0,1,2,0,2,3]),vr.setAttribute("position",new Nr(i,3,0,!1)),vr.setAttribute("uv",new Nr(i,2,3,!1))}this.geometry=vr,this.material=e,this.center=new oe(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&$e('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Mr.setFromMatrixScale(this.matrixWorld),vp.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Sr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Mr.multiplyScalar(-Sr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;ja(Ja.set(-.5,-.5,0),Sr,o,Mr,s,r),ja(go.set(.5,-.5,0),Sr,o,Mr,s,r),ja(Ka.set(.5,.5,0),Sr,o,Mr,s,r),uf.set(0,0),Jh.set(1,0),df.set(1,1);let a=e.ray.intersectTriangle(Ja,go,Ka,!1,po);if(a===null&&(ja(go.set(-.5,.5,0),Sr,o,Mr,s,r),Jh.set(0,1),a=e.ray.intersectTriangle(Ja,Ka,go,!1,po),a===null))return;let l=e.ray.origin.distanceTo(po);l<e.near||l>e.far||t.push({distance:l,point:po.clone(),uv:Gi.getInterpolation(po,Ja,go,Ka,uf,Jh,df,new oe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ja(n,e,t,i,s,r){br.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(mo.x=r*br.x-s*br.y,mo.y=s*br.x+r*br.y):mo.copy(br),n.copy(e),n.x+=mo.x,n.y+=mo.y,n.applyMatrix4(vp)}var Hi=new I,Kh=new I,Qa=new I,el=new I,Do=class{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Hi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Hi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Hi.copy(this.origin).addScaledVector(this.direction,t),Hi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Kh.copy(e).add(t).multiplyScalar(.5),Qa.copy(t).sub(e).normalize(),el.copy(this.origin).sub(Kh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Qa),a=el.dot(this.direction),l=-el.dot(Qa),c=el.lengthSq(),h=Math.abs(1-o*o),u,d,f,p;if(h>0)if(u=o*l-a,d=o*a-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let M=1/h;u*=M,d*=M,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Kh).addScaledVector(Qa,d),f}intersectSphere(e,t){if(e.radius<0)return null;Hi.subVectors(e.center,this.origin);let i=Hi.dot(this.direction),s=Hi.dot(Hi)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Hi)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,d=e.y-o.y,f=e.z-o.z,p=t.x-o.x,M=t.y-o.y,m=t.z-o.z,g=i.x-o.x,y=i.y-o.y,v=i.z-o.z,S=Math.abs(l),A=Math.abs(c),T=Math.abs(h),_,b,L,C,D,z,W,R,B,U,O,Z;if(S>=A&&S>=T?(L=l,z=u,B=p,Z=g,l>=0?(_=c,b=h,C=d,D=f,W=M,R=m,U=y,O=v):(_=h,b=c,C=f,D=d,W=m,R=M,U=v,O=y)):A>=T?(L=c,z=d,B=M,Z=y,c>=0?(_=h,b=l,C=f,D=u,W=m,R=p,U=v,O=g):(_=l,b=h,C=u,D=f,W=p,R=m,U=g,O=v)):(L=h,z=f,B=m,Z=v,h>=0?(_=l,b=c,C=u,D=d,W=p,R=M,U=g,O=y):(_=c,b=l,C=d,D=u,W=M,R=p,U=y,O=g)),L===0)return null;let V=_/L,K=b/L,ne=1/L,Ae=C-V*z,ze=D-K*z,j=W-V*B,be=R-K*B,Pe=U-V*Z,Ge=O-K*Z,Ee=Pe*be-Ge*j,Ve=Ae*Ge-ze*Pe,Nt=j*ze-be*Ae;if(s){if(Ee<0||Ve<0||Nt<0)return null}else if((Ee<0||Ve<0||Nt<0)&&(Ee>0||Ve>0||Nt>0))return null;let Xe=Ee+Ve+Nt;if(Xe===0)return null;let rt=ne*(Ee*z+Ve*B+Nt*Z);return(Xe>0?rt<0:rt>0)?null:this.at(rt/Xe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Wt=class extends ui{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mn,this.combine=ec,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ff=new lt,Fs=new Do,tl=new qi,pf=new I,nl=new I,il=new I,sl=new I,jh=new I,rl=new I,mf=new I,ol=new I,qe=class extends kt{constructor(e=new Tt,t=new Wt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){rl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(jh.fromBufferAttribute(u,e),o?rl.addScaledVector(jh,h):rl.addScaledVector(jh.sub(t),h))}t.add(rl)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),tl.copy(i.boundingSphere),tl.applyMatrix4(r),Fs.copy(e.ray).recast(e.near),!(tl.containsPoint(Fs.origin)===!1&&(Fs.intersectSphere(tl,pf)===null||Fs.origin.distanceToSquared(pf)>(e.far-e.near)**2))&&(ff.copy(r).invert(),Fs.copy(e.ray).applyMatrix4(ff),!(i.boundingBox!==null&&Fs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Fs)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,M=d.length;p<M;p++){let m=d[p],g=o[m.materialIndex],y=Math.max(m.start,f.start),v=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let S=y,A=v;S<A;S+=3){let T=a.getX(S),_=a.getX(S+1),b=a.getX(S+2);s=al(this,g,e,i,c,h,u,T,_,b),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),M=Math.min(a.count,f.start+f.count);for(let m=p,g=M;m<g;m+=3){let y=a.getX(m),v=a.getX(m+1),S=a.getX(m+2);s=al(this,o,e,i,c,h,u,y,v,S),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,M=d.length;p<M;p++){let m=d[p],g=o[m.materialIndex],y=Math.max(m.start,f.start),v=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let S=y,A=v;S<A;S+=3){let T=S,_=S+1,b=S+2;s=al(this,g,e,i,c,h,u,T,_,b),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),M=Math.min(l.count,f.start+f.count);for(let m=p,g=M;m<g;m+=3){let y=m,v=m+1,S=m+2;s=al(this,o,e,i,c,h,u,y,v,S),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function O0(n,e,t,i,s,r,o,a){let l;if(e.side===en?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===wi,a),l===null)return null;ol.copy(a),ol.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ol);return c<t.near||c>t.far?null:{distance:c,point:ol.clone(),object:n}}function al(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,nl),n.getVertexPosition(l,il),n.getVertexPosition(c,sl);let h=O0(n,e,t,i,nl,il,sl,mf);if(h){let u=new I;Gi.getBarycoord(mf,nl,il,sl,u),s&&(h.uv=Gi.getInterpolatedAttribute(s,a,l,c,u,new oe)),r&&(h.uv1=Gi.getInterpolatedAttribute(r,a,l,c,u,new oe)),o&&(h.normal=Gi.getInterpolatedAttribute(o,a,l,c,u,new I),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new I,materialIndex:0};Gi.getNormal(nl,il,sl,d.normal),h.face=d,h.barycoord=u}return h}var No=class extends Pn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=hn,h=hn,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ur=class extends Bt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Er=new lt,gf=new lt,ll=[],xf=new Ei,B0=new lt,xo=new qe,_o=new qi,Xi=class extends qe{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ur(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,B0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ei),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Er),xf.copy(e.boundingBox).applyMatrix4(Er),this.boundingBox.union(xf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new qi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Er),_o.copy(e.boundingSphere).applyMatrix4(Er),this.boundingSphere.union(_o)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(xo.geometry=this.geometry,xo.material=this.material,xo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_o.copy(this.boundingSphere),_o.applyMatrix4(i),e.ray.intersectsSphere(_o)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Er),gf.multiplyMatrices(i,Er),xo.matrixWorld=gf,xo.raycast(e,ll);for(let o=0,a=ll.length;o<a;o++){let l=ll[o];l.instanceId=r,l.object=this,t.push(l)}ll.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ur(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new No(new Float32Array(s*this.count),s,this.count,ac,jn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Os=new qi,k0=new oe(.5,.5),cl=new I,us=class{constructor(e=new ci,t=new ci,i=new ci,s=new ci,r=new ci,o=new ci){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Jn,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],M=r[9],m=r[10],g=r[11],y=r[12],v=r[13],S=r[14],A=r[15];if(s[0].setComponents(c-o,f-h,g-p,A-y).normalize(),s[1].setComponents(c+o,f+h,g+p,A+y).normalize(),s[2].setComponents(c+a,f+u,g+M,A+v).normalize(),s[3].setComponents(c-a,f-u,g-M,A-v).normalize(),i)s[4].setComponents(l,d,m,S).normalize(),s[5].setComponents(c-l,f-d,g-m,A-S).normalize();else if(s[4].setComponents(c-l,f-d,g-m,A-S).normalize(),t===Jn)s[5].setComponents(c+l,f+d,g+m,A+S).normalize();else if(t===Pr)s[5].setComponents(l,d,m,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Os.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Os.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Os)}intersectsSprite(e){Os.center.set(0,0,0);let t=k0.distanceTo(e.center);return Os.radius=.7071067811865476+t,Os.applyMatrix4(e.matrixWorld),this.intersectsSphere(Os)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(cl.x=s.normal.x>0?e.max.x:e.min.x,cl.y=s.normal.y>0?e.max.y:e.min.y,cl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(cl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},_f=new lt,Ll=class n{constructor(){this.coordinateSystem=Jn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];_f.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new us),i[s].setFromProjectionMatrix(_f,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new us),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Dl=class extends ui{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Le(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},yf=new lt,au=new Do,hl=new qi,ul=new I,Hs=class extends kt{constructor(e=new Tt,t=new Dl){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),hl.copy(i.boundingSphere),hl.applyMatrix4(s),hl.radius+=r,e.ray.intersectsSphere(hl)===!1)return;yf.copy(s).invert(),au.copy(e.ray).applyMatrix4(yf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=d,M=f;p<M;p++){let m=c.getX(p);ul.fromBufferAttribute(u,m),vf(ul,m,l,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let p=d,M=f;p<M;p++)ul.fromBufferAttribute(u,p),vf(ul,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function vf(n,e,t,i,s,r,o){let a=au.distanceSqToPoint(n);if(a<t){let l=new I;au.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Uo=class extends Pn{constructor(e=[],t=Zs,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Xt=class extends Pn{constructor(e,t,i,s,r,o,a,l,c){super(e,t,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Yi=class extends Pn{constructor(e,t,i=di,s,r,o,a=hn,l=hn,c,h=Wi,u=1){if(h!==Wi&&h!==Ji)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Lr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Fo=class extends Yi{constructor(e,t=di,i=Zs,s,r,o=hn,a=hn,l,c=Wi){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Oo=class extends Pn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},yt=class n extends Tt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,i,t,e,o,r,0),p("z","y","x",1,-1,i,t,-e,o,r,1),p("x","z","y",1,1,e,i,t,s,o,2),p("x","z","y",1,-1,e,i,-t,s,o,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Ze(c,3)),this.setAttribute("normal",new Ze(h,3)),this.setAttribute("uv",new Ze(u,2));function p(M,m,g,y,v,S,A,T,_,b,L){let C=S/_,D=A/b,z=S/2,W=A/2,R=T/2,B=_+1,U=b+1,O=0,Z=0,V=new I;for(let K=0;K<U;K++){let ne=K*D-W;for(let Ae=0;Ae<B;Ae++){let ze=Ae*C-z;V[M]=ze*y,V[m]=ne*v,V[g]=R,c.push(V.x,V.y,V.z),V[M]=0,V[m]=0,V[g]=T>0?1:-1,h.push(V.x,V.y,V.z),u.push(Ae/_),u.push(1-K/b),O+=1}}for(let K=0;K<b;K++)for(let ne=0;ne<_;ne++){let Ae=d+ne+B*K,ze=d+ne+B*(K+1),j=d+(ne+1)+B*(K+1),be=d+(ne+1)+B*K;l.push(Ae,ze,be),l.push(ze,j,be),Z+=6}a.addGroup(f,Z,L),f+=Z,d+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},ds=class n extends Tt{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],l=[],c=[],h=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=i*2+r,M=s+1,m=new I,g=new I;for(let y=0;y<=p;y++){let v=0,S=0,A=0,T=0;if(y<=i){let L=y/i,C=L*Math.PI/2;S=-h-e*Math.cos(C),A=e*Math.sin(C),T=-e*Math.cos(C),v=L*u}else if(y<=i+r){let L=(y-i)/r;S=-h+L*t,A=e,T=0,v=u+L*d}else{let L=(y-i-r)/i,C=L*Math.PI/2;S=h+e*Math.sin(C),A=e*Math.cos(C),T=e*Math.sin(C),v=u+d+L*u}let _=Math.max(0,Math.min(1,v/f)),b=0;y===0?b=.5/s:y===p&&(b=-.5/s);for(let L=0;L<=s;L++){let C=L/s,D=C*Math.PI*2,z=Math.sin(D),W=Math.cos(D);g.x=-A*W,g.y=S,g.z=A*z,a.push(g.x,g.y,g.z),m.set(-A*W,T,A*z),m.normalize(),l.push(m.x,m.y,m.z),c.push(C+b,_)}if(y>0){let L=(y-1)*M;for(let C=0;C<s;C++){let D=L+C,z=L+C+1,W=y*M+C,R=y*M+C+1;o.push(D,z,W),o.push(z,R,W)}}}this.setIndex(o),this.setAttribute("position",new Ze(a,3)),this.setAttribute("normal",new Ze(l,3)),this.setAttribute("uv",new Ze(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},fs=class n extends Tt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new I,h=new oe;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=i+u/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Ze(o,3)),this.setAttribute("normal",new Ze(a,3)),this.setAttribute("uv",new Ze(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},jt=class n extends Tt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,M=[],m=i/2,g=0;y(),o===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(d,3)),this.setAttribute("uv",new Ze(f,2));function y(){let S=new I,A=new I,T=0,_=(t-e)/i;for(let b=0;b<=r;b++){let L=[],C=b/r,D=C*(t-e)+e;for(let z=0;z<=s;z++){let W=z/s,R=W*l+a,B=Math.sin(R),U=Math.cos(R);A.x=D*B,A.y=-C*i+m,A.z=D*U,u.push(A.x,A.y,A.z),S.set(B,_,U).normalize(),d.push(S.x,S.y,S.z),f.push(W,1-C),L.push(p++)}M.push(L)}for(let b=0;b<s;b++)for(let L=0;L<r;L++){let C=M[L][b],D=M[L+1][b],z=M[L+1][b+1],W=M[L][b+1];(e>0||L!==0)&&(h.push(C,D,W),T+=3),(t>0||L!==r-1)&&(h.push(D,z,W),T+=3)}c.addGroup(g,T,0),g+=T}function v(S){let A=p,T=new oe,_=new I,b=0,L=S===!0?e:t,C=S===!0?1:-1;for(let z=1;z<=s;z++)u.push(0,m*C,0),d.push(0,C,0),f.push(.5,.5),p++;let D=p;for(let z=0;z<=s;z++){let R=z/s*l+a,B=Math.cos(R),U=Math.sin(R);_.x=L*U,_.y=m*C,_.z=L*B,u.push(_.x,_.y,_.z),d.push(0,C,0),T.x=B*.5+.5,T.y=U*.5*C+.5,f.push(T.x,T.y),p++}for(let z=0;z<s;z++){let W=A+z,R=D+z;S===!0?h.push(R,R+1,W):h.push(R+1,R,W),b+=3}c.addGroup(g,b,S===!0?1:2),g+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ps=class n extends jt{constructor(e=1,t=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Bo=class n extends Tt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),c(i),h(),this.setAttribute("position",new Ze(r,3)),this.setAttribute("normal",new Ze(r.slice(),3)),this.setAttribute("uv",new Ze(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let v=new I,S=new I,A=new I;for(let T=0;T<t.length;T+=3)f(t[T+0],v),f(t[T+1],S),f(t[T+2],A),l(v,S,A,y)}function l(y,v,S,A){let T=A+1,_=[];for(let b=0;b<=T;b++){_[b]=[];let L=y.clone().lerp(S,b/T),C=v.clone().lerp(S,b/T),D=T-b;for(let z=0;z<=D;z++)z===0&&b===T?_[b][z]=L:_[b][z]=L.clone().lerp(C,z/D)}for(let b=0;b<T;b++)for(let L=0;L<2*(T-b)-1;L++){let C=Math.floor(L/2);L%2===0?(d(_[b][C+1]),d(_[b+1][C]),d(_[b][C])):(d(_[b][C+1]),d(_[b+1][C+1]),d(_[b+1][C]))}}function c(y){let v=new I;for(let S=0;S<r.length;S+=3)v.x=r[S+0],v.y=r[S+1],v.z=r[S+2],v.normalize().multiplyScalar(y),r[S+0]=v.x,r[S+1]=v.y,r[S+2]=v.z}function h(){let y=new I;for(let v=0;v<r.length;v+=3){y.x=r[v+0],y.y=r[v+1],y.z=r[v+2];let S=m(y)/2/Math.PI+.5,A=g(y)/Math.PI+.5;o.push(S,1-A)}p(),u()}function u(){for(let y=0;y<o.length;y+=6){let v=o[y+0],S=o[y+2],A=o[y+4],T=Math.max(v,S,A),_=Math.min(v,S,A);T>.9&&_<.1&&(v<.2&&(o[y+0]+=1),S<.2&&(o[y+2]+=1),A<.2&&(o[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,v){let S=y*3;v.x=e[S+0],v.y=e[S+1],v.z=e[S+2]}function p(){let y=new I,v=new I,S=new I,A=new I,T=new oe,_=new oe,b=new oe;for(let L=0,C=0;L<r.length;L+=9,C+=6){y.set(r[L+0],r[L+1],r[L+2]),v.set(r[L+3],r[L+4],r[L+5]),S.set(r[L+6],r[L+7],r[L+8]),T.set(o[C+0],o[C+1]),_.set(o[C+2],o[C+3]),b.set(o[C+4],o[C+5]),A.copy(y).add(v).add(S).divideScalar(3);let D=m(A);M(T,C+0,y,D),M(_,C+2,v,D),M(b,C+4,S,D)}}function M(y,v,S,A){A<0&&y.x===1&&(o[v]=y.x-1),S.x===0&&S.z===0&&(o[v]=A/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}},ko=class n extends Bo{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var Vn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ye("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let h=i[s],d=i[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new oe:new I);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new I,s=[],r=[],o=[],a=new I,l=new lt;for(let f=0;f<=e;f++){let p=f/e;s[f]=this.getTangentAt(p,new I)}r[0]=new I,o[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(ot(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(ot(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Fr=class extends Vn{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new oe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Nl=class extends Fr{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Bu(){let n=0,e=0,t=0,i=0;function s(r,o,a,l){n=r,e=a,t=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return n+e*r+t*o+i*a}}}var Mf=new I,Sf=new I,Qh=new Bu,eu=new Bu,tu=new Bu,Gs=class extends Vn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new I){let i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Sf.subVectors(s[0],s[1]).add(s[0]),c=Sf);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Mf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Mf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),M=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);M<1e-4&&(M=1),p<1e-4&&(p=M),m<1e-4&&(m=M),Qh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,M,m),eu.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,M,m),tu.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,M,m)}else this.curveType==="catmullrom"&&(Qh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),eu.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),tu.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(Qh.calc(l),eu.calc(l),tu.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new I().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function bf(n,e,t,i,s){let r=(i-e)*.5,o=(s-t)*.5,a=n*n,l=n*a;return(2*t-2*i+r+o)*l+(-3*t+3*i-2*r-o)*a+r*n+t}function z0(n,e){let t=1-n;return t*t*e}function H0(n,e){return 2*(1-n)*n*e}function G0(n,e){return n*n*e}function vo(n,e,t,i){return z0(n,e)+H0(n,t)+G0(n,i)}function V0(n,e){let t=1-n;return t*t*t*e}function W0(n,e){let t=1-n;return 3*t*t*n*e}function q0(n,e){return 3*(1-n)*n*n*e}function X0(n,e){return n*n*n*e}function Mo(n,e,t,i,s){return V0(n,e)+W0(n,t)+q0(n,i)+X0(n,s)}var zo=class extends Vn{constructor(e=new oe,t=new oe,i=new oe,s=new oe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new oe){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Mo(e,s.x,r.x,o.x,a.x),Mo(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ul=class extends Vn{constructor(e=new I,t=new I,i=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new I){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Mo(e,s.x,r.x,o.x,a.x),Mo(e,s.y,r.y,o.y,a.y),Mo(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ho=class extends Vn{constructor(e=new oe,t=new oe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new oe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new oe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Fl=class extends Vn{constructor(e=new I,t=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Go=class extends Vn{constructor(e=new oe,t=new oe,i=new oe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new oe){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(vo(e,s.x,r.x,o.x),vo(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vo=class extends Vn{constructor(e=new I,t=new I,i=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new I){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(vo(e,s.x,r.x,o.x),vo(e,s.y,r.y,o.y),vo(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Wo=class extends Vn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new oe){let i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return i.set(bf(a,l.x,c.x,h.x,u.x),bf(a,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new oe().fromArray(s))}return this}},Ol=Object.freeze({__proto__:null,ArcCurve:Nl,CatmullRomCurve3:Gs,CubicBezierCurve:zo,CubicBezierCurve3:Ul,EllipseCurve:Fr,LineCurve:Ho,LineCurve3:Fl,QuadraticBezierCurve:Go,QuadraticBezierCurve3:Vo,SplineCurve:Wo}),Bl=class extends Vn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ol[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let o=s[r]-i,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new Ol[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},qo=class extends Bl{constructor(e){super(),this.type="Path",this.currentPoint=new oe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Ho(this.currentPoint.clone(),new oe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Go(this.currentPoint.clone(),new oe(e,t),new oe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,o){let a=new zo(this.currentPoint.clone(),new oe(e,t),new oe(i,s),new oe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Wo(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,i,s,r,o),this}absarc(e,t,i,s,r,o){return this.absellipse(e,t,i,i,s,r,o),this}ellipse(e,t,i,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,s,r,o,a,l),this}absellipse(e,t,i,s,r,o,a,l){let c=new Fr(e,t,i,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Vs=class extends qo{constructor(e){super(e),this.uuid=vs(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new qo().fromJSON(s))}return this}};function Y0(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=Mp(n,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(i&&(r=j0(n,e,r,t)),n.length>80*t){a=n[0],l=n[1];let h=a,u=l;for(let d=t;d<s;d+=t){let f=n[d],p=n[d+1];f<a&&(a=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return Xo(r,o,t,a,l,c,0),o}function Mp(n,e,t,i,s){let r;if(s===cg(n,e,t,i)>0)for(let o=e;o<t;o+=i)r=Ef(o/i|0,n[o],n[o+1],r);else for(let o=t-i;o>=e;o-=i)r=Ef(o/i|0,n[o],n[o+1],r);return r&&Or(r,r.next)&&($o(r),r=r.next),r}function Ws(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Or(t,t.next)||Ht(t.prev,t,t.next)===0)){if($o(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Xo(n,e,t,i,s,r,o){if(!n)return;!o&&r&&ig(n,i,s,r);let a=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?Z0(n,i,s,r):$0(n)){e.push(l.i,n.i,c.i),$o(n),n=c.next,a=c.next;continue}if(n=c,n===a){o?o===1?(n=J0(Ws(n),e),Xo(n,e,t,i,s,r,2)):o===2&&K0(n,e,t,i,s,r):Xo(Ws(n),e,t,i,s,r,1);break}}}function $0(n){let e=n.prev,t=n,i=n.next;if(Ht(e,t,i)>=0)return!1;let s=e.x,r=t.x,o=i.x,a=e.y,l=t.y,c=i.y,h=Math.min(s,r,o),u=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c),p=i.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&yo(s,a,r,l,o,c,p.x,p.y)&&Ht(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Z0(n,e,t,i){let s=n.prev,r=n,o=n.next;if(Ht(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,l,c),p=Math.min(h,u,d),M=Math.max(a,l,c),m=Math.max(h,u,d),g=lu(f,p,e,t,i),y=lu(M,m,e,t,i),v=n.prevZ,S=n.nextZ;for(;v&&v.z>=g&&S&&S.z<=y;){if(v.x>=f&&v.x<=M&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&yo(a,h,l,u,c,d,v.x,v.y)&&Ht(v.prev,v,v.next)>=0||(v=v.prevZ,S.x>=f&&S.x<=M&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&yo(a,h,l,u,c,d,S.x,S.y)&&Ht(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=M&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&yo(a,h,l,u,c,d,v.x,v.y)&&Ht(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;S&&S.z<=y;){if(S.x>=f&&S.x<=M&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&yo(a,h,l,u,c,d,S.x,S.y)&&Ht(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function J0(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Or(i,s)&&bp(i,t,t.next,s)&&Yo(i,s)&&Yo(s,i)&&(e.push(i.i,t.i,s.i),$o(t),$o(t.next),t=n=s),t=t.next}while(t!==n);return Ws(t)}function K0(n,e,t,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&og(o,a)){let l=Ep(o,a);o=Ws(o,o.next),l=Ws(l,l.next),Xo(o,e,t,i,s,r,0),Xo(l,e,t,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function j0(n,e,t,i){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*i,l=r<o-1?e[r+1]*i:n.length,c=Mp(n,a,l,i,!1);c===c.next&&(c.steiner=!0),s.push(rg(c))}s.sort(Q0);for(let r=0;r<s.length;r++)t=eg(s[r],t);return t}function Q0(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function eg(n,e){let t=tg(n,e);if(!t)return e;let i=Ep(t,n);return Ws(i,i.next),Ws(t,t.next)}function tg(n,e){let t=e,i=n.x,s=n.y,r=-1/0,o;if(Or(n,t))return t;do{if(Or(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===i))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Sp(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let u=Math.abs(s-t.y)/(i-t.x);Yo(t,n)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&ng(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function ng(n,e){return Ht(n.prev,n,e.prev)<0&&Ht(e.next,n,n.next)<0}function ig(n,e,t,i){let s=n;do s.z===0&&(s.z=lu(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,sg(s)}function sg(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let o=i,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||i.z<=o.z)?(s=i,i=i.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=o}r.nextZ=null,t*=2}while(e>1);return n}function lu(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function rg(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Sp(n,e,t,i,s,r,o,a){return(s-o)*(e-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(i-a)}function yo(n,e,t,i,s,r,o,a){return!(n===o&&e===a)&&Sp(n,e,t,i,s,r,o,a)}function og(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!ag(n,e)&&(Yo(n,e)&&Yo(e,n)&&lg(n,e)&&(Ht(n.prev,n,e.prev)||Ht(n,e.prev,e))||Or(n,e)&&Ht(n.prev,n,n.next)>0&&Ht(e.prev,e,e.next)>0)}function Ht(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Or(n,e){return n.x===e.x&&n.y===e.y}function bp(n,e,t,i){let s=fl(Ht(n,e,t)),r=fl(Ht(n,e,i)),o=fl(Ht(t,i,n)),a=fl(Ht(t,i,e));return!!(s!==r&&o!==a||s===0&&dl(n,t,e)||r===0&&dl(n,i,e)||o===0&&dl(t,n,i)||a===0&&dl(t,e,i))}function dl(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function fl(n){return n>0?1:n<0?-1:0}function ag(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&bp(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Yo(n,e){return Ht(n.prev,n,n.next)<0?Ht(n,e,n.next)>=0&&Ht(n,n.prev,e)>=0:Ht(n,e,n.prev)<0||Ht(n,n.next,e)<0}function lg(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Ep(n,e){let t=cu(n.i,n.x,n.y),i=cu(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Ef(n,e,t,i){let s=cu(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function $o(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function cu(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function cg(n,e,t,i){let s=0;for(let r=e,o=t-i;r<t;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}var hu=class{static triangulate(e,t,i=2){return Y0(e,t,i)}},Bs=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Tf(e),wf(i,e);let o=e.length;t.forEach(Tf);for(let l=0;l<t.length;l++)s.push(o),o+=t[l].length,wf(i,t[l]);let a=hu.triangulate(i,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function Tf(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function wf(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var Br=class n extends Tt{constructor(e=new Vs([new oe(.5,.5),new oe(-.5,.5),new oe(-.5,-.5),new oe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let a=0,l=e.length;a<l;a++){let c=e[a];o(c)}this.setAttribute("position",new Ze(s,3)),this.setAttribute("uv",new Ze(r,2)),this.computeVertexNormals();function o(a){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,M=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:hg,v,S=!1,A,T,_,b;if(g){v=g.getSpacedPoints(h),S=!0,d=!1;let re=g.isCatmullRomCurve3?g.closed:!1;A=g.computeFrenetFrames(h,re),T=new I,_=new I,b=new I}d||(m=0,f=0,p=0,M=0);let L=a.extractPoints(c),C=L.shape,D=L.holes;if(!Bs.isClockWise(C)){C=C.reverse();for(let re=0,pe=D.length;re<pe;re++){let ue=D[re];Bs.isClockWise(ue)&&(D[re]=ue.reverse())}}function W(re){let ue=10000000000000001e-36,Ce=re[0];for(let Me=1;Me<=re.length;Me++){let Qe=Me%re.length,Fe=re[Qe],ut=Fe.x-Ce.x,dt=Fe.y-Ce.y,vt=ut*ut+dt*dt,H=Math.max(Math.abs(Fe.x),Math.abs(Fe.y),Math.abs(Ce.x),Math.abs(Ce.y)),Zt=ue*H*H;if(vt<=Zt){re.splice(Qe,1),Me--;continue}Ce=Fe}}W(C),D.forEach(W);let R=D.length,B=C;for(let re=0;re<R;re++){let pe=D[re];C=C.concat(pe)}function U(re,pe,ue){return pe||$e("ExtrudeGeometry: vec does not exist"),re.clone().addScaledVector(pe,ue)}let O=C.length;function Z(re,pe,ue){let Ce,Me,Qe,Fe=re.x-pe.x,ut=re.y-pe.y,dt=ue.x-re.x,vt=ue.y-re.y,H=Fe*Fe+ut*ut,Zt=Fe*vt-ut*dt;if(Math.abs(Zt)>Number.EPSILON){let at=Math.sqrt(H),Ct=Math.sqrt(dt*dt+vt*vt),_e=pe.x-ut/at,Vt=pe.y+Fe/at,We=ue.x-vt/Ct,Je=ue.y+dt/Ct,P=((We-_e)*vt-(Je-Vt)*dt)/(Fe*vt-ut*dt);Ce=_e+Fe*P-re.x,Me=Vt+ut*P-re.y;let E=Ce*Ce+Me*Me;if(E<=2)return new oe(Ce,Me);Qe=Math.sqrt(E/2)}else{let at=!1;Fe>Number.EPSILON?dt>Number.EPSILON&&(at=!0):Fe<-Number.EPSILON?dt<-Number.EPSILON&&(at=!0):Math.sign(ut)===Math.sign(vt)&&(at=!0),at?(Ce=-ut,Me=Fe,Qe=Math.sqrt(H)):(Ce=Fe,Me=ut,Qe=Math.sqrt(H/2))}return new oe(Ce/Qe,Me/Qe)}let V=[];for(let re=0,pe=B.length,ue=pe-1,Ce=re+1;re<pe;re++,ue++,Ce++)ue===pe&&(ue=0),Ce===pe&&(Ce=0),V[re]=Z(B[re],B[ue],B[Ce]);let K=[],ne,Ae=V.concat();for(let re=0,pe=R;re<pe;re++){let ue=D[re];ne=[];for(let Ce=0,Me=ue.length,Qe=Me-1,Fe=Ce+1;Ce<Me;Ce++,Qe++,Fe++)Qe===Me&&(Qe=0),Fe===Me&&(Fe=0),ne[Ce]=Z(ue[Ce],ue[Qe],ue[Fe]);K.push(ne),Ae=Ae.concat(ne)}let ze;if(m===0)ze=Bs.triangulateShape(B,D);else{let re=[],pe=[];for(let ue=0;ue<m;ue++){let Ce=ue/m,Me=f*Math.cos(Ce*Math.PI/2),Qe=p*Math.sin(Ce*Math.PI/2)+M;for(let Fe=0,ut=B.length;Fe<ut;Fe++){let dt=U(B[Fe],V[Fe],Qe);Ve(dt.x,dt.y,-Me),Ce===0&&re.push(dt)}for(let Fe=0,ut=R;Fe<ut;Fe++){let dt=D[Fe];ne=K[Fe];let vt=[];for(let H=0,Zt=dt.length;H<Zt;H++){let at=U(dt[H],ne[H],Qe);Ve(at.x,at.y,-Me),Ce===0&&vt.push(at)}Ce===0&&pe.push(vt)}}ze=Bs.triangulateShape(re,pe)}let j=ze.length,be=p+M;for(let re=0;re<O;re++){let pe=d?U(C[re],Ae[re],be):C[re];S?(_.copy(A.normals[0]).multiplyScalar(pe.x),T.copy(A.binormals[0]).multiplyScalar(pe.y),b.copy(v[0]).add(_).add(T),Ve(b.x,b.y,b.z)):Ve(pe.x,pe.y,0)}for(let re=1;re<=h;re++)for(let pe=0;pe<O;pe++){let ue=d?U(C[pe],Ae[pe],be):C[pe];S?(_.copy(A.normals[re]).multiplyScalar(ue.x),T.copy(A.binormals[re]).multiplyScalar(ue.y),b.copy(v[re]).add(_).add(T),Ve(b.x,b.y,b.z)):Ve(ue.x,ue.y,u/h*re)}for(let re=m-1;re>=0;re--){let pe=re/m,ue=f*Math.cos(pe*Math.PI/2),Ce=p*Math.sin(pe*Math.PI/2)+M;for(let Me=0,Qe=B.length;Me<Qe;Me++){let Fe=U(B[Me],V[Me],Ce);Ve(Fe.x,Fe.y,u+ue)}for(let Me=0,Qe=D.length;Me<Qe;Me++){let Fe=D[Me];ne=K[Me];for(let ut=0,dt=Fe.length;ut<dt;ut++){let vt=U(Fe[ut],ne[ut],Ce);S?Ve(vt.x,vt.y+v[h-1].y,v[h-1].x+ue):Ve(vt.x,vt.y,u+ue)}}}Pe(),Ge();function Pe(){let re=s.length/3;if(d){let pe=0,ue=O*pe;for(let Ce=0;Ce<j;Ce++){let Me=ze[Ce];Nt(Me[2]+ue,Me[1]+ue,Me[0]+ue)}pe=h+m*2,ue=O*pe;for(let Ce=0;Ce<j;Ce++){let Me=ze[Ce];Nt(Me[0]+ue,Me[1]+ue,Me[2]+ue)}}else{for(let pe=0;pe<j;pe++){let ue=ze[pe];Nt(ue[2],ue[1],ue[0])}for(let pe=0;pe<j;pe++){let ue=ze[pe];Nt(ue[0]+O*h,ue[1]+O*h,ue[2]+O*h)}}i.addGroup(re,s.length/3-re,0)}function Ge(){let re=s.length/3,pe=0;Ee(B,pe),pe+=B.length;for(let ue=0,Ce=D.length;ue<Ce;ue++){let Me=D[ue];Ee(Me,pe),pe+=Me.length}i.addGroup(re,s.length/3-re,1)}function Ee(re,pe){let ue=re.length;for(;--ue>=0;){let Ce=ue,Me=ue-1;Me<0&&(Me=re.length-1);for(let Qe=0,Fe=h+m*2;Qe<Fe;Qe++){let ut=O*Qe,dt=O*(Qe+1),vt=pe+Ce+ut,H=pe+Me+ut,Zt=pe+Me+dt,at=pe+Ce+dt;Xe(vt,H,Zt,at)}}}function Ve(re,pe,ue){l.push(re),l.push(pe),l.push(ue)}function Nt(re,pe,ue){rt(re),rt(pe),rt(ue);let Ce=s.length/3,Me=y.generateTopUV(i,s,Ce-3,Ce-2,Ce-1);ht(Me[0]),ht(Me[1]),ht(Me[2])}function Xe(re,pe,ue,Ce){rt(re),rt(pe),rt(Ce),rt(pe),rt(ue),rt(Ce);let Me=s.length/3,Qe=y.generateSideWallUV(i,s,Me-6,Me-3,Me-2,Me-1);ht(Qe[0]),ht(Qe[1]),ht(Qe[3]),ht(Qe[1]),ht(Qe[2]),ht(Qe[3])}function rt(re){s.push(l[re*3+0]),s.push(l[re*3+1]),s.push(l[re*3+2])}function ht(re){r.push(re.x),r.push(re.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return ug(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];i.push(a)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Ol[s.type]().fromJSON(s)),new n(i,e.options)}},hg={generateTopUV:function(n,e,t,i,s){let r=e[t*3],o=e[t*3+1],a=e[i*3],l=e[i*3+1],c=e[s*3],h=e[s*3+1];return[new oe(r,o),new oe(a,l),new oe(c,h)]},generateSideWallUV:function(n,e,t,i,s,r){let o=e[t*3],a=e[t*3+1],l=e[t*3+2],c=e[i*3],h=e[i*3+1],u=e[i*3+2],d=e[s*3],f=e[s*3+1],p=e[s*3+2],M=e[r*3],m=e[r*3+1],g=e[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new oe(o,1-l),new oe(c,1-u),new oe(d,1-p),new oe(M,1-g)]:[new oe(a,1-l),new oe(h,1-u),new oe(f,1-p),new oe(m,1-g)]}};function ug(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Zo=class n extends Bo{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},kr=class n extends Tt{constructor(e=[new oe(0,-.5),new oe(.5,0),new oe(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=ot(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/t,u=new I,d=new oe,f=new I,p=new I,M=new I,m=0,g=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:m=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-m,f.z=g*0,M.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:M.normalize(),l.push(M.x,M.y,M.z);break;default:m=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=M.x,f.y+=M.y,f.z+=M.z,f.normalize(),l.push(f.x,f.y,f.z),M.copy(p)}for(let y=0;y<=t;y++){let v=i+y*h*s,S=Math.sin(v),A=Math.cos(v);for(let T=0;T<=e.length-1;T++){u.x=e[T].x*S,u.y=e[T].y,u.z=e[T].x*A,o.push(u.x,u.y,u.z),d.x=y/t,d.y=T/(e.length-1),a.push(d.x,d.y);let _=l[3*T+0]*S,b=l[3*T+1],L=l[3*T+0]*A;c.push(_,b,L)}}for(let y=0;y<t;y++)for(let v=0;v<e.length-1;v++){let S=v+y*e.length,A=S,T=S+e.length,_=S+e.length+1,b=S+1;r.push(A,T,b),r.push(_,b,T)}this.setIndex(r),this.setAttribute("position",new Ze(o,3)),this.setAttribute("uv",new Ze(a,2)),this.setAttribute("normal",new Ze(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}};var Yt=class n extends Tt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,u=e/a,d=t/l,f=[],p=[],M=[],m=[];for(let g=0;g<h;g++){let y=g*d-o;for(let v=0;v<c;v++){let S=v*u-r;p.push(S,-y,0),M.push(0,0,1),m.push(v/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<a;y++){let v=y+c*g,S=y+c*(g+1),A=y+1+c*(g+1),T=y+1+c*g;f.push(v,S,T),f.push(S,A,T)}this.setIndex(f),this.setAttribute("position",new Ze(p,3)),this.setAttribute("normal",new Ze(M,3)),this.setAttribute("uv",new Ze(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Qt=class n extends Tt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new I,d=new I,f=[],p=[],M=[],m=[];for(let g=0;g<=i;g++){let y=[],v=g/i,S=o+v*a,A=e*Math.cos(S),T=Math.sqrt(e*e-A*A),_=0;g===0&&o===0?_=.5/t:g===i&&l===Math.PI&&(_=-.5/t);for(let b=0;b<=t;b++){let L=b/t,C=s+L*r;u.x=-T*Math.cos(C),u.y=A,u.z=T*Math.sin(C),p.push(u.x,u.y,u.z),d.copy(u).normalize(),M.push(d.x,d.y,d.z),m.push(L+_,1-v),y.push(c++)}h.push(y)}for(let g=0;g<i;g++)for(let y=0;y<t;y++){let v=h[g][y+1],S=h[g][y],A=h[g+1][y],T=h[g+1][y+1];(g!==0||o>0)&&f.push(v,S,T),(g!==i-1||l<Math.PI)&&f.push(S,A,T)}this.setIndex(f),this.setAttribute("position",new Ze(p,3)),this.setAttribute("normal",new Ze(M,3)),this.setAttribute("uv",new Ze(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Wn=class n extends Tt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new I,f=new I,p=new I;for(let M=0;M<=i;M++){let m=o+M/i*a;for(let g=0;g<=s;g++){let y=g/s*r;f.x=(e+t*Math.cos(m))*Math.cos(y),f.y=(e+t*Math.cos(m))*Math.sin(y),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(y),d.y=e*Math.sin(y),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(M/i)}}for(let M=1;M<=i;M++)for(let m=1;m<=s;m++){let g=(s+1)*M+m-1,y=(s+1)*(M-1)+m-1,v=(s+1)*(M-1)+m,S=(s+1)*M+m;l.push(g,y,S),l.push(y,v,S)}this.setIndex(l),this.setAttribute("position",new Ze(c,3)),this.setAttribute("normal",new Ze(h,3)),this.setAttribute("uv",new Ze(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var zr=class n extends Tt{constructor(e=new Vo(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),t=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new I,l=new I,c=new oe,h=new I,u=[],d=[],f=[],p=[];M(),this.setIndex(p),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(d,3)),this.setAttribute("uv",new Ze(f,2));function M(){for(let v=0;v<t;v++)m(v);m(r===!1?t:0),y(),g()}function m(v){h=e.getPointAt(v/t,h);let S=o.normals[v],A=o.binormals[v];for(let T=0;T<=s;T++){let _=T/s*Math.PI*2,b=Math.sin(_),L=-Math.cos(_);l.x=L*S.x+b*A.x,l.y=L*S.y+b*A.y,l.z=L*S.z+b*A.z,l.normalize(),d.push(l.x,l.y,l.z),a.x=h.x+i*l.x,a.y=h.y+i*l.y,a.z=h.z+i*l.z,u.push(a.x,a.y,a.z)}}function g(){for(let v=1;v<=t;v++)for(let S=1;S<=s;S++){let A=(s+1)*(v-1)+(S-1),T=(s+1)*v+(S-1),_=(s+1)*v+S,b=(s+1)*(v-1)+S;p.push(A,T,b),p.push(T,_,b)}}function y(){for(let v=0;v<=t;v++)for(let S=0;S<=s;S++)c.x=v/t,c.y=S/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new n(new Ol[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function js(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(Af(s))s.isRenderTargetTexture?(Ye("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Af(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function En(n){let e={};for(let t=0;t<n.length;t++){let i=js(n[t]);for(let s in i)e[s]=i[s]}return e}function Af(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function dg(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function ku(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:mt.workingColorSpace}var Tp={clone:js,merge:En},fg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,pg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,gn=class extends ui{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=fg,this.fragmentShader=pg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=js(e.uniforms),this.uniformsGroups=dg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Le().setHex(s.value);break;case"v2":this.uniforms[i].value=new oe().fromArray(s.value);break;case"v3":this.uniforms[i].value=new I().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Dt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ke().fromArray(s.value);break;case"m4":this.uniforms[i].value=new lt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},kl=class extends gn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},it=class extends ui{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Le(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ua,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},$i=class extends it{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new oe(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ot(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Le(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Le(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Le(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return ks('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){ks('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Jo=class extends ui{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ua,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mn,this.combine=ec,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},zl=class extends ui{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=sp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Hl=class extends ui{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Tr(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function pl(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var ms=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Gl=class extends ms{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:su,endingEnd:su}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ru:r=e,a=2*t-i;break;case ou:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case ru:o=e,l=2*i-t;break;case ou:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(i-t)/(s-t),M=p*p,m=M*p,g=-d*m+2*d*M-d*p,y=(1+d)*m+(-1.5-2*d)*M+(-.5+d)*p+1,v=(-1-f)*m+(1.5+f)*M+.5*p,S=f*m-f*M;for(let A=0;A!==a;++A)r[A]=g*o[h+A]+y*o[c+A]+v*o[l+A]+S*o[u+A];return r}},Vl=class extends ms{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},Wl=class extends ms{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ql=class extends ms{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-t)/(s-t),M=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*M+o[l+m]*p;return r}let d=a*2,f=e-1;for(let p=0;p!==a;++p){let M=o[c+p],m=o[l+p],g=f*d+p*2,y=u[g],v=u[g+1],S=e*d+p*2,A=h[S],T=h[S+1],_=gg(i,t,y,A,s);r[p]=wp(_,M,v,T,m)}return r}};function wp(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function mg(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function gg(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=wp(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=mg(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var qn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Tr(t,this.TimeBufferType),this.values=Tr(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Tr(e.times,Array),values:Tr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),pl(e.settings)&&(i.settings={inTangents:Tr(e.settings.inTangents,Array),outTangents:Tr(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Wl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Vl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Gl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ql(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case So:t=this.InterpolantFactoryMethodDiscrete;break;case Al:t=this.InterpolantFactoryMethodLinear;break;case xl:t=this.InterpolantFactoryMethodSmooth;break;case iu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ye("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return So;case this.InterpolantFactoryMethodLinear:return Al;case this.InterpolantFactoryMethodSmooth:return xl;case this.InterpolantFactoryMethodBezier:return iu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;pl(this.settings)&&(Rf(this.settings.inTangents,e),Rf(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;pl(this.settings)&&(Cf(this.settings.inTangents,e),Cf(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&($e("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&($e("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){$e("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){$e("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&y0(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){$e("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===xl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*i,d=u-i,f=u+i;for(let p=0;p!==i;++p){let M=t[u+p];if(M!==t[d+p]||M!==t[f+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*i,d=o*i;for(let f=0;f!==i;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,pl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Rf(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Cf(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}qn.prototype.ValueTypeName="";qn.prototype.TimeBufferType=Float32Array;qn.prototype.ValueBufferType=Float32Array;qn.prototype.DefaultInterpolation=Al;var gs=class extends qn{constructor(e,t,i){super(e,t,i)}};gs.prototype.ValueTypeName="bool";gs.prototype.ValueBufferType=Array;gs.prototype.DefaultInterpolation=So;gs.prototype.InterpolantFactoryMethodLinear=void 0;gs.prototype.InterpolantFactoryMethodSmooth=void 0;var Xl=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}};Xl.prototype.ValueTypeName="color";var Yl=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}};Yl.prototype.ValueTypeName="number";var $l=class extends ms{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)At.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ko=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new $l(this.times,this.values,this.getValueSize(),e)}};Ko.prototype.ValueTypeName="quaternion";Ko.prototype.InterpolantFactoryMethodSmooth=void 0;var xs=class extends qn{constructor(e,t,i){super(e,t,i)}};xs.prototype.ValueTypeName="string";xs.prototype.ValueBufferType=Array;xs.prototype.DefaultInterpolation=So;xs.prototype.InterpolantFactoryMethodLinear=void 0;xs.prototype.InterpolantFactoryMethodSmooth=void 0;var Zl=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}};Zl.prototype.ValueTypeName="vector";var Jl=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ap=new Jl,Kl=class{constructor(e){this.manager=e!==void 0?e:Ap,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Kl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Hr=class extends kt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Le(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},jo=class extends Hr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Le(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},nu=new lt,Pf=new I,If=new I,Qo=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new oe(512,512),this.mapType=Un,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new us,this._frameExtents=new oe(1,1),this._viewportCount=1,this._viewports=[new Dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Pf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Pf),If.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(If),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){nu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(nu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Pr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(nu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ml=new I,gl=new At,Mi=new I,ea=class extends kt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=Jn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ml,gl,Mi),Mi.x===1&&Mi.y===1&&Mi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ml,gl,Mi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(ml,gl,Mi),Mi.x===1&&Mi.y===1&&Mi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ml,gl,Mi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},hs=new I,Lf=new oe,Df=new oe,bn=class extends ea{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Rl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ih*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Rl*2*Math.atan(Math.tan(Ih*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){hs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hs.x,hs.y).multiplyScalar(-e/hs.z),hs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(hs.x,hs.y).multiplyScalar(-e/hs.z)}getViewSize(e,t){return this.getViewBounds(e,Lf,Df),t.subVectors(Df,Lf)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ih*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var uu=class extends Qo{constructor(){super(new bn(90,1,.5,500)),this.isPointLightShadow=!0}},qs=class extends Hr{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new uu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ta=class extends ea{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},du=class extends Qo{constructor(){super(new ta(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},na=class extends Hr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.target=new kt,this.shadow=new du}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var wr=-90,Ar=1,Gr=class extends kt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new bn(wr,Ar,e,t);s.layers=this.layers,this.add(s);let r=new bn(wr,Ar,e,t);r.layers=this.layers,this.add(r);let o=new bn(wr,Ar,e,t);o.layers=this.layers,this.add(o);let a=new bn(wr,Ar,e,t);a.layers=this.layers,this.add(a);let l=new bn(wr,Ar,e,t);l.layers=this.layers,this.add(l);let c=new bn(wr,Ar,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Jn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Pr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let M=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=M,e.setRenderTarget(i,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},jl=class extends bn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var zu="\\[\\]\\.:\\/",xg=new RegExp("["+zu+"]","g"),Hu="[^"+zu+"]",_g="[^"+zu.replace("\\.","")+"]",yg=/((?:WC+[\/:])*)/.source.replace("WC",Hu),vg=/(WCOD+)?/.source.replace("WCOD",_g),Mg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Hu),Sg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Hu),bg=new RegExp("^"+yg+vg+Mg+Sg+"$"),Eg=["material","materials","bones","map"],fu=class{constructor(e,t,i){let s=i||Ut.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Ut=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(xg,"")}static parseTrackName(e){let t=bg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Eg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ye("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){$e("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){$e("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){$e("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){$e("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){$e("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){$e("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){$e("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;$e("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){$e("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){$e("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ut.Composite=fu;Ut.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ut.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ut.prototype.GetterByBindingType=[Ut.prototype._getValue_direct,Ut.prototype._getValue_array,Ut.prototype._getValue_arrayElement,Ut.prototype._getValue_toArray];Ut.prototype.SetterByBindingTypeAndVersioning=[[Ut.prototype._setValue_direct,Ut.prototype._setValue_direct_setNeedsUpdate,Ut.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_array,Ut.prototype._setValue_array_setNeedsUpdate,Ut.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_arrayElement,Ut.prototype._setValue_arrayElement_setNeedsUpdate,Ut.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_fromArray,Ut.prototype._setValue_fromArray_setNeedsUpdate,Ut.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var WS=new Float32Array(1);var Yu=class Yu{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};Yu.prototype.isMatrix2=!0;var pu=Yu;function Gu(n,e,t,i){let s=Tg(i);switch(t){case Iu:return n*e;case ac:return n*e/s.components*s.byteLength;case lc:return n*e/s.components*s.byteLength;case ys:return n*e*2/s.components*s.byteLength;case cc:return n*e*2/s.components*s.byteLength;case Lu:return n*e*3/s.components*s.byteLength;case pi:return n*e*4/s.components*s.byteLength;case hc:return n*e*4/s.components*s.byteLength;case ra:case oa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case aa:case la:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case dc:case pc:return Math.max(n,16)*Math.max(e,8)/4;case uc:case fc:return Math.max(n,8)*Math.max(e,8)/2;case mc:case gc:case _c:case yc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case xc:case ca:case vc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Mc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Sc:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case bc:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ec:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Tc:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case wc:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ac:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Rc:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Cc:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Pc:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ic:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Lc:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Dc:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Nc:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Uc:case Fc:case Oc:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Bc:case kc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case ha:case zc:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Tg(n){switch(n){case Un:case Au:return{byteLength:1,components:1};case qr:case Ru:case fi:return{byteLength:2,components:1};case rc:case oc:return{byteLength:2,components:4};case di:case sc:case jn:return{byteLength:4,components:1};case Cu:case Pu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ye("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Zp(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Ig(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){let p=u[d],M=u[f];M.start<=p.start+p.count+1?p.count=Math.max(p.count,M.start+M.count-p.start):(++d,u[d]=M)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){let M=u[f];n.bufferSubData(c,M.start*h.BYTES_PER_ELEMENT,h,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Lg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Dg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ng=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ug=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Og=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,kg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,zg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Hg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Gg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Wg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,qg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Yg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,$g=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Jg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Kg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,jg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ex=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,tx=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,nx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,ix=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,sx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ox=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ax="gl_FragColor = linearToOutputTexel( gl_FragColor );",lx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,cx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,hx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ux=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,dx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,px=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,mx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,gx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,xx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_x=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,yx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,vx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Mx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Sx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,bx=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Ex=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Tx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ax=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Rx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Cx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Px=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ix=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Lx=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dx=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Nx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ux=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ox=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Bx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,kx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,zx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Hx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Vx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Wx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,qx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,$x=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Jx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Kx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Qx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,e_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,t_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,n_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,i_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,s_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,r_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,o_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,a_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,l_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,c_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,h_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,u_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,d_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,f_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,p_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,m_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,g_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,x_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,__=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,y_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,v_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,M_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,S_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,b_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,E_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,T_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,w_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,A_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,R_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,C_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,P_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,I_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,L_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,D_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,N_=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,U_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,F_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,O_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,B_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,k_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,z_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,H_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,G_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,V_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,W_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,q_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,X_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Y_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Z_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,J_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,K_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,j_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Q_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ey=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ty=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ny=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,iy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ry=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,oy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ay=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ly=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,cy=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,hy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,st={alphahash_fragment:Lg,alphahash_pars_fragment:Dg,alphamap_fragment:Ng,alphamap_pars_fragment:Ug,alphatest_fragment:Fg,alphatest_pars_fragment:Og,aomap_fragment:Bg,aomap_pars_fragment:kg,batching_pars_vertex:zg,batching_vertex:Hg,begin_vertex:Gg,beginnormal_vertex:Vg,bsdfs:Wg,iridescence_fragment:qg,bumpmap_pars_fragment:Xg,clipping_planes_fragment:Yg,clipping_planes_pars_fragment:$g,clipping_planes_pars_vertex:Zg,clipping_planes_vertex:Jg,color_fragment:Kg,color_pars_fragment:jg,color_pars_vertex:Qg,color_vertex:ex,common:tx,defaultnormal_vertex:nx,displacementmap_pars_vertex:ix,displacementmap_vertex:sx,emissivemap_fragment:rx,emissivemap_pars_fragment:ox,colorspace_fragment:ax,colorspace_pars_fragment:lx,envmap_fragment:cx,envmap_common_pars_fragment:hx,envmap_pars_fragment:ux,envmap_pars_vertex:dx,envmap_physical_pars_fragment:bx,envmap_vertex:fx,fog_vertex:px,fog_pars_vertex:mx,fog_fragment:gx,fog_pars_fragment:xx,gradientmap_pars_fragment:_x,lightmap_pars_fragment:yx,lights_lambert_fragment:vx,lights_lambert_pars_fragment:Mx,lights_pars_begin:Sx,lights_toon_fragment:Ex,lights_toon_pars_fragment:Tx,lights_phong_fragment:wx,lights_phong_pars_fragment:Ax,lights_physical_fragment:Rx,lights_physical_pars_fragment:Cx,lights_fragment_begin:Px,lights_fragment_maps:Ix,lights_fragment_end:Lx,lightprobes_pars_fragment:Dx,logdepthbuf_fragment:Nx,logdepthbuf_pars_fragment:Ux,logdepthbuf_pars_vertex:Fx,logdepthbuf_vertex:Ox,map_fragment:Bx,map_pars_fragment:kx,map_particle_fragment:zx,map_particle_pars_fragment:Hx,metalnessmap_fragment:Gx,metalnessmap_pars_fragment:Vx,morphinstance_vertex:Wx,morphcolor_vertex:qx,morphnormal_vertex:Xx,morphtarget_pars_vertex:Yx,morphtarget_vertex:$x,normal_fragment_begin:Zx,normal_fragment_maps:Jx,normal_pars_fragment:Kx,normal_pars_vertex:jx,normal_vertex:Qx,normalmap_pars_fragment:e_,clearcoat_normal_fragment_begin:t_,clearcoat_normal_fragment_maps:n_,clearcoat_pars_fragment:i_,iridescence_pars_fragment:s_,opaque_fragment:r_,packing:o_,premultiplied_alpha_fragment:a_,project_vertex:l_,dithering_fragment:c_,dithering_pars_fragment:h_,roughnessmap_fragment:u_,roughnessmap_pars_fragment:d_,shadowmap_pars_fragment:f_,shadowmap_pars_vertex:p_,shadowmap_vertex:m_,shadowmask_pars_fragment:g_,skinbase_vertex:x_,skinning_pars_vertex:__,skinning_vertex:y_,skinnormal_vertex:v_,specularmap_fragment:M_,specularmap_pars_fragment:S_,tonemapping_fragment:b_,tonemapping_pars_fragment:E_,transmission_fragment:T_,transmission_pars_fragment:w_,uv_pars_fragment:A_,uv_pars_vertex:R_,uv_vertex:C_,worldpos_vertex:P_,background_vert:I_,background_frag:L_,backgroundCube_vert:D_,backgroundCube_frag:N_,cube_vert:U_,cube_frag:F_,depth_vert:O_,depth_frag:B_,distance_vert:k_,distance_frag:z_,equirect_vert:H_,equirect_frag:G_,linedashed_vert:V_,linedashed_frag:W_,meshbasic_vert:q_,meshbasic_frag:X_,meshlambert_vert:Y_,meshlambert_frag:$_,meshmatcap_vert:Z_,meshmatcap_frag:J_,meshnormal_vert:K_,meshnormal_frag:j_,meshphong_vert:Q_,meshphong_frag:ey,meshphysical_vert:ty,meshphysical_frag:ny,meshtoon_vert:iy,meshtoon_frag:sy,points_vert:ry,points_frag:oy,shadow_vert:ay,shadow_frag:ly,sprite_vert:cy,sprite_frag:hy},we={common:{diffuse:{value:new Le(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Le(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Le(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Le(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},Ci={basic:{uniforms:En([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:st.meshbasic_vert,fragmentShader:st.meshbasic_frag},lambert:{uniforms:En([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Le(0)},envMapIntensity:{value:1}}]),vertexShader:st.meshlambert_vert,fragmentShader:st.meshlambert_frag},phong:{uniforms:En([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Le(0)},specular:{value:new Le(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:st.meshphong_vert,fragmentShader:st.meshphong_frag},standard:{uniforms:En([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new Le(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag},toon:{uniforms:En([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new Le(0)}}]),vertexShader:st.meshtoon_vert,fragmentShader:st.meshtoon_frag},matcap:{uniforms:En([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:st.meshmatcap_vert,fragmentShader:st.meshmatcap_frag},points:{uniforms:En([we.points,we.fog]),vertexShader:st.points_vert,fragmentShader:st.points_frag},dashed:{uniforms:En([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:st.linedashed_vert,fragmentShader:st.linedashed_frag},depth:{uniforms:En([we.common,we.displacementmap]),vertexShader:st.depth_vert,fragmentShader:st.depth_frag},normal:{uniforms:En([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:st.meshnormal_vert,fragmentShader:st.meshnormal_frag},sprite:{uniforms:En([we.sprite,we.fog]),vertexShader:st.sprite_vert,fragmentShader:st.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:st.background_vert,fragmentShader:st.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:st.backgroundCube_vert,fragmentShader:st.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:st.cube_vert,fragmentShader:st.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:st.equirect_vert,fragmentShader:st.equirect_frag},distance:{uniforms:En([we.common,we.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:st.distance_vert,fragmentShader:st.distance_frag},shadow:{uniforms:En([we.lights,we.fog,{color:{value:new Le(0)},opacity:{value:1}}]),vertexShader:st.shadow_vert,fragmentShader:st.shadow_frag}};Ci.physical={uniforms:En([Ci.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Le(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Le(0)},specularColor:{value:new Le(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag};var Gc={r:0,b:0,g:0},uy=new lt,Jp=new Ke;Jp.set(-1,0,0,0,1,0,0,0,1);function dy(n,e,t,i,s,r){let o=new Le(0),a=s===!0?0:1,l,c,h=null,u=0,d=null;function f(y){let v=y.isScene===!0?y.background:null;if(v&&v.isTexture){let S=y.backgroundBlurriness>0;v=e.get(v,S)}return v}function p(y){let v=!1,S=f(y);S===null?m(o,a):S&&S.isColor&&(m(S,1),v=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||v)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(y,v){let S=f(v);S&&S.isCubeTexture?(c===void 0&&(c=new qe(new yt(1,1,1),new gn({name:"BackgroundCubeMaterial",uniforms:js(Ci.backgroundCube.uniforms),vertexShader:Ci.backgroundCube.vertexShader,fragmentShader:Ci.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,T,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(uy.makeRotationFromEuler(v.backgroundRotation)).transpose(),S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Jp),c.material.toneMapped=mt.getTransfer(S.colorSpace)!==Et,(h!==S||u!==S.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=S,u=S.version,d=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new qe(new Yt(2,2),new gn({name:"BackgroundMaterial",uniforms:js(Ci.background.uniforms),vertexShader:Ci.background.vertexShader,fragmentShader:Ci.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=mt.getTransfer(S.colorSpace)!==Et,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(h!==S||u!==S.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,h=S,u=S.version,d=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,v){y.getRGB(Gc,ku(n)),t.buffers.color.setClear(Gc.r,Gc.g,Gc.b,v,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,v=1){o.set(y),a=v,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,m(o,a)},render:p,addToRenderList:M,dispose:g}}function fy(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,o=!1;function a(D,z,W,R,B){let U=!1,O=u(D,R,W,z);r!==O&&(r=O,c(r.object)),U=f(D,R,W,B),U&&p(D,R,W,B),B!==null&&e.update(B,n.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,S(D,z,W,R),B!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function l(){return n.createVertexArray()}function c(D){return n.bindVertexArray(D)}function h(D){return n.deleteVertexArray(D)}function u(D,z,W,R){let B=R.wireframe===!0,U=i[z.id];U===void 0&&(U={},i[z.id]=U);let O=D.isInstancedMesh===!0?D.id:0,Z=U[O];Z===void 0&&(Z={},U[O]=Z);let V=Z[W.id];V===void 0&&(V={},Z[W.id]=V);let K=V[B];return K===void 0&&(K=d(l()),V[B]=K),K}function d(D){let z=[],W=[],R=[];for(let B=0;B<t;B++)z[B]=0,W[B]=0,R[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:z,enabledAttributes:W,attributeDivisors:R,object:D,attributes:{},index:null}}function f(D,z,W,R){let B=r.attributes,U=z.attributes,O=0,Z=W.getAttributes();for(let V in Z)if(Z[V].location>=0){let ne=B[V],Ae=U[V];if(Ae===void 0&&(V==="instanceMatrix"&&D.instanceMatrix&&(Ae=D.instanceMatrix),V==="instanceColor"&&D.instanceColor&&(Ae=D.instanceColor)),ne===void 0||ne.attribute!==Ae||Ae&&ne.data!==Ae.data)return!0;O++}return r.attributesNum!==O||r.index!==R}function p(D,z,W,R){let B={},U=z.attributes,O=0,Z=W.getAttributes();for(let V in Z)if(Z[V].location>=0){let ne=U[V];ne===void 0&&(V==="instanceMatrix"&&D.instanceMatrix&&(ne=D.instanceMatrix),V==="instanceColor"&&D.instanceColor&&(ne=D.instanceColor));let Ae={};Ae.attribute=ne,ne&&ne.data&&(Ae.data=ne.data),B[V]=Ae,O++}r.attributes=B,r.attributesNum=O,r.index=R}function M(){let D=r.newAttributes;for(let z=0,W=D.length;z<W;z++)D[z]=0}function m(D){g(D,0)}function g(D,z){let W=r.newAttributes,R=r.enabledAttributes,B=r.attributeDivisors;W[D]=1,R[D]===0&&(n.enableVertexAttribArray(D),R[D]=1),B[D]!==z&&(n.vertexAttribDivisor(D,z),B[D]=z)}function y(){let D=r.newAttributes,z=r.enabledAttributes;for(let W=0,R=z.length;W<R;W++)z[W]!==D[W]&&(n.disableVertexAttribArray(W),z[W]=0)}function v(D,z,W,R,B,U,O){O===!0?n.vertexAttribIPointer(D,z,W,B,U):n.vertexAttribPointer(D,z,W,R,B,U)}function S(D,z,W,R){M();let B=R.attributes,U=W.getAttributes(),O=z.defaultAttributeValues;for(let Z in U){let V=U[Z];if(V.location>=0){let K=B[Z];if(K===void 0&&(Z==="instanceMatrix"&&D.instanceMatrix&&(K=D.instanceMatrix),Z==="instanceColor"&&D.instanceColor&&(K=D.instanceColor)),K!==void 0){let ne=K.normalized,Ae=K.itemSize,ze=e.get(K);if(ze===void 0)continue;let j=ze.buffer,be=ze.type,Pe=ze.bytesPerElement,Ge=be===n.INT||be===n.UNSIGNED_INT||K.gpuType===sc;if(K.isInterleavedBufferAttribute){let Ee=K.data,Ve=Ee.isInterleavedBuffer===!0?Ee.stride:Ee.itemSize,Nt=K.offset;if(Ee.isInstancedInterleavedBuffer||Ee.isInstancedBufferAttribute){for(let Xe=0;Xe<V.locationSize;Xe++)g(V.location+Xe,Ee.meshPerAttribute);D.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let Xe=0;Xe<V.locationSize;Xe++)m(V.location+Xe);n.bindBuffer(n.ARRAY_BUFFER,j);for(let Xe=0;Xe<V.locationSize;Xe++)v(V.location+Xe,Ae/V.locationSize,be,ne,Ve*Pe,(Nt+Ae/V.locationSize*Xe)*Pe,Ge)}else{if(K.isInstancedBufferAttribute){for(let Ee=0;Ee<V.locationSize;Ee++)g(V.location+Ee,K.meshPerAttribute);D.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Ee=0;Ee<V.locationSize;Ee++)m(V.location+Ee);n.bindBuffer(n.ARRAY_BUFFER,j);for(let Ee=0;Ee<V.locationSize;Ee++)v(V.location+Ee,Ae/V.locationSize,be,ne,Ae*Pe,Ae/V.locationSize*Ee*Pe,Ge)}}else if(O!==void 0){let ne=O[Z];if(ne!==void 0)switch(ne.length){case 2:n.vertexAttrib2fv(V.location,ne);break;case 3:n.vertexAttrib3fv(V.location,ne);break;case 4:n.vertexAttrib4fv(V.location,ne);break;default:n.vertexAttrib1fv(V.location,ne)}}}}y()}function A(){L();for(let D in i){let z=i[D];for(let W in z){let R=z[W];for(let B in R){let U=R[B];for(let O in U)h(U[O].object),delete U[O];delete R[B]}}delete i[D]}}function T(D){if(i[D.id]===void 0)return;let z=i[D.id];for(let W in z){let R=z[W];for(let B in R){let U=R[B];for(let O in U)h(U[O].object),delete U[O];delete R[B]}}delete i[D.id]}function _(D){for(let z in i){let W=i[z];for(let R in W){let B=W[R];if(B[D.id]===void 0)continue;let U=B[D.id];for(let O in U)h(U[O].object),delete U[O];delete B[D.id]}}}function b(D){for(let z in i){let W=i[z],R=D.isInstancedMesh===!0?D.id:0,B=W[R];if(B!==void 0){for(let U in B){let O=B[U];for(let Z in O)h(O[Z].object),delete O[Z];delete B[U]}delete W[R],Object.keys(W).length===0&&delete i[z]}}}function L(){C(),o=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:M,enableAttribute:m,disableUnusedAttributes:y}}function py(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function my(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==pi&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let b=_===fi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==Un&&_!==jn&&!b&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Ye("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ye("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ye("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),v=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),T=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:M,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:S,maxSamples:A,samples:T}}function gy(n){let e=this,t=null,i=0,s=!1,r=!1,o=new ci,a=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,M=u.clipIntersection,m=u.clipShadows,g=n.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let y=r?0:i,v=y*4,S=g.clippingState||null;l.value=S,S=h(p,d,v,f);for(let A=0;A!==v;++A)S[A]=t[A];g.clippingState=S,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,f,p){let M=u!==null?u.length:0,m=null;if(M!==0){if(m=l.value,p!==!0||m===null){let g=f+M*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let v=0,S=f;v!==M;++v,S+=4)o.copy(u[v]).applyMatrix4(y,a),o.normal.toArray(m,S),m[S+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,m}}var pa=class extends Gn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Uo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new yt(5,5,5),r=new gn({name:"CubemapFromEquirect",uniforms:js(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:en,blending:Ys});r.uniforms.tEquirect.value=t;let o=new qe(s,r),a=t.minFilter;return t.minFilter===Zi&&(t.minFilter=Cn),new Gr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},Rp=256,xy=3,_y=20,Kp=256,jp=16,yy=3,vy=new I,My=new Le,Yr=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Gr(1,10,null),this._boxMesh=new qe(new yt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=vy}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,M=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(e.background=l.getClearColor(My));let m=new Gr(i,s,h);return m.position.copy(a),m.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=M,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ip(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Pp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Rp,gp(e))}_fromTexture(e,t){e.mapping===Zs||e.mapping===Wr?this._setSize(e.image.length===0?Rp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=Cp(e,!1,!1),i=Math.log2(e)-xy;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Cp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Zs||e.mapping===Wr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ip()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Pp()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Sy(),this._integrationMaterial=by());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/jp);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-yy)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Kp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ey());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function Cp(n,e,t){return new pa(n,{minFilter:Zi,generateMipmaps:e,type:fi,colorSpace:bo,depthBuffer:t})}function ma(n,e,t){return new gn({name:n,uniforms:e,vertexShader:st.cube_vert,fragmentShader:t,side:en,blending:Ys,depthTest:!1,depthWrite:!1})}function Sy(){return ma("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Kp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function by(){return ma("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:jp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ey(){return ma("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_y}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Pp(){return ma("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ip(){return ma("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Ty(n){let e=new WeakMap,t=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===tc||f===nc)if(e.has(d)){let p=e.get(d).texture;return a(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let M=new pa(p.height);return M.fromEquirectangularTexture(n,d),e.set(d,M),d.addEventListener("dispose",c),a(M.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===tc||f===nc,M=f===Zs||f===Wr;if(p||M){let m=t.get(d),g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new Yr(n)),m=p?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{let y=d.image;return p&&y&&y.height>0||M&&y&&l(y)?(i===null&&(i=new Yr(n)),m=p?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function a(d,f){return f===tc?d.mapping=Zs:f===nc&&(d.mapping=Wr),d}function l(d){let f=0,p=6;for(let M=0;M<p;M++)d[M]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function wy(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&ks("WebGLRenderer: "+i+" extension not supported."),s}}}function Ay(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let M=r.get(p);M&&(e.remove(M),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,M){return s[M.id]!==void 0||(M.addEventListener("dispose",a),s[M.id]=new WeakRef(M),o.register(M,M.id,M),t.memory.geometries++),M}function h(p){let M=p.attributes;for(let m in M)e.update(M[m],n.ARRAY_BUFFER)}function u(p){let M=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=M!==null?M.array.length:m.array.length/3-1,v=m.count>=65535?Io:Po,S=new v(Math.ceil(y/3)*6,1),A=S.array;if(M!==null){let _=M.array;g=M.version;for(let b=0,L=0;b<y;b+=3){let C=_[b+0],D=_[b+1],z=_[b+2];A[L++]=C,A[L++]=D,A[L++]=D,A[L++]=z,A[L++]=z,A[L++]=C}}else{g=m.version;for(let _=0,b=0;_<y;_+=3){let L=_+0,C=_+1,D=_+2;A[b++]=L,A[b++]=C,A[b++]=C,A[b++]=D,A[b++]=D,A[b++]=L}}S.version=g;let T=r.get(p);T&&e.remove(T),r.set(p,S)}function d(p){let M=r.get(p);if(M){let m=p.index;m!==null&&M.version<m.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in s){let M=s[p].deref();M!==void 0&&l(M)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Ry(n,e,t){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){n.drawElements(i,d,r,u*o),t.update(d,i,1)}function c(u,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,u*o,f),t.update(d,i,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let M=0;for(let m=0;m<f;m++)M+=d[m];t.update(M,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Cy(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:$e("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Py(n,e,t){let i=new WeakMap,s=new Dt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==u){let L=function(){_.dispose(),i.delete(a),a.removeEventListener("dispose",L)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],v=0;f===!0&&(v=1),p===!0&&(v=2),M===!0&&(v=3);let S=a.attributes.position.count*v,A=1;S>e.maxTextureSize&&(A=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);let T=new Float32Array(S*A*4*u),_=new Ao(T,S,A,u);_.type=jn,_.needsUpdate=!0;let b=v*4;for(let C=0;C<u;C++){let D=m[C],z=g[C],W=y[C],R=S*A*4*C;for(let B=0;B<D.count;B++){let U=B*b;f===!0&&(s.fromBufferAttribute(D,B),T[R+U+0]=s.x,T[R+U+1]=s.y,T[R+U+2]=s.z,T[R+U+3]=0),p===!0&&(s.fromBufferAttribute(z,B),T[R+U+4]=s.x,T[R+U+5]=s.y,T[R+U+6]=s.z,T[R+U+7]=0),M===!0&&(s.fromBufferAttribute(W,B),T[R+U+8]=s.x,T[R+U+9]=s.y,T[R+U+10]=s.z,T[R+U+11]=W.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new oe(S,A)},i.set(a,d),a.addEventListener("dispose",L)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let M=0;M<c.length;M++)f+=c[M];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function Iy(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var Ly={[vu]:"LINEAR_TONE_MAPPING",[Mu]:"REINHARD_TONE_MAPPING",[Su]:"CINEON_TONE_MAPPING",[ia]:"ACES_FILMIC_TONE_MAPPING",[Eu]:"AGX_TONE_MAPPING",[Tu]:"NEUTRAL_TONE_MAPPING",[bu]:"CUSTOM_TONE_MAPPING"};function Dy(n,e,t,i,s,r){let o=new Gn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Tt;h.setAttribute("position",new Ze([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ze([0,2,0,0,2,0],2));let u=new kl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new qe(h,u),f=new ta(-1,1,1,-1,0,1),p=null,M=null,m=!1,g,y=null,v=[],S=!1;this.setSize=function(A,T){o.setSize(A,T),a!==null&&a.setSize(A,T),l!==null&&l.setSize(A,T);for(let _=0;_<v.length;_++){let b=v[_];b.setSize&&b.setSize(A,T)}},this.setEffects=function(A){v=A,S=v.length>0&&v[0].isRenderPass===!0;let T=o.width,_=o.height;v.length>0&&a===null&&(a=new Gn(T,_,{type:fi,depthBuffer:!1,stencilBuffer:!1}),l=new Gn(T,_,{type:fi,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&v.some(L=>L.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&c===null&&(c=new Yi(T,_),r===!0&&(c.format=Ji,c.type=Js)),o.dispose(),o.depthTexture=b?c:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let L=0;L<v.length;L++){let C=v[L];C.setSize&&C.setSize(T,_),b&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(A,T){if(m||A.toneMapping===Ai&&v.length===0)return!1;if(y=T,T!==null){let _=T.width,b=T.height;(o.width!==_||o.height!==b)&&this.setSize(_,b)}return S===!1&&A.setRenderTarget(o),g=A.toneMapping,A.toneMapping=Ai,!0},this.hasRenderPass=function(){return S},this.end=function(A,T){A.toneMapping=g,m=!0;let _=o,b=a;for(let L=0;L<v.length;L++){let C=v[L];C.enabled!==!1&&(C.render(A,b,_,T),C.needsSwap!==!1&&(_=b,b=b===a?l:a))}if(p!==A.outputColorSpace||M!==A.toneMapping){p=A.outputColorSpace,M=A.toneMapping,u.defines={},mt.getTransfer(p)===Et&&(u.defines.SRGB_TRANSFER="");let L=Ly[M];L&&(u.defines[L]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,A.setRenderTarget(y),A.render(d,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Qp=new Pn,em=new Yi(1,1),tm=new Fo(1),nm=new Ao,im=new Il,sm=new Uo,Lp=[],Dp=[],Np=new Float32Array(16),Up=new Float32Array(9),Fp=new Float32Array(4);function $r(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Lp[s];if(r===void 0&&(r=new Float32Array(s),Lp[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function tn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function nn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function qc(n,e){let t=Dp[e];t===void 0&&(t=new Int32Array(e),Dp[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Ny(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Uy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;n.uniform2fv(this.addr,e),nn(t,e)}}function Fy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(tn(t,e))return;n.uniform3fv(this.addr,e),nn(t,e)}}function Oy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;n.uniform4fv(this.addr,e),nn(t,e)}}function By(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(tn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,i))return;Fp.set(i),n.uniformMatrix2fv(this.addr,!1,Fp),nn(t,i)}}function ky(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(tn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,i))return;Up.set(i),n.uniformMatrix3fv(this.addr,!1,Up),nn(t,i)}}function zy(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(tn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,i))return;Np.set(i),n.uniformMatrix4fv(this.addr,!1,Np),nn(t,i)}}function Hy(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Gy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;n.uniform2iv(this.addr,e),nn(t,e)}}function Vy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(tn(t,e))return;n.uniform3iv(this.addr,e),nn(t,e)}}function Wy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;n.uniform4iv(this.addr,e),nn(t,e)}}function qy(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Xy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;n.uniform2uiv(this.addr,e),nn(t,e)}}function Yy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(tn(t,e))return;n.uniform3uiv(this.addr,e),nn(t,e)}}function $y(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;n.uniform4uiv(this.addr,e),nn(t,e)}}function Xc(n){return n.version===0&&(n.compareFunction=Uu,n.needsUpdate=!0),n}function Zy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Xc(em):r=Qp,t.setTexture2D(e||r,s)}function Jy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||im,s)}function Ky(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Xc(tm):r=sm,t.setTextureCube(e||r,s)}function jy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||nm,s)}function Qy(n){switch(n){case 5126:return Ny;case 35664:return Uy;case 35665:return Fy;case 35666:return Oy;case 35674:return By;case 35675:return ky;case 35676:return zy;case 5124:case 35670:return Hy;case 35667:case 35671:return Gy;case 35668:case 35672:return Vy;case 35669:case 35673:return Wy;case 5125:return qy;case 36294:return Xy;case 36295:return Yy;case 36296:return $y;case 35678:case 36198:case 36298:case 36306:case 35682:return Zy;case 35679:case 36299:case 36307:return Jy;case 35680:case 36300:case 36308:case 36293:return Ky;case 36289:case 36303:case 36311:case 36292:return jy}}function ev(n,e){n.uniform1fv(this.addr,e)}function tv(n,e){let t=$r(e,this.size,2);n.uniform2fv(this.addr,t)}function nv(n,e){let t=$r(e,this.size,3);n.uniform3fv(this.addr,t)}function iv(n,e){let t=$r(e,this.size,4);n.uniform4fv(this.addr,t)}function sv(n,e){let t=$r(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function rv(n,e){let t=$r(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function ov(n,e){let t=$r(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function av(n,e){n.uniform1iv(this.addr,e)}function lv(n,e){n.uniform2iv(this.addr,e)}function cv(n,e){n.uniform3iv(this.addr,e)}function hv(n,e){n.uniform4iv(this.addr,e)}function uv(n,e){n.uniform1uiv(this.addr,e)}function dv(n,e){n.uniform2uiv(this.addr,e)}function fv(n,e){n.uniform3uiv(this.addr,e)}function pv(n,e){n.uniform4uiv(this.addr,e)}function mv(n,e,t){let i=this.cache,s=e.length,r=qc(t,s);tn(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=Xc(em):o=Qp;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function gv(n,e,t){let i=this.cache,s=e.length,r=qc(t,s);tn(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||im,r[o])}function xv(n,e,t){let i=this.cache,s=e.length,r=qc(t,s);tn(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=Xc(tm):o=sm;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function _v(n,e,t){let i=this.cache,s=e.length,r=qc(t,s);tn(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||nm,r[o])}function yv(n){switch(n){case 5126:return ev;case 35664:return tv;case 35665:return nv;case 35666:return iv;case 35674:return sv;case 35675:return rv;case 35676:return ov;case 5124:case 35670:return av;case 35667:case 35671:return lv;case 35668:case 35672:return cv;case 35669:case 35673:return hv;case 5125:return uv;case 36294:return dv;case 36295:return fv;case 36296:return pv;case 35678:case 36198:case 36298:case 36306:case 35682:return mv;case 35679:case 36299:case 36307:return gv;case 35680:case 36300:case 36308:case 36293:return xv;case 36289:case 36303:case 36311:case 36292:return _v}}var Ju=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Qy(t.type)}},Ku=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=yv(t.type)}},ju=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},$u=/(\w+)(\])?(\[|\.)?/g;function Op(n,e){n.seq.push(e),n.map[e.id]=e}function vv(n,e,t){let i=n.name,s=i.length;for($u.lastIndex=0;;){let r=$u.exec(i),o=$u.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Op(t,c===void 0?new Ju(a,n,e):new Ku(a,n,e));break}else{let u=t.map[a];u===void 0&&(u=new ju(a),Op(t,u)),t=u}}}var Xr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);vv(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function Bp(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Mv=37297,Sv=0;function bv(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var kp=new Ke;function Ev(n){mt._getMatrix(kp,mt.workingColorSpace,n);let e=`mat3( ${kp.elements.map(t=>t.toFixed(4))} )`;switch(mt.getTransfer(n)){case Eo:return[e,"LinearTransferOETF"];case Et:return[e,"sRGBTransferOETF"];default:return Ye("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function zp(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+bv(n.getShaderSource(e),a)}else return r}function Tv(n,e){let t=Ev(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var wv={[vu]:"Linear",[Mu]:"Reinhard",[Su]:"Cineon",[ia]:"ACESFilmic",[Eu]:"AgX",[Tu]:"Neutral",[bu]:"Custom"};function Av(n,e){let t=wv[e];return t===void 0?(Ye("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Vc=new I;function Rv(){mt.getLuminanceCoefficients(Vc);let n=Vc.x.toFixed(4),e=Vc.y.toFixed(4),t=Vc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Cv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(fa).join(`
`)}function Pv(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Iv(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function fa(n){return n!==""}function Hp(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Gp(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Lv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qu(n){return n.replace(Lv,Dv)}function Dv(n,e){let t=st[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Qu(t)}var Nv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Vp(n){return n.replace(Nv,Uv)}function Uv(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Wp(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Fv={[Xs]:"SHADOWMAP_TYPE_PCF",[Vr]:"SHADOWMAP_TYPE_VSM"};function Ov(n){return Fv[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Bv={[Wr]:"ENVMAP_MODE_REFRACTION"};function kv(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Bv[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var zv={[ec]:"ENVMAP_BLENDING_MULTIPLY",[tp]:"ENVMAP_BLENDING_MIX",[np]:"ENVMAP_BLENDING_ADD"};function Hv(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":zv[n.combine]||"ENVMAP_BLENDING_NONE"}function Gv(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Ov(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=kv(t),u=Hv(t),d=Cv(t),f=Pv(r),p=s.createProgram(),M,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(M=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(fa).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(fa).join(`
`),m.length>0&&(m+=`
`)):(M=[Wp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(fa).join(`
`),m=[Wp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ai?"#define TONE_MAPPING":"",t.toneMapping!==Ai?st.tonemapping_pars_fragment:"",t.toneMapping!==Ai?Av("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",st.colorspace_pars_fragment,Tv("linearToOutputTexel",t.outputColorSpace),Rv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(fa).join(`
`)),o=Qu(o),o=Hp(o,t),o=Gp(o,t),a=Qu(a),a=Hp(a,t),a=Gp(a,t),o=Vp(o),a=Vp(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,M=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",t.glslVersion===Ou?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ou?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+M+o,v=g+m+a,S=Bp(s,s.VERTEX_SHADER,y),A=Bp(s,s.FRAGMENT_SHADER,v);s.attachShader(p,S),s.attachShader(p,A),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function T(C){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(p)||"",z=s.getShaderInfoLog(S)||"",W=s.getShaderInfoLog(A)||"",R=D.trim(),B=z.trim(),U=W.trim(),O=!0,Z=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,S,A);else{let V=zp(s,S,"vertex"),K=zp(s,A,"fragment");$e("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+R+`
`+V+`
`+K)}else R!==""?Ye("WebGLProgram: Program Info Log:",R):(B===""||U==="")&&(Z=!1);Z&&(C.diagnostics={runnable:O,programLog:R,vertexShader:{log:B,prefix:M},fragmentShader:{log:U,prefix:m}})}s.deleteShader(S),s.deleteShader(A),_=new Xr(s,p),b=Iv(s,p)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let b;this.getAttributes=function(){return b===void 0&&T(this),b};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(p,Mv)),L},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Sv++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=S,this.fragmentShader=A,this}var Vv=0,ed=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new td(e),t.set(e,i)),i}},td=class{constructor(e){this.id=Vv++,this.code=e,this.usedTimes=0}};function Wv(n){return n===ys||n===ca||n===ha}function qv(n,e,t,i,s,r){let o=new Ro,a=new ed,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,b,L,C,D,z){let W=C.fog,R=D.geometry,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?C.environment:null,U=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,O=e.get(_.envMap||B,U),Z=d[_.type],V=i.precision;_.precision!==null&&(V=i.getMaxPrecision(_.precision),V!==_.precision&&Ye("WebGLProgram.getParameters:",_.precision,"not supported, using",V,"instead."));let K=R.morphAttributes.position||R.morphAttributes.normal||R.morphAttributes.color,ne=K!==void 0?K.length:0,Ae=0;R.morphAttributes.position!==void 0&&(Ae=1),R.morphAttributes.normal!==void 0&&(Ae=2),R.morphAttributes.color!==void 0&&(Ae=3);let ze,j,be,Pe;if(Z){let Te=Ci[Z];ze=Te.vertexShader,j=Te.fragmentShader}else{ze=_.vertexShader,j=_.fragmentShader;let Te=a.getVertexShaderStage(_),wt=a.getFragmentShaderStage(_);a.update(_,Te,wt),be=Te.id,Pe=wt.id}let Ge=n.getRenderTarget(),Ee=n.state.buffers.depth.getReversed(),Ve=D.isInstancedMesh===!0,Nt=D.isBatchedMesh===!0,Xe=!!_.map,rt=!!_.matcap,ht=!!O,re=ht&&O.isPMREMTexture===!0,pe=!!_.aoMap,ue=!!_.lightMap,Ce=!!_.bumpMap&&_.wireframe===!1,Me=!!_.normalMap,Qe=!!_.displacementMap,Fe=!!_.emissiveMap,ut=!!_.metalnessMap,dt=!!_.roughnessMap,vt=_.anisotropy>0,H=_.clearcoat>0,Zt=_.diffuseRoughness>0,at=_.dispersion>0,Ct=_.retroreflectivity>0,_e=_.iridescence>0,Vt=_.sheen>0,We=_.transmission>0,Je=vt&&!!_.anisotropyMap,P=H&&!!_.clearcoatMap,E=H&&!!_.clearcoatNormalMap,X=H&&!!_.clearcoatRoughnessMap,ae=Zt&&!!_.diffuseRoughnessMap,se=_e&&!!_.iridescenceMap,de=_e&&!!_.iridescenceThicknessMap,ye=Vt&&!!_.sheenColorMap,Q=Vt&&!!_.sheenRoughnessMap,ee=!!_.specularMap,me=!!_.specularColorMap,N=!!_.specularIntensityMap,te=We&&!!_.transmissionMap,J=We&&!!_.thicknessMap,ge=!!_.gradientMap,he=!!_.alphaMap,fe=_.alphaTest>0,Oe=!!_.alphaHash,nt=!!_.extensions,le=Ai;_.toneMapped&&(Ge===null||Ge.isXRRenderTarget===!0)&&(le=n.toneMapping);let He=re?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,tt={shaderID:Z,shaderType:_.type,shaderName:_.name,vertexShader:ze,fragmentShader:j,defines:_.defines,customVertexShaderID:be,customFragmentShaderID:Pe,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:V,batching:Nt,batchingColor:Nt&&D._colorsTexture!==null,instancing:Ve,instancingColor:Ve&&D.instanceColor!==null,instancingMorph:Ve&&D.morphTexture!==null,outputColorSpace:Ge===null?n.outputColorSpace:Ge.isXRRenderTarget===!0?Ge.texture.colorSpace:mt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Xe,matcap:rt,envMap:ht,envMapMode:ht&&O.mapping,envMapPMREM:re,envMapMaxLod:re?He.length-1:null,envMapSize:re?He[0].width:null,aoMap:pe,lightMap:ue,bumpMap:Ce,normalMap:Me,displacementMap:Qe,emissiveMap:Fe,normalMapObjectSpace:Me&&_.normalMapType===rp,normalMapTangentSpace:Me&&_.normalMapType===ua,packedNormalMap:Me&&_.normalMapType===ua&&Wv(_.normalMap.format),metalnessMap:ut,roughnessMap:dt,anisotropy:vt,anisotropyMap:Je,clearcoat:H,clearcoatMap:P,clearcoatNormalMap:E,clearcoatRoughnessMap:X,diffuseRoughness:Zt,diffuseRoughnessMap:ae,dispersion:at,retroreflection:Ct,iridescence:_e,iridescenceMap:se,iridescenceThicknessMap:de,sheen:Vt,sheenColorMap:ye,sheenRoughnessMap:Q,specularMap:ee,specularColorMap:me,specularIntensityMap:N,transmission:We,transmissionMap:te,thicknessMap:J,gradientMap:ge,opaque:_.transparent===!1&&_.blending===_s&&_.alphaToCoverage===!1,alphaMap:he,alphaTest:fe,alphaHash:Oe,combine:_.combine,mapUv:Xe&&f(_.map.channel),aoMapUv:pe&&f(_.aoMap.channel),lightMapUv:ue&&f(_.lightMap.channel),bumpMapUv:Ce&&f(_.bumpMap.channel),normalMapUv:Me&&f(_.normalMap.channel),displacementMapUv:Qe&&f(_.displacementMap.channel),emissiveMapUv:Fe&&f(_.emissiveMap.channel),metalnessMapUv:ut&&f(_.metalnessMap.channel),roughnessMapUv:dt&&f(_.roughnessMap.channel),anisotropyMapUv:Je&&f(_.anisotropyMap.channel),clearcoatMapUv:P&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:E&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ae&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:se&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:de&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:Q&&f(_.sheenRoughnessMap.channel),specularMapUv:ee&&f(_.specularMap.channel),specularColorMapUv:me&&f(_.specularColorMap.channel),specularIntensityMapUv:N&&f(_.specularIntensityMap.channel),transmissionMapUv:te&&f(_.transmissionMap.channel),thicknessMapUv:J&&f(_.thicknessMap.channel),alphaMapUv:he&&f(_.alphaMap.channel),vertexTangents:!!R.attributes.tangent&&(Me||vt),vertexNormals:!!R.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!R.attributes.color&&R.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!R.attributes.uv&&(Xe||he),fog:!!W,useFog:_.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||R.attributes.normal===void 0&&Me===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ee,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:R.attributes.position!==void 0,morphTargets:R.morphAttributes.position!==void 0,morphNormals:R.morphAttributes.normal!==void 0,morphColors:R.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:Ae,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:z.filter(Te=>Te.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:le,decodeVideoTexture:Xe&&_.map.isVideoTexture===!0&&mt.getTransfer(_.map.colorSpace)===Et,decodeVideoTextureEmissive:Fe&&_.emissiveMap.isVideoTexture===!0&&mt.getTransfer(_.emissiveMap.colorSpace)===Et,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===In,flipSided:_.side===en,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:nt&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(nt&&_.extensions.multiDraw===!0||Nt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return tt.vertexUv1s=l.has(1),tt.vertexUv2s=l.has(2),tt.vertexUv3s=l.has(3),l.clear(),tt}function M(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let L in _.defines)b.push(L),b.push(_.defines[L]);return _.isRawShaderMaterial===!1&&(m(b,_),g(b,_),b.push(n.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function m(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function g(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function y(_){let b=d[_.type],L;if(b){let C=Ci[b];L=Tp.clone(C.uniforms)}else L=_.uniforms;return L}function v(_,b){let L=h.get(b);return L!==void 0?++L.usedTimes:(L=new Gv(n,b,_,s),c.push(L),h.set(b,L)),L}function S(_){if(--_.usedTimes===0){let b=c.indexOf(_);c[b]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function A(_){a.remove(_)}function T(){a.dispose()}return{getParameters:p,getProgramCacheKey:M,getUniforms:y,acquireProgram:v,releaseProgram:S,releaseShaderCache:A,programs:c,dispose:T}}function Xv(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Yv(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function qp(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Xp(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,M,m,g){let y=n[e];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:M,renderOrder:d.renderOrder,z:m,group:g},n[e]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=o(d),y.groupOrder=M,y.renderOrder=d.renderOrder,y.z=m,y.group=g),e++,y}function l(d,f,p,M,m,g,y){y.reversedDepth===!0&&(m=-m);let v=a(d,f,p,M,m,g);p.transmission>0?i.push(v):p.transparent===!0?s.push(v):t.push(v)}function c(d,f,p,M,m,g){let y=a(d,f,p,M,m,g);p.transmission>0?i.unshift(y):p.transparent===!0?s.unshift(y):t.unshift(y)}function h(d,f){t.length>1&&t.sort(d||Yv),i.length>1&&i.sort(f||qp),s.length>1&&s.sort(f||qp)}function u(){for(let d=e,f=n.length;d<f;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function $v(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new Xp,n.set(i,[o])):s>=r.length?(o=new Xp,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Zv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new I,color:new Le};break;case"SpotLight":t={position:new I,direction:new I,color:new Le,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new Le,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new Le,groundColor:new Le};break;case"RectAreaLight":t={color:new Le,position:new I,halfWidth:new I,halfHeight:new I};break}return n[e.id]=t,t}}}function Jv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Kv=0;function jv(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Qv(n){let e=new Zv,t=Jv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new I);let s=new I,r=new lt,o=new lt;function a(c){let h=0,u=0,d=0;for(let z=0;z<9;z++)i.probe[z].set(0,0,0);let f=0,p=0,M=0,m=0,g=0,y=0,v=0,S=0,A=0,T=0,_=0,b=0,L=0,C=0;c.sort(jv);for(let z=0,W=c.length;z<W;z++){let R=c[z],B=R.color,U=R.intensity,O=R.distance,Z=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===ys?Z=R.shadow.map.texture:Z=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)h+=B.r*U,u+=B.g*U,d+=B.b*U;else if(R.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(R.sh.coefficients[V],U);C++}else if(R.isSunLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let K=R.shadow,ne=t.get(R);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),i.sunShadow[p]=ne,i.sunShadowMap[p]=Z;let Ae=K.getViewportCount();for(let ze=0;ze<Ae;ze++)i.sunShadowMatrix[M+ze]=K.getMatrix(ze),i.sunShadowCascade[M+ze]=K._cascadeData[ze];M+=Ae,p++}i.sun[f]=V,f++}else if(R.isDirectionalLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let K=R.shadow,ne=t.get(R);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize=K.mapSize,i.directionalShadow[m]=ne,i.directionalShadowMap[m]=Z,i.directionalShadowMatrix[m]=R.shadow.matrix,A++}i.directional[m]=V,m++}else if(R.isSpotLight){let V=e.get(R);V.position.setFromMatrixPosition(R.matrixWorld),V.color.copy(B).multiplyScalar(U),V.distance=O,V.coneCos=Math.cos(R.angle),V.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),V.decay=R.decay,i.spot[y]=V;let K=R.shadow;if(R.map&&(i.spotLightMap[b]=R.map,b++,K.updateMatrices(R),R.castShadow&&L++),i.spotLightMatrix[y]=K.matrix,R.castShadow){let ne=t.get(R);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize=K.mapSize,i.spotShadow[y]=ne,i.spotShadowMap[y]=Z,_++}y++}else if(R.isRectAreaLight){let V=e.get(R);V.color.copy(B).multiplyScalar(U),V.halfWidth.set(R.width*.5,0,0),V.halfHeight.set(0,R.height*.5,0),i.rectArea[v]=V,v++}else if(R.isPointLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),V.distance=R.distance,V.decay=R.decay,R.castShadow){let K=R.shadow,ne=t.get(R);ne.shadowIntensity=K.intensity,ne.shadowBias=K.bias,ne.shadowNormalBias=K.normalBias,ne.shadowRadius=K.radius,ne.shadowMapSize=K.mapSize,ne.shadowCameraNear=K.camera.near,ne.shadowCameraFar=K.camera.far,i.pointShadow[g]=ne,i.pointShadowMap[g]=Z,i.pointShadowMatrix[g]=R.shadow.matrix,T++}i.point[g]=V,g++}else if(R.isHemisphereLight){let V=e.get(R);V.skyColor.copy(R.color).multiplyScalar(U),V.groundColor.copy(R.groundColor).multiplyScalar(U),i.hemi[S]=V,S++}}v>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=we.LTC_FLOAT_1,i.rectAreaLTC2=we.LTC_FLOAT_2):(i.rectAreaLTC1=we.LTC_HALF_1,i.rectAreaLTC2=we.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let D=i.hash;(D.sunLength!==f||D.directionalLength!==m||D.pointLength!==g||D.spotLength!==y||D.rectAreaLength!==v||D.hemiLength!==S||D.numSunShadows!==p||D.numDirectionalShadows!==A||D.numPointShadows!==T||D.numSpotShadows!==_||D.numSpotMaps!==b||D.numLightProbes!==C)&&(i.sun.length=f,i.directional.length=m,i.spot.length=y,i.rectArea.length=v,i.point.length=g,i.hemi.length=S,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=M,i.sunShadowCascade.length=M,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+b-L,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=L,i.numLightProbes=C,D.sunLength=f,D.directionalLength=m,D.pointLength=g,D.spotLength=y,D.rectAreaLength=v,D.hemiLength=S,D.numSunShadows=p,D.numDirectionalShadows=A,D.numPointShadows=T,D.numSpotShadows=_,D.numSpotMaps=b,D.numLightProbes=C,i.version=Kv++)}function l(c,h){let u=0,d=0,f=0,p=0,M=0,m=0,g=h.matrixWorldInverse;for(let y=0,v=c.length;y<v;y++){let S=c[y];if(S.isSunLight){let A=i.sun[u];A.direction.setFromMatrixPosition(S.matrixWorld),A.direction.transformDirection(g),u++}else if(S.isDirectionalLight){let A=i.directional[d];A.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),d++}else if(S.isSpotLight){let A=i.spot[p];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),p++}else if(S.isRectAreaLight){let A=i.rectArea[M];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(g),o.identity(),r.copy(S.matrixWorld),r.premultiply(g),o.extractRotation(r),A.halfWidth.set(S.width*.5,0,0),A.halfHeight.set(0,S.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),M++}else if(S.isPointLight){let A=i.point[f];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(g),f++}else if(S.isHemisphereLight){let A=i.hemi[m];A.direction.setFromMatrixPosition(S.matrixWorld),A.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function Yp(n){let e=new Qv(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){i.push(u)}function l(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function eM(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Yp(n),e.set(s,[a])):r>=o.length?(a=new Yp(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var tM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,nM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,iM=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],sM=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],$p=new lt,da=new I,Zu=new I;function rM(n,e,t){let i=new us,s=new oe,r=new oe,o=new Dt,a=new zl,l=new Hl,c={},h=t.maxTextureSize,u={[wi]:en,[en]:wi,[In]:In},d=new gn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:tM,fragmentShader:nM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new Tt;p.setAttribute("position",new Bt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new qe(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xs;let g=this.type;this.render=function(T,_,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===Ff&&(Ye("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Xs);let L=n.getRenderTarget(),C=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),z=n.state;z.setBlending(Ys),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let W=g!==this.type;W&&_.traverse(function(R){R.material&&(Array.isArray(R.material)?R.material.forEach(B=>B.needsUpdate=!0):R.material.needsUpdate=!0)});for(let R=0,B=T.length;R<B;R++){let U=T[R],O=U.shadow;if(O===void 0){Ye("WebGLShadowMap:",U,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let Z=O.getFrameExtents();s.multiply(Z),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Z.x),s.x=r.x*Z.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Z.y),s.y=r.y*Z.y,O.mapSize.y=r.y));let V=n.state.buffers.depth.getReversed();if(O.camera._reversedDepth=V,O.map===null||W===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Vr){if(U.isPointLight){Ye("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Gn(s.x,s.y,{format:ys,type:fi,minFilter:Cn,magFilter:Cn,generateMipmaps:!1}),O.map.texture.name=U.name+".shadowMap",O.map.depthTexture=new Yi(s.x,s.y,jn),O.map.depthTexture.name=U.name+".shadowMapDepth",O.map.depthTexture.format=Wi,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=hn,O.map.depthTexture.magFilter=hn}else U.isPointLight?(O.map=new pa(s.x),O.map.depthTexture=new Fo(s.x,di)):(O.map=new Gn(s.x,s.y),O.map.depthTexture=new Yi(s.x,s.y,di)),O.map.depthTexture.name=U.name+".shadowMap",O.map.depthTexture.format=Wi,this.type===Xs?(O.map.depthTexture.compareFunction=V?Nu:Du,O.map.depthTexture.minFilter=Cn,O.map.depthTexture.magFilter=Cn):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=hn,O.map.depthTexture.magFilter=hn);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let K=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();U.isPointLight!==!0&&O.updateMatrices(U,b);let ne=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:b.layers;for(let Ae=0;Ae<K;Ae++){let ze=O.getCamera(Ae);if(U.isPointLight){let j=O.camera,be=O.matrix,Pe=U.distance||j.far;Pe!==j.far&&(j.far=Pe,j.updateProjectionMatrix()),da.setFromMatrixPosition(U.matrixWorld),j.position.copy(da),Zu.copy(j.position),Zu.add(iM[Ae]),j.up.copy(sM[Ae]),j.lookAt(Zu),j.updateMatrixWorld(),be.makeTranslation(-da.x,-da.y,-da.z),$p.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),O._frustum.setFromProjectionMatrix($p,j.coordinateSystem,j.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,Ae),n.clear();else{Ae===0&&(n.setRenderTarget(O.map),n.clear());let j=O.getViewport(Ae);o.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),z.viewport(o)}i=O.getFrustum(Ae),S(_,b,ze,U,ne,this.type)}O.isPointLightShadow!==!0&&this.type===Vr&&y(O,b),O.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(L,C,D)};function y(T,_){let b=e.update(M);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new Gn(s.x,s.y,{format:ys,type:fi}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(_,null,b,d,M,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(_,null,b,f,M,null)}function v(T,_,b,L){let C=null,D=b.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(D!==void 0)C=D;else if(C=b.isPointLight===!0?l:a,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let z=C.uuid,W=_.uuid,R=c[z];R===void 0&&(R={},c[z]=R);let B=R[W];B===void 0&&(B=C.clone(),R[W]=B,_.addEventListener("dispose",A)),C=B}if(C.visible=_.visible,C.wireframe=_.wireframe,L===Vr?C.side=_.shadowSide!==null?_.shadowSide:_.side:C.side=_.shadowSide!==null?_.shadowSide:u[_.side],C.alphaMap=_.alphaMap,C.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,C.map=_.map,C.clipShadows=_.clipShadows,C.clippingPlanes=_.clippingPlanes,C.clipIntersection=_.clipIntersection,C.displacementMap=_.displacementMap,C.displacementScale=_.displacementScale,C.displacementBias=_.displacementBias,C.wireframeLinewidth=_.wireframeLinewidth,C.linewidth=_.linewidth,b.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let z=n.properties.get(C);z.light=b}return C}function S(T,_,b,L,C,D){if(T.visible===!1)return;if(T.layers.test(C)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&D===Vr)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,T.matrixWorld);let R=e.update(T),B=T.material;if(Array.isArray(B)){let U=R.groups;for(let O=0,Z=U.length;O<Z;O++){let V=U[O],K=B[V.materialIndex];if(K&&K.visible){let ne=v(T,K,L,D);T.onBeforeShadow(n,T,_,b,R,ne,V),n.renderBufferDirect(b,null,R,ne,T,V),T.onAfterShadow(n,T,_,b,R,ne,V)}}}else if(B.visible){let U=v(T,B,L,D);T.onBeforeShadow(n,T,_,b,R,U,null),n.renderBufferDirect(b,null,R,U,T,null),T.onAfterShadow(n,T,_,b,R,U,null)}}let W=T.children;for(let R=0,B=W.length;R<B;R++)S(W[R],_,b,L,C,D)}function A(T){T.target.removeEventListener("dispose",A);for(let b in c){let L=c[b],C=T.target.uuid;C in L&&(L[C].dispose(),delete L[C])}}}function oM(n,e){function t(){let N=!1,te=new Dt,J=null,ge=new Dt(0,0,0,0);return{setMask:function(he){J!==he&&!N&&(n.colorMask(he,he,he,he),J=he)},setLocked:function(he){N=he},setClear:function(he,fe,Oe,nt,le){le===!0&&(he*=nt,fe*=nt,Oe*=nt),te.set(he,fe,Oe,nt),ge.equals(te)===!1&&(n.clearColor(he,fe,Oe,nt),ge.copy(te))},reset:function(){N=!1,J=null,ge.set(-1,0,0,0)}}}function i(){let N=!1,te=!1,J=null,ge=null,he=null;return{setReversed:function(fe){if(te!==fe){let Oe=e.get("EXT_clip_control");fe?Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.ZERO_TO_ONE_EXT):Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.NEGATIVE_ONE_TO_ONE_EXT),te=fe;let nt=he;he=null,this.setClear(nt)}},getReversed:function(){return te},setTest:function(fe){fe?Ee(n.DEPTH_TEST):Ve(n.DEPTH_TEST)},setMask:function(fe){J!==fe&&!N&&(n.depthMask(fe),J=fe)},setFunc:function(fe){if(te&&(fe=mp[fe]),ge!==fe){switch(fe){case yl:n.depthFunc(n.NEVER);break;case vl:n.depthFunc(n.ALWAYS);break;case Ml:n.depthFunc(n.LESS);break;case Cr:n.depthFunc(n.LEQUAL);break;case Sl:n.depthFunc(n.EQUAL);break;case bl:n.depthFunc(n.GEQUAL);break;case El:n.depthFunc(n.GREATER);break;case Tl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ge=fe}},setLocked:function(fe){N=fe},setClear:function(fe){he!==fe&&(he=fe,te&&(fe=1-fe),n.clearDepth(fe))},reset:function(){N=!1,J=null,ge=null,he=null,te=!1}}}function s(){let N=!1,te=null,J=null,ge=null,he=null,fe=null,Oe=null,nt=null,le=null;return{setTest:function(He){N||(He?Ee(n.STENCIL_TEST):Ve(n.STENCIL_TEST))},setMask:function(He){te!==He&&!N&&(n.stencilMask(He),te=He)},setFunc:function(He,tt,Te){(J!==He||ge!==tt||he!==Te)&&(n.stencilFunc(He,tt,Te),J=He,ge=tt,he=Te)},setOp:function(He,tt,Te){(fe!==He||Oe!==tt||nt!==Te)&&(n.stencilOp(He,tt,Te),fe=He,Oe=tt,nt=Te)},setLocked:function(He){N=He},setClear:function(He){le!==He&&(n.clearStencil(He),le=He)},reset:function(){N=!1,te=null,J=null,ge=null,he=null,fe=null,Oe=null,nt=null,le=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],M=null,m=!1,g=null,y=null,v=null,S=null,A=null,T=null,_=null,b=new Le(0,0,0),L=0,C=!1,D=null,z=null,W=null,R=null,B=null,U=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,Z=0,V=n.getParameter(n.VERSION);V.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(V)[1]),O=Z>=1):V.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),O=Z>=2);let K=null,ne={},Ae=n.getParameter(n.SCISSOR_BOX),ze=n.getParameter(n.VIEWPORT),j=new Dt().fromArray(Ae),be=new Dt().fromArray(ze);function Pe(N,te,J,ge){let he=new Uint8Array(4),fe=n.createTexture();n.bindTexture(N,fe),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Oe=0;Oe<J;Oe++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(te,0,n.RGBA,1,1,ge,0,n.RGBA,n.UNSIGNED_BYTE,he):n.texImage2D(te+Oe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,he);return fe}let Ge={};Ge[n.TEXTURE_2D]=Pe(n.TEXTURE_2D,n.TEXTURE_2D,1),Ge[n.TEXTURE_CUBE_MAP]=Pe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ge[n.TEXTURE_2D_ARRAY]=Pe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ge[n.TEXTURE_3D]=Pe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Ee(n.DEPTH_TEST),o.setFunc(Cr),Ce(!1),Me(mu),Ee(n.CULL_FACE),pe(Ys);function Ee(N){h[N]!==!0&&(n.enable(N),h[N]=!0)}function Ve(N){h[N]!==!1&&(n.disable(N),h[N]=!1)}function Nt(N,te){return d[N]!==te?(n.bindFramebuffer(N,te),d[N]=te,N===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=te),N===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=te),!0):!1}function Xe(N,te){let J=p,ge=!1;if(N){J=f.get(te),J===void 0&&(J=[],f.set(te,J));let he=N.textures;if(J.length!==he.length||J[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Oe=he.length;fe<Oe;fe++)J[fe]=n.COLOR_ATTACHMENT0+fe;J.length=he.length,ge=!0}}else J[0]!==n.BACK&&(J[0]=n.BACK,ge=!0);ge&&n.drawBuffers(J)}function rt(N){return M!==N?(n.useProgram(N),M=N,!0):!1}let ht={[$s]:n.FUNC_ADD,[Bf]:n.FUNC_SUBTRACT,[kf]:n.FUNC_REVERSE_SUBTRACT};ht[zf]=n.MIN,ht[Hf]=n.MAX;let re={[Gf]:n.ZERO,[Vf]:n.ONE,[Wf]:n.SRC_COLOR,[_u]:n.SRC_ALPHA,[Jf]:n.SRC_ALPHA_SATURATE,[$f]:n.DST_COLOR,[Xf]:n.DST_ALPHA,[qf]:n.ONE_MINUS_SRC_COLOR,[yu]:n.ONE_MINUS_SRC_ALPHA,[Zf]:n.ONE_MINUS_DST_COLOR,[Yf]:n.ONE_MINUS_DST_ALPHA,[Kf]:n.CONSTANT_COLOR,[jf]:n.ONE_MINUS_CONSTANT_COLOR,[Qf]:n.CONSTANT_ALPHA,[ep]:n.ONE_MINUS_CONSTANT_ALPHA};function pe(N,te,J,ge,he,fe,Oe,nt,le,He){if(N===Ys){m===!0&&(Ve(n.BLEND),m=!1);return}if(m===!1&&(Ee(n.BLEND),m=!0),N!==Of){if(N!==g||He!==C){if((y!==$s||A!==$s)&&(n.blendEquation(n.FUNC_ADD),y=$s,A=$s),He)switch(N){case _s:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case $t:n.blendFunc(n.ONE,n.ONE);break;case gu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case xu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:$e("WebGLState: Invalid blending: ",N);break}else switch(N){case _s:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case $t:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case gu:$e("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case xu:$e("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:$e("WebGLState: Invalid blending: ",N);break}v=null,S=null,T=null,_=null,b.set(0,0,0),L=0,g=N,C=He}return}he=he||te,fe=fe||J,Oe=Oe||ge,(te!==y||he!==A)&&(n.blendEquationSeparate(ht[te],ht[he]),y=te,A=he),(J!==v||ge!==S||fe!==T||Oe!==_)&&(n.blendFuncSeparate(re[J],re[ge],re[fe],re[Oe]),v=J,S=ge,T=fe,_=Oe),(nt.equals(b)===!1||le!==L)&&(n.blendColor(nt.r,nt.g,nt.b,le),b.copy(nt),L=le),g=N,C=!1}function ue(N,te){N.side===In?Ve(n.CULL_FACE):Ee(n.CULL_FACE);let J=N.side===en;te&&(J=!J),Ce(J),N.blending===_s&&N.transparent===!1?pe(Ys):pe(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let ge=N.stencilWrite;a.setTest(ge),ge&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Fe(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Ee(n.SAMPLE_ALPHA_TO_COVERAGE):Ve(n.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(N){D!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),D=N)}function Me(N){N!==Nf?(Ee(n.CULL_FACE),N!==z&&(N===mu?n.cullFace(n.BACK):N===Uf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ve(n.CULL_FACE),z=N}function Qe(N){N!==W&&(O&&n.lineWidth(N),W=N)}function Fe(N,te,J){N?(Ee(n.POLYGON_OFFSET_FILL),(R!==te||B!==J)&&(R=te,B=J,o.getReversed()&&(te=-te,J=-J),n.polygonOffset(te,J))):Ve(n.POLYGON_OFFSET_FILL)}function ut(N){N?Ee(n.SCISSOR_TEST):Ve(n.SCISSOR_TEST)}function dt(N){N===void 0&&(N=n.TEXTURE0+U-1),K!==N&&(n.activeTexture(N),K=N)}function vt(N,te,J){J===void 0&&(K===null?J=n.TEXTURE0+U-1:J=K);let ge=ne[J];ge===void 0&&(ge={type:void 0,texture:void 0},ne[J]=ge),(ge.type!==N||ge.texture!==te)&&(K!==J&&(n.activeTexture(J),K=J),n.bindTexture(N,te||Ge[N]),ge.type=N,ge.texture=te)}function H(){let N=ne[K];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Zt(){try{n.compressedTexImage2D(...arguments)}catch(N){$e("WebGLState:",N)}}function at(){try{n.compressedTexImage3D(...arguments)}catch(N){$e("WebGLState:",N)}}function Ct(){try{n.texSubImage2D(...arguments)}catch(N){$e("WebGLState:",N)}}function _e(){try{n.texSubImage3D(...arguments)}catch(N){$e("WebGLState:",N)}}function Vt(){try{n.compressedTexSubImage2D(...arguments)}catch(N){$e("WebGLState:",N)}}function We(){try{n.compressedTexSubImage3D(...arguments)}catch(N){$e("WebGLState:",N)}}function Je(){try{n.texStorage2D(...arguments)}catch(N){$e("WebGLState:",N)}}function P(){try{n.texStorage3D(...arguments)}catch(N){$e("WebGLState:",N)}}function E(){try{n.texImage2D(...arguments)}catch(N){$e("WebGLState:",N)}}function X(){try{n.texImage3D(...arguments)}catch(N){$e("WebGLState:",N)}}function ae(N){return u[N]!==void 0?u[N]:n.getParameter(N)}function se(N,te){u[N]!==te&&(n.pixelStorei(N,te),u[N]=te)}function de(N){j.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),j.copy(N))}function ye(N){be.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),be.copy(N))}function Q(N,te){let J=c.get(te);J===void 0&&(J=new WeakMap,c.set(te,J));let ge=J.get(N);ge===void 0&&(ge=n.getUniformBlockIndex(te,N.name),n.uniformBlockBinding(te,ge,ge),J.set(N,ge))}function ee(N,te,J){let he=c.get(te).get(N);l[he]!==J&&(n.bindBufferBase(n.UNIFORM_BUFFER,he,J),l[he]=J)}function me(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},K=null,ne={},d={},l={},f=new WeakMap,p=[],M=null,m=!1,g=null,y=null,v=null,S=null,A=null,T=null,_=null,b=new Le(0,0,0),L=0,C=!1,D=null,z=null,W=null,R=null,B=null,j.set(0,0,n.canvas.width,n.canvas.height),be.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Ee,disable:Ve,bindFramebuffer:Nt,drawBuffers:Xe,useProgram:rt,setBlending:pe,setMaterial:ue,setFlipSided:Ce,setCullFace:Me,setLineWidth:Qe,setPolygonOffset:Fe,setScissorTest:ut,activeTexture:dt,bindTexture:vt,unbindTexture:H,compressedTexImage2D:Zt,compressedTexImage3D:at,texImage2D:E,texImage3D:X,pixelStorei:se,getParameter:ae,updateUBOMapping:Q,uniformBlockBinding:ee,texStorage2D:Je,texStorage3D:P,texSubImage2D:Ct,texSubImage3D:_e,compressedTexSubImage2D:Vt,compressedTexSubImage3D:We,scissor:de,viewport:ye,reset:me}}function aM(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new oe,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,M=new FinalizationRegistry(P=>p.delete(P)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,E){return m?new OffscreenCanvas(P,E):To("canvas")}function y(P,E,X){let ae=1,se=Je(P);if((se.width>X||se.height>X)&&(ae=X/Math.max(se.width,se.height)),ae<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let de=Math.floor(ae*se.width),ye=Math.floor(ae*se.height);d===void 0&&(d=g(de,ye));let Q=E?g(de,ye):d;return Q.width=de,Q.height=ye,Q.getContext("2d").drawImage(P,0,0,de,ye),Ye("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+de+"x"+ye+")."),Q}else return"data"in P&&Ye("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),P;return P}function v(P){return P.generateMipmaps}function S(P){n.generateMipmap(P)}function A(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function T(P,E,X,ae,se,de=!1){if(P!==null){if(n[P]!==void 0)return n[P];Ye("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ye;ae&&(ye=e.get("EXT_texture_norm16"),ye||Ye("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=E;if(E===n.RED&&(X===n.FLOAT&&(Q=n.R32F),X===n.HALF_FLOAT&&(Q=n.R16F),X===n.UNSIGNED_BYTE&&(Q=n.R8),X===n.UNSIGNED_SHORT&&ye&&(Q=ye.R16_EXT),X===n.SHORT&&ye&&(Q=ye.R16_SNORM_EXT)),E===n.RED_INTEGER&&(X===n.UNSIGNED_BYTE&&(Q=n.R8UI),X===n.UNSIGNED_SHORT&&(Q=n.R16UI),X===n.UNSIGNED_INT&&(Q=n.R32UI),X===n.BYTE&&(Q=n.R8I),X===n.SHORT&&(Q=n.R16I),X===n.INT&&(Q=n.R32I)),E===n.RG&&(X===n.FLOAT&&(Q=n.RG32F),X===n.HALF_FLOAT&&(Q=n.RG16F),X===n.UNSIGNED_BYTE&&(Q=n.RG8),X===n.UNSIGNED_SHORT&&ye&&(Q=ye.RG16_EXT),X===n.SHORT&&ye&&(Q=ye.RG16_SNORM_EXT)),E===n.RG_INTEGER&&(X===n.UNSIGNED_BYTE&&(Q=n.RG8UI),X===n.UNSIGNED_SHORT&&(Q=n.RG16UI),X===n.UNSIGNED_INT&&(Q=n.RG32UI),X===n.BYTE&&(Q=n.RG8I),X===n.SHORT&&(Q=n.RG16I),X===n.INT&&(Q=n.RG32I)),E===n.RGB_INTEGER&&(X===n.UNSIGNED_BYTE&&(Q=n.RGB8UI),X===n.UNSIGNED_SHORT&&(Q=n.RGB16UI),X===n.UNSIGNED_INT&&(Q=n.RGB32UI),X===n.BYTE&&(Q=n.RGB8I),X===n.SHORT&&(Q=n.RGB16I),X===n.INT&&(Q=n.RGB32I)),E===n.RGBA_INTEGER&&(X===n.UNSIGNED_BYTE&&(Q=n.RGBA8UI),X===n.UNSIGNED_SHORT&&(Q=n.RGBA16UI),X===n.UNSIGNED_INT&&(Q=n.RGBA32UI),X===n.BYTE&&(Q=n.RGBA8I),X===n.SHORT&&(Q=n.RGBA16I),X===n.INT&&(Q=n.RGBA32I)),E===n.RGB&&(X===n.UNSIGNED_SHORT&&ye&&(Q=ye.RGB16_EXT),X===n.SHORT&&ye&&(Q=ye.RGB16_SNORM_EXT),X===n.UNSIGNED_INT_5_9_9_9_REV&&(Q=n.RGB9_E5),X===n.UNSIGNED_INT_10F_11F_11F_REV&&(Q=n.R11F_G11F_B10F)),E===n.RGBA){let ee=de?Eo:mt.getTransfer(se);X===n.FLOAT&&(Q=n.RGBA32F),X===n.HALF_FLOAT&&(Q=n.RGBA16F),X===n.UNSIGNED_BYTE&&(Q=ee===Et?n.SRGB8_ALPHA8:n.RGBA8),X===n.UNSIGNED_SHORT&&ye&&(Q=ye.RGBA16_EXT),X===n.SHORT&&ye&&(Q=ye.RGBA16_SNORM_EXT),X===n.UNSIGNED_SHORT_4_4_4_4&&(Q=n.RGBA4),X===n.UNSIGNED_SHORT_5_5_5_1&&(Q=n.RGB5_A1)}return(Q===n.R16F||Q===n.R32F||Q===n.RG16F||Q===n.RG32F||Q===n.RGBA16F||Q===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function _(P,E){let X;return P?E===null||E===di||E===Js?X=n.DEPTH24_STENCIL8:E===jn?X=n.DEPTH32F_STENCIL8:E===qr&&(X=n.DEPTH24_STENCIL8,Ye("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===di||E===Js?X=n.DEPTH_COMPONENT24:E===jn?X=n.DEPTH_COMPONENT32F:E===qr&&(X=n.DEPTH_COMPONENT16),X}function b(P,E){return v(P)===!0||P.isFramebufferTexture&&P.minFilter!==hn&&P.minFilter!==Cn?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function L(P){let E=new WeakRef(P);i.get(P).__ref=E,p.add(E),M.register(P,E,E)}function C(P){let E=i.get(P).__ref;E!==void 0&&(p.delete(E),M.unregister(E))}function D(P){W(P.target)}function z(P){R(P.target)}function W(P){P.removeEventListener("dispose",D),C(P),U(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function R(P){P.removeEventListener("dispose",z),C(P),Z(P)}function B(){for(let P of p){let E=P.deref();E!==void 0&&(E.isRenderTarget===!0?R(E):W(E))}p.clear(),u.clear()}function U(P){let E=i.get(P);if(E.__webglInit===void 0)return;let X=P.source,ae=f.get(X);if(ae){let se=ae[E.__cacheKey];se.usedTimes--,se.usedTimes===0&&O(P),Object.keys(ae).length===0&&f.delete(X)}i.remove(P)}function O(P){let E=i.get(P);n.deleteTexture(E.__webglTexture);let X=P.source,ae=f.get(X);delete ae[E.__cacheKey],o.memory.textures--}function Z(P){let E=i.get(P);E.__depthDisposeCallback&&E.__depthDisposeCallback();let X=P.depthTexture;if(X&&X.renderTarget===P&&W(X),P.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(E.__webglFramebuffer[se]))for(let de=0;de<E.__webglFramebuffer[se].length;de++)n.deleteFramebuffer(E.__webglFramebuffer[se][de]);else n.deleteFramebuffer(E.__webglFramebuffer[se]);E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer[se])}else{if(Array.isArray(E.__webglFramebuffer))for(let se=0;se<E.__webglFramebuffer.length;se++)n.deleteFramebuffer(E.__webglFramebuffer[se]);else n.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&n.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let se=0;se<E.__webglColorRenderbuffer.length;se++)E.__webglColorRenderbuffer[se]&&n.deleteRenderbuffer(E.__webglColorRenderbuffer[se]);E.__webglDepthRenderbuffer&&n.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let ae=P.textures;for(let se=0,de=ae.length;se<de;se++){let ye=i.get(ae[se]);ye.__webglTexture&&(n.deleteTexture(ye.__webglTexture),o.memory.textures--),i.remove(ae[se])}i.remove(P)}let V=0;function K(){V=0}function ne(){return V}function Ae(P){V=P}function ze(){let P=V;return P>=s.maxTextures&&Ye("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),V+=1,P}function j(P){let E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.mipmapsAutoUpdate),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function be(P,E){let X=i.get(P);if(P.isVideoTexture&&Vt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&X.__version!==P.version){let ae=P.image;if(ae===null)Ye("WebGLRenderer: Texture marked for update but no image data found.");else if(ae.complete===!1)Ye("WebGLRenderer: Texture marked for update but image is incomplete");else{ue(X,P,E);return}}else P.isExternalTexture&&(X.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,X.__webglTexture,n.TEXTURE0+E)}function Pe(P,E){let X=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){ue(X,P,E);return}else P.isExternalTexture&&(X.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,X.__webglTexture,n.TEXTURE0+E)}function Ge(P,E){let X=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){ue(X,P,E);return}t.bindTexture(n.TEXTURE_3D,X.__webglTexture,n.TEXTURE0+E)}function Ee(P,E){let X=i.get(P);if(P.version>0&&X.__version!==P.version){Ce(X,P,E);return}t.bindTexture(n.TEXTURE_CUBE_MAP,X.__webglTexture,n.TEXTURE0+E)}let Ve={[hi]:n.REPEAT,[Si]:n.CLAMP_TO_EDGE,[wl]:n.MIRRORED_REPEAT},Nt={[hn]:n.NEAREST,[ip]:n.NEAREST_MIPMAP_NEAREST,[sa]:n.NEAREST_MIPMAP_LINEAR,[Cn]:n.LINEAR,[ic]:n.LINEAR_MIPMAP_NEAREST,[Zi]:n.LINEAR_MIPMAP_LINEAR},Xe={[ap]:n.NEVER,[Uu]:n.ALWAYS,[lp]:n.LESS,[Du]:n.LEQUAL,[cp]:n.EQUAL,[Nu]:n.GEQUAL,[hp]:n.GREATER,[up]:n.NOTEQUAL};function rt(P,E){if(E.type===jn&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===Cn||E.magFilter===ic||E.magFilter===sa||E.magFilter===Zi||E.minFilter===Cn||E.minFilter===ic||E.minFilter===sa||E.minFilter===Zi)&&Ye("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,Ve[E.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,Ve[E.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,Ve[E.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,Nt[E.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,Nt[E.minFilter]),E.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,Xe[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===hn||E.minFilter!==sa&&E.minFilter!==Zi||E.type===jn&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||i.get(E).__currentAnisotropy){let X=e.get("EXT_texture_filter_anisotropic");n.texParameterf(P,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),i.get(E).__currentAnisotropy=E.anisotropy}}}function ht(P,E){let X=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",D),L(E));let ae=E.source,se=f.get(ae);se===void 0&&(se={},f.set(ae,se));let de=j(E);if(de!==P.__cacheKey){se[de]===void 0&&(se[de]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,X=!0),se[de].usedTimes++;let ye=se[P.__cacheKey];ye!==void 0&&(se[P.__cacheKey].usedTimes--,ye.usedTimes===0&&O(E)),P.__cacheKey=de,P.__webglTexture=se[de].texture}return X}function re(P,E,X){return Math.floor(Math.floor(P/X)/E)}function pe(P,E,X,ae){let de=P.updateRanges;if(de.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,E.width,E.height,X,ae,E.data);else{de.sort((N,te)=>N.start-te.start);let ye=0;for(let N=1;N<de.length;N++){let te=de[ye],J=de[N],ge=te.start+te.count,he=re(J.start,E.width,4),fe=re(te.start,E.width,4);J.start<=ge+1&&he===fe&&re(J.start+J.count-1,E.width,4)===he?te.count=Math.max(te.count,J.start+J.count-te.start):(++ye,de[ye]=J)}de.length=ye+1;let Q=t.getParameter(n.UNPACK_ROW_LENGTH),ee=t.getParameter(n.UNPACK_SKIP_PIXELS),me=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,E.width);for(let N=0,te=de.length;N<te;N++){let J=de[N],ge=Math.floor(J.start/4),he=Math.ceil(J.count/4),fe=ge%E.width,Oe=Math.floor(ge/E.width),nt=he,le=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,fe),t.pixelStorei(n.UNPACK_SKIP_ROWS,Oe),t.texSubImage2D(n.TEXTURE_2D,0,fe,Oe,nt,le,X,ae,E.data)}P.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Q),t.pixelStorei(n.UNPACK_SKIP_PIXELS,ee),t.pixelStorei(n.UNPACK_SKIP_ROWS,me)}}function ue(P,E,X){let ae=n.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ae=n.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ae=n.TEXTURE_3D);let se=ht(P,E),de=E.source;t.bindTexture(ae,P.__webglTexture,n.TEXTURE0+X);let ye=i.get(de);if(de.version!==ye.__version||se===!0){if(t.activeTexture(n.TEXTURE0+X),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let le=mt.getPrimaries(mt.workingColorSpace),He=E.colorSpace===Ki?null:mt.getPrimaries(E.colorSpace),tt=E.colorSpace===Ki||le===He?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt)}t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment);let ee=y(E.image,!1,s.maxTextureSize);ee=We(E,ee);let me=r.convert(E.format,E.colorSpace),N=r.convert(E.type),te=T(E.internalFormat,me,N,E.normalized,E.colorSpace,E.isVideoTexture);rt(ae,E);let J,ge=E.mipmaps,he=E.isVideoTexture!==!0,fe=ye.__version===void 0||se===!0,Oe=de.dataReady,nt=b(E,ee);if(E.isDepthTexture)te=_(E.format===Ji,E.type),fe&&(he?t.texStorage2D(n.TEXTURE_2D,1,te,ee.width,ee.height):t.texImage2D(n.TEXTURE_2D,0,te,ee.width,ee.height,0,me,N,null));else if(E.isDataTexture)if(ge.length>0){he&&fe&&t.texStorage2D(n.TEXTURE_2D,nt,te,ge[0].width,ge[0].height);for(let le=0,He=ge.length;le<He;le++)J=ge[le],he?Oe&&t.texSubImage2D(n.TEXTURE_2D,le,0,0,J.width,J.height,me,N,J.data):t.texImage2D(n.TEXTURE_2D,le,te,J.width,J.height,0,me,N,J.data);E.generateMipmaps=!1}else he?(fe&&t.texStorage2D(n.TEXTURE_2D,nt,te,ee.width,ee.height),Oe&&pe(E,ee,me,N)):t.texImage2D(n.TEXTURE_2D,0,te,ee.width,ee.height,0,me,N,ee.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){he&&fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,nt,te,ge[0].width,ge[0].height,ee.depth);for(let le=0,He=ge.length;le<He;le++)if(J=ge[le],E.format!==pi)if(me!==null)if(he){if(Oe)if(E.layerUpdates.size>0){let tt=Gu(J.width,J.height,E.format,E.type);for(let Te of E.layerUpdates){let wt=J.data.subarray(Te*tt/J.data.BYTES_PER_ELEMENT,(Te+1)*tt/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,le,0,0,Te,J.width,J.height,1,me,wt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,le,0,0,0,J.width,J.height,ee.depth,me,J.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,le,te,J.width,J.height,ee.depth,0,J.data,0,0);else Ye("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else he?Oe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,le,0,0,0,J.width,J.height,ee.depth,me,N,J.data):t.texImage3D(n.TEXTURE_2D_ARRAY,le,te,J.width,J.height,ee.depth,0,me,N,J.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{he&&fe&&t.texStorage2D(n.TEXTURE_2D,nt,te,ge[0].width,ge[0].height);for(let le=0,He=ge.length;le<He;le++)J=ge[le],E.format!==pi?me!==null?he?Oe&&t.compressedTexSubImage2D(n.TEXTURE_2D,le,0,0,J.width,J.height,me,J.data):t.compressedTexImage2D(n.TEXTURE_2D,le,te,J.width,J.height,0,J.data):Ye("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):he?Oe&&t.texSubImage2D(n.TEXTURE_2D,le,0,0,J.width,J.height,me,N,J.data):t.texImage2D(n.TEXTURE_2D,le,te,J.width,J.height,0,me,N,J.data)}else if(E.isDataArrayTexture)if(he){if(fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,nt,te,ee.width,ee.height,ee.depth),Oe)if(E.layerUpdates.size>0){let le=Gu(ee.width,ee.height,E.format,E.type);for(let He of E.layerUpdates){let tt=ee.data.subarray(He*le/ee.data.BYTES_PER_ELEMENT,(He+1)*le/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,He,ee.width,ee.height,1,me,N,tt)}E.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,me,N,ee.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,te,ee.width,ee.height,ee.depth,0,me,N,ee.data);else if(E.isData3DTexture)he?(fe&&t.texStorage3D(n.TEXTURE_3D,nt,te,ee.width,ee.height,ee.depth),Oe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,me,N,ee.data)):t.texImage3D(n.TEXTURE_3D,0,te,ee.width,ee.height,ee.depth,0,me,N,ee.data);else if(E.isFramebufferTexture){if(fe)if(he)t.texStorage2D(n.TEXTURE_2D,nt,te,ee.width,ee.height);else{let le=ee.width,He=ee.height;for(let tt=0;tt<nt;tt++)t.texImage2D(n.TEXTURE_2D,tt,te,le,He,0,me,N,null),le>>=1,He>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in n){let le=n.canvas;if(le.hasAttribute("layoutsubtree")||le.setAttribute("layoutsubtree","true"),ee.parentNode!==le){le.appendChild(ee),u.add(E),le.onpaint=He=>{let tt=He.changedElements;for(let Te of u)tt.includes(Te.image)&&(Te.needsUpdate=!0)},le.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ee);else{let tt=n.RGBA,Te=n.RGBA,wt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,tt,Te,wt,ee)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ge.length>0){if(he&&fe){let le=Je(ge[0]);t.texStorage2D(n.TEXTURE_2D,nt,te,le.width,le.height)}for(let le=0,He=ge.length;le<He;le++)J=ge[le],he?Oe&&t.texSubImage2D(n.TEXTURE_2D,le,0,0,me,N,J):t.texImage2D(n.TEXTURE_2D,le,te,me,N,J);E.generateMipmaps=!1}else if(he){if(fe){let le=Je(ee);t.texStorage2D(n.TEXTURE_2D,nt,te,le.width,le.height)}Oe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,me,N,ee)}else t.texImage2D(n.TEXTURE_2D,0,te,me,N,ee);v(E)&&E.mipmapsAutoUpdate===!0&&S(ae),ye.__version=de.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function Ce(P,E,X){if(E.image.length!==6)return;let ae=ht(P,E),se=E.source;t.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+X);let de=i.get(se);if(se.version!==de.__version||ae===!0){t.activeTexture(n.TEXTURE0+X);let ye=mt.getPrimaries(mt.workingColorSpace),Q=E.colorSpace===Ki?null:mt.getPrimaries(E.colorSpace),ee=E.colorSpace===Ki||ye===Q?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let me=E.isCompressedTexture||E.image[0].isCompressedTexture,N=E.image[0]&&E.image[0].isDataTexture,te=[];for(let Te=0;Te<6;Te++)!me&&!N?te[Te]=y(E.image[Te],!0,s.maxCubemapSize):te[Te]=N?E.image[Te].image:E.image[Te],te[Te]=We(E,te[Te]);let J=te[0],ge=r.convert(E.format,E.colorSpace),he=r.convert(E.type),fe=T(E.internalFormat,ge,he,E.normalized,E.colorSpace),Oe=E.isVideoTexture!==!0,nt=de.__version===void 0||ae===!0,le=se.dataReady,He=b(E,J);rt(n.TEXTURE_CUBE_MAP,E);let tt;if(E.isDepthTexture){if(fe=_(E.format===Ji,E.type),nt)if(Oe)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,fe,J.width,J.height);else for(let Te=0;Te<6;Te++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,fe,J.width,J.height,0,ge,he,null)}else if(me){Oe&&nt&&t.texStorage2D(n.TEXTURE_CUBE_MAP,He,fe,J.width,J.height);for(let Te=0;Te<6;Te++){tt=te[Te].mipmaps;for(let wt=0;wt<tt.length;wt++){let an=tt[wt];E.format!==pi?ge!==null?Oe?le&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,0,0,an.width,an.height,ge,an.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,fe,an.width,an.height,0,an.data):Ye("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Oe?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,0,0,an.width,an.height,ge,he,an.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt,fe,an.width,an.height,0,ge,he,an.data)}}}else{if(tt=E.mipmaps,Oe&&nt){tt.length>0&&He++;let Te=Je(te[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,He,fe,Te.width,Te.height)}for(let Te=0;Te<6;Te++)if(N){Oe?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,0,0,te[Te].width,te[Te].height,ge,he,te[Te].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,fe,te[Te].width,te[Te].height,0,ge,he,te[Te].data);for(let wt=0;wt<tt.length;wt++){let ss=tt[wt].image[Te].image;Oe?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,0,0,ss.width,ss.height,ge,he,ss.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,fe,ss.width,ss.height,0,ge,he,ss.data)}}else{Oe?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,0,0,ge,he,te[Te]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,fe,ge,he,te[Te]);for(let wt=0;wt<tt.length;wt++){let an=tt[wt];Oe?le&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,0,0,ge,he,an.image[Te]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,wt+1,fe,ge,he,an.image[Te])}}}v(E)&&E.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),de.__version=se.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function Me(P,E,X,ae,se,de){let ye=r.convert(X.format,X.colorSpace),Q=r.convert(X.type),ee=T(X.internalFormat,ye,Q,X.normalized,X.colorSpace),me=i.get(E),N=i.get(X);if(N.__renderTarget=E,!me.__hasExternalTextures){let te=Math.max(1,E.width>>de),J=Math.max(1,E.height>>de);se===n.TEXTURE_3D||se===n.TEXTURE_2D_ARRAY?t.texImage3D(se,de,ee,te,J,E.depth,0,ye,Q,null):t.texImage2D(se,de,ee,te,J,0,ye,Q,null)}t.bindFramebuffer(n.FRAMEBUFFER,P),_e(E)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,se,N.__webglTexture,0,Ct(E)):(se===n.TEXTURE_2D||se>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ae,se,N.__webglTexture,de),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Qe(P,E,X){if(n.bindRenderbuffer(n.RENDERBUFFER,P),E.depthBuffer){let ae=E.depthTexture,se=ae&&ae.isDepthTexture?ae.type:null,de=_(E.stencilBuffer,se),ye=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;_e(E)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ct(E),de,E.width,E.height):X?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ct(E),de,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,de,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ye,n.RENDERBUFFER,P)}else{let ae=E.textures;for(let se=0;se<ae.length;se++){let de=ae[se],ye=r.convert(de.format,de.colorSpace),Q=r.convert(de.type),ee=T(de.internalFormat,ye,Q,de.normalized,de.colorSpace);_e(E)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ct(E),ee,E.width,E.height):X?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ct(E),ee,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,ee,E.width,E.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Fe(P,E,X){let ae=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let se=i.get(E.depthTexture);se.__renderTarget=E;let de=ae?E.depthTexture.image[0]:E.depthTexture.image;(!se.__webglTexture||de.width!==E.width||de.height!==E.height)&&(de.width=E.width,de.height=E.height,E.depthTexture.needsUpdate=!0),ae?Ee(E.depthTexture,0):be(E.depthTexture,0);let ye=se.__webglTexture,Q=Ct(E),ee=ae?n.TEXTURE_CUBE_MAP_POSITIVE_X+X:n.TEXTURE_2D,me=E.depthTexture.format===Ji?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(E.depthTexture.format===Wi)_e(E)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,me,ee,ye,0,Q):n.framebufferTexture2D(n.FRAMEBUFFER,me,ee,ye,0);else if(E.depthTexture.format===Ji)_e(E)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,me,ee,ye,0,Q):n.framebufferTexture2D(n.FRAMEBUFFER,me,ee,ye,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ut(P){let E=i.get(P),X=P.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==P.depthTexture){let ae=P.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ae){let se=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ae.removeEventListener("dispose",se)};ae.addEventListener("dispose",se),E.__depthDisposeCallback=se}E.__boundDepthTexture=ae}if(P.depthTexture&&!E.__autoAllocateDepthBuffer)if(X)for(let ae=0;ae<6;ae++)Fe(E.__webglFramebuffer[ae],P,ae);else P.texture.mipmaps.length>0?Fe(E.__webglFramebuffer[0],P,0):Fe(E.__webglFramebuffer,P,0);else if(X){E.__webglDepthbuffer=[];for(let ae=0;ae<6;ae++)if(t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[ae]),E.__webglDepthbuffer[ae]===void 0)E.__webglDepthbuffer[ae]=n.createRenderbuffer(),Qe(E.__webglDepthbuffer[ae],P,!1);else{let se=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=E.__webglDepthbuffer[ae];n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,se,n.RENDERBUFFER,de)}}else if(P.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=n.createRenderbuffer(),Qe(E.__webglDepthbuffer,P,!1);else{let se=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=E.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,se,n.RENDERBUFFER,de)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function dt(P,E,X){let ae=i.get(P);E!==void 0&&Me(ae.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),X!==void 0&&ut(P)}function vt(P){let E=P.texture,X=i.get(P),ae=i.get(E);P.addEventListener("dispose",z),L(P);let se=P.textures,de=P.isWebGLCubeRenderTarget===!0,ye=se.length>1;if(ye||(ae.__webglTexture===void 0&&(ae.__webglTexture=n.createTexture()),ae.__version=E.version,o.memory.textures++),de){X.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(E.mipmaps.length>0){X.__webglFramebuffer[Q]=[];for(let ee=0;ee<E.mipmaps.length;ee++)X.__webglFramebuffer[Q][ee]=n.createFramebuffer()}else X.__webglFramebuffer[Q]=n.createFramebuffer()}else{if(E.mipmaps.length>0){X.__webglFramebuffer=[];for(let Q=0;Q<E.mipmaps.length;Q++)X.__webglFramebuffer[Q]=n.createFramebuffer()}else X.__webglFramebuffer=n.createFramebuffer();if(ye)for(let Q=0,ee=se.length;Q<ee;Q++){let me=i.get(se[Q]);me.__webglTexture===void 0&&(me.__webglTexture=n.createTexture(),o.memory.textures++)}if(P.samples>0&&_e(P)===!1){X.__webglMultisampledFramebuffer=n.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let Q=0;Q<se.length;Q++){let ee=se[Q];X.__webglColorRenderbuffer[Q]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,X.__webglColorRenderbuffer[Q]);let me=r.convert(ee.format,ee.colorSpace),N=r.convert(ee.type),te=T(ee.internalFormat,me,N,ee.normalized,ee.colorSpace,P.isXRRenderTarget===!0),J=Ct(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,J,te,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Q,n.RENDERBUFFER,X.__webglColorRenderbuffer[Q])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(X.__webglDepthRenderbuffer=n.createRenderbuffer(),Qe(X.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(de){t.bindTexture(n.TEXTURE_CUBE_MAP,ae.__webglTexture),rt(n.TEXTURE_CUBE_MAP,E);for(let Q=0;Q<6;Q++)if(E.mipmaps.length>0)for(let ee=0;ee<E.mipmaps.length;ee++)Me(X.__webglFramebuffer[Q][ee],P,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ee);else Me(X.__webglFramebuffer[Q],P,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);v(E)?S(n.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(ye){for(let Q=0,ee=se.length;Q<ee;Q++){let me=se[Q],N=i.get(me),te=n.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(te=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(te,N.__webglTexture),rt(te,me),Me(X.__webglFramebuffer,P,me,n.COLOR_ATTACHMENT0+Q,te,0),v(me)&&S(te)}t.unbindTexture()}else{let Q=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Q=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Q,ae.__webglTexture),rt(Q,E),E.mipmaps.length>0)for(let ee=0;ee<E.mipmaps.length;ee++)Me(X.__webglFramebuffer[ee],P,E,n.COLOR_ATTACHMENT0,Q,ee);else Me(X.__webglFramebuffer,P,E,n.COLOR_ATTACHMENT0,Q,0);v(E)?S(Q):E.mipmaps.length>0&&n.texParameteri(Q,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}P.depthBuffer&&ut(P)}function H(P){let E=P.textures;for(let X=0,ae=E.length;X<ae;X++){let se=E[X];if(v(se)&&se.mipmapsAutoUpdate===!0){let de=A(P),ye=i.get(se).__webglTexture;t.bindTexture(de,ye),S(de),t.unbindTexture()}}}let Zt=[];function at(P){if(P.samples>0){if(_e(P)===!1){let E=P.textures,X=P.width,ae=P.height,se=n.COLOR_BUFFER_BIT,de=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ye=i.get(P),Q=E.length>1;if(Q)for(let me=0;me<E.length;me++)t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let me=0;me<E.length;me++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(se|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(se|=n.STENCIL_BUFFER_BIT)),Q){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ye.__webglColorRenderbuffer[me]);let N=i.get(E[me]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,N,0)}n.blitFramebuffer(0,0,X,ae,0,0,X,ae,se,n.NEAREST),l===!0&&(Zt.length=0,Zt.push(n.COLOR_ATTACHMENT0+me),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Zt.push(de),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Zt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Q)for(let me=0;me<E.length;me++){t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.RENDERBUFFER,ye.__webglColorRenderbuffer[me]);let N=i.get(E[me]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.TEXTURE_2D,N,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let E=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[E])}}}function Ct(P){return Math.min(s.maxSamples,P.samples)}function _e(P){let E=i.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Vt(P){let E=o.render.frame;h.get(P)!==E&&(h.set(P,E),P.update())}function We(P,E){let X=P.colorSpace,ae=P.format,se=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||X!==bo&&X!==Ki&&(mt.getTransfer(X)===Et?(ae!==pi||se!==Un)&&Ye("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):$e("WebGLTextures: Unsupported texture color space:",X)),E}function Je(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=ze,this.resetTextureUnits=K,this.getTextureUnits=ne,this.setTextureUnits=Ae,this.setTexture2D=be,this.setTexture2DArray=Pe,this.setTexture3D=Ge,this.setTextureCube=Ee,this.rebindTextures=dt,this.setupRenderTarget=vt,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=at,this.setupDepthRenderbuffer=ut,this.setupFrameBufferTexture=Me,this.useMultisampledRTT=_e,this.dispose=B}function lM(n,e){function t(i,s=Ki){let r,o=mt.getTransfer(s);if(i===Un)return n.UNSIGNED_BYTE;if(i===rc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===oc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Cu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Pu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Au)return n.BYTE;if(i===Ru)return n.SHORT;if(i===qr)return n.UNSIGNED_SHORT;if(i===sc)return n.INT;if(i===di)return n.UNSIGNED_INT;if(i===jn)return n.FLOAT;if(i===fi)return n.HALF_FLOAT;if(i===Iu)return n.ALPHA;if(i===Lu)return n.RGB;if(i===pi)return n.RGBA;if(i===Wi)return n.DEPTH_COMPONENT;if(i===Ji)return n.DEPTH_STENCIL;if(i===ac)return n.RED;if(i===lc)return n.RED_INTEGER;if(i===ys)return n.RG;if(i===cc)return n.RG_INTEGER;if(i===hc)return n.RGBA_INTEGER;if(i===ra||i===oa||i===aa||i===la)if(o===Et)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ra)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===la)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ra)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===oa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===aa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===la)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===uc||i===dc||i===fc||i===pc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===uc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===dc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===fc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===pc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===mc||i===gc||i===xc||i===_c||i===yc||i===ca||i===vc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===mc||i===gc)return o===Et?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===xc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===_c)return r.COMPRESSED_R11_EAC;if(i===yc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ca)return r.COMPRESSED_RG11_EAC;if(i===vc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Mc||i===Sc||i===bc||i===Ec||i===Tc||i===wc||i===Ac||i===Rc||i===Cc||i===Pc||i===Ic||i===Lc||i===Dc||i===Nc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Mc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Sc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===bc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ec)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Tc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===wc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ac)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Rc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Cc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Pc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ic)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Lc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Dc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Nc)return o===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Uc||i===Fc||i===Oc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Uc)return o===Et?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Fc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Oc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Bc||i===kc||i===ha||i===zc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Bc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===kc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ha)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===zc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Js?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var cM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,nd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Oo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new gn({vertexShader:cM,fragmentShader:hM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new qe(new Yt(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},id=class extends bi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,M=typeof XRWebGLBinding<"u",m=new nd,g={},y=t.getContextAttributes(),v=null,S=null,A=[],T=[],_=new oe,b=null,L=null,C=new bn;C.viewport=new Dt;let D=new bn;D.viewport=new Dt;let z=[C,D],W=new jl,R=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let be=A[j];return be===void 0&&(be=new Dr,A[j]=be),be.getTargetRaySpace()},this.getControllerGrip=function(j){let be=A[j];return be===void 0&&(be=new Dr,A[j]=be),be.getGripSpace()},this.getHand=function(j){let be=A[j];return be===void 0&&(be=new Dr,A[j]=be),be.getHandSpace()};function U(j){let be=T.indexOf(j.inputSource);if(be===-1)return;let Pe=A[be];Pe!==void 0&&(Pe.update(j.inputSource,j.frame,c||o),Pe.dispatchEvent({type:j.type,data:j.inputSource}))}function O(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",Z);for(let j=0;j<A.length;j++){let be=T[j];be!==null&&(T[j]=null,A[j].disconnect(be))}R=null,B=null,m.reset();for(let j in g)delete g[j];if(e.setRenderTarget(v),f=null,d=null,u=null,s=null,S=null,ze.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(_.width,_.height,!1),L!==null){let j=L.camera;j.fov=L.fov,j.zoom=L.zoom,j.updateProjectionMatrix(),L=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&Ye("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,i.isPresenting===!0&&Ye("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&M&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",O),s.addEventListener("inputsourceschange",Z),y.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(_),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let Pe=null,Ge=null,Ee=null;y.depth&&(Ee=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Pe=y.stencil?Ji:Wi,Ge=y.stencil?Js:di);let Ve={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ve),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),S=new Gn(d.textureWidth,d.textureHeight,{format:pi,type:Un,depthTexture:new Yi(d.textureWidth,d.textureHeight,Ge,void 0,void 0,void 0,void 0,void 0,void 0,Pe),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Pe={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Pe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new Gn(f.framebufferWidth,f.framebufferHeight,{format:pi,type:Un,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ze.setContext(s),ze.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Z(j){for(let be=0;be<j.removed.length;be++){let Pe=j.removed[be],Ge=T.indexOf(Pe);Ge>=0&&(T[Ge]=null,A[Ge].disconnect(Pe))}for(let be=0;be<j.added.length;be++){let Pe=j.added[be],Ge=T.indexOf(Pe);if(Ge===-1){for(let Ve=0;Ve<A.length;Ve++)if(Ve>=T.length){T.push(Pe),Ge=Ve;break}else if(T[Ve]===null){T[Ve]=Pe,Ge=Ve;break}if(Ge===-1)break}let Ee=A[Ge];Ee&&Ee.connect(Pe)}}function V(j,be){be===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(be.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let be=j.near,Pe=j.far;m.texture!==null&&(m.depthNear>0&&(be=m.depthNear),m.depthFar>0&&(Pe=m.depthFar)),W.near=D.near=C.near=be,W.far=D.far=C.far=Pe,(R!==W.near||B!==W.far)&&(s.updateRenderState({depthNear:W.near,depthFar:W.far}),R=W.near,B=W.far),W.layers.mask=j.layers.mask|6,C.layers.mask=W.layers.mask&-5,D.layers.mask=W.layers.mask&-3;let Ge=j.parent,Ee=W.cameras;V(W,Ge);for(let Ve=0;Ve<Ee.length;Ve++)V(Ee[Ve],Ge);W.projectionMatrix.copy(C.projectionMatrix),W.projectionMatrixInverse.copy(C.projectionMatrixInverse),L===null&&j.isPerspectiveCamera&&(L={camera:j,fov:j.fov,zoom:j.zoom}),K(j,W,Ge)};function K(j,be,Pe){Pe===null?j.matrix.copy(be.matrixWorld):(j.matrix.copy(Pe.matrixWorld),j.matrix.invert(),j.matrix.multiply(be.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(be.projectionMatrix),j.projectionMatrixInverse.copy(be.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Rl*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return W},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(j){l=j,d!==null&&(d.fixedFoveation=j),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=j)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(W)},this.getCameraTexture=function(j){return g[j]};let ne=null;function Ae(j,be){if(h=be.getViewerPose(c||o),p=be,h!==null){let Pe=h.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let Ge=!1;Pe.length!==W.cameras.length&&(W.cameras.length=0,Ge=!0);for(let Xe=0;Xe<Pe.length;Xe++){let rt=Pe[Xe],ht=null;if(f!==null)ht=f.getViewport(rt);else{let pe=u.getViewSubImage(d,rt);ht=pe.viewport,Xe===0&&(e.setRenderTargetTextures(S,pe.colorTexture,pe.depthStencilTexture),e.setRenderTarget(S))}let re=z[Xe];re===void 0&&(re=new bn,re.layers.enable(Xe),re.viewport=new Dt,z[Xe]=re),re.matrix.fromArray(rt.transform.matrix),re.matrix.decompose(re.position,re.quaternion,re.scale),re.projectionMatrix.fromArray(rt.projectionMatrix),re.projectionMatrixInverse.copy(re.projectionMatrix).invert(),re.viewport.set(ht.x,ht.y,ht.width,ht.height),Xe===0&&(W.matrix.copy(re.matrix),W.matrix.decompose(W.position,W.quaternion,W.scale)),Ge===!0&&W.cameras.push(re)}let Ee=s.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){u=i.getBinding();let Xe=u.getDepthInformation(Pe[0]);Xe&&Xe.isValid&&Xe.texture&&m.init(Xe,s.renderState)}if(Ee&&Ee.includes("camera-access")&&M){e.state.unbindTexture(),u=i.getBinding();for(let Xe=0;Xe<Pe.length;Xe++){let rt=Pe[Xe].camera;if(rt){let ht=g[rt];ht||(ht=new Oo,g[rt]=ht);let re=u.getCameraImage(rt);ht.sourceTexture=re}}}}for(let Pe=0;Pe<A.length;Pe++){let Ge=T[Pe],Ee=A[Pe];Ge!==null&&Ee!==void 0&&Ee.update(Ge,be,c||o)}ne&&ne(j,be),be.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:be}),p=null}let ze=new Zp;ze.setAnimationLoop(Ae),this.setAnimationLoop=function(j){ne=j},this.dispose=function(){}}},uM=new lt,rm=new Ke;rm.set(-1,0,0,0,1,0,0,0,1);function dM(n,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,ku(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,y,v,S){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,S)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),M(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,y,v):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===en&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===en&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=e.get(g),v=y.envMap,S=y.envMapRotation;v&&(m.envMap.value=v,m.envMapRotation.value.setFromMatrix4(uM.makeRotationFromEuler(S)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(rm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,v){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=v*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===en&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function M(m,g){let y=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function fM(n,e,t,i){let s={},r={};function o(y,v){let S=v.program;i.uniformBlockBinding(y,S,s[y.id])}function a(y,v){let S=s[y.id];S===void 0&&(p(y),S=l(y),s[y.id]=S,y.addEventListener("dispose",m));let A=v.program;i.updateUBOMapping(y,A);let T=e.render.frame;r[y.id]!==T&&(c(y),r[y.id]=T)}function l(y){let v=n.createBuffer(),S=y.__size,A=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,S,A),n.bindBuffer(n.UNIFORM_BUFFER,null),v}function c(y){let v=s[y.id],S=y.uniforms,A=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let T=0,_=S.length;T<_;T++){let b=S[T];if(Array.isArray(b))for(let L=0,C=b.length;L<C;L++)h(b[L],T,L,A);else h(b,T,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(y,v,S,A){if(d(y,v,S,A)===!0){let T=y.__offset,_=y.value;if(Array.isArray(_)){let b=0;for(let L=0;L<_.length;L++){let C=_[L],D=M(C,!0);u(C,y.__data,b),b+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,T,y.__data)}}function u(y,v,S){typeof y=="number"||typeof y=="boolean"?v[S]=y:y.isMatrix3?(v[S]=y.elements[0],v[S+1]=y.elements[1],v[S+2]=y.elements[2],v[S+3]=0,v[S+4]=y.elements[3],v[S+5]=y.elements[4],v[S+6]=y.elements[5],v[S+7]=0,v[S+8]=y.elements[6],v[S+9]=y.elements[7],v[S+10]=y.elements[8],v[S+11]=0):ArrayBuffer.isView(y)?v.set(y.subarray(0,v.length-S),S):y.toArray(v,S)}function d(y,v,S,A){let T=y.value,_=v+"_"+S;if(Array.isArray(T)){A[_]===void 0&&(A[_]=[]);let b=A[_],L=!1;for(let C=0;C<T.length;C++)f(T[C],b,C)===!0&&(L=!0);return L}return f(T,A,_)}function f(y,v,S){if(v[S]===void 0)return typeof y=="number"||typeof y=="boolean"?v[S]=y:ArrayBuffer.isView(y)?v[S]=y.slice():v[S]=y.clone(),!0;{let A=v[S];if(typeof y=="number"||typeof y=="boolean"){if(A!==y)return v[S]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(A.equals(y)===!1)return A.copy(y),!0}}return!1}function p(y){let v=y.uniforms,S=0,A=16;for(let _=0,b=v.length;_<b;_++){let L=Array.isArray(v[_])?v[_]:[v[_]];for(let C=0,D=L.length;C<D;C++){let z=L[C],W=Array.isArray(z.value)?z.value:[z.value],R=Array.isArray(v[_])||Array.isArray(z.value),B=S;for(let O=0,Z=W.length;O<Z;O++){let V=W[O],K=M(V,R),ne=S%A,Ae=ne%K.boundary,ze=ne+Ae;S+=Ae,ze!==0&&A-ze<K.storage&&(S+=A-ze),O===0&&(B=S),S+=K.storage}let U=z.type==="int"?Int32Array:z.type==="uint"?Uint32Array:Float32Array;z.__data=new U((S-B)/Float32Array.BYTES_PER_ELEMENT),z.__offset=B}}let T=S%A;return T>0&&(S+=A-T),y.__size=S,y.__cache={},this}function M(y,v){let S={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(S.boundary=4,S.storage=4):y.isVector2?(S.boundary=8,S.storage=8):y.isVector3||y.isColor?(S.boundary=16,S.storage=12):y.isVector4?(S.boundary=16,S.storage=16):y.isMatrix3?(S.boundary=16,S.storage=48):y.isMatrix4?(S.boundary=16,S.storage=64):y.isTexture?Ye("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(S.boundary=16,S.storage=y.byteLength):Ye("WebGLRenderer: Unsupported uniform value type.",y),v===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function m(y){let v=y.target;v.removeEventListener("dispose",m),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function g(){for(let y in s)n.deleteBuffer(s[y]);s={},r={}}return{bind:o,update:a,dispose:g}}var pM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ri=null;function mM(){return Ri===null&&(Ri=new No(pM,16,16,ys,fi),Ri.name="DFG_LUT",Ri.minFilter=Cn,Ri.magFilter=Cn,Ri.wrapS=Si,Ri.wrapT=Si,Ri.generateMipmaps=!1,Ri.needsUpdate=!0),Ri}var Wc=class{constructor(e={}){let{canvas:t=dp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Un}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let M=f,m=new Set([hc,cc,lc]),g=new Set([Un,di,qr,Js,rc,oc]),y=new Uint32Array(4),v=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[]},A=null,T=null,_=[],b=[],L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ai,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,z=null,W=null,R=null,B=null;this._outputColorSpace=It;let U=0,O=0,Z=null,V=-1,K=null,ne=new Dt,Ae=new Dt,ze=null,j=new Le(0),be=0,Pe=t.width,Ge=t.height,Ee=1,Ve=null,Nt=null,Xe=new Dt(0,0,Pe,Ge),rt=new Dt(0,0,Pe,Ge),ht=!1,re=new us,pe=new Ll,ue=!1,Ce=!1,Me=new lt,Qe=new I,Fe=new Dt,ut={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},dt=!1;function vt(){return Z===null?Ee:1}let H=i;function Zt(w,k){return t.getContext(w,k)}let at,Ct,_e,Vt,We,Je,P,E,X,ae,se,de,ye,Q,ee,me,N,te,J,ge,he,fe,Oe;try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",He,!1),t.addEventListener("webglcontextrestored",tt,!1),t.addEventListener("webglcontextcreationerror",Te,!1),H===null){let k="webgl2";if(H=Zt(k,w),H===null)throw Zt(k)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}nt()}catch(w){throw t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",tt,!1),t.removeEventListener("webglcontextcreationerror",Te,!1),$e("WebGLRenderer: "+w.message),w}function nt(){at=new wy(H),at.init(),he=new lM(H,at),Ct=new my(H,at,e,he),_e=new oM(H,at),Ct.reversedDepthBuffer&&d&&_e.buffers.depth.setReversed(!0),W=H.createFramebuffer(),R=H.createFramebuffer(),B=H.createFramebuffer(),Vt=new Cy(H),We=new Xv,Je=new aM(H,at,_e,We,Ct,he,Vt),P=new Ty(C),E=new Ig(H),fe=new fy(H,E),X=new Ay(H,E,Vt,fe),ae=new Iy(H,X,E,fe,Vt),te=new Py(H,Ct,Je),ee=new gy(We),se=new qv(C,P,at,Ct,fe,ee),de=new dM(C,We),ye=new $v,Q=new eM(at),N=new dy(C,P,_e,ae,p,l),me=new rM(C,ae,Ct),Oe=new fM(H,Vt,Ct,_e),J=new py(H,at,Vt),ge=new Ry(H,at,Vt),Vt.programs=se.programs,C.capabilities=Ct,C.extensions=at,C.properties=We,C.renderLists=ye,C.shadowMap=me,C.state=_e,C.info=Vt}M!==Un&&(L=new Dy(M,t.width,t.height,a,s,r));let le=new id(C,H);this.xr=le,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let w=at.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=at.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Ee},this.setPixelRatio=function(w){w!==void 0&&(Ee=w,this.setSize(Pe,Ge,!1))},this.getSize=function(w){return w.set(Pe,Ge)},this.setSize=function(w,k,$=!0){if(le.isPresenting){Ye("WebGLRenderer: Can't change size while VR device is presenting.");return}Pe=w,Ge=k,t.width=Math.floor(w*Ee),t.height=Math.floor(k*Ee),$===!0&&(t.style.width=w+"px",t.style.height=k+"px"),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,w,k)},this.getDrawingBufferSize=function(w){return w.set(Pe*Ee,Ge*Ee).floor()},this.setDrawingBufferSize=function(w,k,$){Pe=w,Ge=k,Ee=$,t.width=Math.floor(w*$),t.height=Math.floor(k*$),this.setViewport(0,0,w,k)},this.setEffects=function(w){if(M===Un){$e("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let k=0;k<w.length;k++)if(w[k].isOutputPass===!0){Ye("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(ne)},this.getViewport=function(w){return w.copy(Xe)},this.setViewport=function(w,k,$,q){w.isVector4?Xe.set(w.x,w.y,w.z,w.w):Xe.set(w,k,$,q),_e.viewport(ne.copy(Xe).multiplyScalar(vt()).round())},this.getScissor=function(w){return w.copy(rt)},this.setScissor=function(w,k,$,q){w.isVector4?rt.set(w.x,w.y,w.z,w.w):rt.set(w,k,$,q),_e.scissor(Ae.copy(rt).multiplyScalar(vt()).round())},this.getScissorTest=function(){return ht},this.setScissorTest=function(w){_e.setScissorTest(ht=w)},this.setOpaqueSort=function(w){Ve=w},this.setTransparentSort=function(w){Nt=w},this.getClearColor=function(w){return w.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(w=!0,k=!0,$=!0){let q=0;if(w){let Y=!1;if(Z!==null){let ve=Z.texture.format;Y=m.has(ve)}if(Y){let ve=Z.texture.type,Ie=g.has(ve),xe=N.getClearColor(),Re=N.getClearAlpha(),Ue=xe.r,je=xe.g,ft=xe.b;Ie?(y[0]=Ue,y[1]=je,y[2]=ft,y[3]=Re,H.clearBufferuiv(H.COLOR,0,y)):(v[0]=Ue,v[1]=je,v[2]=ft,v[3]=Re,H.clearBufferiv(H.COLOR,0,v))}else q|=H.COLOR_BUFFER_BIT}k&&(q|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(q|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&H.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),z=w},this.dispose=function(){t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",tt,!1),t.removeEventListener("webglcontextcreationerror",Te,!1),N.dispose(),ye.dispose(),Q.dispose(),Je.dispose(),We.dispose(),P.dispose(),ae.dispose(),X.dispose(),fe.dispose(),Oe.dispose(),se.dispose(),le.dispose(),le.removeEventListener("sessionstart",Hd),le.removeEventListener("sessionend",Gd),Is.stop()};function He(w){w.preventDefault(),wo("WebGLRenderer: Context Lost."),D=!0}function tt(){wo("WebGLRenderer: Context Restored."),D=!1;let w=Vt.autoReset,k=me.enabled,$=me.autoUpdate,q=me.needsUpdate,Y=me.type;nt(),Vt.autoReset=w,me.enabled=k,me.autoUpdate=$,me.needsUpdate=q,me.type=Y}function Te(w){$e("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function wt(w){let k=w.target;k.removeEventListener("dispose",wt),an(k)}function an(w){ss(w),We.remove(w)}function ss(w){let k=We.get(w).programs;k!==void 0&&(k.forEach(function($){se.releaseProgram($)}),w.isShaderMaterial&&se.releaseShaderCache(w))}this.renderBufferDirect=function(w,k,$,q,Y,ve){k===null&&(k=ut);let Ie=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,xe=m0(w,k,$,q,Y);_e.setMaterial(q,Ie);let Re=$.index,Ue=1;if(q.wireframe===!0){if(Re=X.getWireframeAttribute($),Re===void 0)return;Ue=2}let je=$.drawRange,ft=$.attributes.position,De=je.start*Ue,pt=(je.start+je.count)*Ue;ve!==null&&(De=Math.max(De,ve.start*Ue),pt=Math.min(pt,(ve.start+ve.count)*Ue)),Re!==null?(De=Math.max(De,0),pt=Math.min(pt,Re.count)):ft!=null&&(De=Math.max(De,0),pt=Math.min(pt,ft.count));let Jt=pt-De;if(Jt<0||Jt===1/0)return;fe.setup(Y,q,xe,$,Re);let Lt,Pt=J;if(Re!==null&&(Lt=E.get(Re),Pt=ge,Pt.setIndex(Lt)),Y.isMesh)q.wireframe===!0?(_e.setLineWidth(q.wireframeLinewidth*vt()),Pt.setMode(H.LINES)):Pt.setMode(H.TRIANGLES);else if(Y.isLine){let yn=q.linewidth;yn===void 0&&(yn=1),_e.setLineWidth(yn*vt()),Y.isLineSegments?Pt.setMode(H.LINES):Y.isLineLoop?Pt.setMode(H.LINE_LOOP):Pt.setMode(H.LINE_STRIP)}else Y.isPoints?Pt.setMode(H.POINTS):Y.isSprite&&Pt.setMode(H.TRIANGLES);if(Y.isBatchedMesh)if(at.get("WEBGL_multi_draw"))Pt.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let yn=Y._multiDrawStarts,Ne=Y._multiDrawCounts,An=Y._multiDrawCount,St=Re?E.get(Re).bytesPerElement:1,Ls=We.get(q).currentProgram.getUniforms();for(let vn=0;vn<An;vn++)Ls.setValue(H,"_gl_DrawID",vn),Pt.render(yn[vn]/St,Ne[vn])}else if(Y.isInstancedMesh)Pt.renderInstances(De,Jt,Y.count);else if($.isInstancedBufferGeometry){let yn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Ne=Math.min($.instanceCount,yn);Pt.renderInstances(De,Jt,Ne)}else Pt.render(De,Jt)};function zd(w,k,$,q){z!==null&&w.isNodeMaterial&&z.setObject(q,w),ue===!0&&ee.setState(w,$,!1),w.transparent===!0&&w.side===In&&w.forceSinglePass===!1?(w.side=en,w.needsUpdate=!0,lo(w,k,q),w.side=wi,w.needsUpdate=!0,lo(w,k,q),w.side=In):lo(w,k,q)}this.compile=function(w,k,$=null){$===null&&($=w),z!==null&&z.renderStart(w,k,$),T=Q.get($),T.init(k),b.push(T),$.traverseVisible(function(Y){Y.isLight&&Y.layers.test(k.layers)&&(T.pushLight(Y),Y.castShadow&&T.pushShadow(Y))}),w!==$&&w.traverseVisible(function(Y){Y.isLight&&Y.layers.test(k.layers)&&(T.pushLight(Y),Y.castShadow&&T.pushShadow(Y))}),T.setupLights(),z!==null&&z.updateLights(T.state.lightsArray),Ce=this.localClippingEnabled,ue=ee.init(this.clippingPlanes,Ce),ue===!0&&ee.setGlobalState(this.clippingPlanes,k),z!==null&&me.render(T.state.shadowsArray,$,k);let q=new Set;return w.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let ve=Y.material;if(ve)if(Array.isArray(ve))for(let Ie=0;Ie<ve.length;Ie++){let xe=ve[Ie];zd(xe,$,k,Y),q.add(xe)}else zd(ve,$,k,Y),q.add(ve)}),T=b.pop(),z!==null&&z.renderEnd(),q},this.compileAsync=function(w,k,$=null){let q=this.compile(w,k,$);return new Promise(Y=>{function ve(){if(q.forEach(function(Ie){let Re=We.get(Ie).currentProgram;(Re===void 0||Re.isReady())&&q.delete(Ie)}),q.size===0){Y(w);return}setTimeout(ve,10)}at.get("KHR_parallel_shader_compile")!==null?ve():setTimeout(ve,10)})};let Ch=null;function f0(w){Ch&&Ch(w)}function Hd(){Is.stop()}function Gd(){Is.start()}let Is=new Zp;Is.setAnimationLoop(f0),typeof self<"u"&&Is.setContext(self),this.setAnimationLoop=function(w){Ch=w,le.setAnimationLoop(w),w===null?Is.stop():Is.start()},le.addEventListener("sessionstart",Hd),le.addEventListener("sessionend",Gd),this.render=function(w,k){if(k!==void 0&&k.isCamera!==!0){$e("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;z!==null&&z.renderStart(w,k);let $=le.enabled===!0&&le.isPresenting===!0,q=L!==null&&(Z===null||$)&&L.begin(C,Z);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),le.enabled===!0&&le.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(le.cameraAutoUpdate===!0&&le.updateCamera(k),k=le.getCamera()),w.isScene===!0&&w.onBeforeRender(C,w,k,Z),T=Q.get(w,b.length),T.init(k),T.state.textureUnits=Je.getTextureUnits(),b.push(T),Me.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),k.isArrayCamera?pe.setFromArrayCamera(k):re.setFromProjectionMatrix(Me,Jn,k.reversedDepth),Ce=this.localClippingEnabled,ue=ee.init(this.clippingPlanes,Ce),A=ye.get(w,_.length),A.init(),_.push(A),this.info.render.frame++,le.enabled===!0&&le.isPresenting===!0){let Ie=C.xr.getDepthSensingMesh();Ie!==null&&Ph(Ie,k,-1/0,C.sortObjects)}Ph(w,k,0,C.sortObjects),A.finish(),z!==null&&z.updateLights(T.state.lightsArray),C.sortObjects===!0&&A.sort(Ve,Nt),dt=le.enabled===!1||le.isPresenting===!1||le.hasDepthSensing()===!1,dt&&N.addToRenderList(A,w),this.info.autoReset===!0&&this.info.reset(),ue===!0&&ee.beginShadows();let Y=T.state.shadowsArray;if(me.render(Y,w,k),ue===!0&&ee.endShadows(),(q&&L.hasRenderPass())===!1){let Ie=A.opaque,xe=A.transmissive;if(T.setupLights(),k.isArrayCamera){let Re=k.cameras;if(xe.length>0)for(let Ue=0,je=Re.length;Ue<je;Ue++){let ft=Re[Ue];Wd(Ie,xe,w,ft)}dt&&N.render(w);for(let Ue=0,je=Re.length;Ue<je;Ue++){let ft=Re[Ue];Vd(A,w,ft,ft.viewport)}}else xe.length>0&&Wd(Ie,xe,w,k),dt&&N.render(w),Vd(A,w,k)}Z!==null&&O===0&&(Je.updateMultisampleRenderTarget(Z),Je.updateRenderTargetMipmap(Z)),q&&L.end(C),w.isScene===!0&&w.onAfterRender(C,w,k),fe.resetDefaultState(),V=-1,K=null,b.pop(),b.length>0?(T=b[b.length-1],Je.setTextureUnits(T.state.textureUnits),ue===!0&&ee.setGlobalState(C.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?A=_[_.length-1]:A=null,z!==null&&z.renderEnd()};function Ph(w,k,$,q){if(w.visible===!1)return;if(w.layers.test(k.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(k);else if(w.isLight)T.pushLight(w),w.castShadow&&T.pushShadow(w);else if(w.isSprite){let Ie=k.isArrayCamera?pe:re;if(!w.frustumCulled||w.intersectsFrustum(Ie)){q&&Fe.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Me);let xe=ae.update(w),Re=w.material;Re.visible&&A.push(w,xe,Re,$,Fe.z,null,k)}}else if(w.isMesh||w.isLine||w.isPoints){let Ie=k.isArrayCamera?pe:re;if(!w.frustumCulled||w.intersectsFrustum(Ie)){let xe=ae.update(w),Re=w.material;if(q&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Fe.copy(w.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),Fe.copy(xe.boundingSphere.center)),Fe.applyMatrix4(w.matrixWorld).applyMatrix4(Me)),Array.isArray(Re)){let Ue=xe.groups;for(let je=0,ft=Ue.length;je<ft;je++){let De=Ue[je],pt=Re[De.materialIndex];pt&&pt.visible&&A.push(w,xe,pt,$,Fe.z,De,k)}}else Re.visible&&A.push(w,xe,Re,$,Fe.z,null,k)}}}let ve=w.children;for(let Ie=0,xe=ve.length;Ie<xe;Ie++)Ph(ve[Ie],k,$,q)}function Vd(w,k,$,q){let{opaque:Y,transmissive:ve,transparent:Ie}=w;T.setupLightsView($),ue===!0&&ee.setGlobalState(C.clippingPlanes,$),q&&_e.viewport(ne.copy(q)),Y.length>0&&Ha(Y,k,$),ve.length>0&&Ha(ve,k,$),Ie.length>0&&Ha(Ie,k,$),_e.buffers.depth.setTest(!0),_e.buffers.depth.setMask(!0),_e.buffers.color.setMask(!0),_e.setPolygonOffset(!1)}function Wd(w,k,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[q.id]===void 0){let De=at.has("EXT_color_buffer_half_float")||at.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[q.id]=new Gn(1,1,{generateMipmaps:!0,type:De?fi:Un,minFilter:Zi,samples:Math.max(4,Ct.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:mt.workingColorSpace})}let ve=T.state.transmissionRenderTarget[q.id],Ie=q.viewport||ne;ve.setSize(Ie.z*C.transmissionResolutionScale,Ie.w*C.transmissionResolutionScale);let xe=C.getRenderTarget(),Re=C.getActiveCubeFace(),Ue=C.getActiveMipmapLevel();C.setRenderTarget(ve),C.getClearColor(j),be=C.getClearAlpha(),be<1&&C.setClearColor(16777215,.5),C.clear(),dt&&N.render($);let je=C.toneMapping;C.toneMapping=Ai;let ft=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),T.setupLightsView(q),ue===!0&&ee.setGlobalState(C.clippingPlanes,q),Ha(w,$,q),Je.updateMultisampleRenderTarget(ve),Je.updateRenderTargetMipmap(ve),at.has("WEBGL_multisampled_render_to_texture")===!1){let De=!1;for(let pt=0,Jt=k.length;pt<Jt;pt++){let Lt=k[pt],{object:Pt,geometry:yn,material:Ne,group:An}=Lt;if(Ne.side===In&&Pt.layers.test(q.layers)){let St=Ne.side;Ne.side=en,Ne.needsUpdate=!0,qd(Pt,$,q,yn,Ne,An),Ne.side=St,Ne.needsUpdate=!0,De=!0}}De===!0&&(Je.updateMultisampleRenderTarget(ve),Je.updateRenderTargetMipmap(ve))}C.setRenderTarget(xe,Re,Ue),C.setClearColor(j,be),ft!==void 0&&(q.viewport=ft),C.toneMapping=je}function Ha(w,k,$){let q=k.isScene===!0?k.overrideMaterial:null;for(let Y=0,ve=w.length;Y<ve;Y++){let Ie=w[Y],{object:xe,geometry:Re,group:Ue}=Ie,je=Ie.material;je.allowOverride===!0&&q!==null&&(je=q),xe.layers.test($.layers)&&qd(xe,k,$,Re,je,Ue)}}function qd(w,k,$,q,Y,ve){z!==null&&Y.isNodeMaterial&&z.setObject(w,Y),w.onBeforeRender(C,k,$,q,Y,ve),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),Y.onBeforeRender(C,k,$,q,w,ve),Y.transparent===!0&&Y.side===In&&Y.forceSinglePass===!1?(Y.side=en,Y.needsUpdate=!0,C.renderBufferDirect($,k,q,Y,w,ve),Y.side=wi,Y.needsUpdate=!0,C.renderBufferDirect($,k,q,Y,w,ve),Y.side=In):C.renderBufferDirect($,k,q,Y,w,ve),w.onAfterRender(C,k,$,q,Y,ve)}function Xd(w){let k=0;for(let $ of w)$.texture!==null&&k++;return k}function lo(w,k,$){k.isScene!==!0&&(k=ut);let q=We.get(w),Y=T.state.lights,ve=T.state.shadowsArray,Ie=Y.state.version,xe=se.getParameters(w,Y.state,ve,k,$,T.state.lightProbeGridArray),Re=se.getProgramCacheKey(xe),Ue=q.programs;q.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?k.environment:null,q.fog=k.fog;let je=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;q.envMap=P.get(w.envMap||q.environment,je),q.envMapRotation=q.environment!==null&&w.envMap===null?k.environmentRotation:w.envMapRotation,Ue===void 0&&(w.addEventListener("dispose",wt),Ue=new Map,q.programs=Ue,q.programVariants=new Map);let ft=Ue.get(Re);if(ft!==void 0){if(q.currentProgram===ft&&q.lightsStateVersion===Ie)return $d(w,xe),ft}else xe.uniforms=se.getUniforms(w),z!==null&&w.isNodeMaterial&&z.build(w,$,xe),w.onBeforeCompile(xe,C),ft=se.acquireProgram(xe,Re),Ue.set(Re,ft),q.uniforms=xe.uniforms;let De=q.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(De.clippingPlanes=ee.uniform),$d(w,xe),q.needsLights=x0(w),q.lightsStateVersion=Ie,q.needsLights&&(De.ambientLightColor.value=Y.state.ambient,De.lightProbe.value=Y.state.probe,De.sunLights.value=Y.state.sun,De.sunLightShadows.value=Y.state.sunShadow,De.directionalLights.value=Y.state.directional,De.directionalLightShadows.value=Y.state.directionalShadow,De.spotLights.value=Y.state.spot,De.spotLightShadows.value=Y.state.spotShadow,De.rectAreaLights.value=Y.state.rectArea,De.ltc_1.value=Y.state.rectAreaLTC1,De.ltc_2.value=Y.state.rectAreaLTC2,De.pointLights.value=Y.state.point,De.pointLightShadows.value=Y.state.pointShadow,De.hemisphereLights.value=Y.state.hemi,De.sunShadowMatrix.value=Y.state.sunShadowMatrix,De.sunShadowCascade.value=Y.state.sunShadowCascade,De.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,De.spotLightMatrix.value=Y.state.spotLightMatrix,De.spotLightMap.value=Y.state.spotLightMap,De.pointShadowMatrix.value=Y.state.pointShadowMatrix),q.numLightProbeGrids=Xd(T.state.lightProbeGridArray),q.currentProgram=ft,q.uniformsList=null,ft}function p0(w,k,$,q,Y){let ve=We.get(w),Ie=ve.currentProgram.id+","+q+","+Y,xe=ve.programVariants.get(Ie);return xe===void 0?(xe=lo(w,k,$),ve.programVariants.set(Ie,xe)):(ve.currentProgram=xe,ve.uniformsList=null,ve.outputColorSpace=q,ve.toneMapping=Y),xe}function Yd(w){if(w.uniformsList===null){let k=w.currentProgram.getUniforms();w.uniformsList=Xr.seqWithValue(k.seq,w.uniforms)}return w.uniformsList}function $d(w,k){let $=We.get(w);$.outputColorSpace=k.outputColorSpace,$.batching=k.batching,$.batchingColor=k.batchingColor,$.instancing=k.instancing,$.instancingColor=k.instancingColor,$.instancingMorph=k.instancingMorph,$.skinning=k.skinning,$.morphTargets=k.morphTargets,$.morphNormals=k.morphNormals,$.morphColors=k.morphColors,$.morphTargetsCount=k.morphTargetsCount,$.numClippingPlanes=k.numClippingPlanes,$.numIntersection=k.numClipIntersection,$.vertexAlphas=k.vertexAlphas,$.vertexTangents=k.vertexTangents,$.toneMapping=k.toneMapping}function m0(w,k,$,q,Y){k.isScene!==!0&&(k=ut),Je.resetTextureUnits();let ve=k.fog,Ie=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?k.environment:null,xe=Z===null?C.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:mt.workingColorSpace,Re=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Ue=P.get(q.envMap||Ie,Re),je=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,ft=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),De=!!$.morphAttributes.position,pt=!!$.morphAttributes.normal,Jt=!!$.morphAttributes.color,Lt=Ai;q.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Lt=C.toneMapping);let Pt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,yn=Pt!==void 0?Pt.length:0,Ne=We.get(q),An=T.state.lights;if(ue===!0&&(Ce===!0||w!==K)){let zt=w===K&&q.id===V;ee.setState(q,w,zt)}let St=!1,Ls=!1;q.version===Ne.__version?Ne.needsLights&&Ne.lightsStateVersion!==An.state.version||Y.isBatchedMesh&&Ne.batching===!1||!Y.isBatchedMesh&&Ne.batching===!0||Y.isBatchedMesh&&Ne.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Ne.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Ne.instancing===!1||!Y.isInstancedMesh&&Ne.instancing===!0||Y.isSkinnedMesh&&Ne.skinning===!1||!Y.isSkinnedMesh&&Ne.skinning===!0||Y.isInstancedMesh&&Ne.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ne.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ne.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ne.instancingMorph===!1&&Y.morphTexture!==null||Ne.envMap!==Ue||q.fog===!0&&Ne.fog!==ve||Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==ee.numPlanes||Ne.numIntersection!==ee.numIntersection)||Ne.vertexAlphas!==je||Ne.vertexTangents!==ft||Ne.morphTargets!==De||Ne.morphNormals!==pt||Ne.morphColors!==Jt||Ne.morphTargetsCount!==yn||Ne.numLightProbeGrids!==Xd(T.state.lightProbeGridArray)?St=!0:(Ne.outputColorSpace!==xe||Ne.toneMapping!==Lt)&&(Ls=!0):(St=!0,Ne.__version=q.version);let vn=Ne.currentProgram;(St===!0||Ls===!0)&&(vn=Ls===!0?p0(q,k,Y,xe,Lt):lo(q,k,Y),z&&q.isNodeMaterial&&z.onUpdateProgram(q,vn,Ne));let Ga=!1,rs=!1,Ds=!1,_t=vn.getUniforms(),pn=Ne.uniforms;if(_e.useProgram(vn.program)&&(Ga=!0,rs=!0,Ds=!0),q.id!==V&&(V=q.id,rs=!0),Ga||K!==w){_e.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),_t.setValue(H,"projectionMatrix",w.projectionMatrix),_t.setValue(H,"viewMatrix",w.matrixWorldInverse);let ln=_t.map.cameraPosition;ln!==void 0&&ln.setValue(H,Qe.setFromMatrixPosition(w.matrixWorld)),Ct.logarithmicDepthBuffer&&_t.setValue(H,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&_t.setValue(H,"isOrthographic",w.isOrthographicCamera===!0),K!==w&&(K=w,rs=!0,Ds=!0)}if(Ne.needsLights&&(An.state.sunShadowMap.length>0&&_t.setValue(H,"sunShadowMap",An.state.sunShadowMap,Je),An.state.directionalShadowMap.length>0&&_t.setValue(H,"directionalShadowMap",An.state.directionalShadowMap,Je),An.state.spotShadowMap.length>0&&_t.setValue(H,"spotShadowMap",An.state.spotShadowMap,Je),An.state.pointShadowMap.length>0&&_t.setValue(H,"pointShadowMap",An.state.pointShadowMap,Je)),Y.isSkinnedMesh){_t.setOptional(H,Y,"bindMatrix"),_t.setOptional(H,Y,"bindMatrixInverse");let zt=Y.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),_t.setValue(H,"boneTexture",zt.boneTexture,Je))}Y.isBatchedMesh&&(_t.setOptional(H,Y,"batchingTexture"),_t.setValue(H,"batchingTexture",Y._matricesTexture,Je),_t.setOptional(H,Y,"batchingIdTexture"),_t.setValue(H,"batchingIdTexture",Y._indirectTexture,Je),_t.setOptional(H,Y,"batchingColorTexture"),Y._colorsTexture!==null&&_t.setValue(H,"batchingColorTexture",Y._colorsTexture,Je));let ri=$.morphAttributes;if((ri.position!==void 0||ri.normal!==void 0||ri.color!==void 0)&&te.update(Y,$,vn),(rs||Ne.receiveShadow!==Y.receiveShadow)&&(Ne.receiveShadow=Y.receiveShadow,_t.setValue(H,"receiveShadow",Y.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&k.environment!==null&&(pn.envMapIntensity.value=k.environmentIntensity),pn.dfgLUT!==void 0&&(pn.dfgLUT.value=mM()),rs){if(_t.setValue(H,"toneMappingExposure",C.toneMappingExposure),Ne.needsLights&&g0(pn,Ds),ve&&q.fog===!0&&de.refreshFogUniforms(pn,ve),de.refreshMaterialUniforms(pn,q,Ee,Ge,T.state.transmissionRenderTarget[w.id]),Ne.needsLights&&Ne.numLightProbeGrids>0){let zt=S,ln=0;for(let Fi of T.state.lightProbeGridArray)Fi.texture!==null&&(zt.textures[ln]=Fi.texture,zt.min[ln]=Fi.boundingBox.min,zt.max[ln]=Fi.boundingBox.max,zt.resolution[ln]=Fi.resolution,ln++);for(let Fi in zt)zt[Fi].length=ln;pn.probesSH.value=zt.textures,pn.probesMin.value=zt.min,pn.probesMax.value=zt.max,pn.probesResolution.value=zt.resolution}Xr.upload(H,Yd(Ne),pn,Je)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Xr.upload(H,Yd(Ne),pn,Je),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&_t.setValue(H,"center",Y.center),_t.setValue(H,"modelViewMatrix",Y.modelViewMatrix),_t.setValue(H,"normalMatrix",Y.normalMatrix),_t.setValue(H,"modelMatrix",Y.matrixWorld),q.uniformsGroups!==void 0){let zt=q.uniformsGroups;for(let ln=0,Fi=zt.length;ln<Fi;ln++){let Jd=zt[ln];Oe.update(Jd,vn),Oe.bind(Jd,vn)}}return vn}function g0(w,k){w.ambientLightColor.needsUpdate=k,w.lightProbe.needsUpdate=k,w.sunLights.needsUpdate=k,w.sunLightShadows.needsUpdate=k,w.directionalLights.needsUpdate=k,w.directionalLightShadows.needsUpdate=k,w.pointLights.needsUpdate=k,w.pointLightShadows.needsUpdate=k,w.spotLights.needsUpdate=k,w.spotLightShadows.needsUpdate=k,w.rectAreaLights.needsUpdate=k,w.hemisphereLights.needsUpdate=k}function x0(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return U},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return Z},this.setRenderTargetTextures=function(w,k,$){let q=We.get(w);q.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),We.get(w.texture).__webglTexture=k,We.get(w.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:$,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,k){let $=We.get(w);$.__webglFramebuffer=k,$.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(w,k=0,$=0){Z=w,U=k,O=$;let q=null,Y=!1,ve=!1;if(w){let xe=We.get(w);if(xe.__useDefaultFramebuffer!==void 0){_e.bindFramebuffer(H.FRAMEBUFFER,xe.__webglFramebuffer),ne.copy(w.viewport),Ae.copy(w.scissor),ze=w.scissorTest,_e.viewport(ne),_e.scissor(Ae),_e.setScissorTest(ze),V=-1;return}else if(xe.__webglFramebuffer===void 0)Je.setupRenderTarget(w);else if(xe.__hasExternalTextures)Je.rebindTextures(w,We.get(w.texture).__webglTexture,We.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let je=w.depthTexture;if(xe.__boundDepthTexture!==je){if(je!==null&&We.has(je)&&(w.width!==je.image.width||w.height!==je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Je.setupDepthRenderbuffer(w)}}let Re=w.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(ve=!0);let Ue=We.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ue[k])?q=Ue[k][$]:q=Ue[k],Y=!0):w.samples>0&&Je.useMultisampledRTT(w)===!1?q=We.get(w).__webglMultisampledFramebuffer:Array.isArray(Ue)?q=Ue[$]:q=Ue,ne.copy(w.viewport),Ae.copy(w.scissor),ze=w.scissorTest}else ne.copy(Xe).multiplyScalar(Ee).floor(),Ae.copy(rt).multiplyScalar(Ee).floor(),ze=ht;if($!==0&&(q=W),_e.bindFramebuffer(H.FRAMEBUFFER,q)&&_e.drawBuffers(w,q),_e.viewport(ne),_e.scissor(Ae),_e.setScissorTest(ze),Y){let xe=We.get(w.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+k,xe.__webglTexture,$)}else if(ve){let xe=k;for(let Re=0;Re<w.textures.length;Re++){let Ue=We.get(w.textures[Re]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+Re,Ue.__webglTexture,$,xe)}}else if(w!==null&&$!==0){let xe=We.get(w.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,xe.__webglTexture,$)}V=-1};function Zd(w){let k=We.get(w);return(k.__readFormat!==w.format||k.__readType!==w.type)&&(k.__readFormat=w.format,k.__readType=w.type,k.__formatReadable=Ct.textureFormatReadable(w.format),k.__typeReadable=Ct.textureTypeReadable(w.type)),k}this.readRenderTargetPixels=function(w,k,$,q,Y,ve,Ie,xe=0){if(!(w&&w.isWebGLRenderTarget)){$e("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Re=We.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Ie!==void 0&&(Re=Re[Ie],Array.isArray(Re)&&(Re=Re[0])),Re){_e.bindFramebuffer(H.FRAMEBUFFER,Re);try{let Ue=w.textures[xe],je=Ue.format,ft=Ue.type;w.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+xe);let De=Zd(Ue);if(De.__formatReadable===!1){$e("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(De.__typeReadable===!1){$e("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=w.width-q&&$>=0&&$<=w.height-Y&&H.readPixels(k,$,q,Y,he.convert(je),he.convert(ft),ve)}finally{let Ue=Z!==null?We.get(Z).__webglFramebuffer:null;_e.bindFramebuffer(H.FRAMEBUFFER,Ue)}}},this.readRenderTargetPixelsAsync=async function(w,k,$,q,Y,ve,Ie,xe=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Re=We.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Ie!==void 0&&(Re=Re[Ie],Array.isArray(Re)&&(Re=Re[0])),Re)if(k>=0&&k<=w.width-q&&$>=0&&$<=w.height-Y){_e.bindFramebuffer(H.FRAMEBUFFER,Re);let Ue=w.textures[xe],je=Ue.format,ft=Ue.type;w.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+xe);let De=Zd(Ue);if(De.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(De.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let pt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,pt),H.bufferData(H.PIXEL_PACK_BUFFER,ve.byteLength,H.STREAM_READ),H.readPixels(k,$,q,Y,he.convert(je),he.convert(ft),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let Jt=Z!==null?We.get(Z).__webglFramebuffer:null;_e.bindFramebuffer(H.FRAMEBUFFER,Jt);let Lt=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await pp(H,Lt,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,pt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,ve),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(pt),H.deleteSync(Lt),ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,k=null,$=0){let q=Math.pow(2,-$),Y=Math.floor(w.image.width*q),ve=Math.floor(w.image.height*q),Ie=k!==null?k.x:0,xe=k!==null?k.y:0;Je.setTexture2D(w,0),H.copyTexSubImage2D(H.TEXTURE_2D,$,0,0,Ie,xe,Y,ve),_e.unbindTexture()},this.copyTextureToTexture=function(w,k,$=null,q=null,Y=0,ve=0){let Ie,xe,Re,Ue,je,ft,De,pt,Jt,Lt=w.isCompressedTexture?w.mipmaps[ve]:w.image;if($!==null)Ie=$.max.x-$.min.x,xe=$.max.y-$.min.y,Re=$.isBox3?$.max.z-$.min.z:1,Ue=$.min.x,je=$.min.y,ft=$.isBox3?$.min.z:0;else{let _t=Math.pow(2,-Y);Ie=Math.floor(Lt.width*_t),xe=Math.floor(Lt.height*_t),w.isDataArrayTexture?Re=Lt.depth:w.isData3DTexture?Re=Math.floor(Lt.depth*_t):Re=1,Ue=0,je=0,ft=0}q!==null?(De=q.x,pt=q.y,Jt=q.z):(De=0,pt=0,Jt=0);let Pt=he.convert(k.format),yn=he.convert(k.type),Ne;k.isData3DTexture?(Je.setTexture3D(k,0),Ne=H.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Je.setTexture2DArray(k,0),Ne=H.TEXTURE_2D_ARRAY):(Je.setTexture2D(k,0),Ne=H.TEXTURE_2D),_e.activeTexture(H.TEXTURE0),_e.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,k.flipY),_e.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),_e.pixelStorei(H.UNPACK_ALIGNMENT,k.unpackAlignment);let An=_e.getParameter(H.UNPACK_ROW_LENGTH),St=_e.getParameter(H.UNPACK_IMAGE_HEIGHT),Ls=_e.getParameter(H.UNPACK_SKIP_PIXELS),vn=_e.getParameter(H.UNPACK_SKIP_ROWS),Ga=_e.getParameter(H.UNPACK_SKIP_IMAGES);_e.pixelStorei(H.UNPACK_ROW_LENGTH,Lt.width),_e.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Lt.height),_e.pixelStorei(H.UNPACK_SKIP_PIXELS,Ue),_e.pixelStorei(H.UNPACK_SKIP_ROWS,je),_e.pixelStorei(H.UNPACK_SKIP_IMAGES,ft);let rs=w.isDataArrayTexture||w.isData3DTexture,Ds=k.isDataArrayTexture||k.isData3DTexture;if(w.isDepthTexture){let _t=We.get(w),pn=We.get(k),ri=We.get(_t.__renderTarget),zt=We.get(pn.__renderTarget);_e.bindFramebuffer(H.READ_FRAMEBUFFER,ri.__webglFramebuffer),_e.bindFramebuffer(H.DRAW_FRAMEBUFFER,zt.__webglFramebuffer);for(let ln=0;ln<Re;ln++)rs&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,We.get(w).__webglTexture,Y,ft+ln),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,We.get(k).__webglTexture,ve,Jt+ln)),H.blitFramebuffer(Ue,je,Ue+Ie,je+xe,De,pt,De+Ie,pt+xe,H.DEPTH_BUFFER_BIT,H.NEAREST);_e.bindFramebuffer(H.READ_FRAMEBUFFER,null),_e.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(Y!==0||w.isRenderTargetTexture||We.has(w)){let _t=We.get(w),pn=We.get(k);_e.bindFramebuffer(H.READ_FRAMEBUFFER,R),_e.bindFramebuffer(H.DRAW_FRAMEBUFFER,B);for(let ri=0;ri<Re;ri++)rs?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,_t.__webglTexture,Y,ft+ri):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,_t.__webglTexture,Y),Ds?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,pn.__webglTexture,ve,Jt+ri):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,pn.__webglTexture,ve),Y!==0?H.blitFramebuffer(Ue,je,Ue+Ie,je+xe,De,pt,De+Ie,pt+xe,H.COLOR_BUFFER_BIT,H.NEAREST):Ds?H.copyTexSubImage3D(Ne,ve,De,pt,Jt+ri,Ue,je,Ie,xe):H.copyTexSubImage2D(Ne,ve,De,pt,Ue,je,Ie,xe);_e.bindFramebuffer(H.READ_FRAMEBUFFER,null),_e.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Ds?w.isDataTexture||w.isData3DTexture?H.texSubImage3D(Ne,ve,De,pt,Jt,Ie,xe,Re,Pt,yn,Lt.data):k.isCompressedArrayTexture?H.compressedTexSubImage3D(Ne,ve,De,pt,Jt,Ie,xe,Re,Pt,Lt.data):H.texSubImage3D(Ne,ve,De,pt,Jt,Ie,xe,Re,Pt,yn,Lt):w.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,ve,De,pt,Ie,xe,Pt,yn,Lt.data):w.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,ve,De,pt,Lt.width,Lt.height,Pt,Lt.data):H.texSubImage2D(H.TEXTURE_2D,ve,De,pt,Ie,xe,Pt,yn,Lt);_e.pixelStorei(H.UNPACK_ROW_LENGTH,An),_e.pixelStorei(H.UNPACK_IMAGE_HEIGHT,St),_e.pixelStorei(H.UNPACK_SKIP_PIXELS,Ls),_e.pixelStorei(H.UNPACK_SKIP_ROWS,vn),_e.pixelStorei(H.UNPACK_SKIP_IMAGES,Ga),ve===0&&k.generateMipmaps===!0&&k.mipmapsAutoUpdate===!0&&H.generateMipmap(Ne),_e.unbindTexture()},this.initRenderTarget=function(w){We.get(w).__webglFramebuffer===void 0&&Je.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Je.setTextureCube(w,0):w.isData3DTexture?Je.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Je.setTexture2DArray(w,0):Je.setTexture2D(w,0),_e.unbindTexture()},this.resetState=function(){U=0,O=0,Z=null,_e.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=mt._getUnpackColorSpace()}};function Yc(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},o={},a=n[0].morphTargetsRelative,l=new Tt;l.morphTargetsRelative=a;let c=0;for(let h=0;h<n.length;++h){let u=n[h],d=0,f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==n[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0,u=[];for(let d=0;d<n.length;++d){let f=n[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=n[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=om(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let M=0;M<o[h].length;++M)f.push(o[h][M][d]);let p=om(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function om(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Bt(o,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<t;p++){let M=h.getComponent(d,p);a.setComponent(d+u,p,M)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}var mi={raptor:{name:"F-22 Raptor",blurb:"Stealthy all-rounder with thrust vectoring.",len:18.9,span:6.78,twinTail:!0,twinEngine:!0,canard:!1,hp:110,agility:1.08,speed:1.12,missiles:8,gun:1.1,style:"raptor"},viper:{name:"F-35 Lightning II",blurb:"Light and twitchy single-engine stealth jet.",len:15.7,span:5.35,twinTail:!0,twinEngine:!1,canard:!1,hp:90,agility:1.22,speed:1,missiles:6,gun:1,style:"viper"},striker:{name:"Su-57 Felon",blurb:"Heavy hitter. Tough, loads of missiles.",len:20.1,span:7,twinTail:!0,twinEngine:!0,canard:!1,hp:150,agility:.9,speed:1,missiles:12,gun:1.25,style:"striker"}},Ss={gray:["#9ea5ad","#737b84","Stealth gray","blob"],desert:["#b38f62","#7a5c3b","Desert camo","camo"],black:["#2b2e33","#1c1e21","Night ops","two"],navy:["#4a6687","#30455f","Navy blue","two"],red:["#3a3d42","#8f2a2f","Aggressor","splinter"],jk:["#e9eaec","#141518","J checker","check"],tiger:["#d9832b","#1b1712","Tiger","tiger"],blood:["#8c1220","#1a0508","Blood moon","splinter"],ice:["#cfe8f2","#5f9fc4","Glacier","blob"],gold:["#d9a53a","#8a5c12","Solid gold","two"],holo:["#8f6bff","#2ad1c9","Hologram","holo"]},sd={};function dm(n){if(sd[n])return sd[n];let[e,t,,i]=Ss[n],s=1024,r=document.createElement("canvas");r.width=r.height=s;let o=r.getContext("2d"),a=n.length*977+13,l=()=>(a=a*16807%2147483647)/2147483647;if(o.fillStyle=e,o.fillRect(0,0,s,s),i==="camo")for(let h=0;h<40;h++){o.fillStyle=h%3?t:"#9a7b50",o.beginPath();let u=l()*s,d=l()*s;o.moveTo(u,d);for(let f=0;f<9;f++)o.quadraticCurveTo(u+(l()-.5)*260,d+(l()-.5)*260,u+(l()-.5)*220,d+(l()-.5)*220);o.closePath(),o.fill()}if(i==="splinter")for(let h=0;h<34;h++){o.fillStyle=h%2?t:"#24262a",o.beginPath();let u=l()*s,d=l()*s;o.moveTo(u,d),o.lineTo(u+(l()-.3)*300,d+(l()-.5)*120),o.lineTo(u+(l()-.5)*200,d+(l()-.2)*260),o.closePath(),o.fill()}if(i==="blob"){o.filter="blur(10px)";for(let h=0;h<26;h++){o.fillStyle=t,o.globalAlpha=.55+l()*.3,o.beginPath();let u=l()*s,d=l()*s,f=50+l()*120;for(let p=0;p<=10;p++){let M=p/10*Math.PI*2,m=f*(.6+l()*.6);o.lineTo(u+Math.cos(M)*m*1.4,d+Math.sin(M)*m)}o.closePath(),o.fill()}o.filter="none",o.globalAlpha=1}if(i==="check"){o.fillStyle=t;for(let h=0;h<16;h++)for(let u=0;u<16;u++)(u+h)%2&&o.fillRect(u*64,h*64,64,64)}if(i==="tiger"){o.fillStyle=t;for(let h=0;h<60;h++){let u=l()*s,d=l()*s,f=12+l()*22,p=90+l()*180;o.beginPath(),o.moveTo(u,d),o.quadraticCurveTo(u+f*2,d+p*.4,u+f*.3,d+p),o.quadraticCurveTo(u-f,d+p*.5,u,d),o.fill()}}if(i==="holo"){let h=o.createLinearGradient(0,0,s,s);for(let u=0;u<=12;u++)h.addColorStop(u/12,`hsl(${u*60+180},85%,${58+u%2*8}%)`);o.fillStyle=h,o.fillRect(0,0,s,s)}if(i==="two"){let h=o.createLinearGradient(0,0,0,s);h.addColorStop(0,t),h.addColorStop(.5,e),h.addColorStop(1,t),o.globalAlpha=.55,o.fillStyle=h,o.fillRect(0,0,s,s),o.globalAlpha=1}for(let h=0;h<2200;h++)o.fillStyle=`rgba(${l()<.5?"255,255,255":"0,0,0"},${.015+l()*.03})`,o.fillRect(l()*s,l()*s,2+l()*14,1+l()*3);o.strokeStyle="rgba(0,0,0,.28)",o.lineWidth=2;for(let h=0;h<=8;h++)o.beginPath(),o.moveTo(0,h*s/8+h%2*9),o.lineTo(s,h*s/8+h%2*9),o.stroke();for(let h=0;h<8;h++)for(let u=0;u<6;u++){if(l()<.25)continue;let d=(u+h%2*.5)*s/6;o.beginPath(),o.moveTo(d,h*s/8),o.lineTo(d,(h+1)*s/8),o.stroke()}for(let h=0;h<14;h++){let u=l()*s,d=l()*s,f=40+l()*90,p=30+l()*60;o.strokeStyle="rgba(0,0,0,.22)",o.strokeRect(u,d,f,p)}o.fillStyle="rgba(0,0,0,.25)";for(let h=0;h<900;h++)o.fillRect(Math.floor(l()*6)*s/6+(l()<.5?-4:4),l()*s,1.5,1.5);let c=new Xt(r);return c.wrapS=c.wrapT=hi,c.colorSpace=It,c.anisotropy=4,sd[n]=c}var rd=null;function gM(){if(rd)return rd;let n=1024,e=document.createElement("canvas");e.width=e.height=n;let t=e.getContext("2d"),i=4242,s=()=>(i=i*16807%2147483647)/2147483647;t.fillStyle="#808080",t.fillRect(0,0,n,n),t.strokeStyle="#3c3c3c",t.lineWidth=2.5;for(let o=0;o<=8;o++)t.beginPath(),t.moveTo(0,o*n/8+o%2*9),t.lineTo(n,o*n/8+o%2*9),t.stroke();for(let o=0;o<8;o++)for(let a=0;a<6;a++){if(s()<.2)continue;let l=(a+o%2*.5)*n/6;t.beginPath(),t.moveTo(l,o*n/8),t.lineTo(l,(o+1)*n/8),t.stroke()}t.lineWidth=2;for(let o=0;o<22;o++){let a=s()*n,l=s()*n,c=30+s()*110,h=24+s()*70;t.strokeStyle="#4a4a4a",t.strokeRect(a,l,c,h),t.fillStyle="#5a5a5a";for(let u=0;u<c;u+=9)t.fillRect(a+u,l-4,2,2),t.fillRect(a+u,l+h+3,2,2)}t.fillStyle="#5c5c5c";for(let o=0;o<8;o++)for(let a=0;a<n;a+=10)t.fillRect(a,o*n/8+6+o%2*9,2,2);let r=new Xt(e);return r.wrapS=r.wrapT=hi,r.anisotropy=4,rd=r}function fm(n,e){return dd(mi[n]?n:"viper",Ss[e]?e:"gray",!1).A.cock}var od={};function xM(n){let e=n?"e":"p";if(od[e])return od[e];let t=document.createElement("canvas");t.width=t.height=128;let i=t.getContext("2d");if(i.translate(64,64),n){i.fillStyle="#c0262e",i.beginPath();for(let r=0;r<3;r++){let o=r*2.094-1.57;i.moveTo(0,0),i.lineTo(Math.cos(o-.35)*58,Math.sin(o-.35)*58),i.lineTo(Math.cos(o+.35)*58,Math.sin(o+.35)*58)}i.fill(),i.fillStyle="#16171a",i.beginPath(),i.arc(0,0,18,0,7),i.fill()}else i.strokeStyle="rgba(70,76,84,.8)",i.lineWidth=6,i.beginPath(),i.arc(0,0,50,0,7),i.stroke(),i.fillStyle="rgba(70,76,84,.75)",i.font="900 46px Arial",i.textAlign="center",i.textBaseline="middle",i.fillText("J",0,3),i.fillRect(-62,-5,10,10),i.fillRect(52,-5,10,10);let s=new Xt(t);return s.colorSpace=It,od[e]=s}function am(n,e,t=28,i=!0){let s=[],r=[],o=[],a=n.length;n.forEach(([c,h,u,d,f])=>{let p=-e/2+c*e;for(let M=0;M<=t;M++){let m=M/t*Math.PI*2,g=Math.cos(m),y=Math.sin(m),v=2/f;s.push(Math.sign(g)*Math.pow(Math.abs(g),v)*h,d+Math.sign(y)*Math.pow(Math.abs(y),v)*u,p),r.push(M/t*3,c*e/8)}});for(let c=0;c<a-1;c++)for(let h=0;h<t;h++){let u=c*(t+1)+h,d=u+t+1;o.push(u,u+1,d,d,u+1,d+1)}if(i){let c=s.length/3,h=n[a-1];s.push(0,h[3],-e/2+h[0]*e),r.push(.5,.5);let u=(a-1)*(t+1);for(let d=0;d<t;d++)o.push(u+d,u+d+1,c)}let l=new Tt;return l.setAttribute("position",new Ze(s,3)),l.setAttribute("uv",new Ze(r,2)),l.setIndex(o),l.computeVertexNormals(),l}function lm(n,e,t=.05){let i=new Vs;i.moveTo(n[0][0],-n[0][1]),n.slice(1).forEach(([r,o])=>i.lineTo(r,-o)),i.closePath();let s=new Br(i,{depth:e,bevelEnabled:!0,bevelThickness:t,bevelSize:t,bevelSegments:3,curveSegments:6});return s.translate(0,0,-e/2),s.rotateX(-Math.PI/2),pm(s,1/8),s}function _M(n,e,t=.05){let i=new Vs;i.moveTo(n[0][0],n[0][1]),n.slice(1).forEach(([r,o])=>i.lineTo(r,o)),i.closePath();let s=new Br(i,{depth:e,bevelEnabled:!0,bevelThickness:t,bevelSize:t,bevelSegments:3});return s.translate(0,0,-e/2),s.rotateY(-Math.PI/2),pm(s,1/8),s}function pm(n,e){let t=n.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*e,t.getY(i)*e)}var cm=new lt,yM=new At,vM=new mn,MM=new I,SM=new I;function sn(n,e=0,t=0,i=0,s=0,r=0,o=0,a=1,l=1,c=1){return cm.compose(MM.set(e,t,i),yM.setFromEuler(vM.set(s,r,o)),SM.set(a,l,c)),n.clone().applyMatrix4(cm)}function bM(n){let e=n.index?n.toNonIndexed():n;for(let t of Object.keys(e.attributes))["position","normal","uv"].includes(t)||e.deleteAttribute(t);return e.attributes.uv||e.setAttribute("uv",new Ze(new Float32Array(e.attributes.position.count*2),2)),e.attributes.normal||e.computeVertexNormals(),e.clearGroups(),e}function ud(n){return n.length?Yc(n.map(bM),!1):null}function Xn(n,e,t){let i=n.length;if(e<=n[0][0])return n[0][t];if(e>=n[i-1][0])return n[i-1][t];let s=0;for(;e>n[s+1][0];)s++;let r=u=>(n[u+1][t]-n[u][t])/(n[u+1][0]-n[u][0]),o=u=>{if(u===0)return r(0);if(u===i-1)return r(i-2);let d=r(u-1),f=r(u);return d*f<=0?0:2/(1/d+1/f)},a=n[s+1][0]-n[s][0],l=(e-n[s][0])/a,c=l*l,h=c*l;return(2*h-3*c+1)*n[s][t]+(h-2*c+l)*a*o(s)+(-2*h+3*c)*n[s+1][t]+(h-c)*a*o(s+1)}function EM(n,e,{rings:t=64,seg:i=40,x:s=0,t0:r=n[0][0],t1:o=n[n.length-1][0],bias:a=1.2}={}){let l=[],c=[];for(let u=0;u<=t;u++){let d=r+(o-r)*Math.pow(u/t,a),f=Xn(n,d,1),p=Xn(n,d,2),M=Xn(n,d,3),m=Xn(n,d,4),g=Xn(n,d,5),y=Xn(n,d,6),v=-e/2+d*e;for(let S=0;S<=i;S++){let A=S/i*Math.PI*2,T=Math.cos(A),_=Math.sin(A),b=_>=0,L=2/(b?g:y);l.push(s+Math.sign(T)*Math.pow(Math.abs(T),L)*f,m+Math.sign(_)*Math.pow(Math.abs(_),L)*(b?p:M),v),c.push(S/i*3,v/8)}}let h=[];for(let u=0;u<t;u++)for(let d=0;d<i;d++){let f=u*(i+1)+d,p=f+i+1;h.push(f,f+1,p,p,f+1,p+1)}return mm(l,c,h)}function TM(n,e){let t=[],i=[],s=n.length;for(let r=0;r<s;r++){let o=n[r],a=n[(r+s-1)%s],l=n[(r+1)%s];e[r]?(t.push(o),i.push(!0)):(t.push([.75*o[0]+.25*a[0],.75*o[1]+.25*a[1]],[.75*o[0]+.25*l[0],.75*o[1]+.25*l[1]]),i.push(!1,!1))}return[t,i]}function $c(n,e,{rings:t=70,iters:i=2,sharp:s=[],mirror:r=!0,bias:o=1.15}={}){let a=n[0][1].length,l=[];for(let C=0;C<a;C++)l.push(n.map(([D,z])=>[D,z[C][0],z[C][1]]));let c=C=>r?[...C,...C.slice(1,-1).reverse().map(([D,z])=>[-D,z])]:C,h=r?[...Array(a).keys()].map(C=>s.includes(C)).concat([...Array(a-2).keys()].map(C=>s.includes(a-2-C))):[...Array(a).keys()].map(C=>s.includes(C)),u=[],d=[],f=[],p=[],M=[],m=[],g=n[0][0],y=n[n.length-1][0];for(let C=0;C<=t;C++){let D=g+(y-g)*Math.pow(C/t,o),z=-e/2+D*e,W=c(l.map(V=>[Xn(V,D,1),Xn(V,D,2)])),R=h;for(let V=0;V<i;V++)[W,R]=TM(W,R);let B=W.length,U=[],O=[],Z=0;for(let V=0;V<=B;V++){let K=W[V%B];V&&(Z+=Math.hypot(K[0]-W[V-1][0],K[1]-W[(V-1)%B][1]));let ne=()=>(u.push(K[0],K[1],z),d.push(Z/8,z/8),u.length/3-1),Ae=ne(),ze=R[V%B]&&V>0&&V<B?ne():Ae;U.push(Ae),O.push(ze)}R[0]||m.push([O[0],U[B]]),p.push(U),M.push(O)}for(let C=0;C<t;C++)for(let D=0;D<p[C].length-1;D++){let z=M[C][D],W=p[C][D+1],R=M[C+1][D],B=p[C+1][D+1];f.push(z,W,R,R,W,B)}let v=new Tt;v.setAttribute("position",new Ze(u,3)),v.setAttribute("uv",new Ze(d,2)),v.setIndex(f),v.computeVertexNormals();let S=M[t>>1],A=v.attributes.position,T=v.attributes.normal,_=0,b=0;S.forEach(C=>{_+=A.getX(C),b+=A.getY(C)}),_/=S.length,b/=S.length;let L=S[Math.floor(S.length/4)];if((A.getX(L)-_)*T.getX(L)+(A.getY(L)-b)*T.getY(L)<0){let C=v.index.array;for(let D=0;D<C.length;D+=3){let z=C[D+1];C[D+1]=C[D+2],C[D+2]=z}v.computeVertexNormals()}return m.forEach(([C,D])=>{if(C===D)return;let z=T.getX(C)+T.getX(D),W=T.getY(C)+T.getY(D),R=T.getZ(C)+T.getZ(D),B=Math.hypot(z,W,R)||1;T.setXYZ(C,z/B,W/B,R/B),T.setXYZ(D,z/B,W/B,R/B)}),v}function ga(n,e,t=.9){let i=0,s=0;n.forEach(([l,c])=>{i+=l,s+=c}),i/=n.length,s/=n.length;let r=[i,s,e],o=[];n.forEach(([l,c])=>r.push(i+(l-i)*t,s+(c-s)*t,e));for(let l=0;l<n.length;l++)o.push(0,1+l,1+(l+1)%n.length);let a=new Tt;if(a.setAttribute("position",new Ze(r,3)),a.setAttribute("uv",new Ze(new Array(r.length/3*2).fill(0),2)),a.setIndex(o),a.computeVertexNormals(),a.attributes.normal.getZ(0)>0){let l=a.index.array;for(let c=0;c<l.length;c+=3){let h=l[c+1];l[c+1]=l[c+2],l[c+2]=h}a.computeVertexNormals()}return a}var xa=(n,e,t,i,s)=>[[n+t-s,e+i],[n+t,e+i-s],[n+t,e-i+s],[n+t-s,e-i],[n-t+s,e-i],[n-t,e-i+s],[n-t,e+i-s],[n-t+s,e+i]];function Jr(n,{nC:e=14,sub:t=1}={}){let i=[];for(let c=0;c<n.length-1;c++)for(let h=0;h<t;h++){let u=h/t;i.push(n[c].map((d,f)=>d*(1-u)+n[c+1][f]*u))}i.push(n[n.length-1]);let s=[],r=[],o=[],a=2*e,l=c=>5*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c**3-.1036*c**4);i.forEach(([c,h,u,d,f])=>{let p=d-u;for(let M=0;M<a;M++){let m=M<=e,g=m?M:a-M,y=(1-Math.cos(Math.PI*g/e))/2,v=Math.max(l(y)*f*p,.004);s.push(c,h+(m?v:-v),u+y*p),r.push(c/8,(u+y*p)/8)}});for(let c=0;c<i.length-1;c++)for(let h=0;h<a;h++){let u=c*a+h,d=c*a+(h+1)%a,f=u+a,p=d+a;o.push(u,f,d,d,f,p)}return[0,i.length-1].forEach(c=>{let h=s.length/3,u=0,d=0,f=0;for(let p=0;p<a;p++)u+=s[(c*a+p)*3],d+=s[(c*a+p)*3+1],f+=s[(c*a+p)*3+2];s.push(u/a,d/a,f/a),r.push(0,0);for(let p=0;p<a;p++)o.push(c*a+p,c*a+(p+1)%a,h)}),mm(s,r,o)}function mm(n,e,t){let i=new Tt;return i.setAttribute("position",new Ze(n,3)),i.setAttribute("uv",new Ze(e,2)),i.setIndex(t),wM(i)}function wM(n){let e=n.attributes.position,t=n.index.array,i=new I,s=new I,r=new I,o=0;for(let a=0;a<t.length;a+=3)i.fromBufferAttribute(e,t[a]),s.fromBufferAttribute(e,t[a+1]),r.fromBufferAttribute(e,t[a+2]),o+=i.dot(s.cross(r));if(o<0)for(let a=0;a<t.length;a+=3){let l=t[a+1];t[a+1]=t[a+2],t[a+2]=l}return n.computeVertexNormals(),n}function AM(n){let e=n.clone();e.scale(-1,1,1);let t=e.index.array;for(let i=0;i<t.length;i+=3){let s=t[i+1];t[i+1]=t[i+2],t[i+2]=s}return e.computeVertexNormals(),e}var Ms=(n,e)=>{e.push(n,AM(n))};function hm(n,e,t,i,s){let r=Jr(n,s);return r.rotateZ(Math.PI/2-e),r.translate(t,i,0),r}function um(n,e){let[t,i]=[n[0],n[n.length-1]],s=t[0]+(i[0]-t[0])*e,r=0;for(;r<n.length-2&&s>n[r+1][0];)r++;let o=(s-n[r][0])/(n[r+1][0]-n[r][0]),a=n[r].map((l,c)=>l*(1-o)+n[r+1][c]*o);return{x:s,y:a[1],le:a[2],te:a[3],tr:a[4],c:a[3]-a[2]}}var RM={raptor:{L0:18.9,body:[[0,[[0,.006],[.003,.005],[.006,.002],[.008,0],[.006,-.002],[.003,-.004],[.001,-.005],[0,-.005]]],[.04,[[0,.14],[.07,.12],[.14,.06],[.2,0],[.15,-.06],[.08,-.11],[.03,-.13],[0,-.13]]],[.1,[[0,.36],[.18,.33],[.36,.17],[.48,0],[.38,-.14],[.22,-.25],[.08,-.28],[0,-.29]]],[.18,[[0,.55],[.27,.5],[.52,.26],[.66,.02],[.55,-.2],[.36,-.36],[.12,-.41],[0,-.41]]],[.27,[[0,.64],[.32,.6],[.6,.34],[.76,.05],[.68,-.2],[.5,-.4],[.16,-.46],[0,-.46]]],[.36,[[0,.66],[.42,.64],[.86,.42],[1.2,.08],[1.12,-.14],[.95,-.4],[.3,-.48],[0,-.48]]],[.45,[[0,.6],[.56,.67],[1.08,.44],[1.66,.04],[1.52,-.14],[1.2,-.42],[.4,-.5],[0,-.5]]],[.58,[[0,.52],[.62,.66],[1.16,.44],[1.76,.03],[1.6,-.14],[1.25,-.42],[.4,-.48],[0,-.48]]],[.72,[[0,.46],[.6,.6],[1.1,.4],[1.6,.02],[1.48,-.13],[1.18,-.38],[.4,-.44],[0,-.44]]],[.85,[[0,.36],[.6,.52],[1,.34],[1.3,0],[1.22,-.12],[1,-.32],[.4,-.38],[0,-.38]]],[.95,[[0,.26],[.56,.42],[.92,.28],[1.08,0],[1.02,-.1],[.9,-.26],[.4,-.32],[0,-.32]]],[1,[[0,.24],[.55,.38],[.88,.26],[1,0],[.95,-.1],[.85,-.24],[.4,-.3],[0,-.3]]]],intake:[[.25,[[.6,.32],[1.2,.06],[1.1,-.48],[.58,-.5]]],[.32,[[.62,.34],[1.27,.08],[1.15,-.5],[.58,-.52]]],[.42,[[.7,.38],[1.4,.1],[1.24,-.5],[.6,-.52]]],[.52,[[.82,.42],[1.5,.07],[1.3,-.46],[.7,-.5]]]],W:[[1.5,.03,n=>n(.405),n=>n(.79),.035],[6.78,-.22,n=>n(.66),n=>n(.752),.03]],HS:[[1,0,n=>n(.8),n=>n(1),.035],[4.4,-.04,n=>n(.955),n=>n(1.02),.03]],VT:{x:1.25,y:.26,cant:.49,secs:[[0,0,n=>n(.615),n=>n(.865),.04],[2.65,0,n=>n(.755),n=>n(.84),.035]]},ex:[-.55,.55],ey:0,nr:.38,nozzle:"2d",canopy:[.09,.35],cw:1.2,ch:1.05,frame:!1,pyl:[.78,.56,.34,.14]},viper:{L0:15.7,body:[[0,[[0,.006],[.003,.005],[.006,.002],[.008,0],[.006,-.002],[.003,-.004],[.001,-.005],[0,-.005]]],[.04,[[0,.14],[.07,.12],[.15,.05],[.2,0],[.15,-.06],[.08,-.11],[.03,-.13],[0,-.13]]],[.1,[[0,.38],[.2,.34],[.38,.18],[.5,0],[.4,-.15],[.24,-.27],[.08,-.3],[0,-.31]]],[.19,[[0,.6],[.28,.55],[.55,.3],[.7,.02],[.6,-.22],[.4,-.4],[.14,-.46],[0,-.46]]],[.28,[[0,.74],[.36,.68],[.68,.4],[.86,.05],[.78,-.24],[.58,-.46],[.18,-.52],[0,-.52]]],[.38,[[0,.82],[.45,.76],[.9,.46],[1.3,.08],[1.22,-.2],[1,-.48],[.3,-.56],[0,-.56]]],[.5,[[0,.84],[.55,.78],[1.05,.48],[1.5,.06],[1.4,-.18],[1.1,-.48],[.35,-.58],[0,-.58]]],[.64,[[0,.78],[.55,.74],[1,.46],[1.45,.04],[1.35,-.16],[1.05,-.44],[.35,-.54],[0,-.54]]],[.78,[[0,.68],[.5,.64],[.88,.4],[1.2,.02],[1.12,-.14],[.9,-.38],[.35,-.48],[0,-.48]]],[.9,[[0,.58],[.42,.54],[.72,.34],[.92,0],[.86,-.12],[.72,-.32],[.3,-.42],[0,-.42]]],[.97,[[0,.52],[.38,.48],[.62,.3],[.74,0],[.7,-.12],[.6,-.28],[.3,-.38],[0,-.4]]],[1,[[0,.5],[.35,.46],[.58,.28],[.68,0],[.65,-.12],[.56,-.26],[.28,-.36],[0,-.38]]]],intake:[[.26,[[.58,.42],[1.1,.2],[1.02,-.4],[.55,-.42]]],[.33,[[.6,.44],[1.16,.2],[1.06,-.42],[.55,-.44]]],[.43,[[.7,.46],[1.3,.18],[1.16,-.42],[.6,-.44]]],[.52,[[.82,.5],[1.4,.12],[1.22,-.42],[.7,-.46]]]],W:[[1.4,.04,n=>n(.47),n=>n(.83),.04],[5.35,-.1,n=>n(.64),n=>n(.73),.035]],HS:[[.7,.02,n=>n(.84),n=>n(1.03),.035],[3.45,0,n=>n(.99),n=>n(1.045),.03]],VT:{x:.9,y:.46,cant:.44,secs:[[0,0,n=>n(.65),n=>n(.865),.045],[2.15,0,n=>n(.79),n=>n(.86),.04]]},ex:[0],ey:.05,nr:.52,nozzle:"round",canopy:[.1,.34],cw:1.05,ch:1,frame:!0,pyl:[.8,.55,.3]},striker:{L0:20.1,body:[[0,[[0,.006],[.003,.005],[.006,.002],[.008,0],[.006,-.002],[.003,-.004],[.001,-.005],[0,-.005]]],[.03,[[0,.12],[.06,.1],[.12,.04],[.16,0],[.12,-.05],[.06,-.1],[.02,-.11],[0,-.11]]],[.09,[[0,.36],[.18,.32],[.34,.16],[.44,0],[.36,-.14],[.2,-.25],[.07,-.28],[0,-.29]]],[.18,[[0,.58],[.26,.52],[.5,.28],[.64,.02],[.54,-.18],[.36,-.34],[.12,-.4],[0,-.4]]],[.28,[[0,.64],[.3,.6],[.62,.34],[1,.06],[.86,-.12],[.5,-.3],[.15,-.36],[0,-.36]]],[.38,[[0,.6],[.4,.57],[1.1,.3],[1.95,.05],[1.75,-.08],[1,-.2],[.3,-.28],[0,-.28]]],[.5,[[0,.52],[.5,.5],[1.3,.27],[2.2,.04],[2,-.06],[1.2,-.15],[.3,-.21],[0,-.21]]],[.65,[[0,.46],[.5,.45],[1.3,.25],[2.05,.03],[1.85,-.05],[1.1,-.13],[.3,-.19],[0,-.19]]],[.8,[[0,.36],[.42,.34],[1,.2],[1.45,.02],[1.32,-.04],[.9,-.11],[.25,-.15],[0,-.15]]],[.92,[[0,.24],[.25,.22],[.45,.12],[.56,0],[.5,-.06],[.4,-.1],[.15,-.12],[0,-.12]]],[1.06,[[0,.06],[.05,.05],[.1,.02],[.12,0],[.1,-.02],[.06,-.04],[.02,-.05],[0,-.05]]]],nacelle:[[.3,.46,.3,.04],[.42,.47,.34,.1],[.62,.47,.42,.24],[.85,.46,.45,.28],[1,.44,.44,.27]],nx:1.12,ny:-.4,W:[[1.9,.05,n=>n(.47),n=>n(.8),.035],[7,-.05,n=>n(.745),n=>n(.81),.03]],HS:[[1.55,-.12,n=>n(.82),n=>n(.995),.035],[4,-.14,n=>n(.95),n=>n(1),.03]],VT:{x:1.4,y:.14,cant:.45,secs:[[0,0,n=>n(.7),n=>n(.9),.04],[2.1,0,n=>n(.82),n=>n(.905),.035]]},ex:[-1.12,1.12],ey:-.4,nr:.42,nozzle:"round",canopy:[.1,.31],cw:1,ch:.95,frame:!0,irst:!0,pyl:[.84,.64,.44,.24]}};function CM(n){let e=n.len,t={paint:[],dark:[],metal:[],glass:[],light:[],decal:[],pilot:[],sill:[],helm:[]},i=n.style,s=RM[i],r=R=>-e/2+R*e,o=e/s.L0,a=e/15,l=R=>R.map(([B,U])=>[B,U.map(([O,Z])=>[O*o,Z*o])]),c=l(s.body),h=c.map(([R,B])=>[R,B[0][1]]),u=c.map(([R,B])=>[R,B[B.length-1][1]]),d=R=>Xn(h,R,1),f=R=>Xn(u,R,1);t.paint.push($c(c,e,{rings:80,iters:2,sharp:[3]}));{let[R,B]=c[c.length-1];t.dark.push(ga([...B,...B.slice(1,-1).reverse().map(([U,O])=>[-U,O])],r(R)-.03,.99))}if(s.intake){let R=l(s.intake),B=$c(R,e,{rings:16,iters:1,mirror:!1,sharp:[0,1,2,3],bias:1});Ms(B,t.paint),Ms(ga(R[0][1],r(R[0][0])+.08,.94),t.dark),Ms(ga([[R[0][1][0][0]-.05,R[0][1][0][1]],[R[0][1][0][0],R[0][1][0][1]],[R[0][1][3][0],R[0][1][3][1]],[R[0][1][3][0]-.05,R[0][1][3][1]]],r(R[0][0])+.25,1),t.dark)}if(s.nacelle){let R=s.nx*o,B=s.ny*o,U=s.nacelle.map(([Z,V,K,ne])=>[Z,xa(R,B,V*o,K*o,ne*o)]),O=$c(U,e,{rings:44,iters:2,mirror:!1,sharp:[],bias:1});Ms(O,t.paint),Ms(ga(xa(R,B,s.nacelle[0][1]*o,s.nacelle[0][2]*o,s.nacelle[0][3]*o),r(s.nacelle[0][0])+.05,.92),t.dark)}s.irst&&t.glass.push(sn(new Qt(.13*o,14,10),.2*o,d(.1)+.03,r(.1)));let[p,M]=s.canopy,m=[[p,.02,.02],[p+.03,.17,.16],[p+.08,.3,.34],[(p+M)/2+.02,.35,.42],[M-.07,.3,.32],[M-.02,.16,.14],[M,.04,.03]].map(([R,B,U])=>[R,B*a*s.cw,U*a*s.ch,d(R)-.08*a,2]);t.glass.push(EM(m.map(([R,B,U,O])=>[R,B,U,U*.3,O,2.1,2]),e,{rings:40,seg:36,bias:1}));let g=R=>d(R)-.07*a,y=R=>Xn(m,R,1);[-1,1].forEach(R=>{let B=[];for(let U=0;U<=14;U++){let O=p+.03+(M-p-.06)*U/14;B.push(new I(R*y(O)*.97,g(O)+.02*a,r(O)))}t.sill.push(new zr(new Gs(B),24,.035*a,6))}),t.dark.push(sn(new ds(.15*a,.2*a,4,10),0,d(p+.2)+.02*a,r(p+.2),0,0,0,1,1,.45)),t.helm.push(sn(new Qt(.165*a,14,8,Math.PI*.25,Math.PI*.5,Math.PI*.3,Math.PI*.32),0,d(p+.14)+.14*a,r(p+.14),0,Math.PI,0));{let R=p+.15,B=[];for(let U=p+.02;U<=M-.02;U+=.01)B.push(d(U));t.cock={eyeY:d(R)+.13*a,eyeZ:r(R),z0:r(p+.025),z1:r(M-.025),w:Math.max(...m.map(U=>U[1]))*.9,y0:Math.min(...B)-.8*a,y1:Math.max(...B)+.2*a,k:a}}if(s.frame){let R=p+.2;t.dark.push(sn(new Wn(1,.045,6,28,Math.PI),0,d(R)-.08*a,r(R),.25,0,0,y(R)*1.02,Xn(m,R,2)*1.02,.3*a))}t.pilot.push(sn(new Qt(.16*a,12,10),0,d(p+.14)+.14*a,r(p+.14)));let v=s.W.map(([R,B,U,O,Z])=>[R*o,B*o,U(r),O(r),Z]),S=s.HS.map(([R,B,U,O,Z])=>[R*o,B*o,U(r),O(r),Z]);Ms(Jr(v,{nC:16,sub:3}),t.paint),Ms(Jr(S,{nC:12,sub:2}),t.paint);{let R=s.VT,B=hm(R.secs.map(([U,O,Z,V,K])=>[U*o,O,Z(r),V(r),K]),R.cant,0,0,{nC:14,sub:2});B.translate(R.x*o,R.y*o,0),Ms(B,t.paint)}let A=v[v.length-1];[-1,1].forEach(R=>{t.light.push(sn(new Qt(.05*a,8,6),R*(A[0]-.05),A[1]+.03,A[3]-.15));let B=[];for(let O=.04;O<=.97;O+=.93/12){let Z=um(v,O);B.push(new I(R*Z.x,Z.y+.25*Z.tr*Z.c+.004,Z.te-Z.c*.2))}t.dark.push(new zr(new Gs(B),16,.007,3));let U=um(v,.62);t.decal.push(sn(new Yt(1*a,1*a),R*U.x,U.y+.4*U.tr*U.c+.01,(U.le+U.te)/2+.1*U.c,-Math.PI/2,0,0))});let T=s.ex.map(R=>R*o),_=s.ey*o,b=s.nr*o,L=r(1);T.forEach(R=>{if(s.nozzle==="2d"){t.metal.push($c([[.955,xa(R,_,.46*o,.3*o,.08*o)],[1,xa(R,_,.42*o,.25*o,.06*o)]],e,{rings:4,iters:1,mirror:!1,bias:1})),[1,-1].forEach(O=>t.metal.push(Jr([[R-.4*o,_+O*.23*o,r(.998),r(1.045),.05],[R+.4*o,_+O*.2*o,r(.998),r(1.035),.05]],{nC:6}))),t.dark.push(ga(xa(R,_,.4*o,.22*o,.05*o),r(1)-.05,1));return}let B=new kr([[b*.98,0],[b*1.02,.2],[b*.97,.7*a],[b*.86,1.15*a],[b*.82,1.22*a],[b*.74,1.18*a],[b*.76,.3]].map(([O,Z])=>new oe(O,Z)),40),U=B.attributes.position;for(let O=0;O<U.count;O++){if(U.getY(O)<.6*a)continue;let Z=Math.atan2(U.getZ(O),U.getX(O)),V=1+.045*Math.max(0,Math.cos(Z*14));U.setX(O,U.getX(O)*V),U.setZ(O,U.getZ(O)*V)}B.computeVertexNormals(),t.metal.push(sn(B,R,_,L-.4*a,Math.PI/2)),t.dark.push(sn(new fs(b*.74,28),R,_,L+.05*a)),t.dark.push(sn(new Wn(b*.5,b*.06,6,24),R,_,L))});let C=(R,B,U,O,Z=!1)=>{let V=hm([[0,0,r(U),r(U)+.35*a,.1],[O,0,r(U)+.14*a,r(U)+.32*a,.1]],0,0,0,{nC:6});Z&&V.rotateZ(Math.PI),t.dark.push(V.translate(R,B,0))};C(0,d(.52)-.02,.52,.18*a),C(0,f(.3)+.02,.3,.18*a,!0),t.light.push(sn(new yt(.03*a,.02*a,.45*a),0,d(.62)+.004,r(.62))),[-1,1].forEach(R=>t.light.push(sn(new yt(.02*a,.02*a,.5*a),R*c[4][1][2][0]*.9,Xn(c.map(([B,U])=>[B,U[2][1]]),.27,1)+.01,r(.27),0,R*.3,0)));let D=[],z=(f(.5)+.2*a)*.5;for(let R=0;R<6;R++)D.push([(.28+.19*R)*a,z,r(.47+R%2*.05)]);for(;D.length<6;)D.push(D[D.length-1]);let W=t.cock;return delete t.cock,{P:t,ex:T,ey:_,nr:b,tailZ:L,sp:A[0]-v[0][0],rx:v[0][0],wy:v[0][1],L:e,k:a,cock:W,pylons:D}}var ad={},gm=new ps(.5,6,16,1,!0).rotateX(Math.PI/2).translate(0,0,3),xm=new ps(.3,3.4,12,1,!0).rotateX(Math.PI/2).translate(0,0,1.7),Zc=null;function _a(){if(Zc)return Zc;let n=document.createElement("canvas");n.width=n.height=64;let e=n.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,32);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.3,"rgba(255,255,255,.5)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64),Zc=new Xt(n),Zc}function dd(n,e,t){let i=n+"|"+e+"|"+(t?1:0);if(ad[i])return ad[i];let s=mi[n],r=CM(s),o={paint:new $i({map:dm(t?"red":e),bumpMap:gM(),bumpScale:1.2,roughness:.46,metalness:.32,clearcoat:.3,clearcoatRoughness:.45,envMapIntensity:.9}),dark:new it({color:"#25282d",roughness:.55,metalness:.45}),metal:new it({color:"#6f7379",roughness:.32,metalness:.9,envMapIntensity:1.2}),glass:new $i({color:t?"#4a3418":"#7d6a3e",roughness:.03,metalness:.55,envMapIntensity:2.4,clearcoat:1,clearcoatRoughness:.02,transparent:!0,opacity:.78}),light:new Wt({color:"#fff7e0"}),decal:new it({map:xM(t),transparent:!0,roughness:.5,polygonOffset:!0,polygonOffsetFactor:-2,depthWrite:!1}),pilot:new it({color:"#e6e6e0",roughness:.4})};o.sill=o.dark,o.helm=o.dark;let a={};for(let c in r.P){let h=ud(r.P[c]);h&&(h.computeBoundingSphere(),a[c]=h)}let l=r.pylons;return ad[i]={J:s,A:r,mats:o,geos:a,pylons:l}}function Pi(n="viper",e="gray",t=!1){mi[n]||(n="viper"),Ss[e]||(e="gray");let i=dd(n,e,t),{J:s,A:r}=i,o=new Ft,a=new Ft;o.add(a);for(let m in i.geos){let g=new qe(i.geos[m],i.mats[m]);g.name=m,g.castShadow=m==="paint"||m==="dark"||m==="metal",g.receiveShadow=m==="paint",a.add(g)}let l=[];for(let m=0;m<Math.ceil(s.missiles/2);m++){let g=i.pylons[m%i.pylons.length];[-1,1].forEach(y=>{let v=ya();v.position.set(y*g[0],g[1],g[2]+(m>=i.pylons.length?1.2:0)),v.castShadow=!0,a.add(v),l.push(v)})}let c=(m,g)=>new Wt({color:m,transparent:!0,opacity:g,blending:$t,depthWrite:!1}),h=t?i.fm||(i.fm=c("#ffa04a",.55)):c("#ffa04a",.6),u=t?i.cm||(i.cm=c("#a9e2ff",.8)):c("#a9e2ff",.85),d=t?i.gm||(i.gm=new Kn({map:_a(),color:"#ffb066",opacity:.7,blending:$t,depthWrite:!1})):new Kn({map:_a(),color:"#ffb066",opacity:.8,blending:$t,depthWrite:!1}),f=[],p=[];r.ex.forEach(m=>{let g=new qe(gm,h),y=new qe(xm,u),v=new Ti(d),S=r.nr/.5;g.scale.setScalar(S),y.scale.setScalar(S),g.position.set(m,r.ey,r.tailZ+.9*r.k),y.position.copy(g.position),v.position.set(m,r.ey,r.tailZ+.7*r.k),v.scale.setScalar(r.nr*4.5),a.add(g,y,v),f.push(g,y),p.push(v)});let M=new Ti(i.sm||(i.sm=new Kn({map:_a(),color:"#ffffff",blending:$t,depthWrite:!1})));return M.scale.setScalar(2.4),M.position.set(0,-.5*r.k,-r.L*.05),a.add(M),o.userData={def:s,body:a,flames:f,glows:p,msls:l,strobe:M,len:r.L,flameMat:h,coreMat:u,glowMat:d},o}var ld=null,cd=null;function PM(){if(ld)return ld;let n=[[0,-1.66],[.085,-1.66],[.11,-1.6],[.11,1.15],[.1,1.32],[.075,1.5],[.04,1.62],[0,1.68]].map(([t,i])=>new oe(t,i)),e=[new kr(n,16).rotateX(-Math.PI/2)];for(let t=0;t<4;t++){let i=t*Math.PI/2+Math.PI/4;e.push(Jr([[.1,0,1.18,1.62,.06],[.32,0,1.42,1.62,.06]],{nC:5}).rotateZ(i),Jr([[.1,0,-1,-.72,.06],[.24,0,-.9,-.76,.06]],{nC:5}).rotateZ(i))}return ld=ud(e)}function IM(){if(cd)return cd;let n=document.createElement("canvas");n.width=64,n.height=8;let e=n.getContext("2d");e.fillStyle="#ececec",e.fillRect(0,0,64,8),e.fillStyle="#d9b43a",e.fillRect(10,0,3,8),e.fillStyle="#5b5e63",e.fillRect(0,0,6,8);let t=new Xt(n);return t.colorSpace=It,cd=new it({map:t,roughness:.4,metalness:.2})}function ya(){return new qe(PM(),IM())}function _m(){Object.keys(mi).forEach(n=>dd(n,"red",!0))}var hd={};function Qs(n=!1){let e=n?"boss":"bomber";if(!hd[e]){let u=n?58:44,d=u/44,f={paint:[],dark:[],metal:[],glass:[],light:[]},p=v=>-u/2+v*u;f.paint.push(am([[0,.05,.05,0,2],[.03,1.2,1.3,.1,2],[.08,2.1,2.3,.3,2.1],[.16,2.5,2.7,.3,2.2],[.6,2.5,2.6,.3,2.2],[.85,1.8,2,.8,2.1],[1,.5,.6,1.6,2]].map(([v,S,A,T,_])=>[v,S*d,A*d,T*d,_]),u,28)),f.glass.push(am([[.03,.3,.3,.9,2],[.06,1.3,.8,1.4,2.2],[.1,1.4,.7,1.7,2.2],[.13,.4,.2,1.9,2]].map(([v,S,A,T,_])=>[v,S*d,A*d,T*d,_]),u,18));let M=(n?31:24)*d;[-1,1].forEach(v=>{let S=lm([[v*2*d,p(.33)],[v*M,p(.45)],[v*M,p(.5)],[v*2*d,p(.52)]],.5*d,.15*d);S.translate(0,2.2*d,0),f.paint.push(S),[.35,.7].forEach(T=>{let _=v*M*T,b=p(.38+T*.1);f.paint.push(sn(new jt(.85*d,.7*d,6*d,14),_,1.1*d,b,Math.PI/2)),f.dark.push(sn(new fs(.8*d,14),_,1.1*d,b-3*d-.02,0,Math.PI,0)),f.metal.push(sn(new jt(.6*d,.55*d,1*d,12,1,!0),_,1.1*d,b+3.3*d,Math.PI/2))});let A=lm([[v*.3*d,p(.88)],[v*8*d,p(.95)],[v*8*d,p(.98)],[v*.3*d,p(1)]],.25*d,.1*d);A.translate(0,7.2*d,0),f.paint.push(A),f.light.push(sn(new Qt(.25*d,6,5),v*M,2.2*d,p(.5)))}),f.paint.push(sn(_M([[0,0],[4*d,6.5*d],[6.5*d,6.5*d],[6.8*d,0]],.35*d,.12*d),0,1.4*d,p(.83))),[[0,2.9,.3],[0,-2.4,.55],[0,1.6,.98]].forEach(([v,S,A])=>{f.dark.push(sn(new Qt(.7*d,12,8,0,Math.PI*2,0,Math.PI/2),v,S*d,p(A),S<0?Math.PI:0)),f.metal.push(sn(new jt(.08*d,.08*d,2*d,6),v+.3*d,S*d+(S<0?-.4:.4)*d,p(A)-1*d,Math.PI/2))});let m={paint:new it({map:dm("red"),roughness:.55,metalness:.3}),dark:new it({color:"#25282d",roughness:.55,metalness:.45}),metal:new it({color:"#6f7379",roughness:.32,metalness:.9}),glass:new $i({color:"#3a2a12",roughness:.05,metalness:.8,transparent:!0,opacity:.85}),light:new Wt({color:"#ff3a3a"})},g={};for(let v in f){let S=ud(f[v]);S&&(g[v]=S)}let y=[];[-1,1].forEach(v=>[.35,.7].forEach(S=>y.push([v*M*S,1.1*d,p(.38+S*.1)+3.6*d]))),hd[e]={geos:g,mats:m,L:u,k:d,engines:y}}let t=hd[e],i=new Ft,s=new Ft;i.add(s);for(let u in t.geos){let d=new qe(t.geos[u],t.mats[u]);d.castShadow=u!=="light"&&u!=="glass",s.add(d)}let r=t.fm||(t.fm=new Wt({color:"#ffa04a",transparent:!0,opacity:.5,blending:$t,depthWrite:!1})),o=t.cm||(t.cm=new Wt({color:"#a9e2ff",transparent:!0,opacity:.7,blending:$t,depthWrite:!1})),a=t.gm||(t.gm=new Kn({map:_a(),color:"#ffb066",opacity:.7,blending:$t,depthWrite:!1})),l=[],c=[];t.engines.forEach(([u,d,f])=>{let p=new qe(gm,r),M=new qe(xm,o),m=new Ti(a),g=1.2*t.k;p.scale.setScalar(g),M.scale.setScalar(g),p.position.set(u,d,f),M.position.set(u,d,f),m.position.set(u,d,f-.3),m.scale.setScalar(4*t.k),s.add(p,M,m),l.push(p,M),c.push(m)});let h=new Ti(t.sm||(t.sm=new Kn({map:_a(),color:"#ff4040",blending:$t,depthWrite:!1})));return h.scale.setScalar(5),h.position.set(0,9*t.k,-t.L*.5+.9*t.L),s.add(h),i.userData={def:{len:t.L,span:24},body:s,flames:l,glows:c,msls:[],strobe:h,len:t.L,guns:[[0,2.9*t.k,-t.L/2+.3*t.L],[0,-2.4*t.k,-t.L/2+.55*t.L],[0,1.6*t.k,-t.L/2+.98*t.L]]},i}function fd(n,e,t){let i=document.createElement("canvas");i.width=n,i.height=e,t(i.getContext("2d"),n,e);let s=new Xt(i);return s.colorSpace=It,s.anisotropy=8,s}function LM(){return fd(1024,384,(n,e,t)=>{let i=n.createLinearGradient(0,0,0,t);i.addColorStop(0,"#2f3338"),i.addColorStop(1,"#202327"),n.fillStyle=i,n.fillRect(0,0,e,t);for(let o=0;o<2500;o++)n.fillStyle=`rgba(${Math.random()<.5?"255,255,255":"0,0,0"},.035)`,n.fillRect(Math.random()*e,Math.random()*t,2,2);[[e*.22],[e*.78]].forEach(([o])=>{n.fillStyle="#16181b",n.fillRect(o-170,40,340,270),n.strokeStyle="#4a4f56",n.lineWidth=3,n.strokeRect(o-170,40,340,270),n.fillStyle="#3a3e44";for(let a=0;a<5;a++)n.fillRect(o-130+a*58,20,34,14),n.fillRect(o-130+a*58,316,34,14),n.fillRect(o-192,70+a*48,14,30),n.fillRect(o+178,70+a*48,14,30);n.fillStyle="#aab",n.font="10px monospace",["RDR","TGP","SMS","FCR","HSD"].forEach((a,l)=>n.fillText(a,o-130+l*58+4,15))});let s=e/2;[[s-62,92],[s+62,92],[s-62,214],[s+62,214]].forEach(([o,a],l)=>{n.fillStyle="#0d0e10",n.beginPath(),n.arc(o,a,48,0,7),n.fill(),n.strokeStyle="#5a5f66",n.lineWidth=4,n.stroke(),n.strokeStyle="#d8d8d0",n.lineWidth=2;for(let c=0;c<24;c++){let h=c%3?40:34,u=c/24*Math.PI*2;n.beginPath(),n.moveTo(o+Math.cos(u)*h,a+Math.sin(u)*h),n.lineTo(o+Math.cos(u)*44,a+Math.sin(u)*44),n.stroke()}l===0?(n.fillStyle="#3d6fb0",n.beginPath(),n.arc(o,a,30,Math.PI,0),n.fill(),n.fillStyle="#7a5a36",n.beginPath(),n.arc(o,a,30,0,Math.PI),n.fill(),n.strokeStyle="#ffcc33",n.beginPath(),n.moveTo(o-20,a),n.lineTo(o+20,a),n.stroke()):(n.strokeStyle="#ff8a3d",n.lineWidth=3,n.beginPath(),n.moveTo(o,a),n.lineTo(o+Math.cos(l*1.7)*32,a+Math.sin(l*1.7)*32),n.stroke())}),["MASTER CAUTION","FUEL","HYD","ENG","OXY","GEAR","TF FAIL","ECM"].forEach((o,a)=>{let l=s-105+a%4*53,c=300+Math.floor(a/4)*30;n.fillStyle=a===0?"#5a3a10":"#1d2a1d",n.fillRect(l,c,49,24),n.fillStyle=a===0?"#ffb347":"#6fae6f",n.font="bold 8px monospace",n.fillText(o.slice(0,8),l+3,c+15)}),n.fillStyle="#c9c9c0",n.font="bold 11px monospace",n.fillText("ARM",s-150,360),n.fillText("MASTER",s+110,360);for(let o=0;o<6;o++)n.fillStyle="#111",n.beginPath(),n.arc(s-160+o*64,372,6,0,7),n.fill()})}function DM(){return fd(256,512,(n,e,t)=>{n.fillStyle="#2a2d31",n.fillRect(0,0,e,t);for(let i=0;i<7;i++){n.strokeStyle="#41464d",n.lineWidth=2,n.strokeRect(10,14+i*70,e-20,60),n.fillStyle="#d8d8d0",n.font="bold 10px monospace",n.fillText(["FUEL","ENG","LIGHTS","RADIO","IFF","ECS","ANTI-ICE"][i],18,30+i*70);for(let s=0;s<4;s++)n.fillStyle="#121315",n.beginPath(),n.arc(40+s*52,50+i*70,9,0,7),n.fill(),n.fillStyle="#9aa0a8",n.fillRect(38+s*52,36+i*70,4,12)}})}function ym(n,e){let t=fm(n,e),i=new Ft,s=new Ft;i.add(s),s.position.set(0,-t.eyeY,-t.eyeZ);let r=Pi(n,e);s.add(r);let o={uC:{value:new Dt(t.w,t.z0,t.z1,0)},uY:{value:new oe(t.y0,t.y1)}};r.traverse(U=>{if(U.isMesh){if(U.castShadow=!1,U.name==="pilot"||U.name==="helm"||U.name==="sill")U.visible=!1;else if(U.name==="glass")U.material=new Wt({color:"#d8e6f0",transparent:!0,opacity:.05,side:In,depthWrite:!1}),U.renderOrder=5;else if(U.name==="paint"||U.name==="decal"){let O=U.material.clone();O.onBeforeCompile=Z=>{Object.assign(Z.uniforms,o),Z.vertexShader=Z.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vLP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vLP = position;`),Z.fragmentShader=Z.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLP; uniform vec4 uC; uniform vec2 uY;`).replace("void main() {",`void main() {
if (abs(vLP.x) < uC.x && vLP.z > uC.y && vLP.z < uC.z && vLP.y > uY.x && vLP.y < uY.y) discard;`)},O.customProgramCacheKey=()=>"fpcut-"+U.name,U.material=O}}});let a=(U,O,Z)=>new I(U,t.eyeY+O,t.eyeZ+Z),l=t.w,c=new it({color:"#1b1d20",roughness:.85,metalness:.2}),h=new it({color:"#33373c",roughness:.5,metalness:.6}),u=new it({color:"#141517",roughness:1,map:fd(128,128,(U,O)=>{U.fillStyle="#26282b",U.fillRect(0,0,O,O);for(let Z=0;Z<1600;Z++)U.fillStyle=`rgba(0,0,0,${Math.random()*.25})`,U.fillRect(Math.random()*O,Math.random()*O,1,1)})}),d=(U,O,Z,V=0,K=0,ne=0)=>{let Ae=new qe(U,O);return Ae.position.copy(Z),Ae.rotation.set(V,K,ne),s.add(Ae),Ae},f=new it({color:"#202327",roughness:.9,side:In}),p=t.z1-t.z0,M=Math.min(t.y1,t.eyeY-.26),m=M-t.y0;[-1,1].forEach(U=>d(new Yt(p,m),f,new I(U*l,(t.y0+M)/2,(t.z0+t.z1)/2),0,Math.PI/2)),d(new Yt(l*2,p),f,new I(0,t.y0,(t.z0+t.z1)/2),-Math.PI/2);let g=l*1.92,y=g*.375,v=d(new Yt(g,y),new it({map:LM(),roughness:.8,emissive:"#ffffff",emissiveMap:null,emissiveIntensity:0}),a(0,-.34,-.6),-.3),S=U=>{let O=document.createElement("canvas");O.width=128,O.height=96;let Z=new Xt(O);Z.colorSpace=It;let V=new qe(new Yt(g*.29,g*.22),new Wt({map:Z,toneMapped:!1}));return V.position.set(U*g,y*.04,.004),v.add(V),{c:O,g:O.getContext("2d"),t:Z}},A=[S(-.28),S(.28)];d(new yt(g*.9,.02,.16),u,a(0,-.232,-.64)),d(new jt(.011,.011,g*.9,12),u,a(0,-.23,-.56),0,0,Math.PI/2).scale.set(1,1,.6);let T=new $i({color:"#b8ffd8",transparent:!0,opacity:.1,roughness:0,metalness:.2,depthWrite:!1});d(new Yt(.16,.13),T,a(0,-.13,-.62),-.25).renderOrder=4,d(new Yt(.16,.12),T,a(0,-.12,-.65),-.2).renderOrder=4,[-1,1].forEach(U=>d(new yt(.007,.13,.007),h,a(U*.082,-.14,-.63),-.22)),d(new yt(.18,.025,.06),h,a(0,-.205,-.62));let _=new it({map:DM(),roughness:.8});[-1,1].forEach(U=>{d(new yt(.13,.07,.6),[c,c,_,c,c,c],a(U*(l-.07),-.62,-.05))});let b=new Ft;b.position.copy(a(-(l-.08),-.56,-.14)),b.rotation.x=-.35,s.add(b),[[new yt(.025,.14,.025),h,0,.07,0],[new yt(.06,.05,.09),c,0,.155,-.01],[new Qt(.009,8,6),new Wt({color:"#c33"}),.02,.18,-.04]].forEach(([U,O,Z,V,K])=>{let ne=new qe(U,O);ne.position.set(Z,V,K),b.add(ne)});let L=new Ft;L.position.copy(a(0,-.95,-.42)),s.add(L);let C=new qe(new ps(.06,.08,12),u);C.position.y=.04,L.add(C);let D=new qe(new jt(.013,.016,.3,10),h);D.position.y=.19,L.add(D);let z=new qe(new ds(.024,.09,4,10),c);z.position.set(0,.38,.01),z.rotation.x=.15,L.add(z);let W=new qe(new yt(.012,.02,.014),new Wt({color:"#c22"}));W.position.set(0,.42,-.024),L.add(W);let R=d(new Wn(.045,.008,6,16,Math.PI),new it({color:"#e0b020",roughness:.5}),a(0,-.74,-.24),-.2);R.rotation.z=0;let B=new it({color:"#4a5240",roughness:.95});return[-1,1].forEach(U=>{d(new ds(.065,.32,4,12),B,a(U*.12,-.75,-.3),Math.PI/2-.45).scale.set(1,1,.9)}),i.userData={mfds:A,stick:L,msls:r.userData.msls,eyeY:t.eyeY,eyeZ:t.eyeZ},i}var Jc=class extends zs{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new yt;e.deleteAttribute("uv");let t=new it({side:en}),i=new it,s=new qs(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new qe(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new Xi(e,i,6),a=new kt;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new qe(e,Kr(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new qe(e,Kr(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new qe(e,Kr(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new qe(e,Kr(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new qe(e,Kr(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new qe(e,Kr(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Kr(n){return new Jo({color:0,emissive:16777215,emissiveIntensity:n})}var er=14e3,gi=340,Kc=er/2,Qn=4600,pd=55;function jc(n,e){let t=n*374761393+e*668265263;return t=(t^t>>>13)*1274126177,((t^t>>>16)>>>0)/4294967295}function NM(n,e){let t=Math.floor(n),i=Math.floor(e),s=n-t,r=e-i,o=s*s*(3-2*s),a=r*r*(3-2*r),l=jc(t,i),c=jc(t+1,i),h=jc(t,i+1),u=jc(t+1,i+1);return l+(c-l)*o+(h-l)*a+(l-c-h+u)*o*a}function Qc(n,e,t=4){let i=0,s=.5,r=1,o=0;for(let a=0;a<t;a++)i+=NM(n*r,e*r)*s,o+=s,s*=.5,r*=2.03;return i/o}var tr=(n,e,t)=>{let i=Math.min(1,Math.max(0,(t-n)/(e-n)));return i*i*(3-2*i)};function UM(n,e){let t=Qc(n*.0011+3,e*.0011-7,4),i=Math.hypot(n,e),s=t*110+Math.sin(n*.0042+t*6)*Math.cos(e*.0017)*14,r=Qc(n*42e-5+40,e*42e-5+11,3);s+=tr(.6,.625,r)*230+tr(.68,.7,r)*150+tr(.75,.765,r)*110,s+=tr(4300,6400,i)*(700+Qc(n*9e-4,e*9e-4,3)*900);let o=Math.max(0,Math.abs(n)-1450),a=Math.hypot(o,e),l=tr(560,280,a);return s*(1-l)+pd*l}var eh=class{constructor(){let e=gi+1;this.h=new Float32Array(e*e);for(let t=0;t<e;t++)for(let i=0;i<e;i++)this.h[t*e+i]=UM(-Kc+i*er/gi,-Kc+t*er/gi)}height(e,t){let i=gi+1,s=(e+Kc)/er*gi,r=(t+Kc)/er*gi;if(s<0||r<0||s>=gi||r>=gi)return 800;let o=Math.floor(s),a=Math.floor(r),l=s-o,c=r-a,h=this.h,u=h[a*i+o],d=h[a*i+o+1],f=h[(a+1)*i+o],p=h[(a+1)*i+o+1];return l+c<1?u+(d-u)*l+(f-u)*c:p+(f-p)*(1-l)+(d-p)*(1-c)}mesh(e){let t=new Yt(er,er,gi,gi);t.rotateX(-Math.PI/2);let i=t.attributes.position,s=gi+1;for(let A=0;A<i.count;A++){let T=A%s,_=Math.floor(A/s);i.setY(A,this.h[_*s+T])}t.computeVertexNormals();let r=this.h,o=A=>{let T=A%s,_=Math.floor(A/s),b=0,L=0;for(let[C,D]of[[-4,0],[4,0],[0,-4],[0,4],[-3,-3],[3,3],[-3,3],[3,-3]]){let z=T+C,W=_+D;z<0||W<0||z>=s||W>=s||(b+=r[W*s+z],L++)}return Math.min(1.1,Math.max(.62,1-(b/L-r[A])/110))},a=t.attributes.normal,l=new Float32Array(i.count*3),c=new Le,h=new Le("#e3b97f"),u=new Le("#d39c62"),d=new Le("#a4583a"),f=new Le("#7a3f2c"),p=new Le("#c98a58"),M=new Le("#b7896b");for(let A=0;A<i.count;A++){let T=i.getX(A),_=i.getY(A),b=i.getZ(A),L=a.getY(A),C=Qc(T*.004,b*.004,2);c.copy(h).lerp(u,C*.9);let D=tr(.93,.72,L);c.lerp(_>120?d:f,D),_>180&&L>.95&&c.lerp(p,.55),_>500&&c.lerp(M,tr(500,900,_)*.6);let z=Math.sin(_*.12)*.5+.5;D>.4&&c.multiplyScalar(.88+z*.2),c.multiplyScalar(o(A)),l[A*3]=c.r,l[A*3+1]=c.g,l[A*3+2]=c.b}t.setAttribute("color",new Bt(l,3));let m=document.createElement("canvas");m.width=m.height=256;let g=m.getContext("2d");g.fillStyle="#808080",g.fillRect(0,0,256,256);for(let A=0;A<9e3;A++){let T=Math.random();g.fillStyle=`rgba(${T<.5?255:40},${T<.5?240:30},${T<.5?220:20},${.05+Math.random()*.08})`,g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}for(let A=0;A<40;A++){g.strokeStyle="rgba(90,60,30,.08)",g.lineWidth=2,g.beginPath();let T=Math.random()*256;g.moveTo(0,T);for(let _=0;_<=256;_+=16)g.lineTo(_,T+Math.sin(_*.05+A)*4);g.stroke()}let y=new Xt(m);y.wrapS=y.wrapT=hi,y.repeat.set(420,420),y.anisotropy=e.capabilities.getMaxAnisotropy(),y.colorSpace=It;let v=new it({vertexColors:!0,map:y,roughness:.95,metalness:0}),S=new qe(t,v);return S.receiveShadow=!0,S}rocks(){let e=new ko(1,0),t=new it({color:"#8d5a3e",roughness:1,flatShading:!0}),i=700,s=new Xi(e,t,i),r=new kt;for(let o=0;o<i;o++){let a=Math.sqrt(Math.random())*4200,l=Math.random()*7,c=Math.cos(l)*a,h=Math.sin(l)*a,u=4+Math.random()**3*30;r.position.set(c,this.height(c,h)+u*.2,h),r.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3),r.scale.set(u,u*(.5+Math.random()*.5),u),r.updateMatrix(),s.setMatrixAt(o,r.matrix)}return s.castShadow=!1,s.receiveShadow=!0,s}};function vm(n){let e=new gn({side:en,depthWrite:!1,fog:!1,uniforms:{sun:{value:n.clone().normalize()},hor:{value:new I(.93,.82,.66)},mid:{value:new I(.62,.74,.86)},top:{value:new I(.2,.42,.74)},sc:{value:new I(1,.85,.6)},stars:{value:0}},vertexShader:"varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform vec3 sun, hor, mid, top, sc; uniform float stars; varying vec3 vP; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      void main(){ float y=vP.y;
        vec3 c=mix(hor,mid,smoothstep(-.02,.18,y)); c=mix(c,top,smoothstep(.15,.85,y)); if(y<0.) c=mix(hor,hor*.88,smoothstep(0.,-.2,y));
        float s=max(dot(vP,sun),0.); if(stars>0.&&y>0.){ vec3 q=floor(vP*430.); float st=h(q); c+=vec3(.9,.95,1.)*step(.9982,st)*stars*smoothstep(0.,.3,y)*(.4+.6*h(q+1.)); } c+=sc*(pow(s,900.)*4.+pow(s,24.)*.35+pow(s,4.)*.08);
        gl_FragColor=vec4(c,1.); }`}),t=new qe(new Qt(2e4,32,16),e);return t.renderOrder=-2,t}function Mm(){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d");for(let h=0;h<30;h++){let u=28+Math.random()*72,d=40+Math.random()*46,f=12+Math.random()*24,p=e.createRadialGradient(u,d-f*.3,0,u,d,f);p.addColorStop(0,"rgba(255,255,255,.6)"),p.addColorStop(.6,"rgba(244,240,232,.35)"),p.addColorStop(1,"rgba(230,224,214,0)"),e.fillStyle=p,e.fillRect(0,0,128,128)}let t=new Xt(n),i=170,s=new Float32Array(i*3),r=new Float32Array(i),o=new Float32Array(i);for(let h=0,u=0;h<34;h++){let d=600+Math.random()*5600,f=Math.random()*7,p=Math.cos(f)*d,M=Math.sin(f)*d,m=2700+Math.random()*1500,g=450+Math.random()*650;for(let y=0;y<5&&u<i;y++,u++)s.set([p+(Math.random()-.5)*g*1.4,m+(Math.random()-.5)*g*.18,M+(Math.random()-.5)*g*.8],u*3),r[u]=g*(.6+Math.random()*.6),o[u]=.45+Math.random()*.35}let a=new Tt;a.setAttribute("position",new Bt(s,3)),a.setAttribute("size",new Bt(r,1)),a.setAttribute("alpha",new Bt(o,1));let l=new gn({transparent:!0,depthWrite:!1,uniforms:{map:{value:t},scale:{value:800},fogColor:{value:new Le("#dcc8a6")},tint:{value:new I(1,1,1)}},vertexShader:"attribute float size; attribute float alpha; varying float vA; varying float vD; uniform float scale; void main(){ vA=alpha; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_PointSize=min(900.,size*scale/max(1.,-mv.z)); gl_Position=projectionMatrix*mv; }",fragmentShader:"uniform sampler2D map; uniform vec3 fogColor; uniform vec3 tint; varying float vA; varying float vD; void main(){ vec4 t=texture2D(map,gl_PointCoord); float f=smoothstep(3000.,14000.,vD); float near=smoothstep(60.,420.,vD); gl_FragColor=vec4(mix(vec3(1.,.985,.96)*tint,fogColor,f*.7),t.a*vA*near); }"}),c=new Hs(a,l);return c.frustumCulled=!1,c.renderOrder=1,c}var Sm=new lt,FM=new At,OM=new mn,BM=new I,kM=new I,rn=(n,e=0,t=0,i=0,s=0,r=0,o=0,a=[1,1,1])=>{Sm.compose(BM.set(e,t,i),FM.setFromEuler(OM.set(s,r,o)),kM.set(...a));let l=n.clone().applyMatrix4(Sm);return l.index?l.toNonIndexed():l},th=n=>(n.forEach(e=>{for(let t of Object.keys(e.attributes))["position","normal","uv"].includes(t)||e.deleteAttribute(t);e.clearGroups()}),Yc(n,!1));function bm(n,e,t,i){let s=document.createElement("canvas");s.width=n,s.height=e,t(s.getContext("2d"),n,e);let r=new Xt(s);return r.colorSpace=It,r.anisotropy=8,i&&(r.wrapS=r.wrapT=hi,r.repeat.set(...i)),r}function Em(){let n=new Ft,e=pd+.3,t=bm(2048,64,(m,g,y)=>{m.fillStyle="#3a3c40",m.fillRect(0,0,g,y);for(let v=0;v<4e3;v++)m.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()<.5?255:0},.05)`,m.fillRect(Math.random()*g,Math.random()*y,2,1);m.fillStyle="#e8e8e2";for(let v=120;v<g-120;v+=46)m.fillRect(v,y/2-1,26,2);[[10,1],[g-50,-1]].forEach(([v])=>{for(let S=0;S<8;S++)m.fillRect(v,6+S*7,40,4)}),m.fillRect(0,3,g,1.5),m.fillRect(0,y-4.5,g,1.5),m.fillStyle="rgba(20,20,20,.45)";for(let v=0;v<30;v++)m.fillRect(150+Math.random()*300,y/2-8+Math.random()*16,60,2)}),i=new qe(new Yt(2900,60).rotateX(-Math.PI/2),new it({map:t,roughness:.9}));i.position.set(0,e,0),i.receiveShadow=!0,n.add(i);let s=new it({color:"#7f7a70",roughness:.95}),r=new qe(new Yt(700,160).rotateX(-Math.PI/2),s);r.position.set(-200,e-.05,170),r.receiveShadow=!0,n.add(r);let o=new qe(new Yt(26,90).rotateX(-Math.PI/2),s);o.position.set(-200,e-.04,70),n.add(o);let a=[],l=[],c=[],h=[],u=[];for(let m=0;m<4;m++){let g=new jt(22,22,50,20,1,!1,0,Math.PI);a.push(rn(g,-460+m*90,e,210,0,Math.PI/2,Math.PI/2)),l.push(rn(new Yt(34,18),-460+m*90,e+9,184.8,0,Math.PI,0))}a.push(rn(new yt(14,30,14),160,e+15,210)),h.push(rn(new yt(20,7,20),160,e+33,210)),l.push(rn(new yt(22,1.2,22),160,e+37,210));for(let m=0;m<5;m++)u.push(rn(new jt(9,9,12,18),300+m%3*24,e+6,190+Math.floor(m/3)*24));for(let m=0;m<40;m++)h.push(rn(new Qt(.9,6,4),-1440+m*74,e+.5,m%2?34:-34));a.push(rn(new yt(60,10,26),40,e+5,230)),l.push(rn(new yt(62,1,28),40,e+10.5,230));let d={paint:new it({color:"#b9ad97",roughness:.8}),dark:new it({color:"#2d3036",roughness:.7}),metal:new it({color:"#8c9097",roughness:.35,metalness:.8}),glow:new it({color:"#8fd0ff",emissive:"#4aa8ff",emissiveIntensity:.6,roughness:.2,metalness:.5}),white:new it({color:"#e7e4dc",roughness:.5,metalness:.2})};for(let[m,g]of Object.entries({paint:a,dark:l,metal:c,glow:h,white:u}))if(g.length){let y=new qe(th(g),d[m]);y.castShadow=y.receiveShadow=!0,n.add(y)}let f=new Ft;f.position.set(160,e+38,210);let p=new qe(new yt(14,4,.8),d.metal);p.position.y=3,f.add(p),n.add(f);let M=new qe(new fs(30,40).rotateX(-Math.PI/2),new it({map:bm(256,256,m=>{m.fillStyle="#b8f36b",m.beginPath(),m.arc(128,128,120,0,7),m.fill(),m.fillStyle="#2b2e33",m.font="900 130px Arial",m.textAlign="center",m.textBaseline="middle",m.fillText("J",128,136)}),transparent:!0,roughness:.8}));return M.position.set(-200,e,170),n.add(M),n.userData={radar:f,center:new I(0,e,0),hits:[[-460,210],[-280,210],[160,210],[320,200],[40,230],[-200,170],[500,0],[-700,0]]},n}var md={};function zM(n){if(md[n])return md[n];let e=[],t=[],i=[];if(n==="sam"){e.push(rn(new yt(5,2,11),0,2.2,0)),e.push(rn(new yt(4.6,2.6,3),0,3.6,-4)),t.push(rn(new yt(4.7,1.2,2.6),0,4.3,-5.4));for(let r=0;r<6;r++)t.push(rn(new jt(.75,.75,2.2,10),(r%2-.5)*2.4,1.2,(Math.floor(r/2)-1)*3.4,0,0,Math.PI/2));for(let r=0;r<4;r++)i.push(rn(new jt(.5,.5,7,10),(r%2-.5)*1.2,5.4+Math.floor(r/2)*1.1,1.5,-.75));i.push(rn(new yt(3.4,2.2,.3),0,6.5,-1.5,.3))}else e.push(rn(new Wn(5,1.4,6,18),0,.8,0,Math.PI/2)),e.push(rn(new jt(2.2,2.6,2,14),0,1.6,0)),t.push(rn(new yt(3,1.8,3),0,3.2,0)),[-1,1].forEach(r=>i.push(rn(new jt(.18,.18,6,8),r*.7,4.2,-3,-1.1)));let s=[new it({color:"#8a7a5a",roughness:.85}),new it({color:"#3a3b36",roughness:.7}),new it({color:"#5d6066",roughness:.4,metalness:.7})];return md[n]=[th(e),th(t),th(i)].map((r,o)=>[r,s[o]])}function va(n){let e=new Ft;return zM(n).forEach(([t,i])=>{let s=new qe(t,i);s.castShadow=!0,e.add(s)}),e.userData={flames:[],glows:[],msls:[],body:e,strobe:{visible:!1}},e}var nh=null;function HM(){if(nh)return nh;let n=document.createElement("canvas");n.width=n.height=64;let e=n.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,32);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.4,"rgba(255,255,255,.55)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64),nh=new Xt(n),nh}var jr=class{constructor(e,t){this.max=e,this.n=0,this.i=0,this.density=1,this.hi=0,this.pos=new Float32Array(e*3),this.vel=new Float32Array(e*3),this.col=new Float32Array(e*3),this.size=new Float32Array(e),this.alpha=new Float32Array(e),this.life=new Float32Array(e),this.maxL=new Float32Array(e),this.grow=new Float32Array(e),this.s0=new Float32Array(e),this.a0=new Float32Array(e),this.drag=new Float32Array(e),this.rise=new Float32Array(e),this.fade=new Float32Array(e);let i=new Tt;i.setAttribute("position",new Bt(this.pos,3).setUsage(Ks)),i.setAttribute("color",new Bt(this.col,3).setUsage(Ks)),i.setAttribute("size",new Bt(this.size,1).setUsage(Ks)),i.setAttribute("alpha",new Bt(this.alpha,1).setUsage(Ks));let s=new gn({transparent:!0,depthWrite:!1,blending:t?$t:_s,uniforms:{map:{value:HM()},scale:{value:800},fogColor:{value:new Le},fogNear:{value:1},fogFar:{value:1}},vertexShader:`attribute float size; attribute float alpha; attribute vec3 color; varying float vA; varying vec3 vC; varying float vD; uniform float scale;
        void main(){ vA=alpha; vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_PointSize=min(520., size*scale/max(1.,-mv.z)); gl_Position=projectionMatrix*mv; }`,fragmentShader:`uniform sampler2D map; uniform vec3 fogColor; uniform float fogNear, fogFar; varying float vA; varying vec3 vC; varying float vD;
        void main(){ if(vA<.004) discard; vec4 t=texture2D(map,gl_PointCoord); float f=smoothstep(fogNear,fogFar,vD); vec3 c=mix(vC,fogColor,${t?"0.":"f"}); gl_FragColor=vec4(c,t.a*vA*${t?"(1.-f)":"1."}); }`});this.points=new Hs(i,s),this.points.frustumCulled=!1,this.g=i,this.mat=s}emit(e,t,i,s={}){if(this.density<1&&!s.must&&Math.random()>this.density)return;let r=this.i;r+1>this.hi&&(this.hi=r+1),this.i=(this.i+1)%this.max,this.n<this.max&&this.n++,this.pos[r*3]=e,this.pos[r*3+1]=t,this.pos[r*3+2]=i;let o=s.spread||0;this.vel[r*3]=(s.vx||0)+(Math.random()-.5)*o,this.vel[r*3+1]=(s.vy||0)+(Math.random()-.5)*o,this.vel[r*3+2]=(s.vz||0)+(Math.random()-.5)*o;let a=s.color||[1,1,1];this.col[r*3]=a[0],this.col[r*3+1]=a[1],this.col[r*3+2]=a[2],this.size[r]=this.s0[r]=s.size||4,this.grow[r]=s.grow??1.5,this.a0[r]=s.alpha??.6,this.alpha[r]=this.a0[r],this.life[r]=this.maxL[r]=s.life||2,this.drag[r]=s.drag??.5,this.rise[r]=s.rise??0,this.fade[r]=s.fadeIn?1:0}update(e,t,i){let s=0;for(let a=0;a<this.hi;a++){if(this.life[a]<=0){this.alpha[a]=0;continue}s++,this.life[a]-=e;let l=1-this.life[a]/this.maxL[a],c=Math.exp(-this.drag[a]*e);this.vel[a*3]*=c,this.vel[a*3+1]=this.vel[a*3+1]*c+this.rise[a]*e,this.vel[a*3+2]*=c,this.pos[a*3]+=this.vel[a*3]*e,this.pos[a*3+1]+=this.vel[a*3+1]*e,this.pos[a*3+2]+=this.vel[a*3+2]*e,this.size[a]=this.s0[a]*Math.max(.05,1+this.grow[a]*(this.maxL[a]-this.life[a])),this.alpha[a]=this.a0[a]*(1-l)*(this.fade[a]?Math.min(1,l*8):1)}let r=this.g.attributes,o=this.hi;this.g.setDrawRange(0,o);for(let a of[r.position,r.size,r.alpha,r.color])a.clearUpdateRanges(),a.addUpdateRange(0,o*a.itemSize),a.needsUpdate=!0;s||(this.hi=0,this.i=0),t&&(this.mat.uniforms.fogColor.value.copy(t.color),this.mat.uniforms.fogNear.value=t.near,this.mat.uniforms.fogFar.value=t.far),this.mat.uniforms.scale.value=i*.5}clear(){this.life.fill(0),this.alpha.fill(0)}},ih=class{constructor(e=400){this.max=e;let t=new yt(.35,.35,9);this.mesh=new Xi(t,new Wt({color:"#ffd27a",transparent:!0,opacity:.95,blending:$t,depthWrite:!1}),e),this.mesh.instanceMatrix.setUsage(Ks),this.mesh.frustumCulled=!1,this.list=[],this.o=new kt,this.mesh.setColorAt(0,new Le("#fff")),this.mesh.count=0}add(e,t,i,s,r){this.list.length>=this.max&&this.list.shift(),this.list.push({p:e.clone(),v:t.clone(),life:1.6,owner:i,dmg:s,color:r})}draw(){let e=this.o,t=0;for(let i of this.list)e.position.copy(i.p),e.lookAt(i.p.x+i.v.x,i.p.y+i.v.y,i.p.z+i.v.z),e.updateMatrix(),this.mesh.setMatrixAt(t,e.matrix),this.mesh.setColorAt(t,i.color),t++;this.mesh.count=t,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0)}},Be=(()=>{let n,e,t,i,s=!0,r;try{s=localStorage.getItem("jkstrike-sound")!=="0"}catch{}function o(){if(n){n.state==="suspended"&&n.resume();return}let u=window.AudioContext||window.webkitAudioContext;if(!u)return;n=new u,e=n.createGain(),e.gain.value=s?.6:0;let d=n.createDynamicsCompressor();e.connect(d),d.connect(n.destination),r=n.createBuffer(1,n.sampleRate*2,n.sampleRate);let f=r.getChannelData(0);for(let S=0;S<f.length;S++)f[S]=Math.random()*2-1;let p=(S,A,T)=>{let _=n.createBufferSource();_.buffer=r,_.loop=!0;let b=n.createBiquadFilter();b.type=S,b.frequency.value=A,b.Q.value=T;let L=n.createGain();return L.gain.value=0,_.connect(b),b.connect(L),L.connect(e),_.start(),{g:L,b}};t=p("lowpass",400,.8),i=p("bandpass",900,.5);let M=n.createOscillator();M.type="sawtooth",M.frequency.value=55;let m=n.createGain();m.gain.value=0;let g=n.createBiquadFilter();g.type="lowpass",g.frequency.value=220,M.connect(g),g.connect(m),m.connect(e),M.start(),t.o=M,t.og=m;let y=n.createOscillator();y.type="sine",y.frequency.value=1200;let v=n.createGain();v.gain.value=0,y.connect(v),v.connect(e),y.start(),t.whine=y,t.wg=v}let a=()=>n.currentTime;function l(u,d,f,p){if(!t)return;let M=p?.55:1;t.g.gain.setTargetAtTime((.12+u*.2+(d?.25:0))*M,a(),.1),t.b.frequency.setTargetAtTime(250+u*600+(d?900:0),a(),.15),t.og.gain.setTargetAtTime((.05+u*.05)*M,a(),.1),t.o.frequency.setTargetAtTime(45+u*40,a(),.2),t.wg.gain.setTargetAtTime(.012+u*.02,a(),.2),t.whine.frequency.setTargetAtTime(900+u*900,a(),.3),i.g.gain.setTargetAtTime(Math.min(.25,f*f*1e-6)*(p?.5:1),a(),.2),i.b.frequency.setTargetAtTime(600+f*2,a(),.2)}function c(u,d,f,p,M="bandpass"){if(!n||!s)return;let m=n.createBufferSource();m.buffer=r;let g=n.createBiquadFilter();g.type=M,g.frequency.value=u,g.Q.value=d;let y=n.createGain();y.gain.setValueAtTime(p,a()),y.gain.exponentialRampToValueAtTime(.001,a()+f),m.connect(g),g.connect(y),y.connect(e),m.start(),m.stop(a()+f+.05)}function h(u,d,f="sine",p=.15,M){if(!n||!s)return;let m=n.createOscillator(),g=n.createGain();m.type=f,m.frequency.setValueAtTime(u,a()),M&&m.frequency.exponentialRampToValueAtTime(M,a()+d),g.gain.setValueAtTime(p,a()),g.gain.exponentialRampToValueAtTime(.001,a()+d),m.connect(g),g.connect(e),m.start(),m.stop(a()+d+.05)}return{init:o,engine:l,get on(){return s},toggle(){s=!s;try{localStorage.setItem("jkstrike-sound",s?"1":"0")}catch{}return e&&e.gain.setTargetAtTime(s?.6:0,a(),.05),s},silence(){t&&(t.g.gain.setTargetAtTime(0,a(),.05),t.og.gain.setTargetAtTime(0,a(),.05),t.wg.gain.setTargetAtTime(0,a(),.05),i.g.gain.setTargetAtTime(0,a(),.05))},gun(){c(1400,.7,.07,.22),c(180,1,.06,.25,"lowpass")},hit(){h(2200,.05,"square",.06)},launch(){c(700,.4,1.1,.45),h(180,.9,"sawtooth",.08,60)},boom(u=0){let d=Math.max(.08,1-u/3e3);c(120,.6,1.6,d),c(700,.5,.5,d*.5),h(55,1.2,"sine",d*.6,30)},flare(){c(2400,1.5,.25,.18),h(1600,.2,"square",.04,900)},lockTick(){h(1e3,.05,"square",.05)},locked(u){u&&h(1500,.12,"square",.06)},warn(){h(880,.12,"square",.1),setTimeout(()=>h(660,.12,"square",.1),140)},pullup(){h(520,.2,"triangle",.1)},win(){[523,659,784,1046].forEach((u,d)=>setTimeout(()=>h(u,.3,"triangle",.15),d*120))},click(){h(1200,.04,"square",.04)},damage(){c(400,.8,.25,.4),h(120,.2,"square",.1,60)}}})();var GM="https://nvfxdzxdlizznrknmunl.supabase.co",VM="sb_publishable_exrSq3la18u98vwYxoddFQ_YDQoYBnC",WM=[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]},{urls:"stun:stun.cloudflare.com:3478"}],Tm=8,yd=()=>String(1e3+Math.floor(Math.random()*9e3)),gd=class{constructor(){this.h={}}on(e,t){(this.h[e]=this.h[e]||[]).push(t)}emit(e,...t){(this.h[e]||[]).forEach(i=>{try{i(...t)}catch(s){console.error(s)}})}},xd=class{constructor(){if(!window.supabase||!window.supabase.createClient)throw new Error("Could not load the multiplayer library. Check your connection and reload.");this.sb=window.supabase.createClient(GM,VM,{auth:{persistSession:!1,autoRefreshToken:!1},realtime:{params:{eventsPerSecond:20}}})}async open(e,t,i,s){let r=this.sb.channel("jkstrike-"+e,{config:{broadcast:{self:!1,ack:!1},presence:{key:t}}});this.ch=r;let o,a=new Promise(c=>o=c);r.on("broadcast",{event:"m"},({payload:c})=>c&&i(c)),r.on("presence",{event:"sync"},()=>{let c=r.presenceState(),h=[];for(let u in c){let d=c[u]&&c[u][0];d&&d.id&&h.push(d)}s(h),o()});let l=await new Promise(c=>{let h=setTimeout(()=>c("TIMED_OUT"),9e3);r.subscribe(u=>{["SUBSCRIBED","CHANNEL_ERROR","TIMED_OUT","CLOSED"].includes(u)&&(clearTimeout(h),c(u))})});return l!=="SUBSCRIBED"?(await this.close(),l):(await Promise.race([a,new Promise(c=>setTimeout(c,2500))]),"ok")}track(e){return this.ch?this.ch.track(e).catch(()=>{}):null}send(e){this.ch&&this.ch.send({type:"broadcast",event:"m",payload:e}).catch(()=>{})}async close(){let e=this.ch;if(this.ch=null,e){try{await e.untrack()}catch{}try{await this.sb.removeChannel(e)}catch{}}}},_d=class{async open(e,t,i,s){return this.bc=new BroadcastChannel("jkstrike-"+e),this.peers=new Map,this.onPresence=s,this.bc.onmessage=r=>{let o=r.data;o.hello&&this.meta?this.bc.postMessage({pres:this.meta}):o.pres?(this.peers.set(o.pres.id,{m:o.pres,t:Date.now()}),this._re()):o.bye?(this.peers.delete(o.bye),this._re()):i(o)},this.bc.postMessage({hello:1}),await new Promise(r=>setTimeout(r,500)),this._re(),this.beat=setInterval(()=>{this.meta&&this.bc.postMessage({pres:this.meta});let r=Date.now();for(let[o,a]of this.peers)r-a.t>3500&&this.peers.delete(o);this._re()},1e3),"ok"}_re(){this.onPresence([...this.meta?[this.meta]:[],...[...this.peers.values()].map(e=>e.m)])}track(e){this.meta={...e},this.bc.postMessage({pres:this.meta}),this._re()}send(e){this.bc&&this.bc.postMessage(e)}async close(){this.bc&&(clearInterval(this.beat),this.meta&&this.bc.postMessage({bye:this.meta.id}),this.bc.close(),this.bc=null,this.meta=null)}},sh=class extends gd{constructor(e){super(),this.local=e,this.sig=e?new _d:new xd,this.peers=new Map,this.list=[],this.meta=null,this.code=null,this.fbT={},this.timer=setInterval(()=>this._maintain(),2e3)}get id(){return this.myId}async join(e,t,i){await this.leave(),this.code=e,this.myId=t.id;let s=await this.sig.open(e,t.id,o=>this._sig(o),o=>this._presence(o));if(s!=="ok")return{ok:!1,err:"Could not reach the game server ("+String(s).toLowerCase().replace("_"," ")+")."};let r=this.list.filter(o=>o.id!==t.id);return i==="create"&&r.length?(await this.leave(),{ok:!1,err:"taken"}):i==="join"&&!r.length?(await this.leave(),{ok:!1,err:"Room not found. Check the code."}):r.length>=Tm?(await this.leave(),{ok:!1,err:`Room is full (${Tm} pilots).`}):(this.meta={...t,joined:Date.now()},await this.sig.track(this.meta),{ok:!0})}_presence(e){let t=e.slice().sort((r,o)=>r.joined-o.joined||(r.id<o.id?-1:1)),i=new Set(this.list.map(r=>r.id));this.list=t;let s=new Set(t.map(r=>r.id));for(let r of i)s.has(r)||(this._drop(r),this.emit("left",r));for(let r of s)!i.has(r)&&r!==this.myId&&this.emit("joined",r);this._maintain(),this.emit("presence",t)}players(){return this.list}hostId(){return this.list.length?this.list[0].id:this.myId}isHost(){return this.hostId()===this.myId}setMeta(e){this.meta&&(Object.assign(this.meta,e),this.sig.track(this.meta))}async leave(){for(let e of[...this.peers.keys()])this._drop(e);await this.sig.close(),this.meta=null,this.list=[],this.code=null}sendTo(e,t,i=!0){if(e===this.myId){this.emit(t.t,t,this.myId);return}let s=this.peers.get(e),r=s&&(i?s.r:s.u);if(r&&r.readyState==="open")try{r.send(JSON.stringify(t));return}catch{}if(!i){let o=e+t.t,a=performance.now();if(a-(this.fbT[o]||0)<400)return;this.fbT[o]=a}this.sig.send({t:"relay",to:e,from:this.myId,m:t})}sendAll(e,t=!0){for(let i of this.list)i.id!==this.myId&&this.sendTo(i.id,e,t)}linked(e){let t=this.peers.get(e);return!!(t&&t.r&&t.r.readyState==="open")}_recv(e,t){t&&t.t&&this.emit(t.t,t,e)}_sig(e){if(this.myId){if(e.t==="relay"){e.to===this.myId&&this._recv(e.from,e.m);return}e.t==="rtc"&&e.to===this.myId&&this._rtc(e).catch(t=>console.warn("rtc",t))}}_maintain(){if(!this.meta)return;let e=this.list.map(t=>t.id);for(let t of e)t!==this.myId&&!this.peers.has(t)&&this.myId<t&&this._connect(t);for(let[t,i]of[...this.peers])(!e.includes(t)||i.pc.connectionState!=="connected"&&Date.now()-i.t0>2e4)&&this._drop(t)}_make(e){let t=new RTCPeerConnection({iceServers:WM}),i={id:e,pc:t,t0:Date.now(),cand:[]};i.r=t.createDataChannel("r",{negotiated:!0,id:0,ordered:!0}),i.u=t.createDataChannel("u",{negotiated:!0,id:1,ordered:!1,maxRetransmits:0});for(let s of[i.r,i.u])s.onmessage=r=>{try{this._recv(e,JSON.parse(r.data))}catch{}};return i.r.onopen=()=>this.emit("link",e),t.onicecandidate=s=>{s.candidate&&this.sig.send({t:"rtc",to:e,from:this.myId,k:"ice",d:s.candidate.toJSON()})},t.onconnectionstatechange=()=>{t.connectionState==="failed"&&this._drop(e)},this.peers.set(e,i),i}async _connect(e){let t=this._make(e);await t.pc.setLocalDescription(await t.pc.createOffer()),this.sig.send({t:"rtc",to:e,from:this.myId,k:"offer",d:t.pc.localDescription.toJSON()})}async _rtc(e){let t=this.peers.get(e.from);if(e.k==="offer"){t&&this._drop(e.from),t=this._make(e.from),await t.pc.setRemoteDescription(e.d),await t.pc.setLocalDescription(await t.pc.createAnswer()),this.sig.send({t:"rtc",to:e.from,from:this.myId,k:"answer",d:t.pc.localDescription.toJSON()});for(let i of t.cand)await t.pc.addIceCandidate(i).catch(()=>{});t.cand=[]}else if(e.k==="answer"&&t){await t.pc.setRemoteDescription(e.d);for(let i of t.cand)await t.pc.addIceCandidate(i).catch(()=>{});t.cand=[]}else e.k==="ice"&&t&&(t.pc.remoteDescription?await t.pc.addIceCandidate(e.d).catch(()=>{}):t.cand.push(e.d))}_drop(e){let t=this.peers.get(e);if(t){try{t.pc.close()}catch{}this.peers.delete(e)}}};var ei={god:!1,ammo:!1,oneshot:!1,turbo:!1};function wm(n){let e=document.createElement("div");e.id="adm",e.innerHTML=`<div class="admc"><header><i>\u265B</i><div><b>Admin desk</b><span id="admSub">Solo flights only</span></div><button class="admx" data-a="close" aria-label="Close">\xD7</button></header>
    <div class="admsec">Cheats</div><div class="admtg">${[["god","God mode","Nothing hurts you"],["ammo","Bottomless","Missiles, flares, no overheat"],["oneshot","One-shot","Every hit is a kill"],["turbo","Turbo","Double speed"]].map(([u,d,f])=>`<button class="tg" data-t="${u}"><i></i><b>${d}</b><small>${f}</small></button>`).join("")}</div>
    <div class="admsec">Battle</div><div class="admbt"><button data-a="clear">\u{1F4A5} Clear the sky</button><button data-a="skip">\u23ED Jump 5 waves</button><button data-a="boss">\u2620 Spawn gunship</button><button data-a="aces">\u2708 Send 3 aces</button><button data-a="heal">\u{1F49A} Full repair</button><button data-a="score">\u2795 10,000 score</button></div>
    <div class="admsec">Power-ups</div><div class="admpw" id="admPw"></div>
    <div class="admsec">Career</div><div class="admbt"><button data-a="rank">\u2B50 Rank up</button><button data-a="legend">\u{1F451} Make me a Legend</button><button data-a="medals">\u{1F396} All medals</button></div>
    <p class="admk"><b>\`</b> opens this desk</p></div>`,document.body.append(e);let t=document.createElement("button");t.className="ib admb",t.title="Admin desk (`)",t.textContent="\u265B",t.hidden=!0;let i=document.querySelector(".top"),s=i&&i.querySelector(".sp");s?s.after(t):document.body.append(t);let r=u=>e.querySelector(u),o=!1,a=null;r("#admPw").innerHTML=Object.entries(n.POWERS).map(([u,d])=>`<button data-p="${u}" style="--c:${d.col}" title="${d.name}"><i>${d.icon}</i><small>${d.name.split(" ")[0]}</small></button>`).join("");let l=()=>n.G.mode==="play"||n.G.mode==="paused"||n.G.mode==="perk";function c(){e.querySelectorAll(".tg").forEach(d=>d.classList.toggle("on",ei[d.dataset.t]));let u=n.MP.on;e.classList.toggle("mp",u),r("#admSub").textContent=u?"Cheats are off in multiplayer":l()?"Solo flight \xB7 wave "+n.G.wave:"In the hangar",e.querySelectorAll(".admbt button,.admpw button").forEach(d=>{let f=!d.closest(".admbt")||!["rank","legend","medals"].includes(d.dataset.a);d.disabled=u||f&&!l()})}function h(u){o=u,e.classList.toggle("on",u),u?(document.pointerLockElement&&document.exitPointerLock(),n.G.mode==="play"&&!n.MP.on&&(a="play",n.G.mode="paused",n.hold()),c()):a&&(a=null,n.G.mode==="paused"&&(n.G.mode="play",n.resume())),n.sound()}return t.onclick=()=>h(!o),addEventListener("keydown",u=>{t.hidden||u.target.tagName==="INPUT"||(u.code==="Backquote"?(u.preventDefault(),u.stopImmediatePropagation(),h(!o)):o&&u.code==="Escape"&&(u.stopImmediatePropagation(),h(!1)))},!0),e.addEventListener("click",u=>{let d=u.target.closest("button");if(!d||d.disabled){u.target===e&&h(!1);return}let f=n.P,p=n.G,M=d.dataset.t,m=d.dataset.a,g=d.dataset.p;if(M&&(ei[M]=!ei[M],M==="turbo"&&f&&l()&&(f.m.speed*=ei.turbo?2:.5),n.kill((ei[M]?"":"NO ")+d.querySelector("b").textContent.toUpperCase())),m==="close")return h(!1);if(g){if(!f||!f.alive)return;let y=f.vel.clone().normalize();n.spawnPickup(g,f.pos.clone().addScaledVector(y,90)),n.kill(n.POWERS[g].name+" INBOUND"),h(!1);return}if(m==="clear"||m==="skip"){m==="skip"&&(p.wave+=4),n.enemies().forEach(y=>{y.dead||n.enemyHit(y,1e9,!0)}),n.kill(m==="skip"?"WAVE SKIPPED":"SKY CLEARED"),h(!1);return}if(m==="boss"||m==="aces"){let y=f.pos;if(m==="boss")n.addEnemy("boss",n.ringPos(y,2400,3e3,900,1400),y);else for(let v=0;v<3;v++)n.addEnemy("ace",n.ringPos(y,1800,2600,700,1300),y);n.banner(m==="boss"?"GUNSHIP INBOUND":"ACES INBOUND","Sent by the admin desk"),h(!1);return}if(m==="heal"&&(f.hp=f.maxHp,f.msl=f.mslMax,f.flares=f.flareMax,f.heat=0,f.over=!1,n.paintMsl(),n.kill("FULL REPAIR")),m==="score"&&(p.score+=1e4,n.kill("+10,000")),m==="rank"||m==="legend"){let y=n.Career.d,v=n.Career.rank,S=n.RANKS[m==="legend"?n.RANKS.length-1:Math.min(n.RANKS.length-1,v+1)];y.xp=Math.max(y.xp,S[1]),localStorage.setItem("jkstrike-career",JSON.stringify(y)),n.kill("RANK: "+S[0].toUpperCase()),l()||n.renderMenu()}if(m==="medals"){let y=n.Career.d;for(let v in n.MEDALS)y.medals[v]||(y.medals[v]=Date.now());localStorage.setItem("jkstrike-career",JSON.stringify(y)),n.kill("ALL MEDALS"),l()||n.renderMenu()}c()}),window.JK&&JK.isAdmin&&JK.isAdmin().then(u=>{t.hidden=!u,u&&document.body.classList.add("admin")}),{open:h,get on(){return o},paint:c}}var Rm="jkstrike-career",Fn=[["Cadet",0],["Airman",300],["Sergeant",900],["Lieutenant",2e3],["Captain",3800],["Major",6500],["Lt. Colonel",1e4],["Colonel",15e3],["Brigadier",22e3],["General",32e3],["Air Marshal",45e3],["Legend",65e3]],Ma={blood:["First Blood","Shoot down one jet","#ff4f5e,#fff,#ff4f5e"],ace:["Ace","5 kills in one flight","#ffd27a,#7a3b00,#ffd27a"],ace2:["Double Ace","10 kills in one flight","#ffd27a,#ff4f5e,#ffd27a"],boss:["Giant Killer","Bring down a gunship","#111,#ff7a2f,#111"],w5:["Held the Line","Clear wave 5","#3dff8f,#063,#3dff8f"],w10:["Iron Wall","Clear wave 10","#7fd0ff,#fff,#7fd0ff"],w15:["Last Light","Clear wave 15","#b47cff,#fff,#b47cff"],clean:["Untouched","Clear a wave without a scratch","#fff,#7fd0ff,#fff"],combo:["Streaker","Reach a 5\xD7 combo","#ff5fa8,#ffd400,#ff5fa8"],night:["Night Owl","Clear a wave at night","#101a3a,#fff,#101a3a"],vet:["Veteran","Fly 10 missions","#4c6a3a,#d8c48a,#4c6a3a"],duel:["Top Gun","Win a 1v1 duel","#e10600,#fff,#1f6bff"]},Sa={day:["Noon",0],dusk:["Sunset",1],night:["Night",3],storm:["Sandstorm",5]},ba={jk:1,tiger:2,blood:4,ice:6,gold:8,holo:10},Tn=Object.assign({xp:0,flights:0,kills:0,wave:0,medals:{}},(()=>{try{return JSON.parse(localStorage.getItem(Rm)||"{}")}catch{return{}}})()),Am=()=>{try{localStorage.setItem(Rm,JSON.stringify(Tn))}catch{}},Qr=n=>{let e=0;return Fn.forEach(([,t],i)=>{n>=t&&(e=i)}),e},xi={d:Tn,get rank(){return Qr(Tn.xp)},medal(n){return Tn.medals[n]?null:(Tn.medals[n]=Date.now(),Tn.xp+=100,Am(),Ma[n])},land({kills:n=0,wave:e=0,score:t=0}){let i=Tn.xp,s=Math.round(n*20+Math.max(0,e-1)*40+t/50);Tn.xp+=s,Tn.flights++,Tn.kills+=n,Tn.wave=Math.max(Tn.wave,e);let r=Tn.flights>=10?this.medal("vet"):null;return Am(),{xp:s,was:i,now:Tn.xp,up:Qr(Tn.xp)>Qr(i),medal:r}}};function rh(n,e=56){let t="";if(n<3)for(let i=0;i<=n;i++)t+=`<path d="M12 ${44-i*11}l16-11 16 11" fill="none" stroke="currentColor" stroke-width="5"/>`;else if(n<6)for(let i=0;i<n-2;i++)t+=`<rect x="${28-(n-2)*6+i*12+2}" y="14" width="8" height="28" fill="currentColor"/>`;else{let i=Math.min(5,n-5);for(let s=0;s<i;s++){let r=28+(s-(i-1)/2)*11,o=28+(s%2?7:-5)*(i>2?1:0);t+=`<path transform="translate(${r} ${o}) scale(${i>3?.8:1})" d="M0-8 2.2-2.6 8-2.4 3.5 1.2 5 7 0 3.8-5 7-3.5 1.2-8-2.4-2.2-2.6Z" fill="currentColor"/>`}n===11&&(t+='<circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 5"/>')}return`<svg viewBox="0 0 56 56" width="${e}" height="${e}" aria-hidden="true">${t}</svg>`}var vd=n=>{let[e,t,i]=Ma[n],s=Tn.medals[n],r=i.split(",");return`<i class="rib ${s?"got":""}" title="${e}: ${t}" style="background:linear-gradient(90deg,${r[0]} 0 30%,${r[1]} 30% 70%,${r[2]} 70%)"></i>`};var ie=n=>document.querySelector(n),Rs=n=>[...document.querySelectorAll(n)],ns={get(n,e){try{let t=localStorage.getItem(n);return t==null?e:JSON.parse(t)}catch{return e}},set(n,e){try{localStorage.setItem(n,JSON.stringify(e))}catch{}}},xt=(n,e,t)=>Math.max(e,Math.min(t,n)),es=(n,e,t)=>n+(e-n)*t,Se=(n,e)=>n+Math.random()*(e-n),Rd=n=>n[Math.floor(Math.random()*n.length)],bt=()=>new I,kn=new I(0,1,0),Rt=matchMedia("(pointer:coarse)").matches||"ontouchstart"in window;Rt&&document.body.classList.add("touchui");var Ca=ie("#gl"),_n=new Wc({canvas:Ca,antialias:!0,powerPreference:"high-performance"}),km=ns.get("jkstrike-set",{}),Sd={auto:{max:Rt?1.25:1.5,shadow:Rt?1024:2048,density:Rt?.7:1},high:{max:2,shadow:2048,density:1},medium:{max:1.15,shadow:1024,density:.8},low:{max:.8,shadow:0,density:.55}},Da=Sd[km.quality]||Sd.auto,Ii=Math.min(devicePixelRatio||1,Da.max);_n.setPixelRatio(Ii);_n.toneMapping=ia;_n.toneMappingExposure=1.05;_n.outputColorSpace=It;_n.shadowMap.enabled=Da.shadow>0;_n.shadowMap.type=Xs;var ke=new zs,or=new Co("#dcc8a6",1800,11e3);ke.fog=or;ke.background=new Le("#dcc8a6");ke.environment=new Yr(_n).fromScene(new Jc,.04).texture;ke.environmentIntensity=.55;var et=new bn(70,1,.1,3e4);ke.add(et);var mh=new I(-.55,.62,-.45).normalize(),yi=new na("#fff0d8",3.1);yi.castShadow=!0;yi.shadow.mapSize.set(Da.shadow||512,Da.shadow||512);Object.assign(yi.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:10,far:2400});yi.shadow.bias=-5e-4;yi.shadow.normalBias=.5;var uh=new jo("#bcd6f2","#c79a68",1);ke.add(yi,yi.target,uh);var dn=new eh;ke.add(dn.mesh(_n));ke.add(dn.rocks());var Oa=Em();ke.add(Oa);var Cd=vm(mh);ke.add(Cd);var gh=Mm();ke.add(gh);var fn=new jr(2200,!1),wn=new jr(1500,!0),ao=new jr(2400,!1);ke.add(fn.points,wn.points,ao.points);[fn,wn,ao].forEach(n=>n.density=Da.density);var Na=Array.from({length:3},()=>{let n=new qs("#ffb060",0,900,2);return ke.add(n),{l:n,t:0}}),zm=0,ii=new ih(600);ke.add(ii.mesh);var ce={jet:"raptor",paint:"gray",diff:"normal",view:"third",control:Rt?"stick":"aim",sens:"mid",invert:!1,assist:!0,quality:"auto",...km};(!Sa[ce.sky]||Sa[ce.sky][1]>xi.rank)&&(ce.sky="day");(!Ss[ce.paint]||(ba[ce.paint]||0)>xi.rank)&&(ce.paint="gray");var Cm={day:{hor:[.93,.82,.66],mid:[.62,.74,.86],top:[.2,.42,.74],sc:[1,.85,.6],fog:"#dcc8a6",near:1800,far:11e3,sun:["#fff0d8",3.1],hemi:["#bcd6f2","#c79a68",1],exp:1.05,dir:[-.55,.62,-.45],stars:0,cl:1},dusk:{hor:[1,.52,.24],mid:[.78,.36,.42],top:[.16,.15,.42],sc:[1,.55,.22],fog:"#d8875a",near:1500,far:10500,sun:["#ff9a4a",3.4],hemi:["#9a7ac0","#b0603a",.8],exp:1.05,dir:[-.8,.16,-.5],stars:.1,cl:.8},night:{hor:[.07,.1,.19],mid:[.03,.05,.13],top:[.008,.014,.05],sc:[.55,.65,.9],fog:"#141c2e",near:1400,far:10500,sun:["#9fb8ff",1.25],hemi:["#4a62a0","#1c1a22",.75],exp:1.25,dir:[.5,.6,-.5],stars:1,cl:.22},storm:{hor:[.72,.5,.28],mid:[.6,.42,.25],top:[.4,.29,.2],sc:[1,.7,.35],fog:"#b98a56",near:350,far:4600,sun:["#ffc98a",1.7],hemi:["#d0a070","#8a5a30",1.2],exp:1,dir:[-.4,.7,-.3],stars:0,cl:.5}};function Pd(n){let e=Cm[n]||Cm.day,t=Cd.material.uniforms;t.hor.value.set(...e.hor),t.mid.value.set(...e.mid),t.top.value.set(...e.top),t.sc.value.set(...e.sc),t.stars.value=e.stars,mh.set(...e.dir).normalize(),t.sun.value.copy(mh),or.color.set(e.fog),or.near=e.near,or.far=e.far,ke.background.set(e.fog),yi.color.set(e.sun[0]),yi.intensity=e.sun[1],uh.color.set(e.hemi[0]),uh.groundColor.set(e.hemi[1]),uh.intensity=e.hemi[2],_n.toneMappingExposure=e.exp,ke.environmentIntensity=n==="night"?.22:.55,gh.material.uniforms.fogColor.value.set(e.fog),gh.material.uniforms.tint.value.setScalar(e.cl)}mi[ce.jet]||(ce.jet="raptor");Rt&&(ce.control="stick");var wa=()=>ns.set("jkstrike-set",ce),is={easy:{turn:.7,acc:.4,msl:28,dmg:.55,name:"Rookie"},normal:{turn:.92,acc:.58,msl:19,dmg:.9,name:"Pilot"},ace:{turn:1.15,acc:.9,msl:12,dmg:1.3,name:"Ace"}},ir={fighter:{hp:100,pts:100,label:""},ace:{hp:190,pts:250,label:"ACE"},bomber:{hp:420,pts:300,label:"BOMBER"},boss:{hp:2200,pts:1500,label:"GUNSHIP"},sam:{hp:160,pts:150,label:"SAM"},aa:{hp:90,pts:100,label:"AAA"},pilot:{hp:100,pts:0,label:""}},qM=[["gun","\u{1F525}","Heavy Rounds","+30% gun damage"],["lock","\u{1F3AF}","Rapid Lock","Missile lock 45% faster"],["pylon","\u{1F680}","Extra Pylons","+3 missiles and faster reloads"],["hull","\u{1F6E1}","Reinforced Hull","+35 max hull, fully repaired"],["flare","\u2728","Flare Pods","+6 flares, recharge twice as fast"],["engine","\u26A1","Hot Engines","+12% top speed"],["agile","\u{1F300}","Tight Turns","+15% turn rate"],["cool","\u2744\uFE0F","Cooled Barrels","Gun heats 40% slower"],["seeker","\u{1F9E0}","Smart Seekers","Missiles turn 35% harder"],["regen","\u{1F49A}","Field Repair","Hull regenerates 3\xD7 faster"],["scav","\u{1F985}","Scavenger","Each kill repairs 8 hull"],["salvo","\u{1F386}","Salvo","Fire two missiles at once"]],G={mode:"menu"},x=null,ct=[],qt=[],Yn=[],Li=[],si=[],Id=new Le("#ffd27a"),Ld=new Le("#ff6a4a"),Hm=new Le("#ff9c3a"),xh=new URLSearchParams(location.search),Mt=Math.random().toString(36).slice(2,10),F={on:!1,net:null,mode:"duel",target:5,host:!1,order:[],names:{},metas:{},mates:new Map,pilots:new Map,rep:new Map,score:{},mid:0,eidN:0,sendT:0,esT:0,sq:0,rsq:0,dmgOut:{},menu:!1,lobby:{mode:"duel",target:5,diff:"normal",playing:!1}},$n=(n,e=!0)=>{F.on&&F.net&&F.net.sendAll(n,e)},ro={},On={x:0,y:0,l:!1,moved:!1},Di={x:0,y:0,gun:!1,ab:!1,brake:!1},xn={yaw:0,pitch:0,dir:new I(0,0,-1),locked:!1},Pm={low:.0014,mid:.0022,high:.0032};addEventListener("keydown",n=>{if(!n.target.matches("input")){if(ro[n.code]=!0,Be.init(),G.mode==="perk"&&/Digit[123]/.test(n.code)){Od(+n.code.slice(5)-1);return}if(G.mode==="play"||G.mode==="paused"){if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(n.code)&&n.preventDefault(),n.repeat)return;if(n.code==="Escape"||n.code==="KeyP"){F.on?(n.code==="KeyP"||F.menu||!xn.locked)&&ar():(G.mode==="play"&&!xn.locked||G.mode==="paused")&&ar();return}if(G.mode!=="play")return;n.code==="Space"&&bh(),(n.code==="KeyF"||n.code==="KeyX")&&Fd(),(n.code==="KeyV"||n.code==="KeyC")&&wh(),n.code==="KeyT"&&oS(),n.code==="KeyM"&&jm()}}});addEventListener("keyup",n=>{ro[n.code]=!1});addEventListener("blur",()=>{for(let n in ro)ro[n]=!1;On.l=!1});addEventListener("mousemove",n=>{if(On.x=(n.clientX/innerWidth-.5)*2,On.y=(n.clientY/innerHeight-.5)*2,On.moved=!0,G.mode==="play"&&ce.control==="aim"&&(xn.locked||document.pointerLockElement)){let e=Pm[ce.sens]||Pm.mid;xn.yaw-=n.movementX*e,xn.pitch=xt(xn.pitch-n.movementY*e*(ce.invert?-1:1),-1.45,1.45)}});Ca.addEventListener("mousedown",n=>{if(Be.init(),G.mode==="play"){if(ce.control==="aim"&&!document.pointerLockElement){lr();return}n.button===0&&(On.l=!0),n.button===2&&bh()}});addEventListener("mouseup",n=>{n.button===0&&(On.l=!1)});addEventListener("contextmenu",n=>{G.mode==="play"&&n.preventDefault()});function lr(){try{let n=Ca.requestPointerLock({unadjustedMovement:!0});n&&n.catch&&n.catch(()=>{try{Ca.requestPointerLock()}catch{}})}catch{try{Ca.requestPointerLock()}catch{}}}document.addEventListener("pointerlockerror",()=>{G.mode==="play"&&ce.control==="aim"&&ie("#clickfly").classList.add("on")});document.addEventListener("pointerlockchange",()=>{xn.locked=!!document.pointerLockElement,ie("#clickfly").classList.toggle("on",G.mode==="play"&&ce.control==="aim"&&!xn.locked),!xn.locked&&G.mode==="play"&&ce.control==="aim"&&!(F.on&&F.menu)&&ar()});var ji=(...n)=>n.some(e=>ro[e]);function XM(){let n=ce.invert?-1:1,e=((ji("KeyS","ArrowDown")?1:0)-(ji("KeyW","ArrowUp")?1:0))*n,t=(ji("KeyD","ArrowRight")?1:0)-(ji("KeyA","ArrowLeft")?1:0),i=(ji("KeyQ")?1:0)-(ji("KeyE")?1:0),s=e,r=t,o=i,a=!!(e||t||i);if(Rt||ce.control==="stick"){if(Rt)s+=-Di.y*n,r+=Di.x,a=!0;else if(On.moved){let l=c=>Math.abs(c)<.06?0:(c-Math.sign(c)*.06)/.94;s+=xt(-l(On.y)*1.9,-1,1)*n,r+=xt(l(On.x)*1.9,-1,1),a=!0}}return{pitch:xt(s,-1,1),roll:xt(r,-1,1),yaw:o,manual:a,gun:On.l||ji("KeyJ","Enter")||Di.gun,ab:ji("ShiftLeft","ShiftRight")||Di.ab,brake:ji("KeyB")||Di.brake}}{let n=ie("#stick"),e=ie("#knob"),t=null,i=0,s=0;n.addEventListener("pointerdown",a=>{t=a.pointerId;let l=n.getBoundingClientRect();i=l.left+l.width/2,s=l.top+l.height/2,n.setPointerCapture(t),r(a),Be.init()});let r=a=>{if(a.pointerId!==t)return;let l=60,c=(a.clientX-i)/l,h=(a.clientY-s)/l,u=Math.hypot(c,h);u>1&&(c/=u,h/=u),Di.x=c,Di.y=h,e.style.transform=`translate(${c*l}px,${h*l}px)`};n.addEventListener("pointermove",r);let o=a=>{a.pointerId===t&&(t=null,Di.x=Di.y=0,e.style.transform="")};n.addEventListener("pointerup",o),n.addEventListener("pointercancel",o),Rs("#touch [data-b]").forEach(a=>{let l=a.dataset.b,c=h=>u=>{u.preventDefault(),a.classList.toggle("down",h),l==="gun"||l==="ab"||l==="brake"?Di[l]=h:h&&(Be.init(),l==="msl"&&bh(),l==="flr"&&Fd(),l==="cam"&&wh())};a.addEventListener("pointerdown",c(!0)),a.addEventListener("pointerup",c(!1)),a.addEventListener("pointercancel",c(!1)),a.addEventListener("pointerleave",c(!1))}),ie("#tPause").onclick=()=>ar(),ie("#clickfly").onclick=()=>{lr()}}var Nn=new Ft;et.add(Nn);Nn.visible=!1;function YM(){Nn.clear();let n=ym(ce.jet,ce.paint);Nn.add(n),Nn.userData=n.userData}var un=null,gt=(n,e=bt())=>e.set(0,0,-1).applyQuaternion(n),Gm=(n,e=bt())=>e.set(0,1,0).applyQuaternion(n),ts=(n,e=bt())=>e.set(1,0,0).applyQuaternion(n);function $M(n,e){let t=new gn({transparent:!0,depthWrite:!1,blending:$t,side:wi,uniforms:{uT:{value:0},uHit:{value:0}},vertexShader:"varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }",fragmentShader:"uniform float uT; uniform float uHit; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float f = pow(1. - abs(dot(vN, vV)), 2.6); float hex = smoothstep(.9,1.,sin(vP.x*1.4+uT*3.)*sin(vP.y*1.4)*sin(vP.z*1.4-uT*2.)); float a = f*.75 + hex*.12 + uHit*.4; gl_FragColor = vec4(mix(vec3(.25,1.,.6), vec3(1.), uHit) * a, a); }"}),i=new qe(new Qt(e.len*.62,40,24),t);return i.scale.set(1.15,.6,1),i.visible=!1,n.add(i),i}function ZM(){x&&x.obj&&ke.remove(x.obj);let n=Pi(ce.jet,ce.paint);ke.add(n);let e=mi[ce.jet];return{obj:n,J:e,pos:new I(-2600,700,300),q:new At,vel:bt(),speed:240,thr:.65,hp:e.hp,maxHp:e.hp,msl:e.missiles,mslMax:e.missiles,mslT:0,mslCd:0,side:1,flares:12,flareMax:12,flareT:0,flareCd:0,heat:0,over:!1,gunCd:0,gunSide:1,rate:bt(),alive:!0,lock:{t:null,k:0,locked:!1,tick:0},ab:!1,hitFlash:0,warnT:0,pullT:0,shake:0,camQ:new At,deadT:0,lastHit:0,perks:[],pw:{},shieldMesh:$M(n,e),m:{gun:1,lock:1,reload:1,flare:1,speed:1,agile:1,heat:1,seeker:1,regen:1,scav:0,salvo:1}}}function oo(){let n=gt(x.q);xn.pitch=Math.asin(xt(n.y,-1,1)),xn.yaw=Math.atan2(-n.x,-n.z)}function Sh(){let n=Math.cos(xn.pitch);return xn.dir.set(-Math.sin(xn.yaw)*n,Math.sin(xn.pitch),-Math.cos(xn.yaw)*n)}function eo(n,e,t){let i=is[ce.diff],s=G.cycle,r=!["sam","aa"].includes(n),o=n==="bomber"?Qs(!1):n==="boss"?Qs(!0):r?Pi(n==="ace"?"raptor":Rd(["viper","striker","viper"]),"red",!0):va(n);ke.add(o),o.userData.msls.forEach(h=>h.visible=!1);let a=new At;t&&a.setFromRotationMatrix(new lt().lookAt(e,t,kn));let l=ir[n].hp*(1+s*.3)*(ce.diff==="easy"?.8:1)*(F.on?1+.15*(F.order.length-1):1),c={kind:n,air:r,obj:o,pos:e.clone(),q:a,vel:bt(),speed:n==="boss"?150:n==="bomber"?175:250,hp:l,maxHp:l,state:n==="bomber"||n==="boss"?"run":"hunt",st:0,gunCd:Se(1,3),burst:0,mslT:Se(6,i.msl)*(n==="ace"?.6:1),cd:Se(3,7),evadeDir:bt(),dead:!1,deadT:0,spin:Se(-2,2),id:Math.random(),hitT:0,wp:bt(),gunT:[0,0,0],eid:++F.eidN};return o.position.copy(c.pos),o.quaternion.copy(a),ct.push(c),c}function to(n,e,t,i,s){let r=Se(0,Math.PI*2),o=Se(e,t),a=new I(n.x+Math.cos(r)*o,0,n.z+Math.sin(r)*o);return a.x=xt(a.x,-Qn+300,Qn-300),a.z=xt(a.z,-Qn+300,Qn-300),a.y=Math.max(dn.height(a.x,a.z)+400,Se(i,s)),a}function Vm(n){let e=Math.floor((n-1)/5),t=(n-1)%5;return[{name:"DOGFIGHT",obj:"Clear the skies of enemy fighters",fighter:2+e*2+(n>1?1:0)},{name:"INTERCEPT",obj:"Bombers are heading for the base. Stop them!",bomber:1+e,fighter:1+e},{name:"STRIKE",obj:"Destroy the SAM site. Watch for flak and missiles",sam:2+e,aa:2+e,fighter:e+1},{name:"ACE SQUADRON",obj:"Elite pilots inbound. They fly better than you think",ace:1+e,fighter:2+e},{name:"BOSS",obj:"A heavy gunship is attacking. Bring it down!",boss:1,fighter:2+e,ace:e}][t]}function JM(n){G.cycle=Math.floor((n-1)/5);let e=G.spec={...Vm(n)},t=gt(x.q);if(t.y=0,t.normalize(),F.on){let r=F.order.length,o=1+.55*(r-1);for(let a of["fighter","ace","bomber","sam","aa"])e[a]&&(e[a]=Math.round(e[a]*o));e.boss&&r>=4&&(e.boss=2)}let i=F.on?to(new I,2400,3e3,0,0):x.pos.clone().addScaledVector(t,3e3),s=F.on?new I(0,900,0):x.pos;for(let r=0;r<(e.fighter||0);r++)eo("fighter",to(i,0,900,700,1700),s);for(let r=0;r<(e.ace||0);r++)eo("ace",to(i,300,1200,900,1900),s);for(let r=0;r<(e.bomber||0);r++){let o=to(new I,3900,4300,850,950);o.y=Math.max(o.y,850+r*60),eo("bomber",o,new I(0,o.y,0))}for(let r=0;r<(e.boss||0);r++){let o=to(new I,3700,4e3,1150,1200);eo("boss",o,new I(0,o.y,0))}if(e.sam||e.aa){let r=Se(0,Math.PI*2),o=new I(Math.cos(r)*2700,0,Math.sin(r)*2700);G.zone=o;let a=l=>{let c=o.clone().add(new I(Se(-380,380),0,Se(-380,380)));c.y=dn.height(c.x,c.z)+.5;let h=eo(l,c);return h.obj.rotation.y=Se(0,6),h.q.copy(h.obj.quaternion),h};for(let l=0;l<(e.sam||0);l++)a("sam");for(let l=0;l<(e.aa||0);l++)a("aa")}else G.zone=null}var _h=new At,Cs=new lt,Dd=bt(),KM=bt(),jM=bt(),Ua=bt();function Nd(n,e,t,i=2.5){let s=gt(n.q,Dd),r=KM.copy(e).addScaledVector(s,-e.dot(s)),o=jM.copy(kn).addScaledVector(r,i).normalize();_h.setFromRotationMatrix(Cs.lookAt(Ua,e,o)),n.q.rotateTowards(_h,t)}function Im(n,e){if(n.net)return n0(n,e);let t=is[ce.diff],i=x.pos.clone().sub(n.pos),s=i.length(),r=G.cycle,o=xt(t.acc+r*.08+(n.kind==="ace"?.2:0),0,1);if(n.hitT=Math.max(0,n.hitT-e),n.dead){if(!n.air){n.remove=!0;return}n.deadT+=e,n.q.multiply(new At().setFromEuler(new mn(-.5*e,0,n.spin*e))),n.speed=Math.min(320,n.speed+30*e),n.pos.addScaledVector(gt(n.q),n.speed*e),n.pos.y-=(40+n.deadT*60)*e,Math.random()<.9&&(wn.emit(n.pos.x,n.pos.y,n.pos.z,{size:9,life:.6,color:[1,.55,.2],alpha:.9,spread:6,grow:1}),fn.emit(n.pos.x,n.pos.y,n.pos.z,{size:10,life:4,color:[.18,.16,.15],alpha:.7,spread:4,grow:1.8,rise:4})),(n.pos.y<dn.height(n.pos.x,n.pos.z)+5||n.deadT>6)&&(Ni(n.pos,n.kind==="boss"?3:n.kind==="bomber"?2:1.4),n.remove=!0);return}if(!n.air)return tS(n,e,i,s,o);if(n.kind==="bomber"||n.kind==="boss")return QM(n,e,i,s,o);let a=gt(n.q),l,c=n.pos.clone().addScaledVector(a,600),h=Math.min(n.pos.y-dn.height(n.pos.x,n.pos.z),c.y-dn.height(c.x,c.z)),u=Math.hypot(n.pos.x,n.pos.z);n.st-=e,h<280?l=a.clone().setY(0).normalize().setY(1.2).normalize():u>Qn-300?l=new I(-n.pos.x,0,-n.pos.z).normalize().setY(.1).normalize():n.state==="evade"&&n.st>0?l=n.evadeDir:(n.state="hunt",l=x.pos.clone().addScaledVector(x.vel,xt(s/1100,0,2)*o).sub(n.pos).normalize(),s<220&&a.dot(i)/s>.3&&(n.state="evade",n.st=2,n.evadeDir=new I(Se(-1,1),Se(.2,.6),Se(-1,1)).normalize()),s>2400&&(l.y=xt(l.y,-.3,.4))),x.lock.locked&&x.lock.t===n&&n.state!=="evade"&&Math.random()<e*(n.kind==="ace"?.7:.25)*(ce.diff==="easy"?.4:1)&&(n.state="evade",n.st=Se(1.6,3),n.evadeDir=ts(n.q).multiplyScalar(Math.random()<.5?1:-1).addScaledVector(kn,Se(-.3,.4)).normalize()),Nd(n,l,t.turn*(1+r*.08)*(n.kind==="ace"?1.25:1)*(n.state==="evade"?1.3:1)*e);let d=(s>1600?300:245)*(n.state==="evade"?1.15:1)*(n.kind==="ace"?1.08:1);n.speed=es(n.speed,d,e*.4),gt(n.q,a),n.vel.copy(a).multiplyScalar(n.speed),n.pos.addScaledVector(n.vel,e),n.hp<n.maxHp*.5&&Math.random()<.6&&fn.emit(n.pos.x,n.pos.y,n.pos.z,{size:5,life:2.5,color:[.25,.24,.23],alpha:.45,spread:2,grow:1.4}),n.gunCd-=e;let f=a.angleTo(i);if(x.alive&&s<1150&&f<.05+(1-o)*.04&&n.gunCd<=0&&(n.burst=6+Math.floor(Math.random()*6),n.gunCd=Se(1.4,2.8)/(1+r*.1)),n.burst>0&&(n.bt=(n.bt||0)-e)<=0){n.bt=.07,n.burst--,n.fT=G.t;let p=(1-o)*.05+.006,M=a.clone().add(new I(Se(-p,p),Se(-p,p),Se(-p,p))).normalize();ii.add(n.pos.clone().addScaledVector(a,10),M.multiplyScalar(1050).add(n.vel),"e",4*t.dmg,Ld),s<1500&&Be.gun()}n.mslT-=e,x.alive&&n.mslT<=0&&s>600&&s<2800&&f<.45&&Ud()<2+(ce.diff==="ace"?1:0)&&(n.mslT=Se(t.msl*.8,t.msl*1.3)/(1+r*.1)*(n.kind==="ace"?.7:1),Ba(n,x,"e"))}var Ud=()=>qt.filter(n=>n.owner==="e").length;function QM(n,e,t,i,s){let r=is[ce.diff],o=n.kind==="boss",a=gt(n.q),l=o?1150:880,c;n.st-=e,n.state==="run"?(c=new I(-n.pos.x,(l-n.pos.y)*.002,-n.pos.z).normalize(),Math.hypot(n.pos.x,n.pos.z)<380&&(eS(n),n.state="egress",n.wp.copy(n.pos).addScaledVector(a.clone().setY(0).normalize(),2600),n.wp.x=xt(n.wp.x,-Qn+500,Qn-500),n.wp.z=xt(n.wp.z,-Qn+500,Qn-500),n.st=16)):(c=new I(n.wp.x-n.pos.x,(l-n.pos.y)*.002,n.wp.z-n.pos.z).normalize(),(n.st<=0||Math.hypot(n.wp.x-n.pos.x,n.wp.z-n.pos.z)<400)&&(n.state="run")),Nd(n,c,(o?.28:.34)*e,1.2),n.vel.copy(gt(n.q,a)).multiplyScalar(n.speed),n.pos.addScaledVector(n.vel,e),n.hp<n.maxHp*.5&&Math.random()<.8&&fn.emit(n.pos.x,n.pos.y,n.pos.z,{size:9,life:3,color:[.22,.2,.2],alpha:.5,spread:4,grow:1.6}),x.alive&&i<(o?1300:1e3)&&n.obj.userData.guns.forEach((h,u)=>{if(n.gunT[u]-=e,n.gunT[u]>0||(n.gunT[u]=Se(.09,.14)*(o?.8:1),Math.random()<.35))return;n.fT=G.t;let d=Dd.set(...h).applyQuaternion(n.q).add(n.pos),f=x.pos.clone().addScaledVector(x.vel,i/1e3*s),p=(1-s)*.06+.015,M=f.sub(d).normalize().add(new I(Se(-p,p),Se(-p,p),Se(-p,p))).normalize();ii.add(d.clone(),M.multiplyScalar(1e3).add(n.vel),"e",3*r.dmg,Ld),i<900&&Math.random()<.3&&Be.gun()}),o&&(n.mslT-=e,x.alive&&n.mslT<=0&&i<3200&&Ud()<3&&(n.mslT=Se(7,10),Ba(n,x,"e")))}function eS(n){let e=n.kind==="boss",t=e?28:17;G.baseHp=Math.max(0,G.baseHp-t),Ot(e?"GUNSHIP HIT THE BASE!":"BASE HIT BY BOMBER!",!0),Zm(),Oa.userData.hits.slice().sort(()=>Math.random()-.5).slice(0,e?5:3).forEach(([i,s],r)=>si.push({t:.3+r*.35,f:()=>Ni(new I(i,dn.height(i,s)+4,s),1.3)})),G.baseHp<=0&&si.push({t:2.2,f:()=>Jm("base")})}function tS(n,e,t,i,s){let r=is[ce.diff];if(n.cd-=e,!!x.alive){if(n.kind==="sam"&&i<3300&&n.cd<=0&&Ud()<3){n.cd=Se(9,13)/(1+G.cycle*.12),n.q.setFromRotationMatrix(Cs.lookAt(n.pos,x.pos,kn)),n.speed=120;let o=Ba(n,x,"e",34);o.pos.y+=6,fn.emit(n.pos.x,n.pos.y+4,n.pos.z,{size:30,life:4,color:[.85,.8,.72],alpha:.6,spread:20,grow:1.5,must:!0})}if(n.kind==="aa"&&i<1800&&(n.cd<=0&&(n.cd=Se(2.2,3.4),n.burst=10),n.burst>0&&(n.bt=(n.bt||0)-e)<=0)){n.bt=.09,n.burst--,n.fT=G.t;let o=n.pos.clone().setY(n.pos.y+5),a=x.pos.clone().addScaledVector(x.vel,i/900*s),l=(1-s)*.05+.02,c=a.sub(o).normalize().add(new I(Se(-l,l),Se(-l,l),Se(-l,l))).normalize();ii.add(o,c.multiplyScalar(900),"e",3.5*r.dmg,Hm),i<1200&&Be.gun()}}}function Ba(n,e,t,i){let s=gt(n.q),r=ts(n.q),o=ya();ke.add(o);let a=n.pos.clone().addScaledVector(r,(n.side=-(n.side||1))*(n.air===!1?1:3)).addScaledVector(Gm(n.q),-1.2);t==="e"&&e===x&&Dn("ghost")&&(e=null);let l={mesh:o,pos:a,dir:s.clone(),speed:n.speed,target:e,owner:t,life:t==="p"?8:9,armed:.25,dmg:i,id:Mt+"."+ ++F.mid,by:t==="p"?Mt:"e"};return qt.push(l),(t==="p"||a.distanceTo(x.pos)<3e3)&&Be.launch(),t==="e"&&!(e&&e.mate)&&Ot("MISSILE INBOUND",!0),F.on&&$n({t:"msl",id:l.id,o:l.by,p:cr(a),d:cr(l.dir),sp:Math.round(l.speed),tid:AS(e),dmg:t==="p"?65:Math.round((i||42)*is[ce.diff].dmg),life:l.life}),l}function bh(){if(G.mode!=="play"||!x.alive)return;if(x.msl<=0){Ot("NO MISSILES",!0);return}if(x.mslCd>0)return;let n=x.lock.locked?x.lock.t:null,e=Dn("barrage");for(let t=0;t<x.m.salvo+(e?1:0)&&x.msl>0;t++)e||x.msl--,Ba(x,n,"p"),G.shots++;x.mslCd=e?.14:.4,vi(),n||Ot("NO LOCK \u2014 DUMBFIRE")}function Fd(){if(G.mode!=="play"||!x.alive||x.flares<=0||x.flareCd>0)return;x.flares--,x.flareCd=1.2,Be.flare();let n=gt(x.q),e=ts(x.q),t=Yn.length;for(let i=0;i<6;i++)Yn.push({pos:x.pos.clone(),vel:x.vel.clone().multiplyScalar(.6).addScaledVector(e,(i%2?1:-1)*Se(30,70)).addScaledVector(kn,Se(-40,10)).addScaledVector(n,-40),life:3.5});t0(x,t),F.on&&$n({t:"flr",p:cr(x.pos),v:Yn.slice(t).map(i=>cr(i.vel))})}function nS(n){let e=ts(n.q);for(let t=0;t<4;t++)Yn.push({pos:n.pos.clone(),vel:n.vel.clone().multiplyScalar(.5).addScaledVector(e,(t%2?1:-1)*50).addScaledVector(kn,-20),life:3});return Yn[Yn.length-1]}function Ni(n,e=1,t){for(let r=0;r<28*e;r++)wn.emit(n.x,n.y,n.z,{size:Se(12,26)*e,life:Se(.5,1.1),color:[1,Se(.45,.75),Se(.15,.3)],alpha:1,spread:120*e,drag:3,grow:1.2});for(let r=0;r<6;r++)wn.emit(n.x,n.y,n.z,{size:50*e,life:.25,color:[1,.9,.7],alpha:1,spread:10,grow:3,must:!0});for(let r=0;r<26*e;r++)fn.emit(n.x,n.y,n.z,{size:Se(14,28)*e,life:Se(3,6),color:[.2,.18,.17],alpha:.65,spread:70*e,drag:1.5,grow:1.8,rise:6});for(let r=0;r<14*e;r++){let o=new I(Se(-1,1),Se(-.2,1),Se(-1,1)).normalize().multiplyScalar(Se(80,200));wn.emit(n.x,n.y,n.z,{size:4,life:Se(1,2),color:[1,.7,.3],alpha:1,vx:o.x,vy:o.y,vz:o.z,drag:.4,grow:-.2})}let i=x?n.distanceTo(x.pos):1e3;t||Be.boom(i),x&&i<600&&(x.shake=Math.max(x.shake,(1-i/600)*1.2));let s=Na[zm++%Na.length];s.l.position.copy(n),s.l.intensity=4e5*e,s.t=.6}function yh(n,e){if(!(!x.alive||G.mode!=="play"||ei.god&&!F.on)){if(Dn("shield")){x.shieldHit=.35;return}x.hp-=n,G.touched=G.wave,x.lastHit=G.t,e&&(x.lastBy=e),x.hitFlash=Math.min(1,x.hitFlash+n/30),x.shake=Math.max(x.shake,.5),Be.damage(),x.hp<=0&&Wm()}}function As(n,e,t,i=Mt){if(n.dead)return;if(ei.oneshot&&!F.on&&i===Mt&&(e=1e9),i==="wing"&&n.hp-e<=0){n.hp=0,n.dead=!0,n.spin=Se(-3,3),Ni(n.pos,n.kind==="bomber"?1.4:.9),G.score+=Math.round(ir[n.kind].pts/2),Ot(`GHOST: ${Rd(["SPLASH ONE","GOT HIM","SCRATCH ONE BANDIT","THAT ONE\u2019S MINE"])}`),qt.forEach(o=>{o.target===n&&(o.target=null)});return}if(n.net){n.hitT=.15,t||(G.hits++,Be.hit(),Pa=.15),n.pilot?F.net.sendTo(n.pid,{t:"hit",n:e}):F.net.sendTo(F.net.hostId(),{t:"eh",id:n.eid,n:e,m:t?1:0});return}if(n.hp-=e,n.hitT=.15,!t&&i===Mt&&(G.hits++,Be.hit(),Pa=.15),n.hp>0)return;let s=i===Mt;if(n.dead=!0,n.spin=Se(-3,3),Ni(n.pos,n.kind==="boss"?2.4:n.kind==="bomber"?1.4:n.air?.8:1.2),!n.air)for(let o=0;o<20;o++)fn.emit(n.pos.x,n.pos.y+5,n.pos.z,{size:Se(20,40),life:Se(6,10),color:[.12,.11,.1],alpha:.6,spread:20,grow:1.5,rise:12,must:!0});let r=ir[n.kind].label||"BANDIT";if(s){G.comboT>0?G.combo++:G.combo=1,G.comboT=6;let o=ir[n.kind].pts*G.combo;G.score+=o,G.kills++,_i("blood"),G.kills>=5&&_i("ace"),G.kills>=10&&_i("ace2"),G.combo>=5&&_i("combo"),n.kind==="boss"&&_i("boss"),G.multi=G.t-G.lastKill<4?G.multi+1:1,G.lastKill=G.t,Ot(`${G.multi>=2?["","","DOUBLE KILL! ","TRIPLE KILL! ","MULTI KILL! "][Math.min(4,G.multi)]:""}${r} DOWN  +${o}${G.combo>1?"  \xD7"+G.combo:""}`),x.m.scav&&(x.hp=Math.min(x.maxHp,x.hp+8)),!F.on&&(n.air&&G.slowCd<=0||n.kind==="boss"||G.multi>=2)&&(G.slow=n.kind==="boss"?1.4:.5,G.slowCd=7),F.on&&(Mh(Mt),$n({t:"ek",eid:n.eid,by:i,kind:n.kind,pts:o}))}else{let o=ir[n.kind].pts;G.score+=o,Mh(i),Ot(`${ni(i)}: ${r} DOWN +${o}`),$n({t:"ek",eid:n.eid,by:i,kind:n.kind,pts:o})}qt.forEach(o=>{o.target===n&&(o.target=null)})}var Pa=0;function Ot(n,e){if(Li[0]&&Li[0].t===n){Li[0].life=2.6;return}Li.unshift({t:n,life:2.6,warn:e}),Li=Li.slice(0,4)}var Ea=new At,iS=new mn;function sS(n){let e=XM(),t=x.J,i=t.agility*x.m.agile*(Dn("overdrive")?1.4:1),s=gt(x.q),r=ts(x.q);Dn("overdrive")&&(e.ab=!0),x.I=e;let o=Math.asin(xt(r.y,-1,1)),a=Math.abs(s.y)>.8,l=e.pitch,c=e.roll,h=e.yaw;if(ce.control==="aim"&&!Rt)if(e.manual)oo();else{let T=Sh(),_=T.clone().applyQuaternion(Ea.copy(x.q).invert()),b=Math.acos(xt(-_.z,-1,1));if(_.z>.2)l=1,c=Math.sign(_.x||1);else{l=xt(_.y*5,-1,1);let L=xt(_.x*5,-1,1),C=xt(r.y*2.2,-1,1),D=xt(b/.2,0,1);c=es(C,L,D),h=-xt(_.x*3,-1,1)*.6}}x.pullUp=!1;let u=x.pos.clone().addScaledVector(x.vel,2.2),d=dn.height(u.x,u.z),f=dn.height(x.pos.x,x.pos.z);(u.y<d+60||x.pos.y-f<70)&&x.vel.y<5&&(x.pullUp=!0,ce.assist&&(l=1,c=xt(r.y*3,-1,1)));let p=new I(l*1.3*i,h*.5,c*2.7*i);ce.assist&&ce.control!=="aim"&&Math.abs(c)<.05&&!a&&Math.abs(o)<1.3&&(p.z+=o*1.4),x.input={...e,pitch:l,roll:c},x.rate.lerp(p,Math.min(1,n*7)),Ea.setFromEuler(iS.set(x.rate.x*n,x.rate.y*n,-x.rate.z*n,"XYZ")),x.q.multiply(Ea),a||(Ea.setFromAxisAngle(kn,-Math.sin(o)*.38*i*n*xt(x.speed/250,.6,1.2)),x.q.premultiply(Ea));let M=Math.hypot(x.pos.x,x.pos.z);if(x.out=M>Qn,M>Qn+400){let T=new I(-x.pos.x,0,-x.pos.z).normalize();x.q.rotateTowards(_h.setFromRotationMatrix(Cs.lookAt(Ua,T,kn)),.9*n),oo()}x.pos.y>4500&&x.q.rotateTowards(_h.setFromRotationMatrix(Cs.lookAt(Ua,s.clone().setY(-.4).normalize(),kn)),.5*n),x.q.normalize(),gt(x.q,s),x.ab=e.ab;let m=e.ab?1:e.brake?.15:.62;x.thr=es(x.thr,m,n*1.6);let g=330*t.speed*x.m.speed*(e.ab?1.28:1)*(Dn("overdrive")?1.45:1),y=es(150,g,x.thr)*(e.brake?.8:1);x.speed+=(y-x.speed)*.45*n-s.y*60*n,e.brake&&(x.speed-=40*n),x.speed=xt(x.speed,95,Dn("overdrive")?780:540),x.vel.copy(s).multiplyScalar(x.speed),x.pos.addScaledVector(x.vel,n);let v=dn.height(x.pos.x,x.pos.z),S=x.pos.y-v;if(x.alt=S,S<4){x.pos.y=v+4,Wm(!0);return}x.gunCd-=n,x.mslCd-=n,x.flareCd-=n,x.heat=Math.max(0,x.heat-n*.45),x.over&&x.heat<.3&&(x.over=!1);let A=Dn("minigun");if(e.gun&&!Dn("laser")&&!x.over&&x.gunCd<=0){x.gunCd=A?1/46:1/16,x.heat+=A?0:.032*x.m.heat,x.heat>=1&&(x.over=!0,Ot("GUN OVERHEAT",!0)),x.gunSide*=-1;let T=.0035,_=s.clone().add(new I(Se(-T,T),Se(-T,T),Se(-T,T))).normalize();x.lead&&s.angleTo(x.lead.clone().sub(x.pos))<.085&&_.lerp(x.lead.clone().sub(x.pos).normalize(),.9).normalize(),ii.add(x.pos.clone().addScaledVector(s,9).addScaledVector(ts(x.q),x.gunSide*1.2),_.multiplyScalar(1250).add(x.vel),"p",9*t.gun*x.m.gun*(A?1.7:1),Id),G.shots++,Be.gun()}if(x.mslT+=n*x.m.reload,x.mslT>6&&x.msl<x.mslMax&&(x.mslT=0,x.msl++,vi()),x.flareT+=n*x.m.flare,x.flareT>9&&x.flares<x.flareMax&&(x.flareT=0,x.flares++),G.t-x.lastHit>5&&x.hp<x.maxHp&&(x.hp=Math.min(x.maxHp,x.hp+n*1.2*x.m.regen)),x.rate.length()>1.1&&x.speed>200){let T=t.span;[-1,1].forEach(_=>{let b=x.pos.clone().addScaledVector(ts(x.q),_*(T+1)).addScaledVector(s,t.len*.2);fn.emit(b.x,b.y,b.z,{size:1.6,life:.7,color:[1,1,1],alpha:.45,grow:1.2,drag:0})})}x.hp<x.maxHp*.4&&Math.random()<.7&&fn.emit(x.pos.x,x.pos.y,x.pos.z,{size:4,life:2,color:[.2,.2,.2],alpha:.5,spread:2,grow:1.6})}function Wm(n){if(x.alive){if(ei.god&&!F.on){if(x.hp=x.maxHp,n){let e=gt(x.q);e.y=0,e.normalize(),x.pos.y+=60,x.q.setFromRotationMatrix(Cs.lookAt(x.pos,x.pos.clone().add(e),kn)),oo(),x.speed=Math.max(x.speed,220),Ot("GOD MODE: BOUNCED")}return}if(x.alive=!1,x.hp=0,Ni(x.pos,2),x.obj.visible=!1,x.deadT=0,Be.silence(),Ot(n?"CRASHED":"SHOT DOWN",!0),G.reason=n?"crash":"shot",F.on){let e=x.lastBy&&G.t-x.lastHit<12?x.lastBy:null;$n({t:"die",by:e,p:cr(x.pos)}),a0(Mt,e)}G.view==="first"&&Th("third",!0)}}function rS(n){let e=x.lock,t=ce.control==="aim"&&!Rt?Sh().clone():gt(x.q),i=null,s=.5;if(e.t&&!e.t.dead&&!e.t.remove){let a=e.t.pos.clone().sub(x.pos),l=t.angleTo(a);if(l<.6&&a.length()<3600){i=e.t,s=-1;for(let c of ct){if(c===e.t||c.dead)continue;let h=c.pos.clone().sub(x.pos),u=t.angleTo(h);if(h.length()<3600&&u<.12&&u<l*.4){i=c;break}}}}if(!i)for(let a of ct){if(a.dead)continue;let l=a.pos.clone().sub(x.pos),c=l.length(),h=t.angleTo(l);c<3600&&h<s&&(s=h,i=a)}if(i!==e.t&&(e.t=i,e.k=0,e.locked=!1),e.t){let a=e.locked;e.k+=n*x.m.lock*(Dn("barrage")?8:1),e.locked=e.k>.7,e.tick-=n,e.tick<=0&&(e.tick=e.locked?.5:.16,e.locked?Be.locked(!0):Be.lockTick()),!a&&e.locked&&Ot("LOCKED \u2014 FIRE! [SPACE]")}x.lead=null;let r=1e9,o=gt(x.q);for(let a of ct){if(a.dead)continue;let l=a.pos.clone().sub(x.pos),c=l.length();c>1600||o.angleTo(l)>.5||c<r&&(r=c,x.lead=a.pos.clone().addScaledVector(a.vel.clone().sub(x.vel),c/1250),x.leadT=a)}}function oS(){let n=gt(x.q),e=ct.filter(i=>!i.dead&&n.angleTo(i.pos.clone().sub(x.pos))<.6&&i.pos.distanceTo(x.pos)<3600);if(!e.length)return;let t=e.indexOf(x.lock.t);x.lock.t=e[(t+1)%e.length],x.lock.k=0,x.lock.locked=!1,Be.click()}var oh=bt(),Lm=bt();function Aa(n,e,t){oh.subVectors(t,e);let i=oh.lengthSq(),s=i?Lm.subVectors(n,e).dot(oh)/i:0;return s=xt(s,0,1),Lm.copy(e).addScaledVector(oh,s).distanceTo(n)}var no=n=>n.kind==="boss"?34:n.kind==="bomber"?26:n.air?16:10,Bn={overdrive:{icon:"\u26A1",name:"OVERDRIVE",sub:"Mach-melting speed + turn rate",col:"#4fd8ff",dur:15},minigun:{icon:"\u{1F525}",name:"MINIGUN",sub:"3\xD7 fire rate, no overheat, heavy rounds",col:"#ff8a2b",dur:14},laser:{icon:"\u{1F506}",name:"DEATH RAY",sub:"Hold fire to melt anything in front",col:"#ff3df2",dur:10},barrage:{icon:"\u{1F680}",name:"ENDLESS MISSILES",sub:"Unlimited missiles, instant lock",col:"#ffcf4a",dur:14},swarm:{icon:"\u{1F41D}",name:"SWARM",sub:"14 seeker missiles at every bandit",col:"#ffe25a",dur:0},shield:{icon:"\u{1F6E1}",name:"FORCE FIELD",sub:"Invulnerable \u2014 ram them out of the sky",col:"#5cff9d",dur:14},warp:{icon:"\u23F3",name:"TIME WARP",sub:"Everything else slows to a crawl",col:"#b58cff",dur:9},ghost:{icon:"\u{1F47B}",name:"STEALTH",sub:"Missiles can't track you, bullets miss",col:"#cfd6e0",dur:12},emp:{icon:"\u2622",name:"SHOCKWAVE",sub:"Wipes out everything nearby",col:"#ff4f5e",dur:0},repair:{icon:"\u{1F49A}",name:"FULL REPAIR",sub:"Hull, missiles and flares refilled",col:"#3dff8f",dur:0}},bd=Object.keys(Bn),Dm={overdrive:3,minigun:3,laser:2,barrage:3,swarm:3,shield:2,warp:2,ghost:2,emp:1,repair:2},Ui=[],Dn=n=>x&&x.pw&&x.pw[n]>0,Md={};function aS(n){if(Md[n])return Md[n];let e=document.createElement("canvas");e.width=e.height=128;let t=e.getContext("2d"),i=Bn[n];t.fillStyle="rgba(0,0,0,.35)",t.beginPath(),t.arc(64,64,54,0,7),t.fill(),t.strokeStyle=i.col,t.lineWidth=7,t.beginPath(),t.arc(64,64,54,0,7),t.stroke(),t.font='64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif',t.textAlign="center",t.textBaseline="middle",t.fillText(i.icon,64,70);let s=new Xt(e);return s.colorSpace=It,Md[n]=new Kn({map:s,depthTest:!0,fog:!1})}var ah={ring:new Wn(22,2.2,8,40),core:new Zo(9,1),halo:new Qt(30,20,14)};function lS(){let n=0;bd.forEach(t=>n+=Dm[t]);let e=Math.random()*n;for(let t of bd)if(e-=Dm[t],e<=0)return t;return"repair"}function qm(n,e){n=n||lS();let t=new Le(Bn[n].col),i=new Ft,s=(c,h)=>{let u=new qe(c,new Wt({color:t,transparent:!0,opacity:h,blending:$t,depthWrite:!1,fog:!1}));return i.add(u),u},r=s(ah.ring,.95),o=s(ah.ring,.6);o.rotation.y=Math.PI/2;let a=s(ah.core,.85);s(ah.halo,.12);let l=new Ti(aS(n));if(l.scale.set(34,34,1),l.position.y=0,i.add(l),!e){let c=gt(x.q);e=x.pos.clone().addScaledVector(c,Se(900,1700)).add(new I(Se(-700,700),Se(-150,250),Se(-700,700)))}e.y=Math.max(e.y,dn.height(e.x,e.z)+160),i.position.copy(e),ke.add(i),Ui.push({kind:n,obj:i,pos:i.position,life:40,r1:r,r2:o,core:a,t:Se(0,6)})}function cS(n){let e=n.kind,t=Bn[e];Be.locked(!0),setTimeout(()=>Be.locked(!0),90);for(let i=0;i<40;i++)wn.emit(n.pos.x,n.pos.y,n.pos.z,{size:Se(6,14),life:Se(.4,.9),color:new Le(t.col).toArray(),alpha:1,spread:160,drag:2,grow:1});if(Ps(`${t.icon} ${t.name}`,t.sub),Ot(`${t.icon} ${t.name}!`),G.score+=50,t.dur&&(x.pw[e]=Math.max(x.pw[e]||0,0)+t.dur),e==="repair"&&(x.hp=x.maxHp,x.msl=x.mslMax,x.flares=x.flareMax,x.heat=0,x.over=!1,vi()),e==="swarm"){let i=ct.filter(s=>!s.dead).sort((s,r)=>s.pos.distanceTo(x.pos)-r.pos.distanceTo(x.pos));for(let s=0;s<14;s++){let r=i.length?i[s%i.length]:null;si.push({t:s*.07,f:()=>{if(x.alive){let o=Ba(x,r&&!r.dead?r:null,"p");o.mesh.scale.setScalar(.7),o.swarm=!0}}})}}e==="emp"&&hS(),e==="barrage"&&(x.msl=x.mslMax,vi()),Xm()}var Fa=[];function hS(){let n=x.pos.clone();Be.boom(0),x.shake=1.4,G.slow=.8,G.slowCd=4;let e=new qe(new Wn(1,.06,8,64),new Wt({color:"#ffd0d6",transparent:!0,blending:$t,depthWrite:!1,fog:!1}));e.rotation.x=Math.PI/2,e.position.copy(n);let t=new qe(new Qt(1,32,20),new Wt({color:"#ff6a7a",transparent:!0,opacity:.35,blending:$t,depthWrite:!1,side:In,fog:!1}));t.position.copy(n),ke.add(e,t),Fa.push({ring:e,ball:t,t:0});let i=Na[zm++%Na.length];i.l.position.copy(n),i.l.intensity=2e6,i.t=1,ct.forEach(s=>{if(s.dead)return;let r=s.pos.distanceTo(n);r<2400&&si.push({t:r/2400*.9,f:()=>As(s,s.kind==="boss"?1100:99999,!0)})}),qt.forEach(s=>{s.owner==="e"&&(s.life=0)})}var bs=null;function vh(n,e,t){if(!bs){bs=new Ft;let i=(s,r,o)=>{let a=new qe(new jt(s,s,1,10,1,!0).rotateX(Math.PI/2).translate(0,0,.5),new Wt({color:r,transparent:!0,opacity:o,blending:$t,depthWrite:!1,fog:!1}));bs.add(a)};i(.9,"#ffffff",1),i(2.4,"#ff3df2",.55),i(6,"#ff3df2",.18),ke.add(bs)}bs.visible=n,n&&(bs.position.copy(e),bs.lookAt(t),bs.scale.set(1+Math.random()*.3,1+Math.random()*.3,e.distanceTo(t)))}function uS(n,e){for(let s in x.pw)x.pw[s]>0&&(x.pw[s]-=n,x.pw[s]<=0&&(x.pw[s]=0,Ot(`${Bn[s].icon} ${Bn[s].name} ENDED`,!0)));if(Ui=Ui.filter(s=>(s.t+=n,s.life-=n,s.r1.rotation.x+=n*1.6,s.r1.rotation.y+=n*1.1,s.r2.rotation.z+=n*2.2,s.core.rotation.y+=n*2,s.core.scale.setScalar(1+Math.sin(s.t*5)*.12),s.obj.position.y+=Math.sin(s.t*1.5)*.25,s.life<5&&(s.obj.visible=Math.sin(s.t*20)>0),x.alive&&s.pos.distanceTo(x.pos)<55?(cS(s),ke.remove(s.obj),!1):s.life<=0?(ke.remove(s.obj),!1):!0)),Fa=Fa.filter(s=>{s.t+=n;let r=s.t*2700;return s.ring.scale.set(r,r,r*1.5),s.ball.scale.setScalar(r*.9),s.ring.material.opacity=Math.max(0,1-s.t/.95),s.ball.material.opacity=Math.max(0,.35*(1-s.t/.95)),s.t>1?(ke.remove(s.ring,s.ball),!1):!0}),Dn("shield")){x.shieldMesh.visible=!0,x.shieldMesh.material.uniforms.uT.value=G.t,x.shieldMesh.material.uniforms.uHit.value=x.shieldHit||0,x.shieldHit=Math.max(0,(x.shieldHit||0)-n*2);for(let s of ct)!s.dead&&s.air&&s.pos.distanceTo(x.pos)<48+no(s)&&(As(s,99999,!0),Ot("RAMMED!"))}else x.shieldMesh&&(x.shieldMesh.visible=!1);let t=gt(x.q);if(Dn("laser")&&e&&e.gun&&x.alive){let s=x.pos.clone().addScaledVector(t,10),r=x.pos.clone().addScaledVector(t,3200);for(let o=100;o<3200;o+=100){let a=x.pos.clone().addScaledVector(t,o);if(a.y<dn.height(a.x,a.z)){r.copy(a);break}}for(let o of ct)!o.dead&&Aa(o.pos,s,r)<no(o)+10&&(As(o,420*n,!0),Math.random()<.5&&wn.emit(o.pos.x,o.pos.y,o.pos.z,{size:Se(8,16),life:.3,color:[1,.5,1],alpha:1,spread:40}));wn.emit(r.x,r.y,r.z,{size:Se(10,20),life:.25,color:[1,.6,1],alpha:1,spread:30}),vh(!0,s,r),Math.random()<n*20&&Be.gun()}else vh(!1)}function Xm(){let n=ie("#pw");if(!n||!x)return;let e=bd.filter(t=>x.pw[t]>0);[...n.children].forEach(t=>{e.includes(t.dataset.k)||t.remove()}),e.forEach(t=>{let i=n.querySelector(`[data-k="${t}"]`);i||(i=document.createElement("div"),i.className="pwi",i.dataset.k=t,i.style.setProperty("--c",Bn[t].col),i.innerHTML=`<b>${Bn[t].icon}</b><span>${Bn[t].name}</span><em></em><i></i>`,n.appendChild(i)),i.querySelector("i").style.width=Math.min(100,x.pw[t]/Bn[t].dur*100).toFixed(1)+"%",i.querySelector("em").textContent=Math.ceil(x.pw[t])+"s",i.classList.toggle("low",x.pw[t]<3)})}function Ym(n){if(ei.ammo&&!F.on&&x&&x.alive){let i=x.msl;x.msl=x.mslMax,x.flares=x.flareMax,x.heat=0,x.over=!1,i!==x.msl&&vi()}G.t+=n,x.alive?(sS(n),rS(n)):x.deadT+=n,Qi&&TS(n);let e=Dn("warp")?n*.3:n;uS(n,x.I),Dn("ghost")&&qt.forEach(i=>{i.owner==="e"&&i.target===x&&(i.target=null)}),ct.forEach(i=>{if(F.on&&!i.net){let s=x;x=CS(i,s,e),Im(i,e),x=s}else Im(i,e)}),F.mates.forEach(i=>n0(i,n));let t=bt();ii.list=ii.list.filter(i=>{let s=i.owner==="p"?n:e;if(i.life-=s,i.life<=0)return!1;if(t.copy(i.p).addScaledVector(i.v,s),i.owner==="w"){for(let r of ct)if(!r.dead&&Aa(r.pos,i.p,t)<no(r))return As(r,i.dmg,!1,"wing"),!1}else if(i.owner==="p"){for(let r of ct)if(!r.dead&&Math.abs(r.pos.x-i.p.x)<260&&Aa(r.pos,i.p,t)<no(r))return As(r,i.dmg),wn.emit(t.x,t.y,t.z,{size:6,life:.25,color:[1,.8,.4],alpha:1,spread:20}),!1}else{if(i.owner==="e"&&x.alive&&Aa(x.pos,i.p,t)<(Dn("ghost")?1.5:9))return yh(i.dmg,"e"),!1;if(i.owner==="e"&&F.on){for(let r of F.mates.values())if(r.alive&&Aa(r.pos,i.p,t)<9)return F.dmgOut[r.pid]=(F.dmgOut[r.pid]||0)+i.dmg,!1}}return t.y<dn.height(t.x,t.z)?(fn.emit(t.x,t.y+2,t.z,{size:6,life:1.4,color:[.82,.66,.45],alpha:.6,spread:6,grow:1.5,vy:8}),!1):(i.p.copy(t),!0)}),qt=qt.filter(i=>{let s=n;{let r=i.owner==="p"?s:e,o=i.owner==="p"||i.owner==="x"&&i.by!=="e";i.life-=r,i.armed-=r,i.speed=Math.min(o?780:560,i.speed+420*r);let a=i.target,l=null;if(a&&a.pos&&!a.remove&&(a.life===void 0||a.life>0)&&(l=a.pos.clone(),a.vel&&l.addScaledVector(a.vel,xt(l.distanceTo(i.pos)/i.speed,0,2)*.6)),l){let u=l.sub(i.pos).normalize(),d=i.dir.angleTo(u),f=(i.owner==="p"?2.7*x.m.seeker:o?2.7:1.5)*r;d>1e-4&&i.dir.lerp(u,Math.min(1,f/d)).normalize()}i.owner==="p"&&a&&a.obj&&a.air&&!a.net&&!a.dead&&!a.flared&&i.pos.distanceTo(a.pos)<900&&a.state==="evade"&&Math.random()<r*.6&&(i.target=nS(a),a.flared=!0),i.pos.addScaledVector(i.dir,i.speed*r),i.mesh.position.copy(i.pos),i.mesh.quaternion.setFromRotationMatrix(Cs.lookAt(Ua,i.dir,kn));let c=Dd.copy(i.pos).addScaledVector(i.dir,-2);wn.emit(c.x,c.y,c.z,{size:3.2,life:.12,color:[1,.75,.4],alpha:1,grow:-2}),fn.emit(c.x,c.y,c.z,{size:2.6,life:3.2,color:[.9,.9,.88],alpha:.5,spread:1,grow:1.5,drag:1});let h=i.life<=0||i.pos.y<dn.height(i.pos.x,i.pos.z);if(!h&&i.armed<=0){if(i.owner==="p"){for(let u of ct)if(!u.dead&&u.pos.distanceTo(i.pos)<no(u)+10){u.pilot||(As(u,u.kind==="boss"?320:u.kind==="bomber"?260:999,!0),i.auth=!0),h=!0;break}}else x.alive&&x.pos.distanceTo(i.pos)<20&&(i.owner==="e"||(i.target===x||!i.target)&&!(F.mode==="coop"&&i.by!=="e"))?(yh(i.owner==="x"?i.dmg:(i.dmg||42)*is[ce.diff].dmg,i.by),h=!0,i.auth=!0):a&&(a.mate||a.net)&&!a.dead&&a.pos.distanceTo(i.pos)<(a.net?no(a)+10:20)&&(h=!0);!h&&a&&a.life!==void 0&&a.pos.distanceTo(i.pos)<15&&(h=!0)}return h?(i.auth&&F.on&&$n({t:"mx",id:i.id}),Ni(i.pos,i.swarm?.45:.6),ke.remove(i.mesh),!1):!0}}),Yn=Yn.filter(i=>(i.life-=n,i.vel.y-=30*n,i.vel.multiplyScalar(Math.exp(-.6*n)),i.pos.addScaledVector(i.vel,n),wn.emit(i.pos.x,i.pos.y,i.pos.z,{size:7,life:.15,color:[1,.9,.7],alpha:1,grow:-1}),fn.emit(i.pos.x,i.pos.y,i.pos.z,{size:3,life:1.6,color:[.95,.95,.95],alpha:.35,grow:1.4}),i.life>0)),ct=ct.filter(i=>i.remove?(ke.remove(i.obj),x.lock.t===i&&(x.lock.t=null),!1):!0),si=si.filter(i=>(i.t-=n,i.t<=0?(i.f(),!1):!0)),G.comboT-=n,!F.on&&x.alive&&!ct.length&&G.mode==="play"&&!G.clearing&&dS(),F.on&&F.mode==="coop"&&F.host&&G.mode==="play"&&!G.clearing&&G.wave>0&&!ct.some(i=>!i.net)&&DS(),!x.alive&&x.deadT>(F.on?4.5:3.2)&&G.mode==="play"&&(F.on?IS():Jm(G.reason))}function dS(){G.touched!==G.wave&&_i("clean"),ce.sky==="night"&&_i("night"),G.wave>=5&&_i("w5"),G.wave>=10&&_i("w10"),G.wave>=15&&_i("w15"),G.clearing=!0;let n=250*G.wave;G.score+=n,Ps(`WAVE ${G.wave} CLEAR`,`+${n} bonus`),Be.win(),x.hp=Math.min(x.maxHp,x.hp+x.maxHp*.35),x.msl=x.mslMax,x.flares=x.flareMax,vi(),G.baseHp=Math.min(100,G.baseHp+10),si.push({t:2.4,f:fS})}function Eh(){G.wave++,G.clearing=!1,JM(G.wave);let n=G.spec;Ps(`WAVE ${G.wave}: ${n.name}`,n.obj),ie("#obj").textContent=n.obj,F.on&&$n({t:"wave",w:G.wave,name:n.name,obj:n.obj})}var Ed=[];function fS(){if(!x.alive)return;G.mode="perk",document.pointerLockElement&&document.exitPointerLock(),Be.silence(),document.body.classList.remove("playing"),Ed=qM.filter(e=>e[0]!=="salvo"||x.m.salvo<2).sort(()=>Math.random()-.5).slice(0,3),ie("#perkCards").innerHTML=Ed.map((e,t)=>`<button class="pcard" data-i="${t}" style="--d:${t*.08}s"><i>${e[1]}</i><b>${e[2]}</b><span>${e[3]}</span><small>${t+1}</small></button>`).join(""),ie("#perkWave").textContent=`Wave ${G.wave+1}: ${Vm(G.wave+1).name}`,ie("#perk").classList.add("on")}function Od(n){let e=Ed[n];if(!e||G.mode!=="perk")return;Be.click();let t=x.m;({gun:()=>t.gun*=1.3,lock:()=>t.lock*=1.8,pylon:()=>{x.mslMax+=3,x.msl=x.mslMax,t.reload*=1.4},hull:()=>{x.maxHp+=35,x.hp=x.maxHp},flare:()=>{x.flareMax+=6,x.flares=x.flareMax,t.flare*=2},engine:()=>t.speed*=1.12,agile:()=>t.agile*=1.15,cool:()=>t.heat*=.6,seeker:()=>t.seeker*=1.35,regen:()=>t.regen*=3,scav:()=>t.scav=1,salvo:()=>t.salvo=2})[e[0]](),x.perks.push(e),vi(),ie("#perks").innerHTML=x.perks.map(i=>`<i title="${i[2]}">${i[1]}</i>`).join(""),ie("#perk").classList.remove("on"),G.mode="play",document.body.classList.add("playing"),ce.control==="aim"&&!Rt&&lr(),Ot(e[2].toUpperCase()+" EQUIPPED"),si.push({t:1.5,f:Eh})}ie("#perkCards").onclick=n=>{let e=n.target.closest(".pcard");e&&Od(+e.dataset.i)};function Th(n,e){G.view=n,Nn.visible=n==="first"&&x&&x.alive,x&&(x.obj.visible=n!=="first"&&x.alive),e||(ce.view=n,wa())}function wh(){Th(G.view==="first"?"third":"first"),Ot(G.view==="first"?"COCKPIT VIEW":"CHASE VIEW")}function pS(n){if(window.__camFreeze)return;if(G.mode==="menu"){innerWidth<=760?et.setViewOffset(innerWidth,innerHeight,0,innerHeight*.26,innerWidth,innerHeight):et.clearViewOffset();let i=performance.now()/1e3*.12,s=un.position;et.position.set(s.x+Math.sin(i)*34,s.y+7+Math.sin(i*.7)*3,s.z+Math.cos(i)*34),et.up.set(0,1,0),et.lookAt(s.x+(innerWidth>900?-6:0),s.y,s.z),et.fov=innerWidth<=760?58:45,et.updateProjectionMatrix();return}if(et.view&&et.clearViewOffset(),!x.alive){let i=x.deadT*.4;et.position.lerp(x.pos.clone().add(new I(Math.sin(i)*160,70,Math.cos(i)*160)),n*2),et.up.set(0,1,0),et.lookAt(x.pos);return}let e=x.shake*(G.view==="first"?.25:.9);x.shake*=Math.exp(-n*4);let t=xt(1.1/et.aspect,1,1.7);if(G.view==="first")et.position.copy(x.pos).add(new I(0,Nn.userData.eyeY??1.25,Nn.userData.eyeZ??-x.J.len*.26).applyQuaternion(x.q)),et.quaternion.copy(x.q),et.fov=es(et.fov,74+(x.ab?6:0),n*3);else if(ce.control==="aim"&&!Rt){let i=Sh();x.camQ.setFromRotationMatrix(Cs.lookAt(Ua,i,kn));let s=new I(0,(4.5+x.J.len*.12)*t,(19+x.J.len*.6)*t).applyQuaternion(x.camQ);et.position.copy(x.pos).add(s),et.quaternion.copy(x.camQ),et.rotateX(-.05),et.fov=es(et.fov,64+xt((x.speed-250)*.05,0,12)+(x.ab?4:0),n*3)}else{x.camQ.slerp(x.q,Math.min(1,n*4.5));let i=new I(0,(5+x.J.len*.12)*t,(20+x.J.len*.55)*t).applyQuaternion(x.camQ);et.position.copy(x.pos).add(i),et.quaternion.copy(x.camQ),et.rotateX(-.09),et.fov=es(et.fov,66+xt((x.speed-250)*.05,0,12)+(x.ab?4:0),n*3)}e>.01&&et.position.add(new I(Se(-1,1),Se(-1,1),Se(-1,1)).multiplyScalar(e)),et.updateProjectionMatrix()}var sr=ie("#hud"),$m=sr.getContext("2d"),on=0,Gt=0,Ia=1,rr="#3dff8f",ti="#ff4f5e",nr="#ffcf4a",io="#7fd0ff",lh=bt(),mS=new At;function Ts(n){return lh.copy(n).project(et),{x:(lh.x+1)/2*on,y:(1-lh.y)/2*Gt,front:lh.z<1}}function dh(n,e,t,i,s=1){let r=e.clone().sub(et.position).applyQuaternion(mS.copy(et.quaternion).invert()),o=Math.atan2(-r.y,r.x),a=on/2,l=Gt/2;n.save(),n.translate(a+Math.cos(o)*i,l+Math.sin(o)*i),n.rotate(o),n.fillStyle=t,n.beginPath(),n.moveTo(12*s,0),n.lineTo(-8*s,-8*s),n.lineTo(-8*s,8*s),n.closePath(),n.fill(),n.restore()}function gS(n,e){let t=$m;if(t.setTransform(Ia,0,0,Ia,0,0),t.clearRect(0,0,on,Gt),G.mode!=="play"&&G.mode!=="paused")return;t.lineWidth=2,t.font='600 12px "Share Tech Mono",monospace',t.textBaseline="middle";let i=gt(x.q),s=on/2,r=Gt/2,o=Math.min(on,Gt);if(x.alive){let a=Ts(x.pos.clone().addScaledVector(i,700));if(a.front){t.strokeStyle=x.over?ti:rr,t.beginPath(),t.arc(a.x,a.y,16,0,7),t.stroke(),t.beginPath();for(let[f,p]of[[-28,-20],[20,28]])t.moveTo(a.x+f,a.y),t.lineTo(a.x+p,a.y),t.moveTo(a.x,a.y+f),t.lineTo(a.x,a.y+p);t.stroke(),t.fillStyle=t.strokeStyle,t.fillRect(a.x-1.5,a.y-1.5,3,3),Pa>0&&(t.strokeStyle="#fff",t.beginPath(),[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([f,p])=>{t.moveTo(a.x+f*8,a.y+p*8),t.lineTo(a.x+f*15,a.y+p*15)}),t.stroke())}if(ce.control==="aim"&&!Rt){let f=Ts(x.pos.clone().addScaledVector(Sh(),2e3));f.front&&(t.strokeStyle="rgba(255,255,255,.9)",t.lineWidth=1.5,t.beginPath(),t.arc(f.x,f.y,7,0,7),t.stroke(),t.fillStyle="#fff",t.fillRect(f.x-1,f.y-1,2,2),a.front&&Math.hypot(f.x-a.x,f.y-a.y)>24&&(t.strokeStyle="rgba(255,255,255,.25)",t.setLineDash([2,6]),t.beginPath(),t.moveTo(f.x,f.y),t.lineTo(a.x,a.y),t.stroke(),t.setLineDash([])))}else if(ce.control==="stick"&&!Rt&&On.moved){let f=s+On.x*on/2,p=r+On.y*Gt/2;t.strokeStyle="rgba(61,255,143,.5)",t.beginPath(),t.arc(f,p,6,0,7),t.stroke()}if(G.view==="first"){let f=ts(x.q),p=Math.atan2(-f.y,Gm(x.q).y),M=Math.asin(xt(i.y,-1,1)),m=Gt/(et.fov*Math.PI/180);t.save(),t.translate(s,r),t.rotate(p),t.strokeStyle="rgba(61,255,143,.75)",t.fillStyle="rgba(61,255,143,.75)",t.textAlign="left",t.lineWidth=1.5;for(let g=-60;g<=60;g+=10){let y=(M*180/Math.PI-g)*m*Math.PI/180;if(Math.abs(y)>Gt*.32)continue;let v=g===0?260:90;g<0&&t.setLineDash([8,6]),t.beginPath(),t.moveTo(-v,y),t.lineTo(-40,y),t.moveTo(40,y),t.lineTo(v,y),t.stroke(),t.setLineDash([]),g&&t.fillText(Math.abs(g),v+6,y)}t.restore()}Ui.forEach(f=>{let p=Ts(f.pos),M=f.pos.distanceTo(x.pos),m=Bn[f.kind].col;if(!p.front||p.x<0||p.y<0||p.x>on||p.y>Gt){M<2600&&dh(t,f.pos,m,o*.38,.9);return}t.strokeStyle=m,t.lineWidth=2,t.beginPath(),t.arc(p.x,p.y,16,0,7),t.stroke(),t.fillStyle=m,t.textAlign="center",t.font='700 11px "Share Tech Mono",monospace',t.fillText(Bn[f.kind].name+"  "+Math.round(M)+"m",p.x,p.y-26),t.font='600 12px "Share Tech Mono",monospace'});let l=Oa.userData.center,c=Ts(l);if(c.front&&c.x>0&&c.x<on&&c.y>0&&c.y<Gt&&(t.strokeStyle=io,t.lineWidth=1.5,t.strokeRect(c.x-10,c.y-10,20,20),t.fillStyle=io,t.textAlign="center",t.fillText("BASE",c.x,c.y-18)),ct.forEach(f=>{if(f.dead)return;let p=Ts(f.pos),M=f.pos.distanceTo(x.pos),m=x.lock,g=m.t===f,y=f.kind==="bomber"||f.kind==="boss";if(!p.front||p.x<0||p.y<0||p.x>on||p.y>Gt){dh(t,f.pos,g?ti:y?nr:"rgba(255,120,100,.8)",o*.42,y?1.4:1);return}let v=xt(1600/M*14*(y?1.8:1),12,y?60:36);if(t.strokeStyle=g?m.locked?ti:nr:f.air?"rgba(255,255,255,.85)":"rgba(255,190,120,.9)",t.lineWidth=g?2.5:1.6,g&&!m.locked){t.save(),t.translate(p.x,p.y),t.rotate(e*4);let T=1.6-Math.min(1,m.k/.7)*.6;t.strokeRect(-v*T,-v*T,v*2*T,v*2*T),t.restore()}else g&&(t.beginPath(),t.moveTo(p.x,p.y-v*1.3),t.lineTo(p.x+v*1.3,p.y),t.lineTo(p.x,p.y+v*1.3),t.lineTo(p.x-v*1.3,p.y),t.closePath(),t.stroke(),t.fillStyle=ti,t.textAlign="center",t.fillText("LOCK",p.x,p.y-v*1.3-12));if(f.air){t.beginPath();for(let[T,_]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.moveTo(p.x+T*v,p.y+_*v*.45),t.lineTo(p.x+T*v,p.y+_*v),t.lineTo(p.x+T*v*.45,p.y+_*v);t.stroke()}else t.beginPath(),t.moveTo(p.x,p.y-v),t.lineTo(p.x+v,p.y),t.lineTo(p.x,p.y+v),t.lineTo(p.x-v,p.y),t.closePath(),t.stroke();f.hitT>0&&(t.fillStyle="rgba(255,255,255,.5)",t.fillRect(p.x-v,p.y-v,v*2,v*2)),t.fillStyle="rgba(255,255,255,.85)",t.textAlign="left",t.fillText((M/1e3).toFixed(1)+"km",p.x+v+6,p.y+v-4);let S=f.name||ir[f.kind].label;S&&(t.fillStyle=y||f.kind==="ace"?nr:"rgba(255,190,120,.95)",t.fillText(S,p.x+v+6,p.y-v+6));let A=Math.max(0,f.hp)/f.maxHp;t.fillStyle="rgba(0,0,0,.4)",t.fillRect(p.x-v,p.y+v+5,v*2,3),t.fillStyle=A>.5?rr:A>.25?nr:ti,t.fillRect(p.x-v,p.y+v+5,v*2*A,3)}),x.lead){let f=Ts(x.lead);f.front&&(t.strokeStyle=rr,t.lineWidth=2,t.beginPath(),t.arc(f.x,f.y,9,0,7),t.stroke(),t.beginPath(),t.arc(f.x,f.y,2,0,7),t.fillStyle=rr,t.fill())}BS(t,o,e);let h=qt.filter(f=>(f.owner==="e"||f.owner==="x")&&f.target===x);h.length&&(x.warnT-=n,x.warnT<=0&&(x.warnT=.55,Be.warn()),Math.floor(e*4)%2&&(t.fillStyle=ti,t.font='700 22px "Orbitron",sans-serif',t.textAlign="center",t.fillText(Rt?"\u26A0 MISSILE \u2014 HIT FLR":"\u26A0 MISSILE \u2014 PRESS F FOR FLARES",s,Gt*.26)),h.forEach(f=>{let p=Ts(f.pos);p.front&&p.x>0&&p.x<on&&p.y>0&&p.y<Gt?(t.strokeStyle=ti,t.lineWidth=2,t.beginPath(),t.arc(p.x,p.y,14,0,7),t.stroke()):dh(t,f.pos,ti,o*.3,1.4)})),x.pullUp&&(x.pullT-=n,x.pullT<=0&&(x.pullT=.7,Be.pullup()),Math.floor(e*3)%2&&(t.fillStyle=ti,t.font='700 26px "Orbitron",sans-serif',t.textAlign="center",t.fillText(ce.assist?"AUTO PULL-UP":"PULL UP",s,Gt*.68))),x.out&&(t.fillStyle=nr,t.font='700 18px "Orbitron",sans-serif',t.textAlign="center",t.fillText("LEAVING COMBAT AREA \u2014 TURN BACK",s,Gt*.2)),t.font='600 12px "Share Tech Mono",monospace',t.lineWidth=1.5;let u=Rt?Math.min(150,on*.18):Math.min(340,on*.5-92),d=Rt?r-44:r;Nm(t,s-u,d,Math.round(x.speed*1.94),"KTS",-1),Nm(t,s+u,d,Math.round(x.pos.y*3.28),"ALT",1,`R ${Math.round(x.alt*3.28)}`),(!Rt||on>700)&&xS(t,s,74)}if(t.textAlign="center",Li.forEach((a,l)=>{a.life-=n||.016,!(a.life<=0)&&(t.globalAlpha=Math.min(1,a.life*2),t.fillStyle=a.warn?ti:"#fff",t.font=`700 ${l?15:20}px "Orbitron",sans-serif`,t.fillText(a.t,s,Gt*.36-l*24))}),t.globalAlpha=1,Li=Li.filter(a=>a.life>0),x.hitFlash>0){x.hitFlash=Math.max(0,x.hitFlash-n*1.4);let a=t.createRadialGradient(s,r,o*.3,s,r,o*.8);a.addColorStop(0,"rgba(255,40,40,0)"),a.addColorStop(1,`rgba(255,40,40,${x.hitFlash*.55})`),t.fillStyle=a,t.fillRect(0,0,on,Gt)}G.slow>0&&(t.fillStyle="rgba(255,255,255,.04)",t.fillRect(0,0,on,Gt)),Pa=Math.max(0,Pa-n),_S(t),yS()}function Nm(n,e,t,i,s,r,o){let a=Rt?84:Math.min(220,Gt*.42),l=66;n.save(),n.translate(e,t),n.strokeStyle="rgba(61,255,143,.55)",n.fillStyle="rgba(61,255,143,.85)",n.textAlign=r<0?"right":"left",n.beginPath(),n.rect(r<0?-l:0,-a/2,l,a),n.clip();let c=s==="ALT"?500:50,h=44;for(let d=Math.floor(i/c)-3;d<=Math.floor(i/c)+3;d++){let f=(i-d*c)/c*h;d<0||(n.beginPath(),n.moveTo(0,f),n.lineTo(r*12,f),n.stroke(),n.fillText(d*c,r*16,f))}n.restore(),n.save(),n.translate(e,t),n.fillStyle="rgba(8,10,8,.75)",n.strokeStyle=rr,n.lineWidth=1.5;let u=r<0?-l-10:0;n.fillRect(u,-14,l+10,28),n.strokeRect(u,-14,l+10,28),n.fillStyle="#fff",n.font='700 15px "Share Tech Mono",monospace',n.textAlign="center",n.fillText(i,u+(l+10)/2,0),n.fillStyle=rr,n.font='600 10px "Share Tech Mono",monospace',n.fillText(s,u+(l+10)/2,-a/2-12),o&&n.fillText(o,u+(l+10)/2,a/2+12),n.restore()}function xS(n,e,t){let i=gt(x.q),s=(Math.atan2(i.x,-i.z)*180/Math.PI+360)%360,r=300,o=4;n.save(),n.translate(e,t),n.beginPath(),n.rect(-r/2,-16,r,40),n.clip(),n.strokeStyle="rgba(61,255,143,.6)",n.fillStyle="rgba(61,255,143,.85)",n.textAlign="center",n.lineWidth=1.5;for(let a=Math.floor((s-40)/5)*5;a<=s+40;a+=5){let l=(a-s)*o,c=(a+360)%360;n.beginPath(),n.moveTo(l,4),n.lineTo(l,c%10?9:13),n.stroke(),c%30===0&&n.fillText({0:"N",90:"E",180:"S",270:"W"}[c]||String(c/10).padStart(2,"0"),l,-6)}n.restore(),n.fillStyle="#fff",n.beginPath(),n.moveTo(e,t+15),n.lineTo(e-6,t+24),n.lineTo(e+6,t+24),n.fill(),n.font='700 12px "Share Tech Mono",monospace',n.textAlign="center",n.fillText(String(Math.round(s)).padStart(3,"0")+"\xB0",e,t+34)}function _S(n){let e=Rt?52:74,t=on-e-18,i=Rt?e+70:Gt-e-18,s=5e3,r=gt(x.q),o=Math.atan2(r.x,-r.z);n.save(),n.translate(t,i),n.fillStyle="rgba(8,12,8,.62)",n.beginPath(),n.arc(0,0,e,0,7),n.fill(),n.strokeStyle="rgba(61,255,143,.35)",n.lineWidth=1,[1,.66,.33].forEach(u=>{n.beginPath(),n.arc(0,0,e*u,0,7),n.stroke()}),n.beginPath(),n.moveTo(-e,0),n.lineTo(e,0),n.moveTo(0,-e),n.lineTo(0,e),n.stroke();let a=performance.now()/1e3*2%(Math.PI*2);if(n.createConicGradient){let u=n.createConicGradient(a-.6,0,0);u.addColorStop(0,"rgba(61,255,143,0)"),u.addColorStop(.1,"rgba(61,255,143,.22)"),u.addColorStop(.1001,"rgba(61,255,143,0)"),n.fillStyle=u,n.beginPath(),n.arc(0,0,e,0,7),n.fill()}let l=u=>{let d=u.x-x.pos.x,f=u.z-x.pos.z,p=Math.atan2(d,-f)-o,M=Math.min(1,Math.hypot(d,f)/s)*e;return[Math.sin(p)*M,-Math.cos(p)*M]},[c,h]=l(Oa.userData.center);n.fillStyle=io,(F.mode!=="duel"||!F.on)&&n.fillRect(c-4,h-4,8,8),F.mates.forEach(u=>{if(!u.alive)return;let[d,f]=l(u.pos);n.fillStyle="#7fd0ff",n.beginPath(),n.arc(d,f,4,0,7),n.fill()}),Ui.forEach(u=>{let[d,f]=l(u.pos);n.fillStyle=Bn[u.kind].col,n.beginPath(),n.moveTo(d,f-5),n.lineTo(d+5,f),n.lineTo(d,f+5),n.lineTo(d-5,f),n.fill()}),ct.forEach(u=>{if(u.dead)return;let[d,f]=l(u.pos);n.fillStyle=u===x.lock.t?ti:u.air?"#ff8a6a":"#ffb070",u.air?(n.beginPath(),n.arc(d,f,u.kind==="boss"||u.kind==="bomber"?5.5:3.5,0,7),n.fill()):n.fillRect(d-3,f-3,6,6)}),qt.forEach(u=>{let[d,f]=l(u.pos);n.fillStyle=u.owner==="e"?ti:nr,n.beginPath(),n.arc(d,f,2,0,7),n.fill()}),n.fillStyle=rr,n.beginPath(),n.moveTo(0,-7),n.lineTo(5,6),n.lineTo(0,3),n.lineTo(-5,6),n.closePath(),n.fill(),n.restore()}var Um=0;function yS(){let n=performance.now();if(n-Um<120)return;Um=n,Xm(),F.on&&kS(),ie("#sScore").textContent=G.score.toLocaleString(),ie("#sWave").textContent=G.wave,ie("#sLeft").textContent=ct.filter(t=>!t.dead).length,ie("#sCombo").textContent=G.combo>1&&G.comboT>0?"\xD7"+G.combo:"";let e=Math.max(0,x.hp/x.maxHp);ie("#hpBar").style.width=e*100+"%",ie("#hpBar").style.background=e>.5?"var(--acc)":e>.25?"#ffcf4a":"#ff4f5e",ie("#hpTxt").textContent=Math.round(e*100)+"%",ie("#heat").style.width=x.heat*100+"%",ie("#heat").style.background=x.over?"#ff4f5e":x.heat>.7?"#ffcf4a":"var(--acc)",ie("#flr").textContent=x.flares,ie("#thr").style.height=x.thr*100+"%",ie("#thr").classList.toggle("ab",!!x.ab),ie("#baseBar").style.width=G.baseHp+"%",ie("#baseBar").style.background=G.baseHp>50?"#7fd0ff":G.baseHp>25?"#ffcf4a":"#ff4f5e",ie("#baseTxt").textContent=Math.round(G.baseHp)+"%"}function vi(){ie("#msl").innerHTML=Array.from({length:x.mslMax},(n,e)=>`<i class="${e<x.msl?"on":""}"></i>`).join(""),x.obj.userData.msls.forEach((n,e)=>n.visible=e<Math.min(x.msl,x.obj.userData.msls.length)),(Nn.userData.msls||[]).forEach((n,e)=>n.visible=e<Math.min(x.msl,Nn.userData.msls.length))}function Zm(){let n=ie("#baseWrap");n.classList.remove("hit"),n.offsetWidth,n.classList.add("hit")}function vS(n){if(!Nn.visible||(n*10|0)%2)return;let[e,t]=Nn.userData.mfds,i=e.g;i.fillStyle="#071007",i.fillRect(0,0,128,96),i.strokeStyle="#3f7a2a",i.beginPath(),i.arc(64,54,38,0,7),i.stroke(),i.fillStyle="#3dff8f",i.font="10px monospace",i.fillText("RDR",6,12);let s=gt(x.q),r=Math.atan2(s.x,-s.z);ct.forEach(o=>{if(o.dead)return;let a=o.pos.x-x.pos.x,l=o.pos.z-x.pos.z,c=Math.atan2(a,-l)-r,h=Math.min(1,Math.hypot(a,l)/4500)*38;i.fillStyle="#ff6a4a",i.fillRect(64+Math.sin(c)*h-2,54-Math.cos(c)*h-2,4,4)}),e.t.needsUpdate=!0,i=t.g,i.fillStyle="#071007",i.fillRect(0,0,128,96),i.fillStyle="#3dff8f",i.font="11px monospace",i.fillText("SMS",6,12),i.fillText(`MSL ${x.msl}/${x.mslMax}`,10,34),i.fillText(`FLR ${x.flares}`,10,50),i.fillText(`HULL ${Math.round(x.hp/x.maxHp*100)}%`,10,66),i.fillStyle=x.over?"#ff4f5e":"#3dff8f",i.fillRect(10,76,108*x.heat,6),t.t.needsUpdate=!0,Nn.userData.stick.rotation.z=-(x.input?.roll||0)*.25,Nn.userData.stick.rotation.x=.3+(x.input?.pitch||0)*.2}function Ps(n,e){let t=ie("#banner");t.innerHTML=`<b>${n}</b><span>${e||""}</span>`,t.classList.remove("on"),t.offsetWidth,t.classList.add("on")}var MS=["Move the mouse to aim. Your jet flies toward the white circle.","Hold LEFT CLICK to fire guns. Lead targets with the green pipper.","Keep a bandit near your aim until it says LOCK, then SPACE or RIGHT CLICK fires a missile.","Missile inbound? Press F to drop flares.","SHIFT is afterburner. V switches to the cockpit.","Defend the base in the middle of the map when bombers come."],SS=["Use the stick on the left to fly.","Hold GUN to shoot. Lead targets with the green pipper.","Keep a bandit in front until it says LOCK, then tap MSL.","Missile inbound? Tap FLR for flares.","Defend the base in the middle when bombers come."],Td=0,fh=0;function bS(n){if(!G.tips||(fh-=n,fh>0))return;let e=Rt||ce.control==="stick"?SS:MS;if(Td>=e.length){G.tips=!1,ie("#tip").classList.remove("on"),ns.set("jkstrike-tut",1);return}ie("#tip").textContent=e[Td++],ie("#tip").classList.remove("on"),ie("#tip").offsetWidth,ie("#tip").classList.add("on"),fh=6}function _i(n){let e=xi.medal(n);if(!e)return;let t=document.createElement("div");t.className="medal",t.innerHTML=`${vd(n)}<div><b>${e[0]}</b><span>${e[1]}</span></div>`,document.body.append(t),Be.win(),setTimeout(()=>t.classList.add("out"),3400),setTimeout(()=>t.remove(),4200)}var Qi=null;function ES(){if(Qi&&(ke.remove(Qi.obj),Qi=null),F.on||xi.rank<1||ce.wing===!1)return;let n=Pi("viper",ce.paint);ke.add(n),n.userData.msls.forEach(e=>{e.visible=!0}),Qi={obj:n,pos:x.pos.clone().add(new I(60,0,60)),q:x.q.clone(),vel:bt(),speed:250,tgt:null,t:0,bt:0,burst:0,cd:2},setTimeout(()=>G.mode==="play"&&Ot(Rd(["GHOST: ON YOUR WING","GHOST: GOOD MORNING, BOSS","GHOST: LET\u2019S GO TO WORK"])),2500)}function TS(n){let e=Qi,t=gt(e.q);if(e.t-=n,e.t<=0||e.tgt&&(e.tgt.dead||e.tgt.remove)){e.t=Se(4,7),e.tgt=null;let l=2600;for(let c of ct)if(!c.dead&&c.air&&c!==x.lock.t){let h=c.pos.distanceTo(e.pos);h<l&&c.pos.distanceTo(x.pos)<3600&&(l=h,e.tgt=c)}}let i=e.pos.y-dn.height(e.pos.x+t.x*500,e.pos.z+t.z*500),s,r=ts(x.q),o=x.pos.clone().addScaledVector(r,42).addScaledVector(gt(x.q),-34);if(i<220)s=t.clone().setY(.9).normalize();else if(e.tgt)s=e.tgt.pos.clone().addScaledVector(e.tgt.vel,xt(e.pos.distanceTo(e.tgt.pos)/1150,0,1.6)).sub(e.pos).normalize();else{let l=o.clone().addScaledVector(x.vel,.7).sub(e.pos);s=l.length()>10?l.normalize():gt(x.q)}Nd(e,s,(e.tgt?1.05:1.5)*n);let a=e.pos.distanceTo(o);if(e.speed=es(e.speed,e.tgt?285:xt(x.speed+(a-30)*.5,170,460),n*1.2),e.vel.copy(gt(e.q)).multiplyScalar(e.speed),e.pos.addScaledVector(e.vel,n),e.pos.distanceTo(x.pos)>5200&&e.pos.copy(o),e.cd-=n,e.tgt){let l=e.tgt.pos.clone().sub(e.pos);l.length()<1100&&gt(e.q).angleTo(l)<.09&&e.cd<=0&&(e.burst=9,e.cd=Se(1.4,2.6))}if(e.burst>0&&(e.bt-=n)<=0){e.bt=.07,e.burst--;let l=gt(e.q).add(new I(Se(-.012,.012),Se(-.012,.012),Se(-.012,.012))).normalize();ii.add(e.pos.clone().addScaledVector(gt(e.q),10),l.multiplyScalar(1050).add(e.vel),"w",7,Id)}e.obj.position.copy(e.pos),e.obj.quaternion.copy(e.q),e.obj.userData.strobe.visible=G.t*1.3%1<.08,Ra(e.obj,e.speed>320?1.2:.6,e.speed>320)}function ka(n){!n&&F.on&&Rh(!0),YM(),o0(),Be.init(),un&&(ke.remove(un),un=null),ct.forEach(e=>ke.remove(e.obj)),qt.forEach(e=>ke.remove(e.mesh)),ct=[],qt=[],Yn=[],ii.list=[],fn.clear(),wn.clear(),ao.clear(),Li=[],si=[],Ui.forEach(e=>ke.remove(e.obj)),Ui=[],Fa.forEach(e=>ke.remove(e.ring,e.ball)),Fa=[],vh(!1),x=ZM(),ei.turbo&&(x.m.speed*=2),x.q.setFromRotationMatrix(Cs.lookAt(x.pos,new I(0,800,0),kn)),x.camQ.copy(x.q),oo(),G={mode:"play",wave:0,score:0,kills:0,shots:0,hits:0,combo:0,comboT:0,view:ce.view,t:0,baseHp:100,cycle:0,slow:0,slowCd:0,multi:0,lastKill:-9,clearing:!1,tips:!ns.get("jkstrike-tut",0)},Pd(ce.sky),ES(),Th(ce.view,!0),vi(),ie("#perks").innerHTML="",Td=0,fh=1.5,document.body.classList.toggle("mpduel",!!n&&F.mode==="duel"),document.body.classList.toggle("mpon",!!n),F.menu=!1,n?LS():Eh(),Rs(".screen").forEach(e=>e.classList.remove("on")),ie("#play").classList.add("on"),document.body.classList.add("playing"),ie("#help").style.opacity=1,setTimeout(()=>ie("#help").style.opacity=0,9e3),ie("#clickfly").classList.remove("on"),ce.control==="aim"&&!Rt&&lr()}function ar(){if(ie("#pause [data-a=menu]").textContent=F.on?"Leave match":"Hangar",F.on){if(G.mode!=="play")return;F.menu=!F.menu,ie("#clickfly").classList.remove("on"),ie("#pause").classList.toggle("on",F.menu),ie("#pause").classList.add("mp"),ie("#pView").textContent=G.view==="first"?"Cockpit":"Chase",F.menu?document.pointerLockElement&&document.exitPointerLock():ce.control==="aim"&&!Rt&&lr();return}ie("#pause").classList.remove("mp"),G.mode==="play"&&x.alive?(G.mode="paused",ie("#pause").classList.add("on"),Be.silence(),document.body.classList.remove("playing"),ie("#pView").textContent=G.view==="first"?"Cockpit":"Chase",document.pointerLockElement&&document.exitPointerLock()):G.mode==="paused"&&(G.mode="play",ie("#pause").classList.remove("on"),document.body.classList.add("playing"),ce.control==="aim"&&!Rt&&lr())}function Jm(n){if(F.on){F.host&&n==="base"&&NS("base");return}if(G.mode==="over")return;G.mode="over",document.body.classList.remove("playing"),document.pointerLockElement&&document.exitPointerLock(),Be.silence();let e=ns.get("jkstrike-best",0),t=G.score>e;t&&ns.set("jkstrike-best",G.score),ie("#oScore").textContent=G.score.toLocaleString(),ie("#oTitle").textContent=t&&G.score>0?"New high score!":n==="base"?"Base destroyed":n==="crash"?"Crashed":"Shot down",ie("#oStats").innerHTML=`<div><b>${G.wave}</b><span>Wave</span></div><div><b>${G.kills}</b><span>Kills</span></div><div><b>${G.shots?Math.round(G.hits/G.shots*100):0}%</b><span>Gun accuracy</span></div><div><b>${Math.max(e,G.score).toLocaleString()}</b><span>Best</span></div>`,ie("#oPerks").innerHTML=x.perks.length?x.perks.map(i=>`<span>${i[1]} ${i[2]}</span>`).join(""):"",Km(xi.land({kills:G.kills,wave:G.wave,score:G.score}),ie("#oRank")),ie("#over").classList.add("on")}function Km(n,e){let t=Qr(n.was),i=Fn[t+1],s=Fn[t][1],r=o=>i?xt((o-s)/(i[1]-s)*100,0,100):100;e.innerHTML=`<div class="rk">${rh(t,44)}<div><b>${Fn[t][0]}</b><div class="rkb"><i style="width:${r(n.was)}%"></i></div><span>+${n.xp} XP</span></div></div>`,setTimeout(()=>{let o=e.querySelector("i");o&&(o.style.width=r(n.now)+"%")},500),n.up&&setTimeout(()=>wS(Qr(n.now)),1700)}function wS(n){let e=[...Object.entries(ba).filter(([,s])=>s===n).map(([s])=>Ss[s][2]+" paint"),...Object.values(Sa).filter(s=>s[1]===n).map(s=>s[0]+" missions"),...n===1?["Ghost, your wingman"]:[]],t=document.createElement("div");t.className="promo",t.innerHTML=`<div class="pb">${rh(n,190)}</div><h2>${Fn[n][0]}</h2><p>${e.length?"Unlocked: "+e.join(", "):"Keep flying"}</p>`,document.body.append(t),Be.win();let i=()=>{t.classList.add("out"),setTimeout(()=>t.remove(),500)};t.onclick=i,setTimeout(i,4800)}function za(){Qi&&(ke.remove(Qi.obj),Qi=null),Pd(ce.sky),G={mode:"menu"},o0(),document.body.classList.remove("mpduel","mpon"),Ui.forEach(n=>ke.remove(n.obj)),Ui=[],vh(!1),ct.forEach(n=>ke.remove(n.obj)),qt.forEach(n=>ke.remove(n.mesh)),ct=[],qt=[],Yn=[],ii.list=[],si=[],x&&(ke.remove(x.obj),x=null),Nn.visible=!1,Be.silence(),Rs(".modal").forEach(n=>n.classList.remove("on")),Rs(".screen").forEach(n=>n.classList.remove("on")),ie("#menu").classList.add("on"),document.body.classList.remove("playing"),ie("#clickfly").classList.remove("on"),wd(),Bd()}ie("#pause").onclick=n=>{let e=n.target.closest("[data-a]")?.dataset.a;e&&(Be.click(),e==="resume"&&(!F.on||F.menu)&&ar(),e==="view"&&(wh(),ie("#pView").textContent=G.view==="first"?"Cockpit":"Chase"),e==="restart"&&(ie("#pause").classList.remove("on"),ka()),e==="menu"&&(F.on?Rh():za()))};ie("#over").onclick=n=>{let e=n.target.closest("[data-a]")?.dataset.a;e&&(Be.click(),ie("#over").classList.remove("on"),e==="again"?ka():za())};function jm(){let n=Be.toggle();ie("#snd").textContent=n?"\u{1F50A}":"\u{1F507}"}ie("#snd").onclick=()=>{Be.init(),jm()};ie("#snd").textContent=Be.on?"\u{1F50A}":"\u{1F507}";function wd(){un&&ke.remove(un),un=Pi(ce.jet,ce.paint),un.position.set(-900,1150,1800),un.rotation.y=.6,ke.add(un),un.userData.msls.forEach(n=>n.visible=!0)}function Bd(){ie("#mJets").innerHTML=Object.entries(mi).map(([e,t])=>`<button class="jcard ${ce.jet===e?"on":""}" data-jet="${e}"><b>${t.name}</b><small>${t.blurb}</small>
    <div class="mini"><span>SPD</span><i style="--v:${t.speed*80}%"></i><span>AGL</span><i style="--v:${t.agility*75}%"></i><span>ARM</span><i style="--v:${t.hp/1.6}%"></i><span>MSL</span><i style="--v:${t.missiles/.13}%"></i></div></button>`).join("");{let e=xi.rank,t=Fn[e+1],i=xi.d;ie("#svc").innerHTML=`<div class="rk">${rh(e,52)}<div><b>${Fn[e][0]} ${Ah(window.JK&&JK.name||"")}</b><div class="rkb"><i style="width:${t?xt((i.xp-Fn[e][1])/(t[1]-Fn[e][1])*100,0,100):100}%"></i></div><span>${t?(t[1]-i.xp).toLocaleString()+" XP to "+t[0]:"Top of the board"} \xB7 ${i.kills.toLocaleString()} kills</span></div></div><div class="ribs">${Object.keys(Ma).map(vd).join("")}</div>`,ie("#mSky").innerHTML=Object.entries(Sa).map(([s,[r,o]])=>`<button class="chip ${ce.sky===s?"on":""}" ${o>e?`disabled title="Reach ${Fn[o][0]}"`:""} data-sky="${s}">${r}${o>e?" \xB7 "+Fn[o][0]:""}</button>`).join("")+`<button class="chip ${e>=1&&ce.wing!==!1?"on":""}" ${e<1?"disabled":""} data-wing="1">Wingman${e<1?" \xB7 Airman":""}</button>`}let n=e=>(ba[e]||0)>xi.rank;ie("#mPaint").innerHTML=Object.entries(Ss).filter(([e])=>e!=="red").map(([e,t])=>`<button class="sw ${ce.paint===e?"on":""} ${n(e)?"lk":""}" ${n(e)?"disabled":""} data-paint="${e}" title="${t[2]}${n(e)?": reach "+Fn[ba[e]][0]:""}" style="background:linear-gradient(135deg,${t[0]} 50%,${t[1]} 50%)"></button>`).join(""),ie("#mDiff").innerHTML=Object.entries(is).map(([e,t])=>`<button class="chip ${ce.diff===e?"on":""}" data-diff="${e}">${t.name}</button>`).join(""),ie("#mView").innerHTML=[["third","Chase"],["first","Cockpit"]].map(([e,t])=>`<button class="chip ${ce.view===e?"on":""}" data-view="${e}">${t}</button>`).join(""),ie("#mCtrl").innerHTML=Rt?'<span class="chip on">Touch stick</span>':[["aim","Mouse aim (easiest)"],["stick","Mouse joystick"]].map(([e,t])=>`<button class="chip ${ce.control===e?"on":""}" data-ctrl="${e}">${t}</button>`).join("")+[["low","Slow"],["mid","Normal"],["high","Fast"]].map(([e,t])=>`<button class="chip ${ce.sens===e?"on":""}" data-sens="${e}">${t}</button>`).join(""),ie("#mOpts").innerHTML=[["invert","Invert pitch"],["assist","Flight assist + auto pull-up"]].map(([e,t])=>`<button class="chip ${ce[e]?"on":""}" data-opt="${e}">${ce[e]?"\u2713 ":""}${t}</button>`).join(""),ie("#mQual").innerHTML=[["auto","Auto"],["high","High"],["medium","Medium"],["low","Low"]].map(([e,t])=>`<button class="chip ${ce.quality===e?"on":""}" data-qual="${e}">${t}</button>`).join(""),ie("#mBest").textContent=ns.get("jkstrike-best",0).toLocaleString()}ie("#menu").onclick=n=>{let e=n.target.closest("button");if(!e)return;Be.init(),Be.click();let t=e.dataset;if(t.jet&&(ce.jet=t.jet,wd()),t.paint&&(ce.paint=t.paint,wd()),t.sky&&(ce.sky=t.sky,Pd(ce.sky)),t.wing&&(ce.wing=ce.wing===!1),t.diff&&(ce.diff=t.diff),t.view&&(ce.view=t.view),t.opt&&(ce[t.opt]=!ce[t.opt]),t.ctrl&&(ce.control=t.ctrl),t.sens&&(ce.sens=t.sens),t.qual){ce.quality=t.qual,wa(),location.reload();return}if(e.id==="mMP"){wa(),h0();return}if(e.id==="mGo"){wa(),ka();return}wa(),Bd()};var cr=(n,e=10)=>[Math.round(n.x*e)/e,Math.round(n.y*e)/e,Math.round(n.z*e)/e],Es=n=>Math.round(n*1e3)/1e3,Fm=n=>{let e=2166136261;for(let t of String(n))e=Math.imul(e^t.charCodeAt(0),16777619)>>>0;return e},Qm=["fighter","ace","bomber","boss","sam","aa"],AS=n=>n?n.pid?n.pid:n.eid!=null?"e"+n.eid:n.life!==void 0?null:Mt:null,e0=n=>F.metas[n]||{name:"Pilot",jet:"viper",paint:"gray"},ni=n=>n==="e"?"Bandits":n===Mt?"You":String(e0(n).name||"Pilot").toUpperCase(),Ln=()=>F.on&&x&&(G.mode==="play"||G.mode==="paused"),Ah=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function t0(n,e){n.flareN=(n.flareN||0)+1,qt.forEach(t=>{t.target===n&&t.owner!==(n===x?"p":"")&&Fm(t.id+":"+n.flareN)%100<85&&(t.target=Yn[e+Fm(t.id)%6])})}function n0(n,e){if(!n.tp)return;n.tp.addScaledVector(n.tv,e);let t=1-Math.exp(-e*9);n.pos.distanceToSquared(n.tp)>62500?n.pos.copy(n.tp):n.pos.lerp(n.tp,t),n.q.slerp(n.tq,t),n.vel.lerp(n.tv,t),n.speed=n.vel.length(),n.hitT=Math.max(0,(n.hitT||0)-e),n.dead&&n.air&&n.rep&&Math.random()<.9&&(wn.emit(n.pos.x,n.pos.y,n.pos.z,{size:9,life:.6,color:[1,.55,.2],alpha:.9,spread:6,grow:1}),fn.emit(n.pos.x,n.pos.y,n.pos.z,{size:10,life:4,color:[.18,.16,.15],alpha:.7,spread:4,grow:1.8,rise:4})),n.fire&&!n.dead&&n.alive!==!1&&(n.bt=(n.bt||0)-e,n.bt<=0&&(n.bt=n.pilot||n.mate?1/16:n.kind==="bomber"||n.kind==="boss"?.12:.08,RS(n)))}function RS(n){let e=gt(n.q,bt()),t=n.pos.clone(),i=n.kind==="bomber"||n.kind==="boss"||n.air===!1,s;if(i){if(!x||!x.alive||x.pos.distanceTo(n.pos)>1500)return;n.air===!1&&(t.y+=5),s=x.pos.clone().sub(t).normalize().add(new I(Se(-.06,.06),Se(-.06,.06),Se(-.06,.06))).normalize()}else t.addScaledVector(e,10),s=e.add(new I(Se(-.004,.004),Se(-.004,.004),Se(-.004,.004))).normalize();ii.add(t,s.multiplyScalar(i?1e3:1200).add(n.air===!1?bt():n.vel),"x",0,n.mate?Id:n.kind==="aa"?Hm:Ld),x&&n.pos.distanceTo(x.pos)<1400&&Math.random()<.5&&Be.gun()}function CS(n,e,t){if(n.tgT=(n.tgT||0)-t,n.tgT>0&&n.tg&&(n.tg===e?e.alive:n.tg.alive&&F.mates.has(n.tg.pid)))return n.tg;n.tgT=2;let i=e,s=e.alive?n.pos.distanceTo(e.pos):1e12;for(let r of F.mates.values())if(r.alive){let o=n.pos.distanceTo(r.pos);o<s&&(s=o,i=r)}return n.tg=i}function i0(n){let e=e0(n),t=Pi(mi[e.jet]?e.jet:"viper",Ss[e.paint]&&e.paint!=="red"?e.paint:"gray",!1);return t.userData.msls.forEach(i=>i.visible=!1),t.visible=!1,ke.add(t),t}function s0(n){let e=F.pilots.get(n);return e||(e={kind:"pilot",air:!0,net:!0,pilot:!0,pid:n,name:ni(n),obj:i0(n),pos:bt(),q:new At,vel:bt(),speed:250,hp:1,maxHp:1,dead:!0,id:Math.random(),hitT:0,tp:null,tq:new At,tv:bt(),lk:0},ct.push(e),F.pilots.set(n,e),e)}function r0(n){let e=F.mates.get(n);return e||(e={mate:!0,air:!0,pid:n,name:ni(n),obj:i0(n),pos:bt(),q:new At,vel:bt(),speed:250,alive:!1,lock:{locked:!1,t:null},tp:null,tq:new At,tv:bt(),hp:1},F.mates.set(n,e),e)}function PS(n){let e=Qm[n[1]]||"fighter",t=!["sam","aa"].includes(e),i=e==="bomber"?Qs(!1):e==="boss"?Qs(!0):t?Pi(e==="ace"?"raptor":["viper","striker","viper"][n[0]%3],"red",!0):va(e);ke.add(i),i.userData.msls.forEach(r=>r.visible=!1);let s={kind:e,air:t,obj:i,net:!0,rep:!0,eid:n[0],pos:new I(n[2],n[3],n[4]),q:new At(n[5],n[6],n[7],n[8]),vel:bt(),speed:n[9],hp:1,maxHp:1,dead:!1,id:Math.random(),hitT:0,tp:null,tq:new At,tv:bt()};return ct.push(s),F.rep.set(n[0],s),s}function o0(){F.mates.forEach(n=>ke.remove(n.obj)),F.mates.clear(),F.pilots.clear(),F.rep.clear()}function Mh(n){!n||n==="e"||(F.score[n]=F.score[n]||{k:0,d:0}).k++}function a0(n,e){(F.score[n]=F.score[n]||{k:0,d:0}).d++;let t=e&&e!=="e"&&e!==n;t&&Mh(e),n===Mt?Ot(t?`SHOT DOWN BY ${ni(e)}`:"RESPAWNING IN 5",!0):e===Mt?(G.kills++,Ot(`SPLASH ONE! ${ni(n)} DOWN`),Be.win()):Ot(t?`${ni(e)} \u279C ${ni(n)}`:`${ni(n)} WENT DOWN`,!0),F.mode==="duel"&&t&&F.score[e].k>=F.target&&La({t:"end",winner:e,s:F.score})}function l0(n,e,t){let i=n/Math.max(1,e)*Math.PI*2+.4,s=F.mode==="duel",r=s?new I(Math.cos(i)*2700,1100+n%3*120,Math.sin(i)*2700):new I(Math.cos(i)*700,750+n%3*60,Math.sin(i)*700);if(t){let a=r,l=-1;for(let c=0;c<10;c++){let h=Se(0,Math.PI*2),u=s?new I(Math.cos(h)*Se(2200,3200),Se(1e3,1500),Math.sin(h)*Se(2200,3200)):new I(Math.cos(h)*800,Se(750,950),Math.sin(h)*800),d=1e9;F.pilots.forEach(f=>{f.dead||(d=Math.min(d,f.pos.distanceTo(u)))}),d>l&&(l=d,a=u)}r.copy(a)}r.y=Math.max(r.y,dn.height(r.x,r.z)+450);let o=s?new I(0,r.y,0):new I(r.x*3,r.y+60,r.z*3);return{p:r,q:new At().setFromRotationMatrix(new lt().lookAt(r,o,kn))}}function IS(){let n=l0(0,1,!0);x.pos.copy(n.p),x.q.copy(n.q),x.camQ.copy(x.q),oo(),Object.assign(x,{alive:!0,hp:x.maxHp,msl:x.mslMax,flares:x.flareMax,heat:0,over:!1,speed:260,deadT:0,lastBy:null,hitFlash:0}),x.vel.copy(gt(x.q)).multiplyScalar(260),x.rate.set(0,0,0),Th(G.view,!0),vi(),Ot("BACK IN THE FIGHT")}function LS(){Object.assign(F,{sq:0,esq:0,rsq:0,score:{},ended:!1,dmgOut:{},menu:!1}),F.order.forEach(e=>F.score[e]={k:0,d:0});let n=l0(Math.max(0,F.order.indexOf(Mt)),F.order.length);if(x.pos.copy(n.p),x.q.copy(n.q),x.camQ.copy(x.q),x.vel.copy(gt(x.q)).multiplyScalar(x.speed),oo(),F.order.forEach(e=>{e!==Mt&&(F.mode==="duel"?s0(e):r0(e))}),F.mode==="duel"){let e=F.order.length;ie("#obj").textContent=`First to ${F.target} kills wins`,Ps(e>2?"FREE-FOR-ALL":"1V1 DOGFIGHT",`First to ${F.target} kills wins`)}else ie("#obj").textContent="Protect the base together",Ps("DEFEND THE BASE",`${F.order.length} pilots \xB7 more pilots, more bandits`),F.host&&si.push({t:3,f:Eh});F.host&&(F.lobby.playing=!0,so())}function DS(){G.clearing=!0;let n=250*G.wave;G.score+=n,G.baseHp=Math.min(100,G.baseHp+10),$n({t:"wclr",w:G.wave,b:n}),c0(G.wave,n),si.push({t:5,f:Eh})}function c0(n,e){Ps(`WAVE ${n} CLEAR`,`+${e} \xB7 repaired & rearmed`),Be.win(),x.alive&&(x.hp=Math.min(x.maxHp,x.hp+x.maxHp*.35),x.msl=x.mslMax,x.flares=x.flareMax,vi())}function NS(n){let e={t:"end",reason:n,w:G.wave,sc:G.score,s:F.score};$n(e),La(e)}function La(n){if(F.ended)return;F.ended=!0,G.mode="over",F.menu=!1,ie("#pause").classList.remove("on"),document.body.classList.remove("playing"),document.pointerLockElement&&document.exitPointerLock(),Be.silence();let e=n.s||F.score,t=Object.keys(e).filter(r=>F.metas[r]||r===Mt).sort((r,o)=>e[o].k-e[r].k||e[r].d-e[o].d),i,s;F.mode==="duel"?(i=n.winner===Mt?"VICTORY":n.winner?`${ni(n.winner)} WINS`:"MATCH OVER",s=n.note||(n.winner===Mt?"You own the sky.":"Shake it off. Run it back."),n.winner===Mt&&Be.win()):(i=n.reason==="host"?"HOST LEFT":"BASE DESTROYED",s=n.reason==="host"?"The host left the match.":`Held out until wave ${n.w||G.wave} \xB7 team score ${(n.sc??G.score).toLocaleString()}`),ie("#mpoTitle").textContent=i,ie("#mpoSub").textContent=s,ie("#mpoTable").innerHTML=`<div class="h"><span>Pilot</span><span>${F.mode==="duel","Kills"}</span><span>Deaths</span></div>`+t.map((r,o)=>`<div class="${r===Mt?"me":""}"><span>${o===0&&F.mode==="duel"?"\u{1F3C6} ":""}${Ah(ni(r))}</span><span>${e[r].k}</span><span>${e[r].d}</span></div>`).join("");{let r=e[Mt]||{k:0};F.mode==="duel"&&n.winner===Mt&&_i("duel"),Km(xi.land({kills:r.k,wave:F.mode==="coop"?n.w||G.wave:0,score:F.mode==="coop"?n.sc??G.score:n.winner===Mt?5e3:1e3}),ie("#mpRank"))}ie("#mpOver").classList.add("on"),F.host&&(F.lobby.playing=!1,so())}function US(){ie("#mpOver").classList.remove("on"),za(),F.on&&(Rs(".screen").forEach(n=>n.classList.remove("on")),ie("#mp").classList.add("on"),ws())}function Rh(n){let e=F.net;F.on=!1,F.net=null,F.menu=!1,e&&e.leave(),ie("#mpOver").classList.remove("on"),ie("#pause").classList.remove("on","mp"),n||za()}function FS(n){if(!(!x||!F.net)){if(F.sendT-=n,F.sendT<=0){F.sendT=1/15;let e=x.lock;$n({t:"s",sq:++F.sq,p:cr(x.pos),q:[Es(x.q.x),Es(x.q.y),Es(x.q.z),Es(x.q.w)],v:Math.round(x.speed),a:x.alive?1:0,g:x.alive&&x.I&&x.I.gun&&!x.over?1:0,ab:x.ab?1:0,hp:Math.round(Math.max(0,x.hp)/x.maxHp*100),lk:x.alive&&e.locked&&e.t&&(e.t.pid||e.t.eid)||0},!1)}if(F.mode==="coop"&&F.host){if(F.esT-=n,F.esT<=0){F.esT=.1;let e=[];for(let t of ct)t.net||e.push([t.eid,Qm.indexOf(t.kind),...cr(t.pos),Es(t.q.x),Es(t.q.y),Es(t.q.z),Es(t.q.w),Math.round(t.speed),Math.round(Math.max(0,t.hp)/t.maxHp*100),(t.dead?1:0)|(G.t-(t.fT??-9)<.25?2:0)]);$n({t:"es",sq:++F.esq,e,b:Math.round(G.baseHp),sc:G.score,w:G.wave},!1)}for(let e in F.dmgOut)F.net.sendTo(e,{t:"dmg",n:Math.round(F.dmgOut[e]*10)/10});F.dmgOut={}}}}function OS(n){if(!n)return null;if(n===Mt)return x;if(n[0]==="e"&&/^e\d+$/.test(n)){let e=+n.slice(1);return ct.find(t=>t.eid===e&&!t.pilot)||null}return F.pilots.get(n)||F.mates.get(n)||null}function BS(n,e,t){if(F.on&&(F.mates.forEach(i=>{if(!i.alive)return;let s=Ts(i.pos),r=i.pos.distanceTo(x.pos);if(!s.front||s.x<0||s.y<0||s.x>on||s.y>Gt){dh(n,i.pos,io,e*.4,.8);return}n.strokeStyle=io,n.lineWidth=1.6,n.beginPath(),n.arc(s.x,s.y,9,0,7),n.stroke(),n.fillStyle=io,n.textAlign="center",n.font='700 12px "Share Tech Mono",monospace',n.fillText(`${i.name}  ${(r/1e3).toFixed(1)}km`,s.x,s.y-18),n.font='600 12px "Share Tech Mono",monospace'}),F.mode==="duel")){let i=[...F.pilots.values()].find(s=>!s.dead&&s.lk===Mt);i&&(Math.floor(t*3)%2&&(n.fillStyle=nr,n.font='700 18px "Orbitron",sans-serif',n.textAlign="center",n.fillText(`\u26A0 ${i.name} HAS A LOCK ON YOU`,on/2,Gt*.3),n.font='600 12px "Share Tech Mono",monospace'),x.lkT=(x.lkT||0)-.016,x.lkT<=0&&(x.lkT=.45,Be.lockTick()))}}var Om="";function kS(){let n=Object.keys(F.score).filter(t=>t===Mt||F.metas[t]).sort((t,i)=>F.score[i].k-F.score[t].k||F.score[t].d-F.score[i].d),e=`<div class="h"><span>${F.mode==="duel"?`FIRST TO ${F.target}`:"SQUAD"}</span><span>K</span><span>D</span></div>`+n.map(t=>`<div class="${t===Mt?"me":""}"><span>${Ah(ni(t))}</span><span>${F.score[t].k}</span><span>${F.score[t].d}</span></div>`).join("");e!==Om&&(Om=e,ie("#mpBoard").innerHTML=e)}var zS={duel:["\u2694","DOGFIGHT","1v1 duel \u2014 free-for-all with 3+ pilots. First to the kill target wins. Respawn after 5 s."],coop:["\u{1F6E1}","DEFEND THE BASE","Team up against waves of bandits, bombers and SAM sites. Every extra pilot brings more and tougher enemies."]};function so(n){if(!F.on||!F.host)return;let e={t:"lob",...F.lobby};n?F.net.sendTo(n,e):$n(e),ws()}function ws(){if(!F.net){ie("#mpJoin").hidden=!1,ie("#mpRoom").hidden=!0;return}ie("#mpJoin").hidden=!0,ie("#mpRoom").hidden=!1;let n=F.lobby,e=F.net.isHost(),t=F.net.players();ie("#mpCodeShow").textContent=F.net.code,ie("#mpModes").innerHTML=Object.entries(zS).map(([r,[o,a,l]])=>`<button class="mcard ${n.mode===r?"on":""}" data-mode="${r}" ${e?"":"disabled"}><i>${o}</i><b>${a}</b><small>${l}</small></button>`).join(""),ie("#mpTgtL").textContent=n.mode==="duel"?"Kills to win":"Difficulty",ie("#mpTgt").innerHTML=n.mode==="duel"?[3,5,10].map(r=>`<button class="chip ${n.target===r?"on":""}" data-tgt="${r}" ${e?"":"disabled"}>${r}</button>`).join(""):Object.entries(is).map(([r,o])=>`<button class="chip ${n.diff===r?"on":""}" data-diff="${r}" ${e?"":"disabled"}>${o.name}</button>`).join(""),ie("#mpList").innerHTML=t.map((r,o)=>`<div class="pl"><b>${Ah(r.name||"Pilot")}</b><span>${(mi[r.jet]||mi.viper).name}</span>${o===0?"<em>HOST</em>":""}${r.id===Mt?'<em class="you">YOU</em>':""}</div>`).join("");let i=n.mode==="duel"?2:1,s=t.length;ie("#mpStart").hidden=!e,ie("#mpStart").disabled=s<i,ie("#mpNote").textContent=n.playing&&!Ln()?"A match is in progress \u2014 you will join the next one.":e?s<i?"Share the room code \u2014 you need at least 2 pilots for a dogfight.":n.mode==="coop"&&s>1?`${s} pilots: about ${Math.round((1+.55*(s-1))*100)}% more bandits, ${Math.round(15*(s-1))}% tougher.`:"Ready when you are.":"Waiting for the host to start\u2026"}async function Ad(n){let e=(ie("#mpName").value.trim()||"Pilot").slice(0,14);ns.set("jkstrike-name",e);let t=ie("#mpErr");t.textContent="Connecting\u2026",Be.init();let i;try{i=new sh(xh.has("local"))}catch(a){t.textContent=a.message;return}let s={id:Mt,name:e,jet:ce.jet,paint:ce.paint},r=n==="join"?ie("#mpCode").value.trim():yd(),o;if(n==="join"&&!/^\d{4}$/.test(r)){t.textContent="Room codes are 4 digits.";return}for(let a=0;a<4&&(o=await i.join(r,s,n),!(o.ok||o.err!=="taken"));a++)r=yd();if(!o.ok){t.textContent=o.err;return}t.textContent="",F.net=i,F.on=!0,F.lobby={mode:"duel",target:5,diff:ce.diff,playing:!1},history.replaceState(null,"","?room="+r+(xh.has("local")?"&local":"")),i.on("presence",a=>{a.forEach(l=>F.metas[l.id]=l),F.host=i.isHost(),ws()}),i.on("joined",a=>{F.host&&so(a)}),i.on("left",a=>{if(F.mode==="duel"){let l=F.pilots.get(a);l&&(ke.remove(l.obj),ct=ct.filter(c=>c!==l),F.pilots.delete(a)),Ln()&&!F.pilots.size&&La({winner:Mt,note:"Everyone else left the match."})}else{let l=F.mates.get(a);l&&(ke.remove(l.obj),F.mates.delete(a)),Ln()&&F.order[0]===a&&La({reason:"host"})}F.order=F.order.filter(l=>l!==a),F.host=i.isHost(),ws()}),i.on("lob",(a,l)=>{if(l!==i.hostId())return;let{t:c,...h}=a;F.lobby=h,ws()}),i.on("start",(a,l)=>{l===i.hostId()&&(F.mode=a.mode,F.target=a.target,ce.diff=is[a.diff]?a.diff:ce.diff,F.order=a.order,F.host=i.isHost(),Rs(".modal").forEach(c=>c.classList.remove("on")),ka(!0))}),i.on("s",(a,l)=>{if(!Ln()||!F.order.includes(l))return;let c=F.mode==="duel"?s0(l):r0(l);if(a.sq<=(c.sq||0))return;c.sq=a.sq;let h=!c.tp;c.tp=c.tp||bt(),c.tp.set(a.p[0],a.p[1],a.p[2]),c.tq.set(a.q[0],a.q[1],a.q[2],a.q[3]).normalize(),c.tv.copy(gt(c.tq)).multiplyScalar(a.v);let u=!!a.a,d=c.pilot?!c.dead:c.alive;u&&(!d||h)&&(c.pos.copy(c.tp),c.q.copy(c.tq),c.vel.copy(c.tv)),c.pilot?(c.dead=!u,c.obj.visible=u):c.alive=u,c.fire=!!a.g,c.ab=!!a.ab,c.hp=a.hp/100,c.lk=a.lk,c.mate&&(c.lock.locked=!!a.lk,c.lock.t=a.lk&&ct.find(f=>f.eid===a.lk)||null)}),i.on("hit",(a,l)=>{Ln()&&yh(a.n,l)}),i.on("dmg",a=>{Ln()&&yh(a.n,"e")}),i.on("die",(a,l)=>{if(!Ln())return;let c=F.pilots.get(l)||F.mates.get(l);c&&(c.pilot?(c.dead=!0,c.obj.visible=!1):c.alive=!1,a.p&&Ni(new I(...a.p),2)),qt.forEach(h=>{h.target===c&&(h.target=null)}),a0(l,a.by)}),i.on("msl",(a,l)=>{if(!Ln())return;let c=ya();ke.add(c);let h=OS(a.tid),u=new I(...a.p);qt.push({mesh:c,pos:u,dir:new I(...a.d).normalize(),speed:a.sp,target:h,owner:"x",by:a.o,life:a.life||9,armed:.25,dmg:a.dmg,id:a.id}),u.distanceTo(x.pos)<3e3&&Be.launch(),h===x&&Ot("MISSILE INBOUND",!0)}),i.on("mx",a=>{let l=qt.findIndex(h=>h.id===a.id);if(l<0)return;let c=qt[l];Ni(c.pos,.6),ke.remove(c.mesh),qt.splice(l,1)}),i.on("flr",(a,l)=>{if(!Ln())return;let c=F.pilots.get(l)||F.mates.get(l),h=Yn.length;a.v.forEach(u=>Yn.push({pos:new I(...a.p),vel:new I(...u),life:3.5})),c&&t0(c,h),new I(...a.p).distanceTo(x.pos)<1500&&Be.flare()}),i.on("eh",(a,l)=>{if(!F.host||!Ln())return;let c=ct.find(h=>!h.net&&h.eid===a.id);c&&As(c,a.n,!!a.m,l)}),i.on("ek",a=>{if(!Ln()||F.host)return;let l=ir[a.kind]?.label||"BANDIT";Mh(a.by),a.by===Mt?(G.kills++,Ot(`${l} DOWN  +${a.pts}`)):Ot(`${ni(a.by)}: ${l} DOWN +${a.pts}`)}),i.on("es",a=>{if(!Ln()||F.host||a.sq<=F.rsq)return;F.rsq=a.sq;let l=new Set;for(let c of a.e){l.add(c[0]);let h=F.rep.get(c[0])||PS(c);h.tp=h.tp||bt(),h.tp.set(c[2],c[3],c[4]),h.tq.set(c[5],c[6],c[7],c[8]).normalize(),h.tv.copy(gt(h.tq)).multiplyScalar(h.air?c[9]:0),h.hp=c[10]/100,c[11]&1&&!h.dead&&(h.dead=!0,Ni(h.pos,h.kind==="boss"?2.4:h.kind==="bomber"?1.4:h.air?.8:1.2),qt.forEach(d=>{d.target===h&&(d.target=null)})),h.fire=!!(c[11]&2)}for(let[c,h]of F.rep)l.has(c)||((h.air||!h.dead)&&Ni(h.pos,h.kind==="boss"?3:h.kind==="bomber"?2:1.3),h.remove=!0,F.rep.delete(c));a.b<G.baseHp&&Zm(),G.baseHp=a.b,G.score=a.sc,G.wave=a.w}),i.on("wave",a=>{!Ln()||F.host||(G.wave=a.w,G.clearing=!1,Ps(`WAVE ${a.w}: ${a.name}`,a.obj),ie("#obj").textContent=a.obj)}),i.on("wclr",a=>{Ln()&&!F.host&&c0(a.w,a.b)}),i.on("end",(a,l)=>{Ln()&&l===i.hostId()&&La(a)}),F.host=i.isHost(),ws()}function h0(){Rs(".screen").forEach(e=>e.classList.remove("on")),ie("#mp").classList.add("on"),ie("#mpName").value=ns.get("jkstrike-name","")||"";let n=xh.get("room");n&&!F.net&&(ie("#mpCode").value=n),ws()}ie("#mp").onclick=n=>{let e=n.target.closest("button");if(!e||e.disabled)return;Be.init(),Be.click();let t=e.dataset;if(e.id==="mpCreate"&&Ad("create"),e.id==="mpJoinB"&&Ad("join"),e.id==="mpBack"&&(Rs(".screen").forEach(i=>i.classList.remove("on")),ie("#menu").classList.add("on")),e.id==="mpLeave"&&(Rh(!0),history.replaceState(null,"",location.pathname),ws()),e.id==="mpCopy"){let i="https://joshkoppanalil.com/aero/?room="+F.net.code;(navigator.clipboard?navigator.clipboard.writeText(i):Promise.reject()).then(()=>{e.textContent="Copied!",setTimeout(()=>e.textContent="Copy link",1500)}).catch(()=>{e.textContent=F.net.code})}if(!(!F.net||!F.net.isHost())&&(t.mode&&(F.lobby.mode=t.mode,so()),t.tgt&&(F.lobby.target=+t.tgt,so()),t.diff&&(F.lobby.diff=t.diff,so()),e.id==="mpStart")){let i=F.lobby,s={t:"start",mode:i.mode,target:i.target,diff:i.diff,order:F.net.players().map(r=>r.id)};$n(s),F.net.emit("start",s,Mt)}};ie("#mpCode").addEventListener("keydown",n=>{n.key==="Enter"&&Ad("join")});ie("#mpOver").onclick=n=>{let e=n.target.closest("[data-a]")?.dataset.a;e&&(Be.click(),e==="lobby"?US():Rh())};xh.get("room")&&setTimeout(h0,300);function u0(){let n=innerWidth,e=innerHeight;_n.setPixelRatio(Ii),_n.setSize(n,e,!1),et.aspect=n/e,et.updateProjectionMatrix(),Ia=Math.min(devicePixelRatio||1,1.5),on=n,Gt=e,sr.width=n*Ia,sr.height=e*Ia,sr.style.width=n+"px",sr.style.height=e+"px"}addEventListener("resize",u0);document.addEventListener("visibilitychange",()=>{document.hidden&&G.mode==="play"&&!F.on&&ar()});function Ra(n,e,t){let i=n.userData;i.flames.length&&(i.flames[0].userData.b===void 0&&i.flames.forEach(s=>s.userData.b=s.scale.x),i.flames.forEach((s,r)=>s.scale.set(s.userData.b,s.userData.b,s.userData.b*e*(r%2?1:1.12))),i.glowMat&&(i.glowMat.opacity=t?1:.6),i.flameMat&&x&&n===x.obj&&(i.flameMat.opacity=t?.9:.5,i.flameMat.color.set(t?"#ffb45e":"#ff9a4a")))}var ch=16,hh=0;function HS(n){if(ce.quality!=="auto"||(ch=es(ch,n*1e3,.05),hh-=n,hh>0))return;let e=Math.min(devicePixelRatio||1,Sd.auto.max),t=Ii;ch>21&&Ii>.6?t=Math.max(.6,Ii-.15):ch<14.5&&Ii<e&&(t=Math.min(e,Ii+.1)),t!==Ii?(Ii=t,_n.setPixelRatio(Ii),_n.setSize(innerWidth,innerHeight,!1),hh=2):hh=.5}var Ta=bt(),ph=0;function GS(){ph++;let n=(e,t,i)=>{ph%i||e.userData.glows.forEach(s=>{Ta.copy(s.position),e.userData.body.localToWorld(Ta),ao.emit(Ta.x,Ta.y,Ta.z,{size:2.6,life:5.5,color:[1,1,1],alpha:Math.min(.55,(t.y-1550)/900),grow:1.2,drag:0})})};if(x.alive&&x.pos.y>1600&&n(x.obj,x.pos,1),ct.forEach(e=>{e.air&&!e.dead&&e.pos.y>1600&&e.pos.distanceTo(x.pos)<3500&&n(e.obj,e.pos,2)}),F.mates.forEach(e=>{e.alive&&e.pos.y>1600&&e.pos.distanceTo(x.pos)<3500&&n(e.obj,e.pos,2)}),x.alive&&x.alt<90&&x.speed>120&&ph%2===0){let e=gt(x.q),t=x.pos.x-e.x*25,i=x.pos.z-e.z*25,s=dn.height(t,i)+3;fn.emit(t,s,i,{size:10+Math.random()*8,life:2.6,color:[.86,.7,.5],alpha:.5*(1-x.alt/90),spread:14,grow:1.4,vy:10,drag:1.2})}}var Bm=performance.now(),d0=0;setInterval(()=>{let n=performance.now();F.on&&G.mode==="play"&&n-d0>300&&kd(n,!0)},60);function kd(n,e){e||(d0=n,requestAnimationFrame(kd));let t=(n-Bm)/1e3,i=Math.min(.05,t);Bm=n;let s=n/1e3;if(t<.2&&HS(t),G.mode==="play"){G.slow>0&&(G.slow-=i,i*=.3),G.slowCd-=i;let a=Math.min(3,Math.ceil(i*60-.01));for(let l=0;l<a;l++)Ym(i/a);bS(i),F.on&&FS(i)}G.mode==="over"&&x&&(x.deadT+=i);let r=x?x.pos:un?un.position:bt();x&&(x.obj.position.copy(x.pos),x.obj.quaternion.copy(x.q),x.obj.userData.body.rotation.z=-(x.rate?.z||0)*.04,Ra(x.obj,x.ab?1.35+Math.random()*.3:.3+x.thr*.45,x.ab),x.obj.userData.strobe.visible=s*1.4%1<.08),un&&(un.position.y=1150+Math.sin(s*.8)*2,un.userData.body.rotation.z=Math.sin(s*.6)*.06,Ra(un,.45+Math.random()*.08,!1)),ct.forEach(a=>{a.obj.position.copy(a.pos),a.obj.quaternion.copy(a.q),a.air&&(Ra(a.obj,.55+Math.random()*.15,!1),a.obj.userData.strobe.visible=(s*1.2+a.id)%1<.08)}),F.mates.forEach(a=>{a.obj.position.copy(a.pos),a.obj.quaternion.copy(a.q),a.obj.visible=a.alive&&G.mode!=="menu",Ra(a.obj,a.ab?1.35:.55,a.ab),a.obj.userData.strobe.visible=s*1.3%1<.08}),Oa.userData.radar.rotation.y=s*1.2,Na.forEach(a=>{a.t<=0||(a.t-=i,a.l.intensity=a.t<=0?0:a.l.intensity*Math.exp(-i*9))}),pS(i),yi.position.copy(r).addScaledVector(mh,1200),yi.target.position.copy(r),Cd.position.copy(et.position);let o=_n.domElement.height/(2*Math.tan(et.fov*Math.PI/360));fn.update(i,or,o*2),wn.update(i,or,o*2),ao.update(i,or,o*2),gh.material.uniforms.scale.value=o,G.mode==="play"&&GS(),ii.draw(),x&&G.mode==="play"&&Be.engine(x.alive?x.thr:0,x.ab&&x.alive,x.alive?x.speed:0,G.view==="first"),G.mode==="play"&&ce.control==="aim"&&!Rt&&!F.menu&&ph%30===0&&ie("#clickfly").classList.toggle("on",!document.pointerLockElement),G.mode==="play"||G.mode==="paused"?(gS(G.mode==="play"?i:0,s),vS(s)):$m.clearRect(0,0,sr.width,sr.height),e||_n.render(ke,et)}u0();za();_m();{let n=["viper","raptor","striker"].map(t=>Pi(t,"red",!0)).concat([Qs(!1),Qs(!0),va("sam"),va("aa")]),e=ya();n.forEach((t,i)=>{t.position.set(i*60,1200,0),ke.add(t)}),ke.add(e),wn.emit(0,1200,0,{must:!0}),fn.emit(0,1200,0,{must:!0}),ao.emit(0,1200,0,{must:!0});try{_n.compile(ke,et)}catch{}n.forEach(t=>ke.remove(t)),ke.remove(e)}requestAnimationFrame(kd);setTimeout(()=>{let n=ie("#loading");n.style.opacity=0,n.style.pointerEvents="none",setTimeout(()=>n.remove(),600)},200);var VS=wm({get P(){return x},get G(){return G},MP:F,enemies:()=>ct,addEnemy:eo,ringPos:to,spawnPickup:qm,POWERS:Bn,kill:Ot,banner:Ps,paintMsl:vi,enemyHit:As,Career:xi,RANKS:Fn,MEDALS:Ma,renderMenu:Bd,sound:()=>Be.click&&Be.click(),hold:()=>{document.body.classList.remove("playing"),Be.silence()},resume:()=>{document.body.classList.add("playing"),ce.control==="aim"&&!Rt&&lr()}});window.__jet={ADMIN:VS,ADM:ei,MP:F,myId:Mt,get missiles(){return qt},renderer:_n,scene:ke,cam:et,get menuJet(){return un},get G(){return G},get P(){return x},get enemies(){return ct},step:Ym,startGame:ka,fireMissile:bh,dropFlares:Fd,toggleView:wh,choosePerk:Od,S:ce,keys:ro,mouse:On,aim:xn,spawnPickup:qm,get pickups(){return Ui}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
