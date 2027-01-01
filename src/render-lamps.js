import { CONFIG } from './config.js';
import { ctx } from './dom.js';
import { state } from './state.js';
import { upright, view } from './canvas.js';
import { lampLit, lampShadows, lampStates, windTell } from './core/game.js';

/* =====================================================================
 * Chapter 3 drawing: the second lamp, the slider block and the wind.
 * Reads the simulation, never changes it. Every tell is shape-coded as well as
 * animated or coloured, so it reads on a muted phone and with reduced motion:
 *   lamp ON      filled bulb + rays + the word ON      lamp OFF  hollow ring + OFF
 *   about to go on   dashed ring + "!" + the words ON SOON    helper lamp: teal, "HELPS"
 *   lit ground   orange strip with ticks, and red dashes from the bridge check
 *   wind         arrow label (>> tailwind, << headwind) and streaks, a gust is announced first
 * ===================================================================== */
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const G = CONFIG.BRIDGE_Y;
const SAMPLE = 6;

/** Lamp states for a screen: live on the active screen, at rest (as at the checkpoint) on the others. */
function statesFor(g, s, k) {
  if (k === g.screen) return g.blocks.lamps || [];
  return lampStates(s, 0, s.spawnX);
}

/** Runs of ground x (world) for which test(x) is true, across a screen's gap and a little beyond. */
function runs(s, test) {
  const out = [];
  let from = null;
  const x0 = s.origin + 60;
  const x1 = s.origin + CONFIG.SCREEN_W - 60;
  for (let x = x0; x <= x1; x += SAMPLE) {
    const t = test(x);
    if (t && from === null) from = x;
    if (!t && from !== null) { out.push([from, x - SAMPLE]); from = null; }
  }
  if (from !== null) out.push([from, x1]);
  return out;
}

