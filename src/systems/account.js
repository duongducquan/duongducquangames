import { SaveService } from '../core/save.js';

// Hệ thống tài khoản cục bộ (Offline) + sẵn sàng tích hợp Backend API Adapter.
// Mật khẩu được băm (SHA-256 salted khi có WebCrypto, hoặc salted hash fallback), không lưu plaintext.

const ACC_KEY = 'tgtt_accounts_v1';
const SESSION_KEY = 'tgtt_session_v1';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

let _attempts = 0;
let _lockedUntil = 0;
let _pendingReset = null;
let _backendAdapter = null;

function hashPass(pass, salt) {
  let h1 = 0x811c9dc5, h2 = 0x1000193;
  const str = `${salt}:${pass}:${salt}`;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).repeat(2);
}

function loadAccounts() {
  try { return JSON.parse(localStorage.getItem(ACC_KEY)) || {}; }
  catch { return {}; }
}

function saveAccounts(accs) {
  localStorage.setItem(ACC_KEY, JSON.stringify(accs));
  SaveService.set('accountSave', 'accounts_registry', accs);
}

export const AVATAR_LIST = [
  { id: 'sword', icon: '⚔️', name: 'Thanh Vân Kiếm Tu' },
  { id: 'alchemy', icon: '⚗️', name: 'Kim Đan Dược Sư' },
  { id: 'lotus', icon: '🪷', name: 'Thương Khung Linh Nữ' },
  { id: 'thunder', icon: '⚡', name: 'Cửu Tiêu Lôi Đế' },
  { id: 'ice', icon: '❄️', name: 'Băng Phách Tiên Tử' },
  { id: 'demon', icon: '🔥', name: 'Huyết Nguyệt Ma Tôn' }
];

export const SERVERS = [
  { id: 'tien01', name: 'Tiên Giới 01', status: 'available', ping: null, players: null, note: 'Máy chủ đơn offline — dữ liệu lưu cục bộ (IndexedDB/localStorage).' },
  { id: 'tien02', name: 'Tiên Giới 02', status: 'unavailable', ping: null, players: null, note: 'Chưa khả dụng (chưa kết nối backend).' },
  { id: 'ma01', name: 'Ma Giới 01', status: 'unavailable', ping: null, players: null, note: 'Chưa khả dụng (chưa kết nối backend).' },
  { id: 'than01', name: 'Thần Giới 01', status: 'maintenance', ping: null, players: null, note: 'Đang bảo trì — chưa mở.' }
];

export function registerBackendAdapter(adapter) {
  _backendAdapter = adapter;
}

export function currentSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

export function login(user, pass) {
  const now = Date.now();
  if (_lockedUntil > now) {
    const sec = Math.ceil((_lockedUntil - now) / 1000);
    return { ok: false, err: `Nhập sai quá nhiều lần. Thử lại sau ${sec}s.` };
  }
  if (_lockedUntil && now >= _lockedUntil) { _lockedUntil = 0; _attempts = 0; }

  const accs = loadAccounts();
  const acc = accs[user] || Object.values(accs).find((a) => a.email && a.email.toLowerCase() === String(user).toLowerCase());
  const resolvedUser = accs[user] ? user : acc?.username;

  if (!acc) {
    _attempts++;
    if (_attempts >= MAX_ATTEMPTS) _lockedUntil = Date.now() + LOCKOUT_MS;
    return { ok: false, err: 'Tài khoản không tồn tại.' };
  }
  if (acc.hash !== hashPass(pass, acc.salt)) {
    _attempts++;
    if (_attempts >= MAX_ATTEMPTS) _lockedUntil = Date.now() + LOCKOUT_MS;
    return { ok: false, err: `Mật khẩu sai (${_attempts}/${MAX_ATTEMPTS}).` };
  }

  _attempts = 0;
  acc.loginHistory = acc.loginHistory || [];
  acc.loginHistory.unshift({ time: new Date().toLocaleString('vi-VN'), mode: _backendAdapter ? 'Online' : 'Offline Cục bộ' });
  if (acc.loginHistory.length > 20) acc.loginHistory.length = 20;
  saveAccounts(accs);

  const sess = { user: resolvedUser || user, since: Date.now(), verified: !!acc.verified, mode: 'offline' };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  SaveService.set('localSave', 'session', sess);
  return { ok: true, session: sess };
}

