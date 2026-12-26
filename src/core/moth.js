import { CONFIG } from '../config.js';

/* =====================================================================
 * THE MOTH (chapter 5). Pure functions, no DOM, no clock, no randomness.
 *
 * A moth flies in (the warning, MOTH_WARN seconds, seen and heard), lands on the light and carries it: while a moth
 * sits on the light the light drifts in the moth's direction and the finger cannot steer it. It leaves when the
 * player SHAKES it off (wiggle the finger back and forth, see CONFIG.SHAKE_*), when the walker passes its `leaveAt`
 * mark (a lamp lures it away) or after `stay` seconds. Letting go (doing nothing) is a choice too: the carried
 * light goes exactly where the moth goes.
 *
 * Moth data (raw, screen-local):
 *   land      seconds on the respawn clock at which it lands (at least MOTH_WARN + 0.3, so the warning is seen)
 *   at        OR: a local x. It lands when the walker reaches it (so it does not depend on when GO was pressed) and is seen flying in
 *             MOTH_WARN earlier (the walker's x at that moment must still be right of the spawn point)
 *   dir       'up' | 'down' | 'left' | 'right' | 'upleft' | ... or [dx, dy]   which way it pulls
 *   speed     units/s (default MOTH_PULL)
 *   wobble    { amp, period }   a sideways wobble on top of the pull (units/s, seconds)
 *   flip      seconds           the pull turns around every `flip` seconds (alternating pulls)
 *   leaveAt   local x mark      it flies off when the walker passes it (the lamp that lures it)
 *   stay      seconds           it flies off by itself this long after landing
 *   fast      units/s           it does not land on a schedule: it lands MOTH_WARN after the light moved faster than this
 *   size      'small' | 'moth' | 'giant'   drawing only
 *   silent    true              no wing sound (the visible warning stays)
 *   lure      { x, y }          drawing only: the lamp it flies to when it leaves
 *   harmless  'circle' | 'leaf' | 'perch'   never touches the light. circle: flies round it. leaf: looks like a moth, is a
 *             leaf. perch: sits on block `perch` (hiding its crack) and flies off when that block's Faller starts.
 * ===================================================================== */

const R2 = Math.SQRT1_2;
const DIRS = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
  upleft: [-R2, -R2], upright: [R2, -R2], downleft: [-R2, R2], downright: [R2, R2]
};
export const MOTH_DIRS = Object.keys(DIRS);
export const MOTH_SIZES = ['small', 'moth', 'giant'];
export const MOTH_HARMLESS = ['circle', 'leaf', 'perch'];

/** Unit vector [x, y] of a direction name or [dx, dy], or null. */
export function dirOf(d) {
  if (typeof d === 'string') return DIRS[d] || null;
  if (Array.isArray(d) && d.length === 2 && d.every(Number.isFinite) && (d[0] || d[1])) {
    const n = Math.hypot(d[0], d[1]);
    return [d[0] / n, d[1] / n];
  }
  return null;
}

/** A moth's settings in world x, defaults filled in. `o` is the screen's origin. The landing clock is rounded to whole
 * 0.025 s (3 ticks), so a GO clock on that grid always lands it on a solver layer boundary. */
export function compileMoth(m, i, o, spawn = 0) {
  const v = dirOf(m.dir) || [0, -1];
  // `at`: it lands when the walker reaches this x (and is seen MOTH_WARN earlier), whatever time GO was pressed. The mark is moved a
  // hair under a whole number of 3-tick slices of walking, so it always lands on a layer boundary of the solver.
  const per = CONFIG.WALK_SPEED * CONFIG.DT * 3;
  const at = m.at != null ? spawn + per * Math.max(1, Math.round((o + m.at - spawn) / per)) - 0.1 : null;
  return {
    i,
    land: m.at != null ? null : Math.round((m.land != null ? m.land : 1.0) * 40) / 40,
    at,
    dir: { x: v[0], y: v[1] },
    speed: m.speed != null ? m.speed : CONFIG.MOTH_PULL,
    wobble: m.wobble ? { amp: m.wobble.amp, period: m.wobble.period } : null,
    flip: m.flip != null ? m.flip : null,
    leaveAt: m.leaveAt != null ? o + m.leaveAt : null,
    stay: m.stay != null ? m.stay : null,
    fast: m.fast != null ? m.fast : null,
    size: m.size || 'moth',
    silent: !!m.silent,
    lure: m.lure ? { x: o + m.lure.x, y: m.lure.y } : null,
    harmless: m.harmless || null,
    perch: m.perch != null ? m.perch : null,
    ...(m.mirrorAt != null ? { mirrorAt: m.mirrorAt } : {}), // screen-local x, like the light
    acts: !m.harmless
  };
}

