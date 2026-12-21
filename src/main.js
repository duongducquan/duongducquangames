import './style.css';
import * as THREE from 'three';
import { engine } from './core/engine.js';
import { isTouchDevice } from './core/device.js';
import { input } from './core/input.js';
import { net } from './core/net.js';
import { saveGame, loadGame, loadGameAsync } from './core/save.js';
import { setVolume, sfx } from './core/audio.js';
import { vfx } from './gfx/vfx.js';
import { nature } from './gfx/nature.js';
import { World, ISLANDS } from './world/world.js';
import { buildCityGlb } from './world/cityGlb.js';
import { weather } from './world/weather.js';
import { Player } from './entities/player.js';
import { NPC } from './entities/npc.js';
import { Enemy } from './entities/enemy.js';
import { ITEMS } from './systems/items.js';
import { QUESTS, newQuestState, bump, isComplete, autoAcceptQuests } from './systems/quests.js';
import { tribulation } from './systems/tribulation.js';
import { secretRealm } from './systems/secretRealm.js';
import { HUD } from './ui/hud.js';
import { TutorialOverlay } from './ui/tutorial.js';
import { PreviewStage } from './ui/preview.js';
import { MenuScreen } from './ui/menu.js';
import { CreationScreen } from './ui/creation.js';
import { LoginFlow } from './ui/login.js';
import { assets } from './core/assets.js';
import { Pet } from './entities/pet.js';
import { newStats, journal, bumpDaily, claimDaily, claimCheckin, checkAchievements, loadEnemyLib, localDate, DAILY_TASKS, CHECKIN_REWARDS, ACHIEVEMENTS } from './systems/progress.js';
import { accountInfo } from './systems/account.js';

const REALM_NAMES = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp', 'Tiên Nhân'];

// ---------- nền tảng ----------
engine.init(document.querySelector('#app'));
engine.setSky('#7fb4e0', '#e8f4ee', 0xcfe3d8, 0.0026);
engine.setShadowFocus(new THREE.Vector3(0, 0, 0));
if (isTouchDevice()) engine.setQuality('low'); // mobile: pixel ratio 1, tắt shadow/bloom — nhẹ hơn nhiều

const world = new World();
world.buildCenters();
world.setVisibility(null);

const game = {
  engine, scene: engine.scene, world, vfx, ITEMS, QUESTS,
  player: null, npcs: [], enemies: [],
  quests: newQuestState(),
  stats: newStats(),
  daily: { date: localDate(), counts: {}, claimed: {} },
  checkin: { streak: 0, lastDate: null },
  pet: null, glbs: {},
  cameraYaw: Math.PI, camPitch: 0.35, camDist: 7.5, camSnap: false,
  volume: 0.5, state: 'menu', autosaveT: 20, trackerT: 0, shadowT: 0,
  hud: null, createdIslands: new Set(),
  testUnlock: localStorage.getItem('ttx-unlock') === '1' // chế độ thử nghiệm: mở khóa đủ 8 đảo
};

// nạp model GLB (Soldier/Fox/CesiumMan từ three.js examples + Khronos, CC0)
const modelsReady = assets.loadReady([
  'Soldier', 'Fox', 'CesiumMan',
  'home_a', 'home_b', 'tavern', 'market', 'tower_a', 'well', 'grain',
  'sack', 'barrel', 'crate_A_big', 'crate_A_small', 'pallet', 'resource_lumber', 'resource_stone', 'wheelbarrow', 'tent', 'weaponrack',
  'ladder', 'flag_blue', 'flag_red', 'bucket_water', 'bucket_empty', 'bucket_arrows', 'crate_b_big', 'crate_b_small', 'crate_long', 'crate_open', 'target',
  'mountain_A_grass_trees', 'mountain_B_grass_trees', 'mountain_C_grass_trees', 'cloud_big', 'cloud_small',
  'trees_A_medium', 'trees_B_medium', 'tree_single_A', 'tree_single_B', 'rock_single_A', 'rock_single_B', 'rock_single_C', 'waterlily_A', 'waterplant_A',
  'trees_A_large', 'trees_B_large', 'tree_cut_a', 'tree_cut_b', 'rock_d', 'rock_e', 'waterlily_b', 'waterplant_b', 'waterplant_c'
]).then(r => {
  game.glbs = r;
  if (typeof stage !== 'undefined') stage.setGlbs(r);
});
loadEnemyLib();
setVolume(game.volume);

