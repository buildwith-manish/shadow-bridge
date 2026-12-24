// Warns about authored levels with no row in docs/progress/bots-results.md. A reminder, not a gate: always exits 0.
// The file holds the latest verify.yml run only, so a scoped run makes the levels outside it show up here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Level ids that have a row in the results table. Other tables (level identity) do not count. */
export function verifiedIds(md) {
  const ids = new Set();
  let inTable = false;
  for (const line of md.split('\n')) {
    if (/^\|\s*Level\s*\|\s*Solvable\s*\|/.test(line)) inTable = true;
    else if (!line.startsWith('|')) inTable = false;
    else if (inTable) {
      const m = line.match(/^\|\s*(\d+)\b/);
      if (m) ids.add(Number(m[1]));
    }
  }
  return ids;
}

/** Ids of `levels` with no results row, dev levels left out, ascending. */
export function unverified(levels, md, devLevels) {
  const done = verifiedIds(md);
  const dev = new Set(devLevels.map((l) => l.id));
  return levels.map((l) => l.id).filter((id) => !dev.has(id) && !done.has(id)).sort((a, b) => a - b);
}

async function main() {
  const { ALL_LEVELS_FOR_TOOLS } = await import('../levels.js');
  const { DEV_LEVELS } = await import('../../src/data/dev-levels.js');
  const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs/progress/bots-results.md');
  const md = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const ids = unverified(ALL_LEVELS_FOR_TOOLS, md, DEV_LEVELS);
  if (ids.length) console.log(`::warning title=unverified levels::levels ${ids.join(', ')} are authored but have never been run through verify.yml`);
  else console.log('every level has a row in bots-results.md');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => console.log(`::warning title=unverified levels::check could not run: ${String((e && e.message) || e).split('\n')[0]}`));
}