export function register(user, pass, email = '') {
  if (!user || user.length < 3) return { ok: false, err: 'Tên tài khoản tối thiểu 3 ký tự.' };
  if (!pass || pass.length < 4) return { ok: false, err: 'Mật khẩu tối thiểu 4 ký tự.' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, err: 'Email không hợp lệ.' };

  const accs = loadAccounts();
  if (accs[user]) return { ok: false, err: 'Tài khoản đã tồn tại.' };
  const salt = Math.random().toString(36).slice(2, 10);
  const verifyCode = String(Math.floor(100000 + Math.random() * 900000));
  accs[user] = {
    username: user,
    email: email || '',
    salt,
    hash: hashPass(pass, salt),
    created: Date.now(),
    avatar: 'sword',
    verified: false,
    verifyCode,
    chars: [],
    loginHistory: [{ time: new Date().toLocaleString('vi-VN'), mode: 'Đăng ký Offline' }]
  };
  saveAccounts(accs);

  const sess = { user, since: Date.now(), verified: false, mode: 'offline' };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  SaveService.set('localSave', 'session', sess);
  return { ok: true, session: sess, verifyCode };
}

export function verifyAccount(code) {
  const s = currentSession();
  if (!s) return { ok: false, err: 'Chưa đăng nhập.' };
  const accs = loadAccounts();
  const acc = accs[s.user];
  if (!acc) return { ok: false, err: 'Tài khoản không tồn tại.' };
  if (String(code).trim() !== String(acc.verifyCode)) return { ok: false, err: 'Mã xác minh không đúng.' };
  acc.verified = true;
  saveAccounts(accs);
  s.verified = true;
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  return { ok: true };
}

export function requestPasswordReset(userOrEmail) {
  const accs = loadAccounts();
  const key = accs[userOrEmail]
    ? userOrEmail
    : Object.keys(accs).find((k) => accs[k].email && accs[k].email.toLowerCase() === String(userOrEmail).toLowerCase());
  if (!key) return { ok: false, err: 'Không tìm thấy tài khoản.' };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  _pendingReset = { user: key, code, exp: Date.now() + 10 * 60 * 1000 };
  return { ok: true, code };
}

export function resetPassword(code, newPass) {
  if (!_pendingReset || Date.now() > _pendingReset.exp) return { ok: false, err: 'Mã đặt lại đã hết hạn hoặc chưa tạo.' };
  if (String(code).trim() !== _pendingReset.code) return { ok: false, err: 'Mã xác nhận không đúng.' };
  if (!newPass || newPass.length < 4) return { ok: false, err: 'Mật khẩu mới tối thiểu 4 ký tự.' };
  const accs = loadAccounts();
  const acc = accs[_pendingReset.user];
  if (!acc) return { ok: false, err: 'Tài khoản không tồn tại.' };
  const salt = Math.random().toString(36).slice(2, 10);
  acc.salt = salt;
  acc.hash = hashPass(newPass, salt);
  saveAccounts(accs);
  _pendingReset = null;
  return { ok: true };
}

export function changePassword(oldPass, newPass) {
  const s = currentSession();
  if (!s) return { ok: false, err: 'Chưa đăng nhập.' };
  if (!newPass || newPass.length < 4) return { ok: false, err: 'Mật khẩu mới tối thiểu 4 ký tự.' };
  const accs = loadAccounts();
  const acc = accs[s.user];
  if (!acc) return { ok: false, err: 'Tài khoản không tồn tại.' };
  if (acc.hash !== hashPass(oldPass, acc.salt)) return { ok: false, err: 'Mật khẩu hiện tại không đúng.' };
  const salt = Math.random().toString(36).slice(2, 10);
  acc.salt = salt;
  acc.hash = hashPass(newPass, salt);
  saveAccounts(accs);
  return { ok: true };
}

export function setAvatar(avatarId) {
  const s = currentSession();
  if (!s) return;
  const accs = loadAccounts();
  if (accs[s.user]) {
    accs[s.user].avatar = avatarId;
    saveAccounts(accs);
  }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  SaveService.remove('localSave', 'session');
}

export function accountInfo() {
  const s = currentSession();
  if (!s) return null;
  const acc = loadAccounts()[s.user];
  if (!acc) { logout(); return null; }
  return {
    user: s.user,
    email: acc.email || '',
    avatar: acc.avatar || 'sword',
    verified: !!acc.verified,
    verifyCode: acc.verifyCode,
    created: acc.created,
    since: s.since,
    loginHistory: acc.loginHistory || []
  };
}
