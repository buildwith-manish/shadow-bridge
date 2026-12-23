import { CONFIG } from '../config.js';

/* =====================================================================
 * LEVEL COMPILER (pure data -> world coordinates, no DOM)
 *
 * A level definition lists screens. Each screen uses LOCAL coordinates
 * (0..SCREEN_W). The compiler turns them into world coordinates:
 * world x = screen index * SCREEN_W + local x.
 * ===================================================================== */

export function compileLevel(def) {
  const W = CONFIG.SCREEN_W;
  const screens = def.screens.map((s, i) => {
    const o = i * W;
    return {
      index: i,
      origin: o,
      id: s.id || `s${i + 1}`,
      hint: s.hint || '',
      gap: { x0: o + s.gap.x0, x1: o + s.gap.x1 },
      spawnX: o + (s.spawnX != null ? s.spawnX : s.gap.x0 - CONFIG.SPAWN_MARGIN),
      lightStart: { x: s.light.x, y: s.light.y },
      zone: s.zone ? { x: s.zone.x, y: s.zone.y, w: s.zone.w, h: s.zone.h } : null,
      exitX: s.exitX != null ? o + s.exitX : null,
      runner: s.runner ? { at: o + s.runner.at, to: o + s.runner.to, warn: s.runner.warn != null ? s.runner.warn : 0.2 } : null,
      traps: (s.traps || []).map((t) => ({
        ...t,
        ...(t.at != null ? { at: o + t.at } : {}),
        ...(t.kind === 'ghost' && t.at != null ? { warn: t.warn != null ? t.warn : 0.9 } : {}),
        ...(t.kind === 'plate' ? { warn: t.warn != null ? t.warn : 0.1, speed: t.speed || 220 } : {}),
        rest: t.rest != null ? t.rest : CONFIG.BRIDGE_Y - s.blocks[t.block].h - 1
      })),
      sign: s.sign ? { x: o + s.sign.x, text: s.sign.text } : null,
      boss: s.boss ? { x: o + s.boss.x, y: s.boss.y } : null,
      blocks: s.blocks.map((b, j) => ({
        flicker: !!b.flicker,
        rail: b.rail ? { to: o + b.rail.to } : null,
        x: o + b.x, y: b.y, w: b.w, h: b.h,
        cracked: !!b.cracked || (s.traps || []).some((t) => t.block === j && t.kind === 'faller' && t.crack !== false),
        motion: b.motion ? { ...b.motion } : null
      }))
    };
  });
  const last = screens[screens.length - 1];
  return {
    id: def.id,
    title: def.title,
    hint: def.hint || '',
    screens,
    exitX: last ? last.exitX : null,
    runner: last ? last.runner : null,
    width: screens.length * W
  };
}

/** Returns a list of problems. Empty list means the level data is well formed. */
export function validateLevel(def) {
  const W = CONFIG.SCREEN_W;
  const errs = [];
  const bad = (m) => errs.push(`level ${def && def.id}: ${m}`);
  if (!def || typeof def.id !== 'number') { bad('missing numeric id'); return errs; }
  if (!def.title) bad('missing title');
  if (!Array.isArray(def.screens) || def.screens.length === 0) { bad('no screens'); return errs; }
  def.screens.forEach((s, i) => {
    const p = `screen ${i + 1}`;
    if (!s.gap || !(s.gap.x1 > s.gap.x0)) { bad(`${p}: bad gap`); return; }
    // The camera switches CAM_LEAD before the border; keep the gap clear of it
    if (s.gap.x0 < CONFIG.VIEW_X0 + 20) bad(`${p}: gap starts left of the portrait view`);
    if (s.gap.x1 > CONFIG.VIEW_X1 - 20) bad(`${p}: gap ends right of the portrait view`);
    const sp = s.spawnX != null ? s.spawnX : s.gap.x0 - CONFIG.SPAWN_MARGIN;
    if (sp < 20 || sp > s.gap.x0) bad(`${p}: spawn not on the left ledge`);
    if (!s.light || typeof s.light.x !== 'number') bad(`${p}: missing light start`);
    if (!Array.isArray(s.blocks) || s.blocks.length === 0) bad(`${p}: needs at least one block`);
    (s.blocks || []).forEach((b, j) => {
      if (!(b.w > 0 && b.h > 0)) bad(`${p} block ${j + 1}: bad size`);
      if (b.y + b.h >= CONFIG.BRIDGE_Y) bad(`${p} block ${j + 1}: touches the ground line`);
      if (b.x < 0 || b.x + b.w > W) bad(`${p} block ${j + 1}: leaves the screen`);
      if (b.rail && !(b.rail.to >= 0 && b.rail.to + b.w <= W && b.rail.to !== b.x && !b.motion)) bad(`${p} block ${j + 1}: bad rail`);
    });
    if ((s.blocks || []).filter((b) => b.rail).length > 1) bad(`${p}: one rail per screen`);
    (s.traps || []).forEach((t, j) => {
      const q = `${p} trap ${j + 1}`;
      const b = s.blocks && s.blocks[t.block];
      if (!['faller', 'plate', 'ghost', 'lunge'].includes(t.kind)) bad(`${q}: unknown kind "${t.kind}"`);
      if (!b) { bad(`${q}: no such block`); return; }
      if (t.kind === 'lunge') {
        if (!(t.clock > 0 && t.at > s.gap.x0 && t.at < s.gap.x1)) bad(`${q}: a lunge needs a time and a mark in the gap`);
        return;
      }
      if (t.kind === 'ghost') {
        if (t.near != null && !(t.near > 0 && t.at == null)) bad(`${q}: near must be a distance, without a mark`);
        if (t.at != null && !(t.at > sp && t.at < s.gap.x1)) bad(`${q}: mark must be between spawn and the gap end`);
        if (t.at != null && t.warn != null && !(t.warn > 0)) bad(`${q}: needs a warning time`);
        return;
      }
      if (!(t.at > sp && t.at < s.gap.x1)) bad(`${q}: mark must be between spawn and the gap end`);
      if (t.kind === 'plate') {
        if (!(t.rest >= 60 && t.rest + b.h < CONFIG.BRIDGE_Y)) bad(`${q}: a plate needs a target height`);
      } else {
        if (!(t.warn > 0)) bad(`${q}: needs a warning time`);
        if (t.rest != null && !(t.rest >= b.y && t.rest + b.h < CONFIG.BRIDGE_Y)) bad(`${q}: bad rest height`);
      }
    });
    const isLast = i === def.screens.length - 1;
    if (isLast && s.exitX == null) bad(`${p}: last screen needs exitX`);
    if (!isLast && s.exitX != null) bad(`${p}: only the last screen has an exit`);
    if (s.runner) {
      const rn = s.runner;
      if (!isLast || s.exitX == null) bad(`${p}: a runner door needs the last screen's exit`);
      else if (!(rn.to > s.exitX && rn.to <= CONFIG.VIEW_X1 - 24)) bad(`${p}: runner door must move right and stay in view`);
      else if (!(rn.at > sp && rn.at < s.exitX)) bad(`${p}: runner mark must be between spawn and the door`);
    }
    if (s.exitX != null && s.exitX <= s.gap.x1) bad(`${p}: exit must be past the gap`);
    if (s.zone && s.light &&
      (s.light.x < s.zone.x || s.light.x > s.zone.x + s.zone.w ||
       s.light.y < s.zone.y || s.light.y > s.zone.y + s.zone.h)) bad(`${p}: light starts outside its zone`);
  });
  return errs;
}
