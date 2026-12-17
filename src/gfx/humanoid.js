import * as THREE from 'three';

// ---------- material cache ----------
const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.metal ? 0.32 : 0.88,
      metalness: opts.metal ? 0.78 : 0.04
    });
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

  const headMesh = sph(headR, skin, 16, 14);
  headMesh.position.y = 0.06 * s;
  headMesh.scale.set(0.96, 1.06, 0.98);
  B.head.add(headMesh);
  const hairCap = sph(headR * 1.07, o.hairColor, 16, 12);
  hairCap.position.set(0, 0.08 * s, -0.008 * s);
  hairCap.scale.set(1.0, 0.85, 1.02);
  B.head.add(hairCap);

  // Tai & Ngũ quan hoạt hình tu tiên (mắt có tròng + điểm sáng, lông mày, môi)
  for (const sx of [-1, 1]) {
    const ear = sph(0.024 * s, skin, 8, 6);
    ear.position.set(sx * headR * 0.94, 0.05 * s, 0);
    ear.scale.set(0.45, 0.9, 0.6);
    B.head.add(ear);

    // Tròng trắng + con ngươi + điểm sáng anime/donghua
    const sclera = box(0.044 * s, 0.024 * s, 0.012 * s, 0xf8f8ff, 0);
    sclera.position.set(sx * 0.052 * s, 0.068 * s, headR * 0.88);
    B.head.add(sclera);

    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.016 * s, 8, 8),
      mat(o.eyeColor, o.monster ? { emissive: o.eyeColor, ei: 2 } : { emissive: o.eyeColor, ei: 0.25 })
    );
    iris.position.set(sx * 0.052 * s, 0.068 * s, headR * 0.92);
    iris.scale.z = 0.5;
    B.head.add(iris);

    const glint = sph(0.005 * s, 0xffffff, 6, 6, { emissive: 0xffffff, ei: 1.5 });
    glint.position.set(sx * 0.057 * s, 0.074 * s, headR * 0.96);
    B.head.add(glint);

    const brow = box(0.048 * s, 0.009 * s, 0.01 * s, o.hairColor, 0);
    brow.position.set(sx * 0.054 * s, 0.098 * s, headR * 0.9);
    brow.rotation.z = sx * (female ? 0.08 : -0.14);
    B.head.add(brow);
  }
  const nose = box(0.016 * s, 0.036 * s, 0.018 * s, skin, 0.02 * s);
  nose.position.z = headR * 0.95;
  B.head.add(nose);
  const lips = box(0.034 * s, 0.009 * s, 0.012 * s, female ? 0xd96b78 : 0xc97a6e, 0);
  lips.position.set(0, 0.008 * s, headR * 0.93);
  B.head.add(lips);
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
    // Tóc mái rủ hai bên thái dương chuẩn nhân vật hoạt hình tu tiên
    for (const sx of [-1, 1]) {
      const bang = cyl(0.016 * s, 0.006 * s, 0.22 * s, hc);
      bang.position.set(sx * 0.115 * s, -0.01 * s, headR * 0.56);
      bang.rotation.z = sx * 0.12;
      B.head.add(bang);
    }
    const frontBang = box(0.14 * s, 0.06 * s, 0.03 * s, hc, 0);
    frontBang.position.set(0, 0.14 * s, headR * 0.78);
    frontBang.rotation.x = 0.25;
    B.head.add(frontBang);

    if (o.hair === 'bun') {
      const bun = sph(0.075 * s, hc, 10, 8);
      bun.position.set(0, 0.2 * s, -0.03 * s);
      B.head.add(bun);
      const crown = cyl(0.045 * s, 0.05 * s, 0.04 * s, o.trimColor);
      crown.position.set(0, 0.18 * s, -0.03 * s);
      B.head.add(crown);
      const pin = cyl(0.004 * s, 0.004 * s, 0.2 * s, o.trimColor);
      pin.rotation.z = Math.PI / 2 - 0.35;
      pin.position.set(0.02 * s, 0.21 * s, -0.02 * s);
      B.head.add(pin);
    } else if (o.hair === 'long') {
      const fall = box(0.22 * s, 0.54 * s, 0.06 * s, hc, -0.22 * s);
      fall.position.z = -headR * 0.76;
      B.head.add(fall);
      const tail = box(0.13 * s, 0.38 * s, 0.05 * s, hc, -0.48 * s);
      tail.position.z = -headR * 0.8;
      B.head.add(tail);
      // quan phát small trên đỉnh đầu cho tóc thả (kiểu kiếm khách)
      const guan = cyl(0.042 * s, 0.05 * s, 0.045 * s, o.trimColor);
      guan.position.set(0, 0.245 * s, -0.008 * s);
      B.head.add(guan);
    } else if (o.hair === 'ponytail') {
      const tie = cyl(0.038 * s, 0.042 * s, 0.035 * s, o.trimColor);
      tie.position.set(0, 0.16 * s, -headR * 0.85);
      B.head.add(tie);
      const tail = cyl(0.042 * s, 0.012 * s, 0.52 * s, hc);
      tail.position.set(0, -0.08 * s, -headR * 1.12);
      tail.rotation.x = 0.42;
      B.head.add(tail);
    }
  }

  const neckM = cyl(0.05 * s, 0.055 * s, 0.09 * s, skin);
  neckM.position.y = 0.02 * s;
  B.neck.add(neckM);

  const chestW = shoulderW * 2.1 * s;
  // thân trên: trụ thon oval (không còn hộp khối) + lớp áo trong trắng, cổ áo chéo chữ V
  const torso = cyl(chestW * 0.42, chestW * 0.34, 0.36 * s, o.robeColor);
  torso.position.y = 0.13 * s;
  torso.scale.z = 0.62;
  B.chest.add(torso);
  // lớp áo ngoài lửng (hở giữa) màu nịt — kiểu kiếm tiên áo hai tông như ảnh
  const outer = cyl(chestW * 0.5, chestW * 0.38, 0.4 * s, o.trimColor);
  outer.position.set(0, 0.1 * s, -0.02 * s);
  outer.scale.z = 0.7;
  outer.material = outer.material.clone();
  outer.material.transparent = true;
  outer.material.opacity = 0.42;
  B.chest.add(outer);
  const inner = cyl(chestW * 0.34, chestW * 0.3, 0.3 * s, 0xf2ede0);
  inner.position.set(0, 0.12 * s, 0.03 * s);
  inner.scale.z = 0.5;
  B.chest.add(inner);
  for (const sx of [-1, 1]) {
    // vạt cổ chéo mỏng từ vai hội tụ về giữa ngực (chữ V)
    const lapel = box(chestW * 0.09, 0.26 * s, 0.018 * s, o.trimColor);
    lapel.position.set(sx * chestW * 0.05, 0.11 * s, chestW * 0.27);
    lapel.rotation.z = -sx * 0.35;
    B.chest.add(lapel);
  }

  const belly = cyl(chestW * 0.36, chestW * 0.3, 0.16 * s, o.robeColor);
  belly.position.y = 0.02 * s;
  belly.scale.z = 0.6;
  B.spine.add(belly);
  const belt = box(chestW * 1.02, 0.065 * s, 0.18 * s, o.trimColor, -0.08 * s);
  B.spine.add(belt);
  // Ngọc bội & dải lụa tiên hiệp bay phía sau
  const jade = sph(0.028 * s, 0x2ec4b6, 8, 6, { emissive: 0x1a7a6e, ei: 0.6 });
  jade.position.set(0.09 * s, -0.12 * s, 0.1 * s);
  B.spine.add(jade);
  for (const sx of [-1, 1]) {
    const ribbon = box(0.055 * s, 0.68 * s, 0.014 * s, o.trimColor, -0.34 * s, { transparent: true, opacity: 0.72 });
    ribbon.position.set(sx * 0.14 * s, -0.06 * s, -0.11 * s);
    ribbon.rotation.x = 0.14;
    B.spine.add(ribbon);
  }

  const pelvis = box(hipW * 2.3 * s, 0.14 * s, 0.16 * s, o.pantsColor, -0.02 * s);
  B.hips.add(pelvis);
  const skirt = cyl(hipW * 1.4 * s + 0.06 * s, hipW * 2.2 * s + 0.08 * s, 0.62 * s, o.robeColor);
  skirt.position.y = -0.36 * s;
  B.hips.add(skirt);
  if (female) {
    const skirt2 = cyl(hipW * 2.2 * s + 0.08 * s, hipW * 2.7 * s + 0.14 * s, 0.16 * s, o.trimColor, { transparent: true, opacity: 0.35 });
    skirt2.position.y = -0.74 * s;
    B.hips.add(skirt2);
  }

  for (const side of ['L', 'R']) {
    const up = cyl(0.055 * s, 0.05 * s, 0.26 * s, o.robeColor);
    up.position.y = -0.14 * s;
    B['armUpper' + side].add(up);
    // tay áo rộng bay kiểu cổ trang
    const lo = cyl(0.05 * s, 0.115 * s, 0.3 * s, o.robeColor);
    lo.position.y = -0.14 * s;
    B['armLower' + side].add(lo);
    const cuff = cyl(0.118 * s, 0.122 * s, 0.045 * s, o.trimColor);
    cuff.position.y = -0.28 * s;
    B['armLower' + side].add(cuff);
    const hand = sph(0.048 * s, o.monster ? 0x7a8a5a : skin, 8, 6);
    hand.position.y = -0.06 * s;
    B['hand' + side].add(hand);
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
  view.group = group; // đồng nhất interface với GltfView: view.group + view.play + view.update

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
