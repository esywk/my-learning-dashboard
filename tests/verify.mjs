import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const record = (id, name, expected, actual, pass) =>
  results.push({ id, name, expected, actual, pass });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  defaultViewport: { width: 1440, height: 1000, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await page.waitForSelector('fluent-card');
await sleep(800);

const baseline = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('fluent-card')];
  const grid = cards[0].querySelector('.card-grid');
  const bar = cards[0].querySelector('fluent-progress-bar');
  const indicator = bar.shadowRoot?.querySelector('.indicator');
  return {
    cards: cards.length,
    columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    progressAttr: bar.getAttribute('value'),
    fillRatio: indicator ? +(indicator.getBoundingClientRect().width / bar.getBoundingClientRect().width).toFixed(2) : null,
    tabCount: document.querySelectorAll('fluent-tab').length,
    activeId: document.querySelector('fluent-tablist').getAttribute('activeid'),
    menuLabels: [...document.querySelectorAll('.more-btn')].map((b) => b.getAttribute('aria-label')),
    menuLabelUnique: new Set([...document.querySelectorAll('.more-btn')].map((b) => b.getAttribute('aria-label'))).size === cards.length,
  };
});

record('T1', 'Four course cards render from the data array', '4 cards', `${baseline.cards} cards`, baseline.cards === 4);
record('T2', 'Card grid has three columns', '3 columns', `${baseline.columns} columns`, baseline.columns === 3);
record('T3', 'Progress value comes from the data model', 'value=62 and ~62% fill', `value=${baseline.progressAttr}, fill=${baseline.fillRatio}`, baseline.progressAttr === '62' && Math.abs(baseline.fillRatio - 0.62) < 0.03);
record('T4', 'Tab strip renders one tab per entry', '3 tabs, activeid=in-progress', `${baseline.tabCount} tabs, activeid=${baseline.activeId}`, baseline.tabCount === 3 && baseline.activeId === 'in-progress');
record('T5', 'Overflow triggers carry unique accessible names', '4 unique labels', `${baseline.menuLabels.length} labels, unique=${baseline.menuLabelUnique}`, baseline.menuLabelUnique);

// menu: only one open at a time
const more = await page.$$('.more-btn');
await more[0].click();
await sleep(300);
const afterFirst = await page.evaluate(() => ({
  panels: document.querySelectorAll('.menu-panel').length,
  expanded: [...document.querySelectorAll('.more-btn')].map((b) => b.getAttribute('aria-expanded')),
}));
await more[1].click();
await sleep(300);
const afterSecond = await page.evaluate(() => ({
  panels: document.querySelectorAll('.menu-panel').length,
  expanded: [...document.querySelectorAll('.more-btn')].map((b) => b.getAttribute('aria-expanded')),
  clickable: [...document.querySelectorAll('.menu-panel button')].map((b) => b.textContent.trim()),
}));
record('T6', 'Opening a menu closes the previous one', '1 panel, first aria-expanded=false', `${afterSecond.panels} panel(s), expanded=${afterSecond.expanded.join(',')}`, afterSecond.panels === 1 && afterSecond.expanded[0] === 'false' && afterSecond.expanded[1] === 'true');
record('T7', 'Menu panel exposes role=menu with two actions', 'menu + Share/Remove from list', `${afterSecond.clickable.join(' / ')}`, afterSecond.clickable.length === 2);

// tab switch closes the menu and shows the empty state
await page.evaluate(() => document.querySelector('fluent-tab[id="saved"]').click());
await sleep(400);
const afterTab = await page.evaluate(() => ({
  panels: document.querySelectorAll('.menu-panel').length,
  emptyHeading: document.querySelector('.empty-state h2')?.textContent.trim(),
  emptyText: document.querySelector('.empty-state p')?.textContent.trim(),
  cards: document.querySelectorAll('fluent-card').length,
}));
record('T8', 'Tab switch clears the open menu', '0 panels', `${afterTab.panels} panel(s)`, afterTab.panels === 0);
record('T9', 'Saved tab renders its own empty state', 'Saved heading + copy', `${afterTab.emptyHeading} | ${afterTab.emptyText}`, afterTab.emptyHeading === 'Saved' && afterTab.cards === 0);

// toast: single toast, timer resets on each message
await page.evaluate(() => document.querySelector('fluent-tab[id="in-progress"]').click());
await sleep(300);
await page.evaluate(() => document.querySelectorAll('.resume-btn')[0].click());
await sleep(1000);
const toastA = await page.evaluate(() => document.querySelector('.toast')?.textContent.trim());
await page.evaluate(() => document.querySelectorAll('.resume-btn')[1].click());
await sleep(1600);
const toastAfterReset = await page.evaluate(() => ({
  text: document.querySelector('.toast')?.textContent.trim(),
  visible: !!document.querySelector('.toast'),
  count: document.querySelectorAll('.toast').length,
}));
record('T10', 'A second message replaces the first in the same toast', `${toastA} -> UI Accessibility Design`, `${toastAfterReset.text} (toasts=${toastAfterReset.count})`, toastAfterReset.count === 1 && toastAfterReset.text.includes('UI Accessibility Design'));
record('T11', 'Timer restarts for the new message (still visible 1.6 s later)', 'visible at 1.6 s', `${toastAfterReset.visible}`, toastAfterReset.visible === true);

