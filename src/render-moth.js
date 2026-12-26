import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { state } from './state.js';
import { upright } from './canvas.js';
import { mothLanded, mothVelocity, trapElapsed } from './core/game.js';

/* =====================================================================
 * Chapter 5 drawing: the Moth. Reads the simulation, never changes it.
 * Every tell is shape-coded as well as animated, so it reads on a muted phone and with reduced motion:
 *   on its way   the moth flies in, a "!" bubble over the light, a dashed arrow in the direction it will pull
 *   landed       the moth sits on the light, a solid arrow, a ring around the light that fills as you shake, the word SHAKE
 *   harmless     circles the light (never lands) / a leaf (no wings flap, it has a stem) / sits on a block (no pull arrow)
 * ===================================================================== */

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const SIZE = { small: 0.62, moth: 1, giant: 2.6 };
const TAU = Math.PI * 2;

/** A moth, wings open `flap` (-1..1), centred on (x, y). */
export function drawMothShape(x, y, k, flap, face = 1, tone = '#e9dcc0') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k * face, k);
  const f = 0.3 + 0.7 * Math.abs(flap);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.bezierCurveTo(10, -18 * f - 4, 30, -16 * f - 2, 28, 2);
    ctx.bezierCurveTo(26, 12, 12, 12, 2, 4);
    ctx.closePath();
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 100, 70, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(19, -3 * f, 4.2, 0, TAU);
    ctx.fillStyle = 'rgba(120, 70, 60, 0.75)';
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6b5b45';
  ctx.beginPath();
  ctx.ellipse(0, 1, 3.2, 9, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#6b5b45';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-1, -8);
  ctx.quadraticCurveTo(-6, -16, -9, -17);
  ctx.moveTo(1, -8);
  ctx.quadraticCurveTo(6, -16, 9, -17);
  ctx.stroke();
  ctx.restore();
}

/** A leaf that looks like a moth from far away: green, a stem and a vein, and its two halves never flap. */
function drawLeaf(x, y, rot, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(1, -1);
    ctx.bezierCurveTo(8, -14, 26, -12, 25, 3);
    ctx.bezierCurveTo(22, 11, 10, 10, 1, 4);
    ctx.closePath();
    ctx.fillStyle = '#6aa66a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 90, 50, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 1);
    ctx.lineTo(20, -1);
    ctx.moveTo(8, 0);
    ctx.lineTo(14, -6);
    ctx.moveTo(8, 1);
    ctx.lineTo(14, 6);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = '#4f7d43';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
}

function arrow(x, y, vx, vy, dashed, alpha = 0.95) {
  const n = Math.hypot(vx, vy) || 1;
  const ux = vx / n;
  const uy = vy / n;
  const len = 46;
  const x0 = x + ux * 26;
  const y0 = y + uy * 26;
  const x1 = x + ux * (26 + len);
  const y1 = y + uy * (26 + len);
  ctx.save();
  ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
  ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x1 + ux * 9, y1 + uy * 9);
  ctx.lineTo(x1 - uy * 7, y1 + ux * 7);
  ctx.lineTo(x1 + uy * 7, y1 - ux * 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function bubble(x, y, text, color) {
  ctx.fillStyle = 'rgba(9, 13, 24, 0.82)';
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 5.5);
}

/** True while a perched moth still hides the crack of block i (it flies off the moment its Faller starts). */
export function mothHidesCrack(g, s, i, k) {
  const m = s.moths.find((q) => q.harmless === 'perch' && q.perch === i);
  if (!m) return false;
  const t = s.traps.find((q) => q.block === i && q.kind === 'faller');
  return !(k === g.screen && g.mode === 'WALKING' && trapElapsed({ at: t.at, warn: 0 }, g.walker.x) > 0);
}

/** Level 25's giant moth: a block (it casts a real shadow, like any block, and its hover motion is already applied
 * to x/y by the caller) drawn as a hovering moth that fills its own rectangle, wings flapping gently. */
