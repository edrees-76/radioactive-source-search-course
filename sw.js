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

   مفتاح موحّد للصفحات: Cloudflare Pages يحوّل lessons/01.html إلى lessons/01
   (308)، وGitHub Pages لا يفعل. لذلك تُخزَّن كل صفحة تحت مفتاح واحد فقط هو
   صيغة «.html» (lessons/01.html)، وتُبحث به دون اتصال أياً كان الشكل الذي كتبه
   المستخدم: lessons/01 أو lessons/01.html أو lessons/01/ ؛ والجذر وindex
   وindex.html مفتاح واحد. هكذا لا تتباعد نسختان للصفحة نفسها بعد النشر.

   كل المسارات نسبية إلى موقع هذا الملف، فيعمل الموقع من الجذر
   أو من مسار فرعي مثل GitHub Pages /radioactive-source-search-course/ */
'use strict';

var CACHE_VERSION = 'v29';
var CACHE_PREFIX = 'rss-';
var STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;
var DOCS_CACHE = CACHE_PREFIX + 'docs-' + CACHE_VERSION;

var PRECACHE = [
  './',
  'index.html',
  'home.html',
  'mind-map.html',
  'lessons/01.html',
  'lessons/02.html',
  'lessons/03.html',
  'lessons/04.html',
  'lessons/05.html',
  'quiz.html',
  'glossary.html',
  'references.html',
  'help.html',
  'tools.html',
  'pocket.html',
  'scenarios.html',
  'review.html',
  'search.html',
  'offline.html',
  'manifest.webmanifest',

  // حزم الأنماط المولَّدة (node scripts/build-css.mjs)؛ المصادر في assets/css-src لا تُحفظ
  'assets/css/core.css',
  'assets/css/extra.css',
  'assets/css/extra-entrance.css',
  'assets/css/extra-home.css',
  'assets/css/extra-train.css',
  'assets/css/extra-zoom.css',
  'assets/css/extra-lesson.css',
  'assets/css/extra-pocket.css',
  'assets/css/extra-lab.css',
  'assets/css/mind-map-all.css',

  'assets/fonts/cairo-arabic-400-normal.woff2',
  'assets/fonts/cairo-arabic-700-normal.woff2',
  'assets/fonts/cairo-arabic-800-normal.woff2',
  'assets/fonts/cairo-latin-400-normal.woff2',
  'assets/fonts/cairo-latin-700-normal.woff2',
  'assets/fonts/cairo-latin-800-normal.woff2',

  'assets/js/entrance.js',
  'assets/js/home.js',
  'assets/js/detector-reader.js',
  'assets/js/device-3d-loader.js',
  'assets/js/device-3d-viewer.js',
  'assets/js/equipment-matching.js',
  'assets/js/glossary.js',
  'assets/js/gpu-check.js',
  'assets/js/image-zoom.js',
  'assets/js/lab-calc.js',
  'assets/js/lab-sim.js',
  'assets/js/print-sheet.js',
  'assets/js/inspector1000-3d-model.js',
  'assets/js/main.js',
  'assets/js/theme-init.js',
  'assets/js/pocket.js',
  'assets/js/review.js',
  'assets/js/quiz-chart.js',
  'assets/js/search.js',
  'assets/js/offline.js',
  'assets/js/sw-register.js',
  'assets/js/visitor-counter.js',
  'assets/js/range-audit.js',
  'assets/js/pdf-manifest.js',
  'assets/js/save-docs.js',
  'assets/js/progress-transfer.js',
  'assets/js/lesson-check.js',
  'assets/js/search-index.js',
  'assets/js/glossary-tips-data.js',
  'assets/js/glossary-tips.js',
  'assets/js/scenarios.js',
  'assets/js/scenarios-data.js',
  'assets/js/orphan-diagram.js',
  'assets/js/hidden-sources.js',
  'assets/js/quantities-visual.js',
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
  'assets/js/mind-map.js',
  'assets/js/source-categories.js',
  'assets/js/distance-dose.js',
  'assets/js/spectrum-vs-time.js',
  'assets/js/spir-ace-3d-model.js',
  'assets/js/tele-sttc-3d-model.js',
  'assets/js/two-accounts.js',
  'assets/js/what-now.js',
  'assets/js/what-you-know.js',
  'assets/js/which-detector.js',
  'assets/js/who-does-what.js',
  'assets/vendor/three.module.min.js',

  'assets/img/devices-3d/inspector-1000-thumb.webp',
  'assets/img/devices-3d/inspector-1000.webp',
  'assets/img/devices-3d/packeye-thumb.webp',
  'assets/img/devices-3d/packeye.webp',
  'assets/img/devices-3d/radeye-cover.webp',
  'assets/img/devices-3d/radeye-thumb.webp',
  'assets/img/devices-3d/radeye.webp',
  'assets/img/devices-3d/radiagem-2000-thumb.webp',
  'assets/img/devices-3d/radiagem-2000.webp',
  'assets/img/devices-3d/sab-100-thumb.webp',
  'assets/img/devices-3d/sab-100.webp',
  'assets/img/devices-3d/sabg-15-thumb.webp',
  'assets/img/devices-3d/sabg-15.webp',
  'assets/img/devices-3d/sg-2r-thumb.webp',
  'assets/img/devices-3d/sg-2r.webp',
  'assets/img/devices-3d/spir-ace-thumb.webp',
  'assets/img/devices-3d/spir-ace.webp',
  'assets/img/devices-3d/tele-sttc-thumb.webp',
  'assets/img/devices-3d/tele-sttc.webp',
  'assets/img/hero-field.webp',
  'assets/img/cards/hero-field-480.webp',
  'assets/img/cards/hero-field-720.webp',
  'assets/img/cards/hero-field-800.webp',
  'assets/img/cards/lesson-01-exposure-vs-contamination-480.webp',
  'assets/img/cards/lesson-01-exposure-vs-contamination-800.webp',
  'assets/img/cards/lesson-01-field-480.webp',
  'assets/img/cards/lesson-01-field-720.webp',
  'assets/img/cards/lesson-01-field-800.webp',
  'assets/img/cards/lesson-02-real-detector-closeup-card-360.webp',
  'assets/img/cards/lesson-02-real-detector-closeup-card-515.webp',
  'assets/img/cards/lesson-03-team-briefing-480.webp',
  'assets/img/cards/lesson-03-team-briefing-720.webp',
  'assets/img/cards/lesson-03-team-briefing-800.webp',
  'assets/img/cards/lesson-04-radiation-protection-sign-480.webp',
  'assets/img/cards/lesson-04-radiation-protection-sign-800.webp',
  'assets/img/cards/lesson-05-real-scrapyard-second-view-card-360.webp',
  'assets/img/cards/lesson-05-real-scrapyard-second-view-card-502.webp',
  'assets/img/cards/lesson-05-real-scrapyard-team-480.webp',
  'assets/img/cards/lesson-05-real-scrapyard-team-800.webp',
  'assets/img/logo-aee.png',
  'assets/img/logo-center.png',
  'assets/img/shield-mini.svg',
  'assets/img/shield-reversed.svg',
  'assets/img/icons/icon-180.png',
  'assets/img/icons/icon-192.png',
  'assets/img/icons/icon-512.png',
  'assets/img/icons/icon-maskable-512.png',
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
  'assets/img/lessons/lesson-01-cases.jpg',
  'assets/img/lab/site-map.svg',
  'assets/img/iaea/iaea-alpha-foil.webp',
  'assets/img/iaea/iaea-beta-alpha-shapes.webp',
  'assets/img/iaea/iaea-check-sources-labels.webp',
  'assets/img/iaea/iaea-cs-gauge-sources.webp',
  'assets/img/iaea/iaea-cut-teletherapy-head.webp',
  'assets/img/iaea/iaea-gamma-capsule.webp',
  'assets/img/iaea/iaea-lead-shield.webp',
  'assets/img/iaea/iaea-long-tongs.webp',
  'assets/img/iaea/iaea-original-holders.webp',
  'assets/img/iaea/iaea-radiography-cameras.webp',
  'assets/img/iaea/iaea-radiography-capsules.webp',
  'assets/img/iaea/iaea-radium-ampoules.webp',
  'assets/img/iaea/iaea-short-tools.webp',
  'assets/img/iaea/iaea-swipe-tests.webp',
  'assets/img/iaea/iaea-type-a-package.webp',
  'assets/img/iaea/iaea-type-b-package.webp',
  'assets/img/iaea/iaea-unsafe-storage.webp',
  'assets/img/iaea/iaea-vehicle-placards.webp',
  'assets/img/lessons/lesson-01-field.webp',
  'assets/img/lessons/lesson-01-labels.jpg',
  'assets/img/lessons/lesson-01-table.webp',
  'assets/img/lessons/lesson-01-exposure-vs-contamination.webp',
  'assets/img/lessons/lesson-01-industrial-gauge.svg',
  'assets/img/lessons/lesson-01-radiation-warning-symbol.svg',
  'assets/img/lessons/lesson-01-radiotherapy-device.svg',
  'assets/img/lessons/lesson-02-real-detector-closeup.webp',
  'assets/img/lessons/lesson-02-real-detector-in-field.webp',
  'assets/img/lessons/lesson-03-team-briefing.webp',
  'assets/img/lessons/lesson-04-radiation-protection-sign.webp',
  'assets/img/lessons/lesson-05-real-scrapyard-second-view.webp',
  'assets/img/lessons/lesson-05-real-scrapyard-team.webp',
  'assets/img/lessons/lesson-05-scrapyard-environment.svg'
];

