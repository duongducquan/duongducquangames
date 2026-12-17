import { login, register, logout, currentSession, SERVERS, accountInfo } from '../systems/account.js';
import { sfx } from '../core/audio.js';

// Luồng đăng nhập offline: form tài khoản → chọn máy chủ → tạo nhân vật.
// Bản offline: chỉ "Tiên Giới 01" khả dụng, máy chủ khác hiển thị đúng trạng thái (không giả online).
export class LoginFlow {
  constructor(onDone) {
    this.onDone = onDone;
    this.el = document.createElement('div');
    this.el.id = 'login-screen';
    this.el.className = 'screen hidden';
    this.el.innerHTML = `
      <div style="background:rgba(8,10,14,.82);border:1px solid #3a3428;border-radius:10px;padding:28px 34px;min-width:340px;max-width:400px;box-shadow:0 0 40px rgba(0,0,0,.6)">
        <h2 style="color:var(--gold);text-align:center;letter-spacing:4px;margin:0 0 4px">THẾ GIỚI TU TIÊN</h2>
        <div id="login-sub" style="text-align:center;color:#9b8d6f;font-size:13px;margin-bottom:18px">Đăng nhập tài khoản · Bản chơi đơn offline</div>
        <div id="login-body"></div>
      </div>
      <div id="login-foot" style="position:absolute;bottom:16px;color:#5c5442;font-size:12px">Tài khoản lưu cục bộ trên máy này · Mật khẩu được băm, không lưu dạng văn bản</div>`;
    document.body.appendChild(this.el);
  }

  show() {
    this.el.classList.remove('hidden');
    const sess = currentSession();
    if (sess) this._serverStep(sess.user);
    else this._formStep();
  }

  hide() { this.el.classList.add('hidden'); }

  _body(html) { this.el.querySelector('#login-body').innerHTML = html; }

  _formStep() {
    this._body(`
      <div style="display:flex;flex-direction:column;gap:10px">
        <input id="lg-user" placeholder="Tên tài khoản" style="background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:9px 12px;border-radius:6px;font-size:14px" autocomplete="off">
        <input id="lg-pass" type="password" placeholder="Mật khẩu" style="background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:9px 12px;border-radius:6px;font-size:14px">
        <div id="lg-err" style="color:#e06a5a;font-size:13px;min-height:16px"></div>
        <button class="btn primary" id="lg-in">ĐĂNG NHẬP</button>
        <button class="btn" id="lg-up">TẠO TÀI KHOẢN MỚI</button>
        <button class="btn small" id="lg-guest" style="opacity:.7;margin-top:6px">Chơi thử không cần tài khoản (khách)</button>
      </div>`);
    const user = this.el.querySelector('#lg-user');
    const pass = this.el.querySelector('#lg-pass');
    const err = this.el.querySelector('#lg-err');
    const done = u => { sfx('quest'); this._serverStep(u); };
    this.el.querySelector('#lg-in').addEventListener('click', () => {
      const r = login(user.value.trim(), pass.value);
      if (r.ok) done(user.value.trim()); else err.textContent = r.err;
    });
    this.el.querySelector('#lg-up').addEventListener('click', () => {
      const r = register(user.value.trim(), pass.value);
      if (r.ok) done(user.value.trim()); else err.textContent = r.err;
    });
    this.el.querySelector('#lg-guest').addEventListener('click', () => done(null));
    [user, pass].forEach(i => i.addEventListener('keydown', e => {
      if (e.key === 'Enter') this.el.querySelector('#lg-in').click();
    }));
    user.focus();
  }

  _serverStep(user) {
    this.el.querySelector('#login-sub').textContent =
      user ? `Chào mừng, ${user} · Chọn máy chủ` : 'Chơi với tư cách khách · Chọn máy chủ';
    this._body(`
      <div style="display:flex;flex-direction:column;gap:8px">
        ${SERVERS.map(s => `
          <button class="btn ${s.status === 'available' ? 'primary' : ''}" data-server="${s.id}" ${s.status !== 'available' ? 'disabled style="opacity:.4;cursor:not-allowed"' : ''}>
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;background:${s.status === 'available' ? '#5ad06a' : s.status === 'maintenance' ? '#e0c04a' : '#777'}"></span>
            ${s.name}<span style="float:right;font-size:11px;color:#9b8d6f">${s.status === 'available' ? 'Mở' : s.status === 'maintenance' ? 'Bảo trì' : 'Chưa khả dụng'}</span>
            <div style="font-size:11px;color:#6b5f47;text-align:left;margin-top:3px">${s.note}</div>
          </button>`).join('')}
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn small" id="lg-back" style="flex:1">← Đổi tài khoản</button>
          ${user ? `<button class="btn small" id="lg-out" style="flex:1">Đăng xuất</button>` : ''}
        </div>
        ${user ? `<div style="font-size:11px;color:#5c5442;margin-top:6px;text-align:center">Tài khoản tạo ngày ${new Date(accountInfo().created).toLocaleDateString('vi-VN')}</div>` : ''}
      </div>`);
    this.el.querySelectorAll('[data-server]').forEach(b => {
      b.addEventListener('click', () => {
        const s = SERVERS.find(x => x.id === b.dataset.server);
        if (s.status !== 'available') return;
        sfx('quest');
        this.hide();
        this.onDone();
      });
    });
    this.el.querySelector('#lg-back').addEventListener('click', () => this._formStep());
    this.el.querySelector('#lg-out')?.addEventListener('click', () => { logout(); this._formStep(); });
  }
}
