/* البحث وتأمين المصادر المشعة — عامل الخدمة (Service Worker)
   الهدف: أن يعمل الموقع في قاعة التدريب دون إنترنت بعد زيارة واحدة.

   الاستراتيجية:
   - صفحات HTML وملفات CSS وJS: الشبكة أولاً، وعند انقطاعها تُعرض النسخة
     المحفوظة. هكذا تبقى الصفحة وملفاتها من الإصدار نفسه دائماً بعد أي نشر.
   - الخطوط والصور وthree.js: «المحفوظ مع التحديث في الخلفية»
     (stale-while-revalidate): تُعرض النسخة المحفوظة فوراً وتُحدَّث في الخلفية.
   - ملفات PDF: لا تُحفظ مسبقاً (حجمها كبير). الشبكة أولاً، وتُحفظ نسختها
     بعد فتحها لتعمل دون إنترنت؛ فإذا عُدّل ملف PDF بالاسم نفسه وصل التعديل.

   متى أرفع CACHE_VERSION؟ ليس مع كل تعديل؛ فقط عند حذف ملفات أو إعادة
   تسميتها (لتُمسح النسخ القديمة من الذاكرة)، أو لفرض حفظ مسبق جديد كامل.
   عند إضافة ملف جديد إلى assets/js أو assets/img أضِفه إلى قائمة PRECACHE
   (سكربت scripts/build-offline-bundle.py ينبّه إذا نُسي ملف). وإن نُسي أو
   كان مفقوداً فلا يفشل التثبيت، بل يُحفظ الملف عند أول طلب له.

   كل المسارات نسبية إلى موقع هذا الملف، فيعمل الموقع من الجذر
   أو من مسار فرعي مثل GitHub Pages /radioactive-source-search-course/ */
'use strict';

var CACHE_VERSION = 'v8';
var CACHE_PREFIX = 'rss-';
var STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;
var DOCS_CACHE = CACHE_PREFIX + 'docs-' + CACHE_VERSION;

var PRECACHE = [
  './',
  'index.html',
  'home.html',
  'lessons/01.html',
  'lessons/02.html',
  'lessons/03.html',
  'lessons/04.html',
  'lessons/05.html',
  'quiz.html',
  'glossary.html',
  'references.html',
  'help.html',

  'assets/css/base.css',
  'assets/css/layout.css',
  'assets/css/components.css',
  'assets/css/pages.css',
  'assets/css/lesson-widgets.css',
  'assets/css/quiz-glossary.css',
  'assets/css/effects.css',
  'assets/css/media.css',
  'assets/css/viewer-3d.css',

  'assets/fonts/cairo-arabic-400-normal.woff2',
  'assets/fonts/cairo-arabic-700-normal.woff2',
  'assets/fonts/cairo-arabic-800-normal.woff2',
  'assets/fonts/cairo-latin-400-normal.woff2',
  'assets/fonts/cairo-latin-700-normal.woff2',
  'assets/fonts/cairo-latin-800-normal.woff2',

  'assets/js/detector-reader.js',
  'assets/js/device-3d-loader.js',
  'assets/js/device-3d-viewer.js',
  'assets/js/equipment-matching.js',
  'assets/js/glossary.js',
  'assets/js/inspector1000-3d-model.js',
  'assets/js/main.js',
  'assets/js/orphan-diagram.js',
  'assets/js/packeye-3d-model.js',
  'assets/js/quiz.js',
  'assets/js/quiz-bank.js',
  'assets/js/radeye-3d-model.js',
  'assets/js/radiagem-2000-3d-model.js',
  'assets/js/radiagem-3d-model.js',
  'assets/js/risk-discussion.js',
  'assets/js/sab100-3d-model.js',
  'assets/js/sabg15-3d-model.js',
  'assets/js/same-reading.js',
  'assets/js/simulation.js',
  'assets/js/spectrum-vs-time.js',
  'assets/js/spir-ace-3d-model.js',
  'assets/js/tele-sttc-3d-model.js',
  'assets/js/two-accounts.js',
  'assets/js/what-now.js',
  'assets/js/what-you-know.js',
  'assets/js/which-detector.js',
  'assets/js/who-does-what.js',
  'assets/vendor/three.module.min.js',

  'assets/img/hero-field.webp',
  'assets/img/logo-aee.png',
  'assets/img/logo-center.png',
  'assets/img/shield-mini.svg',
  'assets/img/shield-reversed.svg',
  'assets/img/shield.svg',
  'assets/img/devices/inspector-1000.jpg',
  'assets/img/devices/ludlum-2224-1.jpg',
  'assets/img/devices/ludlum-43-10-1.jpg',
  'assets/img/devices/packeye.jpg',
  'assets/img/devices/radeye-prd-er.jpg',
  'assets/img/devices/radiagem-2000.jpg',
  'assets/img/devices/sab-100.jpg',
  'assets/img/devices/sabg-15.jpg',
  'assets/img/devices/sg-2r.jpg',
  'assets/img/devices/spir-ace.jpg',
  'assets/img/devices/tele-sttc.jpg',
  'assets/img/lessons/lesson-01-industrial-gauge.svg',
  'assets/img/lessons/lesson-01-radiation-warning-symbol.svg',
  'assets/img/lessons/lesson-01-radiotherapy-device.svg',
  'assets/img/lessons/lesson-01-source-lifecycle.svg',
  'assets/img/lessons/lesson-02-real-detector-closeup.webp',
  'assets/img/lessons/lesson-02-real-detector-in-field.webp',
  'assets/img/lessons/lesson-03-team-briefing.webp',
  'assets/img/lessons/lesson-04-radiation-protection-sign.webp',
  'assets/img/lessons/lesson-05-real-scrapyard-second-view.webp',
  'assets/img/lessons/lesson-05-real-scrapyard-team.webp',
  'assets/img/lessons/lesson-05-scrapyard-environment.svg'
];