export function drawLampBeams(g, first, lastIdx) {
  const L = g.level;
  for (let k = first; k <= lastIdx; k++) {
    const s = L.screens[k];
    if (!s.lamps.length) continue;
    const lamps = statesFor(g, s, k);
    const blocks = k === g.screen ? g.blocks : s.blocks;
    for (const lamp of lamps) {
      const helper = lamp.helps;
      const rgb = helper ? '45, 212, 191' : '251, 146, 60';
      // the cone, always visible: it shows where the lamp points, also while it is off or turning
      ctx.save();
      ctx.setLineDash([6, 8]);
      ctx.strokeStyle = `rgba(${rgb}, ${lamp.on ? 0.34 : 0.2})`;
      ctx.lineWidth = 1.5;
      for (const sgn of [-1, 1]) {
        const a = lamp.aim + sgn * lamp.spread;
        ctx.beginPath();
        ctx.moveTo(lamp.x, lamp.y);
        ctx.lineTo(lamp.x + Math.cos(a) * 520, lamp.y + Math.sin(a) * 520);
        ctx.stroke();
      }
      ctx.restore();
      if (!lamp.on || k !== g.screen) continue;
      const test = helper ? (x) => lampShadows(lamp, blocks, x) : (x) => lampLit(lamp, blocks, x);
      for (const [a, b] of runs(s, test)) {
        const grad = ctx.createLinearGradient(0, lamp.y, 0, G);
        grad.addColorStop(0, `rgba(${rgb}, ${helper ? 0.05 : 0.3})`);
        grad.addColorStop(1, `rgba(${rgb}, ${helper ? 0.28 : 0.12})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(lamp.x, lamp.y);
        ctx.lineTo(a, G);
        ctx.lineTo(b + SAMPLE, G);
        ctx.closePath();
        ctx.fill();
        // the ground it covers: an orange strip with ticks (erases shadow), or a teal one (a bridge)
        ctx.strokeStyle = `rgba(${rgb}, 0.9)`;
        ctx.lineWidth = helper ? 4 : 6;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(a, G + 4);
        ctx.lineTo(b + SAMPLE, G + 4);
        ctx.stroke();
        if (!helper) {
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = a; x < b + SAMPLE; x += 12) { ctx.moveTo(x, G + 10); ctx.lineTo(x + 7, G + 2); }
          ctx.stroke();
        }
      }
    }
  }
}

function arc(x, y, r, frac, style, width) {
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, Math.min(1, frac)));
  ctx.stroke();
}

export function drawLampBodies(g, first, lastIdx) {
  const L = g.level;
  const flick = state.globalTime > 0 ? Math.sin(state.globalTime * 42) > -0.2 : true;
  for (let k = first; k <= lastIdx; k++) {
    const s = L.screens[k];
    if (!s.lamps.length) continue;
    const lamps = statesFor(g, s, k);
    lamps.forEach((lamp, i) => {
      const def = s.lamps[i];
      const rgb = lamp.helps ? '45, 212, 191' : '251, 146, 60';
      // fixture: a bracket to the top of the sky
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lamp.x, 0);
      ctx.lineTo(lamp.x, lamp.y - 12);
      if (!lamp.figure) ctx.stroke(); // the figure's own light hangs from nothing
      upright(lamp.x, lamp.y, () => {
        const show = !lamp.warn || flick;
        if (lamp.on && show) {
          const glow = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, 46);
          glow.addColorStop(0, `rgba(${rgb}, 0.55)`);
          glow.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lamp.x, lamp.y, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(${rgb}, 0.95)`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let r = 0; r < 8; r++) {
            const a = (r * Math.PI) / 4;
            ctx.moveTo(lamp.x + Math.cos(a) * 15, lamp.y + Math.sin(a) * 15);
            ctx.lineTo(lamp.x + Math.cos(a) * 22, lamp.y + Math.sin(a) * 22);
          }
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = lamp.on && show ? `rgb(${rgb})` : '#141b2d';
        ctx.fill();
        ctx.strokeStyle = lamp.warn || lamp.on ? `rgba(${rgb}, 0.95)` : 'rgba(148, 163, 184, 0.7)';
        ctx.lineWidth = 2;
        if (lamp.warn && !lamp.on) ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        // blink clock: a ring that shows how much of this beat is left
        if (def.blink) {
          const cyc = def.blink.on + def.blink.off;
          const t = (((g.clock + def.blink.phase) % cyc) + cyc) % cyc;
          if (k !== g.screen) arc(lamp.x, lamp.y, 17, 1, 'rgba(148, 163, 184, 0.35)', 2);
          else if (t < def.blink.on) arc(lamp.x, lamp.y, 17, 1 - t / def.blink.on, `rgba(${rgb}, 0.9)`, 3);
          else arc(lamp.x, lamp.y, 17, (t - def.blink.on) / def.blink.off, 'rgba(148, 163, 184, 0.75)', 3);
        }
        ctx.font = `800 10px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = lamp.helps ? 'rgb(94, 234, 212)' : lamp.warn && !lamp.on ? 'rgb(253, 224, 71)' : lamp.on ? 'rgb(253, 186, 116)' : 'rgb(148, 163, 184)';
        const label = lamp.helps ? 'HELPS' : lamp.on ? 'ON' : lamp.warn ? 'ON SOON!' : 'OFF';
        ctx.fillText(label, lamp.x, lamp.y + 30);
        if (lamp.warn && !lamp.on) ctx.fillText('!', lamp.x, lamp.y + 4);
      });
    });
  }
}

/** The slider's track and its side chevrons. Drawn before and after the block. */
export function drawSliderTrack(src) {
  const y = src.y + src.h * 0.5;
  ctx.save();
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(src.slide.min + src.w * 0.5, y);
  ctx.lineTo(src.slide.max + src.w * 0.5, y);
  ctx.moveTo(src.slide.min + src.w * 0.5, y - 9);
  ctx.lineTo(src.slide.min + src.w * 0.5, y + 9);
  ctx.moveTo(src.slide.max + src.w * 0.5, y - 9);
  ctx.lineTo(src.slide.max + src.w * 0.5, y + 9);
  ctx.stroke();
  ctx.restore();
}

export function drawSliderMark(b, src, g, active) {
  const cx = b.x + src.w * 0.5;
  const cy = b.y + src.h * 0.5;
  const d = active ? g.light.x - cx : 0;
  const dir = Math.abs(d) < 4 ? 0 : Math.sign(d);
  ctx.save();
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.95)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (dir === 0) {
    ctx.moveTo(cx - 8, cy - 3); ctx.lineTo(cx + 8, cy - 3);
    ctx.moveTo(cx - 8, cy + 3); ctx.lineTo(cx + 8, cy + 3);
  } else {
    for (let i = -1; i <= 1; i++) {
      const x = cx + i * 14;
      ctx.moveTo(x - dir * 4, cy - 5);
      ctx.lineTo(x + dir * 4, cy);
      ctx.lineTo(x - dir * 4, cy + 5);
    }
  }
  ctx.stroke();
  if (active && g.mode === 'WALKING' && dir !== 0) { // the rope to the light while it slides
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, b.y);
    ctx.lineTo(g.light.x, g.light.y);
    ctx.stroke();
  }
  ctx.restore();
}

/** Wind: streaks and a pennant, announced WIND_WARN seconds before a gust. */
export function drawWind(g, act) {
  if (!act.wind) return;
  const t = windTell(act.wind, g.clock);
  const gust = t.speed !== 1 ? t.speed : t.coming ? t.coming.speed : 1;
  const strength = t.speed !== 1 ? 1 : t.coming ? 1 - t.in / CONFIG.WIND_WARN : 0;
  const dir = gust >= 1 ? 1 : -1;
  const o = act.origin;
  ctx.save();
  if (strength > 0) {
    ctx.strokeStyle = `rgba(186, 230, 253, ${(0.55 * strength).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const y = 50 + ((i * 53) % 300);
      const len = 36 + ((i * 17) % 40);
      const drift = (state.globalTime * 260 * dir + i * 91) % 840;
      const x = o + 110 + (((drift % 840) + 840) % 840);
      ctx.moveTo(x, y);
      ctx.lineTo(x + dir * len, y);
    }
    ctx.stroke();
  }
  const px = o + 830;
  upright(px, 96, () => {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 100);
    ctx.lineTo(px, 62);
    ctx.stroke();
    ctx.fillStyle = strength > 0 ? 'rgb(125, 211, 252)' : 'rgba(148, 163, 184, 0.7)';
    ctx.beginPath();
    const flyLen = strength > 0 ? 30 : 10;
    const droop = strength > 0 ? 0 : 12;
    ctx.moveTo(px, 62);
    ctx.lineTo(px + dir * flyLen, 70 + droop);
    ctx.lineTo(px, 78);
    ctx.closePath();
    ctx.fill();
    ctx.font = `800 11px ${FONT}`;
    ctx.textAlign = 'right'; // ends at the tip of the flag, or inside the light zone when its dashed edge would cross the words
    const edge = act.zone ? (o + act.zone.x + act.zone.w - 10 - px) / view.sprite : 30;
    ctx.fillStyle = strength > 0 ? 'rgb(186, 230, 253)' : 'rgba(148, 163, 184, 0.8)';
    const label = t.speed !== 1 ? (dir > 0 ? 'TAILWIND >>' : '<< HEADWIND') : t.coming ? (dir > 0 ? 'GUST >> SOON!' : '<< GUST SOON!') : 'WIND';
    ctx.fillText(label, px + Math.min(30, edge), 52);
  });
  ctx.restore();
}
