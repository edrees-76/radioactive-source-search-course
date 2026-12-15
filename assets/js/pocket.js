/* بطاقة الجيب: حفظ رقم الجهة المختصة محليًا فقط، وزر الطباعة، وزر تثبيت الموقع كتطبيق. */
(function () {
  'use strict';

  var KEY = 'rss_pocket_phone';
  var input = document.getElementById('pk-phone-input');
  var call = document.getElementById('pk-call');
  var msg = document.getElementById('pk-phone-msg');
  var printBtn = document.getElementById('pk-print');
  var installBtn = document.getElementById('pk-install');

  function load() {
    try { return window.localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function save(v) {
    try {
      if (v) window.localStorage.setItem(KEY, v); else window.localStorage.removeItem(KEY);
      return true;
    } catch (e) { return false; }
  }
  // نبقي الأرقام و+ فقط (للاتصال)، ونسمح بالمسافات والشرطات أثناء الكتابة
  function clean(v) {
    // الأرقام الهندية (٠–٩ و۰–۹) تُحوَّل إلى لاتينية قبل التنقية
    v = v.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
         .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
    return v.replace(/[^\d+\s\-]/g, '').trim();
  }
  function dialable(v) { return v.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, ''); }

  function refresh(showMsg) {
    var raw = clean(input.value);
    var d = dialable(raw);
    var ok = d.replace(/\+/g, '').length >= 5;
    if (ok) {
      call.hidden = false;
      call.setAttribute('href', 'tel:' + d);
      call.textContent = 'اتصل الآن';
      call.setAttribute('aria-label', 'اتصل الآن بالرقم ' + d);
    } else {
      call.hidden = true;
      call.removeAttribute('href');
    }
    if (showMsg) {
      if (!raw) { save(''); msg.textContent = 'لم يُحفظ رقم.'; }
      else if (!ok) msg.textContent = 'الرقم قصير. اكتبه كاملًا.';
      else msg.textContent = save(raw) ? 'تم حفظ الرقم على هذا الجهاز فقط.' : 'تعذّر حفظ الرقم في هذا المتصفح، لكن زر الاتصال يعمل ما دامت الصفحة مفتوحة.';
    }
  }

  if (input && call && msg) {
    input.value = load();
    refresh(false);
    input.addEventListener('input', function () { refresh(false); });
    input.addEventListener('change', function () { refresh(true); });
    input.addEventListener('blur', function () { if (input.value !== '' || load() !== '') refresh(true); });
  }

  // الطباعة: نضيف سطر الرقم المحفوظ إلى الورقة المطبوعة
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      var n = input ? dialable(clean(input.value)) : '';
      var line = null;
      if (n) {
        line = document.createElement('p');
        line.className = 'pk-print-phone';
        line.style.display = 'none';
        line.appendChild(document.createTextNode('الجهة المختصة: '));
        var phoneBdi = document.createElement('bdi');
        phoneBdi.dir = 'ltr';
        phoneBdi.textContent = n;
        line.appendChild(phoneBdi);
        var wrap = document.querySelector('.pocket-wrap');
        wrap.insertBefore(line, wrap.firstChild);
        var cleanup = function () { if (line && line.parentNode) line.parentNode.removeChild(line); line = null; };
        window.addEventListener('afterprint', cleanup, { once: true });
        if (!('onafterprint' in window)) setTimeout(cleanup, 1500);
      }
      window.print();
    });
  }

  // تثبيت التطبيق: زر مباشر في أندرويد/Chrome، وتعليمات مخصّصة في آيفون (لا يوفّر Safari زرًا برمجيًا)
  var statusEl = document.getElementById('pk-install-status');
  var howAndroid = document.getElementById('pk-howto-android');
  var howIos = document.getElementById('pk-howto-ios');

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }
  function isIos() {
    var ua = window.navigator.userAgent || '';
    return /iPhone|iPad|iPod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  }
  function isAndroid() { return /Android/i.test(window.navigator.userAgent || ''); }
  function say(t) { if (statusEl) { statusEl.textContent = t; statusEl.hidden = !t; } }

  if (isStandalone()) {
    say('الموقع مثبّت ويعمل الآن كتطبيق.');
    if (howAndroid) howAndroid.hidden = true;
    if (howIos) howIos.hidden = true;
  } else if (isIos()) {
    if (howAndroid) howAndroid.hidden = true;
    say('أنت على آيفون أو آيباد: اتبع الخطوات التالية.');
  } else if (isAndroid()) {
    if (howIos) howIos.hidden = true;
  }

  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (!deferred) return;
      var p = deferred;
      deferred = null;
      installBtn.hidden = true;
      p.prompt();
      if (p.userChoice && p.userChoice.then) {
        p.userChoice.then(function (r) {
          say(r && r.outcome === 'accepted' ? 'جارٍ تثبيت الموقع. ستجده بين تطبيقاتك.' : 'لم يُثبَّت الموقع. يمكنك المحاولة لاحقًا من قائمة المتصفح.');
        });
      }
    });
  }
  window.addEventListener('appinstalled', function () {
    if (installBtn) installBtn.hidden = true;
    say('تم تثبيت الموقع كتطبيق.');
  });
})();
