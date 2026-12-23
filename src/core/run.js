import { CONFIG } from '../config.js';
import { createGame, step } from './game.js';

/* Helpers that drive step() from a controller. Bots, tests and tools use these. */

/**
 * controller(game) -> input for the next tick.
 * Runs until VICTORY, or maxSeconds of game time. Returns the game.
 */
export function runGame(levelDef, controller, { maxSeconds = 120, stopAt = null } = {}) {
  const g = createGame(levelDef);
  const maxTicks = Math.round(maxSeconds / CONFIG.DT);
  while (g.tick < maxTicks && g.mode !== 'VICTORY') {
    step(g, controller(g));
    if (stopAt && stopAt(g)) break;
  }
  return g;
}

/** Advance n ticks with the same input each tick. */
export function stepFor(g, seconds, input) {
  const n = Math.round(seconds / CONFIG.DT);
  for (let i = 0; i < n; i++) step(g, typeof input === 'function' ? input(g) : input);
  return g;
}
