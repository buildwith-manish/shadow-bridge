import { screen, withExit, level, block, drift } from './sections.js';

/* =====================================================================
 * LEVELS (data). Each level is a list of screens built from sections.
 *
 * These are the 5 levels the repo started with, ported to the new screen
 * format. They are the test bed for the bots in phase 2 and are replaced
 * by the real chapter 1 (LEVELS.md) in phase 3.
 * ===================================================================== */

export const LEVELS = [
  level({
    id: 1, title: 'First Cast',
    hint: 'Drag anywhere to move the light and line up the shadow across the gap, then press GO.'
  }, [
    withExit(screen('slab', {
      gap: [280, 680], light: [215, 112], at: [350, 250, 260, 28]
    }), 825)
  ]),

  level({
    id: 2, title: 'Parallax Twin',
    hint: 'Higher blocks shift their shadows faster. Overlap both shadows into one bridge.'
  }, [
    withExit(screen('pair', {
      gap: [270, 690], light: [180, 125],
      low: [275, 275, 165, 26], high: [425, 190, 165, 26]
    }), 845)
  ]),

  level({
    id: 3, title: 'Gilded Cage',
    hint: 'The light is confined to the frame. Cast angled shadows all the way across.'
  }, [
    withExit(screen('bridge', {
      gap: [195, 765], light: [178, 162],
      zone: { x: 150, y: 52, w: 215, h: 132 },
      blocks: [block(235, 270, 110, 25), block(330, 205, 98, 25), block(498, 270, 118, 25)]
    }), 850)
  ]),

  level({
    id: 4, title: 'Drifting Monolith',
    hint: 'Align the light and let the gliding block connect the path. Time your GO!'
  }, [
    withExit(screen('bridge', {
      gap: [200, 760], light: [225, 118],
      blocks: [
        block(255, 270, 145, 25),
        block(412, 208, 136, 25, drift('x', 56, 0.72, 1.9)),
        block(560, 270, 145, 25)
      ]
    }), 848)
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
