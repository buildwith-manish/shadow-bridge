import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { levelHash } from './hash.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ROUTES_DIR = path.join(root, 'tests/routes');
export const routeFile = (levelId) => path.join(ROUTES_DIR, `level-${levelId}.json`);

/** One screen per line, so diffs stay readable. Never contains secrets: only numbers. */
export function saveRoutes(levelDef, solved) {
  fs.mkdirSync(ROUTES_DIR, { recursive: true });
  const rows = solved.screens.map((s) => JSON.stringify({
    screen: s.screen, id: s.id, solved: s.solved, slack: s.slack, needsMovement: s.needsMovement,
    ...(s.route ? { goClock: s.route.goClock, slice: s.route.slice, path: s.route.path, ...(s.route.shakes ? { shakes: s.route.shakes } : {}) } : {})
  }));
  const text = `{"levelId":${levelDef.id},"levelHash":"${levelHash(levelDef)}","screens":[\n${rows.join(',\n')}\n]}\n`;
  fs.writeFileSync(routeFile(levelDef.id), text);
}

/** { levelId, levelHash, screens } or null when there is no file. */
export function loadRoutes(levelId) {
  const f = routeFile(levelId);
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

/** Routes ready for routeController, one per screen. */
export function routesOf(saved) {
  return saved.screens.filter((s) => s.solved).map((s) => ({ screen: s.screen, goClock: s.goClock, slice: s.slice, path: s.path, ...(s.shakes ? { shakes: s.shakes } : {}) }));
}
