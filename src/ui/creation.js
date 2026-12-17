import { statsFor, REALMS } from '../systems/cultivation.js';
import { CULTIVATOR_MODELS } from '../gfx/cultivators.js';
import { sfx } from '../core/audio.js';

const HAIRS = [['long', 'Thả dài'], ['bun', 'Búi cổ'], ['ponytail', 'Đuôi ngựa'], ['short', 'Ngắn gọn'], ['bald', 'Cạo trọc']];
const WEAPONS = [['sword', 'Kiếm'], ['saber', 'Đao'], ['spear', 'Thương'], ['fan', 'Phiến'], ['staff', 'Trượng'], ['none', 'Không mang']];
const HAIR_COLORS = [0x1a1a22, 0x4a2e1a, 0x8a5a2a, 0xc8b494, 0xd8d8e0, 0x6a2a3a, 0x2a4a6a, 0x3a6a3a];
const ROBE_COLORS = [0x6e7f9e, 0x8a3a3a, 0x3a6a4a, 0x5a4a8a, 0xc8b48a, 0x3a4a5a, 0x8a6a2a, 0xe0e0e8];
const TRIM_COLORS = [0xd8b04a, 0xc0392b, 0x3f7fbf, 0x4a9e4a, 0xe8e0d0, 0x8a4cc8];
const NAMES = ['Lâm Trần', 'Vân Phi Bai', 'Tô Kiếm Hàn', 'Hàn Vũ', 'Lý Thanh Liên', 'Nguyệt Nhi', 'Tần Vô Song', 'Tiêu Dao Tử', 'Bạch Vũ Khanh', 'Thương Lan', 'Mộc Phong', 'Lưu Vân Phi', 'Tô Mạt Ly', 'Cố Hàn Giang', 'Diệp Thần Châu'];

const hex = n => '#' + n.toString(16).padStart(6, '0');

