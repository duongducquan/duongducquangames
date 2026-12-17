import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { house } from './props.js';

// 5 model KayKit (CC0) — quy chuẩn chiều cao theo loại
const KINDS = {
  home_a: { h: 4.6 },
  home_b: { h: 5.4 },
  tavern: { h: 6.4 },
  market: { h: 5.2 },
  tower_a: { h: 11 }
};

// Dự các slot t:'houseGlb' trong def.structures thành InstancedMesh (1 draw/kind/đảo).
// Model thiếu -> fallback hộp thủ tục. Gọi async sau khi nạp GLB.
export async function buildCityGlb(world, glbs) {
  // gộp mesh của từng loại thành 1 geometry chuẩn: gốc đáy, hướng +Z
  const geos = {};
  const mats = {};
  for (const kind of Object.keys(KINDS)) {
    const glb = glbs[kind];
    if (!glb) { geos[kind] = null; continue; }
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
    if (!merged) { geos[kind] = null; continue; }
    const size = new THREE.Vector3();
    box.getSize(size);
    merged.userData.scale = KINDS[kind].h / Math.max(0.1, size.y);
    merged.userData.baseY = box.min.y;
    geos[kind] = merged;
    let mat = null;
    glb.scene.traverse(o => { if (!mat && o.isMesh) mat = o.material; });
    mats[kind] = mat ? mat.clone() : new THREE.MeshLambertMaterial({ color: 0xb8a488 });
  }

  for (const island of world.islands.values()) {
    const def = island.def;
    const slots = (def.structures || []).filter(s => s.t === 'houseGlb');
    if (!slots.length) continue;
    const byKind = {};
    for (const s of slots) (byKind[s.a?.kind || 'home_a'] ||= []).push(s);
    const fallback = [];
    for (const [kind, list] of Object.entries(byKind)) {
      const geo = geos[kind];
      if (!geo) { fallback.push(...list); continue; }
      const inst = new THREE.InstancedMesh(geo, mats[kind], list.length);
      inst.castShadow = true;
      inst.frustumCulled = false; // bounds lệch khi đảo xa gốc toạ độ
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
      list.forEach((s, i) => {
        const scale = geo.userData.scale;
        p.set(s.x, island.heightAt(s.x, s.z) - 0.15 - geo.userData.baseY * scale, s.z);
        e.set(0, s.ry || 0, 0);
        q.setFromEuler(e);
        sc.set(scale, scale, scale);
        m.compose(p, q, sc);
        inst.setMatrixAt(i, m);
      });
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
