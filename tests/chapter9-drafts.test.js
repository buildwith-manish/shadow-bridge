import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { DRAFT_LEVELS } from '../src/data/drafts/chapter9.js';

/* Chapter 9 drafts are well formed (the wall warns and waits long enough). Solving and windows come with tuning. */
for (const d of DRAFT_LEVELS) {
  test(`chapter 9 draft ${d.id} "${d.title}" is well formed`, () => assert.deepEqual(validateLevel(d), []));
}
