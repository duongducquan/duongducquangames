import * as THREE from 'three';
import { engine } from '../core/engine.js';

// Texture sprite particle: ưu tiên PNG thật trong /fx (Kenney Particle Pack, CC0),
// fallback gradient canvas nếu file chưa tải xong / lỗi.
const FX_FILES = {
  soft: 'circle_01.png',      // chấm tròn mềm (mặc định)
  fire: 'fire_01.png',        // lửa
  flame: 'flame_01.png',      // ngọn lửa nhỏ
  smoke: 'smoke_01.png',      // khói
  spark: 'spark_01.png',      // tia lửa
  magic: 'magic_01.png',      // phép thuật / linh lực
  star: 'star_01.png',        // tinh tinh
  ice: 'star_03.png',         // băng
  ring: 'circle_03.png'       // vòng năng lượng
};
const _fxCache = new Map();
let _fallbackTex = null;
function fallbackTex() {
  if (_fallbackTex) return _fallbackTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  _fallbackTex = new THREE.CanvasTexture(cv);
  return _fallbackTex;
}

export function fxTex(kind = 'soft') {
  if (_fxCache.has(kind)) return _fxCache.get(kind);
  const file = FX_FILES[kind] || FX_FILES.soft;
  const tex = new THREE.CanvasTexture(fallbackTex().image);
  tex.colorSpace = THREE.SRGBColorSpace;
  new THREE.TextureLoader().load(
    `fx/${file}`,
    loaded => {
      tex.image = loaded.image;
      tex.needsUpdate = true;
      loaded.dispose();
    },
    undefined,
    () => { /* lỗi giữ fallback */ }
  );
  _fxCache.set(kind, tex);
  return tex;
}

// alias cũ — mọi chỗ gọi spriteTex() giờ nhận texture PNG thật
function spriteTex() { return fxTex('soft'); }

const addMat = (color, opts = {}) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity: opts.opacity ?? 0.9,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
});

export class VFX {
  constructor(scene = null) {
    this._scene = scene;
    this.effects = [];
    this.maxEffects = 140;
  }

  // singleton dùng scene chung của engine
  get scene() { return this._scene ?? engine.scene; }
  set scene(v) { this._scene = v; }

  _add(effect) {
    effect.scene = this.scene;
    if (this.effects.length > this.maxEffects) { effect.dispose(); return; }
    this.effects.push(effect);
  }

