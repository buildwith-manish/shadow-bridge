/* Level 34 draft, "Good Dog". NOT imported by the game until verify passes. */
import { block, screen } from '../sections.js';

const one = (trap) => screen('bridge', {
  gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)],
  traps: [{ kind: 'biter', block: 0, bx: 60, bw: 140, at: 290, warn: 0.6, shut: 1.2, period: 2.4, ...trap }]
});
export const YAWN = one({ yawn: true });
export const CARRY = one({ yawn: true, carry: { from: 380, to: 600 } });
export const SPIT = one({ spit: true });
export const PLAIN = one({ plain: true, warn: 1 });
