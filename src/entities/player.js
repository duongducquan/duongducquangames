import * as THREE from 'three';
import { Entity } from './entity.js';
import { buildHumanoid } from '../gfx/humanoid.js';
import { GltfView } from '../gfx/modelview.js';
import { vfx } from '../gfx/vfx.js';
import { input } from '../core/input.js';
import { net } from '../core/net.js';
import { sfx } from '../core/audio.js';
import { statsFor, gainXp, xpNeed, canBreakthrough, breakthroughPill, realmLabel, REALMS } from '../systems/cultivation.js';
import { ITEMS } from '../systems/items.js';
import { SKILLS, tryCast } from '../combat/skills.js';
import { hitArc, areaDamage } from '../combat/combat.js';
import { tribulation } from '../systems/tribulation.js';

const GRAV = -22;

export class Player extends Entity {
  constructor(game, look, saved = null) {
    super();
    this.game = game;
    this.look = look;
    const female = look?.gender === 'female';
    const humanGltf = (female ? game.glbs?.nu || game.glbs?.hero_female : game.glbs?.nam || game.glbs?.hero_male)
      || game.glbs?.Soldier || game.glbs?.CesiumMan;
    if (humanGltf) {
      this.view = new GltfView(humanGltf, {
        height: look?.gender === 'female' ? 1.66 : 1.75,
        yawFix: humanGltf === game.glbs?.Soldier ? Math.PI : 0,
        animMap: humanGltf === game.glbs?.nam || humanGltf === game.glbs?.nu ? { idle: 'idle', run: 'run', walk: 'walk' }
          : humanGltf === game.glbs?.CesiumMan ? { '': 'walk' } : null,
        // Keep the GLB's authored PBR material colors.
        robeColor: look?.robeColor,
        trimColor: look?.trimColor,
        weapon: look?.weapon || 'sword'
      });
    } else {
      this.view = buildHumanoid({ ...look, scale: 1 }).view;
    }
    game.scene.add(this.view.group);

    this.state = saved?.state || { realm: 0, lv: 0, xp: 0 };
    this.gold = saved?.gold ?? 30;
    this.inventory = saved?.inventory || { hoi_nguyen_dan: 3, pho_canh_dan: 1 };
    this.equipment = saved?.equipment || { weapon: 'thiet_kiem', armor: 'bu_doi', treasure: null };
    this.buffs = {}; // {fire: expiryTime}
    this.cds = new Array(8).fill(0);
    this.treasureCd = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.attackTimer = 0;
    this.skillTimer = 0;
    this.dodgeTimer = 0;
    this.iframes = 0;
    this.flying = false;
    this.flyVy = 0;
    this.meditating = false;
    this.dead = false;
    this.deathTimer = 0;
    this.moveTarget = null;   // click-to-move: {x, z} điểm đến
    this.attackTarget = null; // địch được click: đi tới rồi đánh
    this.pendingAttack = false;
    this.autoRun = false;
    this.islandKey = saved?.island || 'tantu';

    // ngự kiếm: lưỡi kiếm dưới chân khi bay
    this.swordMount = new THREE.Group();
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.05, 2.2),
      new THREE.MeshPhongMaterial({ color: 0xcfd6e0, emissive: 0x2a4a6a, shininess: 120 })
    );
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 4), blade.material);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = -1.3;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.1), new THREE.MeshLambertMaterial({ color: 0xd8b04a }));
    guard.position.z = 0.9;
    this.swordMount.add(blade, tip, guard);
    this.swordMount.visible = false;
    game.scene.add(this.swordMount);

    this.refreshStats();
    this.hp = saved?.hp ?? this.maxHp;
    this.mp = saved?.mp ?? this.maxMp;
  }

  refreshStats() {
    const s = statsFor(this.state);
    const w = ITEMS[this.equipment.weapon];
    const a = ITEMS[this.equipment.armor];
    const tr = ITEMS[this.equipment.treasure];
    const petBonus = this.game.pet?.bonus?.() || { hp: 0, mp: 0, atk: 0 };
    this.maxHp = s.maxHp + petBonus.hp;
    this.maxMp = s.maxMp + (tr?.mpBonus || 0) + petBonus.mp;
    this.atk = s.atk + (w?.atk || 0) + (tr?.atk || 0) + petBonus.atk;
    this.def = s.def + (a?.def || 0) + (tr?.def || 0);
    this.speed = s.speed;
    this.level = this.state.realm + 1;
  }

  get realmMult() { return Math.pow(1.85, this.state.realm) * (1 + this.state.lv * 0.12); }

  skillMult() {
    let m = 1 + this.state.realm * 0.22;
    const t = performance.now() / 1000;
    for (const k in this.buffs) if (this.buffs[k] > t) m *= 1.3;
    return m;
  }

  gainXp(amount) {
    const leveled = gainXp(this.state, amount);
    if (leveled) {
      this.refreshStats();
      this.hp = this.maxHp; this.mp = this.maxMp;
      sfx('levelup');
      this.game.hud.toast(`Tăng tầng ${REALMS[this.state.realm].name} tầng ${this.state.lv + 1}!`, 'gold');
      vfx.burst(this.pos.clone().setY(this.pos.y + 1), { color: 0xffe9a0, count: 40, speed: 5, size: 0.5, life: 1 });
    }
  }

  usePill(itemId) {
    const it = ITEMS[itemId];
    if (!it || !it.use) return false;
    if (it.use.hp) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * it.use.hp);
    if (it.use.mp) this.mp = Math.min(this.maxMp, this.mp + this.maxMp * it.use.mp);
    if (it.use.buff) this.buffs[it.use.buff] = performance.now() / 1000 + (it.use.time || 60);
    return true;
  }

  breakthrough() {
    const has = id => (this.inventory[id] || 0) > 0;
    const st = canBreakthrough(this.state, has);
    if (st !== 'ok') {
      const why = { level: 'Còn tầng chưa full', xp: 'Chưa đủ linh nghiệm', pill: `Cần ${breakthroughPill(this.state) ? ITEMS[breakthroughPill(this.state)].name : '?'}`, apex: 'Đã ở đỉnh Tiên Nhân' }[st];
      this.game.hud.toast('Đột phá thất bại: ' + why);
      return false;
    }
    const pill = breakthroughPill(this.state);
    const finishBreakthrough = () => {
      if (pill && this.inventory[pill] > 0) this.inventory[pill]--;
      this.state.realm++;
      this.state.lv = 0;
      this.state.xp = 0;
      this.refreshStats();
      this.hp = this.maxHp; this.mp = this.maxMp;
      sfx('breakthrough');
      vfx.pillar(this.pos.clone(), { color: 0xffe9a0, h: 16, life: 2 });
      vfx.ring(this.pos.clone(), { color: 0xffe9a0, r1: 12, life: 1 });
      this.game.hud.breakthroughFlash();
      this.game.hud.toast(`ĐỘT PHÁ! Bước vào ${REALMS[this.state.realm].name}!`, 'gold');
      if (this.state.realm === 1) this.game.hud.toast('Đã mở Ngự Kiếm Phi Hành (phím F)', 'gold');
      this.game.hud.refreshPanels();
    };

    if (tribulation.needsTribulation(this.state.realm + 1)) {
      if (tribulation.active) {
        this.game.hud.toast('Đang trong quá trình Độ Kiếp!');
        return false;
      }
      this.game.hud.togglePanel(null);
      tribulation.start(this.game, this.state.realm + 1, finishBreakthrough);
      return true;
    }

    finishBreakthrough();
    return true;
  }

  castTreasure() {
    const tid = this.equipment.treasure;
    const it = tid ? ITEMS[tid] : null;
    if (!it) {
      this.game.hud.toast('Chưa trang bị Pháp Bảo (tìm trong Bí Cảnh hoặc Túi đồ).');
      return;
    }
    if (this.treasureCd > 0) {
      this.game.hud.toast(`Pháp Bảo đang hồi (${Math.ceil(this.treasureCd)}s).`);
      return;
    }
    this.treasureCd = it.cd || 15;
    sfx('treasure');
    const t = performance.now() / 1000;
    if (it.treasureEffect === 'shield') {
      this.buffs.treasureShield = t + 6;
      vfx.ring(this.pos.clone(), { color: 0xd8b04a, r1: 3.5, life: 0.9 });
      this.game.hud.toast('🔔 Kim Chung Hộ Thể! Giảm 50% sát thương trong 6s', 'gold');
    } else if (it.treasureEffect === 'mana') {
      this.mp = Math.min(this.maxMp, this.mp + this.maxMp * 0.45);
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.2);
      vfx.burst(this.pos.clone().setY(this.pos.y + 1), { color: 0x4ad8ff, count: 20, speed: 4, size: 0.35, life: 0.7 });
      this.game.hud.toast('🏺 Tụ Linh Hồ Lô: Hồi phục linh lực & khí huyết!', 'gold');
    } else if (it.treasureEffect === 'thunder') {
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)).multiplyScalar(5);
      const target = this.pos.clone().add(fwd);
      vfx.pillar(target, { color: 0xa875ff, h: 14, life: 1.0 });
      areaDamage(this.game, target, 6.5, this.atk * 3.8 * this.skillMult(), 0xb983ff);
      this.game.hud.toast('💠 Cửu Tiêu Thần Lôi giáng thế!', 'gold');
    }
    this.game.hud.updateBars(this);
  }

  // đổi sang model GLB đầy đủ khi tải ngầm xong — vào world không chờ model ~80MB
  setHumanModel(gltf, female) {
    const old = this.view;
    this.view = new GltfView(gltf, {
      height: female ? 1.66 : 1.75,
      animMap: { idle: 'idle', run: 'run', walk: 'walk' },
      robeColor: this.look?.robeColor,
      trimColor: this.look?.trimColor,
      weapon: this.look?.weapon || 'sword'
    });
    this.view.group.position.copy(old.group.position);
    this.view.group.rotation.copy(old.group.rotation);
    this.game.scene.remove(old.group);
    this.game.scene.add(this.view.group);
    this.view.play('idle', 0.01);
  }

  startDodge() {
    if (this.dodgeTimer > 0 || this.skillTimer > 0) return;
    this.dodgeTimer = 0.42;
    this.iframes = 0.45;
    this.view.play('dodge', 0.08);
    sfx('wind');
    const back = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).multiplyScalar(-1);
    this.vel.addScaledVector(back, 0); // hướng né theo phím đang giữ
    const mv = this.moveInput();
    const dir = mv.lengthSq() > 0.01 ? mv.normalize() : new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    this.dodgeDir = dir;
  }

  setMoveTarget(x, z) {
    this.moveTarget = { x, z };
    this.attackTarget = null;
    this.pendingAttack = false;
  }

  setAttackTarget(en) {
    this.attackTarget = en;
    this.moveTarget = null;
    this.pendingAttack = true;
  }

  moveInput() {
    const cam = this.game.cameraYaw;
    const f = new THREE.Vector3(-Math.sin(cam), 0, -Math.cos(cam));
    const r = new THREE.Vector3(-f.z, 0, f.x); // phải màn hình = cross(f, up)
    const v = new THREE.Vector3();
    if (input.down('up')) v.add(f);
    if (input.down('down')) v.sub(f);
    if (input.down('left')) v.sub(r);
    if (input.down('right')) v.add(r);
    // touch joystick
    const tx = input.touchMoveX || 0, ty = input.touchMoveY || 0;
    if (tx || ty) { v.addScaledVector(f, ty); v.addScaledVector(r, tx); }
    return v;
  }

  update(dt) {
    if (this.dead) {
      this.deathTimer += dt;
      this.view.update(dt);
      return;
    }
    const t = performance.now() / 1000;
    for (const k in this.buffs) if (this.buffs[k] < t) delete this.buffs[k];
    for (let i = 0; i < 8; i++) if (this.cds[i] > 0) this.cds[i] -= dt;
    if (this.treasureCd > 0) this.treasureCd = Math.max(0, this.treasureCd - dt);
    this.iframes -= dt;
    this.comboTimer -= dt;
    this.attackTimer -= dt;
    this.skillTimer -= dt;
    if (this.dodgeTimer > 0) this.dodgeTimer -= dt;

    const world = this.game.world;
    const g = this.game;

    // ---- thiền ----
    if (input.pressed('meditate') && this.grounded && !this.flying) {
      this.meditating = !this.meditating;
      this.game.hud.toast(this.meditating ? 'Bắt đầu tọa thiền tu luyện...' : 'Thoát thiền');
    }

    // ---- bay ----
    // ngự kiếm mở cho mọi cảnh giới (nút Bay / F); đang rơi nhấn Space bật lượn
    if (input.pressed('fly') && !this.meditating) {
      this.flying = !this.flying;
      this.vel.y = 0;
      this.swordMount.visible = this.flying;
      sfx('blink');
      if (this.flying) this.game.hud.toast('Ngự kiếm phi hành! (Space lên / Q xuống)');
    }
    if (input.pressed('jump') && !this.grounded && !this.flying && !this.meditating && this.vel.y < 0.5) {
      this.flying = true;
      this.vel.y = 0;
      this.swordMount.visible = true;
      sfx('blink');
      this.game.hud.toast('Phóng phi! (Space lên / Q xuống)');
    }
    if (this.flying && this.mp <= 1) { this.flying = false; this.swordMount.visible = false; }

    // ---- di chuyển ----
    const busy = this.attackTimer > 0 || this.skillTimer > 0;
    const mv = this.moveInput();
    // click-to-move: bấm WASD/joystick thì huỷ điểm đến; không có input thì tự đi theo click
    this.autoRun = false;
    if (mv.lengthSq() > 0.01) {
      this.moveTarget = null;
      this.attackTarget = null;
      this.pendingAttack = false;
    } else {
      let dir = null, run = false;
      const en = this.attackTarget;
      if (en) {
        if (en.hp <= 0 || en.dead) { this.attackTarget = null; this.pendingAttack = false; }
        else {
          const dx = en.pos.x - this.pos.x, dz = en.pos.z - this.pos.z, d = Math.hypot(dx, dz);
          if (d > 2.9) { dir = new THREE.Vector3(dx / d, 0, dz / d); run = d > 7; }
          else this.faceTo(en.pos, dt, 12); // đứng trong tầm rồi thì xoay mặt về địch cho đòn trúng
        }
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - this.pos.x, dz = this.moveTarget.z - this.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.5) this.moveTarget = null;
        else { dir = new THREE.Vector3(dx / d, 0, dz / d); run = d > 6; }
      }
      if (dir && !this.meditating && this.dodgeTimer <= 0) { mv.copy(dir); this.autoRun = run; }
    }
    const moving = mv.lengthSq() > 0.01 && !this.meditating;
    const running = input.down('run') || (input.touchRun ?? false) || this.autoRun;
    const spd = (this.flying ? this.speed * 2.6 : this.speed * (running ? 1.9 : 1)) * (busy ? 0.35 : 1) * (this.meditating ? 0 : 1) * (this.dodgeTimer > 0 ? 0.2 : 1);

    if (moving) {
      this.pos.addScaledVector(mv, spd * dt);
      this.faceTo(this.pos.clone().add(mv), dt, 12);
    }

    // ---- độ cao ----
    if (this.flying) {
      const up = (input.down('jump') ? 1 : 0) + (input.touchFlyUp ? 1 : 0);
      const dn = (input.down('dodge') ? 1 : 0) + (input.touchFlyDown ? 1 : 0);
      this.pos.y += (up - dn) * 8 * dt;
      this.mp -= dt * (2 + this.state.realm);
      const gh = world.groundAt(this.pos.x, this.pos.z, this.pos.y);
      if (this.pos.y < gh + 0.1) { this.pos.y = gh + 0.1; this.flying = false; this.swordMount.visible = false; }
      if (this.pos.y > gh + 60) this.pos.y = gh + 60;
    } else if (this.meditating) {
      this.mp = Math.min(this.maxMp, this.mp + this.maxMp * 0.08 * dt);
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.03 * dt);
    } else {
      this.vel.y += GRAV * dt;
      this.pos.y += this.vel.y * dt;
      const gh = world.groundAt(this.pos.x, this.pos.z, this.pos.y);
      if (this.pos.y <= gh) {
        if (this.vel.y < -14) this.takeDamage(Math.floor(-this.vel.y * 2.2), true);
        this.pos.y = gh;
        this.vel.y = 0;
        this.grounded = true;
      } else this.grounded = false;
      if (input.pressed('jump') && this.grounded) {
        this.vel.y = 9.5;
        this.grounded = false;
        this.view.play('jump', 0.1);
      }
    }

    // ---- né ----
    if (input.pressed('dodge') && !this.flying && !this.meditating) this.startDodge();
    if (this.dodgeTimer > 0 && this.dodgeDir) {
      this.pos.addScaledVector(this.dodgeDir, 14 * dt);
    }

    world.clampToIsland(this.pos);

    // ---- tấn công thường ----
    if (input.pressed('attack') && !this.flying && !this.meditating && this.skillTimer <= 0 && this.dodgeTimer <= 0) {
      const foe = this.attackTarget;
      const foeFar = foe && foe.hp > 0 && !foe.dead
        && Math.hypot(foe.pos.x - this.pos.x, foe.pos.z - this.pos.z) > 2.9;
      if (foeFar) this.pendingAttack = true; // mới click địch từ xa — tới nơi sẽ đánh
      else this.doAttack();
    }
    // tới gần mục tiêu đã click thì tự đánh
    if (this.pendingAttack && this.attackTarget && !this.flying && this.skillTimer <= 0 && this.dodgeTimer <= 0 && this.attackTimer <= 0) {
      const en = this.attackTarget;
      if (en.hp > 0 && !en.dead && Math.hypot(en.pos.x - this.pos.x, en.pos.z - this.pos.z) <= 2.9) {
        this.pendingAttack = false;
        this.doAttack();
      }
    }

    // ---- kỹ năng ----
    for (let i = 0; i < 8; i++) {
      if (input.pressed('skill' + i)) tryCast(this.game, i);
    }

    // ---- pháp bảo (R) ----
    if (input.pressed('treasure')) this.castTreasure();

    // ---- tương tác ----
    if (input.pressed('interact')) this.game.tryInteract();

    // ---- hồi phục ngoài chiến đấu ----
    if (t - this.lastDamagedAt > 5) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.015 * dt);
      this.mp = Math.min(this.maxMp, this.mp + this.maxMp * 0.035 * dt);
    }

    // ---- view ----
    this.view.group.position.copy(this.pos);
    this.view.group.rotation.y = this.yaw;
    this.swordMount.position.copy(this.pos);
    this.swordMount.position.y += 0.12;
    this.swordMount.rotation.y = this.yaw;

    // chọn anim
    if (this.meditating) this.view.play('meditate', 0.3);
    else if (this.flying) this.view.play('fly', 0.3);
    else if (this.dodgeTimer > 0) { /* giữ dodge */ }
    else if (this.attackTimer > 0 || this.skillTimer > 0) { /* giữ anim đánh */ }
    else if (!this.grounded) this.view.play('jump', 0.2);
    else if (moving) this.view.play(running ? 'run' : 'walk', 0.22);
    else this.view.play('idle', 0.3);
    this.view.update(dt);
  }

  doAttack() {
    const next = this.comboTimer > 0 ? (this.combo % 3) + 1 : 1;
    this.combo = next;
    this.comboTimer = 1.1;
    this.attackTimer = next === 3 ? 0.55 : 0.42;
    this.view.play('attack' + next, 0.06);
    sfx('swing');
    net.sendAttack(next);
    const dmg = this.atk * (next === 3 ? 1.6 : 1) * (1 + this.state.lv * 0.05);
    setTimeout(() => {
      if (this.dead) return;
      vfx.slash(this.pos, this.yaw, { color: 0xcfe4ff, range: 3.4 });
      hitArc(this.game, this, this.pos, this.yaw, 3.4, 110, dmg, 0xcfe4ff);
      net.pvpArc(this, dmg, 3.4, 110); // đánh trúng người chơi khác trong thế giới chia sẻ
    }, 160);
  }

  takeDamage(amount, fall = false, defFactor = 0.5) {
    if (this.iframes > 0 || this.dead) return;
    const t = performance.now() / 1000;
    const reduced = this.buffs.treasureShield > t ? Math.max(1, Math.floor(amount * 0.5)) : amount;
    const dmg = super.takeDamage(reduced, defFactor);
    this.game.hud.float(this.pos, '-' + dmg, 'player');
    sfx('hurt');
    this.game.hud.updateBars(this);
    if (this.dead) this.game.onPlayerDeath();
  }

  serialize() {
    return {
      name: this.name, state: this.state, gold: this.gold, inventory: this.inventory, equipment: this.equipment,
      hp: this.hp, mp: this.mp, pos: [this.pos.x, this.pos.y, this.pos.z], island: this.islandKey,
      look: this.look, quests: this.game.quests, buffs: {}
    };
  }
}
