# قائمة تدقيق أرقام نطاقات الأجهزة (الدرس 2)

الغرض: مقارنة كل رقم في جدول «نطاقات قياس الأجهزة» (`lessons/02.html`، قسم `#dose-ranges`) بنشرة المصنّع الأصلية، وتسجيل رقم الصفحة، ليكون التدقيق القادم أسرع.
الرسم نفسه منقول من مخطط US DOE / NNSA في ملف «ACE Scanner» (ص1 وص5)، فالرقم الأول أدناه هو رقم المصدر، والثاني ما تذكره نشرة المصنّع كما وثّقه الموقع في «ملاحظات التدقيق». لم يُتحقق من الأرقام في الجدول الثاني من هنا: افتح كل رابط وتأكد.

طريقة العمل: افتح الرابط، ابحث عن مواصفة «Range / Measuring range / Dose rate»، ثم اكتب رقم الصفحة وضع علامة ✅ أو اكتب القيمة الصحيحة.

| الجهاز | رقم مخطط المصدر | ما يذكره مرجع الدورة | الرابط (من صفحات الموقع) | الصفحة | التحقق |
|---|---|---|---|---|---|
| PACKEYE | ~Background – 26 µSv/h | جهاز بحث عالي الحساسية (NBR: >3000–5000 cps/µSv/h)، وليس مقياس جرعة عالي المدى | htds.fr (نشرة PackEye ص1) / Thermo Fisher | | ☐ |
| Radiagem 2000 + SG-2R | 0.01 – 25 µSv/h | دليل Radiagem 2000: SG-2R معدل الجرعة 0–50 mSv/h (ونطاق العد 0–90 kcps) — الوحدة mSv/h مؤكدة من المختص | `assets/refs/03d-radiagem-2000-guide-public.pdf` | 12 | ✅ |
| Inspector 1000 | (ضمن الصف نفسه) | أنبوب GM في القاعدة: 0.01 µSv/h – 10 mSv/h | `assets/refs/inspector-1000-guide.pdf` | 11 | ☐ |
| RadEye | 0.01 – 250 µSv/h | RadEye G/G-10: من 0.5 µSv/h حتى 100 mSv/h | Thermo Fisher (RadEye) | | ☐ |
| RadEye-ER | 0.01 µSv/h – 100 mSv/h | PRD-ER / SPRD-ER: من الخلفية حتى 100 mSv/h (أو 10 Sv/h في بعض الطرازات) | Laurus Systems (`db-066e_revf_radeyeprd-er.pdf`، ص18 وص20) | 18، 20 | ☐ |
| Model 19A | 0.05 – 5 µSv/h | يطابق دليل Ludlum | ludlums.com (Model 19A) | | ☐ |
| Radiagem 2000 (الوحدة الأساسية) | 0.1 µSv/h – 100 mSv/h | الحد الأعلى 100 mSv/h مؤكد؛ الحد الأدنى غير مذكور في الدليل | `assets/refs/03d-radiagem-2000-guide-public.pdf` | 5 | ☐ |
| Model 9-4 | 2 µSv/h – 500 mSv/h | يطابق دليل Ludlum | ludlums.com (Model 9-4) | | ☐ |
| TELE-STTC | 0.3 µSv/h – 10 Sv/h | يطابق الدليل: 0.3 µSv/h – 10 Sv/h | `assets/refs/03d-radiagem-2000-guide-public.pdf` | 15 | ☐ |

## روابط أخرى فيها `#page=` ولا يتحقق منها فحص الروابط الآلي
- DOE-HDBK-1131-2007، `#page=58`: افتح الملف وتأكد أن الصفحة 58 في عارض PDF هي المقصودة بالاستشهاد.
- Canberra Inspector 1000 (دليل المستخدم)، `#page=168`.
- (أُزيلت روابط Mirion الخارجية كلها لأنها معطوبة؛ مصدر SPIR-Ace الآن `assets/docs/spir-ace.pdf` فقط.)
- PackEye (`PackEyeDatasheet.pdf`)، `#page=1`.

## بعد التدقيق
إذا اختلف رقم، عدّل `lessons/02.html` (صف الجدول وفقرة «ملاحظات التدقيق») وأخبر Claude ليعدّل المخطط البياني ويشغّل الاختبارات.
