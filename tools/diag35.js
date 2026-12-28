// Temporary diagnosis: why is the teeth draft's window 0? The draft unchanged, with some of its Biters removed.
import { level, withExit } from '../src/data/sections.js';
import { teeth } from '../src/data/drafts/level35.js';
import { measureWindow } from './bots/window.js';

const keep = { none: [], first: [0], second: [1], third: [2], all: [0, 1, 2] }[process.argv[2]];
const s = teeth();
const lv = level({ id: 35, title: 'v' }, [withExit({ ...s, traps: keep.map((i) => s.traps[i]) }, 825)]);
const w = measureWindow(lv, 0);
console.log(`::notice title=${process.argv[2]}::window ${!w.timed ? 'untimed (no trap, nothing to measure)' : w.widthMs}`);
