// JK pets: ten species, built from soft boxes, every one a different mix of colour, pattern, eyes and extra.
// spec = { sp: species, h: hue 0-35, p: pattern 0-4, e: eyes 0-4, x: extra 0-5, n: name, no: serial }
import * as THREE from 'three';
import { softBox } from './avatar.js';

export const SPECIES = { slime: ['Slime', 'common'], duck: ['Duck', 'common'], bunny: ['Bunny', 'common'], cat: ['Cat', 'common'], fox: ['Fox', 'uncommon'], ghost: ['Ghost', 'uncommon'], robot: ['Robot', 'rare'], octo: ['Octopus', 'rare'], dragon: ['Dragon', 'epic'], cube: ['JK Cube', 'legendary'] };
export const RARITY = { common: '#8b8f98', uncommon: '#2ec27e', rare: '#2f6bff', epic: '#8b5cf6', legendary: '#ff9f1c' };
const PATTERNS = ['plain', 'spots', 'stripes', 'two-tone', 'galaxy'], EYES = ['round', 'sleepy', 'fierce', 'sparkly', 'cyclops'], EXTRAS = ['no hat', 'a bow', 'a top hat', 'a scarf', 'a flower', 'a tiny crown'];
export const describe = s => `${PATTERNS[s.p]} ${SPECIES[s.sp][0].toLowerCase()}, ${EYES[s.e]} eyes, ${EXTRAS[s.x]}`;

