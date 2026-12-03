/* نشاط تفاعلي: «من يفعل ماذا؟» — مطابقة مهام خطة البحث بالأدوار الأساسية (الدرس 3) */
(function () {
  "use strict";

  var app = document.getElementById("wdw-app");
  var stage = document.getElementById("wdw-stage");
  var liveEl = document.getElementById("wdw-live");
  if (!app || !stage || !liveEl) return;

  var LETTERS = ["أ", "ب", "ج"];

  /* أسماء الأدوار ووصفها مأخوذة حرفيًا من قسم «الأدوار الأساسية» في الدرس نفسه */
  var ROLES = {
    regulator: { name: "ممثل الجهة الرقابية", does: "يحدد أولوية الموقع، ويتابع النتائج، ويتسلّم التقرير النهائي" },
    leader: { name: "قائد الفريق الميداني", does: "يدير العمل في الموقع وينسّق بين الأعضاء" },
    safety: { name: "مسؤول السلامة", does: "يتابع السلامة الإشعاعية والجسدية للفريق طوال المهمة" },
    instruments: { name: "أخصائي الأجهزة", does: "يتأكد من توفر الأجهزة المناسبة وصلاحيتها" },
    facility: { name: "ممثل المنشأة", does: "يوفر الخرائط وتصاريح الدخول، ويعرف تفاصيل المكان" },
    media: { name: "مسؤول الإعلام والتواصل", does: "يتولى التواصل مع الجمهور عند الحاجة" }
  };

  var TASKS = [
    {
      title: "المهمة 1",
      task: "تحديد أولوية الموقع، ومتابعة النتائج، وتسلّم التقرير النهائي.",
      options: ["facility", "regulator", "leader"],
      answer: "regulator",
      reviewLinks: [
        { href: "#roles", label: "راجع: الأدوار الأساسية" },
        { href: "#why", label: "لماذا نخطط أولًا؟" }
      ]
    },
    {
      title: "المهمة 2",
      task: "التأكد من توفر الأجهزة المناسبة وصلاحيتها.",
      options: ["instruments", "safety", "media"],
      answer: "instruments",
      reviewLinks: [
        { href: "#roles", label: "راجع: الأدوار الأساسية" },
        { href: "#coord", label: "التنسيق قبل المهمة" }
      ]
    },
    {
      title: "المهمة 3",
      task: "توفير خرائط الموقع وتصاريح الدخول، ومعرفة تفاصيل المكان.",
      options: ["leader", "media", "facility"],
      answer: "facility",
      reviewLinks: [
        { href: "#roles", label: "راجع: الأدوار الأساسية" },
        { href: "#coord", label: "التنسيق قبل المهمة" }
      ]
    },
    {
      title: "المهمة 4",
      task: "متابعة السلامة الإشعاعية والجسدية للفريق طوال المهمة.",
      options: ["instruments", "safety", "regulator"],
      answer: "safety",
      reviewLinks: [
        { href: "#roles", label: "راجع: الأدوار الأساسية" }
      ]
    }
  ];

  function explainFor(item, chosenKey) {
    var right = ROLES[item.answer];
    if (chosenKey === item.answer) {
      return right.name + " " + right.does + ".";
    }
    var chosen = ROLES[chosenKey];
    return (
      chosen.name + " " + chosen.does +
      ". أما هذه المهمة فمن دور " + right.name + "، فهو " + right.does + "."
    );
  }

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

  function renderTask(focusMode) {
    var item = TASKS[state.index];
    var isLast = state.index === TASKS.length - 1;

    var optionsHtml = item.options
      .map(function (key, idx) {
        var inputId = "wdw-opt-" + state.index + "-" + idx;
        var isSelected = state.selected === idx;
        var isAnswer = key === item.answer;
        var cls = "fq-option";
        if (isSelected) cls += " is-selected";
        if (state.submitted) {
          if (isAnswer) cls += " is-correct";
          else if (isSelected) cls += " is-wrong";
        }
        var tag = "";
        if (state.submitted) {
          if (isAnswer) tag = '<span class="fq-tag is-ok">الدور المسؤول</span>';
          else if (isSelected) tag = '<span class="fq-tag is-no">اختيارك</span>';
        }
        return (
          '<label class="' + cls + '" for="' + inputId + '">' +
            '<input type="radio" class="fq-radio" id="' + inputId + '" name="wdw-q" value="' + idx + '"' +
              (isSelected ? " checked" : "") +
              (state.submitted ? " disabled" : "") + ">" +
            '<span class="fq-letter" aria-hidden="true">' + LETTERS[idx] + "</span>" +
            '<span class="fq-opt-text">' + ROLES[key].name + "</span>" +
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
          '<div class="verdict">اختر دورًا أولًا.</div>' +
          "<p>حدّد أحد الأدوار الثلاثة ثم اضغط «تحقق من إجابتي».</p>" +
        "</div>";
    } else if (state.submitted) {
      var chosenKey = item.options[state.selected];
      var ok = chosenKey === item.answer;
      feedbackHtml =
        '<div class="sim-feedback fq-feedback ' + (ok ? "ok" : "no") + '" role="status" tabindex="-1">' +
          '<div class="verdict">' + (ok ? "اختيار صحيح" : "اختيار غير مناسب لهذه المهمة") + "</div>" +
          "<p>" + explainFor(item, chosenKey) + "</p>" +
          '<p class="fq-review-row">' + reviewHtml + "</p>" +
        "</div>";
    }

    var actionHtml = !state.submitted
      ? '<div class="sim-actions"><button type="button" class="btn btn-primary" id="wdw-check-btn">تحقق من إجابتي</button></div>'
      : '<div class="sim-actions">' +
          '<button type="button" class="btn btn-primary" id="wdw-next-btn">' + (isLast ? "عرض الخلاصة" : "المهمة التالية") + "</button>" +
          '<button type="button" class="btn btn-outline" id="wdw-reset-btn">أعد النشاط</button>' +
        "</div>";

    stage.innerHTML =
      '<div class="wyk-top">' +
        '<span class="wyk-progress">المهمة ' + (state.index + 1) + " من " + TASKS.length + "</span>" +
        '<span class="edu-badge">نشاط تفاعلي · أدوار الفريق</span>' +
      "</div>" +
      '<div class="wyk-scenario" id="wdw-task-text">' +
        '<span class="wyk-scenario-label">' + item.title + ":</span>" +
        item.task +
      "</div>" +
      '<div class="sr-stage-box">' +
        '<fieldset class="fq-fieldset" aria-describedby="wdw-task-text">' +
          '<legend class="fq-question">مَن المسؤول عن هذه المهمة في خطة البحث؟</legend>' +
          '<div class="fq-options">' + optionsHtml + "</div>" +
        "</fieldset>" +
        feedbackHtml +
        actionHtml +
      "</div>";

    var radios = stage.querySelectorAll('input[name="wdw-q"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener("change", function () {
        if (state.submitted) return;
        state.selected = parseInt(r.value, 10);
        state.error = false;
        var idToFocus = r.id;
        renderTask();
        var renewed = document.getElementById(idToFocus);
        if (renewed) renewed.focus();
      });
    });

    var checkBtn = document.getElementById("wdw-check-btn");
    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        if (state.selected === null) {
          state.error = true;
          renderTask("feedback");
          announce("اختر دورًا أولًا قبل التحقق.");
          return;
        }
        state.submitted = true;
        state.error = false;
        var chosenKey = item.options[state.selected];
        var ok = chosenKey === item.answer;
        if (ok) state.score += 1;
        state.results.push({
          task: item.task,
          roleName: ROLES[item.answer].name,
          ok: ok,
          reviewHref: item.reviewLinks[0].href,
          reviewLabel: item.reviewLinks[0].label
        });
        renderTask("feedback");
        announce((ok ? "اختيار صحيح. " : "اختيار غير مناسب. ") + explainFor(item, chosenKey));
      });
    }

    var nextBtn = document.getElementById("wdw-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        state.index += 1;
        state.selected = null;
        state.submitted = false;
        state.error = false;
        if (state.index < TASKS.length) {
          renderTask("heading");
          announce("المهمة " + (state.index + 1) + " من " + TASKS.length + ".");
        } else {
          renderSummary();
        }
      });
    }

    var resetBtn = document.getElementById("wdw-reset-btn");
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
          "<div><strong>" + (idx + 1) + ". " + res.task + "</strong></div>" +
          '<div style="margin-top:.25rem">الدور المسؤول: <span class="wyk-tag">' + res.roleName + '</span> · <span style="color:var(--ink-soft)">' + statusText + "</span></div>" +
          '<div style="margin-top:.25rem"><a class="fq-review-link" href="' + res.reviewHref + '">' + res.reviewLabel + "</a></div>" +
        "</li>";
    });
    listHtml += "</ul>";

    stage.innerHTML =
      '<div class="wyk-summary-score">' +
        '<div><div style="font-size:.9rem;color:#cfe3e2">نتيجتك في النشاط</div><div class="wyk-score-num">' + state.score + " من " + TASKS.length + "</div></div>" +
        '<div style="font-size:.94rem;color:#e6f1f1">حين يُحدَّد في الخطة مسؤول واضح لكل مهمة، يعرف كل عضو دوره قبل بدء العمل.</div>' +
      "</div>" +
      listHtml +
      '<div class="sim-actions">' +
        '<button type="button" class="btn btn-outline" id="wdw-retry-btn">أعد النشاط</button>' +
        '<a class="btn btn-outline" href="#roles">مراجعة قسم الأدوار</a>' +
      "</div>";

    app.scrollIntoView({ block: "start", behavior: getScrollBehavior() });
    announce("انتهى النشاط. نتيجتك " + state.score + " من " + TASKS.length + ".");
    var retryBtn = document.getElementById("wdw-retry-btn");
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
    renderTask("heading");
    announce("تمت إعادة نشاط من يفعل ماذا؟ المهمة 1 من " + TASKS.length + ".");
  }

  renderTask();
})();
