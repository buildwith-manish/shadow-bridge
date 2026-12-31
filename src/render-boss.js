/* Level 50: the giant figure, the hand that throws, and the silver glint before the controls reverse. Reads, never changes. */
import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { upright } from './canvas.js';

const disc = (x, y, r, fill) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
};

/** The figure fills its block: it is drawn as what casts the shadow. In a blackout its eyes glow harder. */
export function drawFigure(b, dark) {
  const cx = b.x + b.w / 2;
  const head = b.w * 0.3;
  const top = b.y + head * 2;
  upright(cx, b.y + b.h / 2, () => {
    ctx.save();
    ctx.fillStyle = '#141b2d';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); // shoulders and body
    ctx.moveTo(b.x, b.y + b.h);
    ctx.lineTo(b.x, top + 14);
    ctx.quadraticCurveTo(cx, top - 16, b.x + b.w, top + 14);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    disc(cx, b.y + head, head, '#141b2d');
    ctx.stroke();
    ctx.restore();
  });
  drawEyes(b, dark);
}

/** The eyes alone: drawn again over a blackout, where they are the one thing left to see. */
export function drawEyes(b, dark) {
  const cx = b.x + b.w / 2;
  const head = b.w * 0.3;
  upright(cx, b.y + b.h / 2, () => {
    ctx.save();
    ctx.shadowColor = '#fde68a';
    ctx.shadowBlur = dark ? 24 : 8;
    for (const s of [-1, 1]) disc(cx + s * head * 0.4, b.y + head * 0.9, dark ? 5 : 3.5, '#fde68a');
    ctx.restore();
  });
}

/** The hands of a screen's throws. Raised, with a "!", while it warns; open until the block has left. */
export function drawHands(screen, walkerX) {
  for (const t of screen.traps) {
    if (t.kind !== 'throw') continue;
    const release = t.at + t.warn * CONFIG.WALK_SPEED;
    if (walkerX >= release + t.fly * CONFIG.WALK_SPEED) continue;
    const raised = walkerX >= t.at && walkerX < release;
    const { x } = t.from;
    const y = t.from.y - (raised ? 12 : 0);
    upright(x, y, () => {
      ctx.save();
      const tone = raised ? '#fca5a5' : 'rgba(148, 163, 184, 0.6)';
      disc(x, y + 8, 11, tone);
      ctx.strokeStyle = tone;
      ctx.lineCap = 'round';
      ctx.lineWidth = 5;
      for (let i = -2; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 6 + 3, y + 2);
        ctx.lineTo(x + i * 8 + 4, y - (raised ? 18 : 8));
        ctx.stroke();
      }
      if (raised) {
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', x, y - 28);
      }
      ctx.restore();
    });
  }
}

/** A silver four-point star near the top of the screen: the controls are about to turn round. */
export function drawGlint(screen, time) {
  const x = screen.origin + CONFIG.SCREEN_W / 2;
  const y = 44;
  const r = 22 + 6 * Math.sin(time * 14);
  ctx.save();
  ctx.fillStyle = '#e2eefa';
  ctx.shadowColor = '#e2eefa';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const d = i % 2 ? r * 0.25 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The true ending: a still golden light over the whole picture. */
export function drawGoldenLight(context) {
  const { width, height } = context.canvas;
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  const glow = context.createRadialGradient(width / 2, height * 0.4, 0, width / 2, height * 0.4, Math.hypot(width, height) * 0.7);
  glow.addColorStop(0, 'rgba(255, 236, 170, 0.75)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0.25)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.restore();
}
