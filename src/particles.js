import { CONFIG } from './config.js';
import { state } from './state.js';

/* =====================================================================
 * PARTICLES & VISUAL FEEDBACK
 * ===================================================================== */
export function spawnBridgeAhaParticles(x0, x1) {
  const count = 24;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    state.particles.push({
      x: x0 + (x1 - x0) * t + (Math.random() - 0.5) * 14,
      y: CONFIG.BRIDGE_Y - 2 + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 22,
      vy: -26 - Math.random() * 42,
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.9,
      r: 2.2 + Math.random() * 2.4,
      color: i % 2 === 0 ? '#38bdf8' : '#fde68a'
    });
  }
}

export function spawnVictoryParticles(px, py) {
  for (let i = 0; i < 34; i++) {
    const ang = (Math.PI * 2 * i) / 34 + Math.random() * 0.2;
    const spd = 55 + Math.random() * 130;
    state.particles.push({
      x: px,
      y: py,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 40,
      life: 0.75 + Math.random() * 0.45,
      maxLife: 1.2,
      r: 2.5 + Math.random() * 2.8,
      color: i % 3 === 0 ? '#fbbf24' : (i % 3 === 1 ? '#2dd4bf' : '#f8fafc')
    });
  }
}

export function spawnFootPuff(px, py) {
  state.footPuffs.push({
    x: px,
    y: py,
    vx: -18 - Math.random() * 14,
    vy: -8 - Math.random() * 12,
    life: 0.28,
    maxLife: 0.28,
    r: 3.2
  });
}
