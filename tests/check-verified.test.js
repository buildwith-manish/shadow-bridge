import test from 'node:test';
import assert from 'node:assert/strict';
import { unverified, verifiedIds } from '../tools/ci/check-verified.js';

const md = `# Bot CI results

| Level | Solvable | Result |
|---|---|---|
| 1 First Cast | ok | PASS |
| 2 Loose Stone | ok | **FAIL** |

## Failures

- level 2: deaths

### Level identity (layout hash at BASE_SHA vs HEAD)

| Level | Base | HEAD | Result |
|---|---|---|---|
| 3 | abc | abc | identical |
`;
const levels = [{ id: 4 }, { id: 1 }, { id: 2 }, { id: 3 }, { id: 99 }];

test('only rows of the results table count, pass or fail', () => {
  assert.deepEqual([...verifiedIds(md)], [1, 2]);
});

test('reports levels without a row, sorted, and leaves dev levels out', () => {
  assert.deepEqual(unverified(levels, md, [{ id: 99 }]), [3, 4]);
});

test('an empty results file means every non-dev level is unverified', () => {
  assert.deepEqual(unverified(levels, '', [{ id: 99 }]), [1, 2, 3, 4]);
});
