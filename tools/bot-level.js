// One level, the three bots (strong 30 / medium 80 / weak 250 ms), written to one JSON file.
//   node tools/bot-level.js --level 4 --runs 60 --out out                       -> out/bot-4.json
//   node tools/bot-level.js --level 4 --runs 300 --out out --name flagged       -> out/flagged-4.json
//   node tools/bot-level.js --level 4 --runs 100 --seed-base 200000 --shard 0 --out out --name flagged
//                                                                               -> out/flagged-4-0.json (shards are merged by tools/verify.js)
// The bots are in tools/bots/ci-bots.js and run through the same step() as the game.
// The three delays run in three child processes at the same time.
//
// Output (JSON): { level, dev, runs, seedBase, rates: {30,80,250} (clear %), clears, deathsList: {delay: [deaths per run]},
//   deaths (mean per run), medianDeaths, time (median seconds of won runs), stuck, softlock, timeout (run counts),
//   byScreen (mean deaths per screen), spots ([[ "screen 2 x=410", count ], ...]) }
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { BOT_NAMES, REACTS, ciSeed, makeCiBot } from './bots/ci-bots.js';

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1];
};
const level = Number(arg('--level', 0));
const runs = Number(arg('--runs', 60));
const seedBase = Number(arg('--seed-base', 100000));
const isChild = process.argv.includes('--child');
if (!Number.isInteger(level) || level < 1) {
  console.error('usage: node tools/bot-level.js --level N --runs R [--seed-base B] [--out DIR] [--name bot] [--shard S]');
  process.exit(2);
}

const median = (a) => {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const r2 = (v) => Math.round(v * 100) / 100;

if (isChild) {
  const react = Number(arg('--react', 80));
  const all = await loadLevels();
  const lv = all.find((l) => l.id === level);
  if (!lv) {
    console.error(`level ${level} not found`);
    process.exit(2);
  }
  const deathsList = [];
  const times = [];
  const spots = {};
  const byScreen = lv.def.screens.map(() => 0);
  let clears = 0;
  let stuck = 0;
  let softlock = 0;
  let timeout = 0;
  for (let i = 0; i < runs; i++) {
    const bot = makeCiBot(react, ciSeed(level, seedBase, i));
    const inner = bot.onEvents;
    bot.onEvents = (evs, g) => {
      inner(evs, g);
      for (const e of evs) {
        if (e.type !== 'fall') continue;
        const key = `screen ${e.screen + 1} x=${Math.round((e.x - e.screen * 960) / 20) * 20}`;
        spots[key] = (spots[key] || 0) + 1;
      }
    };
    const r = playBot(lv.def, bot);
    if (r.won) { clears++; times.push(r.seconds); }
    if (r.stuck) stuck++;
    if (r.softlock) softlock++;
    if (r.timeout) timeout++;
    deathsList.push(r.deaths);
    r.deathsByScreen.forEach((d, k) => { byScreen[k] += d; });
  }
  const top = Object.entries(spots).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 6);
  process.stdout.write(JSON.stringify({
    clears, deathsList, time: median(times), stuck, softlock, timeout,
    byScreen: byScreen.map((d) => r2(d / runs)), spots: top
  }));
} else {
  const out = path.resolve(arg('--out', 'out'));
  const name = arg('--name', 'bot');
  const self = fileURLToPath(import.meta.url);
  const one = (react) => new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [self, '--child', '--level', String(level), '--runs', String(runs), '--seed-base', String(seedBase), '--react', String(react)], { stdio: ['ignore', 'pipe', 'inherit'] });
    let o = '';
    p.stdout.on('data', (d) => { o += d; });
    p.on('close', (c) => (c ? reject(new Error(`bot child (reaction ${react} ms) exited ${c}`)) : resolve(JSON.parse(o))));
    p.on('error', reject);
  });
  try {
    const all = await loadLevels();
    const lv = all.find((l) => l.id === level);
    if (!lv) throw new Error(`level ${level} not found`);
    const parts = await Promise.all(REACTS.map(one));
    const res = {
      level, dev: lv.dev, title: lv.title, screens: lv.def.screens.length, runs, seedBase,
      rates: {}, clears: {}, deathsList: {}, deaths: {}, medianDeaths: {}, time: {},
      stuck: {}, softlock: {}, timeout: {}, byScreen: {}, spots: {}
    };
    REACTS.forEach((r, i) => {
      const p = parts[i];
      res.rates[r] = Math.round((100 * p.clears) / runs);
      res.clears[r] = p.clears;
      res.deathsList[r] = p.deathsList;
      res.deaths[r] = r2(mean(p.deathsList));
      res.medianDeaths[r] = median(p.deathsList);
      res.time[r] = p.time == null ? null : r2(p.time);
      res.stuck[r] = p.stuck;
      res.softlock[r] = p.softlock;
      res.timeout[r] = p.timeout;
      res.byScreen[r] = p.byScreen;
      res.spots[r] = p.spots;
    });
    fs.mkdirSync(out, { recursive: true });
    const shard = arg('--shard', '');
    const file = path.join(out, `${name}-${level}${shard !== '' ? '-' + shard : ''}.json`);
    fs.writeFileSync(file, JSON.stringify(res) + '\n');
    console.log(`level ${level}: ` + REACTS.map((r) => `${BOT_NAMES[r]} ${res.rates[r]}% (median deaths ${res.medianDeaths[r]})`).join(', ') + `  -> ${file}`);
  } catch (e) {
    console.error(String((e && e.message) || e));
    process.exit(1);
  }
}
