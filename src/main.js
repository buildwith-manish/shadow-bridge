import './style.css';
import './input.js';
import { loadLevel } from './flow.js';
import { updateSimulation } from './sim.js';
import { resizeCanvas } from './canvas.js';
import { drawScene } from './render.js';

/* =====================================================================
 * MAIN ANIMATION LOOP
 * ===================================================================== */
export let lastTime = performance.now();

export function frame(now) {
  const dt = (now - lastTime) * 0.001;
  lastTime = now;

  updateSimulation(dt);
  drawScene();
  requestAnimationFrame(frame);
}

// Initialize prototype
resizeCanvas();
loadLevel(0);
requestAnimationFrame(frame);
