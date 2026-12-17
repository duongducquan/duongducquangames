import {
  login, register, logout, currentSession, SERVERS, accountInfo,
  requestPasswordReset, resetPassword, verifyAccount, AVATAR_LIST, setAvatar
} from '../systems/account.js';
import { sfx } from '../core/audio.js';

export class LoginFlow {
  constructor(onDone) {
    this.onDone = onDone;
    this.el = document.createElement('div');
    this.el.id = 'login-screen';
    this.el.className = 'screen hidden';
    this.el.style.cssText = 'z-index:34;background:radial-gradient(ellipse at 50% 30%, rgba(12,14,19,.58), rgba(8,10,14,.92));color-scheme:dark;';
    this.el.innerHTML = `
      <div style="background:rgba(12,14,19,.92);backdrop-filter:blur(10px);border:1px solid var(--gold-dim);border-radius:8px;padding:26px 32px;min-width:340px;max-width:420px;width:92vw;box-shadow:0 0 44px rgba(0,0,0,.8)">
        <h2 style="color:var(--gold);text-align:center;letter-spacing:4px;margin:0 0 4px">THẾ GIỚI TU TIÊN</h2>
        <div id="login-sub" style="text-align:center;color:#9b8d6f;font-size:13px;margin-bottom:18px">Đăng nhập tài khoản · Bản chơi đơn offline</div>
        <div id="login-body"></div>
      </div>
      <div id="login-foot" style="position:absolute;bottom:14px;color:#6b5f47;font-size:12px;text-align:center;padding:0 12px">
        Lưu trữ IndexedDB &amp; localStorage · Mật khẩu được băm, không lưu dạng văn bản
      </div>`;
    document.body.appendChild(this.el);
  }

  show() {
    this.el.classList.remove('hidden');
    const sess = currentSession();
    if (sess) this._serverStep(sess.user);
    else this._formStep('login');
  }

  hide() { this.el.classList.add('hidden'); }
  _body(html) { this.el.querySelector('#login-body').innerHTML = html; }

