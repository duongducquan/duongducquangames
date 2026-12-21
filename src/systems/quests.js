// Nhiệm vụ: 8 nhiệm vụ chính (mỗi đảo 1) + nhiệm vụ phụ đảo đầu.
// objective: {kind:'talk'|'kill'|'collect'|'reach'|'boss', target, count, text}
import { ISLANDS } from '../world/world.js';
export const QUESTS = {
  // ----- chính -----
  m_tantu: {
    id: 'm_tantu', name: 'Khởi Hành — Linh Thảo Tân Thủ', type: 'main', island: 'tantu', giver: 'thon_truong',
    desc: 'Thôn trưởng bảo: muốn bước vào tu giới, trước hết phải tự tay hái linh thảo luyện khí.',
    objectives: [
      { kind: 'collect', target: 'linh_thao', count: 3, text: 'Hái 3 cây Linh Thảo' },
      { kind: 'kill', target: 'so_dao', count: 2, text: 'Trừ 2 Săn Đạo tạp phường' }
    ],
    rewardXp: 120, rewardItems: { hoi_nguyen_dan: 2, pho_canh_dan: 1 }, rewardGold: 50, next: 'm_thanhvan'
  },
  m_thanhvan: {
    id: 'm_thanhvan', name: 'Thanh Vân — Bái Sơn Môn', type: 'main', island: 'thanhvan', giver: 'chuong_mon',
    desc: 'Chưởng môn thử thách: dọn sạch yêu thú quanh tông môn để được nhận vào môn hạ.',
    objectives: [
      { kind: 'kill', target: 'lam_oa', count: 4, text: 'Diệt 4 Lam Oa' },
      { kind: 'kill', target: 'doc_chau', count: 3, text: 'Diệt 3 Độc Châu' }
    ],
    rewardXp: 400, rewardItems: { thanh_kiem: 1, huy_linh_dan: 2 }, rewardGold: 120, next: 'm_kiemtien'
  },
  m_kiemtien: {
    id: 'm_kiemtien', name: 'Kiếm Tiên — Kiếm Ý Trúc', type: 'main', island: 'kiemtien', giver: 'kiem_ton',
    desc: 'Kiếm Tôn cần Kiếm Pháp Trúc thất truyền trong tay lũ Kiếm Lôi.',
    objectives: [
      { kind: 'kill', target: 'kiem_loi', count: 5, text: 'Diệt Kiếm Lôi lấy trúc' },
      { kind: 'collect', target: 'kiem_thao', count: 4, text: 'Hái 4 Kiếm Diệp Thảo' }
    ],
    rewardXp: 900, rewardItems: { hap_ky_y: 1 }, rewardGold: 240, next: 'm_hoadiem'
  },
  m_hoadiem: {
    id: 'm_hoadiem', name: 'Hỏa Diệm — Trấn Hỏa Kỳ Lân', type: 'main', island: 'hoadiem', giver: 'hoa_lao',
    desc: 'Hỏa Kỳ Lân cuồng nộ sắp phun núi lửa. Hãy trấn nó lại.',
    objectives: [
      { kind: 'boss', target: 'hoa_ky_lan', count: 1, text: 'Hạ Hỏa Kỳ Lân' },
      { kind: 'collect', target: 'hoa_thach', count: 4, text: 'Lấy 4 Hỏa Tinh Thạch' }
    ],
    rewardXp: 1800, rewardItems: { kim_dan_dan: 1, liet_hoa_dao: 1 }, rewardGold: 400, next: 'm_bangphach'
  },
  m_bangphach: {
    id: 'm_bangphach', name: 'Băng Phách — Hàn Khiếp Giao Long', type: 'main', island: 'bangphach', giver: 'bang_tien_co',
    desc: 'Băng Giao Long thức giấc làm tuyết lở. Chặn nó lại.',
    objectives: [
      { kind: 'boss', target: 'bang_giao', count: 1, text: 'Hạ Băng Giao Long' },
      { kind: 'kill', target: 'bang_so', count: 5, text: 'Diệt 5 Băng Sư' }
    ],
    rewardXp: 3200, rewardItems: { nguyen_anh_dan: 1, hanc_quang_kiem: 1 }, rewardGold: 700, next: 'm_longcung'
  },
  m_longcung: {
    id: 'm_longcung', name: 'Long Cung — Truy Hồi Long Châu', type: 'main', island: 'longcung', giver: 'long_vuong',
    desc: 'Xà Vương đánh cắp Long Châu. Hồi phục biển cả, lấy lại châu.',
    objectives: [
      { kind: 'boss', target: 'xa_vuong', count: 1, text: 'Hạ Xà Phu Vương' },
      { kind: 'collect', target: 'trao_chau', count: 5, text: 'Lượm 5 Trao Châu' }
    ],
    rewardXp: 5200, rewardItems: { long_chau: 1, long_cang_thuong: 1 }, rewardGold: 1100, next: 'm_mavuc'
  },
  m_mavuc: {
    id: 'm_mavuc', name: 'Ma Vực — Sạch Hắc Khí', type: 'main', island: 'mavuc', giver: 'ma_tuong',
    desc: 'Ma Quân một tay che khuất Ma Vực. Đánh lui hắn để hắc khí tan bớt.',
    objectives: [
      { kind: 'boss', target: 'ma_quan', count: 1, text: 'Hạ Ma Quân' },
      { kind: 'kill', target: 'ma_linh', count: 6, text: 'Tan 6 Ma Linh' }
    ],
    rewardXp: 8000, rewardItems: { hoa_than_dan: 1, tuyet_vu_phan: 1 }, rewardGold: 1800, next: 'm_thientung'
  },
  m_thientung: {
    id: 'm_thientung', name: 'Thiên Cung — Vượt Kiếp Phi Thăng', type: 'main', island: 'thientung', giver: 'thien_de',
    desc: 'Thiên Đế thí luyện cuối: hạ Thiên Tướng, chứng đạo phi thăng.',
    objectives: [
      { kind: 'boss', target: 'thien_tuong', count: 1, text: 'Hạ Thiên Tướng' },
      { kind: 'kill', target: 'thien_binh', count: 5, text: 'Vượt 5 Thiên Binh' }
    ],
    rewardXp: 15000, rewardItems: { tien_don: 1, thien_cung_kiem: 1 }, rewardGold: 4000, next: null
  },
  // ----- phụ -----
  s_tantu_1: {
    id: 's_tantu_1', name: 'Phụ — Củi Cho Lão Tiều', type: 'side', island: 'tantu', giver: 'lao_tieu',
    desc: 'Lão tiều cần vài nhánh linh gỗ... nói thật là linh thảo cũng được.',
    objectives: [{ kind: 'collect', target: 'linh_thao', count: 5, text: 'Đem 5 Linh Thảo' }],
    rewardXp: 80, rewardItems: { hoi_nguyen_dan: 1 }, rewardGold: 40, next: null
  },
  s_thanhvan_1: {
    id: 's_thanhvan_1', name: 'Phụ — Luyện Đan Vật Tư', type: 'side', island: 'thanhvan', giver: 'luyen_dan_su',
    desc: 'Luyện đan sư cần tinh thiết rèn lò đan.',
    objectives: [{ kind: 'collect', target: 'tinh_tiep', count: 4, text: 'Đem 4 Tinh Thiết' }],
    rewardXp: 260, rewardItems: { huy_linh_dan: 2 }, rewardGold: 90, next: null
  }
};

