/* Fixall: difficulty added to existing levels by ADDING screens that are NEW (never copies of a screen that already exists).
 * Every builder below makes screens with their own layout, their own hazard mix and their own demand on the player, using only
 * mechanics the level (or an earlier chapter) already taught. `ins` puts screens before the last one (the finale stays last), `app`
 * appends screens after the original ones (a level whose tests pin its first screens) and moves the door to the new last screen.
 * See docs/progress/fixall.md for what each new screen asks of the player and for the probe numbers behind each knob. */
import { block, boldStone, faller, ghost, lamp, screen, stone } from './sections.js';

const strip = (scr) => { const o = { ...scr }; delete o.exitX; delete o.runner; return o; };

export const ins = (...idx) => (s) => [...s.slice(0, -1), ...idx.map((i) => (i === s.length - 1 ? strip(s[i]) : s[i])), s[s.length - 1]];
/** New screens before the last one (the last keeps its door). */
export const insNew = (...extra) => (s) => [...s.slice(0, -1), ...extra.map(strip), s[s.length - 1]];
/** New screens after the original ones; the door moves to the new last screen. */
export const app = (...extra) => (s) => {
  const last = s[s.length - 1];
  const mid = extra.map(strip);
  mid[mid.length - 1] = { ...mid[mid.length - 1], exitX: last.exitX };
  return [...s.slice(0, -1), strip(last), ...mid];
};

const Z = (x, y, w, h) => ({ x, y, w, h });
export const ZONE = Z(130, 26, 700, 130);
export const biter = (b, bx, bw, at, o = {}) => ({ kind: 'biter', block: b, bx, bw, at, warn: 0.6, shut: 1.0, period: 1.8, ...o });
const plain = (b, bx, bw, at, o = {}) => biter(b, bx, bw, at, { plain: true, warn: 0.8, shut: 1.1, period: 2, ...o });

/* Layouts that exist nowhere else in the game (checked against every other level's blocks). */
export const STAIRS = () => [block(290, 226, 150, 26), block(430, 246, 150, 26), block(570, 266, 150, 26)]; // three steps down, roofs overlap
export const STAIRS_GAP = () => [block(290, 226, 140, 26), block(455, 246, 130, 26), block(610, 266, 120, 26)]; // the same steps, 25-wide holes between
export const HILO = () => [block(280, 270, 260, 28), block(420, 180, 150, 26)]; // a wide low slab under a high shelf
export const SLAB_ROOF = () => [block(290, 250, 200, 28), block(470, 215, 230, 26)]; // a slab, then a longer shelf above its end

/* ---------- 26 Backwards: controls that come back, three more ways (26.1 keeps its no-trap rule) ---------- */
export const K26 = { ua: 470, ga: 380, ub: 450, fb: 380, uc: 400 };
export const n26 = (k = K26) => [
  // up is down until the frame ends, and the middle block stops casting a shadow
  screen('bridge', {
    gap: [250, 720], light: [300, 96], zone: Z(130, 26, 640, 120),
    blocks: [block(290, 262, 170, 26), block(440, 214, 150, 26), block(610, 252, 120, 26)],
    flip: { y: true, until: k.ua }, traps: [ghost(1, { at: k.ga, warn: 0.7 })],
    hint: 'Up is down until the frame ends. One block will not stay.'
  }),
  // everything reversed until the frame ends, and the middle block cracks and falls
  screen('bridge', {
    gap: [230, 700], light: [260, 100], zone: Z(130, 26, 700, 140),
    blocks: [block(260, 270, 120, 26), block(420, 236, 130, 26), block(590, 262, 140, 26)],
    flip: { x: true, y: true, until: k.ub }, traps: [faller(1, k.fb, 0.7, 300)],
    hint: 'Both ways at once, for a while. A cracked block.'
  }),
  // left and right reversed only for the first stretch: a narrow light zone, two blocks
  screen('bridge', {
    gap: [260, 700], light: [560, 70], zone: Z(300, 26, 480, 110),
    blocks: [block(330, 246, 90, 26), block(480, 226, 220, 26)],
    flip: { x: true, until: k.uc },
    hint: 'The frame leaves early. Be ready for your hand to turn back.'
  })
];

