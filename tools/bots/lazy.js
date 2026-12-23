/* =====================================================================
 * LAZY BOTS
 *
 * Two kinds of player who do not play: one who presses GO and holds still,
 * one who presses GO and drags the light along with the walker at a fixed
 * height. They never change what they do, so if a screen kills them once
 * it kills them every time. Both should fail every level after level 1.
 * ===================================================================== */

const WAIT = 0.5; // seconds in READY before pressing GO

/** Presses GO, never drags. */
export function lazyStill() {
  return {
    name: 'lazy-still',
    act(g) {
      if (g.mode === 'READY' && g.clock >= WAIT) return { go: true };
      return {};
    }
  };
}

/** Presses GO, then drags the light straight along with the walker, same height. */
export function lazyFollow() {
  return {
    name: 'lazy-follow',
    act(g) {
      if (g.mode === 'READY') return g.clock >= WAIT ? { go: true } : {};
      if (g.mode !== 'WALKING') return {};
      return { target: { x: g.walker.x - g.cam.x, y: g.level.screens[g.checkpoint].lightStart.y } };
    }
  };
}
