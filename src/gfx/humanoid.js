import * as THREE from 'three';

// ---------- material cache ----------
const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    const m = new THREE.MeshLambertMaterial({ color });
    if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; }
    if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 0.5; }
    matCache.set(key, m);
  }
  return matCache.get(key);
}

function box(w, h, d, color, y = 0, opts = {}) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (y !== 0) g.translate(0, y, 0);
  const m = new THREE.Mesh(g, mat(color, opts));
  m.castShadow = true;
  return m;
}
function cyl(rt, rb, h, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 10), mat(color, opts));
  m.castShadow = true;
  return m;
}
function sph(r, color, ws = 12, hs = 10, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat(color, opts));
  m.castShadow = true;
  return m;
}

function bone(name, x, y, z) {
  const b = new THREE.Object3D();
  b.name = name;
  b.position.set(x, y, z);
  return b;
}

export function buildHumanoid(opts = {}) {
  const o = Object.assign({
    gender: 'male', scale: 1, hair: 'long', hairColor: 0x1a1a22,
    robeColor: 0x6e7f9e, trimColor: 0xd8b04a, pantsColor: 0x2c2c34, skinColor: 0xe8c39e,
    weapon: 'sword', monster: false, eyeColor: 0x1a1a1a, bootsColor: 0x3a2e22
  }, opts);

  const female = o.gender === 'female';
  const s = o.scale * (female ? 0.94 : 1);
  const shoulderW = (female ? 0.19 : 0.235);
  const hipW = (female ? 0.11 : 0.1);

  const group = new THREE.Group();
  const B = {};

  B.hips = bone('hips', 0, 0.98 * s, 0);
  group.add(B.hips);
  B.spine = bone('spine', 0, 0.14 * s, 0);
  B.hips.add(B.spine);
  B.chest = bone('chest', 0, 0.2 * s, 0);
  B.spine.add(B.chest);
  B.neck = bone('neck', 0, 0.26 * s, 0);
  B.chest.add(B.neck);
  B.head = bone('head', 0, 0.1 * s, 0);
  B.neck.add(B.head);

  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    B['shoulder' + side] = bone('shoulder' + side, sx * shoulderW * s, 0.2 * s, 0);
    B.chest.add(B['shoulder' + side]);
    B['armUpper' + side] = bone('armUpper' + side, 0, -0.02 * s, 0);
    B['shoulder' + side].add(B['armUpper' + side]);
    B['armLower' + side] = bone('armLower' + side, 0, -0.28 * s, 0);
    B['armUpper' + side].add(B['armLower' + side]);
    B['hand' + side] = bone('hand' + side, 0, -0.26 * s, 0);
    B['armLower' + side].add(B['hand' + side]);
    B['legUpper' + side] = bone('legUpper' + side, sx * hipW * s, -0.06 * s, 0);
    B.hips.add(B['legUpper' + side]);
    B['legLower' + side] = bone('legLower' + side, 0, -0.44 * s, 0);
    B['legUpper' + side].add(B['legLower' + side]);
    B['foot' + side] = bone('foot' + side, 0, -0.42 * s, 0);
    B['legLower' + side].add(B['foot' + side]);
  }

  const skin = o.skinColor;
  const headR = 0.145 * s;

  const headMesh = sph(headR, skin, 14, 12);
  headMesh.position.y = 0.06 * s;
  B.head.add(headMesh);
  const hairCap = sph(headR * 1.06, o.hairColor, 14, 10);
  hairCap.position.y = 0.075 * s;
  hairCap.scale.y = 0.82;
  B.head.add(hairCap);
  const eyeGeo = new THREE.SphereGeometry(0.018 * s, 6, 6);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, mat(o.eyeColor, o.monster ? { emissive: o.eyeColor, ei: 2 } : {}));
    eye.position.set(sx * 0.055 * s, 0.075 * s, headR * 0.86);
    B.head.add(eye);
  }
  const nose = box(0.02 * s, 0.04 * s, 0.02 * s, skin, 0.02 * s);
  nose.position.z = headR * 0.95;
  B.head.add(nose);
  if (o.monster) {
    for (const sx of [-1, 1]) {
      const horn = cyl(0.005 * s, 0.03 * s, 0.16 * s, 0xd8d0c0);
      horn.position.set(sx * 0.08 * s, 0.2 * s, 0);
      horn.rotation.z = sx * 0.5;
      B.head.add(horn);
    }
  }

  if (o.hair !== 'bald') {
    const hc = o.hairColor;
    if (o.hair === 'bun') {
      const bun = sph(0.07 * s, hc, 10, 8);
      bun.position.set(0, 0.19 * s, -0.03 * s);
      B.head.add(bun);
      const pin = cyl(0.004 * s, 0.004 * s, 0.18 * s, o.trimColor);
      pin.rotation.z = Math.PI / 2 - 0.4;
      pin.position.set(0.02 * s, 0.2 * s, -0.02 * s);
      B.head.add(pin);
    } else if (o.hair === 'long') {
      const fall = box(0.2 * s, 0.5 * s, 0.06 * s, hc, -0.2 * s);
      fall.position.z = -headR * 0.75;
      B.head.add(fall);
      const tail = box(0.1 * s, 0.34 * s, 0.05 * s, hc, -0.44 * s);
      tail.position.z = -headR * 0.78;
      B.head.add(tail);
    } else if (o.hair === 'ponytail') {
      const tie = sph(0.035 * s, o.trimColor, 8, 6);
      tie.position.set(0, 0.12 * s, -headR * 0.9);
      B.head.add(tie);
      const tail = cyl(0.03 * s, 0.012 * s, 0.42 * s, hc);
      tail.position.set(0, -0.12 * s, -headR * 1.05);
      tail.rotation.x = 0.35;
      B.head.add(tail);
    }
  }

  const neckM = cyl(0.05 * s, 0.055 * s, 0.09 * s, skin);
  neckM.position.y = 0.02 * s;
  B.neck.add(neckM);

  const chestW = shoulderW * 2.1 * s;
  const chest = box(chestW, 0.3 * s, 0.16 * s, o.robeColor, 0.12 * s);
  B.chest.add(chest);
  const collar = box(chestW * 1.02, 0.05 * s, 0.17 * s, o.trimColor, 0.26 * s);
  B.chest.add(collar);
  const lapel = box(chestW * 0.55, 0.24 * s, 0.02 * s, o.trimColor, 0.14 * s);
  lapel.position.set(-chestW * 0.16, 0.14 * s, 0.085 * s);
  lapel.rotation.z = 0.5;
  B.chest.add(lapel);

  const belly = box(chestW * 0.92, 0.18 * s, 0.15 * s, o.robeColor, 0.02 * s);
  B.spine.add(belly);
  const belt = box(chestW * 1.0, 0.06 * s, 0.17 * s, o.trimColor, -0.08 * s);
  B.spine.add(belt);

  const pelvis = box(hipW * 2.3 * s, 0.14 * s, 0.16 * s, o.pantsColor, -0.02 * s);
  B.hips.add(pelvis);
  const skirt = cyl(hipW * 1.4 * s + 0.06 * s, hipW * 3.1 * s + 0.12 * s, 0.62 * s, o.robeColor);
  skirt.position.y = -0.36 * s;
  B.hips.add(skirt);
  if (female) {
    const skirt2 = cyl(hipW * 3.1 * s + 0.1 * s, hipW * 3.6 * s + 0.16 * s, 0.16 * s, o.trimColor, { transparent: true, opacity: 0.35 });
    skirt2.position.y = -0.74 * s;
    B.hips.add(skirt2);
  }

  for (const side of ['L', 'R']) {
    const up = cyl(0.055 * s, 0.05 * s, 0.26 * s, o.robeColor);
    up.position.y = -0.14 * s;
    B['armUpper' + side].add(up);
    B['armUpper' + side].add(sph(0.07 * s, o.robeColor, 10, 8));
    const lo = cyl(0.048 * s, 0.04 * s, 0.24 * s, o.robeColor);
    lo.position.y = -0.12 * s;
    B['armLower' + side].add(lo);
    const sleeve = cyl(0.055 * s, 0.085 * s, 0.14 * s, o.trimColor);
    sleeve.position.y = -0.2 * s;
    B['armLower' + side].add(sleeve);
    B['hand' + side].add(sph(0.05 * s, o.monster ? 0x7a8a5a : skin, 8, 6));
  }

  for (const side of ['L', 'R']) {
    const up = cyl(0.07 * s, 0.06 * s, 0.4 * s, o.pantsColor);
    up.position.y = -0.2 * s;
    B['legUpper' + side].add(up);
    const lo = cyl(0.055 * s, 0.045 * s, 0.38 * s, o.pantsColor);
    lo.position.y = -0.19 * s;
    B['legLower' + side].add(lo);
    const foot = box(0.09 * s, 0.07 * s, 0.2 * s, o.bootsColor, -0.035 * s);
    foot.position.z = 0.045 * s;
    B['foot' + side].add(foot);
  }

  const weaponGroup = new THREE.Group();
  weaponGroup.name = 'weapon';
  B.handR.add(weaponGroup);
  buildWeapon(weaponGroup, o.weapon, o.trimColor, s);

  const mixer = new THREE.AnimationMixer(group);
  const clips = buildClips(B, s);
  const view = new AnimView(mixer, clips);

  return { group, bones: B, mixer, clips, view, weaponGroup, opts: o };
}

