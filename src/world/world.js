import * as THREE from 'three';
import { engine } from '../core/engine.js';
import { makeIsland } from './terrain.js';
import {
  treeGeometry, rockGeometry, grassBlade, flowerPatch, reedClump, pagoda, gate, house, statue, monument, spike,
  crystalCluster, lanternPost, brazier, herbMesh, oreMesh, portalMesh, chest, cloudPuff, makeRng,
  pathStone, glowShroom, lotusPatch, cultivationTable, swordRack, herbDryingRack, pillFurnace, skiff
} from './props.js';
import { waterfallMesh } from '../gfx/nature.js';

// vật liệu cỏ/hoa/lau lay theo gió — uTime được cập nhật trong world.update
const _windMats = [];
function windMat() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = { value: 0 };
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
#ifdef USE_INSTANCING
  float wp = float(gl_InstanceID) * 1.73;
  float wa = max(0.0, transformed.y);
  transformed.x += sin(uTime * 1.9 + wp) * 0.16 * wa;
  transformed.z += cos(uTime * 1.4 + wp * 1.3) * 0.10 * wa;
#endif`);
    _windMats.push(sh.uniforms.uTime);
  };
  return m;
}

// ---------- định nghĩa 8 đảo ----------
export const ISLANDS = [
  {
    key: 'tantu', name: 'Đảo Tân Thủ', icon: '🌿', lvRange: '1-3', req: 0,
    // đại đảo ~2100 hecta (bán kính 2600 ≈ 21.2 km²)
    radius: 2600, heightScale: 42, seed: 11, y: 0,
    palette: { low: 0x5e8c4a, mid: 0x74a35a, high: 0xb0a888, cliff: 0x7a7468 },
    sky: { top: '#7fb4e0', bottom: '#e8f4ee', fog: 0xcfe3d8, fogD: 0.0009, sun: 0xfff2d8, hemiSky: 0xcfe8ff },
    trees: [['bamboo', 4300], ['pine', 2350], ['willow', 1000], ['peach', 1350]], rockCount: 1260,
    water: { y: -1.2, color: 0x3f7fbf, opacity: 0.65 },
    structures: [
      { t: 'pagoda', x: 0, z: -150, a: { levels: 3, wallColor: 0xc9b490, roofColor: 0x4a5a6a, trimColor: 0xd8b04a, scale: 2.4 } },
      { t: 'gate', x: 0, z: -60, ry: 0, a: { scale: 1.8 } },
      { t: 'house', x: -90, z: -70, a: { w: 4.2 } },
      { t: 'house', x: 100, z: -90, a: { w: 4.6 } },
      { t: 'house', x: 130, z: 40, a: { w: 3.8 } },
      { t: 'house', x: -130, z: 30, a: { wall: 0xb8a488, w: 4 } },
      { t: 'lanternPost', x: -40, z: 10, a: {} },
      { t: 'lanternPost', x: 40, z: 10, a: {} },
      { t: 'lanternPost', x: -18, z: 34, a: {} },
      { t: 'brazier', x: 0, z: -90, a: {} },
      { t: 'statue', x: -60, z: -40, a: { scale: 2 } },
      { t: 'statue', x: 60, z: -40, a: { scale: 2 } },
      { t: 'cultivationTable', x: -34, z: -28, a: { color: 0x7fb4a0 } },
      { t: 'herbRack', x: -72, z: 18, a: { color: 0x7fa768 } },
      { t: 'boat', x: 1900, z: 0, ry: -Math.PI / 2, a: {} }
    ],
    npcs: [
      { id: 'thon_truong', name: 'Thôn Trưởng Trần', role: 'quest', x: 16, z: -96, look: { hair: 'bun', robeColor: 0x8a6a4a, weapon: 'none' } },
      { id: 'mo_tieu_thu', name: 'Mạc Tiểu Thư', role: 'shop', x: -48, z: 8, look: { gender: 'female', hair: 'long', robeColor: 0xc06a7a, weapon: 'fan' } },
      { id: 'lao_tieu', name: 'Lão Tiều Phu', role: 'quest', x: 120, z: 120, look: { hair: 'short', robeColor: 0x6a6a52, weapon: 'none' } }
    ],
    enemies: [
      { type: 'so_dao', count: 24, x: -320, z: 300, r: 180 },
      { type: 'hoang_lang', count: 20, x: 350, z: -280, r: 190 }
    ],
    gather: [{ item: 'linh_thao', kind: 'herb', color: 0x7fe0a0, count: 75 }, { item: 'thiet_khoang', kind: 'ore', color: 0x98a8b8, count: 44 }],
    chests: [{ x: -450, z: -400, itemId: 'hoi_nguyen_dan_x3' }]
  },
  {
    key: 'thanhvan', name: 'Đảo Thanh Vân', icon: '⛰️', lvRange: '4-8', req: 0,
    radius: 165, heightScale: 60, seed: 22, y: 14, peak: true, peakR: 70, peakH: 46,
    palette: { low: 0x4a7a52, mid: 0x5a8a62, high: 0xc8d4dc, cliff: 0x6a7480 },
    sky: { top: '#6a9cc8', bottom: '#e4f0ea', fog: 0xc2d8d4, fogD: 0.0032, sun: 0xf4ead0, hemiSky: 0xc4dcf0 },
    trees: [['pine', 100], ['bamboo', 50], ['peach', 22]], rockCount: 55,
    structures: [
      { t: 'pagoda', x: 0, z: -40, a: { levels: 4, wallColor: 0xd8ccb4, roofColor: 0x3a5a4a, trimColor: 0xd8b04a, scale: 2.2 } },
      { t: 'gate', x: 0, z: -8, ry: 0, a: { scale: 1.4 } },
      { t: 'gate', x: 0, z: 24, ry: 0, a: { scale: 1.2, color: 0x2a4a3a } },
      { t: 'statue', x: -14, z: -28, a: { scale: 1.4 } },
      { t: 'statue', x: 14, z: -28, a: { scale: 1.4 } },
      { t: 'lanternPost', x: -10, z: -12, a: {} },
      { t: 'lanternPost', x: 10, z: -12, a: {} },
      { t: 'house', x: -30, z: -20, a: { wall: 0xd8ccb4, roof: 0x3a5a4a } },
      { t: 'house', x: 30, z: -20, a: { wall: 0xd8ccb4, roof: 0x3a5a4a } },
      { t: 'swordRack', x: -20, z: 12, ry: -0.25, a: {} },
      { t: 'cultivationTable', x: 22, z: 12, a: { color: 0x78c8af } }
    ],
    npcs: [
      { id: 'chuong_mon', name: 'Chưởng Môn Thanh Vân', role: 'quest', x: 0, z: -50, look: { hair: 'bun', robeColor: 0x3a5a6a, weapon: 'staff' } },
      { id: 'truco_diem', name: 'Trúc Diệp Tiên Tử', role: 'quest', x: 22, z: -10, look: { gender: 'female', hair: 'ponytail', robeColor: 0x5a8a5a, weapon: 'sword' } },
      { id: 'luyen_dan_su', name: 'Luyện Đan Sư Cổ', role: 'shop', x: -24, z: 4, look: { hair: 'bald', robeColor: 0x7a5a3a, weapon: 'none' } }
    ],
    enemies: [
      { type: 'lam_oa', count: 6, x: -55, z: 45, r: 32 },
      { type: 'doc_chau', count: 5, x: 55, z: 40, r: 30 },
      { type: 'son_toc', count: 4, x: 0, z: 60, r: 26 }
    ],
    gather: [{ item: 'linh_thao', kind: 'herb', color: 0x8fe0c0, count: 12 }, { item: 'tinh_tiep', kind: 'ore', color: 0xa8c8e8, count: 7 }],
    chests: [{ x: 62, z: -58, itemId: 'pho_canh_dan' }]
  },
  {
    key: 'kiemtien', name: 'Đảo Kiếm Tiên', icon: '⚔️', lvRange: '9-13', req: 1,
    radius: 150, heightScale: 52, seed: 33, y: 30, peak: true, peakR: 60, peakH: 30,
    palette: { low: 0x6a7a72, mid: 0x7a8a80, high: 0xc4ccd0, cliff: 0x545c60 },
    sky: { top: '#8aa8c8', bottom: '#e8ecf2', fog: 0xc8d4de, fogD: 0.0028, sun: 0xe8f0ff, hemiSky: 0xb8cce0 },
    trees: [['dead', 40], ['pine', 30]], rockCount: 70,
    structures: [
      { t: 'monument', x: 0, z: -20, a: { height: 9 } },
      { t: 'monument', x: -14, z: -12, ry: 0.4, a: { height: 6 } },
      { t: 'monument', x: 14, z: -12, ry: -0.4, a: { height: 6 } },
      { t: 'monument', x: 0, z: 26, ry: 0.2, a: { height: 5 } },
      { t: 'gate', x: 0, z: 44, ry: Math.PI, a: { color: 0x3a4454 } },
      { t: 'statue', x: -22, z: 8, a: { scale: 1.2 } },
      { t: 'statue', x: 22, z: 8, a: { scale: 1.2 } },
      { t: 'brazier', x: -8, z: -28, a: {} },
      { t: 'brazier', x: 8, z: -28, a: {} },
      { t: 'swordRack', x: 26, z: 24, ry: -0.2, a: {} },
      { t: 'cultivationTable', x: -28, z: 22, a: { color: 0x9bbadd } }
    ],
    npcs: [
      { id: 'kiem_ton', name: 'Kiếm Tôn Cô Cô', role: 'quest', x: 0, z: -32, look: { gender: 'female', hair: 'ponytail', robeColor: 0xc8d4e4, weapon: 'sword' } },
      { id: 'kiem_nu', name: 'Đệ Tử Kiếm Môn', role: 'shop', x: 18, z: -2, look: { hair: 'short', robeColor: 0x6a7a8a, weapon: 'sword' } }
    ],
    enemies: [
      { type: 'kiem_loi', count: 6, x: -50, z: -40, r: 32 },
      { type: 'kiem_loi', count: 5, x: 52, z: 30, r: 30 },
      { type: 'phong_ien', count: 4, x: 0, z: 62, r: 26 }
    ],
    gather: [{ item: 'tinh_tiep', kind: 'ore', color: 0xb8d0f0, count: 9 }, { item: 'kiem_thao', kind: 'herb', color: 0xa0e8f0, count: 8 }],
    chests: [{ x: -64, z: 48, itemId: 'kiem_phap_tru' }]
  },
  {
    key: 'hoadiem', name: 'Đảo Hỏa Diệm', icon: '🌋', lvRange: '14-18', req: 2,
    radius: 160, heightScale: 66, seed: 44, y: 10, peak: true, peakR: 75, peakH: 58,
    palette: { low: 0x4a3a36, mid: 0x5a4640, high: 0x7a5a4a, cliff: 0x33262a },
    sky: { top: '#5a3a3a', bottom: '#e0956a', fog: 0xc08868, fogD: 0.0034, sun: 0xffc890, hemiSky: 0xe8a880 },
    trees: [['dead', 55]], rockCount: 60,
    water: { y: -0.8, color: 0xff5a2c, opacity: 0.85, lava: true },
    structures: [
      { t: 'brazier', x: -10, z: -18, a: { color: 0xff5a2c } },
      { t: 'brazier', x: 10, z: -18, a: { color: 0xff5a2c } },
      { t: 'spike', x: -34, z: 20, a: { height: 9, color: 0x2e2226 } },
      { t: 'spike', x: 30, z: 26, a: { height: 11, color: 0x2e2226 } },
      { t: 'gate', x: 0, z: 40, ry: Math.PI, a: { color: 0x3a2a26, trim: 0xc86a2c } },
      { t: 'crystal', x: 44, z: -30, a: { color: 0xff8a4c } },
      { t: 'crystal', x: -46, z: -34, a: { color: 0xff8a4c } },
      { t: 'pillFurnace', x: 0, z: -2, a: { color: 0xff6a32 } },
      { t: 'herbRack', x: -26, z: 4, a: { color: 0xb8944d } }
    ],
    npcs: [
      { id: 'hoa_lao', name: 'Hỏa Lão Quái', role: 'quest', x: 6, z: -26, look: { hair: 'short', robeColor: 0x8a3a2a, weapon: 'none', skinColor: 0xd8a078 } },
      { id: 'yen_vi', name: 'Yên Nhi Vũ Sư', role: 'shop', x: -20, z: 4, look: { gender: 'female', hair: 'bun', robeColor: 0xc86a3a, weapon: 'fan' } }
    ],
    enemies: [
      { type: 'hoa_hau', count: 6, x: -50, z: 40, r: 34 },
      { type: 'dien_yen', count: 5, x: 48, z: -44, r: 30 },
      { type: 'hoa_ky_lan', count: 1, boss: true, x: 0, z: -60, r: 10 }
    ],
    gather: [{ item: 'hoa_lien_tinh', kind: 'herb', color: 0xffa060, count: 9 }, { item: 'hoa_thach', kind: 'ore', color: 0xff7a4c, count: 7 }],
    chests: [{ x: 58, z: 52, itemId: 'hoa_dan_x3' }]
  },
  {
    key: 'bangphach', name: 'Đảo Băng Phách', icon: '❄️', lvRange: '19-23', req: 3,
    radius: 160, heightScale: 58, seed: 55, y: 22,
    palette: { low: 0xd8e4ec, mid: 0xe8f0f4, high: 0xffffff, cliff: 0x9ab4c8 },
    sky: { top: '#8ab4d8', bottom: '#f0f8ff', fog: 0xdceaf4, fogD: 0.003, sun: 0xf0f8ff, hemiSky: 0xd0e8ff },
    trees: [['pineSnow', 100], ['crystalTree', 25], ['peach', 10]], rockCount: 45,
    structures: [
      { t: 'pagoda', x: 0, z: -36, a: { levels: 3, wallColor: 0xe8f0f6, roofColor: 0x6a9ac8, trimColor: 0xb8d8f0, scale: 2.0 } },
      { t: 'gate', x: 0, z: -6, ry: 0, a: { scale: 1.3, color: 0x4a6a8a, trim: 0xb8d8f0 } },
      { t: 'statue', x: -16, z: -24, a: { scale: 1.3 } },
      { t: 'statue', x: 16, z: -24, a: { scale: 1.3 } },
      { t: 'crystal', x: 40, z: 30, a: { color: 0x9fd8ff } },
      { t: 'crystal', x: -42, z: 36, a: { color: 0x9fd8ff } },
      { t: 'crystal', x: 0, z: 50, a: { color: 0xbfe8ff } },
      { t: 'cultivationTable', x: 26, z: 4, a: { color: 0xa9dcf0 } }
    ],
    npcs: [
      { id: 'bang_tien_co', name: 'Băng Tiên Cô', role: 'quest', x: 0, z: -46, look: { gender: 'female', hair: 'long', robeColor: 0xbfe0f4, weapon: 'sword' } },
      { id: 'hiep_thuong_bang', name: 'Thương Nhân Tuyết', role: 'shop', x: 20, z: 8, look: { hair: 'short', robeColor: 0x6a7a8a, weapon: 'none' } }
    ],
    enemies: [
      { type: 'bang_so', count: 6, x: -52, z: 42, r: 32 },
      { type: 'bang_phong', count: 5, x: 54, z: -40, r: 30 },
      { type: 'bang_giao', count: 1, boss: true, x: -20, z: -62, r: 10 }
    ],
    gather: [{ item: 'bang_lien', kind: 'herb', color: 0xaee8ff, count: 9 }, { item: 'bang_tinh_thach', kind: 'ore', color: 0x9fd8ff, count: 8 }],
    chests: [{ x: 66, z: 56, itemId: 'bang_dan_x3' }]
  },
  {
    key: 'longcung', name: 'Đảo Long Cung', icon: '🐚', lvRange: '24-28', req: 4,
    radius: 150, heightScale: 34, seed: 66, y: 2,
    palette: { low: 0x4a8a8a, mid: 0x5aa0a0, high: 0xc8e0d8, cliff: 0x3a6a70 },
    sky: { top: '#4a88b8', bottom: '#b8e4e0', fog: 0x9ed4d0, fogD: 0.0034, sun: 0xc8f0e8, hemiSky: 0xa8e0e0 },
    trees: [['coral', 80], ['willow', 14]], rockCount: 35,
    water: { y: -0.6, color: 0x2a8ab8, opacity: 0.55 },
    structures: [
      { t: 'pagoda', x: 0, z: -34, a: { levels: 3, wallColor: 0xcfe8e4, roofColor: 0x2a6a8a, trimColor: 0xf0d488, scale: 2.1 } },
      { t: 'gate', x: 0, z: -4, ry: 0, a: { scale: 1.3, color: 0x2a6a8a, trim: 0xf0d488 } },
      { t: 'statue', x: -15, z: -22, a: { scale: 1.2 } },
      { t: 'statue', x: 15, z: -22, a: { scale: 1.2 } },
      { t: 'crystal', x: 38, z: 28, a: { color: 0x7fe0d8 } },
      { t: 'lanternPost', x: -9, z: 6, a: { color: 0x7fe0e8 } },
      { t: 'lanternPost', x: 9, z: 6, a: { color: 0x7fe0e8 } },
      { t: 'boat', x: 120, z: 0, ry: -Math.PI / 2, a: {} }
    ],
    npcs: [
      { id: 'long_vuong', name: 'Long Vương Na Cha', role: 'quest', x: 0, z: -44, look: { hair: 'bun', robeColor: 0x2a7a9a, weapon: 'spear' } },
      { id: 'xa_my', name: 'Xà Mỹ Nhân', role: 'shop', x: 18, z: 2, look: { gender: 'female', hair: 'long', robeColor: 0x3a9a8a, weapon: 'none' } }
    ],
    enemies: [
      { type: 'ngu_toc', count: 6, x: -50, z: 38, r: 30 },
      { type: 'xia_phu', count: 5, x: 50, z: -36, r: 30 },
      { type: 'xa_vuong', count: 1, boss: true, x: 30, z: -60, r: 10 }
    ],
    gather: [{ item: 'trao_chau', kind: 'ore', color: 0xf0d4f8, count: 9 }, { item: 'san_ho_tinh', kind: 'herb', color: 0xf0a8c0, count: 8 }],
    chests: [{ x: -62, z: -50, itemId: 'long_chau' }]
  },
  {
    key: 'mavuc', name: 'Đảo Ma Vực', icon: '🌑', lvRange: '29-33', req: 5,
    radius: 150, heightScale: 54, seed: 77, y: -8,
    palette: { low: 0x3a2e42, mid: 0x4a3a52, high: 0x6a5a72, cliff: 0x241a2e },
    sky: { top: '#2a1a3a', bottom: '#6a4a6a', fog: 0x3a2a4a, fogD: 0.0038, sun: 0xb088d8, hemiSky: 0x8a6aa8 },
    trees: [['dead', 90], ['crystalTree', 20]], rockCount: 55,
    structures: [
      { t: 'spike', x: -20, z: -20, a: { height: 12, color: 0x1e1428 } },
      { t: 'spike', x: 22, z: -16, a: { height: 10, color: 0x1e1428 } },
      { t: 'spike', x: 0, z: 30, a: { height: 8, color: 0x1e1428 } },
      { t: 'brazier', x: -8, z: 8, a: { color: 0xa84cff } },
      { t: 'brazier', x: 8, z: 8, a: { color: 0xa84cff } },
      { t: 'gate', x: 0, z: 42, ry: Math.PI, a: { color: 0x241a2e, trim: 0x8a4cc8 } },
      { t: 'crystal', x: 40, z: -40, a: { color: 0xa84cff } },
      { t: 'cultivationTable', x: 0, z: 14, a: { color: 0xb36cff } },
      { t: 'swordRack', x: 30, z: 16, ry: 0.3, a: {} }
    ],
    npcs: [
      { id: 'ma_tuong', name: 'Ma Tướng Hắc Ảnh', role: 'quest', x: 0, z: -28, look: { hair: 'long', robeColor: 0x2a1a3a, weapon: 'saber', skinColor: 0x9a8a9a, eyeColor: 0xff3a3a, monster: true } },
      { id: 'ma_nu', name: 'Ma Nữ U Ly', role: 'shop', x: 16, z: 6, look: { gender: 'female', hair: 'long', robeColor: 0x4a2a5a, weapon: 'fan', eyeColor: 0xcc44ff, monster: true } }
    ],
    enemies: [
      { type: 'ma_linh', count: 6, x: -48, z: 40, r: 32 },
      { type: 'hac_ien', count: 5, x: 48, z: 44, r: 30 },
      { type: 'ma_quan', count: 1, boss: true, x: -30, z: -58, r: 10 }
    ],
    gather: [{ item: 'ma_thao', kind: 'herb', color: 0xb088ff, count: 9 }, { item: 'hac_thach', kind: 'ore', color: 0x8a5adf, count: 8 }],
    chests: [{ x: 58, z: -54, itemId: 'ma_dan_x3' }]
  },
  {
    key: 'thientung', name: 'Đảo Thiên Cung', icon: '🏛️', lvRange: '34+', req: 6,
    radius: 165, heightScale: 40, seed: 88, y: 48,
    palette: { low: 0xc8b888, mid: 0xd8ccA8, high: 0xf0e8d0, cliff: 0x9a8a6a },
    sky: { top: '#7a9ad8', bottom: '#f8e8c0', fog: 0xe8dcc0, fogD: 0.0024, sun: 0xfff0c8, hemiSky: 0xf0e0c0 },
    trees: [['pine', 40], ['crystalTree', 30], ['peach', 16], ['willow', 12]], rockCount: 30,
    structures: [
      { t: 'pagoda', x: 0, z: -44, a: { levels: 5, wallColor: 0xe8dcC4, roofColor: 0xd8b04a, trimColor: 0xfff0c0, scale: 2.6 } },
      { t: 'gate', x: 0, z: -10, ry: 0, a: { scale: 1.6, color: 0xd8b04a, trim: 0xfff0c0 } },
      { t: 'statue', x: -18, z: -30, a: { scale: 1.6 } },
      { t: 'statue', x: 18, z: -30, a: { scale: 1.6 } },
      { t: 'lanternPost', x: -12, z: -16, a: { color: 0xffe0a0 } },
      { t: 'lanternPost', x: 12, z: -16, a: { color: 0xffe0a0 } },
      { t: 'lanternPost', x: -12, z: 0, a: { color: 0xffe0a0 } },
      { t: 'lanternPost', x: 12, z: 0, a: { color: 0xffe0a0 } },
      { t: 'crystal', x: 44, z: 34, a: { color: 0xffe9a0 } },
      { t: 'cultivationTable', x: 0, z: 10, a: { color: 0xf0d778 } },
      { t: 'swordRack', x: 27, z: 8, a: {} }
    ],
    npcs: [
      { id: 'thien_de', name: 'Thiên Đế Hư Vô', role: 'quest', x: 0, z: -54, look: { hair: 'bun', robeColor: 0xf0e0c0, weapon: 'sword' } },
      { id: 'tien_tong', name: 'Tiên Đồng', role: 'shop', x: 22, z: -6, look: { hair: 'bun', robeColor: 0xd8c8a0, weapon: 'none' } }
    ],
    enemies: [
      { type: 'thien_binh', count: 6, x: -50, z: 40, r: 32 },
      { type: 'thien_tuong', count: 1, boss: true, x: 0, z: -70, r: 12 },
      { type: 'kim_lung', count: 4, x: 50, z: -44, r: 28 }
    ],
    gather: [{ item: 'tien_qua', kind: 'herb', color: 0xffe9a0, count: 8 }, { item: 'tieu_kim', kind: 'ore', color: 0xffd24a, count: 7 }],
    chests: [{ x: -66, z: 52, itemId: 'tien_don' }]
  },
  {
    key: 'hoaanhdao', name: 'Đảo Hoa Anh Đào', icon: '🌸', lvRange: '34+', req: 6,
    radius: 170, heightScale: 38, seed: 99, y: 30,
    palette: { low: 0x6a9a5a, mid: 0x86b86a, high: 0xe8c0d0, cliff: 0x8a7a72 },
    sky: { top: '#f4c6d8', bottom: '#fdeef4', fog: 0xf6dce8, fogD: 0.0016, sun: 0xffe8f0, hemiSky: 0xffe0ec },
    // rừng anh đào (peach hồng) bao quanh rừng trúc (bamboo)
    trees: [['peach', 300], ['bamboo', 240], ['willow', 50]], rockCount: 25,
    water: { y: -1.2, color: 0x6fa8c8, opacity: 0.6 },
    structures: [
      { t: 'pagoda', x: 0, z: -50, a: { levels: 3, wallColor: 0xe8d8c8, roofColor: 0xc06a7a, trimColor: 0xffd24a, scale: 2 } },
      { t: 'gate', x: 0, z: -24, ry: 0, a: { scale: 1.5, color: 0xc06a7a, trim: 0xffd24a } },
      { t: 'house', x: -42, z: -18, a: { w: 3.6 } },
      { t: 'house', x: 46, z: -22, a: { w: 3.4 } },
      { t: 'lanternPost', x: -14, z: 2, a: { color: 0xffd0e0 } },
      { t: 'lanternPost', x: 14, z: 2, a: { color: 0xffd0e0 } },
      { t: 'brazier', x: 0, z: -36, a: {} },
      { t: 'cultivationTable', x: 0, z: 12, a: { color: 0xf0a0c0 } }
    ],
    npcs: [
      { id: 'hoa_tien_co', name: 'Hoa Tiên Cô', role: 'quest', x: 0, z: -34, look: { gender: 'female', hair: 'long', robeColor: 0xe8a0b8, weapon: 'fan' } },
      { id: 'truc_lu_gio', name: 'Trúc Lư Gió', role: 'shop', x: -20, z: 4, look: { hair: 'bun', robeColor: 0x6a8a5a, weapon: 'staff' } }
    ],
    enemies: [
      { type: 'thien_binh', count: 6, x: -50, z: 50, r: 40 },
      { type: 'hoang_lang', count: 8, x: 60, z: 70, r: 50 }
    ],
    gather: [{ item: 'tien_qua', kind: 'herb', color: 0xf0a0c0, count: 20 }],
    chests: [{ x: -60, z: 50, itemId: 'tien_don' }]
  }
];

