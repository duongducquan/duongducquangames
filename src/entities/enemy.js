import * as THREE from 'three';
import { Entity } from './entity.js';
import { buildHumanoid } from '../gfx/humanoid.js';
import { buildCreature } from '../gfx/creature.js';
import { GltfView } from '../gfx/modelview.js';
import { vfx } from '../gfx/vfx.js';
import { sfx } from '../core/audio.js';

// Bảng quái: tên, cấp, chỉ số, ngoại hình.
export const ENEMY_TYPES = {
  so_dao:      { name: 'Săn Đạo Tạp Phường', lv: 2, hp: 60, dmg: 8, xp: 26, gold: 8, scale: 1, look: { hair: 'short', robeColor: 0x5a4a3a, weapon: 'saber', skinColor: 0xd8b090 } },
  hoang_lang:  { name: 'Hoang Lang Yêu Thú', lv: 3, hp: 80, dmg: 11, xp: 34, gold: 10, scale: 1.1, monster: true, look: { hair: 'short', robeColor: 0x4a4a52, weapon: 'none', skinColor: 0x8a8a6a, eyeColor: 0xffaa22, monster: true } },
  lam_oa:      { name: 'Lam Oa', lv: 5, hp: 130, dmg: 16, xp: 60, gold: 16, scale: 1, look: { hair: 'long', robeColor: 0x2a5a8a, weapon: 'none', skinColor: 0x9ab8d0, eyeColor: 0x66ccff, monster: true } },
  doc_chau:    { name: 'Độc Châu Nhân', lv: 6, hp: 150, dmg: 19, xp: 72, gold: 18, scale: 1.05, look: { hair: 'bald', robeColor: 0x5a6a3a, weapon: 'staff', skinColor: 0x9ab86a, eyeColor: 0xaaff44, monster: true } },
  son_toc:     { name: ' Sơn Tộc Chiến Sĩ', lv: 7, hp: 190, dmg: 23, xp: 90, gold: 22, scale: 1.25, look: { hair: 'short', robeColor: 0x6a5a4a, weapon: 'spear', skinColor: 0xb8a088, monster: true } },
  kiem_loi:    { name: 'Kiếm Lôi Ảnh', lv: 10, hp: 300, dmg: 34, xp: 160, gold: 40, scale: 1.05, ranged: true, elem: 0xaaddff, look: { hair: 'ponytail', robeColor: 0x8a9ab8, weapon: 'sword', skinColor: 0xcfd8e8 } },
  phong_ien:   { name: 'Phong Diên Điểu Nhân', lv: 12, hp: 350, dmg: 40, xp: 190, gold: 46, scale: 1.1, ranged: true, elem: 0xa0ffcc, look: { hair: 'long', robeColor: 0x4a8a6a, weapon: 'fan', skinColor: 0xb8d0b0, monster: true } },
  hoa_hau:     { name: 'Hỏa Hầu', lv: 15, hp: 520, dmg: 56, xp: 300, gold: 70, scale: 1.15, look: { hair: 'short', robeColor: 0x8a3a2a, weapon: 'saber', skinColor: 0xd88a5a, eyeColor: 0xff6622, monster: true } },
  dien_yen:    { name: 'Điên Yên Pháp Sư', lv: 16, hp: 560, dmg: 62, xp: 330, gold: 76, scale: 1, ranged: true, elem: 0xff8844, look: { hair: 'bun', robeColor: 0xa85a2a, weapon: 'staff', skinColor: 0xe0a878 } },
  hoa_ky_lan:  { name: 'Hỏa Kỳ Lân (Boss)', lv: 18, hp: 2600, dmg: 90, xp: 1200, gold: 300, scale: 1.9, boss: true, look: { hair: 'long', robeColor: 0xa82a1a, weapon: 'saber', skinColor: 0xd86a3a, eyeColor: 0xff4422, monster: true } },
  bang_so:     { name: 'Băng Sư', lv: 20, hp: 780, dmg: 74, xp: 420, gold: 95, scale: 1.15, look: { hair: 'short', robeColor: 0x9ac8e8, weapon: 'spear', skinColor: 0xd0e4f4, monster: true } },
  bang_phong:  { name: 'Băng Phong Linh', lv: 21, hp: 820, dmg: 80, xp: 450, gold: 100, scale: 1, ranged: true, elem: 0x9fd8ff, look: { hair: 'long', robeColor: 0xbfe0f4, weapon: 'fan', skinColor: 0xe0f0fc } },
  bang_giao:   { name: 'Băng Giao Long (Boss)', lv: 23, hp: 4200, dmg: 115, xp: 2000, gold: 480, scale: 2.0, boss: true, look: { hair: 'long', robeColor: 0x6a9ac8, weapon: 'spear', skinColor: 0xaad4ee, eyeColor: 0x66ddff, monster: true } },
  ngu_toc:     { name: 'Ngư Tộc Võ Sĩ', lv: 25, hp: 1100, dmg: 95, xp: 560, gold: 130, scale: 1.1, look: { hair: 'short', robeColor: 0x2a7a9a, weapon: 'spear', skinColor: 0x8ac8d8, monster: true } },
  xia_phu:     { name: 'Xà Phu Pháp Sư', lv: 26, hp: 1200, dmg: 102, xp: 600, gold: 140, scale: 1.05, ranged: true, elem: 0x7fe0d8, look: { hair: 'bun', robeColor: 0x3a8a7a, weapon: 'staff', skinColor: 0x9ad8c8, eyeColor: 0x44ffcc, monster: true } },
  xa_vuong:    { name: 'Xà Phu Vương (Boss)', lv: 28, hp: 6200, dmg: 145, xp: 3000, gold: 700, scale: 2.1, boss: true, look: { hair: 'long', robeColor: 0x2a6a5a, weapon: 'spear', skinColor: 0x7ac8a8, eyeColor: 0x44ffaa, monster: true } },
  ma_linh:     { name: 'Ma Linh', lv: 30, hp: 1500, dmg: 120, xp: 750, gold: 175, scale: 1.05, look: { hair: 'long', robeColor: 0x2a1a3a, weapon: 'saber', skinColor: 0x6a5a7a, eyeColor: 0xcc44ff, monster: true } },
  hac_ien:     { name: 'Hắc Diên Yêu Sư', lv: 31, hp: 1650, dmg: 130, xp: 800, gold: 185, scale: 1.1, ranged: true, elem: 0xa84cff, look: { hair: 'bun', robeColor: 0x3a2a4a, weapon: 'staff', skinColor: 0x8a7a9a } },
  ma_quan:     { name: 'Ma Quân Hắc Ảnh (Boss)', lv: 33, hp: 8500, dmg: 180, xp: 4200, gold: 1000, scale: 2.2, boss: true, look: { hair: 'long', robeColor: 0x1a0a2a, weapon: 'saber', skinColor: 0x5a4a6a, eyeColor: 0xff2244, monster: true } },
  thien_binh:  { name: 'Thiên Binh Kim Giáp', lv: 35, hp: 2100, dmg: 155, xp: 1000, gold: 240, scale: 1.15, look: { hair: 'bun', robeColor: 0xd8b04a, weapon: 'spear', skinColor: 0xe8d8b8 } },
  kim_lung:    { name: 'Kim Lũng Vệ', lv: 36, hp: 2300, dmg: 165, xp: 1100, gold: 260, scale: 1.1, ranged: true, elem: 0xffd24a, look: { hair: 'short', robeColor: 0xc8a038, weapon: 'sword', skinColor: 0xf0e0b8 } },
  thien_tuong: { name: 'Thiên Tướng Trấn Thủ (Boss)', lv: 38, hp: 13000, dmg: 230, xp: 8000, gold: 2000, scale: 2.4, boss: true, look: { hair: 'bun', robeColor: 0xfff0c0, weapon: 'sword', skinColor: 0xf8ecd0, eyeColor: 0xffd24a } }
};

