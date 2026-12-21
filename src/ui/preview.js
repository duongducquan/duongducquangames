import * as THREE from 'three';
import { engine } from '../core/engine.js';
import { buildHumanoid } from '../gfx/humanoid.js';
import { GltfView } from '../gfx/modelview.js';
import { lanternPost } from '../world/props.js';
import { assets } from '../core/assets.js';

// Sân khấu 3D cho màn hình chính + tạo nhân vật: đài đá, phù văn, đèn, mây.

// demo tự chạy: nhân vật đi/chạy/đánh/nhảy như người thật thay vì đứng như tượng
const DEMO = [
  ['idle', 2.0], ['walk', 3.0], ['run', 2.6],
  ['attack1', 0.5], ['attack2', 0.5], ['attack3', 0.65],
  ['skill', 1.5], ['jump', 0.9], ['dodge', 0.7], ['victory', 1.4]
];

export class PreviewStage {
  constructor() {
    this.group = new THREE.Group();
    engine.scene.add(this.group);
    this.model = null;
    this.angle = 0.7;
    this.pitch = 0.14;
    this.mode = 'menu';
    this.baseSky = { ...engine.islandSky };
    this.dist = 7;
    this.distT = 7;
    this.active = true;
    this.dragging = false;
    this.glbs = {};
    this.pendingModels = new Set();
    this.lastLook = this.defaultLook();
    this._buildDecor();
    this.setLook(this.defaultLook());
    this._bindDrag();
  }

  setGlbs(glbs) {
    this.glbs = { ...this.glbs, ...(glbs || {}) };
    this.setLook(this.lastLook);
  }

  defaultLook() {
    return { gender: 'male', hair: 'long', hairColor: 0x1a1a22, robeColor: 0x6e7f9e, trimColor: 0xd8b04a, weapon: 'sword' };
  }

