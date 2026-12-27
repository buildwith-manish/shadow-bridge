/* Level 33 draft. NOT imported by the game: move into levels.js once all 4 screens are verified. */
import { block, lamp, screen } from '../sections.js';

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

// 2. a second lamp blinks briefly; the Biter sleeps while it is lit
export const DOZE = screen('bridge', {
  gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)],
  lamps: [lamp(900, 60, { aim: 0, spread: 5, blink: { on: 0.8, off: 2, phase: 0 } })],
  traps: [{ kind: 'biter', block: 0, bx: 60, bw: 140, at: 290, warn: 0.6, shut: 1.4, period: 2, doze: 0 }]
});

// 3. a Biter under the turning mirror
export const MIRROR_BITER = screen('bridge', {
  gap: [310, 670], light: [460, 84], zone: { x: 380, y: 26, w: 340, h: 128 },
  blocks: [block(380, 242, 240, 26), block(610, 182, 160, 26)],
  mirror: { x: 810, y0: 160, y1: 300, turn: { amp: 22, period: 6 } },
  traps: [{ kind: 'biter', block: 0, bx: 60, bw: 90, at: 330, warn: 0.6, shut: 0.9, period: 1.8 }]
});
