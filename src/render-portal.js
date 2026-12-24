import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { state } from './state.js';
import { upright } from './canvas.js';

/* =====================================================================
 * Chapter 5 drawing: the Portal. Reads the simulation, never changes it. Shape-coded as well as coloured:
 *   two violet rings standing on the ground, each with a bracket on the ground that shows how far it takes in,
 *   a dotted arc between them, and a COPY of the shadow that falls in one ring drawn inside the other.
 * ===================================================================== */

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const G = CONFIG.BRIDGE_Y;
const VIOLET = '167, 139, 250';

function fillPolygon(poly, fillStyle) {
  if (!poly || poly.length < 3) return;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(poly[0].x, poly[0].y);
  for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
  ctx.closePath();
  ctx.fill();
}

/** The shadows of the active screen, copied from each ring into the other (clipped to the ring's column of ground). */
export function drawPortalShadows(g) {
  const s = g.level.screens[g.screen];
  if (!s.portals.length || (g.mode !== 'READY' && g.mode !== 'WALKING')) return;
  for (const p of s.portals) {
    for (const [from, to] of [[p.a, p.b], [p.b, p.a]]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(to - p.r, G - 120, p.r * 2, 150);
      ctx.clip();
      ctx.translate(to - from, 0);
      for (const sh of g.shadows) {
        // only what falls inside the source ring is carried over
        ctx.save();
        ctx.beginPath();
        ctx.rect(from - p.r, G - 120, p.r * 2, 150);
        ctx.clip();
        fillPolygon(sh.corePoly, 'rgba(76, 29, 149, 0.6)');
        ctx.restore();
      }
      ctx.restore();
    }
  }
}

/** The rings of every visible screen. */
export function drawPortalRings(g, first, lastIdx) {
  const T = state.globalTime;
  for (let k = first; k <= lastIdx; k++) {
    for (const p of g.level.screens[k].portals) {
      // the ground each ring takes in
      ctx.save();
      ctx.lineCap = 'round';
      for (const x of [p.a, p.b]) {
        ctx.strokeStyle = `rgba(${VIOLET}, 0.55)`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x - p.r, G + 6);
        ctx.lineTo(x + p.r, G + 6);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - p.r, G - 4);
        ctx.lineTo(x - p.r, G + 10);
        ctx.moveTo(x + p.r, G - 4);
        ctx.lineTo(x + p.r, G + 10);
        ctx.stroke();
      }
      // the link
      ctx.setLineDash([2, 7]);
      ctx.strokeStyle = `rgba(${VIOLET}, 0.4)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.a, G - 70);
      ctx.quadraticCurveTo((p.a + p.b) / 2, G - 150, p.b, G - 70);
      ctx.stroke();
      ctx.restore();
      upright((p.a + p.b) / 2, G - 40, () => {
        for (const [x, tag] of [[p.a, 'A'], [p.b, 'B']]) {
          const pulse = 0.5 + 0.5 * Math.sin(T * 3 + (tag === 'B' ? 1.6 : 0));
          const cy = G - 36;
          const glow = ctx.createRadialGradient(x, cy, 4, x, cy, 54);
          glow.addColorStop(0, `rgba(${VIOLET}, ${(0.3 + 0.2 * pulse).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${VIOLET}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, cy, 54, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#c4b5fd';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(x, cy, 15, 36, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${VIOLET}, 0.8)`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(x, cy, 8 + 3 * pulse, 24, 0, T * 2, T * 2 + Math.PI * 1.5);
          ctx.stroke();
          ctx.fillStyle = '#ddd6fe';
          ctx.font = `800 11px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.fillText(tag, x, cy - 42);
        }
      });
    }
  }
}
