import * as THREE from 'three';

// Gộp nhiều geometry (đã nhân màu vertex) thành một — để dùng InstancedMesh 1 draw call.
function mergeGeoms(parts) {
  // parts: [{geom, color, matrix}]
  let total = 0;
  const items = parts.map(p => {
    const g = p.geom.index ? p.geom.toNonIndexed() : p.geom.clone();
    if (p.matrix) g.applyMatrix4(p.matrix);
    total += g.attributes.position.count;
    return { g, color: new THREE.Color(p.color) };
  });
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const col = new Float32Array(total * 3);
  let off = 0;
  for (const { g, color } of items) {
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    pos.set(p, off * 3);
    nor.set(n, off * 3);
    for (let i = 0; i < g.attributes.position.count; i++) {
      col[(off + i) * 3] = color.r;
      col[(off + i) * 3 + 1] = color.g;
      col[(off + i) * 3 + 2] = color.b;
    }
    off += g.attributes.position.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

const M = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(s, s, s)
  );

const vertexMat = () => new THREE.MeshLambertMaterial({ vertexColors: true });

// ---------- cây (mỗi loại 1 geometry gộp) ----------
const treeGeoms = {};
export function treeGeometry(kind) {
  if (treeGeoms[kind]) return treeGeoms[kind];
  let parts = [];
  switch (kind) {
    case 'bamboo':
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2, r = 0.25 + (i % 3) * 0.12;
        const h = 2.6 + (i % 4) * 0.5;
        parts.push({ geom: new THREE.CylinderGeometry(0.05, 0.06, h, 5), color: 0x6fae4e, matrix: M(Math.cos(a) * r, h / 2, Math.sin(a) * r, 0, 0, (i % 2 ? 1 : -1) * 0.06) });
        parts.push({ geom: new THREE.ConeGeometry(0.3, 0.9, 4), color: 0x8cc95e, matrix: M(Math.cos(a) * r + 0.2, h * 0.75, Math.sin(a) * r, 0, 0, 1.2) });
      }
      break;
    case 'pine':
      parts = [
        { geom: new THREE.CylinderGeometry(0.14, 0.22, 1.4, 6), color: 0x5a4632, matrix: M(0, 0.7, 0) },
        { geom: new THREE.ConeGeometry(1.5, 1.7, 7), color: 0x3e6b3a, matrix: M(0, 2.0, 0) },
        { geom: new THREE.ConeGeometry(1.15, 1.5, 7), color: 0x477a40, matrix: M(0, 3.0, 0) },
        { geom: new THREE.ConeGeometry(0.75, 1.2, 7), color: 0x528a48, matrix: M(0, 3.9, 0) }
      ];
      break;
    case 'pineSnow':
      parts = [
        { geom: new THREE.CylinderGeometry(0.14, 0.22, 1.4, 6), color: 0x4a4038, matrix: M(0, 0.7, 0) },
        { geom: new THREE.ConeGeometry(1.5, 1.7, 7), color: 0xd8e4ec, matrix: M(0, 2.0, 0) },
        { geom: new THREE.ConeGeometry(1.15, 1.5, 7), color: 0xe4eef4, matrix: M(0, 3.0, 0) },
        { geom: new THREE.ConeGeometry(0.75, 1.2, 7), color: 0xffffff, matrix: M(0, 3.9, 0) }
      ];
      break;
    case 'dead':
      parts = [
        { geom: new THREE.CylinderGeometry(0.12, 0.28, 2.6, 5), color: 0x3a3230, matrix: M(0, 1.3, 0) },
        { geom: new THREE.CylinderGeometry(0.05, 0.1, 1.3, 4), color: 0x3a3230, matrix: M(0.3, 2.4, 0, 0, 0, -0.7) },
        { geom: new THREE.CylinderGeometry(0.04, 0.09, 1.1, 4), color: 0x342c2a, matrix: M(-0.28, 2.0, 0.1, 0, 0, 0.8) }
      ];
      break;
    case 'crystalTree':
      parts = [
        { geom: new THREE.CylinderGeometry(0.1, 0.2, 1.8, 5), color: 0x4a4e5e, matrix: M(0, 0.9, 0) },
        { geom: new THREE.IcosahedronGeometry(0.55, 0), color: 0x9fd8ff, matrix: M(0, 2.3, 0) },
        { geom: new THREE.IcosahedronGeometry(0.3, 0), color: 0xbfe8ff, matrix: M(0.35, 1.7, 0.1) },
        { geom: new THREE.IcosahedronGeometry(0.25, 0), color: 0x8ecdf8, matrix: M(-0.3, 1.9, -0.1) }
      ];
      break;
    case 'willow': {
      // liễu: thân cong + nhiều dải lá rủ
      parts.push({ geom: new THREE.CylinderGeometry(0.12, 0.24, 2.4, 6), color: 0x5a4a34, matrix: M(0, 1.2, 0) });
      parts.push({ geom: new THREE.SphereGeometry(1.5, 8, 6), color: 0x6fae4e, matrix: M(0, 2.9, 0) });
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2;
        const rr = 0.9 + (i % 3) * 0.25;
        const h = 1.5 + (i % 4) * 0.35;
        parts.push({ geom: new THREE.ConeGeometry(0.22, h, 4), color: i % 2 ? 0x7cc45a : 0x8ed468, matrix: M(Math.cos(a) * rr, 2.8 - h / 2, Math.sin(a) * rr) });
      }
      break;
    }
    case 'peach': {
      // cây đào hoa: tán hồng, hợp cảnh tiên hiệp
      parts.push({ geom: new THREE.CylinderGeometry(0.1, 0.2, 1.7, 6), color: 0x4a3a2c, matrix: M(0, 0.85, 0) });
      parts.push({ geom: new THREE.SphereGeometry(1.1, 7, 5), color: 0xffb0c8, matrix: M(0, 2.1, 0) });
      parts.push({ geom: new THREE.SphereGeometry(0.7, 6, 5), color: 0xffc8da, matrix: M(0.6, 1.7, 0.3) });
      parts.push({ geom: new THREE.SphereGeometry(0.55, 6, 5), color: 0xff9ab8, matrix: M(-0.55, 1.85, -0.3) });
      break;
    }
    case 'coral':
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const h = 1.2 + (i % 3) * 0.5;
        parts.push({ geom: new THREE.CylinderGeometry(0.06, 0.13, h, 5), color: i % 2 ? 0xe88aa0 : 0xe8a86a, matrix: M(Math.cos(a) * 0.25, h / 2, Math.sin(a) * 0.25, (i % 2 ? 1 : -1) * 0.25, 0, (i % 2 ? -1 : 1) * 0.2) });
        parts.push({ geom: new THREE.SphereGeometry(0.13, 6, 5), color: 0xf0b8c8, matrix: M(Math.cos(a) * 0.38, h, Math.sin(a) * 0.38) });
      }
      break;
  }
  treeGeoms[kind] = mergeGeoms(parts);
  return treeGeoms[kind];
}