/* ---------- 28 Looking Glass: one more gravity-flip screen ---------- */
export const K28 = { variant: 'bold' };
export const n28 = (k = K28) => (k.variant === 'ghost'
  ? [screen('bridge', { // the ceiling, reversed controls and a block that fades: Faller-free, stone-free
    gap: [250, 720], light: [300, 90], zone: Z(130, 26, 640, 118),
    blocks: [block(280, 252, 150, 26), block(440, 212, 130, 26), block(600, 246, 130, 26)],
    ceil: true, flip: { x: true }, traps: [ghost(1, { at: 400, warn: 0.7 })],
    hint: 'Upside down, your hand turned round, and one block fades.'
  })]
  : [screen('bridge', { // the ceiling and a bold stone that walks to your light
    gap: [260, 720], light: [330, 90], zone: Z(130, 26, 700, 118),
    blocks: [boldStone(270, 250, 200, 26), block(540, 214, 150, 26)],
    ceil: true,
    hint: 'The stone is bold. It comes to your light, upside down.'
  })]);

/* ---------- 34 Good Dog ---------- */
export const K34 = { a: {}, b: {}, c: {} };
export const n34 = (k = K34) => [
  // three steps down, two mouths that wear plain shadow
  screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: STAIRS(),
    traps: [plain(0, 30, 100, 250, k.a), plain(2, 30, 100, 420, k.a)],
    hint: 'Three steps down. The shadow looks kind. Count.'
  }),
  // a friendly Biter carries you to the shelf, a plain mouth waits there
  screen('bridge', {
    gap: [260, 700], light: [330, 90], zone: Z(130, 26, 700, 120), blocks: SLAB_ROOF(),
    traps: [biter(0, 60, 100, 290, { yawn: true, carry: { from: 330, to: 470 }, shut: 1.2, period: 2.4 }), plain(1, 40, 110, 480, k.b)],
    hint: 'Ride the first mouth. The second one is not friendly.'
  }),
  // a spit-back mouth under a high shelf, a plain mouth on the shelf
  screen('bridge', {
    gap: [250, 700], light: [330, 90], zone: Z(130, 26, 700, 110), blocks: HILO(),
    traps: [biter(0, 60, 110, 270, { spit: true, shut: 1.1, period: 2 }), plain(1, 20, 100, 400, k.c)],
    hint: 'One mouth only sends you back. The other bites.'
  })
];

/* ---------- 35 The Belly ---------- */
export const K35 = { variant: 'two' };
export const n35 = (k = K35) => [screen('bridge', {
  gap: [240, 720], light: [330, 90], zone: ZONE, blocks: STAIRS(),
  traps: k.variant === 'three'
    ? [biter(0, 30, 90, 250, { shut: 1.1, period: 2 }), biter(1, 30, 90, 340, { shut: 1.1, period: 2 }), biter(2, 30, 90, 430, { shut: 1.1, period: 2 })]
    : [biter(0, 30, 100, 250, { shut: 1.1, period: 2 }), biter(2, 30, 100, 400, { shut: 1.1, period: 2 })],
  hint: 'The throat narrows. The teeth close one step after another.'
})];

export const ADDED = {
  26: (s, k = K26) => insNew(...n26(k))(s),
  28: (s, k = K28) => insNew(...n28(k))(s),
  34: (s, k = K34) => insNew(...n34(k))(s),
  35: (s, k = K35) => insNew(...n35(k))(s)
};

/* ---------- Chapter 8 additions (used by drafts/chapter8.js) ---------- */
const BS = (k) => ({ shut: k.shut, period: k.period });
const B8 = (b, bx, bw, at, k) => biter(b, bx, bw, at, { ...BS(k), warn: 0.6 });

/** 36 Lights Out: a locked blackout over two mouths on the steps, and a blind drag under a Faller and a mouth. */
export const n36 = (k) => [
  { ...screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: STAIRS(),
    traps: [B8(0, 30, 100, 250, k), B8(2, 30, 100, 440, k)],
    hint: 'The light sticks in the dark. Set it before the sputter.'
  }), dark: [{ from: 400, to: 400 + k.nlock, lock: true }] },
  { ...screen('bridge', {
    gap: [250, 700], light: [330, 90], zone: Z(130, 26, 700, 110), blocks: HILO(),
    traps: [faller(0, 330, 0.6, 330), B8(1, 20, 100, 400, k)],
    hint: 'Drag by ear. The slab is cracked.'
  }), dark: [{ from: 340, to: 340 + k.nblind, blind: true }] }
];

