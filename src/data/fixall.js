/* Fixall: difficulty added to existing levels by ADDING screens that are NEW (never copies of a screen that already exists).
 * Every builder below makes screens with their own layout, their own hazard mix and their own demand on the player, using only
 * mechanics the level (or an earlier chapter) already taught. `ins` puts screens before the last one (the finale stays last), `app`
 * appends screens after the original ones (a level whose tests pin its first screens) and moves the door to the new last screen.
 * See docs/progress/fixall.md for what each new screen asks of the player and for the probe numbers behind each knob. */
import { block, boldStone, drift, faller, ghost, lamp, screen, stone } from './sections.js';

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

/* Layouts. Every one is its own shape (block count, heights and overlaps), computed so that a still light at (330, 90) bridges the
 * gap with 25+ units of overlap between neighbouring shadows; each is used by ONE screen of the game (the base levels keep theirs). */
export const STAIRS = () => [block(290, 226, 150, 26), block(430, 246, 150, 26), block(570, 266, 150, 26)]; // three steps down (35)
export const STAIRS_GAP = () => [block(290, 226, 140, 26), block(455, 246, 130, 26), block(610, 266, 120, 26)]; // the same steps, 25-wide holes (38.2)
export const HILO = () => [block(280, 270, 260, 28), block(420, 180, 150, 26)]; // a wide low slab under a high shelf (36.2)
export const SLAB_ROOF = () => [block(290, 250, 200, 28), block(470, 215, 230, 26)]; // a slab, then a longer shelf above its end (34.2)
export const TOWER = () => [block(290, 200, 70, 26), block(360, 262, 350, 26)]; // a narrow high tower, a long low slab (36.1)
export const RAMP = () => [block(270, 270, 160, 26), block(400, 235, 150, 26)]; // two steps UP (34.1, 28.6)
export const ISLES = () => [block(270, 255, 100, 26), block(350, 225, 100, 26), block(480, 255, 100, 26)]; // three small islands (34.3)
export const ZIG = () => [block(280, 215, 110, 26), block(400, 275, 110, 26), block(480, 235, 120, 26)]; // high, low, mid (37.1)
export const ARCH = () => [block(270, 255, 100, 26), block(350, 215, 230, 26)]; // a small low block under the start of a long high one (38.1)
export const VALLEY = () => [block(260, 230, 100, 26), block(340, 262, 100, 26), block(420, 230, 150, 26)]; // high, low, high (28.6)
export const PEAK = () => [block(270, 262, 150, 26), block(390, 222, 140, 26), block(510, 262, 150, 26)]; // low, high, low (34.3)
export const DROP2 = () => [block(280, 215, 190, 26), block(440, 262, 210, 26)]; // a high shelf, then a long low slab (35.5)
export const ZIGW = () => [block(270, 215, 130, 26), block(380, 272, 130, 26), block(480, 232, 140, 26)]; // high, low, mid, wide enough to stand on (37.5)
export const WAVE = () => [block(270, 236, 140, 26), block(380, 252, 140, 26), block(490, 238, 150, 26)]; // a gentle wave: shadows stay overlapped, so the mouths and the lightning are the test (37.5)
export const FLAT2 = () => [block(270, 256, 250, 26), block(500, 256, 210, 26)]; // two flat slabs end to end: the mouths and the lightning are the test (37.5)
export const TERRACE = () => [block(270, 258, 200, 26), block(450, 232, 120, 26), block(550, 206, 150, 26)]; // three steps up, a long first tread (40.4)
export const RIGHT = () => [block(300, 230, 140, 26), block(420, 262, 180, 26), block(560, 215, 140, 26)]; // the light starts on the right (37.2)

/* ---------- 25 Swarm: screens 3 and 4 only (1 and 2 are the cliff screens). Screen 3: narrower blocks, a drifting second block and a
 * third fast moth (no Faller: drift plus a trap measured a 0 ms window). Screen 4: a firmer giant moth and a wider hover.
 * No screen is added (a test pins the four screens). Probe A25e. ---------- */
