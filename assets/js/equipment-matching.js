/* ==========================================================
   نشاط تفاعلي: ما الجهاز الأنسب لهذه المهمة؟ (الدرس الثاني)
   مبني على بيانات جدول «Equipment Categories and Applications» (اللوحة 3/7)
   ضمن شرائح تدريبية مطبوعة تحمل شعارات US DOE / NNSA — Office of Radiological Security (ORS)
   (لم يُعثر على رابط رسمي لها، ودون عنوان وثيقة جامعة).
   ========================================================== */
(function () {
  var root = document.getElementById("tm-app");
  if (!root) return;

  var DEVICES = [
    { id: "packeye", name: "PackEye" },
    { id: "i1000-spir", name: "I-1000/SPIR-Ace" },
    { id: "rg2000-sg2r", name: "RG 2000 SG-2R" },
    { id: "radeye-er", name: "RadEye ER" },
    { id: "microsievert", name: "MicroSievert" },
    { id: "radiagem-2000", name: "Radiagem 2000" },
    { id: "sab-100", name: "SAB-100" },
    { id: "sabg-15", name: "SABG-15" },
    { id: "tele-sttc", name: "TELE-STTC" },
    { id: "ion-chamber", name: "Ion Chamber" }
  ];

  var SCENARIOS = [
    {
      id: "search-gamma",
      title: "1. البحث عن إشعاع غاما",
      prompt: "المهمة: مسح أولي للبحث والكشف (Search / Find) عن مصدر غاما (Gamma). اختر جميع الأجهزة التي يضع عليها الجدول علامة صح في عمودَي Gamma وSearch:",
      expected: ["packeye", "i1000-spir", "rg2000-sg2r", "microsievert"],
      explain: "في جدول المصدر (Equipment Categories and Applications)، يضع الجدول علامة صح في عمودَي Gamma وSearch لأربعة أجهزة: PackEye وI-1000/SPIR-Ace وRG 2000 SG-2R وMicroSievert."
    },
    {
      id: "search-neutron",
      title: "2. الكشف عن النيوترونات",
      prompt: "المهمة: البحث والكشف (Search) عن إشعاع النيوترونات (Neutron). اختر الأجهزة التي يضع عليها الجدول علامة صح في عمودَي Neutron وSearch:",
      expected: ["packeye", "i1000-spir"],
      explain: "في جدول المصدر، الجهازان اللذان يحملان علامة صح في عمود Neutron وعمود Search هما: PackEye وI-1000/SPIR-Ace."
    },
    {
      id: "localize-gamma",
      title: "3. تحديد موقع مصدر غاما",
      prompt: "المهمة: تحديد الموقع الدقيق (Localization / Localize) لمصدر غاما (Gamma). اختر جميع الأجهزة التي يضع عليها الجدول علامة صح في عمودَي Gamma وLocalization:",
      expected: ["i1000-spir", "rg2000-sg2r", "radeye-er", "radiagem-2000", "tele-sttc"],
      explain: "في جدول المصدر، تحمل خمسة أجهزة علامة صح في عمودَي Gamma وLocalization: I-1000/SPIR-Ace وRG 2000 SG-2R وRadEye ER وRadiagem 2000 وTELE-STTC."
    },
    {
      id: "identify",
      title: "4. التعرّف على النظير",
      prompt: "المهمة: التعرّف على النظير المشع (Identification / Identify). اختر الجهاز الذي يضع عليه الجدول علامة صح في عمود Identification:",
      expected: ["i1000-spir"],
      explain: "في جدول المصدر، الجهاز الوحيد الذي يحمل علامة صح في عمود Identification هو I-1000/SPIR-Ace."
    },
    {
      id: "contamination-ab",
      title: "5. قياسات التلوّث (ألفا وبيتا)",
      prompt: "المهمة: قياسات التلوث الإشعاعي (Contamination Measurements) لإشعاعَي ألفا (Alpha) وبيتا (Beta). اختر الأجهزة المطابقة في الجدول:",
      expected: ["sab-100", "sabg-15"],
      explain: "في جدول المصدر، يحمل الجهازان SAB-100 وSABG-15 علامة صح في أعمدة Alpha وBeta وContamination Measurements (كما يحمل SABG-15 علامة صح في Gamma أيضًا)."
    },
    {
      id: "doserate-bg",
      title: "6. قياس معدل الجرعة (بيتا وغاما)",
      prompt: "المهمة: قياسات معدل الجرعة (Dose Rate Measurements) مع تغطية بيتا (Beta) وغاما (Gamma) معًا. اختر الجهاز المطابق في الجدول:",
      expected: ["ion-chamber"],
      explain: "في جدول المصدر (ص7)، Ion Chamber هو الصف الذي يحمل علامة صح في أعمدة Beta وGamma وDose Rate Measurements."
    }
  ];

  var stage = document.getElementById("tm-stage");
  var live = document.getElementById("tm-live");
  if (!stage) return;

  var currentIdx = 0;
  var selected = {};
  var checked = false;
  var deviceButtons = {};
  var liveTimer = null;

  /* القرار (التركيز): أي إجراء يعيد بناء الواجهة يُعيد التركيز بعدها إلى العنصر نفسه
     عبر data-key، فلا يقفز التركيز إلى بداية الصفحة. وبعد «تحقق» يبقى التركيز على الزر
     نفسه (متوقَّع لمستخدم لوحة المفاتيح)، ويُعلَن الملخص عبر #tm-live الموجودة مسبقًا،
     فلا قراءة مزدوجة ولا نقل للتركيز إلى كتلة النتيجة. */

  function clearEl(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function announce(text) {
    if (!live) return;
    /* تفريغ ثم كتابة بعد لحظة ليُعلَن النص حتى لو تكرر حرفيًا */
    live.textContent = "";
    if (liveTimer) clearTimeout(liveTimer);
    liveTimer = setTimeout(function () { live.textContent = text; }, 40);
  }

  function nameOf(id) {
    for (var i = 0; i < DEVICES.length; i++) if (DEVICES[i].id === id) return DEVICES[i].name;
    return id;
  }

  /* نتيجة التحقق للمهمة الحالية */
  function evaluate() {
    var sc = SCENARIOS[currentIdx];
    var chosen = DEVICES.map(function (d) { return d.id; }).filter(function (id) { return !!selected[id]; });
    var correct = chosen.filter(function (id) { return sc.expected.indexOf(id) !== -1; });
    var wrong = chosen.filter(function (id) { return sc.expected.indexOf(id) === -1; });
    var missed = sc.expected.filter(function (id) { return !selected[id]; });
    return {
      chosen: chosen,
      correct: correct,
      wrong: wrong,
      missed: missed,
      allMatch: wrong.length === 0 && missed.length === 0
    };
  }

  function names(ids) {
    return ids.map(nameOf).join("، ");
  }

  function summaryText(r) {
    var total = SCENARIOS[currentIdx].expected.length;
    if (r.allMatch) return "إجابة مطابقة تمامًا للجدول المصدري.";
    if (!r.chosen.length) return "لم تختر أي جهاز. المطلوب " + total + " من الأجهزة.";
    var parts = ["أصبت " + r.correct.length + " من " + total];
    if (r.wrong.length) parts.push("غير مطابق: " + names(r.wrong));
    if (r.missed.length) parts.push("مطلوب لم تختره: " + names(r.missed));
    return parts.join("؛ ") + ".";
  }

  function markFor(state) {
    var span = document.createElement("span");
    span.className = "tm-mark";
    var glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden", "true");
    var text = document.createElement("span");
    if (state === "correct") { glyph.textContent = "✓ "; text.textContent = "مطابق"; }
    else if (state === "wrong") { glyph.textContent = "✗ "; text.textContent = "غير مطابق"; }
    else { glyph.textContent = "← "; text.textContent = "مطلوب لم تختره"; }
    span.appendChild(glyph);
    span.appendChild(text);
    return span;
  }

  function render(focusKey) {
    var sc = SCENARIOS[currentIdx];
    clearEl(stage);
    deviceButtons = {};

    /* أزرار اختيار المهمة: أزرار عادية داخل مجموعة (لا أدوار tab، فلا لوحة تبويب مطلوبة) */
    var tabs = document.createElement("div");
    tabs.className = "tm-scenarios";
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "اختر المهمة");

    SCENARIOS.forEach(function (item, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tm-scenario-btn";
      btn.setAttribute("data-key", "sc:" + idx);
      if (idx === currentIdx) btn.setAttribute("aria-current", "true");
      btn.textContent = item.title;
      btn.addEventListener("click", function () {
        currentIdx = idx;
        selected = {};
        checked = false;
        render("sc:" + idx);
        announce("تم اختيار " + item.title + ". " + SCENARIOS[idx].prompt);
      });
      tabs.appendChild(btn);
    });
    stage.appendChild(tabs);

    var promptBox = document.createElement("div");
    promptBox.className = "tm-prompt-box";
    var p = document.createElement("p");
    p.textContent = sc.prompt;
    promptBox.appendChild(p);
    stage.appendChild(promptBox);

    var grid = document.createElement("div");
    grid.className = "tm-device-grid";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "قائمة الأجهزة من الجدول المصدري");

    var result = checked ? evaluate() : null;

    DEVICES.forEach(function (dev) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tm-device-btn";
      btn.setAttribute("data-key", "dev:" + dev.id);
      btn.setAttribute("aria-pressed", selected[dev.id] ? "true" : "false");

      var labelSpan = document.createElement("span");
      labelSpan.setAttribute("dir", "ltr");
      labelSpan.textContent = dev.name;
      btn.appendChild(labelSpan);

      if (result) {
        var isSel = !!selected[dev.id];
        var isExp = sc.expected.indexOf(dev.id) !== -1;
        var state = null;
        if (isSel && isExp) state = "correct";
        else if (isSel && !isExp) state = "wrong";
        else if (!isSel && isExp) state = "missed";
        if (state) {
          btn.classList.add("is-" + state);
          btn.appendChild(markFor(state));
        }
      }

      btn.addEventListener("click", function () {
        selected[dev.id] = !selected[dev.id];
        if (checked) {
          /* تغيير الاختيار بعد التحقق يمسح النتيجة السابقة */
          checked = false;
          render("dev:" + dev.id);
        } else {
          /* تحديث موضعي: لا إعادة بناء، فيبقى التركيز والإعلان الأصلي لحالة الزر */
          btn.setAttribute("aria-pressed", selected[dev.id] ? "true" : "false");
        }
      });
      deviceButtons[dev.id] = btn;
      grid.appendChild(btn);
    });
    stage.appendChild(grid);

    var actions = document.createElement("div");
    actions.className = "tm-actions";

    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "btn btn-primary";
    checkBtn.setAttribute("data-key", "check");
    checkBtn.textContent = "تحقق من الاختيار";
    checkBtn.addEventListener("click", function () {
      checked = true;
      render("check");
      announce(summaryText(evaluate()));
    });

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn-outline";
    resetBtn.setAttribute("data-key", "reset");
    resetBtn.textContent = "إعادة تعيين";
    resetBtn.addEventListener("click", function () {
      selected = {};
      checked = false;
      render("reset");
      announce("تم مسح الاختيارات.");
    });

    actions.appendChild(checkBtn);
    actions.appendChild(resetBtn);
    stage.appendChild(actions);

    if (result) {
      /* كتلة نتيجة عادية (بلا role=status): الإعلان يتم عبر #tm-live الموجودة مسبقًا */
      var fb = document.createElement("div");
      fb.className = "tm-feedback " + (result.allMatch ? "is-ok" : "is-warn");

      var title = document.createElement("p");
      var strong = document.createElement("strong");
      strong.textContent = result.allMatch
        ? "إجابة مطابقة تمامًا للجدول المصدري."
        : "تحتاج المراجعة: " + summaryText(result);
      title.appendChild(strong);
      fb.appendChild(title);

      if (!result.allMatch) {
        var legend = document.createElement("p");
        legend.textContent =
          "الأجهزة المعلَّمة بـ ✓ مطابقة للجدول، والمعلَّمة بـ ✗ غير مطلوبة لهذه المهمة، والمعلَّمة بـ ← مطلوبة ولم تخترها.";
        fb.appendChild(legend);
      }

      var exp = document.createElement("p");
      exp.textContent = sc.explain;
      fb.appendChild(exp);

      var note = document.createElement("p");
      note.textContent = "تنبيه: هذا الجدول مقارنة تعليمية مصدرية فقط، وليس بديلًا عن دليل الجهاز أو إجراءات الجهة المختصة؛ فاختيار الجهاز يعتمد على المهمة ونوع الإشعاع ومواصفات الجهاز ومعايرته.";
      fb.appendChild(note);
      stage.appendChild(fb);
    }

    if (focusKey) {
      var target = stage.querySelector('[data-key="' + focusKey + '"]');
      if (target && target.focus) target.focus({ preventScroll: true });
    }
  }

  render();
})();
