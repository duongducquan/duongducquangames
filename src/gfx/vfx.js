import * as THREE from 'three';
import { engine } from '../core/engine.js';

class VFXManager {
  constructor() {
    this.items = [];
  }

  _add(mesh, life, updateFn) {
    engine.scene.add(mesh);
    this.items.push({ mesh, life, maxLife: life, update: updateFn });
  }

  spawnRing(pos, color = 0xd8b04a, radius = 3, life = 0.45) {
    const geo = new THREE.RingGeometry(radius * 0.35, radius * 0.5, 24);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y += 0.2;
    mesh.rotation.x = -Math.PI / 2;
    this._add(mesh, life, (dt, t) => {
      const s = 1 + t * 1.6;
      mesh.scale.set(s, s, 1);
      mat.opacity = 1 - t;
    });
  }

  spawnSlash(pos, yaw, color = 0x7fd8ff, life = 0.25) {
    const geo = new THREE.TorusGeometry(1.7, 0.08, 6, 18, Math.PI * 0.95);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y += 1.1;
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = yaw - Math.PI * 0.45;
    mesh.rotation.x = Math.PI / 2 + 0.25;
    this._add(mesh, life, (dt, t) => {
      mesh.scale.setScalar(1 + t * 0.45);
      mat.opacity = 1 - t;
    });
  }

  spawnParticles(pos, color = 0xd8b04a, count = 14, speed = 4, life = 0.6) {
    const group = new THREE.Group();
    group.position.copy(pos);
    const geo = new THREE.SphereGeometry(0.11, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const vels = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      group.add(m);
      const a = Math.random() * Math.PI * 2;
      const up = 0.5 + Math.random() * 1.4;
      vels.push(new THREE.Vector3(Math.cos(a) * speed, up * speed * 0.7, Math.sin(a) * speed));
    }
    this._add(group, life, (dt, t) => {
      for (let i = 0; i < group.children.length; i++) {
        const c = group.children[i];
        c.position.addScaledVector(vels[i], dt);
        vels[i].y -= 6 * dt;
      }
      mat.opacity = 1 - t;
    });
  }

  spawnPillar(pos, color = 0x2ec4b6, radius = 1.4, height = 9, life = 0.8) {
    const geo = new THREE.CylinderGeometry(radius * 0.6, radius, height, 14, 1, true);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y += height * 0.5;
    this._add(mesh, life, (dt, t) => {
      mesh.rotation.y += dt * 4;
      mesh.scale.set(1 + t * 0.4, 1, 1 + t * 0.4);
      mat.opacity = (1 - t) * 0.75;
    });
  }

  spawnProjectile(pos, dir, color = 0xff7744, speed = 22, life = 1.1) {
    const geo = new THREE.SphereGeometry(0.28, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y += 1.2;
    this._add(mesh, life, (dt, t) => {
      mesh.position.addScaledVector(dir, speed * dt);
      mat.opacity = 1 - t * 0.5;
    });
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.life -= dt;
      const t = 1 - Math.max(0, it.life / it.maxLife);
      it.update(dt, t);
      if (it.life <= 0) {
        engine.scene.remove(it.mesh);
        this.items.splice(i, 1);
      }
    }
  }
}

export const vfx = new VFXManager();
