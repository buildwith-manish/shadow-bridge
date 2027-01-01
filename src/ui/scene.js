/* The small animated scene on the home screen: the lamp sways, the stone's shadow bridges the gap, the walker crosses. */
import { buildBlockShadowPolygon } from '../geometry.js';
import { drawBloom, drawOrbCore, drawPuff, drawStoneTexture, drawWalker } from '../art.js';
import { calm } from '../audio.js';
import { profile } from '../save.js';

const W = 360;
const H = 220;
const GROUND = 170;

function draw(c, t) {
  c.fillStyle = '#090d18';
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 28; i++) {
    c.fillStyle = `rgba(203, 213, 225, ${(0.25 + 0.2 * Math.sin(t * 1.8 + i * 0.8)).toFixed(2)})`;
    c.beginPath();
    c.arc((i * 137 + 31) % W, (i * 61 + 17) % 130, i % 3 ? 0.8 : 1.3, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#0e1424';
  for (const [x, w, y] of [[34, 22, 70], [118, 18, 92], [226, 24, 80], [310, 20, 64]]) {
    c.fillRect(x, y, w, H - y);
    c.fillRect(x - 3, y, w + 6, 5);
  }

  const lx = 180 + Math.sin(t * 0.9) * 9;
  const ly = 40 + Math.sin(t * 1.7) * 3;
  const block = { x: 145, y: 95, w: 70, h: 14 };
  block.baseX = block.x;
  block.baseY = block.y;
  const pool = c.createRadialGradient(lx, ly, 6, lx, ly, 230);
  pool.addColorStop(0, 'rgba(253, 224, 130, 0.28)');
  pool.addColorStop(0.4, 'rgba(148, 163, 196, 0.15)');
  pool.addColorStop(1, 'rgba(148, 163, 196, 0)');
  c.fillStyle = pool;
  c.fillRect(0, 0, W, H);
  const shadow = buildBlockShadowPolygon(lx, ly, block, 0);
  c.fillStyle = 'rgba(4, 6, 13, 0.78)';
  c.beginPath();
  shadow.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.closePath();
  c.fill();

  c.fillStyle = '#111827';
  c.fillRect(0, GROUND, 112, H - GROUND);
  c.fillRect(248, GROUND, W - 248, H - GROUND);
  c.fillStyle = '#27344d';
  c.fillRect(0, GROUND, 112, 4);
  c.fillRect(248, GROUND, W - 248, 4);
  c.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(112, GROUND);
  c.lineTo(248, GROUND);
  c.stroke();

  c.fillStyle = '#1b2438';
  c.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  c.lineWidth = 1.5;
  c.fillRect(block.x, block.y, block.w, block.h);
  drawStoneTexture(c, block, profile.equipped('stones').id);
  c.strokeRect(block.x, block.y, block.w, block.h);

  drawBloom(c, profile.equipped('lamp'), lx, ly);
  drawOrbCore(c, profile.equipped('lamp'), lx, ly, 11);

  const x = ((t * 34) % (W + 60)) - 30;
  const trail = profile.equipped('trail');
  for (let i = 1; i <= 4; i++) drawPuff(c, trail, { x: x - i * 9, y: GROUND - 4 - (i % 2) * 4, r: 3.2 }, 0.4 / i + 0.05, i);
  c.save();
  c.translate(x, GROUND);
  drawWalker(c, profile.equipped('walker'), { stride: Math.sin(t * 9), bob: Math.abs(Math.cos(t * 9)) * 2.2, scarfWave: Math.sin(t * 7) * 2 - 4 });
  c.restore();
}

/** A canvas that animates while it is on the page. */
export function homeScene() {
  const canvas = document.createElement('canvas');
  canvas.className = 'home-scene';
  canvas.width = W * 2;
  canvas.height = H * 2;
  canvas.setAttribute('aria-hidden', 'true');
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  let t = 2.4;
  let last = null;
  let seen = false;
  const tick = (now) => {
    if (canvas.isConnected) seen = true;
    else if (seen) return; // the screen is gone
    if (!calm.matches && last !== null) t += Math.min(0.1, (now - last) / 1000);
    last = now;
    draw(c, t);
    requestAnimationFrame(tick);
  };
  draw(c, t);
  requestAnimationFrame(tick);
  return canvas;
}
