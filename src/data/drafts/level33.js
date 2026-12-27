/* Level 33 draft. NOT imported by the game: move into levels.js once all 4 screens are verified. */
import { block, screen } from '../sections.js';

// 1. the Shrinking lamp alone: as the reach fades, bring the light lower; the lantern restores it
export const SHRINK_INTRO = {
  ...screen('bridge', { gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)] }),
  shrink: { min: 260, over: 220, lanterns: [480] }
};
