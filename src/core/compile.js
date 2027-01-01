import { landingX } from './biter.js';
import { DRIP } from './drip.js';
import { DARK_WARN } from './dark.js';
import { compileDawn, dawnProblems } from './dawn.js';
import { iceProblems } from './ice.js';
import { CONFIG } from '../config.js';
import { clockPeriod } from './lamp.js';
import { shyDoorOf } from './door.js';
import { compileMoth, validateMoth } from './moth.js';

/* =====================================================================
 * LEVEL COMPILER (pure data -> world coordinates, no DOM)
 *
 * A level definition lists screens. Each screen uses LOCAL coordinates
 * (0..SCREEN_W). The compiler turns them into world coordinates:
 * world x = screen index * SCREEN_W + local x.
 * ===================================================================== */

/** A shy stone's settings, screen-local, with the defaults filled in. min, max and home are left edges. */
function shyOf(b) {
  const s = b.shy;
  return {
    range: s.range != null ? s.range : CONFIG.SHY_RANGE,
    speed: s.speed != null ? s.speed : CONFIG.SHY_SPEED,
    back: s.back != null ? s.back : CONFIG.SHY_BACK_SPEED,
    home: s.home != null ? s.home : b.x,
    min: s.min != null ? s.min : CONFIG.VIEW_X0,
    max: s.max != null ? s.max : CONFIG.VIEW_X1 - b.w,
    bold: !!s.bold,
    park: s.park || null
  };
}

function compileShy(b, o) {
  const s = shyOf(b);
  return { ...s, home: o + s.home, min: o + s.min, max: o + s.max };
}

