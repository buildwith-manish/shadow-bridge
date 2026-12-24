// Where real play diverges from the medium bot. A report only: it changes no level, bot or threshold.
//   node tools/compare-real.js exports.jsonl [more.jsonl ...]   -> docs/progress/real-vs-bot.md
// Input: one export per line, as the game's export button produces it: {"anonId":"...","events":[...]}.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadLevels, REPO_ROOT } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed } from './bots/ci-bots.js';

// The "medium" profile, seeds and run count of playtest.js, so the band matches its numbers.
export const BOT_RUNS = 900;
const MEDIUM_MS = 80;
const SEED_BASE = 500000;
export const FEW = 10; // fewer real visits than this: too little to act on
export const MIN_REACHED = 20; // no quit rate for a screen that fewer sessions reached
export const QUIT_FLOOR = 0.2; // a quit rate under this is never an outlier

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
/** Nearest-rank percentile, the same pick for both sides; null when there is no data. */
export const pct = (a, p) => (a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : null);

/** Where b starts inside a such that the two agree to the end of one of them; -1 if nowhere. */
function joinAt(a, b) {
  for (let i = 0; i < a.length; i++) {
    let k = 0;
    while (i + k < a.length && k < b.length && a[i + k] === b[k]) k++;
    if (k === b.length || i + k === a.length) return i;
  }
  return -1;
}

/** An export holds everything recorded so far, so one player's exports overlap. Keeps each event once. */
function merge(a, b) {
  let i = joinAt(a, b);
  if (i >= 0) return a.slice(0, i).concat(b, a.slice(i + b.length));
  i = joinAt(b, a);
  if (i >= 0) return b.slice(0, i).concat(a, b.slice(i + a.length));
  return a.concat(b);
}

export function parseLogs(text) {
  const byId = new Map();
  let badLines = 0;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let d = null;
    try { d = JSON.parse(line); } catch (_) {}
    if (!d || typeof d.anonId !== 'string' || !Array.isArray(d.events)) { badLines++; continue; }
    const events = d.events.map((e) => JSON.stringify(e));
    byId.set(d.anonId, byId.has(d.anonId) ? merge(byId.get(d.anonId), events) : events);
  }
  return { players: [...byId.values()].map((list) => list.map((s) => JSON.parse(s))), badLines };
}

/** Screen visits from the event lists: Map "level.screen" -> { deaths: [], times: [], unfinished }. */
export function realStats(players) {
  const out = new Map();
  const get = (key) => {
    if (!out.has(key)) out.set(key, { deaths: [], times: [], unfinished: 0 });
    return out.get(key);
  };
  for (const events of players) {
    const open = new Map(); // screen not cleared yet -> deaths so far
    const giveUp = (key) => { const s = get(key); s.deaths.push(open.get(key)); s.unfinished++; open.delete(key); };
    for (const e of events) {
      if (!e) continue;
      if (e.type === 'session_start') { [...open.keys()].forEach(giveUp); continue; }
      const key = `${e.levelId}.${e.screen}`;
      // A count that goes back means the level was started afresh. level_abandoned is not used here:
      // an idle player who comes back carries on with the same count.
      if (e.type === 'screen_death') {
        const n = e.deaths_so_far_this_screen;
        if (open.has(key) && n <= open.get(key)) giveUp(key);
        open.set(key, n);
      } else if (e.type === 'screen_clear') {
        const n = e.deaths_on_this_screen;
        if (open.has(key) && n < open.get(key)) giveUp(key);
        open.delete(key);
        const s = get(key);
        s.deaths.push(n);
        s.times.push(e.seconds);
      }
    }
    [...open.keys()].forEach(giveUp);
  }
  return out;
}

/**
 * Who gave up where: Map "level.screen" -> { reached, quit }, counted in sessions.
 * level_abandoned has no screen, so it is the screen the player was on: the one of the last
 * screen_death, or the one after the last screen_clear. A session counts as quit only if nothing
 * more happens on that level afterwards (an idle player who comes back has not quit).
 */
