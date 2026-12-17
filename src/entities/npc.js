import * as THREE from 'three';
import { Entity } from './entity.js';
import { buildHumanoid } from '../gfx/humanoid.js';
import { GltfView } from '../gfx/modelview.js';
import { hitArc } from '../combat/combat.js';
import { vfx } from '../gfx/vfx.js';
import { sfx } from '../core/audio.js';

function nameplate(text, color = '#ffe9a0') {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.font = 'bold 30px "Noto Serif", serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 6;
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 42);
  const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(2.6, 0.65, 1);
  return sp;
}

export class NPC extends Entity {
  constructor(game, def, center = new THREE.Vector3()) {
    super();
    this.game = game;
    this.def = def;
    this.name = def.name;
    this.role = def.role;
    this.islandKey = def.islandKey;
    this.home = new THREE.Vector3(def.x + center.x, 0, def.z + center.z);
    this.pos.copy(this.home);
    const npcGltf = def.role === 'shop'
      ? (game.glbs?.npc_merchant || game.glbs?.CesiumMan || game.glbs?.Soldier)
      : (game.glbs?.npc_elder || game.glbs?.Soldier || game.glbs?.CesiumMan);
    if (npcGltf) {
      this.view = new GltfView(npcGltf, {
        height: 1.72,
        yawFix: npcGltf === game.glbs?.Soldier ? Math.PI : 0,
        animMap: npcGltf === game.glbs?.CesiumMan ? { '': 'walk' } : null,
        robeColor: def.look?.robeColor,
        trimColor: def.look?.trimColor || 0xd8b04a,
        weapon: def.look?.weapon
      });
    } else {
      this.view = buildHumanoid(Object.assign({ scale: 1 }, def.look || {})).view;
    }
    game.scene.add(this.view.group);
    this.plate = nameplate(def.name, def.role === 'quest' ? '#ffe9a0' : def.role === 'shop' ? '#a0e8ff' : '#e8dcc0');
    this.plate.position.y = 2.3;
    this.view.group.add(this.plate);
    this.wanderT = 0;
    this.wanderDir = new THREE.Vector3();
  }

  update(dt, playerPos) {
    if (this.dead) return;
    this.wanderT -= dt;
    const island = this.game.world.currentIsland();
    if (island) {
      const c = island.def.center;
      const gh = island.heightAt(this.pos.x - c.x, this.pos.z - c.z) + c.y;
      // đi dạo nhỏ quanh chỗ ở
      if (this.wanderT <= 0) {
        this.wanderT = 3 + Math.random() * 4;
        const a = Math.random() * Math.PI * 2;
        this.wanderDir.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(Math.random() < 0.4 ? 0 : 1);
      }
      const nx = this.pos.x + this.wanderDir.x * dt * 1.2;
      const nz = this.pos.z + this.wanderDir.z * dt * 1.2;
      const lx = nx - c.x, lz = nz - c.z;
      const nh = island.heightAt(lx, lz);
      const homeDist = Math.hypot(nx - this.home.x, nz - this.home.z);
      if (nh > 0.5 && homeDist < 8) {
        this.pos.x = nx; this.pos.z = nz;
        this.yaw = Math.atan2(this.wanderDir.x, this.wanderDir.z);
      } else {
        this.wanderDir.set(0, 0, 0);
      }
      this.pos.y = gh;
    }
    this.view.group.position.copy(this.pos);
    this.view.group.rotation.y = this.yaw;
    this.view.play(this.wanderDir.lengthSq() > 0.01 ? 'walk' : 'idle', 0.3);
    if (this.view.isGltf) this.view.mixer.timeScale = this.wanderDir.lengthSq() > 0.01 ? 1 : 0;
    this.view.update(dt);
  }

  dialogue(game) {
    // trả về hội thoại tùy vai trò + tiến độ nhiệm vụ
    const qs = game.quests;
    const qHere = game.availableQuestsFor(this.def.id);
    const active = qs.active.map(id => game.QUESTS[id]).find(q => q && q.giver === this.def.id);
    const ready = active && game.isQuestComplete(active);
    if (this.role === 'shop') {
      return { text: `${this.name}: 'Khách quan muốn mua gì? Hàng hóa của ta không tệ đâu.'`, options: [{ label: 'Xem hàng hóa', act: 'shop' }, { label: 'Kết thúc', act: 'close' }] };
    }
    if (this.def.line) {
      return { text: `${this.name}: '${this.def.line}'`, options: [{ label: 'Kết thúc', act: 'close' }] };
    }
    if (ready) {
      return { text: `${this.name}: 'Tốt lắm! Nhiệm vụ "${active.name}" hoàn thành. Đây là phần thưởng.'`, options: [{ label: 'Nhận thưởng', act: 'turnin', quest: active.id }, { label: 'Kết thúc', act: 'close' }] };
    }
    if (active) {
      const p = game.QUESTS[active.id].objectives.map((o, i) => `${o.text} (${Math.min(qs.progress[active.id]?.[i] || 0, o.count)}/${o.count})`).join('; ');
      return { text: `${this.name}: 'Ngươi vẫn chưa xong việc chứ gì? ${p}.'`, options: [{ label: 'Kết thúc', act: 'close' }] };
    }
    if (qHere) {
      return { text: `${this.name}: '${qHere.desc}'`, options: [{ label: `Nhận nhiệm vụ: ${qHere.name}`, act: 'accept', quest: qHere.id }, { label: 'Để ta suy nghĩ', act: 'close' }] };
    }
    const idle = {
      thon_truong: 'Hậu sinh, thế giới tu tiên rộng lắm. Hãy rèn luyện rồi vượt cổng sang đảo Thanh Vân.',
      chuong_mon: 'Thanh Vân Tông hoan nghênh tâm chí kiên định.',
      kiem_ton: 'Kiếm tâm cần tĩnh. Ngươi có thấy những thanh kiếm cắm khắp đảo không?',
      hoa_lao: 'Cẩn thận dung nham! Hỏa Kỳ Lân đang cuồng nộ dưới phía nam núi lửa.',
      bang_tien_co: 'Băng nguyên lạnh thấu xương... nhưng Băng Giao Long mới là thứ đáng sợ.',
      long_vuong: 'Biển cả đang giận dữ vì mất Long Châu.',
      ma_tuong: 'Chỗ này không phải nơi kẻ yếu lui tới. Nhưng ngươi... cũng được.',
      thien_de: 'Ngươi đã đến tận đây sao? Vậy thì chứng đạo đi.',
      mo_tieu_thu: 'Áo mới về kìa, nhìn mà xem!',
      luyen_dan_su: 'Lò đan của ta thiếu nguyên liệu quá...',
      kiem_nu: 'Kiếm trận dưới chân núi rất mạnh đấy.',
      yen_vi: 'Đan dược ở đây đắt là có lý do đấy.',
      hiep_thuong_bang: 'Tuyết lớn làm hàng hóa kém đi...',
      xa_my: 'Long Cung chào khách phương xa~',
      ma_nu: 'Hehe, muốn mua ma công bổ phẩm không?',
      tien_tong: 'Tiên duyên khó đạt, quý vị nên trân trọng.',
      lao_tieu: 'Chém củi còn khó hơn chém người đấy!'
    };
    return { text: `${this.name}: '${idle[this.def.id] || 'Chúc tu hành suôn sẻ.'}'`, options: [{ label: 'Kết thúc', act: 'close' }] };
  }

  takeDamage() { /* NPC không đánh được */ }
}
