import './style.css';
import './ui/ui.css';
import { CONFIG } from './config.js';
import { loadLevel, syncControlsUI, showResult } from './flow.js';
import { keyboardMove, releaseDrag, reanchorDrag } from './input.js';
import { step, drainEvents, analyzeBridge, windTell, dawnTell, iceTell } from './core/game.js';
import { darkTick } from './dark-ui.js';
import { state } from './state.js';
import { calm, sfxGo, sfxFall, sfxWin, sfxAha, sfxCheckpoint, sfxCrunch, sfxClick, sfxGhost, sfxRail, sfxBite, sfxLampOn, sfxLampWarn, sfxWind, sfxMoth, sfxMothOff, sfxPortal, sfxCrack, sfxShatter, sfxCue, sfxDawn, sfxBurn, sfxIceCreak, sfxSlide, sfxSwap, sfxTurn, sfxHand, sfxGlint } from './audio.js';
import { spawnBridgeAhaParticles, spawnVictoryParticles, spawnFootPuff } from './particles.js';
import { resizeCanvas, view } from './canvas.js';
import { applyHand } from './dom.js';
import { DEV } from './data/all.js';
import { profile } from './save.js';
import { drawScene } from './render.js';
import { startTelemetry } from './telemetry.js';
import { applyMotion, blindHum, startMusic, vibrate } from './audio.js';
import { releaseDrag as dropDrag } from './input.js';
import { ui } from './ui/shell.js';
import './ui/home.js';
import './ui/confirm.js';
import './ui/map.js';
import './ui/pause.js';
import './ui/chapter.js';
import './ui/ending.js';
import './ui/settings.js';
import './ui/shop.js';
import './ui/howto.js';

/* =====================================================================
 * MAIN LOOP: real time in, fixed simulation steps out.
 * The simulation (core/game.js) never sees the clock, only step().
 * ===================================================================== */
const MAX_STEPS_PER_FRAME = 16;
let lastTime = performance.now();
let acc = 0;
let wasConnected = false;
const telemetry = startTelemetry();

function buildInput() {
  const input = {
    // not on a swap tick: the old target belongs to the lamp being put down
    finger: state.pointer.active && !state.swapQueued ? state.pointer.target : null, // the core maps it to the light (reversed in chapter 6)
    move: keyboardMove(),
    go: state.goQueued,
    retry: state.retryQueued,
    swap: state.swapQueued
  };
  state.swapQueued = false;
  state.goQueued = false;
  state.retryQueued = false;
  return input;
}

function handleEvent(ev) {
  const g = state.game;
  telemetry.handle(ev, g);
  switch (ev.type) {
    case 'go':
      if (ev.slipped) sfxSlide();
      else sfxGo();
      state.alert.t = 0;
      break;
    case 'fall':
      sfxFall();
      vibrate(40);
      state.alert.symbol = '!';
      state.alert.t = 0.7;
      break;
    case 'checkpoint':
      sfxCheckpoint();
      // falls through: the light was reset, so a held drag ends
    case 'respawn':
    case 'retry':
      releaseDrag();
      wasConnected = false;
      state.alert.symbol = '?';
      state.alert.t = 0.85;
      break;
    case 'swap':
      sfxSwap();
      break;
    case 'turn':
      sfxTurn();
      break;
    case 'rail':
      sfxRail();
      break;
    case 'trap':
      if (ev.kind === 'faller') sfxCrunch();
      else if (ev.kind === 'plate') sfxClick();
      else if (ev.kind === 'ghost') sfxGhost();
      else if (ev.kind === 'dawn') sfxBurn();
      else if (ev.kind === 'lunge' || ev.kind === 'bite') sfxBite();
      else if (ev.kind === 'lamp') sfxLampOn();
      else if (ev.kind === 'mirror') sfxCrack();
      else if (ev.kind === 'shatter') sfxShatter();
      else if (ev.kind === 'twin') { sfxLampOn(); state.alert.symbol = '!'; state.alert.t = 0.7; }
      else if (ev.kind === 'cue') { if (!g.level.screens[ev.screen].flip.glint) { sfxCue(); state.alert.symbol = '⇆'; state.alert.t = 0.8; } } // the alert is the cue for a muted phone
      else if (ev.kind === 'throw') sfxCrunch(); // level 50: the block leaves the hand
      else if (ev.kind === 'moth' && !ev.silent) sfxMoth(); // the wing sound; the moth flying in is the visible twin
      break;
    case 'hand': // level 50: the warning of a throw
      sfxHand();
      break;
    case 'glint': // level 50: the controls are about to reverse; the alert shows it on a muted phone
      sfxGlint();
      state.alert.symbol = '⇆';
      state.alert.t = 0.8;
      break;
    case 'portal':
      sfxPortal();
      break;
    case 'moth-off':
      sfxMothOff();
      reanchorDrag(); // the finger keeps its place: the light does not jump back to it
      break;
    case 'win':
      sfxWin();
      vibrate([30, 60, 30]);
      if (!calm.matches) spawnVictoryParticles(g.walker.x, CONFIG.BRIDGE_Y - 24);
      showResult();
      break;
    default:
  }
}

