// Usage: node tools/report.js [--seeds 200] [levelId ...]
// Runs the three bots on every level and writes docs/bot-report.md.
// Solver: replays the saved routes (tests/routes). Run `npm run solve` first when a level changed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_LEVELS_FOR_TOOLS } from './levels.js';
import { chapterOf } from '../src/data/chapters.js';
import { levelHash } from './bots/hash.js';
import { loadRoutes, routesOf } from './bots/routes-io.js';
import { replayLevel, replayScreen } from './bots/route.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';
import { ladderFlags } from './ladder.js';
import { lazyFollow, lazyStill } from './bots/lazy.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const seedsArg = args.indexOf('--seeds');
const SEEDS = seedsArg >= 0 ? Number(args[seedsArg + 1]) : 200;
const only = args.filter((a) => /^\d+$/.test(a)).map(Number);
const levels = ALL_LEVELS_FOR_TOOLS.filter((l) => !only.length || only.includes(l.id));
const SLACK_MIN = 30; // LEVELS.md "loose, comfortable dragging": about 15 CSS px on a phone

const median = (a) => {
  if (!a.length) return NaN;
  const s = a.slice().sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const sl = (v) => (v == null ? '-' : v >= 60 ? '>=60' : String(v));
const f1 = (v) => (Number.isFinite(v) ? (Math.round(v * 10) / 10).toString() : '-');

/* ---------- one level ---------- */
function runLevel(lv) {
  const ch = chapterOf(lv.id);
  const row = { id: lv.id, title: lv.title, screens: lv.screens.length, chapter: ch, flags: [], notes: [] };

  // 1. solver: saved routes, replayed through step()
  const saved = loadRoutes(lv.id);
  if (!saved) {
    row.solvable = 'unproven';
    row.flags.push('NO ROUTES (run npm run solve)');
  } else if (saved.levelHash !== levelHash(lv)) {
    row.solvable = 'stale';
    row.flags.push('STALE ROUTES (level changed, run npm run solve)');
  } else {
    const routes = routesOf(saved);
    const perScreen = lv.screens.map((_, i) => {
      const r = routes.find((x) => x.screen === i);
      const meta = saved.screens[i];
      const rep = r ? replayScreen(lv, i, r) : { ok: false };
      return { ok: rep.ok, slack: meta.slack, needsMovement: meta.needsMovement };
    });
    const whole = replayLevel(lv, routes);
    row.solvable = perScreen.every((s) => s.ok) && whole.mode === 'VICTORY' && whole.deaths === 0 ? 'yes' : 'no';
    row.perScreen = perScreen;
    row.minSlack = Math.min(...perScreen.map((s) => s.slack));
    row.needsMovement = perScreen.map((s) => s.needsMovement);
    row.routeSeconds = whole.time;
    if (row.solvable === 'no') row.flags.push('UNSOLVED (route replay failed)');
    if (row.minSlack < SLACK_MIN) {
      const worst = perScreen.findIndex((s) => s.slack === row.minSlack) + 1;
      row.flags.push(`TIGHT: screen ${worst} slack ${row.minSlack} < ${SLACK_MIN}`);
    }
  }

  // 2. human-like bot, seeded attempts
  const runs = [];
  for (let i = 1; i <= SEEDS; i++) runs.push(playBot(lv, createHuman(lv.id * 100000 + i)));
  row.attempts = runs.length;
  row.winRate = runs.filter((r) => r.won).length / runs.length;
  row.deathsAll = runs.map((r) => r.deaths);
  row.medianDeaths = median(row.deathsAll);
  row.p90Deaths = pct(row.deathsAll, 0.9);
  row.maxDeaths = Math.max(...row.deathsAll);
  row.stuck = runs.filter((r) => r.stuck).length;
  row.softlock = runs.filter((r) => r.softlock).length;
  row.timeouts = runs.filter((r) => r.timeout).length;
  row.medianTime = median(runs.filter((r) => r.won).map((r) => r.seconds));
  const perScreenDeaths = lv.screens.map((_, i) => runs.reduce((a, r) => a + r.deathsByScreen[i], 0) / runs.length);
  row.meanDeathsByScreen = perScreenDeaths;
  let w = 0;
  perScreenDeaths.forEach((d, i) => { if (d > perScreenDeaths[w]) w = i; });
  row.worstScreen = { index: w + 1, id: lv.screens[w].id || `s${w + 1}`, meanDeaths: perScreenDeaths[w] };
  if (row.stuck) row.flags.push(`STUCK: ${row.stuck}/${SEEDS} human-like attempts gave up`);
  if (row.softlock) row.flags.push(`SOFT-LOCK: ${row.softlock}/${SEEDS} attempts made no progress`);
  if (row.timeouts) row.flags.push(`TIMEOUT: ${row.timeouts}/${SEEDS} attempts hit the time cap`);

  // 3. lazy bots (deterministic: if the first death repeats, they never get past it)
  row.lazy = [lazyStill, lazyFollow].map((mk) => {
    const bot = mk();
    const r = playBot(lv, bot, { deathCapPerScreen: 10, maxSeconds: 300 });
    return { name: bot.name, won: r.won, furthest: r.furthest + 1, deaths: r.deaths };
  });
  const lazyWins = row.lazy.filter((l) => l.won).map((l) => l.name);
  if (lazyWins.length) {
    row.flags.push(lv.id === 1 || !ch ? `lazy passes (${lazyWins.join(', ')}), allowed here` : `LAZY PASSES: ${lazyWins.join(', ')}`);
  }
  return row;
}

/* ---------- markdown ---------- */
function markdown(rows) {
  const out = [];
  out.push('# Bot report');
  out.push('');
  out.push(`Generated by \`npm run report\`. Seeded and repeatable: the same code and data give the same report.`);
  out.push(`Human-like attempts per level: ${SEEDS}.`);
  out.push('');
  out.push('## How to read it');
  out.push('');
  out.push('- **Solvable**: the solver bot proved every screen. Its saved routes were replayed through the real `step()` just now: each screen, then the whole level in one run, 0 deaths.');
  out.push(`- **Slack**: how far (units) the finger can be off the route at all times and the route still wins. Verified by replay (8 fixed and 8 circling offsets). The search stops at 60, so ">=60" means 60 or more. Rule: at least ${SLACK_MIN} (about 15 CSS px on a phone).`);
  out.push('- **Needs movement**: a light that never moves cannot cross that screen.');
  out.push('- **Human-like bot**: 200-300 ms late view of the world, about 10 decisions a second, slow shaky finger, judges shadows by eye, looks 0.5 s ahead, remembers where it fell. Deaths are counted over a whole level, first try, deaths never end the run.');
  out.push('- **Lazy bots**: `still` presses GO and holds still. `follow` presses GO and drags the light along with the walker at the starting height. Both are deterministic, so they get 10 deaths on a screen and are then counted as failed.');
  out.push('- **Stuck**: the human-like bot died 30 times on one screen and gave up. **Soft-lock**: 60 s of game time with no GO, death, checkpoint or win.');
  out.push('- Target = "Target deaths, first try" of the level\'s chapter in LEVELS.md. Levels 1-5 here are the old test levels, so they use the chapter 1 target.');
  out.push('- Flags: **OVER TARGET** = median above 1.5 x the top of the target range. **EASIER THAN LEVEL n-2** = median more than 1 death below the level two before. These two rules are the interpretation chosen in `docs/progress/levels.md` items 18 and 19.');
  out.push('');
  out.push('## Summary');
  out.push('');
  out.push('| Level | Screens | Solvable | Min slack | Needs movement | Human win rate | Median deaths | P90 | Target | Worst screen (mean deaths) | Stuck | Soft-lock | Median time (s) | Lazy still | Lazy follow |');
  out.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const lz = (n) => { const l = r.lazy.find((x) => x.name === n); return l.won ? 'WINS' : `fails (screen ${l.furthest})`; };
    out.push(`| ${r.id} ${r.title} | ${r.screens} | ${r.solvable} | ${sl(r.minSlack)} | ${r.needsMovement ? r.needsMovement.map((b) => (b ? 'yes' : 'no')).join('/') : '-'} | ${Math.round(r.winRate * 100)}% | ${f1(r.medianDeaths)} | ${f1(r.p90Deaths)} | ${r.target || '-'} | ${r.worstScreen.index} ${r.worstScreen.id} (${f1(r.worstScreen.meanDeaths)}) | ${r.stuck} | ${r.softlock} | ${f1(r.medianTime)} | ${lz('lazy-still')} | ${lz('lazy-follow')} |`);
  }
  out.push('');
  const flagged = rows.filter((r) => r.flags.length);
  out.push('## Flags');
  out.push('');
  if (!flagged.length) out.push('None.');
  for (const r of flagged) {
    out.push(`- **Level ${r.id} ${r.title}**`);
    for (const f of r.flags) out.push(`  - ${f}`);
  }
  out.push('');
  const noted = rows.filter((r) => r.notes.length);
  out.push('## Notes (not flags)');
  out.push('');
  if (!noted.length) out.push('None.');
  for (const r of noted) out.push(`- Level ${r.id} ${r.title}: ${r.notes.join('; ')}`);
  out.push('');
  out.push('## Per level');
  out.push('');
  for (const r of rows) {
    out.push(`### ${r.id}. ${r.title}`);
    out.push('');
    if (r.perScreen) {
      out.push('| Screen | Solver replay | Slack | Needs movement | Human mean deaths |');
      out.push('|---|---|---|---|---|');
      r.perScreen.forEach((s, i) => out.push(`| ${i + 1} | ${s.ok ? 'ok' : 'FAILED'} | ${sl(s.slack)} | ${s.needsMovement ? 'yes' : 'no'} | ${f1(r.meanDeathsByScreen[i])} |`));
    } else {
      out.push(`Solver: ${r.solvable}.`);
    }
    out.push('');
    out.push(`Human-like: wins ${Math.round(r.winRate * 100)}%, deaths median ${f1(r.medianDeaths)}, p90 ${f1(r.p90Deaths)}, max ${r.maxDeaths}. Median completion ${f1(r.medianTime)} s of game time (route-perfect run: ${f1(r.routeSeconds)} s). ${r.notes.join('; ')}`);
    out.push('');
  }
  const changes = path.join(root, 'docs/level-changes.md');
  out.push('## Level changes made because of this report');
  out.push('');
  out.push(fs.existsSync(changes) ? fs.readFileSync(changes, 'utf8').trim() : 'None yet.');
  out.push('');
  return out.join('\n');
}

const rows = [];
for (const lv of levels) {
  const t0 = Date.now();
  const r = runLevel(lv);
  rows.push(r);
  console.log(`level ${lv.id} "${lv.title}": solvable ${r.solvable}, median deaths ${f1(r.medianDeaths)}, win ${Math.round(r.winRate * 100)}%, flags ${r.flags.length}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
}
ladderFlags(rows);
if (!only.length) {
  fs.writeFileSync(path.join(root, 'docs/bot-report.md'), markdown(rows));
  console.log('wrote docs/bot-report.md');
} else {
  console.log('partial run (level ids given): docs/bot-report.md not written');
}
const hard = rows.some((r) => r.flags.some((f) => /^(UNSOLVED|NO ROUTES|STALE|STUCK|SOFT-LOCK|TIMEOUT|LAZY PASSES)/.test(f)));
for (const r of rows) for (const f of r.flags) console.log(`  FLAG level ${r.id}: ${f}`);
process.exitCode = hard ? 1 : 0;
