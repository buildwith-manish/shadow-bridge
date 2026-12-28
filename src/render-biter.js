import { CONFIG } from './config.js';
import { biterPhase, mouthOf } from './core/biter.js';

/* Chapter 7: the Biter. Two dim eyes on its block show where it is before it has ever bitten; they light up for the
 * warning; the patch of ground it owns is outlined while it warns and shows teeth while it is shut. */
/* The moth it is watching. */
function drawMoth(ctx, x, y) {
  ctx.fillStyle = '#e9dcc3';
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + d * 7, y, 8, 5, d * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBiter(ctx, t, block, phase, lx, ly) {
  const m = mouthOf({ ...block, biter: t });
  const awake = phase === 'warn' || phase === 'shut';
  if (t.plain && !awake) return; // a plain-looking shadow: no eyes or mouth until it warns
  ctx.save();
  if (t.sneeze) { // level 35: how close the light must come to tickle it, shown from the start
    const n = t.sneeze.near;
    ctx.strokeStyle = 'rgba(150, 230, 170, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.strokeRect(block.x - n, block.y - n, block.w + 2 * n, block.h + 2 * n);
    ctx.setLineDash([]);
  }
  ctx.fillStyle = 'rgba(20, 8, 14, 0.75)';
  ctx.fillRect(m.x, m.y + m.h - 7, m.w, 7); // the mouth on the block
  if (phase === 'asleep' && t.lull) drawMoth(ctx, m.x + m.w / 2, m.y - 22);
  ctx.fillStyle = awake ? '#ffd23f' : 'rgba(255, 210, 63, 0.35)';
  for (const f of [0.32, 0.68]) {
    ctx.beginPath();
    ctx.ellipse(m.x + m.w * f, m.y + m.h * 0.38, 5, awake ? 5 : 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (awake && ly < m.y + m.h - 1) {
    const G = CONFIG.BRIDGE_Y;
    const k = (G - ly) / (m.y + m.h - ly);
    const a = lx + (m.x - lx) * k;
    const b = lx + (m.x + m.w - lx) * k;
    if (phase === 'warn') {
      ctx.strokeStyle = '#ff5a5a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(a, G - 9, b - a, 18);
      if (t.plain) { // faint teeth, so it is seen before it can hurt
        ctx.fillStyle = 'rgba(244, 234, 216, 0.55)';
        for (let x = a; x + 16 <= b; x += 16) {
          ctx.beginPath();
          ctx.moveTo(x, G - 9);
          ctx.lineTo(x + 8, G + 1);
          ctx.lineTo(x + 16, G - 9);
          ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = '#3a0712';
      ctx.fillRect(a, G - 9, b - a, 20);
      ctx.fillStyle = '#f4ead8';
      const n = Math.max(3, Math.round((b - a) / 16));
      const w = (b - a) / n;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.moveTo(a + i * w, G - 9);
        ctx.lineTo(a + (i + 0.5) * w, G + 3);
        ctx.lineTo(a + (i + 1) * w, G - 9);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}


/** The friendly Biter under the walker's feet while it carries them. */
export function drawRide(ctx, x, G) {
  ctx.fillStyle = '#141018';
  ctx.beginPath();
  ctx.ellipse(x, G + 14, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 230, 170, 0.95)'; // green eyes: a friend
  for (const dx of [8, 22]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, G + 11, 3.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** "Ptoo": droplets arcing back to the ledge for a moment after a spit. k runs 0..1. */
export function drawSpit(ctx, fromX, toX, G, k) {
  ctx.fillStyle = `rgba(244, 234, 216, ${0.9 * (1 - k)})`;
  for (let i = 0; i < 6; i++) {
    const p = Math.max(0, Math.min(1, k * 1.6 - i * 0.1));
    ctx.beginPath();
    ctx.arc(fromX + (toX - fromX) * p, G - 90 * Math.sin(Math.PI * p), 6 - i * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
