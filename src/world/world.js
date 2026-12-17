import * as THREE from 'three';
import { engine } from '../core/engine.js';
import { ISLAND_DEFS, makeIsland } from './terrain.js';
import { makeTree, makeRock, makePagoda, makePortal, makeHerb } from './props.js';
import { weatherSystem } from './weather.js';

class WorldManager {
  constructor() {
    this.islands = new Map();
    this.currentKey = 'tantu';
    this.portals = [];
    this.interactables = [];
    this.lobbyGroup = null;
  }

  buildLobbyBackdrop() {
    if (this.lobbyGroup) return this.lobbyGroup;
    const g = new THREE.Group();

    // Distant Immortal Peaks
    const peakMat = new THREE.MeshStandardMaterial({ color: 0x1b2b3a, roughness: 0.9, flatShading: true });
    const peakCoords = [
      [0, -45, 22, 42], [-28, -38, 16, 30], [32, -40, 18, 34],
      [-55, -55, 24, 48], [56, -50, 22, 44], [0, -70, 34, 58]
    ];
    for (const [x, z, r, h] of peakCoords) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), peakMat);
      m.position.set(x, h * 0.35 - 12, z);
      g.add(m);
    }

    // Sea of Clouds (animated drifting cloud discs)
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xaad4e6, transparent: true, opacity: 0.22 });
    const clouds = [];
    for (let i = 0; i < 24; i++) {
      const c = new THREE.Mesh(new THREE.CircleGeometry(6 + (i % 5) * 3, 16), cloudMat);
      c.rotation.x = -Math.PI / 2;
      c.position.set((Math.random() - 0.5) * 90, -4 + Math.random() * 5, -15 - Math.random() * 55);
      c.userData.speed = 0.6 + Math.random() * 0.8;
      g.add(c);
      clouds.push(c);
    }

    // Spirit Qi floating motes
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 50;
      motePos[i * 3 + 1] = -2 + Math.random() * 22;
      motePos[i * 3 + 2] = -5 - Math.random() * 45;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xd8b04a, size: 0.22, transparent: true, opacity: 0.75 })
    );
    g.add(motes);

    g.userData.clouds = clouds;
    g.userData.motes = motes;
    this.lobbyGroup = g;
    engine.scene.add(g);
    return g;
  }

  setLobbyVisible(visible) {
    if (!this.lobbyGroup) this.buildLobbyBackdrop();
    this.lobbyGroup.visible = visible;
    for (const isle of this.islands.values()) {
      isle.group.visible = !visible && isle.def.key === this.currentKey;
    }
    if (visible) {
      engine.setSky(0x0b172a, 0x264863, 0x172a3d, 0.012);
    }
  }

  updateLobby(dt) {
    if (!this.lobbyGroup || !this.lobbyGroup.visible) return;
    for (const c of this.lobbyGroup.userData.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 55) c.position.x = -55;
    }
    this.lobbyGroup.userData.motes.rotation.y += dt * 0.03;
  }

  build() {
    weatherSystem.init();

    for (let idx = 0; idx < ISLAND_DEFS.length; idx++) {
      const def = ISLAND_DEFS[idx];
      const isle = makeIsland(def);
      isle.group.visible = false;

      // Sect Pagoda near center-north
      const pagPos = new THREE.Vector3(0, 0, -18);
      pagPos.y = isle.heightAt(pagPos.x, pagPos.z);
      const pag = makePagoda(idx >= 6 ? 0x8e44ad : 0xd8b04a);
      pag.position.copy(pagPos);
      isle.group.add(pag);

      // Trees & Rocks
      for (let i = 0; i < 34; i++) {
        const ang = (i * 2.39996) + def.seed;
        const rad = 16 + (i * 1.8) % 52;
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const y = isle.heightAt(x, z);
        if (i % 4 === 0) {
          const rock = makeRock(def.rockColor, 0.8 + (i % 3) * 0.45);
          rock.position.set(x, y + 0.3, z);
          isle.group.add(rock);
        } else {
          const treeColor = def.key === 'hoadiem' ? 0x7a3420 : def.key === 'bangphach' ? 0xb8dcf0 : def.key === 'mavuc' ? 0x3b224d : 0x2d6a3e;
          const tree = makeTree(treeColor);
          tree.position.set(x, y, z);
          tree.scale.setScalar(0.8 + (i % 4) * 0.22);
          isle.group.add(tree);
        }
      }

      // Portals to previous & next island
      isle.portals = [];
      if (idx > 0) {
        const prevDef = ISLAND_DEFS[idx - 1];
        const px = -26, pz = 18;
        const py = isle.heightAt(px, pz);
        const pMesh = makePortal(0x6bb8ff);
        pMesh.position.set(px, py, pz);
        isle.group.add(pMesh);
        isle.portals.push({
          targetKey: prevDef.key,
          label: `Quay lại ${prevDef.name}`,
          reqRealm: prevDef.reqRealm,
          pos: new THREE.Vector3(px, py, pz),
          mesh: pMesh
        });
      }
      if (idx < ISLAND_DEFS.length - 1) {
        const nextDef = ISLAND_DEFS[idx + 1];
        const nx = 26, nz = 18;
        const ny = isle.heightAt(nx, nz);
        const nMesh = makePortal(0xd8b04a);
        nMesh.position.set(nx, ny, nz);
        isle.group.add(nMesh);
        isle.portals.push({
          targetKey: nextDef.key,
          label: `Tới ${nextDef.name}`,
          reqRealm: nextDef.reqRealm,
          pos: new THREE.Vector3(nx, ny, nz),
          mesh: nMesh
        });
      }

      // Spirit Herbs / Ores
      isle.interactables = [];
      for (let h = 0; h < 10; h++) {
        const a = (h * 1.9 + def.seed * 0.7);
        const r = 14 + (h * 5.2) % 48;
        const hx = Math.cos(a) * r;
        const hz = Math.sin(a) * r;
        const hy = isle.heightAt(hx, hz);
        const isOre = h % 3 === 0;
        const herb = makeHerb(isOre ? 0x62b6ff : 0x52e09b);
        herb.position.set(hx, hy, hz);
        isle.group.add(herb);
        isle.interactables.push({
          id: `${def.key}_res_${h}`,
          type: isOre ? 'ore' : 'herb',
          name: isOre ? 'Linh Khoáng Thạch' : 'Thiên Địa Linh Thảo',
          itemId: isOre ? 'spirit_ore' : 'spirit_herb',
          pos: new THREE.Vector3(hx, hy, hz),
          mesh: herb,
          collected: false,
          respawnTimer: 0
        });
      }

      // Secret Realm Entrance
      const srx = -22, srz = -22;
      const sry = isle.heightAt(srx, srz);
      const srMesh = makePortal(0x9b59b6);
      srMesh.position.set(srx, sry, srz);
      isle.group.add(srMesh);
      isle.interactables.push({
        id: `${def.key}_secret`,
        type: 'secret_realm',
        name: `Bí Cảnh: ${def.secretRealm}`,
        pos: new THREE.Vector3(srx, sry, srz),
        mesh: srMesh,
        collected: false,
        respawnTimer: 0
      });

      engine.scene.add(isle.group);
      this.islands.set(def.key, isle);
    }
  }

  switchTo(key) {
    if (!this.islands.has(key)) key = 'tantu';
    this.currentKey = key;
    if (this.lobbyGroup) this.lobbyGroup.visible = false;
    for (const [k, isle] of this.islands.entries()) {
      isle.group.visible = k === key;
    }
    const cur = this.islands.get(key);
    this.portals = cur.portals;
    this.interactables = cur.interactables;
    weatherSystem.setIsland(cur.def);
    return cur;
  }

  getCurrentIsland() {
    return this.islands.get(this.currentKey);
  }

  heightAt(x, z) {
    const cur = this.getCurrentIsland();
    return cur ? cur.heightAt(x, z) : 0;
  }

  update(dt, playerPos) {
    weatherSystem.update(dt, playerPos);
    for (const it of this.interactables) {
      if (it.collected) {
        it.respawnTimer -= dt;
        if (it.respawnTimer <= 0) {
          it.collected = false;
          it.mesh.visible = true;
        }
      } else if (it.type === 'herb' || it.type === 'ore') {
        it.mesh.rotation.y += dt * 1.2;
      }
    }
  }
}

export const world = new WorldManager();