export const K25 = { f3: [], d3: [1, 16, 0.9], w3: 130, xm: 90, m4: { at: 440, speed: 84 }, amp: 23 };
export const n25 = (s, k = K25) => s.map((x, i) => {
  if (i === 2) {
    const bl = x.blocks.map((b, j) => ({ ...b, ...(k.w3 ? { w: k.w3 } : {}), ...(k.d3 && j === k.d3[0] ? { motion: drift('x', k.d3[1], k.d3[2]) } : {}) }));
    return { ...x, blocks: bl, ...(k.xm ? { moths: [...x.moths, { fast: 330, dir: 'up', speed: k.xm, size: 'small' }] } : {}), ...(k.l3 ? { lamps: [lamp(k.l3[0], k.l3[1], k.l3[2])] } : {}), traps: [...k.f3.map(([b, at, w, r]) => faller(b, at, w, r)), ...(k.g3 ? [ghost(k.g3[0], { at: k.g3[1], warn: k.g3[2] })] : [])] };
  }
  if (i === 3) {
    return {
      ...x,
      blocks: x.blocks.map((b, j) => (j === 0 && b.motion ? { ...b, motion: { ...b.motion, amp: k.amp } } : b)),
      moths: x.moths.map((m) => ({ ...m, ...k.m4 }))
    };
  }
  return x;
});

/* ---------- 26 Backwards: controls that come back, three more ways (26.1 keeps its no-trap rule) ---------- */
export const K26 = { ua: 470, ub: 450, uc: 400, a: [[1, 380, 0.6, 330], [2, 520, 0.6, 330]], b: [[1, 400, 0.7, 300]], c: [[1, 420, 0.7, 300]], s5: 'plain', d: [], dd: 0, o: { 1: [[0, 300, 0.6, 300], [1, 420, 0.6, 290]], 2: [[2, 480, 0.6, 270]] } }; // probe P26g
const fl = (list) => list.map(([b, at, w, r]) => faller(b, at, w, r));
export const n26 = (k = K26) => [
  // up is down until the frame ends, and a block cracks
  screen('bridge', {
    gap: [250, 720], light: [300, 96], zone: Z(130, 26, 640, 120),
    blocks: [block(290, 262, 170, 26), block(440, 214, 150, 26), block(610, 252, 120, 26)],
    flip: { y: true, until: k.ua }, traps: fl(k.a),
    hint: 'Up is down until the frame ends. A block will crack.'
  }),
  k.s5 === 'plain'
    ? screen('bridge', { // everything reversed until the frame ends, no trap: big blocks
      gap: [240, 720], light: [330, 90], zone: ZONE,
      blocks: [block(270, 276, 200, 26), block(440, 232, 100, 26), block(560, 226, 160, 26)],
      flip: { x: true, y: true, until: k.ub },
      hint: 'Both ways at once, for a while.'
    })
    : screen('bridge', { // left and right reversed until the frame ends, and the second block cracks
      gap: [240, 720], light: [330, 90], zone: ZONE,
      blocks: [block(270, 276, 200, 26), block(440, 232, 160, 26)],
      flip: { x: true, until: k.ub }, traps: fl(k.b),
      hint: 'Your hand turns round. The second block cracks.'
    }),
  // left and right reversed only for the first stretch: a narrow light zone, two blocks
  screen('bridge', {
    gap: [260, 700], light: [560, 70], zone: Z(300, 26, 480, 110),
    blocks: [block(330, 246, 90, 26), block(480, 226, 220, 26)],
    flip: { x: true, until: k.uc }, ...(k.c.length ? { traps: fl(k.c) } : {}),
    hint: 'The frame leaves early. Be ready for your hand to turn back.'
  }),
  // both ways reversed the whole way, a long slab and a shelf that drifts, and the slab cracks
  ...(k.d ? [screen('bridge', {
    gap: [250, 730], light: [320, 80], zone: Z(130, 26, 700, 110),
    blocks: [block(280, 268, 230, 26), k.dd === 0 ? block(500, 222, 210, 26) : block(500, 222, 210, 26, drift('x', k.dd || 24, 1.0))],
    flip: { x: true, y: true }, traps: fl(k.d),
    hint: 'Both ways turned round, all the way. The shelf drifts. The slab cracks.'
  })] : [])
];

