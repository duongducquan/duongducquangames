import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { house, makeRng } from './props.js';

// 5 model KayKit (CC0) — quy chuẩn chiều cao theo loại
const KINDS = {
  home_a: { h: 4.6 },
  home_b: { h: 5.4 },
  tavern: { h: 6.4 },
  market: { h: 5.2 },
  tower_a: { h: 11 },
  well: { h: 2.6 },
  grain: { h: 1.7 },
  bridge_a: { h: 2.2 },
  bridge_b: { h: 2.2 },
  fence_wood: { h: 1.2 },
  fence_wood_gate: { h: 1.4 },
  fence_stone: { h: 1.2 },
  stage_a: { h: 3 },
  scaffolding: { h: 4 },
  ruined: { h: 3.4 },
  wall_straight: { h: 3.6 }
};

// đồ phố: chiều cao đích theo loại (x user scale)
const PROPS = {
  barrel: 1.1, sack: 0.8, crate_A_big: 1.2, crate_A_small: 0.7, pallet: 0.5,
  resource_lumber: 1.2, resource_stone: 1.3, wheelbarrow: 1.2, tent: 3.2, weaponrack: 2.2,
  ladder: 2.6, flag_blue: 3, flag_red: 3, bucket_water: 0.5, bucket_empty: 0.5,
  bucket_arrows: 0.6, crate_b_big: 1.1, crate_b_small: 0.7, crate_long: 0.8, crate_open: 0.8, target: 1.8
};

const ISLAND_VARIANTS = ['mountain_A_grass_trees', 'mountain_B_grass_trees', 'mountain_C_grass_trees'];
const NATURE_TREES = { trees_A_medium: 170, trees_B_medium: 120, tree_single_A: 45, tree_single_B: 40, trees_A_large: 22, trees_B_large: 18, tree_cut_a: 20, tree_cut_b: 16 };
const NATURE_ROCKS = { rock_single_A: 26, rock_single_B: 22, rock_single_C: 18, rock_d: 14, rock_e: 12 };
const NATURE_WATER = { waterlily_A: 20, waterplant_A: 18, waterlily_b: 14, waterplant_b: 12, waterplant_c: 10 };

// gộp toàn bộ mesh của 1 glb thành 1 geometry (gốc đáy) + 1 material
function prepGlb(glb) {
  if (!glb) return null;
  const parts = [];
  const box = new THREE.Box3();
  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    const g2 = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g2.attributes)) {
      if (!['position', 'normal', 'uv'].includes(k)) g2.deleteAttribute(k);
    }
    parts.push(g2);
    box.expandByObject(o);
  });
  const merged = parts.length === 1 ? parts[0] : mergeGeometries(parts, false);
  if (!merged) return null;
  const size = new THREE.Vector3();
  box.getSize(size);
  merged.userData.baseY = box.min.y;
  merged.userData.size = size;
  let mat = null;
  glb.scene.traverse(o => { if (!mat && o.isMesh) mat = o.material; });
  return { geo: merged, mat: mat ? mat.clone() : new THREE.MeshLambertMaterial({ color: 0xb8a488 }) };
}

// Dự các slot t:'houseGlb' trong def.structures thành InstancedMesh (1 draw/kind/đảo).
// Model thiếu -> fallback hộp thủ tục. Gọi async sau khi nạp GLB.
export async function buildCityGlb(world, glbs) {
  // chuẩn bị geometry đã gộp cho mọi loại dùng chung
  const prepped = {};
  for (const key of [...Object.keys(KINDS), ...Object.keys(PROPS), ...ISLAND_VARIANTS, 'cloud_big', 'cloud_small', ...Object.keys(NATURE_TREES), ...Object.keys(NATURE_ROCKS), ...Object.keys(NATURE_WATER)]) {
    prepped[key] = prepGlb(glbs[key]);
  }
  buildHouses(world, prepped);
  buildProps(world, prepped);
  buildIslands(world, prepped);
  buildNature(world, prepped);
}

