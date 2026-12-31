import { drawBiter, drawRide, drawSpit } from './render-biter.js';
import { riding, sneezeRide } from './core/biter.js';
import { drawShrink } from './render-shrink.js';
import { drawDrips } from './render-drip.js';
import { drawDark } from './render-dark.js';
import { drawChase } from './render-chase.js';
import { drawEyes, drawFigure, drawGlint, drawGoldenLight, drawHands } from './render-boss.js';
import { dripStates } from './core/drip.js';
import { biterPhase } from './core/biter.js';
import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { state, bgStars, bgPillars } from './state.js';
import { view, upright } from './canvas.js';
import { buildBlockShadowPolygon } from './geometry.js';
import { applyTraps, blockPosition, castsShadow, glintOn, liveDoorX, trapElapsed } from './core/game.js';
import { bestStars } from './save.js';
import { ALL_LEVELS } from './data/all.js';
import { drawLampBeams, drawLampBodies, drawSliderMark, drawSliderTrack, drawWind } from './render-lamps.js';
import { drawMirrors, drawReflections } from './render-mirror.js';
import { drawMothBody, drawMoths, mothHidesCrack } from './render-moth.js';
import { drawPortalRings, drawPortalShadows } from './render-portal.js';

/* =====================================================================
 * CANVAS 2D RENDERER. Reads the simulation, never changes it.
 * The camera is game.cam.x; every screen is drawn at its world position.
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

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

function drawBackdrop(o) {
  const W = CONFIG.SCREEN_W;
  const H = CONFIG.WORLD_H;
  ctx.fillStyle = '#090d18';
  ctx.fillRect(o, 0, W, H);
  for (let i = 0; i < bgStars.length; i++) {
    const st = bgStars[i];
    const tw = 0.25 + 0.2 * Math.sin(state.globalTime * 1.8 + st.phase);
    ctx.fillStyle = `rgba(203, 213, 225, ${tw.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(o + st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#0e1424';
  for (let i = 0; i < bgPillars.length; i++) {
    const p = bgPillars[i];
    ctx.fillRect(o + p.x, p.topY, p.w, H - p.topY);
    ctx.fillRect(o + p.x - 6, p.topY, p.w + 12, 8);
  }
}

function drawGround(s) {
  const H = CONFIG.WORLD_H;
  const W = CONFIG.SCREEN_W;
  const y = CONFIG.BRIDGE_Y;
  ctx.fillStyle = '#111827';
  ctx.fillRect(s.origin, y, s.gap.x0 - s.origin, H - y);
  ctx.fillRect(s.gap.x1, y, s.origin + W - s.gap.x1, H - y);
  ctx.fillStyle = '#27344d';
  ctx.fillRect(s.origin, y, s.gap.x0 - s.origin, 5);
  ctx.fillRect(s.gap.x1, y, s.origin + W - s.gap.x1, 5);

  const mist = ctx.createLinearGradient(0, H - 75, 0, H);
  mist.addColorStop(0, 'rgba(7, 10, 18, 0)');
  mist.addColorStop(1, 'rgba(5, 7, 14, 0.92)');
  ctx.fillStyle = mist;
  ctx.fillRect(s.gap.x0, H - 75, s.gap.x1 - s.gap.x0, 75);
}

function drawCheckpointFlag(s, reached) {
  const x = s.spawnX - 26;
  const y = CONFIG.BRIDGE_Y;
  upright(x, y, () => {
    ctx.strokeStyle = reached ? '#e2e8f0' : '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 34);
    ctx.stroke();
    ctx.fillStyle = reached ? '#2dd4bf' : '#334155';
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x + 18, y - 28);
    ctx.lineTo(x, y - 21);
    ctx.closePath();
    ctx.fill();
  });
}

/* A pressure plate on the walking line. It sinks and lights up once stepped on. */
function drawPlate(x, pressed) {
  const y = CONFIG.BRIDGE_Y;
  ctx.fillStyle = pressed ? '#2dd4bf' : '#fbbf24';
  drawRoundedRect(x - 15, y - (pressed ? 2 : 6), 30, pressed ? 4 : 8, 2);
  ctx.fill();
}

/* The faller's tell: a broken lower-right corner. */
function drawCrack(b) {
  const x = b.x + b.w;
  const y = b.y + b.h;
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.lineTo(x - 17, y - 9);
  ctx.lineTo(x - 20, y - 15);
  ctx.lineTo(x - 9, y - 19);
  ctx.lineTo(x, y - 17);
  ctx.moveTo(x - 17, y - 9);
  ctx.lineTo(x - 7, y - 6);
  ctx.stroke();
}

