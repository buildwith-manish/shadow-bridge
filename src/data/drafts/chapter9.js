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
 * - 43 "Overtaken": the ice ledge shown alone on screen 1 (just the 42.1 "passing wall" trick, kill: false, over the plain
 *   LONG bridge), then mixed with the level's own traps: a wall from the front (`dir: -1`) on screen 2, a tall block's
 *   shade sheltering from a killing wall on screen 3, and two killing walls closing from both sides on screen 4, the
 *   shrinking gap between their edges being the "centre" that stays dark.
 * - 44 "Snooze": screen 1 pauses (`moves` speed 0) then lunges (fast `moves`); screen 2 retreats (negative `moves` speed).
 *   44.3 "a fake door that bites" is a biter trap on its own block, labelled with a `sign` reading DOOR rather than a new
 *   core mechanic. 44.4 "painted backdrop" reuses the 44.4/painted-wall mapping already in dawn.js's doc comment
 *   (`kill: false, eats: false`), with a Faller as the real hazard. 44.5 is a normal killing wall plus a Runner door
 *   (same numbers as the existing level 5 runner door: at 720, to 860).
 * ===================================================================== */
import { CONFIG } from '../../config.js';
import { block, faller, ghost, level, moth, runner, screen, stone, withExit } from '../sections.js';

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

/* ---------- 43 Overtaken ---------- */
/** A wall from the front: starts `ahead` units past the gap end x1, closing in (dir: -1) at `speed` after `delay`. */
const frontWall = (x1, { ahead, speed, delay, moves }) => [{ dir: -1, from: x1 + ahead, speed, delay, ...(moves ? { moves } : {}) }];
const chasedFront = (base, w, extra = {}) => ({ ...screen('bridge', { ...base, ...extra }), dawn: frontWall(base.gap[1], w) });
const shelter = (shade) => withBlocks({ ...LONG, blocks: [block(300, 240, 210, 26)] }, [{ ...block(560, 140, 70, 170), shade }]);
const l43 = (k) => [
  // 1. ice alone: just the 42.1 passing wall (kill: false) over the plain bridge, nothing else new
  { ...chased(LONG, k.pass, { hint: 'The ice will not let you stop. Keep moving before it slides you off.' }), ice: k.ice1 },
  // 2. now it comes from the front
  { ...chasedFront(LONG, k.front, { hint: 'This one comes to meet you.' }), ice: k.ice2 },
  // 3. a tall block makes a moving shelter: stand in its shade while the killing wall goes by
  { ...chased(shelter(k.shade), k.shelter, { hint: 'The tall block throws a shadow of its own. Let the wall pass you there.' }), ice: k.ice3 },
  // 4. two walls close in from both sides; only the shrinking centre between their edges stays dark
  withExit({ ...screen('bridge', LONG), dawn: [...wall(LONG.gap[0], k.pincerBack), ...frontWall(LONG.gap[1], k.pincerFront)], ice: k.ice4 }, 825)
];

/* ---------- 44 Snooze ---------- */
/** The same wall as `wall()`, but kill: false and eats: false (a painted backdrop). */
const paintedWall = (x0, w) => wall(x0, { ...w, kill: false }).map((e) => ({ ...e, eats: false }));
const chasedPainted = (base, w, extra = {}) => ({ ...screen('bridge', { ...base, ...extra }), dawn: paintedWall(base.gap[0], w) });
const l44 = (k) => [
  // 1. the wall pauses, then lunges: a quiet moment is bait
  chased(LONG, k.pause, { hint: 'It paused. That is not the same as stopped.' }),
  // 2. the wall retreats, tempting the walker to wait it out
  chased(LONG, k.retreat, { hint: 'It is backing off. Do not trust it.' }),
  // 3. a fake door halfway: a biter mouth under a sign reading DOOR
  { ...chased(withBlocks(LONG, [block(560, 246, 90, 26)]), k.steady),
    sign: { x: 605, text: 'DOOR' },
    traps: [{ kind: 'biter', block: 2, bx: 10, bw: 70, at: k.biteAt, warn: 0.6, shut: 1.0, period: 2.2 }] },
  // 4. the wall is only paint: the Faller is the real danger
  chasedPainted(withBlocks(LONG, [block(390, 140, 60, 26)]), k.paint, { traps: [faller(2, k.fallAt, 0.6, 214)] }),
  // 5. a real chase to a Runner door
  withExit(chased(SPRINT, k.chase), 825, runner(k.runAt, k.runTo))
];

/* ---------- levels ---------- */
export const TITLES = { 41: 'Sunrise', 42: 'No Rest', 43: 'Overtaken', 44: 'Snooze' };
const BUILDERS = { 41: l41, 42: l42, 43: l43, 44: l44 };
export const KNOBS = {
  41: { slow: { back: 300, speed: 40, delay: 1.5 }, sprint: { back: 220, speed: 80, delay: 0.8 }, fallAt: 420, ghostAt: 330 },
  42: {
    eat: { back: 60, speed: 160, delay: 0.8, kill: false }, slow: { back: 300, speed: 40, delay: 1.5 },
    rest: { back: 200, speed: 40, delay: 1.0, halt: 2.5, moves: [{ at: 3.0, speed: 220 }] }, mothAt: 410, mothSpeed: 100
  },
  43: {
    pass: { back: 60, speed: 150, delay: 0.8, kill: false },
    front: { ahead: 260, speed: 50, delay: 1.2 },
    shelter: { back: 260, speed: 70, delay: 1.2 }, shade: 80,
    pincerBack: { back: 300, speed: 60, delay: 1.2 }, pincerFront: { ahead: 260, speed: 60, delay: 1.2 },
    ice1: { slip: 2, speed: 1.6, to: 400 }, ice2: { slip: 2, speed: 1.6, to: 400 },
    ice3: { slip: 2, speed: 1.6, to: 420 }, ice4: { slip: 2, speed: 1.6, to: 400 }
  },
  44: {
    pause: { back: 300, speed: 40, delay: 1.5, moves: [{ at: 3.0, speed: 0 }, { at: 5.0, speed: 220 }] },
    retreat: { back: 300, speed: 40, delay: 1.5, moves: [{ at: 3.0, speed: -20 }] },
    steady: { back: 300, speed: 40, delay: 1.5 }, biteAt: 600,
    paint: { back: 60, speed: 150, delay: 0.8 }, fallAt: 420,
    chase: { back: 220, speed: 80, delay: 0.8 }, runAt: 720, runTo: 860
  }
};

export const build = (id, k = KNOBS[id]) => level({ id, title: TITLES[id] }, BUILDERS[id](k));
export const DRAFT_LEVELS = Object.keys(BUILDERS).map((id) => build(Number(id)));
