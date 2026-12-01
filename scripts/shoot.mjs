import puppeteer from 'puppeteer-core';
import path from 'node:path';

const OUT = path.resolve('screenshots');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-first-run', '--no-default-browser-check', '--font-render-hinting=none'],
  defaultViewport: { width: 1440, height: 1000, deviceScaleFactor: 2 },
});

const page = await browser.newPage();
page.on('console', (m) => console.log('console:', m.type(), m.text()));
page.on('pageerror', (e) => console.log('pageerror:', e.message));

await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await page.waitForSelector('fluent-card', { timeout: 15000 });
await sleep(1200);

// 1 — wide layout
await page.screenshot({ path: path.join(OUT, '01-dashboard-wide.png') });
console.log('shot 01 ok');

// 2 — overflow menu on the second card + toast from Resume on the first card
const moreButtons = await page.$$('.more-btn');
await moreButtons[1].click();
await sleep(400);
await page.click('.resume-btn');
await sleep(300);
await page.screenshot({ path: path.join(OUT, '02-overflow-menu-toast.png') });
console.log('shot 02 ok');

// close the menu, switch to the Saved tab
await moreButtons[1].click();
await sleep(300);
await page.evaluate(() => {
  const tab = document.querySelector('fluent-tab[id="saved"]');
  tab.click();
});
await sleep(2600); // let the toast from the previous step expire before the shot
await page.screenshot({ path: path.join(OUT, '03-empty-state-saved.png') });
console.log('shot 03 ok');

// back to In Progress, narrow window
await page.evaluate(() => {
  document.querySelector('fluent-tab[id="in-progress"]').click();
});
await page.setViewport({ width: 480, height: 1000, deviceScaleFactor: 2 });
await sleep(900);
await page.screenshot({ path: path.join(OUT, '04-narrow-480.png') });
console.log('shot 04 ok');

// accessibility probe for the report
const probe = await page.evaluate(() => {
  const card = document.querySelector('fluent-card');
  const grid = card.querySelector('.card-grid');
  const style = getComputedStyle(grid);
  return {
    cardCount: document.querySelectorAll('fluent-card').length,
    columnsNarrow: style.gridTemplateColumns,
    menuButtons: [...document.querySelectorAll('.more-btn')].map((b) =>
      b.getAttribute('aria-label')
    ),
    progressValue: card.querySelector('fluent-progress-bar')?.getAttribute('value'),
  };
});
console.log('probe:', JSON.stringify(probe, null, 1));

await browser.close();