  _buildDecor() {
    const previewAmbient = new THREE.HemisphereLight(0xffffff, 0x75685a, 1.8);
    const previewKey = new THREE.DirectionalLight(0xfff3dc, 3.2);
    previewKey.position.set(-3.5, 7, 5);
    previewKey.target.position.set(0, 1.2, 0);
    const previewFill = new THREE.DirectionalLight(0xc8ddff, 1.6);
    previewFill.position.set(4, 4, 2);
    previewFill.target.position.set(0, 1.1, 0);
    this.group.add(previewAmbient, previewKey, previewKey.target, previewFill, previewFill.target);

    const stone = new THREE.MeshStandardMaterial({ color: 0x39362f, roughness: 0.72, metalness: 0.24 });
    const stone2 = new THREE.MeshStandardMaterial({ color: 0x242321, roughness: 0.48, metalness: 0.42 });
    const p0 = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.82, 0.34, 64), stone2);
    p0.position.y = 0.17; p0.receiveShadow = true; p0.castShadow = true;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.48, 0.24, 64), stone);
    p1.position.y = 0.46; p1.receiveShadow = true; p1.castShadow = true;
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 2.08, 0.22, 64), stone2);
    p2.position.y = 0.69; p2.receiveShadow = true; p2.castShadow = true;
    const runeBand = new THREE.Mesh(new THREE.RingGeometry(1.54, 1.59, 80), new THREE.MeshBasicMaterial({ color: 0x55c9c6, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    runeBand.rotation.x = -Math.PI / 2; runeBand.position.y = 0.806;
    this.runeGroup = new THREE.Group();
    const runeGeo = new THREE.OctahedronGeometry(0.075, 0);
    const runeMat = new THREE.MeshBasicMaterial({ color: 0x7ee9e3 });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const rune = new THREE.Mesh(runeGeo, runeMat);
      rune.position.set(Math.cos(a) * 1.66, 0.83, Math.sin(a) * 1.66);
      rune.rotation.set(Math.PI / 4, a, Math.PI / 4);
      this.runeGroup.add(rune);
    }
    const l1 = lanternPost(), l2 = lanternPost();
    l1.position.set(-2.7, 0.35, 1.5); l1.rotation.y = 2.4;
    l2.position.set(2.7, 0.35, -1.3); l2.rotation.y = -1.2;
    this.group.add(p0, p1, p2, runeBand, this.runeGroup, l1, l2);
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
    const modelKey = look?.gender === 'female' ? 'nu' : 'nam';
    const isFemale = modelKey === 'nu';
    let gltf = this.glbs?.[modelKey]
      || (modelKey === 'nu' ? this.glbs?.hero_female : this.glbs?.hero_male)
      || (isFemale ? null : this.glbs?.Soldier || this.glbs?.CesiumMan);

    // Load the 85 MB female model only after the player chooses female.
    if (!this.glbs?.[modelKey] && !this.pendingModels.has(modelKey)) {
      this.pendingModels.add(modelKey);
      this.onModelLoading?.({ active: true, gender: look?.gender, ratio: 0 });
      assets.load(modelKey, progress => {
        if (this.lastLook.gender === look?.gender) this.onModelLoading?.({ active: true, gender: look?.gender, ...progress });
      }).then(loaded => {
        if (loaded) this.glbs[modelKey] = loaded;
        if (this.lastLook.gender === look?.gender && loaded) this.setLook(this.lastLook);
      }).finally(() => {
        this.pendingModels.delete(modelKey);
        if (this.lastLook.gender === look?.gender) this.onModelLoading?.({ active: false, gender: look?.gender, ratio: 1 });
      });
    }

    if (gltf) {
      const view = new GltfView(gltf, {
        height: look?.gender === 'female' ? 1.66 : 1.75,
        yawFix: gltf === this.glbs?.Soldier ? Math.PI : 0,
        animMap: gltf === this.glbs?.nam || gltf === this.glbs?.nu ? { idle: 'idle', run: 'run', walk: 'walk' }
          : gltf === this.glbs?.CesiumMan ? { '': 'idle' } : null,
        // Keep the GLB's own PBR materials; tinting every mesh destroys its authored colors.
        robeColor: look?.robeColor,
        trimColor: look?.trimColor,
        weapon: look?.weapon,
        emissiveBoost: 0.12
      });
      this.model = { group: view.group, view };
    } else {
      this.model = buildHumanoid({ ...look, scale: 1 });
    }
    this.model.group.position.y = 0.81;
    this.model.view.play('idle', 0.01);
    this.demo = { i: 0, t: 0 };
    this.group.add(this.model.group);
    return this.model;
  }

  playOnce(name) { this.model?.view.play(name, 0.15); }

  setMode(mode) {
    this.mode = mode;
    this.distT = mode === 'menu' ? 7 : 3.9;
    if (mode === 'creation') {
      engine.setSky('#a9d5f3', '#f5fbff', 0xd7e9f3, 0.0008);
      engine.dayTime = 0.24;
    } else if (mode === 'menu') {
      engine.setSky(this.baseSky.top, this.baseSky.bottom, this.baseSky.fog);
    }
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
    const h = this.mode === 'menu' ? 2.4 : 1.75;
    const d = this.dist;
    const cam = engine.camera;
    cam.position.set(Math.sin(this.angle) * d, h + this.pitch * 1.8, Math.cos(this.angle) * d);
    cam.lookAt(0, 1.45, 0);
    this.model?.view.update(dt);
    // chạy demo hoạt ảnh; người dùng đang kéo xoay mô hình thì tạm dừng cho dễ xem
    if (this.dragging) return;
    this.demo = this.demo || { i: 0, t: 0 };
    const step = DEMO[this.demo.i];
    this.demo.t += dt;
    if (this.demo.t >= step[1]) {
      this.demo.t = 0;
      this.demo.i = (this.demo.i + 1) % DEMO.length;
      this.model?.view.play(DEMO[this.demo.i][0], 0.25);
    }
  }

  destroy() {
    engine.scene.remove(this.group);
    this.group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
    });
  }
}
