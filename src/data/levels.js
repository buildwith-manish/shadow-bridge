import { screen, withExit, level, block, faller, plate, runner } from './sections.js';

/* =====================================================================
 * LEVELS (data). Each level is a list of screens built from sections.
 * Chapter 1 of LEVELS.md: "First Steps (Fallers)".
 * ===================================================================== */

export const LEVELS = [
  level({
    id: 1, title: 'First Cast',
    hint: 'Drag anywhere to move the light, then press GO.'
  }, [
    screen('slab', { gap: [280, 680], light: [215, 112], at: [350, 250, 260, 28], hint: 'Cast one shadow across the gap, then press GO.' }),
    withExit(screen('bridge', {
      gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(380, 262, 200, 24)], hint: 'Too wide for a still light. Keep moving it as you walk.'
    }), 825)
  ]),

  level({
    id: 2, title: 'Loose Stone',
    hint: 'Cracked corners are worth watching.'
  }, [
    screen('bridge', {
      gap: [280, 680], light: [215, 112], blocks: [{ ...block(350, 250, 260, 28), cracked: true }]
    }),
    withExit(screen('bridge', {
      gap: [240, 740], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 120 },
      blocks: [block(340, 220, 90, 26), block(470, 210, 120, 26)],
      traps: [faller(0, 320, 1.0, 320)]
    }), 825)
  ]),

  level({
    id: 3, title: 'Domino',
    hint: 'Stones fall. Plates move things.'
  }, [
    screen('bridge', {
      gap: [300, 680], spawnX: 200, light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(370, 180, 200, 28)], traps: [plate(0, 215, 270)], hint: 'Step on the plate and watch the block.'
    }),
    screen('bridge', {
      gap: [240, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 120 },
      blocks: [block(420, 180, 150, 26)], traps: [faller(0, 230, 1.0, 280)], hint: ''
    }),
    screen('bridge', {
      gap: [250, 750], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 100 },
      blocks: [block(260, 244, 120, 26), block(400, 244, 120, 26), block(540, 244, 120, 26)],
      traps: [faller(0, 240), faller(1, 390)]
    }),
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112],
      blocks: [block(330, 250, 290, 28), block(160, 180, 70, 24)], traps: [faller(1, 340)]
    }), 820)
  ]),

  level({
    id: 4, title: 'Trust Issues',
    hint: 'Not every crack means what it says.'
  }, [
    screen('bridge', {
      gap: [280, 680], light: [215, 112], blocks: [{ ...block(350, 250, 260, 28), cracked: true }]
    }),
    screen('bridge', {
      gap: [240, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 120 },
      blocks: [block(420, 180, 150, 26)], traps: [faller(0, 290, 1.0, 280, false)], hint: ''
    }),
    withExit(screen('bridge', {
      gap: [240, 740], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 104 },
      blocks: [block(300, 250, 200, 26), block(520, 240, 160, 26)],
      traps: [faller(1, 440, 1.0, 300)]
    }), 830)
  ]),

  level({
    id: 5, title: 'Rockfall Hall',
    hint: 'Everything here is loose.'
  }, [
    screen('bridge', {
      gap: [230, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 86 },
      blocks: [block(300, 240, 130, 26), block(440, 240, 130, 26), block(580, 240, 130, 26)],
      traps: [faller(0, 205), faller(1, 355), faller(2, 505)]
    }),
    screen('bridge', {
      gap: [240, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 120 },
      blocks: [block(420, 180, 150, 26)], traps: [faller(0, 240, 1.0, 280)], hint: ''
    }),
    withExit(screen('bridge', {
      gap: [250, 750], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 108 },
      blocks: [block(250, 250, 140, 26), block(380, 250, 140, 26), block(510, 250, 140, 26)],
      traps: [faller(0, 230), faller(1, 365), faller(2, 500)]
    }), 800, runner(720, 860))
  ])
];

export default LEVELS;
