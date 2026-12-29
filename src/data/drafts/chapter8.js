/* Chapter 8, Blackout: drafts of levels 36-40. NOT imported by levels.js until the level passes (tracker, windows, solver).
 * `build(id, k)` builds a level from a knob set; DRAFT_LEVELS holds the chosen knobs of each level. Variants for the
 * probe runs live in tools/variant-defs.js.
 *
 * Interpretations (simplest version, each open for correction):
 * - A blackout is a window of the walker's x. While the walker is in it the world is drawn dark, the bridge stays (shadows do not
 *   change), and with `lock` the light cannot be moved. The sputter 0.6 s of walking earlier is the warning.
 * - Eye light, glowing moth, fake card, fake ledge, lightning and the dim before GO are pictures and sounds only: the bots and the
 *   solver cannot see them, they are listed for play-testing.
 * - "One block moves between flashes" is a plate trap (a block slides when the walker passes its mark, warned 0.6 s).
 * - "A Ghost only in the dark" is a Ghost that casts no shadow while the lights are out (trap `ghost` + `dark: true`).
 */
import { block, faller, lamp, level, screen, stone, withExit } from '../sections.js';
import { app, ins } from '../fixall.js';

const ZONE = { x: 130, y: 26, w: 700, h: 130 };
const LONG = { gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] };
const SLAB = { gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)] };
const SLAB_Z = { gap: [250, 700], light: [330, 90], zone: ZONE, blocks: [block(330, 240, 300, 28)] };

const biter = (b, at, k, bx = 70) => ({ kind: 'biter', block: b, bx, bw: k.bw, at, warn: 0.6, shut: k.shut, period: k.period });
const withBlocks = (base, extra) => ({ ...base, blocks: [...base.blocks, ...extra] });

/* ---------- 36 Lights Out ---------- */
const l36 = (k) => [
  // 1. a short blackout; the bridge stays
  { ...screen('bridge', { ...SLAB, hint: 'The lights flicker, then go out. The bridge stays.' }), dark: [{ from: 430, to: 430 + k.short }] },
  // 2. a longer blackout with the light locked
  { ...screen('bridge', { ...SLAB_Z, traps: [biter(0, 280, { ...k, ...k.lb }, 60)] }), dark: [{ from: 430, to: 430 + k.lockw, lock: true }] },
  // 3. drag blind: the block above the light hums
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k), ...(k.b2 ? [biter(1, 400, { ...k, ...k.b2 }, 80)] : [])] }), dark: [{ from: 340, to: 340 + k.blind, blind: true }] },
  // 4. the blackout hides a Faller
  withExit({ ...screen('bridge', { ...withBlocks(LONG, [block(390, 140, 60, 26)]), traps: k.f2 ? [faller(1, 420, 0.6), faller(2, 380, 0.6, 214), biter(0, 250, k)] : k.fb === 1 ? [faller(1, 420, 0.6), biter(0, 250, k)] : [faller(2, 420, 0.6, 214), biter(1, 400, k, 80)] }), dark: [{ from: 380, to: 380 + k.hide }] }, 825)
];

/* ---------- 37 Memory ---------- */
const l37 = (k) => [
  // 1. see the layout, then it goes dark before GO
  { ...screen('bridge', { gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28), block(400, 150, 60, 26)], traps: [faller(1, 520, 0.6, 224)] }), dim: { after: k.after } },
  // 2. lightning shows it in flashes
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k), biter(1, 400, k, 80)] }), dim: { after: 0.6, flash: { period: k.fperiod, len: 0.3, delay: 0.9 } } },
  // 3. one block moves between flashes
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k), ...(k.s3b ? [biter(1, 400, k, 80)] : []), { kind: 'plate', block: 1, at: k.plateAt, rest: k.plateRest, warn: 0.6 }] }), dim: { after: 0.6, flash: { period: k.fperiod, len: 0.3, delay: 0.9 } } },
  // 4. a Ghost only in the dark
  withExit({ ...screen('bridge', { ...LONG, traps: [{ kind: 'ghost', block: 0, dark: true, at: k.gfrom - 105, warn: 0.6 }, ...(k.s4b === false ? [] : [biter(1, 400, { ...k, ...k.s4k }, 80)])] }), dark: [{ from: k.gfrom, to: k.gfrom + k.gw }] }, 825)
];

