/* مشهد «أين تختبئ المصادر؟» في الدرس الأول: كل مكان في الرسم زر يكشف ما فيه ويفتح شرحه.
 * المكان المكشوف يبقى مضيئًا، والشرح المفتوح واحد، والرابط إلى مكان بعينه يفتحه (نتائج البحث).
 * الرسم والنصوص في الصفحة نفسها، والأنماط في assets/css-src/lesson.css، وهي تُظهر النصوص كلها
 * عند الطباعة أو إيقاف JavaScript. */
(function () {
  'use strict';
  var root = document.getElementById('hidden-sources');
  if (!root) return;
  var places = [].slice.call(root.querySelectorAll('.hs-place'));
  var number = root.querySelector('.hs-count bdi');
  var end = root.querySelector('.hs-end');
  var watcher = null;

  function textOf(btn) { return document.getElementById(btn.getAttribute('aria-controls')); }

  // خط المسح يمر مرة واحدة عند الوصول إلى المشهد، ويتوقف فورًا إذا فُتح مكان
  function endScan() {
    if (watcher) watcher.disconnect();
    watcher = null;
    root.classList.remove('is-scanning');
  }
  if ('IntersectionObserver' in window) {
    watcher = new IntersectionObserver(function (entries) {
      if (!watcher || !entries[0].isIntersecting) return;
      watcher.disconnect();
      root.classList.add('is-scanning');
    }, { threshold: 0.5 });
    watcher.observe(root.querySelector('.hs-scene'));
    root.addEventListener('animationend', function (ev) { if (ev.animationName === 'hs-sweep') endScan(); });
  }

  function show(btn, opening) {
    endScan();
    var top = btn.getBoundingClientRect().top;
    places.forEach(function (b) {
      var on = opening && b === btn;
      b.setAttribute('aria-expanded', String(on));
      textOf(b).hidden = !on;
    });
    // على الهاتف قد يُغلق شرح فوق المكان المضغوط فيرتفع: نعيده إلى موضعه تحت الإصبع
    var moved = btn.getBoundingClientRect().top - top;
    if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
    if (!opening) return;

    btn.classList.add('is-found');
    var found = root.querySelectorAll('.hs-place.is-found').length;
    number.textContent = String(found);
    if (found === places.length && !end.textContent) {
      end.textContent = 'كشفت الأماكن كلها. والقاعدة فيها واحدة: لا تلمس الجسم ولا تنقله، وابتعد، وأبلغ الجهة المختصة.';
    }
  }

  places.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var opening = btn.getAttribute('aria-expanded') !== 'true';
      show(btn, opening);
      if (opening) textOf(btn).scrollIntoView({ block: 'nearest' });
    });
  });

  // المتصفح يمرّر إلى الزر بنفسه، ويبقى أن نفتح شرحه
  function openFromLink() {
    places.forEach(function (btn) { if (window.location.hash === '#' + btn.id) show(btn, true); });
  }
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
})();