// ---------- cỏ / hoa / lau sậy (geometry instanced) ----------
export function grassBlade() {
  if (treeGeoms._grass) return treeGeoms._grass;
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, r = (i % 2 ? 0.1 : 0.05);
    const h = 0.4 + (i % 3) * 0.18;
    parts.push({ geom: new THREE.ConeGeometry(0.035, h, 3), color: i % 2 ? 0x6fae4e : 0x7cc45a, matrix: M(Math.cos(a) * r, h / 2, Math.sin(a) * r, (i % 2 ? 1 : -1) * 0.15, 0, (i % 3 - 1) * 0.1) });
  }
  treeGeoms._grass = mergeGeoms(parts);
  return treeGeoms._grass;
}

export function flowerPatch() {
  if (treeGeoms._flower) return treeGeoms._flower;
  const parts = [];
  const petals = [0xffb0c8, 0xffe08a, 0xc8a8ff, 0xffffff];
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2, r = 0.22 + (i % 2) * 0.16;
    const c = petals[i % petals.length];
    parts.push({ geom: new THREE.CylinderGeometry(0.015, 0.02, 0.32, 4), color: 0x4a7a3a, matrix: M(Math.cos(a) * r, 0.16, Math.sin(a) * r) });
    parts.push({ geom: new THREE.SphereGeometry(0.075, 6, 4), color: c, matrix: M(Math.cos(a) * r, 0.36, Math.sin(a) * r) });
  }
  treeGeoms._flower = mergeGeoms(parts);
  return treeGeoms._flower;
}

