// Safe localStorage persistence for Pocket Arcade

const STORAGE_KEY = 'pocket_arcade_v1';

const DEFAULT_DATA = {
  theme: 'dark',
  sound: true,
  totalPlayed: 0,
  stats: {},
};

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_DATA,
      ...parsed,
      stats: parsed && typeof parsed.stats === 'object' ? parsed.stats : {},
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

function writeStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy-mode failures
  }
}

export const storage = {
  getTheme() {
    return readStore().theme === 'light' ? 'light' : 'dark';
  },
  setTheme(theme) {
    const data = readStore();
    data.theme = theme === 'light' ? 'light' : 'dark';
    writeStore(data);
  },
  getSound() {
    return readStore().sound !== false;
  },
  setSound(enabled) {
    const data = readStore();
    data.sound = Boolean(enabled);
    writeStore(data);
  },
  getTotalPlayed() {
    return readStore().totalPlayed || 0;
  },
  recordPlay(gameId) {
    const data = readStore();
    data.totalPlayed = (data.totalPlayed || 0) + 1;
    const entry = data.stats[gameId] || { plays: 0, best: null };
    entry.plays = (entry.plays || 0) + 1;
    data.stats[gameId] = entry;
    writeStore(data);
    return data.totalPlayed;
  },
  getBest(gameId) {
    const entry = readStore().stats[gameId];
    return entry ? entry.best : null;
  },
  /**
   * Update best score if improved.
   * mode: 'max' (higher is better) or 'min' (lower is better)
   * Returns true if a new record was set.
   */
  setBestIfBetter(gameId, value, mode = 'max') {
    if (value == null || Number.isNaN(value)) return false;
    const data = readStore();
    const entry = data.stats[gameId] || { plays: 0, best: null };
    const current = entry.best;
    const improved =
      current == null ||
      (mode === 'max' ? value > current : value < current);
    if (improved) {
      entry.best = value;
      data.stats[gameId] = entry;
      writeStore(data);
      return true;
    }
    return false;
  },
  getPlays(gameId) {
    const entry = readStore().stats[gameId];
    return entry ? entry.plays || 0 : 0;
  },
  resetAll() {
    const current = readStore();
    writeStore({
      ...DEFAULT_DATA,
      theme: current.theme,
      sound: current.sound,
    });
  },
};