/* ---------- 28 Looking Glass ---------- */
export const K28 = { second: 'valley', bold: {}, fall: null };
export const n28 = (k = K28) => [
  screen('bridge', { // the ceiling and a bold stone that walks to your light
    gap: [260, 720], light: [330, 90], zone: Z(130, 26, 700, 118),
    blocks: [boldStone(270, 250, 200, 26, k.bold || {}), block(540, 214, 150, 26)],
    ceil: true, ...(k.fall ? { traps: [faller(1, k.fall[0], 0.7, k.fall[1])] } : {}),
    hint: 'The stone is bold. It comes to your light, upside down.'
  }),
  ...(k.second === 'boldramp' ? [screen('bridge', { // the ceiling, your hand turned round, and the second step is a bold stone
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: [block(270, 270, 160, 26), boldStone(400, 235, 150, 26)],
    ceil: true, flip: { x: true },
    hint: 'Upside down, your hand turned round. The upper step walks to your light.'
  })] : []),
  ...(k.second === 'valley' ? [screen('bridge', { // the ceiling, a valley of three steps, one of them a bold stone
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: [...VALLEY().slice(0, 2), boldStone(420, 230, 150, 26)],
    ceil: true, flip: { x: true },
    hint: 'Upside down, your hand turned round. The last step is bold.'
  })] : []),
  ...(k.second === 'ghost' ? [screen('bridge', { // the ceiling, two steps up, and the first one fades behind you
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: RAMP(), ceil: true,
    traps: [ghost(0, { at: k.ghostAt || 270, warn: 0.7 })],
    hint: 'Upside down. The first step does not stay.'
  })] : [])
];

/* ---------- 34 Good Dog ---------- */
export const K34 = { a: { shut: 0.85, period: 1.7 }, b: { shut: 0.85, period: 1.7 }, c: { shut: 1.0, period: 1.8 }, cw: 90, aw: 85, c2: true }; // probe Z34n (mean 12.5: 33 to 34 stays in order)
export const n34 = (k = K34) => [
  // two steps up, two mouths that wear plain shadow
  screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: RAMP(),
    traps: [plain(0, 20, k.aw || 70, 250, k.a), plain(1, 10, k.aw ? k.aw - 5 : 65, 400, k.a)],
    hint: 'Two steps up. The shadow looks kind. Count.'
  }),
  // a friendly Biter carries you to the shelf, a plain mouth waits there
  screen('bridge', {
    gap: [260, 700], light: [330, 90], zone: Z(130, 26, 700, 120), blocks: SLAB_ROOF(),
    traps: [biter(0, 60, 100, 290, { yawn: true, carry: { from: 330, to: 470 }, shut: 1.2, period: 2.4 }), plain(1, 40, k.bw2 || 110, 480, k.b)],
    hint: 'Ride the first mouth. The second one is not friendly.'
  }),
  // a peak: low, high, low. The outer mouths bite in plain shadow, the one on the peak only yawns
  screen('bridge', {
    gap: [240, 730], light: [330, 90], zone: ZONE, blocks: PEAK(),
    traps: [plain(0, 40, k.cw || 70, 250, k.c), ...(k.cy ? [biter(1, 40, 60, 340, { yawn: true, shut: 1.0, period: 2 })] : []), plain(2, 40, k.cw || 70, 440, k.c)],
    hint: 'A peak between two dips. The shadow looks kind. Count.'
  })
];

/* ---------- 35 The Belly ---------- */
export const K35 = { variant: 'two', bw: 110, shut: 1.0, period: 1.7, two: true, one: 'shelf', tw: 120, tshut: 1.0, tperiod: 1.8 }; // probe Z35z: Q35m plus ONE mouth on a shelf-and-slab screen (mean 11.15, give-up <=0.7%, window 300, tracker wins)
export const n35 = (k = K35) => [screen('bridge', {
  gap: [240, 720], light: [330, 90], zone: ZONE, blocks: STAIRS(),
  traps: [biter(0, 30, 100, 250, { shut: k.shut || 1.1, period: k.period || 2 }), biter(2, 30, k.bw || 100, 400, { shut: k.shut || 1.1, period: k.period || 2 })],
  ...(k.drip ? { drips: [{ x: k.drip, period: k.dperiod || 2.8, delay: 0.6 }] } : {}),
  hint: 'The throat narrows. The teeth close one step after another.'
}),
// a high shelf over a long low slab: the first mouth closes on the shelf, the second on the slab, one step behind
...(k.two ? [screen('bridge', {
  gap: [250, 700], light: [330, 90], zone: Z(130, 26, 700, 120), blocks: DROP2(),
  traps: [
    ...(k.one === 'slab' ? [] : [biter(0, 60, k.tw || 90, 255, { shut: k.tshut || 1.0, period: k.tperiod || 1.8 })]),
    ...(k.one === 'shelf' ? [] : [biter(1, 70, k.tw2 || k.tw || 90, 420, { shut: k.tshut || 1.0, period: k.tperiod || 1.8 })]),
    ...(k.tf || []).map(([b, at, w, r]) => faller(b, at, w, r))
  ],
  hint: 'The first teeth are on the shelf. The next are waiting below.'
})] : [])];

