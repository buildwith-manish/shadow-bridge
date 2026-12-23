import { screen, withExit, level, block, drift, faller, plate, runner } from './sections.js';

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
      gap: [240, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 114 },
      blocks: [block(330, 200, 100, 26), block(470, 200, 150, 26)],
      traps: [faller(0, 340, 1.0, 300)]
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
      gap: [220, 740], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 114 },
      blocks: [block(270, 246, 140, 26), block(410, 246, 140, 26), block(550, 246, 140, 26)],
      traps: [faller(0, 230), faller(1, 360)]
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
    id: 5, title: 'Eclipse Sanctum',
    hint: 'As the centre prism rises closer to the light, its shadow blooms wider.'
  }, [
    withExit(screen('bridge', {
      gap: [195, 765], light: [775, 155],
      zone: { x: 585, y: 52, w: 220, h: 122 },
      blocks: [
        block(344, 270, 118, 25),
        block(524, 228, 110, 25, drift('y', 30, 0.72, 1.7)),
        block(614, 270, 112, 25)
      ]
    }), 852)
  ])
];

export default LEVELS;
