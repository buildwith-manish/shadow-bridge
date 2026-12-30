// Every level the tools know about: the shipped list plus the dev levels.
// CH8_DRAFTS=1 / CH9_DRAFTS=1 / CH10_DRAFTS=1 (Routes workflow) also list drafts that are not registered yet, so their routes can be saved first.
import { LEVELS } from '../src/data/levels.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';
import { DRAFT_LEVELS } from '../src/data/drafts/chapter8.js';
import { DRAFT_LEVELS as CH9 } from '../src/data/drafts/chapter9.js';
import { DRAFT_LEVELS as CH10, LATER_LEVELS as CH10_LATER } from '../src/data/drafts/chapter10.js';

const drafts = [...(process.env.CH8_DRAFTS ? DRAFT_LEVELS : []), ...(process.env.CH9_DRAFTS ? CH9 : []), ...(process.env.CH10_DRAFTS ? [...CH10, ...CH10_LATER] : [])]
  .filter((d) => !LEVELS.some((l) => l.id === d.id));
export const ALL_LEVELS_FOR_TOOLS = [...LEVELS, ...drafts, ...DEV_LEVELS];
