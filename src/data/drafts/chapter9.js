/* =====================================================================
 * Chapter 9, The Chase: drafts of levels 41-45. NOT imported by levels.js until the level passes (tracker, windows, solver).
 * `build(id, k)` builds a level from a knob set; DRAFT_LEVELS holds the chosen knobs of each level.
 *
 * Interpretations (simplest version, each open for correction):
 * - The wall of each screen starts `back` behind the checkpoint and runs on the respawn clock, so waiting costs ground.
 * - 41 "Sunrise": a slow wall on screens 1-3 (a plain bridge, a Faller ahead, a Ghost ahead), then a fast wall on a wide
 *   last gap for the sprint to the door.
 * - 42 "No Rest": on screen 1 a fast wall takes no one but takes the blocks' shadows (`kill: false`): a killing wall cannot
 *   overtake a block mid-crossing without also reaching a waiting walker too soon. Screens 2-3 put a slow killing wall behind a
 *   proven shy-stone screen (level 17) and moth screen (level 21). On screen 4 a walker who waits past `halt` stops the wall;
 *   one who leaves earlier is chased by its lunge.
 * ===================================================================== */
import { CONFIG } from '../../config.js';
import { block, faller, ghost, level, moth, screen, stone, withExit } from '../sections.js';

const ZONE = { x: 130, y: 26, w: 700, h: 130 };
const LONG = { gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] };
const SPRINT = { gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 }, blocks: [block(398, 262, 164, 24)] };
const withBlocks = (base, extra) => ({ ...base, blocks: [...base.blocks, ...extra] });

/** A wall from behind that starts `back` units behind the checkpoint of a gap beginning at x0. */
const wall = (x0, { back, speed, delay, moves, halt, kill }) => [{ from: x0 - CONFIG.SPAWN_MARGIN - back, speed, delay,
  ...(moves ? { moves } : {}), ...(halt != null ? { halt } : {}), ...(kill === false ? { kill } : {}) }];
const chased = (base, w, extra = {}) => ({ ...screen('bridge', { ...base, ...extra }), dawn: wall(base.gap[0], w) });

/* ---------- 41 Sunrise ---------- */
const l41 = (k) => [
  // 1. a slow wall over a plain bridge: the wall is the only new thing
  chased(LONG, k.slow, { hint: 'The sky brightens. Do not let the light behind you catch up.' }),
  // 2. a Faller ahead
  chased(withBlocks(LONG, [block(390, 140, 60, 26)]), k.slow, { traps: [faller(2, k.fallAt, 0.6, 214)] }),
  // 3. a Ghost ahead: the second block fades once passed the mark, a third one can take its place
  chased(withBlocks(LONG, [block(430, 140, 90, 26)]), k.slow, { traps: [ghost(1, { at: k.ghostAt, warn: 0.9 })] }),
  // 4. the sprint to the door
  withExit(chased(SPRINT, k.sprint), 825)
];

/* ---------- 42 No Rest ---------- */
const WIDE_ZONE = { x: 130, y: 26, w: 740, h: 110 };
const HERD = { gap: [240, 720], light: [215, 100], zone: WIDE_ZONE, blocks: [stone(330, 248, 220, 26, { max: 500 })] };
const MOTHY = { gap: [290, 670], light: [475, 140], zone: { x: 130, y: 26, w: 740, h: 170 }, blocks: [block(400, 215, 150, 24)] };
const l42 = (k) => [
  // 1. the wall erases the blocks' shadows from behind: change to the block ahead in time
  chased(LONG, k.eat, { hint: 'The light behind you wipes out shadows. Move on to the block ahead.' }),
  // 2. a shy stone under pressure
  chased(HERD, k.slow),
  // 3. a moth lands while you run
  chased(MOTHY, k.slow, { moths: [moth({ at: k.mothAt, dir: 'up', speed: k.mothSpeed })] }),
  // 4. the ledge is safe: wait, and the wall stops
  withExit(chased(LONG, k.rest, { hint: 'The ledge is safe. Sometimes waiting pays.' }), 825)
];

/* ---------- levels ---------- */
export const TITLES = { 41: 'Sunrise', 42: 'No Rest' };
const BUILDERS = { 41: l41, 42: l42 };
export const KNOBS = {
  41: { slow: { back: 300, speed: 40, delay: 1.5 }, sprint: { back: 220, speed: 80, delay: 0.8 }, fallAt: 420, ghostAt: 330 },
  42: {
    eat: { back: 60, speed: 160, delay: 0.8, kill: false }, slow: { back: 300, speed: 40, delay: 1.5 },
    rest: { back: 200, speed: 40, delay: 1.0, halt: 2.5, moves: [{ at: 3.0, speed: 220 }] }, mothAt: 410, mothSpeed: 100
  }
};

export const build = (id, k = KNOBS[id]) => level({ id, title: TITLES[id] }, BUILDERS[id](k));
export const DRAFT_LEVELS = Object.keys(BUILDERS).map((id) => build(Number(id)));
