/* Chapter 7, level 35: drips inside the mouth. A drip hangs from a fixed spot for `warn` seconds, then falls; while the
 * falling strand touches the light, the light is out. A pure function of the respawn clock, so the game and bots agree.
 * d = { x, period, delay, warn }. */
export const DRIP = { R: 22, LEN: 60, SPEED: 260 };

/** Where each drip is: resting (nothing to see), hanging (the warning), or falling with its lower end at `head`. */
export function dripStates(drips, clock) {
  return drips.map((d) => {
    const k = clock - d.delay;
    if (k < 0) return { x: d.x, hang: false, head: null };
    const t = k % d.period;
    if (t < d.warn) return { x: d.x, hang: true, grow: t / d.warn, head: null };
    return { x: d.x, hang: false, head: (t - d.warn) * DRIP.SPEED };
  });
}

/** Is a light at world (lx, ly) being touched by a falling drip? */
export const wet = (states, lx, ly) => states.some((s) => s.head != null && Math.abs(lx - s.x) <= DRIP.R && ly <= s.head && ly >= s.head - DRIP.LEN);