export function newQuestState() { return { active: [], done: [], progress: {} }; }

// tự cấp sẵn nhiệm vụ khả dụng vào tracker (vào game, ngày mới, tăng cảnh giới) — khỏi chạy tới NPC nhận
export function autoAcceptQuests(state, realm, allUnlocked = false) {
  let added = 0;
  for (const q of Object.values(QUESTS)) {
    if (state.active.includes(q.id) || state.done.includes(q.id)) continue;
    const prev = Object.values(QUESTS).find(pq => pq.next === q.id);
    if (prev && !state.done.includes(prev.id)) continue;
    const isl = ISLANDS.find(i => i.key === q.island);
    if (!allUnlocked && isl && realm < isl.req) continue;
    state.active.push(q.id);
    added++;
  }
  return added;
}

export function questProgress(state, questId) {
  return state.progress[questId] || QUESTS[questId].objectives.map(() => 0);
}

export function isComplete(state, q) {
  const p = questProgress(state, q.id);
  return q.objectives.every((o, i) => p[i] >= o.count);
}

export function bump(state, kind, target, amount = 1, toast = null) {
  for (const qid of state.active) {
    const q = QUESTS[qid];
    if (!q) continue;
    q.objectives.forEach((o, i) => {
      if (o.kind === kind && o.target === target) {
        const p = questProgress(state, qid);
        if (p[i] < o.count) {
          p[i] = Math.min(o.count, p[i] + amount);
          state.progress[qid] = p;
          if (toast && p[i] >= o.count) toast(`Nhiệm vụ: ${o.text} — hoàn thành`, 'gold');
        }
      }
    });
  }
}
