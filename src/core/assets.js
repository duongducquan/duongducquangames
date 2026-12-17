import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Bảng định nghĩa model GLB theo mức ưu tiên P0-P3, chia thư mục theo loại
// (buildings/ nature/ people/ animals/ props/ islands/). File mới = thêm 1 dòng vào đây.
export const MODEL_MANIFEST = {
  // P0: Nhân vật chính & thú đồng hành/kiếm bay
  hero_male: { priority: 'P0', dir: 'people', fallback: 'nam', role: 'player_male' },
  nam: { priority: 'P0', dir: 'people', fallback: 'Soldier', role: 'player_male' },
  nu: { priority: 'P0', dir: 'people', fallback: 'nam', role: 'player_female' },
  hero_female: { priority: 'P0', dir: 'people', fallback: 'nu', role: 'player_female' },
  pet_fox: { priority: 'P0', dir: 'animals', fallback: 'Fox', role: 'pet' },
  flying_sword: { priority: 'P0', dir: 'props', fallback: null, role: 'mount' },
  // P1: Quái & Boss
  beast_wolf: { priority: 'P1', dir: 'animals', fallback: 'Fox', role: 'monster' },
  boss_dragon: { priority: 'P1', dir: 'animals', fallback: null, role: 'boss' },
  boss_qilin: { priority: 'P1', dir: 'animals', fallback: null, role: 'boss' },
  boss_demon_lord: { priority: 'P1', dir: 'animals', fallback: null, role: 'boss' },
  boss_heaven_general: { priority: 'P1', dir: 'people', fallback: null, role: 'boss' },
  // P2: NPC
  npc_elder: { priority: 'P2', dir: 'people', fallback: 'Soldier', role: 'npc' },
  npc_merchant: { priority: 'P2', dir: 'people', fallback: 'CesiumMan', role: 'npc' },
  // model người/thú thô dùng trực tiếp bởi NPC/quái/chim
  Soldier: { priority: 'P2', dir: 'people', fallback: null, role: 'npc' },
  CesiumMan: { priority: 'P2', dir: 'people', fallback: null, role: 'npc' },
  Fox: { priority: 'P2', dir: 'animals', fallback: null, role: 'pet' },
  Flamingo: { priority: 'P2', dir: 'animals', fallback: null, role: 'animal' },
  Parrot: { priority: 'P2', dir: 'animals', fallback: null, role: 'animal' },
  Stork: { priority: 'P2', dir: 'animals', fallback: null, role: 'animal' },
  // P2: Nhà cửa (KayKit Medieval CC0)
  home_a: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  home_b: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  tavern: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  market: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  tower_a: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  well: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  grain: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  bridge_a: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  bridge_b: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  fence_wood: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  fence_wood_gate: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  fence_stone: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  stage_a: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  scaffolding: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  ruined: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  wall_straight: { priority: 'P2', dir: 'buildings', fallback: null, role: 'building' },
  // P2: Đồ vật phố (KayKit CC0)
  sack: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  barrel: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  crate_A_big: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  crate_A_small: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  pallet: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  resource_lumber: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  resource_stone: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  wheelbarrow: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  tent: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  weaponrack: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  ladder: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  flag_blue: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  flag_red: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  bucket_water: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  bucket_empty: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  bucket_arrows: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  crate_b_big: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  crate_b_small: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  crate_long: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  crate_open: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  target: { priority: 'P2', dir: 'props', fallback: null, role: 'prop' },
  // P2: Thiên nhiên (KayKit CC0)
  rock_single_A: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  rock_single_B: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  rock_single_C: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  tree_single_A: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  tree_single_B: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  trees_A_medium: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  trees_B_medium: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  waterlily_A: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  waterplant_A: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  trees_A_large: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  trees_B_large: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  tree_cut_a: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  tree_cut_b: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  rock_d: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  rock_e: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  waterlily_b: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  waterplant_b: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  waterplant_c: { priority: 'P2', dir: 'nature', fallback: null, role: 'nature' },
  // P2: Đảo bay & mây (KayKit CC0)
  hill_single_A: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  hill_single_B: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  hill_single_C: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  hills_A_trees: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  hills_B_trees: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  hills_C_trees: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  mountain_A_grass_trees: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  mountain_B_grass_trees: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  mountain_C_grass_trees: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  cloud_big: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' },
  cloud_small: { priority: 'P2', dir: 'islands', fallback: null, role: 'island' }
};

// Tên không có trong manifest -> thư mục gốc (tùy chọn như sun/moon)
const dirOf = name => MODEL_MANIFEST[name]?.dir ? `models/${MODEL_MANIFEST[name].dir}/` : 'models/';

class AssetManager {
  constructor() {
    this.cache = new Map();
    this.loader = new GLTFLoader();
  }

  load(name, onProgress = null) {
    if (this.cache.has(name)) return this.cache.get(name);
    const p = new Promise(resolve => {
      this.loader.load(
        `${dirOf(name)}${name}.glb`,
        gltf => { onProgress?.({ loaded: 1, total: 1, ratio: 1 }); resolve(gltf); },
        event => onProgress?.({ loaded: event.loaded, total: event.total, ratio: event.total ? event.loaded / event.total : null }),
        err => {
          console.warn(`Không tải được model ${name}:`, err?.message || err);
          resolve(null);
        }
      );
    });
    this.cache.set(name, p);
    return p;
  }

  async loadReady(names) {
    const out = {};
    await Promise.all(names.map(async n => { out[n] = await this.load(n); }));
    return out;
  }

  // Nạp model theo manifest kèm fallback an toàn
  resolveWithFallback(glbs, manifestKey) {
    if (!glbs) return null;
    if (glbs[manifestKey]) return glbs[manifestKey];
    const fb = MODEL_MANIFEST[manifestKey]?.fallback;
    return fb ? (glbs[fb] || null) : null;
  }
}

export const assets = new AssetManager();