export function quitStats(players) {
  const out = new Map();
  const get = (key) => {
    if (!out.has(key)) out.set(key, { reached: 0, quit: 0 });
    return out.get(key);
  };
  for (const events of players) {
    let levels = new Map(); // this session: levelId -> { at, seen: Set of screens, quitAt }
    const close = () => {
      for (const [levelId, l] of levels) {
        for (const s of l.seen) get(`${levelId}.${s}`).reached++;
        if (l.quitAt != null) get(`${levelId}.${l.quitAt}`).quit++;
      }
      levels = new Map();
    };
    for (const e of events) {
      if (!e) continue;
      if (e.type === 'session_start') { close(); continue; }
      if (!levels.has(e.levelId)) levels.set(e.levelId, { at: 1, seen: new Set(), quitAt: null });
      const l = levels.get(e.levelId);
      if (e.type === 'level_abandoned') {
        l.seen.add(l.at);
        l.quitAt = l.at;
        l.at = 1; // Restart and level change both start again from the first screen
        continue;
      }
      l.quitAt = null;
      if (e.type === 'screen_death') l.seen.add((l.at = e.screen));
      else if (e.type === 'screen_clear') { l.seen.add(e.screen); l.seen.add((l.at = e.screen + 1)); }
      else if (e.type === 'level_complete') l.at = 1;
    }
    close();
  }
  return out;
}

/** Lower end of the 95% Wilson interval of k out of n. */
function wilsonLow(k, n) {
  const z = 1.96, p = k / n;
  return (p + (z * z) / (2 * n) - z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
}

/** Fills in quit rates and notes, then puts the quit-rate outliers on top. */
function addQuits(rows, quits) {
  const of = (r) => quits.get(r.key) || { reached: 0, quit: 0 };
  const all = rows.reduce((t, r) => ({ reached: t.reached + of(r).reached, quit: t.quit + of(r).quit }), { reached: 0, quit: 0 });
  for (const r of rows) {
    const { reached, quit } = of(r);
    const others = all.reached - reached;
    r.reached = reached;
    r.quit = quit;
    r.quitRate = reached >= MIN_REACHED ? quit / reached : null;
    r.quitOutlier = r.quitRate != null && r.quitRate >= QUIT_FLOOR &&
      wilsonLow(quit, reached) > (others ? (all.quit - quit) / others : 0);
    const harder = r.flagged && r.gap > 0;
    r.note = r.quitOutlier
      ? (harder ? 'high abandonment and high deaths' : 'high abandonment, normal deaths: likely confusion')
      : (harder && r.quitRate != null ? 'high deaths, normal abandonment: likely a hard but understood trap' : '');
  }
  // sort() is stable: rows that are not outliers keep their order by deaths gap
  return rows.sort((a, b) => b.quitOutlier - a.quitOutlier || (a.quitOutlier ? b.quitRate - a.quitRate : 0));
}

/** Medium-bot deaths and clear time of every screen of a level: [{ deaths: [], times: [] }]. */
export function botStats(levelDef, runs = BOT_RUNS) {
  const screens = levelDef.screens.map(() => ({ deaths: [], times: [] }));
  for (let i = 0; i < runs; i++) {
    const bot = makeCiBot(MEDIUM_MS, ciSeed(levelDef.id, SEED_BASE, i));
    let start = 0;
    const timed = {
      act: (g) => bot.act(g),
      onEvents(evs, g) {
        bot.onEvents(evs, g);
        for (const e of evs) {
          if (e.type === 'checkpoint') { screens[e.index - 1].times.push(g.time - start); start = g.time; }
          if (e.type === 'win') screens[g.checkpoint].times.push(g.time - start);
        }
      }
    };
    playBot(levelDef, timed).deathsByScreen.forEach((d, s) => screens[s].deaths.push(d));
  }
  return screens;
}

/** One row per screen with real data: quit-rate outliers, then the largest gap in mean deaths. bots: Map levelId -> botStats(). */
export function compare(real, bots, quits = new Map()) {
  const rows = [];
  for (const [levelId, screens] of bots) {
    screens.forEach((bot, i) => {
      const key = `${levelId}.${i + 1}`;
      // a screen people only quit on has no death or clear to show, but must still be listed
      const r = real.get(key) || (quits.has(key) ? { deaths: [], times: [], unfinished: 0 } : null);
      if (!r) return;
      const botMean = mean(bot.deaths);
      const ci = 1.96 * Math.sqrt(mean(bot.deaths.map((x) => (x - botMean) ** 2)) / bot.deaths.length);
      const realMean = r.deaths.length ? mean(r.deaths) : null;
      const band = [botMean - 2 * ci, botMean + 2 * ci];
      rows.push({
        key, levelId, screen: i + 1, n: r.deaths.length, unfinished: r.unfinished,
        realMean, botMean, band, gap: realMean == null ? 0 : realMean - botMean,
        flagged: realMean != null && (realMean < band[0] - 1e-9 || realMean > band[1] + 1e-9),
        realMedian: pct(r.deaths, 0.5), botMedian: pct(bot.deaths, 0.5),
        realP50: pct(r.times, 0.5), botP50: pct(bot.times, 0.5),
        realP90: pct(r.times, 0.9), botP90: pct(bot.times, 0.9)
      });
    });
  }
  rows.sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap) || a.levelId - b.levelId || a.screen - b.screen);
  return addQuits(rows, quits);
}

