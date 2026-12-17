const KEY = 'tgtt_save_v1';
const DB_NAME = 'TheGioiTuTienDB';
const DB_VERSION = 1;
export const SAVE_VERSION = 2;
const STORES = ['localSave', 'accountSave', 'characterSave', 'settingsSave', 'worldProgressSave'];

let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        for (const s of STORES) {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s);
        }
      };
      req.onsuccess = (e) => { _db = e.target.result; resolve(_db); };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function migratePayload(rec) {
  if (!rec || typeof rec !== 'object') return null;
  if (!rec.version) return { version: SAVE_VERSION, updatedAt: Date.now(), data: rec };
  if (rec.version < SAVE_VERSION) rec.version = SAVE_VERSION;
  return rec;
}

export function sanitizeSaveData(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const s = { ...raw };
  s.version = SAVE_VERSION;
  if (!s.state || typeof s.state !== 'object') s.state = { realm: 0, lv: 0, xp: 0 };
  if (typeof s.state.realm !== 'number' || s.state.realm < 0) s.state.realm = 0;
  if (typeof s.state.lv !== 'number' || s.state.lv < 0) s.state.lv = 0;
  if (typeof s.state.xp !== 'number' || s.state.xp < 0) s.state.xp = 0;
  if (typeof s.gold !== 'number' || Number.isNaN(s.gold)) s.gold = 0;
  if (!s.inventory || typeof s.inventory !== 'object') s.inventory = {};
  if (!s.equipment || typeof s.equipment !== 'object') s.equipment = { weapon: 'thiet_kiem', armor: 'bu_doi', treasure: null };
  if (!Array.isArray(s.pos) || s.pos.length !== 3) s.pos = [0, 5, 40];
  if (!s.island) s.island = 'tantu';
  return s;
}

export const SaveService = {
  async set(store, key, data) {
    const payload = { version: SAVE_VERSION, updatedAt: Date.now(), data };
    const db = await openDB();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).put(payload, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    }
    try { localStorage.setItem(`tgtt_${store}_${key}`, JSON.stringify(payload)); } catch { /* ignore */ }
    return true;
  },

  async get(store, key) {
    const db = await openDB();
    if (db) {
      const res = await new Promise((resolve) => {
        try {
          const tx = db.transaction(store, 'readonly');
          const req = tx.objectStore(store).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch { resolve(null); }
      });
      if (res) return migratePayload(res);
    }
    try {
      const raw = localStorage.getItem(`tgtt_${store}_${key}`);
      if (raw) return migratePayload(JSON.parse(raw));
    } catch { /* ignore */ }
    return null;
  },

  async remove(store, key) {
    const db = await openDB();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).delete(key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    }
    try { localStorage.removeItem(`tgtt_${store}_${key}`); } catch { /* ignore */ }
  }
};

export function saveGame(state, slotKey = 'active') {
  const versioned = sanitizeSaveData({ version: SAVE_VERSION, ...state });
  let localOk = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(versioned));
    localOk = true;
  } catch (e) {
    console.warn('Lưu localStorage thất bại:', e?.message || e);
  }

  // Phân tách lưu trữ vào IndexedDB theo chuẩn mới
  const worldProgress = {
    island: state.island,
    pos: state.pos,
    quests: state.quests,
    stats: state.stats,
    pins: state.pins || []
  };
  const charData = {
    name: state.name,
    look: state.look,
    state: state.state,
    hp: state.hp,
    mp: state.mp,
    gold: state.gold,
    inventory: state.inventory,
    equipment: state.equipment,
    petState: state.petState || null,
    daily: state.daily,
    checkin: state.checkin
  };
  SaveService.set('characterSave', slotKey, charData);
  SaveService.set('worldProgressSave', slotKey, worldProgress);
  return true;
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return sanitizeSaveData(JSON.parse(raw));
  } catch (e) {
    console.warn('Dữ liệu save bị lỗi, bỏ qua bản hỏng:', e?.message || e);
    return null;
  }
}

export async function loadGameAsync(slotKey = 'active') {
  const charRec = await SaveService.get('characterSave', slotKey);
  const worldRec = await SaveService.get('worldProgressSave', slotKey);
  if (charRec?.data && worldRec?.data) {
    return sanitizeSaveData({ version: SAVE_VERSION, ...charRec.data, ...worldRec.data });
  }
  return loadGame();
}

export function clearSave(slotKey = 'active') {
  localStorage.removeItem(KEY);
  SaveService.remove('characterSave', slotKey);
  SaveService.remove('worldProgressSave', slotKey);
}

export function hasSave() { return !!localStorage.getItem(KEY); }
