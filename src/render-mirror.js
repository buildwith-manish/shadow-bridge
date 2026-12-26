import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { state } from './state.js';
import { upright } from './canvas.js';
import { lampLit, lampReaches, lampShadows, mirrorHit, mirrorStates } from './core/game.js';

/* =====================================================================
 * Chapter 6 drawing: the wall mirror, its reflected light and the ground it touches.
 * Reads the simulation, never changes it. Shape and words carry every state:
 *   erasing   orange beam, hatched strip, "ERASES"     helping   teal beam, solid strip, "BRIDGE"
 *   cracking  jagged lines, "!", "CRACKING!"            broken    empty frame, fallen shards, "BROKEN"
 * ===================================================================== */
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const G = CONFIG.BRIDGE_Y;
const SAMPLE = 4;
const HALF = 7; // half the glass thickness, drawn

function runs(s, test) {
  const out = [];
  let from = null;
  const x1 = s.mirrors[0].x;
  for (let x = s.origin + 60; x < x1; x += SAMPLE) {
    const t = test(x);
    if (t && from === null) from = x;
    if (!t && from !== null) { out.push([from, x - SAMPLE]); from = null; }
  }
  if (from !== null) out.push([from, x1 - SAMPLE]);
  return out;
}

/** The reflected light: from your light to the glass, and from the glass to the ground. */
export function drawReflections(g, first, lastIdx) {
  const s = g.level.screens[g.screen];
  if (g.screen < first || g.screen > lastIdx || !s.mirrors.length) return;
  for (const L of g.blocks.reflections || []) {
    if (L.twin) { drawTwinLight(g, s, L); continue; }
    const m = L.mirror;
    const rgb = L.helps ? '45, 212, 191' : '251, 146, 60';
    // the ground the glass can throw light on, then the part of it no block shades
    for (const [a, b] of runs(s, (x) => lampReaches(L, x))) {
      const ya = mirrorHit(L, a);
      const yb = mirrorHit(L, b);
      ctx.save();
      ctx.fillStyle = `rgba(${rgb}, 0.1)`;
      ctx.beginPath();
      ctx.moveTo(m.x, ya);
      ctx.lineTo(a, G);
      ctx.lineTo(b, G);
      ctx.lineTo(m.x, yb);
      ctx.closePath();
      ctx.fill();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = `rgba(${rgb}, 0.75)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const [y, x] of [[ya, a], [yb, b]]) {
        ctx.moveTo(g.light.x, g.light.y);
        ctx.lineTo(m.x, y);
        ctx.lineTo(x, G);
      }
      ctx.stroke();
      ctx.restore();
    }
    const test = L.helps ? (x) => lampShadows(L, g.blocks, x) : (x) => lampLit(L, g.blocks, x);
    for (const [a, b] of runs(s, test)) {
      ctx.save();
      ctx.strokeStyle = `rgba(${rgb}, 0.95)`;
      ctx.lineWidth = L.helps ? 5 : 7;
      ctx.beginPath();
      ctx.moveTo(a, G + 4);
      ctx.lineTo(b + SAMPLE, G + 4);
      ctx.stroke();
      if (!L.helps) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = a; x < b + SAMPLE; x += 12) { ctx.moveTo(x, G + 12); ctx.lineTo(x + 8, G + 2); }
        ctx.stroke();
      }
      ctx.restore();
      const mid = (a + b) / 2;
      upright(mid, G + 26, () => {
        ctx.font = `800 11px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgb(${rgb})`;
        ctx.fillText(L.helps ? 'BRIDGE' : 'ERASES', mid, G + 30);
      });
    }
  }
}

/* The boss's copy of your light: a silver orb and the ground it wipes out. */
function drawTwinLight(g, s, L) {
  ctx.save();
  ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.beginPath();
  ctx.arc(L.x, L.y, CONFIG.LIGHT_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.95)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let x = s.gap.x0; x < s.gap.x1; x += SAMPLE) {
    if (lampLit(L, g.blocks, x)) { ctx.moveTo(x, G + 4); ctx.lineTo(x + SAMPLE, G + 4); }
  }
  ctx.stroke();
  ctx.restore();
  upright(L.x, L.y + 26, () => {
    ctx.font = `800 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgb(226, 232, 240)';
    ctx.fillText('ITS LIGHT', L.x, L.y + 30);
  });
}

/** The glass on the wall, whole, cracking or broken. */
export function drawMirrors(g, first, lastIdx) {
  for (let k = first; k <= lastIdx; k++) {
    const s = g.level.screens[k];
    if (!s.mirrors.length) continue;
    const list = k === g.screen ? g.blocks.mirrors : mirrorStates(s, s.spawnX);
    for (const m of list) {
      if (m.twin) { // nothing hangs on a wall: a silver flash across the screen says it has woken
        if (m.warn && Math.sin(state.globalTime * 24) > 0) {
          ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
          ctx.fillRect(s.origin, 0, CONFIG.SCREEN_W, CONFIG.WORLD_H);
        }
        continue;
      }
      const h = m.y1 - m.y0;
      const x = m.x - HALF;
      const flash = m.warn && Math.sin(state.globalTime * 30) > 0;
      ctx.save();
      if (m.tilt) { // the whole glass leans about its middle
        const mid = (m.y0 + m.y1) / 2;
        ctx.translate(m.x, mid);
        ctx.rotate(-m.tilt);
        ctx.translate(-m.x, -mid);
      }
      if (!m.broken) {
        ctx.fillStyle = m.helps ? 'rgba(153, 246, 228, 0.55)' : 'rgba(214, 228, 240, 0.6)';
        ctx.fillRect(x, m.y0, HALF * 2, h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let y = m.y0 + 18; y < m.y1; y += 34) { ctx.moveTo(x + 2, y); ctx.lineTo(x + HALF * 2 - 2, y - 12); }
        ctx.stroke();
      }
      ctx.strokeStyle = m.warn ? (flash ? 'rgb(255, 255, 255)' : 'rgb(253, 224, 71)') : 'rgb(203, 213, 225)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, m.y0, HALF * 2, h);
      if (m.warn) { // the cracks: thick and dark over the glass
        ctx.strokeStyle = 'rgb(15, 23, 42)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (const f of [0.25, 0.55, 0.8]) {
          const y = m.y0 + h * f;
          ctx.moveTo(x, y - 8);
          ctx.lineTo(m.x + 2, y + 3);
          ctx.lineTo(m.x - 3, y + 9);
          ctx.lineTo(x + HALF * 2, y + 16);
        }
        ctx.stroke();
      }
      if (m.broken) { // shards on the ground under the empty frame
        ctx.fillStyle = 'rgba(203, 213, 225, 0.8)';
        for (const [dx, w] of [[-22, 12], [-6, 9], [10, 14]]) {
          ctx.beginPath();
          ctx.moveTo(m.x + dx, G);
          ctx.lineTo(m.x + dx + w, G);
          ctx.lineTo(m.x + dx + w * 0.3, G - 10);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
      upright(m.x, m.y0 - 12, () => {
        ctx.font = `800 11px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = m.warn ? 'rgb(253, 224, 71)' : 'rgb(203, 213, 225)';
        ctx.fillText(m.broken ? 'BROKEN' : m.warn ? '! CRACKING !' : m.tilt !== undefined ? '↻ TURNING' : 'MIRROR', m.x, m.y0 - 8);
      });
    }
  }
}
