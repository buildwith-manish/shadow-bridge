import { biterPhase, mouthOf } from '../../src/core/biter.js';
import { CONFIG } from '../../src/config.js';
import { castsShadow, lampLit, lampReaches, lampShadows, reflections } from '../../src/core/game.js';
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
export function groundSpan(lx, ly, b, G = CONFIG.BRIDGE_Y) { // G: the height walked on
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

/** Portals (chapter 5): standing in one ring, the shadow of the same spot in the other ring holds you up. A person sees the
 * bracket on the ground and the copy of the shadow there; it counts only as far from the ring's edge as the shadow is deep. */
function marginPortal(spans, x, portals) {
  let m = margin(spans, x);
  for (const p of portals) {
    for (const [from, to] of [[p.b, p.a], [p.a, p.b]]) {
      const d = Math.abs(x - from);
      if (d <= p.r) m = Math.max(m, Math.min(margin(spans, to + (x - from)), p.r - d));
    }
  }
  return m;
}

/** Worst margin over a list of ground points for a light at (lx, ly) and these blocks. `portals`: the screen's rings, if any. */
export function windowScore(lx, ly, blocks, xs, lamps = null, portals = null, mirrors = null, hollow = false, upper = null, parked = null) {
  // hollow: your own shadow is drawn as not solid, so it counts for nothing
  const cast = (x, y) => blocks.map((b) => (!hollow && castsShadow(b, x, y) ? groundSpan(x, y, b) : null)); // ghosts it has noticed
  // twin lamps: either lamp's shadow holds, and each lamp answers for its own mouths (as step() does)
  const lights = parked ? [[lx, ly], [parked.x, parked.y]] : [[lx, ly]];
  const spans = lights.map(([x, y]) => cast(x, y));
  let worst = MARGIN_CAP;
  for (let i = 0; i < xs.length; i++) {
    let m = -80;
    for (let k = 0; k < lights.length; k++) {
      let own = portals && portals.length ? marginPortal(spans[k], xs[i], portals) : margin(spans[k], xs[i]);
      // chapter 7: a mouth it has learned. Where it will be shut when the feet get there, that patch is no ground.
      for (const b of blocks) {
        if (!b.biter || biterPhase(b.biter, xs[i]) !== 'shut') continue;
        const s = groundSpan(lights[k][0], lights[k][1], mouthOf(b));
        if (s) own = Math.min(own, Math.max(s[0] - xs[i], xs[i] - s[1], -30));
      }
      m = Math.max(m, own);
    }
    if (upper) m = Math.min(m, margin(blocks.map((b) => (castsShadow(b, lx, ly) ? groundSpan(lx, ly, b, upper.y) : null)), xs[i])); // the walker above needs it too
    // a second lamp: lit ground is plain to see (an orange strip), so it counts as no shadow at all;
    // a helper lamp's shadow is a bridge. `lamps[i]` is what the bot expects at the moment it reaches xs[i].
    if (lamps && lamps[i] && lamps[i].length) {
      // level 50: the figure's own light cannot erase the figure's shadow
      const kept = blocks.some((b) => b.figure && castsShadow(b, lx, ly) && margin([groundSpan(lx, ly, b)], xs[i]) >= 0);
      if (lamps[i].some((L) => !L.helps && !(kept && L.figure) && lampLit(L, blocks, xs[i]))) m = -30;
      else if (m < 0 && lamps[i].some((L) => L.helps && lampShadows(L, blocks, xs[i]))) m = 12;
    }
    // a mirror's reflection goes where this light would put it. `mirrors[i]` is what the bot expects at xs[i].
    if (mirrors && mirrors[i]) {
      for (const L of reflections(mirrors[i], lx, ly)) {
        if (!L.helps) { if (lampLit(L, blocks, xs[i])) m = -30; }
        else if (lampReaches(L, xs[i])) { // the reflected shadow is seen on the ground like any shadow
          m = Math.max(m, margin(blocks.map((b) => (castsShadow(b, L.x, L.y) ? groundSpan(L.x, L.y, b) : null)), xs[i]));
        }
      }
    }
    if (m < worst) worst = m;
  }
  return worst;
}
