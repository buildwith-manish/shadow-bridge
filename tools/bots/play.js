import { CONFIG } from '../../src/config.js';
import { createGame, drainEvents, step } from '../../src/core/game.js';

/* =====================================================================
 * PLAY RUNNER
 *
 * Plays a whole level with a bot, through the same step() as the game.
 * bot.act(g) -> input for the next tick. bot.onEvents(events, g) is optional.
 * Dying never ends the run: the bot is back at the checkpoint after about
 * half a second, like a player. A run ends on victory or when the bot is
 * stuck (too many deaths on one screen) or soft-locked (nothing happens).
 * ===================================================================== */

export function playBot(levelDef, bot, { maxSeconds = 900, deathCapPerScreen = 30, idleLimit = 60 } = {}) {
  const g = createGame(levelDef);
  const maxTicks = Math.round(maxSeconds / CONFIG.DT);
  const idleTicks = Math.round(idleLimit / CONFIG.DT);
  let lastProgress = 0;
  const out = {
    won: false, stuck: false, stuckScreen: null, softlock: false, timeout: false,
    deaths: 0, deathsByScreen: g.deathsByScreen, seconds: 0, ticks: 0, furthest: 0
  };
  while (g.tick < maxTicks) {
    step(g, bot.act(g));
    const evs = drainEvents(g);
    if (evs.length) {
      if (bot.onEvents) bot.onEvents(evs, g);
      for (const e of evs) if (e.type !== 'retry') lastProgress = g.tick;
    }
    out.furthest = Math.max(out.furthest, g.checkpoint);
    if (g.mode === 'VICTORY') { out.won = true; break; }
    if (g.deathsByScreen[g.checkpoint] >= deathCapPerScreen) { out.stuck = true; out.stuckScreen = g.checkpoint; break; }
    if (g.tick - lastProgress > idleTicks) { out.softlock = true; out.stuckScreen = g.checkpoint; break; }
  }
  if (!out.won && !out.stuck && !out.softlock) out.timeout = true;
  out.deaths = g.deaths;
  out.deathsByScreen = g.deathsByScreen.slice();
  out.seconds = g.time;
  out.ticks = g.tick;
  return out;
}
