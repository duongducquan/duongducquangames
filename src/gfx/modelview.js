import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const ONCE = ['jump', 'dodge', 'attack1', 'attack2', 'attack3', 'skill', 'hit', 'victory', 'die'];

const CLIP_PATTERNS = [
  ['attack1', /attack1|slash|swing|punch|bite/],
  ['attack2', /attack2|combo/],
  ['attack3', /attack3|heavy/],
  ['skill', /skill|cast|magic|spell|roar/],
  ['dodge', /dodge|roll|dash|evade/],
  ['jump', /jump|leap/],
  ['fall', /fall/],
  ['fly', /fly|hover|glide/],
  ['hit', /hit|hurt|damage/],
  ['die', /die|death/],
  ['meditate', /meditate|sit/],
  ['run', /run|gallop|sprint/],
  ['walk', /walk/],
  ['idle', /idle|survey|stand|breath/]
];

export function matchClipName(rawName, customMap = null) {
  if (!rawName) return null;
  const low = rawName.toLowerCase();
  if (customMap) {
    if (customMap[rawName]) return customMap[rawName];
    if (customMap[low]) return customMap[low];
  }
  for (const [std, rx] of CLIP_PATTERNS) {
    if (rx.test(low)) return std;
  }
  return null;
}

export function validateRig(gltfScene) {
  let bones = 0;
  let skinned = 0;
  gltfScene?.traverse?.((o) => {
    if (o.isBone) bones++;
    if (o.isSkinnedMesh) skinned++;
  });
  return { ok: bones > 0 || skinned > 0, bones, skinned, hasRightHand: !!findHand(gltfScene) };
}

function attachXianxiaWeapon(hand, weapon, trimColor = 0xd8b04a) {
  if (!hand || !weapon || weapon === 'none') return;
  const wg = new THREE.Group();
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, metalness: 0.7, roughness: 0.25 });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xeef4ff, emissive: 0x6fb0e8, emissiveIntensity: 0.85, metalness: 0.9, roughness: 0.12
  });
  if (weapon === 'staff') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 120, 8), trimMat);
    pole.rotation.x = Math.PI / 2;
    pole.position.z = 35;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(7), new THREE.MeshStandardMaterial({ color: trimColor, emissive: trimColor, emissiveIntensity: 0.8 }));
    orb.position.z = 95;
    wg.add(pole, orb);
  } else {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 3), trimMat);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.4, 92), bladeMat);
    blade.position.z = 48;
    // hào quang mỏng bọc lưỡi kiếm để kiếm hiện rõ trên nền tối
    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 2.4, 88),
      new THREE.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.position.z = 47;
    wg.add(guard, blade, glow);
  }
  hand.add(wg);
}

export class GltfView {
  constructor(gltf, { height = 1.75, yawFix = 0, animMap = null, robeColor = null, trimColor = null, weapon = null, emissiveBoost = 0 } = {}) {
    this.group = new THREE.Group();
    // Dùng SkeletonUtils.clone để nhiều nhân vật dùng chung 1 file GLB không bị ghi đè lên nhau
    this.inner = SkeletonUtils.clone(gltf.scene);
    this.rigInfo = validateRig(this.inner);
    this.mixer = new THREE.AnimationMixer(this.inner);
    this.clips = {};
    for (const clip of gltf.animations || []) {
      const std = matchClipName(clip.name, animMap);
      if (std && !this.clips[std]) this.clips[std] = clip;
    }
    // Khởi tạo pose trước khi đo Box3 để SkinnedMesh tính đúng kích thước thật
    const initClip = this.clips.idle || this.clips.walk || gltf.animations?.[0];
    if (initClip) {
      const act = this.mixer.clipAction(initClip);
      act.play();
      this.mixer.update(0.01);
    }
    this.inner.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(this.inner);
    const size = new THREE.Vector3();
    box.getSize(size);
    const s = height / Math.max(0.05, size.y);
    this.inner.scale.setScalar(s);
    this.inner.rotation.y = yawFix;
    this.inner.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(this.inner);
    this.inner.position.y = -box2.min.y;
    this.group.add(this.inner);

    const tint = robeColor !== null && robeColor !== undefined ? new THREE.Color(robeColor) : null;
    this.inner.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        if ((tint || emissiveBoost > 0) && o.material) {
          const tuneMaterial = source => {
            const material = source.clone();
            if (tint && material.color) material.color.lerp(tint, 0.42);
            if (emissiveBoost > 0 && material.emissive) {
              const baseColor = material.color || new THREE.Color(0xffffff);
              material.emissive.copy(baseColor).multiplyScalar(0.16);
              material.emissiveIntensity = emissiveBoost;
            }
            return material;
          };
          o.material = Array.isArray(o.material) ? o.material.map(tuneMaterial) : tuneMaterial(o.material);
        }
      }
    });

    if (weapon) {
      const hand = findHand(this.inner);
      attachXianxiaWeapon(hand, weapon, trimColor || 0xd8b04a);
    }

    // Vòng linh khí nhẹ dưới chân theo màu đạo bào/đai
    if (trimColor) {
      const aura = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.5, 28),
        new THREE.MeshBasicMaterial({ color: trimColor, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.04;
      this.group.add(aura);
    }

    this.current = null;
    this.currentAction = null;
    this.isGltf = true;
  }

  _resolve(name) {
    if (this.clips[name]) return [name, 1];
    const fb = {
      attack1: ['run', 1.6], attack2: ['run', 1.7], attack3: ['run', 1.5],
      skill: ['idle', 1], jump: ['walk', 1], fall: ['jump', 0.8], dodge: ['run', 1.8],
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

export function findHand(gltfScene) {
  return gltfScene?.getObjectByName?.('mixamorig:RightHand')
    || gltfScene?.getObjectByName?.('mixamorigRightHand')
    || gltfScene?.getObjectByName?.('hand_R')
    || gltfScene?.getObjectByName?.('Hand_R')
    || null;
}
