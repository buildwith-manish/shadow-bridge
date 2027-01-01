import { CONFIG } from './config.js';
import { canvas, ctx, canvasFrame } from './dom.js';

/* =====================================================================
 * RESPONSIVE CANVAS SIZING (CAP DPR AT 2 FOR SMOOTH MOBILE FPS)
 * ===================================================================== */
// view: visible world x range, buffer px per world unit, and vertical stretch k
export const view = { x0: 0, w: CONFIG.WORLD_W, sx: 1, sy: 1, k: 1, sprite: 1, flip: false };

/** Called after the canvas may have moved or changed size (rotation, a longer hint, the address bar). */
let afterResize = null;
export function onCanvasResize(fn) { afterResize = fn; }

export function resizeCanvas() {
  const rect = canvasFrame.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  // Tall screens crop the empty cliff edges and stretch height (up to 2x).
  // Stretching keeps every shadow line true, so puzzles are unchanged.
  const tall = rect.width / rect.height < 1.2;
  view.x0 = tall ? CONFIG.VIEW_X0 : 0;
  view.w = tall ? CONFIG.VIEW_X1 - CONFIG.VIEW_X0 : CONFIG.WORLD_W;

  let cssW = rect.width;
  let cssH = tall
    ? Math.min(rect.height, cssW / view.w * CONFIG.WORLD_H * 2)
    : cssW / view.w * CONFIG.WORLD_H;
  if (cssH > rect.height) {
    cssH = rect.height;
    cssW = cssH * view.w / CONFIG.WORLD_H;
  }
  cssW = Math.floor(cssW);
  cssH = Math.floor(cssH);

  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const bufW = Math.round(cssW * dpr);
  const bufH = Math.round(cssH * dpr);
  if (canvas.width !== bufW || canvas.height !== bufH) {
    canvas.width = bufW;
    canvas.height = bufH;
  }
  view.sx = bufW / view.w;
  view.sy = bufH / CONFIG.WORLD_H;
  view.k = view.sy / view.sx;
  view.sprite = Math.min(1.4, view.k);
  afterResize?.();
}

// Draw sprites and text unstretched, anchored at world point (x, y)
// `hang`: on a gravity-flipped screen a sprite stays upside down with the world; labels are turned back to be read
export function upright(x, y, draw, hang = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(view.sprite, (view.flip && !hang ? -view.sprite : view.sprite) / view.k);
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
}

window.addEventListener('resize', resizeCanvas);
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(resizeCanvas).observe(canvasFrame);
}