/* مسار نطاق عامل الخدمة: «/» في الجذر أو «/radioactive-source-search-course/» */
var SCOPE_PATH = new URL(self.registration ? self.registration.scope : './', self.location.href).pathname;

/* المفتاح الموحّد للصفحات (انظر رأس الملف). يعيد null لما ليس صفحة (ملفات
   الأصول لها امتداد غير html فتُحفظ بطلبها الأصلي). المفتاح بلا query ولا hash. */
function pageKey(url) {
  var path = url.pathname;
  if (path === SCOPE_PATH || path + '/' === SCOPE_PATH) return url.origin + SCOPE_PATH;
  if (path.charAt(path.length - 1) === '/') path = path.slice(0, -1);
  var last = path.slice(path.lastIndexOf('/') + 1);
  if (last === 'index' || last === 'index.html') {
    return url.origin + path.slice(0, path.length - last.length);
  }
  if (/\.html$/i.test(last)) return url.origin + path;
  if (last.indexOf('.') === -1) return url.origin + path + '.html';
  return null;
}

/* الطلب الذي يُستخدم مفتاحاً في الذاكرة */
function cacheKeyFor(request) {
  var key = pageKey(new URL(request.url));
  return key ? new Request(key) : request;
}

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
    return cache.put(cacheKeyFor(request), cleanResponse(response));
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
          if (isCacheable(res)) return cache.put(cacheKeyFor(req), cleanResponse(res));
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
    /* ignoreVary: المفتاح طلب مصطنع بلا رؤوس، فلا نريد أن يمنع Vary المطابقة */
    return caches.match(cacheKeyFor(request), { ignoreSearch: true, ignoreVary: true }).then(cleanResponse);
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

  var networkOrCache = network.then(function (response) {
    /* خطأ خادم (5xx) لا يرفض fetch؛ نفضّل النسخة المحفوظة إن وُجدت */
    if (response && response.status >= 500) {
      return fromCache().then(function (cached) { return cached || response; });
    }
    return response;
  }).catch(function () {
    return fromCache().then(function (cached) {
      return cached || offlineFallback(request);
    });
  });

  return Promise.race([networkOrCache, timedOut]).then(function (response) {
    clearTimeout(timer);
    return response;
  });
}

