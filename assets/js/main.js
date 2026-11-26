/* البحث وتأمين المصادر المشعة — سلوك عام للصفحات */
(function () {
  'use strict';

  // ---------- قائمة الجوال ----------
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setOpen(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.label').textContent = open ? 'إغلاق' : 'القائمة';
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' &&
          !nav.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setOpen(false);
    });
  }

  // ---------- فهرس الدرس ----------
  var tocMobile = document.querySelector('.toc-mobile');
  if (tocMobile) {
    tocMobile.addEventListener('click', function (e) {
      if (e.target.closest('a')) tocMobile.removeAttribute('open');
    });
  }

  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.lesson-aside .toc a'));
  if (tocLinks.length) {
    var pairs = tocLinks.map(function (a) {
      return { a: a, sec: document.getElementById(a.getAttribute('href').slice(1)) };
    }).filter(function (p) { return p.sec; });

    var ticking = false;
    function update() {
      ticking = false;
      var current = pairs[0];
      for (var i = 0; i < pairs.length; i++) {
        if (pairs[i].sec.getBoundingClientRect().top <= 140) current = pairs[i];
      }
      // في أسفل الصفحة يُحدَّد القسم الأخير
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = pairs[pairs.length - 1];
      }
      pairs.forEach(function (p) { p.a.classList.toggle('is-active', p === current); });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
})();