function coat(s) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), H = s.h * 10, base = `hsl(${H},${s.sp === 'ghost' ? 35 : 78}%,${s.sp === 'ghost' ? 88 : 60}%)`, alt = `hsl(${(H + 40) % 360},85%,${s.p === 3 ? 82 : 38}%)`;
  g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.fillStyle = alt; let r = s.h * 97 + s.x * 31 + s.e * 7 + 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  if (s.p === 1) for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(rnd() * 128, rnd() * 128, 4 + rnd() * 9, 0, 7); g.fill(); }
  if (s.p === 2) for (let i = 0; i < 6; i++) { g.save(); g.translate(i * 24, 0); g.transform(1, 0, .25, 1, 0, 0); g.fillRect(0, 0, 9, 128); g.restore(); }
  if (s.p === 3) g.fillRect(0, 74, 128, 54);
  if (s.p === 4) { const q = g.createLinearGradient(0, 0, 128, 128); q.addColorStop(0, '#1a1440'); q.addColorStop(.5, `hsl(${H},80%,38%)`); q.addColorStop(1, '#0b1230'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) g.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makePet(s) {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const see = s.sp === 'slime' || s.sp === 'ghost', M = new THREE.MeshStandardMaterial({ map: coat(s), roughness: s.sp === 'slime' ? .15 : .75, transparent: see, opacity: see ? .86 : 1 }), H = s.h * 10;
  const m = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), dark = m('#0c0c10', .25), white = m('#ffffff', .4), acc = m(new THREE.Color(`hsl(${(H + 180) % 360},80%,58%)`), .6);
  const add = (geo, mt, x, y, z, rx = 0, ry = 0, rz = 0, to = b) => { const e = new THREE.Mesh(geo, mt); e.position.set(x, y, z); e.rotation.set(rx, ry, rz); e.castShadow = true; to.add(e); return e; };
  const sb = (w, h, d, n = 3) => softBox(w, h, d, n, 14), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), cyl = (a, c, h, n = 10) => new THREE.CylinderGeometry(a, c, h, n);
  const legs = [], wag = [], flap = []; let top = .62, front = -.25, ey = .4, ex = .1, fly = 0, hop = false;
  const four = (y = .1, x = .12, z = .14, r = .055) => { for (const a of [-1, 1]) for (const c of [-1, 1]) legs.push(add(sb(r * 2, .2, r * 2.2), M, a * x, y, c * z)); };
  const K = s.sp;
  if (K === 'slime') { add(sb(.56, .46, .52, 2.6), M, 0, .23, 0); add(sb(.12, .12, .12), m(new THREE.Color(`hsl(${H},90%,75%)`)), .08, .18, .04); top = .46; front = -.23; ey = .26; hop = true; }
  if (K === 'duck') { add(sb(.36, .32, .46, 2.5), M, 0, .24, .04); add(sb(.28, .28, .28), M, 0, .5, -.12); add(sb(.16, .06, .16, 4), m('#ff9f1c'), 0, .47, -.3); add(cone(.08, .16), M, 0, .34, .3, 1); for (const a of [-1, 1]) { flap.push(add(sb(.06, .18, .28), M, a * .2, .27, .06)); legs.push(add(sb(.07, .06, .14), m('#ff9f1c'), a * .09, .04, -.02)); } top = .64; front = -.25; ey = .55; }
  if (K === 'bunny') { add(sb(.34, .32, .38, 2.6), M, 0, .24, .06); add(sb(.34, .32, .32), M, 0, .46, -.1); for (const a of [-1, 1]) { wag.push(add(sb(.09, .36, .06, 2.6), M, a * .09, .76, -.06, 0, 0, -a * .15)); legs.push(add(sb(.1, .09, .2), M, a * .12, .05, -.04)); } add(sb(.14, .14, .14, 2), white, 0, .26, .28); add(sb(.05, .04, .04), m('#ff8fb0'), 0, .44, -.27); top = .6; front = -.25; ey = .49; hop = true; }
  if (K === 'cat') { add(sb(.3, .28, .44, 3), M, 0, .28, .06); add(sb(.36, .32, .3, 4), M, 0, .48, -.18); for (const a of [-1, 1]) add(cone(.075, .14, 4), M, a * .12, .67, -.18); wag.push(add(sb(.07, .4, .07, 2.4), M, 0, .48, .3, .5)); four(); add(sb(.05, .035, .03), m('#ff8fb0'), 0, .45, -.33); top = .63; front = -.32; ey = .5; }
  if (K === 'fox') { const o = M; add(sb(.3, .28, .46, 3), o, 0, .28, .06); add(sb(.36, .3, .3, 3.5), o, 0, .48, -.18); add(cone(.1, .2, 8), white, 0, .42, -.38, -1.57); add(sb(.05, .05, .05), dark, 0, .43, -.48); for (const a of [-1, 1]) add(cone(.08, .2, 4), o, a * .12, .69, -.16); wag.push(add(sb(.18, .46, .18, 2.2), o, 0, .42, .36, .9)); four(); top = .62; front = -.32; ey = .52; }
  if (K === 'ghost') { add(sb(.44, .5, .4, 2.4), M, 0, .42, 0); for (let i = 0; i < 4; i++) wag.push(add(cone(.09, .2), M, -.15 + i * .1, .14, (i % 2 - .5) * .12, Math.PI)); top = .67; front = -.2; ey = .48; fly = .35; }
  if (K === 'robot') { add(sb(.36, .3, .32, 8), M, 0, .28, 0); add(sb(.42, .28, .34, 8), m('#dfe3ea', .4), 0, .57, 0); add(sb(.34, .2, .04, 8), m('#11151c', .2), 0, .57, -.165); add(cyl(.01, .01, .16), dark, 0, .76, 0); const l = add(new THREE.SphereGeometry(.04, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b30' }), 0, .85, 0); wag.push(l); for (const a of [-1, 1]) { add(cyl(.09, .09, .1, 14), dark, a * .17, .09, 0, 0, 0, Math.PI / 2); flap.push(add(sb(.07, .24, .1, 6), m('#aab2bf'), a * .23, .3, 0)); } top = .71; front = -.19; ey = .58; }
  if (K === 'octo') { add(sb(.46, .42, .44, 2.2), M, 0, .42, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; wag.push(add(sb(.09, .3, .09, 2.2), M, Math.sin(a) * .17, .14, Math.cos(a) * .17, Math.cos(a) * -.5, 0, Math.sin(a) * .5)); } top = .63; front = -.21; ey = .42; fly = .12; }
  if (K === 'dragon') { add(sb(.32, .32, .48, 2.8), M, 0, .32, .08); add(sb(.34, .3, .34, 3.4), M, 0, .56, -.2); add(sb(.22, .14, .16, 3.4), M, 0, .5, -.38); for (const a of [-1, 1]) { add(cone(.04, .18), m('#f3e7c9'), a * .1, .75, -.14, .4); const w = new THREE.Group(); w.position.set(a * .12, .46, .1); b.add(w); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(a * .5, .28); sh.lineTo(a * .4, .04); sh.lineTo(a * .28, -.02); sh.lineTo(a * .2, -.1); sh.lineTo(0, -.12); const mm = acc.clone(); mm.side = THREE.DoubleSide; add(new THREE.ShapeGeometry(sh), mm, 0, 0, 0, 0, 0, 0, w); flap.push(w); w.userData.w = a; } for (let i = 0; i < 4; i++) add(cone(.05, .1, 4), acc, 0, .52 - i * .03, .02 + i * .12); wag.push(add(cone(.1, .5), M, 0, .26, .5, 1.3)); four(.1, .12, .15); top = .72; front = -.37; ey = .62; fly = .3; }
  if (K === 'cube') { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = `hsl(${H},90%,58%)`; g.fillRect(0, 0, 128, 128); g.scale(128 / 136, 128 / 136); g.translate(-32, -32); g.lineWidth = 14; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(new Path2D('M68 64H96V118Q96 140 76 140Q64 140 60 130M96 108L138 64M114 89L140 140')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; add(new THREE.BoxGeometry(.44, .44, .44), new THREE.MeshStandardMaterial({ map: t, roughness: .3, emissive: '#fff', emissiveMap: t, emissiveIntensity: .35 }), 0, .4, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, p = add(new THREE.OctahedronGeometry(.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(`hsl(${H + i * 60},90%,60%)`) }), Math.sin(a) * .46, .4, Math.cos(a) * .46); wag.push(p); } top = .62; front = -.23; ey = .42; fly = .35; }
  // eyes
  const eye = (x, sc = 1) => { const g = new THREE.Group(); g.position.set(x, ey, front); b.add(g); const gl = K === 'robot' ? new THREE.MeshBasicMaterial({ color: '#5dffd0' }) : dark; const e = add(new THREE.SphereGeometry(.042 * sc, 12, 10), gl, 0, 0, 0, 0, 0, 0, g); e.scale.set(1, s.e === 1 ? .5 : 1.3, .5); if (s.e !== 1) add(new THREE.SphereGeometry(.013 * sc, 6, 5), white, .012, .022 * sc, -.022, 0, 0, 0, g); if (s.e === 2) add(new THREE.BoxGeometry(.1, .022, .02), dark, 0, .065, -.005, 0, 0, Math.sign(x) * .45, g); if (s.e === 3) add(new THREE.SphereGeometry(.02, 6, 5), white, -.012, -.018, -.02, 0, 0, 0, g); return g; };
  const eyes = s.e === 4 ? [eye(0, 1.9)] : [eye(-ex), eye(ex)];
  // extra
  if (s.x === 1) { for (const a of [-1, 1]) add(cone(.06, .12, 4), acc, .1 + a * .06, top, -.02, 0, 0, a * 1.57); add(sb(.06, .06, .06), acc, .1, top, -.02); }
  if (s.x === 2) { add(cyl(.17, .17, .02, 18), dark, 0, top, 0); add(cyl(.1, .11, .18, 18), dark, 0, top + .09, 0); add(cyl(.112, .112, .04, 18), acc, 0, top + .03, 0); }
  if (s.x === 3) { const t = add(new THREE.TorusGeometry(.17, .045, 8, 18), acc, 0, Math.max(.3, ey - .16), front * .35, Math.PI / 2); t.scale.setScalar(1.1); }
  if (s.x === 4) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; add(sb(.07, .04, .07), m('#ff7fb5'), Math.sin(a) * .06 - .08, top + .01, Math.cos(a) * .06); } add(sb(.06, .05, .06), m('#ffd400'), -.08, top + .02, 0); }
  if (s.x === 5) { add(cyl(.1, .1, .06, 12), m('#ffc83d', .25), 0, top + .02, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; add(cone(.03, .08, 4), m('#ffc83d', .25), Math.sin(a) * .08, top + .08, Math.cos(a) * .08); } }
  let t = Math.random() * 9;
  return { root, spec: s, update(dt, sp = 0) {
    t += dt; const run = Math.min(1, sp / 4), f = 4 + sp * 3;
    b.position.y = fly ? fly + Math.sin(t * 2.2) * .06 : hop ? Math.abs(Math.sin(t * f * .6)) * (.02 + run * .3) : Math.abs(Math.sin(t * f)) * run * .06;
    const sq = hop || K === 'duck' ? 1 + Math.sin(t * f * 1.2) * (.03 + run * .08) : 1 + Math.sin(t * 2.4) * .015; b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    b.rotation.z = K === 'duck' ? Math.sin(t * f) * run * .16 : 0; b.rotation.x = -run * (fly ? .18 : .05); if (K === 'cube') b.rotation.y += dt * (.6 + sp);
    legs.forEach((l, i) => { l.rotation.x = Math.sin(t * f + (i % 3 ? Math.PI : 0)) * run * .8; });
    wag.forEach((w, i) => { if (K === 'cube') { const a = i / 6 * 6.283 + t * 1.5; w.position.set(Math.sin(a) * .46, .4 + Math.sin(t * 2 + i) * .14, Math.cos(a) * .46); } else if (K === 'octo' || K === 'ghost') w.rotation.y = Math.sin(t * 3 + i) * .4; else if (K !== 'robot') w.rotation.z = Math.sin(t * (4 + sp) + i) * .3; });
    flap.forEach((w, i) => { if (w.userData.w) w.rotation.y = w.userData.w * Math.sin(t * 7) * .6; else w.rotation.z = (i ? 1 : -1) * (.1 + Math.abs(Math.sin(t * f)) * run * .9); });
    const bl = t % 4.1 < .12 ? .1 : 1; eyes.forEach(e => { e.scale.y = bl; });
  }, dispose() { M.map.dispose(); M.dispose(); } };
}
/** trot along beside whoever owns it */
export function followPet(pt, ox, oz, face, dt, oy = 0) {
  const r = pt.root, tx = ox + Math.sin(face + .7) * 1.35, tz = oz + Math.cos(face + .7) * 1.35, dx = tx - r.position.x, dz = tz - r.position.z, d = Math.hypot(dx, dz); if (d > 9) r.position.set(tx, 0, tz);
  const sp = d > .25 ? Math.min(9, d * 3.2) : 0; if (sp && d <= 9) { r.position.x += dx / d * sp * dt; r.position.z += dz / d * sp * dt; const a = Math.atan2(-dx, -dz) - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8); }
  r.position.y += (oy * .8 - r.position.y) * Math.min(1, dt * 6); pt.update(dt, sp);
}