export function reedClump() {
  if (treeGeoms._reed) return treeGeoms._reed;
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, r = 0.12 + (i % 3) * 0.1;
    const h = 1.2 + (i % 4) * 0.5;
    parts.push({ geom: new THREE.CylinderGeometry(0.02, 0.03, h, 4), color: 0x8a9a5a, matrix: M(Math.cos(a) * r, h / 2, Math.sin(a) * r, 0, 0, (i % 2 ? 1 : -1) * 0.08) });
    parts.push({ geom: new THREE.CylinderGeometry(0.05, 0.05, 0.22, 5), color: 0xc8b880, matrix: M(Math.cos(a) * r, h, Math.sin(a) * r) });
  }
  treeGeoms._reed = mergeGeoms(parts);
  return treeGeoms._reed;
}

export function rockGeometry() {
  if (treeGeoms._rock) return treeGeoms._rock;
  const g = new THREE.IcosahedronGeometry(1, 0);
  g.scale(1, 0.7, 0.85);
  treeGeoms._rock = mergeGeoms([{ geom: g, color: 0x8a8a86 }]);
  return treeGeoms._rock;
}

// viên đá lát đường — hai tấm chồng lệch tạo cảm giác đá rời
export function pathStone() {
  if (treeGeoms._pstone) return treeGeoms._pstone;
  const parts = [
    { geom: new THREE.BoxGeometry(1.25, 0.1, 0.9), color: 0x9a948a, matrix: M(0, 0.05, 0, 0, 0.2, 0) },
    { geom: new THREE.BoxGeometry(0.9, 0.1, 0.7), color: 0x8a857c, matrix: M(0.2, 0.06, 0.15, 0, -0.4, 0) }
  ];
  treeGeoms._pstone = mergeGeoms(parts);
  return treeGeoms._pstone;
}

// cụm nấm linh quang — nắp phát sáng nhờ material emissive khi đặt
export function glowShroom() {
  if (treeGeoms._shroom) return treeGeoms._shroom;
  const parts = [];
  const spots = [[0, 0, 1], [0.32, 0.12, 0.7], [-0.26, 0.2, 0.55]];
  for (const [x, z, s] of spots) {
    const h = 0.32 * s;
    parts.push({ geom: new THREE.CylinderGeometry(0.05 * s, 0.07 * s, h, 5), color: 0xd8d2bc, matrix: M(x, h / 2, z) });
    parts.push({ geom: new THREE.SphereGeometry(0.16 * s, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2), color: 0x8fe8a8, matrix: M(x, h, z) });
  }
  treeGeoms._shroom = mergeGeoms(parts);
  return treeGeoms._shroom;
}

// vũng sen: lá sen + nụ hồng
export function lotusPatch() {
  if (treeGeoms._lotus) return treeGeoms._lotus;
  const parts = [
    { geom: new THREE.CylinderGeometry(0.42, 0.5, 0.05, 9), color: 0x4a8a5a, matrix: M(0, 0, 0) },
    { geom: new THREE.CylinderGeometry(0.3, 0.38, 0.05, 9), color: 0x559a62, matrix: M(0.55, 0.01, 0.3) },
    { geom: new THREE.SphereGeometry(0.13, 7, 6), color: 0xffb0c8, matrix: M(0.1, 0.12, -0.05) }
  ];
  treeGeoms._lotus = mergeGeoms(parts);
  return treeGeoms._lotus;
}

// ---------- công trình ----------
const solidMat = c => new THREE.MeshLambertMaterial({ color: c });

