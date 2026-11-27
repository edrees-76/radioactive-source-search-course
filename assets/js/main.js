/* البحث وتأمين المصادر المشعة — سلوك عام للصفحات */
(function () {
  'use strict';

  var STORAGE_KEY = 'rss_last_lesson';
  var LESSONS = {
    '01': { num: 1, href: 'lessons/01.html', title: 'المصادر المشعة اليتيمة' },
    '02': { num: 2, href: 'lessons/02.html', title: 'الكواشف وأجهزة القياس' },
    '03': { num: 3, href: 'lessons/03.html', title: 'الاستعداد والتخطيط' },
    '04': { num: 4, href: 'lessons/04.html', title: 'التعامل مع المصدر وتأمينه' },
    '05': { num: 5, href: 'lessons/05.html', title: 'التمرين العملي' }
  };

  function readLastLesson() {
    try {
      var id = window.localStorage.getItem(STORAGE_KEY);
      return id && LESSONS[id] ? id : null;
    } catch (e) {
      return null;
    }
  }

  function saveLastLesson(id) {
    if (!id || !LESSONS[id]) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch (e) {
      /* تجاهل أخطاء التخزين المحلي عند تعطيله */
    }
  }

  function detectLessonId() {
    var attr = document.body && document.body.getAttribute('data-lesson');
    if (attr && LESSONS[attr]) return attr;
    var match = window.location.pathname.match(/lessons\/(0[1-5])\.html$/i);
    return match ? match[1] : null;
  }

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

  // ---------- حفظ آخر درس وتنقل الخروج / المتابعة ----------
  var currentLessonId = detectLessonId();
  if (currentLessonId) {
    saveLastLesson(currentLessonId);
  }

  var exitLinks = document.querySelectorAll('[data-exit-link]');
  Array.prototype.forEach.call(exitLinks, function (link) {
    link.addEventListener('click', function () {
      if (currentLessonId) saveLastLesson(currentLessonId);
    });
  });

  var resumeLink = document.getElementById('resume-link');
  var resumeLessonName = document.getElementById('resume-lesson-name');
  function updateResumeLink() {
    if (!resumeLink || !resumeLessonName) return;
    var savedId = readLastLesson();
    if (savedId) {
      var lesson = LESSONS[savedId];
      resumeLink.setAttribute('href', lesson.href);
      resumeLessonName.textContent = 'الدرس ' + lesson.num + ': ' + lesson.title;
      resumeLink.hidden = false;
    } else {
      resumeLink.hidden = true;
    }
  }
  updateResumeLink();

  window.addEventListener('pageshow', function () {
    if (currentLessonId) saveLastLesson(currentLessonId);
    updateResumeLink();
  });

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

  // ---------- المراجعة التفاعلية في الدروس ----------
  var quizzes = document.querySelectorAll('[data-quiz]');
  Array.prototype.forEach.call(quizzes, function (quiz) {
    var options = Array.prototype.slice.call(quiz.querySelectorAll('.quiz-option'));
    var feedback = quiz.querySelector('.quiz-feedback');
    var verdict = quiz.querySelector('.quiz-verdict');
    var retryBtn = quiz.querySelector('.quiz-retry');

    if (!options.length || !feedback || !verdict) return;

    function resetQuiz() {
      options.forEach(function (btn) {
        btn.disabled = false;
        btn.removeAttribute('aria-pressed');
        btn.classList.remove('is-selected', 'is-correct', 'is-wrong');
        var tag = btn.querySelector('.quiz-tag');
        if (tag) tag.remove();
      });
      feedback.hidden = true;
      feedback.classList.remove('ok', 'no');
      verdict.textContent = '';
      options[0].focus();
    }

    options.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isCorrect = btn.getAttribute('data-correct') === 'true';

        options.forEach(function (opt) {
          opt.disabled = true;
          var optCorrect = opt.getAttribute('data-correct') === 'true';
          if (opt === btn) {
            opt.setAttribute('aria-pressed', 'true');
            opt.classList.add('is-selected');
          }
          if (optCorrect) {
            opt.classList.add('is-correct');
            var okTag = document.createElement('span');
            okTag.className = 'quiz-tag';
            okTag.textContent = 'صحيح';
            opt.appendChild(okTag);
          } else if (opt === btn) {
            opt.classList.add('is-wrong');
            var noTag = document.createElement('span');
            noTag.className = 'quiz-tag';
            noTag.textContent = 'خطأ';
            opt.appendChild(noTag);
          }
        });

        feedback.classList.remove('ok', 'no');
        feedback.classList.add(isCorrect ? 'ok' : 'no');
        verdict.textContent = isCorrect ? 'إجابة صحيحة' : 'إجابة غير صحيحة';
        feedback.hidden = false;
      });
    });

    if (retryBtn) {
      retryBtn.addEventListener('click', resetQuiz);
    }
  });

  // ---------- البحث في صفحة المراجع ----------
  var searchInput = document.getElementById('ref-search-input');
  if (searchInput) {
    var clearBtn = document.getElementById('ref-search-clear');
    var emptyBox = document.getElementById('ref-empty');
    var emptyClearBtn = document.getElementById('ref-empty-clear');
    var statusEl = document.getElementById('ref-search-status');
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id^="lesson-"]'));
    var items = Array.prototype.slice.call(document.querySelectorAll('.ref-item'));
    var tocNavs = Array.prototype.slice.call(document.querySelectorAll('.lesson-aside .toc, .toc-mobile .toc'));
    var tocAside = document.querySelector('.lesson-aside');
    var tocMobileBox = document.querySelector('.toc-mobile');

    function normalizeText(str) {
      return (str || '')
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/[-_/+().،:]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    var indexedItems = items.map(function (item) {
      var titleEl = item.querySelector('.ref-title');
      var metaEl = item.querySelector('.ref-meta');
      var extra = item.getAttribute('data-search') || '';
      var combined = [
        titleEl ? titleEl.textContent : '',
        metaEl ? metaEl.textContent : '',
        extra
      ].join(' ');
      var norm = normalizeText(combined);
      return {
        el: item,
        norm: norm,
        compact: norm.replace(/\s+/g, '')
      };
    });

    function filterRefs() {
      var raw = searchInput.value || '';
      var query = normalizeText(raw);
      var compactQuery = query.replace(/\s+/g, '');
      var tokens = query ? query.split(' ') : [];
      var hasQuery = tokens.length > 0;
      var visibleCount = 0;

      indexedItems.forEach(function (entry) {
        var matched = !hasQuery ||
          tokens.every(function (tok) { return entry.norm.indexOf(tok) !== -1; }) ||
          (compactQuery && entry.compact.indexOf(compactQuery) !== -1);
        entry.el.hidden = !matched;
        if (matched) visibleCount += 1;
      });

      sections.forEach(function (sec) {
        var lists = Array.prototype.slice.call(sec.querySelectorAll('.ref-list'));
        var secVisible = 0;
        lists.forEach(function (ul) {
          var listVisible = ul.querySelectorAll('.ref-item:not([hidden])').length;
          ul.hidden = listVisible === 0;
          var prev = ul.previousElementSibling;
          if (prev && prev.tagName === 'H3') {
            prev.hidden = listVisible === 0;
          }
          secVisible += listVisible;
        });
        sec.hidden = secVisible === 0;
        var secId = sec.getAttribute('id');
        if (secId) {
          tocNavs.forEach(function (tocNav) {
            var tocLink = tocNav.querySelector('a[href="#' + secId + '"]');
            if (tocLink && tocLink.parentElement) {
              tocLink.parentElement.hidden = sec.hidden;
            }
          });
        }
      });

      if (tocAside) tocAside.hidden = visibleCount === 0;
      if (tocMobileBox) tocMobileBox.hidden = visibleCount === 0;

      if (clearBtn) clearBtn.hidden = !hasQuery;
      if (emptyBox) emptyBox.hidden = !hasQuery || visibleCount > 0;
      if (statusEl) {
        statusEl.textContent = hasQuery
          ? 'عرض ' + visibleCount + ' من أصل ' + indexedItems.length + ' مرجعًا'
          : '';
      }
    }

    function clearSearch() {
      searchInput.value = '';
      filterRefs();
      searchInput.focus();
    }

    searchInput.addEventListener('input', filterRefs);
    if (clearBtn) clearBtn.addEventListener('click', clearSearch);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', clearSearch);
  }
})();