function drawBlock(b, motion, lightY) {
  const baseX = b.baseX;
  const baseY = b.baseY;
  if (motion) {
    ctx.save();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (motion.axis === 'x') {
      const cy = baseY + b.h * 0.5;
      ctx.moveTo(baseX + b.w * 0.5 - motion.amp, cy);
      ctx.lineTo(baseX + b.w * 0.5 + motion.amp, cy);
    } else {
      const cx = baseX + b.w * 0.5;
      ctx.moveTo(cx, baseY + b.h * 0.5 - motion.amp);
      ctx.lineTo(cx, baseY + b.h * 0.5 + motion.amp);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (b.angle) {
    ctx.translate(b.x + b.w * 0.5, b.y + b.h * 0.5);
    ctx.rotate(b.angle);
    ctx.translate(-(b.x + b.w * 0.5), -(b.y + b.h * 0.5));
  }
  drawRoundedRect(b.x, b.y, b.w, b.h, 5);
  ctx.fillStyle = motion ? '#22314c' : '#1b2438';
  ctx.fill();
  ctx.strokeStyle = motion ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (b.cracked) drawCrack(b);

  if (lightY < b.y) {
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x + 4, b.y + 1);
    ctx.lineTo(b.x + b.w - 4, b.y + 1);
    ctx.stroke();
  }
  if (motion) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(b.x + b.w * 0.5, b.y + b.h * 0.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* Chapter 6: a silver frame while the controls are reversed. It ends where control returns to normal, so the end can
 * be seen before the walker reaches it. The arrows say which way is turned round. */
function drawMirrorFrame(s, walkerX) {
  const f = s.flip || {};
  if (f.unframed || (f.until != null && walkerX >= f.until) || (f.glint && walkerX < f.from)) return; // a glint comes first
  const x0 = s.origin + 8;
  const x1 = f.until != null ? f.until : s.origin + CONFIG.SCREEN_W - 8;
  ctx.save();
  ctx.strokeStyle = 'rgba(214, 228, 240, 0.85)';
  ctx.lineWidth = 6;
  ctx.strokeRect(x0, 8, x1 - x0, CONFIG.WORLD_H - 16);
  ctx.lineWidth = 2;
  ctx.strokeRect(x0 + 8, 16, x1 - x0 - 16, CONFIG.WORLD_H - 32);
  ctx.fillStyle = 'rgba(214, 228, 240, 0.9)';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  if (s.flip) upright(x0 + 40, 36, () => ctx.fillText(`${f.x ? '⇆' : ''}${f.y ? ' ⇅' : ''}`, x0 + 22, 24));
  ctx.restore();
}

/* The moth's mirror zone: a pale band the light can be in, shown before any moth lands. */
function drawMirrorZone(s) {
  const m = s.moths.find((q) => q.mirrorAt != null);
  if (!m) return;
  const x = s.origin + m.mirrorAt;
  ctx.save();
  ctx.fillStyle = 'rgba(214, 228, 240, 0.09)';
  ctx.fillRect(x, 26, s.origin + CONFIG.VIEW_X1 - x, CONFIG.BRIDGE_Y - 84);
  ctx.setLineDash([10, 6]);
  ctx.strokeStyle = 'rgba(214, 228, 240, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 26);
  ctx.lineTo(x, CONFIG.BRIDGE_Y - 58);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214, 228, 240, 0.85)';
  ctx.font = `800 11px ${FONT}`;
  ctx.textAlign = 'left';
  upright(x + 8, 200, () => ctx.fillText('MIRROR ZONE ⇆', x + 8, 204));
  ctx.restore();
}

/* The twin above: it copies your steps, and needs the same shadow under its feet. */
function drawUpperWalker(g, s, k) {
  const y = s.upper.y;
  const x = k === g.screen ? Math.max(s.spawnX, g.walker.x) : s.spawnX;
  ctx.save();
  ctx.setLineDash([3, 7]);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(s.gap.x0, y);
  ctx.lineTo(s.gap.x1, y);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.75;
  upright(x, y + (k === g.screen ? g.walker.y - CONFIG.BRIDGE_Y : 0), () => drawCharacter({ x, y: y + (k === g.screen ? g.walker.y - CONFIG.BRIDGE_Y : 0) }), true);
  ctx.restore();
}

/* The boss of chapter 6: your evil twin. Before and while a trap goes off it points at the block it is attacking. */
function drawReflectionBoss(s, walkerX) {
  const { x, y } = s.boss;
  ctx.save();
  ctx.fillStyle = 'rgba(30, 27, 75, 0.95)';
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 34);
  ctx.lineTo(x - 12, y - 6);
  ctx.lineTo(x + 12, y - 6);
  ctx.lineTo(x + 20, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const lead = CONFIG.WALK_SPEED * 0.9;
  const next = s.traps.find((t) => t.at != null && walkerX > t.at - lead && walkerX < t.at + (t.warn || 0.7) * CONFIG.WALK_SPEED);
  if (next) {
    const b = s.blocks[next.block];
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(b.x + b.w / 2, b.y + b.h / 2);
    ctx.stroke();
    ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
  }
  ctx.restore();
}

function drawLightPool(x, y) {
  const lightPool = ctx.createRadialGradient(x, y, 8, x, y, CONFIG.LIGHT_RANGE);
  lightPool.addColorStop(0.0, 'rgba(253, 224, 130, 0.28)');
  lightPool.addColorStop(0.35, 'rgba(148, 163, 196, 0.15)');
  lightPool.addColorStop(0.78, 'rgba(71, 85, 118, 0.07)');
  lightPool.addColorStop(0.96, 'rgba(30, 41, 68, 0.02)');
  lightPool.addColorStop(1.0, 'rgba(9, 13, 24, 0)');
  ctx.fillStyle = lightPool;
  ctx.beginPath();
  ctx.arc(x, y, CONFIG.LIGHT_RANGE, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, CONFIG.LIGHT_RANGE, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawScene() {
  const g = state.game;
  if (!g) return;
  const W = CONFIG.SCREEN_W;
  const H = CONFIG.WORLD_H;
  const lx = g.light.x;
  const ly = g.light.y;
  const L = g.level;

  ctx.save();
  view.flip = !!g.level.screens[g.checkpoint].ceil; // gravity flip: the whole world is drawn upside down
  ctx.setTransform(view.sx, 0, 0, view.flip ? -view.sy : view.sy, -(g.cam.x + view.x0) * view.sx, view.flip ? H * view.sy : 0);

  // Which screens are on the display right now
  const viewL = g.cam.x + view.x0;
  const viewR = viewL + view.w;
  const first = Math.max(0, Math.floor(viewL / W));
  const lastIdx = Math.min(L.screens.length - 1, Math.floor(viewR / W));

  // 1. Backdrop and ground for each visible screen
  for (let k = first; k <= lastIdx; k++) drawBackdrop(k * W);

  // 2. Light pool (one per lamp: level 48 has two)
  const parked = g.second && g.screen === g.checkpoint ? g.second : null;
  const lamps = parked ? [g.light, parked] : [g.light];
  for (const lamp of lamps) drawLightPool(lamp.x, lamp.y);

  // 3. Cast shadows of the active screen (3-pass soft penumbra)
  for (const lamp of lamps) {
    for (let i = 0; i < g.blocks.length; i++) {
      const b = g.blocks[i];
      if (!castsShadow(b, lamp.x, lamp.y)) continue; // a ghost: the missing shadow is the clue
      if (L.screens[g.screen].hollow) { // a hollow shadow: only its dashed outline, nothing to stand on
        const poly = buildBlockShadowPolygon(lamp.x, lamp.y, b, 0);
        ctx.save();
        ctx.setLineDash([4, 8]);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        poly.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        continue;
      }
      fillPolygon(buildBlockShadowPolygon(lamp.x, lamp.y, b, CONFIG.PENUMBRA_OUTER), 'rgba(4, 6, 13, 0.24)');
      fillPolygon(buildBlockShadowPolygon(lamp.x, lamp.y, b, CONFIG.PENUMBRA_INNER), 'rgba(4, 6, 13, 0.38)');
      fillPolygon(buildBlockShadowPolygon(lamp.x, lamp.y, b, 0), 'rgba(4, 6, 13, 0.78)');
    }

  }
  drawPortalShadows(g);
  for (let k = first; k <= lastIdx; k++) drawMirrorZone(L.screens[k]);
  drawLampBeams(g, first, lastIdx);
  drawReflections(g, first, lastIdx);

  // 4. Gap guides, walkable treads, "aha" sweep (active screen only)
  const act = L.screens[g.screen];
  for (let k = first; k <= lastIdx; k++) {
    const s = L.screens[k];
    ctx.save();
    ctx.setLineDash([5, 7]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.gap.x0, CONFIG.BRIDGE_Y);
    ctx.lineTo(s.gap.x1, CONFIG.BRIDGE_Y);
    ctx.stroke();
    ctx.restore();
  }

  const showGuides = g.mode === 'READY' || g.mode === 'WALKING';
  if (showGuides && !state.bridge.connected) {
    for (let i = 0; i < state.bridge.segments.length; i++) {
      const seg = state.bridge.segments[i];
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.52)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(seg.x0, CONFIG.BRIDGE_Y);
      ctx.lineTo(seg.x1, CONFIG.BRIDGE_Y);
      ctx.stroke();
    }
  } else if (showGuides) {
    const pulse = 0.72 + 0.28 * Math.sin(state.globalTime * 5.2);
    const x0 = act.gap.x0;
    const x1 = act.gap.x1;
    const line = (style, w) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, CONFIG.BRIDGE_Y);
      ctx.lineTo(x1, CONFIG.BRIDGE_Y);
      ctx.stroke();
    };
    line(`rgba(45, 212, 191, ${(0.22 * pulse).toFixed(3)})`, 16);
    line(`rgba(56, 189, 248, ${(0.48 * pulse).toFixed(3)})`, 8);
    line('#e0f2fe', 3);

    if (state.ahaTimer > 0) {
      const prog = 1 - state.ahaTimer / 0.72;
      const sweepX = x0 + (x1 - x0) * Math.min(1, prog * 1.25);
      const fade = Math.sin(prog * Math.PI);
      const sweepGrad = ctx.createLinearGradient(sweepX - 90, 0, sweepX + 30, 0);
      sweepGrad.addColorStop(0, 'rgba(253, 230, 138, 0)');
      sweepGrad.addColorStop(0.7, `rgba(253, 230, 138, ${(0.85 * fade).toFixed(3)})`);
      sweepGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      line(sweepGrad, 12);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * (1 - prog)).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc((x0 + x1) * 0.5, CONFIG.BRIDGE_Y, 14 + prog * 68, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (showGuides && !g.arriving) {
    ctx.save();
    ctx.setLineDash([9, 5]);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 4;
    for (let i = 0; i < state.bridge.gaps.length; i++) {
      const gp = state.bridge.gaps[i];
      ctx.beginPath();
      ctx.moveTo(gp.x0 - 1, CONFIG.BRIDGE_Y);
      ctx.lineTo(gp.x1 + 1, CONFIG.BRIDGE_Y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Blocks of every visible screen (same positions the simulation uses)
  const tmp = { x: 0, y: 0 };
  for (let k = first; k <= lastIdx; k++) {
    const s = L.screens[k];
    if (s.upper) drawUpperWalker(g, s, k);
    if (s.boss) (s.boss.kind === 'reflection' ? drawReflectionBoss : s.boss.kind === 'shepherd' ? drawShepherd : drawMimic)(s, k === g.screen ? g.walker.x : -Infinity);
    const rest = applyTraps(s, s.blocks.map((b) => ({ ...b })), -Infinity); // how a waiting screen looks
    for (let i = 0; i < s.blocks.length; i++) {
      const src = s.blocks[i];
      blockPosition(src, g.clock, tmp);
      if (k === g.screen) { tmp.x = g.blocks[i].x; tmp.y = g.blocks[i].y; } // includes fallen and moved blocks
      const live = k === g.screen ? g.blocks[i] : rest[i];
      const traps = s.traps.filter((t) => t.block === i && t.kind === 'ghost');
      const solidNow = lamps.some((lamp) => castsShadow({ ...live, x: tmp.x, y: tmp.y }, lamp.x, lamp.y));
      // the tell: anything that is, or can turn, a ghost flickers faintly; harder during its warning
      let alpha = 1;
      if (src.flicker || traps.length) {
        const warning = k === g.screen && traps.some((t) => t.at != null && g.walker.x > t.at && g.walker.x < t.at + t.warn * CONFIG.WALK_SPEED);
        const rate = warning ? 26 : 9;
        const depth = warning ? 0.5 : solidNow && !src.flicker ? 0.14 : 0.3;
        alpha = 1 - depth * (0.5 + 0.5 * Math.sin(state.globalTime * rate + i * 2) * Math.sin(state.globalTime * 3.3 + i));
      }
      if (src.rail) drawRail(src);
      if (src.slide) drawSliderTrack(src);
      if (src.shy && src.shy.park) drawRail({ ...src, rail: { to: src.shy[src.shy.park] } }); // the end where it stays
      const leap = k === g.screen && s.traps.find((t) => t.kind === 'lunge' && t.block === i);
      const waking = leap && g.clock > leap.clock - 0.9; // the warning: it shakes and shows its face
      if (waking && g.clock < leap.clock) tmp.x += Math.sin(state.globalTime * 40) * 3;
      // level 50: a block still to be thrown is not there yet
      if (s.traps.some((t) => t.kind === 'throw' && t.block === i) && (k > g.screen || (k === g.screen && g.blocks[i].gone))) continue;
      if (src.figure) { drawFigure({ x: tmp.x, y: tmp.y, w: src.w, h: src.h }, !!s.dark); continue; }
      ctx.save();
      ctx.globalAlpha = alpha;
      if (!solidNow) ctx.setLineDash([11, 4]); // still visible with reduced motion
      drawBlock({ x: tmp.x, y: tmp.y, angle: tmp.angle, w: src.w, h: src.h, baseX: src.x, baseY: src.y, cracked: src.cracked && !mothHidesCrack(g, s, i, k) }, src.motion, ly);
      ctx.restore();
      if (src.twinBody) upright(tmp.x + src.w / 2, tmp.y, () => drawFace(tmp.x + src.w / 2, tmp.y + src.h / 2, src.w / 3, true)); // the twin's own body
      if (src.mothBody) drawMothBody(tmp.x, tmp.y, src.w, src.h); // level 25: the block is a giant moth
      if (src.slide) drawSliderMark(tmp, src, g, k === g.screen);
      if (src.shy && src.shy.bold) drawBoldEye(tmp.x + src.w / 2, tmp.y + src.h / 2, g.light.x);
      else if (src.shy || src.looksShy) drawShyEye(tmp.x + src.w / 2, tmp.y + src.h / 2);
      if (src.sneeze) drawSneeze(src, tmp, k === g.screen ? (g.walker.x - src.sneeze.at) / CONFIG.WALK_SPEED : -1);
      if (waking) drawFace(tmp.x + src.w / 2, tmp.y + src.h / 2, src.w / 3, true);
    }
    if (s.sign) drawSign(s.sign);
  }
  drawLampBodies(g, first, lastIdx);
  drawMirrors(g, first, lastIdx);
  drawPortalRings(g, first, lastIdx);

  // 6. Ground, checkpoints, exit
  for (let k = first; k <= lastIdx; k++) {
    drawGround(L.screens[k]);
    drawCheckpointFlag(L.screens[k], g.checkpoint >= k);
    for (const t of L.screens[k].traps) {
      if (t.kind === 'plate') drawPlate(t.at, k === g.screen && g.walker.x >= t.at);
    }
  }
  for (let k = first; k <= lastIdx; k++) { // chapter 7: Biters, after the ground so the teeth sit on it
    const s = L.screens[k];
    for (const t of s.traps) {
      if (t.kind !== 'biter') continue;
      const here = k === g.screen;
      const bt = (here && g.blocks[t.block].biter) || t; // carries `dozing`
      if (here && t.lull && !(g.walker.x >= t.lull.from && g.walker.x < t.lull.to)) { drawBiter(ctx, { ...t, lull: null }, g.blocks[t.block], biterPhase(bt, g.walker.x), g.light.x, g.light.y); continue; }
      drawBiter(ctx, t, here ? g.blocks[t.block] : s.blocks[t.block], here ? biterPhase(bt, g.walker.x) : 'asleep', g.light.x, g.light.y);
    }
  }
  for (let k = first; k <= lastIdx; k++) if (L.screens[k].flip || L.screens[k].frame) drawMirrorFrame(L.screens[k], k === g.screen ? g.walker.x : -Infinity);
  for (let k = first; k <= lastIdx; k++) { // level 50
    const s = L.screens[k];
    const wx = k === g.screen ? g.walker.x : k < g.screen ? Infinity : -Infinity;
    drawHands(s, wx);
    if (k === g.screen && glintOn(s, wx)) drawGlint(s, state.globalTime);
  }
  for (let k = first; k <= lastIdx; k++) { // level 35
    const s = L.screens[k];
    if (s.drips) drawDrips(ctx, dripStates(s.drips, k === g.screen ? g.clock : 0), CONFIG.BRIDGE_Y);
  }
  if (L.exitX != null) {
    const ex = liveDoorX(g, g.screen === L.screens.length - 1 ? g.walker.x : -Infinity);
    upright(ex, CONFIG.BRIDGE_Y, () => {
      drawExitPortal(ex, CONFIG.BRIDGE_Y);
      if (L.shyDoor) drawShyEye(ex, CONFIG.BRIDGE_Y - 24); // the door is shy too: same closed eye as the stones
      if (L.runner) drawDoorFeet(ex, CONFIG.BRIDGE_Y);
    }, true);
  }

  // 7. Light zone frame (camera-relative, like the light)
  if (act.zone) {
    const z = act.zone;
    const zx = g.cam.x + z.x;
    ctx.save();
    drawRoundedRect(zx, z.y, z.w, z.h, 12);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.035)';
    ctx.fill();
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -state.globalTime * 16;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.52)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.font = `700 10.5px ${FONT}`;
    ctx.textAlign = 'left';
    upright(zx + 10, z.y + 16, () => ctx.fillText('LIGHT ZONE', zx + 10, z.y + 16));
  }

  drawWind(g, act);
  drawChase(ctx, g, first, lastIdx, viewL, viewR, state.globalTime); // chapter 9

  // 8. Dust and celebration particles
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
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (L.screens[g.screen].shrink) drawShrink(ctx, L.screens[g.screen], CONFIG.BRIDGE_Y, g.walker.x, g.blocks[0]?.range, lx, ly);

  if ((riding(g.blocks, g.walker.x) || sneezeRide(g.blocks, g.light.x, g.light.y, g.walker.x))) drawRide(ctx, g.walker.x, CONFIG.BRIDGE_Y);
  if (g.spat && g.time - g.spat.time < 0.7) drawSpit(ctx, g.spat.x, g.walker.x, CONFIG.BRIDGE_Y, (g.time - g.spat.time) / 0.7);

  // 9. Character and light orb
  upright(g.walker.x, g.walker.y, drawCharacter, true);
  if (parked) upright(parked.x, parked.y, () => drawParkedLamp(parked.x, parked.y));
  upright(lx, ly, () => drawLightOrb(lx, ly));
  drawMoths(g);
  drawDark(ctx, g, state.globalTime); // chapter 8
  const here = g.level.screens[g.screen]; // level 50: the figure's eyes show through its blackout
  if (here.dark) for (const b of here.blocks) if (b.figure) drawEyes(b, true);
  if (g.mode === 'VICTORY' && g.level.id === 50) drawGoldenLight(ctx);

  ctx.restore();
}

/* The track of a sliding block, with a stop at its far end. */
function drawRail(src) {
  const y = src.y + src.h * 0.5;
  const a = src.x + src.w * 0.5;
  const b = src.rail.to + src.w * 0.5;
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(a, y);
  ctx.lineTo(b, y);
  ctx.moveTo(b, y - 12);
  ctx.lineTo(b, y + 12);
  ctx.stroke();
}

/* The tell of a shy stone (and of the one that only looks shy): a tiny closed eye. */
function drawShyEye(x, y) {
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 2);
  ctx.quadraticCurveTo(x, y + 6, x + 8, y - 2);
  for (const dx of [-5, 0, 5]) {
    const top = dx ? y + 1 : y + 2;
    ctx.moveTo(x + dx, top);
    ctx.lineTo(x + dx * 1.3, top + 4);
  }
  ctx.stroke();
  ctx.restore();
}

/* The tell of a bold stone (it chases the light): one wide open eye whose pupil looks at the light. A shy stone has a
 * closed eye, so the two can be told apart, and the stone that only LOOKS shy has the closed one on purpose. */
function drawBoldEye(x, y, lightX) {
  ctx.save();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const look = Math.max(-1, Math.min(1, (lightX - x) / 120));
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + look * 4, y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath(); // a straight brow
  ctx.moveTo(x - 9, y - 9);
  ctx.lineTo(x + 9, y - 9);
  ctx.stroke();
  ctx.restore();
}

/* The sneezing stone (level 18, last screen): harmless. Drawing only, nothing about it reaches the simulation.
 * `t` = seconds since the walker passed its mark (negative: not yet). A squint and a wobble, then a puff and ACHOO. */
function drawSneeze(src, pos, t) {
  const cx = pos.x + src.w / 2;
  const cy = pos.y + src.h / 2;
  const sneezing = t >= 0 && t < 1.2;
  const warn = t >= -0.5 && t < 0; // the nose twitches first
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  const squint = sneezing && t < 0.5 || warn ? 1 : 0;
  for (const dx of [-7, 7]) { // two eyes: open dots, or squeezed shut
    if (squint) { ctx.beginPath(); ctx.moveTo(cx + dx - 3, cy - 3 - 2); ctx.lineTo(cx + dx + 3, cy - 3); ctx.lineTo(cx + dx - 3, cy - 3 + 2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(cx + dx, cy - 3, 2, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.beginPath(); // a small mouth
  ctx.ellipse(cx, cy + 5, sneezing && t >= 0.5 ? 5 : 2.5, sneezing && t >= 0.5 ? 4 : 1, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (sneezing && t >= 0.5) { // puff and the word
    const p = (t - 0.5) / 0.7;
    ctx.globalAlpha = Math.max(0, 1 - p);
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + i * 0.36;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (14 + p * 38) - src.w * 0.1, cy + Math.sin(a) * (10 + p * 22) - 8 * p, 2.5 - p, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = `800 ${(13 + p * 3).toFixed(1)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('ACHOO!', cx, pos.y - 8 - p * 14);
  }
  ctx.restore();
}

/* Two eyes and a mouth. */
function drawFace(x, y, r, open) {
  ctx.fillStyle = '#fda4af';
  for (const dx of [-r * 0.6, r * 0.6]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - r * 0.2, Math.max(2.5, r * 0.12), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#05070e';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.35, r * 0.5, open ? r * 0.3 : r * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
}

/* The Mimic: a giant block with a face, behind the screen. Its mouth opens before each drop. */
function drawMimic(s, walkerX) {
  const { x, y } = s.boss;
  const open = s.traps.some((t) => t.kind === 'faller' && trapElapsed(t, walkerX) > -t.warn && trapElapsed(t, walkerX) < 0.3);
  ctx.fillStyle = 'rgba(30, 27, 52, 0.85)';
  drawRoundedRect(x - 75, y - 45, 150, 90, 14);
  ctx.fill();
  drawFace(x, y, 45, open);
}

/* The Shepherd (level 20): a hooded figure with a staff. He never attacks without a sign: for `warn` seconds before each stone he
 * sends (a Faller on the screen) or lamp he lights (a switch lamp), the crook glows (a halo, rays, and a dashed line to what
 * is about to happen). The glow is the tell; nothing else depends on colour or sound. */
function drawShepherd(s, walkerX) {
  const { x, y } = s.boss;
  const targets = [];
  for (const t of s.traps) {
    if (t.kind !== 'faller') continue;
    const e = trapElapsed(t, walkerX);
    if (e > -t.warn && e < 0.25) targets.push(s.blocks[t.block]);
  }
  const lampWarn = s.lamps.some((l) => l.at != null && walkerX > l.at && (walkerX - l.at) / CONFIG.WALK_SPEED < l.warn + 0.25);
  const glow = targets.length > 0 || lampWarn;
  const cx = x + 64; // the crook
  const cy = y - 46;
  ctx.save();
  // staff
  ctx.strokeStyle = '#8b6b3e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, y + 62);
  ctx.lineTo(cx, cy);
  ctx.arc(cx - 13, cy, 13, 0, -Math.PI * 0.95, true); // the curl of the crook
  ctx.stroke();
  // robe and hood
  ctx.fillStyle = 'rgba(31, 59, 54, 0.92)';
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 62);
  ctx.quadraticCurveTo(x - 36, y - 6, x - 16, y - 34);
  ctx.lineTo(x + 16, y - 34);
  ctx.quadraticCurveTo(x + 36, y - 6, x + 30, y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(43, 79, 71, 0.95)';
  ctx.beginPath();
  ctx.arc(x, y - 36, 24, Math.PI, 0);
  ctx.quadraticCurveTo(x + 24, y - 6, x, y - 8);
  ctx.quadraticCurveTo(x - 24, y - 6, x - 24, y - 36);
  ctx.fill();
  ctx.fillStyle = '#05070e'; // the face in the hood
  ctx.beginPath();
  ctx.ellipse(x, y - 28, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = glow ? '#a7f3d0' : '#fde68a'; // two small eyes, bright when he is about to act
  for (const dx of [-5.5, 5.5]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - 31, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'; // a beard
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 20);
  ctx.quadraticCurveTo(x, y - 8, x + 7, y - 20);
  ctx.stroke();
  if (glow) {
    const pulse = 0.65 + 0.35 * Math.sin(state.globalTime * 18);
    const halo = ctx.createRadialGradient(cx - 13, cy - 6, 2, cx - 13, cy - 6, 42);
    halo.addColorStop(0, `rgba(167, 243, 208, ${(0.95 * pulse).toFixed(3)})`);
    halo.addColorStop(0.5, `rgba(52, 211, 153, ${(0.4 * pulse).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx - 13, cy - 6, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d1fae5';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { // rays, so the tell is a shape and not only a colour
      const a = -Math.PI * 0.95 + i * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx - 13 + Math.cos(a) * 20, cy - 6 + Math.sin(a) * 20);
      ctx.lineTo(cx - 13 + Math.cos(a) * 30, cy - 6 + Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.setLineDash([6, 5]); // where the next stone is
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.85)';
    ctx.lineWidth = 2;
    for (const b of targets) {
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 6);
      ctx.lineTo(b.x + b.w / 2, b.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/* An in-world sign. It may lie. */
function drawSign(sign) {
  const y = CONFIG.BRIDGE_Y;
  upright(sign.x, y, () => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(sign.x - 2, y - 22, 4, 22);
    ctx.font = `700 11px ${FONT}`;
    ctx.textAlign = 'center';
    const w = ctx.measureText(sign.text).width + 14;
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(sign.x - w / 2, y - 42, w, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.fillText(sign.text, sign.x, y - 28);
  });
}

/* The runner door's tell: two small feet. */
function drawDoorFeet(ex, ey) {
  ctx.fillStyle = '#a5f3fc';
  for (const dx of [-13, 11]) {
    ctx.beginPath();
    ctx.ellipse(ex + dx, ey - 2, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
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

export function drawCharacter(at = null) {
  const g = state.game;
  const ch = { ...g.walker, ...at, mode: g.mode };
  if (ch.mode === 'VICTORY') return;

  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (ch.mode === 'FALLING') {
    ctx.rotate(ch.rot);
  }
  const back = !at && g.turned; // level 48: walking back to the door behind the start
  ctx.save();
  if (back) ctx.scale(-1, 1);

  const isMoving = ch.mode === 'WALKING';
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
  // the Mimic's reward: a cracked-stone cloak once level 10 has been cleared
  const stone = bestStars[ALL_LEVELS.findIndex((l) => l.id === 10)] > 0;
  ctx.fillStyle = stone ? '#94a3b8' : '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-9, -6);
  ctx.lineTo(-6, -22);
  ctx.lineTo(6, -22);
  ctx.lineTo(8, -6);
  ctx.closePath();
  ctx.fill();
  if (stone) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, -20);
    ctx.lineTo(0, -15);
    ctx.lineTo(-3, -11);
    ctx.lineTo(3, -7);
    ctx.stroke();
  }

  // the Reflection's reward: a mirrored cloak once level 30 has been cleared (worn over the others)
  if (bestStars[ALL_LEVELS.findIndex((l) => l.id === 30)] > 0) {
    const sheen = ctx.createLinearGradient(-9, -22, 8, -6);
    sheen.addColorStop(0, '#f8fafc');
    sheen.addColorStop(0.45, '#94a3b8');
    sheen.addColorStop(0.55, '#f8fafc');
    sheen.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-6, -22);
    ctx.lineTo(6, -22);
    ctx.lineTo(9, -5);
    ctx.closePath();
    ctx.fill();
  }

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
  const peerDown = ch.mode === 'READY' && !state.bridge.connected ? 1.3 : 0;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(3.2, -26.5 + peerDown, 1.4, 0, Math.PI * 2);
  ctx.arc(6.2, -26.5 + peerDown, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end of the mirrored body

  // Expressive '?' or '!' bubble
  if (state.alert.t > 0 && state.alert.symbol) {
    ctx.translate(0, -bodyBob);
    ctx.fillStyle = state.alert.symbol === '!' ? '#fda4af' : '#fde68a';
    ctx.font = '800 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.alert.symbol, 1, -39);
  }

  ctx.restore();
}

/** The lamp left behind (level 48): still shining, but square-ringed and labelled so it is not mistaken for the held one. */
function drawParkedLamp(x, y) {
  const r = CONFIG.LIGHT_RADIUS;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 40);
  glow.addColorStop(0, 'rgba(254, 243, 199, 0.7)');
  glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  drawRoundedRect(x - r - 6, y - r - 6, (r + 6) * 2, (r + 6) * 2, 5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⇄ SWAP', x, y + r + 20);
}

export function drawLightOrb(lx, ly) {
  const locked = false;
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
  if (!state.hasMovedLightOnce && state.levelIndex === 0 && state.game.mode === 'READY') {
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
    : (state.pointer.active ? 'rgba(255, 255, 255, 0.9)' : 'rgba(253, 224, 71, 0.55)');
  ctx.lineWidth = state.pointer.active ? 2.4 : 1.5;
  ctx.beginPath();
  ctx.arc(lx, ly, (CONFIG.LIGHT_RADIUS + 6) * (state.pointer.active ? 1.12 : pulse), 0, Math.PI * 2);
  ctx.stroke();

  // Solid luminous orb core
  // the Shepherd's reward: a green lantern once level 20 has been cleared
  const green = bestStars[ALL_LEVELS.findIndex((l) => l.id === 20)] > 0;
  if (green) {
    const tint = ctx.createRadialGradient(lx, ly, 4, lx, ly, 46);
    tint.addColorStop(0, 'rgba(110, 231, 183, 0.55)');
    tint.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(lx, ly, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = green ? '#34d399' : '#fbbf24';
  ctx.beginPath();
  ctx.arc(lx, ly, CONFIG.LIGHT_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = green ? '#ecfdf5' : '#fffbeb';
  ctx.beginPath();
  ctx.arc(lx, ly, CONFIG.LIGHT_RADIUS * 0.58, 0, Math.PI * 2);
  ctx.fill();
}