  _formStep(mode = 'login') {
    const inpStyle = 'background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:9px 12px;border-radius:5px;font-size:14px;width:100%';
    if (mode === 'forgot') {
      this.el.querySelector('#login-sub').textContent = 'Quên mật khẩu · Khôi phục tài khoản cục bộ';
      this._body(`
        <div style="display:flex;flex-direction:column;gap:10px">
          <input id="fg-user" placeholder="Tên tài khoản hoặc Email" style="${inpStyle}">
          <div id="lg-err" style="color:#e06a5a;font-size:12px;min-height:16px"></div>
          <button class="btn primary" id="fg-send">LẤY MÃ ĐẶT LẠI</button>
          <button class="btn small" id="fg-back">← Quay lại đăng nhập</button>
        </div>`);
      this.el.querySelector('#fg-send').onclick = () => {
        const r = requestPasswordReset(this.el.querySelector('#fg-user').value.trim());
        if (!r.ok) { this.el.querySelector('#lg-err').textContent = r.err; return; }
        this._resetStep(r.code);
      };
      this.el.querySelector('#fg-back').onclick = () => this._formStep('login');
      return;
    }

    const isReg = mode === 'register';
    this.el.querySelector('#login-sub').textContent = isReg
      ? 'Đăng ký tài khoản mới (Offline)'
      : 'Đăng nhập tài khoản · Bản chơi đơn offline';

    this._body(`
      <div style="display:flex;flex-direction:column;gap:10px">
        <input id="lg-user" placeholder="Tên tài khoản${isReg ? ' (>= 3 ký tự)' : ' hoặc Email'}" style="${inpStyle}" autocomplete="off">
        ${isReg ? `<input id="lg-email" placeholder="Email (không bắt buộc)" style="${inpStyle}" autocomplete="off">` : ''}
        <input id="lg-pass" type="password" placeholder="Mật khẩu (>= 4 ký tự)" style="${inpStyle}">
        ${isReg ? `<input id="lg-pass2" type="password" placeholder="Nhập lại mật khẩu" style="${inpStyle}">` : ''}
        <div id="lg-err" style="color:#e06a5a;font-size:12px;min-height:16px"></div>
        <button class="btn primary" id="lg-submit">${isReg ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP'}</button>
        <div style="display:flex;gap:8px">
          <button class="btn small" id="lg-toggle" style="flex:1">${isReg ? 'Đã có tài khoản' : 'Tạo tài khoản'}</button>
          ${!isReg ? `<button class="btn small" id="lg-forgot" style="flex:1">Quên mật khẩu?</button>` : ''}
        </div>
        <button class="btn small" id="lg-guest" style="opacity:.78;margin-top:4px">Chế độ Khách (Thử nghiệm Offline)</button>
      </div>`);

    const user = this.el.querySelector('#lg-user');
    const pass = this.el.querySelector('#lg-pass');
    const err = this.el.querySelector('#lg-err');

    this.el.querySelector('#lg-submit').onclick = () => {
      if (isReg) {
        const p2 = this.el.querySelector('#lg-pass2').value;
        const email = this.el.querySelector('#lg-email').value.trim();
        if (pass.value !== p2) { err.textContent = 'Mật khẩu xác nhận không khớp.'; return; }
        const r = register(user.value.trim(), pass.value, email);
        if (r.ok) { sfx('quest'); this._verifyStep(r.verifyCode); }
        else err.textContent = r.err;
      } else {
        const r = login(user.value.trim(), pass.value);
        if (r.ok) { sfx('quest'); this._serverStep(r.session.user); }
        else err.textContent = r.err;
      }
    };
    this.el.querySelector('#lg-toggle').onclick = () => this._formStep(isReg ? 'login' : 'register');
    this.el.querySelector('#lg-forgot')?.addEventListener('click', () => this._formStep('forgot'));
    this.el.querySelector('#lg-guest').onclick = () => { sfx('quest'); this._serverStep(null); };
    [user, pass].forEach((i) => i.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.el.querySelector('#lg-submit').click();
    }));
    user.focus();
  }

  _resetStep(codeHint) {
    const inpStyle = 'background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:9px 12px;border-radius:5px;font-size:14px;width:100%';
    this._body(`
      <div style="display:flex;flex-direction:column;gap:10px">
        <div style="font-size:12px;color:#8ee8b8;background:rgba(46,196,182,.12);padding:8px;border-radius:4px">
          Mã khôi phục offline: <b>${codeHint}</b>
        </div>
        <input id="rs-code" placeholder="Nhập mã xác nhận" style="${inpStyle}">
        <input id="rs-pass" type="password" placeholder="Mật khẩu mới" style="${inpStyle}">
        <div id="lg-err" style="color:#e06a5a;font-size:12px;min-height:16px"></div>
        <button class="btn primary" id="rs-ok">ĐẶT LẠI MẬT KHẨU</button>
        <button class="btn small" id="rs-back">Quay lại</button>
      </div>`);
    this.el.querySelector('#rs-ok').onclick = () => {
      const r = resetPassword(this.el.querySelector('#rs-code').value, this.el.querySelector('#rs-pass').value);
      if (r.ok) { sfx('quest'); this._formStep('login'); }
      else this.el.querySelector('#lg-err').textContent = r.err;
    };
    this.el.querySelector('#rs-back').onclick = () => this._formStep('login');
  }

  _verifyStep(codeHint) {
    const info = accountInfo();
    const hint = codeHint || info?.verifyCode || '------';
    this.el.querySelector('#login-sub').textContent = 'Xác minh tài khoản';
    this._body(`
      <div style="display:flex;flex-direction:column;gap:10px">
        <div style="font-size:12px;color:#8ee8b8;background:rgba(46,196,182,.12);padding:8px;border-radius:4px">
          Mã xác minh (Offline): <b>${hint}</b>
        </div>
        <input id="vf-code" placeholder="Nhập mã 6 số" style="background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:9px 12px;border-radius:5px;font-size:14px">
        <div id="lg-err" style="color:#e06a5a;font-size:12px;min-height:16px"></div>
        <button class="btn primary" id="vf-ok">XÁC MINH</button>
        <button class="btn small" id="vf-skip">Bỏ qua lúc này</button>
      </div>`);
    this.el.querySelector('#vf-ok').onclick = () => {
      const r = verifyAccount(this.el.querySelector('#vf-code').value);
      if (r.ok) { sfx('quest'); this._serverStep(info?.user); }
      else this.el.querySelector('#lg-err').textContent = r.err;
    };
    this.el.querySelector('#vf-skip').onclick = () => this._serverStep(info?.user);
  }

  _serverStep(user) {
    const info = user ? accountInfo() : null;
    this.el.querySelector('#login-sub').textContent =
      user ? `Đạo hữu: ${user} · Chọn máy chủ` : 'Chế độ Khách (Offline) · Chọn máy chủ';
    this._body(`
      <div style="display:flex;flex-direction:column;gap:8px">
        ${info ? `
          <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.04);padding:8px 10px;border-radius:5px;font-size:12px;margin-bottom:4px">
            <span>${AVATAR_LIST.find(a => a.id === info.avatar)?.icon || '⚔️'} ${info.user} ${info.verified ? '<b style="color:#5ad06a">✓</b>' : '<span style="color:#e0c04a">(Chưa xác minh)</span>'}</span>
            <select id="lg-avatar" style="background:#0d0f13;color:#e8dcc0;border:1px solid #3a3428;border-radius:4px;font-size:11px;padding:2px 6px">
              ${AVATAR_LIST.map((a) => `<option value="${a.id}" ${a.id === info.avatar ? 'selected' : ''}>${a.icon} ${a.name}</option>`).join('')}
            </select>
          </div>` : ''}
        ${SERVERS.map((s) => `
          <button class="btn ${s.status === 'available' ? 'primary' : ''}" data-server="${s.id}" ${s.status !== 'available' ? 'disabled style="opacity:.42;cursor:not-allowed"' : ''}>
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;background:${s.status === 'available' ? '#5ad06a' : s.status === 'maintenance' ? '#e0c04a' : '#777'}"></span>
            ${s.name}
            <span style="float:right;font-size:11px;color:#9b8d6f">${s.status === 'available' ? 'Mở · Ping: Chưa khả dụng' : s.status === 'maintenance' ? 'Bảo trì' : 'Chưa khả dụng'}</span>
            <div style="font-size:11px;color:#6b5f47;text-align:left;margin-top:3px">${s.note}</div>
          </button>`).join('')}
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn small" id="lg-back" style="flex:1">← Đổi tài khoản</button>
          ${user ? `<button class="btn small" id="lg-out" style="flex:1">Đăng xuất</button>` : ''}
        </div>
        ${info ? `<div style="font-size:11px;color:#6b5f47;margin-top:4px;text-align:center">Tạo ngày ${new Date(info.created).toLocaleDateString('vi-VN')} · Đăng nhập gần nhất: ${info.loginHistory?.[0]?.time || 'Hôm nay'}</div>` : ''}
      </div>`);

    this.el.querySelector('#lg-avatar')?.addEventListener('change', (e) => {
      setAvatar(e.target.value);
      this._serverStep(user);
    });
    this.el.querySelectorAll('[data-server]').forEach((b) => {
      b.addEventListener('click', () => {
        const s = SERVERS.find((x) => x.id === b.dataset.server);
        if (s.status !== 'available') return;
        sfx('quest');
        this.hide();
        this.onDone();
      });
    });
    this.el.querySelector('#lg-back').addEventListener('click', () => this._formStep('login'));
    this.el.querySelector('#lg-out')?.addEventListener('click', () => { logout(); this._formStep('login'); });
  }
}
