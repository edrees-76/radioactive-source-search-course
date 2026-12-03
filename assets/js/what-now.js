/* نشاط تفاعلي: «ماذا تفعل الآن؟» — سيناريو قرار قصير من منظور شخص من الجمهور (الدرس 4) */
(function () {
  "use strict";

  var app = document.getElementById("wn-app");
  var stage = document.getElementById("wn-stage");
  var liveEl = document.getElementById("wn-live");
  if (!app || !stage || !liveEl) return;

  var LETTERS = ["أ", "ب", "ج"];

  var STEPS = [
    {
      title: "الخطوة 1: لاحظت الجسم",
      scenario:
        "أثناء مرورك بأرض خالية تُلقى فيها قطع معدنية قديمة، تلاحظ جسمًا معدنيًا صغيرًا يشبه الكبسولة، وعليه رمز التحذير من الإشعاع.",
      question: "ما أول ما تفعله؟",
      reviewLinks: [
        { href: "#who", label: "راجع: لمن هذه المهام؟" },
        { href: "#document", label: "وصف المصدر وتوثيقه" }
      ],
      options: [
        {
          text: "أقترب منه لأقرأ ما هو منقوش عليه، وألتقط له صورة واضحة.",
          correct: false,
          explain:
            "تصرّف غير آمن: دورك ألّا تقترب من المصدر ولا تلمسه. قراءة ما على المصدر من معلومات ووصفه وتوثيقه من مهام الفريق الميداني المختص، وينفّذها بالمعدات ووسائل الحماية المناسبة."
        },
        {
          text: "أبتعد عنه فورًا دون أن ألمسه.",
          correct: true,
          explain:
            "إذا لم تكن عضوًا في الفريق المختص، فلا تقترب من المصدر ولا تلمسه. الرمز علامة تحذير، أما تقييم الخطر فمسؤولية الفريق الميداني المختص."
        },
        {
          text: "أضعه في كيس وأنقله بعيدًا عن الطريق حتى لا يلتقطه أحد.",
          correct: false,
          explain:
            "تصرّف غير آمن: نقل الجسم يعني الاقتراب منه ولمسه. وتأمين المصدر مسؤولية الفريق الميداني المختص بالتنسيق مع الجهة الرقابية، وليس مهمة من يعثر عليه."
        }
      ]
    },
    {
      title: "الخطوة 2: آخرون يقتربون",
      scenario:
        "بعد أن ابتعدت، رأيت شخصين يتجهان نحو الجسم بدافع الفضول.",
      question: "ماذا تفعل؟",
      reviewLinks: [
        { href: "#who", label: "راجع: إذا كنت من الجمهور" },
        { href: "#secure", label: "تأمين المصدر" }
      ],
      options: [
        {
          text: "أتركهما؛ فرمز التحذير الظاهر على الجسم يكفي لتنبيههما.",
          correct: false,
          explain:
            "تصرّف غير كافٍ: قد لا ينتبه المارّة إلى الرمز أو لا يعرفون معناه. ودورك كما يحدده الدرس ألّا تقترب أنت، وأن تُبعد الآخرين أيضًا."
        },
        {
          text: "أعود إلى الجسم لأضع حوله حجارة أو شريطًا كعلامة تحذير.",
          correct: false,
          explain:
            "تصرّف غير آمن: العودة إلى الجسم تعني الاقتراب منه. ووضع علامات التحذير الإشعاعية حول المصدر من مهام الفريق المختص، وينسّق مع الجهة الرقابية مراقبة الوصول إلى المكان."
        },
        {
          text: "أطلب منهما الابتعاد، وأُبعد المارّة عن المكان دون أن أقترب أنا من الجسم.",
          correct: true,
          explain:
            "دورك أن تُبعد الآخرين دون أن تقترب أنت من الجسم أو تلمسه. أما تحديد المنطقة بعلامات التحذير ومراقبة الوصول إليها فمن مهام الفريق المختص بالتنسيق مع الجهة الرقابية."
        }
      ]
    },
    {
      title: "الخطوة 3: الإبلاغ",
      scenario:
        "أبعدت الآخرين، وأنت الآن في مكان آمن بعيد عن الجسم.",
      question: "ما الخطوة التالية؟",
      reviewLinks: [
        { href: "#who", label: "راجع: لمن هذه المهام؟" },
        { href: "05.html#simulation", label: "التمرين العملي (الدرس 5)" }
      ],
      options: [
        {
          text: "أبلغ الجهة المختصة من مكاني الآمن، وأصف ما رأيته ومكانه، وأترك التقييم والتأمين للفريق المختص.",
          correct: true,
          explain:
            "أبلغ الجهة المختصة من مكان آمن. بعد البلاغ يتولى الفريق الميداني المختص، بالتنسيق مع الجهة الرقابية، تقييم المخاطر ووصف المصدر وتأمينه. وتتدرّب على صياغة البلاغ في التمرين العملي في الدرس 5."
        },
        {
          text: "أعود إلى الجسم لأتأكد هل هو مشع فعلًا قبل أن أبلغ أحدًا.",
          correct: false,
          explain:
            "تصرّف غير آمن: لا تقترب من الجسم، ولا تؤخّر البلاغ لتتحقق بنفسك. قياس معدل الجرعة وتحديد النظير جزء من تقييم المخاطر الذي يجريه الفريق الميداني المختص."
        },
        {
          text: "أنشر صورة الجسم وموقعه على وسائل التواصل الاجتماعي ليعرف الجميع.",
          correct: false,
          explain:
            "تصرّف غير مناسب: البلاغ يُوجَّه إلى الجهة المختصة لا إلى العامة، ونشر الموقع قد يجذب فضوليين إلى المكان. والجهة المختصة هي التي تتولى التواصل مع الجمهور عند الحاجة."
        }
      ]
    }
  ];

  var state = {
    index: 0,
    selected: null,
    submitted: false,
    error: false,
    score: 0,
    results: []
  };

  function getScrollBehavior() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return "auto";
    }
    return "smooth";
  }

  function announce(msg) {
    liveEl.textContent = "";
    window.setTimeout(function () {
      liveEl.textContent = msg;
    }, 20);
  }

  function renderStep(focusMode) {
    var item = STEPS[state.index];
    var isLast = state.index === STEPS.length - 1;

    var optionsHtml = item.options
      .map(function (opt, idx) {
        var inputId = "wn-opt-" + state.index + "-" + idx;
        var isSelected = state.selected === idx;
        var cls = "fq-option";
        if (isSelected) cls += " is-selected";
        if (state.submitted) {
          if (opt.correct) cls += " is-correct";
          else if (isSelected) cls += " is-wrong";
        }
        var tag = "";
        if (state.submitted) {
          if (opt.correct) tag = '<span class="fq-tag is-ok">التصرّف الصحيح</span>';
          else if (isSelected) tag = '<span class="fq-tag is-no">اختيارك</span>';
        }
        return (
          '<label class="' + cls + '" for="' + inputId + '">' +
            '<input type="radio" class="fq-radio" id="' + inputId + '" name="wn-q" value="' + idx + '"' +
              (isSelected ? " checked" : "") +
              (state.submitted ? " disabled" : "") + ">" +
            '<span class="fq-letter" aria-hidden="true">' + LETTERS[idx] + "</span>" +
            '<span class="fq-opt-text">' + opt.text + "</span>" +
            tag +
          "</label>"
        );
      })
      .join("");

    var reviewHtml = item.reviewLinks
      .map(function (lnk) {
        return '<a class="fq-review-link" href="' + lnk.href + '">' + lnk.label + "</a>";
      })
      .join(" · ");

    var feedbackHtml = "";
    if (state.error && !state.submitted) {
      feedbackHtml =
        '<div class="sim-feedback no fq-feedback" role="status" tabindex="-1">' +
          '<div class="verdict">اختر تصرّفًا أولًا.</div>' +
          "<p>حدّد أحد الخيارات الثلاثة ثم اضغط «تحقق من إجابتي».</p>" +
        "</div>";
    } else if (state.submitted) {
      var chosen = item.options[state.selected];
      var ok = chosen.correct;
      feedbackHtml =
        '<div class="sim-feedback fq-feedback ' + (ok ? "ok" : "no") + '" role="status" tabindex="-1">' +
          '<div class="verdict">' + (ok ? "تصرّف صحيح" : "ليس التصرّف المناسب") + "</div>" +
          "<p>" + chosen.explain + "</p>" +
          '<p class="fq-review-row">' + reviewHtml + "</p>" +
        "</div>";
    }

    var actionHtml = !state.submitted
      ? '<div class="sim-actions"><button type="button" class="btn btn-primary" id="wn-check-btn">تحقق من إجابتي</button></div>'
      : '<div class="sim-actions">' +
          '<button type="button" class="btn btn-primary" id="wn-next-btn">' + (isLast ? "عرض الخلاصة" : "الخطوة التالية") + "</button>" +
          '<button type="button" class="btn btn-outline" id="wn-reset-btn">أعد النشاط</button>' +
        "</div>";

    stage.innerHTML =
      '<div class="wyk-top">' +
        '<span class="wyk-progress">الخطوة ' + (state.index + 1) + " من " + STEPS.length + "</span>" +
        '<span class="edu-badge">سيناريو تدريبي · دور الشاهد</span>' +
      "</div>" +
      '<div class="wyk-scenario" id="wn-scenario-text">' +
        '<span class="wyk-scenario-label">' + item.title + "</span>" +
        item.scenario +
      "</div>" +
      '<div class="sr-stage-box">' +
        '<fieldset class="fq-fieldset" aria-describedby="wn-scenario-text">' +
          '<legend class="fq-question">' + item.question + "</legend>" +
          '<div class="fq-options">' + optionsHtml + "</div>" +
        "</fieldset>" +
        feedbackHtml +
        actionHtml +
      "</div>";

    var radios = stage.querySelectorAll('input[name="wn-q"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener("change", function () {
        if (state.submitted) return;
        state.selected = parseInt(r.value, 10);
        state.error = false;
        var idToFocus = r.id;
        renderStep();
        var renewed = document.getElementById(idToFocus);
        if (renewed) renewed.focus();
      });
    });

    var checkBtn = document.getElementById("wn-check-btn");
    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        if (state.selected === null) {
          state.error = true;
          renderStep("feedback");
          announce("اختر تصرّفًا أولًا قبل التحقق.");
          return;
        }
        state.submitted = true;
        state.error = false;
        var chosenOpt = item.options[state.selected];
        var correctOpt = item.options.filter(function (o) { return o.correct; })[0];
        if (chosenOpt.correct) state.score += 1;
        state.results.push({
          title: item.title,
          correctText: correctOpt.text,
          ok: chosenOpt.correct,
          reviewHref: item.reviewLinks[0].href,
          reviewLabel: item.reviewLinks[0].label
        });
        renderStep("feedback");
        announce(chosenOpt.explain);
      });
    }

    var nextBtn = document.getElementById("wn-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        state.index += 1;
        state.selected = null;
        state.submitted = false;
        state.error = false;
        if (state.index < STEPS.length) {
          renderStep("heading");
          announce("الخطوة " + (state.index + 1) + " من " + STEPS.length + ".");
        } else {
          renderSummary();
        }
      });
    }

    var resetBtn = document.getElementById("wn-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", resetActivity);
    }

    var scrollBehavior = getScrollBehavior();
    if (focusMode === "feedback") {
      var fbEl = stage.querySelector(".fq-feedback");
      if (fbEl) {
        fbEl.focus({ preventScroll: true });
        fbEl.scrollIntoView({ block: "nearest", behavior: scrollBehavior });
      }
    } else if (focusMode === "heading") {
      app.scrollIntoView({ block: "start", behavior: scrollBehavior });
      var leg = stage.querySelector(".fq-question");
      if (leg) {
        leg.setAttribute("tabindex", "-1");
        leg.focus({ preventScroll: true });
      }
    }
  }

  function renderSummary() {
    var listHtml = '<ul class="wyk-summary-list">';
    state.results.forEach(function (res, idx) {
      var statusText = res.ok ? "إجابتك صحيحة" : "تحتاج مراجعة";
      listHtml +=
        "<li>" +
          "<div><strong>" + (idx + 1) + ". " + res.title + "</strong></div>" +
          '<div style="margin-top:.25rem">التصرّف الصحيح: <span class="wyk-tag">' + res.correctText + '</span> · <span style="color:var(--ink-soft)">' + statusText + "</span></div>" +
          '<div style="margin-top:.25rem"><a class="fq-review-link" href="' + res.reviewHref + '">' + res.reviewLabel + "</a></div>" +
        "</li>";
    });
    listHtml += "</ul>";

    stage.innerHTML =
      '<div class="wyk-summary-score">' +
        '<div><div style="font-size:.9rem;color:#cfe3e2">نتيجتك في النشاط</div><div class="wyk-score-num">' + state.score + " من " + STEPS.length + "</div></div>" +
        '<div style="font-size:.94rem;color:#e6f1f1">دورك ثابت في كل خطوة: لا تقترب ولا تلمس، وأبعد الآخرين، وأبلغ الجهة المختصة من مكان آمن. أما التقييم والتأمين فللفريق المختص.</div>' +
      "</div>" +
      listHtml +
      '<div class="sim-actions">' +
        '<button type="button" class="btn btn-outline" id="wn-retry-btn">أعد النشاط</button>' +
        '<a class="btn btn-outline" href="#who">مراجعة: لمن هذه المهام؟</a>' +
      "</div>";

    app.scrollIntoView({ block: "start", behavior: getScrollBehavior() });
    announce("انتهى النشاط. نتيجتك " + state.score + " من " + STEPS.length + ".");
    var retryBtn = document.getElementById("wn-retry-btn");
    if (retryBtn) {
      retryBtn.focus({ preventScroll: true });
      retryBtn.addEventListener("click", resetActivity);
    }
  }

  function resetActivity() {
    state.index = 0;
    state.selected = null;
    state.submitted = false;
    state.error = false;
    state.score = 0;
    state.results = [];
    renderStep("heading");
    announce("تمت إعادة نشاط ماذا تفعل الآن؟ الخطوة 1 من " + STEPS.length + ".");
  }

  renderStep();
})();
