import { ITEMS } from './items.js';
import { REALMS } from './cultivation.js';
import { ENEMY_TYPES } from '../entities/enemy.js';
import { sfx } from '../core/audio.js';

// ----- bộ đếm + nhật ký + thành tựu + hằng ngày + điểm danh (offline, theo giờ thiết bị) -----

export function newStats() {
  return {
    kills: {}, totalKills: 0, bossesKilled: 0, gathered: 0, questsDone: 0,
    goldEarned: 0, crafted: 0, islands: [], seen: {}, realmMax: 0,
    achv: [], journal: []
  };
}

export function journal(game, text) {
  const s = game.stats.journal;
  s.unshift({ t: Date.now(), text });
  if (s.length > 60) s.length = 60;
}

// ----- nhiệm vụ hằng ngày -----
export const DAILY_TASKS = [
  { id: 'gather', text: 'Hái 5 lần linh thảo / khoáng', goal: 5, gold: 40, xp: 80 },
  { id: 'kill', text: 'Diệt 10 yêu thú', goal: 10, gold: 60, xp: 120 },
  { id: 'quest', text: 'Hoàn thành 1 nhiệm vụ NPC', goal: 1, gold: 50, xp: 100 },
  { id: 'craft', text: 'Luyện đan / rèn 1 món', goal: 1, gold: 30, xp: 60 }
];

export function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function bumpDaily(game, kind, n = 1) {
  const d = game.daily;
  if (d.date !== localDate()) {
    d.date = localDate();
    d.counts = {}; d.claimed = {};
  }
  d.counts[kind] = (d.counts[kind] || 0) + n;
}

export function claimDaily(game, taskId) {
  const d = game.daily;
  const task = DAILY_TASKS.find(t => t.id === taskId);
  if (!task || d.claimed[taskId]) return false;
  if ((d.counts[taskId] || 0) < task.goal) return false;
  d.claimed[taskId] = true;
  game.player.gold += task.gold;
  game.player.gainXp(task.xp);
  game.stats.goldEarned += task.gold;
  return true;
}

// ----- điểm danh 7 ngày -----
export const CHECKIN_REWARDS = [
  { gold: 100, item: 'hoi_nguyen_dan', n: 2 },
  { gold: 120, item: 'huy_linh_dan', n: 2 },
  { gold: 150, item: 'them_y', n: 1 },
  { gold: 200, item: 'tinh_tiep', n: 3 },
  { gold: 250, item: 'kim_dan_dan', n: 1 },
  { gold: 400, item: 'pho_canh_dan', n: 1 },
  { gold: 600, item: 'linh_thu_cao', n: 1 }
];

export function checkinInfo(game) {
  const c = game.checkin;
  const today = localDate();
  return { streak: c.streak, claimedToday: c.lastDate === today, today };
}

export function claimCheckin(game) {
  const c = game.checkin;
  const today = localDate();
  if (c.lastDate === today) return null; // đã điểm danh hôm nay
  // chuỗi liên tục nếu hôm qua có điểm danh, không thì về ngày 1
  const yd = new Date(); yd.setDate(yd.getDate() - 1);
  const ydStr = `${yd.getFullYear()}-${String(yd.getMonth() + 1).padStart(2, '0')}-${String(yd.getDate()).padStart(2, '0')}`;
  c.streak = c.lastDate === ydStr ? (c.streak % 7) + 1 : 1;
  c.lastDate = today;
  const r = CHECKIN_REWARDS[c.streak - 1];
  game.player.gold += r.gold;
  if (r.item) game.addItem(r.item, r.n || 1);
  journal(game, `Điểm danh ngày ${c.streak}: +${r.gold} linh thạch${r.item ? ', ' + ITEMS[r.item].name : ''}`);
  return { day: c.streak, ...r };
}

