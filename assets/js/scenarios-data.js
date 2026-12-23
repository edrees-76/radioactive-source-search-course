/* سيناريوهات القرار المتفرعة — بيانات.
 * كل سيناريو رسم بياني من عُقد: node = { text, choices: [{ text, tone, next, feedback, href?, hrefLabel? }] }
 * tone: good | warn | bad.  next: معرّف عقدة أخرى أو معرّف نهاية (في ends).
 * shot: لقطة المشهد خلف الموقف (من SC_SHOTS)؛ لقطة البداية هي نفسها صورة بطاقة السيناريو.
 * الجملة الأخيرة في text سؤال يُعرض عنوانًا للقرارات، وما قبله وصف الموقف.
 * المحتوى مأخوذ من الدرسين الثالث والرابع، ولا يضيف إجراءات من خارجهما. */
(function () {
  'use strict';

  /* صور الموقع نفسها (كلها في PRECACHE داخل sw.js، فتعمل المشاهد دون اتصال). sizes: عرض كل نسخة ومسارها.
   * pos: الجزء الظاهر حين تختلف نسبة الشاشة عن نسبة الصورة، وphonePos له في الهاتف. */
  window.SC_PHOTOS = {
    briefing: { w: 1536, h: 1024, pos: '58% 100%', sizes: { 480: 'cards/lesson-03-team-briefing-480.webp', 800: 'cards/lesson-03-team-briefing-800.webp', 1536: 'lessons/lesson-03-team-briefing.webp' } },
    kit: { w: 1200, h: 896, pos: '84% 14%', phonePos: '100% 14%', sizes: { 480: 'cards/hero-field-480.webp', 800: 'cards/hero-field-800.webp', 1200: 'hero-field.webp' } },
    found: { w: 1140, h: 760, pos: '54% 100%', sizes: { 480: 'cards/lesson-01-field-480.webp', 800: 'cards/lesson-01-field-800.webp', 1140: 'lessons/lesson-01-field.webp' } },
    yard: { w: 928, h: 669, pos: '46% 62%', sizes: { 480: 'cards/lesson-05-real-scrapyard-team-480.webp', 800: 'cards/lesson-05-real-scrapyard-team-800.webp', 928: 'lessons/lesson-05-real-scrapyard-team.webp' },
      credit: 'صورة ميدانية من أرشيف الفريق التدريبي.' },
    /* الترخيص CC BY 2.0 يشترط ذكر المصدر وأن الصورة عُدّلت */
    sign: { w: 1080, h: 717, pos: '30% 100%', sizes: { 480: 'cards/lesson-04-radiation-protection-sign-480.webp', 800: 'cards/lesson-04-radiation-protection-sign-800.webp', 1080: 'lessons/lesson-04-radiation-protection-sign.webp' },
      credit: 'الصورة: Nuclear Regulatory Commission عبر ويكيميديا كومنز، بترخيص CC BY 2.0 (مقصوصة).',
      href: 'https://commons.wikimedia.org/wiki/File:Nuclear_Plant_Security_-_Radiation_Protection_Sign_(9680482754).jpg' }
  };

  /* اللقطة = صورة وتقريبها: [التقريب، نقطة التقريب أفقيًا %، ورأسيًا %، إزاحة رأسية %].
   * phone: تقريب الهاتف حين يختلف، وcard: تقريب بطاقة القائمة. الإزاحة لا تتجاوز ما يتيحه التقريب.
   * لقطتان متتاليتان من الصورة نفسها تظهران كحركة كاميرا. */
  window.SC_SHOTS = {
    'briefing': { photo: 'briefing', view: [1, 0, 0, 0], card: [1.25, 45, 30, -12] },
    'briefing-lead': { photo: 'briefing', view: [1.45, 92, 62, 0] },
    'briefing-report': { photo: 'briefing', view: [1.7, 60, 100, 0] },
    'kit': { photo: 'kit', view: [1, 0, 0, 0], phone: [1.5, 100, 40, 0], card: [1.7, 96, 34, -6] },
    'kit-team': { photo: 'kit', view: [1.35, 96, 60, 0], phone: [1.7, 100, 46, 0] },
    'found': { photo: 'found', view: [1.2, 52, 100, 0], phone: [1.2, 52, 100, 9], card: [1.3, 50, 70, -24] },
    'found-label': { photo: 'found', view: [1.65, 44, 96, 0], phone: [1.5, 44, 96, 12] },
    'yard': { photo: 'yard', view: [1, 0, 0, 0] },
    'sign': { photo: 'sign', view: [1.2, 30, 100, 0], phone: [1.2, 30, 100, 14] }
  };

  window.SC_DATA = [
    {
      id: 'plan',
      lesson: 3,
      title: 'قبل أن تنطلق: تخطيط مهمة بحث',
      blurb: 'أنت قائد الفريق الميداني. اتخذ قرارات التخطيط قبل المسح وتحقق من توزيع الأدوار.',
      start: 'n1',
      nodes: {
        n1: {
          shot: 'briefing',
          text: 'أنت قائد الفريق الميداني في مهمة بحث عن مصدر مفقود داخل مخزن قديم تابع لمنشأة. موعد المهمة بعد يومين. ما أول ما تفعله؟',
          choices: [
            { text: 'ننطلق ونبدأ المسح فور الوصول، ونرتّب التفاصيل في الموقع.', tone: 'bad', next: 'n2',
              feedback: 'التخطيط يسبق البحث. البدء دون تنسيق مسبق يترك الفريق بلا خرائط ولا تصاريح ولا أدوار واضحة.',
              href: 'lessons/03#why', hrefLabel: 'لماذا نخطط أولًا؟' },
            { text: 'أنسّق كتابيًا ومسبقًا مع المنشأة والجهة الرقابية، ثم أجمع الفريق.', tone: 'good', next: 'n3',
              feedback: 'التنسيق مع المنشأة والجهة الرقابية يكون مكتوبًا ومسبقًا، وهو أساس خطة البحث.',
              href: 'lessons/03#coord', hrefLabel: 'التنسيق قبل المهمة' },
            { text: 'أجمع الفريق وأوزّع الأدوار أولًا، ثم أنسّق مع الجهات لاحقًا.', tone: 'warn', next: 'n3',
              feedback: 'توزيع الأدوار خطوة صحيحة، لكن الأفضل أن يبدأ التنسيق المكتوب مع المنشأة والجهة الرقابية مبكرًا فلا ينتظر اكتمال الفريق.',
              href: 'lessons/03#coord', hrefLabel: 'التنسيق قبل المهمة' }
          ]
        },
        n2: {
          shot: 'sign',
          text: 'وصل الفريق إلى الموقع. لا توجد خرائط ولا تصاريح دخول، ولا أحد يعرف تفاصيل المكان. ما قرارك؟',
          choices: [
            { text: 'نوقف المسح ونتصل بممثل المنشأة لتوفير الخرائط والتصاريح.', tone: 'good', next: 'n3',
              feedback: 'ممثل المنشأة هو من يوفّر الخرائط وتصاريح الدخول ويعرف تفاصيل المكان.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' },
            { text: 'ندخل بلا تصريح لنربح الوقت.', tone: 'bad', next: 'e_stop',
              feedback: 'الدخول بلا تصريح يخلّ بالتنسيق المسبق ويعرّض الفريق والمهمة للتوقف.',
              href: 'lessons/03#coord', hrefLabel: 'التنسيق قبل المهمة' }
          ]
        },
        n3: {
          shot: 'briefing-lead',
          text: 'اقترب الموعد. من الدور المسؤول عن توفير خرائط الموقع وتصاريح الدخول ومعرفة تفاصيل المكان؟',
          choices: [
            { text: 'أخصائي الأجهزة.', tone: 'bad', next: 'n4',
              feedback: 'أخصائي الأجهزة يتأكد من توفر الأجهزة المناسبة وصلاحيتها. الخرائط والتصاريح من مهام ممثل المنشأة.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' },
            { text: 'ممثل المنشأة.', tone: 'good', next: 'n4',
              feedback: 'صحيح. ممثل المنشأة يوفّر الخرائط وتصاريح الدخول ويعرف تفاصيل المكان.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' },
            { text: 'مسؤول الإعلام والتواصل.', tone: 'bad', next: 'n4',
              feedback: 'مسؤول الإعلام والتواصل يتولى التواصل مع الجمهور عند الحاجة، ولا يوفّر الخرائط والتصاريح.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' }
          ]
        },
        n4: {
          shot: 'yard',
          text: 'ومن يتابع السلامة الإشعاعية والجسدية للفريق طوال المهمة؟',
          choices: [
            { text: 'ممثل الجهة الرقابية.', tone: 'bad', next: 'n5',
              feedback: 'ممثل الجهة الرقابية يحدد أولوية الموقع ويتابع النتائج ويتسلّم التقرير النهائي.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' },
            { text: 'مسؤول السلامة.', tone: 'good', next: 'n5',
              feedback: 'صحيح. مسؤول السلامة يتابع السلامة الإشعاعية والجسدية للفريق طوال المهمة.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' },
            { text: 'أخصائي الأجهزة.', tone: 'bad', next: 'n5',
              feedback: 'أخصائي الأجهزة يتأكد من توفر الأجهزة وصلاحيتها، ولا يتولى متابعة سلامة الفريق.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' }
          ]
        },
        n5: {
          shot: 'kit',
          text: 'قبل الانطلاق، ما الذي يجب أن يعرفه كل أعضاء الفريق؟',
          choices: [
            { text: 'كيف يتواصلون مع بعضهم ومتى يتوقفون.', tone: 'good', next: 'e_done',
              feedback: 'صحيح. الجميع يعرف كيف يتواصل ومتى يتوقف.',
              href: 'lessons/03#summary', hrefLabel: 'خلاصة الدرس' },
            { text: 'أن القرارات كلها تُترك للموقع.', tone: 'bad', next: 'e_done',
              feedback: 'التخطيط يسبق البحث، ومتى يتوقف الفريق يُعرف قبل الانطلاق لا أثناء المسح.',
              href: 'lessons/03#summary', hrefLabel: 'خلاصة الدرس' },
            { text: 'مهمة كل عضو فقط، دون معرفة مهام الآخرين.', tone: 'warn', next: 'e_done',
              feedback: 'معرفة الدور مهمة، لكن لا يكفي وحدها: التنسيق بين الأعضاء يتطلب معرفة طريقة التواصل ومتى يتوقف الفريق.',
              href: 'lessons/03#roles', hrefLabel: 'الأدوار الأساسية' }
          ]
        }
      },
      ends: {
        e_done: { shot: 'kit-team', title: 'اكتمل التخطيط', text: 'انتهيت من التخطيط قبل المسح: تنسيق مسبق، وأدوار واضحة، وتواصل متفق عليه.' },
        e_stop: { shot: 'sign', title: 'توقفت المهمة', text: 'الدخول بلا تصريح أوقف المهمة. كان الأفضل التنسيق المكتوب المسبق وتأمين الخرائط والتصاريح قبل الوصول.' }
      }
    },

    {
      id: 'none',
      lesson: 4,
      title: 'انتهى المسح ولم تجد شيئًا',
      blurb: 'لم يُعثر على أي مصدر ضمن النطاق. كيف تُوثّق النتيجة وإلى من تُرفع؟',
      start: 'n1',
      nodes: {
        n1: {
          shot: 'kit',
          text: 'أكمل الفريق مسح كامل نطاق المهمة ولم يُعثر على أي مصدر. ما قرارك؟',
          choices: [
            { text: 'نكتب تقرير بحث ونرفعه إلى الجهة الرقابية لتقييمه.', tone: 'good', next: 'n2',
              feedback: 'صحيح. إذا لم يُعثر على مصادر ضمن نطاق المسح يُرفع تقرير إلى الجهة الرقابية لتقييمه.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' },
            { text: 'نعلن أن المنطقة آمنة نهائيًا وننصرف دون تقرير.', tone: 'bad', next: 'n1b',
              feedback: 'عدم العثور على مصدر لا يُعلَن بغير تقرير، والتقييم بعد ذلك للجهة الرقابية.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' },
            { text: 'نبلغ الجهة الرقابية هاتفيًا فقط.', tone: 'warn', next: 'n2',
              feedback: 'الإبلاغ مفيد، لكن النتيجة تُوثَّق في تقرير بحث يُرفع إلى الجهة الرقابية.',
              href: 'lessons/04#document', hrefLabel: 'الوصف والتوثيق' }
          ]
        },
        n1b: {
          shot: 'briefing-lead',
          text: 'اتصلت بك الجهة الرقابية تطلب نتيجة المسح، ولا يوجد تقرير مكتوب. ما قرارك؟',
          choices: [
            { text: 'نكتب تقرير البحث الآن ونرفعه إليها.', tone: 'good', next: 'n2',
              feedback: 'تصحيح في محله: التقرير هو ما يتيح للجهة الرقابية التقييم.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' },
            { text: 'نكتفي بتكرار أن المنطقة آمنة شفهيًا.', tone: 'bad', next: 'e_open',
              feedback: 'الاكتفاء بقول شفهي يترك التقييم دون سند مكتوب.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' }
          ]
        },
        n2: {
          shot: 'briefing-report',
          text: 'كيف تصوغ الاستنتاج في تقرير البحث؟',
          choices: [
            { text: 'لم يُعثر على مصدر ضمن نطاق المسح.', tone: 'good', next: 'n3',
              feedback: 'صياغة دقيقة: تحدد ما فُحص ولا تتجاوزه إلى ما لم يُفحص.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' },
            { text: 'لا توجد أي مصادر مشعة في المنشأة كلها.', tone: 'bad', next: 'n3',
              feedback: 'هذا جزم بما لم يثبت: المسح غطّى نطاقًا محددًا فقط.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' }
          ]
        },
        n3: {
          shot: 'briefing',
          text: 'بعد رفع التقرير، من يقيّم النتيجة؟',
          choices: [
            { text: 'الجهة الرقابية.', tone: 'good', next: 'e_done',
              feedback: 'صحيح. تقييم نتيجة البحث من مهام الجهة الرقابية.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' },
            { text: 'فريق المسح وحده، ويقرر إغلاق الملف.', tone: 'bad', next: 'e_done',
              feedback: 'فريق المسح يرفع التقرير، والتقييم للجهة الرقابية.',
              href: 'lessons/04#results', hrefLabel: 'نتيجة البحث' }
          ]
        }
      },
      ends: {
        e_done: { shot: 'briefing-report', title: 'اكتملت المتابعة', text: 'رفعتَ تقرير البحث إلى الجهة الرقابية لتقييم النتيجة.' },
        e_open: { shot: 'briefing-lead', title: 'بقي الملف دون سند', text: 'بقيت النتيجة دون تقرير مكتوب، فلا تستطيع الجهة الرقابية تقييمها. الأفضل كتابة التقرير ورفعه.' }
      }
    },

    {
      id: 'found',
      lesson: 4,
      title: 'عُثر على مصدر: ماذا بعد؟',
      blurb: 'ظهر مصدر في الموقع. قرّر ترتيب الخطوات: العلامات، والتقييم، والوصف، والتأمين.',
      start: 'n1',
      nodes: {
        n1: {
          shot: 'found',
          text: 'ارتفعت القراءة أثناء المسح وعُثر على جسم عليه ملصق إشعاعي. ما أول إجراء؟',
          choices: [
            { text: 'نبدأ تقييم المخاطر فورًا ونضع العلامات لاحقًا.', tone: 'bad', next: 'n2',
              feedback: 'تُوضع علامات التحذير قبل التقييم.',
              href: 'lessons/04#risk', hrefLabel: 'تقييم المخاطر' },
            { text: 'نضع علامات التحذير أولًا ثم نبدأ تقييم المخاطر.', tone: 'good', next: 'n2',
              feedback: 'صحيح. العلامات أولًا ثم التقييم.',
              href: 'lessons/04#risk', hrefLabel: 'تقييم المخاطر' },
            { text: 'ننقل الجسم إلى مكان آمن أولًا.', tone: 'bad', next: 'e_moved',
              feedback: 'التأمين يكون في المكان. نقل الجسم قد ينقل الخطر ويصعّب عمل الجهة المختصة.',
              href: 'lessons/04#secure', hrefLabel: 'تأمين المصدر' }
          ]
        },
        n2: {
          shot: 'yard',
          text: 'تبيّن أن في الموقع مصدرين. كيف تقيّمهما؟',
          choices: [
            { text: 'نقيّم كل مصدر على حدة.', tone: 'good', next: 'n3',
              feedback: 'صحيح. يُقيَّم كل مصدر على حدة.',
              href: 'lessons/04#risk', hrefLabel: 'تقييم المخاطر' },
            { text: 'نقيّم أحدهما ونعمّم الحكم على الآخر.', tone: 'bad', next: 'n3',
              feedback: 'لكل مصدر تقييمه، فلا يُبنى حكم أحدهما على الآخر.',
              href: 'lessons/04#risk', hrefLabel: 'تقييم المخاطر' },
            { text: 'نتعامل معهما كمصدر واحد.', tone: 'bad', next: 'n3',
              feedback: 'دمج المصدرين يخفي الفروق بينهما؛ يُقيَّم كل مصدر على حدة.',
              href: 'lessons/04#risk', hrefLabel: 'تقييم المخاطر' }
          ]
        },
        n3: {
          shot: 'found-label',
          text: 'ما الذي يجمعه وصف المصدر؟',
          choices: [
            { text: 'معلومات المصدر الفريدة ومعلوماته الإشعاعية، بالاستعانة بالملصقات والمراجع الدولية.', tone: 'good', next: 'n4',
              feedback: 'صحيح. الوصف يجمع المعلومات الفريدة والإشعاعية، ويُستعان بالملصقات والمراجع الدولية.',
              href: 'lessons/04#document', hrefLabel: 'الوصف والتوثيق' },
            { text: 'ما نخمّنه من شكل الجسم وحده.', tone: 'bad', next: 'n4',
              feedback: 'الشكل وحده لا يكفي ولا يُجزم بنوع المصدر بالتخمين.',
              href: 'lessons/04#document', hrefLabel: 'الوصف والتوثيق' }
          ]
        },
        n4: {
          shot: 'sign',
          text: 'كيف يُؤمَّن المصدر؟',
          choices: [
            { text: 'في المكان: علامات تحذير ومراقبة للوصول بالتنسيق مع الجهة الرقابية، ثم توثيق في تقرير البحث.', tone: 'good', next: 'e_done',
              feedback: 'صحيح. هذه عناصر التأمين في المكان.',
              href: 'lessons/04#secure', hrefLabel: 'تأمين المصدر' },
            { text: 'نضع العلامات ثم نتركه دون مراقبة للوصول.', tone: 'bad', next: 'e_done',
              feedback: 'العلامات وحدها لا تكفي؛ يلزم مراقبة الوصول بالتنسيق مع الجهة الرقابية والتوثيق.',
              href: 'lessons/04#secure', hrefLabel: 'تأمين المصدر' }
          ]
        }
      },
      ends: {
        e_done: { shot: 'sign', title: 'اكتملت خطوات ما بعد العثور', text: 'مرّرتَ المصدر عبر الخطوات: علامات، وتقييم، ووصف، وتأمين في المكان مع التوثيق.' },
        e_moved: { shot: 'found', title: 'نُقل المصدر قبل التأمين', text: 'نقل الجسم يخالف مبدأ التأمين في المكان. الخطوات الصحيحة: علامات التحذير أولًا ثم التقييم والوصف والتأمين في موقعه.' }
      }
    }
  ];
})();
