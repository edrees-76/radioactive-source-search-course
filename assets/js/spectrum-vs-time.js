/* نشاط مقارنة: «الطيف أم الرسم الزمني؟» — باستخدام رسمَي Inspector 1000 التعليميين المعتمدين */
(function () {
  'use strict';

  var stage = document.getElementById('svt-stage');
  var liveEl = document.getElementById('svt-live');
  if (!stage || !liveEl) return;

  var LETTERS = ['أ', 'ب', 'ج'];

  function getScrollBehavior() {
    return (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth';
  }

  var QUESTION = 'بمقارنة الرسمين أعلاه، أيّ عبارة تصف كل رسم وصفًا صحيحًا؟';

  var OPTIONS = [
    {
      id: 'correct',
      text: 'الرسم الأول يبيّن توزيع العدّات بحسب الطاقة، والرسم الثاني يبيّن تغيّر معدل العدّ مع الزمن.',
      explain:
        'إجابة صحيحة: بالرجوع إلى المحور الأفقي في كل رسم، يمثّل المحور الأفقي في الرسم الأول «الطاقة» لذا يعرض توزيع العدّات بحسب الطاقة (الطيف)، بينما يمثّل المحور الأفقي في الرسم الثاني «الزمن» لذا يعرض تغيّر معدل العدّ (cps) مع مرور الزمن.'
    },
    {
      id: 'swapped',
      text: 'الرسم الأول يبيّن تغيّر معدل العدّ مع الزمن، والرسم الثاني يبيّن توزيع العدّات بحسب الطاقة.',
      explain:
        'إجابة غير صحيحة: انظر إلى المحور الأفقي أسفل كل رسم؛ المحور الأفقي في الرسم الأول هو «الطاقة» (توزيع العدّات بحسب الطاقة)، بينما المحور الأفقي في الرسم الثاني هو «الزمن» (تغيّر معدل العدّ مع الزمن).'
    },
    {
      id: 'same-energy',
      text: 'كلا الرسمين يبيّن توزيع العدّات بحسب الطاقة، والاختلاف في لون المنحنى فقط.',
      explain:
        'إجابة غير صحيحة: الاختلاف جوهري في المحور الأفقي لكل رسم؛ فالرسم الأول محوره الأفقي «الطاقة» (طيف)، أما الرسم الثاني فمحوره الأفقي «الزمن» (رسم زمني لمعدل العدّ بوحدة cps).'
    }
  ];

  var state = {
    selected: null,
    submitted: false,
    error: false
  };

  function announce(msg) {
    liveEl.textContent = '';
    window.setTimeout(function () {
      liveEl.textContent = msg;
    }, 20);
  }

  function renderChartsHtml() {
    var spectrumCard =
      '<figure class="svt-chart-card">' +
        '<div class="sr-chart-head">' +
          '<strong class="sr-chart-title">الرسم الأول: عرض الطيف</strong>' +
          '<span class="edu-badge">طيف تعليمي افتراضي</span>' +
        '</div>' +
        '<div class="svt-plot-box">' +
          '<div class="insp-axis-html insp-y-html">المحور الرأسي: عدد العدّات</div>' +
          '<svg class="insp-svg" viewBox="0 0 340 126" role="img" aria-labelledby="svt-spec-title svt-spec-desc">' +
            '<title id="svt-spec-title">طيف تعليمي افتراضي لجهاز Inspector 1000</title>' +
            '<desc id="svt-spec-desc">رسم افتراضي محوره الأفقي الطاقة ومحوره الرأسي عدد العدّات، يظهر ثلاث قمم عند نطاقات طاقة محددة.</desc>' +
            '<line x1="16" y1="10" x2="16" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
            '<line x1="16" y1="114" x2="328" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
            '<path d="M18 112 L48 109 L68 105 L86 62 L100 106 L132 108 L160 36 L176 104 L212 107 L248 22 L266 105 L302 110 L326 112 Z" fill="rgba(95,169,173,0.45)" stroke="#5fa9ad" stroke-width="2"/>' +
            '<circle cx="86" cy="62" r="3.5" fill="#F4C21B"/>' +
            '<circle cx="160" cy="36" r="3.5" fill="#F4C21B"/>' +
            '<circle cx="248" cy="22" r="3.5" fill="#F4C21B"/>' +
          '</svg>' +
          '<div class="insp-axis-html insp-x-html">المحور الأفقي: الطاقة</div>' +
        '</div>' +
        '<figcaption class="sr-chart-desc">رسم افتراضي يظهر قممًا عند نطاقات طاقة مختلفة؛ تمثّل كل قمة نطاق طاقة سجّل فيه الكاشف عددًا أكبر من العدّات.</figcaption>' +
      '</figure>';

    var timeCard =
      '<figure class="svt-chart-card">' +
        '<div class="sr-chart-head">' +
          '<strong class="sr-chart-title">الرسم الثاني: الرسم الزمني</strong>' +
          '<span class="edu-badge">مثال تعليمي افتراضي</span>' +
        '</div>' +
        '<div class="svt-plot-box">' +
          '<div class="insp-axis-html insp-y-html">المحور الرأسي: معدل العدّ (<bdi dir="ltr">cps</bdi>)</div>' +
          '<svg class="insp-svg" viewBox="0 0 290 126" role="img" aria-labelledby="svt-time-title svt-time-desc">' +
            '<title id="svt-time-title">رسم زمني افتراضي لجهاز Inspector 1000</title>' +
            '<desc id="svt-time-desc">رسم افتراضي محوره الأفقي الزمن ومحوره الرأسي معدل العدّ بوحدة cps، يرتفع من اليسار الأقدم إلى اليمين الأحدث.</desc>' +
            '<line x1="16" y1="10" x2="16" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
            '<line x1="16" y1="114" x2="278" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
            '<path d="M18 104 L42 102 L64 105 L88 100 L110 103 L130 54 L154 38 L180 34 L208 40 L238 36 L274 42 L274 114 L18 114 Z" fill="rgba(34,197,94,0.42)" stroke="#22c55e" stroke-width="2"/>' +
          '</svg>' +
          '<div class="insp-axis-html insp-x-html">المحور الأفقي: الزمن</div>' +
          '<div class="svt-readout-note">' +
            '<span class="svt-cps-num"><bdi dir="ltr">42.71 cps</bdi></span>' +
            '<span class="svt-cps-src">مثال مستقل من دليل <bdi dir="ltr">Inspector 1000</bdi> — ص28</span>' +
          '</div>' +
        '</div>' +
        '<figcaption class="sr-chart-desc">رسم افتراضي يبيّن تغيّر معدل العدّ مع مرور الزمن (اليسار أقدم واليمين أحدث)، والقراءة الرقمية المرفقة مثال مستقل من الدليل.</figcaption>' +
      '</figure>';

    return '<div class="sr-charts svt-charts">' + spectrumCard + timeCard + '</div>';
  }

  function render(focusMode) {
    var optionsHtml = OPTIONS.map(function (opt, idx) {
      var inputId = 'svt-opt-' + idx;
      var isSelected = state.selected === idx;
      var isCorrect = opt.id === 'correct';
      var cls = 'fq-option';
      if (isSelected) cls += ' is-selected';
      if (state.submitted) {
        if (isCorrect) cls += ' is-correct';
        else if (isSelected) cls += ' is-wrong';
      }
      var tag = '';
      if (state.submitted) {
        if (isCorrect) tag = '<span class="fq-tag is-ok">الإجابة الصحيحة</span>';
        else if (isSelected) tag = '<span class="fq-tag is-no">اختيارك</span>';
      }
      return (
        '<label class="' + cls + '" for="' + inputId + '">' +
          '<input type="radio" class="fq-radio" id="' + inputId + '" name="svt-q" value="' + idx + '"' +
            (isSelected ? ' checked' : '') +
            (state.submitted ? ' disabled' : '') + '>' +
          '<span class="fq-letter" aria-hidden="true">' + LETTERS[idx] + '</span>' +
          '<span class="fq-opt-text">' + opt.text + '</span>' +
          tag +
        '</label>'
      );
    }).join('');

    var feedbackHtml = '';
    if (state.error && !state.submitted) {
      feedbackHtml =
        '<div class="sim-feedback no fq-feedback" role="status" tabindex="-1">' +
          '<div class="verdict">اختر إجابة أولًا.</div>' +
          '<p>حدّد أحد الخيارات الثلاثة ثم اضغط «تحقق من إجابتي».</p>' +
        '</div>';
    } else if (state.submitted) {
      var chosen = OPTIONS[state.selected];
      var ok = chosen.id === 'correct';
      feedbackHtml =
        '<div class="sim-feedback fq-feedback ' + (ok ? 'ok' : 'no') + '" role="status" tabindex="-1">' +
          '<div class="verdict">' + (ok ? 'إجابة صحيحة' : 'إجابة غير صحيحة') + '</div>' +
          '<p>' + chosen.explain + '</p>' +
        '</div>';
    }

    var actionHtml = !state.submitted
      ? '<div class="sim-actions"><button type="button" class="btn btn-primary" id="svt-check-btn">تحقق من إجابتي</button></div>'
      : '<div class="sim-actions">' +
          '<button type="button" class="btn btn-outline" id="svt-reset-btn">أعد النشاط</button>' +
          '<a class="btn btn-outline" href="#detector-reader">العودة إلى اقرأ شاشة الكاشف</a>' +
        '</div>';

    stage.innerHTML =
      '<div class="wyk-top">' +
        '<span class="wyk-progress">مقارنة قراءة المحاور</span>' +
        '<span class="edu-badge">نشاط تفاعلي · Inspector 1000</span>' +
      '</div>' +
      renderChartsHtml() +
      '<div class="sr-stage-box">' +
        '<fieldset class="fq-fieldset">' +
          '<legend class="fq-question">' + QUESTION + '</legend>' +
          '<div class="fq-options">' + optionsHtml + '</div>' +
        '</fieldset>' +
        feedbackHtml +
        actionHtml +
      '</div>';

    var radios = stage.querySelectorAll('input[name="svt-q"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener('change', function () {
        if (state.submitted) return;
        state.selected = parseInt(r.value, 10);
        state.error = false;
        var idToFocus = r.id;
        render();
        var renewed = document.getElementById(idToFocus);
        if (renewed) renewed.focus();
      });
    });

    var checkBtn = document.getElementById('svt-check-btn');
    if (checkBtn) {
      checkBtn.addEventListener('click', function () {
        if (state.selected === null) {
          state.error = true;
          render('feedback');
          announce('اختر إجابة أولًا قبل التحقق.');
          return;
        }
        state.submitted = true;
        state.error = false;
        render('feedback');
        announce(OPTIONS[state.selected].explain);
      });
    }

    var resetBtn = document.getElementById('svt-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.selected = null;
        state.submitted = false;
        state.error = false;
        render('heading');
        announce('تمت إعادة نشاط الطيف أم الرسم الزمني.');
      });
    }

    if (focusMode === 'feedback') {
      var fbEl = stage.querySelector('.fq-feedback');
      if (fbEl) {
        fbEl.focus({ preventScroll: true });
        fbEl.scrollIntoView({ block: 'nearest', behavior: getScrollBehavior() });
      }
    } else if (focusMode === 'heading') {
      var leg = stage.querySelector('.fq-question');
      if (leg) {
        leg.setAttribute('tabindex', '-1');
        leg.focus({ preventScroll: true });
      }
    }
  }

  render();
})();
