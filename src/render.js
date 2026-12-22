import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { state, bgStars, bgPillars } from './state.js';
import { view, upright } from './canvas.js';
import LEVELS from './data/levels.json';

/* =====================================================================
 * CANVAS 2D RENDERER (SIMPLE FLAT ART, SOFT PENUMBRA, DARK BACKDROP)
 * ===================================================================== */
export function fillPolygon(poly, fillStyle) {
  if (!poly || poly.length < 3) return;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(poly[0].x, poly[0].y);
  for (let i = 1; i < poly.length; i++) {
    ctx.lineTo(poly[i].x, poly[i].y);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawScene() {
  const W = CONFIG.WORLD_W;
  const H = CONFIG.WORLD_H;
  const lvl = LEVELS[state.levelIndex];
  const lx = state.light.x;
  const ly = state.light.y;

  ctx.save();
  ctx.setTransform(view.sx, 0, 0, view.sy, -view.x0 * view.sx, 0);

  // 1. Dark nocturnal background
  ctx.fillStyle = '#090d18';
  ctx.fillRect(0, 0, W, H);

  // Subtle stars in upper night sky
  for (let i = 0; i < bgStars.length; i++) {
    const st = bgStars[i];
    const tw = 0.25 + 0.2 * Math.sin(state.globalTime * 1.8 + st.phase);
    ctx.fillStyle = `rgba(203, 213, 225, ${tw.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant flat architectural ruin pillars (gives visual surface for cast shadows)
  ctx.fillStyle = '#0e1424';
  for (let i = 0; i < bgPillars.length; i++) {
    const p = bgPillars[i];
    ctx.fillRect(p.x, p.topY, p.w, H - p.topY);
    ctx.fillRect(p.x - 6, p.topY, p.w + 12, 8);
  }

  // 2. Radial Light Pool (exactly visualizes LIGHT_RANGE on the backdrop wall)
  const lightPool = ctx.createRadialGradient(lx, ly, 8, lx, ly, CONFIG.LIGHT_RANGE);
  lightPool.addColorStop(0.0, 'rgba(253, 224, 130, 0.28)');
  lightPool.addColorStop(0.35, 'rgba(148, 163, 196, 0.15)');
  lightPool.addColorStop(0.78, 'rgba(71, 85, 118, 0.07)');
  lightPool.addColorStop(0.96, 'rgba(30, 41, 68, 0.02)');
  lightPool.addColorStop(1.0, 'rgba(9, 13, 24, 0)');
  ctx.fillStyle = lightPool;
  ctx.beginPath();
  ctx.arc(lx, ly, CONFIG.LIGHT_RANGE, 0, Math.PI * 2);
  ctx.fill();

  // Subtle outer ring showing maximum light projection range
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(lx, ly, CONFIG.LIGHT_RANGE, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Cast Shadow Polygons (3-pass fast layered penumbra for silky soft edges)
  for (let i = 0; i < state.shadowData.length; i++) {
    const sd = state.shadowData[i];
    fillPolygon(sd.outerPenPoly, 'rgba(4, 6, 13, 0.24)');
    fillPolygon(sd.innerPenPoly, 'rgba(4, 6, 13, 0.38)');
    fillPolygon(sd.corePoly,     'rgba(4, 6, 13, 0.78)');
  }

  // 4. Subtle Chasm Horizon Guide & Walkable Shadow Treads
  ctx.save();
  ctx.setLineDash([5, 7]);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lvl.leftCliffX, CONFIG.BRIDGE_Y);
  ctx.lineTo(lvl.rightCliffX, CONFIG.BRIDGE_Y);
  ctx.stroke();
  ctx.restore();

  // Highlight partial shadow treads along the bridge plane so player sees alignment live
  if (!state.bridgeConnected) {
    for (let i = 0; i < state.treadSegments.length; i++) {
      const seg = state.treadSegments[i];
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.52)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(seg.x0, CONFIG.BRIDGE_Y);
      ctx.lineTo(seg.x1, CONFIG.BRIDGE_Y);
      ctx.stroke();
    }
  } else {
    // 5. Continuous Bridge Path Glow + "Aha!" Sweep Animation
    const pulse = 0.72 + 0.28 * Math.sin(state.globalTime * 5.2);
    const x0 = lvl.leftCliffX;
    const x1 = lvl.rightCliffX;

    // Wide ambient glow band (no expensive shadowBlur filter)
    ctx.strokeStyle = `rgba(45, 212, 191, ${(0.22 * pulse).toFixed(3)})`;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, CONFIG.BRIDGE_Y);
    ctx.lineTo(x1, CONFIG.BRIDGE_Y);
    ctx.stroke();

    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.48 * pulse).toFixed(3)})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x0, CONFIG.BRIDGE_Y);
    ctx.lineTo(x1, CONFIG.BRIDGE_Y);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, CONFIG.BRIDGE_Y);
    ctx.lineTo(x1, CONFIG.BRIDGE_Y);
    ctx.stroke();

    // Short "Aha!" connection sweep wave when bridge first locks in
    if (state.ahaTimer > 0) {
      const prog = 1 - state.ahaTimer / 0.72;
      const sweepX = x0 + (x1 - x0) * Math.min(1, prog * 1.25);
      const fade = Math.sin(prog * Math.PI);

      const sweepGrad = ctx.createLinearGradient(sweepX - 90, 0, sweepX + 30, 0);
      sweepGrad.addColorStop(0, 'rgba(253, 230, 138, 0)');
      sweepGrad.addColorStop(0.7, `rgba(253, 230, 138, ${(0.85 * fade).toFixed(3)})`);
      sweepGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.strokeStyle = sweepGrad;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x0, CONFIG.BRIDGE_Y);
      ctx.lineTo(x1, CONFIG.BRIDGE_Y);
      ctx.stroke();

      // Expanding ring around middle of newly formed bridge
      const midX = (x0 + x1) * 0.5;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * (1 - prog)).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(midX, CONFIG.BRIDGE_Y, 14 + prog * 68, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Red dashes mark every uncovered part of the gap
  ctx.save();
  ctx.setLineDash([9, 5]);
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 4;
  for (let i = 0; i < state.gaps.length; i++) {
    const g = state.gaps[i];
    ctx.beginPath();
    ctx.moveTo(g.x0 - 1, CONFIG.BRIDGE_Y);
    ctx.lineTo(g.x1 + 1, CONFIG.BRIDGE_Y);
    ctx.stroke();
  }
  ctx.restore();

  // 6. Floating Blocks & Motion Tracks
  for (let i = 0; i < state.liveBlocks.length; i++) {
    const b = state.liveBlocks[i];

    // Draw subtle dotted rail for moving blocks
    if (b.motion) {
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (b.motion.axis === 'x') {
        const cy = b.baseY + b.h * 0.5;
        ctx.moveTo(b.baseX + b.w * 0.5 - b.motion.amp, cy);
        ctx.lineTo(b.baseX + b.w * 0.5 + b.motion.amp, cy);
      } else {
        const cx = b.baseX + b.w * 0.5;
        ctx.moveTo(cx, b.baseY + b.h * 0.5 - b.motion.amp);
        ctx.lineTo(cx, b.baseY + b.h * 0.5 + b.motion.amp);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Block body
    drawRoundedRect(b.x, b.y, b.w, b.h, 5);
    ctx.fillStyle = b.motion ? '#22314c' : '#1b2438';
    ctx.fill();

    // Subtle directional rim highlight facing the light orb
    ctx.strokeStyle = b.motion ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (ly < b.y) {
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 4, b.y + 1);
      ctx.lineTo(b.x + b.w - 4, b.y + 1);
      ctx.stroke();
    }

    // Center glyph for moving blocks
    if (b.motion) {
      const mcx = b.x + b.w * 0.5;
      const mcy = b.y + b.h * 0.5;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(mcx, mcy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 7. Solid Foreground Cliffs (Left & Right)
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, CONFIG.BRIDGE_Y, lvl.leftCliffX, H - CONFIG.BRIDGE_Y);
  ctx.fillRect(lvl.rightCliffX, CONFIG.BRIDGE_Y, W - lvl.rightCliffX, H - CONFIG.BRIDGE_Y);

  // Cliff top ledges
  ctx.fillStyle = '#27344d';
  ctx.fillRect(0, CONFIG.BRIDGE_Y, lvl.leftCliffX, 5);
  ctx.fillRect(lvl.rightCliffX, CONFIG.BRIDGE_Y, W - lvl.rightCliffX, 5);

  // Chasm depth mist at bottom
  const mistGrad = ctx.createLinearGradient(0, H - 75, 0, H);
  mistGrad.addColorStop(0, 'rgba(7, 10, 18, 0)');
  mistGrad.addColorStop(1, 'rgba(5, 7, 14, 0.92)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(lvl.leftCliffX, H - 75, lvl.rightCliffX - lvl.leftCliffX, 75);

  // 8. Exit Portal / Archway on Right Cliff
  upright(lvl.exitX, CONFIG.BRIDGE_Y, () => drawExitPortal(lvl.exitX, CONFIG.BRIDGE_Y));

  // 9. Restricted Light Zone Frame (Levels 3 & 5)
  if (lvl.lightZone) {
    const z = lvl.lightZone;
    ctx.save();
    drawRoundedRect(z.x, z.y, z.w, z.h, 12);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.035)';
    ctx.fill();
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -state.globalTime * 16;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.52)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    upright(z.x + 10, z.y + 16, () => ctx.fillText('LIGHT ZONE', z.x + 10, z.y + 16));
  }

  // 10. Footstep Dust & Celebration Particles
  for (let i = 0; i < state.footPuffs.length; i++) {
    const f = state.footPuffs[i];
    const a = Math.max(0, f.life / f.maxLife) * 0.45;
    ctx.fillStyle = `rgba(203, 213, 225, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r * (1.3 - a), 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < state.particles.length; i++) {
    const p = state.particles[i];
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 11. Character
  upright(state.char.x, state.char.y, drawCharacter);

  // 12. Draggable Light Orb
  upright(lx, ly, () => drawLightOrb(lx, ly));

  ctx.restore();
}

export function drawExitPortal(ex, ey) {
  const pulse = 0.75 + 0.25 * Math.sin(state.globalTime * 3.8);

  // Outer arch
  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ex - 22, ey - 54, 44, 54, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Glowing doorway interior
  const portalGrad = ctx.createLinearGradient(ex, ey - 46, ex, ey);
  portalGrad.addColorStop(0, `rgba(56, 189, 248, ${(0.85 * pulse).toFixed(2)})`);
  portalGrad.addColorStop(1, `rgba(20, 184, 166, ${(0.45 * pulse).toFixed(2)})`);
  ctx.fillStyle = portalGrad;
  drawRoundedRect(ex - 14, ey - 46, 28, 46, 13);
  ctx.fill();

  // Floating diamond beacon above arch
  const bob = Math.sin(state.globalTime * 3.2) * 3;
  ctx.fillStyle = '#a5f3fc';
  ctx.beginPath();
  ctx.moveTo(ex, ey - 68 + bob);
  ctx.lineTo(ex + 5, ey - 62 + bob);
  ctx.lineTo(ex, ey - 56 + bob);
  ctx.lineTo(ex - 5, ey - 62 + bob);
  ctx.closePath();
  ctx.fill();
}

export function drawCharacter() {
  const ch = state.char;
  if (ch.mode === 'VICTORY') return;

  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (ch.mode === 'FALLING') {
    ctx.rotate(ch.rot);
  }

  const isMoving = ch.mode === 'WALKING' || ch.mode === 'INTRO';
  const stride = isMoving ? Math.sin(ch.walkCycle) : 0;
  const bodyBob = isMoving ? Math.abs(Math.cos(ch.walkCycle)) * 2.2 : Math.sin(state.globalTime * 3) * 0.8;

  // Feet
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(-3, -7);
  ctx.lineTo(-3 + stride * 5, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(3, -7);
  ctx.lineTo(3 - stride * 5, 0);
  ctx.stroke();

  // Cloak / Body
  ctx.translate(0, -bodyBob);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-9, -6);
  ctx.lineTo(-6, -22);
  ctx.lineTo(6, -22);
  ctx.lineTo(8, -6);
  ctx.closePath();
  ctx.fill();

  // Trailing scarf
  const scarfWave = Math.sin(state.globalTime * 7) * 2 + (isMoving ? -4 : 0);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-3, -20);
  ctx.quadraticCurveTo(-11, -18, -14 + scarfWave, -13);
  ctx.stroke();

  // Head / Hood
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(1, -26, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Glowing eyes looking right (or down at the gap when waiting!)
  const peerDown = ch.mode === 'READY' && !state.bridgeConnected ? 1.3 : 0;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(3.2, -26.5 + peerDown, 1.4, 0, Math.PI * 2);
  ctx.arc(6.2, -26.5 + peerDown, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Expressive '?' or '!' bubble
  if (ch.alertTimer > 0 && ch.alertSymbol) {
    ctx.fillStyle = ch.alertSymbol === '!' ? '#fda4af' : '#fde68a';
    ctx.font = '800 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ch.alertSymbol, 1, -39);
  }

  ctx.restore();
}

export function drawLightOrb(lx, ly) {
  const locked = state.char.mode === 'WALKING' || state.char.mode === 'FALLING';
  const pulse = 1 + 0.07 * Math.sin(state.globalTime * 4.2);

  // Outer warm bloom
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 52);
  glow.addColorStop(0.0, 'rgba(254, 243, 199, 0.92)');
  glow.addColorStop(0.32, 'rgba(251, 191, 36, 0.55)');
  glow.addColorStop(0.7, 'rgba(245, 158, 11, 0.14)');
  glow.addColorStop(1.0, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 52, 0, Math.PI * 2);
  ctx.fill();

  // Drag tutorial ripple on Level 1 before first move
  if (!state.hasMovedLightOnce && state.levelIndex === 0 && !locked) {
    const ringT = (state.globalTime * 0.9) % 1;
    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.7 * (1 - ringT)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lx, ly, CONFIG.LIGHT_RADIUS + 6 + ringT * 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(9, 13, 24, 0.78)';
    drawRoundedRect(lx - 42, ly - 48, 84, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DRAG', lx, ly - 33);
  }

  // Tactile drag ring (or subtle lock ring while walking)
  ctx.strokeStyle = locked
    ? 'rgba(148, 163, 184, 0.45)'
    : (state.draggingLight ? 'rgba(255, 255, 255, 0.9)' : 'rgba(253, 224, 71, 0.55)');
  ctx.lineWidth = state.draggingLight ? 2.4 : 1.5;
  ctx.beginPath();
  ctx.arc(lx, ly, (CONFIG.LIGHT_RADIUS + 6) * (state.draggingLight ? 1.12 : pulse), 0, Math.PI * 2);
  ctx.stroke();

  // Solid luminous orb core
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(lx, ly, CONFIG.LIGHT_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(lx, ly, CONFIG.LIGHT_RADIUS * 0.58, 0, Math.PI * 2);
  ctx.fill();
}