function buildWeapon(wg, type, trim, s) {
  if (type === 'none') return;
  if (type === 'sword' || type === 'saber') {
    const blade = box(0.035 * s, 0.85 * s, 0.012 * s, 0xcfd6e0, 0.5 * s, { emissive: 0x3a4a5a, ei: 0.6 });
    wg.add(blade);
    wg.add(box(0.14 * s, 0.03 * s, 0.03 * s, trim, 0.06 * s));
    const grip = cyl(0.014 * s, 0.014 * s, 0.14 * s, 0x2c2418);
    grip.position.y = -0.02 * s;
    wg.add(grip);
    const pom = sph(0.02 * s, trim, 8, 6, { emissive: trim, ei: 0.5 });
    pom.position.y = -0.09 * s;
    wg.add(pom);
    if (type === 'saber') blade.rotation.z = 0.12;
    wg.rotation.x = Math.PI / 2 * 0.9;
    wg.position.y = -0.05 * s;
  } else if (type === 'spear') {
    wg.add(cyl(0.016 * s, 0.016 * s, 1.6 * s, 0x4a3826));
    const tip = cyl(0.002 * s, 0.03 * s, 0.2 * s, 0xcfd6e0, { emissive: 0x4a5a6a, ei: 0.5 });
    tip.position.y = 0.9 * s;
    wg.add(tip);
    const tassel = sph(0.03 * s, 0xc0392b, 8, 6);
    tassel.position.y = 0.78 * s;
    wg.add(tassel);
    wg.rotation.x = Math.PI / 2 * 0.85;
  } else if (type === 'staff') {
    wg.add(cyl(0.018 * s, 0.022 * s, 1.4 * s, 0x5a4632));
    const orb = sph(0.06 * s, 0x7fd4ff, 12, 10, { emissive: 0x2a7fd4, ei: 1.6, transparent: true, opacity: 0.9 });
    orb.position.y = 0.76 * s;
    wg.add(orb);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085 * s, 0.008 * s, 6, 18), mat(trim, { emissive: trim, ei: 0.8 }));
    ring.position.y = 0.76 * s;
    ring.rotation.x = Math.PI / 2;
    wg.add(ring);
  } else if (type === 'fan') {
    for (let i = -2; i <= 2; i++) {
      const rib = box(0.012 * s, 0.4 * s, 0.008 * s, i % 2 ? 0xe8dcc0 : trim, 0.22 * s);
      rib.position.x = i * 0.045 * s;
      rib.rotation.z = -i * 0.22;
      wg.add(rib);
    }
    wg.add(sph(0.02 * s, trim, 8, 6));
    wg.rotation.x = Math.PI / 2;
  }
}

