/* Level 35 draft, "The Belly". NOT imported by the game. Screen 2 is waiting for the owner's choice of rule. */
import { block, drift, screen } from '../sections.js';

const breath = (amp) => drift('y', amp, 1.2); // one breath for the whole bridge
export const breathe = (amp = 18) => screen('bridge', {
  gap: [270, 690], light: [330, 90],
  blocks: [block(330, 236, 150, 26, breath(amp)), block(500, 228, 140, 26, breath(amp))]
});
const bite = (b, at, bw) => ({ kind: 'biter', block: b, bx: 30, bw, at, warn: 0.6, shut: 0.9, period: 2.2 });
export const teeth = (bw = 70) => screen('bridge', {
  gap: [240, 720], light: [330, 90],
  blocks: [block(290, 240, 140, 26), block(440, 228, 140, 26), block(590, 240, 110, 26)],
  traps: [bite(0, 250, bw), bite(1, 360, bw), bite(2, 470, Math.min(bw, 80))]
});
export const sneezeScreen = (near = 70) => screen('bridge', {
  gap: [240, 720], light: [300, 70], blocks: [block(330, 240, 120, 28)],
  traps: [{ kind: 'biter', block: 0, bx: 10, bw: 90, at: 260, warn: 0.6, shut: 1, period: 2, yawn: true, sneeze: { near, from: 340, to: 730 } }]
});
