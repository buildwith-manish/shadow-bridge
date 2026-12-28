import { DRIP } from './core/drip.js';

/* Level 35: the drips. The spout is always drawn, the drop swells before it falls, so it is seen before it can hurt. */
export function drawDrips(ctx, states, groundY) {
  ctx.save();
  for (const s of states) {
    ctx.strokeStyle = 'rgba(150, 220, 235, 0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.moveTo(s.x, 14);
    ctx.lineTo(s.x, groundY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f4ead8'; // a tooth it hangs from
    ctx.beginPath();
    ctx.moveTo(s.x - 14, 0);
    ctx.lineTo(s.x, 16);
    ctx.lineTo(s.x + 14, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(150, 220, 235, 0.9)';
    if (s.hang) {
      ctx.beginPath();
      ctx.arc(s.x, 16 + 6 * s.grow, 3 + 6 * s.grow, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.head != null && s.head - DRIP.LEN < groundY) {
      const top = Math.max(16, s.head - DRIP.LEN);
      const bottom = Math.min(groundY, s.head);
      if (bottom > top) ctx.fillRect(s.x - 4, top, 8, bottom - top);
    }
  }
  ctx.restore();
}
