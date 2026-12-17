import * as THREE from 'three';
import { vfx } from '../gfx/vfx.js';
import { sfx } from '../core/audio.js';
import { REALMS } from './cultivation.js';
import { journal } from './progress.js';

// Hệ thống Độ Kiếp (Thiên Kiếp): kích hoạt khi đột phá lên đại cảnh giới (>= Kim Đan).
// Người chơi phải né các đạo Lôi Kiếp đánh xuống (vòng đỏ báo trước) hoặc dùng Hộ Thân Chung / Độ Kiếp Đan.
class TribulationManager {
  constructor() {
    this.active = false;
    this.wavesLeft = 0;
    this.totalWaves = 0;
    this.timer = 0;
    this.strikes = []; // { pos, timer, maxTime, ringMesh, dmg }
    this.onSuccess = null;
  }

  needsTribulation(nextRealm) {
    return nextRealm >= 2; // Từ Kim Đan trở lên phải Độ Kiếp
  }

  start(game, nextRealm, onSuccess) {
    if (this.active) return;
    this.active = true;
    this.totalWaves = Math.min(7, 2 + nextRealm);
    this.wavesLeft = this.totalWaves;
    this.timer = 2.0;
    this.strikes = [];
    this.onSuccess = onSuccess;

    const rName = REALMS[nextRealm]?.name || 'Cảnh giới mới';
    game.hud?.toast(`⚡ THIÊN KIẾP GIÁNG LÂM! Vượt ${this.totalWaves} đạo lôi kiếp để lên ${rName}!`, 'gold');
    game.hud?.centerHint(`ĐỘ KIẾP (${this.totalWaves} đợt) · Né vòng đỏ bằng Shift/Space hoặc bật Pháp Bảo [R]`);
    sfx('tribulation');
  }

  _spawnStrike(game, pos, dmg) {
    const geo = new THREE.RingGeometry(0.4, 3.6, 28);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff3b30, side: THREE.DoubleSide, transparent: true, opacity: 0.78 });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.18, pos.z);
    game.scene.add(ring);
    this.strikes.push({ pos: pos.clone(), timer: 1.45, maxTime: 1.45, ring, dmg });
  }

  cancel(game, reason = 'Độ kiếp thất bại! Khí huyết suy kiệt, hãy dưỡng thương rồi thử lại.') {
    if (!this.active) return;
    for (const s of this.strikes) game.scene.remove(s.ring);
    this.strikes = [];
    this.active = false;
    this.onSuccess = null;
    game.hud?.centerHint(null);
    game.hud?.toast(reason);
  }

  update(dt, game) {
    if (!this.active) return;
    const p = game.player;
    if (!p || p.dead) {
      this.cancel(game);
      return;
    }

    // Spawn next lightning wave
    if (this.wavesLeft > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.wavesLeft--;
        this.timer = 2.6;
        const count = this.wavesLeft === 0 ? 3 : 2;
        for (let i = 0; i < count; i++) {
          const offset = i === 0
            ? new THREE.Vector3(0, 0, 0)
            : new THREE.Vector3((Math.random() - 0.5) * 10, 0, (Math.random() - 0.5) * 10);
          const target = p.pos.clone().add(offset);
          target.y = game.world.heightAt(target.x, target.z);
          this._spawnStrike(game, target, Math.floor(p.maxHp * 0.28));
        }
      }
    }

    // Update active strikes
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      s.timer -= dt;
      const prog = 1 - Math.max(0, s.timer / s.maxTime);
      s.ring.scale.setScalar(0.5 + prog * 0.5);
      s.ring.material.opacity = 0.35 + prog * 0.6;

      if (s.timer <= 0) {
        game.scene.remove(s.ring);
        this.strikes.splice(i, 1);

        sfx('tribulation');
        vfx.burst(s.pos.clone().setY(s.pos.y + 1), { color: 0xb983ff, count: 22, speed: 7, size: 0.4, life: 0.6 });

        const dist = Math.hypot(p.pos.x - s.pos.x, p.pos.z - s.pos.z);
        if (dist < 3.6) {
          const hasShield = p.buffs?.treasureShield > performance.now() * 0.001;
          const realDmg = hasShield ? Math.floor(s.dmg * 0.4) : s.dmg;
          p.takeDamage(realDmg);
          if (p.dead) {
            this.cancel(game);
            return;
          }
        }
      }
    }

    // Check completion
    if (this.wavesLeft <= 0 && this.strikes.length === 0) {
      this.active = false;
      game.hud?.centerHint(null);
      journal(game, 'Độ Kiếp thành công! Thiên lôi rèn thể, cảnh giới thăng hoa.');
      const cb = this.onSuccess;
      this.onSuccess = null;
      if (cb) cb();
    }
  }
}

export const tribulation = new TribulationManager();
