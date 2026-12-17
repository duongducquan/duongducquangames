import * as THREE from 'three';
import { GltfView } from '../gfx/modelview.js';

// Linh thú (cáo) đi theo người chơi. Triệu hồi bằng item linh_thu_cao.
export class Pet {
  constructor(game) {
    this.game = game;
    const gltf = game.glbs?.Fox;
    if (!gltf) return;
    this.view = new GltfView(gltf, { height: 0.9 });
    game.scene.add(this.view.group);
    this.pos = game.player.pos.clone().add(new THREE.Vector3(1.5, 0, 0));
    this.yaw = 0;
    this.dead = false;
    game.hud?.toast('Linh hồ đã theo bên cạnh bạn', 'gold');
  }

  get ok() { return !!this.view; }

  remove() {
    if (this.view) {
      this.game.scene.remove(this.view.group);
      this.view = null;
    }
  }

  update(dt) {
    if (!this.view) return;
    const p = this.game.player;
    const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 2.2) {
      const sp = d > 8 ? 9 : 5.5;
      this.pos.x += (dx / d) * sp * dt;
      this.pos.z += (dz / d) * sp * dt;
      this.yaw = Math.atan2(dx, dz);
    } else if (d > 1.2) {
      // bò sát nấp quanh chủ
      const a = performance.now() * 0.001;
      this.pos.x += Math.cos(a) * dt * 0.4;
      this.pos.z += Math.sin(a) * dt * 0.4;
      this.yaw = Math.atan2(dx, dz);
    }
    const island = this.game.world.currentIsland();
    const gh = island ? island.heightAt(this.pos.x - island.def.center.x, this.pos.z - island.def.center.z) + island.def.center.y : 0;
    this.pos.y = gh;
    this.view.group.position.copy(this.pos);
    this.view.group.rotation.y = this.yaw;
    this.view.play(d > 2.2 ? 'run' : 'idle', 0.25);
    this.view.update(dt);
  }
}