// ---------- hành động game mà các module gọi ngược về ----------
game.addItem = (id, n = 1) => {
  const it = ITEMS[id];
  if (it?.gives) {
    for (const [gid, gc] of Object.entries(it.gives)) game.addItem(gid, gc);
    game.hud.toast(`Nhận được ${it.name}`);
    return;
  }
  game.player.inventory[id] = (game.player.inventory[id] || 0) + n;
  game.hud.toast(`Nhận được ${it?.name || id} ×${n}`);
};

game.tryInteract = () => {
  const p = game.player;
  if (!p || p.dead) return;
  let bestN = null, bd = 5 * 5;
  for (const n of game.npcs) {
    if (n.islandKey !== world.currentKey || n.dead) continue;
    const d = n.dist2To(p.pos);
    if (d < bd) { bd = d; bestN = n; }
  }
  if (bestN) {
    sfx('quest');
    const dlg = bestN.dialogue(game);
    if (bestN.role === 'quest') {
      dlg.options.splice(Math.max(0, dlg.options.length - 1), 0, { label: '🌀 Khiêu chiến Bí Cảnh trên đảo này', act: 'secret_realm' });
    }
    game.hud.openDialogue(bestN, dlg);
    return;
  }
  const it = world.interactablesNear(p.pos, 4.5);
  if (!it) return;
  it.taken = true;
  it.mesh.visible = false;
  if (it.kind !== 'chest') it.respawn = 45;
  game.addItem(it.itemId, 1);
  sfx('pickup');
  if (it.kind !== 'chest') {
    bump(game.quests, 'collect', it.itemId, 1, msg => game.hud.toast(msg, 'gold'));
    game.hud.refreshTracker();
  }
  if (ITEMS[it.itemId]?.type === 'herb' || ITEMS[it.itemId]?.type === 'ore') {
    game.stats.gathered++;
    bumpDaily(game, 'gather');
    checkAchievements(game);
  }
};

game.damageEnemy = (e, dmg, color = 0xffffff) => {
  if (e.dead || e.respawn > 0) return;
  if (!game.stats.seen[e.typeKey]) game.stats.seen[e.typeKey] = true;
  const real = e.takeDamage(dmg, game);
  game.hud.float(e.pos, '-' + real, dmg > game.player.atk * 2.2 ? 'crit' : '');
  vfx.burst(e.pos.clone().setY(e.pos.y + 1.2), { color, count: 8, speed: 3, size: 0.28, life: 0.35 });
  if (e.boss && !e.dead) game.hud.bossBar(e.name, e.hp / e.maxHp);
};

game.onEnemyKilled = (e) => {
  game.stats.kills[e.typeKey] = (game.stats.kills[e.typeKey] || 0) + 1;
  game.stats.totalKills++;
  if (e.boss) {
    game.stats.bossesKilled++;
    journal(game, `Hạ boss ${e.name} tại ${world.islands.get(world.currentKey)?.def.name || '?'}`);
  }
  bumpDaily(game, 'kill');
  bump(game.quests, 'kill', e.typeKey, 1, msg => game.hud.toast(msg, 'gold'));
  bump(game.quests, 'boss', e.typeKey, 1, msg => game.hud.toast(msg, 'gold'));
  game.hud.refreshTracker();
  checkAchievements(game);
  if (e.typeKey === 'thien_tuong') {
    game.hud.victoryScreen(() => document.querySelector('#victory-screen')?.remove());
  }
};

