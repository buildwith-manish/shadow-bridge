// Usage: node tools/windows.js --level N [--screen K] [--min 150] [--first 300] [--out DIR]
//        node tools/windows.js --list HASHES.json [--first 300] [--min 150] [--out FILE]
// --screen K measures only screen K (1-based) and writes DIR/windows-N-sK.json. --list writes one entry
// {level, screen, required} per screen of every level in HASHES.json ids, for the workflow's job matrix.
// Safe timing window of every timed hazard on every screen of one level (see tools/bots/window.js).
// A screen needs a window of at least --min ms, and at least --first ms on the first screen (in level order)
// where that kind of hazard appears. Writes DIR/windows-N.json. Exit code 1 when a screen is too tight or cannot be measured.
// Lines that end in "<-- tight" are the ones that failed (the workflow greps for it).
import fs from 'node:fs';
import path from 'node:path';
import { loadLevels } from './ci/layout.js';
import { hazardsOf, measureWindow, WINDOW_SLACK, WINDOW_STEP } from './bots/window.js';

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1];
};
const level = Number(arg('--level', 0));
const MIN = Number(arg('--min', 150));
const FIRST = Number(arg('--first', 300));
const out = arg('--out', '');
const only = Number(arg('--screen', 0)); // 0 = every screen
const list = arg('--list', '');
if (!list && (!Number.isInteger(level) || level < 1)) {
  console.error('usage: node tools/windows.js --level N [--min 150] [--first 300] [--out DIR]');
  process.exit(2);
}

const all = await loadLevels();
// level order: shipped levels by their position in the list, then the dev levels
const target = all.find((l) => l.id === level);
if (!list && !target) {
  console.error(`level ${level} not found`);
  process.exit(2);
}

// which hazard kinds were already on a screen before this one?
const seen = new Set();
const firstKinds = new Map(); // "levelId:screen" -> kinds that appear here for the first time
for (const l of all) {
  l.def.screens.forEach((s, i) => {
    const h = hazardsOf(s);
    const fresh = [...h.kinds, ...h.unknown].filter((k) => !seen.has(k));
    for (const k of fresh) seen.add(k);
    firstKinds.set(`${l.id}:${i}`, fresh);
  });
}

if (list) {
  const { ids } = JSON.parse(fs.readFileSync(list, 'utf8'));
  const rows = ids.flatMap((id) => all.find((l) => l.id === id).def.screens.map((s, i) => (
    { level: id, screen: i + 1, required: (firstKinds.get(`${id}:${i}`) || []).length ? FIRST : MIN })));
  const text = JSON.stringify(rows) + '\n';
  if (out) fs.writeFileSync(out, text);
  else process.stdout.write(text);
  process.exit(0);
}
if (only && !(Number.isInteger(only) && only >= 1 && only <= target.def.screens.length)) {
  console.error(`level ${level} has no screen ${only}`);
  process.exit(2);
}

const res = { level, dev: target.dev, min: MIN, first: FIRST, slack: WINDOW_SLACK, stepMs: Math.round(WINDOW_STEP * 1000), screens: [], pass: true };
console.log(`level ${level} "${target.title}": safe timing windows (need >= ${MIN} ms, >= ${FIRST} ms where a hazard first appears)`);
target.def.screens.forEach((s, i) => {
  if (only && i + 1 !== only) return;
  const h = hazardsOf(s);
  const fresh = firstKinds.get(`${level}:${i}`) || [];
  const row = { screen: i + 1, id: s.id || `s${i + 1}`, hazards: [...h.kinds, ...h.unknown], firstAppearance: fresh, timed: false, required: fresh.length ? FIRST : MIN };
  if (h.unknown.length) {
    row.timed = true;
    row.unmeasured = h.unknown;
    row.pass = false;
    console.log(`  screen ${i + 1}: trap(s) ${h.unknown.join(', ')} are not measurable by this tool yet  <-- tight (unmeasured)`);
  } else {
    const m = measureWindow(target.def, i);
    if (!m.timed) {
      row.pass = true;
      console.log(`  screen ${i + 1} (${row.id}): no timed hazard, no window to measure`);
    } else {
      Object.assign(row, { timed: true, periodS: m.periodS, samples: m.samples, feasible: m.feasible, unbounded: m.unbounded, widthMs: m.unbounded ? null : m.widthMs, runs: m.runs });
      row.pass = m.unbounded || m.widthMs >= row.required;
      const w = m.unbounded ? 'unbounded (every GO clock works)' : `${m.widthMs} ms (longest of ${m.runs.length} runs, ${m.feasible}/${m.samples} GO clocks work)`;
      console.log(`  screen ${i + 1} (${row.id}): ${h.kinds.join('+')} window ${w}, needs ${row.required} ms${fresh.length ? ' (first appearance of ' + fresh.join(', ') + ')' : ''}${row.pass ? '' : '  <-- tight'}`);
    }
  }
  if (!row.pass) res.pass = false;
  res.screens.push(row);
});

if (out) {
  fs.mkdirSync(path.resolve(out), { recursive: true });
  fs.writeFileSync(path.join(path.resolve(out), `windows-${level}${only ? `-s${only}` : ''}.json`), JSON.stringify(res) + '\n');
}
console.log(`level ${level}: windows ${res.pass ? 'OK' : 'TOO TIGHT'}`);
process.exit(res.pass ? 0 : 1);
