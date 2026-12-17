import * as THREE from 'three';
import { engine } from '../core/engine.js';
import { WORLD2_ZONES, WORLD2_BUDGET } from './zones.js';
import { buildZoneTerrainLOD, zoneHeightAt } from './terrain2.js';
import { makeZoneLandmark, makeZonePortal, makeNatureCluster } from './props2.js';

export { WORLD2_ZONES, WORLD2_BUDGET };

export class World2 {
  constructor() {
    this.islands = new Map();
    this.portals = [];
    this.interactables = [];
    this.currentKey = 'tantu2';
    this.onPortal = null;
    this.time = 0;
  }

  build(scene) {
    for (const def of WORLD2_ZONES) {
      const group = new THREE.Group();
      group.position.set(def.center.x, def.center.y, def.center.z);
      group.visible = false;

      const terrainLod = buildZoneTerrainLOD(def);
      group.add(terrainLod);

      // Mặt nước / dung nham / băng theo độ sâu
      if (def.water) {
        const wGeo = new THREE.CircleGeometry(def.radius * 1.15, 48);
        wGeo.rotateX(-Math.PI / 2);
        const wMat = new THREE.MeshStandardMaterial({
          color: def.water.color,
          emissive: def.water.emissive || 0x000000,
          roughness: 0.25,
          metalness: 0.35,
          transparent: true,
          opacity: def.water.opacity
        });
        const water = new THREE.Mesh(wGeo, wMat);
        water.position.y = def.water.y;
        group.add(water);
      }

      const colliders = [];

      // Địa danh chính (Landmark) tại vùng trung tâm/an toàn
      const lm = makeZoneLandmark(def.type);
      const lmx = def.safeZone.x, lmz = def.safeZone.z - 10;
      const lmy = zoneHeightAt(def, lmx, lmz);
      lm.mesh.position.set(lmx, lmy, lmz);
      group.add(lm.mesh);
      colliders.push({ x: lmx, z: lmz, r: lm.radius, topY: lmy + lm.topY });

      // Cụm thiên nhiên phân bố tự nhiên (tránh đường mòn trung tâm)
      for (let i = 0; i < 36; i++) {
        const a = i * 2.39996 + def.seed;
        const rad = 24 + ((i * 7.3) % (def.radius * 0.65));
        const x = Math.cos(a) * rad;
        const z = Math.sin(a) * rad;
        if (Math.abs(x) < 12) continue; // giữ thông thoáng đường mòn
        const y = zoneHeightAt(def, x, z);
        if (def.water && y < def.water.y + 0.3) continue;
        const cl = makeNatureCluster(def.type, i + def.seed);
        cl.mesh.position.set(x, y, z);
        group.add(cl.mesh);
        colliders.push({ x, z, r: cl.radius, topY: y + 4 });
      }

      // Cổng dịch chuyển theo tuyến `links`
      const linkCount = def.links.length;
      for (let li = 0; li < linkCount; li++) {
        const targetKey = def.links[li];
        const targetDef = WORLD2_ZONES.find((z) => z.key === targetKey);
        if (!targetDef) continue;
        const dx = targetDef.center.x - def.center.x;
        const dz = targetDef.center.z - def.center.z;
        const len = Math.max(1, Math.hypot(dx, dz));
        const px = (dx / len) * (def.radius * 0.68);
        const pz = (dz / len) * (def.radius * 0.68);
        const py = zoneHeightAt(def, px, pz);
        const pMesh = makeZonePortal(0x2ec4b6);
        pMesh.position.set(px, py, pz);
        pMesh.lookAt(0, py, 0);
        group.add(pMesh);
        this.portals.push({
          to: targetKey,
          req: targetDef.req,
          islandKey: def.key,
          mesh: pMesh,
          pos: new THREE.Vector3(px + def.center.x, py + def.center.y, pz + def.center.z),
          label: `Cổng → ${targetDef.name}`
        });
      }

      scene.add(group);
      this.islands.set(def.key, {
        def,
        group,
        terrainLod,
        colliders,
        heightAt: (lx, lz) => zoneHeightAt(def, lx, lz)
      });
    }
  }

  currentIsland() {
    return this.islands.get(this.currentKey);
  }

  heightAt(wx, wz) {
    const isl = this.currentIsland();
    if (!isl) return 0;
    return isl.heightAt(wx - isl.def.center.x, wz - isl.def.center.z) + isl.def.center.y;
  }

  setVisibility(key) {
    for (const [k, isl] of this.islands.entries()) {
      isl.group.visible = k === key;
    }
  }

  applyEnv(key) {
    const def = this.islands.get(key)?.def;
    if (!def) return;
    engine.setSky(def.sky.top, def.sky.bottom, def.sky.fog, def.sky.fogD);
    engine.hemi.color.set(def.sky.hemiSky);
    engine.sun.color.set(def.sky.sun);
  }

  clampToIsland(pos, bodyRadius = 0.5) {
    const isl = this.currentIsland();
    if (!isl) return;
    const cx = isl.def.center.x, cy = isl.def.center.y, cz = isl.def.center.z;
    const lx = pos.x - cx, lz = pos.z - cz;
    const d = Math.hypot(lx, lz);
    const maxR = isl.def.radius * 0.96;
    if (d > maxR) {
      pos.x = cx + (lx / d) * maxR;
      pos.z = cz + (lz / d) * maxR;
    }
    for (const c of isl.colliders) {
      if (pos.y > cy + c.topY) continue;
      const ox = pos.x - (cx + c.x);
      const oz = pos.z - (cz + c.z);
      const od2 = ox * ox + oz * oz;
      const minR = c.r + bodyRadius;
      if (od2 < minR * minR && od2 > 0.0001) {
        const od = Math.sqrt(od2);
        pos.x = cx + c.x + (ox / od) * minR;
        pos.z = cz + c.z + (oz / od) * minR;
      }
    }
  }

  interactablesNear() {
    return null;
  }

  update(dt, playerPos) {
    this.time += dt;
    const isl = this.currentIsland();
    if (isl?.terrainLod) isl.terrainLod.update(engine.camera);
    for (const p of this.portals) {
      if (p.islandKey !== this.currentKey) continue;
      if (p.mesh?.userData?.disc) p.mesh.userData.disc.rotation.z += dt * 1.1;
      if (this.onPortal && playerPos) {
        const dx = playerPos.x - p.pos.x, dz = playerPos.z - p.pos.z;
        if (dx * dx + dz * dz < 7) this.onPortal(p);
      }
    }
  }
}
