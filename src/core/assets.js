import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// AssetManager: tải + cache GLB từ public/models/. Thất bại → resolve null (fallback thủ tục).
class AssetManager {
  constructor() {
    this.cache = new Map();
    this.loader = new GLTFLoader();
  }

  load(name) {
    if (this.cache.has(name)) return this.cache.get(name);
    const p = new Promise(resolve => {
      this.loader.load(
        `models/${name}.glb`,
        gltf => resolve(gltf),
        undefined,
        err => { console.warn(`Không tải được model ${name}:`, err?.message || err); resolve(null); }
      );
    });
    this.cache.set(name, p);
    return p;
  }

  // Đợi nhiều model cùng lúc — trả { name: gltf|null }
  async loadReady(names) {
    const out = {};
    await Promise.all(names.map(async n => { out[n] = await this.load(n); }));
    return out;
  }
}

export const assets = new AssetManager();