export function renderReport(rows, { players = 0, badLines = 0, unknown = [], runs = BOT_RUNS } = {}) {
  const f = (v, d = 2) => (v == null ? '-' : v.toFixed(d));
  const out = [
    '# Real players vs medium bot',
    '',
    `Players: ${players}. Bot: medium, ${runs} runs per level. Unreadable lines skipped: ${badLines}.` +
      (unknown.length ? ` Screens not in the current levels, skipped: ${unknown.join(', ')}.` : ''),
    '',
    'Quit-rate outliers come first, highest rate first; then the rest by the gap in mean deaths, largest first.',
    'A flag means the real mean is outside the bot mean +/- 2 CI.',
    `Quit rate: sessions that gave up on the screen / sessions that reached it, shown only from ${MIN_REACHED} sessions.`,
    `An outlier quits at ${QUIT_FLOOR * 100}% or more, with the low end of its 95% interval above the rate of the other screens listed.`,
    `"few" means under ${FEW} real visits. A flag is a reason to play that screen on a phone, not to retune the bot or a level.`,
    '',
    '| Screen | Quit rate (quit/reached) | Note | Flag | Visits (unfinished) | Deaths median, real / bot | Deaths mean, real / bot | Bot band | Clear p50 s, real / bot | Clear p90 s, real / bot |',
    '|---|---|---|---|---|---|---|---|---|---|'
  ];
  for (const r of rows) {
    const flag = r.flagged ? (r.gap > 0 ? 'HARDER' : 'EASIER') : '';
    const rate = r.quitRate == null ? 'too few' : `${Math.round(r.quitRate * 100)}%`;
    out.push(`| ${r.key} | ${rate} (${r.quit}/${r.reached}) | ${r.note} | ${[flag, r.n < FEW ? 'few' : ''].filter(Boolean).join(', ')} | ${r.n} (${r.unfinished}) | ` +
      `${r.realMedian ?? '-'} / ${r.botMedian} | ${f(r.realMean)} / ${f(r.botMean)} | ${f(r.band[0])} to ${f(r.band[1])} | ` +
      `${f(r.realP50, 1)} / ${f(r.botP50, 1)} | ${f(r.realP90, 1)} / ${f(r.botP90, 1)} |`);
  }
  out.push('',
    'Limits: logs do not record the layout, so use only exports made since a level last changed. Real clear times include',
    'time spent reading or waiting before GO. Unfinished visits count the deaths seen so far, so they are a lower bound,',
    'and have no clear time. A visit left with no death leaves no event and is not counted in the death columns.',
    'Quit rates are likely too low: a closed page is logged only when the game is opened again, so someone who',
    'never comes back never sends it. Restarting or changing level and playing no further also counts as quitting.', '');
  return out.join('\n');
}

async function main(files) {
  if (!files.length) throw new Error('usage: node tools/compare-real.js exports.jsonl [...]');
  const { players, badLines } = parseLogs(files.map((f) => fs.readFileSync(f, 'utf8')).join('\n'));
  const real = realStats(players);
  const quits = quitStats(players);
  if (!real.size && !quits.size) throw new Error(`no screen events found (${badLines} unreadable lines); no report written`);
  const bots = new Map();
  const known = new Set();
  for (const lv of (await loadLevels()).filter((l) => !l.dev)) {
    const keys = lv.def.screens.map((_, i) => `${lv.id}.${i + 1}`);
    if (!keys.some((k) => real.has(k) || quits.has(k))) continue;
    keys.forEach((k) => known.add(k));
    console.log(`bot: level ${lv.id}`);
    bots.set(lv.id, botStats(lv.def));
  }
  const unknown = [...real.keys()].filter((k) => !known.has(k));
  const rows = compare(real, bots, quits);
  const file = path.join(REPO_ROOT, 'docs/progress/real-vs-bot.md');
  fs.writeFileSync(file, renderReport(rows, { players: players.length, badLines, unknown }));
  console.log(`${rows.filter((r) => r.flagged).length} of ${rows.length} screens flagged -> ${path.relative(process.cwd(), file)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
