// Run in Actions (probe.yml, mode "variants"): whole-level deaths and give-ups of level 30 with screen 3 changed.
// Same seeds as verify's flagged reruns. Prints annotations only, changes nothing.
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed, REACTS } from './bots/ci-bots.js';
import { validateLevel } from '../src/core/compile.js';

const lv = (await loadLevels()).find((l) => l.id === 30);
const base = lv.def.screens[2];
const VARIANTS = {
  'no mirror': { ...base, mirror: undefined },
  'low mirror': { ...base, mirror: { ...base.mirror, y0: 240, y1: 300 } },
  'high mirror': { ...base, mirror: { ...base.mirror, y0: 160, y1: 220 } },
  'no faller': { ...base, traps: base.traps.filter((t) => t.kind !== 'faller') }
};

for (const [name, screen] of Object.entries(VARIANTS)) {
  const def = { ...lv.def, screens: [lv.def.screens[0], lv.def.screens[1], screen] };
  if (validateLevel(def).length) {
    console.log(`::notice title=variant ${name}::invalid ${validateLevel(def).join('; ')}`);
    continue;
  }
  const out = REACTS.map((r) => {
    const d = [];
    let gave = 0;
    let s3 = 0;
    for (const seed of [200000, 300000, 400000]) {
      for (let i = 0; i < 100; i++) {
        const res = playBot(def, makeCiBot(r, ciSeed(30, seed, i)));
        d.push(res.deaths);
        s3 += res.deathsByScreen[2] || 0;
        if (!res.won) gave++;
      }
    }
    d.sort((a, b) => a - b);
    return `${r}ms mean ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2)} median ${(d[149] + d[150]) / 2} s3 ${(s3 / d.length).toFixed(2)} giveup ${(gave / 3).toFixed(1)}%`;
  });
  console.log(`::notice title=variant ${name}::${out.join(' | ')}`);
}
