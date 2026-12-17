const TUTORIAL_STEPS = [
  {
    title: 'Chào mừng đến Thế Giới Tu Tiên',
    body: 'Bạn đang đặt chân vào Bát Đại Tiên Đảo. Hãy thu thập linh thảo, diệt yêu thú, tích lũy linh nghiệm và đột phá 10 đại cảnh giới để phi thăng Tiên Nhân.'
  },
  {
    title: 'Di chuyển & Điều khiển Camera',
    body: 'Dùng phím <b>W A S D</b> để di chuyển, <b>Space</b> để nhảy, <b>Shift</b> để chạy nhanh, <b>Q</b> để né tránh. Nhấp chuột vào màn hình để khóa chuột xoay góc nhìn, cuộn chuột để thu phóng.'
  },
  {
    title: 'Chiến đấu & Kỹ năng',
    body: '<b>Chuột trái</b> để tung liên kích kiếm pháp. Nhấn phím <b>1 – 8</b> để thi triển 8 môn tuyệt kỹ (Kiếm, Chưởng, Hỏa, Băng, Lôi, Phong, Trận Pháp, Thần Thông).'
  },
  {
    title: 'Tu luyện, Độ Kiếp & Ngự Kiếm',
    body: 'Nhấn <b>T</b> để tọa thiền hồi phục nhanh. Mở bảng Tu Luyện để <b>Đột Phá</b>. Từ cảnh giới <b>Trúc Cơ</b> có thể nhấn <b>F</b> để Ngự Kiếm Phi Hành; từ <b>Kim Đan</b> trở lên phải vượt qua <b>Lôi Kiếp</b>!'
  },
  {
    title: 'Pháp Bảo, Linh Thú & Bí Cảnh',
    body: 'Trang bị <b>Pháp Bảo</b> và nhấn <b>R</b> để kích hoạt kỹ năng hộ thân hoặc thần lôi. Tìm cổng <b>Bí Cảnh</b> trên đảo để săn bảo vật, và mở <b>Bản đồ (M)</b> để dịch chuyển hoặc ghim vị trí.'
  }
];

export class TutorialOverlay {
  constructor() {
    this.el = document.createElement('div');
    this.el.id = 'tutorial-overlay';
    this.el.className = 'hidden';
    this.el.style.cssText = 'position:fixed;inset:0;z-index:48;background:rgba(8,10,14,.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;';
    document.body.appendChild(this.el);
    this.step = 0;
  }

  show(force = false) {
    if (!force && localStorage.getItem('tgtt_tutorial_done') === '1') return;
    this.step = 0;
    this.el.classList.remove('hidden');
    this.render();
  }

  hide(markDone = true) {
    if (markDone) localStorage.setItem('tgtt_tutorial_done', '1');
    this.el.classList.add('hidden');
  }

  render() {
    const s = TUTORIAL_STEPS[this.step];
    const isLast = this.step === TUTORIAL_STEPS.length - 1;
    this.el.innerHTML = `
      <div style="width:min(520px,92vw);background:linear-gradient(180deg,rgba(24,19,13,.98),rgba(14,11,8,.98));border:1px solid var(--gold);border-radius:6px;padding:22px 26px;box-shadow:0 0 40px rgba(0,0,0,.8)">
        <div style="font-size:12px;color:#9b8d6f;letter-spacing:2px;margin-bottom:6px">HƯỚNG DẪN TÂN THỦ · BƯỚC ${this.step + 1}/${TUTORIAL_STEPS.length}</div>
        <h3 style="color:var(--gold);margin:0 0 12px;font-size:19px">${s.title}</h3>
        <p style="font-size:14px;line-height:1.8;color:#e8dcc0;margin-bottom:18px">${s.body}</p>
        <div style="display:flex;justify-content:space-between;gap:10px">
          <button class="btn small" id="tut-skip">Bỏ qua</button>
          <div style="display:flex;gap:8px">
            ${this.step > 0 ? '<button class="btn small" id="tut-prev">← Trước</button>' : ''}
            <button class="btn small primary" id="tut-next">${isLast ? 'Bắt đầu tu luyện ✓' : 'Tiếp theo →'}</button>
          </div>
        </div>
      </div>`;

    this.el.querySelector('#tut-skip').onclick = () => this.hide(true);
    this.el.querySelector('#tut-prev')?.addEventListener('click', () => { this.step--; this.render(); });
    this.el.querySelector('#tut-next').onclick = () => {
      if (isLast) this.hide(true);
      else { this.step++; this.render(); }
    };
  }
}