function hpBar() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 16;
  const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.6, 0.2, 1);
  sp.position.y = 2.35;
  return { sprite: sp, cv, tex };
}

export class Enemy extends Entity {
  constructor(game, typeKey, x, z, boss = false) {
    super();
    const t = ENEMY_TYPES[typeKey];
    this.game = game;
    this.typeKey = typeKey;
    this.def = t;
    this.name = t.name;
    this.level = t.lv;
    this.maxHp = t.hp;
    this.hp = t.hp;
    this.atk = t.dmg;
    this.def = t.lv * 1.2;
    this.xpReward = t.xp;
    this.goldReward = t.gold;
    this.boss = !!t.boss;
    this.aggroR = this.boss ? 16 : 14;
    this.atkR = 2.6;
    this.speed = this.boss ? 4.4 : 4.8;
    this.atkCd = 0;
    this.skillCd = 6;
    this.home = new THREE.Vector3(x, 0, z);
    this.wanderT = 0;
    this.wanderDir = new THREE.Vector3();
    this.state = 'idle';
    this.respawn = 0;
    const quad = t.look?.monster || t.monster;
    const isDragon = typeKey === 'bang_giao' || typeKey === 'xa_vuong';
    const isQilin = typeKey === 'hoa_ky_lan';
    const isDemonBoss = typeKey === 'ma_quan';
    const isHeavenBoss = typeKey === 'thien_tuong';

    let gltf = null;
    if (isDragon) gltf = game.glbs?.boss_dragon;
    else if (isQilin) gltf = game.glbs?.boss_qilin;
    else if (isDemonBoss) gltf = game.glbs?.boss_demon_lord;
    else if (isHeavenBoss) gltf = game.glbs?.boss_heaven_general || game.glbs?.Soldier;
    else if (quad) gltf = game.glbs?.beast_wolf || null;
    else gltf = game.glbs?.Soldier || game.glbs?.CesiumMan || null;

    if (gltf) {
      this.view = new GltfView(gltf, {
        height: (quad ? 1.15 : 1.72) * t.scale,
        yawFix: gltf === game.glbs?.Soldier ? Math.PI : 0,
        robeColor: t.look?.robeColor,
        trimColor: t.look?.eyeColor || 0xd8b04a,
        weapon: t.look?.weapon
      });
    } else if (isDragon || isQilin || isDemonBoss || isHeavenBoss || quad) {
      const kind = isDragon ? 'dragon' : isQilin ? 'qilin' : isDemonBoss ? 'demon_lord' : isHeavenBoss ? 'heaven_general' : 'wolf';
      this.view = buildCreature(kind, { scale: t.scale, color: t.look?.robeColor || 0x7a4a3a, eyeColor: t.look?.eyeColor || 0xffaa22 });
    } else {
      this.view = buildHumanoid(Object.assign({ scale: t.scale }, t.look, { monster: false })).view;
    }
    game.scene.add(this.view.group);
    const bar = hpBar();
    this.hpBar = bar;
    this.view.group.add(bar.sprite);
    this.drawHpBar();
    this.pos.set(x, 0, z);
  }

