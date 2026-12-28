/* Level 35, "The Belly". Final layout = tuning round 2 variant v14 (diag 52293882316). */
import { block, drift, screen } from '../sections.js';

const breath = drift('y', 24, 1.8); // one breath for the whole bridge
export const BREATHE = screen('bridge', {
  gap: [270, 690], light: [330, 90], blocks: [block(330, 236, 90, 26, breath), block(500, 228, 90, 26, breath)]
});
const long = { gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 }, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] };
const drips = (spots, period) => spots.map((x, i) => ({ x, period, delay: (i * period) / spots.length }));
/** Inside the mouth: only the light has to stay dry. */
export const wetScreen = (spots, period) => ({ ...screen('bridge', long), drips: drips(spots, period) });
/** Teeth close left to right. */
export const teeth = (bw) => screen('bridge', {
  ...long,
  traps: [[0, 250], [1, 400]].map(([b, at]) => ({ kind: 'biter', block: b, bx: 70, bw, at, warn: 0.6, shut: 1.1, period: 2 }))
});
/** The sneeze ride: the light zone is too high and narrow for shadow to reach the far side, so the walker must ride. */
export const sneeze = (spots, period, near = 70) => ({
  ...screen('bridge', {
    gap: [240, 720], light: [330, 100], zone: { x: 260, y: 60, w: 200, h: 150 }, blocks: [block(300, 240, 60, 28)],
    traps: [{ kind: 'biter', block: 0, bx: 5, bw: 50, at: 260, warn: 0.6, shut: 1, period: 2, yawn: true, sneeze: { near, from: 340, to: 730 } }]
  }),
  drips: drips(spots, period)
});

/* Final screens (round 2, variant v14): three drips at 2.4 s, mouths 115 wide, one drip at 3 s and tickle distance 115 on the ride. */
export const MOUTH_WET = wetScreen([360, 480, 580], 2.4);
export const TEETH = teeth(115);
export const SNEEZE_RIDE = sneeze([340, 400], 3, 115);