function instancedMesh(prep, count) {
  const inst = new THREE.InstancedMesh(prep.geo, prep.mat, count);
  inst.castShadow = true;
  inst.frustumCulled = false; // bounds lệch khi đảo xa gốc toạ độ
  return inst;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _sc = new THREE.Vector3(), _p = new THREE.Vector3();
// đặt instance: đáy model chạm y0, scale theo chiều cao đích
function placeAt(inst, i, prep, x, y0, z, ry, targetH, rx) {
  const size = prep.geo.userData.size;
  const scale = targetH / Math.max(0.1, size.y);
  _p.set(x, y0 - prep.geo.userData.baseY * scale, z);
  _e.set(rx || 0, ry || 0, 0);
  _q.setFromEuler(_e);
  _sc.setScalar(scale);
  _m.compose(_p, _q, _sc);
  inst.setMatrixAt(i, _m);
}

// đếm trước tổng instance pallet cần cho sàn gác + bậc thang của mọi nhà enterable
function loftPlan(prep, s) {
  const size = prep.geo.userData.size;
  const scale = KINDS[s.a.kind].h / Math.max(0.1, size.y);
  const w = size.x * scale, d = size.z * scale;
  const cols = Math.max(1, Math.floor(w - 0.7)), rows = Math.max(1, Math.floor(d - 0.7));
  return { w, d, cols, rows, pallets: cols * rows + 6 };
}

function buildHouses(world, prepped) {
  for (const island of world.islands.values()) {
    const def = island.def;
    const slots = (def.structures || []).filter(s => s.t === 'houseGlb');
    if (!slots.length) continue;
    const byKind = {};
    for (const s of slots) (byKind[s.a?.kind || 'home_a'] ||= []).push(s);
    const fallback = [];
    const palletPlan = []; // {x,y,z,ry,th} mọi pallet nội thất của đảo
    for (const [kind, list] of Object.entries(byKind)) {
      const prep = prepped[kind];
      if (!prep) { fallback.push(...list); continue; }
      const inst = instancedMesh(prep, list.length);
      list.forEach((s, i) => {
        placeAt(inst, i, prep, s.x, island.heightAt(s.x, s.z) - 0.15, s.z, s.ry || 0, KINDS[kind].h);
        if (kind !== 'well' && kind !== 'grain') registerInterior(world, island, s, prep, prepped, palletPlan);
      });
      island.group.add(inst);
    }
    // sàn gác + bậc thang nội thất: 1 InstancedMesh pallet cho cả đảo
    if (palletPlan.length && prepped.pallet) {
      const inst = instancedMesh(prepped.pallet, palletPlan.length);
      palletPlan.forEach((p, i) => placeAt(inst, i, prepped.pallet, p.x, p.y, p.z, p.ry, p.th));
      island.group.add(inst);
    }
    // model thiếu -> hộp thủ tục như cũ
    for (const s of fallback) {
      const mesh = house(s.a?.w || 4, 3, 2.2, 0xc9b490, 0x4a4a52);
      mesh.position.set(s.x, island.heightAt(s.x, s.z) - 0.15, s.z);
      if (s.ry !== undefined) mesh.rotation.y = s.ry;
      else mesh.lookAt(0, mesh.position.y, 0);
      island.group.add(mesh);
    }
  }
}

// nhà đi vào được: tường AABB (chừa cửa trước + sau), sàn bước được,
// gác lửng (pallet) + bậc thang pallet dọc tường trái
function registerInterior(world, island, s, prep, prepped, palletPlan) {
  const def = island.def;
  const size = prep.geo.userData.size;
  const scale = KINDS[s.a.kind].h / Math.max(0.1, size.y);
  const w = size.x * scale, d = size.z * scale;
  const cx = def.center.x + s.x, cz = def.center.z + s.z, cy = def.center.y;
  const gy = cy + island.heightAt(s.x, s.z) - 0.09; // mặt sàn nội thất
  const ry = s.ry || 0, c = Math.cos(ry), sn = Math.sin(ry);
  const W = (lx, lz) => ({ x: cx + lx * c + lz * sn, z: cz - lx * sn + lz * c });
  const wall = (lx1, lz1, lx2, lz2) => {
    const a2 = W(lx1, lz1), b2 = W(lx2, lz2), t2 = 0.32;
    world.walls.push({
      x1: Math.min(a2.x, b2.x) - t2, x2: Math.max(a2.x, b2.x) + t2,
      z1: Math.min(a2.z, b2.z) - t2, z2: Math.max(a2.z, b2.z) + t2,
      y1: gy - 0.3, y2: gy + KINDS[s.a.kind].h * 0.72
    });
  };
  const dw = 0.8; // nửa bề ngang cửa
  wall(-w / 2, d / 2, -dw, d / 2); wall(dw, d / 2, w / 2, d / 2); // trước (cửa)
  wall(-w / 2, -d / 2, -dw, -d / 2); wall(dw, -d / 2, w / 2, -d / 2); // sau (cửa)
  wall(-w / 2, -d / 2, -w / 2, d / 2); // trái
  wall(w / 2, -d / 2, w / 2, d / 2); // phải
  // sàn bước được
  const p1 = W(-w / 2 + 0.25, -d / 2 + 0.25), p2 = W(w / 2 - 0.25, d / 2 - 0.25);
  world.platforms.push({
    x1: Math.min(p1.x, p2.x), x2: Math.max(p1.x, p2.x),
    z1: Math.min(p1.z, p2.z), z2: Math.max(p1.z, p2.z), y: gy + 0.08
  });
  if (KINDS[s.a.kind].h < 4.5) return; // well/grain/bridge: không gác lửng
  // bậc thang pallet dọc tường trái (đi bộ lên được, mỗi bậc ~0.4)
  const steps = 6;
  for (let k = 0; k < steps; k++) {
    const st = W(-w / 2 + 0.5, -d / 2 + 0.55 + k * 0.5);
    const sy = gy + 0.12 + k * 0.4;
    palletPlan.push({ x: st.x, y: sy, z: st.z, ry, th: 0.4 });
    world.platforms.push({ x1: st.x - 0.45, z1: st.z - 0.45, x2: st.x + 0.45, z2: st.z + 0.45, y: sy + 0.28 });
  }
  // gác lửng: lưới pallet phủ sàn 2
  const loftY = gy + 2.42;
  const { cols, rows } = loftPlan(prep, s);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lt = W(-w / 2 + 0.75 + i, -d / 2 + 0.75 + j);
    palletPlan.push({ x: lt.x, y: loftY, z: lt.z, ry, th: 0.35 });
  }
  const q1 = W(-w / 2 + 0.3, -d / 2 + 0.3), q2 = W(w / 2 - 0.3, d / 2 - 0.3);
  world.platforms.push({
    x1: Math.min(q1.x, q2.x), x2: Math.max(q1.x, q2.x),
    z1: Math.min(q1.z, q2.z), z2: Math.max(q1.z, q2.z), y: loftY + 0.24
  });
}

