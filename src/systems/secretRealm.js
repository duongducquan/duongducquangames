import * as THREE from 'three';
import { Enemy } from '../entities/enemy.js';
import { sfx } from '../core/audio.js';
import { journal } from './progress.js';

// Bí Cảnh (Phó bản thử thách theo đợt trên mỗi đảo)
const REALM_REWARDS = [
  ['hoi_nguyen_dan', 'linh_thao'],
  ['pho_canh_dan', 'ho_than_chung'],
  ['kim_dan_dan', 'tu_linh_ho_lo'],
  ['nguyen_anh_dan', 'cuu_tieu_loi_an'],
  ['hoa_than_dan', 'tinh_tiep'],
  ['luyen_hu_dan', 'long_chau'],
  ['hop_the_dan', 'hac_thach'],
  ['dai_thua_dan', 'tien_don']
];

class SecretRealmManager {
  constructor() {
    this.active = false;
    this.islandKey = null;
    this.timeLeft = 0;
    this.wave = 0;
    this.maxWaves = 3;
    this.enemies = [];
  }

  enter(game, islandKey, islandIdx) {
    if (this.active) {
      game.hud?.toast('Bạn đang trong thử thách Bí Cảnh!');
      return;
    }
    this.active = true;
    this.islandKey = islandKey;
    this.islandIdx = islandIdx;
    this.timeLeft = 90;
    this.wave = 0;
    this.enemies = [];
    sfx('portal');
    game.hud?.toast('🌀 Đã bước vào Bí Cảnh! Diệt hết 3 đợt yêu thú trong 90s!', 'gold');
    this._spawnWave(game);
  }

  _spawnWave(game) {
    this.wave++;
    const p = game.player;
    const isl = game.world.islands.get(this.islandKey);
    const pool = ['so_dao', 'hoang_lang', 'lam_oa', 'son_toc', 'kiem_linh', 'hoa_linh', 'bang_linh', 'ma_tu'];
    const typeKey = pool[Math.min(pool.length - 1, this.islandIdx)];
    const count = this.wave === this.maxWaves ? 4 : 3;

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const x = p.pos.x + Math.cos(ang) * 12;
      const z = p.pos.z + Math.sin(ang) * 12;
      const y = game.world.heightAt(x, z);
      const isBoss = this.wave === this.maxWaves && i === 0;
      const e = new Enemy(game, {
        type: typeKey,
        islandKey: this.islandKey,
        pos: new THREE.Vector3(x, y, z),
        boss: isBoss,
        name: isBoss ? `Thủ Vệ Bí Cảnh (Đợt ${this.wave})` : undefined
      });
      e.respawn = 99999; // không respawn ngoài bí cảnh
      game.enemies.push(e);
      this.enemies.push(e);
    }
    if (isl) {
      game.hud?.centerHint(`BÍ CẢNH · Đợt ${this.wave}/${this.maxWaves} · Còn ${Math.ceil(this.timeLeft)}s`);
    }
  }

  update(dt, game) {
    if (!this.active) return;
    if (game.world.currentKey !== this.islandKey || game.player?.dead) {
      this._abort(game, 'Rời khỏi Bí Cảnh — thử thách kết thúc.');
      return;
    }

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this._abort(game, 'Hết thời gian Bí Cảnh!');
      return;
    }

    const alive = this.enemies.filter((e) => !e.dead);
    game.hud?.centerHint(`BÍ CẢNH · Đợt ${this.wave}/${this.maxWaves} · Quái còn: ${alive.length} · ${Math.ceil(this.timeLeft)}s`);

    if (alive.length === 0) {
      if (this.wave < this.maxWaves) {
        this._spawnWave(game);
      } else {
        this._complete(game);
      }
    }
  }

  _complete(game) {
    this.active = false;
    this.enemies = [];
    game.hud?.centerHint(null);
    const gold = 120 + this.islandIdx * 80;
    const xp = 180 + this.islandIdx * 120;
    game.player.gold += gold;
    game.player.gainXp(xp);
    const rew = REALM_REWARDS[this.islandIdx % REALM_REWARDS.length];
    for (const id of rew) game.addItem(id, 1);
    sfx('quest');
    journal(game, `Chinh phục Bí Cảnh (+${gold} linh thạch, +${xp} linh nghiệm)`);
    game.hud?.toast(`🏆 Hoàn thành Bí Cảnh! +${gold} linh thạch & vật phẩm hiếm!`, 'gold');
  }

  _abort(game, msg) {
    this.active = false;
    for (const e of this.enemies) {
      if (!e.dead) {
        e.dead = true;
        if (e.view?.group) game.scene.remove(e.view.group);
      }
    }
    this.enemies = [];
    game.hud?.centerHint(null);
    game.hud?.toast(msg);
  }
}

export const secretRealm = new SecretRealmManager();
