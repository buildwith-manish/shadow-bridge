
/* =====================================================================
 * TUNABLE GAMEPLAY & PHYSICS CONSTANTS
 * ===================================================================== */
export const CONFIG = {
  WORLD_W: 960,
  WORLD_H: 540,
  BRIDGE_Y: 385,          // Top surface Y of left & right cliffs
  WALK_SPEED: 175,        // Character horizontal walking speed (px/sec)
  INTRO_SPEED: 195,       // Initial walk-to-edge speed (px/sec)
  SHADOW_TOLERANCE: 7,    // Forgiveness radius around shadow polygons (px)
  LIGHT_RANGE: 620,       // Max distance from light that shadows project (px)
  GRAVITY: 980,           // Fall acceleration when stepping into a gap (px/sec^2)
  LIGHT_RADIUS: 18,       // Visual core radius of the draggable light orb (px)
  LIGHT_GRAB_RADIUS: 54,  // Touch/mouse hit radius around the light orb (px)
  PENUMBRA_OUTER: 10,     // Soft shadow outer feather width at far end (px)
  PENUMBRA_INNER: 4.8,    // Soft shadow inner feather width at far end (px)
  BRIDGE_SAMPLE_STEP: 1,  // Gap scan step, shared by the ready check and the walk (px)
  VIEW_X0: 110,           // Portrait view crops the world to this x range
  VIEW_X1: 890
};