// đồ phố (thùng, bao, lều chợ...) từ slot t:'glbProp'
function buildProps(world, prepped) {
  for (const island of world.islands.values()) {
    const slots = (island.def.structures || []).filter(s => s.t === 'glbProp');
    if (!slots.length) continue;
    const byKind = {};
    for (const s of slots) (byKind[s.a?.kind] ||= []).push(s);
    for (const [kind, list] of Object.entries(byKind)) {
      const prep = prepped[kind];
      if (!prep) continue;
      const inst = instancedMesh(prep, list.length);
      list.forEach((s, i) => placeAt(inst, i, prep, s.x,
        island.heightAt(s.x, s.z) + (s.a?.y != null ? s.a.y : -0.12), s.z, s.ry || 0,
        (PROPS[kind] || 1) * (s.a?.s || 1), s.a?.rx));
      island.group.add(inst);
    }
  }
}

// đảo bay: thay mesh thủ tục bằng núi GLB + mây (thủ tục là fallback khi model thiếu)
function buildIslands(world, prepped) {
  const mounts = ISLAND_VARIANTS.map(k => prepped[k]).filter(Boolean);
  const cloudBig = prepped.cloud_big, cloudSmall = prepped.cloud_small;
  if (!mounts.length) return;
  let vi = 0;
  // đảo lớn: bỏ rock/cap/pine thủ tục, gắn núi GLB + mây vào cùng group (nhấp nhô cùng)
  for (const it of world.islets) {
    if (!it.g || !it.s) continue;
    for (const nm of ['isoRock', 'isoCap', 'isoPine']) {
      const c = it.g.children.find(o => o.name === nm);
      if (c) { it.g.remove(c); }
    }
    const prep = mounts[vi++ % mounts.length];
    const scale = (it.s * 2.1) / Math.max(0.1, prep.geo.userData.size.y);
    const mesh = new THREE.Mesh(prep.geo, prep.mat);
    mesh.castShadow = true;
    mesh.scale.setScalar(scale);
    mesh.position.y = -prep.geo.userData.baseY * scale + it.s * 0.45;
    mesh.rotation.y = vi * 1.7;
    it.g.add(mesh);
    // mây lượn dưới đáy đảo
    if (cloudBig) {
      const rng = makeRng((it.s * 1000) | 0);
      const cn = 3 + (rng() * 2 | 0);
      for (let k = 0; k < cn; k++) {
        const cm = new THREE.Mesh(cloudBig.geo, cloudBig.mat);
        const cs = it.s * (0.5 + rng() * 0.6) / Math.max(0.1, cloudBig.geo.userData.size.x);
        cm.scale.setScalar(cs);
        const a = rng() * Math.PI * 2, r = it.s * (0.6 + rng() * 1.2);
        cm.position.set(Math.cos(a) * r, -it.s * (1.1 + rng() * 1.6), Math.sin(a) * r);
        cm.rotation.y = rng() * Math.PI * 2;
        it.g.add(cm);
      }
    }
  }
  // đảo nhỏ: thay instanced thủ tục bằng núi GLB instanced + mây dưới đáy
  for (const island of world.islands.values()) {
    const slots = world.isletSlots?.[island.def.key];
    if (!slots?.length) continue;
    for (const c of island.group.children) {
      if (typeof c.name === 'string' && c.name.startsWith('isoSmall')) c.visible = false;
    }
    const byV = [[], [], []];
    slots.forEach((s, i) => byV[i % byV.length].push({ ...s }));
    byV.forEach((list, v) => {
      const prep = mounts[v % mounts.length];
      if (!prep || !list.length) return;
      const inst = instancedMesh(prep, list.length);
      list.forEach((s, i) => placeAt(inst, i, prep, s.x, s.y - s.s * 0.5, s.z, s.rot, s.s * 2.0));
      island.group.add(inst);
    });
    if (cloudSmall) {
      const inst = instancedMesh(cloudSmall, slots.length);
      const rng = makeRng(island.def.seed * 13 + 7);
      slots.forEach((s, i) => placeAt(inst, i, cloudSmall, s.x, s.y - s.s * 1.4 - 2.5, s.z, rng() * Math.PI * 2, s.s * 1.4));
      island.group.add(inst);
    }
  }
}

