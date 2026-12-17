// Smoke test node: progress + crafting + pet logic (không DOM).
// Chạy: node scripts/smoke2.mjs
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } };

const assert = (c, msg) => { if (!c) { console.error('FAIL: ' + msg); process.exit(1); } console.log('ok - ' + msg); };

const p = await import('../src/systems/progress.js');
const c = await import('../src/systems/crafting.js');
const a = await import('../src/systems/account.js');
const { ITEMS } = await import('../src/systems/items.js');

// stub game
const player = { gold: 500, inventory: { linh_thao: 10, hoa_lien_tinh: 5, thiet_khoang: 10, tien_qua: 2, tinh_tiep: 5, bang_tinh_thach: 5, hoa_thach: 5, trao_chau: 3, san_ho_tinh: 3, ma_thao: 3, kiem_thao: 10, hac_thach: 3, tieu_kim: 3, bang_lien: 5 }, gained: [], gainXp(n) { this.gained.push(n); } };
const game = {
  player, stats: p.newStats(), daily: { date: p.localDate(), counts: {}, claimed: {} }, checkin: { streak: 0, lastDate: null },
  addItem(id, n) { player.inventory[id] = (player.inventory[id] || 0) + n; },
  hud: { toast() {} }
};

// daily
p.bumpDaily(game, 'kill', 10);
p.bumpDaily(game, 'gather', 5);
assert(p.claimDaily(game, 'kill') === true, 'claim daily kill');
assert(p.claimDaily(game, 'kill') === false, 'claim daily kill 2 lần bị chặn');
assert(p.claimDaily(game, 'craft') === false, 'claim daily chưa đủ tiến độ bị chặn');
assert(player.gold > 500, 'thưởng daily cộng gold');

// checkin 7 ngày + chống nhận trùng
const r1 = p.claimCheckin(game);
assert(r1 && r1.day === 1, 'điểm danh ngày 1');
assert(p.claimCheckin(game) === null, 'điểm danh 2 lần trong ngày bị chặn');

// thành tựu
game.stats.totalKills = 10;
game.stats.islands = ['a', 'b', 'c', 'd'];
p.checkAchievements(game);
assert(game.stats.achv.includes('hunter10') && game.stats.achv.includes('first_blood') && game.stats.achv.includes('explore4'), 'thành tựu mở khóa đúng');
assert(game.stats.achv.filter(x => x === 'hunter10').length === 1, 'không mở khóa trùng');

// crafting
const rec = c.RECIPES.find(r => r.id === 'hoi_dan');
assert(c.canCraft(game, rec), 'đủ nguyên liệu luyện hồi nguyên đan');
const goldBefore = player.gold, linhBefore = player.inventory.linh_thao, danBefore = player.inventory.hoi_nguyen_dan || 0;
assert(c.craft(game, 'hoi_dan') === true, 'luyện đan thành công');
assert(player.inventory.hoi_nguyen_dan === danBefore + 3, 'nhận 3 viên đan');
assert(player.gold === goldBefore - rec.gold, 'trừ vàng đúng');
assert((player.inventory.linh_thao || 0) === linhBefore - 4, 'trừ nguyên liệu đúng');
assert(game.stats.crafted === 3, 'đếm crafted');
c.craft(game, 'hoi_dan'); // luyện tiếp lần 2 (còn 2 linh thảo)
assert(c.craft(game, 'hoi_dan') === false, 'hết nguyên liệu thì không luyện nữa');

// thư viện
p.loadEnemyLib();
assert(p.libraryRows(game).length > 0, 'thư viện có dữ liệu');

// account offline (hash, không plaintext)
const reg = a.register('tester', 'secret1');
assert(reg.ok, 'đăng ký ok');
const stored = JSON.parse(localStorage.getItem('tgtt_accounts_v1'))['tester'];
assert(stored.hash !== 'secret1' && !JSON.stringify(stored).includes('secret1'), 'mật khẩu không lưu plaintext');
assert(a.login('tester', 'sai') .ok === false, 'sai mật khẩu bị chặn');
assert(a.login('tester', 'secret1').ok === true, 'đúng mật khẩu đăng nhập được');
assert(a.currentSession()?.user === 'tester', 'session lưu');
a.logout();
assert(a.currentSession() === null, 'đăng xuất xóa session');
assert(a.register('ab', 'x').ok === false, 'tên quá ngắn bị chặn');

// item mới
assert(ITEMS.linh_thu_cao?.use?.summonPet === 'fox', 'item linh thú cáo tồn tại');
assert(ITEMS.ho_than_chung?.type === 'treasure', 'pháp bảo Hộ Thân Chung tồn tại');

// save/load corrupt & migration
const saveMod = await import('../src/core/save.js');
localStorage.setItem('tgtt_save_v1', '{broken_json');
assert(saveMod.loadGame() === null, 'loadGame xử lý an toàn JSON hỏng');
const migrated = saveMod.sanitizeSaveData({ gold: NaN, state: { realm: -1 } });
assert(migrated.version === saveMod.SAVE_VERSION && migrated.gold === 0 && migrated.state.realm === 0, 'sanitizeSaveData phục hồi & migrate dữ liệu lỗi');

// asset manifest & animation clip mapper & creature silhouettes
const { assets, MODEL_MANIFEST } = await import('../src/core/assets.js');
const { matchClipName } = await import('../src/gfx/modelview.js');
const { buildCreature } = await import('../src/gfx/creature.js');
assert(MODEL_MANIFEST.hero_male.fallback === 'Soldier' && MODEL_MANIFEST.boss_dragon.priority === 'P1', 'MODEL_MANIFEST đầy đủ P0-P2');
assert(assets.resolveWithFallback({ Soldier: { ok: 1 } }, 'hero_male')?.ok === 1, 'resolveWithFallback fallback về Soldier');
assert(matchClipName('Sword_Slash_01') === 'attack1' && matchClipName('Cast_Spell') === 'skill' && matchClipName('Death_01') === 'die', 'matchClipName map đúng animation');
for (const kind of ['wolf', 'dragon', 'qilin', 'demon_lord', 'heaven_general']) {
  const c = buildCreature(kind);
  assert(c && c.group && typeof c.play === 'function' && typeof c.update === 'function', `buildCreature(${kind}) hợp lệ`);
}

const { CULTIVATOR_MODELS } = await import('../src/gfx/cultivators.js');
assert(CULTIVATOR_MODELS.length === 20, 'có đủ 20 mẫu nhân vật tu tiên');

console.log('\nSMOKE2 PASS');