/* صفحة لم تُحفظ بعد ولا اتصال: بدل صفحة خطأ المتصفح نحوّل إلى offline.html
   (تحويلاً لا عرضاً في المكان، حتى تعمل مساراتها النسبية من أي مجلد)، ونمرّر
   المسار المطلوب في ‎?from=‎ ليعود إليه زر «إعادة المحاولة». غير التنقّل: خطأ شبكة. */
function offlineFallback(request) {
  if (request.mode !== 'navigate') return Response.error();
  var offlineUrl = new URL(SCOPE_PATH + 'offline.html', self.location.origin);
  return caches.match(new Request(offlineUrl.href), { ignoreVary: true }).then(function (page) {
    if (!page) return Response.error();
    var u = new URL(request.url);
    offlineUrl.searchParams.set('from', u.pathname + u.search);
    return Response.redirect(offlineUrl.href, 302);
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

  /* صفحة بشرطة نهائية (lessons/01/): لو عُرضت كما هي لانكسرت المسارات النسبية
     للأنماط والصور. نحوّلها إلى الرابط بلا شرطة، كما يفعل Cloudflare Pages. */
  if (request.mode === 'navigate' && url.pathname !== SCOPE_PATH &&
      url.pathname.charAt(url.pathname.length - 1) === '/') {
    event.respondWith(Response.redirect(url.origin + url.pathname.slice(0, -1) + url.search, 308));
    return;
  }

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

/* ---------- حفظ المراجع (PDF) كلها للعمل دون اتصال ----------
   صفحة المراجع ترسل {type: 'docs:save', urls} أو {type: 'docs:clear', urls}
   (urls من assets/js/pdf-manifest.js، نسبية إلى نطاق عامل الخدمة)، ونردّ عليها
   برسائل docs:progress ثم docs:done. أسماء الذاكرة تبقى هنا وحدها. */
var DOCS_CONCURRENCY = 3;

function scopedUrl(u) {
  var url = new URL(u, self.registration.scope);
  /* لا نقبل إلا ملفات PDF من موقعنا داخل النطاق */
  if (url.origin !== self.location.origin || url.pathname.indexOf(SCOPE_PATH) !== 0 || !isPdf(url)) return null;
  return url.href;
}

function saveDocs(urls, reply) {
  var list = urls.map(scopedUrl).filter(Boolean);
  var done = 0, failed = 0, quota = false, next = 0;
  function report() { reply({ type: 'docs:progress', done: done, failed: failed, total: list.length }); }
  return caches.open(DOCS_CACHE).then(function (cache) {
    function worker() {
      if (quota || next >= list.length) return Promise.resolve();
      var url = list[next++];
      return caches.match(url, { ignoreVary: true }).then(function (hit) {
        if (hit) return null;
        return fetch(url, { cache: 'no-cache' }).then(function (res) {
          if (!isCacheable(res)) throw new Error('HTTP ' + res.status);
          return cache.put(url, cleanResponse(res));
        });
      }).then(function () {
        done++;
      }, function (err) {
        failed++;
        if (err && err.name === 'QuotaExceededError') quota = true;
      }).then(function () {
        report();
        return worker();
      });
    }
    var workers = [];
    for (var i = 0; i < DOCS_CONCURRENCY; i++) workers.push(worker());
    report();
    return Promise.all(workers);
  }).then(function () {
    reply({ type: 'docs:done', done: done, failed: failed, total: list.length, quota: quota });
  });
}

function clearDocs(urls, reply) {
  var list = urls.map(scopedUrl).filter(Boolean);
  return caches.keys().then(function (names) {
    var ours = names.filter(function (n) { return n.indexOf(CACHE_PREFIX) === 0; });
    return Promise.all(ours.map(function (name) {
      return caches.open(name).then(function (cache) {
        return Promise.all(list.map(function (u) { return cache.delete(u, { ignoreVary: true, ignoreSearch: true }); }));
      });
    }));
  }).then(function () {
    reply({ type: 'docs:cleared', total: list.length });
  });
}

self.addEventListener('message', function (event) {
  var data = event.data || {};
  if (!Array.isArray(data.urls) || !event.source) return;
  var source = event.source;
  function reply(msg) { try { source.postMessage(msg); } catch (e) { /* أُغلقت الصفحة */ } }
  if (data.type === 'docs:save') event.waitUntil(saveDocs(data.urls, reply));
  else if (data.type === 'docs:clear') event.waitUntil(clearDocs(data.urls, reply));
});
