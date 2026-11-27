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
    return 'عرض ' + visible + ' من ' + total + ' مصطلحات';
  }

  function applyFilter() {
    var raw = input.value || '';
    var q = normalizeText(raw);
    var visibleCount = 0;

    indexedCards.forEach(function (item) {
      var match = !q || item.text.indexOf(q) !== -1;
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
        emptyMsg.textContent = 'لم نعثر على مصطلح يطابق «' + raw.trim() + '». جرّب كلمة أخرى أو امسح البحث لعرض المصطلحات الستة.';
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
})();