/* ---------- 38 Glow ---------- */
// screens 2 and 4: one slab (k.long unset) leaves the walker and the companion no room; k.long uses two blocks like levels 36 and 37
const base38 = (k) => (k.long ? LONG : SLAB_Z);
const biters38 = (k) => (k.long ? [biter(0, 250, k), ...(k.two ? [biter(1, 400, k, 80)] : [])] : [biter(0, 280, k, 60)]);
const l38 = (k) => [
  // 1. the companion alone; the eyes give a little light in the dark
  { ...screen('bridge', { ...SLAB }), companion: { back: k.back }, dark: [{ from: 420, to: 480 }] },
  // 2. the glowing moth is the only guide
  { ...screen('bridge', { ...base38(k), traps: biters38(k) }), companion: { back: k.back }, dark: [{ from: 420, to: 420 + k.lockw, blind: true }], glow: { x: 380, y: 84 } },
  // 3. a second lamp switches on during the blackout
  { ...screen('bridge', { gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 }, blocks: [block(350, 250, 260, 28)], lamps: [{ x: 480, y: 44, spread: 75, at: 400, warn: 0.6 }], traps: k.s3b ? [biter(0, 300, k, 40)] : [] }), dark: [{ from: 400, to: 520 }] },
  // 4. Biter eyes mark where not to step
  withExit({ ...screen('bridge', { ...base38(k), traps: biters38(k) }), companion: { back: k.back }, dark: [{ from: 360, to: 650 }] }, 825)
];

/* ---------- 39 False Night ---------- */
const l39 = (k) => [
  // 1. the screen goes dark, the game is unchanged
  { ...screen('bridge', { gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28), block(400, 150, 60, 26)], traps: [faller(1, 520, 0.6, 224)] }), dark: [{ from: 400, to: 400 + k.dw }] },
  // 2. a fake "level complete" card over a live gap
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k), ...(k.s2b ? [biter(1, 400, k, 80)] : [])] }), card: { at: 380 } },
  // 3. the lights sputter and do not go out
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k), biter(1, 400, k, 80)] }), dark: [{ from: 360, to: 520, fake: true }] },
  // 4. a silent blackout with no sputter
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k), biter(1, 400, k, 80)] }), dark: [{ from: 380, to: 540, silent: true, blind: true }] },
  // 5. the floor you thought was ledge is shadow
  withExit({ ...screen('bridge', { gap: [250, 690], light: [330, 90], zone: ZONE, blocks: [block(320, 245, 230, 28), block(580, 230, 110, 26)], traps: [biter(0, 390, k, 110)] }), dark: [{ from: 420, to: 690 }], fakeLedge: { from: 560, to: 688 } }, 825)
];