game.availableQuestsFor = (npcId) => {
  for (const q of Object.values(QUESTS)) {
    if (q.giver !== npcId) continue;
    if (game.quests.active.includes(q.id) || game.quests.done.includes(q.id)) continue;
    const prev = Object.values(QUESTS).find(pq => pq.next === q.id);
    if (prev && !game.quests.done.includes(prev.id)) continue;
    return q;
  }
  return null;
};

game.isQuestComplete = (q) => isComplete(game.quests, q);

game.npcName = (id) => {
  for (const isl of ISLANDS) {
    const n = isl.npcs.find(x => x.id === id);
    if (n) return n.name;
  }
  return id;
};

const SHOPS = {
  mo_tieu_thu: ['hoi_nguyen_dan', 'huy_linh_dan', 'bu_doi', 'them_y', 'pho_canh_dan'],
  luyen_dan_su: ['hoi_nguyen_dan', 'huy_linh_dan', 'hoa_hanh_dan', 'bang_hanh_dan', 'pho_canh_dan', 'kim_dan_dan'],
  kiem_nu: ['thanh_kiem', 'hap_ky_y', 'hoi_nguyen_dan', 'huy_linh_dan', 'kim_dan_dan'],
  yen_vi: ['hoi_nguyen_dan', 'huy_linh_dan', 'hoa_hanh_dan', 'kim_dan_dan', 'nguyen_anh_dan'],
  hiep_thuong_bang: ['bang_hanh_dan', 'hanc_quang_kiem', 'nguyen_anh_dan', 'hoa_than_dan', 'hoi_nguyen_dan'],
  xa_my: ['huy_linh_dan', 'ma_hanh_dan', 'long_cang_thuong', 'tuyet_vu_phan', 'luyen_hu_dan'],
  ma_nu: ['ma_hanh_dan', 'hoa_than_dan', 'hop_the_dan', 'dai_thua_dan', 'hoi_nguyen_dan'],
  tien_tong: ['thien_cung_kiem', 'thien_cang_giap', 'hop_the_dan', 'do_kiep_dan', 'tien_qua']
};
game.shopStock = (npcId) => SHOPS[npcId] || ['hoi_nguyen_dan'];

game.buyItem = (id) => {
  const it = ITEMS[id];
  if (!it) return;
  if (game.player.gold < it.price) { game.hud.toast('Không đủ linh thạch!'); return; }
  game.player.gold -= it.price;
  game.addItem(id, 1);
  sfx('coin');
  game.hud.updateBars(game.player);
};

game.itemAction = (act, id) => {
  const p = game.player, it = ITEMS[id];
  if (!it || !(p.inventory[id] > 0)) return;
  if (act === 'use') {
    if (it.use?.summonPet) {
      if (game.pet?.ok) { game.hud.toast('Linh hồ đã theo bạn rồi.'); return; }
      p.inventory[id]--;
      game.pet = new Pet(game);
      journal(game, 'Triệu hồi linh hồ (cáo)');
      game.hud.updateBars(p);
      return;
    }
    if (!it.use) { game.hud.toast('Vật phẩm này không dùng trực tiếp được.'); return; }
    p.usePill(id);
    p.inventory[id]--;
    game.hud.toast(`Đã dùng ${it.name}`);
    vfx.burst(p.pos.clone().setY(p.pos.y + 1.2), { color: 0x8fe0a0, count: 16, speed: 3, size: 0.3, life: 0.6 });
  } else if (act === 'equip') {
    p.equipment[it.type] = id;
    p.refreshStats();
    game.hud.toast(`Đã trang bị ${it.name}`, 'gold');
    sfx('coin');
  } else if (act === 'sell') {
    if (!game.hud.shopNpc) return;
    if (p.equipment.weapon === id || p.equipment.armor === id) { game.hud.toast('Đang mặc trên người, không bán được!'); return; }
    const price = Math.floor((it.price || 0) * 0.4);
    p.gold += price;
    game.stats.goldEarned += price;
    p.inventory[id]--;
    sfx('coin');
    game.hud.toast(`Bán ${it.name} +${price} linh thạch`);
  }
  game.hud.updateBars(p);
};

