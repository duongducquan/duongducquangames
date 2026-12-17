// 10 cảnh giới tu luyện.
export const REALMS = [
  { name: 'Luyện Khí', levels: 9, color: '#9ad0a8' },
  { name: 'Trúc Cơ', levels: 3, color: '#7fb4d8' },
  { name: 'Kim Đan', levels: 3, color: '#e8c84a' },
  { name: 'Nguyên Anh', levels: 3, color: '#e8a0d8' },
  { name: 'Hóa Thần', levels: 3, color: '#a88ae8' },
  { name: 'Luyện Hư', levels: 3, color: '#8ae8e0' },
  { name: 'Hợp Thể', levels: 3, color: '#e88a6a' },
  { name: 'Đại Thừa', levels: 3, color: '#f0f0c8' },
  { name: 'Độ Kiếp', levels: 3, color: '#d8b0ff' },
  { name: 'Tiên Nhân', levels: 1, color: '#ffe98a' }
];

export const STAGE_NAMES = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ'];

export function realmTotalLevels() {
  return REALMS.reduce((s, r) => s + r.levels, 0);
}

// Chỉ số toàn cục 0..(tổng cấp - 1)
export function globalLevel(state) {
  let n = 0;
  for (let r = 0; r < state.realm; r++) n += REALMS[r].levels;
  return n + state.lv;
}

export function xpNeed(state) {
  const g = globalLevel(state);
  return Math.floor(60 * Math.pow(1.32, g));
}

// Nhân cảnh giới: mỗi cảnh giới mạnh hơn ~1.85 lần.
export function realmMult(state) {
  return Math.pow(1.85, state.realm) * (1 + state.lv * 0.12);
}

export function statsFor(state) {
  const m = realmMult(state);
  return {
    maxHp: Math.floor(100 * m),
    maxMp: Math.floor(60 * m),
    atk: Math.floor(12 * m),
    def: Math.floor(4 * m),
    speed: 5.2 + Math.min(3, state.realm * 0.35)
  };
}

// Cần đan để đột phá lớn (sang cảnh giới mới)
export function breakthroughPill(state) {
  return ['pho_canh_dan', 'pho_canh_dan', 'kim_dan_dan', 'nguyen_anh_dan', 'hoa_than_dan', 'luyen_hu_dan', 'hop_the_dan', 'dai_thua_dan', 'do_kiep_dan', null][state.realm];
}

export function realmLabel(state) {
  const r = REALMS[state.realm];
  if (r.levels === 1) return r.name;
  const stage = STAGE_NAMES[Math.min(2, Math.floor(state.lv / Math.ceil(r.levels / 3)))];
  return `${r.name} ${stage}`;
}

export function shortRealm(state) {
  return `${REALMS[state.realm].name} tầng ${state.lv + 1}`;
}

export function newXState() { return { realm: 0, lv: 0, xp: 0 }; }

// Trả về true nếu tăng cấp (trong cùng cảnh giới)
export function gainXp(state, amount) {
  state.xp += amount;
  let leveled = false;
  while (state.lv < REALMS[state.realm].levels - 1 && state.xp >= xpNeed(state)) {
    state.xp -= xpNeed(state);
    state.lv++;
    leveled = true;
  }
  // đầy thanh xp ở tầng chót → chờ đột phá (không tự tăng)
  return leveled;
}

export function canBreakthrough(state, hasItem) {
  const pill = breakthroughPill(state);
  if (state.realm >= REALMS.length - 1 && state.lv >= REALMS[state.realm].levels - 1) return 'apex';
  if (state.lv < REALMS[state.realm].levels - 1) return 'level';
  if (state.xp < xpNeed(state)) return 'xp';
  if (pill && !hasItem(pill)) return 'pill';
  return 'ok';
}
