/* البحث وتأمين المصادر المشعة — سلوك عام للصفحات */
(function () {
  'use strict';

  /* مسار هذا الملف، يُلتقط فوراً لأن document.currentScript يصبح null لاحقاً */
  var MAIN_SCRIPT_SRC = document.currentScript ? document.currentScript.src : '';

  var STORAGE_KEY = 'rss_last_lesson';
  var COMPLETED_KEY = 'rss_completed_lessons';
  var JUST_COMPLETED_KEY = 'rss_just_completed_id';
  var PREV_COUNT_KEY = 'rss_prev_completed_count';
  var TOTAL_LESSONS = 5;

  /* رابط «انتقل إلى المحتوى»: في صفحة 404 يضيف سكربت صغير <base> فيصير «#main» رابطًا
     إلى جذر الموقع بدل الصفحة نفسها. هنا يبقى الانتقال داخل الصفحة وينتقل التركيز إلى المحتوى. */
  Array.prototype.forEach.call(document.querySelectorAll('a.skip-link[href^="#"]'), function (link) {
    link.addEventListener('click', function (event) {
      var target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target || link.pathname === window.location.pathname) return;
      event.preventDefault();
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus();
      target.scrollIntoView();
    });
  });

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function readSession(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeSession(key, val) {
    try {
      window.sessionStorage.setItem(key, String(val));
    } catch (e) {
      /* تجاهل أخطاء التخزين المؤقت */
    }
  }

  function removeSession(key) {
    try {
      window.sessionStorage.removeItem(key);
    } catch (e) {
      /* تجاهل أخطاء التخزين المؤقت */
    }
  }
  var LESSONS = {
    '01': { num: 1, href: 'lessons/01', title: 'المصادر المشعة اليتيمة' },
    '02': { num: 2, href: 'lessons/02', title: 'الكواشف وأجهزة القياس' },
    '03': { num: 3, href: 'lessons/03', title: 'الاستعداد والتخطيط' },
    '04': { num: 4, href: 'lessons/04', title: 'التعامل مع المصدر وتأمينه' },
    '05': { num: 5, href: 'lessons/05', title: 'التمرين العملي' }
  };

  function isStorageAvailable() {
    try {
      var probe = '__rss_storage_test__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  }

  function normalizeCompletedList(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var id = String(list[i]);
      if (LESSONS[id] && !seen[id]) {
        seen[id] = true;
        out.push(id);
      }
    }
    out.sort(function (a, b) { return LESSONS[a].num - LESSONS[b].num; });
    return out;
  }

  function readCompletedLessons() {
    try {
      var raw = window.localStorage.getItem(COMPLETED_KEY);
      if (!raw) return { ids: [], ok: isStorageAvailable() };
      var parsed = JSON.parse(raw);
      return { ids: normalizeCompletedList(parsed), ok: isStorageAvailable() };
    } catch (e) {
      return { ids: [], ok: false };
    }
  }

  function writeCompletedLessons(ids) {
    var clean = normalizeCompletedList(ids);
    try {
      window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(clean));
      return { ids: clean, ok: true };
    } catch (e) {
      return { ids: clean, ok: false };
    }
  }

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
    // يقبل الصيغتين: lessons/02.html و lessons/02 (Cloudflare Pages)
    var match = window.location.pathname.match(/lessons\/(0[1-5])(?:\.html)?$/i);
    return match ? match[1] : null;
  }

  // تجميع الروابط الأصلية بعد تحميل الصفحة مع إبقائها متاحة دون جافاسكربت.
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) initNavigation();

  function initNavigation() {
    const root = nav.querySelector('ul');
    const prefix = root.querySelector('a[href$="home"]').getAttribute('href').slice(0, -4);
    const desktop = window.matchMedia('(min-width: 1100px)');
    const lessons = Array.from(root.children).filter(li => li.querySelector('a[href*="lessons/"]'));
    const item = name => root.querySelector('a[href$="' + name + '"]').parentElement;
    let openGroup = null;

    function entry(url, title) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = prefix + url;
      a.textContent = title;
      if (!url.includes('#') && a.pathname.replace(/\.html$/, '') === location.pathname.replace(/\.html$/, '')) {
        a.setAttribute('aria-current', 'page');
      }
      li.append(a);
      return li;
    }

    function show(group) {
      if (openGroup) {
        openGroup.button.setAttribute('aria-expanded', 'false');
        openGroup.links.hidden = true;
      }
      openGroup = group;
      if (group) {
        group.links.hidden = false;
        group.button.setAttribute('aria-expanded', 'true');
      }
    }

    function group(id, title, items) {
      const li = document.createElement('li');
      li.className = 'nav-group';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title;
      button.setAttribute('aria-controls', id);
      button.setAttribute('aria-expanded', 'false');
      const links = document.createElement('ul');
      links.id = id;
      links.hidden = true;
      items[0].before(li);
      links.append(...items);
      if (links.querySelector('[aria-current="page"]')) li.classList.add('nav-current');
      li.append(button, links);
      const section = { button, links };
      button.addEventListener('click', () => show(openGroup === section ? null : section));
      button.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        show(section);
        (event.key === 'ArrowDown' ? links.firstElementChild : links.lastElementChild).firstElementChild.focus();
      });
      return li;
    }

    group('nav-lessons', 'الدروس', lessons);
    // عناصر قليلة ظاهرة: ما يُستعمل كثيرًا في الشريط، والباقي داخل ثلاث مجموعات
    group('nav-training', 'التدريب', [
      item('tools'), entry('lessons/05#simulation', 'المحاكاة الميدانية'),
      entry('scenarios', 'سيناريوهات القرار'), item('quiz'), entry('review', 'مراجعة الأخطاء')
    ]).after(entry('home#devices', 'الأجهزة'), item('mind-map'));
    group('nav-references', 'المراجع', [
      item('references'), item('glossary'), entry('pocket', 'بطاقة الجيب'), item('help')
    ]);
    nav.querySelector('#nav-references a').textContent = 'مراجع الدورة';

    const search = nav.querySelector('a[href$="search"]');
    search.parentElement.className = 'nav-search';
    search.innerHTML = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg><span>بحث</span>';
    search.title = 'بحث';
    nav.querySelector('[data-exit-link]').insertAdjacentHTML('afterbegin', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"><path d="M10 4h10v16H10M15 12H3m5 5-5-5 5-5"/></svg>');
    nav.classList.add('nav-ready');

    function mobile(open) {
      if (!open) show(null);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.label').textContent = open ? 'إغلاق' : 'القائمة';
      nav.classList.toggle('is-open', open);
    }
    toggle.addEventListener('click', () => mobile(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (openGroup) {
        const opener = openGroup.button;
        show(null);
        opener.focus();
      } else if (nav.classList.contains('is-open')) {
        mobile(false);
        toggle.focus();
      }
    });
    function outside(event) {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) mobile(false);
      else if (openGroup && !openGroup.button.parentElement.contains(event.target)) show(null);
    }
    document.addEventListener('focusin', outside);
    document.addEventListener('click', outside);
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) mobile(false);
    });
    desktop.addEventListener('change', () => mobile(false));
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
  function formatProgressSummary(count) {
    if (count === 0) return 'أكملت 0 من 5 دروس';
    if (count === 1) return 'أكملت درسًا واحدًا (1 من 5)';
    if (count === 2) return 'أكملت درسين (2 من 5)';
    if (count === TOTAL_LESSONS) return 'أكملت جميع الدروس (5 من 5)';
    return 'أكملت ' + count + ' دروس من ' + TOTAL_LESSONS;
  }

  function statusSvgMarkup(done) {
    if (done) {
      return '<svg class="status-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M6.5 10.2l2.3 2.3 4.7-4.8"/></svg>';
    }
    return '<svg class="status-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/></svg>';
  }

  function updateProgressPath() {
    var listEl = document.getElementById('progress-lessons');
    if (!listEl) return;

    var state = readCompletedLessons();
    var completedSet = {};
    state.ids.forEach(function (id) { completedSet[id] = true; });
    var count = state.ids.length;

    var justId = readSession(JUST_COMPLETED_KEY);
    var prevCountRaw = readSession(PREV_COUNT_KEY);
    var prevCount = prevCountRaw !== null ? Number(prevCountRaw) : null;
    if (justId) {
      removeSession(JUST_COMPLETED_KEY);
      removeSession(PREV_COUNT_KEY);
    }
    var shouldAnimate = Boolean(justId && completedSet[justId] && !prefersReducedMotion());

    var summaryEl = document.getElementById('progress-summary');
    if (summaryEl) summaryEl.textContent = formatProgressSummary(count);

    var barEl = document.getElementById('progress-bar');
    var fillEl = document.getElementById('progress-fill');
    if (barEl) {
      barEl.setAttribute('aria-valuenow', String(count));
      barEl.setAttribute('aria-valuetext', count + ' من ' + TOTAL_LESSONS + ' دروس مكتملة');
    }

    var targetWidth = Math.round((count / TOTAL_LESSONS) * 100) + '%';
    var percent = document.getElementById('progress-percent');
    var left = document.getElementById('progress-left');
    if (percent && barEl) {
      percent.textContent = targetWidth;
      barEl.style.setProperty('--completed', targetWidth);
    }
    if (left) left.textContent = 'المتبقي ' + (TOTAL_LESSONS - count);
    var hasPrevForAnim = shouldAnimate && prevCount !== null && !isNaN(prevCount) && prevCount < count;

    function setFillImmediate(w) {
      if (!fillEl) return;
      fillEl.style.transition = 'none';
      fillEl.style.width = w;
      void fillEl.offsetWidth;
      fillEl.style.transition = '';
    }

    function observeOnceInView(el, onEnter) {
      if (!el) return;
      if (!('IntersectionObserver' in window)) {
        onEnter();
        return;
      }
      var triggered = false;
      var obs = new window.IntersectionObserver(function (entries) {
        if (triggered) return;
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            triggered = true;
            obs.disconnect();
            onEnter();
            break;
          }
        }
      }, { threshold: 0.2 });
      obs.observe(el);
    }

    if (fillEl) {
      if (hasPrevForAnim) {
        setFillImmediate(Math.round((prevCount / TOTAL_LESSONS) * 100) + '%');
        observeOnceInView(barEl || fillEl, function () {
          window.requestAnimationFrame(function () {
            fillEl.style.width = targetWidth;
          });
        });
      } else {
        setFillImmediate(targetWidth);
      }
    }

    var errEl = document.getElementById('progress-storage-error');
    if (errEl) errEl.hidden = state.ok;

    var rows = listEl.querySelectorAll('.lesson-row[data-lesson-id]');
    var nextFound = false; // أول درس لم يكتمل هو «التالي»
    Array.prototype.forEach.call(rows, function (row) {
      var id = row.getAttribute('data-lesson-id');
      var done = Boolean(completedSet[id]);
      row.classList.toggle('is-completed', done);
      row.classList.toggle('is-next', !done && !nextFound);
      if (!done) nextFound = true;
      row.classList.remove('is-just-completed');
      var badge = row.querySelector('[data-lesson-status]');
      if (badge) {
        badge.classList.toggle('is-done', done);
        badge.classList.toggle('is-pending', !done);
        badge.innerHTML = statusSvgMarkup(done) +
          '<span class="status-text">' + (done ? 'مكتمل' : 'لم يُحدَّد كمكتمل') + '</span>';
      }
      if (shouldAnimate && id === justId) {
        observeOnceInView(badge || row, function () {
          void row.offsetWidth;
          row.classList.add('is-just-completed');
        });
      }
    });
  }

  // محطات الدروس في غلاف الدرس: المكتمل بعلامة صح، وكلمة «مكتمل» في اسم الرابط للقارئ الآلي
  function updateLessonSteps(completedIds) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-lesson-step]'), function (link) {
      var done = completedIds.indexOf(link.getAttribute('data-lesson-step')) !== -1;
      var note = link.querySelector('.sr-only');
      link.parentNode.classList.toggle('is-done', done);
      if (done && !note) link.insertAdjacentHTML('beforeend', '<span class="sr-only">، مكتمل</span>');
      if (!done && note) link.removeChild(note);
    });
  }

  var completeBox = document.querySelector('[data-lesson-complete]');
  function syncLessonCompleteUI(feedbackMessage) {
    if (!completeBox || !currentLessonId) return;
    var state = readCompletedLessons();
    var done = state.ids.indexOf(currentLessonId) !== -1;

    var badge = completeBox.querySelector('[data-complete-badge]');
    var msg = completeBox.querySelector('[data-complete-msg]');
    var btn = completeBox.querySelector('[data-complete-toggle]');
    var errEl = completeBox.querySelector('[data-complete-error]');

    completeBox.classList.toggle('is-completed', done);
    updateLessonSteps(state.ids);
    if (badge) {
      badge.classList.toggle('is-done', done);
      badge.classList.toggle('is-pending', !done);
      badge.innerHTML = statusSvgMarkup(done) +
        '<span>' + (done ? 'مكتمل' : 'لم يُحدَّد كمكتمل') + '</span>';
    }
    if (btn) {
      btn.textContent = done ? 'إلغاء تحديد الاكتمال' : 'أكملت الدرس';
      btn.classList.toggle('btn-primary', !done);
      btn.classList.toggle('btn-outline', done);
      btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    }
    if (msg) {
      if (feedbackMessage) {
        msg.textContent = feedbackMessage;
      } else {
        msg.textContent = done
          ? 'تم تحديد الدرس كمكتمل'
          : 'حدّد هذا الدرس عند إنهائه لتحديث مسار التقدّم في الرئيسية.';
      }
    }
    if (errEl) {
      errEl.hidden = state.ok;
    }
  }

  if (completeBox && currentLessonId) {
    var completeBtn = completeBox.querySelector('[data-complete-toggle]');
    if (completeBtn) {
      completeBtn.addEventListener('click', function () {
        var state = readCompletedLessons();
        var exists = state.ids.indexOf(currentLessonId) !== -1;
        var nextIds = exists
          ? state.ids.filter(function (id) { return id !== currentLessonId; })
          : state.ids.concat([currentLessonId]);

        var result = writeCompletedLessons(nextIds);
        if (!result.ok) {
          var errEl = completeBox.querySelector('[data-complete-error]');
          if (errEl) errEl.hidden = false;
          return;
        }
        if (!exists) {
          writeSession(JUST_COMPLETED_KEY, currentLessonId);
          writeSession(PREV_COUNT_KEY, state.ids.length);
        } else {
          removeSession(JUST_COMPLETED_KEY);
          removeSession(PREV_COUNT_KEY);
        }
        syncLessonCompleteUI(exists ? 'تم إلغاء تحديد اكتمال الدرس' : 'تم تحديد الدرس كمكتمل');
      });
    }
    syncLessonCompleteUI();
  }

  updateResumeLink();
  updateProgressPath();

  window.addEventListener('pageshow', function (e) {
    if (!e || !e.persisted) return;
    if (currentLessonId) saveLastLesson(currentLessonId);
    updateResumeLink();
    updateProgressPath();
    syncLessonCompleteUI();
  });

  // ---------- الانتقال بين الصفحات (الأنماط في effects.css) ----------
  // تُسمّى الصفحة وشريطها لحظة المغادرة فقط، فتتلاشى صورتهما فوق الصفحة الجديدة. ولا تنتقل صورة الدرس
  // إلا إن كانت ظاهرة عندئذ، كي لا تطير من خارج الشاشة. و`pagereveal` يمسح الأسماء عند العودة من ذاكرة المتصفح.
  function nameParts(leaving) {
    function set(sel, name) {
      document.querySelectorAll(sel).forEach(function (el) { el.style.viewTransitionName = leaving ? name(el) : ''; });
    }
    set(':root', function () { return 'root'; });
    set('.site-header', function () { return 'site-bar'; });
    set('.course-cover, .lesson-banner-photo', function (el) {
      var r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight ? '' : 'none';
    });
  }
  window.addEventListener('pageswap', function (e) { if (e.viewTransition) nameParts(true); });
  window.addEventListener('pagereveal', function () { nameParts(false); });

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
    var mobileLinksByHref = {};
    Array.prototype.forEach.call(document.querySelectorAll('.toc-mobile .toc a'), function (a) {
      mobileLinksByHref[a.getAttribute('href')] = a;
    });

    // مؤشر بصري لموضع القراءة فقط، لا يغيّر حالة إكمال الدرس.
    var readLine = document.querySelector('.lesson-reader .reading-position');
    var article = readLine && document.querySelector('.lesson-reader .lesson-body');
    var readerAside = article && document.querySelector('.lesson-reader .lesson-aside');
    if (article) {
      window.addEventListener('resize', update);
      if ('ResizeObserver' in window) new ResizeObserver(update).observe(article);
    }
    var pinned = null;
    var pinnedUntil = 0;
    function setPinned(pair) {
      pinned = pair;
      pinnedUntil = Date.now() + 1000;
      update();
    }
    tocLinks.forEach(function (a, idx) {
      a.addEventListener('click', function () {
        var href = a.getAttribute('href');
        var found = pairs.find(function (p) { return p.a === a || p.a.getAttribute('href') === href; });
        if (found) setPinned(found);
      });
    });
    if (tocMobile) {
      tocMobile.addEventListener('click', function (e) {
        var link = e.target.closest('a');
        if (!link) return;
        var href = link.getAttribute('href');
        var found = pairs.find(function (p) { return p.a.getAttribute('href') === href; });
        if (found) setPinned(found);
      });
    }

    var ticking = false;
    function update() {
      ticking = false;
      if (article) {
        var bounds = article.getBoundingClientRect();
        var span = Math.max(1, bounds.height - window.innerHeight + 64);
        var fraction = Math.max(0, Math.min(1, (64 - bounds.top) / span));
        readLine.style.transform = 'scaleX(' + fraction + ')';
      }
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      var current = pairs[0];
      for (var i = 0; i < pairs.length; i++) {
        if (pairs[i].sec.getBoundingClientRect().top <= 140) current = pairs[i];
      }
      // في أسفل الصفحة يُحدَّد القسم الأخير ما لم يكن المستخدم قد نقر على قسم ظاهر قرب القاع
      if (atBottom) {
        current = pairs[pairs.length - 1];
      }
      if (pinned) {
        var rect = pinned.sec.getBoundingClientRect();
        var keepForAnim = Date.now() < pinnedUntil;
        var keepAtBottom = atBottom && rect.top >= 0 && rect.top < window.innerHeight;
        if (keepForAnim || keepAtBottom) {
          current = pinned;
        } else {
          pinned = null;
        }
      }
      pairs.forEach(function (p) {
        var active = p === current;
        // حرّك الفهرس وحده عند تغيّر القسم، دون مقاطعة استعراضه بالماوس أو لوحة المفاتيح.
        if (active && readerAside && !p.a.classList.contains('is-active') &&
            readerAside.clientHeight && readerAside.scrollHeight > readerAside.clientHeight &&
            !readerAside.matches(':hover, :focus-within')) {
          var frame = readerAside.getBoundingClientRect();
          var linkRect = p.a.getBoundingClientRect();
          if (linkRect.top < frame.top || linkRect.bottom > frame.bottom) {
            readerAside.scrollTop += linkRect.top - frame.top - (frame.height - linkRect.height) / 2;
          }
        }
        p.a.classList.toggle('is-active', active);
        var ma = mobileLinksByHref[p.a.getAttribute('href')];
        if (ma) ma.classList.toggle('is-active', active);
        if (article) {
          [p.a, ma].forEach(function (link) {
            if (!link) return;
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        }
      });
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
    var explainEl = quiz.querySelector('.quiz-explain');
    var hasCustomExplain = options.some(function (opt) {
      return opt.hasAttribute('data-explain');
    });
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
      if (hasCustomExplain && explainEl) explainEl.textContent = '';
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
        if (hasCustomExplain && explainEl) {
          var customExplain = btn.getAttribute('data-explain');
          if (customExplain !== null) explainEl.textContent = customExplain;
        }
        feedback.hidden = false;
      });
    });

    if (retryBtn) {
      retryBtn.addEventListener('click', resetQuiz);
    }
  });

  // ---------- مسح التقدّم المحفوظ (صفحة المساعدة، للأجهزة المشتركة في قاعة التدريب) ----------
  var resetBox = document.querySelector('[data-progress-reset]');
  if (resetBox) {
    var resetStart = resetBox.querySelector('[data-progress-reset-start]');
    var resetConfirm = resetBox.querySelector('[data-progress-reset-confirm]');
    var resetYes = resetBox.querySelector('[data-progress-reset-yes]');
    var resetNo = resetBox.querySelector('[data-progress-reset-no]');
    var resetMsg = resetBox.querySelector('[data-progress-reset-msg]');
    var SITE_KEYS = [STORAGE_KEY, COMPLETED_KEY, JUST_COMPLETED_KEY, PREV_COUNT_KEY, 'rss_iz_rotate_hint', 'iz-rotate-hint'];

    // يحذف مفاتيح الموقع المعروفة وأي مفتاح يبدأ بالبادئة rss_ من المخزن المحدد
    function clearSiteKeys(storageName) {
      var store = window[storageName];
      var keys = SITE_KEYS.slice();
      for (var i = 0; i < store.length; i++) {
        var k = store.key(i);
        if (k && k.indexOf('rss_') === 0 && keys.indexOf(k) === -1) keys.push(k);
      }
      keys.forEach(function (k) { store.removeItem(k); });
    }

    function setResetMsg(text) {
      resetMsg.textContent = '';
      setTimeout(function () { resetMsg.textContent = text; }, 50);
    }

    resetBox.hidden = false;

    resetStart.addEventListener('click', function () {
      resetMsg.textContent = '';
      resetConfirm.hidden = false;
      resetStart.setAttribute('aria-expanded', 'true');
      resetYes.focus();
    });

    resetNo.addEventListener('click', function () {
      resetConfirm.hidden = true;
      resetStart.setAttribute('aria-expanded', 'false');
      resetStart.focus();
      setResetMsg('لم يُمسح شيء.');
    });

    resetYes.addEventListener('click', function () {
      var ok = true;
      try { clearSiteKeys('localStorage'); } catch (e) { ok = false; }
      try { clearSiteKeys('sessionStorage'); } catch (e) { ok = false; }
      resetConfirm.hidden = true;
      resetStart.setAttribute('aria-expanded', 'false');
      resetStart.focus();
      setResetMsg(ok
        ? 'تم مسح التقدّم المحفوظ على هذا الجهاز.'
        : 'تعذّر مسح التقدّم المحفوظ في هذا المتصفح. يمكنك مسح بيانات الموقع من إعدادات المتصفح.');
    });
  }

  // ---------- البحث في صفحة المراجع ----------
  var searchInput = document.getElementById('ref-search-input');
  if (searchInput) {
    var clearBtn = document.getElementById('ref-search-clear');
    var emptyBox = document.getElementById('ref-empty');
    var emptyClearBtn = document.getElementById('ref-empty-clear');
    var statusEl = document.getElementById('ref-search-status');
    var sections = Array.prototype.slice.call(document.querySelectorAll('.lesson-body > section[id]'));
    var currentRefsHeading = document.getElementById('current-refs');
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
      var factsEl = item.querySelector('.ref-facts');
      var badgeEl = item.querySelector('.ref-pages');
      var extra = item.getAttribute('data-search') || '';
      var combined = [
        titleEl ? titleEl.textContent : '',
        metaEl ? metaEl.textContent : '',
        factsEl ? factsEl.textContent : '',
        badgeEl ? badgeEl.textContent : '',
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

      var lessonSecVisible = 0;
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
        if (secId && secId.indexOf('lesson-') === 0 && !sec.hidden) {
          lessonSecVisible += 1;
        }
        if (secId) {
          tocNavs.forEach(function (tocNav) {
            var tocLink = tocNav.querySelector('a[href="#' + secId + '"]');
            if (tocLink && tocLink.parentElement) {
              tocLink.parentElement.hidden = sec.hidden;
            }
          });
        }
      });

      if (currentRefsHeading) {
        currentRefsHeading.hidden = lessonSecVisible === 0;
      }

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

    function revealRefTarget(id) {
      if (!id) return null;
      var target = document.getElementById(id);
      if (!target || !target.classList.contains('ref-item')) return null;

      target.hidden = false;
      var ul = target.closest('.ref-list');
      if (ul) {
        ul.hidden = false;
        var prev = ul.previousElementSibling;
        if (prev && prev.tagName === 'H3') {
          prev.hidden = false;
        }
      }
      var sec = target.closest('section[id]');
      if (sec) {
        sec.hidden = false;
        var secId = sec.getAttribute('id');
        if (secId) {
          if (secId.indexOf('lesson-') === 0 && currentRefsHeading) {
            currentRefsHeading.hidden = false;
          }
          tocNavs.forEach(function (tocNav) {
            var tocLink = tocNav.querySelector('a[href="#' + secId + '"]');
            if (tocLink && tocLink.parentElement) {
              tocLink.parentElement.hidden = false;
            }
          });
        }
      }
      return target;
    }

    document.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('.ref-related a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href');
      var targetId = href ? href.slice(1) : '';
      var target = revealRefTarget(targetId);
      if (target) {
        if (!target.hasAttribute('tabindex')) {
          target.setAttribute('tabindex', '-1');
        }
        window.setTimeout(function () {
          target.focus({ preventScroll: true });
        }, 0);
      }
    });

    window.addEventListener('hashchange', function () {
      var hashId = window.location.hash ? window.location.hash.slice(1) : '';
      var target = revealRefTarget(hashId);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    });

    searchInput.addEventListener('input', filterRefs);
    if (clearBtn) clearBtn.addEventListener('click', clearSearch);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', clearSearch);
  }

  // ---------- التعريفات السريعة داخل الدروس ----------
  var qdTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-qd-trigger]'));
  if (qdTriggers.length) {
    qdTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('aria-controls');
        var box = targetId ? document.getElementById(targetId) : null;
        if (!box) return;

        var isExpanded = btn.getAttribute('aria-expanded') === 'true';
        var group = btn.closest('[data-qd-group]');
        if (group && !isExpanded) {
          var siblings = group.querySelectorAll('[data-qd-trigger][aria-expanded="true"]');
          Array.prototype.forEach.call(siblings, function (otherBtn) {
            if (otherBtn === btn) return;
            var otherId = otherBtn.getAttribute('aria-controls');
            var otherBox = otherId ? document.getElementById(otherId) : null;
            otherBtn.setAttribute('aria-expanded', 'false');
            if (otherBox) otherBox.hidden = true;
          });
        }

        var nextOpen = !isExpanded;
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        box.hidden = !nextOpen;
      });
    });
  }

  // ---------- عرض الصور الثانوية عند الطلب ----------
  var mediaToggles = Array.prototype.slice.call(document.querySelectorAll('[data-media-toggle]'));
  if (mediaToggles.length) {
    mediaToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('aria-controls');
        var panel = targetId ? document.getElementById(targetId) : null;
        if (!panel) return;
        var isExpanded = btn.getAttribute('aria-expanded') === 'true';
        var nextOpen = !isExpanded;
        if (nextOpen) {
          var lazyImgs = panel.querySelectorAll('img[data-src]');
          Array.prototype.forEach.call(lazyImgs, function (img) {
            img.src = img.getAttribute('data-src');
            img.removeAttribute('data-src');
          });
        }
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        panel.hidden = !nextOpen;
        var labelEl = btn.querySelector('[data-toggle-label]');
        var openLbl = btn.getAttribute('data-open-label');
        var closeLbl = btn.getAttribute('data-close-label');
        if (labelEl && openLbl && closeLbl) {
          labelEl.textContent = nextOpen ? closeLbl : openLbl;
        }
      });
    });
  }

  /* تسجيل عامل الخدمة (sw.js في جذر الموقع) ليعمل الموقع دون إنترنت.
     يُحسب مسار sw.js من موقع main.js نفسه (assets/js/ → ../../) فيعمل
     من صفحات الجذر ومن مجلد lessons/ ومن أي مسار فرعي للنشر. */
  registerServiceWorker();

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol === 'file:') return;
    if (!MAIN_SCRIPT_SRC) return;
    try {
      var swUrl = new URL('../../sw.js', MAIN_SCRIPT_SRC).href;
      var scope = new URL('../../', MAIN_SCRIPT_SRC).href;
      window.addEventListener('load', function () {
        navigator.serviceWorker.register(swUrl, { scope: scope }).catch(function () {
          /* تجاهل فشل التسجيل: الموقع يعمل عادياً بدونه */
        });
      });
    } catch (e) {
      /* متصفح قديم لا يدعم URL: تجاهل */
    }
  }
})();
