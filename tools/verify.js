// Helper for .github/workflows/verify.yml (manual run only). Subcommands:
//   resolve                               BASE_SHA (input or docs/progress/bots.md) and the "Changed levels" list -> $GITHUB_ENV
//   identity --base-root DIR [--md FILE]  layout hash of every level at BASE_SHA and at HEAD; fails if a level outside the list differs
//   plan --dir D [--out F] [--runs 300]   read bot-<n>.json under D, pick levels that fail a bot rule or sit near a limit,
//                                         write the rerun matrix {"include":[{level,shard,seed,runs}]} (3 shards) to F and $GITHUB_OUTPUT
//   report --dir D [--md FILE]            merge bot-<n>.json with flagged-<n>-<shard>.json (300 runs replace 60), apply every PASS RULE
//                                         (tools/level-rules.js, then tools/monotonic-check.js), write the table to FILE and $GITHUB_STEP_SUMMARY, set status=pass|fail.
//                                         Always exits 0: the workflow fails the run in its last step.
// "Changed levels: 4, 5" (or "none", or a range "6-10") in docs/progress/bots.md is the list of levels this task may change.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO_ROOT, layoutHash, loadLevels } from './ci/layout.js';
import * as R from './level-rules.js';
import { dipMessage, findDips } from './monotonic-check.js';

const PROGRESS = path.join(REPO_ROOT, 'docs', 'progress', 'bots.md');
const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1];
};
const die = (msg) => {
  console.error('ERROR: ' + msg);
  process.exit(1);
};
const summary = (md) => {
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
};
const setOutput = (k, v) => {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);
};
const r1 = (x) => (x == null || !Number.isFinite(x) ? '-' : String(Math.round(x * 10) / 10));
const sortedNum = (set) => [...set].sort((a, b) => a - b);

