
/* =====================================================================
 * TUNABLE GAMEPLAY & PHYSICS CONSTANTS
 * ===================================================================== */
export const CONFIG = {
  WORLD_W: 960,
  WORLD_H: 540,
  TWIN_ZONE: { x: 130, y: 26, w: 700, h: 130 }, // where the lamps of a twin-lamp screen can be carried unless it says otherwise
  BRIDGE_Y: 385,          // Top surface Y of left & right cliffs
  CUE_WARN: 0.8,          // s of walking between the sound cue and an unframed reversal (chapter 6)
  WALK_SPEED: 175,        // Character horizontal walking speed (px/sec)
  SHADOW_TOLERANCE: 7,    // Forgiveness radius around shadow polygons (px)
  LIGHT_RANGE: 620,       // Max distance from light that shadows project (px)
  GRAVITY: 980,           // Fall acceleration when stepping into a gap (px/sec^2)
  LIGHT_RADIUS: 18,       // Visual core radius of the draggable light orb (px)
  LIGHT_GRAB_RADIUS: 54,  // Touch/mouse hit radius around the light orb (px)
  PENUMBRA_OUTER: 10,     // Soft shadow outer feather width at far end (px)
  PENUMBRA_INNER: 4.8,    // Soft shadow inner feather width at far end (px)
  BRIDGE_SAMPLE_STEP: 1,  // Gap scan step, shared by the ready check and the walk (px)
  SCREEN_W: 960,          // One screen is this wide in world units
  DT: 1 / 120,            // Fixed simulation step (s). Game and bots both use it.
  LIGHT_SPEED: 900,       // Max speed the light follows the pointer (units/s)
  KEY_LIGHT_SPEED: 320,   // Light speed from arrow keys (units/s)
  FALL_TIME: 0.55,        // Seconds from stepping off to being back at the checkpoint
  CAM_RATE: 7,            // Camera easing rate (1/s)
  CAM_LEAD: 50,           // Camera moves to the next screen this far before its border
  SPAWN_MARGIN: 12,       // Walker waits this far before the gap edge
  EDGE_MARGIN: 2,         // Cliff counts as solid this far into the gap
  VIEW_X0: 110,           // Portrait view crops the world to this x range
  VIEW_X1: 890,
  RAIL_SPEED: 87.5,       // A rail block slides at half walking speed while the walker is on its shadow
  DOOR_SPEED: 240,        // Runner door slide speed (px/sec)
  BLINK_WARN: 0.4,        // A blinking lamp flickers this long before it comes on (s)
  LAMP_WARN: 0.8,         // A switch lamp flickers this long before it comes on (s), chapter 3 warning time
  SLIDE_SPEED: 120,       // A slider block moves toward the light's x at this speed while the walker walks (px/sec)
  WIND_WARN: 0.8,         // Streaks and a pennant show a gust this long before it blows (s)
  SHY_RANGE: 150,         // A shy (or bold) stone reacts when the light's x is closer than this to its centre
  SHY_SPEED: 120,         // How fast it flees (shy) or chases (bold) while the walker walks (px/sec)
  SHY_BACK_SPEED: 60,     // How fast it goes back home once the light has left (px/sec)
  SPIN_PERIOD: 6,         // A spinning block makes one full turn in this long (s), on the respawn clock
  SHY_DOOR_RANGE: 150,    // A shy door backs away when the light's x is closer than this to it
  SHY_DOOR_SPEED: 150,    // ... at this speed (under the walk speed 175, so the walker always catches up)
  SHY_DOOR_BACK: 60,      // ... and goes home this fast once the light has left
  MOTH_WARN: 0.7,         // A moth is seen flying in this long before it lands on the light (s), chapter 5 warning time
  MOTH_PULL: 90,          // A landed moth carries the light this fast (units/s); the finger cannot steer a carried light
  SHAKE_NEEDED: 480,      // Wiggle the finger: this much back-and-forth travel (units) and every landed moth flies off
  SHAKE_MIN_STEP: 3,      // ... a finger step smaller than this per tick is hand jitter and counts for nothing
  SHAKE_CAP: 20,          // ... one tick counts at most this much
  SHAKE_WINDOW: 15,       // ... and only within this many ticks of the last turn-around (a straight drag never shakes)
  SHAKE_KEY: 48,          // ... with the arrow keys, every change of direction counts this much
  PORTAL_R: 40            // A portal ring takes in the ground this far either side of its centre (units)
};
