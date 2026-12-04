/* المحاكاة: «بلاغ من ساحة خردة» — من منظور شاهد */
(function () {
  'use strict';

  var root = document.getElementById('sim');
  if (!root) return;
  // منطقة حية مخصصة لرسائل قصيرة (تغيّر الخطوة والحكم)، بدل جعل المحاكاة كلها منطقة حية
  var liveEl = document.getElementById('sim-live');

  var LETTERS = ['أ', 'ب', 'ج'];

  var STEPS = [
    {
      title: 'ماذا ترى؟',
      scene: 'أثناء عملك تلاحظ، من مكانك، جسمًا معدنيًا صغيرًا بين قطع الخردة عليه ملصق تحذيري يحمل رمز الإشعاع ثلاثي الشفرات.',
      question: 'ماذا تفعل؟',
      options: [
        'أقترب لأقرأ الملصق جيدًا.',
        'أتوقف في مكاني، ثم أبتعد عنه، وأنبّه من حولي.',
        'أتجاهله وأكمل عملي.'
      ],
      correct: 1,
      explain: 'رمز الإشعاع على ملصق تحذيري سبب كافٍ للاشتباه، ولا داعي لقراءة التفاصيل عن قرب. الابتعاد يقلّل ما قد تتعرض له، والاقتراب يزيده دون فائدة. وتجاهله يترك غيرك معرّضًا للخطر.'
    },
    {
      title: 'اقتراح زميل',
      scene: 'يقترح زميلك وضع الجسم في صندوق سيارته وتسليمه بنفسه.',
      question: 'بماذا تردّ؟',
      options: [
        'أساعده لننتهي بسرعة.',
        'نلفّه بقطعة قماش أولًا ثم ننقله.',
        'أطلب منه ترك الجسم في مكانه وعدم لمسه.'
      ],
      correct: 2,
      explain: 'تحريك الجسم قد ينقل الخطر إلى أماكن وأشخاص آخرين. القماش لا يوفّر حماية. ويصعب على الجهة المختصة التعامل مع الجسم إذا تغيّر مكانه.'
    },
    {
      title: 'فضول الآخرين',
      scene: 'يقترب بعض العمال ليروا ما يحدث.',
      question: 'ماذا تفعل؟',
      options: [
        'أطلب منهم الابتعاد وعدم الاقتراب حتى تصل الجهة المختصة.',
        'أسمح لهم بالنظر سريعًا.',
        'لا أتدخل.'
      ],
      correct: 0,
      explain: 'كل شخص يقترب يعرّض نفسه دون داعٍ. إبعاد الناس من أهم ما يستطيع الشاهد فعله، ولا يحتاج إلى أي معدات.'
    },
    {
      title: 'الإبلاغ',
      scene: 'ابتعد الجميع عن الجسم، وحان وقت الإبلاغ.',
      question: 'كيف تُبلغ؟',
      options: [
        'أنتظر حتى نهاية الوردية ثم أخبر المشرف.',
        'أبلّغ الجهة المختصة فورًا من مكان آمن بعيد عن الجسم.',
        'أقف بجانب الجسم وأنا أتصل حتى أصفه بدقة.'
      ],
      correct: 1,
      explain: 'الإبلاغ المبكر يختصر الوقت الذي يبقى فيه الخطر قائمًا. اتصل من مكان آمن، وقل ماذا رأيت، وأين، ومتى، ومن اقترب منه أو لمسه.'
    },
    {
      title: 'معلومة جديدة بعد البلاغ',
      scene: 'بعد أن أبلغت، يخبرك زميلك أنه لمس الجسم قبل أن تنتبهوا للملصق.',
      question: 'ماذا تفعل؟',
      options: [
        'أحدّث البلاغ فورًا وأخبر الجهة المختصة أن زميلي لمس الجسم.',
        'لا أذكر الأمر حتى لا يقلق.',
        'أنصحه بالذهاب إلى بيته وغسل يديه.'
      ],
      correct: 0,
      explain: 'قد يكون على يديه أو ملابسه تلوث، وهذا احتمال تتحقق منه الجهة المختصة. إخبارها فورًا يساعدها على فحصه وطمأنته. أما ذهابه إلى البيت فقد ينقل أي تلوث محتمل إلى أماكن وأشخاص آخرين.'
    }
  ];

  var REPORT_CARDS = [
    {
      id: 'place_time',
      kind: 'confirmed',
      title: 'مكان المشاهدة ووقتها',
      text: 'أثناء عملي الآن في ساحة الخردة، بين قطع الخردة في الموقع.',
      reportLine: 'أثناء عملي الآن في ساحة الخردة، لاحظتُ جسمًا مشبوهًا بين قطع الخردة.',
      why: 'معلومة مؤكدة شاهدتها بنفسك؛ تحديد المكان والوقت يساعد الجهة المختصة على الوصول سريعًا.'
    },
    {
      id: 'description',
      kind: 'confirmed',
      title: 'وصف الجسم من مكانك',
      text: 'جسم معدني صغير عليه ملصق تحذيري يحمل رمز الإشعاع ثلاثي الشفرات.',
      reportLine: 'الجسم معدني صغير، وعليه ملصق تحذيري يحمل رمز الإشعاع ثلاثي الشفرات.',
      why: 'وصف دقيق لما رأيته من مكانك دون اقتراب، وهو كافٍ للجهة المختصة.'
    },
    {
      id: 'safety_state',
      kind: 'confirmed',
      title: 'موقفك وتنبيه من حولك',
      text: 'ابتعدتُ عن الجسم وأبلغ الآن من مكان آمن، ونبّهتُ من حولي للابتعاد.',
      reportLine: 'أنا أبتعد حاليًا عن الجسم وأتصل من مكان آمن، وقد نبّهتُ من حولي للابتعاد.',
      why: 'حقيقة مؤكدة تصف ما فعلته وموقعك الحالي أثناء الاتصال، دون الجزم بعزل الموقع بالكامل.'
    },
    {
      id: 'colleague_claim',
      kind: 'hearsay',
      title: 'معلومة نقلها زميل',
      text: 'قال زميل إن هذه الشحنة وصلت إلى الساحة صباح اليوم.',
      reportLine: 'أخبرني زميل أن هذه الشحنة وصلت إلى الساحة صباح اليوم.',
      why: 'معلومة سمعتها ولم تشاهدها بنفسك؛ تُقبل في البلاغ بشرط نسبتها إلى قائلها، مثل: «أخبرني زميل أن هذه الشحنة وصلت إلى الساحة صباح اليوم».'
    },
    {
      id: 'no_touch',
      kind: 'guess',
      title: 'جزم بما لم يثبت',
      text: 'لم يلمس أحد الجسم.',
      reportLine: null,
      why: 'إذا لم تعرف هل لمس أحد الجسم، فقل: لا أعلم إن كان أحد قد لمسه.'
    },
    {
      id: 'material_type',
      kind: 'guess',
      title: 'تخمين نوع المادة',
      text: 'أنا متأكد من نوع المادة المشعة.',
      reportLine: null,
      why: 'تُستبعد لأنها تخمين خارج دور الشاهد؛ رؤية الرمز التحذيري لا تكفي لمعرفة نوع المادة أو خطورتها.'
    }
  ];

  var RULES = [
    'تعرّف على العلامات',
    'ابتعد',
    'لا تلمس ولا تحرّك',
    'أبلغ الجهة المختصة من مكان آمن'
  ];
  // ترتيب أولي مخلوط ثابت (ليس الترتيب الصحيح)
  var START_ORDER = [2, 0, 3, 1];

  // تسلسل الشاشات: 0..3 (خطوات 1-4)، 'report' (كوّن بلاغك)، 4 (الخطوة 5)، 'order' (الخلاصة)، 'result' (النتيجة)
  var FLOW = [0, 1, 2, 3, 'report', 4, 'order', 'result'];
  var TOTAL = FLOW.length - 1; // 7 خطوات قبل النتيجة النهائية
  var FOLLOWUP_DATA = {
    knownAtReport: 'أطلقت بوابة الرصد عند مدخل ساحة الخردة إنذارًا عند وصول مركبة تحمل خردة. وأظهرت المعاينة الأولية جسمًا يحمل علامة تحذير إشعاعي من دون بطاقة تعريف ظاهرة. أبلغت إدارة الساحة الجهة المختصة (دراسة الحالة، ص 2–5).',
    revealedLater: 'بعد الاسترداد، تحقّق المختصون من الرقم التسلسلي للمصدر واسم المصنّع، وربطوا الجهاز بمنشأة طبية كانت تستخدمه للعلاج الإشعاعي (دراسة الحالة، ص 16–18). وفي البحث الإداري، تُعدّ المقابلات إحدى طرق جمع المعلومات عند الحاجة (البحث الإداري، ص 25).',
    question: 'متى أصبح منشأ الجهاز معلومًا، وما الدليل الذي أتاح التحقق منه؟',
    options: [
      'أ. وقت البلاغ مباشرة، من خلال علامة التحذير الإشعاعي الظاهرة على الجسم.',
      'ب. بعد الاسترداد، عندما تحقّق المختصون من الرقم التسلسلي للمصدر واسم المصنّع وربطوا الجهاز بمنشأة طبية.',
      'ج. فور إطلاق بوابة الرصد للإنذار عند مدخل ساحة الخردة.'
    ],
    correct: 1,
    explainOk: 'وقت البلاغ لم يكن معلومًا سوى إنذار البوابة ووجود علامة تحذير إشعاعي من دون بطاقة تعريف ظاهرة (دراسة الحالة، ص 2–5). ولم يصبح منشأ الجهاز معلومًا إلا بعد الاسترداد، عندما تحقّق المختصون من الرقم التسلسلي للمصدر واسم المصنّع وربطوا الجهاز بالمنشأة الطبية (دراسة الحالة، ص 18).',
    explainWrong: 'عند البلاغ وإطلاق إنذار البوابة، لم يكن على الجسم سوى علامة تحذير إشعاعي من دون بطاقة تعريف ظاهرة، فلم يكن منشؤه معلومًا بعد (دراسة الحالة، ص 2–5). أصبح منشأ الجهاز معلومًا بعد الاسترداد، عندما تحقّق المختصون من الرقم التسلسلي للمصدر واسم المصنّع وربطوا الجهاز بالمنشأة الطبية (دراسة الحالة، ص 18).'
  };
  var state;
  var prevFlowIdx = -1;

  function reset() {
    state = {
      flowIdx: 0,
      answers: [],
      reportSelected: [],
      reportSubmitted: false,
      reportError: false,
      order: START_ORDER.slice(),
      orderChecked: false,
      orderOk: false,
      followupOpen: false,
      followupAnswer: null
    };
    render();
  }

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function progress(animateCurrent) {
    var p = el('div', { class: 'sim-progress', 'aria-hidden': 'true' });
    for (var i = 0; i < TOTAL; i++) {
      var cls = i < state.flowIdx ? 'done' : (i === state.flowIdx ? 'current' : '');
      if (animateCurrent && i === state.flowIdx) cls += ' is-just-entered';
      p.appendChild(el('span', { class: cls }));
    }
    return p;
  }

  function header(animateCurrent) {
    return el('div', { class: 'sim-head' }, [
      el('div', { class: 'role', text: 'دورك: عامل في ساحة خردة، ولست من الجهة المختصة' }),
      progress(animateCurrent)
    ]);
  }

  function getScrollBehavior() {
    return (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth';
  }

  function focusHeading(body) {
    var h = body.querySelector('h3');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    root.scrollIntoView({ block: 'start', behavior: getScrollBehavior() });
  }

  function renderStep(body, stepIdx) {
    var s = STEPS[stepIdx];
    var answered = state.answers[stepIdx];

    body.appendChild(el('p', { class: 'sim-step-label', text: 'الخطوة ' + (state.flowIdx + 1) + ' من ' + TOTAL }));
    body.appendChild(el('h3', { text: s.title }));
    body.appendChild(el('div', { class: 'sim-scene' }, [el('p', { text: s.scene, style: 'margin:0' })]));
    body.appendChild(el('p', { text: s.question, style: 'font-weight:700;margin-bottom:.6rem' }));

    var list = el('ul', { class: 'sim-options' });
    s.options.forEach(function (txt, i) {
      var btn = el('button', { type: 'button', class: 'sim-option' }, [
        el('span', { class: 'letter', text: LETTERS[i] }),
        el('span', { class: 'txt', text: txt })
      ]);
      if (answered !== undefined) {
        btn.disabled = true;
        if (i === s.correct) {
          btn.classList.add('is-correct');
          btn.appendChild(el('span', { class: 'tag', text: 'التصرف الصحيح' }));
        } else if (i === answered) {
          btn.classList.add('is-wrong');
          btn.appendChild(el('span', { class: 'tag', text: 'اختيارك' }));
        }
      } else {
        btn.addEventListener('click', function () {
          state.answers[stepIdx] = i;
          render('feedback');
        });
      }
      list.appendChild(el('li', null, [btn]));
    });
    body.appendChild(list);

    if (answered !== undefined) {
      var ok = answered === s.correct;
      var fb = el('div', { class: 'sim-feedback ' + (ok ? 'ok' : 'no'), role: 'status', tabindex: '-1' }, [
        el('div', { class: 'verdict', text: ok ? 'تصرف صحيح.' : 'ليس هذا التصرف الأفضل.' }),
        el('p', { text: s.explain })
      ]);
      body.appendChild(fb);
      var next = el('button', {
        type: 'button',
        class: 'btn btn-primary',
        text: stepIdx === 3 ? 'كوّن بلاغك' : (FLOW[state.flowIdx + 1] === 'order' ? 'إلى الخلاصة' : 'الخطوة التالية')
      });
      next.addEventListener('click', function () { state.flowIdx++; render('heading'); });
      body.appendChild(el('div', { class: 'sim-actions' }, [next]));
    }
  }

  function isSelected(id) {
    return state.reportSelected.indexOf(id) !== -1;
  }

  function toggleCard(id) {
    var idx = state.reportSelected.indexOf(id);
    if (idx === -1) state.reportSelected.push(id);
    else state.reportSelected.splice(idx, 1);
    state.reportError = false;
  }

  function buildDraftText() {
    var parts = [];
    REPORT_CARDS.forEach(function (c) {
      if (isSelected(c.id) && c.reportLine) parts.push(c.reportLine);
    });
    if (!parts.length) return '';
    return parts.join(' ');
  }

  function missingCoreNote() {
    var hasPlace = isSelected('place_time');
    var hasDesc = isSelected('description');
    if (hasPlace && hasDesc) return '';
    if (!hasPlace && !hasDesc) {
      return 'ملاحظة: ينقص هذا البلاغ تحديد مكان المشاهدة ووقتها ووصف الجسم؛ يُنصح بتعديل اختياراتك لإضافتهما.';
    }
    if (!hasPlace) {
      return 'ملاحظة: ينقص هذا البلاغ تحديد مكان المشاهدة ووقتها؛ يُنصح بتعديل اختياراتك لإضافته.';
    }
    return 'ملاحظة: ينقص هذا البلاغ وصف الجسم؛ يُنصح بتعديل اختياراتك لإضافته.';
  }

  function renderReport(body) {
    body.appendChild(el('p', { class: 'sim-step-label', text: 'الخطوة ' + (state.flowIdx + 1) + ' من ' + TOTAL + ' · تمرين تفاعلي' }));
    body.appendChild(el('h3', { text: 'كوّن بلاغك' }));
    body.appendChild(el('p', {
      class: 'report-lead',
      text: 'أنت تتصل بالجهة المختصة بصفتك شاهدًا. اختر البطاقات التي تصلح لتضمينها في بلاغك، وميّز بين ما شاهدته بنفسك وما سمعته من غيرك وما لم يثبت.'
    }));

    if (!state.reportSubmitted) {
      var grid = el('div', { class: 'report-grid', role: 'group', 'aria-label': 'بطاقات معلومات البلاغ' });
      REPORT_CARDS.forEach(function (card) {
        var pressed = isSelected(card.id);
        var btn = el('button', {
          type: 'button',
          class: 'report-card',
          'aria-pressed': pressed ? 'true' : 'false',
          'data-card-id': card.id
        }, [
          el('div', { class: 'report-card-top' }, [
            el('span', { class: 'report-card-title', text: card.title }),
            el('span', { class: 'report-card-check', 'aria-hidden': 'true', text: pressed ? '✓' : '' })
          ]),
          el('span', { class: 'report-card-text', text: card.text })
        ]);
        btn.addEventListener('click', function () {
          toggleCard(card.id);
          render();
          var target = root.querySelector('[data-card-id="' + card.id + '"]');
          if (target) target.focus({ preventScroll: true });
        });
        grid.appendChild(btn);
      });
      body.appendChild(grid);

      if (state.reportError) {
        body.appendChild(el('div', { class: 'sim-feedback no', role: 'status', tabindex: '-1' }, [
          el('div', { class: 'verdict', text: 'اختر بطاقة واحدة على الأقل.' }),
          el('p', { text: 'اضغط على البطاقات التي ترى أنها مناسبة للبلاغ ثم اضغط «كوّن البلاغ».' })
        ]));
      }

      var submitBtn = el('button', { type: 'button', class: 'btn btn-primary', text: 'كوّن البلاغ' });
      submitBtn.addEventListener('click', function () {
        if (!state.reportSelected.length) {
          state.reportError = true;
          render('feedback');
          return;
        }
        state.reportSubmitted = true;
        render('report-feedback');
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [submitBtn]));
      return;
    }

    // مرحلة عرض نموذج البلاغ والتصحيح
    var draft = buildDraftText();
    var missingNote = missingCoreNote();
    var draftBox = el('div', { class: 'report-draft' });
    if (draft) {
      draftBox.appendChild(el('div', { class: 'report-draft-label', text: 'نموذج البلاغ القصير (من المعلومات المؤكدة والمنسوبة لقائلها):' }));
      draftBox.appendChild(el('p', { class: 'report-draft-text', text: draft }));
      if (missingNote) {
        draftBox.appendChild(el('p', { class: 'report-draft-missing', text: missingNote }));
      }
    } else {
      draftBox.appendChild(el('div', { class: 'report-draft-label', text: 'لم يتكوّن بلاغ مؤكد بعد' }));
      draftBox.appendChild(el('p', {
        class: 'report-draft-text',
        text: 'الخيارات التي حددتها تعتمد على التخمين أو الجزم بما لم يثبت، ولذلك استُبعدت من البلاغ. عدّل اختياراتك لإضافة المكان والوصف المؤكدين.'
      }));
    }
    body.appendChild(draftBox);

    var fb = el('div', { class: 'report-feedback', role: 'status', 'aria-live': 'polite', tabindex: '-1' });
    fb.appendChild(el('p', { class: 'report-feedback-title', text: 'مراجعة اختيارات البلاغ:' }));

    var evalList = el('ul', { class: 'report-eval-list' });
    REPORT_CARDS.forEach(function (card) {
      var chosen = isSelected(card.id);
      if (!chosen && card.kind !== 'confirmed') return;

      var itemCls = 'report-eval-item ';
      var badge = '';
      if (chosen && card.kind === 'confirmed') {
        itemCls += 'is-ok';
        badge = 'مؤكد — أُدرج في البلاغ';
      } else if (chosen && card.kind === 'hearsay') {
        itemCls += 'is-hearsay';
        badge = 'منقول — نُسب إلى الزميل';
      } else if (chosen && card.kind === 'guess') {
        itemCls += 'is-bad';
        badge = 'يحتاج تصحيحًا — استُبعد';
      } else if (!chosen && card.kind === 'confirmed') {
        itemCls += 'is-miss';
        badge = 'معلومة مؤكدة مفقودة — يُفضّل إضافتها';
      }

      evalList.appendChild(el('li', { class: itemCls }, [
        el('div', { class: 'report-eval-head' }, [
          el('span', { class: 'report-eval-badge', text: badge }),
          el('span', { class: 'report-eval-quote', text: card.title })
        ]),
        el('p', { class: 'report-eval-why', text: card.why })
      ]));
    });
    fb.appendChild(evalList);

    fb.appendChild(el('p', {
      class: 'report-rule-note',
      text: 'القاعدة الذهبية للبلاغ: اذكر ما رأيته بعينك، واستبعد التخمينات غير المؤكدة، وإذا نقل لك زميل معلومة فانسبها إليه صراحة، مثل: «أخبرني زميل أن هذه الشحنة وصلت إلى الساحة صباح اليوم».'
    }));
    body.appendChild(fb);

    var editBtn = el('button', { type: 'button', class: 'btn btn-outline', text: 'عدّل اختياراتك' });
    editBtn.addEventListener('click', function () {
      state.reportSubmitted = false;
      render('heading');
    });

    var contBtn = el('button', { type: 'button', class: 'btn btn-primary', text: 'تابع المحاكاة' });
    contBtn.addEventListener('click', function () {
      state.flowIdx++;
      render('heading');
    });

    body.appendChild(el('div', { class: 'sim-actions' }, [editBtn, contBtn]));
  }

  var UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  var DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  function move(i, d) {
    var j = i + d;
    if (j < 0 || j >= state.order.length) return;
    var t = state.order[i]; state.order[i] = state.order[j]; state.order[j] = t;
    state.orderChecked = false;
    render();
    var btns = root.querySelectorAll('.order-list li')[j].querySelectorAll('.mv button');
    var b = d < 0 ? btns[0] : btns[1];
    if (b && !b.disabled) b.focus(); else if (btns[0]) (btns[0].disabled ? btns[1] : btns[0]).focus();
  }

  function renderOrder(body) {
    body.appendChild(el('p', { class: 'sim-step-label', text: 'الخطوة ' + TOTAL + ' من ' + TOTAL }));
    body.appendChild(el('h3', { text: 'الخلاصة: رتّب القواعد الأربع' }));
    body.appendChild(el('p', { text: 'رتّب القواعد بحسب تسلسلها في الموقف الذي مررت به، باستخدام زرّي التحريك لأعلى ولأسفل.' }));

    var list = el('ol', { class: 'order-list' + (state.orderChecked ? ' checked' : '') });
    state.order.forEach(function (ruleIdx, i) {
      var up = el('button', { type: 'button', 'aria-label': 'حرّك «' + RULES[ruleIdx] + '» لأعلى' });
      up.innerHTML = UP; up.disabled = i === 0 || state.orderOk;
      up.addEventListener('click', function () { move(i, -1); });
      var down = el('button', { type: 'button', 'aria-label': 'حرّك «' + RULES[ruleIdx] + '» لأسفل' });
      down.innerHTML = DOWN; down.disabled = i === state.order.length - 1 || state.orderOk;
      down.addEventListener('click', function () { move(i, 1); });
      var cls = state.orderChecked ? (ruleIdx === i ? 'ok' : 'bad') : '';
      list.appendChild(el('li', { class: cls }, [
        el('span', { class: 'pos', text: String(i + 1) }),
        el('span', { class: 'txt', text: RULES[ruleIdx] }),
        el('span', { class: 'mv' }, [up, down])
      ]));
    });
    body.appendChild(list);

    if (state.orderChecked) {
      body.appendChild(el('div', { class: 'sim-feedback ' + (state.orderOk ? 'ok' : 'no'), role: 'status' }, [
        el('div', { class: 'verdict', text: state.orderOk ? 'ترتيب صحيح.' : 'الترتيب غير صحيح بعد.' }),
        el('p', { text: state.orderOk
          ? 'تعرّف ← ابتعد ← لا تلمس ولا تحرّك ← أبلغ الجهة المختصة من مكان آمن.'
          : 'القواعد المعلّمة بالأحمر ليست في موضعها. فكّر: ماذا تفعل أولًا حين تلاحظ الجسم؟ وماذا تفعل أخيرًا؟' })
      ]));
    }

    var actions = el('div', { class: 'sim-actions' });
    if (!state.orderOk) {
      var check = el('button', { type: 'button', class: 'btn btn-primary', text: 'تحقّق من الترتيب' });
      check.addEventListener('click', function () {
        state.orderChecked = true;
        state.orderOk = state.order.every(function (r, i) { return r === i; });
        render();
        var fb = root.querySelector('.sim-feedback');
        if (fb) { fb.setAttribute('tabindex', '-1'); fb.focus(); }
        announce(state.orderOk ? 'ترتيب صحيح.' : 'الترتيب غير صحيح بعد.');
      });
      actions.appendChild(check);
    } else {
      var fin = el('button', { type: 'button', class: 'btn btn-primary', text: 'عرض النتيجة' });
      fin.addEventListener('click', function () { state.flowIdx++; render('heading'); });
      actions.appendChild(fin);
    }
    body.appendChild(actions);
  }

  function renderResult(body) {
    var right = 0;
    STEPS.forEach(function (s, i) { if (state.answers[i] === s.correct) right++; });
    body.appendChild(el('h3', { text: 'انتهت المحاكاة' }));
    var box = el('div', { class: 'sim-result' }, [
      el('div', { class: 'score', text: right + ' من ' + STEPS.length }),
      el('p', { text: 'قرارات صحيحة من المحاولة الأولى' })
    ]);
    body.appendChild(box);

    var ul = el('ul');
    STEPS.forEach(function (s, i) {
      var ok = state.answers[i] === s.correct;
      ul.appendChild(el('li', null, [
        el('strong', { text: s.title + ': ' }),
        document.createTextNode(ok ? 'صحيح' : 'التصرف الصحيح: ' + s.options[s.correct])
      ]));
    });
    body.appendChild(ul);

    // مراجعة بصرية مستقلة لاختيارات «كوّن بلاغك»
    var reviewBox = el('div', { class: 'sim-review-box' });
    reviewBox.appendChild(el('div', { class: 'sim-review-head' }, [
      el('h4', { text: 'مراجعة تمرين «كوّن بلاغك»' }),
      el('span', { class: 'sim-review-pill', text: 'ملاحظة تعليمية مستقلة' })
    ]));

    var rList = el('ul', { class: 'sim-review-list' });
    REPORT_CARDS.forEach(function (card) {
      var chosen = isSelected(card.id);
      var cls = 'sim-review-item ';
      var status = '';
      if (card.kind === 'confirmed') {
        if (chosen) { cls += 'is-ok'; status = 'اختيار مناسب'; }
        else { cls += 'is-warn'; status = 'يستحق المراجعة (معلومة مؤكدة لم تُختر)'; }
      } else if (card.kind === 'hearsay') {
        if (chosen) { cls += 'is-ok'; status = 'مناسب مع النسبة للزميل'; }
        else { cls += 'is-ok'; status = 'اختياري (يُقبل إذا نُسب لقائله)'; }
      } else {
        if (chosen) { cls += 'is-bad'; status = 'يستحق المراجعة (تخمين استُبعد)'; }
        else { cls += 'is-ok'; status = 'قرار مناسب (استبعدتَ التخمين)'; }
      }

      rList.appendChild(el('li', { class: cls }, [
        el('div', { class: 'sim-review-meta' }, [
          el('span', { class: 'sim-review-status', text: status }),
          el('strong', { text: card.title })
        ]),
        el('p', { text: card.why })
      ]));
    });
    reviewBox.appendChild(rList);
    body.appendChild(reviewBox);

    // قسم اختياري: ماذا حدث بعد البلاغ؟ (مستقل تمامًا عن درجة المحاكاة وإكمال الدرس)
    var followupBox = el('section', {
      class: 'sim-review-box sim-followup-box',
      'aria-labelledby': 'sim-followup-h'
    });
    followupBox.appendChild(el('div', { class: 'sim-review-head' }, [
      el('h4', { id: 'sim-followup-h', text: 'ماذا حدث بعد البلاغ؟' }),
      el('span', { class: 'sim-review-pill', text: 'متابعة اختيارية' })
    ]));
    followupBox.appendChild(el('p', {
      class: 'sim-followup-intro',
      text: 'نشاط اختياري مستقل عن درجة المحاكاة وإكمال الدرس؛ يمكنك فتحه أو تخطّيه مباشرة إلى الاختبار.'
    }));

    var toggleBtn = el('button', {
      type: 'button',
      class: 'btn btn-outline sim-followup-toggle',
      'aria-expanded': state.followupOpen ? 'true' : 'false',
      'aria-controls': 'sim-followup-panel',
      text: state.followupOpen ? 'إخفاء المتابعة الإدارية' : 'عرض المتابعة الإدارية (اختياري)'
    });
    toggleBtn.addEventListener('click', function () {
      state.followupOpen = !state.followupOpen;
      render();
      var btn = root.querySelector('.sim-followup-toggle');
      if (btn) btn.focus({ preventScroll: true });
    });
    followupBox.appendChild(el('div', { class: 'sim-followup-actions' }, [toggleBtn]));

    var panel = el('div', { id: 'sim-followup-panel', class: 'sim-followup-panel' });
    if (!state.followupOpen) panel.hidden = true;
    panel.appendChild(el('p', { class: 'sim-followup-source' }, [
      document.createTextNode('مقتبس بتصرّف من '),
      el('a', {
        href: '../references.html#ref-amman-case-study',
        text: 'دراسة الحالة (AAEA Case_Study_Orphan_Source.pdf، ص 2–5 و16–18)'
      }),
      document.createTextNode(' وملف '),
      el('a', {
        href: '../references.html#ref-amman-admin-search',
        text: 'البحث الإداري (AAEA Administrative Searches for Orphan Sources.pdf، ص 25 للمقابلات)'
      }),
      document.createTextNode('.')
    ]));

    panel.appendChild(el('div', { class: 'sim-followup-block' }, [
      el('p', null, [
        el('strong', { text: 'ما كان معلومًا وقت البلاغ: ' }),
        document.createTextNode(FOLLOWUP_DATA.knownAtReport)
      ]),
      el('p', null, [
        el('strong', { text: 'ما اتضح لاحقًا من مراجعة السجلات: ' }),
        document.createTextNode(FOLLOWUP_DATA.revealedLater)
      ])
    ]));

    var qBox = el('div', { class: 'quiz-box' });
    qBox.appendChild(el('p', { class: 'quiz-question', id: 'sim-followup-q-label' }, [
      el('strong', { text: 'سؤال المتابعة: ' }),
      document.createTextNode(FOLLOWUP_DATA.question)
    ]));

    var qOpts = el('div', {
      class: 'quiz-options',
      role: 'group',
      'aria-labelledby': 'sim-followup-q-label'
    });
    FOLLOWUP_DATA.options.forEach(function (optText, idx) {
      var optBtn = el('button', { type: 'button', class: 'quiz-option' });
      optBtn.appendChild(el('span', { text: optText }));
      if (state.followupAnswer !== null) {
        optBtn.disabled = true;
        if (idx === FOLLOWUP_DATA.correct) {
          optBtn.classList.add('is-correct');
          optBtn.appendChild(el('span', { class: 'quiz-tag', text: 'الإجابة الصحيحة' }));
        } else if (idx === state.followupAnswer) {
          optBtn.classList.add('is-wrong');
          optBtn.appendChild(el('span', { class: 'quiz-tag', text: 'اختيارك' }));
        }
      } else {
        optBtn.addEventListener('click', function () {
          state.followupAnswer = idx;
          render('followup-feedback');
        });
      }
      qOpts.appendChild(optBtn);
    });
    qBox.appendChild(qOpts);

    if (state.followupAnswer !== null) {
      var isRight = state.followupAnswer === FOLLOWUP_DATA.correct;
      var qFb = el('div', {
        class: 'quiz-feedback ' + (isRight ? 'ok' : 'no'),
        role: 'status',
        'aria-live': 'polite',
        tabindex: '-1'
      }, [
        el('p', { class: 'quiz-verdict', text: isRight ? 'إجابة صحيحة.' : 'إجابة غير دقيقة.' }),
        el('p', { class: 'quiz-explain', text: isRight ? FOLLOWUP_DATA.explainOk : FOLLOWUP_DATA.explainWrong })
      ]);
      var retryBtn = el('button', {
        type: 'button',
        class: 'btn btn-outline quiz-retry',
        text: 'أعد السؤال'
      });
      retryBtn.addEventListener('click', function () {
        state.followupAnswer = null;
        render();
        var firstOpt = root.querySelector('#sim-followup-panel .quiz-option');
        if (firstOpt) firstOpt.focus({ preventScroll: true });
      });
      qFb.appendChild(retryBtn);
      qBox.appendChild(qFb);
    }

    panel.appendChild(qBox);

    var lesson3Link = el('p', { class: 'sim-followup-link' }, [
      el('a', { href: '03.html#roles', text: 'راجع الأدوار الأساسية وتوثيق الملاحظات في الدرس الثالث' }),
      document.createTextNode('.')
    ]);
    panel.appendChild(lesson3Link);

    followupBox.appendChild(panel);

    body.appendChild(followupBox);

    body.appendChild(el('div', { class: 'box box-warn' }, [
      el('div', { class: 'box-label', text: 'تنويه' }),
      el('p', { text: 'هذه محاكاة تعليمية مبسّطة. في الموقف الحقيقي اتبع تعليمات الجهة المختصة.' })
    ]));

    var again = el('button', { type: 'button', class: 'btn btn-outline', text: 'أعد المحاكاة' });
    again.addEventListener('click', function () { reset(); render('heading'); });
    var quizLink = el('a', { href: '../quiz.html', class: 'btn btn-primary', text: 'اختبر فهمك' });
    body.appendChild(el('div', { class: 'sim-actions' }, [quizLink, again]));
  }

  // تفريغ المنطقة الحية ثم تعيين النص بعد مهلة قصيرة، حتى تُعلَن الرسالة المكررة من جديد
  var announceTimer = null;
  function announce(text) {
    if (!liveEl) return;
    if (announceTimer) clearTimeout(announceTimer);
    liveEl.textContent = '';
    announceTimer = setTimeout(function () {
      announceTimer = null;
      liveEl.textContent = text;
    }, 50);
  }

  function render(focusMode) {
    var stepChanged = prevFlowIdx !== -1 && prevFlowIdx !== state.flowIdx;
    prevFlowIdx = state.flowIdx;
    root.innerHTML = '';
    root.appendChild(header(stepChanged));
    var body = el('div', { class: 'sim-body' });
    var current = FLOW[state.flowIdx];
    if (typeof current === 'number') renderStep(body, current);
    else if (current === 'report') renderReport(body);
    else if (current === 'order') renderOrder(body);
    else renderResult(body);
    root.appendChild(body);

    if (focusMode === 'feedback') {
      var fb = body.querySelector('.sim-feedback');
      if (fb) {
        fb.focus({ preventScroll: true });
        fb.scrollIntoView({ block: 'nearest', behavior: getScrollBehavior() });
      }
    } else if (focusMode === 'report-feedback') {
      var rfb = body.querySelector('.report-feedback');
      if (rfb) {
        rfb.focus({ preventScroll: true });
        rfb.scrollIntoView({ block: 'nearest', behavior: getScrollBehavior() });
      }
    } else if (focusMode === 'followup-feedback') {
      var ffb = body.querySelector('#sim-followup-panel .quiz-feedback');
      if (ffb) {
        ffb.focus({ preventScroll: true });
        ffb.scrollIntoView({ block: 'nearest', behavior: getScrollBehavior() });
      }
    } else if (focusMode === 'heading') {
      focusHeading(body);
    }

    if (focusMode === 'heading') {
      announce(current === 'result' ? 'انتهت المحاكاة.' : 'الخطوة ' + (state.flowIdx + 1) + ' من ' + TOTAL + '.');
    } else if (focusMode === 'feedback' && typeof current === 'number') {
      announce(state.answers[current] === STEPS[current].correct ? 'تصرف صحيح.' : 'ليس هذا التصرف الأفضل.');
    }
  }

  reset();
})();
