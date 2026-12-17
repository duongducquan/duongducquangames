// Vật phẩm: đan dược, linh thảo, khoáng, vũ khí, giáp.
export const ITEMS = {
  // nguyên liệu
  linh_thao: { name: 'Linh Thảo', type: 'herb', price: 12, desc: 'Dược thảo chứa linh khí, dùng luyện đan.' },
  thiet_khoang: { name: 'Thiết Khoáng', type: 'ore', price: 10, desc: 'Quặng sắt thô, rèn vũ khí.' },
  tinh_tiep: { name: 'Tinh Thiết', type: 'ore', price: 22, desc: 'Kim tinh quý, rèn pháp khí.' },
  kiem_thao: { name: 'Kiếm Diệp Thảo', type: 'herb', price: 20, desc: 'Thảo mọc nơi kiếm ý tán loạn.' },
  hoa_lien_tinh: { name: 'Hỏa Liên Tinh', type: 'herb', price: 30, desc: 'Sen lửa mọc ven dung nham.' },
  hoa_thach: { name: 'Hỏa Tinh Thạch', type: 'ore', price: 34, desc: 'Đá chứa hỏa linh lực.' },
  bang_lien: { name: 'Băng Liên', type: 'herb', price: 40, desc: 'Liên băng ngàn năm.' },
  bang_tinh_thach: { name: 'Băng Tinh Thạch', type: 'ore', price: 44, desc: 'Thạch băng vĩnh cửu.' },
  trao_chau: { name: 'Trao Châu', type: 'ore', price: 55, desc: 'Ngọc trai biển sâu.' },
  san_ho_tinh: { name: 'San Hô Tinh', type: 'herb', price: 50, desc: 'San hô kết tinh linh khí thủy.' },
  ma_thao: { name: 'Ma Thảo', type: 'herb', price: 60, desc: 'Thảo độc của Ma Vực.' },
  hac_thach: { name: 'Hắc Diệu Thạch', type: 'ore', price: 66, desc: 'Thạch đen hấp thu ánh sáng.' },
  tien_qua: { name: 'Tiên Quả', type: 'herb', price: 90, desc: 'Quả tiên hiếm thấy.' },
  tieu_kim: { name: 'Tiểu Kim Thiết', type: 'ore', price: 95, desc: 'Kim loại thiên cung.' },

  // đan dược (dùng được)
  hoi_nguyen_dan: { name: 'Hồi Nguyên Đan', type: 'pill', price: 30, use: { hp: 0.5 }, desc: 'Hồi 50% khí huyết.', icon: '🔴' },
  hoi_nguyen_dan_x3: { name: 'Hồi Nguyên Đan (x3)', type: 'bundle', gives: { hoi_nguyen_dan: 3 }, desc: 'Ba viên Hồi Nguyên Đan.', icon: '🔴' },
  huy_linh_dan: { name: 'Hồi Linh Đan', type: 'pill', price: 36, use: { mp: 0.5 }, desc: 'Hồi 50% linh lực.', icon: '🔵' },
  hoa_dan_x3: { name: 'Hỏa Hành Đan (x3)', type: 'bundle', gives: { hoa_hanh_dan: 3 }, desc: 'Tăng sát thương lửa tạm thời.', icon: '🟠' },
  bang_dan_x3: { name: 'Băng Hành Đan (x3)', type: 'bundle', gives: { bang_hanh_dan: 3 }, desc: 'Tăng sát thương băng tạm thời.', icon: '⚪' },
  ma_dan_x3: { name: 'Ma Hành Đan (x3)', type: 'bundle', gives: { ma_hanh_dan: 3 }, desc: 'Tăng sát thương ma công tạm thời.', icon: '🟣' },
  hoa_hanh_dan: { name: 'Hỏa Hành Đan', type: 'pill', price: 45, use: { buff: 'fire', time: 60 }, desc: '+30% sát thương kỹ năng trong 60s.', icon: '🟠' },
  bang_hanh_dan: { name: 'Băng Hành Đan', type: 'pill', price: 45, use: { buff: 'ice', time: 60 }, desc: '+30% sát thương kỹ năng trong 60s.', icon: '⚪' },
  ma_hanh_dan: { name: 'Ma Hành Đan', type: 'pill', price: 60, use: { buff: 'dark', time: 60 }, desc: '+30% sát thương kỹ năng trong 60s.', icon: '🟣' },
  pho_canh_dan: { name: 'Phá Cảnh Đan', type: 'pill', price: 200, desc: 'Đan cần cho đột phá Luyện Khí → Trúc Cơ và Trúc Cơ → Kim Đan.', icon: '🟡' },
  kim_dan_dan: { name: 'Kim Đan Dẫn', type: 'pill', price: 400, desc: 'Đan dẫn cho đột phá Kim Đan.', icon: '🟡' },
  nguyen_anh_dan: { name: 'Nguyên Anh Đan', type: 'pill', price: 700, desc: 'Đan dẫn cho đột phá Nguyên Anh.', icon: '🟡' },
  hoa_than_dan: { name: 'Hóa Thần Đan', type: 'pill', price: 1100, desc: 'Đan dẫn cho đột phá Hóa Thần.', icon: '🟡' },
  luyen_hu_dan: { name: 'Luyện Hư Đan', type: 'pill', price: 1600, desc: 'Đan dẫn cho đột phá Luyện Hư.', icon: '🟡' },
  hop_the_dan: { name: 'Hợp Thể Đan', type: 'pill', price: 2200, desc: 'Đan dẫn cho đột phá Hợp Thể.', icon: '🟡' },
  dai_thua_dan: { name: 'Đại Thừa Đan', type: 'pill', price: 3000, desc: 'Đan dẫn cho đột phá Đại Thừa.', icon: '🟡' },
  do_kiep_dan: { name: 'Độ Kiếp Đan', type: 'pill', price: 4000, desc: 'Đan dẫn cho đột phá Độ Kiếp.', icon: '🟡' },
  kiem_phap_tru: { name: 'Kiếm Pháp Trúc', type: 'bundle', gives: { kiem_phap_tru_1: 1 }, desc: 'Trúc ghi chép kiếm pháp cổ.', icon: '📜' },
  kiem_phap_tru_1: { name: 'Kiếm Pháp Trúc', type: 'relic', price: 500, desc: 'Vật phẩm nhiệm vụ Kiếm Tiên.', icon: '📜' },
  linh_thu_cao: { name: 'Linh Thú Cảo', type: 'special', price: 150, use: { summonPet: 'fox' }, desc: 'Cảo triệu hồi linh hồ (cáo) theo mình.', icon: '🦊' },
  long_chau: { name: 'Long Châu', type: 'relic', price: 1200, desc: 'Long châu của Long Cung.', icon: '🔮' },
  tien_don: { name: 'Tiên Đơn Thánh', type: 'relic', price: 2000, desc: 'Đơn thánh của Thiên Cung.', icon: '🔮' },

  // vũ khí
  thiet_kiem: { name: 'Thiết Kiếm', type: 'weapon', price: 60, atk: 6, desc: 'Kiếm sắt bình thường.', weapon: 'sword' },
  thanh_kiem: { name: 'Thanh Phong Kiếm', type: 'weapon', price: 220, atk: 16, desc: 'Kiếm nhẹ như gió.', weapon: 'sword' },
  hanc_quang_kiem: { name: 'Hàn Quang Kiếm', type: 'weapon', price: 700, atk: 40, desc: 'Kiếm khí lạnh thấu xương.', weapon: 'sword' },
  liet_hoa_dao: { name: 'Liệt Hỏa Đao', type: 'weapon', price: 760, atk: 44, desc: 'Đao chứa hỏa khí.', weapon: 'saber' },
  long_cang_thuong: { name: 'Long Cang Thương', type: 'weapon', price: 820, atk: 48, desc: 'Thương của thủy tộc.', weapon: 'spear' },
  tuyet_vu_phan: { name: 'Tuyết Vũ Phiến', type: 'weapon', price: 780, atk: 46, desc: 'Phiến gảy băng tuyết.', weapon: 'fan' },
  thien_cung_kiem: { name: 'Thiên Cung Kiếm', type: 'weapon', price: 1800, atk: 90, desc: 'Kiếm của thiên cung.', weapon: 'sword' },

  // giáp
  bu_doi: { name: 'Bố Đối', type: 'armor', price: 40, def: 3, desc: 'Y phục vải thô.' },
  them_y: { name: 'Thâm Y Tu Sĩ', type: 'armor', price: 180, def: 10, desc: 'Y của đệ tử tu sĩ.' },
  hap_ky_y: { name: 'Hạp Ký Y', type: 'armor', price: 640, def: 26, desc: 'Y khắc phù văn hộ thể.' },
  thien_cang_giap: { name: 'Thiên Cương Giáp', type: 'armor', price: 1600, def: 55, desc: 'Giáp của thiên binh.' },

  // pháp bảo (kích hoạt bằng phím R)
  ho_than_chung: {
    name: 'Hộ Thân Chung', type: 'treasure', price: 450, def: 12,
    treasureEffect: 'shield', cd: 18, icon: '🔔',
    desc: 'Pháp bảo hộ thể: tạo kim chung hộ thuẫn giảm 50% sát thương & kháng Lôi Kiếp trong 6s.'
  },
  tu_linh_ho_lo: {
    name: 'Tụ Linh Hồ Lô', type: 'treasure', price: 520, mpBonus: 60,
    treasureEffect: 'mana', cd: 16, icon: '🏺',
    desc: 'Pháp bảo tụ linh: hồi tức thì 45% linh lực & 20% khí huyết.'
  },
  cuu_tieu_loi_an: {
    name: 'Cửu Tiêu Lôi Ấn', type: 'treasure', price: 980, atk: 24,
    treasureEffect: 'thunder', cd: 14, icon: '💠',
    desc: 'Pháp bảo công kích: triệu hồi Cửu Tiêu Thần Lôi giáng xuống vùng phía trước.'
  }
};

export function itemName(id) { return ITEMS[id] ? ITEMS[id].name : id; }
export function itemIcon(id) {
  const it = ITEMS[id];
  if (!it) return '❔';
  if (it.icon) return it.icon;
  if (it.type === 'weapon') return it.weapon === 'sword' ? '🗡️' : it.weapon === 'saber' ? '🔪' : it.weapon === 'spear' ? '🔱' : it.weapon === 'fan' ? '🪭' : '🪄';
  if (it.type === 'armor') return '🥋';
  if (it.type === 'treasure') return '🔮';
  if (it.type === 'herb') return '🌿';
  if (it.type === 'ore') return '💎';
  if (it.type === 'pill') return '💊';
  return '📦';
}
