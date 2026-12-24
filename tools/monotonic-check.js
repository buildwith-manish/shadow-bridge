// Difficulty must not fall from one level to the next. Pure functions, no file access.
// Used by `node tools/verify.js report`; reasons for the numbers are in docs/progress/monotonic.md.

export const MIN_DROP = 0.5; // mean deaths; smaller drops are never reported
export const SIGMAS = 2; // and a drop must also exceed this many standard errors of the difference
const BOT = 80; // the medium bot

/** { mean, se } of the medium bot's deaths per run, or null without data. */
function stats(d) {
  const list = d && d.deathsList && d.deathsList[BOT];
  if (!list || !list.length) return null;
  const n = list.length;
  const mean = list.reduce((s, v) => s + v, 0) / n;
  const variance = n > 1 ? list.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1) : 0;
  return { mean, se: Math.sqrt(variance / n) };
}

/**
 * bot: { levelId: merged bot data }. ids: the levels to check; dev: ids to leave out.
 * Returns [{ from, to, fromMean, toMean, drop, allowed }] for every pair of neighbouring levels
 * where level `to` = `from` + 1 is easier by more than the tolerance. Levels without data are
 * skipped here: the other PASS RULES already fail them as MISSING.
 */
export function findDips({ bot, ids, dev = [] }) {
  const inScope = new Set(ids.filter((id) => !dev.includes(id)));
  const dips = [];
  for (const from of [...inScope].sort((a, b) => a - b)) {
    const to = from + 1;
    if (!inScope.has(to)) continue;
    const a = stats(bot[from]);
    const b = stats(bot[to]);
    if (!a || !b) continue;
    const drop = a.mean - b.mean;
    const allowed = Math.max(MIN_DROP, SIGMAS * Math.hypot(a.se, b.se));
    if (drop > allowed) dips.push({ from, to, fromMean: a.mean, toMean: b.mean, drop, allowed });
  }
  return dips;
}

export function dipMessage(d) {
  return `level ${d.to}: monotonic: medium bot mean ${d.toMean.toFixed(2)} deaths is easier than level ${d.from} (${d.fromMean.toFixed(2)}): drop ${d.drop.toFixed(2)}, allowed ${d.allowed.toFixed(2)}`;
}