game.dialogueAction = (npc, opt) => {
  if (opt.act === 'close') { game.hud.closeDialogue(); return; }
  if (opt.act === 'secret_realm') {
    game.hud.closeDialogue();
    const idx = ISLANDS.findIndex(x => x.key === world.currentKey);
    secretRealm.enter(game, world.currentKey, Math.max(0, idx));
    return;
  }
  if (opt.act === 'shop') { game.hud.closeDialogue(); game.hud.openShop(npc); return; }
  if (opt.act === 'accept') {
    game.quests.active.push(opt.quest);
    game.quests.progress[opt.quest] = QUESTS[opt.quest].objectives.map(() => 0);
    sfx('quest');
    game.hud.toast(`Nhận nhiệm vụ: ${QUESTS[opt.quest].name}`, 'gold');
    game.hud.closeDialogue();
    game.hud.refreshTracker();
    return;
  }
  if (opt.act === 'turnin') {
    const q = QUESTS[opt.quest];
    game.quests.active = game.quests.active.filter(x => x !== opt.quest);
    game.quests.done.push(opt.quest);
    game.player.gainXp(q.rewardXp);
    game.player.gold += q.rewardGold;
    game.stats.questsDone++;
    game.stats.goldEarned += q.rewardGold;
    bumpDaily(game, 'quest');
    journal(game, `Hoàn thành nhiệm vụ "${q.name}"`);
    for (const [id, n] of Object.entries(q.rewardItems || {})) game.addItem(id, n);
    sfx('coin');
    game.hud.toast(`Hoàn thành "${q.name}": +${q.rewardXp} linh nghiệm, +${q.rewardGold} linh thạch`, 'gold');
    game.hud.closeDialogue();
    game.hud.refreshTracker();
    checkAchievements(game);
    const nextQ = game.availableQuestsFor(npc.def.id);
    if (nextQ) game.hud.openDialogue(npc, npc.dialogue(game));
  }
};

game.saveNow = () => {
  if (game.player) saveGame({
    ...game.player.serialize(),
    stats: game.stats, daily: game.daily, checkin: game.checkin,
    petState: game.pet?.ok ? game.pet.serialize() : null,
    pins: game.pins || []
  });
};

game.teleportIsland = (key) => {
  const dest = world.islands.get(key);
  if (!dest || !game.player) return;
  sfx('portal');
  const px = dest.def.center.x, pz = dest.def.center.z + 18;
  game.player.pos.set(px, world.heightAt(px, pz) + 1.5, pz);
  switchTo(key);
  game.camSnap = true;
  game.hud?.toast(`Dịch chuyển tới ${dest.def.icon} ${dest.def.name}`, 'gold');
};

game.onPlayerDeath = () => {
  game.hud.deathScreen(true, () => {
    const p = game.player;
    p.dead = false;
    p.hp = p.maxHp * 0.5;
    p.mp = p.maxMp * 0.5;
    p.moveTarget = null; p.attackTarget = null; p.pendingAttack = false;
    const isl = world.islands.get(p.islandKey);
    p.pos.set(isl.def.center.x, 0, isl.def.center.z + 20);
    p.pos.y = world.heightAt(p.pos.x, p.pos.z) + 1;
    p.vel.set(0, 0, 0);
    p.view.play('idle', 0.2);
    game.hud.deathScreen(false);
    game.hud.toast('Hồi sinh tại đàn tế trên đảo', 'gold');
  }, () => {
    game.hud.deathScreen(false);
    game.backToMenu();
  });
};

game.backToMenu = () => {
  game.saveNow();
  game.hud.deathScreen(false);
  game.hud.closeDialogue();
  game.hud.destroy();
  game.hud = null;
  for (const n of game.npcs) game.scene.remove(n.view.group);
  for (const e of game.enemies) game.scene.remove(e.view.group);
  game.npcs = [];
  game.enemies = [];
  game.createdIslands.clear();
  if (game.player) {
    game.scene.remove(game.player.view.group);
    game.scene.remove(game.player.swordMount);
    game.player = null;
  }
  vfx.clear();
  world.currentKey = null;
  world.setVisibility(null);
  if (game.pet) { game.pet.remove(); game.pet = null; }
  game.state = 'menu';
  stage.active = true;
  stage.group.visible = true;
  stage.setMode('menu');
  stage.setLook(stage.defaultLook());
  menu.show();
};

