// UI check of the running game on small phones, portrait and landscape: walks every screen, takes screenshots and fails on
// a broken flow, a touch target under 48px, a button off the display or a console error. Run by .github/workflows/screens.yml.
// Needs playwright, which the workflow installs with --no-save; the game does not depend on it.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const URL = process.env.SCREENS_URL || 'http://localhost:4173/';
const OUT = 'screens';
const SIZES = {
  portrait: { width: 360, height: 640 }, landscape: { width: 640, height: 360 }, tiny: { width: 320, height: 568 },
  tall: { width: 412, height: 915 }, wide: { width: 915, height: 412 }, short: { width: 568, height: 320 }, tablet: { width: 1024, height: 768 }
};
const OLD = JSON.stringify(Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, i % 3 === 1 ? 2 : 3])));

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const problems = [];

for (const [size, viewport] of Object.entries(SIZES)) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const fail = (msg) => problems.push(`${size}: ${msg}`);
  page.on('pageerror', (e) => fail(`page error ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') fail(`console ${m.text()}`); });
  const pause = (ms = 450) => page.waitForTimeout(ms);
  /** Chromium sometimes cannot take a picture right after a page opens: that one error gets a second try. */
  const picture = async (what) => {
    const options = { path: `${OUT}/${what}-${size}.jpg`, type: 'jpeg', quality: 70 };
    await page.screenshot(options).catch(async (e) => {
      if (!e.message.includes('Unable to capture screenshot')) throw e;
      console.log(`${size} ${what}: second try for the picture`);
      await page.waitForTimeout(300);
      await page.screenshot(options);
    });
  };
  const shot = async (what) => { await pause(); await picture(what); };
  const expect = (ok, msg) => { if (!ok) fail(msg); };
  const top = () => page.locator('#ui > .screen:not(.leaving)').last();
  const tap = async (name) => { await top().getByRole('button', { name }).first().click(); await pause(320); };
  const onScreen = async (name) => expect((await top().getAttribute('class')).includes(`screen-${name}`), `expected the ${name} screen, got ${await top().getAttribute('class')}`);

  /** Every button the player can reach now is at least 48px and inside the display (or inside a scrolling list). */
  const targets = async (where) => {
    await pause(320);
    const bad = await page.evaluate(() => {
      const screens = [...document.querySelectorAll('#ui > .screen:not(.leaving)')];
      const host = screens.length ? screens[screens.length - 1] : document.querySelector('.app-shell');
      return [...host.querySelectorAll('button')].flatMap((b) => {
        const r = b.getBoundingClientRect();
        if (!r.width) return [];
        const scrolls = b.closest('.screen-body, .modal-card');
        const out = !scrolls && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1);
        const small = r.width < 47.5 || r.height < 47.5;
        return out || small ? [`"${(b.getAttribute('aria-label') || b.textContent).trim()}" ${Math.round(r.width)}x${Math.round(r.height)}${out ? ' off display' : ''}`] : [];
      });
    });
    for (const b of bad) fail(`${where}: ${b}`);
    const tight = await page.evaluate(() => {
      const screens = [...document.querySelectorAll('#ui > .screen:not(.leaving)')];
      const host = screens.length ? screens[screens.length - 1] : document.querySelector('.app-shell');
      return [...host.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(b);
        const t = range.getBoundingClientRect();
        return r.width && t.width && (t.left < r.left + 3 || t.right > r.right - 3);
      }).map((b) => b.textContent.trim());
    });
    for (const b of tight) fail(`${where}: the label of "${b}" touches the edge of its button`);
    const clipped = await page.evaluate(() => [...document.querySelectorAll('#ui .modal-card, #ui .home-main')].some((c) => c.scrollHeight > c.clientHeight + 2));
    expect(!clipped, `${where}: content does not fit without scrolling`);
  };
  /** The game buttons: GO is the biggest and under the thumb, Restart is not beside it, the level number is on one line. */
  const gameLayout = async (where, hand = 'right') => {
    await pause(320);
    const m = await page.evaluate(() => {
      const box = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('levelNameLabel'));
      const name = document.getElementById('levelNameLabel');
      return {
        W: innerWidth, H: innerHeight, go: box('goBtn'), restart: box('restartBtn'), retry: box('retryBtn'), swap: box('swapBtn'), canvas: box('gameCanvas'),
        lines: new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size, clipped: name.scrollWidth > name.clientWidth + 1
      };
    });
    const { W, H, go } = m;
    const gap = (a, b) => Math.hypot(Math.max(0, a.x - b.r, b.x - a.r), Math.max(0, a.y - b.b, b.y - a.b));
    expect(gap(go, m.restart) >= 12, `${where}: Restart is ${Math.round(gap(go, m.restart))}px from GO`);
    for (const k of ['restart', 'retry', 'swap']) if (m[k].w) expect(go.w >= m[k].w && go.h > m[k].h, `${where}: GO is not bigger than ${k}`);
    expect(m.lines === 1 && !m.clipped, `${where}: the level number is on ${m.lines} lines${m.clipped ? ', clipped' : ''}`);
    if (W > H) {
      expect(go.w >= 72 && go.h >= 72, `${where}: GO is ${Math.round(go.w)}x${Math.round(go.h)}`);
      expect(H - go.b <= 20 && (hand === 'left' ? go.x : W - go.r) <= 20, `${where}: GO is not in the bottom-${hand} corner`);
    } else {
      expect(go.h >= 64 && go.w > m.retry.w, `${where}: GO is ${Math.round(go.w)}x${Math.round(go.h)}`);
      expect(Math.abs((go.x + go.r) / 2 - W / 2) <= 2 && H - go.b <= 24, `${where}: GO is not at the bottom centre`);
    }
    console.log(`${size} ${where}: GO ${Math.round(go.w)}x${Math.round(go.h)}, stage ${Math.round(m.canvas.w)}x${Math.round(m.canvas.h)}`);
  };
  /** The first row of the shop shows its buttons without scrolling. */
  const firstRow = async (where) => {
    const hidden = await page.evaluate(() => {
      const body = document.querySelector('.screen-shop .screen-body').getBoundingClientRect();
      const b = [...document.querySelectorAll('.shop-item button')].map((e) => e.getBoundingClientRect());
      return b.filter((r) => r.top < b[0].top + 20 && r.bottom > body.bottom + 1).length;
    });
    expect(hidden === 0, `${where}: ${hidden} buttons of the first row are cut off`);
  };
  const colours = () => top().locator('.modal-actions button').evaluateAll((all) => all.map((b) => `${b.textContent}:${b.classList.contains('btn-primary') ? 'bright' : b.classList.contains('btn-danger') ? 'red' : 'plain'}`).join(' '));
  const look = async (what) => { await targets(what); await shot(what); };
  const stored = (key) => page.evaluate((k) => localStorage.getItem(k), key);
  const coins = async () => Number(await top().locator('.coin-chip').first().textContent());

  try {
    // The loading screen is only up until the scripts arrive: hold them back until its picture is taken.
    let release;
    const held = new Promise((r) => { release = r; });
    const hold = async (route) => { await held; await route.continue(); };
    await page.route('**/*.js', hold);
    try {
      await page.goto(URL, { waitUntil: 'commit' });
      await page.waitForSelector('#loading');
      await pause();
      const cover = await page.evaluate(() => { const r = document.getElementById('loading').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); });
      expect(cover.join() === [0, 0, viewport.width, viewport.height].join(), `the loading screen covers ${cover}, not the display`);
      await picture('loading');
    } finally { release(); }
    await page.waitForSelector('.screen-home');
    await page.waitForSelector('#loading', { state: 'detached' });
    await look('home-new');
    await tap(/Play/);
    await look('game-level1');

    // an existing player: old stars are read, paid out and left as they were
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('shadowBridgeStarsV3', s); }, OLD);
    await page.reload();
    await page.waitForSelector('#loading', { state: 'detached' });
    expect(await coins() === 12 * 10 + 32 * 5 + 2 * 50, `old save coins ${await coins()}`);
    expect(await stored('shadowBridgeStarsV3') === OLD, 'loading changed the old save');
    await look('home');
    await tap(/Continue/);
    expect((await page.textContent('#levelNameLabel')).startsWith('Level 13'), 'Continue did not open level 13');
    await look('game');
    await gameLayout('game');
    await page.click('#goBtn');
    await pause(250);
    await page.click('#retryBtn');
    await pause();
    await page.click('#pauseBtn');
    await onScreen('pause');
    await look('pause');
    await tap(/How to play/);
    await look('howto');
    await tap(/Back/);
    await tap(/Settings/);
    await look('settings');
    await tap(/Back/);
    await tap(/Levels/);
    await look('map');
    await tap(/Back/);
    await onScreen('pause');
    await tap(/Home/);
    if ((await top().getAttribute('class')).includes('screen-confirm')) await tap('Leave'); // a fall before the retry counts
    await onScreen('home');

    await tap(/Shop/);
    await look('shop-lamp');
    await firstRow('shop-lamp');
    const before = await coins();
    await tap(/Buy Blue flame/);
    await onScreen('confirm');
    await look('confirm-buy');
    await tap('Buy');
    await onScreen('shop');
    expect(await coins() === before - 100, 'the purchase was not charged');
    for (const name of ['Walker', 'Stones', 'Trails']) { await tap(name); await look(`shop-${name.toLowerCase()}`); await firstRow(`shop-${name}`); }
    await page.reload();
    await page.waitForSelector('#loading', { state: 'detached' });
    expect(await coins() === before - 100, 'the purchase was not kept');
    expect((await stored('shadowBridgeMetaV1')).includes('lamp:frost'), 'the item is not saved');

    // cosmetics in the game
    await page.evaluate(() => {
      const meta = JSON.parse(localStorage.getItem('shadowBridgeMetaV1'));
      meta.owned.push('stones:carved', 'trail:stardust', 'walker:dusk');
      Object.assign(meta.equipped, { stones: 'carved', trail: 'stardust', walker: 'dusk' });
      localStorage.setItem('shadowBridgeMetaV1', JSON.stringify(meta));
    });
    await page.reload();
    await page.waitForSelector('#loading', { state: 'detached' });
    await tap(/Continue/);
    await shot('game-cosmetics');

    await page.click('#pauseBtn');
    await tap(/Settings/);
    await tap(/Reset progress/);
    await look('confirm-reset');
    expect(await colours() === 'Keep it:bright Reset:red', `reset popup buttons: ${await colours()}`);
    await tap('Reset');
    await onScreen('home');
    expect(await coins() === 0, 'reset left coins');
    expect(await stored('shadowBridgeStarsV3') === null, 'reset left stars');

    // results, through the ?dev=1 hook
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('shadowBridgeStarsV3', JSON.stringify(Object.fromEntries(Array.from({ length: 49 }, (_, i) => [i + 1, 3]).filter(([id]) => id !== 13 && id !== 15))));
    });
    await page.goto(`${URL}?dev=1`);
    await page.waitForSelector('#loading', { state: 'detached' });
    await tap(/Continue/);
    await page.click('#pauseBtn');
    const t0 = await page.evaluate(() => window.__sb.state.game.time);
    await pause(600);
    expect(await page.evaluate(() => window.__sb.state.game.time) === t0, 'the game ran while paused');
    await tap(/Resume/);
    await pause(300);
    expect(await page.evaluate(() => window.__sb.state.game.time) > t0, 'the game did not resume');
    const win = async (idx) => {
      await page.evaluate((i) => { window.__sb.loadLevel(i); window.__sb.state.game.events.push({ type: 'win' }); }, idx);
      await pause(900);
    };
    await win(12);
    await onScreen('complete');
    await look('complete');
    await tap(/Levels/);
    await tap(/Back/);
    await onScreen('complete');
    await tap(/Level 14/);
    expect((await page.textContent('#levelNameLabel')).startsWith('Level 14'), 'Next did not open level 14');
    await win(14);
    await onScreen('chapter');
    await look('chapter');
    await tap(/Chapter 4/);
    await win(49);
    await onScreen('ending');
    await look('ending');
    await tap(/Home/);
    await onScreen('home');

    // twin lamps: a fourth button
    await tap(/Continue/);
    await page.evaluate(() => window.__sb.loadLevel(47));
    await look('game-twin');
    await gameLayout('game-twin');
    await page.evaluate(() => { const g = window.__sb.state.game; g.second = { lx: g.light.lx + 90, ly: g.light.ly, x: g.light.x + 90, y: g.light.y }; }); // the lamp of a later screen
    await look('game-swap');
    expect(await page.locator('#swapBtn').isVisible(), 'the Swap button is not shown with twin lamps');
    await gameLayout('game-swap');
    await page.evaluate(() => window.__sb.loadLevel(12));

    // Restart: at once at the start of a level, and a question when it is half done
    await page.click('#restartBtn');
    await pause();
    expect(await page.locator('#ui > .screen:not(.leaving)').count() === 0, 'Restart asked at the start of a level');
    await page.evaluate(() => { window.__sb.state.game.deaths = 4; });
    await page.click('#restartBtn');
    await onScreen('confirm');
    await look('confirm-restart');
    await tap('Stay');
    expect(await page.evaluate(() => window.__sb.state.game.deaths) === 4, 'Stay lost the level');

    // turning the phone half-way keeps the level, the lamp and the deaths
    const place = () => page.evaluate(() => { const { game: g, levelIndex } = window.__sb.state; return JSON.stringify([levelIndex, g.deaths, g.checkpoint, g.light.lx, g.light.ly]); });
    const turn = (flip) => page.setViewportSize(flip ? { width: viewport.height, height: viewport.width } : viewport);
    const c = await page.locator('#gameCanvas').boundingBox();
    await page.mouse.move(c.x + c.width * 0.4, c.y + c.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(c.x + c.width * 0.5, c.y + c.height * 0.25, { steps: 5 });
    await page.mouse.up();
    await pause();
    const was = await place();
    await turn(true);
    await shot('game-rotated');
    await gameLayout('game-rotated');
    expect(await place() === was, `turning changed the game: ${was} -> ${await place()}`);
    await turn(false);
    await pause();
    expect(await place() === was, `turning back changed the game: ${was} -> ${await place()}`);

    // GO by button and by Space starts the walk and leaves the lamp alone, also with a finger resting on the stage
    const lamp = () => page.evaluate(() => { const g = window.__sb.state.game; return { mode: g.mode, x: g.light.lx, y: g.light.ly }; });
    for (const how of ['button', 'Space', 'button while dragging']) {
      await page.evaluate(() => window.__sb.loadLevel(0));
      await pause();
      const c0 = await page.locator('#gameCanvas').boundingBox();
      if (how.endsWith('dragging')) {
        await page.mouse.move(c0.x + c0.width * 0.5, c0.y + c0.height * 0.4);
        await page.mouse.down();
        await page.mouse.move(c0.x + c0.width * 0.55, c0.y + c0.height * 0.4, { steps: 4 });
        await pause();
      }
      const a = await lamp();
      if (how === 'Space') await page.keyboard.press('Space');
      else await page.evaluate(() => document.getElementById('goBtn').click());
      await page.waitForFunction(() => window.__sb.state.game.mode === 'WALKING', null, { timeout: 2000 }).catch(() => fail(`GO by ${how} did not start the walk`));
      await pause(120);
      if (how.endsWith('dragging')) await page.mouse.move(c0.x + c0.width * 0.55, c0.y + c0.height * 0.4); // the finger is still there
      const b = await lamp();
      expect(Math.hypot(a.x - b.x, a.y - b.y) < 2, `GO by ${how} moved the lamp ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
      if (how.endsWith('dragging')) await page.mouse.up();
    }

    // left-handed: GO changes side in landscape, and the setting is kept
    await page.click('#pauseBtn');
    await tap(/Settings/);
    await top().getByRole('switch', { name: /Left-handed/ }).click(); // a switch, not a button
    await pause(320);
    await tap(/Back/);
    await tap(/Resume/);
    await look('game-left');
    await gameLayout('game-left', 'left');
    await page.reload();
    await page.waitForSelector('#loading', { state: 'detached' });
    await tap(/Continue/);
    await gameLayout('game-left after a reload', 'left');
  } catch (e) {
    fail(`stopped: ${e.message.split('\n')[0]}`);
    await shot('stopped').catch(() => {});
  }
  await context.close();
}
await browser.close();
for (const p of problems) console.log(`::error title=screens::${p}`);
console.log(problems.length ? `${problems.length} problems` : 'all screens ok');
process.exit(problems.length ? 1 : 0);
