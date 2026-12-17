import { ITEMS, itemName } from './items.js';
import { bumpDaily, journal } from './progress.js';

// Công thức luyện đan / rèn. Nguyên liệu phải tồn tại trong ITEMS.
export const RECIPES = [
  { id: 'hoa_dan', out: 'hoa_hanh_dan', n: 2, cost: { hoa_lien_tinh: 2, linh_thao: 2 }, gold: 20, cat: 'Đan' },
  { id: 'bang_dan', out: 'bang_hanh_dan', n: 2, cost: { bang_lien: 2, linh_thao: 2 }, gold: 20, cat: 'Đan' },
  { id: 'ma_dan', out: 'ma_hanh_dan', n: 2, cost: { ma_thao: 2, linh_thao: 3 }, gold: 40, cat: 'Đan' },
  { id: 'hoi_dan', out: 'hoi_nguyen_dan', n: 3, cost: { linh_thao: 4 }, gold: 15, cat: 'Đan' },
  { id: 'linh_dan', out: 'huy_linh_dan', n: 3, cost: { kiem_thao: 3 }, gold: 20, cat: 'Đan' },
  { id: 'pho_canh_dan', out: 'pho_canh_dan', n: 1, cost: { tien_qua: 1, linh_thao: 5 }, gold: 100, cat: 'Đan' },
  { id: 'kim_dan_dan', out: 'kim_dan_dan', n: 1, cost: { tien_qua: 2, hoa_lien_tinh: 3 }, gold: 180, cat: 'Đan' },
  { id: 'thiet_kiem', out: 'thiet_kiem', n: 1, cost: { thiet_khoang: 4 }, gold: 25, cat: 'Rèn' },
  { id: 'thanh_kiem', out: 'thanh_kiem', n: 1, cost: { tinh_tiep: 3, thiet_khoang: 4 }, gold: 80, cat: 'Rèn' },
  { id: 'hanc_quang_kiem', out: 'hanc_quang_kiem', n: 1, cost: { bang_tinh_thach: 3, tinh_tiep: 4 }, gold: 220, cat: 'Rèn' },
  { id: 'liet_hoa_dao', out: 'liet_hoa_dao', n: 1, cost: { hoa_thach: 3, tinh_tiep: 4 }, gold: 220, cat: 'Rèn' },
  { id: 'long_cang_thuong', out: 'long_cang_thuong', n: 1, cost: { trao_chau: 2, san_ho_tinh: 3, tinh_tiep: 4 }, gold: 300, cat: 'Rèn' },
  { id: 'tuyet_vu_phan', out: 'tuyet_vu_phan', n: 1, cost: { bang_tinh_thach: 3, trao_chau: 2 }, gold: 280, cat: 'Rèn' },
  { id: 'them_y', out: 'them_y', n: 1, cost: { linh_thao: 6, thiet_khoang: 2 }, gold: 60, cat: 'Rèn' },
  { id: 'hap_ky_y', out: 'hap_ky_y', n: 1, cost: { hac_thach: 3, tinh_tiep: 4 }, gold: 240, cat: 'Rèn' },
  { id: 'thien_cang_giap', out: 'thien_cang_giap', n: 1, cost: { tieu_kim: 3, hac_thach: 4 }, gold: 600, cat: 'Rèn' }
];

export function canCraft(game, recipe) {
  if (game.player.gold < recipe.gold) return false;
  for (const [id, n] of Object.entries(recipe.cost)) {
    if ((game.player.inventory[id] || 0) < n) return false;
  }
  return true;
}

export function craft(game, recipeId) {
  const r = RECIPES.find(x => x.id === recipeId);
  if (!r || !canCraft(game, r)) return false;
  for (const [id, n] of Object.entries(r.cost)) {
    game.player.inventory[id] -= n;
    if (game.player.inventory[id] <= 0) delete game.player.inventory[id];
  }
  game.player.gold -= r.gold;
  game.addItem(r.out, r.n);
  game.stats.crafted += r.n;
  bumpDaily(game, 'craft', 1);
  journal(game, `Chế tạo ${itemName(r.out)} x${r.n}`);
  game.hud?.toast(`Chế tạo xong: ${itemName(r.out)} x${r.n}`, 'gold');
  return true;
}