export function compileLevel(def) {
  const W = CONFIG.SCREEN_W;
  const screens = def.screens.map((s, i) => {
    const o = i * W;
    return {
      index: i,
      origin: o,
      id: s.id || `s${i + 1}`,
      hint: s.hint || '',
      ...(s.ceil ? { ceil: true } : {}), // gravity flip: drawn upside down
      ...(s.flip ? { flip: { x: !!s.flip.x, y: !!s.flip.y, until: s.flip.until != null ? o + s.flip.until : null,
        ...(s.flip.from != null ? { from: o + s.flip.from, unframed: !s.flip.glint } : {}),
        ...(s.flip.glint ? { glint: s.flip.glint } : {}) } } : {}), // chapter 6; glint: level 50
      ...(s.frame ? { frame: true } : {}), // a silver frame that means nothing
      ...(s.hollow ? { hollow: true } : {}), // your own shadow is not solid
      ...(s.upper ? { upper: { y: s.upper.y } } : {}), // a second walker above, in step with the first
      gap: { x0: o + s.gap.x0, x1: o + s.gap.x1 },
      spawnX: o + (s.spawnX != null ? s.spawnX : s.gap.x0 - CONFIG.SPAWN_MARGIN),
      lightStart: { x: s.light.x, y: s.light.y },
      ...(s.twinLight ? { twinLight: { x: s.twinLight.x, y: s.twinLight.y } } : {}), // level 48: a second lamp, parked here
      // twin lamps always have a zone: lowered to the slabs, one lamp alone could cover what takes two
      zone: s.zone ? { x: s.zone.x, y: s.zone.y, w: s.zone.w, h: s.zone.h } : s.twinLight ? { ...CONFIG.TWIN_ZONE } : null,
      exitX: s.exitX != null ? o + s.exitX : null,
      // level 48: the door is behind the start. The walker crosses, turns at turnX on the far ledge and walks back.
      ...(s.doorBehind ? { turnX: o + Math.min(s.gap.x1 + TURN_PAST, CONFIG.VIEW_X1 - 24) } : {}),
      shyDoor: s.shyDoor && s.exitX != null ? (() => { const d = shyDoorOf(s); return { ...d, home: o + s.exitX, min: o + d.min, max: o + d.max }; })() : null,
      runner: s.runner ? { at: o + s.runner.at, to: o + s.runner.to, warn: s.runner.warn != null ? s.runner.warn : 0.2 } : null,
      ...(s.shrink ? { shrink: { min: s.shrink.min, over: s.shrink.over, lanterns: (s.shrink.lanterns || []).map((x) => o + x) } } : {}),
      ...(s.dark ? { dark: s.dark.map((w) => ({ from: o + w.from, to: o + w.to, lock: !!w.lock, blind: !!w.blind, fake: !!w.fake, silent: !!w.silent, warn: w.warn != null ? w.warn : DARK_WARN })) } : {}), // chapter 8
      ...(s.dim ? { dim: { after: s.dim.after, flash: s.dim.flash ? { period: s.dim.flash.period, len: s.dim.flash.len, delay: s.dim.flash.delay || 0 } : null } } : {}),
      ...(s.card ? { card: { at: o + s.card.at, text: s.card.text || 'LEVEL COMPLETE' } } : {}),
      ...(s.companion ? { companion: { back: s.companion.back } } : {}),
      ...(s.dawn ? { dawn: compileDawn(s.dawn, o) } : {}), // chapter 9
      ...(s.ice ? { ice: { slip: s.ice.slip, speed: s.ice.speed, to: o + s.ice.to } } : {}), // chapter 9
      ...(s.eater ? { eater: s.eater.map((e) => ({ x: o + e.x, y: e.y, r: e.r, mode: e.mode || 'avoid', period: e.period, delay: e.delay || 0, warn: e.warn != null ? e.warn : DARK_WARN, hold: e.hold != null ? e.hold : 0.3 })) } : {}),
      ...(s.glow ? { glow: { x: o + s.glow.x, y: s.glow.y } } : {}), // drawing only: the glowing moth's guide spot
      ...(s.fakeLedge ? { fakeLedge: { from: o + s.fakeLedge.from, to: o + s.fakeLedge.to } } : {}), // drawing only
      ...(s.decoys ? { decoys: s.decoys.map((d) => ({ x: o + d.x, y: d.y })) } : {}), // drawing only: loose lamps
      ...(s.drips ? { drips: s.drips.map((d) => ({ x: o + d.x, period: d.period, delay: d.delay || 0, warn: d.warn != null ? d.warn : 0.6 })) } : {}),
      traps: (s.traps || []).map((t) => ({
        ...t,
        ...(t.at != null ? { at: o + t.at } : {}),
        ...(t.kind === 'biter' && t.carry ? { carry: { from: o + t.carry.from, to: o + t.carry.to } } : {}),
        ...(t.kind === 'biter' && t.sneeze ? { sneeze: { near: t.sneeze.near, from: o + t.sneeze.from, to: o + t.sneeze.to } } : {}),
        ...(t.kind === 'biter' && t.lull ? { lull: { from: o + t.lull.from, to: o + t.lull.to } } : {}),
        ...(t.kind === 'biter' && t.jam != null ? { jamX: jamXOf(s, t.jam, o) } : {}),
        ...(t.kind === 'ghost' && t.at != null ? { warn: t.warn != null ? t.warn : 0.9 } : {}),
        ...(t.kind === 'plate' ? { warn: t.warn != null ? t.warn : 0.1, speed: t.speed || 220 } : {}),
        ...(t.kind === 'biter' ? { warn: t.warn != null ? t.warn : 0.6 } : {}), // chapter 7
        ...(t.kind === 'throw' ? { warn: t.warn != null ? t.warn : 0.8, fly: t.fly != null ? t.fly : 0.6,
          from: { x: o + t.from?.x, y: t.from?.y } } : {}), // level 50
        rest: t.rest != null ? t.rest : CONFIG.BRIDGE_Y - s.blocks[t.block].h - 1
      })),
      wind: s.wind ? { period: s.wind.period, gusts: s.wind.gusts.map((q) => ({ from: q.from, to: q.to, speed: q.speed })) } : null,
      lamps: (s.lamps || []).map((l) => ({
        x: o + (l.x != null ? l.x : 0), y: l.y,
        aim: l.aim != null ? l.aim : 90,
        ...(l.figure ? { figure: true } : {}), // level 50: the boss's light
        spread: l.spread != null ? l.spread : 60,
        at: l.at != null ? o + l.at : null,
        warn: l.warn != null ? l.warn : CONFIG.LAMP_WARN,
        blink: l.blink ? { on: l.blink.on, off: l.blink.off, phase: l.blink.phase || 0 } : null,
        sweep: l.sweep ? { amp: l.sweep.amp, period: l.sweep.period, phase: l.sweep.phase || 0 } : null,
        follow: l.follow ? { dx: l.follow.dx } : null,
        helps: !!l.helps
      })),
      mirrors: s.mirror ? [{ // chapter 6: a wall mirror
        x: o + s.mirror.x, y0: s.mirror.y0, y1: s.mirror.y1, helps: !!s.mirror.helps,
        ...(s.mirror.turn ? { turn: { amp: s.mirror.turn.amp, period: s.mirror.turn.period, phase: s.mirror.turn.phase || 0 } } : {}),
        brk: s.mirror.break ? { at: o + s.mirror.break.at, warn: s.mirror.break.warn != null ? s.mirror.break.warn : 0.7 } : null
      }] : [],
      ...(s.twin ? { mirrors: [{ twin: true, x: o + s.twin.x, at: s.twin.at != null ? o + s.twin.at : null,
        warn: s.twin.warn != null ? s.twin.warn : CONFIG.LAMP_WARN, spread: s.twin.spread }] } : {}),
      moths: (s.moths || []).map((m, j) => compileMoth(m, j, o, o + (s.spawnX != null ? s.spawnX : s.gap.x0 - CONFIG.SPAWN_MARGIN))),
      portals: s.portal ? [{ a: o + s.portal.a, b: o + s.portal.b, r: s.portal.r != null ? s.portal.r : CONFIG.PORTAL_R }] : [],
      sign: s.sign ? { x: o + s.sign.x, text: s.sign.text } : null,
      boss: s.boss ? { x: o + s.boss.x, y: s.boss.y, kind: s.boss.kind || 'mimic' } : null,
      blocks: s.blocks.map((b, j) => ({
        flicker: !!b.flicker,
        ...(b.figure ? { figure: true } : {}), // level 50: the giant figure
        rail: b.rail ? { to: o + b.rail.to } : null,
        slide: b.slide ? { min: o + b.slide.min, max: o + b.slide.max } : null,
        shy: b.shy ? compileShy(b, o) : null,
        looksShy: !!b.looksShy, // drawn like a shy stone, never moves
        ...(b.twinBody ? { twinBody: true } : {}), // drawn with the twin's face (level 30)
        mothBody: !!b.mothBody, // drawn as a giant moth (level 25); the block's own shadow is its shadow, like any block
        sneeze: b.sneeze ? { at: o + b.sneeze.at } : null, // drawing only: sneezes when the walker passes `at`
        x: o + b.x, y: b.y, w: b.w, h: b.h,
        ...(b.shade ? { shade: b.shade } : {}), // chapter 9: a tall block shelters from the dawn wall
        cracked: !!b.cracked || (s.traps || []).some((t) => t.block === j && t.kind === 'faller' && t.crack !== false),
        motion: b.motion ? { ...b.motion } : null,
        spin: b.spin ? { period: b.spin.period != null ? b.spin.period : CONFIG.SPIN_PERIOD, phase: b.spin.phase || 0 } : null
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
    ...(last && last.turnX != null ? { turnX: last.turnX } : {}),
    runner: last ? last.runner : null,
    shyDoor: last ? last.shyDoor : null,
    width: screens.length * W
  };
}

const TURN_PAST = 40; // how far past the gap the walker turns round (doorBehind)
/* What works from the walker's x alone and has not been thought through for the way back. */
const BEHIND_NOT = ['runner', 'shyDoor', 'lamps', 'mirror', 'twin', 'dawn', 'wind', 'ice', 'moths', 'portal', 'companion', 'upper', 'dark', 'dim', 'flip', 'shrink'];

/** Returns a list of problems. Empty list means the level data is well formed. */
/** Where Faller trap `i` jams a Biter, or null: a Ghost that falls in feeds it nothing. */
function jamXOf(s, i, o) {
  const f = s.traps[i];
  const b = s.blocks[f.block];
  if (b.ghost || s.traps.some((q) => q.kind === 'ghost' && q.block === f.block && q.at == null && q.near == null)) return null;
  return landingX({ at: o + f.at, warn: f.warn }, b.y, f.rest);
}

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
      if (b.slide && !(b.slide.min >= 0 && b.slide.max + b.w <= W && b.slide.min < b.slide.max && b.x >= b.slide.min && b.x <= b.slide.max && !b.motion && !b.rail)) bad(`${p} block ${j + 1}: bad slider`);
      if (b.looksShy && b.shy) bad(`${p} block ${j + 1}: looksShy is for a stone that never moves`);
      if (b.sneeze) {
        if (!(b.sneeze.at > sp && b.sneeze.at < W)) bad(`${p} block ${j + 1}: the sneeze mark must be past the spawn point`);
        if (b.motion || b.rail || b.slide || b.shy || b.spin || b.looksShy) bad(`${p} block ${j + 1}: a sneezing stone has no other motion`);
        if ((s.traps || []).some((t) => t.block === j)) bad(`${p} block ${j + 1}: no trap on a sneezing stone`);
      }
      if (b.spin) {
        const period = b.spin.period != null ? b.spin.period : CONFIG.SPIN_PERIOD;
        const r = Math.hypot(b.w, b.h) / 2;
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        if (b.motion || b.rail || b.slide || b.shy) bad(`${p} block ${j + 1}: a spinning block has no other motion`);
        if (!(period > 0)) bad(`${p} block ${j + 1}: spin needs a period`);
        if (cy + r >= CONFIG.BRIDGE_Y || cx - r < 0 || cx + r > W) bad(`${p} block ${j + 1}: its turning circle leaves the screen`);
        if ((s.traps || []).some((t) => t.block === j)) bad(`${p} block ${j + 1}: no trap on a spinning block`);
        const within = (q) => q && Math.abs(q.x - cx) < r + CONFIG.LIGHT_RADIUS && Math.abs(q.y - cy) < r + CONFIG.LIGHT_RADIUS;
        if (within(s.light)) bad(`${p} block ${j + 1}: the light starts inside its turning circle`);
        if ((s.lamps || []).some((l) => !l.follow && within(l))) bad(`${p} block ${j + 1}: a lamp is inside its turning circle`);
      }
      if (b.shy) {
        const q = shyOf(b);
        const inside = (v) => v >= q.min && v <= q.max;
        if (b.motion || b.rail || b.slide) bad(`${p} block ${j + 1}: a shy stone has no other motion`);
        if (!(q.range > 0 && q.speed > 0 && q.back > 0 && q.back <= q.speed)) bad(`${p} block ${j + 1}: shy needs a range, a speed and a slower way back`);
        if (!(q.min >= 0 && q.min < q.max && q.max + b.w <= W && inside(b.x) && inside(q.home))) bad(`${p} block ${j + 1}: bad shy limits`);
        if (q.park && q.park !== 'min' && q.park !== 'max') bad(`${p} block ${j + 1}: park is 'min' or 'max'`);
      }
    });
    if ((s.blocks || []).filter((b) => b.rail || b.slide).length > 1) bad(`${p}: one rail or slider per screen`);
    if ((s.lamps || []).length > 2) bad(`${p}: at most two lamps`);
    if ((s.moths || []).length > 4) bad(`${p}: at most four moths`);
    if (s.portal) { // chapter 5: a shadow that enters one ring comes out of the other
      const q = s.portal;
      const r = q.r != null ? q.r : CONFIG.PORTAL_R;
      if (!(Number.isFinite(q.a) && Number.isFinite(q.b))) bad(`${p} portal: needs a and b (the two rings, local x)`);
      else {
        if (!(r >= 20 && r <= 90)) bad(`${p} portal: r is 20-90`);
        if (Math.abs(q.a - q.b) < 2 * r + 20) bad(`${p} portal: the two rings overlap or touch`);
        for (const x of [q.a, q.b]) if (x - r < CONFIG.VIEW_X0 + 10 || x + r > CONFIG.VIEW_X1 - 10) bad(`${p} portal: a ring leaves the portrait view`);
        if (!(Math.max(q.a, q.b) + r > s.gap.x0 && Math.min(q.a, q.b) - r < s.gap.x1)) bad(`${p} portal: the rings are not over the gap`);
      }
    }
    (s.moths || []).forEach((m, j) => validateMoth(m, s, sp).forEach((e) => bad(`${p} moth ${j + 1}: ${e}`)));
    (s.lamps || []).forEach((l, j) => {
      const q = `${p} lamp ${j + 1}`;
      if (!(l.y >= 10 && l.y <= CONFIG.BRIDGE_Y - 120)) bad(`${q}: bad height`);
      if (!l.follow && !(l.x >= 0 && l.x <= W)) bad(`${q}: leaves the screen`);
      if (l.aim != null && !(l.aim >= 0 && l.aim <= 180)) bad(`${q}: aim is 0-180 degrees`);
      if (l.spread != null && !(l.spread >= 10 && l.spread <= 85)) bad(`${q}: spread is 10-85 degrees`);
      if (l.at != null && !(l.at > sp && l.at < s.gap.x1)) bad(`${q}: switch mark must be between spawn and the gap end`);
      if (l.warn != null && !(l.warn > 0)) bad(`${q}: needs a warning time`);
      if (l.blink && !(l.blink.on > 0 && l.blink.off > 0)) bad(`${q}: blink needs on and off times`);
      if (l.sweep && !(l.sweep.amp > 0 && l.sweep.period > 0)) bad(`${q}: sweep needs an angle and a period`);
      if (l.follow && typeof l.follow.dx !== 'number') bad(`${q}: follow needs dx`);
    });
    if (s.mirror) {
      const m = s.mirror;
      if (!(Number.isFinite(m.x) && m.x >= s.gap.x1 && m.x <= CONFIG.VIEW_X1 - 20)) bad(`${p} mirror: hangs right of the gap, in view`);
      if (!(m.y0 >= 10 && m.y1 > m.y0 && m.y1 <= CONFIG.BRIDGE_Y - 60)) bad(`${p} mirror: y0 above y1, clear of the walker`);
      if (!(s.zone && s.zone.x + s.zone.w <= m.x)) bad(`${p} mirror: needs a light zone that stays in front of the glass`);
      if (m.turn) {
        const reach = ((m.y1 - m.y0) / 2) * Math.sin((m.turn.amp * Math.PI) / 180);
        if (!(m.turn.amp > 0 && m.turn.amp <= 40 && m.turn.period > 0)) bad(`${p} mirror: a turn needs a lean of up to 40 degrees and a period`);
        if (s.zone && s.zone.x + s.zone.w > m.x - reach) bad(`${p} mirror: the light zone must stay in front of the leaning glass`);
      }
      if (m.break && !(m.break.at > sp && m.break.at < s.gap.x1 && (m.break.warn == null || m.break.warn > 0))) bad(`${p} mirror: it cracks between spawn and the gap end, with a warning`);
    }
    if ((s.lamps || []).some((l) => l.figure) && !(s.blocks || []).some((b) => b.figure)) bad(`${p}: the figure's light needs the figure`);
    if (s.flip && s.flip.glint != null && !(s.flip.glint >= 0.6 && s.flip.from != null)) bad(`${p} reversal: a glint shows for at least 0.6 s before the mark it starts at`);
    if (s.twinLight) {
      const t = s.twinLight;
      if (!(Number.isFinite(t.x) && Number.isFinite(t.y))) bad(`${p} twin lamps: the second lamp needs a start`);
      else if (s.zone && (t.x < s.zone.x || t.x > s.zone.x + s.zone.w || t.y < s.zone.y || t.y > s.zone.y + s.zone.h)) bad(`${p} twin lamps: the second lamp starts outside the zone`);
    }
    if (s.twin) {
      const t = s.twin;
      if (s.mirror) bad(`${p} twin: not together with a mirror`);
      if (!(Number.isFinite(t.x) && t.x > 200 && t.x < 760 && t.spread >= 10 && t.spread <= 85)) bad(`${p} twin: needs an axis inside the screen and a spread of 10-85 degrees`);
      if (t.at != null && !(t.at > sp && t.at < s.gap.x1)) bad(`${p} twin: it wakes between spawn and the gap end`);
    }
    if (s.upper) {
      if (!(s.upper.y > 100 && s.upper.y < CONFIG.BRIDGE_Y - 40)) bad(`${p} upper walker: walks above the ground`);
      if ((s.blocks || []).some((b) => b.y + b.h >= s.upper.y - 10)) bad(`${p} upper walker: every block hangs above its path`);
    }
    for (const [j, d] of (s.drips || []).entries()) { // level 35: it must be seen, then fall clear, in every period
      const warn = d.warn != null ? d.warn : 0.6;
      if (!(d.x > CONFIG.VIEW_X0 + 10 && d.x < CONFIG.VIEW_X1 - 10 && warn > 0 && (d.delay || 0) >= 0 && d.period >= warn + (CONFIG.BRIDGE_Y + DRIP.LEN) / DRIP.SPEED)) bad(`${p} drip ${j + 1}: needs a spot in view, a warning, and a period long enough to fall`);
    }
    if (s.wind) {
      const w = s.wind;
      if (!(w.period > 0) || !Array.isArray(w.gusts) || !w.gusts.length) bad(`${p}: wind needs a period and gusts`);
      else {
        const gs = w.gusts.slice().sort((a, b) => a.from - b.from);
        gs.forEach((q, j) => {
          if (!(q.from >= 0 && q.to > q.from && q.to <= w.period)) bad(`${p} gust ${j + 1}: must lie inside the period`);
          if (!(q.speed >= 0.5 && q.speed <= 1.5)) bad(`${p} gust ${j + 1}: speed is 0.5 to 1.5 times walking`);
          if (j > 0 && q.from < gs[j - 1].to) bad(`${p} gust ${j + 1}: gusts overlap`);
        });
      }
    }
    (s.dark || []).forEach((w, j) => { // chapter 8
      const q = `${p} blackout ${j + 1}`;
      if (!(w.to > w.from && w.from > sp)) bad(`${q}: needs a stretch past the spawn point`);
      if (w.warn != null && w.warn < 0.6 && !w.silent) bad(`${q}: the sputter warns at least 0.6 s ahead`);
      if (!w.silent && w.from - (w.warn != null ? w.warn : DARK_WARN) * CONFIG.WALK_SPEED < sp - 1e-6) bad(`${q}: the sputter needs its full warning after the spawn point`);
      if (w.silent && (w.lock || (s.traps || []).some((t) => t.kind === 'ghost' && t.dark))) bad(`${q}: a silent blackout must change nothing`);
      if (w.fake && w.lock) bad(`${q}: a fake blackout locks nothing`);
      if (j > 0 && w.from < s.dark[j - 1].to + 40) bad(`${q}: blackouts must be apart`);
    });
    if (s.dark && (s.moths || []).some((m) => !m.harmless)) bad(`${p}: a blackout screen has no real moth`);
    if (s.dim && !(s.dim.after >= 0 && (!s.dim.flash || (s.dim.flash.period > s.dim.flash.len && s.dim.flash.len > 0)))) bad(`${p}: bad dim`);
    if (s.companion && !(s.companion.back > 0 && s.companion.back < 200)) bad(`${p}: the companion needs a distance behind`);
    if (s.dawn) for (const m of dawnProblems(s, sp)) bad(`${p}: ${m}`);
    if (s.ice) for (const m of iceProblems(s, sp)) bad(`${p}: ${m}`);
    for (const [j, e] of (s.eater || []).entries()) {
      const warn = e.warn != null ? e.warn : DARK_WARN;
      const hold = e.hold != null ? e.hold : 0.3;
      if (!(e.r > 0 && e.period > warn + hold && warn >= 0.6 && hold > 0 && ['avoid', 'lure', undefined].includes(e.mode))) bad(`${p} eater ${j + 1}: needs a reach, a warning of at least 0.6 s and a period that fits it`);
    }
    if (clockPeriod(s) > 24) bad(`${p}: the clock-driven parts have no common period of 24 s or less`);
    (s.traps || []).forEach((t, j) => {
      const q = `${p} trap ${j + 1}`;
      const b = s.blocks && s.blocks[t.block];
      if (!['faller', 'plate', 'ghost', 'lunge', 'biter', 'throw'].includes(t.kind)) bad(`${q}: unknown kind "${t.kind}"`);
      if (!b) { bad(`${q}: no such block`); return; }
      if (t.kind === 'lunge') {
        if (!(t.clock > 0 && t.at > s.gap.x0 && t.at < s.gap.x1)) bad(`${q}: a lunge needs a time and a mark in the gap`);
        return;
      }
      if (t.kind === 'biter') {
        if (!(t.at > s.gap.x0 - CONFIG.SPAWN_MARGIN && t.at < s.gap.x1)) bad(`${q}: mark must be between spawn and the gap end`);
        if (!(t.bw > 0 && t.bx >= 0 && t.bx + t.bw <= b.w)) bad(`${q}: the mouth must be a section of its block`);
        if (t.jam != null && !(s.traps[t.jam] && s.traps[t.jam].kind === 'faller' && s.traps[t.jam].block !== t.block && s.traps[t.jam].rest != null)) bad(`${q}: jam must name a Faller on another block, with its resting height`);
        if (t.sneeze && !(t.sneeze.near > CONFIG.LIGHT_RADIUS + 4 && t.sneeze.to > t.sneeze.from)) bad(`${q}: a sneeze needs a reachable distance and a stretch`);
        if (t.lull && !(t.lull.to > t.lull.from)) bad(`${q}: a lull needs a stretch`);
        if (!(t.shut > 0 && t.period >= t.shut + (t.warn != null ? t.warn : 0.6))) bad(`${q}: needs time to warn and to shut in each period`);
        return;
      }
      if (t.kind === 'throw') {
        if (!(t.at > sp && t.at < s.gap.x1)) bad(`${q}: mark must be between spawn and the gap end`);
        if (t.warn != null && !(t.warn >= 0.6)) bad(`${q}: the hand shows for at least 0.6 s`);
        if (t.fly != null && !(t.fly > 0)) bad(`${q}: needs a flight time`);
        if (!(t.from && Number.isFinite(t.from.x) && Number.isFinite(t.from.y))) bad(`${q}: needs the hand it is thrown from`);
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
    if (s.boss && s.boss.kind != null && !['mimic', 'shepherd', 'reflection'].includes(s.boss.kind)) bad(`${p}: unknown boss kind "${s.boss.kind}"`);
    if (s.doorBehind) {
      if (!isLast || s.exitX == null) bad(`${p}: a door behind the start needs the last screen's exit`);
      else if (!(s.exitX >= CONFIG.VIEW_X0 + 24 && s.exitX <= sp - 20)) bad(`${p}: the door behind the start must be in view, left of the spawn`);
      const no = BEHIND_NOT.filter((k) => s[k]);
      if (no.length) bad(`${p}: a door behind the start cannot be combined with ${no.join(', ')}`);
      if ((s.traps || []).some((t) => !['faller', 'plate', 'ghost'].includes(t.kind) || t.dark)) bad(`${p}: a door behind the start allows only fallers, plates and ghosts`);
      if ((s.blocks || []).some((b) => b.rail || b.slide || b.shy)) bad(`${p}: a door behind the start allows no sliding stones`);
    } else if (s.exitX != null && s.exitX <= s.gap.x1) bad(`${p}: exit must be past the gap`);
    if (s.shyDoor) {
      const d = s.shyDoor;
      const q = shyDoorOf(s);
      if (!isLast || s.exitX == null) bad(`${p}: a shy door needs the last screen's exit`);
      else if (s.runner) bad(`${p}: a door is shy or a runner, not both`);
      else {
        if (!(q.range > 0 && q.speed > 0 && q.back > 0 && q.back <= q.speed && q.speed < CONFIG.WALK_SPEED)) bad(`${p}: shy door needs a range, a speed under the walk speed and a slower way back`);
        if (!(q.min > s.gap.x1 && q.min < q.max && q.max <= CONFIG.VIEW_X1 - 24 && s.exitX >= q.min && s.exitX <= q.max)) bad(`${p}: shy door limits must lie past the gap, in view, around its home`);
      }
      if (d.range != null && !(d.range > 0)) bad(`${p}: shy door range`);
    }
    if (s.zone && s.light &&
      (s.light.x < s.zone.x || s.light.x > s.zone.x + s.zone.w ||
       s.light.y < s.zone.y || s.light.y > s.zone.y + s.zone.h)) bad(`${p}: light starts outside its zone`);
  });
  return errs;
}