/* ---------- 40 BOSS: The Lamp Eater ---------- */
const l40 = (k) => [
  // 1. it hunts your light: its eyes brighten, then it lunges; drag away, then cross while it chews
  { ...screen('bridge', { ...LONG, traps: [biter(1, 400, k, 80)] }), eater: [{ x: 330, y: 95, r: k.reach, mode: 'avoid', period: k.eperiod, delay: 0.5 }] },
  // 2. a loose lamp: leave your light beside it and the Eater bites the wrong one
  { ...screen('bridge', { ...LONG, traps: [biter(0, 250, k)] }), eater: [{ x: 560, y: 100, r: k.near, mode: 'lure', period: k.eperiod, delay: 0.4 }], decoys: [{ x: 560, y: 100 }], dark: [{ from: 450, to: 520 }] },
  // 3. phase 3a: lure it to the three supports of its perch in turn (its own knobs: this screen is the steepest one of the level)
  { ...screen('bridge', LONG), eater: [330, 480, 630].map((x, i) => ({ x, y: 100, r: k.near3 ?? k.near, mode: 'lure', period: k.eperiod3 ?? k.eperiod, delay: 0.4 + i * (k.stagger3 ?? k.stagger) })), decoys: [330, 480, 630].map((x) => ({ x, y: 100 })) },
  // 4. phase 3b, the drop: it has bitten through its own perch. The perch (the high block, the boss's body) cracks 0.6 s ahead and
  // drops, and the fallen body casts the last bridge. One more lure and the Biter of the first block keep the walker busy meanwhile.
  withExit({ ...screen('bridge', { ...LONG, blocks: [...LONG.blocks, block(380, 185, 200, 30)], traps: [faller(2, 600, 0.6, 290), biter(0, 250, k)] }), eater: [{ x: 480, y: 100, r: k.near, mode: 'lure', period: k.eperiod, delay: 0.4 }], decoys: [{ x: 480, y: 100 }] }, 825)
];

/* ---------- Fixall: screens added after the originals (tests pin the first screens of 36-40) ---------- */
// 38, the eye light: a lamp that hangs over the walker (lamp `follow`, like 15.4) and ERASES shadow around the character, switching on
// once the walker is `at` 330 (+0.6 s of flicker). A block overhead shields the walker from it (the same rule as every lamp), so the
// walker has to stay under a roof: screen "eye alone" shows it with solid roofs, the second one hangs one roof on a shy stone that
// slides away when the light comes near.
const EYE = lamp(0, 200, { aim: 90, spread: 20, follow: { dx: 0 }, at: 330, warn: 0.6 });
const eyeScreen = (blocks, hint) => screen('bridge', { gap: [240, 700], light: [330, 90], zone: ZONE, blocks, lamps: [EYE], hint });
const EYE_ALONE = () => eyeScreen([block(300, 240, 210, 26), block(500, 225, 200, 26)], 'Your eyes glow and wipe out shadow around you. Stay under a roof.');
const EYE_STONE = () => eyeScreen([stone(300, 240, 210, 26), block(500, 225, 200, 26)], 'The roof is a shy stone. Keep your light away from it.');
const EXTRA = {
  36: () => ins(1, 2),
  37: (k) => app(l37(k)[1], l37(k)[3]), // the lightning screen again, then the dark Ghost again
  38: (k) => app(EYE_ALONE(), EYE_STONE(), l36(KNOBS[36])[1], l36(KNOBS[36])[2], l37(KNOBS[37])[1])
};

export const KNOBS = {
  36: { short: 70, lockw: 160, blind: 230, hide: 140, bw: 100, shut: 0.9, period: 1.7, b2: {}, fb: 1 },
  37: { after: 2.5, fperiod: 3, plateAt: 380, plateRest: 270, gfrom: 360, gw: 100, s4b: false, s3b: true, bw: 100, shut: 0.9, period: 1.7 },
  38: { back: 50, lockw: 160, bw: 120, shut: 1.1, period: 1.8, long: true },
  39: { dw: 220, bw: 110, shut: 1.0, period: 1.8, s2b: true },
  40: { reach: 70, near: 100, eperiod: 2.4, stagger: 0.8, bw: 100, shut: 0.9, period: 1.7, near3: 104, stagger3: 0.85, eperiod3: 2.5 }
};

export const build = (id, k = KNOBS[id]) => {
  const screens = (EXTRA[id] ? EXTRA[id](k) : (x) => x)({ 36: l36, 37: l37, 38: l38, 39: l39, 40: l40 }[id](k));
  const meta = {
    36: { title: 'Lights Out', hint: 'The lights flicker before they go out.' },
    37: { title: 'Memory' },
    38: { title: 'Glow' },
    39: { title: 'False Night' },
    40: { title: 'BOSS: The Lamp Eater' }
  }[id];
  return level({ id, ...meta }, screens);
};

export const DRAFT_LEVELS = [36, 37, 38, 39, 40].map((id) => build(id));
