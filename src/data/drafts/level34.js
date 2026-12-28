/* Level 34 draft, "Good Dog". NOT imported by the game until verify passes. */
import { block, screen } from '../sections.js';

const fading = (s, min = 360) => ({ ...s, shrink: { min, over: 220, lanterns: [480] } }); // level 33's lamp again
const one = (trap) => screen('bridge', {
  gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)],
  traps: [{ kind: 'biter', block: 0, bx: 60, bw: 140, at: 290, warn: 0.6, shut: 1.2, period: 2.4, ...trap }]
});
export const YAWN = fading(one({ yawn: true }), 375); // the intro stays gentler
export const CARRY = fading(one({ yawn: true, carry: { from: 380, to: 600 } }));
const two = (first, second, bw) => screen('bridge', {
  gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
  blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)],
  traps: [[0, 70, 250, first], [1, 70, 400, second]].map(([b, bx, at, f]) => ({ kind: 'biter', block: b, bx, bw, at, warn: 0.6, shut: 1.1, period: 2, ...f }))
});
export const SPIT = two({ spit: true }, {}, 120);
export const PLAIN = two({ plain: true, warn: 0.8 }, { plain: true, warn: 0.8 }, 130);