  drawHpBar() {
    const ctx = this.hpBar.cv.getContext('2d');
    ctx.clearRect(0, 0, 128, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, 128, 16);
    const k = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = this.boss ? '#e04a3a' : '#c05040';
    ctx.fillRect(2, 2, 124 * k, 12);
    this.hpBar.tex.needsUpdate = true;
  }

  update(dt, player) {
    if (this.respawn > 0) {
      this.respawn -= dt;
      if (this.respawn <= 0) this.revive();
      return;
    }
    if (this.dead) return;
    this.atkCd -= dt;
    this.skillCd -= dt;
    const d2 = this.dist2To(player.pos);
    const island = this.game.world.currentIsland();
    const gh = island ? island.heightAt(this.pos.x - island.def.center.x, this.pos.z - island.def.center.z) + island.def.center.y : 0;

    if (this.state === 'idle') {
      if (d2 < this.aggroR * this.aggroR && !player.dead) {
        this.state = 'chase';
        if (this.boss) { this.game.hud.bossBar(this.name, 1); sfx('die'); }
      } else {
        // đi dạo quanh home
        this.wanderT -= dt;
        if (this.wanderT <= 0) {
          this.wanderT = 2 + Math.random() * 4;
          const a = Math.random() * Math.PI * 2;
          this.wanderDir.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(Math.random() < 0.5 ? 0 : 0.6);
        }
        const nx = this.pos.x + this.wanderDir.x * dt * this.speed * 0.4;
        const nz = this.pos.z + this.wanderDir.z * dt * this.speed * 0.4;
        if (Math.hypot(nx - this.home.x, nz - this.home.z) < 12) { this.pos.x = nx; this.pos.z = nz; }
        if (this.wanderDir.lengthSq() > 0.01) this.yaw = Math.atan2(this.wanderDir.x, this.wanderDir.z);
      }
    } else if (this.state === 'chase') {
      if (player.dead || d2 > (this.aggroR + 14) ** 2) {
        this.state = 'idle';
        if (this.boss) this.game.hud.bossBar(null);
      } else {
        this.faceTo(player.pos, dt, 8);
        const dist = Math.sqrt(d2);
        if (this.def.ranged) {
          if (dist > 14) this._moveToward(player, dt, gh);
          else if (this.atkCd <= 0) { this._shoot(player); this.atkCd = 2.4; }
        } else {
          if (dist > this.atkR) this._moveToward(player, dt, gh);
          else if (this.atkCd <= 0) { this._melee(player); this.atkCd = 1.7; }
        }
        if (this.boss && this.skillCd <= 0) { this._slam(); this.skillCd = 8; }
      }
    }

    this.pos.y = gh;
    this.game.world.clampToIsland?.(this.pos, 0.5 * (this.def.scale || 1));
    this.view.group.position.copy(this.pos);
    this.view.group.rotation.y = this.yaw;
    // anim
    if (this.state === 'chase' && !this.def.ranged) this.view.play(Math.sqrt(d2) > this.atkR ? 'run' : 'idle', 0.25);
    else if (this.state === 'chase') this.view.play(Math.sqrt(d2) > 14 ? 'run' : 'idle', 0.25);
    else this.view.play('idle', 0.4);
    this.view.update(dt);
    this.hpBar.sprite.visible = this.hp < this.maxHp;
  }

