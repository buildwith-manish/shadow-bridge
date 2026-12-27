import { CONFIG } from './config.js';

/* =====================================================================
 * GEOMETRY & SHADOW PROJECTION MATH
 * ===================================================================== */

/**
 * The four corners of a block, in order. `angle` (radians, clockwise on screen) turns it about its centre;
 * x, y, w, h are always the block as it is at angle 0.
 */
export function blockCorners(block) {
  const { x, y, w, h, angle } = block;
  if (!angle) return [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([dx, dy]) => ({
    x: cx + (dx * cos - dy * sin) * 0.5,
    y: cy + (dx * sin + dy * cos) * 0.5
  }));
}

/**
 * Projects a block's silhouette corners away from the light source out to
 * LIGHT_RANGE and builds its 7-vertex convex shadow polygon (zero sorting,
 * zero allocations overhead, plus distance-widening soft penumbra support).
 */
export function buildBlockShadowPolygon(lx, ly, block, farSpreadPx = 0) {
  const corners = blockCorners(block);
  const reach = block.range ?? CONFIG.LIGHT_RANGE;

  let minCornerDist = Infinity;
  let maxCornerDist = 0;
  for (let i = 0; i < 4; i++) {
    const d = Math.hypot(corners[i].x - lx, corners[i].y - ly);
    if (d < minCornerDist) minCornerDist = d;
    if (d > maxCornerDist) maxCornerDist = d;
  }
  if (minCornerDist >= reach - 2) {
    return null;
  }

  // Reference vector from light to block center avoids atan2 +-PI branch cuts
  const mcx = block.x + block.w * 0.5 - lx;
  const mcy = block.y + block.h * 0.5 - ly;
  const centerAngle = Math.atan2(mcy, mcx);

  let minRel = Infinity;
  let maxRel = -Infinity;
  let cornerMin = corners[0];
  let cornerMax = corners[0];
  let minTieDist = Infinity;
  let maxTieDist = Infinity;

  for (let i = 0; i < 4; i++) {
    const c = corners[i];
    const vx = c.x - lx;
    const vy = c.y - ly;
    const dist = Math.hypot(vx, vy);
    if (dist < 0.001) return null;

    const relAngle = Math.atan2(mcx * vy - mcy * vx, mcx * vx + mcy * vy);
    if (relAngle < minRel - 1e-5 || (Math.abs(relAngle - minRel) <= 1e-5 && dist < minTieDist)) {
      minRel = relAngle;
      cornerMin = c;
      minTieDist = dist;
    }
    if (relAngle > maxRel + 1e-5 || (Math.abs(relAngle - maxRel) <= 1e-5 && dist < maxTieDist)) {
      maxRel = relAngle;
      cornerMax = c;
      maxTieDist = dist;
    }
  }

  const range = Math.max(maxCornerDist + 2, reach + farSpreadPx * 0.5);
  const spreadAngle = farSpreadPx > 0 ? Math.atan2(farSpreadPx, CONFIG.LIGHT_RANGE) : 0;
  const a0 = centerAngle + minRel - spreadAngle;
  const a1 = centerAngle + maxRel + spreadAngle;

  const poly = [cornerMin];
  const steps = 4;
  for (let s = 0; s <= steps; s++) {
    const a = a0 + (a1 - a0) * (s / steps);
    poly.push({
      x: lx + Math.cos(a) * range,
      y: ly + Math.sin(a) * range
    });
  }
  poly.push(cornerMax);
  return poly;
}

// Squared Euclidean distance from point (px, py) to segment (ax, ay)-(bx, by)
export function distSqToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) {
    const dx = px - ax;
    const dy = py - ay;
    return dx * dx + dy * dy;
  }
  let t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = ax + t * abx;
  const cy = ay + t * aby;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy;
}

// Point-in-polygon with tolerance (exact ray-cast + edge proximity tolerance)
export function isPointInPolygonWithTolerance(px, py, poly, tolerance) {
  if (!poly || poly.length < 3) return false;

  let inside = false;
  const n = poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const intersect = ((yi > py) !== (yj > py)) &&
      (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  if (inside) return true;

  if (tolerance > 0) {
    const tolSq = tolerance * tolerance;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      if (distSqToSegment(px, py, poly[j].x, poly[j].y, poly[i].x, poly[i].y) <= tolSq) {
        return true;
      }
    }
  }
  return false;
}

export function isFeetOnAnyShadow(px, py, shadowList, tolerance) {
  for (let i = 0; i < shadowList.length; i++) {
    if (isPointInPolygonWithTolerance(px, py, shadowList[i].corePoly, tolerance)) {
      return true;
    }
  }
  return false;
}