// ---------- đảo & cổng ----------
function spawnIsland(key) {
  if (game.createdIslands.has(key)) return;
  game.createdIslands.add(key);
  const def = ISLANDS.find(d => d.key === key);
  const isl = world.islands.get(key);
  for (const nd of def.npcs) {
    game.npcs.push(new NPC(game, { ...nd, islandKey: key }, isl.def.center));
  }
  for (const zone of def.enemies) {
    for (let i = 0; i < zone.count; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * zone.r;
      const wx = zone.x + Math.cos(a) * r + isl.def.center.x;
      const wz = zone.z + Math.sin(a) * r + isl.def.center.z;
      const en = new Enemy(game, zone.type, wx, wz, zone.boss);
      en.islandKey = key;
      en.pos.y = world.heightAt(wx, wz);
      game.enemies.push(en);
    }
  }
}

function switchTo(key) {
  world.currentKey = key;
  world.setVisibility(key);
  world.applyEnv(key);
  weather.setIsland(key);
  spawnIsland(key);
  if (game.player) game.player.islandKey = key;
  if (!game.stats.islands.includes(key)) {
    game.stats.islands.push(key);
    journal(game, `Khám phá đảo mới: ${world.islands.get(key)?.def.name || key}`);
    checkAchievements(game);
  }
}

world.onPortal = (portal) => {
  if (game.state !== 'playing' || !game.player) return;
  const p = game.player;
  if (p.state.realm < portal.req && !game.testUnlock) {
    game.hud.toast(`Cổng chặn đường: cần đạt cảnh giới ${REALM_NAMES[portal.req]}`);
    const dir = new THREE.Vector3(p.pos.x - portal.pos.x, 0, p.pos.z - portal.pos.z).normalize();
    p.pos.addScaledVector(dir, 2.5);
    return;
  }
  game.state = 'transitioning';
  sfx('portal');
  game.hud.fade.classList.add('on');
  const fromKey = world.currentKey;
  setTimeout(() => {
    const dest = world.islands.get(portal.to);
    const back = world.portals.find(pp => pp.islandKey === portal.to && pp.to === fromKey);
    let px, pz;
    if (back) {
      const dirIn = new THREE.Vector3(dest.def.center.x - back.pos.x, 0, dest.def.center.z - back.pos.z).normalize();
      px = back.pos.x + dirIn.x * 7;
      pz = back.pos.z + dirIn.z * 7;
    } else { px = dest.def.center.x; pz = dest.def.center.z; }
    p.pos.set(px, world.heightAt(px, pz) + 1, pz);
    switchTo(portal.to);
    game.cameraYaw += Math.PI;
    game.camSnap = true;
    game.state = 'playing';
    game.hud.toast(dest.def.icon + ' ' + dest.def.name, 'gold');
    setTimeout(() => game.hud.fade.classList.remove('on'), 150);
  }, 550);
};

// ---------- camera thứ ba ----------
function updateCamera(dt) {
  const p = game.player;
  game.cameraYaw -= input.mouseDX * 0.0026;
  game.camPitch = Math.max(-0.15, Math.min(1.25, game.camPitch + input.mouseDY * 0.0022));
  game.camDist = Math.max(3.5, Math.min(14, game.camDist + input.wheel * 0.004));
  const target = p.pos.clone();
  target.y += 1.6;
  const cp = Math.cos(game.camPitch), sp = Math.sin(game.camPitch);
  const camPos = target.clone().add(
    new THREE.Vector3(Math.sin(game.cameraYaw) * cp, sp, Math.cos(game.cameraYaw) * cp).multiplyScalar(game.camDist)
  );
  const gh = world.heightAt(camPos.x, camPos.z);
  if (gh > -Infinity && camPos.y < gh + 0.6) camPos.y = gh + 0.6;
  if (game.camSnap) {
    engine.camera.position.copy(camPos);
    game.camSnap = false;
  } else {
    engine.camera.position.lerp(camPos, Math.min(1, dt * 14));
  }
  engine.camera.lookAt(target);
}