/** Extra Fallers on a level's ORIGINAL screens: { screenIndex: [[block, at, warn, rest], ...] }. */
const withFallers = (s, o) => (o ? s.map((x, i) => (o[i] ? { ...x, traps: [...(x.traps || []), ...o[i].map(([b, at, w, r]) => faller(b, at, w, r))] } : x)) : s);

export const ADDED = {
  25: (s, k = {}) => n25(s, { ...K25, ...k }),
  26: (s, k = {}) => insNew(...n26({ ...K26, ...k }))(withFallers(s, k.o ?? K26.o)),
  28: (s, k = {}) => insNew(...n28({ ...K28, ...k }))(s),
  34: (s, k = {}) => insNew(...n34({ ...K34, ...k }))(withFallers(s, k.o ?? K34.o)),
  35: (s, k = {}) => insNew(...n35({ ...K35, ...k }))(withFallers(s, k.o ?? K35.o))
};

/* ---------- Chapter 8 additions (used by drafts/chapter8.js) ---------- */
const BS = (k) => ({ shut: k.shut, period: k.period });
const B8 = (b, bx, bw, at, k) => biter(b, bx, bw, at, { ...BS(k), warn: 0.6 });

/** 36 Lights Out: a locked blackout over mouths on a tower-and-slab, and a blind drag under a Faller and a mouth. */
export const n36 = (k) => [
  { ...screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: TOWER(),
    traps: [B8(0, 20, 30, 250, k), B8(1, 100, 120, 430, k)],
    hint: 'The light sticks in the dark. Set it before the sputter.'
  }), dark: [{ from: 400, to: 400 + k.nlock, lock: true }] },
  { ...screen('bridge', {
    gap: [250, 700], light: [330, 90], zone: Z(130, 26, 700, 110), blocks: HILO(),
    traps: [faller(0, 330, k.fw || 0.6, 330), B8(1, 40, k.mw || 100, 400, k)],
    hint: 'Drag by ear. The slab is cracked.'
  }), dark: [{ from: 355, to: 355 + k.nblind, blind: true }] }
];

/** 37 Memory: lightning over two mouths on a zigzag; a dark Ghost under a right-hand light. */
export const n37 = (k) => [
  { ...screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: k.zw === 'flat' ? FLAT2() : k.zw === 'wave' ? WAVE() : k.zw ? ZIGW() : ZIG(),
    traps: [B8(0, k.zbx0 || (k.zw === 'flat' ? 70 : k.zw ? 45 : 20), k.z0 || 50, k.za0 || 250, { ...k, ...(k.zk || {}) }), B8(k.zw === 'flat' ? 1 : 2, k.zbx1 || (k.zw === 'flat' ? 60 : k.zw ? 40 : 10), k.z1 || 55, k.za1 || 440, { ...k, ...(k.zk || {}) })],
    hint: 'Lightning shows the zigzag. Two mouths wait in it.'
  }), dim: { after: 0.6, flash: { period: k.zper || k.fperiod, len: k.zlen || 0.3, delay: 0.9 } } },
  { ...screen('bridge', {
    gap: [260, 700], light: [600, 80], zone: Z(330, 26, 480, 110), blocks: RIGHT(),
    traps: [{ kind: 'ghost', block: 1, dark: true, at: k.gfrom - 105, warn: 0.6 }, B8(2, 20, k.gm || 100, 440, k)],
    hint: 'The middle step is only a ghost in the dark.'
  }), dark: [{ from: k.gfrom, to: k.gfrom + k.gw }] }
];

