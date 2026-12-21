import * as THREE from 'three';
import { vfx } from '../gfx/vfx.js';
import { sfx } from '../core/audio.js';
import { areaDamage, hitArc } from './combat.js';
import { net } from '../core/net.js';

// 8 nhóm kỹ năng — index trùng phím 1..8.
export const SKILLS = [
  {
    id: 'kiem_khi', name: 'Kiếm Khí Vô Ảnh', group: 'Kiếm pháp', icon: '🗡️',
    mp: 12, cd: 3.5, color: 0xaaddff, realmReq: 0,
    desc: 'Bắn kiếm khí xuyên phá phía trước.',
    exec(game, p) {
      sfx('swing');
      const dir = new THREE.Vector3(Math.sin(p.yaw), 0.02, Math.cos(p.yaw));
      const from = p.pos.clone(); from.y += 1.3;
      const dmg = p.atk * 1.8 * p.skillMult();
      vfx.projectile(from, dir, {
        color: 0xaaddff, size: 0.55, speed: 26, life: 1.6,
        onTick: (pos) => {
          for (const e of game.enemies) {
            if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
            const t = e.pos.clone(); t.y += 1.2;
            if (pos.distanceToSquared(t) < 2.6) {
              game.damageEnemy(e, dmg, 0xaaddff);
              vfx.burst(pos, { color: 0xaaddff, count: 12, speed: 4, size: 0.3, life: 0.4, sprite: 'magic' });
              return false;
            }
          }
          if (net.pvpPoint(pos, 2.6, dmg) !== null) { // trúng người chơi khác
            vfx.burst(pos, { color: 0xaaddff, count: 12, speed: 4, size: 0.3, life: 0.4, sprite: 'magic' });
            return false;
          }
          const gh = game.world.heightAt(pos.x, pos.z);
          if (pos.y < gh) return false;
          return true;
        },
        onEnd: (pos) => vfx.burst(pos, { color: 0xaaddff, count: 16, speed: 5, size: 0.35, life: 0.5, sprite: 'magic' })
      });
    }
  },
  {
    id: 'chan_son', name: 'Chấn Sơn Chưởng', group: 'Chưởng pháp', icon: '👊',
    mp: 18, cd: 6, color: 0xffcc88, realmReq: 0,
    desc: 'Xung kích lan tỏa quanh thân, sát thương vùng.',
    exec(game, p) {
      sfx('hit');
      vfx.ring(p.pos.clone(), { color: 0xffcc88, r1: 6.5, life: 0.5 });
      vfx.burst(p.pos.clone(), { color: 0xffcc88, count: 30, speed: 7, size: 0.4, life: 0.6, gravity: -3 });
      areaDamage(game, p.pos, 6.5, p.atk * 2.2 * p.skillMult(), 0xffcc88);
    }
  },
  {
    id: 'hoa_cau', name: 'Hỏa Cầu Thuật', group: 'Hỏa hệ', icon: '🔥',
    mp: 22, cd: 5, color: 0xff7733, realmReq: 0,
    desc: 'Hỏa cầu nổ tung khi chạm địch.',
    exec(game, p) {
      sfx('fire');
      const dir = new THREE.Vector3(Math.sin(p.yaw), 0.03, Math.cos(p.yaw));
      const from = p.pos.clone(); from.y += 1.4;
      const dmg = p.atk * 2.6 * p.skillMult();
      vfx.projectile(from, dir, {
        color: 0xff7733, size: 0.8, speed: 18, life: 2.4,
        onTick: (pos) => {
          for (const e of game.enemies) {
            if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
            const t = e.pos.clone(); t.y += 1.2;
            if (pos.distanceToSquared(t) < 3.2) {
              vfx.burst(pos, { color: 0xff7733, count: 46, speed: 8, size: 0.55, life: 0.8, sprite: 'fire' });
              vfx.ring(pos, { color: 0xffaa44, r1: 4.5, life: 0.45 });
              areaDamage(game, pos, 4.5, dmg, 0xff7733);
              return false;
            }
          }
          const gh = game.world.heightAt(pos.x, pos.z);
          if (pos.y < gh + 0.2) {
            vfx.burst(pos, { color: 0xff7733, count: 40, speed: 7, size: 0.5, life: 0.8, sprite: 'fire' });
            vfx.ring(new THREE.Vector3(pos.x, gh, pos.z), { color: 0xffaa44, r1: 4.5, life: 0.45 });
            areaDamage(game, pos, 4.5, dmg, 0xff7733);
            return false;
          }
          return true;
        }
      });
    }
  },
  {
    id: 'bang_long', name: 'Băng Long Tam Tiễn', group: 'Băng hệ', icon: '❄️',
    mp: 24, cd: 6, color: 0x9fd8ff, realmReq: 0,
    desc: 'Ba mũi băng tiễn tỏa hình quạt, làm chậm địch.',
    exec(game, p) {
      sfx('ice');
      const base = p.yaw;
      for (let i = -1; i <= 1; i++) {
        const dir = new THREE.Vector3(Math.sin(base + i * 0.28), 0.02, Math.cos(base + i * 0.28));
        const from = p.pos.clone(); from.y += 1.3;
        const dmg = p.atk * 1.5 * p.skillMult();
        vfx.projectile(from, dir, {
          color: 0x9fd8ff, size: 0.45, speed: 22, life: 1.5,
          onTick: (pos) => {
            for (const e of game.enemies) {
              if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
              const t = e.pos.clone(); t.y += 1.2;
              if (pos.distanceToSquared(t) < 2.2) {
                game.damageEnemy(e, dmg, 0x9fd8ff);
                e.speed = Math.max(1.5, e.speed * 0.6);
                setTimeout(() => { e.speed = e.def.boss ? 4.4 : 4.8; }, 2500);
                vfx.burst(pos, { color: 0x9fd8ff, count: 14, speed: 4, size: 0.3, life: 0.5 });
                return false;
              }
            }
            if (net.pvpPoint(pos, 2.2, dmg) !== null) { // trúng người chơi khác
              vfx.burst(pos, { color: 0x9fd8ff, count: 14, speed: 4, size: 0.3, life: 0.5 });
              return false;
            }
            const gh = game.world.heightAt(pos.x, pos.z);
            if (pos.y < gh) return false;
            return true;
          }
        });
      }
    }
  },
  {
    id: 'thien_loi', name: 'Thiên Lôi Trảm', group: 'Lôi hệ', icon: '⚡',
    mp: 30, cd: 8, color: 0xcce8ff, realmReq: 0,
    desc: 'Thiên lôi giáng xuống địch gần nhất trong 22m.',
    exec(game, p) {
      sfx('thunder');
      let best = null, bd = 22 * 22;
      for (const e of game.enemies) {
        if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
        const d = e.dist2To(p.pos);
        if (d < bd) { bd = d; best = e; }
      }
      const target = best ? best.pos.clone() : p.pos.clone().add(new THREE.Vector3(Math.sin(p.yaw) * 8, 0, Math.cos(p.yaw) * 8));
      target.y = game.world.heightAt(target.x, target.z);
      vfx.lightning(target, { color: 0xcce8ff });
      vfx.burst(target, { color: 0xcce8ff, count: 30, speed: 7, size: 0.4, life: 0.6 });
      areaDamage(game, target, 4, p.atk * 3.2 * p.skillMult(), 0xcce8ff);
    }
  },
  {
    id: 'phong_quyen', name: 'Phong Quyển Trảm', group: 'Phong hệ', icon: '🌪️',
    mp: 28, cd: 9, color: 0xa0ffcc, realmReq: 0,
    desc: 'Lốc xoáy trượt tiến, hút và cắt địch trên đường.',
    exec(game, p) {
      sfx('wind');
      const dir = new THREE.Vector3(Math.sin(p.yaw), 0, Math.cos(p.yaw));
      const start = p.pos.clone();
      const dmg = p.atk * 1.1 * p.skillMult();
      let traveled = 0;
      const hitSet = new Set();
      const tornado = setInterval(() => {
        const pos = start.clone().addScaledVector(dir, traveled);
        pos.y = game.world.heightAt(pos.x, pos.z);
        vfx.burst(pos.clone().setY(pos.y + 1), { color: 0xa0ffcc, count: 10, speed: 5, size: 0.45, life: 0.5, gravity: 2, sprite: 'smoke' });
        for (const e of game.enemies) {
          if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey || hitSet.has(e)) continue;
          if (e.dist2To(pos) < 9) { hitSet.add(e); game.damageEnemy(e, dmg, 0xa0ffcc); }
        }
        for (const [id, rem] of net.remotes) { // lốc cũng cắt người chơi khác, mỗi người 1 lần
          if (rem.dead || rem.island !== game.world.currentKey || hitSet.has(id)) continue;
          const dx = rem.group.position.x - pos.x, dz = rem.group.position.z - pos.z;
          if (dx * dx + dz * dz < 9) { hitSet.add(id); net.pvpHit(id, dmg); }
        }
      }, 90);
      const move = setInterval(() => { traveled += 0.5; }, 90);
      setTimeout(() => { clearInterval(tornado); clearInterval(move); }, 2400);
    }
  },
  {
    id: 'khon_long', name: 'Khốn Long Trận', group: 'Trận pháp', icon: '🔮',
    mp: 36, cd: 14, color: 0xff8844, realmReq: 0,
    desc: 'Khai trận pháp tại chỗ, thiêu đốt địch trong 6 giây.',
    exec(game, p) {
      sfx('formation');
      const handle = vfx.formation(p.pos.clone(), { color: 0xff8844, r: 6, life: 6 });
      const dmg = p.atk * 1.15 * p.skillMult();
      const tick = setInterval(() => {
        if (!handle.alive) { clearInterval(tick); return; }
        for (const e of game.enemies) {
          if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
          if (e.dist2To(handle.pos) < handle.r * handle.r) game.damageEnemy(e, dmg, 0xff8844);
        }
        net.pvpBlast(handle.pos, handle.r, dmg); // trận pháp đốt cả người chơi khác
      }, 1000);
    }
  },
  {
    id: 'thuan_di', name: 'Thuấn Di Thần Thông', group: 'Thần thông', icon: '✨',
    mp: 20, cd: 10, color: 0xffe9a0, realmReq: 0,
    desc: 'Dịch chuyển tức thời 10m về phía trước, bất tử ngắn hạn.',
    exec(game, p) {
      sfx('blink');
      vfx.pillar(p.pos.clone(), { color: 0xffe9a0, h: 5, life: 0.5 });
      const dir = new THREE.Vector3(Math.sin(p.yaw), 0, Math.cos(p.yaw));
      const to = p.pos.clone().addScaledVector(dir, 10);
      to.y = game.world.heightAt(to.x, to.z) + 0.2;
      if (to.y > -Infinity) p.pos.copy(to);
      p.iframes = Math.max(p.iframes, 1.2);
      vfx.burst(p.pos.clone(), { color: 0xffe9a0, count: 26, speed: 6, size: 0.4, life: 0.6, sprite: 'star' });
    }
  }
];

export function tryCast(game, i) {
  const p = game.player;
  const sk = SKILLS[i];
  if (!sk || p.dead || p.flying || p.meditating) return;
  if (p.state.realm < sk.realmReq) {
    game.hud.toast(`${sk.name} cần cảnh giới ${['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'][sk.realmReq]}`);
    return;
  }
  if (p.cds[i] > 0) return;
  if (p.mp < sk.mp) { game.hud.toast('Không đủ linh lực!'); return; }
  p.mp -= sk.mp;
  p.cds[i] = sk.cd;
  p.skillTimer = 0.9;
  p.view.play('skill', 0.08);
  setTimeout(() => { if (!p.dead) sk.exec(game, p); }, 280);
  game.hud.updateBars(p);
}