export function pagoda(levels, wallColor, roofColor, trimColor, scale = 1) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4 * scale, 3.8 * scale, 0.7, 8), solidMat(0x9a9a94));
  base.position.y = 0.35 * scale;
  base.receiveShadow = base.castShadow = true;
  g.add(base);
  let y = 0.7 * scale;
  for (let i = 0; i < levels; i++) {
    const w = (2.6 - i * 0.32) * scale;
    const h = 1.5 * scale;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w * 1.4, h, w * 1.4), solidMat(wallColor));
    wall.position.y = y + h / 2;
    wall.castShadow = true;
    g.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 1.5, 0.9 * scale, 4), solidMat(roofColor));
    roof.position.y = y + h + 0.42 * scale;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w * 1.62, 0.09 * scale, w * 1.62), solidMat(trimColor));
    trim.position.y = y + h + 0.05 * scale;
    g.add(trim);
    y += h + 0.75 * scale;
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 8, 6), solidMat(trimColor));
  finial.position.y = y + 0.2 * scale;
  g.add(finial);
  return g;
}

export function gate(scale = 1, color = 0x8a2f22, trim = 0xd8b04a) {
  const g = new THREE.Group();
  const mat = solidMat(color), tmat = solidMat(trim);
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.34 * scale, 5.2 * scale, 8), mat);
    p.position.set(sx * 2.6 * scale, 2.6 * scale, 0);
    p.castShadow = true;
    g.add(p);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(7.2 * scale, 0.5 * scale, 0.7 * scale), tmat);
  beam.position.y = 4.6 * scale;
  beam.castShadow = true;
  g.add(beam);
  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(6.2 * scale, 0.4 * scale, 0.5 * scale), mat);
  beam2.position.y = 3.7 * scale;
  g.add(beam2);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6 * scale, 1.0 * scale, 4), solidMat(0x3a4a5a));
  roof.position.y = 5.5 * scale;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  return g;
}

export function house(w = 3, d = 3, h = 2.2, wall = 0xc9b490, roof = 0x4a4a52) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), solidMat(wall));
  body.position.y = h / 2;
  body.castShadow = true;
  g.add(body);
  const roofM = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.95, 1.2, 4), solidMat(roof));
  roofM.position.y = h + 0.6;
  roofM.rotation.y = Math.PI / 4;
  roofM.castShadow = true;
  g.add(roofM);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), solidMat(0x3a2e22));
  door.position.set(0, 0.7, d / 2 + 0.03);
  g.add(door);
  return g;
}

export function cultivationTable(color = 0x7fb4a0) {
  const g = new THREE.Group();
  const wood = solidMat(0x493525), stone = solidMat(0x77786f);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 1.25), stone);
  top.position.y = 0.95; top.castShadow = top.receiveShadow = true; g.add(top);
  for (const x of [-0.95, 0.95]) for (const z of [-0.42, 0.42]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), wood);
    leg.position.set(x, 0.45, z); leg.castShadow = true; g.add(leg);
  }
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.25 }));
  orb.position.set(0, 1.26, 0); g.add(orb);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 24), new THREE.MeshBasicMaterial({ color }));
  ring.position.set(0, 1.26, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
  for (const x of [-0.58, 0.58]) {
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.16, 12), solidMat(x < 0 ? 0x547d73 : 0x8b6446));
    cushion.position.set(x, 0.08, 1.05); cushion.castShadow = true; g.add(cushion);
  }
  return g;
}

export function swordRack() {
  const g = new THREE.Group();
  const wood = solidMat(0x503722), steel = new THREE.MeshStandardMaterial({ color: 0xc7d7d8, metalness: 0.78, roughness: 0.25 });
  for (const x of [-0.9, 0.9]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.16), wood);
    post.position.set(x, 0.78, 0); post.castShadow = true; g.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.4), wood);
    foot.position.set(x, 0.08, 0); g.add(foot);
  }
  for (const y of [0.45, 1.35]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.13, 0.2), wood);
    rail.position.set(0, y, 0); rail.castShadow = true; g.add(rail);
  }
  for (let i = -1; i <= 1; i++) {
    const sword = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.035), steel);
    blade.position.y = 0.57; sword.add(blade);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.32, 6), solidMat(0x34251c));
    grip.position.y = -0.12; sword.add(grip);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.1), solidMat(0xc99c45));
    guard.position.y = -0.28; sword.add(guard);
    sword.position.set(i * 0.55, 0.7, 0.08); sword.rotation.z = (i - 1) * 0.06; g.add(sword);
  }
  return g;
}