  // Bùng nổ hạt
  burst(pos, { color = 0xffcc66, count = 30, speed = 6, size = 0.5, life = 0.8, gravity = -6, spread = 1, dir = null, sprite = 'soft' } = {}) {
    const n = Math.min(count, 90);
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(n * 3);
    const vel = [];
    for (let i = 0; i < n; i++) {
      positions[i * 3] = pos.x; positions[i * 3 + 1] = pos.y; positions[i * 3 + 2] = pos.z;
      let v;
      if (dir) {
        v = dir.clone().multiplyScalar(speed * (0.5 + Math.random() * 0.5));
        v.x += (Math.random() - 0.5) * speed * spread * 0.5;
        v.y += (Math.random() - 0.5) * speed * spread * 0.5;
        v.z += (Math.random() - 0.5) * speed * spread * 0.5;
      } else {
        v = new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.2, (Math.random() - 0.5) * 2)
          .normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      }
      vel.push(v);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pmat = new THREE.PointsMaterial({
      color, size, map: fxTex(sprite), transparent: true, opacity: 1,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const points = new THREE.Points(geo, pmat);
    this.scene.add(points);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = 1 - t / life;
        if (k <= 0) return false;
        pmat.opacity = k;
        const arr = geo.attributes.position.array;
        for (let i = 0; i < n; i++) {
          vel[i].y += gravity * dt;
          arr[i * 3] += vel[i].x * dt;
          arr[i * 3 + 1] += vel[i].y * dt;
          arr[i * 3 + 2] += vel[i].z * dt;
        }
        geo.attributes.position.needsUpdate = true;
        return true;
      },
      dispose() { this.scene.remove(points); geo.dispose(); pmat.dispose(); }
    });
  }

  // Vòng xung kích lan tỏa
  ring(pos, { color = 0xffcc66, r0 = 0.5, r1 = 6, life = 0.5 } = {}) {
    const geo = new THREE.RingGeometry(0.8, 1, 40);
    const m = addMat(color);
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(pos);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y += 0.15;
    this.scene.add(mesh);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = t / life;
        if (k >= 1) return false;
        mesh.scale.setScalar(r0 + (r1 - r0) * k);
        m.opacity = 0.9 * (1 - k);
        return true;
      },
      dispose() { this.scene.remove(mesh); geo.dispose(); m.dispose(); }
    });
  }

  // Tia năng lượng
  beam(from, to, { color = 0x66ccff, width = 0.25, life = 0.35 } = {}) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(width, width, len, 8, 1, true);
    const m = addMat(color, { opacity: 0.85 });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(from).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    this.scene.add(mesh);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = t / life;
        if (k >= 1) return false;
        m.opacity = 0.85 * (1 - k);
        mesh.scale.x = mesh.scale.z = 1 + k * 1.5;
        return true;
      },
      dispose() { this.scene.remove(mesh); geo.dispose(); m.dispose(); }
    });
  }

  // Kiếm khí chém cung trước mặt
  slash(pos, yaw, { color = 0xaaddff, range = 3.2, life = 0.28 } = {}) {
    const geo = new THREE.TorusGeometry(range * 0.62, 0.05 + range * 0.02, 6, 24, Math.PI * 1.1);
    const m = addMat(color);
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(pos);
    mesh.position.y += 1.2;
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = yaw;
    mesh.rotation.z = -Math.PI * 0.55;
    mesh.rotation.x = Math.PI / 2;
    this.scene.add(mesh);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = t / life;
        if (k >= 1) return false;
        m.opacity = 0.95 * (1 - k);
        mesh.rotation.y = yaw + k * 0.9;
        mesh.scale.setScalar(0.8 + k * 0.7);
        return true;
      },
      dispose() { this.scene.remove(mesh); geo.dispose(); m.dispose(); }
    });
  }

  // Thiên lôi giáng xuống
  lightning(pos, { color = 0xaaddff, life = 0.4 } = {}) {
    const group = new THREE.Group();
    const top = new THREE.Vector3(pos.x, pos.y + 26, pos.z);
    const segs = 7;
    let prev = top;
    for (let i = 1; i <= segs; i++) {
      const p = new THREE.Vector3(
        pos.x + (Math.random() - 0.5) * 3 * (1 - i / segs),
        top.y + (pos.y - top.y) * (i / segs),
        pos.z + (Math.random() - 0.5) * 3 * (1 - i / segs)
      );
      const g = new THREE.BufferGeometry().setFromPoints([prev, p]);
      group.add(new THREE.Line(g, addMat(color)));
      prev = p;
    }
    const flash = new THREE.Mesh(new THREE.RingGeometry(0.5, 2.2, 24), addMat(color));
    flash.rotation.x = -Math.PI / 2;
    flash.position.copy(pos); flash.position.y += 0.2;
    group.add(flash);
    this.scene.add(group);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = t / life;
        if (k >= 1) return false;
        group.visible = Math.random() > 0.25;
        group.traverse(o => { if (o.material) o.material.opacity = 1 - k; });
        return true;
      },
      dispose() {
        this.scene.remove(group);
        group.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
      }
    });
  }

  // Cột sáng (đột phá, dịch chuyển)
  pillar(pos, { color = 0xffe9a0, h = 10, life = 1.4 } = {}) {
    const geo = new THREE.CylinderGeometry(1.1, 1.6, h, 16, 1, true);
    const m = addMat(color, { opacity: 0.7 });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(pos);
    mesh.position.y += h / 2;
    this.scene.add(mesh);
    const m2 = addMat(color, { opacity: 0.35 });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, h, 12, 1, true), m2);
    core.position.copy(mesh.position);
    this.scene.add(core);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = t / life;
        if (k >= 1) return false;
        m.opacity = 0.7 * (1 - k);
        m2.opacity = 0.35 * (1 - k);
        mesh.rotation.y += dt * 2;
        core.rotation.y -= dt * 3;
        return true;
      },
      dispose() {
        this.scene.remove(mesh); this.scene.remove(core);
        geo.dispose(); m.dispose(); core.geometry.dispose(); m2.dispose();
      }
    });
  }

  // Trận pháp trên đất — trả về handle để caller gây damage theo tick
  formation(pos, { color = 0xff8844, r = 5, life = 6 } = {}) {
    const group = new THREE.Group();
    group.position.copy(pos);
    group.position.y += 0.12;
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(r * 0.92, r, 48), addMat(color, { opacity: 0.8 }));
    ring1.rotation.x = -Math.PI / 2;
    group.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(r * 0.55, r * 0.6, 6), addMat(color, { opacity: 0.6 }));
    ring2.rotation.x = -Math.PI / 2;
    group.add(ring2);
    const runes = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rune = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.16, r * 0.16), addMat(color, { opacity: 0.9 }));
      rune.rotation.x = -Math.PI / 2;
      rune.position.set(Math.cos(a) * r * 0.76, 0.02, Math.sin(a) * r * 0.76);
      group.add(rune);
      runes.push(rune);
    }
    this.scene.add(group);
    const handle = { pos: pos.clone(), r, alive: true };
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        if (t >= life) { handle.alive = false; return false; }
        ring2.rotation.z += dt * 1.5;
        for (const rune of runes) rune.rotation.z -= dt * 2;
        ring1.material.opacity = 0.55 + Math.sin(t * 6) * 0.25;
        return true;
      },
      dispose() {
        this.scene.remove(group);
        group.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
      }
    });
    return handle;
  }

  // Đạn linh lực bay thẳng — caller xử lý va chạm qua onTick
  projectile(from, dir, { color = 0xff7733, size = 0.35, speed = 20, life = 2.2, onTick = null, onEnd = null } = {}) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: spriteTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sprite.scale.setScalar(size * 3);
    sprite.position.copy(from);
    this.scene.add(sprite);
    const v = dir.clone().normalize().multiplyScalar(speed);
    const pos = from.clone();
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        if (t >= life) { onEnd && onEnd(pos); return false; }
        v.y -= 2 * dt;
        pos.addScaledVector(v, dt);
        sprite.position.copy(pos);
        const alive = onTick ? onTick(pos, dt) : true;
        if (alive === false) { onEnd && onEnd(pos); return false; }
        return true;
      },
      dispose() { this.scene.remove(sprite); sprite.material.dispose(); }
    });
  }

  // Hào quang lơ lửng (vật phẩm, điểm nhấn)
  glow(pos, { color = 0xffe9a0, size = 0.8, life = 1.5, rise = 1.2 } = {}) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: spriteTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sprite.scale.setScalar(size);
    sprite.position.copy(pos);
    this.scene.add(sprite);
    let t = 0;
    this._add({
      update(dt) {
        t += dt;
        const k = t / life;
        if (k >= 1) return false;
        sprite.material.opacity = 1 - k;
        sprite.position.y += rise * dt;
        return true;
      },
      dispose() { this.scene.remove(sprite); sprite.material.dispose(); }
    });
  }

  update(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      if (e.update(dt) === false) {
        e.dispose();
        this.effects.splice(i, 1);
      }
    }
  }

  clear() {
    for (const e of this.effects) e.dispose();
    this.effects.length = 0;
  }
}

export const vfx = new VFX(null);
