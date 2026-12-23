// الانتقال بين الصفحات: القاعدة في كل صفحة، وصورة الدرس المشتركة بين بطاقتها وغلاف الدرس،
// وتوقف الحركة كلها عند من يفضّل تقليلها.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RULE = '<style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>';

// يوقف الانتقال عند بدايته في الصفحة الجديدة ويسجّل ما يتحرك وما يتلاشى، فلا يعتمد الفحص على سرعة الجهاز
function holdTransition() {
  window.addEventListener('pagereveal', (e) => {
    window.vt = { state: e.viewTransition ? 'loading' : 'none' };
    if (!e.viewTransition) return;
    e.viewTransition.ready.then(() => {
      const all = document.getAnimations().filter((a) => /^::view-transition/.test(a.effect.pseudoElement || ''));
      const names = (part) => [...new Set(all.map((a) => (a.effect.pseudoElement.match(part) || [])[1]).filter(Boolean))].sort().join(' ');
      all.forEach((a) => a.pause());
      window.held = all;
      window.vt = { state: 'held', moves: names(/group\((.+)\)/), fades: names(/old\((root|site-bar)\)/) };
    });
  });
}
const transition = (page) => page.evaluate(() => window.vt);

test('قاعدة الانتقال في <head> كل صفحة قبل ملفات الأنماط', () => {
  const pages = ['.', 'lessons'].flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.html')).map((f) => path.join(d, f)));
  expect(pages.length).toBeGreaterThanOrEqual(19);
  for (const file of pages) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const at = html.indexOf(RULE);
    expect(at, `${file}: القاعدة موجودة`).toBeGreaterThan(html.indexOf('http-equiv="Content-Security-Policy"'));
    expect(at, `${file}: القاعدة قبل ملف الأنماط`).toBeLessThan(html.indexOf('rel="stylesheet"'));
  }
});

test('صورة الدرس تنتقل من بطاقتها إلى الغلاف، والصفحة الجديدة تستجيب قبل انتهاء الحركة', async ({ page }) => {
  await page.addInitScript(holdTransition);
  await page.goto('/home.html');
  await page.locator('.lesson-row[data-lesson-id="02"] a').first().click();
  await page.waitForURL(/lessons\/02/);
  await expect.poll(() => transition(page)).toEqual({ state: 'held', moves: 'lesson-cover-02', fades: 'root site-bar' });

  // الحركة متوقفة عمدًا، ومع ذلك يعمل النقر
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.locator('.theme-toggle:visible').first().click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme);
  await page.evaluate(() => window.held.forEach((a) => a.finish()));

  // من وسط الدرس: الغلاف خارج الشاشة فلا يطير منها
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page.evaluate(() => document.querySelector('a[href="../home"]').click());
  await page.waitForURL(/home/);
  await expect.poll(() => transition(page)).toEqual({ state: 'held', moves: '', fades: 'root site-bar' });
});

test('من يفضّل تقليل الحركة ينتقل بلا حركة', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(holdTransition);
  await page.goto('/home.html');
  await page.locator('.lesson-row[data-lesson-id="02"] a').first().click();
  await page.waitForURL(/lessons\/02/);
  expect(await transition(page)).toEqual({ state: 'none' });
});

test('بلا كرت شاشة يُغادَر المعمل بلا حركة انتقال، ومعه يبقى كبقية الصفحات', async ({ browser }) => {
  for (const gpu of [false, true]) {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.route('**/gpu-check.js', (route) => route.fulfill({ contentType: 'text/javascript', body: `postMessage(${gpu});` }));
    await page.addInitScript(holdTransition);
    const answered = page.waitForEvent('worker').then((worker) => new Promise((done) => worker.once('close', done)));
    await page.goto('/tools.html');
    await answered;
    await page.locator('.site-nav a[href$="search"]').first().click();
    await page.waitForURL(/search/);
    await expect.poll(async () => (await transition(page)).state).toBe(gpu ? 'held' : 'none');
    await page.close();
  }
});
