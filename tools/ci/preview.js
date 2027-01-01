// Screenshots for a design review: the game before the UI task beside every new screen. No checks: tools/ci/screens.js
// does those. Each shot uses its own page, so one that fails does not stop the rest. Run by .github/workflows/preview.yml.
// Needs playwright, which the workflow installs with --no-save; the game does not depend on it.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const NOW = 'http://localhost:4173/';
const BEFORE = 'http://localhost:4174/';
const OUT = 'screens';
const SIZES = { portrait: { width: 360, height: 640 }, landscape: { width: 640, height: 360 } };
// The wind label (level 13, the 'game' scene) and the loading screen are also wanted at the other sizes screens.js walks.
const EXTRA = {
  tiny: { width: 320, height: 568 }, tall: { width: 412, height: 915 }, wide: { width: 915, height: 412 },
  short: { width: 568, height: 320 }, tablet: { width: 1024, height: 768 }
};
const save = (ids, stars) => JSON.stringify(Object.fromEntries(ids.map((id) => [id, stars(id)])));
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
const PLAYER = save(upTo(12), (id) => (id % 3 === 2 ? 2 : 3));
const NEARLY = save(upTo(49).filter((id) => id !== 13 && id !== 15), () => 3);

const tap = async (page, name) => {
  await page.locator('#ui > .screen:not(.leaving)').last().getByRole('button', { name }).first().click();
  await page.waitForTimeout(450);
};
const pause = async (page) => { await tap(page, /Continue/); await page.click('#pauseBtn'); await page.waitForTimeout(450); };
const win = (idx) => async (page) => {
  await tap(page, /Continue/);
  await page.evaluate((i) => { window.__sb.loadLevel(i); window.__sb.state.game.events.push({ type: 'win' }); }, idx);
  await page.waitForTimeout(900);
};
const shop = (tab) => async (page) => { await tap(page, /Shop/); if (tab) await tap(page, tab); };

const level = (idx) => async (page) => { await page.evaluate((i) => window.__sb.loadLevel(i), idx); await page.waitForTimeout(400); };
const playLevel = (idx) => async (page) => { await tap(page, /Continue/); await level(idx)(page); };
const half = async (page) => { await playLevel(12)(page); await page.evaluate(() => { window.__sb.state.game.deaths = 4; }); await page.click('#restartBtn'); };
const leftHanded = async (page) => {
  await pause(page);
  await tap(page, /Settings/);
  await page.getByRole('switch', { name: /Left-handed/ }).click(); // a switch, not a button
  await page.waitForTimeout(450);
  await tap(page, /Back/);
  await tap(page, /Resume/);
};

const SCENES = [
  { name: 'before-game-13', url: `${BEFORE}?dev=1`, stars: PLAYER, run: level(12) },
  { name: 'before-game-twin', url: `${BEFORE}?dev=1`, stars: PLAYER, run: level(47) },
  { name: 'game-twin', url: `${NOW}?dev=1`, stars: PLAYER, run: playLevel(47) },
  { name: 'game-left', url: NOW, stars: PLAYER, run: leftHanded },
  { name: 'confirm-restart', url: `${NOW}?dev=1`, stars: PLAYER, run: half },
  { name: 'before-game', url: BEFORE, stars: PLAYER },
  { name: 'before-levels', url: `${BEFORE}?dev=1`, stars: PLAYER, run: (p) => p.click('#levelPills button') },
  { name: 'before-win', url: `${BEFORE}?dev=1`, stars: PLAYER, run: (p) => p.evaluate(() => window.__sb.state.game.events.push({ type: 'win' })) },
  { name: 'home-new', url: NOW },
  { name: 'home', url: NOW, stars: PLAYER },
  { name: 'map', url: NOW, stars: PLAYER, run: (p) => tap(p, /Levels/) },
  { name: 'game', url: NOW, stars: PLAYER, run: (p) => tap(p, /Continue/) },
  { name: 'pause', url: NOW, stars: PLAYER, run: pause },
  { name: 'howto', url: NOW, stars: PLAYER, run: async (p) => { await pause(p); await tap(p, /How to play/); } },
  { name: 'complete', url: `${NOW}?dev=1`, stars: NEARLY, run: win(12) },
  { name: 'chapter', url: `${NOW}?dev=1`, stars: save(upTo(14), () => 3), run: win(14) },
  { name: 'ending', url: `${NOW}?dev=1`, stars: NEARLY, run: win(49) },
  { name: 'shop-lamp', url: NOW, stars: PLAYER, run: shop() },
  { name: 'shop-walker', url: NOW, stars: PLAYER, run: shop('Walker') },
  { name: 'shop-stones', url: NOW, stars: PLAYER, run: shop('Stones') },
  { name: 'shop-trails', url: NOW, stars: PLAYER, run: shop('Trails') },
  { name: 'settings', url: NOW, stars: PLAYER, run: (p) => tap(p, /Settings/) },
  { name: 'confirm-buy', url: NOW, stars: PLAYER, run: async (p) => { await shop()(p); await tap(p, /Buy Blue flame/); } },
  { name: 'confirm-reset', url: NOW, stars: PLAYER, run: async (p) => { await tap(p, /Settings/); await tap(p, /Reset progress/); } }
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const [size, viewport] of Object.entries({ ...SIZES, ...EXTRA })) {
  const open = async (stars) => {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    if (stars) await context.addInitScript((s) => localStorage.setItem('shadowBridgeStarsV3', s), stars);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    return { context, page };
  };
  const shot = (page, name) => page.screenshot({ path: `${OUT}/${name}-${size}.jpg`, type: 'jpeg', quality: 82 });

  // The loading screen is only up until the scripts arrive, so hold them back.
  const loading = await open();
  try {
    await loading.page.route('**/*.js', () => {});
    await loading.page.goto(NOW, { waitUntil: 'commit' });
    await loading.page.waitForTimeout(1200);
    await shot(loading.page, 'loading');
  } catch (e) {
    console.log(`::warning title=preview::${size} loading: ${e.message.split('\n')[0]}`);
  }
  await loading.context.close();

  for (const scene of SCENES) {
    if (EXTRA[size] && scene.name !== 'game') continue;
    const { context, page } = await open(scene.stars);
    try {
      await page.goto(scene.url);
      await page.waitForSelector('#loading', { state: 'detached' }).catch(() => {});
      await page.waitForTimeout(700);
      if (scene.run) await scene.run(page);
      await page.waitForTimeout(700);
      await shot(page, scene.name);
    } catch (e) {
      console.log(`::warning title=preview::${size} ${scene.name}: ${e.message.split('\n')[0]}`);
    }
    await context.close();
  }
}
await browser.close();