export function herbDryingRack(color = 0x7fa768) {
  const g = new THREE.Group(), wood = solidMat(0x61442b);
  for (const x of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.8, 6), wood);
    post.position.set(x, 0.9, 0); post.castShadow = true; g.add(post);
  }
  for (const y of [0.58, 1.18, 1.72]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.1, 6), wood);
    rail.rotation.z = Math.PI / 2; rail.position.set(0, y, 0); g.add(rail);
    for (let i = -3; i <= 3; i++) {
      const bundle = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 5), solidMat(color));
      bundle.position.set(i * 0.25, y - 0.24, 0.08); bundle.rotation.z = Math.PI; g.add(bundle);
    }
  }
  return g;
}

export function pillFurnace(color = 0xd86a35) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 1.25, 10), solidMat(0x514840));
  body.position.y = 0.65; body.castShadow = true; g.add(body);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.08, 6, 12), solidMat(0xc29a53));
  band.position.y = 0.82; band.rotation.x = Math.PI / 2; g.add(band);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.55, 10), solidMat(0x3b3430));
  cap.position.y = 1.55; g.add(cap);
  const opening = new THREE.Mesh(new THREE.CircleGeometry(0.26, 12), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  opening.position.set(0, 0.42, 0.73); g.add(opening);
  const light = new THREE.PointLight(color, 3.5, 7);
  light.position.set(0, 0.8, 1.1); g.add(light);
  return g;
}

export function skiff() {
  const g = new THREE.Group(), hullMat = solidMat(0x59402d), plankMat = solidMat(0x806044);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, -2.5); hullShape.lineTo(0.65, -1.7); hullShape.lineTo(0.82, 1.45);
  hullShape.lineTo(0.55, 2.15); hullShape.lineTo(0, 2.55); hullShape.lineTo(-0.55, 2.15);
  hullShape.lineTo(-0.82, 1.45); hullShape.lineTo(-0.65, -1.7); hullShape.closePath();
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 0.28, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.08, bevelThickness: 0.08 }), hullMat);
  hull.rotation.x = -Math.PI / 2; hull.position.y = 0.28; hull.castShadow = true; g.add(hull);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.25), plankMat);
  seat.position.set(0, 0.57, 0.4); g.add(seat);
  for (const x of [-0.82, 0.82]) {
    const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.1, 6), plankMat);
    oar.rotation.z = Math.PI / 2; oar.rotation.y = x < 0 ? -0.45 : 0.45;
    oar.position.set(x * 0.7, 0.54, -0.2); g.add(oar);
  }
  return g;
}

export function statue(scale = 1) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * scale, 1.3 * scale, 0.9 * scale, 8), solidMat(0x8a8a86));
  ped.position.y = 0.45 * scale;
  ped.castShadow = true;
  g.add(ped);
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.7 * scale, 2.4 * scale, 8), solidMat(0xc8c2b4));
  body.position.y = 0.9 * scale + 1.2 * scale;
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34 * scale, 8, 6), solidMat(0xc8c2b4));
  head.position.y = 0.9 * scale + 2.7 * scale;
  g.add(head);
  return g;
}

export function monument(height = 7) {
  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.8, height, 0.16), new THREE.MeshPhongMaterial({ color: 0xb8c4d4, shininess: 100, emissive: 0x223448 }));
  blade.position.y = height / 2 + 0.6;
  blade.castShadow = true;
  g.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.4), solidMat(0xd8b04a));
  guard.position.y = 0.9;
  g.add(guard);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 8), solidMat(0x2c2418));
  grip.position.y = 0;
  g.add(grip);
  return g;
}

export function spike(height = 8, color = 0x241a2e) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(1.0, height, 5), solidMat(color));
  m.position.y = height / 2 - 1;
  m.castShadow = true;
  return m;
}

