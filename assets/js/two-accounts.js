/* نشاط اختياري: «روايتان مختلفتان» — مستقل عن درجة المحاكاة وحالة اكتمال الدرس */
(function () {
  'use strict';

  var stage = document.getElementById('ta-stage');
  var liveEl = document.getElementById('ta-live');
  if (!stage || !liveEl) return;

  var LETTERS = ['أ', 'ب', 'ج'];

  function getScrollBehavior() {
    return (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth';
  }

  var SCENARIO =
    'أثناء الإعداد للبلاغ في ساحة الخردة، قال لك زميل إن الشحنة التي تضم الجسم المشبوه وصلت صباح اليوم، وقال لك زميل آخر إنها وصلت بعد الظهر. أنت لم ترَ وصول الشحنة بنفسك.';

  var QUESTION = 'أيّ البلاغات القصيرة الآتية أدقّ في نقل هذه المعلومة؟';

  var OPTIONS = [
    {
      id: 'pick-one',
      text: '«وصلت الشحنة صباح اليوم بحسب ما سمعته في الموقع، ولا داعي لذكر الرواية الأخرى لأنها غير مؤكدة.»',
      explain:
        'اختيار غير دقيق: هذا البلاغ يجزم بصحة إحدى الروايتين ويحجب الرواية الأخرى دون دليل، مع أن الشاهد لم يتحقّق من وقت الوصول. الصياغة الدقيقة تنسب كل رواية إلى قائلها وتصرّح بأن وقت الوصول غير مؤكّد.'
    },
    {
      id: 'accurate',
      text: '«لم أرَ وصول الشحنة بنفسي؛ فقد أخبرني زميل أنها وصلت صباح اليوم، وأخبرني زميل آخر أنها وصلت بعد الظهر، لذا فوقت وصولها غير مؤكّد لدينا.»',
      explain:
        'إجابة صحيحة: هذه الصياغة تفصل بوضوح بين ما لم تره بنفسك وما سمعته من غيرك، وتنسب كل رواية إلى قائلها دون ترجيح غير مبرّر، وتنبّه الجهة المختصة إلى أن وقت وصول الشحنة غير مؤكّد.'
    },
    {
      id: 'firsthand-claim',
      text: '«شاهدتُ وصول الشحنة صباح اليوم عند بدء العمل في الساحة.»',
      explain:
        'اختيار غير دقيق: هذا البلاغ يقدّم معلومة منقولة عن زميل على أنها مشاهدة شخصية، مع أنك لم ترَ وصول الشحنة بنفسك؛ وهذا يخلط بين المشاهدة المباشرة والسماع.'
    }
  ];

  var MODEL_REPORT =
    '«أثناء عملي في ساحة الخردة لاحظتُ جسمًا معدنيًا صغيرًا عليه ملصق تحذيري يحمل رمز الإشعاع، وأنا أبتعد الآن عن الجسم وأتصل من مكان آمن. لم أرَ وصول الشحنة بنفسي؛ فقد أخبرني زميل أنها وصلت صباح اليوم، وأخبرني زميل آخر أنها وصلت بعد الظهر، لذا فوقت وصولها غير مؤكّد لدينا.»';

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

  function render(focusMode) {
    stage.innerHTML = '';

    var card = el('div', { class: 'fq-card ta-card' });

    card.appendChild(el('div', { class: 'fq-head' }, [
      el('div', { class: 'fq-head-top' }, [
        el('span', { class: 'fq-counter', text: 'نشاط اختياري مرافق لتمرين «كوّن بلاغك»' }),
        el('span', { class: 'fq-lesson-pill', text: 'مستقل عن درجة المحاكاة' })
      ])
    ]));

    var body = el('div', { class: 'fq-body' });

    body.appendChild(el('div', { class: 'sim-scene fq-scene' }, [
      el('p', { style: 'margin:0' }, [
        el('strong', { text: 'الموقف الافتراضي: ' }),
        document.createTextNode(SCENARIO)
      ])
    ]));

    var fieldset = el('fieldset', { class: 'fq-fieldset' });
    fieldset.appendChild(el('legend', { class: 'fq-question', text: QUESTION }));

    var list = el('div', { class: 'fq-options' });
    OPTIONS.forEach(function (opt, idx) {
      var inputId = 'ta-opt-' + idx;
      var isSelected = state.selected === idx;
      var isCorrect = opt.id === 'accurate';

      var cls = 'fq-option';
      if (isSelected) cls += ' is-selected';
      if (state.submitted) {
        if (isCorrect) cls += ' is-correct';
        else if (isSelected) cls += ' is-wrong';
      }

      var label = el('label', { class: cls, 'for': inputId });
      var radio = el('input', {
        type: 'radio',
        name: 'ta-choice',
        id: inputId,
        value: String(idx),
        class: 'fq-radio'
      });
      if (isSelected) radio.checked = true;
      if (state.submitted) radio.disabled = true;

      radio.addEventListener('change', function () {
        if (state.submitted) return;
        state.selected = idx;
        state.error = false;
        render();
        var renewed = document.getElementById(inputId);
        if (renewed) renewed.focus();
      });

      label.appendChild(radio);
      label.appendChild(el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[idx] }));
      label.appendChild(el('span', { class: 'fq-opt-text', text: opt.text }));

      if (state.submitted) {
        if (isCorrect) {
          label.appendChild(el('span', { class: 'fq-tag is-ok', text: 'البلاغ الأدق' }));
        } else if (isSelected) {
          label.appendChild(el('span', { class: 'fq-tag is-no', text: 'اختيارك' }));
        }
      }

      list.appendChild(label);
    });
    fieldset.appendChild(list);
    body.appendChild(fieldset);

    if (state.error && !state.submitted) {
      body.appendChild(el('div', { class: 'sim-feedback no fq-feedback', role: 'status', tabindex: '-1' }, [
        el('div', { class: 'verdict', text: 'اختر بلاغًا أولًا.' }),
        el('p', { text: 'حدّد أحد البلاغات الثلاثة ثم اضغط «تحقق من إجابتي».' })
      ]));
    }

    if (!state.submitted) {
      var checkBtn = el('button', {
        type: 'button',
        class: 'btn btn-primary',
        id: 'ta-check-btn',
        text: 'تحقق من إجابتي'
      });
      checkBtn.addEventListener('click', function () {
        if (state.selected === null) {
          state.error = true;
          render('feedback');
          announce('اختر بلاغًا أولًا قبل التحقق.');
          return;
        }
        state.submitted = true;
        state.error = false;
        render('feedback');
        var chosen = OPTIONS[state.selected];
        announce(chosen.explain);
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [checkBtn]));
    } else {
      var chosenOpt = OPTIONS[state.selected];
      var ok = chosenOpt.id === 'accurate';

      var fb = el('div', {
        class: 'sim-feedback fq-feedback ' + (ok ? 'ok' : 'no'),
        role: 'status',
        tabindex: '-1'
      }, [
        el('div', { class: 'verdict', text: ok ? 'أحسنت! اختيار دقيق' : 'اختيار غير دقيق' }),
        el('p', { text: chosenOpt.explain })
      ]);
      body.appendChild(fb);

      var draftBox = el('div', { class: 'report-draft ta-model-report' }, [
        el('div', { class: 'report-draft-label', text: 'نموذج البلاغ المقترح:' }),
        el('p', { class: 'report-draft-text', text: MODEL_REPORT })
      ]);
      body.appendChild(draftBox);

      var resetBtn = el('button', {
        type: 'button',
        class: 'btn btn-outline',
        id: 'ta-reset-btn',
        text: 'أعد النشاط'
      });
      resetBtn.addEventListener('click', function () {
        state.selected = null;
        state.submitted = false;
        state.error = false;
        render('heading');
        announce('تمت إعادة نشاط روايتان مختلفتان.');
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [resetBtn]));
    }

    card.appendChild(body);
    stage.appendChild(card);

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
