import { CONFIG } from '../../src/config.js';
import { dawnCaught, dawnStates, iceSpeed } from '../../src/core/game.js';

/* Chapter 9. A wall that halts or changes speed can be read by a player: set off only when the walk ahead stays clear of it.
 * Used by both bots (never by the game, the solver or a rule). Other screens: always true. */
export const readsWall = (s) => !!s.dawn && s.dawn.some((w) => w.kill && (w.halt != null || w.moves.length > 0));

export function pathClear(level, index, clock) {
  const s = level.screens[index];
  if (!readsWall(s)) return true;
  const end = level.screens[index + 1]?.spawnX ?? s.exitX;
  for (let x = s.spawnX, t = clock; x < end && t < clock + 20; t += CONFIG.DT) {
    x += CONFIG.WALK_SPEED * iceSpeed(s, x) * CONFIG.DT;
    if (dawnCaught(dawnStates(s, t + CONFIG.DT, x), s.blocks, x)) return false;
  }
  return true;
}