// ----- thành tựu -----
export const ACHIEVEMENTS = [
  { id: 'first_blood', icon: '⚔️', name: 'Khai Phong', desc: 'Diệt yêu thú đầu tiên', reward: { gold: 30 }, check: s => s.totalKills >= 1 },
  { id: 'hunter10', icon: '🏹', name: 'Thợ Săn Mới', desc: 'Diệt 10 yêu thú', reward: { gold: 80 }, check: s => s.totalKills >= 10 },
  { id: 'hunter50', icon: '🗡️', name: 'Kiếm Khách', desc: 'Diệt 50 yêu thú', reward: { gold: 250 }, check: s => s.totalKills >= 50 },
  { id: 'boss1', icon: '👑', name: 'Hạ Boss', desc: 'Hạ 1 thủ lĩnh yêu thú', reward: { gold: 200 }, check: s => s.bossesKilled >= 1 },
  { id: 'gather25', icon: '🌿', name: 'Dược Đồng', desc: 'Hái 25 linh thảo / khoáng', reward: { gold: 60 }, check: s => s.gathered >= 25 },
  { id: 'quest5', icon: '📜', name: 'Người Tin Cậy', desc: 'Hoàn thành 5 nhiệm vụ', reward: { gold: 150 }, check: s => s.questsDone >= 5 },
  { id: 'rich500', icon: '💰', name: 'Khẩu Phúc', desc: 'Kiếm 500 linh thạch', reward: { item: 'hoi_nguyen_dan', n: 2 }, check: s => s.goldEarned >= 500 },
  { id: 'craft5', icon: '⚗️', name: 'Đan Sư Tập Sự', desc: 'Luyện 5 món đan / rèn', reward: { gold: 120 }, check: s => s.crafted >= 5 },
  { id: 'explore4', icon: '🗺️', name: 'Dế Lang Thang', desc: 'Đặt chân tới 4 hòn đảo', reward: { gold: 200 }, check: s => s.islands.length >= 4 },
  { id: 'explore8', icon: '🌏', name: 'Khắp Thiên Hạ', desc: 'Đặt chân tới cả 8 đảo', reward: { item: 'tien_don', n: 1 }, check: s => s.islands.length >= 8 },
  { id: 'realm2', icon: '☯️', name: 'Trúc Cơ Thành', desc: 'Đột phá lên Trúc Cơ', reward: { gold: 150 }, check: s => s.realmMax >= 1 },
  { id: 'realm4', icon: '🔮', name: 'Nguyên Anh', desc: 'Đạt cảnh giới Nguyên Anh', reward: { gold: 500 }, check: s => s.realmMax >= 3 }
];

export function checkAchievements(game) {
  for (const a of ACHIEVEMENTS) {
    if (game.stats.achv.includes(a.id)) continue;
    if (a.check(game.stats)) {
      game.stats.achv.push(a.id);
      if (a.reward.gold) game.player.gold += a.reward.gold;
      if (a.reward.item) game.addItem(a.reward.item, a.reward.n || 1);
      journal(game, `Thành tựu mở khóa: ${a.name}`);
      game.hud?.toast(`Thành tựu: ${a.icon} ${a.name} (+${a.reward.gold || 0} linh thạch)`, 'gold');
      sfx('quest');
    }
  }
}

// ----- thư viện -----
let ENEMY_LIB = null;
export function loadEnemyLib() {
  if (!ENEMY_LIB) {
    ENEMY_LIB = Object.fromEntries(Object.entries(ENEMY_TYPES).map(([k, t]) => [k, { name: t.name, lv: t.lv, boss: !!t.boss }]));
  }
  return ENEMY_LIB;
}

export function libraryRows(game) {
  if (!ENEMY_LIB) return [];
  return Object.entries(ENEMY_LIB).map(([type, info]) => ({
    ...info, type,
    seen: !!game.stats.seen[type],
    killed: game.stats.kills[type] || 0
  }));
}

export function realmName(realm) { return REALMS[realm]?.name || '?'; }