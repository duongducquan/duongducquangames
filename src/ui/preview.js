import * as THREE from 'three';
import { engine } from '../core/engine.js';
import { buildHumanoid } from '../gfx/humanoid.js';
import { GltfView } from '../gfx/modelview.js';
import { cloudPuff, lanternPost } from '../world/props.js';

// Sân khấu 3D cho màn hình chính + tạo nhân vật: đài đá, phù văn, đèn, mây.
export class PreviewStage {
  constructor() {
    this.group = new THREE.Group();
    engine.scene.add(this.group);
    this.model = null;
    this.angle = 0.7;
    this.pitch = 0.14;
    this.mode = 'menu';
    this.dist = 7;
    this.distT = 7;
    this.active = true;
    this.dragging = false;
    this.glbs = {};
    this.lastLook = this.defaultLook();
    this._buildDecor();
    this.setLook(this.defaultLook());
    this._bindDrag();
  }

  setGlbs(glbs) {
    this.glbs = glbs || {};
    this.setLook(this.lastLook);
  }

  defaultLook() {
    return { gender: 'male', hair: 'long', hairColor: 0x1a1a22, robeColor: 0x6e7f9e, trimColor: 0xd8b04a, weapon: 'sword' };
  }

  _buildDecor() {
    const stone = new THREE.MeshLambertMaterial({ color: 0x8a8578 });
    const stone2 = new THREE.MeshLambertMaterial({ color: 0x6e6a5e });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 0.4, 48), stone);
    p1.position.y = 0.2; p1.receiveShadow = true;
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 0.35, 48), stone2);
    p2.position.y = 0.55; p2.receiveShadow = true;
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd8b04a, transparent: true, opacity: 0.85 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.035, 8, 64), ringMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.74;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.025, 8, 64), ringMat.clone());
    ring2.material.opacity = 0.4;
    ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.73;
    const l1 = lanternPost(), l2 = lanternPost();
    l1.position.set(-2.7, 0.35, 1.5); l1.rotation.y = 2.4;
    l2.position.set(2.7, 0.35, -1.3); l2.rotation.y = -1.2;
    this.group.add(p1, p2, ring, ring2, l1, l2);
    this.ring = ring;

    // biển mây quanh đài
    const geo = cloudPuff();
    const inst = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.9 }), 26);
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 36;
      const s = 3 + Math.random() * 7;
      inst.setMatrixAt(i, new THREE.Matrix4().compose(
        new THREE.Vector3(Math.cos(a) * r, -5 + Math.random() * 10, Math.sin(a) * r),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.random() * Math.PI, 0)),
        new THREE.Vector3(s, s, s)
      ));
    }
    this.clouds = inst;
    this.group.add(inst);
  }

  setLook(look) {
    this.lastLook = { ...look };
    if (this.model) {
      this.group.remove(this.model.group);
      if (!this.model.view?.isGltf) {
        this.model.group.traverse(o => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
        });
      }
    }
    const gltf = look?.gender === 'female'
      ? (this.glbs?.hero_female || this.glbs?.CesiumMan || this.glbs?.Soldier)
      : (this.glbs?.hero_male || this.glbs?.Soldier || this.glbs?.CesiumMan);

    if (gltf) {
      const view = new GltfView(gltf, {
        height: look?.gender === 'female' ? 1.66 : 1.75,
        yawFix: gltf === this.glbs?.Soldier ? Math.PI : 0,
        animMap: gltf === this.glbs?.CesiumMan ? { '': 'idle' } : null,
        robeColor: look?.robeColor,
        trimColor: look?.trimColor,
        weapon: look?.weapon
      });
      this.model = { group: view.group, view };
    } else {
      this.model = buildHumanoid({ ...look, scale: 1 });
    }
    this.model.group.position.y = 0.72;
    this.model.view.play('idle', 0.01);
    this.group.add(this.model.group);
    return this.model;
  }

  playOnce(name) { this.model?.view.play(name, 0.15); }

  setMode(mode) {
    this.mode = mode;
    this.distT = mode === 'menu' ? 7 : 3.9;
  }

  _bindDrag() {
    let lx = 0, ly = 0;
    addEventListener('pointerdown', e => {
      if (!this.active || e.target.closest('button, input, .creation-col, .panel, #dialogue-box')) return;
      this.dragging = true; lx = e.clientX; ly = e.clientY;
    });
    addEventListener('pointermove', e => {
      if (!this.dragging) return;
      this.angle -= (e.clientX - lx) * 0.008;
      this.pitch = Math.max(-0.25, Math.min(0.9, this.pitch + (e.clientY - ly) * 0.004));
      lx = e.clientX; ly = e.clientY;
    });
    addEventListener('pointerup', () => { this.dragging = false; });
  }

  update(dt, time) {
    this.dist += (this.distT - this.dist) * Math.min(1, dt * 4);
    if (!this.dragging) this.angle += dt * (this.mode === 'menu' ? 0.2 : 0.1);
    const h = this.mode === 'menu' ? 2.4 : 1.75;
    const d = this.dist;
    const cam = engine.camera;
    cam.position.set(Math.sin(this.angle) * d, h + this.pitch * 1.8, Math.cos(this.angle) * d);
    cam.lookAt(0, 1.45, 0);
    this.ring.rotation.z = time * 0.5;
    if (this.clouds) this.clouds.rotation.y += dt * 0.008;
    this.model?.view.update(dt);
  }

  destroy() {
    engine.scene.remove(this.group);
    this.group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
    });
  }
}