  _moveToward(player, dt, gh) {
    const dir = new THREE.Vector3(player.pos.x - this.pos.x, 0, player.pos.z - this.pos.z).normalize();
    this.pos.addScaledVector(dir, this.speed * dt);
    this.yaw = Math.atan2(dir.x, dir.z);
  }

  _melee(player) {
    this.view.play('attack1', 0.08);
    setTimeout(() => {
      if (this.dead || this.state !== 'chase') return;
      const dist = Math.sqrt(this.dist2To(player.pos));
      if (dist < this.atkR + 1.2) {
        vfx.slash(this.pos, this.yaw, { color: 0xff8a6a, range: 2.6 });
        player.takeDamage(this.atk);
      }
    }, 350);
  }

  _shoot(player) {
    this.view.play('skill', 0.1);
    sfx('cast');
    const from = this.pos.clone(); from.y += 1.4;
    const to = player.pos.clone(); to.y += 1.2;
    const elem = this.def.elem || 0xff6644;
    vfx.projectile(from, to.sub(from), {
      color: elem, size: 0.4, speed: 16, life: 2,
      onTick: (p) => {
        const d2 = p.distanceToSquared(player.pos.clone().setY(player.pos.y + 1));
        if (d2 < 2.2) { player.takeDamage(this.atk * 0.9); return false; }
        return true;
      },
      onEnd: (p) => vfx.burst(p, { color: elem, count: 14, speed: 4, size: 0.35, life: 0.5 })
    });
  }

  _slam() {
    // Boss: báo trước bằng vòng đỏ 1.1s rồi đập đất AoE để người chơi có thể né
    sfx('thunder');
    const center = this.pos.clone();
    const warnGeo = new THREE.RingGeometry(0.6, 8.8, 32);
    const warnMat = new THREE.MeshBasicMaterial({ color: 0xff3322, side: THREE.DoubleSide, transparent: true, opacity: 0.55 });
    const warnRing = new THREE.Mesh(warnGeo, warnMat);
    warnRing.rotation.x = -Math.PI / 2;
    warnRing.position.set(center.x, center.y + 0.18, center.z);
    this.game.scene.add(warnRing);

    const player = this.game.player;
    setTimeout(() => {
      this.game.scene.remove(warnRing);
      if (this.dead) return;
      vfx.ring(center.clone(), { color: 0xffaa44, r1: 9, life: 0.7 });
      vfx.burst(center.clone(), { color: 0xffaa44, count: 40, speed: 9, size: 0.5, life: 0.8 });
      const d = Math.hypot(player.pos.x - center.x, player.pos.z - center.z);
      if (d < 9 && !player.flying) player.takeDamage(this.atk * 1.5);
    }, 1100);
  }

  takeDamage(amount, game) {
    const dmg = super.takeDamage(amount);
    this.drawHpBar();
    if (this.state === 'idle') this.state = 'chase';
    if (this.dead) this.die(game);
    return dmg;
  }

  die(game) {
    sfx('die');
    this.view.play('die', 0.1);
    this.game.hud.bossBar(null);
    vfx.burst(this.pos.clone().setY(this.pos.y + 1), { color: 0xff6666, count: 26, speed: 5, size: 0.4, life: 0.7 });
    setTimeout(() => { if (this.dead) this.view.group.visible = false; }, 1600);
    // thưởng
    game.player.gainXp(this.xpReward);
    game.player.gold += this.goldReward;
    game.hud.float(this.pos, `+${this.xpReward} linh nghiệm  +${this.goldReward} linh thạch`, 'heal');
    game.onEnemyKilled(this);
    this.respawn = this.boss ? 200 : 30 + Math.random() * 20;
    this.hpBar.sprite.visible = false;
    // rơi vật phẩm
    if (Math.random() < 0.25 || this.boss) {
      const drops = ['hoi_nguyen_dan', 'huy_linh_dan'];
      const item = drops[Math.floor(Math.random() * drops.length)];
      game.hud.toast(`Nhặt được ${game.ITEMS[item].name}`);
      game.addItem(item, this.boss ? 2 : 1);
    }
  }

  revive() {
    this.dead = false;
    this.hp = this.maxHp;
    this.state = 'idle';
    this.pos.copy(this.home);
    this.view.group.visible = true;
    this.view.play('idle', 0.01);
    this.drawHpBar();
  }
}
