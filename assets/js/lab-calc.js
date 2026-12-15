/* المعمل: حاسبتان تعليميتان — (1) المسافة والزمن والحجب، (2) اضمحلال نشاط النظير.
   الصيغ: قانون التربيع العكسي لمصدر نقطي، وتخفيف أسّي بسُمك التخفيف إلى النصف، وقانون الاضمحلال الإشعاعي. */
(function () {
  'use strict';

  /* ---------- تنسيق الأرقام ---------- */
  function fmt(n) {
    if (!isFinite(n)) return '—';
    if (n === 0) return '0';
    var abs = Math.abs(n);
    var digits = abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 1 ? 2 : abs >= 0.01 ? 3 : 4;
    if (abs < 0.0001) return n.toExponential(2);
    return n.toLocaleString('ar-EG-u-nu-latn', { maximumFractionDigits: digits });
  }
  function num(form, name) {
    var v = form.elements[name].value;
    return v === '' ? NaN : Number(v);
  }
  function show(out, html, bad) {
    out.innerHTML = html;
    out.classList.toggle('is-error', !!bad);
  }

  /* ---------- الوحدات: القاعدة الداخلية µSv ---------- */
  var TO_USV = { nsv: 0.001, usv: 1, msv: 1000, sv: 1e6, mrem: 10 };
  function familyOf(unit) { return unit === 'mrem' ? 'rem' : 'sv'; }
  // يختار وحدة مناسبة للقيمة (µSv) ويعيد نصًا مثل «2.5 mSv». perHour يضيف «/h»
  function withUnit(usv, family, perHour) {
    var abs = Math.abs(usv), v, u;
    if (family === 'rem') {
      var mrem = usv / 10;
      if (abs === 0) { v = 0; u = 'mrem'; }
      else if (Math.abs(mrem) >= 1000) { v = mrem / 1000; u = 'rem'; }
      else if (Math.abs(mrem) >= 1) { v = mrem; u = 'mrem'; }
      else { v = mrem * 1000; u = 'µrem'; }
    } else if (abs === 0) { v = 0; u = 'µSv'; }
    else if (abs >= 1e6) { v = usv / 1e6; u = 'Sv'; }
    else if (abs >= 1000) { v = usv / 1000; u = 'mSv'; }
    else if (abs >= 1) { v = usv; u = 'µSv'; }
    else { v = usv * 1000; u = 'nSv'; }
    return '<bdi dir="ltr">' + fmt(v) + ' ' + u + (perHour ? '/h' : '') + '</bdi>';
  }

  /* ---------- 1) المسافة والزمن والحجب ---------- */
  // سُمك التخفيف إلى النصف (سم) — أمثلة تعليمية تقريبية من EPRI 1003390 (الجدول 2-1، ص 2-4 / PDF ص 38) دون تحديد لهندسة الحزمة أو عامل التراكم. للتعلّم فقط.
  var HVL = {
    cs137: { lead: 0.65, iron: 1.6, concrete: 4.8 },
    co60: { lead: 1.2, iron: 2.1, concrete: 6.2 }
  };
  var MAT_NAME = { lead: 'الرصاص', iron: 'الحديد', concrete: 'الخرسانة' };

  var dose = document.getElementById('calc-dose');
  var doseOut = document.getElementById('cd-out');
  if (dose && doseOut) {
    var calcDose = function () {
      var unit = dose.elements.unit.value, fam = familyOf(unit);
      var r0 = num(dose, 'r0') * TO_USV[unit];     // نحوّل المدخل إلى µSv/h داخليًا
      var d0 = num(dose, 'd0'), d = num(dose, 'd'), t = num(dose, 't');
      var mat = dose.elements.mat.value, nuc = dose.elements.nuc.value;
      dose.elements.th.disabled = mat === 'none';
      var th = mat === 'none' ? 0 : num(dose, 'th');
      var bad = [r0, d0, d, t, th].some(function (v) { return !isFinite(v) || v < 0; });
      if (bad) { show(doseOut, 'أدخل أرقامًا صالحة غير سالبة في كل الحقول.', true); return; }
      if (d0 <= 0 || d <= 0) { show(doseOut, 'يجب أن تكون المسافتان أكبر من صفر.', true); return; }

      var atDist = r0 * Math.pow(d0 / d, 2);
      var factor = 1;
      if (mat !== 'none') factor = Math.pow(0.5, th / HVL[nuc][mat]);
      var rate = atDist * factor;
      var received = rate * t / 60;
      var noShield = atDist * t / 60;
      var baseline = r0 * t / 60;   // البقاء عند مسافة القياس نفسها بلا حاجب
      if ([atDist, factor, rate, received, noShield, baseline].some(function (v) { return !isFinite(v); })) {
        show(doseOut, 'تعذّر إتمام الحساب لأن القيم المدخلة تنتج رقمًا غير منتهٍ. جرّب أرقامًا أصغر أو راجع الوحدات.', true);
        return;
      }

      var html = '<p><strong>معدل الجرعة عند المسافة الجديدة:</strong> ' + withUnit(atDist, fam, true) + '</p>';
      if (mat !== 'none') {
        html += '<p><strong>بعد الحاجب (' + MAT_NAME[mat] + '، ' + fmt(th) + ' سم):</strong> ' +
          withUnit(rate, fam, true) + '، أي يمرّ ' + fmt(factor * 100) + '% من الإشعاع.</p>';
      }
      html += '<p><strong>الجرعة المتوقعة خلال ' + fmt(t) + ' دقيقة:</strong> ' + withUnit(received, fam, false) + '</p>';
      if (baseline > 0 && received < baseline) {
        html += '<p class="lab-gain">أقل بنحو ' + fmt((1 - received / baseline) * 100) +
          '% من البقاء المدة نفسها عند مسافة القياس بلا حاجب (' + withUnit(baseline, fam, false) + ').</p>';
      } else if (baseline > 0 && received > baseline) {
        html += '<p class="lab-gain">أعلى من البقاء المدة نفسها عند مسافة القياس. ابتعد أكثر أو قلّل الزمن.</p>';
      }
      if (mat !== 'none' && noShield > 0) {
        html += '<p class="lab-note-inline">دون الحاجب كانت الجرعة ' + withUnit(noShield, fam, false) + '.</p>';
      }
      show(doseOut, html, false);
    };
    dose.addEventListener('input', calcDose);
    dose.addEventListener('change', calcDose);
    dose.addEventListener('submit', function (e) { e.preventDefault(); calcDose(); });
    calcDose();
  }

  /* ---------- 2) اضمحلال النشاط الإشعاعي ---------- */
  // أعمار النصف بالأيام وفق منشور ICRP 107 (ملف البيانات الرسمي ICRP-07.NDX، مع تقريب بعض القيم).
  var NUCLIDES = [
    { id: 'cs137', name: 'سيزيوم-137 (Cs-137)', days: 30.17 * 365.25 }, // ICRP-07.NDX (Cs-137): 30.1671y
    { id: 'co60', name: 'كوبالت-60 (Co-60)', days: 5.271 * 365.25 },   // ICRP-07.NDX (Co-60): 5.2713y
    { id: 'sr90', name: 'سترونشيوم-90 (Sr-90)', days: 28.79 * 365.25 }, // ICRP-07.NDX (Sr-90): 28.79y
    { id: 'ir192', name: 'إيريديوم-192 (Ir-192)', days: 73.83 },      // ICRP-07.NDX (Ir-192): 73.827d
    { id: 'am241', name: 'أمريسيوم-241 (Am-241)', days: 432.2 * 365.25 }, // ICRP-07.NDX (Am-241): 432.2y
    { id: 'ra226', name: 'راديوم-226 (Ra-226)', days: 1600 * 365.25 },  // ICRP-07.NDX (Ra-226): 1600y
    { id: 'i131', name: 'يود-131 (I-131)', days: 8.02 }                 // ICRP-07.NDX (I-131): 8.02070d
  ];
  var decay = document.getElementById('calc-decay');
  var decayOut = document.getElementById('cc-out');
  if (decay && decayOut) {
    var sel = decay.elements.nuc;
    NUCLIDES.forEach(function (n) {
      var o = document.createElement('option');
      o.value = n.id;
      o.textContent = n.name;
      sel.appendChild(o);
    });
    var humanDuration = function (days) {
      if (days >= 365.25 * 2) return fmt(days / 365.25) + ' سنة';
      if (days >= 60) return fmt(days / 30.4375) + ' شهرًا';
      return fmt(days) + ' يومًا';
    };
    var calcDecay = function () {
      var a0 = num(decay, 'a0'), t = num(decay, 't');
      var u = decay.elements.u.value;
      var n = NUCLIDES.filter(function (x) { return x.id === sel.value; })[0];
      if (!isFinite(a0) || !isFinite(t) || a0 < 0 || t < 0) {
        show(decayOut, 'أدخل أرقامًا صالحة غير سالبة.', true);
        return;
      }
      var days = u === 'y' ? t * 365.25 : t;
      var frac = Math.pow(0.5, days / n.days);
      var rem = a0 * frac;
      var tenth = n.days * Math.log(10) / Math.log(2);
      if ([days, frac, rem, tenth].some(function (v) { return !isFinite(v); })) {
        show(decayOut, 'تعذّر إتمام الحساب لأن القيم المدخلة تنتج رقمًا غير منتهٍ. جرّب أرقامًا أصغر أو راجع وحدة المدة.', true);
        return;
      }
      var html = '<p><strong>عمر النصف:</strong> ' + humanDuration(n.days) + '</p>' +
        '<p><strong>المتبقي بعد ' + fmt(t) + (u === 'y' ? ' سنة' : ' يومًا') + ':</strong> ' + fmt(frac * 100) + '% من النشاط، أي <bdi dir="ltr">' + fmt(rem) + '</bdi> من أصل <bdi dir="ltr">' + fmt(a0) + '</bdi>.</p>' +
        '<p><strong>الزمن حتى يهبط النشاط إلى عُشره:</strong> ' + humanDuration(tenth) + '.</p>';
      if (n.days > 365.25 * 100) {
        html += '<p class="lab-gain">عمر نصفه طويل جدًا؛ يبقى المصدر خطرًا لقرون ولا يضعف ضعفًا يُعتدّ به في عمر الإنسان.</p>';
      } else if (frac < 0.5) {
        html += '<p class="lab-gain">النشاط اضمحل، لكن المصدر القديم قد يبقى خطرًا؛ فالاضمحلال لا يجعله آمنًا.</p>';
      }
      show(decayOut, html, false);
    };
    decay.addEventListener('input', calcDecay);
    decay.addEventListener('change', calcDecay);
    decay.addEventListener('submit', function (e) { e.preventDefault(); calcDecay(); });
    calcDecay();
  }
})();