/** 38 Glow: the eyes are a lamp that hangs over the walker and ERASES shadow around the character (lamp `follow`, like 15.4).
 * It blinks (like 12): while the eyes are open a roof overhead shields the walker, so every stretch with no roof must be crossed
 * while the eyes are shut. The warning is the flicker before they open. */
export const eye = (k, y = 190) => lamp(0, y, { aim: 90, spread: k.es, follow: { dx: 0 }, at: k.eat, warn: 0.6, blink: { on: k.on, off: k.off, phase: k.ph } });
export const n38 = (k) => [
  // the eyes alone: a small low roof, then a long high one; open stretches at both ends
  screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: ARCH(),
    lamps: [eye(k)], hint: 'Your eyes glow and wipe out shadow. Cross the open stretch while they are shut.'
  }),
  // two holes on the steps and a cracking first step
  screen('bridge', {
    gap: [240, 730], light: [330, 90], zone: ZONE, blocks: STAIRS_GAP(),
    lamps: [eye({ ...k, on: k.on2, off: k.off2 })], traps: [faller(0, 330, 0.6, 260)],
    hint: 'Two open stretches. The eyes blink on their own clock. The first step cracks.'
  }),
  // a long roof that cracks, a long hole and a blind drag
  { ...screen('bridge', {
    gap: [250, 740], light: [330, 90], zone: ZONE, blocks: [block(280, 240, 300, 26), block(640, 230, 100, 26)],
    lamps: [eye({ ...k, on: k.on3, off: k.off3 })], traps: [faller(0, 330, 0.6, 275)],
    hint: 'A long open stretch. The dark hides your light; follow the hum. The long roof cracks.'
  }), dark: [{ from: 350, to: 520, blind: true }] },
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
    traps: [biter(0, 70, 115, 250, { ...mk, shut: 1.0, period: 1.8 }), biter(1, 75, 115, 400, { ...mk, shut: 1.0, period: 1.8 })]
  }),
  dark: [{ from: 380, to: 540, silent: true, blind: true }]
});

/** 40: the drop. A high perch (the Lamp Eater's body) cracks as the walker passes `at` and falls; where it lands it casts the last
 * bridge. The light zone is low enough that the first block's shadow cannot reach the last stretch (checked by calculation: without
 * the fallen body the screen cannot be crossed). */
export const drop40 = (k) => ({
  ...screen('bridge', {
    gap: [240, 740], light: [330, 60], zone: Z(130, 26, 700, 70),
    blocks: [block(290, 244, k.b0w || 120, 26), k.hi ? block(470, 0, 200, 24) : block(470, 176, 200, 30)],
    traps: [k.hi ? faller(1, k.hat, 0.6, k.hrest) : faller(1, k.dropAt, 0.6, 300), ...(k.dropBiter ? [B8(0, 20, k.dropBiter, 250, k)] : [])],
    hint: 'It has bitten through its own perch. Where it lands, its body casts the last bridge.'
  }),
  ...(k.dropLure ? { eater: [{ x: k.dropLure, y: 60, r: 100, mode: 'lure', period: k.eperiod, delay: 0.4 }], decoys: [{ x: k.dropLure, y: 60 }] } : {}),
  exitX: 825
});

/** 40, before the drop: a long first tread and two steps up. The Eater lures to a loose lamp (phase 2's lesson), a mouth waits on the
 * tread and the top step cracks: three hazards that all ask for a different thing from the light. */
export const x40 = (k) => ({
  ...screen('bridge', {
    gap: [240, 720], light: [330, 90], zone: ZONE, blocks: TERRACE(),
    traps: [B8(0, 70, k.x40bw || 100, 250, k), ...(k.x40f ? [faller(2, 520, 0.6, 290)] : [])],
    hint: 'Three steps up. The loose lamp is bait, the tread has teeth, the top step will not hold.'
  }),
  eater: [{ x: 500, y: 100, r: k.near, mode: 'lure', period: k.eperiod, delay: 0.4 }], decoys: [{ x: 500, y: 100 }]
});
