import * as THREE from 'three';
import { buildHumanoid } from '../gfx/humanoid.js';

// Chế độ thử nghiệm nhiều người qua port share: mỗi máy gửi trạng thái 15Hz qua
// relay WS (server Vite plugin), render người chơi khác bằng humanoid thủ tục.
// PvP: đòn đánh thường của máy này được máy kia tự trừ máu (né vẫn có i-frames).

const SEND_EVERY = 1 / 15;

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

class RemoteAvatar {
  constructor(msg) {
    const look = {
      gender: msg.g === 'female' ? 'female' : 'male', hair: 'long', hairColor: 0x1a1a22,
      robeColor: msg.rc ?? 0x6e7f9e, trimColor: 0xd8b04a, weapon: 'sword', scale: 1
    };
    const m = buildHumanoid(look);
    this.group = m.group;
    this.view = m.view;
    this.name = String(msg.name || 'Hành khách').slice(0, 16);
    this.hp = msg.hp ?? 100;
    this.maxHp = msg.mhp ?? 100;
    this.island = msg.isl;
    this.dead = this.hp <= 0;
    this.target = { x: msg.x, y: msg.y, z: msg.z, yaw: msg.yaw || 0, sp: msg.sp || 0 };
    this.group.position.set(msg.x, msg.y, msg.z);
    this.group.rotation.y = msg.yaw || 0;
    // bảng tên + thanh máu
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256; this.canvas.height = 64;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthTest: false }));
    tag.scale.set(1.9, 0.48, 1);
    tag.position.y = 2.2;
    this.group.add(tag);
    this.drawTag();
    this.view.play('idle', 0.01);
  }

  drawTag() {
    const c = this.ctx;
    c.clearRect(0, 0, 256, 64);
    c.font = 'bold 26px serif';
    c.textAlign = 'center';
    c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 5;
    c.strokeText(this.name, 128, 26);
    c.fillStyle = '#ffd873';
    c.fillText(this.name, 128, 26);
    c.fillStyle = 'rgba(10,8,6,.75)'; c.fillRect(48, 38, 160, 12);
    const pct = Math.max(0, Math.min(1, this.hp / Math.max(1, this.maxHp)));
    c.fillStyle = this.dead ? '#555' : pct > 0.35 ? '#c0392b' : '#e74c3c';
    c.fillRect(50, 40, 156 * pct, 8);
    this.tex.needsUpdate = true;
  }

  setHp(hp, mhp) {
    this.maxHp = mhp || this.maxHp;
    if (hp === this.hp) return;
    const wasDead = this.dead;
    this.hp = hp;
    this.dead = hp <= 0;
    if (this.dead && !wasDead) this.view.play('die', 0.15);
    else if (!this.dead && wasDead) this.view.play('idle', 0.2);
    this.drawTag();
  }

  attack(combo) {
    if (this.dead) return;
    this.view.play('attack' + (combo === 2 ? 2 : combo === 3 ? 3 : 1), 0.06);
  }

  update(dt) {
    const g = this.group;
    const k = Math.min(1, dt * 12);
    g.position.x += (this.target.x - g.position.x) * k;
    g.position.y += (this.target.y - g.position.y) * k;
    g.position.z += (this.target.z - g.position.z) * k;
    g.rotation.y = lerpAngle(g.rotation.y, this.target.yaw, k);
    if (!this.dead) {
      this.view.play(this.target.sp > 6 ? 'run' : this.target.sp > 0.6 ? 'walk' : 'idle', 0.18);
    }
    this.view.update(dt);
  }
}

class Net {
  constructor() {
    this.game = null;
    this.id = null;
    this.ws = null;
    this.remotes = new Map();
    this.sendT = 0;
    this.reconnectT = 0;
    this.everConnected = false;
    this.badgeCount = -1;
  }

  init(game) {
    this.game = game;
    this.connect();
  }

