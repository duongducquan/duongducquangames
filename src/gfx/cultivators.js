// 20 mẫu nhân vật Tu Tiên chuẩn phong cách hoạt hình 3D (10 Nam + 10 Nữ).
export const CULTIVATOR_MODELS = [
  // 10 Nam Tu Sĩ
  { id: 'han_lap', name: 'Hàn Lập', title: 'Thanh Vân Kiếm Tu', gender: 'male', hair: 'ponytail', hairColor: 0x1a1a22, robeColor: 0x2a5c55, trimColor: 0xd8b04a, eyeColor: 0x3b2a1e, weapon: 'sword' },
  { id: 'tieu_viem', name: 'Tiêu Viêm', title: 'Xích Diễm Đan Đế', gender: 'male', hair: 'ponytail', hairColor: 0x1f1a18, robeColor: 0x1c1c24, trimColor: 0xe85d2a, eyeColor: 0xd84a20, weapon: 'saber' },
  { id: 'vuong_lam', name: 'Vương Lâm', title: 'Tuyết Vực Ma Tôn', gender: 'male', hair: 'long', hairColor: 0xdce4f0, robeColor: 0x242838, trimColor: 0x7fd8ff, eyeColor: 0x66ccff, weapon: 'sword' },
  { id: 'thach_hao', name: 'Thạch Hạo', title: 'Hoang Thiên Đế', gender: 'male', hair: 'ponytail', hairColor: 0x26201c, robeColor: 0x8a6424, trimColor: 0xffe074, eyeColor: 0xd8a030, weapon: 'spear' },
  { id: 'diep_pham', name: 'Diệp Phàm', title: 'Thiên Đế Thái Cổ', gender: 'male', hair: 'bun', hairColor: 0x181820, robeColor: 0x304870, trimColor: 0xd8b04a, eyeColor: 0x2a4a7a, weapon: 'sword' },
  { id: 'lam_dong', name: 'Lâm Động', title: 'Cửu Tiêu Lôi Đế', gender: 'male', hair: 'short', hairColor: 0x24242c, robeColor: 0x3d2e6a, trimColor: 0xb983ff, eyeColor: 0x9966ff, weapon: 'spear' },
  { id: 'bach_tieu_thuan', name: 'Bạch Tiểu Thuần', title: 'Linh Khê Đan Tôn', gender: 'male', hair: 'bun', hairColor: 0x2b241d, robeColor: 0xd8d6ce, trimColor: 0x2ec4b6, eyeColor: 0x3a6a5a, weapon: 'fan' },
  { id: 'tan_muc', name: 'Tần Mục', title: 'Thiên Thánh Bá Thể', gender: 'male', hair: 'ponytail', hairColor: 0x1c1a24, robeColor: 0x6a222a, trimColor: 0xd8b04a, eyeColor: 0xb83030, weapon: 'saber' },
  { id: 'to_minh', name: 'Tô Minh', title: 'U Minh Man Thần', gender: 'male', hair: 'long', hairColor: 0x3a2a24, robeColor: 0x2c2432, trimColor: 0xc0392b, eyeColor: 0x8a304a, weapon: 'staff' },
  { id: 'tran_binh_an', name: 'Trần Bình An', title: 'Kiếm Khí Trường Thành', gender: 'male', hair: 'bun', hairColor: 0x1e1e24, robeColor: 0x5c7288, trimColor: 0xe8dcc0, eyeColor: 0x2a3a4a, weapon: 'sword' },

  // 10 Nữ Tu Sĩ
  { id: 'luc_tuyet_ky', name: 'Lục Tuyết Kỳ', title: 'Băng Phách Tiên Tử', gender: 'female', hair: 'long', hairColor: 0x181c28, robeColor: 0xd8eaf4, trimColor: 0x6bb8ff, eyeColor: 0x4a90d8, weapon: 'sword' },
  { id: 'van_van', name: 'Vân Vận', title: 'Thanh Liên Kiếm Tôn', gender: 'female', hair: 'ponytail', hairColor: 0x1e1b24, robeColor: 0x2c6e6a, trimColor: 0xe8dcc0, eyeColor: 0x2ec4b6, weapon: 'sword' },
  { id: 'my_do_toa', name: 'Mỹ Đỗ Toa', title: 'Hồng Liên Nữ Hoàng', gender: 'female', hair: 'long', hairColor: 0x2b1620, robeColor: 0x7a1c38, trimColor: 0xd8b04a, eyeColor: 0xff4a6a, weapon: 'staff' },
  { id: 'lieu_than', name: 'Liễu Thần', title: 'Thanh Mộc Thánh Nữ', gender: 'female', hair: 'long', hairColor: 0xe8f0e8, robeColor: 0x3a7a52, trimColor: 0x9ef0b8, eyeColor: 0x52e09b, weapon: 'staff' },
  { id: 'bich_dao', name: 'Bích Dao', title: 'Hợp Hoan Thánh Nữ', gender: 'female', hair: 'ponytail', hairColor: 0x1a1e24, robeColor: 0x246b5c, trimColor: 0x7fe0c0, eyeColor: 0x38a89d, weapon: 'fan' },
  { id: 'linh_lung', name: 'Linh Lung', title: 'Cửu Thiên Huyền Nữ', gender: 'female', hair: 'bun', hairColor: 0x201828, robeColor: 0x4e3a88, trimColor: 0xffd24a, eyeColor: 0x8a66ff, weapon: 'fan' },
  { id: 'tu_nghien', name: 'Tử Nghiên', title: 'Thái Cổ Long Nữ', gender: 'female', hair: 'ponytail', hairColor: 0x6a3a8a, robeColor: 0x4a2468, trimColor: 0xff88cc, eyeColor: 0xcc66ff, weapon: 'spear' },
  { id: 'co_tu_nguyet', name: 'Cơ Tử Nguyệt', title: 'Minh Nguyệt Tiên Tử', gender: 'female', hair: 'long', hairColor: 0x1c1824, robeColor: 0x3a528a, trimColor: 0xcfe4ff, eyeColor: 0x6699ff, weapon: 'sword' },
  { id: 'thanh_y', name: 'Thanh Y', title: 'Nguyệt Thiền Tiên Tử', gender: 'female', hair: 'bun', hairColor: 0x1a1a22, robeColor: 0xe8e4da, trimColor: 0xd8b04a, eyeColor: 0x5a4a3a, weapon: 'fan' },
  { id: 'ho_liet_na', name: 'Hồ Liệt Na', title: 'Thiên Hồ Yêu Cơ', gender: 'female', hair: 'long', hairColor: 0x7a3428, robeColor: 0x9e3a4a, trimColor: 0xffb8c8, eyeColor: 0xff6688, weapon: 'staff' }
];