// ---------- HUD mỗi frame ----------
function updateHud(dt) {
  const p = game.player;
  game.hud.updateBars(p);
  game.hud.updateMinimap(game, dt);
  game.hud.updateWaypoint(game, dt);
  game.trackerT -= dt;
  if (game.trackerT <= 0) { game.trackerT = 0.6; game.hud.refreshTracker(); }
  game.shadowT -= dt;
  if (game.shadowT <= 0) { game.shadowT = 0.3; engine.setShadowFocus(p.pos); }
  // gợi ý tương tác
  let label = null;
  let bn = null, bd = 5 * 5;
  for (const n of game.npcs) {
    if (n.islandKey !== world.currentKey) continue;
    const d = n.dist2To(p.pos);
    if (d < bd) { bd = d; bn = n; }
  }
  if (bn) label = `<b>E</b> — ${bn.role === 'shop' ? 'Giao dịch với' : 'Trò chuyện với'} ${bn.name}`;
  else {
    const it = world.interactablesNear(p.pos, 4.5);
    if (it) label = `<b>E</b> — ${it.kind === 'chest' ? 'Mở ' : it.kind === 'herb' ? 'Hái ' : 'Đào '}${it.label}`;
  }
  game.hud.prompt(label);
  // khóa input khi đang mở giao diện
  const dlgOpen = !document.querySelector('#dialogue-box')?.classList.contains('hidden');
  input.enabled = game.hud.openPanelName === null && !dlgOpen;
}

// ---------- vòng lặp chính ----------
let time = 0;
engine.onTick(dt => {
  time += dt;
  if (game.state === 'menu' || game.state === 'creation') {
    stage.update(dt, time);
    input.endFrame();
    return;
  }
  if (game.state !== 'playing') { vfx.update(dt); input.endFrame(); return; }
  const p = game.player;
  world.update(dt, p.pos);
  const curDef = world.currentIsland()?.def;
  weather.update(dt, p.pos, curDef?.sky?.fogD || 0.0026);
  nature.update(dt, world.currentKey);
  tribulation.update(dt, game);
  secretRealm.update(dt, game);
  if (input.pressed('help')) game.tutorial?.show(true);
  p.update(dt);
  net.tick(dt);
  if (game.pet) game.pet.update(dt);
  for (const n of game.npcs) if (n.islandKey === world.currentKey) n.update(dt, p.pos);
  for (const e of game.enemies) if (e.islandKey === world.currentKey) e.update(dt, p);
  vfx.update(dt);
  updateCamera(dt);
  if (clickRing.visible) {
    clickRing.material.opacity -= dt * 1.4;
    clickRing.scale.multiplyScalar(1 + dt * 1.2);
    if (clickRing.material.opacity <= 0) clickRing.visible = false;
  }
  updateHud(dt);
  game.autosaveT -= dt;
  if (game.autosaveT <= 0) {
    game.autosaveT = 20;
    if (p.state.realm > game.stats.realmMax) game.stats.realmMax = p.state.realm;
    const granted = autoAcceptQuests(game.quests, p.state.realm, game.testUnlock);
    if (granted) game.hud.toast(`Tự nhận ${granted} nhiệm vụ — bấm J xem`, 'gold');
    game.saveNow();
    checkAchievements(game);
  }
  input.endFrame();
});

// ---------- ESC / khóa chuột ----------
input.onEscape = () => {
  if (game.state !== 'playing' || !game.hud) return;
  const dlg = document.querySelector('#dialogue-box');
  if (dlg && !dlg.classList.contains('hidden')) { game.hud.closeDialogue(); return; }
  game.hud.togglePanel('settings');
};

