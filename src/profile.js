/* Progress, coins, purchases and settings, kept on this device. No DOM, so it is unit tested.
 * Stars stay in the key the game has always used. Coins are never counted up separately: they are worked out from the
 * stars (so existing players get theirs at once, and replaying earns nothing unless it adds a star). */
import { ITEMS, defaultOf, itemOf } from './cosmetics.js';

export const STARS_KEY = 'shadowBridgeStarsV3';
export const META_KEY = 'shadowBridgeMetaV1';
export const PER_LEVEL = 10;
export const PER_STAR = 5;
export const PER_CHAPTER = 50;
export const FOR_GAME = 200;
export const CHAPTER_SIZE = 5;
export const DEFAULT_SETTINGS = { sound: true, music: true, vibration: true, reducedMotion: null, leftHanded: false }; // null = follow the device

const clamp = (v) => Math.max(0, Math.min(3, Math.floor(Number(v)) || 0));
const object = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

/** `levelIds`: every level the game loaded, in order. `mainCount`: how many of them count (dev levels do not). */
export function createProfile({ storage, levelIds, mainCount = levelIds.length, unlockAll = false }) {
  const read = (key) => { try { return object(JSON.parse(storage.getItem(key))); } catch (_) { return {}; } };
  const write = (key, value) => { try { storage.setItem(key, JSON.stringify(value)); } catch (_) {} };

  const saved = read(STARS_KEY);
  const stars = levelIds.map((id) => clamp(saved[id]));
  let meta;
  const loadMeta = () => {
    const m = read(META_KEY);
    meta = {
      last: Number.isInteger(m.last) ? m.last : null,
      owned: Array.isArray(m.owned) ? m.owned.filter((k) => typeof k === 'string') : [],
      equipped: { ...object(m.equipped) },
      settings: { ...DEFAULT_SETTINGS, ...object(m.settings) }
    };
  };
  loadMeta();
  const saveMeta = () => write(META_KEY, meta);
  const saveStars = () => {
    const out = read(STARS_KEY); // ids this build did not load (dev levels) are kept
    levelIds.forEach((id, i) => { out[id] = stars[i]; });
    write(STARS_KEY, out);
  };

  const cleared = (i) => stars[i] > 0;
  const chapterCount = Math.ceil(mainCount / CHAPTER_SIZE);
  const chapterIndexes = (c) => Array.from({ length: CHAPTER_SIZE }, (_, k) => c * CHAPTER_SIZE + k).filter((i) => i < mainCount);
  const chapterDone = (c) => chapterIndexes(c).every(cleared);
  const gameDone = () => stars.slice(0, mainCount).every((s) => s > 0);

  function earned() {
    let coins = 0;
    for (let i = 0; i < mainCount; i++) if (cleared(i)) coins += PER_LEVEL + PER_STAR * stars[i];
    for (let c = 0; c < chapterCount; c++) if (chapterDone(c)) coins += PER_CHAPTER;
    if (gameDone()) coins += FOR_GAME;
    return coins;
  }

  const keyOf = (item) => `${item.slot}:${item.id}`;
  const spent = () => ITEMS.reduce((sum, item) => sum + (item.price && meta.owned.includes(keyOf(item)) ? item.price : 0), 0);
  const coins = () => Math.max(0, earned() - spent());

  function owns(slot, id) {
    const item = itemOf(slot, id);
    if (!item) return false;
    if (item.free) return true;
    if (item.level) { const i = levelIds.indexOf(item.level); return i >= 0 && cleared(i); }
    return meta.owned.includes(keyOf(item));
  }

  function buy(slot, id) {
    const item = itemOf(slot, id);
    if (!item || !item.price || owns(slot, id) || coins() < item.price) return false;
    meta.owned.push(keyOf(item));
    saveMeta();
    return true;
  }

  /** The chosen item. Before the player chooses, the newest reward they earned is worn, as the game always did. */
  function equipped(slot) {
    const chosen = meta.equipped[slot];
    if (chosen && owns(slot, chosen)) return itemOf(slot, chosen);
    const rewards = ITEMS.filter((i) => i.slot === slot && i.level && owns(slot, i.id));
    return rewards.length ? rewards[rewards.length - 1] : defaultOf(slot);
  }

  function equip(slot, id) {
    if (!owns(slot, id)) return false;
    meta.equipped[slot] = id;
    saveMeta();
    return true;
  }

  /** Open: the first level, any cleared level, and the level after a cleared one. */
  const isUnlocked = (i) => unlockAll || i === 0 || cleared(i) || cleared(i - 1);

  /** The level Play goes to: the last one played if it is unfinished, else the first unfinished one. */
  function continueIndex() {
    const last = levelIds.indexOf(meta.last);
    if (last >= 0 && !cleared(last) && isUnlocked(last)) return last;
    for (let i = 0; i < mainCount; i++) if (!cleared(i) && isUnlocked(i)) return i;
    return last >= 0 ? last : 0;
  }

  return {
    stars,
    earned,
    coins,
    owns,
    buy,
    equip,
    equipped,
    isUnlocked,
    continueIndex,
    chapterCount,
    mainCount,
    chapterIndexes,
    chapterDone,
    gameDone,
    get settings() { return meta.settings; },
    hasProgress: () => meta.last !== null || stars.some((s) => s > 0),
    setSetting(name, value) { meta.settings[name] = value; saveMeta(); },
    setLast(i) { if (levelIds[i] !== undefined && meta.last !== levelIds[i]) { meta.last = levelIds[i]; saveMeta(); } },
    /** Saves a finished level. Returns the coins it added. A worse result never replaces a better one. */
    recordClear(i, result) {
      const before = earned();
      if (clamp(result) > stars[i]) { stars[i] = clamp(result); saveStars(); }
      return earned() - before;
    },
    /** Erases stars, coins and purchases. Settings are kept. */
    reset() {
      stars.fill(0);
      try { storage.removeItem(STARS_KEY); } catch (_) {}
      meta.last = null;
      meta.owned = [];
      meta.equipped = {};
      saveMeta();
    }
  };
}
