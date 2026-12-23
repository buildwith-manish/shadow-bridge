// Bot stand-ins for the phone play-test list. Run in Actions (probe.yml, mode "playtest"): node tools/playtest.js 7
// 900 seeded runs per profile (seeds apart from verify's). Diagnostics only, no pass/fail.
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';
import { ciSeed } from './bots/ci-bots.js';

const PROFILES = {
  strong: { delayLo: 0.03, delayHi: 0.03 },
  medium: { delayLo: 0.08, delayHi: 0.08 },
  weak: { delayLo: 0.25, delayHi: 0.25 },
  novice: { delayLo: 0.35, delayHi: 0.45 },          // slow to react
  shaky: { delayLo: 0.08, delayHi: 0.08, noise: 20 } // medium reactions, unsteady thumb
};
const N = 900;

const id = Number(process.argv[2]);
const lv = (await loadLevels()).find((l) => l.id === id);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const pct = (k, n) => (n ? Math.round((100 * k) / n) : 0);
const lines = [];
for (const [name, p] of Object.entries(PROFILES)) {
  const runs = [];
  for (let i = 0; i < N; i++) runs.push(playBot(lv.def, createHuman(ciSeed(id, 500000, i), p)));
  const d = runs.map((r) => r.deaths);
  const m = mean(d);
  const ci = 1.96 * Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / N);
  const won = runs.filter((r) => r.won);
  const clean = won.filter((r) => r.deaths === 0);
  lines.push(`${name}: mean ${m.toFixed(2)} +-${ci.toFixed(2)} median ${med(d)} won ${won.length}/${N} zeroDeath ${pct(clean.length, N)}% time win med ${med(won.map((r) => r.seconds)).toFixed(1)}s p90 ${[...won.map((r) => r.seconds)].sort((a, b) => a - b)[Math.floor(won.length * 0.9)].toFixed(1)}s zeroDeath ${clean.length ? med(clean.map((r) => r.seconds)).toFixed(1) : '-'}s`);
  lines.push(lv.def.screens.map((_, s) => {
    const k = runs.map((r) => r.deathsByScreen[s]);
    const died = k.filter((x) => x > 0);
    return `  ${id}.${s + 1} mean ${mean(k).toFixed(2)} firstTry ${pct(N - died.length, N)}% secondTryAfterDeath ${pct(died.filter((x) => x === 1).length, died.length)}% max ${Math.max(...k)}`;
  }).join('%0A'));
}
console.log(`::notice title=playtest L${id}::${lines.join('%0A')}`);