  connect() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    // protocol 'world-v1' để server HMR của Vite bỏ qua, không nuốt kết nối
    try { this.ws = new WebSocket(`${proto}//${location.host}/__world`, 'world-v1'); } catch { return; }
    this.ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      this.onMsg(m);
    };
    this.ws.onclose = () => {
      this.ws = null;
      for (const r of this.remotes.values()) this.game.scene.remove(r.group);
      this.remotes.clear();
      if (this.everConnected) this.game.hud?.netBadge('Mất nối thế giới chung · đang thử lại…', false);
      this.badgeCount = -1;
      this.reconnectT = 3;
    };
  }

  send(obj) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(obj)); }

  onMsg(m) {
    const g = this.game;
    if (!g) return;
    if (m.t === 'welcome') {
      this.id = m.id;
      this.everConnected = true;
      g.hud?.toast('Chế độ thử nghiệm: đã nối vào thế giới chia sẻ', 'gold');
      return;
    }
    if (m.t === 'leave') {
      const r = this.remotes.get(m.id);
      if (r) { g.scene.remove(r.group); this.remotes.delete(m.id); g.hud?.toast(`${r.name} đã rời thế giới`); }
      return;
    }
    if (m.t === 's') {
      let r = this.remotes.get(m.id);
      if (!r) {
        r = new RemoteAvatar(m);
        this.remotes.set(m.id, r);
        g.scene.add(r.group);
        g.hud?.toast(`${r.name} vừa bước vào thế giới`, 'gold');
      }
      r.target = { x: m.x, y: m.y, z: m.z, yaw: m.yaw || 0, sp: m.sp || 0 };
      r.island = m.isl;
      r.setHp(m.hp, m.mhp);
    } else if (m.t === 'atk') {
      this.remotes.get(m.id)?.attack(m.c);
    } else if (m.t === 'hit' && m.to === this.id) {
      g.player?.takeDamage(m.d, false, 0); // PvP: không trừ phòng thủ, nhận nguyên sát thương
    } else if (m.t === 'chat') {
      g.hud?.chatMessage(String(m.name || '???').slice(0, 16), String(m.text || '').slice(0, 120));
    }
  }

  // đòn đánh thường trúng người chơi khác: máy đối phương tự trừ máu
  pvpArc(src, dmg, range, arcDeg) {
    if (!this.ws) return;
    const limit = (arcDeg * Math.PI / 180) / 2;
    for (const [id, r] of this.remotes) {
      if (r.island !== src.islandKey || r.dead) continue;
      const dx = r.group.position.x - src.pos.x, dz = r.group.position.z - src.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > range) continue;
      let diff = Math.atan2(dx, dz) - src.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > limit) continue;
      this.send({ t: 'hit', to: id, d: dmg });
      this.game.hud.float(r.group.position, '-' + Math.round(dmg), 'player');
    }
  }

  sendAttack(combo) { this.send({ t: 'atk', c: combo }); }

  sendChat(text) {
    const p = this.game?.player;
    if (!this.ws || !p) return;
    this.send({ t: 'chat', name: p.name, text: String(text).slice(0, 120) });
  }

  // đòn trúng 1 người chơi khác: máy đối phương tự trừ máu
  pvpHit(id, dmg) {
    if (!this.ws) return;
    const r = this.remotes.get(id);
    if (!r || r.dead) return;
    this.send({ t: 'hit', to: id, d: dmg });
    this.game.hud.float(r.group.position, '-' + Math.round(dmg), 'player');
  }

  // chiêu vùng: tất cả người chơi khác trong bán kính r quanh pos (cùng đảo)
  pvpBlast(pos, r, dmg) {
    for (const [id, rem] of this.remotes) {
      if (rem.island !== this.game.world.currentKey || rem.dead) continue;
      const dx = rem.group.position.x - pos.x, dz = rem.group.position.z - pos.z;
      if (dx * dx + dz * dz < r * r) this.pvpHit(id, dmg);
    }
  }

  // đạn bay trúng người chơi khác tại điểm (tâm người +1.2m): trả id hoặc null
  pvpPoint(pos, radiusSq, dmg) {
    for (const [id, rem] of this.remotes) {
      if (rem.island !== this.game.world.currentKey || rem.dead) continue;
      const g = rem.group.position;
      const dx = g.x - pos.x, dy = g.y + 1.2 - pos.y, dz = g.z - pos.z;
      if (dx * dx + dy * dy + dz * dz < radiusSq) { this.pvpHit(id, dmg); return id; }
    }
    return null;
  }

  tick(dt) {
    const g = this.game;
    if (!g?.player) return;
    if (this.reconnectT > 0) {
      this.reconnectT -= dt;
      if (this.reconnectT <= 0 && !this.ws) this.connect();
    }
    const p = g.player;
    this.sendT -= dt;
    if (this.sendT <= 0 && this.ws?.readyState === 1) {
      this.sendT = SEND_EVERY;
      const mag = Math.sqrt(p.moveInput().lengthSq());
      this.send({
        t: 's', x: +p.pos.x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2),
        yaw: +p.yaw.toFixed(2), sp: mag > 0.85 ? 7 : mag > 0.05 ? 3.2 : 0,
        isl: p.islandKey, name: p.name, hp: Math.round(p.hp), mhp: Math.round(p.maxHp),
        g: p.look?.gender, rc: p.look?.robeColor
      });
    }
    for (const r of this.remotes.values()) {
      const show = r.island === g.world.currentKey;
      r.group.visible = show;
      if (show) r.update(dt);
    }
    // badge trạng thái thế giới chung
    const n = 1 + this.remotes.size;
    if (this.ws && n !== this.badgeCount) {
      this.badgeCount = n;
      g.hud?.netBadge(`Thế giới chung · ${n} người`, true);
    }
  }
}

export const net = new Net();
