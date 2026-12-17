import * as THREE from 'three';
import { GltfView } from '../gfx/modelview.js';
import { sfx } from '../core/audio.js';

export const PET_SPECIES = {
  fox: { name: 'Cửu Vĩ Linh Hồ', icon: '🦊', color: 0xe88a4a, desc: 'Linh hồ thông minh, tăng linh lực và công kích cho chủ nhân.' },
  crane: { name: 'Thanh Vân Tiên Hạc', icon: '🦢', color: 0xe8f4ff, desc: 'Tiên hạc thanh cao, tăng khí huyết và tốc độ hồi phục.' },
  tiger: { name: 'Bạch Hổ Chiến Linh', icon: '🐯', color: 0xd8b04a, desc: 'Thần thú chiến đấu, gia tăng mạnh công kích.' }
};

export class Pet {
  constructor(game, savedPet = null) {
    this.game = game;
    this.species = savedPet?.species || 'fox';
    this.level = savedPet?.level || 1;
    this.xp = savedPet?.xp || 0;
    this.hunger = savedPet?.hunger ?? 100;

    const gltf = game.glbs?.Fox;
    if (gltf) {
      this.view = new GltfView(gltf, { height: 0.9 });
    } else {
      // Fallback procedural 3D spirit pet
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: PET_SPECIES[this.species]?.color || 0xe88a4a, roughness: 0.6 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat);
      body.position.y = 0.4;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat);
      head.position.set(0, 0.58, 0.28);
      g.add(body, head);
      this.view = { group: g, play() {}, update() {} };
    }
    game.scene.add(this.view.group);
    this.pos = game.player.pos.clone().add(new THREE.Vector3(1.5, 0, 0));
    this.yaw = 0;
    this.dead = false;
    game.player?.refreshStats?.();
    if (!savedPet) game.hud?.toast(`${PET_SPECIES[this.species].icon} ${PET_SPECIES[this.species].name} đã theo bên cạnh bạn`, 'gold');
  }

  get ok() { return !!this.view; }

  xpNeed() { return 40 + this.level * 30; }

  bonus() {
    return {
      hp: this.level * 25 + (this.species === 'crane' ? 40 : 0),
      mp: this.level * 15 + (this.species === 'fox' ? 30 : 0),
      atk: this.level * 4 + (this.species === 'tiger' ? 12 : 0)
    };
  }

  setSpecies(sp) {
    if (!PET_SPECIES[sp]) return;
    this.species = sp;
    this.game.player?.refreshStats?.();
    sfx('quest');
    this.game.hud?.toast(`Đã đổi linh thú đồng hành: ${PET_SPECIES[sp].name}`, 'gold');
  }

  feed(itemId = 'linh_thao') {
    const p = this.game.player;
    if (!p || !(p.inventory[itemId] > 0)) {
      this.game.hud?.toast('Không đủ Linh Thảo để cho linh thú ăn.');
      return false;
    }
    p.inventory[itemId]--;
    if (p.inventory[itemId] <= 0) delete p.inventory[itemId];
    this.hunger = Math.min(100, this.hunger + 35);
    this.xp += 25;
    let leveled = false;
    while (this.xp >= this.xpNeed()) {
      this.xp -= this.xpNeed();
      this.level++;
      leveled = true;
    }
    p.refreshStats();
    sfx(leveled ? 'levelup' : 'pickup');
    this.game.hud?.toast(
      leveled ? `🎉 Linh thú thăng cấp ${this.level}!` : `Linh thú vui vẻ ăn Linh Thảo (+25 EXP)`,
      leveled ? 'gold' : ''
    );
    return true;
  }

  serialize() {
    return { species: this.species, level: this.level, xp: this.xp, hunger: this.hunger };
  }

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
