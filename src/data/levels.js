import { screen, withExit, level, block, faller, plate, runner, ghost, rail, lunge } from './sections.js';

/* =====================================================================
 * LEVELS (data). Each level is a list of screens built from sections.
 * Chapter 1 of LEVELS.md: "First Steps (Fallers)". Chapter 2: "Liars (Ghosts)".
 * ===================================================================== */

export const LEVELS = [
  level({
    id: 1, title: 'First Cast',
    hint: 'Drag anywhere to move the light, then press GO.'
  }, [
    screen('slab', { gap: [280, 680], light: [215, 112], at: [350, 250, 260, 28], hint: 'Cast one shadow across the gap, then press GO.' }),
    withExit(screen('bridge', {
      gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(398, 262, 164, 24)], hint: 'Too wide for a still light. Keep moving it as you walk.'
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
      gap: [240, 680], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 126 },
      blocks: [block(300, 230, 110, 26), block(480, 250, 160, 26)],
      traps: [faller(0, 450, 1.0, 320)]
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
      gap: [280, 670], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 104 },
      blocks: [block(352, 206, 136, 26)],
      traps: [faller(0, 320, 1.0, 266)], hint: ''
    }),
    screen('bridge', {
      gap: [230, 680], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 122 },
      blocks: [block(310, 236, 120, 26), block(420, 220, 120, 26), block(590, 246, 100, 26)],
      traps: [faller(0, 260, 1.0, 300), faller(1, 385, 1.0, 290)]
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
      gap: [240, 740], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 98 },
      blocks: [block(440, 220, 170, 26), block(410, 242, 120, 26)],
      traps: [faller(0, 270, 1.0, 350, false)], hint: ''
    }),
    withExit(screen('bridge', {
      gap: [280, 690], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 96 },
      blocks: [block(426, 234, 78, 26), block(476, 218, 78, 26)],
      traps: [faller(1, 560, 1.0, 298)]
    }), 830)
  ]),

  level({
    id: 5, title: 'Rockfall Hall',
    hint: 'Everything here is loose.'
  }, [
    screen('bridge', {
      gap: [230, 730], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 94 },
      blocks: [block(280, 242, 130, 26), block(430, 242, 130, 26), block(580, 242, 130, 26)],
      traps: [faller(0, 225), faller(1, 335), faller(2, 445)]
    }),
    screen('bridge', {
      gap: [260, 730], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 128 },
      blocks: [block(280, 238, 180, 26), block(430, 204, 100, 26)],
      traps: [faller(1, 325, 1.0, 334)], hint: ''
    }),
    withExit(screen('bridge', {
      gap: [220, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 108 },
      blocks: [block(270, 246, 140, 26), block(420, 246, 140, 26), block(570, 246, 140, 26)],
      traps: [faller(0, 210), faller(1, 320), faller(2, 430)]
    }), 800, runner(720, 860))
  ]),

  level({
    id: 6, title: 'See-Through',
    hint: 'No shadow, no bridge.'
  }, [
    screen('bridge', {
      gap: [300, 660], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(150, 215, 150, 26), block(365, 250, 230, 28)],
      traps: [ghost(0)], hint: 'One of these throws no shadow.'
    }),
    screen('bridge', {
      gap: [240, 700], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(290, 250, 160, 26), block(455, 232, 55, 26), block(520, 185, 150, 26)],
      traps: [ghost(1)]
    }),
    withExit(screen('bridge', {
      gap: [230, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(270, 250, 160, 26), block(420, 215, 120, 26), block(540, 195, 150, 26)],
      traps: [ghost(1)]
    }), 830)
  ]),

  level({
    id: 7, title: 'Late Liar',
    hint: 'It was solid a moment ago.'
  }, [
    screen('bridge', {
      gap: [260, 690], light: [215, 112], blocks: [block(340, 240, 240, 26)]
    }),
    screen('bridge', {
      gap: [240, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(300, 250, 200, 26), block(590, 190, 140, 26)],
      traps: [ghost(0, { at: 330 })]
    }),
    withExit(screen('bridge', {
      gap: [240, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(290, 245, 200, 26), block(560, 200, 150, 26)],
      traps: [ghost(0, { at: 340 }), ghost(1, { at: 340, solid: true })]
    }), 830)
  ]),

  level({
    id: 8, title: 'Crack and Fade',
    hint: 'Some fall. Some fade. One slides.'
  }, [
    screen('railAlone'),
    screen('bridge', {
      gap: [260, 700], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(290, 240, 150, 26), block(450, 240, 80, 26), block(540, 195, 150, 26)],
      traps: [faller(0, 320, 0.9, 320), ghost(1)]
    }),
    screen('bridge', {
      gap: [260, 710], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(300, 240, 170, 26), block(480, 245, 140, 26), rail(600, 185, 130, 26, 500)],
      traps: [faller(0, 340, 0.9, 320), ghost(1)]
    }),
    withExit(screen('bridge', {
      gap: [250, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(280, 245, 160, 26), block(440, 215, 150, 26), block(590, 195, 140, 26)],
      traps: [ghost(0, { at: 300 }), faller(1, 370, 0.9, 290), ghost(2, { at: 450 })]
    }), 830)
  ]),

  level({
    id: 9, title: 'Honest Ghost',
    hint: 'Do not believe everything you see. Or read.'
  }, [
    screen('bridge', {
      gap: [280, 690], light: [215, 112], blocks: [{ ...block(340, 250, 240, 28), flicker: true }]
    }),
    screen('bridge', {
      gap: [280, 690], light: [480, 150], zone: { x: 130, y: 26, w: 700, h: 150 },
      blocks: [block(350, 250, 250, 28)], traps: [ghost(0, { near: 150 })]
    }),
    withExit(screen('bridge', {
      gap: [270, 700], light: [215, 112], sign: { x: 195, text: 'LEFT ONE IS FAKE' },
      blocks: [block(330, 245, 240, 28), block(600, 200, 150, 26)], traps: [ghost(1)]
    }), 830)
  ]),

  level({
    id: 10, title: 'The Mimic',
    hint: 'A copy has no shadow.'
  }, [
    // phase 1: two blocks drop, one of them a copy
    screen('bridge', {
      gap: [260, 690], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 }, boss: { x: 480, y: 70 },
      blocks: [block(350, 150, 200, 26), block(580, 150, 130, 26)],
      traps: [faller(0, 270, 0.9, 250, false), faller(1, 270, 0.9, 250, false), ghost(1)]
    }),
    // phase 2: three blocks, each cracked, fall after their marks
    screen('bridge', {
      gap: [220, 750], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 108 }, boss: { x: 480, y: 70 },
      blocks: [block(270, 246, 140, 26), block(420, 246, 140, 26), block(570, 246, 140, 26)],
      traps: [faller(0, 220, 0.9), faller(1, 320, 0.9), faller(2, 430, 0.9)]
    }),
    // phase 3: the Mimic hides as a fourth block; wait for it to lunge
    withExit(screen('bridge', {
      gap: [230, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(270, 250, 160, 26), block(455, 232, 70, 26), block(540, 195, 150, 26), block(150, 200, 60, 26)],
      traps: [lunge(1, 3.0, 420)]
    }), 830)
  ])
];

export default LEVELS;
