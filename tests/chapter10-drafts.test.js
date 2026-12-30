import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { DRAFT_LEVELS, LATER_LEVELS } from '../src/data/drafts/chapter10.js';

for (const d of [...DRAFT_LEVELS, ...LATER_LEVELS]) {
  test(`chapter 10 draft ${d.id} is well formed`, () => assert.deepEqual(validateLevel(d), []));
}
