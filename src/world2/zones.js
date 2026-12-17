// THẾ GIỚI TU TIÊN 2 — Định nghĩa 10 khu vực thế giới mở, tuyến kết nối, điểm spawn và ngân sách hiệu năng.
export const WORLD2_BUDGET = {
  maxDrawDistance: 360,
  lodDistances: [45, 120, 240],
  maxTrisPerProp: 4500,
  maxTrisPerHeroLandmark: 18000,
  maxTextureSize: 1024,
  targetFps: 60
};

export const WORLD2_ZONES = [
  {
    index: 0, key: 'tantu2', name: 'Tân Thủ Đảo', icon: '🌿', lvRange: '1-5', req: 0,
    type: 'coastal_valley', radius: 170, heightScale: 24, seed: 201,
    center: { x: 0, y: 0, z: 0 },
    palette: { low: 0xc8b88a, mid: 0x4f7542, high: 0x6c685e, cliff: 0x5c5850 },
    water: { y: -0.8, color: 0x2f687a, opacity: 0.78 },
    sky: { top: '#6d9ec7', bottom: '#dceae2', fog: 0xc2d8d0, fogD: 0.0024, sun: 0xfff0d4, hemiSky: 0xc4e0f5 },
    weatherPool: ['Nắng', 'Sương mù', 'Mưa'],
    safeZone: { x: 0, z: -16, r: 28 },
    playerSpawn: { x: 0, z: 42 },
    links: ['thanhvan2', 'longcung2'],
    landmarks: ['Bến Thuyền Thanh Khê', 'Làng Ngư Dân', 'Tiểu Môn Phái Sườn Núi', 'Rừng Tre Đông'],
    spawns: {
      npcs: [
        { id: 'thon_truong', name: 'Trưởng Lão Thanh Khê', role: 'quest', x: 4, z: -18 },
        { id: 'mo_tieu_thu', name: 'Thương Nhân Bến Thuyền', role: 'shop', x: -16, z: 24 }
      ],
      enemies: [
        { type: 'so_dao', count: 5, x: -48, z: 44, r: 24 },
        { type: 'hoang_lang', count: 5, x: 52, z: -34, r: 26 }
      ],
      boss: null
    }
  },
  {
    index: 1, key: 'thanhvan2', name: 'Thanh Vân Sơn', icon: '⛰️', lvRange: '6-10', req: 0,
    type: 'cloud_mountain', radius: 185, heightScale: 62, seed: 211,
    center: { x: 420, y: 18, z: -120 },
    palette: { low: 0x3e6644, mid: 0x4c704e, high: 0x8b8e92, cliff: 0x585e64 },
    water: { y: -2.0, color: 0x3d7380, opacity: 0.7 },
    sky: { top: '#5d8eb8', bottom: '#d8e8e4', fog: 0xb8d0ce, fogD: 0.0029, sun: 0xf4ead0, hemiSky: 0xc0daf0 },
    weatherPool: ['Sương mù', 'Nắng', 'Mưa'],
    safeZone: { x: 0, z: -34, r: 30 },
    playerSpawn: { x: 0, z: 48 },
    links: ['tantu2', 'kiemtien2', 'thiencung2'],
    landmarks: ['Cổng Sơn Môn', 'Cầu Đá Thác Bạc', 'Sân Luyện Kiếm', 'Đại Điện Vách Núi'],
    spawns: {
      npcs: [
        { id: 'chuong_mon', name: 'Chưởng Môn Thanh Vân', role: 'quest', x: 0, z: -44 },
        { id: 'luyen_dan_su', name: 'Đan Sư Tàng Kinh Các', role: 'shop', x: -24, z: -8 }
      ],
      enemies: [
        { type: 'lam_oa', count: 5, x: -58, z: 42, r: 28 },
        { type: 'son_toc', count: 4, x: 56, z: 38, r: 26 }
      ],
      boss: null
    }
  },
  {
    index: 2, key: 'kiemtien2', name: 'Kiếm Tiên Cốc', icon: '⚔️', lvRange: '11-16', req: 1,
    type: 'canyon_swords', radius: 175, heightScale: 54, seed: 223,
    center: { x: 820, y: 24, z: 140 },
    palette: { low: 0x586258, mid: 0x6b726c, high: 0x9aa0a6, cliff: 0x454a50 },
    water: { y: -3.5, color: 0x3b5868, opacity: 0.72 },
    sky: { top: '#6c859e', bottom: '#d2dae2', fog: 0xb6c0cc, fogD: 0.0028, sun: 0xe8eff8, hemiSky: 0xb8cade },
    weatherPool: ['Nắng', 'Bão', 'Sấm sét'],
    safeZone: { x: -26, z: 22, r: 18 },
    playerSpawn: { x: -30, z: 44 },
    links: ['thanhvan2', 'hoadiem2', 'bicanh2'],
    landmarks: ['Hẻm Núi Kiếm Khí', 'Cự Kiếm Cổ Sườn Núi', 'Tàn Tích Kiếm Trận', 'Võ Đài Bỏ Hoang'],
    spawns: {
      npcs: [{ id: 'kiem_nu', name: 'Kiếm Khách Vô Danh', role: 'shop', x: -26, z: 22 }],
      enemies: [
        { type: 'kiem_loi', count: 6, x: 35, z: -20, r: 30 },
        { type: 'phong_ien', count: 5, x: -30, z: -42, r: 28 }
      ],
      boss: null
    }
  },
  {
    index: 3, key: 'hoadiem2', name: 'Hỏa Diệm Sơn', icon: '🌋', lvRange: '17-22', req: 2,
    type: 'volcano_crater', radius: 180, heightScale: 68, seed: 239,
    center: { x: 740, y: 22, z: 580 },
    palette: { low: 0x38241e, mid: 0x4a2e25, high: 0x261d1a, cliff: 0x1e1614 },
    water: { y: -0.6, color: 0xd84c1a, opacity: 0.92, emissive: 0x8a2408 },
    sky: { top: '#3c1c16', bottom: '#9a4628', fog: 0x6e311d, fogD: 0.0032, sun: 0xffb380, hemiSky: 0x994a2e },
    weatherPool: ['Nắng', 'Bão', 'Sấm sét'],
    safeZone: { x: -42, z: 42, r: 18 },
    playerSpawn: { x: -44, z: 54 },
    links: ['kiemtien2', 'bangphach2'],
    landmarks: ['Miệng Núi Lửa', 'Sông Dung Nham', 'Hang Động Đỏ', 'Pháo Đài Lò Rèn'],
    spawns: {
      npcs: [{ id: 'yen_vi', name: 'Thợ Rèn Lò Xích Diễm', role: 'shop', x: -42, z: 42 }],
      enemies: [
        { type: 'hoa_hau', count: 6, x: 30, z: 32, r: 28 },
        { type: 'dien_yen', count: 5, x: -24, z: -38, r: 26 }
      ],
      boss: { type: 'hoa_ky_lan', x: 0, z: -48 }
    }
  },
  {
    index: 4, key: 'bangphach2', name: 'Băng Phách Cảnh', icon: '❄️', lvRange: '23-28', req: 3,
    type: 'glacial_valley', radius: 180, heightScale: 58, seed: 251,
    center: { x: 260, y: 26, z: 820 },
    palette: { low: 0xaec8d8, mid: 0x8eb2c8, high: 0x5c7688, cliff: 0x4b6070 },
    water: { y: -0.4, color: 0x7cb0cc, opacity: 0.85 },
    sky: { top: '#43698c', bottom: '#cfe4f2', fog: 0xb6d2e4, fogD: 0.0034, sun: 0xeaf6ff, hemiSky: 0xc2def0 },
    weatherPool: ['Tuyết', 'Sương mù', 'Bão'],
    safeZone: { x: 0, z: 48, r: 18 },
    playerSpawn: { x: 0, z: 58 },
    links: ['hoadiem2', 'longcung2'],
    landmarks: ['Hồ Đóng Băng', 'Hang Pha Lê', 'Rừng Thông Tuyết', 'Tàn Tích Băng Phong'],
    spawns: {
      npcs: [{ id: 'hiep_thuong_bang', name: 'Thủ Hộ Băng Cung', role: 'shop', x: 0, z: 48 }],
      enemies: [
        { type: 'bang_so', count: 6, x: -46, z: -10, r: 28 },
        { type: 'bang_phong', count: 5, x: 46, z: -14, r: 28 }
      ],
      boss: { type: 'bang_giao', x: 0, z: -54 }
    }
  },
  {
    index: 5, key: 'longcung2', name: 'Long Cung Hải Vực', icon: '🌊', lvRange: '29-34', req: 4,
    type: 'archipelago_sea', radius: 195, heightScale: 34, seed: 269,
    center: { x: -320, y: -4, z: 620 },
    palette: { low: 0x2a5a64, mid: 0x3f7c78, high: 0x5e7874, cliff: 0x3a4d52 },
    water: { y: 1.2, color: 0x1a687a, opacity: 0.72 },
    sky: { top: '#1c5368', bottom: '#82bfc4', fog: 0x5ba0a8, fogD: 0.0028, sun: 0xd6f6ff, hemiSky: 0x7fd2dc },
    weatherPool: ['Mưa', 'Sương mù', 'Sấm sét'],
    safeZone: { x: 0, z: 52, r: 20 },
    playerSpawn: { x: 0, z: 62 },
    links: ['tantu2', 'bangphach2', 'mavuc2'],
    landmarks: ['Bờ Biển Đá Ngầm', 'Hang Ngập Nước', 'Rạn San Hô Sâu', 'Long Cung Đáy Biển'],
    spawns: {
      npcs: [{ id: 'xa_my', name: 'Giao Nhân Thương Giả', role: 'shop', x: 0, z: 52 }],
      enemies: [
        { type: 'ngu_toc', count: 6, x: -48, z: 0, r: 30 },
        { type: 'xia_phu', count: 5, x: 48, z: 0, r: 30 }
      ],
      boss: { type: 'xa_vuong', x: 0, z: -56 }
    }
  },
  {
    index: 6, key: 'mavuc2', name: 'Ma Vực', icon: '🌑', lvRange: '35-40', req: 5,
    type: 'corrupted_badlands', radius: 185, heightScale: 52, seed: 281,
    center: { x: -640, y: 12, z: 160 },
    palette: { low: 0x2b242a, mid: 0x3b3036, high: 0x4b4248, cliff: 0x221b20 },
    water: { y: -1.8, color: 0x2a1c24, opacity: 0.88 },
    sky: { top: '#1d1822', bottom: '#4d3a46', fog: 0x352932, fogD: 0.0036, sun: 0xc8a4a0, hemiSky: 0x5c4854 },
    weatherPool: ['Sấm sét', 'Bão', 'Sương mù'],
    safeZone: { x: 0, z: 56, r: 16 },
    playerSpawn: { x: 0, z: 62 },
    links: ['longcung2', 'bicanh2', 'thiencung2'],
    landmarks: ['Rừng Cây Khô', 'Vùng Đất Nứt', 'Phế Tích Cổ Xâm Thực', 'Đài Ma Tôn'],
    spawns: {
      npcs: [{ id: 'ma_nu', name: 'Ẩn Sĩ Ma Vực', role: 'shop', x: 0, z: 56 }],
      enemies: [
        { type: 'ma_linh', count: 6, x: -45, z: 12, r: 30 },
        { type: 'hac_ien', count: 5, x: 45, z: -12, r: 30 }
      ],
      boss: { type: 'ma_quan', x: 0, z: -58 }
    }
  },
  {
    index: 7, key: 'thiencung2', name: 'Thiên Cung', icon: '🏯', lvRange: '41-46', req: 6,
    type: 'celestial_summit', radius: 190, heightScale: 66, seed: 307,
    center: { x: -240, y: 65, z: -420 },
    palette: { low: 0x8e8674, mid: 0xb6aa90, high: 0xd6ccb6, cliff: 0x6a6256 },
    water: { y: -4.0, color: 0xd8e4ee, opacity: 0.5 },
    sky: { top: '#4a5c8a', bottom: '#f0dec0', fog: 0xd8c8a8, fogD: 0.0022, sun: 0xfff5dc, hemiSky: 0xe8e0d0 },
    weatherPool: ['Nắng', 'Sương mù', 'Sấm sét'],
    safeZone: { x: 0, z: 52, r: 24 },
    playerSpawn: { x: 0, z: 60 },
    links: ['thanhvan2', 'mavuc2', 'thuonggioi2'],
    landmarks: ['Nam Thiên Môn', 'Hành Lang Gỗ Cổ', 'Cầu Nối Đỉnh Núi', 'Lăng Tiêu Bảo Điện'],
    spawns: {
      npcs: [{ id: 'tien_tong', name: 'Thiên Đình Sử Giả', role: 'shop', x: 0, z: 52 }],
      enemies: [
        { type: 'thien_binh', count: 6, x: -42, z: 0, r: 28 },
        { type: 'kim_lung', count: 5, x: 42, z: 0, r: 28 }
      ],
      boss: { type: 'thien_tuong', x: 0, z: -58 }
    }
  },
  {
    index: 8, key: 'bicanh2', name: 'Bí Cảnh Cổ Tiên', icon: '🏛️', lvRange: '30-42', req: 4,
    type: 'ancient_ruin_layers', radius: 145, heightScale: 42, seed: 331,
    center: { x: 240, y: 8, z: -460 },
    palette: { low: 0x4b5642, mid: 0x6a6858, high: 0x827e6e, cliff: 0x48463e },
    water: { y: -1.5, color: 0x2e5e56, opacity: 0.78 },
    sky: { top: '#2b4846', bottom: '#96b4a6', fog: 0x6e8c80, fogD: 0.0033, sun: 0xdcf0dc, hemiSky: 0x9ec0ae },
    weatherPool: ['Sương mù', 'Mưa', 'Nắng'],
    safeZone: { x: 0, z: 42, r: 16 },
    playerSpawn: { x: 0, z: 50 },
    links: ['kiemtien2', 'mavuc2', 'thuonggioi2'],
    landmarks: ['Cổng Đá Cổ Tự', 'Hành Lang Cơ Quan', 'Tượng Cổ Xuyên Rễ', 'Mật Thất Thủ Vệ'],
    spawns: {
      npcs: [{ id: 'khao_co', name: 'Học Giả Khảo Cổ', role: 'quest', x: 0, z: 42 }],
      enemies: [
        { type: 'kiem_loi', count: 4, x: -32, z: 6, r: 22 },
        { type: 'ma_linh', count: 4, x: 32, z: -8, r: 22 }
      ],
      boss: { type: 'xa_vuong', x: 0, z: -44 }
    }
  },
  {
    index: 9, key: 'thuonggioi2', name: 'Thượng Giới', icon: '☁️', lvRange: '47-55', req: 7,
    type: 'floating_realm', radius: 200, heightScale: 72, seed: 359,
    center: { x: 0, y: 110, z: -860 },
    palette: { low: 0x5c7260, mid: 0x8a8878, high: 0xd4ccb8, cliff: 0x625e56 },
    water: { y: -2.5, color: 0x6fa8b8, opacity: 0.72 },
    sky: { top: '#3c5e8a', bottom: '#e6e8ec', fog: 0xc8d4de, fogD: 0.002, sun: 0xfff6e0, hemiSky: 0xdce8f4 },
    weatherPool: ['Nắng', 'Sương mù'],
    safeZone: { x: 0, z: 56, r: 22 },
    playerSpawn: { x: 0, z: 66 },
    links: ['thiencung2', 'bicanh2'],
    landmarks: ['Núi Nổi Thái Sơ', 'Thác Đổ Vào Mây', 'Cầu Đá Liên Phong', 'Cổ Điện Thượng Giới'],
    spawns: {
      npcs: [{ id: 'thuong_tien', name: 'Thái Thượng Trưởng Lão', role: 'quest', x: 0, z: 56 }],
      enemies: [
        { type: 'thien_binh', count: 6, x: -46, z: 0, r: 30 },
        { type: 'kim_lung', count: 6, x: 46, z: 0, r: 30 }
      ],
      boss: { type: 'thien_tuong', x: 0, z: -64 }
    }
  }
];
