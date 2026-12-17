import { hasSave, clearSave } from '../core/save.js';
import { sfx } from '../core/audio.js';

// Màn hình chính: logo + nút bắt đầu/tiếp tục.
export class MenuScreen {
  constructor(onNew, onContinue) {
    this.el = document.createElement('div');
    this.el.id = 'menu-screen';
    this.el.className = 'screen';
    this.el.innerHTML = `
      <div id="menu-logo">
        <h1>THẾ GIỚI TU TIÊN</h1>
        <div class="sub">IMMORTAL CULTIVATION WORLD</div>
        <div class="rule"></div>
        <div style="color:#9b8d6f;font-size:14px;letter-spacing:2px">Ngự kiếm thiên địa · Tu luyện vô tận</div>
      </div>
      <div id="menu-buttons">
        <button class="btn primary" id="menu-new">BẮT ĐẦU TU LUYỆN</button>
        <button class="btn hidden" id="menu-continue">TIẾP TỤC HÀNH TRÌNH</button>
        <button class="btn hidden" id="menu-reset">XÓA LƯU LIỆU</button>
      </div>
      <div id="menu-foot">Game 3D tiên hiệp · Chạy trên trình duyệt · Bàn phím + chuột, hỗ trợ cảm ứng</div>`;
    document.body.appendChild(this.el);

    this.el.querySelector('#menu-new').addEventListener('click', () => { sfx('quest'); onNew(); });
    this.el.querySelector('#menu-continue').addEventListener('click', () => { sfx('quest'); onContinue(); });
    this.el.querySelector('#menu-reset').addEventListener('click', () => {
      if (confirm('Xóa bỏ toàn bộ tiến trình tu luyện?')) {
        clearSave();
        this._refresh();
      }
    });
  }

  _refresh() {
    this.el.querySelector('#menu-continue').classList.toggle('hidden', !hasSave());
    this.el.querySelector('#menu-reset').classList.toggle('hidden', !hasSave());
  }

  show() { this._refresh(); this.el.classList.remove('hidden'); }
  hide() { this.el.classList.add('hidden'); }
}
