// فحص قابلية التثبيت كتطبيق (أندرويد وآيفون) دون متصفح:
// ملف manifest صالح وأيقوناته موجودة بالأحجام المعلنة، وكل صفحة تربطه وتعلن أيقونة آيفون.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { listPages } = require('./helpers/site');

const ROOT = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));

function pngSize(file) {
  const b = fs.readFileSync(file);
  expect(b.slice(1, 4).toString()).toBe('PNG');
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

test('manifest: الحقول المطلوبة للتثبيت', () => {
  expect(manifest.name).toBeTruthy();
  expect(manifest.short_name.length).toBeLessThanOrEqual(12);
  expect(manifest.display).toBe('standalone');
  expect(manifest.dir).toBe('rtl');
  expect(manifest.lang).toBe('ar');
  expect(fs.existsSync(path.join(ROOT, manifest.start_url))).toBe(true);
  for (const s of manifest.shortcuts || []) expect(fs.existsSync(path.join(ROOT, s.url.split('#')[0]))).toBe(true);
});

test('manifest: أيقونات 192 و512 وأيقونة maskable بأحجامها الفعلية', () => {
  const purposes = manifest.icons.map((i) => i.purpose);
  expect(purposes).toContain('maskable');
  expect(manifest.icons.some((i) => i.sizes === '192x192')).toBe(true);
  expect(manifest.icons.some((i) => i.sizes === '512x512')).toBe(true);
  for (const icon of manifest.icons) {
    const { w, h } = pngSize(path.join(ROOT, icon.src));
    expect(`${w}x${h}`, icon.src).toBe(icon.sizes);
  }
  expect(pngSize(path.join(ROOT, 'assets/img/icons/icon-180.png'))).toEqual({ w: 180, h: 180 });
});

for (const pagePath of listPages()) {
  test(`${pagePath}: يربط manifest وأيقونة آيفون`, () => {
    const html = fs.readFileSync(path.join(ROOT, pagePath), 'utf8');
    const prefix = pagePath.startsWith('lessons/') ? '../' : '';
    expect(html).toContain(`<link rel="manifest" href="${prefix}manifest.webmanifest">`);
    expect(html).toContain(`<link rel="apple-touch-icon" href="${prefix}assets/img/icons/icon-180.png">`);
    expect(html).toContain('name="apple-mobile-web-app-capable"');
  });
}

test('عامل الخدمة يحفظ ملفات التثبيت مسبقًا', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const f of ['manifest.webmanifest', 'pocket.html', 'assets/js/pocket.js', 'assets/css/extra-pocket.css',
    'assets/img/icons/icon-180.png', 'assets/img/icons/icon-192.png', 'assets/img/icons/icon-512.png',
    'assets/img/icons/icon-maskable-512.png']) {
    expect(sw, f).toContain(`'${f}'`);
  }
});
