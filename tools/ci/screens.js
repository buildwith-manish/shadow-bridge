// UI check of the running game on small phones, portrait and landscape: walks every screen, takes screenshots and fails on
// a broken flow, a touch target under 48px, a button off the display or a console error. Run by .github/workflows/screens.yml.
// Needs playwright, which the workflow installs with --no-save; the game does not depend on it.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const URL = process.env.SCREENS_URL || 'http://localhost:4173/';
const OUT = 'screens';
const SIZES = { portrait: { width: 360, height: 640 }, landscape: { width: 640, height: 360 }, tiny: { width: 320, height: 568 } };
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
  const shot = async (what) => { await pause(); await page.screenshot({ path: `${OUT}/${what}-${size}.jpg`, type: 'jpeg', quality: 70 }); };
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
    const clipped = await page.evaluate(() => [...document.querySelectorAll('#ui .modal-card, #ui .home-main')].some((c) => c.scrollHeight > c.clientHeight + 2));
    expect(!clipped, `${where}: content does not fit without scrolling`);
  };
  const look = async (what) => { await targets(what); await shot(what); };
  const stored = (key) => page.evaluate((k) => localStorage.getItem(k), key);
  const coins = async () => Number(await top().locator('.coin-chip').first().textContent());

  try {
    await page.goto(URL, { waitUntil: 'commit' });
    await page.screenshot({ path: `${OUT}/loading-${size}.jpg`, type: 'jpeg', quality: 70 });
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
    const before = await coins();
    await tap(/Buy Blue flame/);
    await onScreen('confirm');
    await look('confirm-buy');
    await tap('Buy');
    await onScreen('shop');
    expect(await coins() === before - 100, 'the purchase was not charged');
    for (const name of ['Walker', 'Stones', 'Trails']) { await tap(name); await look(`shop-${name.toLowerCase()}`); }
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

    // landscape and portrait in the same visit: the canvas follows
    await tap(/Continue/);
    await page.setViewportSize({ width: viewport.height, height: viewport.width });
    await shot('game-rotated');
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
