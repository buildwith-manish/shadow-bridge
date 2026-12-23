import { screen, withExit, level, block } from './sections.js';

/* Dev-only levels. Not part of the shipped level list.
 * Open the game with ?dev=1 to see them after the normal levels. */

export const DEV_LEVELS = [
  level({
    id: 99, title: 'Dev Corridor',
    hint: 'Three screens. The camera follows you and every ledge is a checkpoint.'
  }, [
    // 1: one slab, easy
    screen('slab', { gap: [280, 680], light: [215, 112], at: [350, 250, 260, 28] }),
    // 2: wide gap, one block, light kept high: no single light spot covers the
    //    gap, so the light has to travel with the walker
    screen('bridge', {
      gap: [200, 760], light: [700, 100],
      zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(400, 262, 160, 24)]
    }),
    // 3: the first slab again, with a door
    withExit(screen('slab', { gap: [260, 700], light: [215, 112], at: [330, 250, 290, 28] }), 840)
  ])
];

export default DEV_LEVELS;
