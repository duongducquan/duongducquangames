// Đăng nhập/đăng ký OFFLINE cục bộ. Mật khẩu được băm, không lưu plaintext.
// Không giả lập online: chỉ 1 "máy chủ đơn" khả dụng, các máy chủ khác ghi rõ là chưa khả dụng.

const ACC_KEY = 'tgtt_accounts_v1';
const SESSION_KEY = 'tgtt_session_v1';

// Salted hash nhỏ (không phải chuẩn mật mã — đủ để không lưu plaintext, ghi rõ giới hạn).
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

export const SERVERS = [
  { id: 'tien01', name: 'Tiên Giới 01', status: 'available', note: 'Máy chủ đơn offline — dữ liệu lưu trên máy này.' },
  { id: 'tien02', name: 'Tiên Giới 02', status: 'unavailable', note: 'Chưa khả dụng (bản offline).' },
  { id: 'ma01', name: 'Ma Giới 01', status: 'unavailable', note: 'Chưa khả dụng (bản offline).' },
  { id: 'than01', name: 'Thần Giới 01', status: 'maintenance', note: 'Bảo trì — chưa mở.' }
];

export function currentSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

export function login(user, pass) {
  const accs = loadAccounts();
  const acc = accs[user];
  if (!acc) return { ok: false, err: 'Tài khoản không tồn tại.' };
  if (acc.hash !== hashPass(pass, acc.salt)) return { ok: false, err: 'Mật khẩu sai.' };
  const sess = { user, since: Date.now() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  return { ok: true, session: sess };
}

export function register(user, pass) {
  if (!user || user.length < 3) return { ok: false, err: 'Tên tài khoản tối thiểu 3 ký tự.' };
  if (!pass || pass.length < 4) return { ok: false, err: 'Mật khẩu tối thiểu 4 ký tự.' };
  const accs = loadAccounts();
  if (accs[user]) return { ok: false, err: 'Tài khoản đã tồn tại.' };
  const salt = Math.random().toString(36).slice(2, 10);
  accs[user] = { salt, hash: hashPass(pass, salt), created: Date.now(), chars: [] };
  localStorage.setItem(ACC_KEY, JSON.stringify(accs));
  const sess = { user, since: Date.now() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  return { ok: true, session: sess };
}

export function logout() { localStorage.removeItem(SESSION_KEY); }

export function accountInfo() {
  const s = currentSession();
  if (!s) return null;
  const acc = loadAccounts()[s.user];
  if (!acc) { logout(); return null; }
  return { user: s.user, created: acc.created, since: s.since };
}
