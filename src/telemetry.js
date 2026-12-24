/* Anonymous play outcomes, kept on this device until the player exports them. No network code.
 * No personal data: a random id that is tied to nothing else, level numbers, deaths and seconds.
 * Reads the game, never changes it. Nothing here may throw into the game loop. */

export const ID_KEY = 'shadowBridgeTelemetryId';
export const DATA_KEY = 'shadowBridgeTelemetry';
export const IDLE_MS = 5 * 60 * 1000;
export const FLUSH_MS = 10 * 1000;
export const MAX_STORED = 5000;

const tenth = (v) => Math.round(v * 10) / 10;

function browserStorage() {
  try { return globalThis.localStorage; } catch (_) { return null; }
}

function randomId() {
  try { return globalThis.crypto.randomUUID(); } catch (_) {
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  }
}

export function createTelemetry({ storage = browserStorage(), now = Date.now } = {}) {
  let queue = [];
  let game = null;
  let screenStart = 0;
  let open = null; // the unfinished attempt: { levelId, totalDeaths, seconds }
  let lastEventAt = now();

  const read = (key) => { try { return storage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { storage.setItem(key, value); return true; } catch (_) { return false; } };
  const load = () => {
    try {
      const d = JSON.parse(read(DATA_KEY));
      return d && Array.isArray(d.events) ? d : { events: [], open: null };
    } catch (_) { return { events: [], open: null }; }
  };

  let anonId = read(ID_KEY);
  if (!anonId) { anonId = randomId(); write(ID_KEY, anonId); }

  const push = (type, data) => { queue.push({ type, ...data }); };
  const abandon = (a) => push('level_abandoned', { levelId: a.levelId, totalDeaths: a.totalDeaths, seconds: a.seconds });

  /** Moves the queue into storage. If storage fails, the events stay queued. */
  function flush() {
    if (open && game && game.level.id === open.levelId) open.seconds = tenth(game.time);
    const events = load().events.concat(queue).slice(-MAX_STORED);
    if (write(DATA_KEY, JSON.stringify({ events, open }))) queue = [];
    else queue = queue.slice(-MAX_STORED);
  }

  // an attempt that was still open when the page closed
  const left = load().open;
  if (left) abandon(left);
  push('session_start', { anonId, ts: now() });
  flush();

  /** Call every frame: notices that the player left the level. Does no storage access unless they did. */
  function watch(g) {
    if (g === game) return;
    if (open) { abandon(open); open = null; }
    game = g;
    screenStart = 0;
  }

  /** One game event from drainEvents(). */
  function handle(ev, g) {
    watch(g);
    lastEventAt = now();
    const levelId = g.level.id;
    if (ev.type === 'go' && !open) open = { levelId, totalDeaths: g.deaths, seconds: tenth(g.time) };
    const seconds = tenth(g.time - screenStart);
    if (ev.type === 'fall') {
      push('screen_death', { levelId, screen: ev.screen + 1, deaths_so_far_this_screen: g.deathsByScreen[ev.screen], secondsOnScreen: seconds });
    } else if (ev.type === 'checkpoint') {
      push('screen_clear', { levelId, screen: ev.index, deaths_on_this_screen: g.deathsByScreen[ev.index - 1], seconds });
      screenStart = g.time;
    } else if (ev.type === 'win') {
      push('screen_clear', { levelId, screen: g.checkpoint + 1, deaths_on_this_screen: g.deathsByScreen[g.checkpoint], seconds });
      push('level_complete', { levelId, totalDeaths: g.deaths, seconds: tenth(g.time) });
      open = null;
      return;
    }
    if (open) { open.totalDeaths = g.deaths; open.seconds = tenth(g.time); }
  }

  /** Call on a timer: the idle rule, then write the batch. */
  function tick() {
    if (open && now() - lastEventAt >= IDLE_MS) { abandon(open); open = null; }
    flush();
  }

  /** Everything recorded on this device, as JSON text. */
  function exportText() {
    flush();
    return JSON.stringify({ anonId, events: load().events.concat(queue) });
  }

  const safe = (fn) => (...args) => { try { return fn(...args); } catch (_) { return undefined; } };
  return { handle: safe(handle), watch: safe(watch), tick: safe(tick), flush: safe(flush), exportText };
}

async function share(text) {
  try {
    if (navigator.share) { await navigator.share({ title: 'Shadow Bridge play data', text }); return true; }
  } catch (e) {
    if (e && e.name === 'AbortError') return false; // the player closed the share sheet
  }
  try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = 'shadow-bridge-play-data.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}

/** Browser wiring: the batch timer, the flush on page hide and the export button. */
export function startTelemetry() {
  const t = createTelemetry();
  setInterval(t.tick, FLUSH_MS);
  window.addEventListener('pagehide', t.flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') t.flush(); });
  const host = document.querySelector('.stats-group');
  if (host) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'exportDataBtn';
    btn.className = 'icon-btn';
    btn.title = 'Export play data (no personal data)';
    btn.setAttribute('aria-label', btn.title);
    btn.textContent = '📤';
    btn.addEventListener('click', async () => {
      btn.blur(); // so that Space keeps meaning GO
      if (!(await share(t.exportText()))) return;
      btn.textContent = '✓';
      setTimeout(() => { btn.textContent = '📤'; }, 1500);
    });
    host.appendChild(btn);
  }
  return t;
}
