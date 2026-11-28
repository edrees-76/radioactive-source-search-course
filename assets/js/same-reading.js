(function () {
  "use strict";

  var stage = document.getElementById("sr-stage");
  var liveEl = document.getElementById("sr-live");
  if (!stage || !liveEl) return;

  var Q1_OPTIONS = [
    {
      id: "rise",
      label: "يظهر ارتفاع في معدل العدّ المعروض في الرسمين."
    },
    {
      id: "same_cause",
      label: "ارتفاع المنحنيين يعني أن لهما السبب نفسه."
    },
    {
      id: "isotope",
      label: "الرسمان يؤكدان نوع المادة المشعة."
    }
  ];

  var Q2_OPTIONS = [
    {
      id: "chart_a",
      label: "الرسم أ فقط، لأن السجل يربطه بالقراءة المسجّلة أثناء الموقف."
    },
    {
      id: "both",
      label: "الرسمان، لأن المنحنيين متشابهان."
    },
    {
      id: "chart_b",
      label: "الرسم ب فقط، لأن بياناته كانت محفوظة."
    }
  ];

  var Q2_EXPLAINS = {
    chart_a:
      "سجل البيانات داخل القصة يربط الرسم أ بالقراءة التي سجّلها الكاشف أثناء الموقف، أما الرسم ب فهو بيانات تدريبية محفوظة مسبقًا.",
    both:
      "تشابه المنحنيين في الشكل لا يعني أن مصدرهما واحد؛ السجل يحدّد أن الرسم أ فقط سُجّل أثناء الموقف، بينما الرسم ب بيانات محفوظة مسبقًا.",
    chart_b:
      "البيانات المحفوظة مسبقًا في الرسم ب لا تمثّل قراءة الموقف؛ السجل يحدّد أن الرسم أ هو القراءة التي سجّلها الكاشف أثناء الموقف."
  };

  var state = {
    q1Selected: null,
    q1Checked: false,
    q1Error: false,
    infoRevealed: false,
    q2Selected: null,
    q2Checked: false,
    q2Error: false
  };

  function announce(text) {
    liveEl.textContent = "";
    window.setTimeout(function () {
      liveEl.textContent = text;
    }, 20);
  }

  function buildChartSvg(opts) {
    var titleId = opts.id + "-svg-title";
    var descId = opts.id + "-svg-desc";
    return (
      '<svg class="sr-svg" viewBox="0 0 360 190" role="img" aria-labelledby="' + titleId + " " + descId + '">' +
        "<title id=\"" + titleId + "\">" + opts.svgTitle + "</title>" +
        "<desc id=\"" + descId + "\">" + opts.svgDesc + "</desc>" +
        '<rect x="44" y="16" width="298" height="148" rx="4" fill="#FAF7F0" stroke="#ddd5c3" stroke-width="1"/>' +
        '<g stroke="#ddd5c3" stroke-width="1" stroke-dasharray="3 3">' +
          '<line x1="44" y1="115" x2="342" y2="115"/>' +
          '<line x1="44" y1="66" x2="342" y2="66"/>' +
          '<line x1="44" y1="17" x2="342" y2="17"/>' +
          '<line x1="143" y1="16" x2="143" y2="164"/>' +
          '<line x1="242" y1="16" x2="242" y2="164"/>' +
        "</g>" +
        '<g stroke="#0A2E3B" stroke-width="1.5">' +
          '<line x1="44" y1="16" x2="44" y2="164"/>' +
          '<line x1="44" y1="164" x2="342" y2="164"/>' +
        "</g>" +
        '<g fill="#4a545a" font-size="11" font-family="Cairo, Segoe UI, Tahoma, sans-serif" font-weight="700">' +
          '<text x="38" y="168" text-anchor="end">0</text>' +
          '<text x="38" y="119" text-anchor="end">100</text>' +
          '<text x="38" y="70" text-anchor="end">200</text>' +
          '<text x="38" y="21" text-anchor="end">300</text>' +
          '<text x="44" y="181" text-anchor="middle">0</text>' +
          '<text x="143" y="181" text-anchor="middle">10</text>' +
          '<text x="242" y="181" text-anchor="middle">20</text>' +
          '<text x="340" y="181" text-anchor="middle">30</text>' +
        "</g>" +
        '<path d="' + opts.areaPath + '" fill="rgba(15, 94, 102, 0.12)"/>' +
        '<path d="' + opts.linePath + '" fill="none" stroke="#0F5E66" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        opts.points.map(function (pt) {
          return '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="3.5" fill="#0A2E3B" stroke="#fff" stroke-width="1.2"/>';
        }).join("") +
      "</svg>"
    );
  }

  function renderCharts() {
    var chartA = {
      id: "sr-chart-a",
      label: "الرسم أ",
      svgTitle: "الرسم أ — مثال تعليمي افتراضي",
      svgDesc: "منحنى زمني يبدأ من نحو 42 ويصل إلى نحو 226 على مقياس من 0 إلى 300.",
      linePath: "M 44 143 L 94 136 L 143 123 L 193 102 L 242 79 L 292 62 L 342 53",
      areaPath: "M 44 164 L 44 143 L 94 136 L 143 123 L 193 102 L 242 79 L 292 62 L 342 53 L 342 164 Z",
      points: [[44, 143], [94, 136], [143, 123], [193, 102], [242, 79], [292, 62], [342, 53]],
      desc: 'قراءة افتراضية يرتفع فيها معدل العدّ تدريجيًا من نحو <bdi dir="ltr">42 cps</bdi> إلى نحو <bdi dir="ltr">226 cps</bdi> مع مرور الزمن.'
    };

    var chartB = {
      id: "sr-chart-b",
      label: "الرسم ب",
      svgTitle: "الرسم ب — مثال تعليمي افتراضي",
      svgDesc: "منحنى زمني مشابه يبدأ من نحو 44 ويصل إلى نحو 220 على مقياس من 0 إلى 300.",
      linePath: "M 44 142 L 94 134 L 143 121 L 193 104 L 242 82 L 292 65 L 342 56",
      areaPath: "M 44 164 L 44 142 L 94 134 L 143 121 L 193 104 L 242 82 L 292 65 L 342 56 L 342 164 Z",
      points: [[44, 142], [94, 134], [143, 121], [193, 104], [242, 82], [292, 65], [342, 56]],
      desc: 'قراءة افتراضية يرتفع فيها معدل العدّ بشكل مشابه من نحو <bdi dir="ltr">44 cps</bdi> إلى نحو <bdi dir="ltr">220 cps</bdi> خلال المدة نفسها.'
    };

    return (
      '<div class="sr-charts">' +
        [chartA, chartB].map(function (c) {
          return (
            '<figure class="sr-chart-card" id="' + c.id + '">' +
              '<div class="sr-chart-head">' +
                '<strong class="sr-chart-title">' + c.label + "</strong>" +
                '<span class="edu-badge">مثال تعليمي افتراضي</span>' +
              "</div>" +
              '<div class="sr-plot-wrap">' +
                '<div class="sr-y-label">معدل العدّ (<bdi dir="ltr">cps</bdi>)</div>' +
                buildChartSvg(c) +
                '<div class="sr-x-label">الزمن</div>' +
              "</div>" +
              '<figcaption class="sr-chart-desc">' + c.desc + "</figcaption>" +
            "</figure>"
          );
        }).join("") +
      "</div>"
    );
  }

  function renderOptions(name, options, selected, checked, correctId) {
    return options.map(function (opt, idx) {
      var cls = "sr-option";
      if (selected === opt.id) cls += " is-selected";
      if (checked) {
        if (opt.id === correctId) cls += " is-right";
        else if (selected === opt.id) cls += " is-wrong";
      }
      var inputId = name + "-" + idx;
      return (
        '<label class="' + cls + '" for="' + inputId + '">' +
          '<input type="radio" id="' + inputId + '" name="' + name + '" value="' + opt.id + '"' +
            (selected === opt.id ? " checked" : "") +
            (checked ? " disabled" : "") + ">" +
          '<span class="sr-option-text">' + opt.label + "</span>" +
        "</label>"
      );
    }).join("");
  }

  function render() {
    var stageLabel = state.infoRevealed
      ? "المرحلة 2 من 2 — هل تغيّر استنتاجك؟"
      : "المرحلة 1 من 2 — ماذا ترى في الرسمين؟";

    var q1Correct = state.q1Selected === "rise";
    var q1Feedback = "";
    if (state.q1Error && !state.q1Checked) {
      q1Feedback = '<p class="sr-inline-warn" role="alert">اختر إحدى الإجابات أولًا ثم اضغط «تحقق من إجابتي».</p>';
    } else if (state.q1Checked) {
      q1Feedback =
        '<div class="wyk-feedback ' + (q1Correct ? "is-ok" : "is-err") + '">' +
          '<p class="wyk-verdict">' +
            (q1Correct
              ? "إجابة صحيحة"
              : "إجابة غير صحيحة — الإجابة الصحيحة: يظهر ارتفاع في معدل العدّ المعروض في الرسمين.") +
          "</p>" +
          '<p class="wyk-explain">التشابه يصف شكل القراءتين. معرفة مصدر البيانات وسبب الارتفاع وهوية المادة تحتاج إلى معلومات أخرى.</p>' +
        "</div>" +
        (!state.infoRevealed
          ? '<div class="sr-actions"><button type="button" class="btn btn-primary" id="sr-reveal-btn">اعرض المعلومة الإضافية</button></div>'
          : "");
    }

    var stage2Html = "";
    if (state.infoRevealed) {
      var q2Correct = state.q2Selected === "chart_a";
      var q2Feedback = "";
      if (state.q2Error && !state.q2Checked) {
        q2Feedback = '<p class="sr-inline-warn" role="alert">اختر إحدى الإجابات أولًا ثم اضغط «تحقق من إجابتي».</p>';
      } else if (state.q2Checked) {
        q2Feedback =
          '<div class="wyk-feedback ' + (q2Correct ? "is-ok" : "is-err") + '">' +
            '<p class="wyk-verdict">' +
              (q2Correct
                ? "إجابة صحيحة"
                : "إجابة غير صحيحة — الإجابة الصحيحة: الرسم أ فقط، لأن السجل يربطه بالقراءة المسجّلة أثناء الموقف.") +
            "</p>" +
            '<p class="wyk-explain">' + Q2_EXPLAINS[state.q2Selected] + "</p>" +
          "</div>" +
          '<div class="sr-summary">' +
            "<h4>خلاصة قصيرة</h4>" +
            "<ul>" +
              "<li><strong>ما رأيناه أولًا:</strong> ارتفع معدل العدّ المعروض في الرسمين.</li>" +
              "<li><strong>ما عرفناه من السجل:</strong> الرسم أ وحده يعرض قراءة سُجّلت أثناء الموقف.</li>" +
              "<li><strong>ما بقي غير معلوم:</strong> سبب ارتفاع القراءة وهوية المادة.</li>" +
            "</ul>" +
          "</div>" +
          '<div class="sr-actions">' +
            '<button type="button" class="btn btn-outline" id="sr-retry">أعد التمرين</button>' +
            '<a class="btn btn-outline" href="#detector-reader">مراجعة: اقرأ شاشة الكاشف</a>' +
          "</div>";
      }

      stage2Html =
        '<div class="sr-stage-box sr-stage-2" id="sr-stage-2">' +
          '<h3 class="sr-stage-title">المرحلة الثانية — هل تغيّر استنتاجك؟</h3>' +
          '<div class="sr-story-box" id="sr-story-box" tabindex="-1" aria-labelledby="sr-story-badge">' +
            '<div class="sr-story-badge" id="sr-story-badge">معلومة عن مصدر البيانات داخل القصة</div>' +
            "<p>داخل السيناريو التعليمي، يبيّن سجل البيانات أن <strong>الرسم أ</strong> يعرض قراءة سجّلها الكاشف أثناء الموقف، بينما يعرض <strong>الرسم ب</strong> بيانات تدريبية محفوظة مسبقًا.</p>" +
            '<p class="sr-story-note">توضيح: هذه معلومة عن مصدر البيانات داخل القصة. كلا الرسمين المعروضين أمثلة افتراضية صُمّمت للتمرين.</p>' +
          "</div>" +
          '<fieldset class="sr-fieldset">' +
            '<legend class="sr-question">بعد قراءة السجل، أي رسم يمكنك وصفه بأنه قراءة سجّلها الكاشف أثناء الموقف؟</legend>' +
            '<div class="sr-options">' +
              renderOptions("sr-q2", Q2_OPTIONS, state.q2Selected, state.q2Checked, "chart_a") +
            "</div>" +
          "</fieldset>" +
          (!state.q2Checked
            ? '<div class="sr-actions"><button type="button" class="btn btn-primary" id="sr-check-2">تحقق من إجابتي</button></div>'
            : "") +
          q2Feedback +
        "</div>";
    }

    stage.innerHTML =
      '<div class="wyk-top">' +
        '<span class="wyk-progress" id="sr-progress">' + stageLabel + "</span>" +
        '<span class="edu-badge">تمرين تفاعلي</span>' +
      "</div>" +
      renderCharts() +
      '<div class="sr-stage-box" id="sr-stage-1">' +
        '<h3 class="sr-stage-title">المرحلة الأولى — ماذا ترى في الرسمين؟</h3>' +
        '<fieldset class="sr-fieldset">' +
          '<legend class="sr-question">قبل معرفة أي شيء عن مصدر البيانات، ماذا يمكنك قوله من الرسمين؟</legend>' +
          '<div class="sr-options">' +
            renderOptions("sr-q1", Q1_OPTIONS, state.q1Selected, state.q1Checked, "rise") +
          "</div>" +
        "</fieldset>" +
        (!state.q1Checked
          ? '<div class="sr-actions"><button type="button" class="btn btn-primary" id="sr-check-1">تحقق من إجابتي</button></div>'
          : "") +
        q1Feedback +
      "</div>" +
      stage2Html;

    bindEvents();
  }

  function bindEvents() {
    Array.prototype.forEach.call(stage.querySelectorAll('input[name="sr-q1"]'), function (input) {
      input.addEventListener("change", function () {
        state.q1Selected = input.value;
        state.q1Error = false;
        var warn = stage.querySelector("#sr-stage-1 .sr-inline-warn");
        if (warn) warn.remove();
      });
    });

    var check1 = document.getElementById("sr-check-1");
    if (check1) {
      check1.addEventListener("click", function () {
        if (!state.q1Selected) {
          state.q1Error = true;
          render();
          announce("اختر إحدى الإجابات أولًا.");
          var firstRadio = stage.querySelector('input[name="sr-q1"]');
          if (firstRadio) firstRadio.focus();
          return;
        }
        state.q1Checked = true;
        state.q1Error = false;
        render();
        var ok = state.q1Selected === "rise";
        announce(
          (ok ? "إجابة صحيحة. " : "إجابة غير صحيحة. الإجابة الصحيحة: يظهر ارتفاع في معدل العدّ المعروض في الرسمين. ") +
          "التشابه يصف شكل القراءتين. معرفة مصدر البيانات وسبب الارتفاع وهوية المادة تحتاج إلى معلومات أخرى."
        );
        var revealBtn = document.getElementById("sr-reveal-btn");
        if (revealBtn) revealBtn.focus();
      });
    }

    var revealBtn = document.getElementById("sr-reveal-btn");
    if (revealBtn) {
      revealBtn.addEventListener("click", function () {
        state.infoRevealed = true;
        render();
        announce("ظهرت المعلومة الإضافية من السجل والمرحلة الثانية من التمرين.");
        var storyBox = document.getElementById("sr-story-box");
        if (storyBox) {
          storyBox.classList.add("is-just-revealed");
          storyBox.focus();
        }
      });
    }

    Array.prototype.forEach.call(stage.querySelectorAll('input[name="sr-q2"]'), function (input) {
      input.addEventListener("change", function () {
        state.q2Selected = input.value;
        state.q2Error = false;
        var warn = stage.querySelector("#sr-stage-2 .sr-inline-warn");
        if (warn) warn.remove();
      });
    });

    var check2 = document.getElementById("sr-check-2");
    if (check2) {
      check2.addEventListener("click", function () {
        if (!state.q2Selected) {
          state.q2Error = true;
          render();
          announce("اختر إحدى الإجابات أولًا.");
          var firstRadio = stage.querySelector('input[name="sr-q2"]');
          if (firstRadio) firstRadio.focus();
          return;
        }
        state.q2Checked = true;
        state.q2Error = false;
        render();
        var ok = state.q2Selected === "chart_a";
        announce(
          (ok ? "إجابة صحيحة. " : "إجابة غير صحيحة. الإجابة الصحيحة: الرسم أ فقط، لأن السجل يربطه بالقراءة المسجّلة أثناء الموقف. ") +
          Q2_EXPLAINS[state.q2Selected] +
          " ظهرت الخلاصة القصيرة."
        );
        var retryBtn = document.getElementById("sr-retry");
        if (retryBtn) retryBtn.focus();
      });
    }

    var retryBtn = document.getElementById("sr-retry");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        state.q1Selected = null;
        state.q1Checked = false;
        state.q1Error = false;
        state.infoRevealed = false;
        state.q2Selected = null;
        state.q2Checked = false;
        state.q2Error = false;
        render();
        announce("أُعيد التمرين إلى المرحلة الأولى وأُخفيت المعلومة الإضافية.");
        var firstQ1 = stage.querySelector('input[name="sr-q1"]');
        if (firstQ1) firstQ1.focus();
      });
    }
  }

  render();
})();
