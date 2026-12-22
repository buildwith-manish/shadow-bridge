import { CONFIG } from './config.js';
import { calm, sfxFall, sfxWin } from './audio.js';
import { state } from './state.js';
import { updateBlocksAndShadows } from './world.js';
import { spawnVictoryParticles, spawnFootPuff } from './particles.js';
import { syncControlsUI, resetCharacterToStart, showVictoryModal } from './flow.js';
import LEVELS from './data/levels.json';

/* =====================================================================
 * CHARACTER & SIMULATION STEP
 * ===================================================================== */
export let puffAccum = 0;

export function updateSimulation(dt) {
  const clampedDt = Math.min(dt, 0.05);
  if (!calm.matches) state.globalTime += clampedDt; // freezes decorative pulses

  // Only sub-step during active crossing/falling so planning & dragging stay feather-light
  const needsSubSteps = state.char.mode === 'WALKING' || state.char.mode === 'FALLING';
  const subSteps = needsSubSteps ? Math.max(1, Math.ceil(clampedDt / (1 / 120))) : 1;
  const stepDt = clampedDt / subSteps;

  const lvl = LEVELS[state.levelIndex];
  const waitX = lvl.leftCliffX - 12;

  for (let s = 0; s < subSteps; s++) {
    const isLastStep = (s === subSteps - 1);
    // Blocks hold still from GO until the walk or fall ends
    if (state.char.mode === 'INTRO' || state.char.mode === 'READY') state.levelTime += stepDt;
    updateBlocksAndShadows(true, isLastStep);

    const ch = state.char;
    if (ch.alertTimer > 0) {
      ch.alertTimer = Math.max(0, ch.alertTimer - stepDt);
    }

    if (ch.mode === 'INTRO') {
      ch.x += CONFIG.INTRO_SPEED * stepDt;
      ch.walkCycle += stepDt * 13;
      if (ch.x >= waitX) {
        ch.x = waitX;
        ch.mode = 'READY';
        ch.alertSymbol = '?';
        ch.alertTimer = 0.85;
        syncControlsUI();
      }
    } else if (ch.mode === 'WALKING') {
      ch.x += CONFIG.WALK_SPEED * stepDt;
      ch.walkCycle += stepDt * 13.5;

      puffAccum += stepDt;
      if (puffAccum >= 0.17) {
        puffAccum = 0;
        spawnFootPuff(ch.x - 4, ch.y - 1);
      }

      // Check if reached Exit Portal on right cliff
      if (ch.x >= lvl.exitX) {
        ch.x = lvl.exitX;
        ch.mode = 'VICTORY';
        updateBlocksAndShadows(false, true);
        if (!calm.matches) spawnVictoryParticles(lvl.exitX, CONFIG.BRIDGE_Y - 24);
        sfxWin();
        showVictoryModal();
        break;
      }

      // Check support beneath character's feet (left cliff, shadow polygon, or right cliff)
      const onLeftCliff = ch.x <= lvl.leftCliffX + 2;
      const onRightCliff = ch.x >= lvl.rightCliffX - 2;
      const onShadow = !onLeftCliff && !onRightCliff &&
        !state.gaps.some((g) => ch.x > g.x0 - CONFIG.BRIDGE_SAMPLE_STEP * 0.5 && ch.x < g.x1 + CONFIG.BRIDGE_SAMPLE_STEP * 0.5);

      if (!onLeftCliff && !onRightCliff && !onShadow) {
        ch.mode = 'FALLING';
        ch.vy = 25;
        ch.alertSymbol = '!';
        ch.alertTimer = 0.7;
        sfxFall();
        syncControlsUI();
      }
    } else if (ch.mode === 'FALLING') {
      ch.vy += CONFIG.GRAVITY * stepDt;
      ch.y += ch.vy * stepDt;
      ch.x += CONFIG.WALK_SPEED * 0.22 * stepDt;
      ch.rot += stepDt * 4.5;

      if (ch.y > CONFIG.WORLD_H + 85) {
        resetCharacterToStart(true);
        updateBlocksAndShadows(false, true);
        break;
      }
    }
  }

  if (state.ahaTimer > 0) {
    state.ahaTimer = Math.max(0, state.ahaTimer - clampedDt);
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= clampedDt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    } else {
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vy += 45 * clampedDt;
    }
  }

  for (let i = state.footPuffs.length - 1; i >= 0; i--) {
    const f = state.footPuffs[i];
    f.life -= clampedDt;
    if (f.life <= 0) {
      state.footPuffs.splice(i, 1);
    } else {
      f.x += f.vx * clampedDt;
      f.y += f.vy * clampedDt;
    }
  }
}
