import { CONFIG } from './config.js';
import { darkness, eaterStates, sputterAt } from './core/dark.js';
import { mouthOf } from './core/biter.js';

/* Chapter 8: the dark. Drawn last, over the whole scene, in world coordinates.
 * Lit things that stay visible in the dark: the walker's eyes (a small light round them), Biter eyes, the Lamp Eater's eyes,
 * loose lamps, the glowing moth, an ember where a locked light sleeps. */

function eyes(ctx, x, y, color, r = 2.6, gap = 6) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x - gap, y, r, 0, Math.PI * 2);
  ctx.arc(x + gap, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function glow(ctx, x, y, r, color) {
  const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
  gr.addColorStop(0, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDark(ctx, g, time) {
  const s = g.level.screens[g.checkpoint];
  if (!s.dark && !s.dim && !s.eater && !s.card) return;
  const walking = g.mode === 'WALKING';
  const x = g.walker.x;
  const dark = darkness(s, x, g.clock, walking);
  const sput = (walking || g.mode === 'READY') && sputterAt(s, x);
  const x0 = g.cam.x - 120;
  const wy = g.walker.y - 22;
  ctx.save();
  if (dark) {
    ctx.fillStyle = 'rgba(2, 3, 9, 0.96)';
    ctx.beginPath();
    ctx.rect(x0, -40, CONFIG.SCREEN_W + 240, CONFIG.WORLD_H + 80);
    ctx.arc(x, wy, 46, 0, Math.PI * 2, true); // the little light of the eyes
    ctx.fill('evenodd');
    glow(ctx, x, wy, 60, 'rgba(250, 230, 160, 0.10)');
    eyes(ctx, x + 3, wy - 2, 'rgba(255, 240, 170, 0.95)');
  } else if (sput) {
    const flick = Math.sin(time * 38) + Math.sin(time * 23.7) > 0.3;
    ctx.fillStyle = flick ? 'rgba(2, 3, 9, 0.62)' : 'rgba(2, 3, 9, 0.06)';
    ctx.fillRect(x0, -40, CONFIG.SCREEN_W + 240, CONFIG.WORLD_H + 80);
  } else if (s.dim && g.clock >= s.dim.after && s.dim.flash) {
    ctx.fillStyle = 'rgba(210, 225, 255, 0.10)'; // a lightning flash
    ctx.fillRect(x0, -40, CONFIG.SCREEN_W + 240, CONFIG.WORLD_H + 80);
  }
  if (dark) {
    if (s.fakeLedge) { // the floor that looked like ledge
      ctx.fillStyle = 'rgba(70, 82, 112, 0.55)';
      ctx.fillRect(s.fakeLedge.from, CONFIG.BRIDGE_Y, s.fakeLedge.to - s.fakeLedge.from, 22);
    }
    for (const t of s.traps) { // Biter eyes mark where not to step
      if (t.kind !== 'biter') continue;
      const m = mouthOf(g.blocks[t.block] || s.blocks[t.block]);
      eyes(ctx, m.x + m.w / 2, m.y - 8, 'rgba(255, 190, 90, 0.9)', 2.2, 5);
    }
    for (const d of s.decoys || []) { // loose lamps
      glow(ctx, d.x, d.y, 34, 'rgba(255, 214, 120, 0.55)');
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (s.glow) { // the glowing moth hovers where the light wants to be
      const mx = s.glow.x + Math.cos(time * 2.4) * 10;
      const my = s.glow.y + Math.sin(time * 3.1) * 7;
      glow(ctx, mx, my, 40, 'rgba(160, 255, 220, 0.5)');
      ctx.fillStyle = '#d8fff0';
      ctx.beginPath();
      ctx.ellipse(mx - 5, my, 5, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(mx + 5, my, 5, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (walking && s.dark.some((w) => w.lock && x >= w.from && x < w.to)) { // an ember: the light sleeps here
      glow(ctx, g.light.x, g.light.y, 22, 'rgba(255, 120, 60, 0.45)');
    }
  }
  if (s.eater) { // the Lamp Eater: you mostly see its eyes
    for (const e of eaterStates(s.eater, g.clock)) {
      const col = e.lunge ? 'rgba(255, 90, 60, 1)' : e.warning ? 'rgba(255, 200, 80, 1)' : 'rgba(180, 140, 90, 0.55)';
      eyes(ctx, e.x, 34, col, e.warning || e.lunge ? 6 : 3.4, 16);
      if (e.warning || e.lunge) {
        ctx.strokeStyle = e.mode === 'lure' ? 'rgba(160, 255, 200, 0.55)' : 'rgba(255, 120, 80, 0.6)';
        ctx.lineWidth = e.lunge ? 4 : 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (e.lunge) glow(ctx, e.x, e.y, e.r, 'rgba(255, 80, 40, 0.25)');
    }
  }
  ctx.restore();
}