/* ---------- the "Changed levels" list ---------- */
function parseAllowed() {
  const out = new Set();
  if (!fs.existsSync(PROGRESS)) return { levels: out, found: false };
  const lines = fs.readFileSync(PROGRESS, 'utf8').split('\n');
  const i = lines.findIndex((l) => /^\s*(#+\s*|[-*]\s*)?[*_]*changed levels/i.test(l));
  if (i < 0) return { levels: out, found: false };
  let rest = lines[i].replace(/^\s*(#+\s*|[-*]\s*)?[*_]*changed levels[*_]*\s*:?[*_]*/i, '').trim();
  for (let j = i + 1; !rest && j < lines.length && !/^#/.test(lines[j]); j++) rest = lines[j].trim();
  const s = rest.replace(/[*`_]/g, ' ').toLowerCase().replace(/\s*[-\u2013\u2014]\s*/g, '-');
  for (const tok of s.split(/[,;\s]+/).filter(Boolean)) {
    let m;
    if (/^\d+$/.test(tok)) out.add(Number(tok));
    else if ((m = tok.match(/^(\d+)-(\d+)$/))) for (let n = Number(m[1]); n <= Number(m[2]); n++) out.add(n);
  }
  return { levels: out, found: true };
}

/* ---------- resolve ---------- */
function resolve() {
  const allowed = parseAllowed();
  if (!allowed.found) die('no "Changed levels:" line in docs/progress/bots.md');
  let base = (arg('--base', process.env.BASE_INPUT || '') || '').trim();
  if (!base) {
    const m = fs.existsSync(PROGRESS) && fs.readFileSync(PROGRESS, 'utf8').match(/BASE_SHA\W+([0-9a-f]{7,40})/i);
    if (!m) die('no base_sha input and no "BASE_SHA: <sha>" line in docs/progress/bots.md');
    base = m[1];
  }
  const r = spawnSync('git', ['rev-parse', '--verify', base + '^{commit}'], { cwd: REPO_ROOT, encoding: 'utf8' });
  if (r.status !== 0) die(`base_sha "${base}" is not a commit in this repo`);
  const full = r.stdout.trim();
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).stdout.trim();
  const levels = sortedNum(allowed.levels).join(',');
  console.log(`BASE_SHA:       ${full}\nHEAD:           ${head}\nChanged levels: ${levels || 'none'}`);
  if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, `BASE_SHA=${full}\nCHANGED=${levels}\n`);
}

/* ---------- identity ---------- */
async function identity() {
  const baseRoot = arg('--base-root', '');
  if (!baseRoot) die('identity needs --base-root DIR (a checkout of BASE_SHA)');
  const allowed = parseAllowed().levels;
  const hashesOf = async (root) => {
    const o = {};
    for (const l of await loadLevels(path.resolve(root))) o[l.id] = layoutHash(l.def);
    return o;
  };
  const base = await hashesOf(baseRoot);
  const head = await hashesOf(REPO_ROOT);
  const ids = sortedNum(new Set([...Object.keys(base).map(Number), ...Object.keys(head).map(Number)]));
  const lines = ['### Level identity (layout hash at BASE_SHA vs HEAD)', '', `Allowed to change: ${sortedNum(allowed).join(', ') || 'none'}`, '', '| Level | Base | HEAD | Result |', '|---|---|---|---|'];
  let bad = 0;
  for (const id of ids) {
    const a = base[id];
    const b = head[id];
    const same = a === b;
    let res = same ? 'identical' : a === undefined ? 'added' : b === undefined ? 'removed' : 'CHANGED';
    if (!same && allowed.has(id)) res += ' (allowed)';
    else if (!same) {
      res += ' (NOT ALLOWED)';
      bad++;
    }
    lines.push(`| ${id} | ${a || '-'} | ${b || '-'} | ${res} |`);
  }
  lines.push('', bad ? `**${bad} level(s) changed that are not in the "Changed levels" list.**` : 'Every level that was not meant to change has the same layout hash.');
  summary(lines.join('\n'));
  const md = arg('--md', '');
  if (md) {
    fs.mkdirSync(path.dirname(path.resolve(md)), { recursive: true });
    fs.writeFileSync(md, lines.join('\n') + '\n');
  }
  if (bad) process.exit(1);
}

/* ---------- reading results ---------- */
function mergeBots(list) {
  if (list.length === 1) return list[0];
  const runs = list.reduce((s, x) => s + x.runs, 0);
  const out = { level: list[0].level, dev: list[0].dev, title: list[0].title, screens: list[0].screens, runs, seedBase: list.map((x) => x.seedBase), shards: list.length,
    rates: {}, clears: {}, deathsList: {}, deaths: {}, medianDeaths: {}, time: {}, stuck: {}, softlock: {}, timeout: {}, byScreen: {}, spots: {} };
  const median = (a) => {
    const s = a.slice().sort((x, y) => x - y);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  for (const r of R.REACTS) {
    out.clears[r] = list.reduce((s, x) => s + x.clears[r], 0);
    out.rates[r] = Math.round((100 * out.clears[r]) / runs);
    out.deathsList[r] = list.flatMap((x) => x.deathsList[r]);
    out.deaths[r] = Math.round((100 * out.deathsList[r].reduce((s, v) => s + v, 0)) / runs) / 100;
    out.medianDeaths[r] = median(out.deathsList[r]);
    const won = list.filter((x) => x.time[r] != null && x.clears[r] > 0);
    const w = won.reduce((s, x) => s + x.clears[r], 0);
    out.time[r] = w ? Math.round((100 * won.reduce((s, x) => s + x.time[r] * x.clears[r], 0)) / w) / 100 : null;
    for (const k of ['stuck', 'softlock', 'timeout']) out[k][r] = list.reduce((s, x) => s + x[k][r], 0);
    out.byScreen[r] = list[0].byScreen[r].map((_, i) => Math.round((100 * list.reduce((s, x) => s + x.byScreen[r][i] * x.runs, 0)) / runs) / 100);
    const sp = {};
    for (const x of list) for (const [k, c] of x.spots[r] || []) sp[k] = (sp[k] || 0) + c;
    out.spots[r] = Object.entries(sp).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 6);
  }
  return out;
}

/** { bot: {id: data}, flagged: {id: merged}, solve, windows, stale: Set, hashes } from every json under dir. */
function readAll(dir) {
  const found = { bot: {}, flaggedShards: {}, solve: {}, windows: {}, screenFiles: {}, screenPlan: null, stale: new Set(), hashes: null };
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { walk(f); continue; }
      if (e.name === 'hashes.json') { found.hashes = JSON.parse(fs.readFileSync(f, 'utf8')); continue; }
      if (e.name === 'screens.json') { found.screenPlan = JSON.parse(fs.readFileSync(f, 'utf8')); continue; }
      const sm = e.name.match(/^windows-(\d+)-s(\d+)\.json$/);
      if (sm) {
        try { found.screenFiles[`${Number(sm[1])}:${Number(sm[2])}`] = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (err) { console.log('unreadable ' + f); }
        continue;
      }
      const m = e.name.match(/^(bot|flagged|solve|windows|stale)-(\d+)(?:-(\d+))?\.json$/);
      if (!m) continue;
      let j;
      try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (err) { console.log('unreadable ' + f); continue; }
      const id = Number(m[2]);
      if (m[1] === 'flagged') (found.flaggedShards[id] = found.flaggedShards[id] || []).push(j);
      else if (m[1] === 'stale') found.stale.add(id);
      else found[m[1]][id] = j;
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  const flagged = {};
  for (const id of Object.keys(found.flaggedShards)) flagged[id] = mergeBots(found.flaggedShards[id].sort((a, b) => (a.seedBase > b.seedBase ? 1 : -1)));
  found.flagged = flagged;
  if (found.screenPlan) mergeScreens(found);
  return found;
}

/** One window result per level from the per-screen files. A screen in the plan with no result (job missing,
 * crashed or timed out) is UNVERIFIED and never a pass. */
function mergeScreens(found) {
  for (const { level, screen, required } of found.screenPlan) {
    const w = (found.windows[level] = found.windows[level] || { level, screens: [], pass: true });
    const file = found.screenFiles[`${level}:${screen}`];
    const row = (file && (file.screens || []).find((s) => s.screen === screen)) || { screen, required, timed: true, unverified: true, pass: false };
    w.screens.push(row);
    w.screens.sort((a, b) => a.screen - b.screen);
    if (!row.pass) w.pass = false;
    if (row.unverified) w.unverified = true;
  }
}

/** Per level: the 300-run numbers replace the 60-run ones, but soft-lock evidence from both sets is kept. */
function mergedBotData(found) {
  const out = {};
  const ids = new Set([...Object.keys(found.bot), ...Object.keys(found.flagged)].map(Number));
  for (const id of ids) {
    const a = found.bot[id];
    const b = found.flagged[id];
    const d = { ...(b || a) };
    d.softAny = {};
    for (const r of R.REACTS) d.softAny[r] = [a, b].reduce((s, x) => s + (x ? (x.softlock[r] || 0) + (x.timeout[r] || 0) : 0), 0);
    d.confirmed = !!b;
    out[id] = d;
  }
  return out;
}

/* ---------- plan ---------- */
function plan() {
  const dir = arg('--dir', 'out');
  const outF = arg('--out', 'plan.json');
  const total = Number(arg('--runs', process.env.FLAGGED_RUNS || 300));
  const max = Number(arg('--max', process.env.MAX_RERUNS || 10));
  const found = readAll(dir);
  const data = mergedBotData(found);
  const flagged = [];
  for (const id of sortedNum(new Set(Object.keys(data).map(Number)))) if (R.needsRerun(id, data[id])) flagged.push(id);
  const chosen = flagged.slice(0, max);
  const shardRuns = Math.ceil(total / 3);
  const include = [];
  for (const level of chosen) for (let shard = 0; shard < 3; shard++) include.push({ level, shard, seed: 200000 + 100000 * shard, runs: shardRuns });
  const lines = ['### Bot CI: plan', ''];
  for (const id of flagged) {
    const c = R.botChecks(id, data[id]);
    lines.push(`- level ${id}: ${[c.softlock.msg, c.deaths.msg || (c.deaths.status === 'pass' ? `median ${c.deaths.median} is within ${R.NEAR} of the target ${c.deaths.target}` : '')].filter(Boolean).join('; ')}`);
  }
  if (!flagged.length) lines.push('No level fails a bot rule or sits near a limit: no rerun needed.');
  lines.push('', `Rerun with ${shardRuns * 3} runs (3 shards of ${shardRuns}, own seed ranges): ${chosen.join(', ') || 'none'}${flagged.length > max ? `; not rerun now: ${flagged.slice(max).join(', ')}` : ''}`);
  summary(lines.join('\n'));
  fs.writeFileSync(outF, JSON.stringify({ flagged: chosen, notRerun: flagged.slice(max), matrix: { include } }, null, 1) + '\n');
  setOutput('matrix', JSON.stringify({ include }));
  setOutput('count', include.length);
}

/* ---------- report ---------- */
function windowCell(w) {
  if (!w) return 'MISSING';
  const timed = (w.screens || []).filter((s) => s.timed);
  if (!timed.length) return 'no timed hazard';
  return timed.map((s) => `s${s.screen}: ${s.unverified ? 'UNVERIFIED' : s.unmeasured ? 'unmeasured' : s.unbounded ? 'unbounded' : s.widthMs + ' ms'} (need ${s.required})${s.pass || s.unverified ? '' : ' **TIGHT**'}`).join('<br>');
}
const stat = (v) => (v.status === 'pass' ? 'ok' : v.status === 'n/a' ? 'n/a' : `**${v.status}**`);

function report() {
  const dir = arg('--dir', 'out');
  const mdFile = arg('--md', '');
  const found = readAll(dir);
  const bot = mergedBotData(found);
  const ids = found.hashes ? found.hashes.ids : sortedNum(new Set([...Object.keys(found.bot), ...Object.keys(found.solve), ...Object.keys(found.windows)].map(Number)));
  const ev = R.evaluate({ ids, bot, solve: found.solve, windows: found.windows });
  const dev = (found.hashes && found.hashes.dev) || [];
  for (const row of ev.rows) {
    const w = found.windows[row.level];
    if (!w || !w.unverified) continue;
    const gone = w.screens.filter((s) => s.unverified).map((s) => `screen ${s.screen}`).join(', ');
    const tight = w.screens.filter((s) => !s.pass && !s.unverified);
    const msg = [`UNVERIFIED: no window result for ${gone}`, ...tight.map((s) => (s.unmeasured ? `screen ${s.screen}: trap not measurable` : `screen ${s.screen}: window ${s.widthMs} ms, needs ${s.required} ms`))].join('; ');
    row.window = { status: tight.length ? 'FAIL' : 'UNVERIFIED', msg };
    const f = ev.failures.find((x) => x.level === row.level && x.msg.startsWith(`level ${row.level}: window:`));
    f.msg = `level ${row.level}: window: ${msg}`;
  }
  for (const d of findDips({ bot, ids, dev })) ev.failures.push({ level: d.to, rule: 'monotonic', msg: dipMessage(d) });
  const runId = process.env.GITHUB_RUN_ID || 'local';
  const sha = (process.env.GITHUB_SHA || 'local').slice(0, 7);
  const stale = ids.filter((id) => found.stale.has(id) && !found.bot[id]);

  let md = `# Bot CI results (run ${runId}, commit ${sha})\n\n`;
  md += 'Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. ';
  md += 'Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot\'s mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).\n\n';
  md += '| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n';
  for (const row of ev.rows) {
    const d = bot[row.level];
    const t = R.targetOf(row.level);
    let worst = '-';
    if (d && d.byScreen && d.byScreen[R.MEDIUM]) {
      const bs = d.byScreen[R.MEDIUM];
      const w = bs.indexOf(Math.max(...bs));
      worst = `${w + 1} (${r1(bs[w])})`;
    }
    const name = (found.hashes && found.bot[row.level] && found.bot[row.level].title) || (d && d.title) || '';
    md += `| ${row.level}${name ? ' ' + name : ''} | ${stat(row.solvable)} | ${stat(row.softlock)} | ${windowCell(found.windows[row.level])} | `;
    md += d ? R.REACTS.map((r) => r1(d.medianDeaths[r])).join(' / ') : '-';
    md += ` | ${t ? t.join('-') : 'n/a'} | ${stat(row.deaths)} | `;
    md += d ? R.REACTS.map((r) => d.rates[r] + '%').join(' / ') : '-';
    md += ` | ${worst} | ${d ? r1(d.time[R.MEDIUM]) : '-'} | ${d ? d.runs + (d.confirmed ? ' (confirmed)' : '') : '-'} | ${row.result === 'PASS' ? 'PASS' : '**FAIL**'} |\n`;
  }
  md += '\n## Failures\n\n';
  md += ev.failures.length ? ev.failures.map((f) => `- ${f.msg}`).join('\n') : 'None.';
  md += '\n\n## Notes (not failures)\n\n';
  const notes = [];
  for (const id of ids) {
    const d = bot[id];
    if (!d) continue;
    for (const r of R.REACTS) if (d.stuck[r]) notes.push(`level ${id}: ${R.NAMES[r]} bot gave up (30 deaths on one screen) in ${d.stuck[r]} of ${d.runs} runs`);
    if (d.medianDeaths[30] > d.medianDeaths[250]) notes.push(`level ${id}: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot`);
  }
  for (const id of stale) notes.push(`level ${id}: layout changed, no cached result and not in the \`levels\` input: NOT RUN`);
  const solveNotes = ids.filter((id) => found.solve[id] && found.solve[id].routesStale).map((id) => `level ${id}: saved route is stale, the full solver ran (run \`npm run solve ${id}\` and commit tests/routes)`);
  md += [...notes, ...solveNotes].length ? [...notes, ...solveNotes].map((n) => `- ${n}`).join('\n') : 'None.';
  md += '\n';
  md += `\nStatus: **${ev.failures.length ? 'FAIL' : 'PASS'}** (${ev.rows.filter((r) => r.result === 'PASS').length} of ${ev.rows.length} levels pass).\n`;

  if (mdFile) {
    fs.mkdirSync(path.dirname(path.resolve(mdFile)), { recursive: true });
    fs.writeFileSync(mdFile, md);
  }
  summary(md);
  setOutput('status', ev.failures.length ? 'fail' : 'pass');
}

const cmd = process.argv[2];
if (cmd === 'resolve') resolve();
else if (cmd === 'identity') await identity();
else if (cmd === 'plan') plan();
else if (cmd === 'report') report();
else die('usage: node tools/verify.js resolve | identity --base-root DIR | plan --dir D | report --dir D --md FILE');
