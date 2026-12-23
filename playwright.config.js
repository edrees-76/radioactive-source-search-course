// إعدادات Playwright للفحوص الآلية. التشغيل: npm test
const { defineConfig } = require('@playwright/test');

const PORT = Number(process.env.PW_PORT || 4173);
const isCI = !!process.env.CI;

// WebGL بالمعالج (SwiftShader) حتى تعمل النماذج ثلاثية الأبعاد في الخوادم بلا كرت شاشة
const chromiumArgs = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  // إعادة محاولة واحدة في GitHub فقط لامتصاص بطء الخادم العابر؛ محليًا يظهر الفشل فورًا
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['list'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    browserName: 'chromium',
    launchOptions: { args: chromiumArgs },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    // فحوص لا تحتاج متصفحًا: صياغة JavaScript والروابط المكسورة
    { name: 'static', testMatch: /(static|images|pwa|scenarios-data|search-index|quiz-bank|csp|user-guide)\.spec\.js/ },
    // سطح المكتب: كل الصفحات + العارض ثلاثي الأبعاد + الاختبار النهائي
    {
      name: 'desktop',
      testMatch: /(pages|home|lesson-steps|lesson1-quantities|lesson1-scene|lesson2-3d|quiz|dynamic-a11y|image-zoom|sw-offline|activity-keyboard|print-sheet|lab|pocket|scenarios|review|search|visitor-counter|docs-offline|progress-transfer|lesson-check|not-found|dark-mode|lesson5-iaea|lesson2-iaea|lesson3-iaea|glossary-iaea|mind-map-and-categories|transitions)\.spec\.js/,
      use: { viewport: { width: 1366, height: 850 } },
    },
    // قفزة المحتوى (CLS) بشبكة ومعالج مُبطَّأين: تعمل وحدها بعد سطح المكتب حتى لا يتزاحم التبطيء مع غيرها
    { name: 'perf', testMatch: /layout-shift\.spec\.js/, dependencies: ['desktop'] },
    // الجوال: كل الصفحات + تكبير الصور
    {
      name: 'mobile',
      testMatch: /(pages|image-zoom)\.spec\.js/,
      use: { viewport: { width: 375, height: 740 } },
    },
  ],

  // يشغّل خادم الملفات تلقائيًا قبل الفحوص ويوقفه بعدها
  webServer: {
    command: `node tests/helpers/static-server.js ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: !isCI,
    timeout: 30_000,
  },
});