// Màn tạo nhân vật: tùy chọn ngoại hình + tên, preview 3D do PreviewStage đảm nhiệm.
export class CreationScreen {
  constructor(stage, onConfirm) {
    this.stage = stage;
    this.onConfirm = onConfirm;
    this.look = { gender: 'male', hair: 'long', hairColor: HAIR_COLORS[0], robeColor: ROBE_COLORS[0], trimColor: TRIM_COLORS[0], weapon: 'sword' };

    this.el = document.createElement('div');
    this.el.id = 'creation-screen';
    this.el.className = 'screen hidden';
    this.el.innerHTML = `
      <div class="creation-col">
        <h2>20 MẪU TU TIÊN</h2>
        <div id="preset-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;max-height:52vh;overflow-y:auto;padding-right:4px">
          ${CULTIVATOR_MODELS.map((m, i) => `
            <div class="opt ${i === 0 ? 'sel' : ''}" data-preset="${m.id}" style="padding:7px 8px;display:flex;align-items:center;gap:6px">
              <span style="width:12px;height:12px;border-radius:50%;background:${hex(m.robeColor)};border:1px solid ${hex(m.trimColor)};flex-shrink:0"></span>
              <div style="overflow:hidden">
                <div style="font-size:12px;color:var(--gold);white-space:nowrap;text-overflow:ellipsis;overflow:hidden">${m.name}</div>
                <div style="font-size:10px;color:#9b8d6f;white-space:nowrap;text-overflow:ellipsis;overflow:hidden">${m.title}</div>
              </div>
            </div>`).join('')}
        </div>
        <div id="creation-stats"></div>
        <div class="creation-hint">Kéo chuột trên nền để xoay nhân vật 360°</div>
      </div>
      <div class="creation-col right">
        <h2>TẠO NHÂN VẬT</h2>
        <div class="opt-group"><div class="label">GIỚI TÍNH</div><div class="opt-row" data-k="gender">
          <span class="opt sel" data-v="male">Nam tu sĩ</span><span class="opt" data-v="female">Nữ tu sĩ</span></div></div>
        <div class="opt-group"><div class="label">KIỂU TÓC</div><div class="opt-row" data-k="hair">
          ${HAIRS.map(([v, n], i) => `<span class="opt ${i === 0 ? 'sel' : ''}" data-v="${v}">${n}</span>`).join('')}</div></div>
        <div class="opt-group"><div class="label">MÀU TÓC</div><div class="opt-row" data-k="hairColor">
          ${HAIR_COLORS.map((c, i) => `<span class="swatch ${i === 0 ? 'sel' : ''}" data-v="${c}" style="background:${hex(c)}"></span>`).join('')}</div></div>
        <div class="opt-group"><div class="label">MÀU TRANG PHỤC</div><div class="opt-row" data-k="robeColor">
          ${ROBE_COLORS.map((c, i) => `<span class="swatch ${i === 0 ? 'sel' : ''}" data-v="${c}" style="background:${hex(c)}"></span>`).join('')}</div></div>
        <div class="opt-group"><div class="label">MÀU NỈT / ĐAI</div><div class="opt-row" data-k="trimColor">
          ${TRIM_COLORS.map((c, i) => `<span class="swatch ${i === 0 ? 'sel' : ''}" data-v="${c}" style="background:${hex(c)}"></span>`).join('')}</div></div>
        <div class="opt-group"><div class="label">VŨ KHÍ BAN ĐẦU</div><div class="opt-row" data-k="weapon">
          ${WEAPONS.map(([v, n], i) => `<span class="opt ${i === 0 ? 'sel' : ''}" data-v="${v}">${n}</span>`).join('')}</div></div>
        <div class="opt-group"><div class="label">ĐẠO HIỆU</div>
          <div style="display:flex;gap:8px">
            <input id="creation-name" maxlength="14" placeholder="Nhập tên nhân vật...">
            <button class="btn small" id="creation-rand" title="Tên ngẫu nhiên">🎲</button>
          </div></div>
        <button class="btn primary" id="creation-confirm">BƯỚC VÀO THẾ GIỚI TU TIÊN</button>
        <div class="creation-hint">Vũ khí hiển thị theo lựa chọn — chỉ số khởi đầu như nhau (Thiết Kiếm +6 công kích).</div>
      </div>`;
    document.body.appendChild(this.el);

    this.nameInput = this.el.querySelector('#creation-name');
    this.nameInput.value = CULTIVATOR_MODELS[0].name;
    this.look = {
      gender: CULTIVATOR_MODELS[0].gender,
      hair: CULTIVATOR_MODELS[0].hair,
      hairColor: CULTIVATOR_MODELS[0].hairColor,
      robeColor: CULTIVATOR_MODELS[0].robeColor,
      trimColor: CULTIVATOR_MODELS[0].trimColor,
      eyeColor: CULTIVATOR_MODELS[0].eyeColor,
      weapon: CULTIVATOR_MODELS[0].weapon
    };
    this.stage.setLook(this.look);

    this.el.querySelectorAll('[data-preset]').forEach(el => {
      el.addEventListener('click', () => {
        const m = CULTIVATOR_MODELS.find(x => x.id === el.dataset.preset);
        if (!m) return;
        this.el.querySelectorAll('[data-preset]').forEach(x => x.classList.remove('sel'));
        el.classList.add('sel');
        this.look = {
          gender: m.gender, hair: m.hair, hairColor: m.hairColor,
          robeColor: m.robeColor, trimColor: m.trimColor, eyeColor: m.eyeColor, weapon: m.weapon
        };
        this.nameInput.value = m.name;
        const mv = this.stage.setLook(this.look);
        mv.view.play('victory', 0.12);
        sfx('quest');
        this._refreshStats();
      });
    });

    this.el.querySelector('#creation-rand').addEventListener('click', () => {
      this.nameInput.value = NAMES[Math.floor(Math.random() * NAMES.length)];
    });

    this.el.querySelectorAll('.opt-row').forEach(row => {
      row.querySelectorAll('.opt, .swatch').forEach(el => {
        el.addEventListener('click', () => {
          row.querySelectorAll('.opt, .swatch').forEach(x => x.classList.remove('sel'));
          el.classList.add('sel');
          const k = row.dataset.k;
          const raw = el.dataset.v;
          const num = Number(raw);
          this.look[k] = Number.isFinite(num) && /^\d+$/.test(raw) ? num : raw;
          const mv = this.stage.setLook(this.look);
          if (k === 'weapon') mv.view.play('attack1', 0.1);
          else if (k === 'gender') mv.view.play('victory', 0.1);
          this._refreshStats();
        });
      });
    });

    this.el.querySelector('#creation-confirm').addEventListener('click', () => {
      const name = (this.nameInput.value || '').trim() || NAMES[0];
      sfx('breakthrough');
      this.onConfirm({ ...this.look }, name);
    });

    this._refreshStats();
  }

  _refreshStats() {
    const s = statsFor({ realm: 0, lv: 0 });
    const w = WEAPONS.find(([v]) => v === this.look.weapon);
    const g = this.look.gender === 'female' ? 'Nữ tu sĩ' : 'Nam tu sĩ';
    this.el.querySelector('#creation-stats').innerHTML = `
      <b>${g} · ${w ? w[1] : 'Không mang vũ khí'}</b><br>
      Cảnh giới khởi đầu: <b>${REALMS[0].name} · Tầng 1</b><br>
      Khí huyết: <b>${s.maxHp}</b> · Linh lực: <b>${s.maxMp}</b><br>
      Công kích: <b>${s.atk} (+6 Thiết Kiếm)</b> · Phòng thủ: <b>${s.def}</b><br>
      Tốc độ: <b>${s.speed}</b> · Linh thạch: <b>30</b><br>
      Túi khởi đầu: Hồi Nguyên Đan ×3, Phá Cảnh Đan ×1`;
  }

  show() {
    this.el.classList.remove('hidden');
    this.stage.setMode('creation');
    this.stage.setLook(this.look);
  }

  hide() { this.el.classList.add('hidden'); }
}
