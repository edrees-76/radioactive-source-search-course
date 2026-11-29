/* نشاط تفاعلي: «أيّ كاشف يناسب المهمة؟» — اختيار وظيفة القياس المناسبة */
(function () {
  "use strict";

  var app = document.getElementById("wd-app");
  var stage = document.getElementById("wd-stage");
  var liveEl = document.getElementById("wd-live");
  if (!app || !stage || !liveEl) return;

  var LETTERS = ["أ", "ب", "ج"];

  var CASES = [
    {
      id: "count-rate",
      title: "الحالة 1: متابعة تغيّر معدل العدّ",
      scenario:
        "أثناء المسح، تريد متابعة ارتفاع أو انخفاض عدد العدّات التي يسجّلها الكاشف في الثانية (cps) أو الدقيقة (cpm).",
      question: "أيّ وظيفة قياس تختار؟",
      reviewLinks: [
        { href: "01.html#units", label: "راجع: ماذا تقيس هذه الوحدة؟ (الدرس 1)" },
        { href: "#reading-units", label: "ماذا تعني قراءة جهاز القياس؟" }
      ],
      options: [
        {
          id: "count-rate",
          text: "قياس معدل العدّ (cps / cpm) أو الرسم الزمني له",
          correct: true,
          explain:
            "اختيار صحيح: هذه الوظيفة تتابع تغيّر العدّات لحظيًا مع الحركة. حدّ القراءة: ارتفاع معدل العدّ يبيّن زيادة استجابة الكاشف في موضعه فقط، ولا يحدّد النويدة ولا يُحوَّل مباشرةً إلى معدل جرعة أو نشاط (Bq)."
        },
        {
          id: "rid",
          text: "التحليل الطيفي لتحديد النويدة (RID)",
          correct: false,
          explain:
            "اختيار غير مناسب: التحليل الطيفي يجمع توزيع الطاقة لتحديد النويدة، وليس لمتابعة التغيّر السريع في العدّات أثناء الحركة. حدّ القراءة: تغيّر معدل العدّ وحده لا يحدّد هوية النويدة، وتحديدها يتطلب تحليل طيف ملائم."
        },
        {
          id: "dose-rate",
          text: "قراءة معدل الجرعة (µSv/h) فقط",
          correct: false,
          explain:
            "اختيار غير مناسب: هذه القراءة تعبّر عن معدل الجرعة، بينما المطلوب في هذه الحالة متابعة تغيّر معدل العدّ. حدّ القراءة: لا يوجد معامل عام ثابت يحوّل معدل العدّ إلى معدل جرعة لاختلاف الكواشف وظروف القياس."
        }
      ]
    },
    {
      id: "dose-rate",
      title: "الحالة 2: قراءة معدل الجرعة",
      scenario:
        "تريد قراءة معدل الجرعة المعروض عند موضع القياس بوحدة µSv/h.",
      question: "أيّ وظيفة قياس تختار؟",
      reviewLinks: [
        { href: "#functional", label: "راجع: التصنيف الأول حسب الوظيفة" },
        { href: "01.html#units", label: "وحدات القياس (الدرس 1)" }
      ],
      options: [
        {
          id: "count-rate",
          text: "قياس معدل العدّ (cps) فقط",
          correct: false,
          explain:
            "اختيار غير مناسب: معدل العدّ يسجّل نبضات الكاشف فقط ولا يعبّر مباشرةً عن معدل الجرعة (µSv/h). حدّ القراءة: قراءة العدّ تعتمد على كفاءة الكاشف وطاقة الإشعاع ولا تُحوَّل بمعامل عام إلى معدل جرعة."
        },
        {
          id: "dose-rate",
          text: "قياس معدل الجرعة (µSv/h) بكاشف معاير لها",
          correct: true,
          explain:
            "اختيار صحيح: وظيفة معدل الجرعة في أجهزة المسح المناسبة (مثل غرف التأين أو غايغر–مولر المعوّضة للطاقة) تقدّر µSv/h في نقطة القياس. حدّ القراءة: القراءة تخص موضع القياس الحالي وتتأثر بالمسافة والدروع، ولا تحدّد وحدها نوع النويدة المشعّة."
        },
        {
          id: "rid",
          text: "التحليل الطيفي لتحديد النويدة (RID) فقط",
          correct: false,
          explain:
            "اختيار غير مناسب: التحليل الطيفي يحدّد النويدة المرجّحة من توزيع الطاقة، وليس بديلًا عن وظيفة معدل الجرعة المعايرة. حدّ القراءة: اسم النويدة وحده لا يعطي قيمة معدل الجرعة عند موضع القياس."
        }
      ]
    },
    {
      id: "nuclide-id",
      title: "الحالة 3: التعرّف على النويدة المشعّة",
      scenario:
        "في تمرين تدريبي، يعرض الجهاز قراءة وتريد التعرّف على النويدة المشعّة من خلال طيف معروض على الشاشة.",
      question: "أيّ وظيفة قياس تختار؟",
      reviewLinks: [
        { href: "#spectrum", label: "راجع: فكرة التحليل الطيفي" },
        { href: "#spectrum-vs-time", label: "الطيف أم الرسم الزمني؟" }
      ],
      options: [
        {
          id: "count-rate",
          text: "قياس معدل العدّ (cps) مع التنبيه",
          correct: false,
          explain:
            "اختيار غير مناسب: معدل العدّ والتنبيه يبيّنان تغيّر الشدة فقط ولا يميّزان طاقة الإشعاع. حدّ القراءة: ارتفاع العدّات أو التنبيه لا يكفيان أبدًا لتحديد هوية النويدة المشعّة."
        },
        {
          id: "dose-rate",
          text: "قراءة معدل الجرعة (µSv/h)",
          correct: false,
          explain:
            "اختيار غير مناسب: معدل الجرعة يقدّر شدة التعرّض في موضع القياس لكنه لا يفرّق بين النويدات. حدّ القراءة: نويدات مختلفة قد تعطي معدل الجرعة نفسه، والتعرّف عليها يتطلب تحليل طيف ملائم."
        },
        {
          id: "rid",
          text: "التحليل الطيفي لأشعة غاما (RID)",
          correct: true,
          explain:
            "اختيار صحيح: التعرّف على النويدة يعتمد على تحليل طيف ملائم يقارن قمم الطاقة بمكتبة النويدات. حدّ القراءة: النتيجة اقتراح بمستوى ثقة يتأثر بالخلفية والدروع ومدة القياس والمعايرة، ولا تغني عن الدعم الفني عند المصادر المختلطة أو المحمية."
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

  function renderCase(focusMode) {
    var item = CASES[state.index];
    var isLast = state.index === CASES.length - 1;

    var optionsHtml = item.options
      .map(function (opt, idx) {
        var inputId = "wd-opt-" + state.index + "-" + idx;
        var isSelected = state.selected === idx;
        var cls = "fq-option";
        if (isSelected) cls += " is-selected";
        if (state.submitted) {
          if (opt.correct) cls += " is-correct";
          else if (isSelected) cls += " is-wrong";
        }
        var tag = "";
        if (state.submitted) {
          if (opt.correct) tag = '<span class="fq-tag is-ok">الاختيار الصحيح</span>';
          else if (isSelected) tag = '<span class="fq-tag is-no">اختيارك</span>';
        }
        return (
          '<label class="' + cls + '" for="' + inputId + '">' +
            '<input type="radio" class="fq-radio" id="' + inputId + '" name="wd-q" value="' + idx + '"' +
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
          '<div class="verdict">اختر وظيفة قياس أولًا.</div>' +
          "<p>حدّد أحد الخيارات الثلاثة ثم اضغط «تحقق من إجابتي».</p>" +
        "</div>";
    } else if (state.submitted) {
      var chosen = item.options[state.selected];
      var ok = chosen.correct;
      feedbackHtml =
        '<div class="sim-feedback fq-feedback ' + (ok ? "ok" : "no") + '" role="status" tabindex="-1">' +
          '<div class="verdict">' + (ok ? "اختيار صحيح" : "اختيار غير مناسب لهذه المهمة") + "</div>" +
          "<p>" + chosen.explain + "</p>" +
          '<p class="fq-review-row">' + reviewHtml + "</p>" +
        "</div>";
    }

    var actionHtml = !state.submitted
      ? '<div class="sim-actions"><button type="button" class="btn btn-primary" id="wd-check-btn">تحقق من إجابتي</button></div>'
      : '<div class="sim-actions">' +
          '<button type="button" class="btn btn-primary" id="wd-next-btn">' + (isLast ? "عرض الخلاصة" : "الحالة التالية") + "</button>" +
          '<button type="button" class="btn btn-outline" id="wd-reset-btn">أعد النشاط</button>' +
        "</div>";

    stage.innerHTML =
      '<div class="wyk-top">' +
        '<span class="wyk-progress">الحالة ' + (state.index + 1) + " من " + CASES.length + "</span>" +
        '<span class="edu-badge">نشاط تفاعلي · وظيفة القياس</span>' +
      "</div>" +
      '<div class="wyk-scenario">' +
        '<span class="wyk-scenario-label">' + item.title + "</span>" +
        item.scenario +
      "</div>" +
      '<div class="sr-stage-box">' +
        '<fieldset class="fq-fieldset">' +
          '<legend class="fq-question">' + item.question + "</legend>" +
          '<div class="fq-options">' + optionsHtml + "</div>" +
        "</fieldset>" +
        feedbackHtml +
        actionHtml +
      "</div>";

    var radios = stage.querySelectorAll('input[name="wd-q"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener("change", function () {
        if (state.submitted) return;
        state.selected = parseInt(r.value, 10);
        state.error = false;
        var idToFocus = r.id;
        renderCase();
        var renewed = document.getElementById(idToFocus);
        if (renewed) renewed.focus();
      });
    });

    var checkBtn = document.getElementById("wd-check-btn");
    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        if (state.selected === null) {
          state.error = true;
          renderCase("feedback");
          announce("اختر وظيفة قياس أولًا قبل التحقق.");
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
        renderCase("feedback");
        announce(chosenOpt.explain);
      });
    }

    var nextBtn = document.getElementById("wd-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        state.index += 1;
        state.selected = null;
        state.submitted = false;
        state.error = false;
        if (state.index < CASES.length) {
          renderCase("heading");
          announce("الحالة " + (state.index + 1) + " من " + CASES.length + ".");
        } else {
          renderSummary();
        }
      });
    }

    var resetBtn = document.getElementById("wd-reset-btn");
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
          '<div style="margin-top:.25rem">الوظيفة المناسبة: <span class="wyk-tag">' + res.correctText + '</span> · <span style="color:var(--ink-soft)">' + statusText + "</span></div>" +
          '<div style="margin-top:.25rem"><a class="fq-review-link" href="' + res.reviewHref + '">' + res.reviewLabel + "</a></div>" +
        "</li>";
    });
    listHtml += "</ul>";

    stage.innerHTML =
      '<div class="wyk-summary-score">' +
        '<div><div style="font-size:.9rem;color:#cfe3e2">نتيجتك في النشاط</div><div class="wyk-score-num">' + state.score + " من " + CASES.length + "</div></div>" +
        '<div style="font-size:.94rem;color:#e6f1f1">اختيار وظيفة القياس المناسبة للهدف ومعرفة حدود قراءتها يمنع الخلط بين العدّات والجرعة وتحديد النويدة.</div>' +
      "</div>" +
      listHtml +
      '<div class="sim-actions">' +
        '<button type="button" class="btn btn-outline" id="wd-retry-btn">أعد النشاط</button>' +
      "</div>";

    app.scrollIntoView({ block: "start", behavior: getScrollBehavior() });
    announce("انتهى النشاط. نتيجتك " + state.score + " من " + CASES.length + ".");
    var retryBtn = document.getElementById("wd-retry-btn");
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
    renderCase("heading");
    announce("تمت إعادة نشاط أيّ كاشف يناسب المهمة.");
  }

  renderCase();
})();
