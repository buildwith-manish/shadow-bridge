// Trace of one lost run on the spit screen.
import { level, withExit } from '../src/data/sections.js';
import { SPIT } from '../src/data/drafts/level34.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const lv = level({ id: 34, title: 'spit' }, [withExit(SPIT, 825)]);
for (let i = 1; i <= 20; i++) {
  const bot = createHuman(34000 + i);
  const spits = []; const kinds = {};
  const wrapped = { act: (g) => bot.act(g), onEvents: (evs, g) => {
    for (const e of evs) {
      const k = e.type === 'trap' ? `trap-${e.kind}` : e.type;
      kinds[k] = (kinds[k] || 0) + 1;
      if (e.type === 'spit') spits.push(`x${Math.round(e.x)} light(${Math.round(g.light.x)},${Math.round(g.light.y)}) t${Math.round(g.clock * 10) / 10}`);
    }
    bot.onEvents(evs, g);
  } };
  const r = playBot(lv, wrapped);
  if (r.won) continue;
  console.log(`::notice title=trace seed ${i}::events ${JSON.stringify(kinds)}%0Afirst: ${spits.slice(0, 6).join(' ; ')}%0Alast: ${spits.slice(-4).join(' ; ')}`);
  break;
}
