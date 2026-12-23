// Usage: node tools/level-hash.js [--root DIR] [--out FILE] [--scope all|CHAPTERS|LEVELS]
// Layout hash of every level (title and hint excluded) plus the hash of the engine + bot code.
// Output JSON: { ids: [1,2,...], dev: [99], levels: { "1": "<hash>", ... }, code: "<hash>" }
// --scope narrows `ids` (and `levels`) so solve/windows/bots matrices only cover part of the game while a
// chapter is in progress: "all" (default) = every level. A chapter list like "4" or "2,3" = levels 5*(c-1)+1..5*c
// for each chapter c in the list. A level list like "16-18,20" = those level ids directly. Dev levels (id >= 90)
// are always included, in both cases, so the dev corridor keeps being checked. This never affects `identity`
// (that job always compares every level) or `unit`, only which solve/windows/bots jobs the workflow runs.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, codeHash, layoutHash, loadLevels } from './ci/layout.js';

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1];
};

function parseScope(spec) {
  const s = (spec || 'all').trim().toLowerCase();
  if (!s || s === 'all') return null; // null = no filter
  const chapterTokens = [];
  const levelSet = new Set();
  for (const tok of s.split(/[,;\s]+/).filter(Boolean)) {
    let m;
    if ((m = tok.match(/^ch(?:apter)?(\d+)$/))) chapterTokens.push(Number(m[1]));
    else if ((m = tok.match(/^(\d+)-(\d+)$/))) for (let n = Number(m[1]); n <= Number(m[2]); n++) levelSet.add(n);
    else if (/^\d+$/.test(tok)) {
      // Bare numbers are ambiguous (level or chapter). Chapters are 1-10, levels up to 50: treat 1-10 as
      // chapter numbers (the common case: "run chapter 4"), anything else as a level id.
      const n = Number(tok);
      if (n >= 1 && n <= 10) chapterTokens.push(n);
      else levelSet.add(n);
    }
  }
  for (const c of chapterTokens) for (let n = 5 * (c - 1) + 1; n <= 5 * c; n++) levelSet.add(n);
  return levelSet;
}

const root = path.resolve(arg('--root', REPO_ROOT));
const outFile = arg('--out', '');
const scope = parseScope(arg('--scope', 'all'));
const levels = await loadLevels(root);
const inScope = (l) => !scope || l.dev || l.id >= 90 || scope.has(l.id);
const scoped = levels.filter(inScope);
const res = { ids: scoped.map((l) => l.id), dev: scoped.filter((l) => l.dev).map((l) => l.id), levels: {}, code: codeHash(root) };
for (const l of scoped) res.levels[l.id] = layoutHash(l.def);

const text = JSON.stringify(res, null, 1) + '\n';
if (outFile) {
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  fs.writeFileSync(outFile, text);
}
console.log(`levels: ${res.ids.join(', ')}  (dev: ${res.dev.join(', ') || 'none'})  code ${res.code}${scope ? '  [scoped]' : ''}`);
for (const id of res.ids) console.log(`  level ${id}: ${res.levels[id]}`);
