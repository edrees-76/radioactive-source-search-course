// الصفحة الرئيسية: نقل التقدّم بين جهازين (تصدير ملف JSON ثم استيراده في سياق متصفح آخر).
const { test, expect } = require('@playwright/test');
const fs = require('fs');

const SEED = {
  rss_completed_lessons: '["01","02"]',
  rss_last_lesson: '02',
  rss_review: '{"q1":{"box":2,"due":20000,"n":3}}',
  rss_lab_best: '{"1":3}',
  rss_pocket_phone: '+218 91 123 4567',
};

test('تصدير التقدّم من جهاز واستيراده في آخر', async ({ browser }) => {
  // الجهاز الأول: تقدّم محفوظ ← تنزيل الملف
  const a = await browser.newContext();
  const pa = await a.newPage();
  await pa.addInitScript((seed) => { for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v); }, SEED);
  await pa.goto('/home.html');
  await pa.locator('#progress-transfer summary').click();
  const [download] = await Promise.all([pa.waitForEvent('download'), pa.locator('#progress-export').click()]);
  expect(download.suggestedFilename()).toMatch(/^rss-progress-\d{4}-\d{2}-\d{2}\.json$/);
  // الملف المنزَّل يُحذف عند إغلاق السياق، فنحتفظ بمحتواه
  const content = fs.readFileSync(await download.path());
  const parsed = JSON.parse(content.toString('utf8'));
  expect(parsed.app).toBe('rss-course-progress');
  expect(parsed.data).toEqual(SEED);
  await a.close();

  // الجهاز الثاني: فارغ ← استيراد الملف
  const b = await browser.newContext();
  const pb = await b.newPage();
  await pb.goto('/home.html');
  await expect(pb.locator('#progress-summary')).toHaveText('أكملت 0 من 5 دروس');
  await pb.locator('#progress-transfer summary').click();
  pb.once('dialog', (d) => d.accept());
  await pb.locator('#progress-import').setInputFiles({ name: download.suggestedFilename(), mimeType: 'application/json', buffer: content });
  await expect(pb.locator('#progress-summary')).toHaveText('أكملت درسين (2 من 5)');
  const stored = await pb.evaluate((keys) => Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)])), Object.keys(SEED));
  expect(stored).toEqual(SEED);
  await b.close();
});

test('ملف تالف أو من مصدر آخر لا يغيّر شيئًا', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rss_completed_lessons', '["01"]'));
  await page.goto('/home.html');
  await page.locator('#progress-transfer summary').click();
  const status = page.locator('#progress-transfer-status');
  const put = (name, text) => page.locator('#progress-import').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });

  await put('x.json', 'not json');
  await expect(status).toHaveText('الملف ليس ملف تقدّم صالحًا.');
  await put('x.json', JSON.stringify({ app: 'other', version: 1, data: {} }));
  await expect(status).toHaveText('الملف ليس ملف تقدّم من هذا الموقع.');
  await put('x.json', JSON.stringify({ app: 'rss-course-progress', version: 1, data: { rss_completed_lessons: '["99"]' } }));
  await expect(status).toHaveText('في الملف بيانات تالفة، فلم يُستورد شيء.');

  expect(await page.evaluate(() => localStorage.getItem('rss_completed_lessons'))).toBe('["01"]');
});