// thiên nhiên GLB rải quanh đảo: cây, đá (cạn) + sen/súng (mặt nước)
function buildNature(world, prepped) {
  for (const island of world.islands.values()) {
    const def = island.def;
    const veg = def.radius >= 900 ? 1 : def.radius >= 300 ? 0.4 : 0.2;
    const rng = makeRng(def.seed * 97 + 5);
    const houses = (def.structures || []).filter(s => s.t === 'houseGlb' || s.t === 'glbProp');
    const waterY = def.water?.y ?? -0.3;
    const plan = [];
    for (const [kind, base] of Object.entries(NATURE_TREES)) {
      for (let i = 0; i < base * veg; i++) plan.push({ kind, tree: true });
    }
    for (const [kind, base] of Object.entries(NATURE_ROCKS)) {
      for (let i = 0; i < base * veg; i++) plan.push({ kind, tree: true, rock: true });
    }
    for (const [kind, base] of Object.entries(NATURE_WATER)) {
      for (let i = 0; i < base * veg; i++) plan.push({ kind, water: true });
    }
    const byKind = {};
    for (const it of plan) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * def.radius * 0.92;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = island.heightAt(x, z);
      if (it.water) {
        if (h > waterY - 0.15 || h < waterY - 1.6) continue;
      } else {
        if (h < 0.5) continue;
        if (def.city && world._nearStreet(def.city, x, z, it.rock ? 3 : 5)) continue;
        let hit = false;
        for (const s of houses) if (Math.hypot(s.x - x, s.z - z) < 4.5) { hit = true; break; }
        if (hit) continue;
      }
      (byKind[it.kind] ||= []).push({ x, z, h, ry: rng() * Math.PI * 2, sc: 0.8 + rng() * 0.7 });
    }
    for (const [kind, list] of Object.entries(byKind)) {
      const prep = prepped[kind];
      if (!prep || !list.length) continue;
      const inst = instancedMesh(prep, list.length);
      const base = NATURE_TREES[kind] ? 5.5 : kind.startsWith('rock') ? 1.6 : 0.9;
      list.forEach((s, i) => placeAt(inst, i, prep, s.x, s.water ? waterY - 0.05 : s.h - 0.12, s.z, s.ry, base * s.sc));
      island.group.add(inst);
    }
  }
}
