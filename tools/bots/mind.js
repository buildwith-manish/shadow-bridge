import { CONFIG } from '../../src/config.js';
import { castsShadow, lampLit, lampShadows } from '../../src/core/game.js';
import { blockCorners } from '../../src/geometry.js';

/* =====================================================================
 * WHAT A PLAYER CAN SEE (used by the human-like bot)
 *
 * A person does not run polygon maths. They see where a shadow lands on
 * the ground line and judge how far under it their feet are. This is
 * that judgement: project the block's corners from the light onto the
 * ground and take the span. It is close to the engine but not the same
 * code on purpose, so the bot can misjudge by a few units like a person.
 * ===================================================================== */

const G = CONFIG.BRIDGE_Y;

/** [a, b] ground span of a block's shadow for a light at (lx, ly), or null (light not above the block). */
export function groundSpan(lx, ly, b) {
  const corners = blockCorners(b); // a spinning block: the corners where they are now
  if (corners.some((c) => ly >= c.y - 1)) return null;
  const xs = corners.map((c) => lx + ((c.x - lx) * (G - ly)) / (c.y - ly));
  let a = Math.min(...xs);
  let c = Math.max(...xs);
  const dy = G - ly;
  if (dy >= CONFIG.LIGHT_RANGE) return null;
  const reach = Math.sqrt(CONFIG.LIGHT_RANGE * CONFIG.LIGHT_RANGE - dy * dy);
  a = Math.max(a, lx - reach);
  c = Math.min(c, lx + reach);
  return c > a ? [a, c] : null;
}

export const MARGIN_CAP = 24;

/** How safely x is under a shadow: depth inside the best span, capped. Negative = distance outside. */
export function margin(spans, x) {
  let best = -80;
  for (let i = 0; i < spans.length; i++) {
    const s = spans[i];
    if (!s) continue;
    const m = Math.min(x - s[0], s[1] - x);
    if (m > best) best = m;
  }
  return Math.min(best, MARGIN_CAP);
}

/** Worst margin over a list of ground points for a light at (lx, ly) and these blocks. */
export function windowScore(lx, ly, blocks, xs, lamps = null) {
  const spans = blocks.map((b) => (castsShadow(b, lx, ly) ? groundSpan(lx, ly, b) : null)); // ghosts it has noticed
  let worst = MARGIN_CAP;
  for (let i = 0; i < xs.length; i++) {
    let m = margin(spans, xs[i]);
    // a second lamp: lit ground is plain to see (an orange strip), so it counts as no shadow at all;
    // a helper lamp's shadow is a bridge. `lamps[i]` is what the bot expects at the moment it reaches xs[i].
    if (lamps && lamps[i] && lamps[i].length) {
      if (lamps[i].some((L) => !L.helps && lampLit(L, blocks, xs[i]))) m = -30;
      else if (m < 0 && lamps[i].some((L) => L.helps && lampShadows(L, blocks, xs[i]))) m = 12;
    }
    if (m < worst) worst = m;
  }
  return worst;
}
