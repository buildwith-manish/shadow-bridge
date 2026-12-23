// Shared by the CI tools: level lists, layout hashes, code hash.
// Pure Node, no dependencies. Works on any checkout (HEAD, or the BASE_SHA worktree) through `root`.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const sha1 = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);

/** JSON with sorted keys, so the hash never depends on key order. */
export function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  return JSON.stringify(v);
}

/** Hash of the level layout: everything except the texts (title, hint). */
export function layoutHash(levelDef) {
  const { title, hint, ...layout } = levelDef; // eslint-disable-line no-unused-vars
  return sha1(canonical(layout));
}

/** The levels of a checkout: [{ id, title, dev, def }], shipped levels first, then dev levels. */
export async function loadLevels(root = REPO_ROOT) {
  const imp = async (rel) => {
    const f = path.join(root, rel);
    return fs.existsSync(f) ? import(pathToFileURL(f).href) : null;
  };
  const main = await imp('src/data/levels.js');
  const dev = await imp('src/data/dev-levels.js');
  const out = [];
  for (const def of (main && main.LEVELS) || []) out.push({ id: def.id, title: def.title, dev: false, def });
  for (const def of (dev && dev.DEV_LEVELS) || []) out.push({ id: def.id, title: def.title, dev: true, def });
  return out;
}

/** Hash of everything that decides what a bot or the solver does: the game core, the geometry, the config and the bots. */
export function codeHash(root = REPO_ROOT) {
  const files = ['src/config.js', 'src/geometry.js'];
  for (const dir of ['src/core', 'tools/bots']) {
    const d = path.join(root, dir);
    if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) if (f.endsWith('.js')) files.push(dir + '/' + f);
  }
  const h = crypto.createHash('sha1');
  for (const f of files) {
    const p = path.join(root, f);
    if (fs.existsSync(p)) h.update(f + '\n').update(fs.readFileSync(p));
  }
  return h.digest('hex').slice(0, 16);
}
