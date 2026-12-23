/* Ladder rules for the bot report (interpretation chosen in docs/progress/levels.md, items 18 and 19).
 * rows: [{ id, chapter: { deaths: [lo, hi] } | null, medianDeaths, flags: [], notes: [] }]
 * Adds to row.flags and row.notes. */

const f1 = (v) => (Math.round(v * 10) / 10).toString();

export function ladderFlags(rows) {
  const inLadder = rows.filter((r) => r.chapter);
  for (const r of inLadder) {
    const [lo, hi] = r.chapter.deaths;
    r.target = `${lo}-${hi}`;
    if (r.medianDeaths > hi * 1.5) r.flags.push(`OVER TARGET: median ${f1(r.medianDeaths)} > ${f1(hi * 1.5)} (1.5 x top of ${lo}-${hi})`);
    else if (r.medianDeaths < lo) r.notes.push(`below target ${lo}-${hi}`);
  }
  for (const r of inLadder) {
    const back = inLadder.find((x) => x.id === r.id - 2);
    if (back && r.medianDeaths < back.medianDeaths - 1) {
      r.flags.push(`EASIER THAN LEVEL ${back.id}: median ${f1(r.medianDeaths)} vs ${f1(back.medianDeaths)}`);
    }
  }
  return rows;
}
