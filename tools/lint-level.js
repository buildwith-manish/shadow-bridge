// Quick check of one level, to run right after writing it:  node tools/lint-level.js --level 16
// validateLevel() plus a quick solver pass per screen. Exit 0 pass, 1 fail, 2 usage.
// This is not verify.yml: no finger slack, timing windows, deaths or soft-locks are checked.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLevel } from '../src/core/compile.js';
import { solveScreen } from './bots/solver.js';
import { ALL_LEVELS_FOR_TOOLS } from './levels.js';

/** { pass, errors: [level-wide], screens: [{ screen, pass, msg, seconds }] } for one level definition. */
export function lintLevel(def) {
  const invalid = validateLevel(def);
  const screenOf = (e) => Number((e.match(/: screen (\d+)/) || [])[1] || 0);
  const errors = invalid.filter((e) => !screenOf(e));
  const screens = ((def && def.screens) || []).map((_, i) => {
    const t0 = Date.now();
    const own = invalid.filter((e) => screenOf(e) === i + 1);
    let pass = false;
    let msg;
    if (errors.length || own.length) msg = [...own, 'solver not run'].join('; ');
    else {
      try {
        const res = solveScreen(def, i, { quick: true });
        pass = res.solved;
        msg = pass ? 'valid, solved' : 'the solver found no route';
      } catch (e) {
        msg = `solver crashed: ${(e && e.message) || e}`;
      }
    }
    return { screen: i + 1, pass, msg, seconds: (Date.now() - t0) / 1000 };
  });
  return { pass: !errors.length && screens.length > 0 && screens.every((s) => s.pass), errors, screens };
}

function main() {
  const i = process.argv.indexOf('--level');
  const id = Number(i < 0 ? NaN : process.argv[i + 1]);
  const found = ALL_LEVELS_FOR_TOOLS.filter((l) => l.id === id);
  if (found.length !== 1) {
    console.error(!Number.isInteger(id) ? 'usage: node tools/lint-level.js --level N'
      : found.length ? `FAIL: ${found.length} levels have id ${id}; ids must be unique` : `level ${id} not found`);
    process.exit(found.length > 1 ? 1 : 2);
  }
  const t0 = Date.now();
  console.log(`level ${id} "${found[0].title}"`);
  const res = lintLevel(found[0]);
  for (const e of res.errors) console.log(`  FAIL  ${e}`);
  for (const s of res.screens) console.log(`  ${s.pass ? 'PASS' : 'FAIL'}  screen ${s.screen}: ${s.msg} (${s.seconds.toFixed(1)} s)`);
  console.log(`${res.pass ? 'PASS' : 'FAIL'}: level ${id} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exitCode = res.pass ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
