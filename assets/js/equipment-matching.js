/* ==========================================================
   نشاط تفاعلي: ما الجهاز الأنسب لهذه المهمة؟ (الدرس الثاني)
   مبني على بيانات جدول ACE Scanner_٢٠٢٦١٢٠٦.pdf (الصفحة 7) كما وردت.
   ========================================================== */
(function () {
  var root = document.getElementById("tm-app");
  if (!root) return;

  var DEVICES = [
    { id: "packeye", name: "PackEye", clipped: false },
    { id: "i1000-spir", name: "I-1000/SPIR-Ace", clipped: false },
    { id: "rg2000-sg2r", name: "RG 2000 SG-2R", clipped: false },
    { id: "radeye-er", name: "RadEye ER", clipped: false },
    { id: "microsievert", name: "MicroSievert", clipped: false },
    { id: "radiagem-2000", name: "Radiagem 2000", clipped: false },
    { id: "sab-100", name: "SAB-100", clipped: false },
    { id: "sabg-15", name: "SABG-15", clipped: false },
    { id: "tele-sttc", name: "TELE-STTC", clipped: false },
    { id: "ion-chamber", name: "Ion Chamber", clipped: false }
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

  function clearEl(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function render() {
    var sc = SCENARIOS[currentIdx];
    clearEl(stage);

    var tabs = document.createElement("div");
    tabs.className = "tm-scenarios";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "اختر المهمة");

    SCENARIOS.forEach(function (item, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tm-scenario-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === currentIdx ? "true" : "false");
      btn.textContent = item.title;
      btn.addEventListener("click", function () {
        currentIdx = idx;
        selected = {};
        checked = false;
        render();
        if (live) live.textContent = "تم اختيار " + item.title;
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

    DEVICES.forEach(function (dev) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tm-device-btn";
      var isSel = !!selected[dev.id];
      var isExp = sc.expected.indexOf(dev.id) !== -1;
      btn.setAttribute("aria-pressed", isSel ? "true" : "false");

      if (checked) {
        if (isSel && isExp) btn.classList.add("is-correct");
        else if (isSel && !isExp) btn.classList.add("is-wrong");
        else if (!isSel && isExp) btn.classList.add("is-missed");
      }

      var labelSpan = document.createElement("span");
      labelSpan.setAttribute("dir", "ltr");
      labelSpan.textContent = dev.name;
      btn.appendChild(labelSpan);

      if (dev.clipped) {
        var tag = document.createElement("span");
        tag.className = "tm-clipped";
        tag.textContent = "صف مقصوص جزئيًا";
        btn.appendChild(tag);
      }

      btn.addEventListener("click", function () {
        selected[dev.id] = !selected[dev.id];
        checked = false;
        render();
      });
      grid.appendChild(btn);
    });
    stage.appendChild(grid);

    var actions = document.createElement("div");
    actions.className = "tm-actions";

    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "btn btn-primary";
    checkBtn.textContent = "تحقق من الاختيار";
    checkBtn.addEventListener("click", function () {
      checked = true;
      render();
      if (live) live.textContent = "تم التحقق من الإجابة.";
    });

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn-outline";
    resetBtn.textContent = "إعادة تعيين";
    resetBtn.addEventListener("click", function () {
      selected = {};
      checked = false;
      render();
      if (live) live.textContent = "تم مسح الاختيارات.";
    });

    actions.appendChild(checkBtn);
    actions.appendChild(resetBtn);
    stage.appendChild(actions);

    if (checked) {
      var chosenIds = Object.keys(selected).filter(function (k) { return selected[k]; });
      var allMatch =
        chosenIds.length === sc.expected.length &&
        sc.expected.every(function (id) { return !!selected[id]; });

      var fb = document.createElement("div");
      fb.className = "tm-feedback " + (allMatch ? "is-ok" : "is-warn");
      fb.setAttribute("role", "status");

      var title = document.createElement("p");
      title.innerHTML = allMatch
        ? "<strong>إجابة مطابقة تمامًا للجدول المصدري.</strong>"
        : "<strong>تحتاج المراجعة:</strong> القائمتان الخضراء والصفراء توضّحان الأجهزة المطابقة في الجدول، والحمراء غير المطابقة لهذه المهمة.";

      var exp = document.createElement("p");
      exp.textContent = sc.explain;

      var note = document.createElement("p");
      note.textContent = "تنبيه: هذا الجدول مقارنة تعليمية مصدرية فقط، وليس بديلًا عن دليل الجهاز أو إجراءات الجهة المختصة؛ فاختيار الجهاز يعتمد على المهمة ونوع الإشعاع ومواصفات الجهاز ومعايرته.";

      fb.appendChild(title);
      fb.appendChild(exp);
      fb.appendChild(note);
      stage.appendChild(fb);
    }
  }

  render();
})();
