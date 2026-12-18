/* صفحة المراجع: «حفظ كل المراجع للعمل دون اتصال».
   القائمة من pdf-manifest.js (مولَّد)، والحفظ نفسه يتولاه عامل الخدمة (sw.js) في
   ذاكرة ملفات PDF التي يقرأ منها دون اتصال؛ هذه الصفحة ترسل الطلب وتعرض التقدّم. */
(function () {
  'use strict';
  var box = document.getElementById('docs-offline');
  var LIST = window.PDF_MANIFEST;
  if (!box) return;
  // الصندوق ظاهر من البداية حين يعمل JavaScript (حتى لا تقفز الصفحة عند إظهاره)؛
  // يُخفى هنا فقط إن تعذّر الحفظ في هذا المتصفح.
  if (!Array.isArray(LIST) || !LIST.length ||
      !('serviceWorker' in navigator) || !window.caches || location.protocol === 'file:') {
    box.hidden = true;
    return;
  }

  var statusEl = document.getElementById('docs-offline-status');
  var bar = document.getElementById('docs-offline-progress');
  var saveBtn = document.getElementById('docs-offline-save');
  var clearBtn = document.getElementById('docs-offline-clear');
  var busy = false;

  var urls = LIST.map(function (f) { return f.u; });
  var totalBytes = LIST.reduce(function (a, f) { return a + f.s; }, 0);

  // العزل باتجاه LTR (U+2066…U+2069) حتى لا يُعرض «MB 60.9» داخل النص العربي
  function mb(bytes) { return '\u2066' + (bytes / 1048576).toFixed(1) + ' MB\u2069'; }
  function files(n) {
    if (n === 1) return 'ملف واحد';
    if (n === 2) return 'ملفان';
    var r = n % 100;
    if (r >= 3 && r <= 10) return n + ' ملفات';
    return n + (r >= 11 ? ' ملفًا' : ' ملف');
  }
  function abs(u) { return new URL(u, document.baseURI).href; }

  /* كم ملفًا محفوظًا الآن؟ (يُقرأ من ذاكرة المتصفح مباشرة) */
  function countSaved() {
    return Promise.all(LIST.map(function (f) {
      return caches.match(abs(f.u), { ignoreVary: true }).then(function (hit) { return hit ? f.s : -1; });
    })).then(function (sizes) {
      var saved = sizes.filter(function (s) { return s >= 0; });
      return { n: saved.length, bytes: saved.reduce(function (a, s) { return a + s; }, 0) };
    });
  }

  function refresh() {
    return countSaved().then(function (st) {
      if (busy) return;
      var all = st.n === LIST.length;
      if (all) {
        statusEl.textContent = 'كل المراجع محفوظة على هذا الجهاز (' + files(LIST.length) + '، ' + mb(totalBytes) + ') وتعمل دون اتصال.';
      } else if (st.n > 0) {
        statusEl.textContent = 'محفوظ على هذا الجهاز ' + st.n + ' من ' + LIST.length + ' (' + mb(st.bytes) + ' من ' + mb(totalBytes) + ').';
      } else {
        statusEl.textContent = 'لم يُحفظ أي مرجع بعد. الحجم الكامل: ' + files(LIST.length) + '، ' + mb(totalBytes) + '.';
      }
      saveBtn.hidden = all;
      saveBtn.textContent = st.n > 0 ? 'حفظ المراجع المتبقية' : 'حفظ كل المراجع (' + mb(totalBytes) + ')';
      clearBtn.hidden = st.n === 0;
      updateOnline();
    });
  }

  function updateOnline() {
    if (busy) return;
    saveBtn.disabled = !navigator.onLine;
    if (!navigator.onLine && !saveBtn.hidden) {
      statusEl.textContent += ' يحتاج الحفظ إلى اتصال بالإنترنت.';
    }
  }

  function setBusy(on) {
    busy = on;
    saveBtn.disabled = on;
    clearBtn.disabled = on;
    bar.hidden = !on;
  }

  function send(type) {
    return navigator.serviceWorker.ready.then(function (reg) {
      if (!reg.active) throw new Error('no-sw');
      reg.active.postMessage({ type: type, urls: urls });
    });
  }

  navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'docs:progress') {
      bar.max = d.total || 1;
      bar.value = d.done + d.failed;
      bar.setAttribute('aria-valuetext', (d.done + d.failed) + ' من ' + d.total);
    } else if (d.type === 'docs:done') {
      setBusy(false);
      refresh().then(function () {
        if (d.quota) statusEl.textContent = 'امتلأت مساحة التخزين المتاحة للموقع على هذا الجهاز قبل اكتمال الحفظ. ' + statusEl.textContent;
        else if (d.failed) statusEl.textContent = 'تعذّر حفظ ' + files(d.failed) + '؛ أعد المحاولة. ' + statusEl.textContent;
      });
    } else if (d.type === 'docs:cleared') {
      setBusy(false);
      refresh();
    }
  });

  saveBtn.addEventListener('click', function () {
    if (busy) return;
    setBusy(true);
    statusEl.textContent = 'جارٍ حفظ المراجع… يمكنك متابعة التصفح في هذه الأثناء.';
    // طلب تخزين دائم حتى لا يحذف المتصفح الملفات عند ضيق المساحة (إن سمح المتصفح)
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    send('docs:save').catch(function () {
      setBusy(false);
      statusEl.textContent = 'تعذّر بدء الحفظ. أعد تحميل الصفحة ثم حاول مرة أخرى.';
    });
  });

  clearBtn.addEventListener('click', function () {
    if (busy) return;
    if (!window.confirm('حذف نسخ المراجع المحفوظة من هذا الجهاز؟ ستحتاج إلى اتصال لفتحها مرة أخرى.')) return;
    setBusy(true);
    statusEl.textContent = 'جارٍ حذف النسخ المحفوظة…';
    send('docs:clear').catch(function () { setBusy(false); refresh(); });
  });

  window.addEventListener('online', function () { refresh(); });
  window.addEventListener('offline', function () { refresh(); });

  box.hidden = false;
  refresh();
})();
