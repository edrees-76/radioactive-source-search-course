/* الاختبار الختامي: «اختبر فهمك» — 10 أسئلة تُسحب من بنك الأسئلة (سؤالان من كل درس)،
   مستقل عن درجة المحاكاة وحفظ آخر درس. بنك الأسئلة في assets/js/quiz-bank.js */
(function () {
  'use strict';

  var stage = document.getElementById('fq-stage');
  var liveEl = document.getElementById('fq-live');
  if (!stage || !liveEl) return;

  var BANK = window.FQ_BANK;
  if (!BANK || !BANK.length) {
    stage.innerHTML = '';
    var missing = document.createElement('p');
    missing.className = 'noscript-note';
    missing.textContent = 'تعذّر تحميل أسئلة الاختبار. أعد تحميل الصفحة ثم حاول مرة أخرى.';
    stage.appendChild(missing);
    return;
  }

  var LETTERS = ['أ', 'ب', 'ج'];
  var LESSON_COUNT = 5;
  var PER_LESSON = 2;
  var PASS_MARK = 8;
  var CERT_KEY = 'rss_quiz_certificate';
  var CERT_NAME_MAX = 80;

  var state;
  var lastDrawKey = '';

  // خلط Fisher–Yates لنسخة من المصفوفة باستخدام Math.random
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  // ترتيب عرض الخيارات: مصفوفة من الفهارس الأصلية (الحروف أ/ب/ج تبقى ثابتة في مواضعها)
  function optionOrder(q) {
    return shuffle(q.options.map(function (_, i) { return i; }));
  }

  // سحب سؤالين عشوائيين من كل درس، مرتّبة حسب الدروس
  function drawItems() {
    var items;
    var key;
    var attempts = 0;
    do {
      items = [];
      for (var lesson = 1; lesson <= LESSON_COUNT; lesson++) {
        var pool = [];
        BANK.forEach(function (q, bi) {
          if (q.lesson === lesson) pool.push(bi);
        });
        shuffle(pool).slice(0, PER_LESSON).forEach(function (bi) {
          items.push({ bankIndex: bi, order: optionOrder(BANK[bi]) });
        });
      }
      key = items.map(function (it) { return BANK[it.bankIndex].id; }).join(',');
      attempts += 1;
    } while (key === lastDrawKey && attempts < 20);
    lastDrawKey = key;
    return items;
  }

  function itemAt(pos) {
    return state.items[state.activeIndices[pos]];
  }

  function reset() {
    var items = drawItems();
    state = {
      mode: 'full',
      items: items,
      activeIndices: items.map(function (_, i) { return i; }),
      index: 0,
      selected: null,
      submitted: false,
      validationError: false,
      results: [],
      originalScore: null,
      originalTotal: items.length,
      originalWrongIndices: [],
      originalPassed: false,
      passedAt: null,
      certFormOpen: false
    };
    renderQuestion('heading');
  }

  function startReview() {
    if (!state.originalWrongIndices || !state.originalWrongIndices.length) return;
    state.mode = 'review';
    state.activeIndices = state.originalWrongIndices.slice();
    // الأسئلة نفسها، مع إعادة خلط ترتيب الخيارات
    state.activeIndices.forEach(function (itemIdx) {
      var it = state.items[itemIdx];
      it.order = optionOrder(BANK[it.bankIndex]);
    });
    state.index = 0;
    state.selected = null;
    state.submitted = false;
    state.validationError = false;
    state.results = [];
    state.certFormOpen = false;
    renderQuestion('heading');
    announce('بدأت مراجعة الأسئلة التي تحتاج تثبيتًا. السؤال 1 من ' + state.activeIndices.length + '.');
  }

  function announce(text) {
    liveEl.textContent = text;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'class') node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  function buildChartFigure(q) {
    var fig = el('figure', { class: 'fq-chart-card' });

    var head = el('div', { class: 'fq-chart-head' }, [
      el('strong', { text: 'قراءة معدل العدّ عبر الزمن (cps)' }),
      el('span', { class: 'edu-badge', text: 'مثال تعليمي افتراضي' })
    ]);
    fig.appendChild(head);

    var yLabel = el('div', { class: 'fq-axis-html fq-y-html' });
    yLabel.innerHTML = 'المحور الرأسي: معدل العدّ (<bdi dir="ltr">cps</bdi>)';
    fig.appendChild(yLabel);

    var svgWrap = el('div', { class: 'fq-chart-svg-wrap' });
    svgWrap.innerHTML =
      '<svg class="fq-chart-svg" viewBox="0 0 560 198" role="img" aria-labelledby="fq-chart-title fq-chart-desc">' +
        '<title id="fq-chart-title">رسم زمني مبسط يوضح ارتفاع معدل العدّ — مثال تعليمي افتراضي</title>' +
        '<desc id="fq-chart-desc">يبدأ معدل العدّ مستقرًا عند نحو 15 عدة في الثانية من الثانية 0 إلى الثانية 20، ثم يرتفع تدريجيًا ليصل إلى نحو 85 عدة في الثانية عند الثانية 60.</desc>' +
        '<rect x="46" y="14" width="492" height="154" rx="8" fill="#FAF7F0" stroke="#ddd5c3" stroke-width="1"/>' +
        '<line x1="46" y1="138" x2="538" y2="138" stroke="#e4ddce" stroke-dasharray="4 4"/>' +
        '<line x1="46" y1="96" x2="538" y2="96" stroke="#e4ddce" stroke-dasharray="4 4"/>' +
        '<line x1="46" y1="54" x2="538" y2="54" stroke="#e4ddce" stroke-dasharray="4 4"/>' +
        '<line x1="46" y1="168" x2="538" y2="168" stroke="#0A2E3B" stroke-width="1.5"/>' +
        '<line x1="46" y1="14" x2="46" y2="168" stroke="#0A2E3B" stroke-width="1.5"/>' +
        '<text x="38" y="142" text-anchor="end" font-size="12" fill="#4a545a">20</text>' +
        '<text x="38" y="100" text-anchor="end" font-size="12" fill="#4a545a">50</text>' +
        '<text x="38" y="58" text-anchor="end" font-size="12" fill="#4a545a">80</text>' +
        '<text x="64" y="188" text-anchor="middle" font-size="12" fill="#4a545a">0</text>' +
        '<text x="218" y="188" text-anchor="middle" font-size="12" fill="#4a545a">20</text>' +
        '<text x="372" y="188" text-anchor="middle" font-size="12" fill="#4a545a">40</text>' +
        '<text x="524" y="188" text-anchor="middle" font-size="12" fill="#4a545a">60</text>' +
        '<path d="M 64 146 L 141 144 L 218 142 L 280 124 L 342 94 L 414 68 L 474 52 L 524 44 L 524 168 L 64 168 Z" fill="rgba(15, 94, 102, 0.14)"/>' +
        '<polyline fill="none" stroke="#0F5E66" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="64,146 141,144 218,142 280,124 342,94 414,68 474,52 524,44"/>' +
        '<circle cx="64" cy="146" r="4.5" fill="#0A2E3B"/>' +
        '<circle cx="218" cy="142" r="4.5" fill="#0A2E3B"/>' +
        '<circle cx="342" cy="94" r="4.5" fill="#0F5E66"/>' +
        '<circle cx="524" cy="44" r="5.5" fill="#B3261E" stroke="#ffffff" stroke-width="2"/>' +
        '<text x="518" y="32" text-anchor="end" font-size="12" font-weight="700" fill="#B3261E" direction="ltr" unicode-bidi="isolate">~85 cps</text>' +
        '<text x="72" y="132" text-anchor="start" font-size="12" font-weight="700" fill="#0A2E3B" direction="ltr" unicode-bidi="isolate">~15 cps</text>' +
      '</svg>';
    fig.appendChild(svgWrap);

    var xLabel = el('div', { class: 'fq-axis-html fq-x-html', text: 'المحور الأفقي: الزمن (بالثواني)' });
    fig.appendChild(xLabel);

    var cap = el('figcaption', {
      class: 'fq-chart-caption',
      text: q.chartCaption
    });
    fig.appendChild(cap);

    return fig;
  }

  function renderProgress() {
    var total = state.activeIndices.length;
    var bar = el('div', { class: 'sim-progress', 'aria-hidden': 'true' });
    for (var i = 0; i < total; i++) {
      var cls = i < state.index ? 'done' : (i === state.index ? 'current' : '');
      bar.appendChild(el('span', { class: cls }));
    }
    return bar;
  }

  function renderQuestion(focusMode, justSubmitted) {
    var item = itemAt(state.index);
    var q = BANK[item.bankIndex];
    var total = state.activeIndices.length;
    var isReview = state.mode === 'review';
    stage.innerHTML = '';

    var card = el('div', { class: 'fq-card' + (justSubmitted ? ' is-just-submitted' : '') });

    var counterText = isReview
      ? 'مراجعة الأخطاء · السؤال ' + (state.index + 1) + ' من ' + total
      : 'السؤال ' + (state.index + 1) + ' من ' + total;

    var head = el('div', { class: 'fq-head' }, [
      el('div', { class: 'fq-head-top' }, [
        el('span', { class: 'fq-counter', text: counterText }),
        el('span', { class: 'fq-lesson-pill', text: q.lessonLabel })
      ]),
      renderProgress()
    ]);
    card.appendChild(head);

    var body = el('div', { class: 'fq-body' });

    if (q.scenario) {
      body.appendChild(el('div', { class: 'sim-scene fq-scene', id: 'fq-scenario-text' }, [
        el('p', { text: 'الموقف: ' + q.scenario, style: 'margin:0' })
      ]));
    }

    if (q.hasChart) {
      body.appendChild(buildChartFigure(q));
    }

    var fieldset = el('fieldset', q.scenario
      ? { class: 'fq-fieldset', 'aria-describedby': 'fq-scenario-text' }
      : { class: 'fq-fieldset' });
    var legend = el('legend', { class: 'fq-question', text: q.question });
    fieldset.appendChild(legend);

    var optionsList = el('div', { class: 'fq-options' });
    // pos = موضع العرض (يحدد الحرف)، orig = الفهرس الأصلي في البنك (يحدد الصحة والتعليل)
    item.order.forEach(function (orig, pos) {
      var optText = q.options[orig];
      var inputId = q.id + '-opt-' + pos;
      var isSelected = state.selected === orig;
      var isCorrect = orig === q.correct;

      var labelCls = 'fq-option';
      if (isSelected) labelCls += ' is-selected';
      if (state.submitted) {
        if (isCorrect) labelCls += ' is-correct';
        else if (isSelected) labelCls += ' is-wrong';
      }

      var label = el('label', { class: labelCls, 'for': inputId });
      var radio = el('input', {
        type: 'radio',
        name: q.id,
        id: inputId,
        value: String(orig),
        class: 'fq-radio'
      });
      if (isSelected) radio.checked = true;
      if (state.submitted) radio.disabled = true;

      radio.addEventListener('change', function () {
        if (state.submitted) return;
        state.selected = orig;
        state.validationError = false;
        renderQuestion();
        var renewed = document.getElementById(inputId);
        if (renewed) renewed.focus();
      });

      label.appendChild(radio);
      label.appendChild(el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[pos] }));
      label.appendChild(el('span', { class: 'fq-opt-text', text: optText }));

      if (state.submitted) {
        if (isCorrect) {
          label.appendChild(el('span', { class: 'fq-tag is-ok', text: 'الإجابة الصحيحة' }));
        } else if (isSelected) {
          label.appendChild(el('span', { class: 'fq-tag is-no', text: 'اختيارك' }));
        }
      }

      optionsList.appendChild(label);
    });
    fieldset.appendChild(optionsList);
    body.appendChild(fieldset);

    if (state.validationError && !state.submitted) {
      body.appendChild(el('div', { class: 'sim-feedback no fq-feedback', role: 'status', tabindex: '-1' }, [
        el('div', { class: 'verdict', text: 'اختر إجابة أولًا.' }),
        el('p', { text: 'حدّد أحد الخيارات الثلاثة ثم اضغط «تحقق من إجابتي».' })
      ]));
    }

    if (state.submitted) {
      var ok = state.selected === q.correct;
      var fb = el('div', {
        class: 'sim-feedback fq-feedback ' + (ok ? 'ok' : 'no'),
        role: 'status',
        tabindex: '-1'
      });

      fb.appendChild(el('div', {
        class: 'verdict',
        text: ok ? 'إجابة صحيحة' : 'إجابة غير صحيحة'
      }));

      fb.appendChild(el('p', { class: 'fq-correct-line' }, [
        el('strong', { text: 'الإجابة الصحيحة: ' }),
        document.createTextNode(q.options[q.correct])
      ]));

      fb.appendChild(el('p', { text: q.explain }));

      if (!ok && q.wrongReasons && q.wrongReasons[state.selected]) {
        fb.appendChild(el('p', { class: 'fq-why-wrong' }, [
          el('strong', { text: 'لماذا لا يدعم نص السؤال اختيارك: ' }),
          document.createTextNode(q.wrongReasons[state.selected])
        ]));
      }

      fb.appendChild(el('p', { class: 'fq-review-row' }, [
        el('a', { class: 'fq-review-link', href: q.reviewHref, text: q.reviewLabel })
      ]));

      body.appendChild(fb);

      var isLast = state.index === state.activeIndices.length - 1;
      var nextBtn = el('button', {
        type: 'button',
        class: 'btn btn-primary',
        id: 'fq-next-btn',
        text: isLast ? (state.mode === 'review' ? 'عرض نتيجة المراجعة' : 'عرض النتيجة') : 'السؤال التالي'
      });
      nextBtn.addEventListener('click', function () {
        state.index += 1;
        state.selected = null;
        state.submitted = false;
        state.validationError = false;
        if (state.index < state.activeIndices.length) {
          renderQuestion('heading');
        } else {
          renderResult();
        }
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [nextBtn]));
    } else {
      var checkBtn = el('button', {
        type: 'button',
        class: 'btn btn-primary',
        id: 'fq-check-btn',
        text: 'تحقق من إجابتي'
      });
      checkBtn.addEventListener('click', function () {
        if (state.selected === null) {
          state.validationError = true;
          renderQuestion('feedback');
          announce('اختر إجابة أولًا قبل التحقق.');
          return;
        }
        state.submitted = true;
        state.validationError = false;
        var ok = state.selected === q.correct;
        state.results[state.index] = {
          itemIndex: state.activeIndices[state.index],
          chosen: state.selected,
          correct: ok
        };
        renderQuestion('feedback', true);
        announce((ok ? 'إجابة صحيحة. ' : 'إجابة غير صحيحة. ') + q.explain);
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [checkBtn]));
    }

    card.appendChild(body);
    stage.appendChild(card);

    if (focusMode === 'feedback') {
      var fbEl = stage.querySelector('.fq-feedback');
      if (fbEl) {
        var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        fbEl.focus({ preventScroll: true });
        fbEl.scrollIntoView({ block: 'nearest', behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    } else if (focusMode === 'heading') {
      var leg = stage.querySelector('.fq-question');
      if (leg) {
        leg.setAttribute('tabindex', '-1');
        leg.focus({ preventScroll: true });
      }
    }
  }

  // Arabic counted-noun phrase for "question(s)": 1 → سؤال واحد، 2 → سؤالين،
  // 3–10 → n أسئلة، 11+ → n سؤالًا.
  function formatQuestionCount(n) {
    if (n === 1) return 'سؤال واحد';
    if (n === 2) return 'سؤالين';
    if (n >= 3 && n <= 10) return n + ' أسئلة';
    return n + ' سؤالًا';
  }

  // "أجبت إجابة صحيحة عن X من Y" with correct agreement (no trailing period).
  function formatCorrectCount(correctCount, totalCount) {
    if (correctCount === 0) {
      return 'لم تُجب إجابة صحيحة عن أي سؤال من ' + totalCount;
    }
    return 'أجبت إجابة صحيحة عن ' + formatQuestionCount(correctCount) + ' من ' + totalCount;
  }

  function formatReviewSummary(correctCount, totalCount) {
    return formatCorrectCount(correctCount, totalCount) + ' في المراجعة.';
  }

  function passVerdictText(passed) {
    return passed
      ? 'اجتزت الاختبار'
      : 'لم تجتز بعد — تحتاج ' + PASS_MARK + ' من ' + state.originalTotal;
  }

  function renderPassVerdict(passed) {
    return el('p', { class: 'fq-pass-verdict ' + (passed ? 'is-pass' : 'is-fail') }, [
      el('strong', { text: passVerdictText(passed) }),
      document.createTextNode(passed
        ? ' (درجة النجاح ' + PASS_MARK + ' من ' + state.originalTotal + ').'
        : '.')
    ]);
  }

  function saveCertificate(name) {
    try {
      window.sessionStorage.setItem(CERT_KEY, JSON.stringify({
        name: name,
        score: state.originalScore,
        total: state.originalTotal,
        date: state.passedAt
      }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function buildCertificateBlock() {
    var wrap = el('div', { class: 'fq-cert' });
    wrap.appendChild(el('h2', { class: 'fq-cert-title', text: 'شهادة إتمام التدريب' }));
    wrap.appendChild(el('p', {
      class: 'fq-cert-intro',
      text: 'يمكنك طباعة شهادة إتمام تدريب إلكتروني ذاتي باسمك. لا تمثل الشهادة ترخيصًا أو تأهيلًا للعمل الميداني.'
    }));

    var toggle = el('button', {
      type: 'button',
      class: 'btn btn-outline',
      id: 'fq-cert-toggle',
      'aria-expanded': state.certFormOpen ? 'true' : 'false',
      'aria-controls': 'fq-cert-panel',
      text: 'اطبع شهادة إتمام'
    });
    wrap.appendChild(toggle);

    var panel = el('div', { class: 'fq-cert-panel', id: 'fq-cert-panel' });
    if (!state.certFormOpen) panel.hidden = true;

    var form = el('form', { class: 'fq-cert-form', novalidate: 'novalidate' });
    var field = el('div', { class: 'fq-cert-field' });
    field.appendChild(el('label', { 'for': 'fq-cert-name', text: 'اسم المتدرّب كما سيظهر في الشهادة' }));
    var input = el('input', {
      type: 'text',
      id: 'fq-cert-name',
      name: 'trainee-name',
      autocomplete: 'name',
      maxlength: String(CERT_NAME_MAX),
      'aria-describedby': 'fq-cert-hint',
      dir: 'auto'
    });
    field.appendChild(input);
    field.appendChild(el('p', {
      class: 'fq-cert-hint',
      id: 'fq-cert-hint',
      text: 'لا يُرسل الاسم إلى أي خادم؛ يُحفظ مؤقتًا في هذا المتصفح لعرض الشهادة فقط.'
    }));
    var errEl = el('p', { class: 'fq-cert-error', id: 'fq-cert-error', role: 'alert' });
    errEl.hidden = true;
    field.appendChild(errEl);
    form.appendChild(field);

    var submit = el('button', { type: 'submit', class: 'btn btn-primary', id: 'fq-cert-open', text: 'افتح الشهادة للطباعة' });
    form.appendChild(el('div', { class: 'fq-cert-actions' }, [submit]));
    panel.appendChild(form);
    wrap.appendChild(panel);

    function showError(msg) {
      errEl.textContent = msg;
      errEl.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', 'fq-cert-hint fq-cert-error');
      input.focus();
    }

    toggle.addEventListener('click', function () {
      state.certFormOpen = !state.certFormOpen;
      panel.hidden = !state.certFormOpen;
      toggle.setAttribute('aria-expanded', state.certFormOpen ? 'true' : 'false');
      if (state.certFormOpen) input.focus();
    });

    input.addEventListener('input', function () {
      if (!errEl.hidden) {
        errEl.hidden = true;
        input.removeAttribute('aria-invalid');
        input.setAttribute('aria-describedby', 'fq-cert-hint');
      }
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = input.value.replace(/\s+/g, ' ').trim().slice(0, CERT_NAME_MAX);
      if (!name) {
        showError('اكتب اسم المتدرّب أولًا.');
        return;
      }
      if (!saveCertificate(name)) {
        showError('تعذّر حفظ بيانات الشهادة في هذا المتصفح. تحقق من إعدادات التخزين ثم حاول مرة أخرى.');
        return;
      }
      var win = null;
      try {
        win = window.open('certificate.html', '_blank');
      } catch (e) {
        win = null;
      }
      if (win) {
        announce('فُتحت الشهادة في نافذة جديدة.');
      } else {
        window.location.href = 'certificate.html';
      }
    });

    return wrap;
  }

  function renderResult() {
    stage.innerHTML = '';

    var isReview = state.mode === 'review';
    var total = state.activeIndices.length;
    var score = state.results.filter(function (r) { return r && r.correct; }).length;
    var wrongCount = total - score;

    if (!isReview) {
      state.originalScore = score;
      state.originalTotal = total;
      state.originalPassed = score >= PASS_MARK;
      state.passedAt = state.originalPassed ? new Date().toISOString() : null;
      state.originalWrongIndices = [];
      state.results.forEach(function (r) {
        if (r && !r.correct) state.originalWrongIndices.push(r.itemIndex);
      });
    }

    var card = el('div', { class: 'fq-card' });
    var head = el('div', { class: 'fq-head' }, [
      el('div', { class: 'fq-head-top' }, [
        el('span', { class: 'fq-counter', text: isReview ? 'نتيجة المراجعة' : 'النتيجة النهائية' }),
        el('span', { class: 'fq-lesson-pill', text: isReview ? 'مراجعة الأسئلة الخاطئة' : 'اكتمل الاختبار' })
      ])
    ]);
    card.appendChild(head);

    var body = el('div', { class: 'fq-body' });

    if (isReview) {
      var reviewBox = el('div', { class: 'sim-result fq-result-box is-just-rendered', tabindex: '-1' }, [
        el('div', { class: 'fq-score-label', text: 'نتيجة المراجعة' }),
        el('div', { class: 'score', text: score + ' من ' + total }),
        el('p', { text: formatReviewSummary(score, total) })
      ]);
      body.appendChild(reviewBox);

      var origBanner = el('div', { class: 'fq-original-score-box' }, [
        el('span', { class: 'fq-original-badge', text: 'الدرجة الأصلية من ' + state.originalTotal }),
        el('strong', { class: 'fq-original-num', text: state.originalScore + ' من ' + state.originalTotal }),
        el('span', { class: 'fq-original-note', text: 'تبقى الدرجة الأصلية من آخر محاولة كاملة محفوظة كما هي ولا تتغير بالمراجعة. ' + passVerdictText(state.originalPassed) + '.' })
      ]);
      body.appendChild(origBanner);
    } else {
      var resultBox = el('div', { class: 'sim-result fq-result-box is-just-rendered', tabindex: '-1' }, [
        el('div', { class: 'score', text: score + ' من ' + total }),
        renderPassVerdict(state.originalPassed),
        el('p', {
          text: score === total
            ? 'أحسنت! أجبت عن جميع الأسئلة إجابة صحيحة.'
            : (wrongCount === 1
              ? formatCorrectCount(score, total) + '، ويمكنك مراجعة السؤال الذي أخطأت فيه أدناه أو إعادته مباشرة.'
              : formatCorrectCount(score, total) + '. يمكنك إعادة أسئلة المراجعة فقط أو مراجعة روابط الدروس أدناه.')
        })
      ]);
      body.appendChild(resultBox);
    }

    if (state.originalPassed) {
      body.appendChild(buildCertificateBlock());
    }

    body.appendChild(el('h2', {
      class: 'fq-summary-title',
      text: isReview ? 'ملخص أسئلة المراجعة وروابط الدروس' : 'ملخص الأسئلة وروابط المراجعة'
    }));

    var list = el('ul', { class: 'fq-summary-list' });
    state.activeIndices.forEach(function (itemIdx, pos) {
      var q = BANK[state.items[itemIdx].bankIndex];
      var res = state.results[pos];
      var ok = res && res.correct;
      var item = el('li', { class: 'fq-summary-item ' + (ok ? 'is-ok' : 'is-wrong') });

      var top = el('div', { class: 'fq-summary-top' }, [
        el('span', {
          class: 'fq-summary-badge ' + (ok ? 'is-ok' : 'is-wrong'),
          text: ok ? 'إجابة صحيحة' : 'تحتاج مراجعة'
        }),
        el('strong', { text: 'السؤال ' + (itemIdx + 1) + ': ' + q.lessonLabel })
      ]);
      item.appendChild(top);

      item.appendChild(el('p', { class: 'fq-summary-q', text: q.question }));
      item.appendChild(el('p', { class: 'fq-summary-ans' }, [
        el('strong', { text: 'الإجابة الصحيحة: ' }),
        document.createTextNode(q.options[q.correct])
      ]));

      item.appendChild(el('p', { class: 'fq-summary-review' }, [
        el('a', { class: 'fq-review-link' + (!ok ? ' is-highlight' : ''), href: q.reviewHref, text: q.reviewLabel })
      ]));

      list.appendChild(item);
    });
    body.appendChild(list);

    var actions = [];
    if (!isReview && wrongCount > 0) {
      var reviewOnlyBtn = el('button', {
        type: 'button',
        class: 'btn btn-primary',
        id: 'fq-review-only-btn',
        text: 'أعد أسئلة المراجعة فقط'
      });
      reviewOnlyBtn.addEventListener('click', function () {
        startReview();
      });
      actions.push(reviewOnlyBtn);
    }

    var retryBtn = el('button', {
      type: 'button',
      class: 'btn ' + (!isReview && wrongCount > 0 ? 'btn-outline' : 'btn-primary'),
      id: 'fq-retry-btn',
      text: 'أعد الاختبار'
    });
    retryBtn.addEventListener('click', function () {
      reset();
      announce('بدأ اختبار جديد بمجموعة أسئلة جديدة. السؤال 1 من ' + state.activeIndices.length + '.');
    });
    actions.push(retryBtn);

    var backLink = el('a', {
      class: 'btn btn-outline',
      href: 'lessons/05.html',
      text: 'العودة إلى الدرس الخامس'
    });
    actions.push(backLink);

    body.appendChild(el('div', { class: 'sim-actions fq-result-actions' }, actions));

    card.appendChild(body);
    stage.appendChild(card);

    var focusTarget = stage.querySelector('.fq-result-box');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    if (isReview) {
      announce(formatReviewSummary(score, total) + ' الدرجة الأصلية ' + state.originalScore + ' من ' + state.originalTotal + '.');
    } else {
      announce('انتهى الاختبار. نتيجتك ' + score + ' من ' + total + '. ' + passVerdictText(state.originalPassed) + '.');
    }
  }

  reset();
})();
