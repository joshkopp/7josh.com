// JK people: the same tile-headed characters in the lobby and the casino. Procedural animation, clothes, name tags, chat bubbles.
// look = { outfit, hat, face, back, trail, suit, skin, hair }
import * as THREE from 'three';
const FONT = '"Switzer", "DM Sans", "Segoe UI", Arial, sans-serif';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

export const OUTFITS = [['hoodie', 'Hoodie'], ['tee', 'Tee'], ['suit', 'Suit'], ['dealer', 'Dealer vest'], ['dress', 'Gown'], ['puffer', 'Puffer'], ['tux', 'Tuxedo'], ['racer', 'Race suit'], ['hazmat', 'Hazmat'], ['bones', 'Bones'], ['knight', 'Knight'], ['astro', 'Astronaut'], ['holo', 'Hologram'], ['gold', 'Solid gold']];
export const HATS = [['none', 'Nothing'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['party', 'Party hat'], ['fedora', 'Fedora'], ['cone', 'Traffic cone'], ['top', 'Top hat'], ['cowboy', 'Cowboy'], ['bunny', 'Bunny ears'], ['horns', 'Horns'], ['prop', 'Propeller'], ['pilot', 'Pilot helmet'], ['wizard', 'Wizard'], ['jester', 'Jester'], ['halo', 'Halo'], ['tv', 'TV head'], ['crown', 'Crown']];
export const FACES = [['none', 'Nothing'], ['shades', 'Shades'], ['patch', 'Eyepatch'], ['monocle', 'Monocle'], ['visor', 'Laser visor'], ['mask', 'Night mask']];
export const BACKS = [['none', 'Nothing'], ['balloon', 'Balloon'], ['cape', 'Cape'], ['katana', 'Katana'], ['guitar', 'Guitar'], ['jetpack', 'Jetpack'], ['wings', 'Wings']];
export const TRAILS = [['none', 'Nothing'], ['bubbles', 'Bubbles'], ['hearts', 'Hearts'], ['cards', 'Cards'], ['sparks', 'Sparks'], ['rainbow', 'Rainbow']];
export const COLORS = ['#1d1f2b', '#7a0f1c', '#0d4a35', '#1f3a7a', '#e8c46a', '#d9d3c7', '#5b2a86', '#ff6fb5', '#ff8a00', '#111111', '#2aa198', '#8b5a2b'];
export const BRIGHT = ['#ff4d3d', '#ff9f1c', '#ffd400', '#2ec27e', '#12b5cb', '#2f6bff', '#8b5cf6', '#ff5fa8', '#111111', '#f4f4f0'];
export const SKINS = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#a86b4a', '#8d5524', '#5c3a21'];
export const HAIRS = ['#0d0d0d', '#2b1b10', '#7a4a1c', '#d9b36b', '#8c2a14', '#c0c0c0', '#ff4fa3', '#3aa0ff'];
export const EMOTES = [['wave', '👋', 'Wave'], ['cheer', '🎉', 'Cheer'], ['dance', '💃', 'Dance'], ['clap', '👏', 'Clap'], ['dab', '😎', 'Dab'], ['laugh', '😂', 'Laugh'], ['flex', '💪', 'Flex'], ['cry', '😭', 'Cry']];
export const hashStr = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const nameColor = n => `hsl(${[...String(n)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)},70%,72%)`;
export function randomLook(seed) {
  const h = hashStr(seed || Math.random());
  return { outfit: h & 1 ? 'hoodie' : 'tee', suit: BRIGHT[(h >> 3) % BRIGHT.length], skin: SKINS[(h >> 6) % SKINS.length], hair: HAIRS[(h >> 9) % 5], hat: ['none', 'cap', 'beanie'][(h >> 12) % 3] };
}
/** casino staff and regulars dress up */
export function staffLook(seed) { const h = hashStr(seed || Math.random()); return { ...randomLook(seed), outfit: ['suit', 'tux', 'dress', 'suit'][h % 4], suit: COLORS[(h >> 3) % COLORS.length], hat: ['none', 'none', 'top', 'fedora'][(h >> 12) % 4] }; }

const MATS = new Map();
const mat = (c, r = .7, m = 0) => { const k = c + r + m; if (!MATS.has(k)) MATS.set(k, new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: r, metalness: m })); return MATS.get(k); };
const GEO = {};
const HOLO = new THREE.MeshNormalMaterial(), GOLD = new THREE.MeshStandardMaterial({ color: '#ffc83d', roughness: .25, metalness: .4, emissive: '#7a4a00', emissiveIntensity: .55 });
const capsule = (r, l) => { const k = 'c' + r + l; if (!GEO[k]) { const g = new THREE.CapsuleGeometry(r, l, 4, 10); g.translate(0, -l / 2 - r * .4, 0); GEO[k] = g; } return GEO[k]; };
/** a sphere pushed out into a soft cube: the JK tile, as a head */
export function softBox(w, h, d, n = 4, seg = 18) { const k = 'b' + [w, h, d, n]; if (GEO[k]) return GEO[k]; const g = new THREE.SphereGeometry(1, seg, seg - 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, 1 / n); p.setXYZ(i, x / l * w / 2, y / l * h / 2, z / l * d / 2); }
  g.computeVertexNormals(); return GEO[k] = g; }
