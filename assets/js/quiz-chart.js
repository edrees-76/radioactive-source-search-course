/* البحث وتأمين المصادر المشعة — رسم السؤال المعتمد على الرسم (مشترك بين «اختبر فهمك» و«المراجعة الذكية») */
(function () {
  'use strict';
  window.FQ_buildChartFigure = function (q, el) {
    var fig = el('figure', { class: 'fq-chart-card' });

    var head = el('div', { class: 'fq-chart-head' }, [
      el('strong', { text: 'قراءة معدل العدّ عبر الزمن (cps)' }),
      el('span', { class: 'edu-badge', text: 'مثال تعليمي افتراضي' })
    ]);
    fig.appendChild(head);

    var yLabel = el('div', { class: 'fq-axis-html fq-y-html' });
    yLabel.innerHTML = 'المحور الرأسي: معدل العدّ (<bdi dir="ltr">cps</bdi>)';
    fig.appendChild(yLabel);

    var svgWrap = el('div', { class: 'fq-chart-svg-wrap' });
    svgWrap.innerHTML =
      '<svg class="fq-chart-svg" viewBox="0 0 560 198" role="img" aria-labelledby="fq-chart-title fq-chart-desc">' +
        '<title id="fq-chart-title">رسم زمني مبسط يوضح ارتفاع معدل العدّ — مثال تعليمي افتراضي</title>' +
        '<desc id="fq-chart-desc">يبدأ معدل العدّ مستقرًا عند نحو 15 عدة في الثانية من الثانية 0 إلى الثانية 20، ثم يرتفع تدريجيًا ليصل إلى نحو 85 عدة في الثانية عند الثانية 60.</desc>' +
        '<rect x="46" y="14" width="492" height="154" rx="8" fill="#FAF7F0" stroke="#ddd5c3" stroke-width="1"/>' +
        '<line x1="46" y1="138" x2="538" y2="138" stroke="#e4ddce" stroke-dasharray="4 4"/>' +
        '<line x1="46" y1="96" x2="538" y2="96" stroke="#e4ddce" stroke-dasharray="4 4"/>' +
        '<line x1="46" y1="54" x2="538" y2="54" stroke="#e4ddce" stroke-dasharray="4 4"/>' +
        '<line x1="46" y1="168" x2="538" y2="168" stroke="#0A2E3B" stroke-width="1.5"/>' +
        '<line x1="46" y1="14" x2="46" y2="168" stroke="#0A2E3B" stroke-width="1.5"/>' +
        '<text x="38" y="142" text-anchor="end" font-size="12" fill="#4a545a">20</text>' +
        '<text x="38" y="100" text-anchor="end" font-size="12" fill="#4a545a">50</text>' +
        '<text x="38" y="58" text-anchor="end" font-size="12" fill="#4a545a">80</text>' +
        '<text x="64" y="188" text-anchor="middle" font-size="12" fill="#4a545a">0</text>' +
        '<text x="218" y="188" text-anchor="middle" font-size="12" fill="#4a545a">20</text>' +
        '<text x="372" y="188" text-anchor="middle" font-size="12" fill="#4a545a">40</text>' +
        '<text x="524" y="188" text-anchor="middle" font-size="12" fill="#4a545a">60</text>' +
        '<path d="M 64 146 L 141 144 L 218 142 L 280 124 L 342 94 L 414 68 L 474 52 L 524 44 L 524 168 L 64 168 Z" fill="rgba(15, 94, 102, 0.14)"/>' +
        '<polyline fill="none" stroke="#0F5E66" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="64,146 141,144 218,142 280,124 342,94 414,68 474,52 524,44"/>' +
        '<circle cx="64" cy="146" r="4.5" fill="#0A2E3B"/>' +
        '<circle cx="218" cy="142" r="4.5" fill="#0A2E3B"/>' +
        '<circle cx="342" cy="94" r="4.5" fill="#0F5E66"/>' +
        '<circle cx="524" cy="44" r="5.5" fill="#B3261E" stroke="#ffffff" stroke-width="2"/>' +
        '<text x="518" y="32" text-anchor="end" font-size="12" font-weight="700" fill="#B3261E" direction="ltr" unicode-bidi="isolate">~85 cps</text>' +
        '<text x="72" y="132" text-anchor="start" font-size="12" font-weight="700" fill="#0A2E3B" direction="ltr" unicode-bidi="isolate">~15 cps</text>' +
      '</svg>';
    fig.appendChild(svgWrap);

    var xLabel = el('div', { class: 'fq-axis-html fq-x-html', text: 'المحور الأفقي: الزمن (بالثواني)' });
    fig.appendChild(xLabel);

    var cap = el('figcaption', {
      class: 'fq-chart-caption',
      text: q.chartCaption
    });
    fig.appendChild(cap);

    return fig;
  };
})();
