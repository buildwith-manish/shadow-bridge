/* "Harder 2" pass (asked for by the project owner): levels 4-25 are made clearly harder, on top of levels.js and
 * hardened.js. Per screen: narrower blocks, faster clocks (about 30% less safe time), and a second hazard where
 * there was only one. Warning times and SHADOW_TOLERANCE are not touched. A mechanic's first teaching screen is
 * left as it was. To ease one screen, add it to EASE: { narrow: false, time: false, add: false } (any of them). */
import { CONFIG } from '../config.js';

/* Chapters this pass is switched on for. */
export const HARDER_CHAPTERS = new Set([1, 2, 3, 4, 5]);

export const TEACHING = new Set([
  '6.1', '7.2', '8.1', '9.1', '9.2', '10.3', '11.1', '11.2', '12.1', '13.1', '14.1', '14.2', '14.3', '15.4',
  '16.1', '17.1', '18.1', '19.1', '19.2', '19.4', '21.1', '22.1', '23.1', '23.5', '24.1'
]);

/* Eased after the routes and verify runs, only where the game could not be crossed fairly (see docs/progress/harder2.md):
 * BASE = the screen as it was before this pass (no narrowing, no faster clocks, no added hazard). The first group had no
 * solution or no bot could cross them; the others only keep their old block widths (narrow: false). */
const BASE = { narrow: false, time: false, add: false };
export const EASE = {
  '5.1': { narrow: false },
  '5.2': BASE,
  '5.3': { narrow: false },
  '6.2': BASE,
  '6.3': BASE,
  '10.1': BASE,
  '10.2': BASE,
  '11.3': { narrow: 0.94 },
  '12.2': { add: false, time: false },
  '13.3': { narrow: false },
  '15.2': BASE,
  '16.2': BASE,
  '16.3': { narrow: false },
  '17.2': BASE,
  '17.3': { narrow: false },
  '18.2': { narrow: false },
  '18.3': { time: false, narrow: false },
  '18.4': { time: false, narrow: false },
  '18.5': { time: false, narrow: false },
  '19.3': BASE,
  '20.1': BASE,
  '20.2': BASE,
  '20.3': { narrow: false },
  '21.2': { narrow: 0.94 },
  '21.3': BASE,
  '21.4': { narrow: false },
  '22.2': { narrow: false },
  '22.3': BASE,
  '22.4': { narrow: false },
  '23.2': { narrow: false },
  '23.3': { narrow: false },
  '23.4': BASE,
  '24.2': BASE,
  '24.3': BASE,
  '24.4': BASE,
  '25.1': { narrow: false },
  '25.2': BASE,
  '25.3': { narrow: false },
  '25.4': { narrow: false, time: false }
};

const WARN = [1.0, 0.9, 0.8, 0.8, 0.7];
const NARROW = [0.9, 0.88, 0.85, 0.85, 0.85];
const r3 = (v) => Math.round(v * 1000) / 1000;
const plain = (b) => !(b.shy || b.spin || b.rail || b.slide || b.motion || b.mothBody || b.sneeze || b.looksShy || b.flicker);

function narrow(b, f) {
  if (b.w < 55) return b;
  const w = Math.round(b.w * (b.w < 80 ? 0.92 : f));
  return { ...b, x: b.x + Math.round((b.w - w) / 2), w };
}

function faster(s) {
  const o = { ...s };
  o.blocks = s.blocks.map((b) => {
    if (b.spin) return { ...b, spin: { ...b.spin, period: r3((b.spin.period ?? CONFIG.SPIN_PERIOD) * 0.7) } };
    if (b.motion) return { ...b, motion: { ...b.motion, speed: r3(b.motion.speed * 1.4) } };
    if (b.shy) return { ...b, shy: { ...b.shy, speed: Math.round((b.shy.speed ?? CONFIG.SHY_SPEED) * 1.25) } };
    return b;
  });
  if (s.lamps) {
    o.lamps = s.lamps.map((l) => ({
      ...l,
      ...(l.blink ? { blink: { ...l.blink, off: r3(l.blink.off * 0.7) } } : {}),
      ...(l.sweep ? { sweep: { ...l.sweep, period: r3(l.sweep.period * 0.7) } } : {})
    }));
  }
  if (s.wind) {
    o.wind = {
      period: r3(s.wind.period * 0.7),
      gusts: s.wind.gusts.map((g) => ({ ...g, from: r3(g.from * 0.7), to: r3(g.to * 0.7) }))
    };
  }
  if (s.moths) {
    o.moths = s.moths.map((m) => (m.harmless ? m : {
      ...m,
      speed: Math.min(160, Math.round((m.speed ?? CONFIG.MOTH_PULL) * 1.2)),
      ...(m.flip ? { flip: r3(m.flip * 0.7) } : {})
    }));
  }
  return o;
}

/** How many hazards a screen has. Shy stones count as one mechanic, a harmless moth as none. */
export function hazardCount(s) {
  return (s.traps || []).length + (s.lamps || []).length + (s.moths || []).filter((m) => !m.harmless).length +
    (s.wind ? 1 : 0) + (s.blocks.some((b) => b.shy) ? 1 : 0) +
    s.blocks.filter((b) => b.spin || b.rail || b.slide || b.motion).length;
}

/* The second hazard: a Faller on a plain block that has no trap. Where there is no such block, a Ghost decoy
 * (chapter 2 on, after Ghosts are taught). */
function addHazard(s, chapter) {
  const taken = new Set((s.traps || []).map((t) => t.block));
  let pick = -1;
  s.blocks.forEach((b, i) => {
    if (plain(b) && !taken.has(i) && b.w >= 60 && b.x + b.w > s.gap.x0 - 60 && (pick < 0 || b.w > s.blocks[pick].w)) pick = i;
  });
  const traps = [...(s.traps || [])];
  if (pick >= 0) {
    const b = s.blocks[pick];
    const other = traps.find((t) => t.kind === 'faller');
    let at = s.gap.x0 + 40;
    if (other && Math.abs(other.at - at) < 80) at = Math.min(other.at + 110, s.gap.x1 - 80);
    traps.push({ kind: 'faller', block: pick, at, warn: WARN[chapter - 1], rest: Math.max(b.y + 10, Math.min(b.y + 40, 320)) });
    return { ...s, traps };
  }
  if (chapter < 2) return s;
  const w = 90;
  const x = Math.round((s.gap.x0 + s.gap.x1) / 2 - w / 2);
  /* In chapter 4 every trap must carry the chapter warning (a test checks it), so the decoy states it. */
  traps.push({ kind: 'ghost', block: s.blocks.length, ...(chapter === 4 ? { warn: WARN[chapter - 1] } : {}) });
  return { ...s, blocks: [...s.blocks, { x, y: 196, w, h: 24 }], traps };
}

export function harder(levelId, index, screen) {
  const chapter = Math.ceil(levelId / 5);
  const key = `${levelId}.${index + 1}`;
  if (levelId < 4 || !HARDER_CHAPTERS.has(chapter) || TEACHING.has(key)) return screen;
  const ease = EASE[key] || {};
  const single = hazardCount(screen) === 1;
  let s = ease.time === false ? screen : faster(screen);
  if (ease.narrow !== false) {
    const decoys = new Set((s.traps || []).filter((t) => t.kind === 'ghost' && t.at == null && t.near == null).map((t) => t.block));
    s = { ...s, blocks: s.blocks.map((b, i) => (decoys.has(i) ? b : narrow(b, ease.narrow || NARROW[chapter - 1]))) };
  }
  if (single && ease.add !== false && !screen.boss) s = addHazard(s, chapter);
  return s;
}
