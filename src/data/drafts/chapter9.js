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
 * - 45 "High Noon": every screen adds the wall to a proven non-chase screen rather than inventing a new combination.
 *   45.1 is the LONG blocks plus level 27's helping mirror (27.3's own layout had no timing window with a wall). 45.2 reuses level 31 screen 3's two-Biter layout
 *   verbatim (it already sits on the LONG blocks). 45.3 is LONG plus a plain `dark` window (chapter 8); the "wall
 *   visible as a glow" is the chase renderer's existing off-screen glow (1c), not a new drawing. 45.4 is two moths on
 *   the MOTHY screen (42.3's base) instead of one. 45.5 widens SPRINT to three blocks in a row so a fast, shadow-eating
 *   wall keeps erasing the one behind the walker the whole way ("every block falls behind you").
 * ===================================================================== */
import { CONFIG } from '../../config.js';
import { block, faller, ghost, level, moth, runner, screen, stone, withExit } from '../sections.js';
import { RECIPES } from './chapter9-hard.js';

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

/* ---------- 45 High Noon ---------- */
// the zone stays in front of the glass (x 810)
const MIRROR = { ...LONG, zone: { x: 130, y: 26, w: 650, h: 130 } };
const SPRINT3 = { gap: [200, 760], light: [790, 70], zone: { x: 130, y: 26, w: 700, h: 110 },
  blocks: [block(300, 262, 140, 24), block(460, 250, 130, 26), block(620, 230, 140, 24)] };
const l45 = (k) => [
  // 1. chase with mirrors: level 27 screen 3's helping glass, with a wall behind
  chased(MIRROR, k.mirrorWall, { mirror: { x: 810, y0: 150, y1: 310, helps: true }, hint: 'The glass helps. The wall behind you does not wait for aim.' }),
  // 2. chase with Biters: level 31 screen 3's two Biters, with a wall behind
  chased(LONG, k.biterWall, { traps: [
    { kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7 },
    { kind: 'biter', block: 1, bx: 80, bw: 100, at: 400, warn: 0.6, shut: 0.9, period: 1.7 }
  ] }),
  // 3. chase through a blackout: the wall is still a glow at the dark screen's edge (render-chase.js, 1c)
  // (`dark`, like `ice`, is not a bridge() param: it is spread on afterward, same as 43's ice screens)
  { ...chased(LONG, k.darkWall, { hint: 'Lights out. The wall is still a glow at the edge.' }), dark: [{ from: 380, to: 540 }] },
  // 4. two Moths while running
  chased(MOTHY, k.mothWall, { moths: [moth({ at: k.moth1At, dir: 'up', speed: k.moth1Speed }), moth({ at: k.moth2At, dir: 'down', speed: k.moth2Speed })] }),
  // 5. the longest sprint: a fast, shadow-eating wall never lets a block stay bridge for long
  withExit(chased(SPRINT3, k.longest, { hint: 'The longest stretch yet. Every block you leave behind is gone for good.' }), 825)
];

/* ---------- levels ---------- */
export const TITLES = { 41: 'Sunrise', 42: 'No Rest', 43: 'Overtaken', 44: 'Snooze', 45: 'High Noon' };
const BUILDERS = { 41: l41, 42: l42, 43: l43, 44: l44, 45: l45 };
export const KNOBS = {
  41: { slow: { back: 140, speed: 70, delay: 1.5 }, sprint: { back: 220, speed: 80, delay: 0.8 }, fallAt: 420, ghostAt: 330 },
  42: {
    eat: { back: 60, speed: 130, delay: 0.8, kill: false }, slow: { back: 140, speed: 70, delay: 1.5 },
    rest: { back: 200, speed: 40, delay: 1.0, halt: 2.5, moves: [{ at: 3.0, speed: 220 }] }, mothAt: 410, mothSpeed: 100
  },
  43: {
    pass: { back: 60, speed: 150, delay: 0.8, kill: false },
    front: { ahead: 850, speed: 55, delay: 1.2 },
    shelter: { back: 160, speed: 70, delay: 1.2 }, shade: 80,
    pincerBack: { back: 160, speed: 70, delay: 1.2 }, pincerFront: { ahead: 600, speed: 55, delay: 1.2 },
    ice1: { slip: 1.5, speed: 1.9, to: 400 }, ice2: { slip: 1.6, speed: 1.7, to: 400 },
    ice3: { slip: 2, speed: 1.6, to: 420 }, ice4: { slip: 1.6, speed: 1.7, to: 400 }
  },
  44: {
    pause: { back: 140, speed: 70, delay: 1.5, moves: [{ at: 2.4, speed: 0 }, { at: 4.0, speed: 220 }] },
    retreat: { back: 140, speed: 70, delay: 1.5, moves: [{ at: 2.6, speed: -20 }, { at: 4.2, speed: 200 }] },
    steady: { back: 140, speed: 70, delay: 1.5 }, biteAt: 600,
    paint: { back: 60, speed: 150, delay: 0.8 }, fallAt: 420,
    chase: { back: 220, speed: 80, delay: 0.8 }, runAt: 720, runTo: 860
  },
  45: {
    mirrorWall: { back: 140, speed: 70, delay: 1.5 },
    biterWall: { back: 140, speed: 70, delay: 1.5 },
    darkWall: { back: 140, speed: 70, delay: 1.5 },
    mothWall: { back: 140, speed: 70, delay: 1.5 }, moth1At: 430, moth1Speed: 100, moth2At: 560, moth2Speed: 90,
    longest: { back: 240, speed: 90, delay: 0.8 }
  }
};

/** The harder pass: which recipe of chapter9-hard.js each screen uses, from the per-screen probes. 42.2 and 42.3 stay plain
 * (every addition was unsolvable, too narrow or easier). */
export const PICKS = {
  '41.1': 'b2', '41.2': 'b2', '41.3': 'b2', '41.4': 'g',
  '42.1': 'b1', '42.4': 'l260b2',
  '43.1': 'b2w', '43.2': 'fr25b2', '43.3': 'fl', '43.4': 'b2w',
  '44.1': 'b1', '44.2': 'b2', '44.3': 'b2', '44.4': 'b2', '44.5': 'g',
  '45.1': 'b2', '45.3': 'b2', '45.5': 'g'
};
const harden = (id, screens, picks) => screens.map((s, i) => (picks[`${id}.${i + 1}`] ? RECIPES[picks[`${id}.${i + 1}`]](s) : s));

/* Final tuning: extra screens are copies of screens already measured (no exit, no hint), set before a level's last screen.
 * Deaths add up screen by screen, so a level's difficulty is composed rather than re-tuned (docs/progress/final-tuning.md). */
const plain = ({ exitX, runner: door, hint, ...s }) => ({ ...s, hint: '' });
/** Screen n of level id as it ships (with its recipe), ready to be reused elsewhere. */
export const unit = (id, n) => plain(harden(id, BUILDERS[id](KNOBS[id]), PICKS)[n - 1]);
/** 41.1's plain chase with two wide, slow mouths. */
const wideMouths = () => plain(RECIPES.b2w(BUILDERS[41](KNOBS[41])[0]));
const EXTRAS = {
  42: () => [wideMouths(), unit(41, 4)],
  43: () => [unit(42, 4), unit(45, 3)]
};

export const build = (id, k = KNOBS[id], picks = PICKS) => {
  const base = harden(id, BUILDERS[id](k), picks);
  return level({ id, title: TITLES[id] }, [...base.slice(0, -1), ...(EXTRAS[id] ? EXTRAS[id]() : []), base[base.length - 1]]);
};
export const DRAFT_LEVELS = Object.keys(BUILDERS).map((id) => build(Number(id)));
