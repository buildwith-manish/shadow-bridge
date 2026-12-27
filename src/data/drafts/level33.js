/* Level 33 draft. NOT imported by the game: move into levels.js once all 4 screens are verified. */
import { block, screen } from '../sections.js';

// 1. the Shrinking lamp alone, then a Shy stone after the lantern: lower the light as the reach fades
export const SHRINK_INTRO = {
  ...screen('bridge', { gap: [240, 720], light: [380, 70], blocks: [block(280, 250, 220, 28), { ...block(520, 250, 160, 26), shy: {} }] }),
  shrink: { min: 260, over: 220, lanterns: [480] }
};

// 4. three staggered Biters on one rhythm: same shut and period, marks 120 apart
const bite = (block, at) => ({ kind: 'biter', block, bx: 50, bw: 70, at, warn: 0.6, shut: 0.8, period: 1.8 });
export const THREE_BITERS = screen('bridge', {
  gap: [240, 720], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
  blocks: [block(270, 240, 170, 26), block(420, 225, 170, 26), block(560, 240, 170, 26)],
  traps: [bite(0, 230), bite(1, 350), bite(2, 470)]
});
