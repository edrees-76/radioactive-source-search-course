/* المحاكاة: «بلاغ من ساحة خردة» — من منظور شاهد */
(function () {
  'use strict';

  var root = document.getElementById('sim');
  if (!root) return;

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

  var RULES = [
    'تعرّف على العلامات',
    'ابتعد',
    'لا تلمس ولا تحرّك',
    'أبلغ الجهة المختصة من مكان آمن'
  ];
  // ترتيب أولي مخلوط ثابت (ليس الترتيب الصحيح)
  var START_ORDER = [2, 0, 3, 1];

  var TOTAL = STEPS.length + 1;
  var state;

  function reset() {
    state = { step: 0, answers: [], order: START_ORDER.slice(), orderChecked: false, orderOk: false };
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

  function progress() {
    var p = el('div', { class: 'sim-progress', 'aria-hidden': 'true' });
    for (var i = 0; i < TOTAL; i++) {
      var cls = i < state.step ? 'done' : (i === state.step ? 'current' : '');
      p.appendChild(el('span', { class: cls }));
    }
    return p;
  }

  function header() {
    return el('div', { class: 'sim-head' }, [
      el('div', { class: 'role', text: 'دورك: عامل في ساحة خردة، ولست من الجهة المختصة' }),
      progress()
    ]);
  }

  function focusHeading(body) {
    var h = body.querySelector('h3');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    root.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function renderStep(body) {
    var s = STEPS[state.step];
    var answered = state.answers[state.step];

    body.appendChild(el('p', { class: 'sim-step-label', text: 'الخطوة ' + (state.step + 1) + ' من ' + TOTAL }));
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
          state.answers[state.step] = i;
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
      var next = el('button', { type: 'button', class: 'btn btn-primary',
        text: state.step + 1 < STEPS.length ? 'الخطوة التالية' : 'إلى الخلاصة' });
      next.addEventListener('click', function () { state.step++; render('heading'); });
      body.appendChild(el('div', { class: 'sim-actions' }, [next]));
    }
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
      });
      actions.appendChild(check);
    } else {
      var fin = el('button', { type: 'button', class: 'btn btn-primary', text: 'عرض النتيجة' });
      fin.addEventListener('click', function () { state.step++; render('heading'); });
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

    body.appendChild(el('div', { class: 'box box-warn' }, [
      el('div', { class: 'box-label', text: 'تنويه' }),
      el('p', { text: 'هذه محاكاة تعليمية مبسّطة. في الموقف الحقيقي اتبع تعليمات الجهة المختصة.' })
    ]));

    var again = el('button', { type: 'button', class: 'btn btn-outline', text: 'أعد المحاكاة' });
    again.addEventListener('click', function () { reset(); render('heading'); });
    body.appendChild(el('div', { class: 'sim-actions' }, [again]));
  }

  function render(focusMode) {
    root.innerHTML = '';
    root.appendChild(header());
    var body = el('div', { class: 'sim-body' });
    if (state.step < STEPS.length) renderStep(body);
    else if (state.step === STEPS.length) renderOrder(body);
    else renderResult(body);
    root.appendChild(body);

    if (focusMode === 'feedback') {
      var fb = body.querySelector('.sim-feedback');
      if (fb) {
        fb.focus({ preventScroll: true });
        fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    } else if (focusMode === 'heading') {
      focusHeading(body);
    }
  }

  reset();
})();