export const ISLAND_INDEX = Object.fromEntries(ISLANDS.map((d, i) => [d.key, i]));

// ---------- World ----------
export class World {
  constructor() {
    this.islands = new Map();
    this.portals = [];
    this.interactables = [];
    this.currentKey = null;
    this.cloudGroup = null;
    this.motes = [];
    this.islets = [];
    this.fireflies = [];
    this.platforms = []; // sàn bước được {x1,z1,x2,z2,y} (toạ độ world)
    this.walls = []; // tường chắn {x1,z1,x2,z2,y1,y2} (AABB, đẩy ngang)
    this.time = 0;
    this.onPortal = null; // callback(portal) do main gán
  }

  buildCenters() {
    const ringR = 4200; // đủ xa để đại đảo (bán kính 2600) không đè tâm đảo láng giềng
    // gán tâm trước cho tất cả đảo — cổng cần center của đảo láng giềng
    ISLANDS.forEach((def, i) => {
      const ang = (i / ISLANDS.length) * Math.PI * 2;
      def.center = new THREE.Vector3(Math.cos(ang) * ringR, def.y, Math.sin(ang) * ringR);
      def.index = i;
    });
  }

  // dựng đảo nền từng đảo một, nhường trình duyệt giữa các đảo để menu không bị đơ
  async buildAll(scene, onProgress = null) {
    let done = 0;
    for (const def of ISLANDS) {
      const island = makeIsland(def);
      // Terrain and scenery are authored in island-local coordinates.
      // Place the complete island group at its world-space center.
      island.group.position.copy(def.center);
      this.islands.set(def.key, island);
      scene.add(island.group);
      // nhà trên mọi đảo dùng model GLB (kind xen kẽ home_a/home_b)
      let hi = 0;
      def.structures = (def.structures || []).map(s =>
        s.t === 'house' ? { ...s, t: 'houseGlb', a: { ...s.a, kind: (hi++ + def.index) % 2 ? 'home_b' : 'home_a' } } : s);
      this._makeCity(island, def);
      this._scatterProps(island, def);
      this._placeStructures(island, def);
      this._scatterGather(island, def);
      this._makePortals(island, def);
      this._makeMotes(island, def);
      this._makeIslets(island, def);
      this._makePath(island, def);
      this._makeFireflies(island, def);
      done++;
      onProgress?.(done, ISLANDS.length);
      await new Promise(r => setTimeout(r, 0)); // nhường trình duyệt vẽ menu giữa các đảo
    }
    this._makeCloudSea(scene);
  }

