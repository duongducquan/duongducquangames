import * as THREE from 'three';
import { vfx } from '../gfx/vfx.js';
import { sfx } from '../core/audio.js';
import { bump } from '../systems/quests.js';
import { net } from '../core/net.js';

// Chém hình cung trước mặt
export function hitArc(game, src, pos, yaw, range, arcDeg, dmg, color) {
  const limit = (arcDeg * Math.PI / 180) / 2;
  let hitAny = false;
  for (const e of game.enemies) {
    if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
    const dx = e.pos.x - pos.x, dz = e.pos.z - pos.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d > range + e.def.scale * 0.5) continue;
    const ang = Math.atan2(dx, dz);
    let diff = ang - yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > limit) continue;
    game.damageEnemy(e, dmg, color);
    hitAny = true;
  }
  if (hitAny) sfx('hit');
  return hitAny;
}

// Sát thương vùng tròn
export function areaDamage(game, pos, r, dmg, color) {
  let hitAny = false;
  for (const e of game.enemies) {
    if (e.dead || e.respawn > 0 || e.islandKey !== game.world.currentKey) continue;
    const dx = e.pos.x - pos.x, dz = e.pos.z - pos.z;
    if (dx * dx + dz * dz < (r + e.def.scale * 0.4) ** 2) {
      game.damageEnemy(e, dmg, color);
      hitAny = true;
    }
  }
  net.pvpBlast(pos, r, dmg); // PvP: chiêu vùng cũng trúng người chơi khác
  return hitAny;
}
