import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Bảng định nghĩa model GLB theo mức ưu tiên P0-P3.
// Khi có file .glb trong public/models/, hệ thống tự ưu tiên nạp; nếu chưa có sẽ fallback sang model thủ tục riêng.
export const MODEL_MANIFEST = {
  // P0: Nhân vật chính & thú đồng hành/kiếm bay
  hero_male: { priority: 'P0', fallback: 'nam', role: 'player_male' },
  nam: { priority: 'P0', fallback: 'Soldier', role: 'player_male' },
  nu: { priority: 'P0', fallback: 'nam', role: 'player_female' },
  hero_female: { priority: 'P0', fallback: 'nu', role: 'player_female' },
  pet_fox: { priority: 'P0', fallback: 'Fox', role: 'pet' },
  flying_sword: { priority: 'P0', fallback: null, role: 'mount' },
  // P1: Quái & Boss
  beast_wolf: { priority: 'P1', fallback: 'Fox', role: 'monster' },
  boss_dragon: { priority: 'P1', fallback: null, role: 'boss' },
  boss_qilin: { priority: 'P1', fallback: null, role: 'boss' },
  boss_demon_lord: { priority: 'P1', fallback: null, role: 'boss' },
  boss_heaven_general: { priority: 'P1', fallback: null, role: 'boss' },
  // P2: NPC
  npc_elder: { priority: 'P2', fallback: 'Soldier', role: 'npc' },
  npc_merchant: { priority: 'P2', fallback: 'CesiumMan', role: 'npc' }
};

class AssetManager {
  constructor() {
    this.cache = new Map();
    this.loader = new GLTFLoader();
  }

  load(name, onProgress = null) {
    if (this.cache.has(name)) return this.cache.get(name);
    const p = new Promise(resolve => {
      this.loader.load(
        `models/${name}.glb`,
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
