const KEY = 'tgtt_save_v1';

export function saveGame(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { console.warn('Lưu game thất bại', e); return false; }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function clearSave() { localStorage.removeItem(KEY); }

export function hasSave() { return !!localStorage.getItem(KEY); }
