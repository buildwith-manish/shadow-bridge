/* The walker, the lamp, the stone textures and the trail puffs, drawn on any canvas. The game, the home scene and the
 * shop previews all use these. Colour and texture come from src/cosmetics.js; shapes and sizes never change. */

const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

/** The hooded walker, feet at (0, 0), facing right. */
export function drawWalker(c, skin, { stride = 0, bob = 0, scarfWave = 0, peerDown = 0 } = {}) {
  c.strokeStyle = '#e2e8f0';
  c.lineWidth = 3;
  c.lineCap = 'round';
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(3 * side, -7);
    c.lineTo(3 * side - side * stride * 5, 0);
    c.stroke();
  }

  c.translate(0, -bob);
  const body = (bottomL, bottomR, y) => {
    c.beginPath();
    c.moveTo(bottomL, y);
    c.lineTo(-6, -22);
    c.lineTo(6, -22);
    c.lineTo(bottomR, y);
    c.closePath();
    c.fill();
  };
  c.fillStyle = skin.cloak;
  body(-9, 8, -6);
  if (skin.crack) {
    c.strokeStyle = skin.crack;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-5, -20);
    c.lineTo(0, -15);
    c.lineTo(-3, -11);
    c.lineTo(3, -7);
    c.stroke();
  }
  if (skin.sheen) {
    const sheen = c.createLinearGradient(-9, -22, 8, -6);
    sheen.addColorStop(0, '#f8fafc');
    sheen.addColorStop(0.45, '#94a3b8');
    sheen.addColorStop(0.55, '#f8fafc');
    sheen.addColorStop(1, '#cbd5e1');
    c.fillStyle = sheen;
    body(-10, 9, -5);
  }

  c.strokeStyle = skin.scarf;
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(-3, -20);
  c.quadraticCurveTo(-11, -18, -14 + scarfWave, -13);
  c.stroke();

  c.fillStyle = '#0f172a';
  circle(c, 1, -26, 7.5);
  c.fill();
  c.strokeStyle = '#7dd3fc';
  c.lineWidth = 1.6;
  c.stroke();

  c.fillStyle = '#fef08a';
  c.beginPath();
  c.arc(3.2, -26.5 + peerDown, 1.4, 0, Math.PI * 2);
  c.arc(6.2, -26.5 + peerDown, 1.3, 0, Math.PI * 2);
  c.fill();
}

function bloom(c, skin, x, y, r) {
  const [a, b, d] = skin.bloom;
  const glow = c.createRadialGradient(x, y, 4, x, y, r);
  glow.addColorStop(0.0, `rgba(${a}, 0.92)`);
  glow.addColorStop(0.32, `rgba(${b}, 0.55)`);
  glow.addColorStop(0.7, `rgba(${d}, 0.14)`);
  glow.addColorStop(1.0, `rgba(${d}, 0)`);
  c.fillStyle = glow;
  circle(c, x, y, r);
  c.fill();
}

export const drawBloom = (c, skin, x, y) => bloom(c, skin, x, y, 52);

export function drawOrbCore(c, skin, x, y, radius) {
  c.fillStyle = skin.core;
  circle(c, x, y, radius);
  c.fill();
  c.fillStyle = skin.heart;
  circle(c, x, y, radius * 0.58);
  c.fill();
}

/** Texture inside a stone's face. Drawn before cracks, eyes and edges, which stay on top. */
export function drawStoneTexture(c, b, style) {
  if (style === 'slate') return;
  const { x, y, w, h } = b;
  c.save();
  c.beginPath();
  c.rect(x + 2, y + 2, w - 4, h - 4);
  c.clip();
  c.lineWidth = 1;
  if (style === 'brick') {
    c.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    c.beginPath();
    for (let row = 0; row * 10 < h; row++) {
      c.moveTo(x, y + row * 10);
      c.lineTo(x + w, y + row * 10);
      for (let bx = x + (row % 2 ? 11 : 22); bx < x + w; bx += 24) {
        c.moveTo(bx, y + row * 10);
        c.lineTo(bx, y + row * 10 + 10);
      }
    }
    c.stroke();
  } else if (style === 'moss') {
    c.fillStyle = 'rgba(52, 211, 153, 0.24)';
    for (let i = 0, mx = x + 5; mx < x + w; i++, mx += 11) {
      circle(c, mx, y + h - 1, 4 + (i * 7) % 4);
      c.fill();
    }
  } else if (style === 'carved') {
    c.strokeStyle = 'rgba(253, 230, 138, 0.2)';
    c.strokeRect(x + 5, y + 5, w - 10, h - 10);
    c.fillStyle = 'rgba(253, 230, 138, 0.28)';
    for (let mx = x + 16; mx < x + w - 10; mx += 20) {
      circle(c, mx, y + h / 2, 1.6);
      c.fill();
    }
  }
  c.restore();
}

/** One puff of the walker's trail. `a` is its opacity (0 to 0.45), as the game has always faded them. */
export function drawPuff(c, trail, f, a, i) {
  const color = trail.colors[i % trail.colors.length];
  const r = f.r * (1.3 - a);
  if (trail.shape === 'dot') {
    c.fillStyle = `rgba(${color}, ${a.toFixed(3)})`;
    circle(c, f.x, f.y, r);
    c.fill();
    return;
  }
  const strong = Math.min(1, a * 2.2);
  if (trail.shape === 'glow') {
    c.fillStyle = `rgba(${color}, ${(strong * 0.3).toFixed(3)})`;
    circle(c, f.x, f.y, r * 1.8);
    c.fill();
  }
  c.fillStyle = `rgba(${color}, ${strong.toFixed(3)})`;
  if (trail.shape === 'star') {
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const len = k % 2 ? r * 0.45 : r * 1.4;
      c.lineTo(f.x + Math.cos((k * Math.PI) / 4) * len, f.y + Math.sin((k * Math.PI) / 4) * len);
    }
    c.closePath();
    c.fill();
  } else {
    circle(c, f.x, f.y, trail.shape === 'spark' ? r * 0.6 : r * 0.7);
    c.fill();
  }
}
