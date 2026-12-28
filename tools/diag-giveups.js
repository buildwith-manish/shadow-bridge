// Temporary: where and why do the CI bots give up? node tools/diag-giveups.js <level> <react> <variant> <botpatch>
// Seeds: verify = verify's 300-run rerun seeds, old = the seeds of the 28 Dec baseline. botpatch changes a copy of the bot
// only inside this diagnostic (to test for a bot fault); the CI bot is not touched.
import fs from 'node:fs';
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { ciSeed } from './bots/ci-bots.js';
import { VARIANTS } from './diag-variants.js';

const [idArg, reactArg, variant = 'base', patch = 'none'] = process.argv.slice(2);
const id = Number(idArg); const react = Number(reactArg);
const PATCH = {
  none: [],
  // forget what it did with the moth when it died
  nomem: [["const failed = memory.mothFail.get(o.checkpoint);", "const failed = undefined;"]],
  // remember it only when the moth was still on the light at the fall
  atfall: [["if (heldLife) memory.mothFail.set(e.screen, lastAction);", "if (heldLife && ring[ring.length - 1].held) memory.mothFail.set(e.screen, lastAction);"]],
  // after dying while shaking, do not let go on purpose: decide from what it sees
  noflip: [["shaking = failed === 'letgo' ? true : failed === 'shake' ? false : worst < 4;", "shaking = failed === 'letgo' ? true : worst < 4;"]],
  // remember it per moth (the latest one to land), not per screen
  permoth: [
    ["function mothIncoming(g) {", "function latestMoth(g) {\n  const s = g.level.screens[g.checkpoint];\n  let k = -1;\n  g.moths.forEach((st, i) => { if (s.moths[i].acts && !st.gone && st.landAt != null && g.clock - st.landAt > 1e-6 && (k < 0 || st.landAt >= g.moths[k].landAt)) k = i; });\n  return k;\n}\nfunction mothIncoming(g) {"],
    ["held: g.mothHeld, carry:", "held: g.mothHeld, moth: latestMoth(g), carry:"],
    ["memory.mothFail.get(o.checkpoint)", "memory.mothFail.get(`${o.checkpoint}:${o.moth}`)"],
    ["let lastAction = 'letgo';", "let lastAction = 'letgo';\n  let lastMoth = -1;"],
    ["heldLife = true;\n", "heldLife = true;\n        lastMoth = latestMoth(g);\n"],
    ["memory.mothFail.set(e.screen, lastAction)", "memory.mothFail.set(`${e.screen}:${lastMoth}`, lastAction)"]
  ]
}[patch];
let src = fs.readFileSync(new URL('./bots/human.js', import.meta.url), 'utf8');
PATCH.push(["memory.falls.push({ screen: e.screen, x: e.x });", "memory.falls.push({ screen: e.screen, x: e.x }); memory.log = memory.log || []; memory.log.push(e.screen + ':' + (heldLife ? (lastAction === 'shake' ? 'S' : 'L') : '-'));"]);
for (const [a, b] of PATCH) { if (!src.includes(a)) throw new Error('patch miss'); src = src.replace(a, b); }
const file = new URL('./bots/human-diag.js', import.meta.url);
fs.writeFileSync(file, src);
const { createHuman } = await import(file.href);

const lv = (await loadLevels()).find((l) => l.id === id);
const def = structuredClone(lv.def);
if (variant !== 'base') VARIANTS[variant](def.screens);
const pct = (n, d) => (d ? Math.round((100 * n) / d) : 0);
const out = [];
for (const [set, bases] of [['verify', [200000, 300000, 400000]], ['old', [100000]]]) {
  const deaths = []; const by = def.screens.map(() => 0); const lostBy = def.screens.map(() => 0);
  const tr = def.screens.map(() => ({ n: 0, held: 0, afterShake: 0, noMoth: 0, x: {} }));
  const acts = {}; const samples = [];
  for (const base of bases) {
    for (let i = 0; i < 300 / bases.length; i++) {
      const bot = createHuman(ciSeed(id, base, i), { delayLo: react / 1000, delayHi: react / 1000 });
      const inner = bot.onEvents; const falls = [];
      let held = false; let shook = false; let landed = false;
      const act = bot.act;
      bot.act = (g) => { held = g.mothHeld; if (held) landed = true; return act(g); };
      bot.onEvents = (evs, g) => {
        inner(evs, g);
        for (const e of evs) {
          if (e.type === 'moth-off' && e.shaken) shook = true;
          if (e.type === 'fall') falls.push({ s: e.screen, x: Math.round((e.x - e.screen * 960) / 20) * 20, held: held || g.mothHeld, shook, landed });
          if (e.type === 'respawn' || e.type === 'retry' || e.type === 'checkpoint') { shook = false; landed = false; held = false; }
        }
      };
      const r = playBot(def, bot);
      deaths.push(r.deaths);
      r.deathsByScreen.forEach((d, k) => { by[k] += d; });
      if (r.won) continue;
      const s = r.stuckScreen ?? r.deathsByScreen.indexOf(Math.max(...r.deathsByScreen));
      lostBy[s]++;
      const seq = (bot.memory.log || []).filter((q) => q.startsWith(s + ':')).map((q) => q.split(':')[1]).join('');
      for (const c of seq) acts[c] = (acts[c] || 0) + 1;
      if (samples.length < 3) samples.push(`s${s + 1}=${seq}`);
      for (const f of falls.filter((q) => q.s === s)) {
        const t = tr[s]; t.n++;
        if (f.held) t.held++; else if (f.shook) t.afterShake++; else if (!f.landed) t.noMoth++;
        t.x[f.x] = (t.x[f.x] || 0) + 1;
      }
    }
  }
  deaths.sort((a, b) => a - b);
  const trace = tr.map((t, k) => (t.n ? `s${k + 1} falls ${t.n}: held ${pct(t.held, t.n)}% afterShake ${pct(t.afterShake, t.n)}% beforeMoth ${pct(t.noMoth, t.n)}% x ${Object.entries(t.x).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([x, c]) => x + ':' + c).join(' ')}` : null)).filter(Boolean);
  out.push(`[${set}] lost ${lostBy.reduce((a, b) => a + b, 0)}/300 by screen ${lostBy.join('/')} median ${(deaths[149] + deaths[150]) / 2} mean ${(deaths.reduce((a, b) => a + b, 0) / 300).toFixed(2)} deathsByScreen ${by.map((d) => (d / 300).toFixed(2)).join('/')} ${trace.join('; ')} acts ${JSON.stringify(acts)} ${samples.join(' ')}`);
}
console.log(`::notice title=L${id} r${react} ${variant} ${patch}::${out.join(' || ')}`);