/* هل الطلب لملف PDF؟ (assets/docs و assets/refs و assets/amman-workshop-pdfs) */
function isPdf(url) {
  return /\.pdf$/i.test(url.pathname);
}

function isHtmlNavigation(request) {
  if (request.mode === 'navigate') return true;
  var accept = request.headers.get('accept') || '';
  return accept.indexOf('text/html') !== -1;
}

/* نحفظ فقط الاستجابات الكاملة الناجحة من نفس الموقع (لا 206 ولا أخطاء) */
function isCacheable(response) {
  return Boolean(response && response.status === 200 && response.type === 'basic');
}

function cleanResponse(response) {
  if (!response || !response.redirected) return response;
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

function putInCache(cacheName, request, response) {
  return caches.open(cacheName).then(function (cache) {
    return cache.put(request, cleanResponse(response));
  }).catch(function () {
    /* تجاهل أخطاء امتلاء التخزين وما شابه */
  });
}

/* الحفظ المسبق ملفاً ملفاً: فشل ملف واحد (مفقود أو أُعيدت تسميته) لا يُفشل
   التثبيت كله؛ الملفات الناجحة تُحفظ والبقية تُحفظ لاحقاً عند أول طلب لها. */
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(function (cache) {
      return Promise.all(PRECACHE.map(function (path) {
        /* cache: 'reload' يتجاوز ذاكرة المتصفح العادية ليحفظ أحدث نسخة */
        var req = new Request(path, { cache: 'reload' });
        return fetch(req).then(function (res) {
          if (isCacheable(res)) return cache.put(req, cleanResponse(res));
          return null;
        }).catch(function () {
          return null;
        });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  var keep = [STATIC_CACHE, DOCS_CACHE];
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name.indexOf(CACHE_PREFIX) === 0 && keep.indexOf(name) === -1) {
          return caches.delete(name);
        }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

/* الشبكة أولاً (HTML وCSS وJS وPDF)، ثم النسخة المحفوظة عند انقطاعها */
/* مهلة الشبكة: إذا تأخر الرد (شبكة قاعة تدريب ضعيفة) وكانت هناك نسخة محفوظة
   عُرضت فوراً، ويستمر طلب الشبكة في الخلفية ليحدّث النسخة المحفوظة عند وصوله. */
var NETWORK_TIMEOUT_MS = 4000;

function networkFirst(event, request, cacheName) {
  /* طلبات التنقل لا تقبل خيارات إضافية في fetch */
  var pending = request.mode === 'navigate' ? fetch(request) : fetch(request, { cache: 'no-cache' });
  var cacheWrite = Promise.resolve();
  var network = pending.then(function (response) {
    if (isCacheable(response)) {
      cacheWrite = putInCache(cacheName, request, response.clone());
    }
    return response;
  });
  /* إبقاء عامل الخدمة حياً حتى يصل رد الشبكة ويُحفظ، ولو عُرضت النسخة المحفوظة قبله */
  event.waitUntil(network.then(function () { return cacheWrite; }).catch(function () {}));

  function fromCache() {
    return caches.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached || !isHtmlNavigation(request)) return cleanResponse(cached);
      var reqUrl = new URL(request.url);
      var altPath = null;
      if (reqUrl.pathname.endsWith('/')) {
        altPath = reqUrl.pathname + 'index.html';
      } else if (reqUrl.pathname.endsWith('.html')) {
        altPath = reqUrl.pathname.slice(0, -5) || '/';
      } else {
        altPath = reqUrl.pathname + '.html';
      }
      return caches.match(new Request(reqUrl.origin + altPath), { ignoreSearch: true }).then(cleanResponse);
    });
  }

  var timer;
  var timedOut = new Promise(function (resolve) {
    timer = setTimeout(function () {
      fromCache().then(function (cached) {
        /* دون نسخة محفوظة ننتظر الشبكة كالمعتاد */
        if (cached) resolve(cached);
      });
    }, NETWORK_TIMEOUT_MS);
  });

  var networkOrCache = network.catch(function () {
    return fromCache().then(function (cached) {
      return cached || Response.error();
    });
  });

  return Promise.race([networkOrCache, timedOut]).then(function (response) {
    clearTimeout(timer);
    return response;
  });
}

/* المحفوظ فوراً مع التحديث في الخلفية للملفات الثابتة.
   cache: 'no-cache' يجبر المتصفح على سؤال الخادم (طلب شرطي رخيص)
   بدل إعادة نسخة قديمة من ذاكرته العادية. */
function staleWhileRevalidate(event, request) {
  var update = fetch(request, { cache: 'no-cache' }).then(function (response) {
    if (isCacheable(response)) {
      return putInCache(STATIC_CACHE, request, response.clone()).then(function () {
        return response;
      });
    }
    return response;
  });
  /* إبقاء عامل الخدمة حياً حتى ينتهي التحديث، مع تجاهل فشل الشبكة */
  event.waitUntil(update.catch(function () {}));
  return caches.match(request).then(function (cached) {
    return cached || update;
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url = new URL(request.url);
  /* لا نتدخل في طلبات المواقع الأخرى */
  if (url.origin !== self.location.origin) return;
  /* طلبات الأجزاء (Range) يتعامل معها المتصفح مباشرة */
  if (request.headers.has('range')) return;

  if (isPdf(url)) {
    event.respondWith(networkFirst(event, request, DOCS_CACHE));
    return;
  }
  if (isHtmlNavigation(request) || /\.(?:css|js|mjs|html)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(event, request, STATIC_CACHE));
    return;
  }
  event.respondWith(staleWhileRevalidate(event, request));
});