  _scatterProps(island, def) {
    const rng = makeRng(def.seed * 13 + 5);
    const R = def.radius;
    const woodlandPatches = [];
    const patchCount = Math.max(5, Math.min(15, Math.round(R / 210)));
    for (let i = 0, tries = 0; i < patchCount && tries < patchCount * 12; tries++) {
      const a = rng() * Math.PI * 2, r = R * (0.28 + rng() * 0.48);
      const x = Math.cos(a) * r, z = Math.sin(a) * r, h = island.heightAt(x, z);
      if (h < 0.5 || h > def.heightScale * 0.72 || this._nearStructure(def, x, z, 24)) continue;
      if (def.city && this._nearStreet(def.city, x, z, 24)) continue;
      woodlandPatches.push({ x, z, spread: Math.max(5, R * (0.025 + rng() * 0.018)) });
      i++;
    }
    const rockPatches = [];
    for (let i = 0, tries = 0; i < Math.max(4, Math.round(R / 250)) && tries < Math.max(4, Math.round(R / 250)) * 12; tries++) {
      const a = rng() * Math.PI * 2, r = R * (0.52 + rng() * 0.38);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (island.heightAt(x, z) < -1) continue;
      rockPatches.push({ x, z, spread: Math.max(4, R * 0.035) });
      i++;
    }
    // cây instanced theo loại
    for (const [kind, count] of def.trees) {
      const geo = treeGeometry(kind);
      const inst = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
      inst.castShadow = true;
      let placed = 0, guard = 0;
      while (placed < count && guard++ < count * 8) {
        let x, z;
        if (woodlandPatches.length && rng() < 0.82) {
          const patch = woodlandPatches[Math.floor(rng() * woodlandPatches.length)];
          x = patch.x + (rng() + rng() - 1) * patch.spread * 2;
          z = patch.z + (rng() + rng() - 1) * patch.spread * 2;
        } else {
          const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R * 0.9;
          x = Math.cos(a) * r; z = Math.sin(a) * r;
        }
        const h = island.heightAt(x, z);
        if (h < 0.5 || h > def.heightScale * 0.75) continue;
        if (this._nearStructure(def, x, z, 10)) continue;
        if (def.city && this._nearStreet(def.city, x, z)) continue;
        const s = 0.7 + rng() * 0.8;
        const m = new THREE.Matrix4().compose(
          new THREE.Vector3(x, h - 0.1, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI * 2, 0)),
          new THREE.Vector3(s, s, s)
        );
        inst.setMatrixAt(placed++, m);
      }
      inst.count = placed;
      island.group.add(inst);
    }
    // đá
    const rgeo = rockGeometry();
    const rinst = new THREE.InstancedMesh(rgeo, new THREE.MeshLambertMaterial({ vertexColors: true }), def.rockCount);
    rinst.castShadow = true;
    let rp = 0, guard2 = 0;
    while (rp < def.rockCount && guard2++ < def.rockCount * 8) {
      let x, z;
      if (rockPatches.length && rng() < 0.72) {
        const patch = rockPatches[Math.floor(rng() * rockPatches.length)];
        x = patch.x + (rng() + rng() - 1) * patch.spread * 2;
        z = patch.z + (rng() + rng() - 1) * patch.spread * 2;
      } else {
        const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R * 0.95;
        x = Math.cos(a) * r; z = Math.sin(a) * r;
      }
      const h = island.heightAt(x, z);
      if (h < -1) continue;
      if (def.city && this._nearStreet(def.city, x, z, 6)) continue;
      const s = 0.5 + rng() * 2.2;
      rinst.setMatrixAt(rp++, new THREE.Matrix4().compose(
        new THREE.Vector3(x, h - s * 0.25, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rng() * 0.4, rng() * Math.PI * 2, rng() * 0.4)),
        new THREE.Vector3(s, s * (0.7 + rng() * 0.6), s)
      ));
    }
    rinst.count = rp;
    island.group.add(rinst);

    // cỏ + hoa + lau sậy instanced (trừ đảo ma vực / hoả)
    const barren = def.key === 'mavuc' || def.key === 'hoadiem';
    const scatter = (geo, count, minH = 0.4, scaleMax = 1, tint = null) => {
      const inst = new THREE.InstancedMesh(geo, windMat(), count);
      let p = 0, g2 = 0;
      while (p < count && g2++ < count * 6) {
        const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R * 0.92;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        const h = island.heightAt(x, z);
        if (h < minH || h > def.heightScale * 0.6) continue;
        if (this._nearStructure(def, x, z, 5)) continue;
        const s = 0.7 + rng() * scaleMax;
        inst.setMatrixAt(p++, new THREE.Matrix4().compose(
          new THREE.Vector3(x, h - 0.03, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI * 2, 0)),
          new THREE.Vector3(s, s, s)
        ));
      }
      inst.count = p;
      island.group.add(inst);
    };
    const veg = Math.max(1, Math.round(def.radius / 165)); // mật độ cỏ hoa tỉ lệ theo diện tích đảo
    if (!barren) {
      scatter(grassBlade(), 560 * veg, 0.4, 0.9);
      scatter(flowerPatch(), 150 * veg, 0.5, 0.7);
    }
    scatter(reedClump(), 40 * veg, -0.8, 0.9); // lau sậy cả ven biển

    // nấm linh quang phát sáng (bloom đêm)
    if (!barren) {
      const shrooms = new THREE.InstancedMesh(
        glowShroom(),
        new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1f7a44, emissiveIntensity: 0.85 }),
        Math.round(46 * veg)
      );
      let sp = 0, g3 = 0;
      while (sp < shrooms.count && g3++ < shrooms.count * 6) {
        const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R * 0.85;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        const h = island.heightAt(x, z);
        if (h < 0.6 || h > def.heightScale * 0.55 || this._nearStructure(def, x, z, 6)) continue;
        const s = 0.8 + rng() * 1.3;
        shrooms.setMatrixAt(sp++, new THREE.Matrix4().compose(
          new THREE.Vector3(x, h - 0.02, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI * 2, 0)),
          new THREE.Vector3(s, s, s)
        ));
      }
      shrooms.count = sp;
      island.group.add(shrooms);
    }
    // sen trên mặt hồ
    if (def.water) {
      const lcount = Math.round(70 * Math.max(1, Math.round(def.radius / 300)));
      const lotus = new THREE.InstancedMesh(lotusPatch(), new THREE.MeshLambertMaterial({ vertexColors: true }), lcount);
      let lp = 0, g4 = 0;
      while (lp < lcount && g4++ < lcount * 6) {
        const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R * 0.8;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (island.heightAt(x, z) > def.water.y - 0.35) continue; // chỉ chỗ nước sâu
        lotus.setMatrixAt(lp++, new THREE.Matrix4().compose(
          new THREE.Vector3(x, def.water.y + 0.05, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI * 2, 0)),
          new THREE.Vector3(0.9 + rng() * 0.6, 1, 0.9 + rng() * 0.6)
        ));
      }
      lotus.count = lp;
      island.group.add(lotus);
    }
  }

  // hòn đảo linh nhỏ bay lơ lửng kèm thác đổ xuống hư không
  // islet GLB: cityGlb thay mesh thủ tục bằng model núi/mây (đánh dấu bằng name)
  _makeIslets(island, def) {
    this.isletSlots ||= {};
    this.isletSlots[def.key] = [];
    const rng = makeRng(def.seed * 71 + 17);
    // cụm đảo bay lớn — nhấp nhô, thác treo ngược (đảo to có 3 cụm)
    const bigN = def.radius >= 900 ? 3 : 1;
    for (let i = 0; i < bigN; i++) {
      const a = rng() * Math.PI * 2, r = def.radius * (0.35 + rng() * 0.3);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const g = new THREE.Group();
      const s = 4.5 + rng() * 3.5;
      const rock = new THREE.Mesh(rockGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
      rock.name = 'isoRock';
      rock.scale.set(s, s * 1.6, s);
      rock.rotation.y = rng() * Math.PI;
      g.add(rock);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.72, s * 0.5, 1.1, 9), new THREE.MeshLambertMaterial({ color: 0x6faa50 }));
      cap.name = 'isoCap';
      cap.position.y = s * 0.62;
      g.add(cap);
      const pine = new THREE.Mesh(treeGeometry('pine'), new THREE.MeshLambertMaterial({ vertexColors: true }));
      pine.name = 'isoPine';
      pine.scale.setScalar(1.6 + rng() * 1.2);
      pine.position.y = s * 0.62 + 0.5;
      g.add(pine);
      const holder = new THREE.Group();
      holder.rotation.y = Math.atan2(-x, -z); // mặt thác hướng về tâm đảo
      const fall = waterfallMesh({ width: 2.2 + rng() * 1.4, height: 15 + rng() * 8, colorA: 0xbfe8ff, colorB: 0xffffff });
      fall.rotation.x = Math.PI; // treo ngược — dải nước đổ xuống từ đáy đảo bay
      fall.position.set(s * 0.55, s * 0.4, 0);
      holder.add(fall);
      g.add(holder);
      const baseY = island.heightAt(x, z) + 24 + rng() * 14;
      g.position.set(x, baseY, z);
      island.group.add(g);
      this.islets.push({ g, baseY, phase: rng() * Math.PI * 2, fall, s });
    }

    // trường đảo bay nhỏ instanced — đại đảo ~100 hòn, đảo nhỏ 6-18
    const n = def.radius >= 900 ? 100 : (def.radius >= 300 ? 18 : 6);
    const cGeo = new THREE.CylinderGeometry(0.72, 0.5, 1.1, 9);
    const rockI = new THREE.InstancedMesh(rockGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), n);
    rockI.name = 'isoSmallRock';
    const capI = new THREE.InstancedMesh(cGeo, new THREE.MeshLambertMaterial({ color: 0x6faa50 }), n);
    capI.name = 'isoSmallCap';
    const pineI = new THREE.InstancedMesh(treeGeometry('pine'), new THREE.MeshLambertMaterial({ vertexColors: true }), n);
    pineI.name = 'isoSmallPine';
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = def.radius * (0.25 + rng() * 0.55);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const s = 2.6 + rng() * 4.2;
      const y = island.heightAt(x, z) + 16 + rng() * 40;
      const rot = rng() * Math.PI * 2;
      this.isletSlots[def.key].push({ x, y, z, s, rot });
      const m = (px, py, pz, sx, sy, sz, ry) => new THREE.Matrix4().compose(
        new THREE.Vector3(px, py, pz),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
        new THREE.Vector3(sx, sy, sz)
      );
      rockI.setMatrixAt(i, m(x, y, z, s, s * 1.6, s, rot));
      capI.setMatrixAt(i, m(x, y + s * 0.62, z, s * 0.95, 1, s * 0.95, rot));
      const ps = 1.4 + rng() * 1.2;
      pineI.setMatrixAt(i, m(x, y + s * 0.62 + 0.5, z, ps, ps, ps, rng() * 6));
      // vị trí đỉnh cho chim GLB đậu (nature.js gắn sau khi nạp model)
      this.islets.push({ islandKey: def.key, x, y: y + s * 0.62 + 1.0, z });
    }
    island.group.add(rockI, capI, pineI);
  }

  // Đường chính và các nhánh đá nối từ cổng tới điểm tu luyện, cửa hàng, NPC.
  _makePath(island, def) {
    const gateS = def.structures.find(s => s.t === 'gate');
    const landmark = def.structures.find(s => s.t === 'pagoda')
      || def.structures.find(s => s.t === 'monument')
      || def.structures.find(s => s.t === 'pillFurnace')
      || def.structures.find(s => s.t === 'cultivationTable');
    if (!gateS || !landmark) return;
    this._pathSegment(island, def, gateS, landmark, 0);
    if (def.key === 'tantu') return; // the starter village already has a street grid
    for (const npc of def.npcs || []) {
      if (Math.hypot(npc.x - landmark.x, npc.z - landmark.z) < 58) {
        this._pathSegment(island, def, landmark, npc, 1);
      }
    }
  }

  _pathSegment(island, def, from, to, branch) {
    const dx = to.x - from.x, dz = to.z - from.z;
    const len = Math.hypot(dx, dz);
    if (len < 8) return;
    const n = Math.max(5, Math.round(len / 2.6));
    const inst = new THREE.InstancedMesh(pathStone(), new THREE.MeshLambertMaterial({ vertexColors: true }), n * 2);
    const rng = makeRng(def.seed * 91 + Math.round(from.x * 7 + from.z * 13 + to.x * 3 + to.z * 5 + branch));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    const px = -dz / len, pz = dx / len;
    let placed = 0;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      for (const side of [-0.72, 0.72]) {
        const x = from.x + dx * t + px * side + (rng() - 0.5) * 0.42;
        const z = from.z + dz * t + pz * side + (rng() - 0.5) * 0.42;
        p.set(x, island.heightAt(x, z) - 0.02, z);
        e.set(0, rng() * Math.PI, 0); q.setFromEuler(e);
        const s = 0.82 + rng() * 0.34;
        sc.set(s, 1, s); m.compose(p, q, sc);
        inst.setMatrixAt(placed++, m);
      }
    }
    inst.count = placed;
    island.group.add(inst);
  }

  _stoneLine(island, seed, dir, a, from, to, count, ringZ = 0) {
    const rng = makeRng(seed);
    const inst = new THREE.InstancedMesh(pathStone(), new THREE.MeshLambertMaterial({ vertexColors: true }), count);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    let k = 0;
    const push = (px, pz) => {
      if (k >= count) return;
      p.set(px, island.heightAt(px, pz) - 0.02, pz);
      e.set(0, rng() * Math.PI, 0); q.setFromEuler(e);
      const s = 0.9 + rng() * 0.4; sc.set(s, 1, s);
      m.compose(p, q, sc);
      inst.setMatrixAt(k++, m);
    };
    if (dir === 'v') for (let t = from; t <= to; t += 2.4) { push(a - 1.1, t); push(a + 1.1, t); }
    else if (dir === 'h') for (let t = from; t <= to; t += 2.4) { push(t, a - 1.1); push(t, a + 1.1); }
    else for (let r = from; r <= to; r += 2.6) { // 'ring': vòng đá quanh điểm (a, ringZ)
      const steps = Math.ceil((2 * Math.PI * r) / 2.6);
      for (let j = 0; j < steps; j++) {
        const ang = (j / steps) * Math.PI * 2;
        push(a + Math.cos(ang) * r, ringZ + Math.sin(ang) * r);
      }
    }
    inst.count = k;
    island.group.add(inst);
  }

  _nearStreet(c, x, z, d = 8) {
    for (const v of c.vx) if (Math.abs(x - v) < d && z > c.z0 - 6 && z < c.z1 + 6) return true;
    for (const h of c.hz) if (Math.abs(z - h) < d && x > c.x0 - 6 && x < c.x1 + 6) return true;
    return false;
  }

  // ---- thành phố Tân Thủ: lưới phố, nhà cửa, dân đi lại ----
  _makeCity(island, def) {
    if (def.key !== 'tantu') return;
    const rng = makeRng(def.seed * 777 + 3);
    const city = def.city = { vx: [-90, 0, 90], hz: [20, 110, 200], z0: -30, z1: 270, x0: -120, x1: 120 };

    // đại lộ dọc + phố ngang + vòng đá quảng trường chùa
    this._stoneLine(island, def.seed * 31 + 1, 'v', 0, -108, city.z1, 300);
    for (const x of [-90, 90]) this._stoneLine(island, def.seed * 31 + x, 'v', x, city.z0, city.z1, 260);
    for (const z of city.hz) this._stoneLine(island, def.seed * 31 + z, 'h', z, city.x0, city.x1, 220);
    this._stoneLine(island, 0, 'ring', 0, 46, 56, 700, -150);

    // nhà dọc phố (quảng trường chùa + cổng + nước để trống)
    const placed = [];
    const addHouse = (x, z, ry) => {
      if (Math.hypot(x, z + 150) < 56) return;
      if (Math.hypot(x, z + 60) < 14) return;
      if (island.heightAt(x, z) < 0.5) return;
      for (const q2 of placed) if (Math.hypot(q2.x - x, q2.z - z) < 12) return;
      for (const np of def.npcs) if (Math.hypot(np.x - x, np.z - z) < 9) return;
      const w = 3.4 + rng() * 1.8;
      placed.push({ x, z, ry });
      const r2 = rng();
      const kind = r2 < 0.4 ? 'home_a' : r2 < 0.7 ? 'home_b' : r2 < 0.84 ? 'tavern' : r2 < 0.93 ? 'market' : 'tower_a';
      def.structures.push({ t: 'houseGlb', x, z, ry, a: { w, kind } });
    };
    for (const x of city.vx) {
      for (let z = -16; z <= 264; z += 26) {
        if (rng() < 0.15) continue;
        addHouse(x - 14 - rng() * 3, z + rng() * 6, Math.PI / 2);
        addHouse(x + 14 + rng() * 3, z + rng() * 6, -Math.PI / 2);
      }
    }
    for (const z of city.hz) {
      for (let x = -110; x <= 110; x += 26) {
        if (rng() < 0.3) continue;
        addHouse(x + rng() * 6, z - 14 - rng() * 3, 0);
        addHouse(x + rng() * 6, z + 14 + rng() * 3, Math.PI);
      }
    }

    // đồ GLB sau mỗi nhà (thùng, bao, cọc gỗ...) + chợ lều quanh quảng trường
    const PROP_KINDS = ['barrel', 'sack', 'crate_A_big', 'crate_A_small', 'pallet', 'resource_lumber', 'resource_stone', 'wheelbarrow', 'weaponrack'];
    for (const h of placed) {
      const n2 = rng() < 0.55 ? 1 : rng() < 0.5 ? 2 : 0;
      for (let i = 0; i < n2; i++) {
        const a = rng() * Math.PI * 2, d = 3.6 + rng() * 2.6;
        const px = h.x + Math.cos(a) * d, pz = h.z + Math.sin(a) * d;
        if (Math.hypot(px, pz + 150) < 50) continue;
        if (island.heightAt(px, pz) < 0.5) continue;
        if (this._nearStreet(def.city, px, pz, 4)) continue;
        for (const np of def.npcs) if (Math.hypot(np.x - px, np.z - pz) < 4) continue;
        def.structures.push({ t: 'glbProp', x: px, z: pz, ry: rng() * Math.PI * 2, a: { kind: PROP_KINDS[(rng() * PROP_KINDS.length) | 0], s: 0.9 + rng() * 0.35 } });
      }
    }
    const STALL = [['tent', 0], ['barrel', 1.9], ['crate_A_big', -1.9], ['sack', 0.9], ['weaponrack', -0.9], ['barrel', 2.6]];
    for (let k = 0; k < 6; k++) {
      const a = -2.5 + k * 0.42, R2 = 50 + (k % 2) * 3;
      const cx = Math.cos(a) * R2, cz = -150 + Math.sin(a) * R2;
      if (island.heightAt(cx, cz) < 0.5) continue;
      for (const [kind, off] of STALL) {
        const ox = Math.cos(a + Math.PI / 2) * off, oz = Math.sin(a + Math.PI / 2) * off;
        def.structures.push({ t: 'glbProp', x: cx + ox, z: cz + oz, ry: a + Math.PI / 2, a: { kind, s: kind === 'tent' ? 1.5 : 1 } });
      }
    }

    // giếng + đống rơm quanh quảng trường chợ — như thế giới tu tiên
    for (let k = 0; k < 2; k++) {
      const a = 0.8 + k * 2.6;
      const wx2 = Math.cos(a) * 44, wz2 = -150 + Math.sin(a) * 44;
      if (island.heightAt(wx2, wz2) >= 0.5) def.structures.push({ t: 'houseGlb', x: wx2, z: wz2, ry: -a + Math.PI / 2, a: { kind: 'well' } });
    }
    for (let k = 0; k < 8; k++) {
      const a = rng() * Math.PI * 2, R2 = 58 + rng() * 28;
      const gx = Math.cos(a) * R2, gz = -150 + Math.sin(a) * R2;
      if (island.heightAt(gx, gz) < 0.5) continue;
      def.structures.push({ t: 'houseGlb', x: gx, z: gz, ry: rng() * Math.PI * 2, a: { kind: 'grain' } });
    }

    // nội thất GLB bên trong mỗi nhà (giường = pallet, thùng, giá vũ khí, xô nước)
    const IN_KINDS = ['pallet', 'crate_b_small', 'barrel', 'weaponrack', 'bucket_water'];
    for (const h of placed) {
      if (rng() < 0.45) continue;
      const n3 = 2 + (rng() * 2 | 0);
      for (let i = 0; i < n3; i++) {
        const ox = 0.15 + rng() * 1.1, oz = (rng() - 0.5) * 1.9;
        const px = h.x + ox * Math.cos(h.ry) + oz * Math.sin(h.ry);
        const pz = h.z - ox * Math.sin(h.ry) + oz * Math.cos(h.ry);
        def.structures.push({ t: 'glbProp', x: px, z: pz, ry: rng() * Math.PI * 2, a: { kind: IN_KINDS[(rng() * IN_KINDS.length) | 0], s: 1 } });
      }
    }

    // tháp: thang xoắn GLB quanh thân + bậc bước được lên đỉnh
    for (const s of def.structures) {
      if (s.t !== 'houseGlb' || s.a?.kind !== 'tower_a') continue;
      const gy = island.heightAt(s.x, s.z) + def.center.y;
      const cx0 = def.center.x, cz0 = def.center.z;
      for (let k = 0; k < 10; k++) {
        const a2 = -0.31 + k * 0.62;
        const sx = cx0 + s.x + Math.cos(a2) * 2.9, sz = cz0 + s.z + Math.sin(a2) * 2.9;
        this.platforms.push({ x1: sx - 0.75, z1: sz - 0.75, x2: sx + 0.75, z2: sz + 0.75, y: gy + 0.55 + k * 1.05 });
      }
      const aTop = -0.31 + 9 * 0.62;
      const tx = cx0 + s.x + Math.cos(aTop) * 1.2, tz = cz0 + s.z + Math.sin(aTop) * 1.2;
      this.platforms.push({ x1: tx - 1.4, z1: tz - 1.4, x2: tx + 1.4, z2: tz + 1.4, y: gy + 10.6 });
      for (let k = 0; k < 5; k++) {
        const a2 = 0.31 + k * 1.24;
        def.structures.push({
          t: 'glbProp',
          x: s.x + Math.cos(a2) * 3.3, z: s.z + Math.sin(a2) * 3.3,
          ry: -a2 + Math.PI / 2,
          a: { kind: 'ladder', y: island.heightAt(s.x, s.z) - 0.1 + k * 2.1, rx: -0.45, s: 1 }
        });
      }
    }

    // đèn lồng dọc đại lộ, lửa nghi lễ ở giao lộ, tượng chào sân
    for (let z = -10; z <= 250; z += 40) {
      def.structures.push({ t: 'lanternPost', x: -11, z, a: {} });
      def.structures.push({ t: 'lanternPost', x: 11, z, a: {} });
    }
    for (const z of city.hz) def.structures.push({ t: 'brazier', x: 0, z, a: {} });
    def.structures.push({ t: 'statue', x: -9, z: -24, a: { scale: 1.6 } });
    def.structures.push({ t: 'statue', x: 9, z: -24, a: { scale: 1.6 } });

    // dân thành phố đi lại trên phố
    const FOLK = ['Trương Tiểu Nhị', 'Lý A Hoa', 'Vương Bát', 'Trần Cửu Muội', 'Chu Đại Phú', 'Ngô Tam Sáu', 'Trịnh Tứ Nương', 'Phùng Đông Gia', 'Hàn Hương', 'Liễu Như Yên', 'Tô Tiểu Muội', 'Đậu Đại Đầu', 'Quách Khắc', 'Mai Hương', 'La Thất Dạ', 'Đường Tam Hà', 'Thôi Nhạc', 'Vệ Thanh Loan', 'Hầu Tuấn', 'Cố Manh'];
    const CHATTER = [
      'Nghe nói trưởng lão Thanh Vân Tông tuyển đệ tử, ngươi có muốn thử không?',
      'Đông đầu chợ vừa về hàng mới, đồ tu luyện đầy đủ!',
      'Đêm qua ngoài rìa phố lại có yêu thú gầm, đừng đi xa kẻo nguy.',
      'Bài thuốc của lão y cuối phố hay lắm, đau thương gì cũng chữa.',
      'Cổng sang đảo Thanh Vân mở rồi, cảnh giới đủ thì cứ mà đi.',
      'Hôm nay chùa tổ mở cửa, vào thắp một nén hương đi nhé.',
      'Hồ đông cá to lắm, hôm qua ta bắt được một con ngang cánh tay!',
      'Linh thảo ngoài đồng mọc nhiều, nhặt về bán cũng đủ ăn.',
      'Nghe đồn dưới hồ có rắn thần... thật giả ta cũng chẳng biết.',
      'Tối nay đèn lồng thắp lên đẹp lắm, nên dạo một vòng phố.'
    ];
    FOLK.forEach((name, i) => {
      const onV = i % 5 < 3;
      const line = onV ? city.vx[i % city.vx.length] : city.hz[i % city.hz.length];
      const along = onV ? -20 + rng() * 280 : -110 + rng() * 220;
      const off = (rng() < 0.5 ? -1 : 1) * (3 + rng() * 4);
      def.npcs.push({
        id: 'dan_' + i, name, role: 'villager',
        x: onV ? line + off : along, z: onV ? along : line + off,
        line: CHATTER[i % CHATTER.length],
        look: { hair: rng() < 0.5 ? 'bun' : 'short', robeColor: [0x8a7a5a, 0x6a7a6a, 0x7a6a7a, 0x5a6a7a, 0x9a8a6a][i % 5], weapon: 'none' }
      });
    });
    def.npcs.push({ id: 'dan_hoa', name: 'Hoa Nông Lão', role: 'shop', x: -26, z: -34, look: { hair: 'short', robeColor: 0x6a8a4a, weapon: 'none' } });
    def.npcs.push({ id: 'dan_tap', name: 'Tạp Hư Tưởng', role: 'shop', x: 26, z: -34, look: { hair: 'bun', robeColor: 0x8a6a4a, weapon: 'fan' } });
  }

  // đom đóm — chỉ sáng về đêm
  _makeFireflies(island, def) {
    const rng = makeRng(def.seed * 101 + 3);
    const n = 110;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    let placed = 0, guard = 0;
    while (placed < n && guard++ < n * 6) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * def.radius * 0.55;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = island.heightAt(x, z);
      if (h < 0.5) continue;
      pos[placed * 3] = x;
      pos[placed * 3 + 1] = h + 0.5 + rng() * 1.8;
      pos[placed * 3 + 2] = z;
      placed++;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xd8ff9a, size: 0.45, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    island.group.add(pts);
    this.fireflies.push({ pts, mat, phase: rng() * 6.28 });
  }

  _nearStructure(def, x, z, d) {
    for (const s of def.structures || []) {
      const dx = s.x - x, dz = s.z - z;
      if (dx * dx + dz * dz < d * d) return true;
    }
    for (const n of def.npcs || []) {
      const dx = n.x - x, dz = n.z - z;
      if (dx * dx + dz * dz < 36) return true;
    }
    return false;
  }

  _placeStructures(island, def) {
    const builders = {
      pagoda: a => pagoda(a.levels, a.wallColor, a.roofColor, a.trimColor, a.scale || 1),
      gate: a => gate(a.scale || 1, a.color, a.trim),
      house: a => house(a.w, a.d, a.h, a.wall, a.roof),
      statue: a => statue(a.scale || 1),
      monument: a => monument(a.height || 7),
      spike: a => spike(a.height || 8, a.color),
      crystal: a => crystalCluster(a.color),
      lanternPost: a => lanternPost(a.color),
      brazier: a => brazier(a.color),
      cultivationTable: a => cultivationTable(a.color),
      swordRack: () => swordRack(),
      herbRack: a => herbDryingRack(a.color),
      pillFurnace: a => pillFurnace(a.color),
      boat: () => skiff()
    };
    for (const st of def.structures) {
      const b = builders[st.t];
      if (!b) continue;
      const mesh = b(st.a || {});
      const floatingBoat = st.t === 'boat' && def.water && !def.water.lava;
      const h = floatingBoat ? def.water.y - 0.3 : island.heightAt(st.x, st.z);
      mesh.position.set(st.x, h - (floatingBoat ? 0 : 0.15), st.z);
      if (st.ry !== undefined) mesh.rotation.y = st.ry;
      else mesh.lookAt(0, mesh.position.y, 0);
      island.group.add(mesh);
      mesh.traverse(o => { o.frustumCulled = false; }); // bounds group tính lệch khi island xa gốc toạ độ
      if (mesh.userData.fire) island.fires = island.fires || [], island.fires.push(mesh.userData.fire);
    }
    for (const c of def.chests || []) {
      const mesh = chest();
      const h = island.heightAt(c.x, c.z);
      mesh.position.set(c.x, h, c.z);
      island.group.add(mesh);
      this.interactables.push({
        id: def.key + '_chest_' + c.x + '_' + c.z, kind: 'chest', itemId: c.itemId,
        mesh, islandKey: def.key, pos: new THREE.Vector3(c.x + def.center.x, h + def.center.y, c.z + def.center.z),
        taken: false, label: 'Rương Bí Ẩn'
      });
    }
  }

  _scatterGather(island, def) {
    const rng = makeRng(def.seed * 31 + 9);
    const R = def.radius;
    for (const g of def.gather) {
      for (let i = 0; i < g.count; i++) {
        let x, z, h, tries = 0;
        do {
          const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R * 0.88;
          x = Math.cos(a) * r; z = Math.sin(a) * r;
          h = island.heightAt(x, z);
        } while ((h < 0.5 || this._nearStructure(def, x, z, 6)) && tries++ < 20);
        if (h < 0.5) continue;
        const mesh = g.kind === 'herb' ? herbMesh(g.color) : oreMesh(g.color);
        mesh.position.set(x, h, z);
        island.group.add(mesh);
        this.interactables.push({
          id: def.key + '_' + g.kind + '_' + i, kind: g.kind, itemId: g.item,
          mesh, islandKey: def.key, homeY: h,
          pos: new THREE.Vector3(x + def.center.x, h + def.center.y, z + def.center.z),
          taken: false, respawn: 0, label: g.kind === 'herb' ? 'Linh Thảo' : 'Khoáng Thạch'
        });
      }
    }
  }

  _makePortals(island, def) {
    const R = def.radius;
    const targets = new Set();
    if (def.index < ISLANDS.length - 1) targets.add(def.index + 1);
    if (def.index > 0) targets.add(def.index - 1);
    for (const ti of targets) {
      const target = ISLANDS[ti];
      const dir = new THREE.Vector3().subVectors(target.center, def.center).setY(0).normalize();
      const px = dir.x * R * 0.72, pz = dir.z * R * 0.72;
      const h = island.heightAt(px, pz);
      const color = ['#7fe0a0', '#7fb4ff', '#a0e8f0', '#ff8a4c', '#9fd8ff', '#7fe0d8', '#a84cff', '#ffe9a0', '#ffb0d0'][ti];
      const mesh = portalMesh(new THREE.Color(color));
      mesh.position.set(px, h, pz);
      mesh.lookAt(0, h, 0);
      island.group.add(mesh);
      this.portals.push({
        to: target.key, req: target.req, islandKey: def.key, mesh,
        pos: new THREE.Vector3(px + def.center.x, h + def.center.y, pz + def.center.z),
        color, label: 'Cổng → ' + target.name
      });
    }
  }

  _makeMotes(island, def) {
    const n = Math.max(100, Math.min(420, Math.round(def.radius / 4)));
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    const rng = makeRng(def.seed + 999);
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * def.radius;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = rng() * 18 + 2;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({
      color: def.sky.sun, size: 0.22, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const pts = new THREE.Points(geo, m);
    island.group.add(pts);
    this.motes.push({ pts, speed: 0.3 + rng() * 0.3 });
  }

  _makeCloudSea(scene) {
    const group = new THREE.Group();
    const geo = cloudPuff();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false });
    const rng = makeRng(4242);
    const count = 200;
    const inst = new THREE.InstancedMesh(geo, mat, count);
    for (let i = 0; i < count; i++) {
      // mây chỉ ở RÌA NGOÀI (ngoài vòng đảo 900) và tụt sâu xuống dưới chân đảo —
      // không còn cụm mây nào bay cắt ngang người chơi che mất nhân vật
      const a = rng() * Math.PI * 2, r = 1150 + rng() * 2600;
      const s = 6 + rng() * 14;
      inst.setMatrixAt(i, new THREE.Matrix4().compose(
        new THREE.Vector3(Math.cos(a) * r, -55 + rng() * 14, Math.sin(a) * r),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI, 0)),
        new THREE.Vector3(s, s, s)
      ));
    }
    group.add(inst);
    scene.add(group);
    this.cloudGroup = group;
  }

  islandAt(wx, wz) {
    for (const island of this.islands.values()) {
      const dx = wx - island.def.center.x, dz = wz - island.def.center.z;
      if (dx * dx + dz * dz < (island.def.radius * 1.12) ** 2) return island;
    }
    return null;
  }

  heightAt(wx, wz) {
    const island = this.islandAt(wx, wz);
    if (!island) return -Infinity;
    return island.heightAt(wx - island.def.center.x, wz - island.def.center.z) + island.def.center.y;
  }

  // mặt đất thực = terrain hoặc sàn nội thất/thang nếu chân đang ở trên đó
  groundAt(wx, wz, curY) {
    let g = this.heightAt(wx, wz);
    for (const p of this.platforms) {
      if (wx < p.x1 || wx > p.x2 || wz < p.z1 || wz > p.z2) continue;
      if (curY >= p.y - 0.55 && p.y > g) g = p.y; // bước lên được bậc ~0.55
    }
    return g;
  }

  applyEnv(key) {
    const def = this.islands.get(key).def;
    engine.setSky(def.sky.top, def.sky.bottom, def.sky.fog, def.sky.fogD);
    engine.hemi.color.set(def.sky.hemiSky);
    engine.sun.color.set(def.sky.sun);
  }

  setVisibility(key) {
    if (!key) {
      for (const island of this.islands.values()) island.group.visible = false;
      if (this.cloudGroup) this.cloudGroup.visible = false;
      return;
    }
    if (this.cloudGroup) this.cloudGroup.visible = true;
    const cur = this.islands.get(key).def.index;
    for (const island of this.islands.values()) {
      const d = Math.min(Math.abs(island.def.index - cur), ISLANDS.length - Math.abs(island.def.index - cur));
      island.group.visible = d <= 1;
    }
  }

  currentIsland() { return this.islands.get(this.currentKey); }

  update(dt, playerPos) {
    this.time += dt;
    for (const u of _windMats) u.value = this.time;
    const island = this.currentIsland();
    if (island) {
      if (island.water) {
        island.water.position.y = island.def.water.y + Math.sin(this.time * 0.8) * 0.12;
      }
      if (island.fires) {
        for (const f of island.fires) f.scale.y = 1 + Math.sin(this.time * 9) * 0.18;
      }
    }
    for (const m of this.motes) {
      m.pts.rotation.y += dt * m.speed * 0.1;
      m.pts.position.y = Math.sin(this.time * m.speed) * 1.5;
    }
    if (this.cloudGroup) this.cloudGroup.rotation.y += dt * 0.004;
    // đảo bay nhấp nhô + thác nhỏ chảy (đảo nhỏ instanced đứng yên)
    for (const it of this.islets) {
      if (!it.g) continue;
      it.g.position.y = it.baseY + Math.sin(this.time * 0.5 + it.phase) * 1.3;
      it.fall.userData.tick?.(dt, this.time);
    }
    // đom đóm chỉ hiện về đêm
    const elevN = Math.sin(engine.dayTime * Math.PI * 2);
    const night = Math.max(0, Math.min(1, -elevN * 2.2));
    for (const f of this.fireflies) {
      f.mat.opacity = night * (0.45 + 0.55 * Math.abs(Math.sin(this.time * 2.1 + f.phase)));
      f.pts.rotation.y += dt * 0.04;
    }
    // cổng xoay + phát hiện bước vào
    for (const p of this.portals) {
      p.mesh.userData.disc.rotation.z += dt * 1.2;
      if (this.onPortal && playerPos && p.islandKey === this.currentKey) {
        const dx = playerPos.x - p.pos.x, dz = playerPos.z - p.pos.z;
        if (dx * dx + dz * dz < 7) this.onPortal(p);
      }
    }
    // hồi sinh linh thảo / khoáng
    for (const it of this.interactables) {
      if (it.taken && it.kind !== 'chest') {
        it.respawn -= dt;
        if (it.respawn <= 0 && it.islandKey === this.currentKey) {
          it.taken = false;
          it.mesh.visible = true;
        }
      }
    }
  }

  // đẩy người chơi / quái khỏi rìa đảo và va chạm công trình lớn (không chặn khi đang bay cao)
  clampToIsland(pos, bodyRadius = 0.5) {
    const island = this.currentIsland();
    if (!island) return;
    const cx = island.def.center.x, cy = island.def.center.y, cz = island.def.center.z;
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    const max = island.def.radius * 0.96;
    if (d2 > max * max) {
      const d = Math.sqrt(d2);
      pos.x = cx + dx / d * max;
      pos.z = cz + dz / d * max;
    }

    // Va chạm công trình (pagoda, house, statue, monument) + giếng/rơm
    for (const s of island.def.structures || []) {
      const rMap = { pagoda: 3.1, house: 2.3, statue: 1.4, monument: 1.5, well: 0.95, grain: 1.5 };
      const kind = s.a?.kind;
      if (s.t === 'houseGlb') {
        if (kind === 'well' || kind === 'grain') rMap.houseGlb = kind === 'well' ? 0.95 : 1.5;
        else continue; // nhà enterable: chặn bằng tường AABB bên dưới
      }
      const baseR = rMap[s.t] ?? rMap.houseGlb;
      if (!baseR) continue;
      const sx = cx + s.x, sz = cz + s.z;
      const groundY = island.heightAt(s.x, s.z) + cy;
      if (pos.y > groundY + 6.5) continue; // bay qua mái
      const r = baseR * (s.a?.scale || 1) + bodyRadius;
      const ox = pos.x - sx, oz = pos.z - sz;
      const od2 = ox * ox + oz * oz;
      if (od2 < r * r && od2 > 0.0001) {
        const od = Math.sqrt(od2);
        pos.x = sx + (ox / od) * r;
        pos.z = sz + (oz / od) * r;
      }
    }

    // tường nhà/tháp: AABB đẩy ngang khi thân người giao với tường
    for (const w of this.walls) {
      if (pos.y > w.y2 - 0.35 || pos.y + 1.5 < w.y1) continue;
      if (pos.x < w.x1 - bodyRadius || pos.x > w.x2 + bodyRadius) continue;
      if (pos.z < w.z1 - bodyRadius || pos.z > w.z2 + bodyRadius) continue;
      const inside = pos.x > w.x1 && pos.x < w.x2 && pos.z > w.z1 && pos.z < w.z2;
      if (inside) { // lọt sâu vào tường: đẩy ra theo cạnh gần nhất
        const dl = pos.x - w.x1, dr = w.x2 - pos.x, db = pos.z - w.z1, df = w.z2 - pos.z;
        const m = Math.min(dl, dr, db, df);
        if (m === dl) pos.x = w.x1 - bodyRadius; else if (m === dr) pos.x = w.x2 + bodyRadius;
        else if (m === db) pos.z = w.z1 - bodyRadius; else pos.z = w.z2 + bodyRadius;
      } else { // giao mép: đẩy ra theo trục xâm nhập nhỏ nhất
        const pxl = w.x1 - bodyRadius - pos.x, pxr = pos.x - (w.x2 + bodyRadius);
        const pzb = w.z1 - bodyRadius - pos.z, pzf = pos.z - (w.z2 + bodyRadius);
        const m = Math.max(pxl, pxr, pzb, pzf);
        if (m === pxl) pos.x = w.x1 - bodyRadius; else if (m === pxr) pos.x = w.x2 + bodyRadius;
        else if (m === pzb) pos.z = w.z1 - bodyRadius; else pos.z = w.z2 + bodyRadius;
      }
    }
  }

  interactablesNear(pos, maxD = 4.5) {
    let best = null, bestD = maxD * maxD;
    for (const it of this.interactables) {
      if (it.taken || it.islandKey !== this.currentKey) continue;
      const dx = pos.x - it.pos.x, dz = pos.z - it.pos.z;
      const d = dx * dx + dz * dz;
      if (d < bestD) { bestD = d; best = it; }
    }
    return best;
  }
}
