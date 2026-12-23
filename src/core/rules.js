/* Pure scoring rules (LEVELS.md core rules). */

/** 3 stars for 0-2 deaths, 2 for 3-6, 1 for finishing. */
export function starsForDeaths(deaths) {
  if (deaths <= 2) return 3;
  if (deaths <= 6) return 2;
  return 1;
}
