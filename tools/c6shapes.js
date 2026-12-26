// Candidate screens for tools/c6search.js. r(a, b, step) is a seeded pick. lo/hi: medium-bot mean deaths wanted on the screen.
import { block, faller, ghost, moth, screen, slider, stone } from '../src/data/sections.js';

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
    traps: [ghost(r(0, 1, 1), { at: r(300, 440, 5), warn: 0.7 })], mirror: { x: 810, y0: r(140, 200), y1: r(260, 310), helps: rng.range(0, 1) < 0.7 } }) },
  // shy stone under reversed controls, on the ceiling
  '28.4': { lo: 1.2, hi: 2.4, make: (r) => screen('bridge', { ceil: true, flip: { x: true }, gap: gapOf(r), light: lightOf(r), zone: zoneOf(r), blocks: [stone(r(250, 340), r(240, 280, 2), r(150, 220), 26), bar(r, 460, 580, 200, 260, 100, 200)] }) },
  // the turning mirror alone, normal gravity: nothing else happens
  '28.5': { lo: 0.8, hi: 2.4, window: 300, make: (r) => screen('bridge', { gap: [r(250, 310), r(640, 720)], light: [r(420, 580), r(60, 110, 2)], zone: { x: r(300, 390), y: 26, w: 340, h: r(100, 130, 2) },
    blocks: [bar(r, 280, 400, 220, 290, 160, 260), bar(r, 560, 640, 180, 290, 60, 160)], mirror: { x: 810, y0: 160, y1: 300, turn: { amp: r(10, 24, 2), period: r(4, 6, 1) } } }) },
  // a silver frame, normal controls, and a Faller
  '29.1': { lo: 1.4, hi: 2.6, make: (r) => screen('bridge', { frame: true, gap: gapOf(r), light: lightOf(r), zone: zoneOf(r), blocks: [bar(r, 270, 400), bar(r, 420, 560)], traps: [faller(1, r(330, 450, 5), 0.7, r(290, 340))] }) },
  // no frame; the hands reverse after the sound cue
  '29.2': { lo: 1.4, hi: 2.8, make: (r, rng) => screen('bridge', { flip: { x: true, from: r(330, 430, 5) }, gap: gapOf(r), light: lightOf(r), zone: zoneOf(r), blocks: [bar(r, 270, 380), bar(r, 420, 520), bar(r, 540, 620, 200, 290, 60, 130)], ...(rng.range(0, 1) < 0.5 ? { traps: [faller(1, r(420, 500, 5), 0.7, r(290, 340))] } : {}) }) },
  // the reflected shadow is solid, your own is not
  '29.3': { lo: 1.4, hi: 3.0, make: (r, rng) => screen('bridge', { hollow: true, gap: [r(280, 340), r(640, 740)], light: [r(520, 640), r(60, 100, 2)], zone: { x: r(440, 520), y: 26, w: 260, h: r(100, 130, 2) },
    blocks: [bar(r, 380, 480, 180, 260), bar(r, 560, 620, 260, 300, 100, 180), ...(rng.range(0, 1) < 0.4 ? [bar(r, 280, 420, 180, 280)] : [])], mirror: { x: 810, y0: r(140, 170), y1: r(290, 320), helps: true } }) },
  // a moth whose pull turns round inside the mirror zone
  '29.4': { lo: 1.4, hi: 2.8, make: (r, rng) => screen('bridge', { gap: gapOf(r), light: lightOf(r), zone: zoneOf(r, 110, 160), blocks: [bar(r, 270, 400), bar(r, 420, 560)],
    moths: [moth({ at: r(390, 470, 5), dir: rng.range(0, 1) < 0.5 ? 'right' : 'left', speed: r(60, 120), mirrorAt: r(300, 640) })] }) },
  // boss 1: the twin copies your light in reverse
  '30.1': { lo: 2.2, hi: 4.0, make: (r) => screen('bridge', { gap: [r(260, 320), r(640, 720)], light: lightOf(r), zone: zoneOf(r), blocks: [bar(r, 270, 400, 180, 290), bar(r, 420, 520, 180, 290), bar(r, 540, 640, 180, 290)],
    twin: { x: r(420, 540), at: r(300, 400, 5), warn: 0.7, spread: r(20, 40) }, boss: { x: 860, y: 90, kind: 'reflection' } }) },
  // boss 2: it walks above you
  '30.2': { lo: 2.2, hi: 4.0, make: (r, rng) => { const y = r(310, 345, 5); return screen('bridge', { upper: { y }, gap: [r(260, 330), r(620, 700)], light: lightOf(r), zone: zoneOf(r, 90, 130),
    blocks: [bar(r, 280, 420, 170, y - 50, 120, 260), bar(r, 440, 600, 170, y - 50, 120, 260)], ...(rng.range(0, 1) < 0.5 ? { traps: [faller(1, r(360, 460, 5), 0.7, y - 40)] } : {}) }); } },
  // boss 3: it attacks your blocks (pointing first); lead its body to the mirror and cross its shadow
  '30.3': { lo: 2.2, hi: 4.0, make: (r, rng) => { const min = r(360, 440); const max = r(560, 640); return screen('bridge', { gap: [r(260, 320), r(690, 750)], light: lightOf(r), zone: { x: 130, y: 26, w: 650, h: r(100, 130, 2) },
    blocks: [bar(r, 270, 380, 220, 290), bar(r, 420, 500, 200, 280), { ...slider(min, r(220, 260, 2), r(110, 150), 30, min, max), twinBody: true }],
    traps: [ghost(0, { at: r(300, 380, 5), warn: 0.7 }), faller(1, r(420, 500, 5), 0.7, r(300, 340))], boss: { x: 860, y: 90, kind: 'reflection' },
    ...(rng.range(0, 1) < 0.5 ? { mirror: { x: 810, y0: 160, y1: 300, helps: true } } : {}) }); } }
};