// ---------- click-to-move: chuột trái đi / đánh, giữ chuột phải xoay camera ----------
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const clickRing = new THREE.Mesh(
  new THREE.RingGeometry(0.45, 0.72, 26),
  new THREE.MeshBasicMaterial({ color: 0xffd873, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
);
clickRing.rotation.x = -Math.PI / 2;
clickRing.visible = false;
engine.scene.add(clickRing);

function showClickRing(pt) {
  clickRing.position.set(pt.x, pt.y + 0.06, pt.z);
  clickRing.scale.setScalar(1);
  clickRing.material.opacity = 0.85;
  clickRing.visible = true;
}

input.onLeftDown = (e) => {
  const p = game.player;
  if (game.state !== 'playing' || !p || p.dead) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, engine.camera);  // trúng địch → đi tới và đánh; đang bay thì chỉ bay tới chỗ đó
  const foes = game.enemies.filter(en => en.islandKey === world.currentKey && en.hp > 0);
  const hitFoe = foes.length ? raycaster.intersectObjects(foes.map(en => en.view.group), true)[0] : null;
  if (hitFoe) {
    if (p.flying) { p.setMoveTarget(hitFoe.point.x, hitFoe.point.z); showClickRing(hitFoe.point); return; }
    const foe = foes.find(en => { let q = hitFoe.object; while (q) { if (q === en.view.group) return true; q = q.parent; } return false; });
    if (foe) { p.setAttackTarget(foe); input.attackEdge = true; return; }
  }
  const hits = raycaster.intersectObject(world.currentIsland().group, true);
  if (hits.length) {
    const pt = hits[0].point;
    const dx = pt.x - p.pos.x, dz = pt.z - p.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    const dist = Math.max(d, 1.5); // click sát chân vẫn bước hẳn một bước, không có vùng chết
    const tx = p.pos.x + dx / d * dist, tz = p.pos.z + dz / d * dist;
    p.setMoveTarget(tx, tz);
    showClickRing(new THREE.Vector3(tx, pt.y, tz));
  }
};

// ---------- các màn hình ----------
async function startGame(look, name, saved) {
  const chosenLook = saved?.look || look;
  const modelKey = chosenLook?.gender === 'female' ? 'nu' : 'nam';
  menu.hide();
  loginFlow.hide();
  creation.hide();
  // vào world ngay; model nam/nu ~80MB tải ngầm rồi đổi — không chặn trên mobile
  // shortcut: mobile bỏ tải model 80MB dùng model nhẹ; đổi khi có bản model nén
  if (!game.glbs[modelKey] && !matchMedia('(pointer: coarse)').matches) {
    assets.load(modelKey).then(g => {
      game.glbs[modelKey] = g;
      if (g && game.player) game.player.setHumanModel(g, chosenLook?.gender === 'female');
    });
  }
  stage.active = false;
  stage.group.visible = false;
  game.quests = saved?.quests || newQuestState();
  game.stats = saved?.stats || newStats();
  game.daily = saved?.daily || { date: localDate(), counts: {}, claimed: {} };
  game.checkin = saved?.checkin || { streak: 0, lastDate: null };
  game.pins = saved?.pins || [];
  if (game.daily.date !== localDate()) { game.daily = { date: localDate(), counts: {}, claimed: {} }; }
  game.player = new Player(game, saved?.look || look, saved);
  autoAcceptQuests(game.quests, game.player.state.realm, game.testUnlock); // cấp sẵn nhiệm vụ ngay khi vào game
  net.init(game); // nối thế giới chia sẻ (chế độ thử nghiệm qua port share)
  game.player.name = saved?.name || name;
  if (saved?.petState) game.pet = new Pet(game, saved.petState);
  if (!saved) {
    const isl = world.islands.get('tantu');
    const px = isl.def.center.x, pz = isl.def.center.z - 20; // trước cổng, nhìn qua hồ thấy chùa (đồi z0 chắn sau lưng)
    game.player.pos.set(px, world.heightAt(px, pz) + 1.5, pz);
    game.player.islandKey = 'tantu';
  } else {
    game.player.islandKey = saved.island || 'tantu';
    // save cũ có thể mang toạ độ của thế giới trước đây — chỉ nhận pos nằm trong đảo hiện tại
    const isl = world.islands.get(game.player.islandKey);
    const c = isl.def.center;
    const sp = saved.pos;
    if (sp && Math.hypot(sp[0] - c.x, sp[2] - c.z) <= isl.def.radius * 1.05) {
      game.player.pos.set(sp[0], sp[1], sp[2]);
    } else {
      game.player.pos.set(c.x, 0, c.z + 38);
      game.player.pos.y = world.heightAt(c.x, c.z + 38) + 1.5;
    }
  }
  game.hud = new HUD();
  game.hud.build(game);
  game.tutorial = new TutorialOverlay();
  game.tutorial.show(false);
  switchTo(game.player.islandKey);
  game.cameraYaw = 0; // nhìn về phía làng/pagoda
  game.camPitch = 0.35;
  game.camSnap = true;
  game.state = 'playing';
  window.__dbg = { game, world, cam: engine.camera, input, ray: raycaster, net }; // debug/smoke test: teleport + soi scene
  game.autosaveT = 20;
  game.hud.toast(`Chào mừng, ${game.player.name}!`, 'gold');
  game.hud.centerHint('Chuột trái: đi tới điểm click / đánh địch · Giữ chuột phải kéo: xoay camera · WASD vẫn dùng được · E tương tác');
  setTimeout(() => game.hud?.centerHint(null), 5000);
}

const stage = new PreviewStage();
const creation = new CreationScreen(stage, (look, name) => {
  startGame(look, name, null);
});
const loginFlow = new LoginFlow(() => {
  // đăng nhập xong → tạo nhân vật
  game.state = 'creation';
  creation.show();
});
// ---------- loading: menu hiện ngay, dựng đảo nền dần ----------
let worldReady = false;
let pendingPlay = null;
const bootStatus = document.createElement('div');
bootStatus.id = 'boot-status';
bootStatus.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:60;color:#f4d477;font:14px serif;background:rgba(13,18,20,.88);padding:8px 16px;border:1px solid #8fc7c4;border-radius:8px;white-space:nowrap;';
bootStatus.textContent = 'Đang chuẩn bị thế giới…';
document.body.appendChild(bootStatus);
const playWhenReady = fn => () => {
  if (worldReady) return fn();
  pendingPlay = fn;
  bootStatus.textContent = 'Đang dựng thế giới… bạn sẽ vào sau khi xong';
};
const menu = new MenuScreen(
  playWhenReady(() => {
    menu.hide();
    loginFlow.show();
  }),
  playWhenReady(async () => {
    const s = await loadGameAsync() || loadGame();
    if (s) startGame(null, null, s);
  })
);
menu.show();

// dựng đảo nền từng đảo; xong thì mở khóa nút chơi, sau đó mới ghép nhà GLB
(async () => {
  await world.buildAll(engine.scene, (d, n) => { bootStatus.textContent = `Đang dựng thế giới… ${d}/${n} đảo`; });
  // thác nước + đàn chim GLB + bươm bướm (nạp model Parrot/Flamingo/Stork CC0)
  nature.init(world);
  worldReady = true;
  bootStatus.style.display = 'none';
  if (pendingPlay) pendingPlay();
  // nhà cửa mọi đảo -> model GLB nhiều tầng (KayKit CC0); lỗi model vẫn có hộp fallback
  modelsReady.then(() => buildCityGlb(world, game.glbs).catch(err => console.warn('city glb:', err?.message || err)));
})();

// dev: ?auto — vào thẳng thế giới từ save hiện có (kiểm thử headless)
if (new URLSearchParams(location.search).has('auto')) {
  playWhenReady(async () => {
    const s = await loadGameAsync() || loadGame();
    if (s) { menu.hide(); startGame(null, null, s); }
  })();
}

engine.start();

