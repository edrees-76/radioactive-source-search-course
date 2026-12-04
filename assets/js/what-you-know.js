(function () {
  "use strict";

  var stage = document.getElementById("wyk-stage");
  var liveEl = document.getElementById("wyk-live");
  if (!stage || !liveEl) return;

  var SCENARIO = "في مثال تدريبي، أطلق الكاشف تنبيهًا وعرض معدل عدّ أعلى من القراءة السابقة. لم تعرض الشاشة اسم أي نظير.";

  var ITEMS = [
    {
      statement: "أطلق الكاشف تنبيهًا.",
      answer: "observation",
      answerLabel: "ملاحظة",
      explain: "وصف الموقف يذكر أن الكاشف أطلق تنبيهًا."
    },
    {
      statement: "الكاشف أصبح أقرب إلى مصدر مشع.",
      answer: "inference",
      answerLabel: "استنتاج يحتاج إلى تحقق",
      explain: "تغيّر معدل العدّ وحده لا يبيّن سبب تغيّره."
    },
    {
      statement: "عرضت الشاشة معدل عدّ أعلى من القراءة السابقة.",
      answer: "observation",
      answerLabel: "ملاحظة",
      explain: "العبارة تصف ما عرضه الجهاز مباشرة."
    },
    {
      statement: "نعرف نوع النظير الذي سبّب التنبيه.",
      answer: "inference",
      answerLabel: "استنتاج يحتاج إلى تحقق",
      explain: "الموقف لم يذكر اسم نظير، والتنبيه وحده لا يحدد هويته."
    }
  ];

  var state = {
    index: 0,
    score: 0,
    chosen: null,
    results: []
  };

  // تفريغ المنطقة الحية ثم تعيين النص بعد مهلة قصيرة، حتى تُعلَن الرسالة المكررة من جديد
  var announceTimer = null;
  function announce(text) {
    if (announceTimer) clearTimeout(announceTimer);
    liveEl.textContent = "";
    announceTimer = setTimeout(function () {
      announceTimer = null;
      liveEl.textContent = text;
    }, 50);
  }

  function renderQuestion() {
    var item = ITEMS[state.index];
    var isAnswered = state.chosen !== null;
    var isCorrect = isAnswered && state.chosen === item.answer;
    var isLast = state.index === ITEMS.length - 1;

    var obsClass = "wyk-choice-btn";
    var infClass = "wyk-choice-btn";
    if (isAnswered) {
      if (item.answer === "observation") obsClass += " is-right";
      if (item.answer === "inference") infClass += " is-right";
      if (state.chosen === "observation") {
        obsClass += " is-selected" + (isCorrect ? "" : " is-wrong");
      }
      if (state.chosen === "inference") {
        infClass += " is-selected" + (isCorrect ? "" : " is-wrong");
      }
    }

    var feedbackHtml = "";
    if (isAnswered) {
      var verdictText = isCorrect
        ? "تصنيف صحيح"
        : "تصنيف غير صحيح — الصحيح: " + item.answerLabel;
      feedbackHtml =
        '<div class="wyk-feedback ' + (isCorrect ? "is-ok" : "is-err") + '">' +
          '<p class="wyk-verdict">' + verdictText + "</p>" +
          '<p class="wyk-explain">' + item.explain + "</p>" +
        "</div>" +
        '<div class="wyk-actions">' +
          '<button type="button" class="btn btn-primary" id="wyk-next">' + (isLast ? "عرض النتيجة" : "العبارة التالية") + "</button>" +
        "</div>";
    }

    stage.innerHTML =
      '<div class="wyk-top">' +
        '<span class="wyk-progress" id="wyk-progress">العبارة ' + (state.index + 1) + " من " + ITEMS.length + "</span>" +
        '<span class="edu-badge">مثال تدريبي</span>' +
      "</div>" +
      '<div class="wyk-scenario">' +
        '<span class="wyk-scenario-label">الموقف:</span>' +
        SCENARIO +
      "</div>" +
      '<div class="wyk-statement" id="wyk-statement">' +
        "«" + item.statement + "»" +
      "</div>" +
      '<div class="wyk-choices" role="group" aria-labelledby="wyk-statement">' +
        '<button type="button" class="' + obsClass + '" data-choice="observation"' + (isAnswered ? " disabled" : "") + ">ملاحظة</button>" +
        '<button type="button" class="' + infClass + '" data-choice="inference"' + (isAnswered ? " disabled" : "") + ">استنتاج يحتاج إلى تحقق</button>" +
      "</div>" +
      feedbackHtml;

    Array.prototype.forEach.call(stage.querySelectorAll("[data-choice]"), function (btn) {
      btn.addEventListener("click", function () {
        if (state.chosen !== null) return;
        state.chosen = btn.dataset.choice;
        var ok = state.chosen === item.answer;
        if (ok) state.score += 1;
        state.results.push({ statement: item.statement, answerLabel: item.answerLabel, ok: ok });
        renderQuestion();
        var msg = (ok ? "تصنيف صحيح. " : "تصنيف غير صحيح. الصحيح: " + item.answerLabel + ". ") + item.explain;
        announce(msg);
        var nextBtn = document.getElementById("wyk-next");
        if (nextBtn) nextBtn.focus();
      });
    });

    var nextBtn = document.getElementById("wyk-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        state.index += 1;
        state.chosen = null;
        if (state.index < ITEMS.length) {
          announce("");
          renderQuestion();
          var firstChoice = stage.querySelector("[data-choice]");
          if (firstChoice) firstChoice.focus();
        } else {
          renderSummary();
          var retryBtn = document.getElementById("wyk-retry");
          if (retryBtn) retryBtn.focus();
        }
      });
    }
  }

  function renderSummary() {
    var listHtml = '<ul class="wyk-summary-list">';
    ITEMS.forEach(function (item, idx) {
      var res = state.results[idx];
      var statusText = res && res.ok ? "إجابتك صحيحة" : "تحتاج مراجعة";
      listHtml +=
        "<li>" +
          "<div><strong>" + (idx + 1) + ". «" + item.statement + "»</strong></div>" +
          '<div style="margin-top:.25rem">التصنيف الصحيح: <span class="wyk-tag">' + item.answerLabel + '</span> · <span style="color:var(--ink-soft)">' + statusText + "</span></div>" +
        "</li>";
    });
    listHtml += "</ul>";

    stage.innerHTML =
      '<div class="wyk-summary-score">' +
        '<div><div style="font-size:.9rem;color:#cfe3e2">نتيجتك في التمرين</div><div class="wyk-score-num">' + state.score + " من " + ITEMS.length + "</div></div>" +
        '<div style="font-size:.94rem;color:#e6f1f1">التمييز بين ما سجّله الجهاز وما يحتاج إلى تحقق يحميك من التسرّع في التفسير.</div>' +
      "</div>" +
      listHtml +
      '<div class="wyk-actions">' +
        '<button type="button" class="btn btn-outline" id="wyk-retry">أعد التمرين</button>' +
      "</div>";

    announce("انتهى التمرين. نتيجتك " + state.score + " من " + ITEMS.length + ".");

    document.getElementById("wyk-retry").addEventListener("click", function () {
      state.index = 0;
      state.score = 0;
      state.chosen = null;
      state.results = [];
      announce("أُعيد التمرين. العبارة 1 من " + ITEMS.length + ".");
      renderQuestion();
      var firstChoice = stage.querySelector("[data-choice]");
      if (firstChoice) firstChoice.focus();
    });
  }

  renderQuestion();
})();
