import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { house, makeRng } from './props.js';

// 5 model KayKit (CC0) — quy chuẩn chiều cao theo loại
const KINDS = {
  home_a: { h: 4.6 },
  home_b: { h: 5.4 },
  tavern: { h: 6.4 },
  market: { h: 5.2 },
  tower_a: { h: 11 }
};

// đồ phố: chiều cao đích theo loại (x user scale)
const PROPS = {
  barrel: 1.1, sack: 0.8, crate_A_big: 1.2, crate_A_small: 0.7, pallet: 0.5,
  resource_lumber: 1.2, resource_stone: 1.3, wheelbarrow: 1.2, tent: 3.2, weaponrack: 2.2
};

const ISLAND_VARIANTS = ['mountain_A_grass_trees', 'mountain_B_grass_trees', 'mountain_C_grass_trees'];
const NATURE_TREES = { trees_A_medium: 170, trees_B_medium: 120, tree_single_A: 45, tree_single_B: 40 };
const NATURE_ROCKS = { rock_single_A: 26, rock_single_B: 22, rock_single_C: 18 };
const NATURE_WATER = { waterlily_A: 20, waterplant_A: 18 };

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
function placeAt(inst, i, prep, x, y0, z, ry, targetH) {
  const size = prep.geo.userData.size;
  const scale = targetH / Math.max(0.1, size.y);
  _p.set(x, y0 - prep.geo.userData.baseY * scale, z);
  _e.set(0, ry || 0, 0);
  _q.setFromEuler(_e);
  _sc.setScalar(scale);
  _m.compose(_p, _q, _sc);
  inst.setMatrixAt(i, _m);
}

function buildHouses(world, prepped) {
  for (const island of world.islands.values()) {
    const def = island.def;
    const slots = (def.structures || []).filter(s => s.t === 'houseGlb');
    if (!slots.length) continue;
    const byKind = {};
    for (const s of slots) (byKind[s.a?.kind || 'home_a'] ||= []).push(s);
    const fallback = [];
    for (const [kind, list] of Object.entries(byKind)) {
      const prep = prepped[kind];
      if (!prep) { fallback.push(...list); continue; }
      const inst = instancedMesh(prep, list.length);
      list.forEach((s, i) => placeAt(inst, i, prep, s.x, island.heightAt(s.x, s.z) - 0.15, s.z, s.ry || 0, KINDS[kind].h));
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
      list.forEach((s, i) => placeAt(inst, i, prep, s.x, island.heightAt(s.x, s.z) - 0.12, s.z, s.ry || 0, (PROPS[kind] || 1) * (s.a?.s || 1)));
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