function frame(now) {
  const real = Math.min(0.1, (now - lastTime) * 0.001);
  lastTime = now;
  const g = state.game;
  telemetry.watch(g);

  acc = ui.live() ? acc + real : 0; // paused: the simulation does not move
  let n = 0;
  while (acc >= CONFIG.DT && n < MAX_STEPS_PER_FRAME) {
    const input = buildInput();
    step(g, input);
    if (input.swap) reanchorDrag(); // the finger keeps its place: the lamp now held does not jump to it
    acc -= CONFIG.DT;
    n++;
  }
  if (n >= MAX_STEPS_PER_FRAME) acc = 0; // tab was asleep: do not fast-forward

  const events = drainEvents(g);
  for (let i = 0; i < events.length; i++) handleEvent(events[i]);
  watchTells(g);
  if (ui.live()) {
    darkTick(g, events);
    updateEffects(real);
    syncControlsUI();
  }
  if (!ui.covered()) drawScene();
  requestAnimationFrame(frame);
}

/* Audio twins of the visual tells: a lamp coming on or about to, and a gust about to blow. */
const tellMemo = { screen: -1, lamps: [], wind: false, dawn: false, ice: false };
function watchTells(g) {
  if (g.mode === 'FALLING') return;
  const s = g.level.screens[g.screen];
  if (tellMemo.screen !== g.screen) { tellMemo.screen = g.screen; tellMemo.lamps = []; tellMemo.wind = false; }
  const lamps = g.blocks.lamps || [];
  for (let i = 0; i < lamps.length; i++) {
    const L = lamps[i];
    const prev = tellMemo.lamps[i];
    if (prev && !prev.on && L.on && s.lamps[i].blink) sfxLampOn();
    else if (prev && !prev.warn && L.warn && !L.on) sfxLampWarn();
    tellMemo.lamps[i] = { on: L.on, warn: L.warn };
  }
  const coming = !!(s.wind && windTell(s.wind, g.clock).coming);
  if (coming && !tellMemo.wind) sfxWind();
  tellMemo.wind = coming;
  const cp = g.level.screens[g.checkpoint]; // chapter 9: the wall and the ice belong to the checkpoint screen
  const dawning = dawnTell(cp, g.clock).some((t) => t.coming != null);
  if (dawning && !tellMemo.dawn) sfxDawn();
  tellMemo.dawn = dawning;
  const creaking = g.mode === 'READY' && !!cp.ice && iceTell(cp, g.clock) <= 0.8;
  if (creaking && !tellMemo.ice) sfxIceCreak();
  tellMemo.ice = creaking;
}

function updateEffects(dt) {
  const g = state.game;
  if (!calm.matches) state.globalTime += dt;

  if (g.mode === 'READY' || g.mode === 'WALKING') {
    state.bridge = analyzeBridge(g);
  } else {
    state.bridge = { connected: false, gaps: [], segments: [] };
  }
  if (g.mode === 'READY') {
    if (state.bridge.connected && !wasConnected) {
      const s = g.level.screens[g.screen];
      if (!calm.matches) {
        state.ahaTimer = 0.72;
        spawnBridgeAhaParticles(s.gap.x0, s.gap.x1);
      }
      sfxAha();
    }
    wasConnected = state.bridge.connected;
  }

  if (g.mode === 'WALKING') {
    state.puffAccum += dt;
    if (state.puffAccum >= 0.17) {
      state.puffAccum = 0;
      spawnFootPuff(g.walker.x - 4, g.walker.y - 1);
    }
  }

  if (state.ahaTimer > 0) state.ahaTimer = Math.max(0, state.ahaTimer - dt);
  if (state.alert.t > 0) state.alert.t = Math.max(0, state.alert.t - dt);

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) { state.particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 45 * dt;
  }
  for (let i = state.footPuffs.length - 1; i >= 0; i--) {
    const f = state.footPuffs[i];
    f.life -= dt;
    if (f.life <= 0) { state.footPuffs.splice(i, 1); continue; }
    f.x += f.vx * dt;
    f.y += f.vy * dt;
  }
}

// QA hook, only with ?dev=1
if (DEV) window.__sb = { state, view, loadLevel };

/* Opening a menu drops whatever the player was holding. */
ui.onChange(() => {
  dropDrag();
  Object.keys(state.keys).forEach((k) => { state.keys[k] = false; });
  state.goQueued = false;
  state.retryQueued = false;
  state.swapQueued = false;
  if (!ui.live()) blindHum(-1);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && ui.playing()) ui.push('pause'); });

applyMotion();
applyHand(profile.settings.leftHanded);
resizeCanvas();
loadLevel(profile.continueIndex());
ui.go('home');
startMusic(() => !ui.playing() && ui.covered());
requestAnimationFrame(frame);
setTimeout(() => {
  const loading = document.getElementById('loading');
  loading?.classList.add('done');
  setTimeout(() => loading?.remove(), 400);
}, 450);
