import { createHuman } from './human.js';

/* =====================================================================
 * THE THREE CI BOTS
 *
 * strong / medium / weak are the human-like bot (tools/bots/human.js) with
 * its reaction delay fixed at 30 / 80 / 250 ms instead of 200-300 ms.
 * Everything else about the bot is the same: it sees the world that long
 * ago, decides about 10 times a second, has a slow shaky finger, judges
 * shadows by eye, does not know a trap until it has triggered it, and
 * remembers after dying. It plays through the same step() as the game.
 * Each seed gives it a different finger (steadiness, speed, patience).
 * ===================================================================== */

export const REACTS = [30, 80, 250];
export const BOT_NAMES = { 30: 'strong', 80: 'medium', 250: 'weak' };

/** Seed of run i of a level. Ranges of different levels and shards never overlap (seedBase steps are 100000). */
export const ciSeed = (level, seedBase, i) => seedBase + level * 1000 + i;

/** One bot for one run. reactMs is the fixed reaction delay in milliseconds. */
export function makeCiBot(reactMs, seed) {
  const s = reactMs / 1000;
  return createHuman(seed, { delayLo: s, delayHi: s });
}