/** 37 Memory: lightning over a Faller and a mouth on the steps; a dark Ghost on the shelf. */
export const n37 = (k) => [
  { ...screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: STAIRS_GAP(),
    traps: [faller(1, 380, 0.6, 310), B8(0, 30, 90, 250, k)],
    hint: 'Lightning shows the steps. One of them cracks.'
  }), dim: { after: 0.6, flash: { period: k.fperiod, len: 0.3, delay: 0.9 } } },
  { ...screen('bridge', {
    gap: [260, 700], light: [330, 90], zone: Z(130, 26, 700, 120), blocks: SLAB_ROOF(),
    traps: [{ kind: 'ghost', block: 1, dark: true, at: k.gfrom - 105, warn: 0.6 }, B8(0, 60, 100, 280, k)],
    hint: 'The shelf is only a ghost in the dark.'
  }), dark: [{ from: k.gfrom, to: k.gfrom + k.gw }] }
];

/** 38 Glow: the eyes are a lamp that hangs over the walker and ERASES shadow around the character (lamp `follow`, like 15.4).
 * It blinks (like 12): while the eyes are open a roof overhead shields the walker, so every stretch with no roof must be crossed
 * while the eyes are shut. The warning is the flicker before they open. */
export const eye = (k, y = 190) => lamp(0, y, { aim: 90, spread: k.es, follow: { dx: 0 }, at: k.eat, warn: 0.6, blink: { on: k.on, off: k.off, phase: k.ph } });
export const n38 = (k) => [
  // the eyes alone: two roofs, one hole between them
  screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: [block(290, 238, 190, 26), block(520, 232, 200, 26)],
    lamps: [eye(k)], hint: 'Your eyes glow and wipe out shadow. Cross the open stretch while they are shut.'
  }),
  // two holes on the steps and two mouths
  screen('bridge', {
    gap: [240, 730], light: [330, 90], zone: ZONE, blocks: STAIRS_GAP(),
    lamps: [eye({ ...k, on: k.on2, off: k.off2 })], traps: [B8(0, 30, 90, 250, k)],
    hint: 'Two open stretches. The eyes blink on their own clock.'
  }),
  // a long roof, a long hole and a blind drag
  { ...screen('bridge', {
    gap: [250, 740], light: [330, 90], zone: ZONE, blocks: [block(280, 240, 300, 26), block(640, 230, 100, 26)],
    lamps: [eye({ ...k, on: k.on3, off: k.off3 })], traps: [B8(0, 60, 110, 260, k)],
    hint: 'A long open stretch. The dark hides your light; follow the hum.'
  }), dark: [{ from: 340, to: 520, blind: true }] },
  // the roof is a shy stone that slides away from your light, and a mouth
  screen('bridge', {
    gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [stone(300, 240, 210, 26), block(500, 225, 200, 26)],
    lamps: [eye({ ...k, on: k.on, off: k.off })], traps: [B8(1, 80, 100, 400, k)],
    hint: 'The roof is shy. Keep your light away, and watch the eyes.'
  })
];

export const K39_4 = { b0y: 250, b1x: 490, b1y: 228, b1w: 190 };
/** 39.4: the silent blackout hides the light and the hum is the only guide. This layout cannot be crossed with the light held
 * still through the window, so the dark changes how the screen plays (calculated, see fixall.md). */
export const s39_4 = (k = K39_4, mk = {}) => ({
  ...screen('bridge', {
    gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [block(300, k.b0y, 210, 26), block(k.b1x, k.b1y, k.b1w, 26)],
    traps: [biter(0, 70, 115, 250, { ...mk, shut: 1.0, period: 1.8 }), biter(1, 90, 115, 400, { ...mk, shut: 1.0, period: 1.8 })]
  }),
  dark: [{ from: 380, to: 540, silent: true, blind: true }]
});

/** 40: the drop. A high perch (the Lamp Eater's body) cracks as the walker passes `at` and falls; where it lands it casts the last
 * bridge. The light zone is low enough that the first block's shadow cannot reach the last stretch (checked by calculation: without
 * the fallen body the screen cannot be crossed). */
export const drop40 = (k) => ({
  ...screen('bridge', {
    gap: [240, 740], light: [330, 60], zone: Z(130, 26, 700, 70),
    blocks: [block(290, 244, 120, 26), block(470, 176, 200, 30)],
    traps: [faller(1, k.dropAt, 0.6, 300), ...(k.dropBiter ? [B8(0, 20, k.dropBiter, 250, k)] : [])],
    hint: 'It has bitten through its own perch. Where it lands, its body casts the last bridge.'
  }),
  ...(k.dropLure ? { eater: [{ x: k.dropLure, y: 60, r: 100, mode: 'lure', period: k.eperiod, delay: 0.4 }], decoys: [{ x: k.dropLure, y: 60 }] } : {}),
  exitX: 825
});
