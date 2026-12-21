import * as THREE from 'three';

export class Entity {
  constructor() {
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.hp = 100;
    this.maxHp = 100;
    this.mp = 50;
    this.maxMp = 50;
    this.atk = 10;
    this.def = 2;
    this.speed = 5;
    this.dead = false;
    this.name = '';
    this.level = 1;
    this.view = null;
    this.hitFlash = 0;
    this.lastDamagedAt = -99;
  }

  get grounded() { return this._grounded !== false; }
  set grounded(v) { this._grounded = v; }

  faceTo(target, dt, rate = 10) {
    const dx = target.x - this.pos.x, dz = target.z - this.pos.z;
    if (dx * dx + dz * dz < 0.0001) return;
    const targetYaw = Math.atan2(dx, dz);
    let d = targetYaw - this.yaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    this.yaw += d * Math.min(1, rate * dt);
  }

  dist2To(p) {
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
    return dx * dx + dz * dz;
  }

  takeDamage(amount, defFactor = 0.5) {
    if (this.dead) return 0;
    const dmg = Math.max(1, Math.round(amount - this.def * defFactor));
    this.hp -= dmg;
    this.lastDamagedAt = performance.now() / 1000;
    if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    return dmg;
  }
}
