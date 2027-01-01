// Screenshots of the running game on a small phone, portrait and landscape. Run by .github/workflows/screens.yml.
// Needs playwright, which the workflow installs with --no-save; the game does not depend on it.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const URL = process.env.SCREENS_URL || 'http://localhost:4173/';
const OUT = 'screens';
const SIZES = { portrait: { width: 360, height: 640 }, landscape: { width: 640, height: 360 } };
const STARS = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, 3 - (i % 3 === 1 ? 1 : 0)]));

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const [name, viewport] of Object.entries(SIZES)) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const shot = (what) => page.screenshot({ path: `${OUT}/${what}-${name}.jpg`, type: 'jpeg', quality: 72 });
  await page.goto(URL);
  await page.waitForTimeout(900);
  await shot('game');
  await page.evaluate((s) => localStorage.setItem('shadowBridgeStarsV3', JSON.stringify(s)), STARS);
  await page.goto(`${URL}?dev=1`);
  await page.waitForTimeout(500);
  await page.click('#levelPills button');
  await page.waitForTimeout(500);
  await shot('levels');
  await page.reload();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__sb.state.game.events.push({ type: 'win' }));
  await page.waitForTimeout(700);
  await shot('win');
  await context.close();
}
await browser.close();
