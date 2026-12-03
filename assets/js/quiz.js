/* الاختبار الختامي: «اختبر فهمك» — 5 أسئلة مستقلة عن درجة المحاكاة وحفظ آخر درس */
(function () {
  'use strict';

  var stage = document.getElementById('fq-stage');
  var liveEl = document.getElementById('fq-live');
  if (!stage || !liveEl) return;

  var LETTERS = ['أ', 'ب', 'ج'];

  var QUESTIONS = [
    {
      id: 'q1',
      lessonLabel: 'الدرس الأول — التعرّض والتلوّث',
      scenario: 'تعرّض شخص لإشعاع صادر عن مصدر مختوم سليم، دون انتقال مادة مشعة إليه.',
      question: 'كيف تصف الموقف؟',
      options: [
        'حدث تلوّث إشعاعي لأن الشخص تلقى إشعاعًا من المصدر.',
        'حدث تعرّض إشعاعي دون تلوّث إشعاعي.',
        'حدث تعرّض وتلوّث معًا بمجرد وجود مصدر مختوم في المكان.'
      ],
      correct: 1,
      explain: 'يمكن أن يصل الإشعاع إلى الشخص دون انتقال المادة المشعة إليه، فالمصدر المختوم السليم يبعث إشعاعًا دون أن ينشر مادة مشعة. أما التلوّث الإشعاعي فيعني وجود المادة المشعة في مكان غير مقصود، مثل على الجسم أو الملابس أو داخله.',
      wrongReasons: {
        0: 'نص السؤال يذكر أن المصدر مختوم سليم ولم تنتقل مادة مشعة إلى الشخص؛ وتلقي الإشعاع وحده يصف التعرّض الإشعاعي لا التلوّث.',
        2: 'وجود مصدر مختوم سليم قد يسبّب تعرّضًا إذا وصل إشعاعه إلى الشخص، لكنه لا يسبّب تلوّثًا ما لم تخرج مادة مشعة وتنتقل إلى مكان غير مقصود.'
      },
      reviewHref: 'lessons/01.html#exposure-vs-contamination',
      reviewLabel: 'مراجعة قسم «التعرّض الإشعاعي والتلوّث الإشعاعي» في الدرس الأول'
    },
    {
      id: 'q2',
      lessonLabel: 'الدرس الثاني — قراءة شاشة الكاشف',
      scenario: null,
      hasChart: true,
      chartCaption: 'وصف الرسم: يوضح الرسم الزمني ارتفاعًا تدريجيًا في معدل العدّ الذي يسجله الكاشف من نحو 15 عدّة في الثانية (cps) إلى نحو 85 عدّة في الثانية خلال دقيقة واحدة — مثال تعليمي افتراضي.',
      question: 'ما الذي يمكنك قوله اعتمادًا على الرسم وحده؟',
      options: [
        'ارتفع معدل العدّ الذي سجّله الكاشف.',
        'الكاشف اقترب من مصدر مشع معيّن في المكان.',
        'المادة المشعة هي مصدر صناعي خطير.'
      ],
      correct: 0,
      explain: 'الرسم يبيّن تغيّر القراءة التي سجّلها الكاشف فقط، أما سبب الارتفاع وهوية المادة فيحتاجان إلى تحقق.',
      wrongReasons: {
        1: 'الرسم يبيّن تغيّر معدل العدّ عبر الزمن فقط، ولا يثبت سبب هذا الارتفاع (مثل الاقتراب من مصدر أو تغيّر الظروف)، فذلك استنتاج يحتاج إلى تحقق.',
        2: 'ارتفاع معدل العدّ وحده لا يحدّد هوية النظير أو نوع المادة أو مستوى خطورتها؛ فالتعرّف على النظير يتطلب تحليلًا طيفيًا وتحققًا مختصًا.'
      },
      reviewHref: 'lessons/02.html#what-you-know',
      reviewLabel: 'مراجعة تمرين «ماذا تعرف فعلًا؟» في الدرس الثاني'
    },
    {
      id: 'q3',
      lessonLabel: 'الدرس الثالث — الاستعداد والتخطيط',
      scenario: null,
      question: 'لماذا يُحدَّد دور كل مشارك وآلية التواصل في خطة مكتوبة قبل بدء البحث الميداني؟',
      options: [
        'ليتمكّن أي عضو من تبديل دوره وتنفيذ مهام الآخرين دون تنسيق مسبق.',
        'للاستغناء عن إذن الدخول والتنسيق مع ممثل المنشأة في الموقع.',
        'لضمان وضوح المسؤوليات، ومعرفة كل عضو كيفية التواصل ومتى يتوقف العمل.'
      ],
      correct: 2,
      explain: 'بحسب الدرس الثالث، لا يبدأ البحث بجهاز قياس في الميدان، بل بقرار من الجهة الرقابية وخطة مكتوبة تحدد من سيشارك، وما دوره، وكيف سيتواصل الجميع، ومتى يتوقف العمل، مما يضمن وضوح الدور والتنسيق المسبق قبل التنفيذ.',
      wrongReasons: {
        0: 'نص الدرس يؤكد أن لكل عضو دورًا واضحًا ومحددًا في الخطة المكتوبة، وليس تبديل الأدوار أو العمل دون تنسيق مسبق.',
        1: 'الخطة المكتوبة لا تُغني عن التنسيق مع المنشأة؛ إذ ينص الدرس على الحصول على إذن دخول كتابي والاستعانة بممثل المنشأة وخرائط الموقع قبل المهمة.'
      },
      reviewHref: 'lessons/03.html#why',
      reviewLabel: 'مراجعة قسم «لماذا نخطط أولًا؟» في الدرس الثالث'
    },
    {
      id: 'q4',
      lessonLabel: 'الدرس الرابع — دور الفريق المختص',
      scenario: null,
      question: 'بعد بلاغ عن جسم مشتبه فيه، من يتولى تقييم الخطر واتخاذ القرار بشأن تأمين الموقع؟',
      options: [
        'الشاهد الذي اكتشف الجسم بالتعاون مع زملائه في الموقع.',
        'الفريق المختص وفق إجراءات الجهة المسؤولة.',
        'مالك المنشأة وحده دون التنسيق مع الجهة الرقابية.'
      ],
      correct: 1,
      explain: 'ينقل الشاهد ما لاحظه من مكان آمن، ويتولى الفريق الميداني المختص تقييم المخاطر وتأمين المصدر بالتنسيق مع الجهة الرقابية ووفق إجراءاتها.',
      wrongReasons: {
        0: 'دور الشاهد أو الجمهور يقتصر على عدم الاقتراب وعدم اللمس وإبعاد الآخرين والإبلاغ من مكان آمن، وليس تقييم الخطر أو تأمين الموقع.',
        2: 'تقييم المخاطر وتأمين المصدر مسؤولية الفريق الميداني المختص بالتنسيق مع الجهة الرقابية ووفق إجراءاتها، وليس قرارًا منفردًا لمالك المنشأة.'
      },
      reviewHref: 'lessons/04.html#who',
      reviewLabel: 'مراجعة قسم «لمن هذه المهام؟» في الدرس الرابع'
    },
    {
      id: 'q5',
      lessonLabel: 'الدرس الخامس — «كوّن بلاغك»',
      scenario: 'أخبر زميل الشاهد بأن الشحنة وصلت صباحًا، والشاهد لم ير وصولها.',
      question: 'أي صياغة تنقل المعلومة بدقة؟',
      options: [
        '«أخبرني زميل أن الشحنة وصلت صباح اليوم».',
        '«وصلت الشحنة صباح اليوم، وقد شاهدت ذلك بنفسي».',
        '«أنا متأكد أن الشحنة وصلت صباح اليوم دون الحاجة لذكر المصدر».'
      ],
      correct: 0,
      explain: 'بهذه الصياغة يعرف متلقي البلاغ مصدر المعلومة ويميّزها عمّا شاهده المبلّغ بنفسه، وهو ما يطبّقه تمرين «كوّن بلاغك» بنسب المعلومة المنقولة إلى قائلها.',
      wrongReasons: {
        1: 'نص السؤال يذكر بوضوح أن الشاهد لم يرَ وصول الشحنة، لذا فإن الإفادة بأنه شاهد وصولها بنفسه غير دقيقة.',
        2: 'الجزم بمعلومة منقولة دون نسبتها إلى قائلها يخلط بين ما لاحظه الشاهد بنفسه وما سمعه من غيره.'
      },
      reviewHref: 'lessons/05.html#simulation',
      reviewLabel: 'مراجعة «المحاكاة: بلاغ من ساحة خردة» في الدرس الخامس'
    }
  ];

  var state;

  function reset() {
    state = {
      mode: 'full',
      activeIndices: QUESTIONS.map(function (_, i) { return i; }),
      index: 0,
      selected: null,
      submitted: false,
      validationError: false,
      results: [],
      originalScore: null,
      originalWrongIndices: []
    };
    renderQuestion('heading');
  }

  function startReview() {
    if (!state.originalWrongIndices || !state.originalWrongIndices.length) return;
    state.mode = 'review';
    state.activeIndices = state.originalWrongIndices.slice();
    state.index = 0;
    state.selected = null;
    state.submitted = false;
    state.validationError = false;
    state.results = [];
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

  function buildChartFigure() {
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
      text: QUESTIONS[1].chartCaption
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
    var qIdx = state.activeIndices[state.index];
    var q = QUESTIONS[qIdx];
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
      body.appendChild(el('div', { class: 'sim-scene fq-scene' }, [
        el('p', { text: 'الموقف: ' + q.scenario, style: 'margin:0' })
      ]));
    }

    if (q.hasChart) {
      body.appendChild(buildChartFigure());
    }

    var fieldset = el('fieldset', { class: 'fq-fieldset' });
    var legend = el('legend', { class: 'fq-question', text: q.question });
    fieldset.appendChild(legend);

    var optionsList = el('div', { class: 'fq-options' });
    q.options.forEach(function (optText, idx) {
      var inputId = q.id + '-opt-' + idx;
      var isSelected = state.selected === idx;
      var isCorrect = idx === q.correct;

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
        value: String(idx),
        class: 'fq-radio'
      });
      if (isSelected) radio.checked = true;
      if (state.submitted) radio.disabled = true;

      radio.addEventListener('change', function () {
        if (state.submitted) return;
        state.selected = idx;
        state.validationError = false;
        renderQuestion();
        var renewed = document.getElementById(inputId);
        if (renewed) renewed.focus();
      });

      label.appendChild(radio);
      label.appendChild(el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[idx] }));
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
          questionIndex: qIdx,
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

  function renderResult() {
    stage.innerHTML = '';

    var isReview = state.mode === 'review';
    var total = state.activeIndices.length;
    var score = state.results.filter(function (r) { return r && r.correct; }).length;
    var wrongCount = total - score;

    if (!isReview) {
      state.originalScore = score;
      state.originalWrongIndices = [];
      state.results.forEach(function (r) {
        if (r && !r.correct) state.originalWrongIndices.push(r.questionIndex);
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
        el('span', { class: 'fq-original-badge', text: 'الدرجة الأصلية من ' + QUESTIONS.length }),
        el('strong', { class: 'fq-original-num', text: state.originalScore + ' من ' + QUESTIONS.length }),
        el('span', { class: 'fq-original-note', text: 'تبقى الدرجة الأصلية من آخر محاولة كاملة محفوظة كما هي ولا تتغير بالمراجعة.' })
      ]);
      body.appendChild(origBanner);
    } else {
      var resultBox = el('div', { class: 'sim-result fq-result-box is-just-rendered', tabindex: '-1' }, [
        el('div', { class: 'score', text: score + ' من ' + QUESTIONS.length }),
        el('p', {
          text: score === QUESTIONS.length
            ? 'أحسنت! أجبت عن جميع الأسئلة إجابة صحيحة.'
            : (wrongCount === 1
              ? formatCorrectCount(score, QUESTIONS.length) + '، ويمكنك مراجعة السؤال الذي أخطأت فيه أدناه أو إعادته مباشرة.'
              : formatCorrectCount(score, QUESTIONS.length) + '. يمكنك إعادة أسئلة المراجعة فقط أو مراجعة روابط الدروس أدناه.')
        })
      ]);
      body.appendChild(resultBox);
    }

    body.appendChild(el('h2', {
      class: 'fq-summary-title',
      text: isReview ? 'ملخص أسئلة المراجعة وروابط الدروس' : 'ملخص الأسئلة وروابط المراجعة'
    }));

    var list = el('ul', { class: 'fq-summary-list' });
    state.activeIndices.forEach(function (qIdx, pos) {
      var q = QUESTIONS[qIdx];
      var res = state.results[pos];
      var ok = res && res.correct;
      var item = el('li', { class: 'fq-summary-item ' + (ok ? 'is-ok' : 'is-wrong') });

      var top = el('div', { class: 'fq-summary-top' }, [
        el('span', {
          class: 'fq-summary-badge ' + (ok ? 'is-ok' : 'is-wrong'),
          text: ok ? 'إجابة صحيحة' : 'تحتاج مراجعة'
        }),
        el('strong', { text: 'السؤال ' + (qIdx + 1) + ': ' + q.lessonLabel })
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
      announce('تمت إعادة الاختبار إلى السؤال الأول.');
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
      announce(formatReviewSummary(score, total) + ' الدرجة الأصلية ' + state.originalScore + ' من ' + QUESTIONS.length + '.');
    } else {
      announce('انتهى الاختبار. نتيجتك ' + score + ' من ' + QUESTIONS.length + '.');
    }
  }

  reset();
})();
