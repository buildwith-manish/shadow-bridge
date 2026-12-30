/* Chapter 9 single-screen variants (tools/screen-probe.js): every recipe of chapter9-hard.js on one un-picked draft screen. */
import { build } from '../src/data/drafts/chapter9.js';
import { RECIPES } from '../src/data/drafts/chapter9-hard.js';

export { RECIPES };
const clone = (x) => JSON.parse(JSON.stringify(x));
const GENERIC = ['base', 'b1', 'b2', 'b2h', 'b2m', 'b1m', 'fb1', 'gb1', 'f'];
const SPRINTS = ['base', 'b1s', 'b2s', 'f', 'g'];
const SPECIAL = {
  '41.4': SPRINTS, '44.5': SPRINTS, '45.5': SPRINTS,
  '42.4': ['l260', 'l300', 'l350', 'l260b2', 'l300b2'],
  '43.2': ['fr25', 'fr35', 'fr25b2', 'fr35b2', 'fr25b2h'],
  '43.3': ['fl', 'flw', 'flb1', 'fl4']
};
export const listFor = (screenName) => SPECIAL[screenName] || GENERIC;

/** Screen `n` (1-based) of level `id` with `recipe`, plus the draft screen after it so the walk ends where it really does. */
export function variant(id, n, recipe) {
  const def = build(id, undefined, {}); // the screens without any picks
  const s = RECIPES[recipe](clone(def.screens[n - 1]));
  const next = def.screens[n];
  return { id, title: 'alone', screens: next ? [s, { ...next, exitX: next.exitX ?? 825 }] : [s] };
}
