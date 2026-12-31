// Copied-screen audit (data only, no game run). Run in Actions (dupes.yml).
// A screen is "added" when it is not one of the level's original screens (BASE_SCREENS). For every added screen of levels 25-40 it finds
// the closest other screen of the WHOLE game: same number of blocks, every block within TOL units, and the same hazard recipe
// (trap kinds + the mechanic keys: flip, dark, dim, lamps, moths, eater, ...). Exit code 1 when an ADDED screen has a copy.
import { LEVELS } from '../src/data/levels.js';
import { build, KNOBS } from '../src/data/drafts/chapter8.js';
import { BASE_SCREENS } from '../src/data/levels.js';

const TOL = Number(process.env.TOL || 40);
const MIN = Number(process.env.MIN_LEVEL || 25); // first level audited
const MECH = ['flip', 'dark', 'dim', 'lamps', 'moths', 'eater', 'decoys', 'mirror', 'ceil', 'drips', 'companion', 'glow', 'card', 'fakeLedge', 'upper', 'wind', 'boss', 'carry', 'dawn', 'ice'];
const recipe = (s) => JSON.stringify({
  traps: (s.traps || []).map((t) => `${t.kind}${t.plain ? '-plain' : ''}${t.yawn ? '-yawn' : ''}${t.dark ? '-dark' : ''}`).sort(),
  mech: MECH.filter((k) => s[k] !== undefined && s[k] !== null && (!Array.isArray(s[k]) || s[k].length)).sort(),
  moving: (s.blocks || []).map((b) => (b.motion ? 'm' : b.shy ? (b.shy.bold ? 'b' : 's') : b.slide ? 'l' : b.rail ? 'r' : '-')).sort()
});
const clean = (s) => { const o = JSON.parse(JSON.stringify(s)); delete o.hint; delete o.exitX; delete o.runner; delete o.id; return JSON.stringify(o); };
const near = (a, b) => (a.blocks || []).length === (b.blocks || []).length
  && (a.blocks || []).every((p, i) => ['x', 'y', 'w', 'h'].every((k) => Math.abs(p[k] - b.blocks[i][k]) <= TOL));
const dist = (a, b) => Math.max(0, ...(a.blocks || []).map((p, i) => Math.max(...['x', 'y', 'w', 'h'].map((k) => Math.abs(p[k] - b.blocks[i][k])))));

const all = [];
for (const lv of LEVELS) {
  // chapter 8: the original screens are the ones the draft builds without the fixall additions
  const orig = lv.id >= 36 && lv.id <= 40 ? build(lv.id, { ...KNOBS[lv.id], noExtra: true }).screens : BASE_SCREENS[lv.id] || [];
  const base = orig.map(clean);
  lv.screens.forEach((s, i) => all.push({ lv: lv.id, i, s, added: !base.includes(clean(s)) }));
}
let bad = 0;
const label = (e) => `${e.lv}.${e.i + 1}`;
for (const e of all.filter((x) => x.lv >= MIN && x.added)) {
  const hits = [];
  for (const o of all) {
    if (o === e) continue;
    const exact = clean(o.s) === clean(e.s);
    if (exact || (near(e.s, o.s) && recipe(e.s) === recipe(o.s))) hits.push(`${label(o)}${o.added ? '(added)' : ''} ${exact ? 'EXACT' : `layout within ${dist(e.s, o.s)}u + same recipe`}`);
  }
  const lay = all.filter((o) => o !== e && near(e.s, o.s) && recipe(e.s) !== recipe(o.s)).map((o) => `${label(o)} (${dist(e.s, o.s)}u)`);
  console.log(`${label(e)} ADDED recipe=${recipe(e.s)} ${hits.length ? `COPY of ${hits.join(', ')}` : 'unique'}${lay.length ? ` | same layout, other hazards: ${lay.join(', ')}` : ''}`);
  if (hits.length) bad++;
}
console.log('--- original screens of levels 25-40 that repeat inside 25-40 ---');
for (const e of all.filter((x) => x.lv >= 25 && !x.added)) {
  const hits = all.filter((o) => o !== e && o.lv >= 25 && !o.added && (o.lv > e.lv || (o.lv === e.lv && o.i > e.i)) && near(e.s, o.s) && recipe(e.s) === recipe(o.s)).map(label);
  if (hits.length) console.log(`${label(e)} original ~ ${hits.join(', ')}`);
}
// MIN_LEVEL > 40: every screen of those levels against every screen of the whole game, levels 1-24 included
if (MIN > 40) {
  const out = [];
  for (const e of all.filter((x) => x.lv >= MIN)) {
    const hits = all.filter((o) => o !== e && near(e.s, o.s) && recipe(e.s) === recipe(o.s)).map((o) => `${label(o)}${clean(o.s) === clean(e.s) ? ' EXACT' : ` ${dist(e.s, o.s)}u`}`);
    out.push(`${label(e)} ${hits.length ? `like ${hits.join(', ')}` : 'unique'}`);
  }
  console.log(`::notice title=screens from ${MIN}::${out.join('%0A')}`);
}
console.log(bad ? `::error title=copied screens::${bad} added screen(s) have a copy` : '::notice title=copied screens::none of the added screens is a copy');
process.exit(bad ? 1 : 0);
