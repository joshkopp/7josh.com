// THE LAST SHIFT — the creature: procedural model + host-side AI.
import * as THREE from 'three';
import { C, DOOR, DIFFS } from './map.js';

let skinTex = null;
function skin() {
  if (skinTex) return skinTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const im = x.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const v = 90 + Math.random() * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0);
  for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(0,0,0,${0.2 + Math.random() * 0.4})`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); let px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - 0.5) * 40; py += Math.random() * 30; x.lineTo(px, py); } x.stroke(); }
  skinTex = new THREE.CanvasTexture(c); skinTex.wrapS = skinTex.wrapT = THREE.RepeatWrapping;
  return skinTex;
}

export function makeMonsterModel() {
  const mSkin = new THREE.MeshStandardMaterial({ color: 0x100b09, roughness: 0.5, metalness: 0.0 });
  const mDark = new THREE.MeshStandardMaterial({ color: 0x120c0a, roughness: 0.4 });
  const mEye = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff2d0, emissiveIntensity: 5 });
  const mTooth = new THREE.MeshStandardMaterial({ color: 0xd8cfb0, roughness: 0.3 });
  const cap = (r, l, m = mSkin) => { const g = new THREE.CapsuleGeometry(r, l, 4, 10); g.translate(0, -l / 2 - r * 0.6, 0); const me = new THREE.Mesh(g, m); me.castShadow = true; return me; };
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 1.18; root.add(hips);
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mSkin); pelvis.scale.set(1.2, 0.7, 0.8); pelvis.castShadow = true; hips.add(pelvis);
  const spine = new THREE.Group(); hips.add(spine);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.6, 4, 12), mSkin); torso.position.y = 0.42; torso.scale.set(1.0, 1, 0.72); torso.castShadow = true; spine.add(torso);
  // ribs
  for (let i = 0; i < 0; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.17 - i * 0.008, 0.016, 5, 14, Math.PI), mSkin); rib.rotation.set(Math.PI / 2, 0, Math.PI / 2); rib.position.set(0, 0.36 + i * 0.07, 0.04); rib.scale.set(1, 1.15, 1); spine.add(rib); }
  const chest = new THREE.Group(); chest.position.y = 0.78; spine.add(chest);
  const neck = new THREE.Group(); neck.position.y = 0.14; chest.add(neck);
  const neckM = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.3, 8), mSkin); neckM.position.y = 0.14; neck.add(neckM);
  const head = new THREE.Group(); head.position.y = 0.3; neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mSkin); skull.scale.set(0.85, 1.35, 1.05); skull.position.set(0, 0.06, 0); skull.castShadow = true; head.add(skull);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.06, 0.06); head.add(jaw);
  const jawM = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mSkin); jawM.scale.set(0.9, 1.6, 1.3); jawM.position.y = -0.02; jaw.add(jawM);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mDark); mouth.scale.set(0.8, 1.5, 0.5); mouth.position.set(0, -0.08, 0.1); head.add(mouth);
  for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.05, 4), mTooth); const a = (i / 8 - 0.5) * 1.6; t.position.set(Math.sin(a) * 0.06, -0.03, 0.12 + Math.cos(a) * 0.01); t.rotation.x = Math.PI; head.add(t); const b = t.clone(); b.position.y = -0.13; b.rotation.x = 0; head.add(b); }
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), mEye); e.position.set(s * 0.055, 0.1, 0.145); head.add(e); eyes.push(e); const sock = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mDark); sock.position.set(s * 0.055, 0.1, 0.128); head.add(sock); }
  const limb = (parent, x, y, z, segs) => { // segs [[r,len],...]
    const pivots = []; let p = parent, py = 0;
    segs.forEach(([r, l], i) => { const g = new THREE.Group(); if (i === 0) g.position.set(x, y, z); else g.position.y = -segs[i - 1][1] - segs[i - 1][0] * 1.2; p.add(g); g.add(cap(r, l)); pivots.push(g); p = g; });
    return pivots;
  };
  const armL = limb(chest, -0.27, 0.05, 0, [[0.065, 0.62], [0.052, 0.66], [0.034, 0.16]]);
  const armR = limb(chest, 0.27, 0.05, 0, [[0.065, 0.62], [0.052, 0.66], [0.034, 0.16]]);
  for (const arm of [armL, armR]) { const hand = arm[2]; for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * 0.025, -0.2, 0); fg.rotation.z = (f - 1.5) * 0.12; fg.add(cap(0.011, 0.22, mSkin)); hand.add(fg); } }
  const legL = limb(hips, -0.13, -0.05, 0, [[0.085, 0.5], [0.062, 0.56], [0.045, 0.12]]);
  const legR = limb(hips, 0.13, -0.05, 0, [[0.085, 0.5], [0.062, 0.56], [0.045, 0.12]]);
  for (const leg of [legL, legR]) { const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.26), mSkin); foot.position.set(0, -0.2, 0.08); foot.castShadow = true; leg[2].add(foot); }
  root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });

  let ph = 0, twT = 0, hx = 0, hy = 0, hz = 0, thx = 0, thy = 0, thz = 0, lean = 0;
  const update = (dt, speed, mode, t) => {
    ph += dt * (1.2 + speed * 1.15);
    const k = Math.min(1, speed / 1.5), run = mode === 'chase' ? 1 : 0;
    lean += ((run ? 0.8 : 0.5) - lean) * Math.min(1, dt * 3);
    spine.rotation.x = lean + Math.sin(ph * 2) * 0.04 * k;
    hips.position.y = 1.12 - Math.abs(Math.sin(ph)) * 0.06 * k - run * 0.12;
    legL[0].rotation.x = Math.sin(ph) * 0.65 * k - run * 0.25; legR[0].rotation.x = -Math.sin(ph) * 0.65 * k - run * 0.25;
    legL[1].rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * 1.1 * k + 0.1; legR[1].rotation.x = Math.max(0, Math.sin(ph - 0.6)) * 1.1 * k + 0.1;
    const reach = run ? -1.25 : -0.15;
    armL[0].rotation.x = reach - Math.sin(ph) * 0.5 * k; armR[0].rotation.x = reach + Math.sin(ph) * 0.5 * k;
    armL[0].rotation.z = -0.15 - (run ? 0.25 : 0); armR[0].rotation.z = 0.15 + (run ? 0.25 : 0);
    armL[1].rotation.x = -0.35 - Math.sin(t * 3.1) * 0.05; armR[1].rotation.x = -0.35 - Math.sin(t * 2.7) * 0.05;
    // twitchy head
    twT -= dt;
    if (twT <= 0) { twT = 0.25 + Math.random() * (run ? 0.6 : 1.8); thx = (Math.random() - 0.5) * 0.6 - lean * 0.8; thy = (Math.random() - 0.5) * 1.1; thz = (Math.random() - 0.5) * 0.9; }
    const s = Math.min(1, dt * 22); hx += (thx - hx) * s; hy += (thy - hy) * s; hz += (thz - hz) * s;
    head.rotation.set(hx, hy, hz);
    jaw.rotation.x = 0.15 + (run ? 0.35 + Math.sin(t * 17) * 0.1 : Math.max(0, Math.sin(t * 0.9)) * 0.25);
    const br = 1 + Math.sin(t * (run ? 7 : 2.2)) * 0.035; torso.scale.set(1.05 * br, 1, 0.7 * br);
  };
  const setEyes = v => { mEye.emissiveIntensity = v; };
  return { group: root, update, setEyes, head };
}

// ------------------------------------------------------------------ R-7: the Computer Lab's robot
// Same interface as the creature ({ group, update, setEyes, head }) so the game treats them identically.
export function makeRobotModel() {
  const mBody = new THREE.MeshStandardMaterial({ color: 0x34383c, roughness: 0.42, metalness: 0.85 });
  const mPaint = new THREE.MeshStandardMaterial({ color: 0x7a4d12, roughness: 0.65, metalness: 0.35 });
  const mDark = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.6, metalness: 0.5 });
  const mEye = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff2414, emissiveIntensity: 5 });
  const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; p.add(b); return b; };
  const hang = (r0, r1, l, m) => { const g = new THREE.CylinderGeometry(r0, r1, l, 10); g.translate(0, -l / 2, 0); const me = new THREE.Mesh(g, m); me.castShadow = true; return me; };
  const joint = (r, p) => { const j = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mDark); j.castShadow = true; p.add(j); return j; };
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 1.15; root.add(hips);
  box(0.44, 0.2, 0.3, mBody, 0, 0, 0, hips);
  const spine = new THREE.Group(); hips.add(spine);
  box(0.12, 0.3, 0.12, mDark, 0, 0.16, 0, spine); // waist actuator
  const torso = new THREE.Group(); torso.position.y = 0.5; spine.add(torso);
  box(0.64, 0.62, 0.4, mBody, 0, 0, 0, torso);
  box(0.5, 0.34, 0.04, mPaint, 0, 0.08, 0.21, torso); // chest plate
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14), mEye); core.rotation.x = Math.PI / 2; core.position.set(0, 0.08, 0.235); torso.add(core);
  for (let k = 0; k < 4; k++) box(0.36, 0.025, 0.02, mDark, 0, -0.16 - k * 0.045, 0.205, torso); // vents
  box(0.3, 0.34, 0.12, mDark, 0, 0.02, -0.25, torso); // battery pack
  const lbl = document.createElement('canvas'); lbl.width = 128; lbl.height = 64; { const x = lbl.getContext('2d'); x.fillStyle = '#7a4d12'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#111'; x.font = '700 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('R-7', 64, 34); }
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(lbl), roughness: 0.7 })); tag.position.set(0.17, 0.2, 0.202); tag.rotation.y = 0; torso.add(tag);
  const chest = new THREE.Group(); chest.position.y = 0.31; torso.add(chest);
  const neck = new THREE.Group(); neck.position.y = 0.02; chest.add(neck);
  const nm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.16, 8), mDark); nm.position.y = 0.08; neck.add(nm);
  const head = new THREE.Group(); head.position.y = 0.26; neck.add(head);
  box(0.38, 0.26, 0.32, mBody, 0, 0, 0, head);
  box(0.4, 0.06, 0.34, mPaint, 0, 0.14, 0, head);
  box(0.34, 0.13, 0.02, mDark, 0, 0.0, 0.165, head);
  const visor = box(0.3, 0.06, 0.02, mEye, 0, 0.0, 0.174, head); visor.castShadow = false;
  for (const sx of [-0.08, 0.08]) { const lens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 14), mEye); lens.position.set(sx, 0.0, 0.186); head.add(lens); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 5), mDark); ant.position.set(0.13, 0.3, -0.06); head.add(ant);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mEye); tip.position.set(0.13, 0.43, -0.06); head.add(tip);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.13, 0.06); head.add(jaw); box(0.26, 0.05, 0.2, mDark, 0, -0.02, 0.03, jaw); // speaker grille that drops open
  const arm = s => {
    const sh = new THREE.Group(); sh.position.set(s * 0.4, 0.2, 0); chest.add(sh); joint(0.085, sh);
    box(0.18, 0.12, 0.2, mPaint, s * 0.03, 0.06, 0, sh);
    sh.add(hang(0.055, 0.05, 0.56, mBody));
    const el = new THREE.Group(); el.position.y = -0.6; sh.add(el); joint(0.06, el);
    el.add(hang(0.05, 0.04, 0.52, mBody));
    const hand = new THREE.Group(); hand.position.y = -0.56; el.add(hand); joint(0.045, hand);
    const claws = [];
    for (const c of [-1, 1]) { const cg = new THREE.Group(); cg.position.set(c * 0.035, -0.03, 0); hand.add(cg); box(0.025, 0.2, 0.05, mDark, 0, -0.1, 0, cg); box(0.025, 0.06, 0.05, mBody, c * -0.02, -0.21, 0.0, cg).rotation.z = c * 0.5; claws.push(cg); }
    return [sh, el, hand, claws];
  };
  const leg = s => {
    const hp = new THREE.Group(); hp.position.set(s * 0.15, -0.06, 0); hips.add(hp); joint(0.08, hp);
    box(0.15, 0.48, 0.17, mBody, 0, -0.26, 0, hp);
    const kn = new THREE.Group(); kn.position.y = -0.52; hp.add(kn); joint(0.07, kn);
    kn.add(hang(0.05, 0.06, 0.48, mDark)); box(0.13, 0.3, 0.06, mPaint, 0, -0.2, 0.07, kn); // shin guard
    const an = new THREE.Group(); an.position.y = -0.5; kn.add(an);
    box(0.18, 0.08, 0.34, mBody, 0, -0.06, 0.07, an);
    return [hp, kn, an];
  };
  const armL = arm(-1), armR = arm(1), legL = leg(-1), legR = leg(1);
  root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });

  let ph = 0, twT = 0, hx = 0, hy = 0, thx = 0, thy = 0, lean = 0, eyeBase = 5;
  const update = (dt, speed, mode, t) => {
    ph += dt * (1.1 + speed * 1.1);
    const k = Math.min(1, speed / 1.5), run = mode === 'chase' || mode === 'grab' ? 1 : 0;
    lean += ((run ? 0.32 : 0.1) - lean) * Math.min(1, dt * 3);
    spine.rotation.x = lean;
    hips.position.y = 1.15 - Math.abs(Math.sin(ph)) * 0.035 * k - run * 0.06;
    hips.rotation.z = Math.sin(ph) * 0.04 * k;
    legL[0].rotation.x = Math.sin(ph) * 0.55 * k - run * 0.15; legR[0].rotation.x = -Math.sin(ph) * 0.55 * k - run * 0.15;
    legL[1].rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * 0.9 * k + 0.05; legR[1].rotation.x = Math.max(0, Math.sin(ph - 0.6)) * 0.9 * k + 0.05;
    const reach = run ? -1.35 : -0.05;
    armL[0].rotation.x = reach - Math.sin(ph) * 0.35 * k; armR[0].rotation.x = reach + Math.sin(ph) * 0.35 * k;
    armL[0].rotation.z = -0.12; armR[0].rotation.z = 0.12;
    armL[1].rotation.x = run ? -0.2 : -0.3; armR[1].rotation.x = run ? -0.2 : -0.3;
    const pinch = run ? 0.35 + Math.max(0, Math.sin(t * 9)) * 0.35 : 0.08;
    for (const a of [armL, armR]) a[3].forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * pinch; });
    // head snaps to new angles like a scanning camera
    twT -= dt;
    if (twT <= 0) { twT = 0.4 + Math.random() * (run ? 0.5 : 1.6); thx = (Math.random() - 0.5) * 0.35 - lean * 0.6; thy = run ? (Math.random() - 0.5) * 0.3 : (Math.random() - 0.5) * 1.4; }
    const s = Math.min(1, dt * 30); hx += (thx - hx) * s; hy += (thy - hy) * s;
    head.rotation.set(hx, hy, Math.sin(t * 40) * 0.01 * run);
    jaw.rotation.x = run ? 0.25 + Math.sin(t * 22) * 0.08 : 0;
    // visor flickers now and then
    mEye.emissiveIntensity = Math.random() < (run ? 0.04 : 0.015) ? 0.3 : eyeBase;
  };
  const setEyes = v => { eyeBase = v; mEye.emissiveIntensity = v; };
  return { group: root, update, setEyes, head };
}
// ------------------------------------------------------------------ The Passenger: the airport's two stalkers
// Very tall and pale, a face that splits open down the middle. Walks hunched; drops to all fours to chase.
export function makeStalkerModel(variant = 0) {
  const tex = skin();
  const mSkin = new THREE.MeshStandardMaterial({ color: variant ? 0x9d9484 : 0xbab1a0, roughness: 0.78, map: tex });
  const mCoat = new THREE.MeshStandardMaterial({ color: variant ? 0x1b2333 : 0x14161c, roughness: 0.92, side: THREE.DoubleSide });
  const mDark = new THREE.MeshStandardMaterial({ color: 0x0a0404, roughness: 0.45 });
  const mGum = new THREE.MeshStandardMaterial({ color: 0x4a0d0d, roughness: 0.35 });
  const mEye = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xc8ecff, emissiveIntensity: 5 });
  const mTooth = new THREE.MeshStandardMaterial({ color: 0xe0d8c0, roughness: 0.3 });
  const limb = (r0, r1, l, m = mSkin) => { const g = new THREE.CylinderGeometry(r0, r1, l, 8); g.translate(0, -l / 2, 0); const me = new THREE.Mesh(g, m); me.castShadow = true; return me; };
  const ball = (r, m, p, sx = 1, sy = 1, sz = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), m); b.scale.set(sx, sy, sz); b.castShadow = true; p.add(b); return b; };
  const sc = variant ? 0.94 : 1;
  const root = new THREE.Group(); root.scale.setScalar(sc);
  const hips = new THREE.Group(); hips.position.y = 1.32; root.add(hips);
  ball(0.15, mSkin, hips, 1.2, 0.7, 0.8);
  const spine = new THREE.Group(); hips.add(spine);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.62, 4, 10), mSkin); torso.position.y = 0.42; torso.scale.set(1, 1, 0.62); torso.castShadow = true; spine.add(torso);
  for (let i = 0; i < 5; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 4, 12, Math.PI), mSkin); rib.rotation.set(0, Math.PI / 2, Math.PI / 2); rib.position.set(0, 0.36 + i * 0.07, 0.035); rib.scale.set(1, 0.62, 1); spine.add(rib); }
  // tattered long coat (an old uniform), ragged hem
  const cg = new THREE.CylinderGeometry(0.19, 0.3, 1.05, 12, 4, true); const pa = cg.attributes.position;
  for (let i = 0; i < pa.count; i++) { if (pa.getY(i) < -0.4) pa.setY(i, pa.getY(i) - Math.random() * 0.25); pa.setX(i, pa.getX(i) * (0.95 + Math.random() * 0.12)); }
  cg.computeVertexNormals(); cg.rotateY(Math.PI / 2);
  const coat = new THREE.Mesh(cg, mCoat); coat.position.y = 0.32; coat.scale.z = 0.75; coat.castShadow = true; spine.add(coat);
  const chest = new THREE.Group(); chest.position.y = 0.8; spine.add(chest);
  const neck = new THREE.Group(); neck.position.y = 0.06; chest.add(neck);
  const nm = limb(0.035, 0.05, 0.36); nm.rotation.x = Math.PI; nm.position.y = 0; neck.add(nm);
  const head = new THREE.Group(); head.position.y = 0.42; neck.add(head);
  ball(0.12, mSkin, head, 0.82, 1.55, 0.95).position.y = 0.06; // long skull
  const maw = ball(0.08, mGum, head, 0.6, 1.6, 0.5); maw.position.set(0, -0.02, 0.06);
  // the face splits down the middle and opens like a door
  const halves = [];
  for (const sd of [-1, 1]) {
    const h = new THREE.Group(); h.position.set(sd * 0.012, 0, 0.1); head.add(h);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10, sd < 0 ? Math.PI : 0, Math.PI, 0.2, 2.6), mSkin); f.scale.set(0.75, 1.45, 0.45); f.position.set(0, 0.0, -0.02); f.castShadow = true; h.add(f);
    for (let k = 0; k < 7; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.045, 4), mTooth); t.rotation.z = sd * -Math.PI / 2; t.position.set(-sd * 0.004, -0.11 + k * 0.032, 0.03); h.add(t); }
    halves.push(h);
  }
  const eyeM = [];
  for (const [ex, ey] of [[-0.05, 0.13], [0.045, 0.15], [-0.03, 0.18], [0.06, 0.1], [0.0, 0.205]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), mEye); e.position.set(ex, ey, 0.105); head.add(e); eyeM.push(e); }
  const arm = sd => {
    const sh = new THREE.Group(); sh.position.set(sd * 0.22, 0.02, 0); chest.add(sh); ball(0.05, mSkin, sh);
    sh.add(limb(0.04, 0.032, 0.66));
    const el = new THREE.Group(); el.position.y = -0.66; sh.add(el); ball(0.034, mSkin, el);
    el.add(limb(0.032, 0.024, 0.64));
    const hand = new THREE.Group(); hand.position.y = -0.64; el.add(hand); ball(0.035, mSkin, hand, 1, 1.2, 0.6);
    const fingers = [];
    for (let k = 0; k < 4; k++) { const fg = new THREE.Group(); fg.position.set((k - 1.5) * 0.018, -0.03, 0.01); hand.add(fg); fg.add(limb(0.008, 0.004, 0.24, mSkin)); fingers.push(fg); }
    return [sh, el, hand, fingers];
  };
  const leg = sd => {
    const hp = new THREE.Group(); hp.position.set(sd * 0.1, -0.04, 0); hips.add(hp);
    hp.add(limb(0.055, 0.04, 0.68));
    const kn = new THREE.Group(); kn.position.y = -0.68; hp.add(kn); ball(0.042, mSkin, kn);
    kn.add(limb(0.04, 0.028, 0.62));
    const an = new THREE.Group(); an.position.y = -0.62; kn.add(an); ball(0.04, mSkin, an, 0.8, 0.6, 2.2).position.z = 0.06;
    return [hp, kn, an];
  };
  const armL = arm(-1), armR = arm(1), legL = leg(-1), legR = leg(1);
  root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });

  let ph = Math.random() * 6, crawl = 0, open = 0, tilt = 0, tiltT = 0, tiltTo = 0;
  const L = (a, b, k) => a + (b - a) * k;
  const update = (dt, speed, mode, t) => {
    const run = mode === 'chase' || mode === 'grab' ? 1 : 0;
    crawl += (run - crawl) * Math.min(1, dt * 3.5);
    ph += dt * (1.0 + speed * (1.05 + crawl * 0.6));
    const k = Math.min(1, speed / 1.4), s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
    hips.position.y = L(1.32 - Math.abs(s1) * 0.04 * k, 0.86 + Math.abs(s1) * 0.06 * k, crawl);
    hips.rotation.z = s1 * 0.05 * k * (1 - crawl);
    spine.rotation.x = L(0.32 + Math.sin(t * 0.9) * 0.03, 1.32, crawl);
    neck.rotation.x = L(0.45, -1.1, crawl);
    // walking: long slow strides · crawling: legs folded under, galloping
    legL[0].rotation.x = L(s1 * 0.5 * k, -0.55 + s1 * 0.6 * k, crawl); legR[0].rotation.x = L(s2 * 0.5 * k, -0.55 + s2 * 0.6 * k, crawl);
    legL[1].rotation.x = L(Math.max(0, -Math.sin(ph - 0.6)) * 0.9 * k + 0.05, 1.5 + Math.max(0, -s1) * 0.4, crawl);
    legR[1].rotation.x = L(Math.max(0, Math.sin(ph - 0.6)) * 0.9 * k + 0.05, 1.5 + Math.max(0, -s2) * 0.4, crawl);
    armL[0].rotation.x = L(-0.32 + s2 * 0.25 * k, -1.62 + s1 * 0.55 * k, crawl); armR[0].rotation.x = L(-0.32 + s1 * 0.25 * k, -1.62 + s2 * 0.55 * k, crawl);
    armL[0].rotation.z = L(-0.1, -0.25, crawl); armR[0].rotation.z = L(0.1, 0.25, crawl);
    armL[1].rotation.x = L(-0.15, -0.35 + Math.max(0, s2) * 0.4, crawl); armR[1].rotation.x = L(-0.15, -0.35 + Math.max(0, s1) * 0.4, crawl);
    for (const a of [armL, armR]) a[3].forEach((f, i) => { f.rotation.x = 0.35 + Math.sin(t * 3 + i) * 0.08 + crawl * 0.4; });
    // the face: shut while it wanders, twitching open now and then; wide open when it runs at you
    const want = run ? 0.85 + Math.sin(t * 14) * 0.12 : Math.sin(t * 0.6 + 1.3) > 0.93 ? 0.35 : 0;
    open += (want - open) * Math.min(1, dt * (run ? 10 : 4));
    halves[0].rotation.y = -open * 0.9; halves[1].rotation.y = open * 0.9;
    // sudden sideways head tilts
    tiltT -= dt; if (tiltT <= 0) { tiltT = run ? 0.3 + Math.random() * 0.4 : 0.8 + Math.random() * 2.5; tiltTo = Math.random() < 0.5 ? 0 : (Math.random() - 0.5) * (run ? 0.4 : 1.3); }
    tilt += (tiltTo - tilt) * Math.min(1, dt * 18);
    head.rotation.set(L(-0.15, -0.25, crawl), Math.sin(t * 0.7) * 0.2 * (1 - crawl), tilt);
  };
  const setEyes = v => { mEye.emissiveIntensity = v; };
  return { group: root, update, setEyes, head };
}
export function makeMonster(kind, i = 0) { return kind === 'robot' ? makeRobotModel() : kind === 'stalker' ? makeStalkerModel(i % 2) : makeMonsterModel(); }

// ------------------------------------------------------------------ AI (runs only on the host)
// States: roam · investigate (heard something) · chase · search (lost you) · grab (saw you hide)
// · feed (just caught someone) · leave (gave up on a hiding spot and walks far away)
export class MonsterAI {
  constructor(map, R, from, diff) {
    this.m = map; this.R = R; this.D = diff || DIFFS.normal;
    const s = from || map.monsterSpawn;
    this.x = s.x; this.z = s.z; this.yaw = s.yaw || 0;
    this.st = 'roam'; this.path = null; this.pi = 0; this.repath = 0;
    this.spd = 0; this.target = null; this.last = null; this.wait = 1.5; this.lostT = 0; this.stateT = 0;
    this.farT = 0; this.percT = 0; this.seenAt = {}; this.noiseLvl = 0; this.ignore = {};
    this.hid = {}; this.campT = 0; this.avoid = null; this.avoidUntil = 0; this.grab = null;
    this.others = []; this.hiders = []; // the other monster(s) on this map · who's hiding right now
  }
  get y() { return this.m.floorH(this.x, this.z); }
  snapshot() {
    const tg = this.st === 'chase' ? this.target : this.st === 'grab' && this.grab ? this.grab.id : '';
    return { x: +this.x.toFixed(2), z: +this.z.toFixed(2), yw: +this.yaw.toFixed(2), st: this.st, sp: +this.spd.toFixed(2), tg: tg || '' };
  }
  goCell(cx, cz) {
    const [sx, sz] = this.m.cell(this.x, this.z);
    this.path = this.m.path(sx, sz, cx, cz); this.pi = 0;
    return !!this.path;
  }
  goWorld(wx, wz) { const [cx, cz] = this.m.cell(wx, wz); return this.goCell(cx, cz); }
  setState(st) { if (this.st !== st) { this.st = st; this.stateT = 0; } }
  avoided(c, t) {
    if (!c) return false;
    const x = (c[0] + 0.5) * C, z = (c[1] + 0.5) * C;
    // never wander back to a spot someone is hiding in (unless it saw them get in: that's the grab)
    if (this.hiders.some(p => Math.hypot(x - p.hideX, z - p.hideZ) < 12)) return true;
    if (!this.avoid || t > this.avoidUntil) return false;
    return this.avoid.some(a => Math.hypot(x - a.x, z - a.z) < 13);
  }
  // two monsters spread out instead of hunting as a pack
  crowded(c) {
    if (!c || !this.others.length) return false;
    const x = (c[0] + 0.5) * C, z = (c[1] + 0.5) * C;
    return this.others.some(o => Math.hypot(x - o.x, z - o.z) < 16);
  }
  // it has been sniffing around a hiding spot for too long: give up and walk far away
  leave(hiders, ctx, ev) {
    this.campT = 0;
    this.avoid = hiders.map(p => ({ x: p.hideX, z: p.hideZ })); this.avoidUntil = ctx.time + 30 + this.D.patience;
    for (const o of this.others) { o.avoid = this.avoid.slice(); o.avoidUntil = this.avoidUntil; } // and its partner stays away too
    let dest = null;
    for (let i = 0; i < 80 && !dest; i++) { const c = this.m.randomNavCell(this.R); if (c && hiders.every(p => Math.hypot((c[0] + 0.5) * C - p.hideX, (c[1] + 0.5) * C - p.hideZ) > 24)) dest = c; }
    if (!dest) dest = this.m.randomNavCell(this.R);
    this.target = null; this.grab = null;
    if (dest && this.goCell(dest[0], dest[1])) { this.setState('leave'); ev.push({ k: 'leave' }); }
    else { this.setState('roam'); this.path = null; }
  }

  // players: [{id,x,y,z,yaw,pitch,alive,hidden,hideX,hideZ,noise,flash,crouch,escaped}]
  update(dt, players, ctx) {
    const m = this.m, ev = [], D = this.D;
    const aggr = ctx.aggr;
    this.stateT += dt; this.repath -= dt; this.percT -= dt;
    const alive = players.filter(p => p.alive && !p.escaped);
    const my = this.y;

    // ---------------- who is hiding (and who just came out) ----------------
    for (const p of players) {
      const h = this.hid[p.id] || (this.hid[p.id] = { on: false, since: 0, off: -99, seen: false });
      if (p.hidden && !h.on) { h.on = true; h.since = ctx.time; h.seen = false; }
      else if (!p.hidden && h.on) { h.on = false; h.off = ctx.time; }
    }
    const hiders = alive.filter(p => p.hidden && p.hideX != null);
    this.hiders = hiders;

    // ---------------- perception ----------------
    if (this.percT <= 0) {
      this.percT = 0.12;
      let best = null, bd = 1e9;
      for (const p of alive) {
        if (this.ignore[p.id] > ctx.time) continue;
        const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz);
        if (Math.abs(p.y - my) > 2.2 && d > 6) continue;
        const los = m.los(this.x, this.z, p.x, p.z);
        const h = this.hid[p.id];
        if (p.hidden) {
          // saw them climb in?
          if (this.st !== 'grab' && this.target === p.id && this.seenAt[p.id] && ctx.time - this.seenAt[p.id] < D.grab && d < 14) {
            this.setState('grab'); this.grab = { id: p.id, x: p.hideX, z: p.hideZ }; h.seen = true; this.goWorld(p.hideX, p.hideZ);
          }
          continue;
        }
        // just slipped out of a hiding spot it didn't see them enter: a few seconds to get away
        if (h && !h.seen && ctx.time - h.off < D.grace && this.st !== 'chase') continue;
        let range = (13 + aggr * 3) * D.sense;
        if (p.flash) range += 9;
        if (p.crouch && !p.flash) range *= 0.55;
        const fwd = [Math.sin(this.yaw), Math.cos(this.yaw)];
        const dot = d > 0.01 ? (dx * fwd[0] + dz * fwd[1]) / d : 1;
        let sees = los && d < range && (dot > 0.25 || d < 3.5);
        // a flashlight pointed straight at it gives you away
        if (!sees && los && p.flash && d < 26 * D.sense) {
          const pdx = -dx / d, pdz = -dz / d, pf = [Math.sin(p.yaw) * -1, Math.cos(p.yaw) * -1];
          if (pdx * pf[0] + pdz * pf[1] > 0.93) sees = true;
        }
        if (sees) { this.seenAt[p.id] = ctx.time; if (d < bd) { bd = d; best = p; } }
        // hearing
        const hr = p.noise * (13 + 6 * aggr) * D.hear * (los ? 1 : 0.55);
        if (!sees && hr > d && (this.st === 'roam' || this.st === 'investigate' || this.st === 'search') && p.noise >= this.noiseLvl * 0.8) {
          this.noiseLvl = p.noise;
          const off = los ? 0 : 2.5;
          this.inv = { x: p.x + (this.R() - 0.5) * off, z: p.z + (this.R() - 0.5) * off };
          if (this.goWorld(this.inv.x, this.inv.z)) { if (this.st !== 'investigate') ev.push({ k: 'growl' }); this.setState('investigate'); this.wait = 0; }
        }
      }
      if (best && this.st !== 'grab' && this.st !== 'feed') {
        if (this.st !== 'chase') ev.push({ k: 'screech' });
        this.setState('chase'); this.target = best.id; this.last = { x: best.x, z: best.z }; this.lostT = 0; this.wait = 0;
      }
      this.noiseLvl *= 0.92;
    }

    // ---------------- no camping outside hiding spots ----------------
    if (hiders.length && this.st !== 'chase' && this.st !== 'grab' && this.st !== 'feed' && this.st !== 'leave') {
      const near = hiders.some(p => Math.hypot(p.hideX - this.x, p.hideZ - this.z) < 13 && Math.abs(p.y - my) < 2.2);
      // standing still near a hiding spot is camping: that runs the clock out twice as fast
      this.campT = near ? this.campT + dt * (this.spd < 0.4 ? 2 : 1) : Math.max(0, this.campT - dt * 0.5);
      if (this.campT > D.patience) this.leave(hiders, ctx, ev);
    } else if (!hiders.length) this.campT = Math.max(0, this.campT - dt);

    // ---------------- behaviour ----------------
    let speed = 0, goal = null;
    const tp = this.target ? players.find(p => p.id === this.target) : null;
    switch (this.st) {
      case 'chase': {
        speed = Math.min(D.cap, (4.15 + 0.55 * (aggr - 1)) * D.spd);
        const vis = tp && !tp.hidden && tp.alive && ctx.time - (this.seenAt[tp.id] || -9) < 0.3;
        if (vis) { this.last = { x: tp.x, z: tp.z }; this.lostT = 0; } else this.lostT += dt;
        if (!tp || !tp.alive || tp.escaped) { this.setState('search'); this.target = null; break; }
        const d = Math.hypot(tp.x - this.x, tp.z - this.z);
        if (vis && d < 1.25 && !tp.hidden) { ev.push({ k: 'catch', id: tp.id }); this.ignore[tp.id] = ctx.time + 25; this.target = null; this.setState('feed'); this.wait = 2.6; break; }
        if (vis && d < 5 && m.los(this.x, this.z, tp.x, tp.z)) { goal = { x: tp.x, z: tp.z }; this.path = null; }
        else if (this.repath <= 0) { this.repath = 0.35; this.goWorld(this.last.x, this.last.z); }
        if (this.lostT > 3.5 + aggr) { this.setState('search'); this.goWorld(this.last.x, this.last.z); this.target = null; }
        break;
      }
      case 'grab': {
        speed = Math.min(D.cap, (4.4 + 0.4 * (aggr - 1)) * D.spd);
        const p = this.grab && players.find(q => q.id === this.grab.id);
        if (!p || !p.alive || !p.hidden) { this.setState('search'); this.grab = null; break; }
        if (Math.hypot(this.grab.x - this.x, this.grab.z - this.z) < 1.7) { ev.push({ k: 'catch', id: p.id, locker: true }); this.ignore[p.id] = ctx.time + 25; this.target = null; this.grab = null; this.setState('feed'); this.wait = 3.2; }
        else if (!this.path || this.pi >= this.path.length) this.goWorld(this.grab.x, this.grab.z);
        break;
      }
      case 'feed': { speed = 0; this.wait -= dt; if (this.wait <= 0) { this.setState('roam'); this.path = null; this.wait = 0.5; } break; }
      case 'leave': {
        speed = (3.2 + 0.3 * (aggr - 1)) * D.spd; // walks off briskly so it doesn't feel like it's lingering
        if (!this.path || this.pi >= this.path.length || this.stateT > 18) { this.setState('roam'); this.path = null; this.wait = 1 + this.R() * 2; }
        break;
      }
      case 'investigate': {
        speed = (2.3 + 0.45 * (aggr - 1)) * D.spd;
        if (!this.path || this.pi >= this.path.length) { speed = 0; this.wait += dt; if (this.wait > 2.5) { this.setState('search'); this.last = this.inv; this.path = null; } }
        break;
      }
      case 'search': {
        speed = (1.9 + 0.3 * (aggr - 1)) * D.spd;
        if (!this.path || this.pi >= this.path.length) {
          const c = m.randomNavCell(this.R, this.last || { x: this.x, z: this.z }, 2, 9);
          if (c) this.goCell(c[0], c[1]);
        }
        if (this.stateT > 9) { this.setState('roam'); this.path = null; }
        // lost someone right where they hid: a short look around, then it walks off for real
        else if (this.stateT > 3 && this.last && hiders.some(p => Math.hypot(p.hideX - this.last.x, p.hideZ - this.last.z) < 9)) this.leave(hiders, ctx, ev);
        break;
      }
      default: { // roam
        speed = (1.45 + 0.4 * (aggr - 1)) * D.spd;
        if (!this.path || this.pi >= this.path.length) {
          speed = 0; this.wait -= dt;
          if (this.wait <= 0) {
            this.wait = 1 + this.R() * 2.5;
            // it drifts toward people it can't see, but never toward someone already hiding
            const pool = alive.filter(p => !p.hidden);
            let c = null;
            for (let i = 0; i < 8; i++) {
              const anchor = pool.length && this.R() < 0.55 + 0.15 * aggr ? pool[Math.floor(this.R() * pool.length)] : null;
              c = anchor ? m.randomNavCell(this.R, anchor, 6, 22) : m.randomNavCell(this.R);
              if (!this.avoided(c, ctx.time) && (i > 5 || !this.crowded(c))) break;
            }
            if (c) this.goCell(c[0], c[1]);
          }
        }
      }
    }

    // stalker relocation when everyone is far away for a while
    const out = alive.filter(p => !p.hidden);
    const nearest = alive.reduce((a, p) => Math.min(a, Math.hypot(p.x - this.x, p.z - this.z)), 1e9);
    if (this.st === 'roam' && nearest > 34) this.farT += dt; else this.farT = 0;
    if (this.farT > 38 / aggr && out.length) {
      const a = out[Math.floor(this.R() * out.length)];
      for (let i = 0; i < 40; i++) {
        const c = m.randomNavCell(this.R, a, 16, 28); if (!c) continue;
        const wx = (c[0] + 0.5) * C, wz = (c[1] + 0.5) * C;
        if (alive.some(p => m.los(p.x, p.z, wx, wz) || Math.hypot(p.x - wx, p.z - wz) < 14)) continue;
        if (this.avoided(c, ctx.time) || this.crowded(c)) continue;
        this.x = wx; this.z = wz; this.path = null; this.farT = 0; ev.push({ k: 'relocate' }); break;
      }
    }

    // ---------------- movement ----------------
    if (!goal && this.path && this.pi < this.path.length) {
      const [cx, cz] = this.path[this.pi];
      // closed door ahead → shove it open
      if (m.t(cx, cz) === DOOR) {
        const id = m.doorIdx[cz * m.W + cx];
        if (!m.doorOpen[id]) { ev.push({ k: 'door', id }); this.wait = 0.45; speed = 0; this.doorPause = 0.45; }
      }
      goal = { x: (cx + 0.5) * C, z: (cz + 0.5) * C };
      if (Math.hypot(goal.x - this.x, goal.z - this.z) < 0.35) this.pi++;
    }
    if (this.doorPause > 0) { this.doorPause -= dt; speed = 0; }
    if (goal && speed > 0) {
      const dx = goal.x - this.x, dz = goal.z - this.z, d = Math.hypot(dx, dz);
      if (d > 0.01) {
        const step = Math.min(d, speed * dt);
        this.x += dx / d * step; this.z += dz / d * step;
        const cp = { x: this.x, z: this.z }; m.collide(cp, 0.3); this.x = cp.x; this.z = cp.z;
        const ty = Math.atan2(dx, dz); let dy = ty - this.yaw; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283;
        this.yaw += dy * Math.min(1, dt * 7);
      }
      this.spd += (speed - this.spd) * Math.min(1, dt * 5);
    } else this.spd += (0 - this.spd) * Math.min(1, dt * 6);
    if (this.st === 'feed' || (this.st === 'investigate' && speed === 0)) this.yaw += Math.sin(ctx.time * 1.7) * dt * 0.8;
    return ev;
  }
}