export function drawMothBody(x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const kx = w / 60;
  const ky = h / 34;
  const T = state.globalTime;
  const f = 0.3 + 0.7 * Math.abs(Math.sin(T * 2.4));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(kx, ky);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.bezierCurveTo(10, -18 * f - 4, 30, -16 * f - 2, 28, 2);
    ctx.bezierCurveTo(26, 12, 12, 12, 2, 4);
    ctx.closePath();
    ctx.fillStyle = '#c9b382';
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 75, 55, 0.85)';
    ctx.lineWidth = 1.2 / Math.max(kx, ky, 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(19, -3 * f, 4.2, 0, TAU);
    ctx.fillStyle = 'rgba(90, 60, 55, 0.7)';
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6b5b45';
  ctx.beginPath();
  ctx.ellipse(0, 1, 3.2, 9, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawMoths(g) {
  if (g.mode === 'FALLING' || g.mode === 'VICTORY' || g.arriving) return;
  const s = g.level.screens[g.checkpoint];
  if (!s.moths.length) return;
  const lx = g.light.x;
  const ly = g.light.y;
  const clock = g.clock;
  const T = state.globalTime;
  const flapAt = (i, rate) => Math.sin(T * rate + i * 1.7);
  upright(lx, ly, () => {
    s.moths.forEach((m, i) => {
      const k = SIZE[m.size] || 1;
      const st = g.moths[i];
      if (m.harmless === 'circle') { // circles the light, never lands
        const a = clock * 2.6 + i * 2.1;
        drawMothShape(lx + Math.cos(a) * (50 + 5 * i), ly + Math.sin(a) * 30 - 4, k * 0.9, flapAt(i, 26), Math.cos(a) > 0 ? 1 : -1);
        return;
      }
      if (m.harmless === 'leaf') { // it drops onto the light like a moth would, and just lies there
        const p = Math.max(0, Math.min(1, (clock - (m.land - CONFIG.MOTH_WARN)) / CONFIG.MOTH_WARN));
        if (clock < m.land - CONFIG.MOTH_WARN) return;
        const e = p * p * (3 - 2 * p);
        drawLeaf(lx + 70 * (1 - e) + 12, ly - 150 * (1 - e) - 16 + 3 * Math.sin(T * 5 + p * 9) * (1 - e), 0.5 + e * 0.3 + Math.sin(T * 3) * 0.08 * (1 - e), k);
        return;
      }
      if (m.harmless === 'perch') { // sits on its block, hiding the crack; flies off when the block's Faller starts
        const b = g.screen === g.checkpoint && g.blocks[m.perch] ? g.blocks[m.perch] : s.blocks[m.perch];
        const t = s.traps.find((q) => q.block === m.perch && q.kind === 'faller');
        const e = g.mode === 'WALKING' ? trapElapsed({ at: t.at, warn: 0 }, g.walker.x) : -1;
        if (e > 0.9) return;
        const q = Math.max(0, e) / 0.9;
        const px = b.x + b.w - 22 + q * 70;
        const py = b.y - 7 - q * 130;
        drawMothShape(px, py, k, e > 0 ? flapAt(i, 30) : 0.15 + 0.05 * Math.sin(T * 2 + i), 1);
        return;
      }
      if (st.gone) { // one that was lured away flies to its lamp
        if (m.lure && st.goneAt != null && clock - st.goneAt < 0.8) {
          const q = (clock - st.goneAt) / 0.8;
          drawMothShape(lx + (m.lure.x - lx) * q * q, ly - 16 + (m.lure.y - ly + 16) * q * q, k, flapAt(i, 34), m.lure.x > lx ? 1 : -1);
        }
        return;
      }
      let p = -1; // how far along the warning is (0..1), or -1: not yet in view
      if (st.landAt != null) {
        const t0 = st.landAt - CONFIG.MOTH_WARN;
        if (clock >= t0) p = Math.min(1, (clock - t0) / CONFIG.MOTH_WARN);
      } else if (m.at != null && g.mode === 'WALKING') { // position-triggered: its warning runs while the walker covers MOTH_WARN of walking
        const reach = CONFIG.WALK_SPEED * CONFIG.MOTH_WARN;
        p = Math.min(1, (g.walker.x - (m.at - reach)) / reach);
      }
      if (p < 0) { // not here yet: it rests in the corner of the light zone, wings folded (a moth that comes to a fast drag, or on a mark)
        const z = s.zone || { x: 130, y: 26 };
        drawMothShape(g.cam.x + z.x + 40 + 34 * i, z.y + 30, k, 0.1 + 0.05 * Math.sin(T * 1.5 + i), 1, '#bfb293');
        return;
      }
      const landed = st.landAt != null && mothLanded(st.landAt, clock);
      const [vx, vy] = mothVelocity(m, st.landAt != null ? Math.max(0, clock - st.landAt) : 0, g.light.lx);
      const off = i * 13;
      if (!landed) { // the warning: the moth flies in and a "!" shows over the light, with the way it will pull
        const e = p * p * (3 - 2 * p);
        const sx = lx + (i % 2 ? 200 : -200);
        const sy = ly - 130 - 30 * i;
        const x = sx + (lx + off - sx) * e + Math.sin(T * 9 + i) * 14 * (1 - e);
        const y = sy + (ly - 18 - sy) * e + Math.cos(T * 7 + i) * 12 * (1 - e);
        drawMothShape(x, y, k, flapAt(i, 32), lx + off - sx > 0 ? 1 : -1);
        arrow(lx, ly, vx, vy, true, 0.55 + 0.4 * Math.abs(Math.sin(T * 9)));
        bubble(lx, ly - 48, '!', '#fbbf24');
        return;
      }
      drawMothShape(lx + off, ly - 16 - off * 0.3, k, flapAt(i, 30), 1);
      arrow(lx, ly, vx, vy, false, 0.9);
    });
    if (g.mothHeld) { // the shake meter: a ring around the light that fills as you wiggle, and the word
      const f = Math.min(1, g.shake.n / CONFIG.SHAKE_NEEDED);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(lx, ly, 32, 0, TAU);
      ctx.stroke();
      if (f > 0) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(lx, ly, 32, -Math.PI / 2, -Math.PI / 2 + TAU * f);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(253, 230, 138, 0.9)';
      ctx.font = `800 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('SHAKE!', lx, ly + 50);
    }
  });
}
