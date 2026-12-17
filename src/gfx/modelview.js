import * as THREE from 'three';

const ONCE = ['jump', 'dodge', 'attack1', 'attack2', 'attack3', 'skill', 'hit', 'victory', 'die'];

// Bọc GLB (Soldier/Fox/CesiumMan...) thành view cùng giao diện AnimView:
// .group, .play(name, fade, timeScale), .update(dt).
// Kích thước chuẩn hóa theo height, chân chạm y=0.
// Lưu ý: GLB mẫu hướng +Z (Mixamo) — nếu model quay ngược chỉnh yawFix = Math.PI.
export class GltfView {
  constructor(gltf, { height = 1.75, yawFix = 0, animMap = null } = {}) {
    this.group = new THREE.Group();
    this.inner = gltf.scene;
    const box = new THREE.Box3().setFromObject(this.inner);
    const size = new THREE.Vector3();
    box.getSize(size);
    const s = height / Math.max(0.001, size.y);
    this.inner.scale.setScalar(s);
    this.inner.rotation.y = yawFix;
    this.inner.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(this.inner);
    this.inner.position.y = -box2.min.y;
    this.group.add(this.inner);
    this.inner.traverse(o => { if (o.isMesh) { o.castShadow = true; } });

    this.mixer = new THREE.AnimationMixer(this.inner);
    this.clips = {};
    const map = animMap || {};
    for (const clip of gltf.animations) {
      const std = map[clip.name] ?? map[clip.name.toLowerCase()] ?? map[''] ?? (clip.name.toLowerCase().includes('walk') ? 'walk' : clip.name.toLowerCase().includes('run') ? 'run' : clip.name.toLowerCase().includes('idle') || clip.name.toLowerCase().includes('survey') ? 'idle' : null);
      if (std && !this.clips[std]) this.clips[std] = clip;
    }
    this.current = null;
    this.currentAction = null;
    this.isGltf = true;
  }

  _resolve(name) {
    if (this.clips[name]) return [name, 1];
    // hành động model không có → mượn clip gần nghĩa
    const fb = {
      attack1: ['run', 1.6], attack2: ['run', 1.7], attack3: ['run', 1.5],
      skill: ['idle', 1], jump: ['walk', 1], dodge: ['run', 1.8],
      hit: ['idle', 1], victory: ['idle', 1], die: ['idle', 1], meditate: ['idle', 1], fly: ['idle', 1]
    }[name];
    if (fb && this.clips[fb[0]]) return fb;
    return null;
  }

  play(name, fade = 0.22, timeScale = 1) {
    let real = name, ts = timeScale;
    if (!this.clips[name]) {
      const r = this._resolve(name);
      if (!r) return;
      real = r[0];
      ts = name === 'die' ? 0.01 : r[1] * timeScale;
    }
    if (this.current === real && name !== 'die') { if (this.currentAction) this.currentAction.timeScale = ts; return; }
    const next = this.mixer.clipAction(this.clips[real]);
    const once = ONCE.includes(name);
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.timeScale = ts;
    next.reset();
    next.fadeIn(fade).play();
    if (this.currentAction && this.currentAction !== next) this.currentAction.fadeOut(fade);
    this.current = real;
    this.currentAction = next;
  }

  update(dt) { this.mixer.update(dt); }
}

// Tìm bone tay phải (Mixamo) để gắn vũ khí; không có → null.
export function findHand(gltfScene) {
  return gltfScene.getObjectByName('mixamorig:RightHand')
    || gltfScene.getObjectByName('hand_R')
    || gltfScene.getObjectByName('Hand_R')
    || null;
}
