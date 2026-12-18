(function () {
  "use strict";

  var root = document.getElementById("detector-reader");
  if (!root) return;

  // أبعاد صور الأجهزة: تمنع قفز الصفحة عند تحميلها (يتحقق منها tests/static.spec.js)
  var IMG_SIZE = {
    "inspector-1000.jpg": [695, 521],
    "ludlum-2224-1.jpg": [376, 248],
    "ludlum-43-10-1.jpg": [696, 556],
    "packeye.jpg": [446, 334],
    "radeye-prd-er.jpg": [489, 367],
    "radiagem-2000.jpg": [683, 513],
    "sab-100.jpg": [540, 405],
    "sabg-15.jpg": [243, 181],
    "sg-2r.jpg": [362, 272],
    "spir-ace.jpg": [373, 280],
    "tele-sttc.jpg": [621, 465]
  };
  function imgSizeAttrs(src) {
    var d = IMG_SIZE[src.split("/").pop()];
    return d ? ' width="' + d[0] + '" height="' + d[1] + '"' : "";
  }

  var DEVICES = [
    {
      id: "radeye-prd-er",
      category: "standalone",
      tagLabel: "",
      name: "RadEye PRD-ER",
      model: "RadEye PRD-ER (Thermo Fisher Scientific)",
      kindLabel: "جهاز مستقل · كاشف إشعاع شخصي (PRD)",
      hostDevice: null,
      image: "../assets/img/devices/radeye-prd-er.jpg",
      imageAlt: "صورة جهاز RadEye PRD-ER، كاشف شخصي أصفر صغير بشاشة وأزرار",
      brief: "كاشف إشعاع شخصي يُرتدى باستمرار أثناء البحث للتنبيه عند ارتفاع مستويات غاما، ويُستخدم أداة بحث ثانوية.",
      hasDocumentedReadings: true,
      readings: [
        { title: "معدل العدّ (<bdi dir=\"ltr\">cps</bdi>)", desc: "يعني عدد العدّات التي يسجلها الكاشف في الثانية؛ وهو النمط المعتمد أثناء البحث عن المصادر." },
        { title: "معدل الجرعة (<bdi dir=\"ltr\">µSv/hr</bdi> أو <bdi dir=\"ltr\">mSv/hr</bdi>)", desc: "يعرض تقديرًا لمعدل الجرعة في المنطقة المحيطة عند التبديل إلى عرض المعلومات (<bdi dir=\"ltr\">Info</bdi>)." },
        { title: "المستوى النسبي (<bdi dir=\"ltr\">0</bdi> إلى <bdi dir=\"ltr\">9</bdi>) والجرعة المتراكمة", desc: "يعرض شريطًا/مؤشرًا نسبيًا من <bdi dir=\"ltr\">0</bdi> إلى <bdi dir=\"ltr\">9</bdi> لشدة الإشعاع، ويتتبع الجرعة المتراكمة." },
        { title: "مؤشر تمييز الخلفية (<bdi dir=\"ltr\">NBR</bdi>)", desc: "يعطي إشارة إرشادية أولية لنوع الطاقة عند التنبيه (منخفضة الطاقة، أو متوازنة، أو عالية الطاقة فوق <bdi dir=\"ltr\">600 keV</bdi>)." }
      ],
      verifyNote: "ظهور ارتفاع في القراءة أو مؤشر NBR ينبّهك إلى وجود إشعاع مرتفع نسبيًا، لكنه لا يحدد وحدَه أن المسافة آمنة ولا يثبت هوية النظير؛ التحقق يكون بجهاز تحديد النظائر (RID) وباتباع إجراءات الجهة المختصة.",
      interactive: {
        type: "modes",
        modes: [
          { id: "cps", label: "معدل العدّ (cps)", value: "125 cps", note: "في هذا المثال، سجّل الكاشف عدّات أكثر في الثانية. هذه القراءة وحدها لا تبيّن سبب الارتفاع." },
          { id: "dose", label: "معدل الجرعة (µSv/hr)", value: "0.42 µSv/hr", note: "مثال افتراضي: تقدير لمعدل الجرعة في موضع الكاشف." },
          { id: "level", label: "المستوى النسبي (0–9)", value: "Level 3 / 9", note: "مثال افتراضي: مؤشر نسبي متدرج لمستوى الإشعاع المحيط." },
          { id: "nbr", label: "مؤشر NBR", value: "High Energy (> 600 keV)", note: "ظهور هذا المؤشر يرجّح طاقة عالية، ويحتاج تأكيد النظير إلى جهاز RID." }
        ]
      },
      sourceTitle: "دليل RadEye PRD-ER (03a) — نسخة معدّة للنشر",
      sourcePages: "ملف PDF ص7–11 (المطبوعة ص5–9)",
      refHref: "../assets/refs/03a-radeye-prd-er-guide-public.pdf",
      docHref: "../assets/docs/radeye-prd-er.pdf"
    },
    {
      id: "packeye",
      category: "standalone",
      tagLabel: "",
      name: "PackEye",
      model: "FHT 1377 GN-2 PackEye (Thermo Fisher Scientific)",
      kindLabel: "جهاز مستقل · حقيبة ظهر للبحث الأولي الواسع",
      hostDevice: null,
      image: "../assets/img/devices/packeye.jpg",
      imageAlt: "صورة حقيبة الظهر PackEye مع وحدة المؤشر المتصلة بها",
      brief: "حقيبة ظهر عالية الحساسية للبحث الواسع عن مصادر غاما والنيوترونات، وتساعد في تحديد اتجاه مصدر غاما.",
      hasDocumentedReadings: true,
      readings: [
        { title: "شريط غاما البرتقالي (<bdi dir=\"ltr\">γ</bdi> — <bdi dir=\"ltr\">0</bdi> إلى <bdi dir=\"ltr\">10</bdi> مصابيح)", desc: "لا تعرض وحدة المؤشرات أرقامًا؛ كل مصباح إضافي يعني ارتفاعًا مضاعفًا في شدة غاما التقريبية (من <bdi dir=\"ltr\">0–2</bdi> مصابيح في الخلفية الطبيعية)." },
        { title: "شريط النيوترونات الأزرق (<bdi dir=\"ltr\">n</bdi>)", desc: "يشير عدد المصابيح الزرقاء المضاءة إلى ارتفاع عدّات النيوترونات (<bdi dir=\"ltr\">cps</bdi>)." },
        { title: "مؤشرا <bdi dir=\"ltr\">art</bdi> (أحمر) و<bdi dir=\"ltr\">nat</bdi> (أخضر)", desc: "يمثلان تصنيفًا أوليًا بين مصدر اصطناعي (<bdi dir=\"ltr\">art</bdi>) أو مواد مشعة طبيعية (<bdi dir=\"ltr\">nat</bdi>)." }
      ],
      verifyNote: "إضاءة مؤشر art أو nat تصنيف إرشادي أولي من الجهاز؛ ويجب دائمًا التحقق من هوية المصدر الفعلي باستخدام جهاز تحديد النظائر (RID).",
      interactive: {
        type: "packeye",
        scenarios: [
          { id: "bg", label: "خلفية طبيعية", gammaLeds: 1, neutronLeds: 0, art: false, nat: true, gammaText: "قراءة خلفية معتادة", neutronText: "لا توجد عدّات نيوترونات", note: "ظهور 0–2 مصباح برتقالي أمر معتاد في الخلفية الطبيعية." },
          { id: "art", label: "ارتفاع مع مؤشر art", gammaLeds: 5, neutronLeds: 0, art: true, nat: false, gammaText: "ارتفاع واضح في غاما", neutronText: "لا توجد عدّات نيوترونات", note: "يضيء مؤشر art الأحمر؛ ويحتاج تأكيد نوع النظير إلى فحص بجهاز RID." },
          { id: "norm", label: "ارتفاع مع مؤشر nat", gammaLeds: 4, neutronLeds: 0, art: false, nat: true, gammaText: "ارتفاع متوسط في غاما", neutronText: "لا توجد عدّات نيوترونات", note: "يضيء مؤشر nat الأخضر كإشارة أولية لخلفية طبيعية مرتفعة (NORM)، ويُتحقق منها بـ RID." }
        ]
      },
      sourceTitle: "دليل حقيبة الظهر PackEye (03c)",
      sourcePages: "ملف PDF ص9–12 (المطبوعة ص7–10)",
      refHref: "../assets/refs/03c-packeye-guide.pdf",
      docHref: "../assets/docs/packeye.pdf"
    },
    {
      id: "radiagem-2000",
      category: "standalone",
      tagLabel: "",
      name: "Radiagem 2000",
      model: "Radiagem 2000 (Mirion Technologies / Canberra)",
      kindLabel: "جهاز مستقل · جهاز مسح ومقياس معدل الجرعة",
      hostDevice: null,
      image: "../assets/img/devices/radiagem-2000.jpg",
      imageAlt: "صورة جهاز Radiagem 2000 بشاشته الخضراء وأزراره الحمراء",
      brief: "جهاز مسح محمول يقيس معدل جرعة غاما بكاشفه الداخلي، ويعمل وحدةَ قاعدة تتعرّف تلقائيًا على المجسات الخارجية وتعرض قراءاتها.",
      hasDocumentedReadings: true,
      readings: [
        { title: "معدل الجرعة (<bdi dir=\"ltr\">µSv/hr</bdi> أو <bdi dir=\"ltr\">mSv/h</bdi>)", desc: "القراءة الأساسية للجهاز وحده، وتوضح معدل مكافئ جرعة غاما في نقطة القياس (<a href=\"../glossary#ambient-dose-equivalent\">انظر: الكميات التشغيلية في القاموس</a>)." },
        { title: "الجرعة المتراكمة (<bdi dir=\"ltr\">µSv</bdi> أو <bdi dir=\"ltr\">mSv</bdi>) وأعلى قراءة", desc: "تعرض إجمالي الجرعة منذ بدء التشغيل أو أعلى معدل جرعة سُجّل." },
        { title: "الرسم البياني اللوغاريتمي (<bdi dir=\"ltr\">0.1 – 1000</bdi>)", desc: "شريط بياني يساعد على ملاحظة تغيّر الشدة سريعًا أثناء تحريك الجهاز." },
        { title: "مؤشر نوع الإشعاع (<bdi dir=\"ltr\">α, β, γ, n</bdi>) ووحدة المجس", desc: "عند توصيل مجس خارجي تتبدل الوحدة تلقائيًا إلى وحدة القياس المناسبة للمجس." }
      ],
      verifyNote: "القراءة على الشاشة تعكس استجابة الكاشف أو المجس في موضعه الحالي، ولا تحدد نوع النظير المشع؛ تأكيد النوع وتقييم الخطر يتطلبان التحقق بالأداة المناسبة وإجراءات الفريق.",
      interactive: {
        type: "modes",
        modes: [
          { id: "rate", label: "معدل الجرعة", value: "0.14 µSv/hr", note: "مثال افتراضي: قراءة معدل جرعة غاما في وضع القياس الأساسي." },
          { id: "cum", label: "الجرعة المتراكمة", value: "1.80 µSv", note: "مثال افتراضي: إجمالي الجرعة المسجلة منذ بدء التشغيل." },
          { id: "bar", label: "الشريط البياني", value: "0.1 — [10] — 1000", note: "يساعد الشريط اللوغاريتمي على تتبّع الزيادة أو النقصان بصريًا أثناء المسح." }
        ]
      },
      sourceTitle: "دليل Radiagem 2000 والمجسات (03d) — نسخة معدّة للنشر",
      sourcePages: "ملف PDF ص6–11 وص17–19 (المطبوعة ص4–10 وص16–18)",
      refHref: "../assets/refs/03d-radiagem-2000-guide-public.pdf",
      docHref: "../assets/docs/radiagem-2000.pdf"
    },
    {
      id: "spir-ace",
      category: "standalone",
      tagLabel: "",
      name: "SPIR-Ace",
      model: "SPIR-Ace with GenieXPort (Mirion Technologies)",
      kindLabel: "جهاز مستقل · جهاز تحديد النظائر المشعة (RID)",
      hostDevice: null,
      image: "../assets/img/devices/spir-ace.jpg",
      imageAlt: "صورة جهاز SPIR-Ace لتحديد النظائر بشاشته الملونة",
      brief: "مطياف غاما محمول من المعدات الأولية في الدورة، يلتقط طيف أشعة غاما ويقارنه بمكتبة النظائر لاقتراح نوع النظير.",
      hasDocumentedReadings: false,
      readings: [
        { title: "النظير المرجّح وفئة المادة ومستوى الثقة", desc: "الموثّق في مواد الدورة أن الجهاز يعرض اسم النظير المقترح (مثل <bdi dir=\"ltr\">Co-60</bdi>)، وقد يعرض فئة المادة (مثل <bdi dir=\"ltr\">NORM</bdi>) ومستوى الثقة في التحديد." }
      ],
      verifyNote: "اقتراح النظير على الشاشة نتيجة تحليل طيفي تتأثر بالدروع والخلفية ومدة القياس؛ وقد يستلزم التحقق تمديد القياس أو استشارة جهة دعم فني متخصصة.",
      documentationGap: "لم تُوثَّق وحدات القراءة الرقمية أو تفاصيل عناصر الشاشة الخاصة بجهاز SPIR-Ace في الملفات المتاحة، إذ لا يتوفر دليل مستقل لهذا الجهاز ضمن مواد الدورة؛ والموثّق فقط هو مخرجات تحديد النظير والفئة ومستوى الثقة.",
      sourceTitle: "أساسيات معدات الكشف الإشعاعي (03)",
      sourcePages: "ملف PDF ص8–10 وص13 (المطبوعة ص6–8 وص11)",
      refHref: "../assets/refs/03-detection-fundamentals.pdf",
      docHref: "../assets/docs/spir-ace.pdf"
    },
    {
      id: "inspector-1000",
      category: "standalone",
      tagLabel: "",
      name: "Inspector 1000",
      model: "Inspector 1000 (Canberra)",
      kindLabel: "جهاز مستقل · محلل طيف محمول (مثال إضافي)",
      hostDevice: null,
      image: "../assets/img/devices/inspector-1000.jpg",
      imageAlt: "صورة جهاز Inspector 1000 بشاشة تعرض طيفًا ومجس أحمر في أعلاه",
      brief: "محلل طيف محمول لتحديد النظائر (يُذكر مثالًا إضافيًا في الدرس)، يعرض في وضع السهولة شاشة تحديد الموقع وشاشة التحديد والتعبير الكمي.",
      hasDocumentedReadings: true,
      readings: [
        { title: "شاشة تحديد الموقع (وضع السهولة)", desc: "عمود رأسي بألوان متدرجة (أخضر / أصفر / أحمر) يعرض تغيّر معدل العدّ أو معدل الجرعة عبر الزمن (اليسار أقدم، واليمين أحدث)." },
        { title: "شاشة التحديد والتعبير الكمي", desc: "تعرض قائمة النويدات المكتشفة وفئة المادة ومدى تطابق قمم الطيف مع المكتبة المخزّنة." },
        { title: "مؤشر الحالة (<bdi dir=\"ltr\">Idle</bdi> / <bdi dir=\"ltr\">Acquiring</bdi>)", desc: "يبيّن هل الجهاز في وضع الانتظار أم يجمع طيفًا للتحليل." }
      ],
      verifyNote: "ظهور اسم نويدة على الشاشة يمثّل أفضل تطابق مع المكتبة؛ وقد تتطلب المصادر المختلطة أو المحمية التحقق بإعادة القياس أو الدعم الفني المختص.",
      interactive: {
        type: "inspector",
        screens: [
          {
            id: "spectrum",
            btnLabel: "عرض الطيف",
            title: "عرض الطيف",
            badge: "طيف تعليمي افتراضي",
            pages: "ملف PDF ص19–20 (الترقيم مطابق لرقم الصفحة)",
            note: "تمثّل القمم نطاقات طاقة سجّل فيها الكاشف عدّات أكثر. يبيّن الدليل أن شاشة الطيف (وضع التحليل الطيفي) تتاح ضمن وضع تشغيل الخبير، بينما يقتصر وضع التشغيل السهل على تحديد الموقع والتعرّف على النويدات."
          },
          {
            id: "timeseries",
            btnLabel: "تغيّر معدل العدّ مع الزمن",
            title: "تغيّر معدل العدّ مع الزمن (تحديد الموقع)",
            badge: "مثال تعليمي",
            pages: "ملف PDF ص28 (الترقيم مطابق لرقم الصفحة)",
            cpsValue: "42.71 cps",
            cpsCaption: "قراءة من مثال الدليل — ص28",
            note: "يبيّن الرسم تغيّر القراءة مع مرور الزمن (اليسار أقدم واليمين أحدث) مع قراءة رقمية بوحدة cps، والقراءة وحدها لا تبيّن سبب التغيّر."
          },
          {
            id: "nuclides",
            btnLabel: "نتائج التعرّف على النظائر",
            title: "نتائج التعرّف على النظائر (التحديد والتعبير الكمّي)",
            badge: "بيانات افتراضية تعليمية",
            pages: "ملف PDF ص29 (الترقيم مطابق لرقم الصفحة)",
            rows: [
              { nuclide: "Co-60", category: "صناعي", match: "94%" },
              { nuclide: "Cs-137", category: "صناعي", match: "86%" },
              { nuclide: "K-40", category: "NORM (طبيعي)", match: "79%" }
            ],
            note: "درجة التطابق مع المكتبة تصف مدى توافق الطيف المقاس مع مرجع مخزّن في مكتبة الجهاز."
          }
        ]
      },
      sourceTitle: "دليل Inspector 1000",
      sourcePages: "ملف PDF ص19–20 وص28–29 (الترقيم مطابق لرقم الصفحة)",
      refHref: "../assets/refs/inspector-1000-guide.pdf",
      docHref: "../assets/docs/inspector-1000.pdf"
    },
    {
      id: "ludlum-2224-1",
      category: "standalone",
      tagLabel: "",
      name: "Ludlum Model 2224-1",
      model: "Ludlum Model 2224-1 (Ludlum Measurements)",
      kindLabel: "جهاز مستقل · مقياس معدل العدّ / العدّاد (ضمن منظومة عدّاد المسحات)",
      hostDevice: null,
      image: "../assets/img/devices/ludlum-2224-1.jpg",
      imageAlt: "صورة جهاز Ludlum Model 2224-1 بمقياسه التناظري وشاشته الرقمية ومفاتيح التحكم",
      brief: "وحدة القياس والعدّ التي ترتبط بعدّاد المسحات <bdi dir=\"ltr\">Ludlum 43-10-1</bdi> لعرض قراءات تلوث ألفا وبيتا المنخفض بوحدة <bdi dir=\"ltr\">cpm</bdi>.",
      hasDocumentedReadings: true,
      readings: [
        { title: "معدل العدّ (<bdi dir=\"ltr\">cpm</bdi>) على المقياس التناظري", desc: "يعني عدد العدّات التي يسجّلها الكاشف في الدقيقة الواحدة؛ فإذا قرأت <bdi dir=\"ltr\">120 cpm</bdi> فهذا يعادل <bdi dir=\"ltr\">2</bdi> عدّة في الثانية في المتوسط." },
        { title: "العدّ المتراكم على شاشة <bdi dir=\"ltr\">LCD</bdi> الرقمية (6 خانات)", desc: "يعرض إجمالي العدّات التي يجمعها الجهاز خلال زمن العدّ المحدد (مثل دقيقتين)؛ ويُقسم هذا المجموع على زمن العدّ لمعرفة معدل العدّ." },
        { title: "قناة العدّ (<bdi dir=\"ltr\">α</bdi> / <bdi dir=\"ltr\">β</bdi> / <bdi dir=\"ltr\">α+β</bdi>)", desc: "تحدد نوع الجسيمات المطلوب عدّها على المسحة، مع نغمة عالية لألفا ومنخفضة لبيتا." }
      ],
      verifyNote: "ظهور عدّات على الشاشة يشير إلى وجود استجابة إشعاعية على المسحة؛ ومقارنتها بمستوى الخلفية الطبيعية هي التي تؤكد وجود تلوث فعلي من عدمه.",
      interactive: {
        type: "modes",
        modes: [
          { id: "rate-cpm", label: "معدل العدّ (cpm)", value: "120 cpm", note: "مثال افتراضي: يعرض المقياس عدد العدّات في الدقيقة الواحدة (<bdi dir=\"ltr\">120 cpm = 2 cps</bdi>)." },
          { id: "accum-lcd", label: "العدّ المتراكم (LCD)", value: "240 counts (2 min)", note: "مثال افتراضي: تجمع شاشة <bdi dir=\"ltr\">LCD</bdi> إجمالي العدّات خلال دقيقتين؛ وبقسمة <bdi dir=\"ltr\">240 ÷ 2</bdi> نحصل على معدل عدّ قدره <bdi dir=\"ltr\">120 cpm</bdi>." }
        ]
      },
      sourceTitle: "دليل عدّاد المسحات Ludlum (03e)",
      sourcePages: "ملف PDF ص6–9 (المطبوعة ص4–7)",
      refHref: "../assets/refs/03e-ludlum-guide.pdf",
      docHref: null
    },
    {
      id: "sg-2r",
      category: "probe",
      tagLabel: "مجس",
      name: "SG-2R",
      model: "مجس SG-2R (Mirion Technologies / Canberra)",
      kindLabel: "مجس خارجي · مجس غاما NaI عالي الحساسية",
      hostDevice: "يُوصل بجهاز Radiagem 2000 (ويحوله إلى فئة المعدات الأولية)",
      image: "../assets/img/devices/sg-2r.jpg",
      imageAlt: "صورة جهاز Radiagem 2000 موصولًا بمجس غاما SG-2R الأبيض الطويل",
      brief: "مجس غاما عالي الحساسية بكاشف يوديد الصوديوم (<bdi dir=\"ltr\">NaI</bdi>) يُوصل بجهاز <bdi dir=\"ltr\">Radiagem 2000</bdi> للبحث الأولي وتحديد مواقع المصادر المحمية أو منخفضة النشاط.",
      hasDocumentedReadings: true,
      readings: [
        { title: "معدل العدّ (<bdi dir=\"ltr\">kcps</bdi> / <bdi dir=\"ltr\">cps</bdi>)", desc: "يعبر عن شدة استجابة المجس لأشعة غاما في الثانية (بآلاف العدّات عند الارتفاع، حتى 90 kcps)." },
        { title: "معدل الجرعة (<bdi dir=\"ltr\">µSv/h</bdi>)", desc: "يعرض معدل الجرعة المقاس عبر المجس على شاشة الوحدة الأساسية (نطاق المصنّع للمجس 0–50 µSv/h؛ وتتعارض وحدة القياس المذكورة في الدليل 03d ص12 [mSv/h] مع نشرة المصنّع)." }
      ],
      verifyNote: "ارتفاع قراءة المجس يوجّهك إلى موضع المصدر، لكنه لا يحدد هوية النظير (حتى مع تمييز الطاقة)؛ التحقق من النظير يتم بجهاز تحديد النظائر (RID).",
      interactive: {
        type: "modes",
        modes: [
          { id: "kcps", label: "معدل العدّ (kcps)", value: "2.40 kcps", note: "مثال افتراضي يظهر على شاشة <bdi dir=\"ltr\">Radiagem 2000</bdi> عند الاقتراب من مصدر غاما." },
          { id: "msv", label: "معدل الجرعة (µSv/h)", value: "18.0 µSv/h", note: "قراءة تعليمية افتراضية تمثّل قياسًا لحظيًا على شاشة الوحدة الأساسية (وتُعدّ مثال قراءة لا حدًّا للنطاق؛ إذ يبلغ نطاق مجس <bdi dir=\"ltr\">SG-2R</bdi> في نشرة المصنّع <bdi dir=\"ltr\">0–50 µSv/h</bdi>)." }
        ]
      },
      sourceTitle: "دليل Radiagem 2000 والمجسات (03d) — نسخة معدّة للنشر",
      sourcePages: "ملف PDF ص11–12 (المطبوعة ص10–11)",
      refHref: "../assets/refs/03d-radiagem-2000-guide-public.pdf",
      docHref: "../assets/docs/sg-2r.pdf"
    },
    {
      id: "sabg-15-plus",
      category: "probe",
      tagLabel: "مجس",
      name: "SABG-15+",
      model: "مجس SABG-15+ (Mirion Technologies / Canberra)",
      kindLabel: "مجس خارجي · مجس تلوث ألفا وبيتا وغاما («الفطيرة»)",
      hostDevice: "يُوصل بجهاز Radiagem 2000 مباشرة أو عبر كابل (معدات دعم)",
      image: "../assets/img/devices/sabg-15.jpg",
      imageAlt: "صورة مجس SABG-15+ الدائري بمقبض أبيض",
      brief: "مجس لرصد تلوث الأسطح والأفراد والمعدات بألفا وبيتا وغاما، وللفحص المسبق للمسحات.",
      hasDocumentedReadings: true,
      readings: [
        { title: "معدل العدّ للتلوث (<bdi dir=\"ltr\">cps</bdi>)", desc: "يُقرأ على شاشة <bdi dir=\"ltr\">Radiagem 2000</bdi> ويبيّن وجود استجابة إشعاعية على السطح أو المسحة." },
        { title: "التمييز بالغطاء (مع الغطاء / دون الغطاء)", desc: "دون الغطاء يستجيب المجس لألفا وبيتا وغاما؛ ومع تركيب الغطاء تُحجب ألفا وبيتا فتبقى استجابة غاما فقط." }
      ],
      verifyNote: "ظهور قراءة أعلى من الخلفية يشير إلى احتمال وجود تلوث، ويُتحقق من نوع التلوث وحدوده وفق بروتوكول الفحص المختص.",
      interactive: {
        type: "modes",
        modes: [
          { id: "open", label: "دون الغطاء (α + β + γ)", value: "145 cps", note: "مثال افتراضي: القراءة تشمل مساهمة ألفا وبيتا وغاما معًا." },
          { id: "cap", label: "مع الغطاء (γ فقط)", value: "12 cps", note: "مثال افتراضي: انخفاض القراءة بعد تركيب الغطاء يدل على أن أغلب الإشعاع من ألفا أو بيتا." }
        ]
      },
      sourceTitle: "دليل Radiagem 2000 والمجسات (03d) — نسخة معدّة للنشر",
      sourcePages: "ملف PDF ص11 وص13 (المطبوعة ص10 وص12)",
      refHref: "../assets/refs/03d-radiagem-2000-guide-public.pdf",
      docHref: "../assets/docs/sabg-15-plus.pdf"
    },
    {
      id: "sab-100",
      category: "probe",
      tagLabel: "مجس",
      name: "SAB-100",
      model: "مجس SAB-100 (Mirion Technologies / Canberra)",
      kindLabel: "مجس خارجي · مجس ألفا وبيتا بمساحة سطح كبيرة",
      hostDevice: "يُوصل بجهاز Radiagem 2000 عبر كابل (معدات دعم)",
      image: "../assets/img/devices/sab-100.jpg",
      imageAlt: "صورة مجس SAB-100 بقاعدته المسطحة العريضة",
      brief: "مجس بمساحة واجهة كبيرة (<bdi dir=\"ltr\">100 cm²</bdi>) لمراقبة التلوث الشخصي وتلوث الملابس والأدوات والأرضيات بألفا وبيتا.",
      hasDocumentedReadings: true,
      readings: [
        { title: "وحدات التلوث (<bdi dir=\"ltr\">cps, kcps, kBq, kBq/cm²</bdi>)", desc: "تظهر على شاشة <bdi dir=\"ltr\">Radiagem 2000</bdi> بحسب الوحدة المختارة لقياس التلوث السطحي." },
        { title: "مصباح <bdi dir=\"ltr\">LED</bdi> لنمط العدّ (<bdi dir=\"ltr\">α</bdi> / <bdi dir=\"ltr\">β</bdi> / <bdi dir=\"ltr\">α+β</bdi>)", desc: "زر على المجس يبدّل القناة ويُظهر مصباح <bdi dir=\"ltr\">LED</bdi> النمط المفعّل." }
      ],
      verifyNote: "القراءة بوحدة <bdi dir=\"ltr\">kBq/cm²</bdi> تقدير يعتمد على إعدادات المعايرة للمجس؛ والتحقق من تجاوز حدود التلوث يرجع إلى معايير الجهة الرقابية.",
      interactive: {
        type: "modes",
        modes: [
          { id: "ab", label: "نمط α + β", value: "38 cps · 0.04 kBq/cm²", note: "مثال افتراضي على شاشة <bdi dir=\"ltr\">Radiagem 2000</bdi> لقراءة ألفا وبيتا معًا." },
          { id: "a", label: "نمط α فقط", value: "6 cps", note: "مثال افتراضي عند عزل قناة ألفا لمتابعة تلوث ألفا." },
          { id: "b", label: "نمط β فقط", value: "32 cps", note: "مثال افتراضي عند عزل قناة بيتا لمتابعة تلوث بيتا." }
        ]
      },
      sourceTitle: "دليل Radiagem 2000 والمجسات (03d) — نسخة معدّة للنشر",
      sourcePages: "ملف PDF ص11 وص14 (المطبوعة ص10 وص13)",
      refHref: "../assets/refs/03d-radiagem-2000-guide-public.pdf",
      docHref: "../assets/docs/sab-100.pdf"
    },
    {
      id: "tele-sttc",
      category: "probe",
      tagLabel: "مجس",
      name: "Tele-STTC",
      model: "مجس Tele-STTC (Mirion Technologies / Canberra)",
      kindLabel: "مجس خارجي · مجس غاما تلسكوبي واسع النطاق",
      hostDevice: "يُوصل بجهاز Radiagem 2000 عبر كابل مع عمود تلسكوبي (معدات دعم)",
      image: "../assets/img/devices/tele-sttc.jpg",
      imageAlt: "صورة مجس Tele-STTC على عمود تلسكوبي أسود موصول بجهاز Radiagem 2000",
      brief: "مجس غاما على عمود تلسكوبي يتيح قياس معدلات الجرعة المرتفعة أو المواضع التي يصعب الوصول إليها مع زيادة المسافة عن المصدر.",
      hasDocumentedReadings: true,
      readings: [
        { title: "معدل جرعة غاما (<bdi dir=\"ltr\">µSv/h</bdi> أو <bdi dir=\"ltr\">mSv/h</bdi> أو <bdi dir=\"ltr\">Sv/h</bdi>)", desc: "تُقرأ على شاشة <bdi dir=\"ltr\">Radiagem 2000</bdi> عند مستوى العين بينما يكون الكاشف عند طرف العمود." }
      ],
      verifyNote: "القراءة تقيس معدل الجرعة عند طرف العمود لا عند موضع المشغّل؛ ويُقيَّم الأمان وحدود التعرّض وفق إجراءات الفريق المختص.",
      interactive: {
        type: "modes",
        modes: [
          { id: "far", label: "مع امتداد العمود", value: "1.2 mSv/h", note: "مثال افتراضي: يتيح العمود التلسكوبي أخذ القراءة مع إبقاء المشغّل على مسافة أبعد." },
          { id: "near", label: "قرب مصدر مرتفع الشدة", value: "48 mSv/h", note: "مثال افتراضي: يُستخدم في معدلات الجرعة المرتفعة، ولا يُستخدم للبحث الأولي." }
        ]
      },
      sourceTitle: "دليل Radiagem 2000 والمجسات (03d) — نسخة معدّة للنشر",
      sourcePages: "ملف PDF ص11 وص15 (المطبوعة ص10 وص14)",
      refHref: "../assets/refs/03d-radiagem-2000-guide-public.pdf",
      docHref: "../assets/docs/tele-sttc.pdf"
    },
    {
      id: "ludlum-43-10-1",
      category: "probe",
      tagLabel: "ملحق لعدّ العينات",
      name: "Ludlum Model 43-10-1",
      model: "Ludlum Model 43-10-1 (Ludlum Measurements)",
      kindLabel: "ملحق لعدّ العينات · عدّاد عينة ألفا–بيتا (عدّاد المسحات)",
      hostDevice: "يُوصل بجهاز Ludlum Model 2224-1 عبر الكابل \"C\" (معدات دعم)",
      image: "../assets/img/devices/ludlum-43-10-1.jpg",
      imageAlt: "صورة عدّاد العينة Ludlum Model 43-10-1 بدرج العينة وموصل الكابل C",
      brief: "عدّاد عينات يوضع بداخله قرص المسحة لقياس التلوث المنخفض بألفا وبيتا. لا يملك شاشة خاصة به، بل تظهر قراءاته على شاشة <bdi dir=\"ltr\">Ludlum 2224-1</bdi>.",
      hasDocumentedReadings: true,
      readings: [
        { title: "لا توجد شاشة على ملحق العينة نفسه", desc: "تُقرأ جميع النتائج على شاشة <bdi dir=\"ltr\">LCD</bdi> والمقياس التناظري في جهاز <bdi dir=\"ltr\">Ludlum 2224-1</bdi>." },
        { title: "معدل العدّ (<bdi dir=\"ltr\">cpm</bdi>) والعدّ المتراكم", desc: "يعرض عدد العدّات في الدقيقة على المسحة في قناة ألفا أو بيتا أو كليهما." }
      ],
      verifyNote: "وجود عدّات على الشاشة لا يثبت التلوث إلا بعد مقارنته بقراءة الخلفية المرجعية والتحقق من نظافة الدرج وصلاحية القياس.",
      interactive: {
        type: "modes",
        modes: [
          { id: "swipe-clean", label: "مسحة قريبة من الخلفية", value: "42 cpm", note: "مثال افتراضي: قراءة منخفضة تظهر على شاشة <bdi dir=\"ltr\">Ludlum 2224-1</bdi>." },
          { id: "swipe-contam", label: "مسحة بقراءة مرتفعة", value: "340 cpm (α+β)", note: "مثال افتراضي: ارتفاع واضح مقارنة بالخلفية يتطلب التحقق وفق الإجراءات المعتمدة." }
        ]
      },
      sourceTitle: "دليل عدّاد المسحات Ludlum (03e)",
      sourcePages: "ملف PDF ص5 وص7 وص11 (المطبوعة ص3 وص5 وص9)",
      refHref: "../assets/refs/03e-ludlum-guide.pdf",
      docHref: null
    }
  ];

  var UNITS = [
    {
      id: "cps",
      label: "cps",
      arName: "عدّة في الثانية (Counts Per Second)",
      meaning: "عدد النبضات أو العدّات التي يسجّلها الكاشف في الثانية الواحدة. تقيس استجابة الكاشف نفسه لا طاقة الإشعاع ولا الجرعة.",
      isCountRate: true,
      exampleTitle: "مثال معدل العدّ: نفس المعدل بطريقتين",
      exampleBody: "إذا سجّل الكاشف <bdi dir=\"ltr\">120</bdi> عدّة خلال دقيقة واحدة (<bdi dir=\"ltr\">60</bdi> ثانية)، فهذا يعني أن متوسطه هو <bdi dir=\"ltr\">2</bdi> عدّة في كل ثانية.",
      quiz: {
        q: "إذا قرأت على شاشة الكاشف <bdi dir=\"ltr\">5 cps</bdi>، فكم عدّة يعادل ذلك في الدقيقة عند ثبات المعدل؟",
        options: [
          { text: "<bdi dir=\"ltr\">300 cpm</bdi>", correct: true },
          { text: "<bdi dir=\"ltr\">50 cpm</bdi>", correct: false },
          { text: "<bdi dir=\"ltr\">5 cpm</bdi>", correct: false }
        ],
        explain: "لأن الدقيقة تحتوي على <bdi dir=\"ltr\">60</bdi> ثانية، فإن <bdi dir=\"ltr\">5 × 60 = 300 cpm</bdi>."
      }
    },
    {
      id: "cpm",
      label: "cpm",
      arName: "عدّة في الدقيقة (Counts Per Minute)",
      meaning: "عدد العدّات التي يسجّلها الكاشف في الدقيقة الواحدة. شائعة في عدّادات المسح والتلوث ذات القراءات المنخفضة.",
      isCountRate: true,
      exampleTitle: "مثال معدل العدّ: التبديل بين <bdi dir=\"ltr\">2 cps</bdi> و<bdi dir=\"ltr\">120 cpm</bdi>",
      exampleBody: "قراءة <bdi dir=\"ltr\">120 cpm</bdi> تعادل تمامًا <bdi dir=\"ltr\">2 cps</bdi> لأن <bdi dir=\"ltr\">120 ÷ 60 = 2</bdi>. الفرق بينهما في وحدة الزمن فقط.",
      quiz: {
        q: "سجّل جهاز مسح <bdi dir=\"ltr\">180 cpm</bdi>. كم يساوي بوحدة <bdi dir=\"ltr\">cps</bdi>؟",
        options: [
          { text: "<bdi dir=\"ltr\">3 cps</bdi>", correct: true },
          { text: "<bdi dir=\"ltr\">18 cps</bdi>", correct: false },
          { text: "<bdi dir=\"ltr\">10,800 cps</bdi>", correct: false }
        ],
        explain: "بقسمة العدّات في الدقيقة على <bdi dir=\"ltr\">60</bdi>: <bdi dir=\"ltr\">180 ÷ 60 = 3 cps</bdi>."
      }
    },
    {
      id: "bq",
      label: "Bq",
      arName: "بيكريل — وحدة النشاط الإشعاعي",
      meaning: "تعبّر عن معدل التحلّل النووي داخل المصدر المشع نفسه؛ فنشاط مقداره <bdi dir=\"ltr\">1 Bq</bdi> يعني تحلّلًا نوويًا واحدًا في الثانية في المتوسط.",
      isCountRate: false,
      exampleTitle: "مثال مستقل: النشاط الإشعاعي (<bdi dir=\"ltr\">Bq</bdi>)",
      exampleBody: "مصدر نشاطه <bdi dir=\"ltr\">1,000 Bq</bdi> (<bdi dir=\"ltr\">1 kBq</bdi>) يحدث فيه ألف تحلّل نووي في الثانية في المتوسط. لكن الكاشف القريب منه لن يسجّل <bdi dir=\"ltr\">1,000 cps</bdi> بالضرورة، لأن ما يسجّله الكاشف يعتمد على نوع الجهاز وكفاءته والمسافة والاتجاه وأي درع بينهما.",
      quiz: {
        q: "ماذا تقيس وحدة البيكريل (<bdi dir=\"ltr\">Bq</bdi>)؟",
        options: [
          { text: "معدل التحللات النووية في المصدر المشع", correct: true },
          { text: "كمية الجرعة الممتصة في الجسم", correct: false },
          { text: "سرعة حركة الباحث أثناء المسح", correct: false }
        ],
        explain: "البيكريل (<bdi dir=\"ltr\">Bq</bdi>) هو وحدة النشاط الإشعاعي في المصدر (تحلّل واحد في الثانية)، وليس قراءة عدّ الكاشف."
      }
    },
    {
      id: "gy",
      label: "Gy",
      arName: "غراي — وحدة الجرعة الممتصة",
      meaning: "تعبّر عن مقدار الطاقة الإشعاعية الممتصة في وحدة الكتلة من المادة (جول واحد لكل كيلوغرام).",
      isCountRate: false,
      exampleTitle: "مثال مستقل: الجرعة الممتصة (<bdi dir=\"ltr\">Gy</bdi>)",
      exampleBody: "تُستخدم وحدة <bdi dir=\"ltr\">Gy</bdi> لقياس الطاقة التي امتصتها المادة أو النسيج فعلًا، بغضّ النظر عن نوع الإشعاع، بينما تُستخدم وحدة <bdi dir=\"ltr\">Sv</bdi> لأغراض الوقاية الإشعاعية وتقدير الأثر البيولوجي.",
      quiz: {
        q: "أي العبارتين تصف وحدة <bdi dir=\"ltr\">Gy</bdi> بدقة؟",
        options: [
          { text: "تقيس الجرعة الممتصة (الطاقة الممتصة لكل وحدة كتلة)", correct: true },
          { text: "تقيس عدد العدّات في الثانية", correct: false },
          { text: "تقيس عدد التحللات في المصدر", correct: false }
        ],
        explain: "الغراي (<bdi dir=\"ltr\">Gy</bdi>) هو وحدة الجرعة الممتصة."
      }
    },
    {
      id: "sv",
      label: "Sv",
      arName: "سيفرت — وحدة الجرعة المكافئة والفعّالة",
      meaning: "وحدة تُستخدم للكميات الوقائية (الجرعة المكافئة والجرعة الفعّالة) وللكميات التشغيلية التي تعرضها أجهزة الجرعة (مثل <bdi dir=\"ltr\">Hp(10)</bdi> أو <bdi dir=\"ltr\">H*(10)</bdi>). تُحدَّد الكمية المعروضة من مواصفات الجهاز، وليست قراءته قياسًا مباشرًا للجرعة الفعّالة <bdi dir=\"ltr\">E</bdi>.",
      isCountRate: false,
      exampleTitle: "مثال مستقل: الجرعة المتراكمة (<bdi dir=\"ltr\">Sv</bdi> ومضاعفاتها مثل <bdi dir=\"ltr\">µSv</bdi> و<bdi dir=\"ltr\">mSv</bdi>)",
      exampleBody: "إذا عرض مقياس جرعة شخصي جرعة متراكمة قدرها <bdi dir=\"ltr\">12 µSv</bdi> في نهاية مهمة، فهذا يمثّل إجمالي مكافئ الجرعة الشخصي (<bdi dir=\"ltr\">Hp(10)</bdi>) الذي سجّله الجهاز خلال تلك الفترة (<a href=\"../glossary#personal-dose-equivalent\">انظر: الكميات التشغيلية في القاموس</a>)، وتُقارن الحدود المعتمدة وفق إجراءات الجهة المسؤولة.",
      quiz: {
        q: "ما الفرق بين <bdi dir=\"ltr\">Sv</bdi> و<bdi dir=\"ltr\">µSv/h</bdi>؟",
        options: [
          { text: "<bdi dir=\"ltr\">Sv</bdi> للجرعة المتراكمة، و<bdi dir=\"ltr\">µSv/h</bdi> لمعدل الجرعة في الساعة", correct: true },
          { text: "كلاهما يقيس عدد العدّات في الدقيقة", correct: false },
          { text: "كلاهما وحدة للنشاط الإشعاعي", correct: false }
        ],
        explain: "وحدة <bdi dir=\"ltr\">Sv</bdi> تقيس الجرعة، أما <bdi dir=\"ltr\">µSv/h</bdi> فتقيس معدل الجرعة لكل ساعة."
      }
    },
    {
      id: "usvh",
      label: "µSv/h",
      arName: "ميكروسيفرت في الساعة — وحدة معدل الجرعة",
      meaning: "وحدة لمعدل الجرعة (ميكروسيفرت في الساعة)، وتُكتب أيضًا <bdi dir=\"ltr\">µSv/hr</bdi> في بعض الأجهزة. تُحدَّد الكمية التشغيلية التي يعرضها الجهاز (مثل معدل مكافئ الجرعة المحيطي <bdi dir=\"ltr\">H*(10)</bdi>) من مواصفاته، ولا تُعدّ القراءة قياسًا مباشرًا للجرعة الفعّالة <bdi dir=\"ltr\">E</bdi>.",
      isCountRate: false,
      exampleTitle: "مثال مستقل: معدل الجرعة (<bdi dir=\"ltr\">µSv/h</bdi>)",
      exampleBody: "إذا كان معدل الجرعة في نقطة ما <bdi dir=\"ltr\">0.50 µSv/h</bdi>، فهذا يعني أنه لو بقي الشخص في المعدل نفسه ساعة كاملة فسيتلقى <bdi dir=\"ltr\">0.50 µSv</bdi> من الكمية التشغيلية التي يعرضها الجهاز وفق مواصفاته، ولا تمثّل هذه القراءة قياسًا مباشرًا للجرعة الفعّالة <bdi dir=\"ltr\">E</bdi>. ولا يمكن تحويل قراءة <bdi dir=\"ltr\">cps</bdi> إلى <bdi dir=\"ltr\">µSv/h</bdi> بمعامل ثابت لجميع الحالات لأن العلاقة تعتمد على الجهاز وظروف القياس.",
      quiz: {
        q: "لماذا لا يمكن وضع رقم ثابت يحوّل <bdi dir=\"ltr\">cps</bdi> إلى <bdi dir=\"ltr\">µSv/h</bdi> لكل الأجهزة؟",
        options: [
          { text: "لأن العلاقة تعتمد على نوع الجهاز وكفاءته وظروف القياس", correct: true },
          { text: "لأن <bdi dir=\"ltr\">cps</bdi> تساوي <bdi dir=\"ltr\">µSv/h</bdi> دائمًا", correct: false },
          { text: "لأن <bdi dir=\"ltr\">µSv/h</bdi> تقيس الكتلة", correct: false }
        ],
        explain: "تختلف استجابة الكاشف باختلاف حجمه ونوعه وطاقة الإشعاع والهندسة المحيطة، لذلك يعتمد التحويل على الجهاز وظروف القياس."
      }
    },
    {
      id: "unknown",
      label: "لا أجد الوحدة أو الرمز",
      arName: "وحدة أو رمز غير مدرج",
      meaning: "تستخدم بعض الأجهزة رموزًا أو وحدات خاصة بطرازها أو تهيئتها (مثل وحدات تقليدية أو مؤشرات حالة خاصة بالشركة المصنّعة).",
      isUnknown: true
    }
  ];

  var state = {
    selectedId: "radeye-prd-er",
    subModeIdx: 0,
    unitId: "cps",
    countToggle: "cps"
  };

  var standaloneList = document.getElementById("standalone-list");
  var probeList = document.getElementById("probe-list");
  var genericBtn = document.getElementById("generic-btn");
  var stage = document.getElementById("reader-stage");
  var selectorGroups = document.getElementById("selector-groups");

  if (!standaloneList || !probeList || !genericBtn || !stage || !selectorGroups) return;

  function initSelectors() {
    standaloneList.innerHTML = "";
    probeList.innerHTML = "";

    DEVICES.forEach(function (dev) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dev-btn";
      btn.setAttribute("role", "tab");
      btn.id = "dev-tab-" + dev.id;
      btn.setAttribute("aria-controls", "reader-stage");
      btn.setAttribute("aria-describedby", dev.category === "standalone" ? "sel-label-standalone" : "sel-label-probe");
      btn.dataset.devId = dev.id;
      btn.innerHTML = '<bdi dir="ltr">' + dev.name + "</bdi>" +
        (dev.tagLabel ? ' <span class="tag">' + dev.tagLabel + "</span>" : "");
      btn.addEventListener("click", function () {
        state.selectedId = dev.id;
        state.subModeIdx = 0;
        renderAll();
      });
      if (dev.category === "standalone") {
        standaloneList.appendChild(btn);
      } else {
        probeList.appendChild(btn);
      }
    });
  }

  // تبويبات بتركيز متنقّل: التبويب المحدد وحده في تسلسل Tab، والأسهم تنتقل بين التبويبات
  function setTabState(btn, selected) {
    btn.setAttribute("aria-selected", String(selected));
    btn.setAttribute("tabindex", selected ? "0" : "-1");
    if (selected) stage.setAttribute("aria-labelledby", btn.id);
  }

  function renderSelectors() {
    Array.prototype.forEach.call(selectorGroups.querySelectorAll("[data-dev-id]"), function (btn) {
      setTabState(btn, state.selectedId === btn.dataset.devId);
    });
    setTabState(genericBtn, state.selectedId === "generic");
  }

  initSelectors();

  genericBtn.addEventListener("click", function () {
    state.selectedId = "generic";
    renderAll();
  });

  selectorGroups.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    var buttons = Array.prototype.slice.call(this.querySelectorAll('[role="tab"]'));
    var idx = buttons.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    var nextIdx = idx;
    if (e.key === "ArrowLeft") nextIdx = (idx + 1) % buttons.length;
    if (e.key === "ArrowRight") nextIdx = (idx - 1 + buttons.length) % buttons.length;
    if (e.key === "Home") nextIdx = 0;
    if (e.key === "End") nextIdx = buttons.length - 1;
    buttons[nextIdx].focus();
    buttons[nextIdx].click();
  });

  function renderSimScreen(dev) {
    if (!dev.hasDocumentedReadings) {
      return (
        '<div class="doc-note" role="note">' +
          "<strong>توضيح التوثيق:</strong> " + dev.documentationGap +
        "</div>"
      );
    }

    var inter = dev.interactive;
    if (!inter) return "";

    var html = '<div class="sim-screen" aria-label="لوحة القراءة التعليمية">' +
      '<div class="sim-screen-top">' +
        '<span>شاشة توضيحية: <strong style="color:#fff"><bdi dir="ltr">' + dev.name + '</bdi></strong></span>' +
        '<span class="sim-edu-tag">مثال تعليمي</span>' +
      "</div>";

    if (inter.type === "modes") {
      var m = inter.modes[state.subModeIdx] || inter.modes[0];
      html += '<div class="sim-readout">' +
        '<div class="sim-value-row">' +
          '<span class="sim-main-num"><bdi dir="ltr">' + m.value + "</bdi></span>" +
          '<span class="sim-sub-label">' + m.label + "</span>" +
        "</div>" +
        '<p style="margin:.45rem 0 0;font-size:.9rem;color:#e6f1f1">' + m.note + "</p>" +
      "</div>" +
      '<div class="sim-controls" role="group" aria-label="اختر نمط القراءة">';
      inter.modes.forEach(function (item, idx) {
        html += '<button type="button" class="sim-ctrl-btn" data-sub-idx="' + idx + '" aria-pressed="' + (idx === state.subModeIdx) + '">' + item.label + "</button>";
      });
      html += "</div>";
    } else if (inter.type === "packeye") {
      var sc = inter.scenarios[state.subModeIdx] || inter.scenarios[0];
      var gDots = "";
      for (var i = 1; i <= 10; i++) {
        gDots += '<span class="led-dot' + (i <= sc.gammaLeds ? " on-orange" : "") + '" aria-hidden="true"></span>';
      }
      var nDots = "";
      for (var j = 1; j <= 10; j++) {
        nDots += '<span class="led-dot' + (j <= sc.neutronLeds ? " on-blue" : "") + '" aria-hidden="true"></span>';
      }
      html += '<div class="sim-readout">' +
        '<div class="led-bar-wrap">' +
          '<div class="led-row"><span class="led-row-label">غاما (<bdi dir="ltr">γ</bdi>):</span><div class="led-dots">' + gDots + '</div><span class="sim-sub-label"><bdi dir="ltr">' + sc.gammaLeds + "/10</bdi> · " + sc.gammaText + "</span></div>" +
          '<div class="led-row"><span class="led-row-label">نيوترون (<bdi dir="ltr">n</bdi>):</span><div class="led-dots">' + nDots + '</div><span class="sim-sub-label"><bdi dir="ltr">' + sc.neutronLeds + "/10</bdi> · " + sc.neutronText + "</span></div>" +
          '<div class="led-row">' +
            '<span class="led-row-label">التمييز:</span>' +
            '<span class="led-dot' + (sc.art ? " on-red" : "") + '" aria-hidden="true"></span><span class="sim-sub-label"><bdi dir="ltr">art</bdi> (اصطناعي)</span>' +
            '<span class="led-dot' + (sc.nat ? " on-green" : "") + '" aria-hidden="true" style="margin-inline-start:.6rem"></span><span class="sim-sub-label"><bdi dir="ltr">nat</bdi> (طبيعي)</span>' +
          "</div>" +
        "</div>" +
        '<p style="margin:.45rem 0 0;font-size:.9rem;color:#e6f1f1">' + sc.note + "</p>" +
      "</div>" +
      '<div class="sim-controls" role="group" aria-label="اختر حالة عرض">';
      inter.scenarios.forEach(function (item, idx) {
        html += '<button type="button" class="sim-ctrl-btn" data-sub-idx="' + idx + '" aria-pressed="' + (idx === state.subModeIdx) + '">' + item.label + "</button>";
      });
      html += "</div>";
    } else if (inter.type === "inspector") {
      var scr = inter.screens[state.subModeIdx] || inter.screens[0];
      var visualHtml = "";
      if (scr.id === "spectrum") {
        visualHtml =
          '<div class="insp-chart-wrap">' +
            '<div class="insp-axis-html insp-y-html">المحور الرأسي: عدد العدّات</div>' +
            '<svg class="insp-svg" viewBox="0 0 340 126" role="img" aria-label="طيف تعليمي افتراضي يظهر قممًا عند نطاقات طاقة محددة">' +
              '<line x1="16" y1="10" x2="16" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
              '<line x1="16" y1="114" x2="328" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
              '<g class="insp-curve-reveal">' +
                '<path d="M18 112 L48 109 L68 105 L86 62 L100 106 L132 108 L160 36 L176 104 L212 107 L248 22 L266 105 L302 110 L326 112 Z" fill="rgba(95,169,173,0.45)" stroke="#5fa9ad" stroke-width="2"/>' +
                '<circle cx="86" cy="62" r="3.5" fill="#F4C21B"/>' +
                '<circle cx="160" cy="36" r="3.5" fill="#F4C21B"/>' +
                '<circle cx="248" cy="22" r="3.5" fill="#F4C21B"/>' +
              "</g>" +
            "</svg>" +
            '<div class="insp-axis-html insp-x-html">المحور الأفقي: الطاقة</div>' +
          "</div>";
      } else if (scr.id === "timeseries") {
        visualHtml =
          '<div class="insp-chart-wrap">' +
            '<div class="insp-timeseries-grid">' +
              '<div class="insp-chart-layout has-readout">' +
                "<div>" +
                  '<div class="insp-axis-html insp-y-html">المحور الرأسي: معدل العدّ (<bdi dir="ltr">cps</bdi>)</div>' +
                  '<svg class="insp-svg" viewBox="0 0 290 126" role="img" aria-label="رسم زمني افتراضي يوضح تغيّر معدل العدّ بوحدة cps مع الزمن">' +
                    '<line x1="16" y1="10" x2="16" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
                    '<line x1="16" y1="114" x2="278" y2="114" stroke="#cfe3e2" stroke-width="1.5"/>' +
                    '<g class="insp-curve-reveal">' +
                      '<path d="M18 104 L42 102 L64 105 L88 100 L110 103 L130 54 L154 38 L180 34 L208 40 L238 36 L274 42 L274 114 L18 114 Z" fill="rgba(34,197,94,0.42)" stroke="#22c55e" stroke-width="2"/>' +
                    "</g>" +
                  "</svg>" +
                  '<div class="insp-axis-html insp-x-html">المحور الأفقي: الزمن</div>' +
                "</div>" +
                '<div class="insp-cps-box">' +
                  '<span class="insp-cps-num"><bdi dir="ltr">' + scr.cpsValue + "</bdi></span>" +
                  '<span class="insp-cps-label">' + scr.cpsCaption + "</span>" +
                "</div>" +
              "</div>" +
              '<a class="insp-guide-link" href="../assets/refs/inspector-1000-guide.pdf" target="_blank" rel="noopener">فتح دليل <bdi dir="ltr">Inspector 1000</bdi> المنشور في الموقع (PDF)</a>' +
            "</div>" +
          "</div>";
      } else {
        var rowsHtml = "";
        scr.rows.forEach(function (r) {
          rowsHtml += "<tr>" +
            '<td><bdi dir="ltr">' + r.nuclide + "</bdi></td>" +
            "<td>" + r.category + "</td>" +
            '<td><bdi dir="ltr">' + r.match + "</bdi></td>" +
          "</tr>";
        });
        visualHtml =
          '<div class="insp-table-wrap">' +
            '<table class="insp-table">' +
              "<thead><tr><th scope=\"col\">النظير المقترح</th><th scope=\"col\">فئة المادة</th><th scope=\"col\">درجة التطابق مع المكتبة</th></tr></thead>" +
              "<tbody>" + rowsHtml + "</tbody>" +
            "</table>" +
          "</div>";
      }

      html += '<div class="sim-readout">' +
        '<div class="insp-head">' +
          '<h5 class="insp-title">' + scr.title + "</h5>" +
          '<span class="sim-edu-tag">' + scr.badge + "</span>" +
        "</div>" +
        visualHtml +
        '<p style="margin:0;font-size:.9rem;color:#e6f1f1">' + scr.note + "</p>" +
      "</div>" +
      '<div class="sim-controls" role="group" aria-label="اختر عرض شاشة Inspector 1000">';
      inter.screens.forEach(function (item, idx) {
        html += '<button type="button" class="sim-ctrl-btn" data-sub-idx="' + idx + '" aria-pressed="' + (idx === state.subModeIdx) + '">' + item.btnLabel + "</button>";
      });
      html += "</div>";
    }

    html += "</div>";
    return html;
  }

  function renderDeviceView(dev) {
    var hostHtml = dev.hostDevice
      ? '<p class="device-host"><strong>الجهاز المرتبط:</strong> ' + dev.hostDevice + "</p>"
      : "";

    var readingsHtml = '<ul class="indicators-list">';
    dev.readings.forEach(function (r) {
      readingsHtml += '<li><div class="ind-title">' + r.title + '</div><div>' + r.desc + "</div></li>";
    });
    readingsHtml += "</ul>";

    var verifyHtml =
      '<div class="box box-info" style="margin:0">' +
        '<div class="box-label"><span>المؤشر مقابل التحقق</span></div>' +
        '<p style="margin:0;font-size:.94rem">' + dev.verifyNote + "</p>" +
      "</div>";

    var docBtnHtml = dev.docHref
      ? '<a class="btn-doc btn-doc-outline" href="' + dev.docHref + '" target="_blank" rel="noopener">فتح الملخص التعريفي</a>'
      : "";

    var activePages = dev.sourcePages;
    if (dev.interactive && dev.interactive.type === "inspector") {
      var activeScr = dev.interactive.screens[state.subModeIdx] || dev.interactive.screens[0];
      if (activeScr && activeScr.pages) activePages = activeScr.pages;
    }

    stage.innerHTML =
      '<div class="reader-grid">' +
        '<div class="device-visual">' +
          '<div class="device-visual-img"><img src="' + dev.image + '" alt="' + dev.imageAlt + '"' + imgSizeAttrs(dev.image) + ' loading="lazy" decoding="async"></div>' +
          '<h4><bdi dir="ltr">' + dev.name + "</bdi></h4>" +
          '<span class="device-kind">' + dev.kindLabel + "</span>" +
          hostHtml +
          '<p class="device-brief">' + dev.brief + "</p>" +
        "</div>" +
        '<div class="reading-panel">' +
          renderSimScreen(dev) +
          '<div><h4 style="margin:0 0 .5rem;color:var(--navy)">معنى القراءات والمؤشرات:</h4>' + readingsHtml + "</div>" +
          verifyHtml +
          '<div class="source-box">' +
            '<div><strong>المصدر:</strong> ' + dev.sourceTitle + ' — <strong id="dev-source-pages">' + activePages + "</strong></div>" +
            '<div class="source-actions">' +
              '<a class="btn-doc" href="' + dev.refHref + '" target="_blank" rel="noopener">فتح المرجع (PDF)</a>' +
              docBtnHtml +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    Array.prototype.forEach.call(stage.querySelectorAll("[data-sub-idx]"), function (b) {
      b.addEventListener("click", function () {
        var wasFocused = document.activeElement === b;
        state.subModeIdx = Number(b.dataset.subIdx);
        renderDeviceView(dev);
        if (wasFocused) {
          var targetBtn = stage.querySelector('[data-sub-idx="' + state.subModeIdx + '"]');
          if (targetBtn) targetBtn.focus();
        }
      });
    });
  }

  function renderGenericView() {
    var u = UNITS.filter(function (x) { return x.id === state.unitId; })[0] || UNITS[0];

    var unitButtons = '<div class="unit-grid" role="group" aria-label="اختر الوحدة أو الرمز على شاشة جهازك">';
    UNITS.forEach(function (item) {
      var lbl = item.isUnknown ? item.label : '<bdi dir="ltr">' + item.label + "</bdi>";
      unitButtons += '<button type="button" class="unit-btn" data-unit-id="' + item.id + '" aria-pressed="' + (item.id === u.id) + '">' + lbl + "</button>";
    });
    unitButtons += "</div>";

    var bodyHtml = "";
    if (u.isUnknown) {
      bodyHtml =
        '<div class="generic-card">' +
          "<h4>" + u.arName + "</h4>" +
          "<p>" + u.meaning + "</p>" +
          '<div class="doc-note">' +
            "<strong>ماذا أفعل؟</strong> راجع <strong>دليل طراز جهازك</strong> الصادر عن الشركة المصنّعة للتحقق من معنى الوحدة أو الرمز الظاهر على الشاشة قبل تفسير القراءة أو البناء عليها." +
          "</div>" +
        "</div>";
    } else {
      var toggleHtml = "";
      if (u.isCountRate) {
        var valStr = state.countToggle === "cps" ? "2 cps" : "120 cpm";
        var subStr = state.countToggle === "cps" ? "عدّتان في كل ثانية" : "120 عدّة في الدقيقة (60 ثانية)";
        toggleHtml =
          '<div class="highlight-reading">' +
            '<div><div style="font-size:.85rem;color:#cfe3e2">نفس معدل العدّ بصيغتين:</div><div class="val"><bdi dir="ltr">' + valStr + "</bdi></div></div>" +
            '<div style="font-size:.92rem;color:#e6f1f1">' + subStr + "</div>" +
          "</div>" +
          '<div class="toggle-pair" role="group" aria-label="بدّل بين صيغتي معدل العدّ">' +
            '<button type="button" data-ctoggle="cps" aria-pressed="' + (state.countToggle === "cps") + '"><bdi dir="ltr">2 cps</bdi></button>' +
            '<button type="button" data-ctoggle="cpm" aria-pressed="' + (state.countToggle === "cpm") + '"><bdi dir="ltr">120 cpm</bdi></button>' +
          "</div>";
      }

      var quizHtml = "";
      if (u.quiz) {
        var opts = "";
        u.quiz.options.forEach(function (o, idx) {
          opts += '<button type="button" class="quiz-option" data-qopt="' + idx + '" data-correct="' + o.correct + '">' + o.text + "</button>";
        });
        quizHtml =
          '<div class="quiz-box" style="margin-top:1rem">' +
            '<p class="quiz-question" id="generic-q-label"><strong>سؤال فهم اختياري:</strong> ' + u.quiz.q + "</p>" +
            '<div class="quiz-options" role="group" aria-labelledby="generic-q-label">' + opts + "</div>" +
            '<div class="quiz-feedback" id="generic-q-fb" role="status" aria-live="polite" tabindex="-1" hidden>' +
              '<p class="quiz-verdict" id="generic-q-verdict"></p>' +
              '<p class="quiz-explain">' + u.quiz.explain + "</p>" +
            "</div>" +
          "</div>";
      }

      bodyHtml =
        '<div class="generic-card">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.5rem">' +
            '<h4 style="margin:0"><bdi dir="ltr">' + u.label + "</bdi> — " + u.arName + "</h4>" +
            '<span class="edu-badge">مثال تعليمي</span>' +
          "</div>" +
          "<p>" + u.meaning + "</p>" +
          '<div style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:.85rem 1rem">' +
            '<p style="margin:0 0 .35rem"><strong>' + u.exampleTitle + ":</strong></p>" +
            '<p style="margin:0">' + u.exampleBody + "</p>" +
            toggleHtml +
            '<p style="margin:.6rem 0 0;font-size:.92rem;color:var(--ink-soft)"><strong>ملاحظة علمية:</strong> العلاقة بين معدل العدّ (<bdi dir="ltr">cps / cpm</bdi>) والنشاط الإشعاعي (<bdi dir="ltr">Bq</bdi>) أو معدل الجرعة (<bdi dir=\"ltr\">µSv/h</bdi>) تعتمد على نوع الجهاز وظروف القياس.</p>' +
          "</div>" +
          quizHtml +
        "</div>";
    }

    stage.innerHTML =
      "<div>" +
        '<p style="margin-top:0">اختر الوحدة أو الرمز الظاهر على شاشة جهازك لتتعرّف على معناه:</p>' +
        unitButtons +
        bodyHtml +
      "</div>";

    Array.prototype.forEach.call(stage.querySelectorAll("[data-unit-id]"), function (b) {
      b.addEventListener("click", function () {
        var wasFocused = document.activeElement === b;
        state.unitId = b.dataset.unitId;
        renderGenericView();
        if (wasFocused) {
          var targetBtn = stage.querySelector('[data-unit-id="' + state.unitId + '"]');
          if (targetBtn) targetBtn.focus();
        }
      });
    });
    Array.prototype.forEach.call(stage.querySelectorAll("[data-ctoggle]"), function (b) {
      b.addEventListener("click", function () {
        var wasFocused = document.activeElement === b;
        state.countToggle = b.dataset.ctoggle;
        renderGenericView();
        if (wasFocused) {
          var targetBtn = stage.querySelector('[data-ctoggle="' + state.countToggle + '"]');
          if (targetBtn) targetBtn.focus();
        }
      });
    });
    Array.prototype.forEach.call(stage.querySelectorAll("[data-qopt]"), function (b) {
      b.addEventListener("click", function () {
        var isOk = b.dataset.correct === "true";
        var fb = document.getElementById("generic-q-fb");
        var verdict = document.getElementById("generic-q-verdict");
        // تُعطَّل الخيارات بعد الإجابة كما في أسئلة الفهم الأخرى (main.js)
        Array.prototype.forEach.call(stage.querySelectorAll("[data-qopt]"), function (btn) {
          btn.classList.remove("is-selected", "is-wrong", "is-correct");
          if (btn.dataset.correct === "true") btn.classList.add("is-correct");
          btn.disabled = true;
        });
        b.classList.add("is-selected");
        b.setAttribute("aria-pressed", "true");
        if (!isOk) b.classList.add("is-wrong");
        fb.classList.remove("ok", "no");
        fb.classList.add(isOk ? "ok" : "no");
        verdict.textContent = isOk ? "إجابة صحيحة" : "إجابة غير صحيحة";
        fb.hidden = false;
        // الزر المضغوط صار معطّلًا؛ ننقل التركيز إلى الملاحظة حتى لا يضيع
        fb.focus({ preventScroll: true });
      });
    });
  }

  function renderAll() {
    renderSelectors();
    if (state.selectedId === "generic") {
      renderGenericView();
    } else {
      var dev = DEVICES.filter(function (d) { return d.id === state.selectedId; })[0] || DEVICES[0];
      renderDeviceView(dev);
    }
  }

  renderAll();
})();