export function crystalCluster(color, glow = true) {
  const g = new THREE.Group();
  const m = new THREE.MeshPhongMaterial({ color, emissive: glow ? new THREE.Color(color).multiplyScalar(0.5) : 0x000000, shininess: 90, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const h = 1 + (i % 3) * 0.8;
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + (i % 2) * 0.2, 0), m);
    c.position.set(Math.cos(a) * 0.6, h * 0.4, Math.sin(a) * 0.6);
    c.rotation.set(i, a, i * 0.5);
    c.scale.y = 2;
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

export function lanternPost(color = 0xff9a3c) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 6), solidMat(0x4a3826));
  pole.position.y = 1.6;
  pole.castShadow = true;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.08), solidMat(0x4a3826));
  arm.position.set(0.4, 3.1, 0);
  g.add(arm);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.42),
    new THREE.MeshLambertMaterial({ color: 0xffb060, emissive: new THREE.Color(color), emissiveIntensity: 1.4 }));
  lamp.position.set(0.8, 2.75, 0);
  g.add(lamp);
  const light = new THREE.PointLight(color, 6, 12);
  light.position.copy(lamp.position);
  g.add(light);
  return g;
}

export function brazier(color = 0xff6a2c) {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.3, 0.5, 8), solidMat(0x3a3234));
  bowl.position.y = 0.85;
  bowl.castShadow = true;
  g.add(bowl);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.7, 6), solidMat(0x3a3234));
  leg.position.y = 0.35;
  g.add(leg);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 6),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  fire.position.y = 1.6;
  g.add(fire);
  const light = new THREE.PointLight(color, 10, 16);
  light.position.y = 1.8;
  g.add(light);
  g.userData.fire = fire;
  return g;
}

export function herbMesh(color = 0x7fe0a0) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.4, 5), solidMat(0x4a7a3a));
  stem.position.y = 0.2;
  g.add(stem);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6),
    new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 1.6, transparent: true, opacity: 0.95 }));
  glow.position.y = 0.5;
  g.add(glow);
  g.userData.glow = glow;
  return g;
}

export function oreMesh(color = 0x8898a8) {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), solidMat(0x6a6a66));
  rock.position.y = 0.3;
  rock.castShadow = true;
  g.add(rock);
  for (let i = 0; i < 3; i++) {
    const chunk = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0),
      new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.9 }));
    chunk.position.set((i - 1) * 0.3, 0.45 + (i % 2) * 0.2, (i % 2 ? 0.2 : -0.2));
    g.add(chunk);
  }
  return g;
}

export function portalMesh(color = 0x88aaff) {
  const g = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.22, 10, 40),
    new THREE.MeshPhongMaterial({ color: 0x4a4458, shininess: 60 }));
  torus.position.y = 2.7;
  torus.castShadow = true;
  g.add(torus);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.15, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  disc.position.y = 2.7;
  g.add(disc);
  g.userData.disc = disc;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 0.4, 8), solidMat(0x5a5464));
  base.position.y = 0.2;
  base.receiveShadow = true;
  g.add(base);
  return g;
}

export function chest() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.7), solidMat(0x5a4632));
  body.position.y = 0.3;
  body.castShadow = true;
  g.add(body);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.25, 0.74), solidMat(0x6a5642));
  lid.position.y = 0.72;
  g.add(lid);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.06), solidMat(0xd8b04a));
  lock.position.set(0, 0.55, 0.38);
  g.add(lock);
  return g;
}

export function cloudPuff() {
  if (treeGeoms._puff) return treeGeoms._puff;
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const s = 1 + (i % 3) * 0.7;
    parts.push({ geom: new THREE.SphereGeometry(s, 7, 5), color: 0xf4f6f8, matrix: M((i - 2) * 1.6 * s * 0.6, (i % 2) * 0.4, (i % 2 ? 0.8 : -0.8)) });
  }
  const g = mergeGeoms(parts);
  g.scale(1.6, 0.45, 1.0);
  treeGeoms._puff = g;
  return g;
}

// RNG có seed (mulberry32)
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
