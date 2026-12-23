/* البحث وتأمين المصادر المشعة — تصفية قاموس المصطلحات المصوّر */
(function () {
  'use strict';

  var input = document.getElementById('glossary-search');
  var clearInline = document.getElementById('glossary-clear-inline');
  var resetBtn = document.getElementById('glossary-reset');
  var countEl = document.getElementById('glossary-count');
  var emptyBox = document.getElementById('glossary-empty');
  var emptyMsg = document.getElementById('glossary-empty-msg');
  var pairs = Array.prototype.slice.call(document.querySelectorAll('[data-gl-pair]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-gl-card]'));

  if (!input || !cards.length) return;

  function normalizeText(str) {
    return (str || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var indexedCards = cards.map(function (card) {
    var combined = (card.textContent || '') + ' ' + (card.getAttribute('data-keywords') || '');
    return {
      el: card,
      text: normalizeText(combined)
    };
  });

  function formatCount(visible, total) {
    if (visible === 0) return 'لا توجد مصطلحات مطابقة للبحث';
    if (visible === 1) return 'عرض مصطلح واحد من ' + total;
    if (visible === 2) return 'عرض مصطلحَين من ' + total;
    // المعدود يتبع العدد الأخير (total): 3–10 جمع، و11–99 مفرد منصوب
    var r = total % 100;
    var noun = r >= 3 && r <= 10 ? 'مصطلحات' : r >= 11 ? 'مصطلحًا' : 'مصطلح';
    return 'عرض ' + visible + ' من ' + total + ' ' + noun;
  }

  function applyFilter() {
    var raw = input.value || '';
    var q = normalizeText(raw);
    // بحث بالكلمات: يجب أن تظهر كل كلمة من الاستعلام في البطاقة (كما في بحث المراجع)
    var tokens = q ? q.split(' ') : [];
    var visibleCount = 0;

    indexedCards.forEach(function (item) {
      var match = !tokens.length || tokens.every(function (tok) { return item.text.indexOf(tok) !== -1; });
      item.el.hidden = !match;
      if (match) visibleCount += 1;
    });

    pairs.forEach(function (pair) {
      var anyVisible = pair.querySelector('[data-gl-card]:not([hidden])') !== null;
      pair.hidden = !anyVisible;
    });

    if (clearInline) {
      clearInline.hidden = raw.trim().length === 0;
    }

    if (countEl) {
      countEl.textContent = formatCount(visibleCount, indexedCards.length);
    }

    if (emptyBox) {
      emptyBox.hidden = visibleCount > 0;
      if (visibleCount === 0 && emptyMsg) {
        emptyMsg.textContent = 'لم نعثر على مصطلح يطابق «' + raw.trim() + '». جرّب كلمة أخرى أو امسح البحث لعرض جميع المصطلحات.';
      }
    }
  }

  function clearSearch() {
    input.value = '';
    applyFilter();
    input.focus();
  }

  input.addEventListener('input', applyFilter);
  if (clearInline) clearInline.addEventListener('click', clearSearch);
  if (resetBtn) resetBtn.addEventListener('click', clearSearch);

  var activeCleanup = null;
  var highlightToken = 0;

  function highlightTargetCard() {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    var myToken = ++highlightToken;
    cards.forEach(function (c) { c.classList.remove('is-target-highlight'); });

    var hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    var id;
    try { id = decodeURIComponent(hash.slice(1)); } catch (e) { return; }
    var target = document.getElementById(id);
    if (!target || !target.hasAttribute('data-gl-card') || target.hidden) return;

    var reduceMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduceMotion) {
      target.classList.add('is-target-highlight');
      return;
    }

    var heading = target.querySelector('h3') || target;
    var header = document.querySelector('.site-header');
    var topOffset = header ? Math.ceil(header.getBoundingClientRect().bottom) : 80;
    var triggered = false;
    var observer = null;
    var initialRafId = 0;
    var triggerRafId = 0;

    function isHeadingVisibleBelowHeader() {
      var hdr = document.querySelector('.site-header');
      var offset = hdr ? Math.ceil(hdr.getBoundingClientRect().bottom) : topOffset;
      var rect = heading.getBoundingClientRect();
      return rect.height > 0 && rect.top >= offset && rect.bottom <= window.innerHeight;
    }

    function cleanup() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (initialRafId) {
        window.cancelAnimationFrame(initialRafId);
        initialRafId = 0;
      }
      if (triggerRafId) {
        window.cancelAnimationFrame(triggerRafId);
        triggerRafId = 0;
      }
      window.removeEventListener('scroll', checkVisible);
      window.removeEventListener('load', checkVisible);
    }

    activeCleanup = cleanup;

    function triggerOnce() {
      if (triggered || myToken !== highlightToken) return;
      triggered = true;
      cleanup();
      if (activeCleanup === cleanup) activeCleanup = null;
      triggerRafId = window.requestAnimationFrame(function () {
        triggerRafId = 0;
        if (myToken !== highlightToken) return;
        void target.offsetWidth;
        target.classList.add('is-target-highlight');
      });
    }

    function checkVisible() {
      if (myToken !== highlightToken || triggered) return;
      if (isHeadingVisibleBelowHeader()) triggerOnce();
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        if (myToken !== highlightToken) return;
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting && isHeadingVisibleBelowHeader()) {
            triggerOnce();
            break;
          }
        }
      }, {
        root: null,
        rootMargin: '-' + topOffset + 'px 0px 0px 0px',
        threshold: 0.1
      });
      observer.observe(heading);
    } else {
      triggerOnce();
      return;
    }

    window.addEventListener('scroll', checkVisible, { passive: true });
    window.addEventListener('load', checkVisible, { once: true });
    initialRafId = window.requestAnimationFrame(function () {
      initialRafId = 0;
      checkVisible();
    });
  }

  highlightTargetCard();
  window.addEventListener('hashchange', highlightTargetCard);
})();
