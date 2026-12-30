import { CONFIG } from './config.js';
import { dawnTell, DAWN_WARN } from './core/dawn.js';
import { iceTell } from './core/ice.js';

/* Chapter 9: the chase. The ice on the ground, the shade of tall blocks, the brightening sky and the wall of light.
 * Pictures only, drawn in world coordinates. A passing or painted wall looks exactly like a real one. */

const ICE_TELL = 0.8; // seconds before a slide that the countdown ring shows

function drawIce(ctx, g, s, time, here) {
  const y = CONFIG.BRIDGE_Y;
  const from = s.origin;
  const ledge = Math.min(s.ice.to, s.gap.x0);
  ctx.save();
  ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
  ctx.fillRect(from, y, ledge - from, 5);
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = from + 14; x < ledge - 8; x += 26) { // glints
    ctx.moveTo(x, y + 12);
    ctx.lineTo(x + 8, y + 7);
  }
  ctx.stroke();
  if (s.ice.to > s.gap.x0) { // the slide carries on over the bridge
    ctx.setLineDash([14, 8]);
    ctx.lineDashOffset = -time * 60;
    ctx.beginPath();
    ctx.moveTo(s.gap.x0, y - 5);
    ctx.lineTo(s.ice.to, y - 5);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const left = here && g.mode === 'READY' ? iceTell(s, g.clock) : null;
  if (left != null && left <= ICE_TELL) { // the visible twin of the creak
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(g.walker.x, y - 68, 9, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * left) / ICE_TELL);
    ctx.stroke();
  }
  ctx.restore();
}

/** The shade a tall block throws away from each wall: where the walker is safe from the light. */
function drawShade(ctx, g, walls) {
  const y = CONFIG.BRIDGE_Y;
  ctx.fillStyle = 'rgba(30, 27, 75, 0.5)';
  for (const b of g.blocks) {
    if (!b.shade || b.gone) continue;
    for (const w of walls) {
      const near = w.dir > 0 ? b.x : b.x + b.w;
      const far = w.dir > 0 ? b.x + b.w : b.x;
      ctx.beginPath();
      ctx.moveTo(near, b.y);
      ctx.lineTo(far, b.y);
      ctx.lineTo(far + w.dir * b.shade, y);
      ctx.lineTo(near, y);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawWall(ctx, w, viewL, viewR, time) {
  const H = CONFIG.WORLD_H;
  const d = w.dir;
  const behind = d > 0 ? viewL : viewR;
  const gap = d * (behind - w.x); // > 0: the edge is still off the display
  if (gap > 0) { // a glow at that side, stronger as it closes in
    const a = Math.max(0, 0.45 - gap / 900);
    if (a <= 0) return;
    const gr = ctx.createLinearGradient(behind, 0, behind + d * 120, 0);
    gr.addColorStop(0, `rgba(253, 186, 116, ${a.toFixed(3)})`);
    gr.addColorStop(1, 'rgba(253, 186, 116, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(Math.min(behind, behind + d * 120), 0, 120, H);
    return;
  }
  const gr = ctx.createLinearGradient(w.x, 0, w.x - d * 260, 0);
  gr.addColorStop(0, 'rgba(255, 237, 180, 0.72)');
  gr.addColorStop(0.3, 'rgba(253, 186, 116, 0.46)');
  gr.addColorStop(1, 'rgba(251, 146, 60, 0.28)');
  ctx.fillStyle = gr;
  ctx.fillRect(Math.min(behind, w.x), 0, Math.abs(w.x - behind), H);
  ctx.strokeStyle = `rgba(255, 251, 235, ${(0.8 + 0.2 * Math.sin(time * 9)).toFixed(3)})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w.x, 0);
  ctx.lineTo(w.x, H);
  ctx.stroke();
}

/** How bright the sky's warning is now, 0..1. */
function brightening(s, clock) {
  let k = 0;
  for (const t of dawnTell(s, clock)) if (t.coming != null) k = Math.max(k, 1 - t.in / DAWN_WARN);
  return k;
}

export function drawChase(ctx, g, first, last, viewL, viewR, time) {
  for (let k = first; k <= last; k++) {
    const s = g.level.screens[k];
    if (s.ice) drawIce(ctx, g, s, time, k === g.checkpoint);
  }
  const s = g.level.screens[g.checkpoint];
  if (!s.dawn) return;
  const walls = g.blocks.dawn || [];
  ctx.save();
  const k = brightening(s, g.clock);
  if (k > 0) {
    ctx.fillStyle = `rgba(253, 186, 116, ${(0.22 * k).toFixed(3)})`;
    ctx.fillRect(viewL, 0, viewR - viewL, CONFIG.WORLD_H);
  }
  for (const w of walls) drawWall(ctx, w, viewL, viewR, time);
  drawShade(ctx, g, walls);
  ctx.restore();
}
