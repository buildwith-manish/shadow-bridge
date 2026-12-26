// Candidate screens for tools/c6search.js. r(a, b, step) is a seeded pick. lo/hi: medium-bot mean deaths wanted on the screen.
import { block, faller, ghost, screen, stone } from '../src/data/sections.js';

const gapOf = (r) => [r(230, 300), r(660, 740)];
const zoneOf = (r, h0 = 110, h1 = 140) => ({ x: 130, y: 26, w: 700, h: r(h0, h1, 2) });
const bar = (r, x0, x1, y0 = 200, y1 = 290, w0 = 90, w1 = 220) => block(r(x0, x1), r(y0, y1, 2), r(w0, w1), 26);
const lightOf = (r) => [r(200, 560), r(70, 120, 2)];

export const CANDIDATES = {
  // gravity flip alone: no trap
  '28.1': { lo: 0.4, hi: 1.6, make: (r) => screen('bridge', { ceil: true, gap: gapOf(r), light: lightOf(r), zone: zoneOf(r), blocks: [bar(r, 270, 400), bar(r, 420, 560)] }) },
  // reversed controls and a Faller, on the ceiling
  '28.2': { lo: 1.2, hi: 2.4, make: (r) => screen('bridge', { ceil: true, flip: { x: true }, gap: gapOf(r), light: lightOf(r), zone: zoneOf(r), blocks: [bar(r, 270, 400), bar(r, 420, 560)], traps: [faller(1, r(340, 440, 5), 0.7, r(290, 340))] }) },
  // reflection and a Ghost, on the ceiling
  '28.3': { lo: 1.2, hi: 2.6, make: (r, rng) => screen('bridge', { ceil: true, gap: [r(250, 310), r(650, 740)], light: [r(450, 620), r(60, 110, 2)], zone: { x: 370, y: 26, w: r(390, 420), h: r(110, 130, 2) },
    blocks: [bar(r, 270, 420, 220, 290), bar(r, 420, 560, 190, 290), ...(rng.range(0, 1) < 0.5 ? [bar(r, 600, 660, 180, 280, 60, 140)] : [])],
    traps: [ghost(r(0, 1, 1), { at: r(300, 440, 5), warn: 0.7 })], mirror: { x: 810, y0: r(140, 180), y1: r(280, 310) } }) },
  // shy stone under reversed controls, on the ceiling
  '28.4': { lo: 1.2, hi: 2.4, make: (r) => screen('bridge', { ceil: true, flip: { x: true }, gap: gapOf(r), light: lightOf(r), zone: zoneOf(r), blocks: [stone(r(250, 340), r(240, 280, 2), r(150, 220), 26), bar(r, 460, 580, 200, 260, 100, 200)] }) },
  // the turning mirror alone, normal gravity: nothing else happens
  '28.5': { lo: 0.8, hi: 2.4, window: 300, make: (r) => screen('bridge', { gap: [r(250, 310), r(640, 720)], light: [r(420, 580), r(60, 110, 2)], zone: { x: r(300, 390), y: 26, w: 340, h: r(100, 130, 2) },
    blocks: [bar(r, 280, 400, 220, 290, 160, 260), bar(r, 560, 640, 180, 290, 60, 160)], mirror: { x: 810, y0: 160, y1: 300, turn: { amp: r(10, 24, 2), period: r(4, 6, 1) } } }) }
};