// ---------- clips ----------
function qTrack(bone, times, eulers) {
  const vals = [];
  for (const e of eulers) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0], e[1], e[2]));
    vals.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(bone.name + '.quaternion', times, vals);
}
function pTrack(bone, times, vecs) {
  const vals = [];
  for (const v of vecs) vals.push(v[0], v[1], v[2]);
  return new THREE.VectorKeyframeTrack(bone.name + '.position', times, vals);
}

const Z = [0, 0, 0];

export function buildClips(B, s) {
  const clips = {};
  const mk = (name, dur, tracks, loop = true) => {
    const c = new THREE.AnimationClip(name, dur, tracks);
    clips[name] = c;
  };

  // idle: thở nhẹ
  {
    const t = [0, 1.6, 3.2];
    mk('idle', 3.2, [
      qTrack(B.chest, t, [Z, [0.03, 0, 0], Z]),
      qTrack(B.head, t, [Z, [-0.04, 0.06, 0], Z]),
      qTrack(B.armUpperL, t, [[0.08, 0, 0.1], [0.12, 0, 0.12], [0.08, 0, 0.1]]),
      qTrack(B.armUpperR, t, [[0.08, 0, -0.1], [0.12, 0, -0.12], [0.08, 0, -0.1]]),
      qTrack(B.armLowerL, t, [[0, 0, 0.25], [0, 0, 0.3], [0, 0, 0.25]]),
      qTrack(B.armLowerR, t, [[0, 0, -0.25], [0, 0, -0.3], [0, 0, -0.25]]),
      pTrack(B.hips, t, [[0, 0.98 * s, 0], [0, 0.965 * s, 0], [0, 0.98 * s, 0]])
    ]);
  }
  // walk
  {
    const d = 0.95, t = [0, d / 2, d];
    const a = 0.55;
    mk('walk', d, [
      qTrack(B.legUpperL, t, [[a, 0, 0], [-a, 0, 0], [a, 0, 0]]),
      qTrack(B.legUpperR, t, [[-a, 0, 0], [a, 0, 0], [-a, 0, 0]]),
      qTrack(B.legLowerL, t, [[0, 0, 0], [-0.5, 0, 0], [0, 0, 0]]),
      qTrack(B.legLowerR, t, [[-0.5, 0, 0], [0, 0, 0], [-0.5, 0, 0]]),
      qTrack(B.armUpperL, t, [[-a * 0.6, 0, 0.1], [a * 0.6, 0, 0.1], [-a * 0.6, 0, 0.1]]),
      qTrack(B.armUpperR, t, [[a * 0.6, 0, -0.1], [-a * 0.6, 0, -0.1], [a * 0.6, 0, -0.1]]),
      qTrack(B.hips, t, [[0, 0.1, 0], [0, -0.1, 0], [0, 0.1, 0]]),
      qTrack(B.chest, t, [[0, -0.08, 0.06], [0, 0.08, 0.06], [0, -0.08, 0.06]]),
      pTrack(B.hips, t, [[0, 0.97 * s, 0], [0, 1.0 * s, 0], [0, 0.97 * s, 0]])
    ]);
  }
  // run
  {
    const d = 0.55, t = [0, d / 2, d];
    const a = 0.95;
    mk('run', d, [
      qTrack(B.legUpperL, t, [[a, 0, 0], [-a * 0.8, 0, 0], [a, 0, 0]]),
      qTrack(B.legUpperR, t, [[-a * 0.8, 0, 0], [a, 0, 0], [-a * 0.8, 0, 0]]),
      qTrack(B.legLowerL, t, [[0.2, 0, 0], [-1.1, 0, 0], [0.2, 0, 0]]),
      qTrack(B.legLowerR, t, [[-1.1, 0, 0], [0.2, 0, 0], [-1.1, 0, 0]]),
      qTrack(B.armUpperL, t, [[-a * 0.9, 0, 0.25], [a * 0.9, 0, 0.25], [-a * 0.9, 0, 0.25]]),
      qTrack(B.armUpperR, t, [[a * 0.9, 0, -0.25], [-a * 0.9, 0, -0.25], [a * 0.9, 0, -0.25]]),
      qTrack(B.armLowerL, t, [[-0.9, 0, 0.2], [-0.9, 0, 0.2], [-0.9, 0, 0.2]]),
      qTrack(B.armLowerR, t, [[-0.9, 0, -0.2], [-0.9, 0, -0.2], [-0.9, 0, -0.2]]),
      qTrack(B.chest, t, [[0.22, -0.12, 0], [0.22, 0.12, 0], [0.22, -0.12, 0]]),
      pTrack(B.hips, t, [[0, 0.94 * s, 0], [0, 1.0 * s, 0], [0, 0.94 * s, 0]])
    ]);
  }
  // jump
  {
    const d = 0.85, t = [0, 0.2, 0.45, 0.7, d];
    mk('jump', d, [
      qTrack(B.legUpperL, t, [Z, [-1.3, 0, 0], [-0.7, 0, 0], [-0.3, 0, 0], Z]),
      qTrack(B.legUpperR, t, [Z, [-1.3, 0, 0], [-0.7, 0, 0], [-0.3, 0, 0], Z]),
      qTrack(B.legLowerL, t, [Z, [1.6, 0, 0], [1.2, 0, 0], [0.5, 0, 0], Z]),
      qTrack(B.legLowerR, t, [Z, [1.6, 0, 0], [1.2, 0, 0], [0.5, 0, 0], Z]),
      qTrack(B.armUpperL, t, [Z, [2.6, 0, 0.5], [2.9, 0, 0.4], [1.2, 0, 0.3], Z]),
      qTrack(B.armUpperR, t, [Z, [2.6, 0, -0.5], [2.9, 0, -0.4], [1.2, 0, -0.3], Z]),
      pTrack(B.hips, t, [[0, 0.92 * s, 0], [0, 0.98 * s, 0], [0, 1.0 * s, 0], [0, 0.96 * s, 0], [0, 0.98 * s, 0]])
    ], false);
  }
  // dodge
  {
    const d = 0.5, t = [0, 0.25, d];
    mk('dodge', d, [
      qTrack(B.hips, t, [Z, [-2.6, 0, 0], Z]),
      qTrack(B.chest, t, [Z, [0.7, 0, 0], Z]),
      qTrack(B.legUpperL, t, [Z, [-1.8, 0, 0], Z]),
      qTrack(B.legUpperR, t, [Z, [-1.8, 0, 0], Z]),
      qTrack(B.legLowerL, t, [Z, [2.0, 0, 0], Z]),
      qTrack(B.legLowerR, t, [Z, [2.0, 0, 0], Z]),
      qTrack(B.armUpperL, t, [Z, [-1.0, 0, 0.6], Z]),
      qTrack(B.armUpperR, t, [Z, [-1.0, 0, -0.6], Z]),
      pTrack(B.hips, t, [[0, 0.98 * s, 0], [0, 0.6 * s, 0], [0, 0.98 * s, 0]])
    ], false);
  }
  // attack combo
  const atk = (name, dur, armR0, armR1, armL0, armL1, tw0, tw1, lean) => {
    const t = [0, dur * 0.35, dur * 0.7, dur];
    mk(name, dur, [
      qTrack(B.armUpperR, t, [Z, armR0, armR1, Z]),
      qTrack(B.armLowerR, t, [Z, [0, 0, -0.6], [0, 0, -0.2], Z]),
      qTrack(B.armUpperL, t, [Z, armL0, armL1, Z]),
      qTrack(B.chest, t, [Z, [0, tw0, 0], [0, tw1, 0], Z]),
      qTrack(B.spine, t, [Z, [lean, 0, 0], [lean * 0.5, 0, 0], Z]),
      qTrack(B.legUpperL, t, [Z, [-0.25, 0, 0], [0.15, 0, 0], Z]),
      qTrack(B.legUpperR, t, [Z, [0.35, 0, 0], [-0.2, 0, 0], Z]),
      qTrack(B.hips, t, [Z, [0, tw0 * 0.5, 0], [0, tw1 * 0.5, 0], Z])
    ], false);
  };
  atk('attack1', 0.5, [-0.5, 0, -0.4], [-1.6, 0, -0.9], [-0.5, 0, 0.4], [-1.2, 0, 0.3], -0.6, 0.5, 0.12);
  atk('attack2', 0.5, [-0.5, 0, -0.4], [-1.4, 0, 0.6], [-0.5, 0, 0.4], [-1.0, 0, 0.9], 0.6, -0.5, 0.12);
  atk('attack3', 0.65, [-0.4, 0, -0.5], [-2.4, 0, -0.2], [-0.4, 0, 0.5], [-2.2, 0, 0.2], -0.3, 0.3, 0.3);
  // skill
  {
    const d = 1.0, t = [0, 0.3, 0.6, d];
    mk('skill', d, [
      qTrack(B.armUpperL, t, [Z, [-1.9, 0, 0.9], [-2.2, 0, 0.5], Z]),
      qTrack(B.armUpperR, t, [Z, [-1.9, 0, -0.9], [-2.2, 0, -0.5], Z]),
      qTrack(B.armLowerL, t, [Z, [-0.5, 0, 0.4], [-0.3, 0, 0.3], Z]),
      qTrack(B.armLowerR, t, [Z, [-0.5, 0, -0.4], [-0.3, 0, -0.3], Z]),
      qTrack(B.chest, t, [Z, [-0.15, 0, 0], [-0.25, 0, 0], Z]),
      qTrack(B.head, t, [Z, [-0.3, 0, 0], [-0.35, 0, 0], Z]),
      qTrack(B.legUpperL, t, [Z, [-0.15, 0, 0], [-0.15, 0, 0], Z]),
      qTrack(B.legUpperR, t, [Z, [-0.15, 0, 0], [-0.15, 0, 0], Z])
    ], false);
  }
  // hit
  {
    const d = 0.45, t = [0, 0.12, d];
    mk('hit', d, [
      qTrack(B.chest, t, [Z, [-0.4, 0, 0.15], Z]),
      qTrack(B.head, t, [Z, [-0.3, 0, -0.2], Z]),
      qTrack(B.armUpperL, t, [Z, [0.5, 0, 0.9], Z]),
      qTrack(B.armUpperR, t, [Z, [0.5, 0, -0.9], Z])
    ], false);
  }
  // victory
  {
    const d = 2.2, t = [0, 0.4, 1.1, 1.7, d];
    mk('victory', d, [
      qTrack(B.armUpperL, t, [Z, [2.9, 0, 0.6], [2.9, 0, 0.5], [0.3, 0, 0.2], Z]),
      qTrack(B.armUpperR, t, [Z, [2.9, 0, -0.6], [2.9, 0, -0.5], [0.3, 0, -0.2], Z]),
      qTrack(B.chest, t, [Z, [-0.2, 0, 0], [0.1, 0, 0], [-0.1, 0, 0], Z]),
      qTrack(B.head, t, [Z, [0.3, 0, 0], [0.25, 0, 0], [0, 0, 0], Z]),
      pTrack(B.hips, t, [[0, 0.98 * s, 0], [0, 1.02 * s, 0], [0, 0.98 * s, 0], [0, 1.0 * s, 0], [0, 0.98 * s, 0]])
    ], false);
  }
  // fly
  {
    const d = 1.8, t = [0, 0.9, d];
    mk('fly', d, [
      qTrack(B.chest, t, [[0.5, 0, 0], [0.42, 0, 0], [0.5, 0, 0]]),
      qTrack(B.legUpperL, t, [[-0.35, 0, 0], [-0.28, 0, 0], [-0.35, 0, 0]]),
      qTrack(B.legUpperR, t, [[-0.35, 0, 0], [-0.28, 0, 0], [-0.35, 0, 0]]),
      qTrack(B.legLowerL, t, [[0.5, 0, 0], [0.4, 0, 0], [0.5, 0, 0]]),
      qTrack(B.legLowerR, t, [[0.5, 0, 0], [0.4, 0, 0], [0.5, 0, 0]]),
      qTrack(B.armUpperL, t, [[-0.7, 0, 0.35], [-0.55, 0, 0.3], [-0.7, 0, 0.35]]),
      qTrack(B.armUpperR, t, [[-0.7, 0, -0.35], [-0.55, 0, -0.3], [-0.7, 0, -0.35]]),
      qTrack(B.armLowerL, t, [[-0.3, 0, 0.15], [-0.2, 0, 0.12], [-0.3, 0, 0.15]]),
      qTrack(B.armLowerR, t, [[-0.3, 0, -0.15], [-0.2, 0, -0.12], [-0.3, 0, -0.15]]),
      pTrack(B.hips, t, [[0, 0.98 * s, 0], [0, 1.0 * s, 0], [0, 0.98 * s, 0]])
    ]);
  }
  // meditate
  {
    const d = 3.4, t = [0, 1.7, d];
    mk('meditate', d, [
      qTrack(B.legUpperL, t, [[-1.5, 0.4, 0.9], [-1.5, 0.4, 0.9], [-1.5, 0.4, 0.9]]),
      qTrack(B.legUpperR, t, [[-1.5, -0.4, -0.9], [-1.5, -0.4, -0.9], [-1.5, -0.4, -0.9]]),
      qTrack(B.legLowerL, t, [[-2.0, 0, 0], [-2.0, 0, 0], [-2.0, 0, 0]]),
      qTrack(B.legLowerR, t, [[-2.0, 0, 0], [-2.0, 0, 0], [-2.0, 0, 0]]),
      qTrack(B.armUpperL, t, [[-0.5, 0, 0.9], [-0.45, 0, 0.9], [-0.5, 0, 0.9]]),
      qTrack(B.armUpperR, t, [[-0.5, 0, -0.9], [-0.45, 0, -0.9], [-0.5, 0, -0.9]]),
      qTrack(B.armLowerL, t, [[-0.9, 0, 0.5], [-0.85, 0, 0.5], [-0.9, 0, 0.5]]),
      qTrack(B.armLowerR, t, [[-0.9, 0, -0.5], [-0.85, 0, -0.5], [-0.9, 0, -0.5]]),
      qTrack(B.chest, t, [[0.05, 0, 0], [-0.02, 0, 0], [0.05, 0, 0]]),
      pTrack(B.hips, t, [[0, 0.55 * s, 0], [0, 0.545 * s, 0], [0, 0.55 * s, 0]])
    ]);
  }
  // die
  {
    const d = 1.1, t = [0, 0.5, d];
    mk('die', d, [
      qTrack(B.chest, t, [Z, [-0.6, 0, 0.3], [-0.9, 0, 0.4]]),
      qTrack(B.hips, t, [Z, [-0.7, 0, 0], [-1.45, 0, 0]]),
      qTrack(B.armUpperL, t, [Z, [0.8, 0, 1.2], [0.4, 0, 1.6]]),
      qTrack(B.armUpperR, t, [Z, [0.8, 0, -1.2], [0.4, 0, -1.6]]),
      qTrack(B.legUpperL, t, [Z, [-0.5, 0, 0], [-0.2, 0, 0]]),
      qTrack(B.legUpperR, t, [Z, [-0.5, 0, 0], [-0.2, 0, 0]]),
      pTrack(B.hips, t, [[0, 0.98 * s, 0], [0, 0.5 * s, 0], [0, 0.18 * s, 0]])
    ], false);
  }
  return clips;
}

// ---------- điều khiển hoạt ảnh ----------
export class AnimView {
  constructor(mixer, clips) {
    this.mixer = mixer;
    this.clips = clips;
    this.current = null;
    this.currentAction = null;
  }

  play(name, fade = 0.22, timeScale = 1) {
    const clip = this.clips[name];
    if (!clip) return;
    if (this.current === name) { if (this.currentAction) this.currentAction.timeScale = timeScale; return; }
    const next = this.mixer.clipAction(clip);
    const once = ['jump', 'dodge', 'attack1', 'attack2', 'attack3', 'skill', 'hit', 'victory', 'die'].includes(name);
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.timeScale = timeScale;
    next.reset();
    next.fadeIn(fade).play();
    if (this.currentAction && this.currentAction !== next) this.currentAction.fadeOut(fade);
    this.current = name;
    this.currentAction = next;
  }

  playing(name) { return this.current === name; }

  update(dt) { this.mixer.update(dt); }
}