/** Problems of one raw moth (a list of strings). `s` is the raw screen, `sp` its spawn x. */
export function validateMoth(m, s, sp) {
  const errs = [];
  if (!m || typeof m !== 'object') return ['not an object'];
  if (m.harmless != null && !MOTH_HARMLESS.includes(m.harmless)) errs.push(`harmless is one of ${MOTH_HARMLESS.join(', ')}`);
  if (m.size != null && !MOTH_SIZES.includes(m.size)) errs.push(`size is one of ${MOTH_SIZES.join(', ')}`);
  if (m.harmless == null && m.dir != null && !dirOf(m.dir)) errs.push('dir is a name or [dx, dy]');
  if (m.harmless == null && m.dir == null) errs.push('a moth that lands needs a dir');
  const fast = m.fast != null;
  if (fast && !(m.fast >= 150)) errs.push('fast needs a speed of at least 150');
  if (m.at != null && m.land != null) errs.push('land or at, not both');
  if (m.at != null && !(m.at >= sp + CONFIG.WALK_SPEED * CONFIG.MOTH_WARN + 3 && m.at < s.gap.x1 - 20)) errs.push('at is at least 0.7 s of walking after the spawn point (so it is seen first) and inside the gap');
  if (!fast && m.at == null && (m.harmless == null || m.harmless === 'leaf') && !(m.land >= CONFIG.MOTH_WARN + 0.3)) errs.push(`land is at least ${CONFIG.MOTH_WARN + 0.3} s, so the warning is on screen first`);
  if (m.speed != null && !(m.speed > 0 && m.speed <= 160)) errs.push('speed is 0-160');
  if (m.wobble && !(m.wobble.amp > 0 && m.wobble.period > 0)) errs.push('wobble needs amp and period');
  if (m.flip != null && !(m.flip > 0)) errs.push('flip needs seconds');
  if (m.leaveAt != null && !(m.leaveAt > sp && m.leaveAt < s.gap.x1)) errs.push('leaveAt must be between spawn and the gap end');
  if (m.stay != null && !(m.stay > 0)) errs.push('stay needs seconds');
  if (m.harmless && (m.dir != null && m.harmless !== 'leaf' && m.harmless !== 'circle')) errs.push('a perched moth has no pull');
  if (m.harmless === 'perch') {
    const b = s.blocks && s.blocks[m.perch];
    if (!b) errs.push('perch needs a block');
    else if (!(s.traps || []).some((t) => t.block === m.perch && t.kind === 'faller')) errs.push('perch: that block needs a Faller (the crack the moth hides)');
  }
  if (m.mirrorAt != null && !(m.mirrorAt > CONFIG.VIEW_X0 + 40 && m.mirrorAt < CONFIG.VIEW_X1 - 40)) errs.push('mirrorAt is a light position inside the view');
  if (m.harmless !== 'perch' && m.perch != null) errs.push('perch is only for harmless: "perch"');
  return errs;
}

/** The pull [vx, vy] (units/s) of a landed moth, `t` seconds after it landed. Alternating and wobbling pulls are pure functions of t. */
export function mothVelocity(m, t, lx) {
  let sg = m.flip ? (Math.floor(Math.max(0, t) / m.flip) % 2 === 0 ? 1 : -1) : 1;
  if (m.mirrorAt != null && lx >= m.mirrorAt) sg = -sg; // inside the mirror zone the pull is the other way round
  let vx = m.dir.x * m.speed * sg;
  let vy = m.dir.y * m.speed * sg;
  if (m.wobble) {
    const w = m.wobble.amp * Math.sin((2 * Math.PI * Math.max(0, t)) / m.wobble.period);
    vx += -m.dir.y * w;
    vy += m.dir.x * w;
  }
  return [vx, vy];
}

/** Has this landed moth left on its own (lured to its lamp, or its time is up)? Shaking is the game's state, not this. */
export function mothLeaves(m, landAt, clock, walkerX, walking) {
  if (m.leaveAt != null && walking && walkerX >= m.leaveAt) return true;
  if (m.stay != null && clock - landAt >= m.stay - 1e-9) return true;
  return false;
}

/** Is the moth sitting on the light at this clock (landed, the strict > keeps a landing on a layer boundary unambiguous)? */
export const mothLanded = (landAt, clock) => landAt != null && clock - landAt > 1e-6;
