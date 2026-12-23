// Usage: node tools/level-hash.js [--root DIR] [--out FILE]
// Layout hash of every level (title and hint excluded) plus the hash of the engine + bot code.
// Output JSON: { ids: [1,2,...], dev: [99], levels: { "1": "<hash>", ... }, code: "<hash>" }
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, codeHash, layoutHash, loadLevels } from './ci/layout.js';

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1];
};

const root = path.resolve(arg('--root', REPO_ROOT));
const outFile = arg('--out', '');
const levels = await loadLevels(root);
const res = { ids: levels.map((l) => l.id), dev: levels.filter((l) => l.dev).map((l) => l.id), levels: {}, code: codeHash(root) };
for (const l of levels) res.levels[l.id] = layoutHash(l.def);

const text = JSON.stringify(res, null, 1) + '\n';
if (outFile) {
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  fs.writeFileSync(outFile, text);
}
console.log(`levels: ${res.ids.join(', ')}  (dev: ${res.dev.join(', ') || 'none'})  code ${res.code}`);
for (const id of res.ids) console.log(`  level ${id}: ${res.levels[id]}`);
