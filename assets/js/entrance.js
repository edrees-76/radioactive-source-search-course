/* صفحة الدخول: مشهد البحث عن مصدر.
   مصدر ثابت تنطلق منه فوتونات في كل اتجاه، وجهاز كشف يحمله الزائر (فأرة أو إصبع) أو يتحرك وحده.
   القراءة تتبع قانون التربيع العكسي: الخلفية + ثابت ÷ مربع المسافة، والقيم توضيحية.
   يبدأ متحركًا، إلا مع «تقليل الحركة» أو على جهاز بلا كرت شاشة (gpu-check.js) فيبدأ ساكنًا ويشغّله الزر.
   الحركة تتوقف بالزر وعند إخفاء الصفحة؛ وتحريك الجهاز باليد يعمل دائمًا. */
(function () {
  'use strict';

  var gate = document.getElementById('gate');
  var canvas = gate && gate.querySelector('.gate-field');
  var ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;

  var stage = gate.querySelector('.gate-stage');
  var device = gate.querySelector('.gate-device');
  var readingEl = gate.querySelector('.gate-reading');
  var needleEl = gate.querySelector('.gate-needle');
  var rangeEl = gate.querySelector('.gate-range');
  var hintEl = gate.querySelector('.gate-hint');
  var pauseBtn = gate.querySelector('.gate-pause');

  var BACKGROUND = 0.12;      // ميكروسيفرت/ساعة
  var STRENGTH = 36;          // القراءة تقريبًا على بعد متر واحد
  var SCENE_METRES = 8;       // عرض المشهد بالأمتار
  var NEAR_METRES = 0.9;
  var SENSOR_Y = 0.07;        // موضع الحساس في صورة الجهاز (نسبة من ارتفاعها)
  var GRIP_Y = 0.6;           // موضع اليد
  var PHOTON_SPEED = 230;     // بكسل/ثانية
  var RING_GAP = 104;
  var HINT = hintEl.textContent;
  var HINT_NEAR = 'مصدر حقيقي؟ ابتعد، ولا تلمس، وأبلغ';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var paused;                 // يبدأ ساكنًا حتى يُقرَّر البدء في آخر الملف
  var box, src, dev, reach, pxPerMetre;
  var pos = null;             // موضع الحساس في إحداثيات اللوحة
  var tilt = -5;
  var target = null;          // موضع اليد؛ فارغ = يتحرك وحده
  var lastTouch = -1e9;
  var photons = [];
  var sparks = [];
  var raf = 0;
  var last = 0;
  var clock = 0;
  var emit = 0;
  var nextRead = 0;
  var near = false;
  var ringInk, photonInk;     // ألوان تتلاشى تحت العنوان
  var frames = 0;             // لقياس سرعة الجهاز في أول ثانيتين
  var firstFrame = 0;
  var lite = false;           // جهاز بطيء: إطارات أقل ولوحة أصغر

  function measure() {
    var g = gate.getBoundingClientRect();
    var s = stage.getBoundingClientRect();
    var css = getComputedStyle(gate);
    box = { x: s.left - g.left, y: s.top - g.top, w: s.width, h: s.height };
    src = { x: box.x + box.w * parseFloat(css.getPropertyValue('--src-x')), y: box.y + box.h * parseFloat(css.getPropertyValue('--src-y')) };
    dev = device.offsetWidth;
    pxPerMetre = box.w / SCENE_METRES;
    reach = Math.max(g.width, g.height) * 0.72;
    // دقة اللوحة محدودة حتى لا تثقل على شاشات العرض الكبيرة
    var scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (g.width * g.height))) * (lite ? 0.6 : 1);
    canvas.width = Math.round(g.width * scale);
    canvas.height = Math.round(g.height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    var stacked = css.getPropertyValue('--stacked').trim() === '1';
    ringInk = fade('124,196,199', stacked, g);
    photonInk = fade('255,216,79', stacked, g);
    if (!pos) pos = path(0);
    pos = clamp(pos);
  }

  // التلاشي نحو العنوان (يمينًا، أو فوقًا في الهاتف) داخل لون الخط: أخف كثيرًا من قناع CSS على اللوحة كلها
  function fade(rgb, stacked, g) {
    var ink = stacked ? ctx.createLinearGradient(0, g.height * 0.09, 0, g.height * 0.36)
      : ctx.createLinearGradient(g.width * 0.86, 0, g.width * 0.5, 0);
    ink.addColorStop(0, 'rgba(' + rgb + ',0)');
    ink.addColorStop(1, 'rgb(' + rgb + ')');
    return ink;
  }

  function clamp(p) {
    return {
      x: Math.min(box.x + box.w - dev * 0.24, Math.max(box.x + dev * 0.2, p.x)),
      y: Math.min(box.y + box.h - dev * 0.86, Math.max(box.y + 6, p.y))
    };
  }

  // المسار التلقائي: يقترب من المصدر ببطء ثم يبتعد عنه بزاوية مختلفة قليلًا
  function path(t) {
    var phase = t * Math.PI * 2 / 15;
    var close = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.4);
    var far = Math.min(box.w * 0.56, box.h * 1.1);
    var d = far + (dev * 0.1 - far) * close;
    var a = 0.36 + 0.3 * Math.sin(phase * 1.5 + 0.6);
    return clamp({ x: src.x + Math.cos(a) * d, y: src.y + Math.sin(a) * d * 0.9 });
  }

  function metres() {
    return Math.max(0.1, Math.hypot(pos.x - src.x, pos.y - src.y) / pxPerMetre);
  }

  function showReading(jitter) {
    var d = metres();
    var r = BACKGROUND + STRENGTH / (d * d + 0.08);
    r *= 1 + (jitter ? (Math.random() + Math.random() - 1) * 0.09 : 0);
    readingEl.textContent = r < 10 ? r.toFixed(2) : r < 100 ? r.toFixed(1) : r.toFixed(0);
    needleEl.style.setProperty('--n', Math.min(1, Math.max(0, (Math.log10(r) + 1.2) / 3.8)).toFixed(3));
    rangeEl.textContent = d.toFixed(1) + ' م';
    if ((d < NEAR_METRES) !== near) {
      near = !near;
      gate.classList.toggle('is-near', near);
      hintEl.textContent = near ? HINT_NEAR : HINT;
    }
  }

  function place() {
    device.style.left = '0';
    device.style.top = '0';
    device.style.margin = '0';
    device.style.transform = 'translate3d(' + (pos.x - box.x - dev / 2).toFixed(1) + 'px,' +
      (pos.y - box.y - dev * SENSOR_Y).toFixed(1) + 'px,0) rotate(' + tilt.toFixed(2) + 'deg)';
    // المسافة مكتوبة في منتصف الخط بين المصدر والحساس
    var d = Math.hypot(pos.x - src.x, pos.y - src.y);
    rangeEl.style.opacity = d > 150 ? 1 : 0;
    rangeEl.style.transform = 'translate(' + ((pos.x + src.x) / 2 - box.x).toFixed(1) + 'px,' +
      ((pos.y + src.y) / 2 - box.y).toFixed(1) + 'px) translate(-50%,-50%)';
  }

  function draw() {
    var i, r, p;
    ctx.clearRect(0, 0, gate.clientWidth, gate.clientHeight);

    for (r = 40 + (clock * 34) % RING_GAP; r < reach * 0.9; r += RING_GAP) {
      ctx.globalAlpha = 0.62 * Math.pow(1 - r / reach, 1.5) * Math.min(1, (r - 30) / 40);
      ctx.strokeStyle = ringInk;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(src.x, src.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    var d = Math.hypot(pos.x - src.x, pos.y - src.y);
    if (d > 60) {
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#e4f4f4';
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.moveTo(src.x + (pos.x - src.x) * 30 / d, src.y + (pos.y - src.y) * 30 / d);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.strokeStyle = photonInk;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (i = 0; i < photons.length; i++) {
      p = photons[i];
      ctx.globalAlpha = 0.95 * Math.pow(Math.max(0, 1 - p.r / reach), 1.3);
      ctx.beginPath();
      ctx.moveTo(src.x + p.c * p.r, src.y + p.s * p.r);
      ctx.lineTo(src.x + p.c * (p.r + 11), src.y + p.s * (p.r + 11));
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffd84f';
    for (i = 0; i < sparks.length; i++) {
      p = sparks[i];
      ctx.globalAlpha = 1 - p.t;
      ctx.lineWidth = 2.5 * (1 - p.t) + 0.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5 + p.t * 22, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function emitPhoton(r) {
    var a = Math.random() * Math.PI * 2;
    photons.push({ a: a, c: Math.cos(a), s: Math.sin(a), r: r });
  }

  // فوتون يصل إلى مسافة الحساس وضمن اتجاهه يُمتص ويظهر وميض: القريب يلتقط أكثر
  function movePhotons(dt) {
    var dx = pos.x - src.x;
    var dy = pos.y - src.y;
    var d = Math.hypot(dx, dy);
    var angle = Math.atan2(dy, dx);
    var half = Math.atan2(dev * 0.24, Math.max(d, 20));
    for (var i = photons.length - 1; i >= 0; i--) {
      var p = photons[i];
      var before = p.r;
      p.r += PHOTON_SPEED * dt;
      if (before < d && p.r >= d) {
        var off = Math.abs(Math.atan2(Math.sin(p.a - angle), Math.cos(p.a - angle)));
        if (off < half) {
          sparks.push({ x: src.x + p.c * d, y: src.y + p.s * d, t: 0 });
          photons.splice(i, 1);
          continue;
        }
      }
      if (p.r > reach) photons.splice(i, 1);
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      sparks[i].t += dt * 3.2;
      if (sparks[i].t >= 1) sparks.splice(i, 1);
    }
  }

  function frame(now) {
    raf = 0;
    if (!last) { frames = 0; firstFrame = now; }
    if (!lite && ++frames === 90 && now - firstFrame > 90 * 25) {
      lite = true;
      measure();
    }
    // الحركة التلقائية بطيئة فتكفيها 30 إطارًا في الثانية (15 على الجهاز البطيء)، ومتابعة اليد بكامل السرعة
    var manual = target && now - lastTouch < 2600;
    if (last && now - last < (lite ? 60 : manual ? 0 : 30)) return run();
    var dt = last ? Math.min(0.07, (now - last) / 1000) : 0.016;
    last = now;
    clock += dt;

    var goal = manual ? target : path(clock);
    var k = 1 - Math.exp(-dt * (manual ? 9 : 2.6));
    var vx = (goal.x - pos.x) * k;
    pos.x += vx;
    pos.y += (goal.y - pos.y) * k;
    tilt += (Math.max(-13, Math.min(9, -5 + vx / dt * 0.027)) - tilt) * (1 - Math.exp(-dt * 6));

    emit += dt * (box.w < 600 ? 20 : 34);
    while (emit > 1) { emit -= 1; emitPhoton(24); }
    movePhotons(dt);
    if (now > nextRead) { nextRead = now + 190; showReading(true); }
    place();
    draw();
    run();
  }

  function run() {
    if (!paused && !document.hidden && !raf) raf = window.requestAnimationFrame(frame);
  }

  // لقطة ثابتة كاملة: عند إيقاف الحركة، أو مع كل تحريك يدوي أثناء الإيقاف
  function still() {
    if (target) pos = { x: target.x, y: target.y };
    showReading(false);
    place();
    draw();
  }

  function setPaused(value) {
    paused = value;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (paused) {
      window.cancelAnimationFrame(raf);
      raf = 0;
      still();
    } else {
      last = 0;
      run();
    }
  }

  function follow(event) {
    var g = gate.getBoundingClientRect();
    target = clamp({ x: event.clientX - g.left, y: event.clientY - g.top - dev * (GRIP_Y - SENSOR_Y) });
    lastTouch = performance.now();
    if (paused) still();
  }
  stage.addEventListener('pointermove', follow);
  stage.addEventListener('pointerdown', follow);

  pauseBtn.hidden = false;
  pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  reduced.addEventListener('change', begin);
  document.addEventListener('visibilitychange', function () { last = 0; run(); });

  measure();
  // يبدأ المشهد ممتلئًا لا فارغًا
  for (var i = 0, n = Math.round(reach / PHOTON_SPEED * 24); i < n; i++) emitPhoton(Math.random() * reach);
  setPaused(true);
  function begin() { setPaused(reduced.matches || !window.hasGpu()); }
  // القرار بعد أول رسم للصفحة، حتى لا يؤخره فحص كرت الشاشة؛ ومن ضغط الزر قبله فالقرار قراره
  function decide() { if (!raf) begin(); }
  if ('requestIdleCallback' in window) window.requestIdleCallback(decide, { timeout: 700 });
  else window.setTimeout(decide, 200);
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () { measure(); if (paused) still(); }).observe(gate);
  }
})();
