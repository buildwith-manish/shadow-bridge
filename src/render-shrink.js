/* Chapter 7: lanterns that restore the Shrinking lamp, and a dashed ring showing how far the light still reaches. */
export function drawShrink(ctx, screen, groundY, walkerX, range, lx, ly) {
  for (const x of screen.shrink.lanterns) {
    const lit = walkerX >= x;
    ctx.fillStyle = '#6b5a3a';
    ctx.fillRect(x - 2, groundY - 46, 4, 46);
    ctx.fillStyle = lit ? '#ffd36b' : '#8a7a55';
    ctx.beginPath();
    ctx.arc(x, groundY - 54, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  if (range == null) return;
  ctx.save();
  ctx.setLineDash([6, 10]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 211, 107, 0.55)';
  ctx.beginPath();
  ctx.arc(lx, ly, range, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
