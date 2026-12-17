/* ==========================================================
   الدرس الأول: بطاقات مراحل وكميات تقييم الإشعاع
   ========================================================== */
(function () {
  'use strict';
  var root = document.getElementById('quantities-visual');
  if (!root) return;

  var live = document.getElementById('qty-live');
  var buttons = root.querySelectorAll('[data-qty-toggle]');

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panelId = btn.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      var card = btn.closest('.qty-card');
      if (!panel) return;

      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var next = !expanded;
      btn.setAttribute('aria-expanded', String(next));
      panel.hidden = !next;
      if (card) card.classList.toggle('is-open', next);

      var labelEl = btn.querySelector('[data-qty-btn-label]');
      if (labelEl) {
        labelEl.textContent = next ? 'إخفاء الشرح والمثال' : 'ماذا تقيس؟ والمثال التمهيدي';
      }

      if (live) {
        var title = card && card.querySelector('.qty-title') ? card.querySelector('.qty-title').textContent.trim() : '';
        live.textContent = next
          ? 'تم فتح الشرح والمثال لبطاقة: ' + title
          : 'تم إغلاق الشرح لبطاقة: ' + title;
      }
    });
  });
})();