const sphere = (r, w = 14, h = 10) => { const k = 's' + r + w; return GEO[k] || (GEO[k] = new THREE.SphereGeometry(r, w, h)); };

function spriteCanvas(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  sp.renderOrder = 30; return { cv, g: cv.getContext('2d'), tex, sp };
}

/** the admin always turns up in the gold suit, looking like himself */
export const ROYAL = { outfit: 'regal', hat: 'goldtop', skin: '#a86b4a', hair: '#0d0d0d', hairStyle: 'wavy', suit: '#ffc83d' };
export function makeAvatar(look, { name = '', npc = false, admin = false } = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const parts = {};
  let L = { ...look }, royal = !!admin;

  function build() {
    body.clear(); if (royal) L = { ...L, ...ROYAL };
    const O = L.outfit, full = { racer: L.suit, hazmat: '#f2c11a', bones: '#131316', knight: '#a9b3c2', astro: '#d3d7de', gold: '#ffc83d', puffer: null }[O];
    const jacketC = full || (O === 'dealer' ? '#e2ddd2' : O === 'tux' ? '#0c0c0e' : L.suit);
    const rough = O === 'hoodie' || O === 'tee' ? .9 : O === 'gold' || O === 'knight' ? .28 : .6, metal = O === 'gold' || O === 'knight' ? .45 : 0;
    const jacket = O === 'holo' ? HOLO : O === 'gold' || O === 'regal' ? GOLD : mat(jacketC, rough, metal), pantsC = full || (O === 'dress' ? L.skin : O === 'hoodie' || O === 'puffer' ? '#22252e' : O === 'tee' ? '#33415f' : O === 'dealer' ? '#111' : O === 'tux' ? '#0c0c0e' : L.suit);
    const pants = O === 'holo' ? HOLO : O === 'gold' || O === 'regal' ? GOLD : mat(pantsC, O === 'knight' ? .3 : .75, metal), skin = O === 'gold' ? GOLD : O === 'bones' ? mat('#f2f0e6', .7) : mat(L.skin, .6), hair = mat(L.hair || '#1a1a1a', .85), shoe = mat(O === 'hoodie' || O === 'tee' || O === 'puffer' ? '#f2f2f2' : O === 'hazmat' ? '#2a2a2a' : O === 'astro' ? '#ff7a2f' : '#0a0a0a', .5, .1), dark = mat('#0a0a0a', .3);
    const glove = O === 'hazmat' ? mat('#2a2a2a', .6) : O === 'astro' ? mat('#ff7a2f', .6) : O === 'knight' ? jacket : skin, bare = O === 'dress' || O === 'tee';
    const hips = new THREE.Group(); hips.position.y = .92; body.add(hips); parts.hips = hips;
    const pelvis = new THREE.Mesh(sphere(.19), L.outfit === 'dress' ? mat(L.suit, .5) : pants); pelvis.scale.set(1.05, .6, .78); pelvis.position.y = .04; hips.add(pelvis);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.205, .34, 6, 12), jacket); torso.position.y = .34; torso.scale.set(1.05, 1, .72); torso.castShadow = true; hips.add(torso);
    if (O === 'regal') { const shirt = new THREE.Mesh(new THREE.BoxGeometry(.11, .2, .02), mat('#0b0b0d', .5)); shirt.position.set(0, .5, -.145); shirt.rotation.x = -.18; hips.add(shirt); const tie = new THREE.Mesh(new THREE.BoxGeometry(.045, .2, .02), mat('#ffc83d', .25, .5)); tie.position.set(0, .46, -.158); tie.rotation.x = -.18; hips.add(tie); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .26, .02), mat('#0b0b0d', .4)); l.position.set(s * .085, .5, -.15); l.rotation.set(-.18, 0, s * .35); hips.add(l); } const pk = new THREE.Mesh(new THREE.BoxGeometry(.07, .05, .02), mat('#fff', .6)); pk.position.set(.12, .5, -.15); hips.add(pk); }
    if (L.outfit === 'suit' || L.outfit === 'tux') {
      const shirt = new THREE.Mesh(new THREE.BoxGeometry(.11, .2, .02), mat('#e6e1d6', .6)); shirt.position.set(0, .5, -.145); shirt.rotation.x = -.18; hips.add(shirt);
      if (L.outfit === 'suit') { const tie = new THREE.Mesh(new THREE.BoxGeometry(.04, .2, .02), mat('#b01030', .5)); tie.position.set(0, .46, -.158); tie.rotation.x = -.18; hips.add(tie); }
    }
    if (L.outfit === 'dealer') { const vest = new THREE.Mesh(new THREE.CapsuleGeometry(.212, .26, 6, 12), mat('#111114', .45)); vest.position.y = .3; vest.scale.set(1.06, 1, .74); hips.add(vest); }
    if (L.outfit === 'dealer' || L.outfit === 'tux') { for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(.035, .07, 4), mat('#c8102e', .5)); b.rotation.z = s * Math.PI / 2; b.position.set(s * .035, .6, -.15); hips.add(b); } }
    if (L.outfit === 'hoodie') { const hood = new THREE.Mesh(new THREE.TorusGeometry(.12, .05, 8, 16), jacket); hood.position.set(0, .6, .06); hood.rotation.x = Math.PI / 2.4; hips.add(hood); const pocket = new THREE.Mesh(new THREE.BoxGeometry(.24, .1, .02), mat(L.suit, .95)); pocket.position.set(0, .22, -.15); hips.add(pocket); }
    if (L.outfit === 'dress') { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.2, .4, .62, 16, 1, true), mat(L.suit, .5)); sk.material = sk.material.clone(); sk.material.side = THREE.DoubleSide; sk.position.y = -.24; sk.castShadow = true; hips.add(sk); }
    const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, to = hips) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.rotation.set(rx, ry, rz); e.castShadow = true; to.add(e); return e; }, box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
    if (O === 'puffer') for (let i = 0; i < 3; i++) { const t = add(new THREE.TorusGeometry(.185, .075, 8, 18), jacket, 0, .2 + i * .14, 0, Math.PI / 2); t.scale.set(1.08, .8, 1); }
    if (O === 'racer') { add(box(.07, .5, .33), mat('#ffffff', .5), .09, .34, 0); add(box(.07, .5, .33), mat('#111', .5), -.09, .34, 0); }
    if (O === 'hazmat') { add(new THREE.CapsuleGeometry(.07, .26, 4, 10), mat('#3a3f47', .4), -.09, .36, .2); add(new THREE.CapsuleGeometry(.07, .26, 4, 10), mat('#3a3f47', .4), .09, .36, .2); add(box(.42, .06, .33), mat('#222', .6), 0, .1, 0); }
    if (O === 'bones') { const w = mat('#f2f0e6', .7); for (let i = 0; i < 4; i++) add(box(.27 - i * .03, .035, .02), w, 0, .5 - i * .075, -.152); add(box(.035, .4, .02), w, 0, .34, -.156); }
    if (O === 'knight') { for (const s of [-1, 1]) add(sphere(.11), jacket, s * .27, .56, 0); add(box(.05, .3, .03), mat('#c8102e', .6), 0, .38, -.155); add(box(.18, .05, .03), mat('#c8102e', .6), 0, .44, -.155); }
    if (O === 'astro') { add(box(.2, .14, .06), mat('#cfd4dc', .5), 0, .38, -.15); add(box(.04, .04, .02), mat('#ff3b30', .5), -.05, .4, -.19); add(box(.04, .04, .02), mat('#2f6bff', .5), .05, .4, -.19); add(new THREE.TorusGeometry(.17, .035, 8, 20), mat('#ff7a2f', .6), 0, .62, 0, Math.PI / 2); }
    if (O === 'tee') add(box(.12, .12, .02), mat('#ffffff', .8), 0, .42, -.148, -.1);
    const neck = new THREE.Group(); neck.position.y = .62; hips.add(neck);
    const head = new THREE.Group(); head.position.y = .26; neck.add(head); parts.head = head;
    const tv = L.hat === 'tv', skull = new THREE.Mesh(softBox(.46, .44, .42, 5), tv ? mat('#2a2d33', .5) : skin); skull.castShadow = true; head.add(skull);
    parts.eyes = [];
    if (tv) { const scr = add(softBox(.37, .31, .05, 6), new THREE.MeshBasicMaterial({ color: '#0f2f2a' }), 0, .01, -.2, 0, 0, 0, head); for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.008, .008, .26, 5), mat('#cfd4dc', .4), s * .07, .32, 0, 0, 0, -s * .5, head); const e = add(box(.06, .07, .02), new THREE.MeshBasicMaterial({ color: '#5dffd0' }), s * .08, .03, -.225, 0, 0, 0, head); parts.eyes.push(e); } scr.castShadow = false; }
    else {
      if (O !== 'bones' && O !== 'astro') { const hr = add(softBox(.49, .22, .45, 5), hair, 0, .15, .02, 0, 0, 0, head); hr.castShadow = false; add(softBox(.49, .34, .14, 5), hair, 0, .05, .17, 0, 0, 0, head);
        if (L.hairStyle === 'wavy') [[-.17, .25, -.12, .09], [-.07, .28, -.15, .1], [.05, .28, -.14, .095], [.16, .25, -.1, .085], [-.12, .29, 0, .1], [.02, .31, .02, .11], [.14, .28, .04, .095], [-.06, .29, .13, .1], [.09, .28, .14, .09], [-.2, .17, .02, .08], [.21, .17, .04, .08]].forEach(([x, y, z, r], i) => { const t = add(sphere(r, 10, 8), hair, x, y, z, 0, 0, 0, head); t.scale.set(1.15, .7, 1); t.rotation.z = (i % 3 - 1) * .5; t.castShadow = false; }); }
      for (const s of [-1, 1]) { const e = add(sphere(.036, 10, 8), O === 'bones' ? mat('#111', .6) : dark, s * .095, .015, -.205, 0, 0, 0, head); e.scale.set(O === 'bones' ? 1.5 : 1, 1.45, .5); parts.eyes.push(e); const g = add(sphere(.011, 6, 5), mat('#fff', .3), s * .095 + .012, .04, -.222, 0, 0, 0, head); g.castShadow = false; }
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.04, .011, 6, 12, Math.PI), mat('#6a2020', .6)); mouth.rotation.z = Math.PI; mouth.position.set(0, -.07, -.21); mouth.visible = !tv; head.add(mouth); parts.mouth = mouth;
    if (O === 'astro') { const gl = new THREE.Mesh(softBox(.62, .6, .6, 4), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: .25, roughness: .1, depthWrite: false })); gl.position.y = .02; head.add(gl); }
    const F = L.face || (L.glasses ? 'shades' : 'none'), bk = mat('#050505', .15, .3);
    if (F === 'shades') { for (const s of [-1, 1]) add(softBox(.17, .12, .04, 6), bk, s * .1, .02, -.225, 0, 0, 0, head); add(box(.08, .02, .02), bk, 0, .04, -.23, 0, 0, 0, head); }
    if (F === 'patch') { add(new THREE.CylinderGeometry(.07, .07, .02, 14), bk, .095, .015, -.225, Math.PI / 2, 0, 0, head); add(box(.5, .022, .47), bk, 0, .1, 0, 0, 0, .25, head); }
    if (F === 'monocle') { add(new THREE.TorusGeometry(.07, .012, 8, 20), mat('#e8c46a', .3, .4), .095, .015, -.235, 0, 0, 0, head); add(new THREE.CylinderGeometry(.005, .005, .2, 4), mat('#e8c46a', .3, .4), .15, -.1, -.22, 0, 0, .2, head); }
    if (F === 'visor') { add(softBox(.5, .12, .46, 6), mat('#15171c', .3), 0, .03, -.01, 0, 0, 0, head); add(box(.42, .035, .02), new THREE.MeshBasicMaterial({ color: '#ff2bd6' }), 0, .03, -.245, 0, 0, 0, head); }
    if (F === 'mask') { add(softBox(.47, .24, .1, 5), mat('#f4f1ea', .5), 0, -.09, -.18, 0, 0, 0, head); for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(.025, .06, 4), mat('#7a0c13', .5), -.09 + i * .06, -.09, -.235, Math.PI, 0, 0, head); }
    hat(head); backpack(hips, add, box);
    parts.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .27, .55, 0); hips.add(p); const u = new THREE.Mesh(capsule(.062, .22), jacket); u.castShadow = true; p.add(u); const e = new THREE.Group(); e.position.y = -.32; p.add(e); const f = new THREE.Mesh(capsule(.052, .19), bare ? skin : jacket); e.add(f); const hd = new THREE.Mesh(sphere(.062, 10, 8), glove); hd.position.y = -.3; e.add(hd); return [p, e]; });
    parts.legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .1, 0, 0); hips.add(p); const t = new THREE.Mesh(capsule(.08, .33), pants); t.castShadow = true; p.add(t); const k = new THREE.Group(); k.position.y = -.44; p.add(k); k.add(new THREE.Mesh(capsule(.068, .31), pants)); const sh = new THREE.Mesh(new THREE.BoxGeometry(.12, .08, .27), shoe); sh.position.set(0, -.43, -.05); sh.castShadow = true; k.add(sh); return [p, k]; });
  }
  function hat(head) {
    const h = L.hat; if (!h || h === 'none') return;
    if (h === 'tv') return;
    const g = new THREE.Group(); g.position.y = .2; g.scale.setScalar(1.36); head.add(g); const H = (geo, m, x, y, z, rx = 0, rz = 0) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.rotation.set(rx, 0, rz); e.castShadow = true; g.add(e); return e; };
    if (h === 'party') { H(new THREE.ConeGeometry(.11, .3, 18), mat('#ff5fa8', .6), 0, .16, 0); H(sphere(.04, 8, 6), mat('#ffd400', .8), 0, .32, 0); H(new THREE.TorusGeometry(.085, .014, 6, 16), mat('#12b5cb', .6), 0, .1, 0, Math.PI / 2); }
    if (h === 'cone') { H(new THREE.BoxGeometry(.34, .03, .34), mat('#ff6a13', .6), 0, .02, 0); H(new THREE.CylinderGeometry(.03, .13, .36, 16), mat('#ff6a13', .6), 0, .2, 0); H(new THREE.CylinderGeometry(.075, .1, .08, 16), mat('#fff', .6), 0, .18, 0); }
    if (h === 'bunny') for (const s of [-1, 1]) { const e = H(softBox(.08, .34, .06, 3), mat('#fff', .9), s * .08, .2, 0, 0, -s * .18); const n = new THREE.Mesh(softBox(.04, .24, .03, 3), mat('#ff9ec4', .9)); n.position.z = -.025; e.add(n); }
    if (h === 'prop') { const c = ['#ff4d3d', '#ffd400', '#2f6bff', '#2ec27e']; for (let i = 0; i < 4; i++) { const e = H(new THREE.SphereGeometry(.185, 6, 8, i * Math.PI / 2, Math.PI / 2, 0, Math.PI / 2), mat(c[i], .7), 0, -.08, 0); e.scale.y = .9; } const r = H(new THREE.BoxGeometry(.36, .012, .05), mat('#ff4d3d', .5), 0, .14, 0); H(new THREE.CylinderGeometry(.01, .01, .08, 6), mat('#333', .5), 0, .11, 0); parts.prop = r; }
    if (h === 'pilot') { const e = H(softBox(.4, .34, .38, 4), mat('#4b5a44', .6), 0, -.1, .035); e.castShadow = true; H(softBox(.34, .1, .1, 4), mat('#111', .15), 0, -.02, -.16); H(new THREE.BoxGeometry(.06, .1, .2), mat('#fff', .6), 0, .07, 0); }
    if (h === 'wizard') { H(new THREE.CylinderGeometry(.28, .28, .02, 24), mat('#3a2a8a', .8), 0, 0, 0); H(new THREE.ConeGeometry(.16, .46, 18), mat('#3a2a8a', .8), 0, .22, 0, .12); for (let i = 0; i < 5; i++) { const a = i * 2.4; H(new THREE.OctahedronGeometry(.02), mat('#ffd400', .4), Math.sin(a) * (.14 - i * .02), .08 + i * .06, Math.cos(a) * (.14 - i * .02)); } }
    if (h === 'jester') { const c = ['#111111', '#f4f4f0', '#d4143a']; for (let i = 0; i < 3; i++) { const a = (i - 1) * 1.0; H(new THREE.ConeGeometry(.1, .36, 10), mat(c[i], .6), Math.sin(a) * .18, .08 + Math.cos(a) * .1, 0, 0, -a * 1.25); H(sphere(.035, 8, 6), mat('#e8c46a', .3, .3), Math.sin(a) * .18 + Math.sin(a * 1.25) * .2, .08 + Math.cos(a) * .1 + Math.cos(a * 1.25) * .2, 0); } H(new THREE.CylinderGeometry(.18, .18, .07, 18), mat('#d4143a', .6), 0, -.02, 0); }
    if (h === 'goldtop') { const m = GOLD; const c = new THREE.Mesh(new THREE.CylinderGeometry(.14, .15, .3, 22), m); c.position.y = .15; g.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .025, 26), m); g.add(b); const band = new THREE.Mesh(new THREE.CylinderGeometry(.153, .153, .06, 22), mat('#0b0b0d', .4)); band.position.y = .045; g.add(band); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.035), new THREE.MeshStandardMaterial({ color: '#ff2b4a', roughness: .1, metalness: .3, emissive: '#5a0010' })); gem.position.set(0, .05, -.16); g.add(gem); }
    if (h === 'top') { const m = mat('#0b0b0d', .4); const c = new THREE.Mesh(new THREE.CylinderGeometry(.14, .15, .28, 18), m); c.position.y = .14; g.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .02, 22), m); g.add(b); const band = new THREE.Mesh(new THREE.CylinderGeometry(.152, .152, .05, 18), mat('#b01030', .5)); band.position.y = .04; g.add(band); }
    if (h === 'fedora') { const m = mat('#3a3a40', .7); const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .17, .17, 16), m); c.position.y = .08; g.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .02, 22), m); g.add(b); const band = new THREE.Mesh(new THREE.CylinderGeometry(.172, .172, .04, 16), mat('#111', .5)); band.position.y = .03; g.add(band); }
    if (h === 'cowboy') { const m = mat('#7a4a22', .8); const c = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .2, 16), m); c.position.y = .1; c.scale.z = .8; g.add(c); const b = new THREE.Mesh(new THREE.TorusGeometry(.24, .05, 6, 22), m); b.rotation.x = Math.PI / 2; b.scale.z = .5; g.add(b); const d = new THREE.Mesh(new THREE.CircleGeometry(.24, 22), m); d.rotation.x = -Math.PI / 2; g.add(d); }
    if (h === 'crown') { const m = mat('#e8c46a', .25, 1); const c = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .1, 16, 1, true), m); c.material = m; c.position.y = .03; g.add(c); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = new THREE.Mesh(new THREE.ConeGeometry(.035, .1, 4), m); s.position.set(Math.sin(a) * .13, .12, Math.cos(a) * .13); g.add(s); const j = new THREE.Mesh(sphere(.02, 6, 4), mat(i % 2 ? '#d4143a' : '#57c7ff', .2)); j.position.set(Math.sin(a) * .142, .04, Math.cos(a) * .142); g.add(j); } }
    if (h === 'cap') { const m = mat(L.suit === '#d9d3c7' ? '#d62828' : L.suit, .6); const d = new THREE.Mesh(new THREE.SphereGeometry(.185, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); d.position.y = -.08; g.add(d); const b = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .02, 16, 1, false, Math.PI / 2, Math.PI), m); b.position.set(0, -.07, -.1); b.scale.z = 1.4; g.add(b); }
    if (h === 'beanie') { const m = mat(L.suit === '#111111' ? '#ff8a00' : L.suit, .95); const d = new THREE.Mesh(new THREE.SphereGeometry(.19, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); d.position.y = -.1; d.scale.y = 1.25; g.add(d); const p = new THREE.Mesh(sphere(.05, 8, 6), mat('#f2f2f2', .95)); p.position.y = .14; g.add(p); }
    if (h === 'halo') { const r = new THREE.Mesh(new THREE.TorusGeometry(.16, .022, 8, 26), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.1), toneMapped: false })); r.rotation.x = Math.PI / 2; r.position.y = .17; g.add(r); parts.halo = r; }
    if (h === 'horns') { const m = mat('#b0121e', .4); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 8), m); c.position.set(s * .1, .03, -.02); c.rotation.z = -s * .45; g.add(c); } }
  }
  function backpack(hips, add, box) {
    const b = L.back; parts.cape = parts.wings = parts.ball = null; if (!b || b === 'none') return;
    if (b === 'cape') { const p = new THREE.Group(); p.position.set(0, .56, .15); hips.add(p); const g = new THREE.PlaneGeometry(.52, .95, 4, 6); g.translate(0, -.475, 0); const c = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#b01030', roughness: .8, side: THREE.DoubleSide })); c.castShadow = true; p.add(c); parts.cape = p; }
    if (b === 'katana') { add(new THREE.CylinderGeometry(.022, .022, .8, 8), mat('#15171c', .4), 0, .38, .19, 0, 0, .7); add(new THREE.CylinderGeometry(.026, .026, .22, 8), mat('#b01030', .7), -.36, .76, .19, 0, 0, .7); add(new THREE.CylinderGeometry(.06, .06, .015, 12), mat('#e8c46a', .3, .3), -.28, .67, .19, 0, 0, .7); }
    if (b === 'guitar') { add(softBox(.34, .4, .1, 2.4), mat('#c2571a', .4), .06, .2, .21, 0, 0, .5); add(softBox(.24, .26, .1, 2.4), mat('#c2571a', .4), -.06, .4, .21, 0, 0, .5); add(box(.05, .5, .04), mat('#3a2213', .6), -.24, .72, .21, 0, 0, .5); add(new THREE.CylinderGeometry(.06, .06, .02, 14), mat('#1a0d05', .8), .03, .26, .27, Math.PI / 2); }
    if (b === 'jetpack') { for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(.09, .28, 4, 12), mat('#dfe3ea', .3, .2), s * .12, .36, .23); add(new THREE.ConeGeometry(.08, .12, 12, 1, true), mat('#333', .5), s * .12, .1, .23); const f = add(new THREE.ConeGeometry(.06, .26, 10), new THREE.MeshBasicMaterial({ color: '#ff9f1c' }), s * .12, -.03, .23, Math.PI); f.castShadow = false; (parts.wings = parts.wings || []).push(f); } add(box(.36, .05, .06), mat('#ff4d3d', .5), 0, .4, .23); parts.jet = true; }
    if (b === 'wings') { parts.ball = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .08, .5, .16); hips.add(p); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(softBox(.62 - i * .1, .15, .03, 2.4), mat('#ffffff', .7)); f.position.set(s * (.32 - i * .05), .12 - i * .12, .02 + i * .015); f.rotation.z = s * (.5 - i * .22); f.castShadow = true; p.add(f); } return p; }); }
    if (b === 'balloon') { const p = new THREE.Group(); p.position.set(.16, .5, .16); hips.add(p); const st = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1.1, 4), mat('#555', .8)); st.position.y = .55; p.add(st); const bl = new THREE.Mesh(sphere(.24, 18, 14), mat('#ff4d3d', .25)); bl.scale.y = 1.15; bl.position.y = 1.32; bl.castShadow = true; p.add(bl); parts.cape = p; parts.isBalloon = true; } else parts.isBalloon = false;
  }
  build();

  // soft contact shadow
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.4, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .32, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = .012; root.add(blob);

  /* name tag */
  const T = spriteCanvas(512, 160); T.sp.scale.set(1.5, .47, 1); T.sp.position.y = 2.42; root.add(T.sp);
  let tagKey = '';
  function drawTag(nm, status, isAdmin, guest) {
    const k = nm + '|' + status + '|' + isAdmin + '|' + guest; if (k === tagKey) return; tagKey = k;
    const g = T.g; g.clearRect(0, 0, 512, 160); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 50px ${FONT}`; const tw = g.measureText(nm).width + (isAdmin ? 60 : 0);
    const w = Math.min(500, Math.max(140, tw + 54)), x0 = 256 - w / 2;
    g.fillStyle = npc ? 'rgba(40,24,8,.78)' : 'rgba(8,7,5,.72)'; rr(g, x0, 18, w, 78, 39); g.fill();
    g.strokeStyle = npc ? 'rgba(232,196,106,.7)' : isAdmin ? '#e8c46a' : 'rgba(255,255,255,.18)'; g.lineWidth = 3; rr(g, x0, 18, w, 78, 39); g.stroke();
    g.fillStyle = npc ? '#e8c46a' : guest ? '#cfcfcf' : nameColor(nm); g.fillText(nm, 256 + (isAdmin ? 26 : 0), 58);
    if (isAdmin) { g.font = `40px ${FONT}`; g.fillText('♛', x0 + 40, 56); }
    if (status) { g.font = `700 30px ${FONT}`; const sw = g.measureText(status).width + 34; g.fillStyle = 'rgba(232,196,106,.92)'; rr(g, 256 - sw / 2, 104, sw, 44, 22); g.fill(); g.fillStyle = '#1b1204'; g.fillText(status, 256, 127); }
    T.tex.needsUpdate = true;
  }
  let nm = name, status = '', adm = admin, guest = false;
  drawTag(nm, status, adm, guest);

  /* chat bubble */
  const B = spriteCanvas(512, 256); B.sp.visible = false; B.sp.position.y = 2.95; root.add(B.sp);
  let bubbleT = 0;
  function say(text, emoji) {
    const g = B.g; g.clearRect(0, 0, 512, 256); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (emoji) { g.font = `150px ${FONT}`; g.fillText(text, 256, 128); B.sp.scale.set(.9, .45, 1); B.sp.position.y = 2.75; bubbleT = 2.2; B.tex.needsUpdate = true; B.sp.visible = true; return; }
    g.font = `600 34px ${FONT}`; const words = String(text).split(/\s+/), lines = []; let ln = '';
    for (const w of words) { const t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > 430 && ln) { lines.push(ln); ln = w; } else ln = t; if (lines.length >= 4) break; }
    if (ln && lines.length < 4) lines.push(ln); if (lines.length === 4 && words.length) lines[3] = lines[3].slice(0, 26) + '…';
    const wmax = Math.max(...lines.map(l => g.measureText(l).width)) + 50, h = lines.length * 42 + 34, y0 = 200 - h;
    g.fillStyle = 'rgba(255,250,238,.96)'; rr(g, 256 - wmax / 2, y0, wmax, h, 26); g.fill();
    g.beginPath(); g.moveTo(240, y0 + h); g.lineTo(256, y0 + h + 26); g.lineTo(272, y0 + h); g.fill();
    g.fillStyle = '#1b1204'; lines.forEach((l, i) => g.fillText(l, 256, y0 + 38 + i * 42));
    B.tex.needsUpdate = true; B.sp.scale.set(1.8, .9, 1); B.sp.position.y = 2.95; B.sp.visible = true; bubbleT = 5 + lines.length;
  }

  /* animation */
  let ph = Math.random() * 6, et = 0, curEmote = null, idleT = Math.random() * 10;
  const sm = (o, k, v, s) => { o[k] += (v - o[k]) * s; };
  function update(dt, st = {}) {
    const sp = st.speed || 0, s = Math.min(1, dt * 12), [la, ra] = parts.arms, [ll, rl] = parts.legs, H = parts.hips;
    idleT += dt;
    if (st.emote !== curEmote) { curEmote = st.emote; et = 0; } et += dt;
    const e = curEmote, A = Math.min(1, sp / 3.2) * (sp > 4.5 ? 1.25 : .9);
    ph += dt * (sp > .05 ? 3 + sp * 1.7 : 0);
    let tl = [0, 0], tk = [0, 0], tax = [0, 0], taz = [-.08, .08], te = [.1, .1], hy = 0, hrx = 0, hry = 0, by = 0, headx = 0, heady = 0, tez = [0, 0];
    if (st.sit) {
      tl = [1.45, 1.45]; tk = [-1.4, -1.4]; tax = [.75, .75]; te = [.7, .7]; by = -.12;
      if (st.busy) { tax[1] = .9 + Math.sin(idleT * 3) * .15; te[1] = .9; }
    } else if (sp > .05) {
      const sn = Math.sin(ph); tl = [sn * A, -sn * A]; tk = [-Math.max(0, Math.sin(ph + 1.3)) * A * 1.3, -Math.max(0, -Math.sin(ph + 1.3)) * A * 1.3];
      tax = [-sn * A * .7, sn * A * .7]; te = [.25 + A * .3, .25 + A * .3]; by = Math.abs(Math.cos(ph)) * .05 * A; hrx = sp > 4.5 ? .12 : .03;
    } else {
      const b = Math.sin(idleT * 1.8); by = b * .008; tax = [.05 + b * .02, .05 - b * .02];
      if (st.deal) { tax = [.9 + Math.sin(idleT * 2.2) * .2, .9 + Math.cos(idleT * 2.6) * .25]; te = [.7, .8]; taz = [.2, -.2]; heady = Math.sin(idleT * .6) * .4; headx = .25; }
    }
    if (st.air) { tl = [.5, -.2]; tk = [-.9, -.4]; taz = [-.5, .5]; }
    if (e && !st.sit) {
      const t = et;
      if (e === 'wave') { taz[1] = 2.6; te[1] = 0; tez[1] = Math.sin(t * 10) * .5; }
      if (e === 'cheer') { taz = [-2.7, 2.7]; tax = [0, 0]; te = [0, 0]; by = Math.abs(Math.sin(t * 6)) * .14; }
      if (e === 'dance') { hry = Math.sin(t * 5) * .55; by = Math.abs(Math.sin(t * 10)) * .07; tax = [Math.sin(t * 5) * 1.3, -Math.sin(t * 5) * 1.3]; taz = [-.7, .7]; te = [1, 1]; tl = [Math.max(0, Math.sin(t * 5)) * .6, Math.max(0, -Math.sin(t * 5)) * .6]; tk = [-tl[0] * 1.2, -tl[1] * 1.2]; }
      if (e === 'clap') { tax = [1.25, 1.25]; te = [.9, .9]; const c = Math.sin(t * 16) * .22; taz = [.35 + c, -.35 - c]; }
      if (e === 'dab') { taz = [-2.1, -.4]; tax = [0, 1.5]; te = [0, 1.9]; headx = .5; heady = .55; }
      if (e === 'laugh') { hrx = .25 + Math.abs(Math.sin(t * 9)) * .12; headx = -.3; tax = [.6, .6]; te = [1.3, 1.3]; taz = [.3, -.3]; }
      if (e === 'flex') { taz = [-1.55, 1.55]; tez = [-1.6, 1.6]; te = [0, 0]; by = Math.sin(t * 3) * .02; }
      if (e === 'cry') { tax = [1.6, 1.6]; te = [2.1, 2.1]; taz = [.25, -.25]; headx = .45; by = Math.sin(t * 14) * .01; }
    }
    if (st.air) by += st.air;
    sm(body.position, 'y', by, st.air ? 1 : s);
    sm(H.rotation, 'x', hrx, s); sm(H.rotation, 'y', hry, s);
    sm(parts.head.rotation, 'x', headx, s); sm(parts.head.rotation, 'y', heady, s);
    for (let i = 0; i < 2; i++) {
      const [lp, lk] = parts.legs[i], [ap, ae] = parts.arms[i];
      sm(lp.rotation, 'x', tl[i], s); sm(lk.rotation, 'x', tk[i], s);
      sm(ap.rotation, 'x', tax[i], s); sm(ap.rotation, 'z', taz[i], s); sm(ae.rotation, 'x', te[i], s); sm(ae.rotation, 'z', tez[i], s);
    }
    if (parts.halo) parts.halo.rotation.z += dt;
    if (parts.prop) parts.prop.rotation.y += dt * (6 + sp * 5);
    if (parts.cape) parts.cape.rotation.x = parts.isBalloon ? -Math.min(.7, sp * .1) + Math.sin(idleT * 1.6) * .05 : Math.min(1.2, sp * .17) + .08 + Math.sin(idleT * (2 + sp)) * .05;
    if (parts.ball) parts.ball.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (-.35 + Math.sin(idleT * (2 + sp * 1.5)) * (.18 + (st.air ? .4 : 0))); });
    if (parts.wings) parts.wings.forEach(f => { f.scale.y = (st.air ? 1.7 : sp > 4 ? 1 : .35) * (.8 + Math.random() * .4); });
    if (parts.eyes) { const bl = (idleT % 3.7) < .12 ? .12 : 1; parts.eyes.forEach(q => { q.scale.y = (q.userData.sy || (q.userData.sy = q.scale.y)) * bl; }); }
    if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) B.sp.visible = false; else B.sp.material.opacity = Math.min(1, bubbleT * 2); }
  }
  return {
    root, update, say,
    setName(n, st, a, gst) { nm = n; status = st || ''; adm = !!a; guest = !!gst; drawTag(nm, status, adm, guest); if (adm !== royal) { royal = adm; parts.halo = parts.prop = parts.wings = null; build(); } },
    setStatus(st) { if (st !== status) { status = st || ''; drawTag(nm, status, adm, guest); } },
    setLook(l) { if (JSON.stringify(royal ? { ...l, ...ROYAL } : l) === JSON.stringify(L)) return; L = { ...l }; parts.halo = parts.prop = parts.wings = null; build(); },
    get look() { return L; }, tag: T.sp, bubble: B.sp,
    setVisible(v) { body.visible = v; blob.visible = v; },
    dispose() { T.tex.dispose(); B.tex.dispose(); T.sp.material.dispose(); B.sp.material.dispose(); },
  };
}
