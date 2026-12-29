/* Spacion · 3D view. Reads the simulation and the engine's output, and draws them. Computes nothing they depend on. */
(() => {
  const M = SF.math, T = THREE, C = v => new T.Color(v);
  SF.COLORS = { 'LDR-1': '#3ecfa3', 'CAM-1': '#ffd166', 'CAM-2': '#f0a04b', 'THM-1': '#ff6a5c', 'RDR-1': '#6b97ff', 'DEP-1': '#4fc3ee', 'EVT-1': '#f4f6f6', 'RFD-1': '#c08bff', 'RID-1': '#b5e36a', 'ACU-1': '#ff9ecb' };
  SF.STATE = { occupied: '#cfeaf7', possible: '#5f8fb0', free: '#4d6a80', conflict: '#ff5a45', unknown: '#3a4a5c' };
  const ENV = {
    clear: { top: '#2b4560', low: '#d8c0a8', fog: '#a7adb4', den: .0006, sun: '#ffd3a1', si: 3.0, sky: '#8fb2d8', gnd: '#4a463c', hi: 1.15, exp: .84 },
    haze: { top: '#64788a', low: '#cdc4b4', fog: '#b7b5ad', den: .0022, sun: '#ffdcae', si: 1.6, sky: '#b4c2cc', gnd: '#5f5b50', hi: 1.3, exp: .78 },
    fog: { top: '#7f8b94', low: '#9ea8ae', fog: '#949fa6', den: .0062, sun: '#ffffff', si: .35, sky: '#c3ccd1', gnd: '#70767a', hi: 1.6, exp: .7 },
    rain: { top: '#4d5a64', low: '#8d989d', fog: '#838e94', den: .0019, sun: '#dfe6ea', si: .5, sky: '#a9b6be', gnd: '#55595a', hi: 1.35, exp: .66 },
    night: { top: '#050810', low: '#18263a', fog: '#0f1826', den: .0009, sun: '#9db8e6', si: .5, sky: '#31486c', gnd: '#0d1218', hi: .75, exp: .95 },
  };
  const INK = '#0a0f19';

  class View {
    constructor(canvas, labels) {
      this.labels = labels; this.canvas = canvas; this.show = { blobs: true, surfaces: true, free: true, unknown: false, coverage: false, trails: true, uncertainty: true, actual: true, predicted: true, estimated: true, contours: true }; this.left = 'world'; this.right = 'evidence'; this.split = .5; this.goal = .5; this.look = null; this.feeds = {}; this.turn = 0; this.dpr = Math.min(devicePixelRatio || 1, 1.75); this.obs = {}; this.slice = 48;
      const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(this.dpr); r.autoClear = false; r.setClearColor(INK, 1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.ACESFilmicToneMapping;
      this.scene = new T.Scene(); this.scene.fog = new T.FogExp2('#fff', .001); this.cam = new T.PerspectiveCamera(48, 1, .5, 3500);
      this.sun = new T.DirectionalLight('#fff', 2); this.sun.position.set(...SF.SUN.map(v => v * 430)); this.sun.castShadow = true; Object.assign(this.sun.shadow.camera, { left: -310, right: 310, top: 310, bottom: -310, near: 10, far: 1000 }); this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = 1.2;
      this.hemi = new T.HemisphereLight('#fff', '#444', 1); this.scene.add(this.sun, this.hemi);
      this.sky = new T.Mesh(new T.SphereGeometry(2200, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C('#fff') }, b: { value: C('#fff') }, s: { value: C('#fff') }, d: { value: this.sun.position.clone().normalize() }, n: { value: 0 } },
        vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 v;uniform vec3 a,b,s,d;uniform float n;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 q=normalize(v);float t=pow(clamp(q.y*1.25+.04,0.,1.),.55);vec3 c=mix(b,a,t);float g=max(dot(q,d),0.);c+=s*(pow(g,900.)*1.2+pow(g,14.)*.13);vec3 k=floor(q*190.);if(n>0.&&q.y>.05)c+=n*step(.9965,h(k))*h(k+3.)*.8;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.scene.add(this.sky);
      this.world3 = new T.Group(); this.sensors3 = new T.Group(); this.over = new T.Group(); this.scene.add(this.world3, this.sensors3, this.over);
      this.ctl = { mode: 'orbit', target: new T.Vector3(6, 26, 0), dist: 370, yaw: -2.55, pitch: .36, g: null }; this.ctl.g = { target: this.ctl.target.clone(), dist: 370, yaw: -2.55, pitch: .36 };
      this.keys = new Set(); this.inset = this.drop = 0; this.region = { x: 0, y: 0, w: 1, h: 1 }; this.tag = new Map(); this.buildCells(); this.buildFeeds(); this.controls();
    }
    controls() {
      const c = this.canvas, g = this.ctl.g, P = new Map(); let moved = 0, pinch = 0;
      const pan = (dx, dy) => { const k = this.ctl.dist * .0016, s = Math.sin(this.ctl.yaw), q = Math.cos(this.ctl.yaw); g.target.x = M.clamp(g.target.x + (dx * q + dy * s) * k, -320, 320); g.target.z = M.clamp(g.target.z + (dy * q - dx * s) * k, -320, 320); this.free(); };
      c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; c.focus({ preventScroll: true }); });
      c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy);
        if (P.size === 1) { if (this.look && !this.cloudOn) return; if (e.buttons & 6 || e.shiftKey) pan(dx, dy); else { g.yaw += dx * .0052; g.pitch = M.clamp(g.pitch + dy * .0045, -.12, 1.55); } }
        else { const o = [...P].find(([i]) => i !== e.pointerId)[1], d = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (pinch) g.dist = M.clamp(g.dist * pinch / d, 14, 900); pinch = d; pan(dx * .5, dy * .5); }
        P.set(e.pointerId, [e.clientX, e.clientY]); });
      const up = e => { if (P.delete(e.pointerId) && e.type === 'pointerup' && moved < 6 && e.button === 0) this.onpick?.(e.clientX, e.clientY); };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault());
      c.addEventListener('wheel', e => { e.preventDefault();  g.dist = M.clamp(g.dist * Math.exp(e.deltaY * .0011), 14, 900); }, { passive: false });
      c.addEventListener('keydown', e => { if (/^(Key[WASDQE]|Arrow)/.test(e.code)) { this.keys.add(e.code); e.preventDefault(); } }); addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
      this.pan = pan;
    }
    free() { if (this.ctl.mode !== 'orbit') this.setMode('orbit'); }
    setMode(m, id) { const c = this.ctl, g = c.g; if (c.mode === 'top' && m !== 'top' && g.pitch > 1.5) g.pitch = .5; c.mode = m; c.id = id; if (m === 'top') { g.pitch = 1.55; g.yaw = Math.PI; g.target.set(0, 20, 0); g.dist = 640; } if (m === 'follow') g.dist = Math.min(g.dist, 95); this.onmode?.(m, id); }
    home() { const g = this.ctl.g; this.setMode('orbit'); g.target.set(6, 26, 0); g.dist = this.far(); g.yaw = -2.55; g.pitch = .36; }
    far() { return M.clamp(370 * 1.15 / (this.region.w / Math.max(1, this.region.h)), 370, 640); }                // stand further back on a tall screen

    /* What the thermal camera would see: each thing gets a flat grey for how warm it is. */
  warm(o, k) { o.userData.warm = [].concat(o.material).map(() => this.greys[k] ??= new T.MeshLambertMaterial({ color: new T.Color(k, k, k), emissive: new T.Color(k * .35, k * .35, k * .35) })); if (!Array.isArray(o.material)) o.userData.warm = o.userData.warm[0]; }
  swap(on) { const f = o => { if (o.userData.warm) { if (on) { o.userData.cool ??= o.material; o.material = o.userData.warm; } else if (o.userData.cool) { o.material = o.userData.cool; o.userData.cool = null; } } }; this.world3.traverse(f); for (const d of this.drones3) d.traverse(f); }

  /* ---------- the world ---------- */
    setWorld(sim) {
      const W = sim.world; if (this.W !== W) {
        this.W = W; this.world3.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose(); }); }); this.world3.clear(); this.lit = []; this.greys = {};
        const add = (g, m, cast = true, rec = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = rec; this.world3.add(o); return o; };
        // ground: one mesh from the same height grid the sensors ray-trace
        const n = W.n, pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), ix = [];
        for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { pos.set([-W.half + i * W.cell, W.h[k], -W.half + j * W.cell], k * 3); uv.set([i / (n - 1), 1 - j / (n - 1)], k * 2); if (i < n - 1 && j < n - 1) ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
        const map = new T.CanvasTexture(this.paint(W)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; this.warm(add(g, new T.MeshStandardMaterial({ map, roughness: 1 }), false), .1);
        const far = new T.PlaneGeometry(3000, 3000, 100, 100); far.rotateX(-Math.PI / 2); const fp = far.attributes.position;
        for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), z = fp.getZ(i), e = Math.max(Math.abs(x), Math.abs(z)), o = e - 300; fp.setY(i, e < 299 ? W.height(x, z) - 26 : W.height(x, z) * Math.exp(-o / 240) - 1.4 + 95 * M.smooth(60, 900, o) * W.noise(x / 210 + 5, z / 210 + 8)); } far.computeVertexNormals(); this.warm(add(far, new T.MeshStandardMaterial({ color: '#4d5648', roughness: 1 }), false), .07);
        // contour lines every 4 m, for the evidence view: this much you would know from a survey map
        const cl = [], cc = []; for (let j = 0; j < n - 1; j += 2) for (let i = 0; i < n - 1; i += 2) { const q = (a, b) => W.h[Math.min(n - 1, j + b) * n + Math.min(n - 1, i + a)], X = -W.half + i * W.cell, Z = -W.half + j * W.cell, S = 2 * W.cell, c = [[q(0, 0), 0, 0], [q(2, 0), S, 0], [q(2, 2), S, S], [q(0, 2), 0, S]], lo = Math.min(...c.map(v => v[0])), hi = Math.max(...c.map(v => v[0])); for (let L = Math.ceil(lo / 4) * 4; L < hi; L += 4) { const e = []; for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if ((a[0] < L) !== (b[0] < L)) { const f = (L - a[0]) / (b[0] - a[0]); e.push([X + a[1] + (b[1] - a[1]) * f, L + .2, Z + a[2] + (b[2] - a[2]) * f]); } } if (e.length >= 2) { cl.push(...e[0], ...e[1]); const v = L % 20 === 0 ? .42 : .2; for (let k = 0; k < 2; k++) cc.push(.45 * v, .68 * v, .82 * v); } } }
        if (this.contour) { this.scene.remove(this.contour); this.contour.geometry.dispose(); } const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cl, 3)); cg.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); this.contour = new T.LineSegments(cg, new T.LineBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })); this.scene.add(this.contour);
        // trees
        const cone = new T.ConeGeometry(1, 1, 7), ball = new T.IcosahedronGeometry(1, 1), stem = new T.CylinderGeometry(.09, .13, 1, 5), pine = W.trees.filter(t => t.tint < .62), leaf = W.trees.filter(t => t.tint >= .62), m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color();
        const inst = (geo, list, mat, fn) => { const o = new T.InstancedMesh(geo, mat, list.length); list.forEach((t, i) => { const [y, s, h, c] = fn(t); m4.compose(new T.Vector3(t.x, y, t.z), q.setFromAxisAngle(new T.Vector3(0, 1, 0), t.tint * 40), new T.Vector3(s, h, s)); o.setMatrixAt(i, m4); o.setColorAt(i, col.set(c)); }); o.castShadow = o.receiveShadow = true; this.world3.add(o); this.warm(o, .13); o.userData.warm = this.treeWarm ??= new T.MeshLambertMaterial({ color: '#3a3a3a', emissive: '#0c0c0c' }); }, bark = new T.MeshStandardMaterial({ color: '#fff', roughness: 1 }), green = new T.MeshStandardMaterial({ color: '#fff', roughness: 1, flatShading: true });
        const pg = t => `hsl(${112 + t.tint * 40},${20 + t.tint * 12}%,${19 + (t.tint * 97 % 1) * 9}%)`, lg = t => `hsl(${68 + (t.tint * 53 % 1) * 34},27%,${25 + (t.tint * 91 % 1) * 10}%)`;
        inst(stem, W.trees, bark, t => [t.y + t.h * .2, t.h * .35, t.h * .45, '#4b4034']); inst(cone, pine, green, t => [t.y + t.h * .45, t.r, t.h * .6, pg(t)]); inst(cone, pine, green, t => [t.y + t.h * .74, t.r * .68, t.h * .52, pg(t)]); inst(ball, leaf, green, t => [t.y + t.h * .62, t.r * 1.15, t.h * .36, lg(t)]);
        // buildings
        for (const b of W.buildings) {
          const box = new T.BoxGeometry(b.w, b.h, b.d); let o; if (b.kind !== 'glass') { box.clearGroups(); box.addGroup(0, 12, 0); box.addGroup(24, 12, 0); box.addGroup(12, 12, 1); }
          if (b.kind === 'glass') { o = add(box, new T.MeshStandardMaterial({ color: '#8fb9c9', roughness: .08, metalness: .55, transparent: true, opacity: .42 }), false); const L = []; const hw = b.w / 2, hd = b.d / 2, hh = b.h / 2; for (let y = 0; y <= 5; y++) { const v = -hh + b.h * y / 5; L.push(-hw, v, -hd, hw, v, -hd, hw, v, -hd, hw, v, hd, hw, v, hd, -hw, v, hd, -hw, v, hd, -hw, v, -hd); } for (let i = 0; i <= 8; i++) { const v = -hw + b.w * i / 8; L.push(v, -hh, -hd, v, hh, -hd, v, -hh, hd, v, hh, hd); } for (let i = 0; i <= 6; i++) { const v = -hd + b.d * i / 6; L.push(-hw, -hh, v, -hw, hh, v, hw, -hh, v, hw, hh, v); } const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(L, 3)); o.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#2f434c' }))); }
          else { const wall = this.windows(b), roof = new T.MeshStandardMaterial({ color: b.kind === 'brick' ? '#5d5552' : '#6d7170', roughness: 1 }); o = add(box, [wall, roof]); this.lit.push(wall); const cap = new T.Mesh(new T.BoxGeometry(b.w * .3, 1.8, b.d * .26), roof); cap.position.set(b.w * .14, b.h / 2 + .9, -b.d * .1); cap.castShadow = true; o.add(cap); }
          o.position.set(b.x, b.y + b.h / 2, b.z); this.warm(o, b.kind === 'glass' ? .3 : .42); o.children.forEach(c => c.isMesh && this.warm(c, .75));
        }
      }
      this.buildDrones(sim); this.buildSensors(sim); this.setAir(sim.o.air); this.sky3 = null;
    }
    paint(W) {
      const n = 900, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) {
        const X = (i / (n - 1) - .5) * 600, Z = (j / (n - 1) - .5) * 600, h = W.height(X, Z), sl = Math.hypot(W.height(X + 3, Z) - h, W.height(X, Z + 3) - h) / 3, a = W.noise(X / 34, Z / 34), b = W.noise(X / 5 + 7, Z / 5);
        let q = mix([92, 104, 66], [134, 128, 84], a * .9); const fx = Math.floor((X * .94 + Z * .33) / 58), fz = Math.floor((Z * .94 - X * .33) / 44), f = W.noise(fx * 7.3 + 60, fz * 5.1 + 20);
        if (h < 9 && f > .52) { const row = .5 + .5 * Math.sin((X * .94 + Z * .33) * (f > .7 ? 1.5 : 1.1)); q = mix(q, f > .7 ? [150, 136, 86] : [82, 98, 56], .72); q = mix(q, [70, 66, 44], row * .18); }
        q = mix(q, [118, 112, 102], M.smooth(.34, .7, sl)); q = mix(q, [98, 100, 78], M.smooth(24, 50, h) * .6); const v = .86 + b * .26; const r = W.roadDist(X, Z);
        if (r < 6.5) { q = mix([74, 76, 77], q, M.smooth(4.2, 6.4, r)); if (r < .32 && (X + Z + 900) % 9 < 4.6) q = [196, 192, 176]; }
        d[k] = q[0] * v; d[k + 1] = q[1] * v; d[k + 2] = q[2] * v; d[k + 3] = 255;
      } x.putImageData(im, 0, 0); return c;
    }
    windows(b) {
      const mk = night => { const c = document.createElement('canvas'), w = c.width = 256, h = c.height = 128, x = c.getContext('2d'), r = M.rng(b.x * 100 | 0, 'win'); x.fillStyle = night ? '#000' : b.kind === 'brick' ? '#8d6a59' : '#a9a9a2'; x.fillRect(0, 0, w, h); if (!night) { x.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 32) x.fillRect(0, y, w, 3); } for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const on = r() < .4; x.fillStyle = night ? (on ? `hsl(${36 + r() * 12},75%,${46 + r() * 22}%)` : '#000') : `hsl(205,17%,${22 + r() * 14}%)`; x.fillRect(i * 32 + 8, j * 32 + 9, 17, 16); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
      return new T.MeshStandardMaterial({ map: mk(0), emissiveMap: mk(1), emissive: C('#fff'), emissiveIntensity: 0, roughness: .85 });
    }
    setAir(a) {
      const e = ENV[a], u = this.sky.material.uniforms; u.a.value.set(e.top); u.b.value.set(e.low); u.s.value.set(e.sun).multiplyScalar(Math.min(1, e.si * .4)); u.n.value = a === 'night' ? 1 : 0;
      this.scene.fog.color.set(e.fog); this.scene.fog.density = e.den; this.sun.color.set(e.sun); this.sun.intensity = e.si; this.hemi.color.set(e.sky); this.hemi.groundColor.set(e.gnd); this.hemi.intensity = e.hi; this.renderer.toneMappingExposure = e.exp; this.lit?.forEach(m => m.emissiveIntensity = a === 'night' ? 1.3 : a === 'fog' || a === 'rain' ? .35 : 0); this.wet = a === 'rain'; this.renderer.shadowMap.needsUpdate = true; this.env = e; this.air = a; for (const id in this.feeds) this.feeds[id].t = null;
    }
    /* Everything that moves, one mesh each, made when it shows up. Drawn bigger than life in the world view, true to size in the cameras. */
    buildDrones() { for (const o of this.movers?.values() || []) this.scene.remove(o.g); this.movers = new Map(); for (const o of this.paths?.values() || []) this.scene.remove(o); this.paths = new Map(); }
    get drones3() { return [...this.movers.values()].map(o => o.g); }
    mesh(d) {
      const P = this.parts ??= { body: new T.MeshStandardMaterial({ color: '#23282c', roughness: .5, metalness: .3 }), pale: new T.MeshStandardMaterial({ color: '#c9cdca', roughness: .6 }), disc: new T.MeshBasicMaterial({ color: '#cfd8dc', transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false }), bird: new T.MeshStandardMaterial({ color: '#d9d9d2', roughness: .9, side: T.DoubleSide }), crow: new T.MeshStandardMaterial({ color: '#1b1d20', roughness: .9, side: T.DoubleSide }), arm: new T.BoxGeometry(1, .05, .07), hull: new T.SphereGeometry(.2, 12, 8), rot: new T.CircleGeometry(.24, 18), lamp: new T.SphereGeometry(.045, 6, 6), box: new T.BoxGeometry(1, 1, 1),
        wing: (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, .13, 0, 0, -.13, .5, 0, -.09, 0, 0, .13, .5, 0, -.09, .28, 0, .05], 3)); g.computeVertexNormals(); return g; })(), delta: (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, .02, .24, .5, 0, -.16, 0, .05, -.10, 0, .02, .24, 0, .05, -.10, -.5, 0, -.16, 0, .02, .24, 0, -.03, -.10, .5, 0, -.16, 0, .02, .24, -.5, 0, -.16, 0, -.03, -.10], 3)); g.computeVertexNormals(); return g; })() };
      const g = new T.Group(), add = (geo, m) => { const o = new T.Mesh(geo, m); g.add(o); return o; };
      if (d.is === 'car') { const c = new T.MeshStandardMaterial({ color: ['#8c3a33', '#c4c7c5', '#3b5168'][d.i % 3], roughness: .4, metalness: .3 }), a = add(P.box, c); a.scale.set(1.8, .8, 4.2); const b = add(P.box, P.body); b.scale.set(1.6, .6, 2.1); b.position.set(0, .65, -.2); g.userData.size = [1, 1]; }
      else if (d.is === 'bird') { const m = d.type === 'Crow' ? P.crow : P.bird, b = add(P.hull, m); b.scale.set(.32, .3, 1.1); const L = add(P.wing, m), R = add(P.wing, m); R.scale.x = -1; g.userData.wings = [L, R]; g.userData.size = [d.span * 2.6, d.span]; }
      else if (d.model === 'wing') { add(P.delta, P.pale); const b = add(P.hull, P.body); b.scale.set(.3, .3, .8); g.userData.size = [2.6 + d.span * 2.2, d.span]; }
      else { const n = d.model === 'heavy' ? 6 : 4, h = add(P.hull, d.model === 'mini' ? P.pale : P.body); h.scale.set(1, .55, 1.5); for (let k = 0; k < n; k++) { const a = (k + .5) * 2 * Math.PI / n, m = add(P.arm, P.body); m.scale.x = .5; m.rotation.y = Math.PI / 2 - a; m.position.set(Math.sin(a) * .25, 0, Math.cos(a) * .25); const r = add(P.rot, P.disc); r.rotation.x = -Math.PI / 2; r.position.set(Math.sin(a) * .5, .09, Math.cos(a) * .5); const l = add(P.lamp, this.lamps ??= new T.MeshBasicMaterial({ color: '#8dff9a' })); l.position.set(Math.sin(a) * .5, -.05, Math.cos(a) * .5); } g.userData.size = [2.6 + d.span * 2.2, d.span]; }
      for (const m of new Set(g.children.map(o => o.material))) { const L = g.children.filter(o => o.material === m && !(g.userData.wings || []).includes(o)); if (L.length < 2) continue; const P3 = [], N3 = [], v = new T.Vector3(); for (const o of L) { o.updateMatrix(); const q = o.geometry, a = q.attributes.position, b = q.attributes.normal, ix = q.index; for (let i = 0; i < (ix ? ix.count : a.count); i++) { const k = ix ? ix.getX(i) : i; P3.push(...v.fromBufferAttribute(a, k).applyMatrix4(o.matrix)); N3.push(...v.fromBufferAttribute(b, k).transformDirection(o.matrix)); } g.remove(o); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P3, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N3, 3)); g.add(new T.Mesh(q, m)); }
      g.traverse(o => { if (o.isMesh) this.warm(o, d.is === 'bird' ? .8 : d.is === 'car' ? 1 : 1.6); }); this.scene.add(g); return g;
    }
    move(sim, lead) {
      if (sim.t !== this.pastT) { if (sim.t < this.pastT) this.past = []; this.pastT = sim.t; (this.past ??= []).push({ t: sim.t, at: new Map([...sim.drones, ...sim.birds, ...sim.cars].map(d => [d, d.p])) }); if (this.past.length > 14) this.past.shift(); }
      const live = new Set(), all = [...sim.drones, ...sim.birds, ...sim.cars];
      for (const d of all) {
        live.add(d); let o = this.movers.get(d); if (!o) this.movers.set(d, o = { g: this.mesh(d) }); const g = o.g; g.position.set(d.p[0] + d.v[0] * lead, d.p[1] + d.v[1] * lead, d.p[2] + d.v[2] * lead); const h = Math.atan2(d.v[0], d.v[2]);
        if (d.is === 'drone' && d.model !== 'wing') { const s = d.model === 'fpv' ? .045 : .028; g.rotation.set(M.clamp(d.v[2] * s, -.7, .7), 0, M.clamp(-d.v[0] * s, -.7, .7)); } else { const turn = o.h === undefined ? 0 : Math.atan2(Math.sin(h - o.h), Math.cos(h - o.h)); if (o.t !== sim.t) { o.bank = (o.bank || 0) * .85 - M.clamp(turn * 18, -.8, .8) * .15; o.h = h; o.t = sim.t; } g.rotation.set(0, h, d.is === 'car' ? 0 : o.bank || 0, 'YXZ'); }
        if (g.userData.wings) { const a = d.flapping ? Math.sin((d.t + lead) * d.flap * 6.28) * .75 : .12; g.userData.wings[0].rotation.z = a; g.userData.wings[1].rotation.z = -a; }
      }
      for (const [d, o] of this.movers) if (!live.has(d)) { this.scene.remove(o.g); this.movers.delete(d); }
    }
    /* put everything back where it was when a camera took its picture */
    then(t) { const L = this.past || [], q = L.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a, L[0]); if (q) for (const [d, o] of this.movers) { const p = q.at.get(d); if (p) { o.now = o.g.position.toArray(); o.g.position.set(...p); } } }
    back() { for (const o of this.movers.values()) if (o.now) { o.g.position.set(...o.now); o.now = null; } }
    size(real) { for (const o of this.movers.values()) o.g.scale.setScalar(o.g.userData.size[real ? 1 : 0]); }
    /* The truth, drawn only for comparing: where each drone really went and really is. */
    truth(sim, tracks, lead, picked) {
      const live = new Set();
      for (const d of sim.drones) {
        live.add(d); let o = this.paths.get(d); if (!o) { o = new T.Group(); const l = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85, fog: false, toneMapped: false })); l.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(77 * 3), 3)); l.frustumCulled = false; const m = new T.Mesh(this.gem ??= new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, fog: false, toneMapped: false })); o.add(l, m); o.renderOrder = 8; this.scene.add(o); this.paths.set(d, o); }
        const pick = sim.evaluator.pairs.get(picked)?.thing === d, P = (sim.evaluator.path.get(d) || []).slice(pick ? 0 : -28), a = o.children[0].geometry.attributes.position; let n = 0; for (const p of P) a.array.set(p, n++ * 3); const now = M.add(d.p, d.v, lead); a.array.set(now, n++ * 3); a.needsUpdate = true; o.children[0].geometry.setDrawRange(0, n); o.children[1].position.set(...now); o.children[1].scale.setScalar(Math.max(1.4, this.cam.position.distanceTo(o.children[1].position) * .0075)); o.userData.pick = pick;
      }
      for (const [d, o] of this.paths) if (!live.has(d)) { this.scene.remove(o); this.paths.delete(d); }
    }
    buildSensors(sim) {
      this.sensors3.clear(); this.sens = {}; for (const el of this.labels.querySelectorAll('.stag')) el.remove();
      const steel = new T.MeshStandardMaterial({ color: '#c9cdca', roughness: .5, metalness: .4 }), dark = new T.MeshStandardMaterial({ color: '#2a2f33', roughness: .5 });
      for (const s of sim.sensors) {
        const g = new T.Group(), p = s.survey.p, gy = this.W.height(p[0], p[2]), col = SF.COLORS[s.id], h = p[1] - gy; g.position.set(p[0], gy, p[2]);
        const pole = new T.Mesh(new T.CylinderGeometry(.22, .34, h - .8, 8), steel); pole.position.y = h / 2 - .4; const base = new T.Mesh(new T.BoxGeometry(3, 1.8, 3), steel); base.position.y = .5; g.add(pole, base);
        const head = new T.Group(); head.position.y = h; const tint = new T.MeshStandardMaterial({ color: col, roughness: .5, emissive: col, emissiveIntensity: .25 });
        const add = (geo, m, x = 0, y = 0, z = 0, rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; head.add(o); return o; };
        if (s.type === 'lidar') { add(new T.CylinderGeometry(1, 1, .7, 20), dark, 0, -.4); add(new T.CylinderGeometry(.95, .95, .8, 20), tint, 0, .3); }
        else if (s.type === 'radar') { const o = add(new T.BoxGeometry(4.2, 2.6, .5), dark); add(new T.BoxGeometry(3.8, 2.2, .1), tint, 0, 0, .3); }
        else if (s.type === 'acoustic') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; add(new T.SphereGeometry(.3, 8, 6), tint, Math.sin(a) * 1.4, .2, Math.cos(a) * 1.4); } add(new T.CylinderGeometry(1.4, 1.4, .1, 6), dark); }
        else { add(new T.BoxGeometry(1.5, 1.2, 2.4), dark); add(new T.CylinderGeometry(.42, .5, .6, 14), tint, 0, 0, 1.4, Math.PI / 2); if (s.type === 'depth') add(new T.CylinderGeometry(.42, .5, .6, 14), tint, 1, 0, 1.4, Math.PI / 2); }
        g.add(head); g.traverse(o => o.castShadow = true); this.sensors3.add(g);
        const cone = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: col, transparent: true, opacity: .3, depthWrite: false, toneMapped: false })), axes = new T.AxesHelper(12), trueAxes = new T.AxesHelper(9); axes.visible = trueAxes.visible = false; trueAxes.material = trueAxes.material.clone(); trueAxes.material.opacity = .45; trueAxes.material.transparent = true;
        const lines = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: col, transparent: true, opacity: .75, fog: false, toneMapped: false })); lines.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(80 * 6), 3)); lines.frustumCulled = false;
        const pts = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: col, size: 2.1, sizeAttenuation: false, transparent: true, opacity: .85, fog: false, toneMapped: false })); pts.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(2400 * 3), 3)); pts.frustumCulled = false;
        this.sensors3.add(cone, axes, trueAxes, lines, pts); const b = document.createElement('button'); b.className = 'stag'; b.style.setProperty('--c', col); b.textContent = s.label; b.onclick = () => this.onsensor?.(s.id); this.labels.append(b); this.sens[s.id] = { g, head, cone, axes, trueAxes, lines, pts, b, stamp: -1 }; this.coverage(sim, s);
      }
      this.refs ??= (() => { const o = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#ff9a4d', fog: false, toneMapped: false, depthTest: false })), p = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#fff', size: 7, sizeAttenuation: false, fog: false, toneMapped: false, depthTest: false })); o.renderOrder = p.renderOrder = 10; o.frustumCulled = p.frustumCulled = false; this.scene.add(o, p); return { o, p }; })(); this.showRefs(null);
    }
    pose(sim, s) { return sim.engine.sensors.get(s.id)?.calibration || s.survey; }
    coverage(sim, s) {                                                 // drawn from the pose the system BELIEVES, so a knocked sensor looks fine here
      const v = this.sens[s.id], c = this.pose(sim, s), R = M.rot(c.yaw, c.pitch, c.roll), P = [], at = (a, e, r) => M.add(c.p, M.apply(R, M.dirOf(a, e)), r), seg = (a, b) => P.push(...a, ...b), A = s.fovAz / 2, lo = s.elLo(), hi = s.elHi(), N = 24;
      if (s.fovAz > 6) for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832, b = (i + 1) / 72 * 6.2832; if (i % 2) seg(at(a, .02, s.range), at(b, .02, s.range)); }
      else { for (const a of [-A, A]) for (const e of [lo, hi]) seg(c.p, at(a, e, s.range)); for (const e of [lo, hi]) for (let i = 0; i < N; i++) seg(at(-A + 2 * A * i / N, e, s.range), at(-A + 2 * A * (i + 1) / N, e, s.range)); for (const a of [-A, A]) seg(at(a, lo, s.range), at(a, hi, s.range)); }
      v.cone.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); v.cone.geometry.computeBoundingSphere(); v.head.rotation.set(0, 0, 0); v.head.lookAt(new T.Vector3(...M.add([0, 0, 0], M.apply(R, [0, 0, 1]))).add(v.head.getWorldPosition(new T.Vector3())));
      const setAx = (o, q) => { o.position.set(...q.p); const m = M.rot(q.yaw, q.pitch, q.roll); o.setRotationFromMatrix(new T.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1)); }; setAx(v.axes, c); setAx(v.trueAxes, s.mount);
    }
    frames(id, on) { for (const k in this.sens) { this.sens[k].axes.visible = on && k === id; this.sens[k].trueAxes.visible = on && k === id && this.show.truth; } }
    showRefs(list) { const { o, p } = this.refs; o.visible = p.visible = !!list; if (!list) return; p.geometry.setAttribute('position', new T.Float32BufferAttribute(list.flatMap(q => q.p), 3)); o.geometry.setAttribute('position', new T.Float32BufferAttribute(list.flatMap(q => [...q.p, ...q.seen]), 3)); }

    rain(dt) {
      if (!this.drops) { const n = 900, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); this.dropAt = Array.from({ length: n }, () => [Math.random() * 160 - 80, Math.random() * 90, Math.random() * 160 - 80]); this.drops = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#c5d3da', transparent: true, opacity: .3, fog: false })); this.drops.frustumCulled = false; this.scene.add(this.drops); }
      if (!this.wet) return; const a = this.drops.geometry.attributes.position, c = this.cam.position; this.dropAt.forEach((q, i) => { q[1] -= dt * 70; if (q[1] < 0) q[1] += 90; a.array.set([c.x + q[0], c.y - 45 + q[1], c.z + q[2], c.x + q[0] + .25, c.y - 43.2 + q[1], c.z + q[2]], i * 6); }); a.needsUpdate = true;
    }

    /* ---------- the evidence map ---------- */
    buildCells() {
      const cap = this.cap = 9000, box = new T.BoxGeometry(1, 1, 1), g = new T.InstancedBufferGeometry(); g.index = box.index; g.attributes.position = box.attributes.position; g.attributes.uv = box.attributes.uv;
      const at = (n, s) => { const a = new T.InstancedBufferAttribute(new Float32Array(cap * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.cp = at('off', 3); this.cc = at('col', 4);
      this.boxes = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { size: { value: 8 } }, vertexShader: 'attribute vec3 off;attribute vec4 col;uniform float size;varying vec4 c;varying vec2 u;void main(){c=col;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(off+position*size*.94,1.);}', fragmentShader: 'varying vec4 c;varying vec2 u;void main(){vec2 q=min(u,1.-u);float e=1.-smoothstep(0.,.07,min(q.x,q.y));gl_FragColor=vec4(c.rgb,c.a*(.22+.78*e));}' })); this.boxes.frustumCulled = false; this.boxes.renderOrder = 4; this.scene.add(this.boxes);
      const pg = new T.BufferGeometry(); const pa = (n, s) => { const a = new T.BufferAttribute(new Float32Array(cap * s), s); a.setUsage(T.DynamicDrawUsage); pg.setAttribute(n, a); return a; }; this.pp = pa('position', 3); this.pc = pa('col', 4); this.ps = pa('sz', 1);
      this.glow = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 }, g: { value: 1 } }, vertexShader: 'attribute vec4 col;attribute float sz;uniform float k;varying vec4 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(sz*k/-p.z,2.,220.);}', fragmentShader: 'varying vec4 c;uniform float g;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*3.2)-.04;if(a<=0.)discard;gl_FragColor=vec4(c.rgb,c.a*a*g);}' })); this.glow.frustumCulled = false; this.glow.renderOrder = 5; this.scene.add(this.glow);
    }
    drawCells(sim) {
      const m = sim.engine.map, r = m.res, w = sim.engine.weights(), t = sim.engine.t, S = this.show, out = {}, col = {}, count = this.count = { occupied: 0, possible: 0, free: 0, conflict: 0, unknown: 0 }; for (const k in SF.STATE) { const c = C(SF.STATE[k]); col[k] = [c.r, c.g, c.b].map(v => v ** (1 / 2.2)); } const surf = [.52, .68, .80]; let n = 0, q = 0; const late = [];
      this.boxes.material.uniforms.size.value = r;
      const box = (x, y, z, c, a) => { if (n < this.cap) { this.cp.array.set([x, y, z], n * 3); this.cc.array.set([...c, a], n++ * 4); } }, pt = (x, y, z, c, a, s) => { if (q < this.cap) { this.pp.array.set([x, y, z], q * 3); this.pc.array.set([...c, a], q * 4); this.ps.array[q++] = s; } };
      for (const c of m.cells.values()) {
        m.read(c, t, w, out); count[out.state]++; const x = (c.i + .5) * r, y = (c.j + .5) * r, z = (c.k + .5) * r;
        if (out.state === 'conflict') { box(x, y, z, col.conflict, .9); late.push([x, y, z, col.conflict, .4, r * 2.2]); }
        else if (out.object && out.occ > .12 && out.state !== 'free') { const s = 1 - Math.exp(-out.occ * .75), on = out.state === 'occupied'; pt(x, y, z, on ? col.occupied : col.possible, on ? .35 + .5 * s : .5 * s * s + .03, r * (1.5 + 1.6 * s)); if (on) box(x, y, z, col.occupied, .85 * s); }
        else if (out.state === 'occupied' || (out.state === 'possible' && !out.object)) { if (S.surfaces) box(x, y, z, surf, .07 + .22 * (1 - Math.exp(-out.occ))); }
        else if (out.state === 'free' && S.free) late.push([x, y, z, col.free, .5, r * .34]);
      }
      this.nObj = q; for (const a of late) pt(...a);
      if (S.unknown) { const h = Math.ceil(240 / r), j = Math.floor(this.slice / r); for (let i = -h; i < h; i++) for (let k = -h; k < h; k++) { const c = m.cells.get(m.key(i, j, k)); if (!c || m.read(c, t, w, out).state === 'unknown') pt((i + .5) * r, (j + .5) * r, (k + .5) * r, col.unknown, .55, r * .3); } }
      this.boxes.geometry.instanceCount = n; this.cp.needsUpdate = this.cc.needsUpdate = true; this.nGlow = q; this.pp.needsUpdate = this.pc.needsUpdate = this.ps.needsUpdate = true;
    }
    /* First cell along the line of sight that the map has something to say about. */
    pick(x, y, sim) { const b = this.canvas.getBoundingClientRect(), v = new T.Vector3((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2, .5).unproject(this.cam).sub(this.cam.position).normalize(), m = sim.engine.map, w = sim.engine.weights(); let hit = null; m.walk(this.cam.position.toArray(), v.toArray(), 1, 1100, (i, j, k) => { const c = m.cells.get(m.key(i, j, k)); if (!c) return; const r = m.read(c, sim.engine.t, w); if (r.state === 'conflict' || r.state === 'occupied') { hit = { i, j, k }; return true; } }); return hit; }

    /* ---------- sensor feeds ---------- */
    /* Cameras get a real render from where they truly stand. LiDAR and depth get a point cloud built from their own returns. */
    buildFeeds() {
      this.fcam = new T.PerspectiveCamera(40, 1, 2.6, 2600); this.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quad = frag => { const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, s: { value: 0 }, n: { value: .02 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float s,n;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+s)*43758.5);}' + frag }), sc = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return { sc, m }; };
      this.qEye = quad('void main(){gl_FragColor=vec4(texture2D(t,u).rgb+(h(gl_FragCoord.xy)-.5)*n,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
      this.qHeat = quad('void main(){float v=clamp(texture2D(t,u).g*1.15+(h(gl_FragCoord.xy)-.5)*.05,0.,1.);v=pow(v,.62);vec3 a=vec3(.02,.02,.10),b=vec3(.36,.05,.46),c=vec3(.93,.33,.18),d=vec3(1.,.82,.35),e=vec3(1.);gl_FragColor=vec4(v<.25?mix(a,b,v*4.):v<.55?mix(b,c,(v-.25)/.3):v<.8?mix(c,d,(v-.55)*4.):mix(d,e,(v-.8)*5.),1.);}');
      const N = 6000, g = new T.BufferGeometry(); this.cloudP = new T.BufferAttribute(new Float32Array(N * 3).fill(-9999), 3); this.cloudC = new T.BufferAttribute(new Float32Array(N * 3), 3); g.setAttribute('position', this.cloudP); g.setAttribute('col', this.cloudC);
      this.cloud = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { k: { value: 1 } }, vertexShader: 'attribute vec3 col;uniform float k;varying vec3 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(1.1*k/-p.z,2.2*k/900.,9.*k/900.);}', fragmentShader: 'varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(c,1.);}' })); this.cloud.frustumCulled = false; this.cloud.visible = false; this.scene.add(this.cloud);
    }
    target(id, w, h) { let f = this.feeds[id]; w = Math.max(16, w | 0); h = Math.max(16, h | 0); if (!f) f = this.feeds[id] = { rt: new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, ...(id.length > 5 ? { magFilter: T.NearestFilter, minFilter: T.NearestFilter } : {}) }) }; if (f.w !== w || f.h !== h) { f.rt.setSize(w, h); f.w = w; f.h = h; } return f; }
    renderEye(s, w, h, crop, t) {
      const f = this.target(crop ? s.id + crop.n : s.id, w, h), c = this.fcam, m = s.mount, R = s.R, hot = s.type === 'thermal', F = this.scene.fog, keep = [F.color.clone(), F.density];
      c.aspect = s.px[0] / s.px[1]; c.fov = 2 * Math.atan(s.px[1] / 2 / s.focal()) / M.DEG; if (crop) c.setViewOffset(s.px[0], s.px[1], crop.u - w / 2, crop.v - h / 2, w, h); else c.clearViewOffset(); c.updateProjectionMatrix(); c.position.set(...m.p); c.up.set(...M.apply(R, [0, 1, 0])); c.lookAt(...M.add(m.p, M.apply(R, [0, 0, 1]), 10)); c.updateMatrixWorld();
      this.lens('world'); this.glow.visible = this.over.visible = this.sensors3.visible = false; const rf = this.refs.o.visible; this.refs.o.visible = this.refs.p.visible = false; this.sky.position.copy(c.position);
      if (t != null) this.then(t); this.size(true); for (const o of this.paths.values()) o.visible = false; if (hot) { this.swap(true); this.sky.visible = false; F.color.set('#050505'); F.density *= .45; }
      const r = this.renderer; r.setRenderTarget(f.rt); r.setClearColor(hot ? '#020202' : INK, 1); r.clear(); r.render(this.scene, c); r.setRenderTarget(null); r.setClearColor(INK, 1); this.size(false); if (t != null) { this.back(); f.t = t; }
      this.refs.o.visible = this.refs.p.visible = rf; if (hot) { this.swap(false); F.color.copy(keep[0]); F.density = keep[1]; }
    }
    paintEye(s, box, id = s.id) { const q = s.type === 'thermal' ? this.qHeat : this.qEye, r = this.renderer, y = this.hh - box.y - box.h; q.m.uniforms.t.value = this.feeds[id].rt.texture; q.m.uniforms.s.value = (this.turn % 97) / 7; q.m.uniforms.n.value = this.air === 'night' ? .05 : .012; r.setScissorTest(true); r.setViewport(box.x, y, box.w, box.h); r.setScissor(box.x, y, box.w, box.h); r.render(q.sc, this.quadCam); }
    fillCloud(sim, s) {
      const raw = sim.lastRaw[s.id]; if (!raw || raw.t === this.cloudT) return; if (this.cloudId !== s.id) { this.cloudP.array.fill(-9999); this.cloudId = s.id; } this.cloudT = raw.t;
      const [na, ne] = raw.grid, [fa, lo, hi] = raw.fov, P = raw.points, c = this.pose(sim, s), R = M.rot(c.yaw, c.pitch, c.roll), A = this.cloudP.array, C3 = this.cloudC.array, base = SF.COLORS[s.id], col = this.cc3 ??= new T.Color(); this.cc4 ??= new T.Color();
      for (let k = 0; k < P.length; k += 3) { const b = M.clamp(Math.floor((P[k + 1] - lo) / (hi - lo) * ne), 0, ne - 1) * na + M.clamp(Math.floor((P[k] + fa / 2) / fa * na), 0, na - 1); if (!P[k + 2]) { A[b * 3 + 1] = -9999; continue; } const p = M.add(c.p, M.apply(R, M.dirOf(P[k], P[k + 1])), P[k + 2]), h = M.clamp((p[1] + 2) / 46, 0, 1); A.set(p, b * 3); if (h < .45) col.set('#17324a').lerp(this.cc4.set(base), h / .45); else col.set(base).lerp(this.cc4.set('#ffffff'), (h - .45) / .55); C3.set([col.r, col.g, col.b].map(v => v ** (1 / 2.2)), b * 3); }
      let q = na * ne; const hit = [base, base].map(v => new T.Color(v)); for (const o of sim.lastObs[s.id]?.observations || []) for (let k = 0; k < 14 && q < 6000; k++) { const p = M.add(c.p, M.apply(R, o.direction), o.range); A.set([p[0] + Math.sin(k * 2.4) * .8, p[1] + Math.cos(k * 1.7) * .5, p[2] + Math.cos(k * 2.4) * .8], q * 3); C3.set([hit[0].r, hit[0].g, hit[0].b].map(v => v ** (1 / 2.2)), q++ * 3); } while (q < 6000 && A[q * 3 + 1] > -9000) A[q++ * 3 + 1] = -9999;
      this.cloudP.needsUpdate = this.cloudC.needsUpdate = true;
    }

    /* ---------- every frame ---------- */
    drawObservations(sim) {
      for (const s of sim.sensors) {
        const v = this.sens[s.id], on = this.obs[s.id] && s.enabled, L = sim.lastObs[s.id]; v.lines.visible = v.pts.visible = !!on; v.cone.visible = s.enabled && (this.show.coverage || this.hover === s.id); v.g.visible = s.id !== 'ACU-1' || s.enabled; if (!on || !L) continue; v.lines.material.opacity = .8 * M.clamp(1.2 - (sim.t - L.t) * 2, .1, 1); if (L.t === v.stamp) continue; v.stamp = L.t;
        const c = this.pose(sim, s), R = M.rot(c.yaw, c.pitch, c.roll), la = v.lines.geometry.attributes.position, pa = v.pts.geometry.attributes.position; let n = 0, q = 0;
        for (const o of L.observations.slice(0, 40)) { const d = M.apply(R, o.direction); if (o.range == null) la.array.set([...c.p, ...M.add(c.p, d, s.range)], n++ * 6); else { const p = M.add(c.p, d, o.range), e = 2.4; la.array.set([p[0] - e, p[1], p[2], p[0] + e, p[1], p[2], p[0], p[1] - e, p[2], p[0], p[1] + e, p[2]], n * 6); n += 2; } }
        if (L.rays) for (let k = 0; k < L.rays.length && q < 2400; k += 5) pa.array.set(M.add(c.p, M.apply(R, [L.rays[k], L.rays[k + 1], L.rays[k + 2]]), L.rays[k + 3]), q++ * 3);
        v.lines.geometry.setDrawRange(0, n * 2); v.pts.geometry.setDrawRange(0, q); la.needsUpdate = pa.needsUpdate = true;
      }
    }
    /* The mark on every object. Around it, one slice per sensor, lit while that sensor is a witness. Inside it, what it is:
       a square has said who it is, a clover hasn't, a dot is a bird, a bar is a car, a question mark is undecided. */
    static ring(k, sim) { const L = sim.sensors.filter(s => s.enabled), n = Math.max(1, L.length), a = 360 / n, now = sim.engine.t, out = []; L.forEach((s, i) => { const b = k.by.find(q => q.id === s.id), on = b && now - b.last < Math.max(1.3, 1.6 / s.rate); out.push(`${on ? '#e6e9e9' : 'rgba(230,233,233,.17)'} ${i * a}deg ${(i + 1) * a - 7}deg,transparent ${(i + 1) * a - 7}deg ${(i + 1) * a}deg`); }); return `conic-gradient(${out.join(',')})`; }
    static symbol(k) { const g = k.kind === 'drone' ? (k.claim && k.state !== 'single' ? '<path d="M3 21V4h18v17" stroke="#5fd6a2"/>' : '<path d="M5 20a4.4 4.4 0 0 1-.6-8.7A5 5 0 0 1 7 4.6a5.4 5.4 0 0 1 10 0 5 5 0 0 1 2.600 6.700A4.400 4.400 0 0 1 19 20" stroke="#ffd24a"/>') : k.kind === 'bird' ? '<path d="M4 10q4-3 8 3 4-6 8-3" stroke="#9aa9b4"/>' : k.kind === 'car' ? '<path d="M4 14h16" stroke="#9aa9b4"/>' : '<circle cx="12" cy="12" r="7" stroke="#ffd24a" stroke-dasharray="2.500 3"/>'; return `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" aria-hidden="true">${g}</svg>`; }
    drawTracks(sim, tracks, lead, picked) {
      const live = new Set(), far = this.cam.position; tracks = tracks.filter(k => !this.hide?.(k)); this.focus = tracks.some(k => k.id === picked);
      for (const k of tracks) {
        live.add(k.id); let v = this.tag.get(k.id);
        if (!v) {
          const el = document.createElement('button'); el.className = 'mark'; el.innerHTML = '<i></i><em></em><b></b><span></span>'; el.children[2].textContent = k.id; el.setAttribute('aria-label', 'Object ' + k.id); el.onclick = () => this.ontrack?.(k.id); this.labels.append(el);
          const mk = o => new T.MeshBasicMaterial({ color: '#e6e9e9', transparent: true, opacity: o, depthWrite: false, fog: false, toneMapped: false }), ell = new T.Mesh(this.sph ??= new T.SphereGeometry(1, 20, 14), mk(.16)), core = new T.Mesh(this.sph, mk(1)), foot = new T.Mesh(this.dsk ??= new T.CircleGeometry(1, 28), mk(.5)); foot.rotation.x = -Math.PI / 2;
          const line = (n, o) => { const l = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#a9c6d8', transparent: true, opacity: o, fog: false, toneMapped: false })); l.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); l.frustumCulled = false; return l; }, trail = line(70, .7), stem = line(2, .35), next = line(30, 1), was = line(62, .55), gap = line(2, .9); next.material.color.set('#ff9f43'); was.material.color.set('#ff9f43'); gap.material.color.set('#ff5a45'); const spot = new T.Mesh(this.sph, mk(.95)); spot.material.color.set('#ff9f43'); ell.renderOrder = 6; this.over.add(ell, core, foot, trail, stem, next, was, gap, spot); v = { el, ell, core, foot, trail, stem, next, was, gap, spot, n: 0, last: -1 }; this.tag.set(k.id, v);
        }
        const p = M.add(k.p, k.v, lead);
        if (sim.t - v.last > .2 || sim.t < v.last) { const a = v.trail.geometry.attributes.position; if (v.n === 70) { a.array.copyWithin(0, 3); v.n--; } a.array.set(k.p, v.n++ * 3); a.needsUpdate = true; v.trail.geometry.setDrawRange(0, v.n); v.last = sim.t; const e = M.eig3(k.cov), B = new T.Matrix4(), ax = [0, 1, 2].map(i => new T.Vector3(e.vec[0][i], e.vec[1][i], e.vec[2][i])); if (ax[0].clone().cross(ax[1]).dot(ax[2]) < 0) ax[2].negate(); B.makeBasis(...ax); v.ell.quaternion.setFromRotationMatrix(B); v.ell.scale.set(...e.val.map(q => Math.sqrt(Math.max(.01, q) * 7.81))); v.el.firstChild.style.background = View.ring(k, sim); const y = k.kind + (k.claim && k.state !== 'single' ? 1 : 0); if (v.kind !== y) { v.kind = y; v.el.children[1].innerHTML = View.symbol(k); v.el.dataset.k = k.kind; } }
        v.ell.position.set(...p); v.core.position.set(...p); v.core.scale.setScalar(Math.max(.7, Math.hypot(p[0] - far.x, p[1] - far.y, p[2] - far.z) * .0042)); v.foot.position.set(p[0], .3, p[2]); v.foot.scale.setScalar(1.3); const st = v.stem.geometry.attributes.position; st.array.set([...p, p[0], .3, p[2]]); st.needsUpdate = true;
        // predicted: where it should go next, and the string of places earlier predictions said it would be by now
        const put = (l, L) => { const a = l.geometry.attributes.position; let n = 0; for (const q of L) if (n * 3 < a.array.length) a.array.set(q, n++ * 3); a.needsUpdate = true; l.geometry.setDrawRange(0, n); }, log = sim.evaluator.log.get(k.id), real = sim.evaluator.pairs.get(k.id)?.thing; k.lead = p; put(v.next, [p, ...k.ahead.slice(1)]); put(v.was, log?.road || []); v.spot.position.set(...k.ahead.at(-1)); v.spot.scale.setScalar(Math.max(.6, Math.hypot(k.ahead.at(-1)[0] - far.x, k.ahead.at(-1)[1] - far.y, k.ahead.at(-1)[2] - far.z) * .0036)); put(v.gap, real?.is === 'drone' ? [p, M.add(real.p, real.v, lead)] : []); v.plane = k.kind === 'drone'; v.pick = picked === k.id;
        v.ell.visible = this.show.uncertainty; v.trail.visible = this.show.trails && (k.kind === 'drone' || picked === k.id); v.el.dataset.s = k.state; v.el.classList.toggle('on', picked === k.id); v.xy = [this.place(v.el, p, !this.look || this.cloudOn), (1 - this.v.y) / 2 * this.hh];
        const s = `${Math.round(k.up)} m up, ${M.len(k.v).toFixed(0)} m/s`; if (v.txt !== s) v.el.lastChild.textContent = v.txt = s;
      }
      // two labels in the same place: the later one keeps quiet
      const put = []; for (const k of tracks) { const v = this.tag.get(k.id), at = v.xy, hide = picked !== k.id && put.some(q => Math.abs(q[1] - at[1]) < 17 && at[0] - q[0] < 135 && q[0] - at[0] < 135); if (v.mute !== hide) { v.mute = hide; v.el.lastChild.style.visibility = hide ? 'hidden' : ''; } if (!hide) put.push(at); }
      for (const [id, v] of this.tag) if (!live.has(id)) { v.el.remove(); for (const o of [v.ell, v.core, v.foot, v.trail, v.stem, v.next, v.was, v.gap, v.spot]) { this.over.remove(o); o.material.dispose(); } v.trail.geometry.dispose(); v.stem.geometry.dispose(); this.tag.delete(id); }
    }
    clearTracks() { this.drawTracks({ t: 0, sensors: [], engine: { t: 0 } }, [], 0); }
    place(el, p, on) { const v = (this.v ??= new T.Vector3()).set(...p).project(this.cam), x = (v.x + 1) / 2 * this.w, y = (1 - v.y) / 2 * this.hh, g = this.region, ok = on && v.z < 1 && x > g.x - 20 && x < g.x + g.w + 20 && y > g.y + 6 && y < g.y + g.h - 4; el.style.display = ok ? '' : 'none'; if (ok) el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; return x; }
    resize() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight, g = this.region, key = [w, h, g.x, g.y, g.w, g.h, this.dpr].join(); if (key === this.lk) return; this.lk = key; this.w = w; this.hh = h; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.setViewOffset(w, h, w / 2 - (g.x + g.w / 2), h / 2 - (g.y + g.h / 2), w, h); this.cam.updateProjectionMatrix(); }
    /* Which things exist in each way of looking. */
    lens(k) {
      const S = this.show, W = k === 'world', E = k === 'evidence'; this.world3.visible = this.sky.visible = W; for (const d of this.drones3) d.visible = W; this.sensors3.visible = W || E || k === 'cloud'; this.boxes.visible = E; this.glow.visible = E || (W && S.blobs); this.glow.material.uniforms.g.value = W ? (this.air === 'night' ? .26 : .36) : 1; this.glow.geometry.setDrawRange(0, E ? this.nGlow : this.nObj); this.over.visible = true; this.cloud.visible = k === 'cloud';
      const O = k === 'objects'; for (const v of this.tag.values()) { v.core.visible = v.stem.visible = v.foot.visible = O; v.next.visible = v.spot.visible = O && S.predicted && v.plane; v.was.visible = O && S.predicted && v.plane && v.pick; v.gap.visible = O && S.actual; v.trail.visible = v.trail.visible && (!O || (S.estimated && v.plane && v.pick)); const dim = O && this.focus && !v.pick ? .3 : 1; v.next.material.opacity = v.spot.material.opacity = dim; v.core.material.opacity = v.plane ? dim : .35; v.stem.material.opacity = .35 * dim; if (O && !v.plane) v.ell.visible = false; else if (this.show.uncertainty) v.ell.visible = true; } for (const o of this.paths.values()) { o.visible = O && S.actual; for (const c of o.children) c.material.opacity = !this.focus || o.userData.pick ? .85 : .22; } if (this.contour) this.contour.visible = E && S.contours; if (this.drops) this.drops.visible = W && !!this.wet;
      const F = this.scene.fog; if (this.env) { F.color.set(W ? this.env.fog : INK); F.density = W ? this.env.den : .0009; }
    }
    frame(sim, dt, tracks, picked, tiles, chips = []) {
      if (!this.canvas.clientWidth) return; this.resize(); this.turn++; const c = this.ctl, g = c.g, lead = sim.acc || 0, r = this.renderer, G = this.region;
      if (this.keys.size) { const k = dt * 260, has = (...a) => a.some(x => this.keys.has(x)) ? k : 0; const dx = has('KeyA', 'ArrowLeft') - has('KeyD', 'ArrowRight'), dy = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown'); if (dx || dy) this.pan(dx, dy); g.target.y = M.clamp(g.target.y + (has('KeyE') - has('KeyQ')) * .25, 0, 200); }
      this.move(sim, lead); this.size(false); this.truth(sim, tracks, lead, picked); this.rain(dt);
      if (c.mode === 'follow') { const k = tracks.find(q => q.id === c.id); if (k) g.target.set(...M.add(k.p, k.v, lead)); else this.setMode('orbit'); }
      const e = 1 - Math.exp(-dt * 7); c.target.lerp(g.target, c.mode === 'follow' ? 1 - Math.exp(-dt * 14) : e); c.dist += (g.dist - c.dist) * e; c.yaw += (g.yaw - c.yaw) * e; c.pitch += (g.pitch - c.pitch) * e;
      const d = M.dirOf(c.yaw + Math.PI, c.pitch), p = this.cam.position.set(c.target.x + d[0] * c.dist, c.target.y + d[1] * c.dist, c.target.z + d[2] * c.dist); if (this.W) p.y = Math.max(p.y, this.W.height(p.x, p.z) + 2.5); this.cam.up.set(0, 1, 0); if (c.pitch > 1.5) this.cam.up.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); this.cam.lookAt(c.target); this.cam.updateMatrixWorld();
      this.split += (this.goal - this.split) * (1 - Math.exp(-dt * 6)); if (Math.abs(this.goal - this.split) < .002 && this.split !== this.goal) { this.split = this.goal; this.onsettle?.(); }
      const look = this.look && sim.sensors.find(q => q.id === this.look); this.cloudOn = !!look && /lidar|depth/.test(look.type);
      if ((this.counting || (!this.look && ((this.split < .999 && this.right === 'evidence') || (this.split > .001 && this.show.blobs)))) && sim.t !== this.cellT && (sim.t - (this.cellT ?? -9) > .1 || sim.t < this.cellT)) { this.drawCells(sim); this.cellT = sim.t; }
      if (look && this.cloudOn) this.fillCloud(sim, look);
      this.drawObservations(sim); this.drawTracks(sim, tracks, lead, picked);
      const sx = G.x + G.w * this.split, side = x => this.split > .001 && x < sx ? this.left : this.right; for (const q of sim.sensors) { const v = this.sens[q.id]; const x = this.place(v.b, M.add(q.survey.p, [0, 4.5, 0]), !look && v.g.visible); if (!look && side(x) === 'objects') v.b.style.display = 'none'; v.b.classList.toggle('off', !q.enabled); }
      // little camera feeds take turns, one per frame
      const all = tiles.filter(t => t.s.enabled), eyes = all.filter(t => t.s.id !== this.look), shot = id => sim.lastRaw[id]?.t, due = eyes.filter(t => shot(t.s.id) !== this.feeds[t.s.id]?.t), up = due[this.turn % Math.max(1, due.length)]; const bigEye = look?.focal && look.type !== 'event' && this.eyeBox ? look : null;
      for (const t of eyes) if (t === up || !this.feeds[t.s.id]) this.renderEye(t.s, t.w * this.dpr, t.h * this.dpr, null, shot(t.s.id)); if (bigEye && (shot(bigEye.id) !== this.feeds[bigEye.id]?.t || this.feeds[bigEye.id].w !== (this.eyeBox.w * this.dpr | 0))) this.renderEye(bigEye, this.eyeBox.w * this.dpr, this.eyeBox.h * this.dpr, null, shot(bigEye.id));
      const k = this.hh * r.getPixelRatio() / (2 * Math.tan(this.cam.fov * M.DEG / 2)); this.glow.material.uniforms.k.value = this.cloud.material.uniforms.k.value = k; this.sky.position.copy(this.cam.position);
      r.setScissorTest(false); r.setViewport(0, 0, this.w, this.hh); r.clear();
      const pane = (kind, x0, x1) => { if (x1 - x0 < 1) return; this.lens(kind); r.setScissorTest(true); r.setScissor(x0, 0, x1 - x0, this.hh); r.render(this.scene, this.cam); };
      if (this.look) { if (this.cloudOn) pane('cloud', 0, this.w); } else if (this.split <= .001) pane(this.right, 0, this.w); else if (this.split >= .999) pane(this.left, 0, this.w); else { pane(this.left, 0, sx); pane(this.right, sx, this.w); }
      if (bigEye) { this.paintEye(bigEye, this.eyeBox); const c = chips.filter(q => this.feeds[bigEye.id + q.n]?.t !== shot(bigEye.id))[0]; if (c) { this.renderEye(bigEye, c.px, c.px, c, shot(bigEye.id)); this.lens('world'); } for (const q of chips) if (this.feeds[bigEye.id + q.n]) this.paintEye(bigEye, q, bigEye.id + q.n); } for (const t of all) if (this.feeds[t.s.id]) this.paintEye(t.s, t); r.setScissorTest(false); r.setViewport(0, 0, this.w, this.hh);
    }
  }
  SF.View = View;
})();
