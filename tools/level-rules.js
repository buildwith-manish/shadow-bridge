// PASS RULES of the bot CI. Pure functions, no file access, no dependencies except the level data.
// A level FAILS when any of these is true (nothing here is ever loosened to make a level pass):
//   1. unsolvable    the solver cannot beat every screen (tools/solve-check.js)
//   2. softlock      any bot (strong, medium or weak) made no progress for 60 s of game time, or hit the time cap.
//                    Evidence from the 60-run set AND the 300-run rerun both count: a soft-lock is a bug, not noise.
//   3. window        a timed hazard has a safe timing window under 150 ms (under 300 ms the first time that hazard appears)
//   4. deaths        the MEDIUM bot's median deaths per run is outside the level's chapter target range in LEVELS.md
//                    (levels 51-150: difficulty.targetBand; past 150: frozen at 150; only the levels in dev-levels.js are exempt)
// Missing data for a rule is a failure too ("MISSING"), never a silent pass.
import { bandOf } from '../src/data/chapters.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';

export const REACTS = [30, 80, 250];
export const NAMES = { 30: 'strong', 80: 'medium', 250: 'weak' };
export const MEDIUM = 80;
export const NEAR = 1; // a level whose median is within 1 death of a target limit gets the 300-run rerun too

const DEV_IDS = new Set(DEV_LEVELS.map((l) => l.id));

/** Owner decision (task "Harden 4-6, 23, 24"): levels 4, 5 and 6 were too easy, so their death target is their chapter band
 * plus 2 (4: 2-4 -> 4-6, 6: 3-5 -> 5-7); 5 is plus 1 (2-4 -> 3-5, owner, 2026-12-26). Only the pass rule uses it. The chapter table, LEVELS.md and meanOf stay as they are. */
export const RAISED_TARGETS = { 4: 2, 5: 1, 6: 2 };

/** [low, high] target deaths of a level, or null (dev level). */
export function targetOf(levelId) {
  if (DEV_IDS.has(levelId)) return null;
  const band = bandOf(levelId);
  const up = RAISED_TARGETS[levelId];
  return band && up ? [band[0] + up, band[1] + up] : band;
}

/** Rules that need only the bot data (also used to pick the levels for the 300-run rerun). */
export function botChecks(levelId, d) {
  if (!d) {
    return { softlock: { status: 'MISSING', msg: 'no bot data' }, deaths: { status: 'MISSING', msg: 'no bot data' } };
  }
  const soft = [];
  for (const r of REACTS) {
    const n = ((d.softAny && d.softAny[r]) || 0);
    if (n > 0) soft.push(`${NAMES[r]} bot: ${n} run(s) with no progress / time cap`);
  }
  const softlock = soft.length ? { status: 'FAIL', msg: soft.join('; ') } : { status: 'pass', msg: '' };

  const t = targetOf(levelId);
  let deaths;
  if (!t) {
    deaths = { status: 'n/a', msg: 'no target (dev level)' };
  } else {
    const med = d.medianDeaths && d.medianDeaths[MEDIUM];
    const [lo, hi] = t;
    if (med == null) deaths = { status: 'MISSING', msg: 'no median for the medium bot' };
    else {
      const margin = Math.min(med - lo, hi - med);
      const base = { target: `${lo}-${hi}`, median: med, margin };
      if (med < lo) deaths = { ...base, status: 'FAIL', msg: `medium bot median ${med} deaths is below the target ${lo}-${hi} (too easy)` };
      else if (med > hi) deaths = { ...base, status: 'FAIL', msg: `medium bot median ${med} deaths is above the target ${lo}-${hi} (too hard)` };
      else deaths = { ...base, status: 'pass', msg: '' };
    }
  }
  return { softlock, deaths };
}

/** Does this level get the 300-run rerun? Failing a bot rule, or within NEAR deaths of a limit. */
export function needsRerun(levelId, d) {
  const c = botChecks(levelId, d);
  if (c.softlock.status === 'FAIL' || c.deaths.status === 'FAIL') return true;
  return c.deaths.status === 'pass' && c.deaths.margin < NEAR;
}

/**
 * ctx = { ids: [levelId...], bot: {id: data}, solve: {id: data}, windows: {id: data} }
 * Returns { rows, failures }. Each row has solvable / softlock / window / deaths = { status, msg } and result 'PASS' | 'FAIL'.
 * status: pass | FAIL | MISSING | n/a
 */
export function evaluate(ctx) {
  const rows = [];
  const failures = [];
  for (const id of ctx.ids) {
    const s = ctx.solve[id];
    const w = ctx.windows[id];
    const solvable = !s
      ? { status: 'MISSING', msg: 'no solve result' }
      : s.solved
        ? { status: 'pass', msg: '' }
        : { status: 'FAIL', msg: 'unsolvable: ' + (s.screens || []).filter((x) => !x.solved).map((x) => `screen ${x.screen}`).join(', ') };
    const window = !w
      ? { status: 'MISSING', msg: 'no window result' }
      : w.pass
        ? { status: 'pass', msg: '' }
        : { status: 'FAIL', msg: (w.screens || []).filter((x) => !x.pass).map((x) => (x.unmeasured ? `screen ${x.screen}: trap not measurable` : `screen ${x.screen}: window ${x.widthMs} ms, needs ${x.required} ms`)).join('; ') };
    const { softlock, deaths } = botChecks(id, ctx.bot[id]);
    const checks = { solvable, softlock, window, deaths };
    const bad = Object.entries(checks).filter(([, v]) => v.status === 'FAIL' || v.status === 'MISSING');
    for (const [rule, v] of bad) failures.push({ level: id, rule: v.status === 'MISSING' ? 'data' : rule, msg: `level ${id}: ${rule}: ${v.msg}` });
    rows.push({ level: id, ...checks, result: bad.length ? 'FAIL' : 'PASS' });
  }
  return { rows, failures };
}
