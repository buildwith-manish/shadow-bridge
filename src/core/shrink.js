/* Chapter 7: Shrinking lamp. The light's reach fades as the walker goes and is restored on passing a lantern.
 * A pure function of the walker's x, so the game and the bots agree. s = { min, over, lanterns: [x] }. */
export function lampReach(s, full, start, x) {
  const last = s.lanterns.reduce((a, l) => (l <= x && l > a ? l : a), start);
  const k = Math.min(1, Math.max(0, (x - last) / s.over));
  return full - (full - s.min) * k;
}