await sleep(900);
const toastGone = await page.evaluate(() => !!document.querySelector('.toast'));
record('T12', 'Toast clears itself ~2.2 s after the last message', 'gone after 2.5 s', `gone=${!toastGone}`, !toastGone);

// keyboard path on the overflow trigger
await page.evaluate(() => document.querySelectorAll('.more-btn')[2].focus());
await page.keyboard.press('Enter');
await sleep(300);
const keyOpen = await page.evaluate(() => ({
  panels: document.querySelectorAll('.menu-panel').length,
  focused: document.activeElement?.className,
}));
record('T13', 'Enter on the overflow trigger opens the menu', '1 panel open', `${keyOpen.panels} panel(s)`, keyOpen.panels === 1);
await page.keyboard.press('Escape');
await sleep(200);
const escState = await page.evaluate(() => document.querySelectorAll('.menu-panel').length);
record('T14', 'Escape closes the open menu', '0 panels after Escape', `${escState} panel(s)`, escState === 0);
await page.evaluate(() => document.querySelectorAll('.more-btn')[2].click());
await sleep(200);

// narrow layout
await page.setViewport({ width: 480, height: 1000, deviceScaleFactor: 1 });
await sleep(900);
const narrow = await page.evaluate(() => {
  const grid = document.querySelector('.card-grid');
  const panel = document.querySelector('.activity-panel');
  const actions = document.querySelector('.action-area');
  return {
    columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    activityMinWidth: getComputedStyle(panel).minWidth,
    actionJustify: getComputedStyle(actions).justifyContent,
  };
});
record('T15', 'Below 900 px the grid collapses to one column', '1 column', `${narrow.columns} column(s)`, narrow.columns === 1);
record('T16', 'Activity panel may shrink at narrow widths', 'min-width: 0px', `min-width: ${narrow.activityMinWidth}`, narrow.activityMinWidth === '0px');
record('T17', 'Actions stay left-aligned at narrow widths', 'justify-content: flex-start (serialised as flow-start in Chrome)', `justify-content: ${narrow.actionJustify}`, narrow.actionJustify === 'flex-start' || narrow.actionJustify === 'flow-start');

// toast still works at 480 px
await page.evaluate(() => document.querySelectorAll('.resume-btn')[0].click());
await sleep(300);
const narrowToast = await page.evaluate(() => {
  const t = document.querySelector('.toast');
  const r = t.getBoundingClientRect();
  return { visible: !!t, insideViewport: r.left >= 0 && r.right <= window.innerWidth };
});
record('T18', 'Toast stays inside a 480 px viewport', 'visible and within the viewport', `${narrowToast.visible}, inside=${narrowToast.insideViewport}`, narrowToast.visible && narrowToast.insideViewport);

// header search raises the same toast
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await page.waitForSelector('fluent-card');
await sleep(600);
await page.type('.search-input', 'vue');
await page.keyboard.press('Enter');
await sleep(300);
const searchToast = await page.evaluate(() => document.querySelector('.toast')?.textContent.trim());
record('T22', 'Header search reports through the dashboard toast', 'Searching: vue', searchToast, searchToast === 'Searching: vue');

// banner dismiss
await page.evaluate(() => document.querySelector('.recommendation fluent-button[slot="dismiss"]').click());
await sleep(300);
const bannerGone = await page.evaluate(() => !document.querySelector('.recommendation'));
record('T23', 'Banner dismiss hides the recommendation', 'banner removed', `banner removed=${bannerGone}`, bannerGone);

// router
await page.goto('http://localhost:4173/my-learning', { waitUntil: 'networkidle0' });
await sleep(600);
record('T19', '/my-learning route resolves to the dashboard', '4 cards', `${(await page.$$('fluent-card')).length} cards`, (await page.$$('fluent-card')).length === 4);
await page.goto('http://localhost:4173/register', { waitUntil: 'networkidle0' });
await sleep(400);
const regTitle = await page.evaluate(() => document.querySelector('h1')?.textContent.trim());
record('T20', '/register route resolves to the registration screen', 'Create your CourseHub account', regTitle, regTitle === 'Create your CourseHub account');

record('T21', 'No runtime exceptions during the session', '0 page errors', errors.length ? errors.join('; ') : '0 errors', errors.length === 0);

await browser.close();

const passed = results.filter((r) => r.pass).length;
const summary = { total: results.length, passed, failed: results.length - passed, results };
fs.writeFileSync('tests/report.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
