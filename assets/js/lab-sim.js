/* المعمل: «محاكي البحث بالعدّاد» — مصدر مخفي في شبكة 10×10، وقراءة تتبع قانون التربيع العكسي
   مع عشوائية بواسون ونقرات صوتية اختيارية (Web Audio). لا يعتمد على أي مكتبة. */
(function () {
  'use strict';

  var app = document.getElementById('lab-app');
  var canvas = document.getElementById('lab-canvas');
  var grid = document.getElementById('lab-grid');
  if (!app) return;
  // المحاكي ظاهر من البداية حين يعمل JavaScript (حتى لا تقفز الصفحة)؛ يُخفى إن لم يدعم المتصفح canvas.
  if (!canvas || !grid || !canvas.getContext) { app.hidden = true; return; }

  var ctx = canvas.getContext('2d');
  var N = 10;                 // أبعاد الشبكة (خلية = متر تقريبًا)
  var BG = 1.5;               // الخلفية الطبيعية (نبضة/ثانية)
  var D0SQ = 0.35;            // يمنع القسمة على صفر عند موقع المصدر نفسه
  var WINDOW_MS = 2000;       // نافذة حساب القراءة المعروضة
  var BEST_KEY = 'rss_lab_best';

  var LEVELS = {
    1: { name: 'مصدر مكشوف', desc: 'مصدر واحد بلا حاجب. تزداد القراءة بوضوح كلما اقتربت منه.', sources: [{ s: 40 }], par: [25, 45] },
    2: { name: 'مصدر خلف حاجب', desc: 'المصدر محجوب، فتضعف قراءته كثيرًا ولا تظهر إلا عند الاقتراب. ابحث بتأنٍّ وقف في كل نقطة.', sources: [{ s: 8 }], par: [32, 55] },
    3: { name: 'مصدران', desc: 'مصدران أحدهما أقوى من الآخر. أعلن عن كل واحد على حدة، ولا تتوقف بعد الأول.', sources: [{ s: 40 }, { s: 14 }], par: [45, 75] }
  };

  var el = {
    desc: document.getElementById('lab-level-desc'),
    reading: document.getElementById('lab-reading'),
    meter: document.getElementById('lab-meter-fill'),
    pos: document.getElementById('lab-pos'),
    steps: document.getElementById('lab-steps'),
    misses: document.getElementById('lab-misses'),
    best: document.getElementById('lab-best'),
    declare: document.getElementById('lab-declare'),
    sound: document.getElementById('lab-sound'),
    restart: document.getElementById('lab-restart'),
    feedback: document.getElementById('lab-feedback'),
    live: document.getElementById('lab-live')
  };
  var levelBtns = Array.prototype.slice.call(app.querySelectorAll('.lab-level'));
  var padBtns = Array.prototype.slice.call(app.querySelectorAll('.lab-key'));

  /* ---------- أدوات ---------- */
  var seedParam = (function () {
    var m = /[?&]seed=(\d+)/.exec(window.location.search);
    return m ? parseInt(m[1], 10) : null;
  })();
  var runCount = 0;
  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {            // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function newRng() {
    var seed = seedParam !== null ? seedParam + runCount : (Math.random() * 4294967296) >>> 0;
    runCount++;
    return makeRng(seed);
  }

  function readBest() {
    try { return JSON.parse(window.localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; }
  }
  function writeBest(obj) {
    try { window.localStorage.setItem(BEST_KEY, JSON.stringify(obj)); } catch (e) { /* التخزين معطّل */ }
  }
  /* العدد مع معدوده بقواعد العربية: 1 مفرد، 2 مثنى، 3–10 جمع، 11–99 مفرد منصوب،
     ومئة فما فوق بحسب آخر رقمين (مثل 103 خطوات و150 خطوةً و200 خطوة). */
  function countAr(n, one, two, plural, singAcc, singGen) {
    if (n === 1) return one;
    if (n === 2) return two;
    var r = n % 100;
    if (r >= 3 && r <= 10) return n + ' ' + plural;
    if (r >= 11) return n + ' ' + singAcc;
    return n + ' ' + singGen;      // 100، 101، 102، 200 …
  }
  function stars(n) {
    var out = '';
    for (var i = 0; i < 3; i++) out += i < n ? '★' : '☆';
    return out;
  }

  /* ---------- الحالة ---------- */
  var st = null;
  var clicks = [];       // أزمنة النقرات داخل النافذة
  var timer = null;
  var soundOn = false;
  var audio = null;
  var lastBand = '';
  var lastLiveAt = 0;

  function dist2(ax, ay, bx, by) { return (ax - bx) * (ax - bx) + (ay - by) * (ay - by); }

  function rateAt(x, y) {
    var r = BG;
    for (var i = 0; i < st.sources.length; i++) {
      var s = st.sources[i];
      r += s.s / (dist2(x, y, s.x, s.y) + D0SQ);
    }
    return r;
  }

  function startGame(level) {
    var rng = newRng();
    var cfg = LEVELS[level];
    var px = 0, py = N - 1;       // البداية: الزاوية السفلية اليسرى
    var sources = [];
    cfg.sources.forEach(function (def) {
      var tries = 0, x, y, ok;
      do {
        x = Math.floor(rng() * N);
        y = Math.floor(rng() * N);
        ok = dist2(x, y, px, py) >= 25;               // بعيد عن نقطة البداية
        for (var i = 0; i < sources.length; i++) {
          if (dist2(x, y, sources[i].x, sources[i].y) < 16) ok = false;   // المصدران متباعدان
        }
        tries++;
      } while (!ok && tries < 200);
      sources.push({ x: x, y: y, s: def.s, found: false });
    });
    st = {
      level: level, x: px, y: py, steps: 0, misses: 0, done: false,
      sources: sources, cells: {}, reading: 0
    };
    clicks = [];
    lastBand = '';
    el.desc.textContent = cfg.desc;
    el.feedback.textContent = '';
    el.declare.disabled = false;
    levelBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-level')) === level));
    });
    updateBest();
    scheduleClick();
    render();
  }

  /* ---------- النقرات (عملية بواسون) ----------
     تُولَّد النقرات على دفعات كل PUMP_MS بدل مؤقّت مستقل لكل نقرة: عند المصدر
     يتجاوز المعدل 100 نقرة/ثانية، ومؤقّت لكل نقرة يُغرق الخيط الرئيسي على
     الأجهزة الضعيفة فتتجمّد الصفحة. التوزيع الإحصائي نفسه (فواصل أُسّية). */
  var PUMP_MS = 50;
  var nextAt = 0;        // زمن النقرة القادمة (ms)

  /* فاصل أُسّي بالمللي ثانية؛ حدّ أدنى صغير يمنع حلقة لا نهائية لو أعاد Math.random صفرًا */
  function gap(rate) { return Math.max(0.05, -Math.log(1 - Math.random()) / rate * 1000); }

  /* يُستدعى عند بدء اللعب أو تغيّر الموقع: يعيد ضبط النقرة القادمة بالمعدل الجديد
     (عملية بواسون بلا ذاكرة، فإعادة الضبط لا تغيّر التوزيع). */
  function scheduleClick() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!st || st.done || document.hidden) return;
    nextAt = Date.now() + gap(rateAt(st.x, st.y));
    timer = setTimeout(pump, PUMP_MS);
  }
  function pump() {
    timer = null;
    if (!st || st.done || document.hidden) return;
    var now = Date.now();
    var rate = rateAt(st.x, st.y);
    while (nextAt <= now) {
      clicks.push(nextAt);
      // تأخير الصوت دفعة واحدة ليتوزّع على زمنه الحقيقي بدل أن يُسمع متكتّلًا
      if (soundOn) playClick((nextAt - now + PUMP_MS) / 1000);
      nextAt += gap(rate);
    }
    timer = setTimeout(pump, PUMP_MS);
  }
  function playClick(delay) {
    if (!audio || audio.state !== 'running') return;
    var when = audio.currentTime + Math.max(0, delay || 0);
    if (when - (playClick.last || 0) < 0.012) return;   // حدّ أقصى ~80 نقرة/ثانية
    playClick.last = when;
    var src = audio.createBufferSource();
    src.buffer = playClick.buf;
    var g = audio.createGain();
    g.gain.value = 0.35;
    src.connect(g);
    g.connect(audio.destination);
    src.start(when);
  }
  function setupAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audio) {
      audio = new AC();
      var len = Math.floor(audio.sampleRate * 0.012);
      var buf = audio.createBuffer(1, len, audio.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      playClick.buf = buf;
    }
    if (audio.state === 'suspended' && audio.resume) audio.resume();
    return true;
  }

  /* ---------- القراءة المعروضة ---------- */
  function tickReading() {
    if (!st || st.done || document.hidden) return;
    var now = Date.now();
    while (clicks.length && now - clicks[0] > WINDOW_MS) clicks.shift();
    var cps = clicks.length / (WINDOW_MS / 1000);
    st.reading = cps;
    var key = st.x + ',' + st.y;
    var prev = st.cells[key];
    // تسجّل الخلية أعلى قراءة وُجدت وأنت واقف فيها
    if (prev === undefined || cps > prev) st.cells[key] = cps;
    el.reading.textContent = cps.toFixed(1);
    var pct = Math.min(100, Math.log10(1 + cps) / Math.log10(121) * 100);
    el.meter.style.width = pct + '%';
    announceBand(cps);
    draw();
  }
  function bandOf(cps) {
    if (cps < 4) return 'منخفضة';
    if (cps < 12) return 'مرتفعة قليلًا';
    if (cps < 35) return 'مرتفعة';
    return 'عالية جدًا';
  }
  function announceBand(cps) {
    var band = bandOf(cps);
    var now = Date.now();
    if (band !== lastBand && now - lastLiveAt > 1500) {
      lastBand = band;
      lastLiveAt = now;
      el.live.textContent = 'القراءة ' + band;
    }
  }

  /* ---------- الرسم ---------- */
  function heatColor(cps) {
    if (cps < 3) return 'rgba(95,169,173,0.20)';
    if (cps < 8) return 'rgba(95,169,173,0.55)';
    if (cps < 20) return 'rgba(244,194,27,0.70)';
    if (cps < 50) return 'rgba(239,125,32,0.80)';
    return 'rgba(179,38,30,0.85)';
  }
  function draw() {
    if (!st) return;
    var W = canvas.width, cs = W / N, x, y;
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, W, W);
    for (var k in st.cells) {
      var p = k.split(',');
      ctx.fillStyle = heatColor(st.cells[k]);
      ctx.fillRect(p[0] * cs, p[1] * cs, cs, cs);
    }
    ctx.strokeStyle = '#ddd5c3';
    ctx.lineWidth = 1;
    for (var i = 0; i <= N; i++) {
      ctx.beginPath(); ctx.moveTo(i * cs + 0.5, 0); ctx.lineTo(i * cs + 0.5, W); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cs + 0.5); ctx.lineTo(W, i * cs + 0.5); ctx.stroke();
    }
    // المصادر المكتشفة أو عند انتهاء اللعبة
    st.sources.forEach(function (s) {
      if (!s.found && !st.done) return;
      x = (s.x + 0.5) * cs; y = (s.y + 0.5) * cs;
      ctx.fillStyle = s.found ? '#F4C21B' : '#ffffff';
      ctx.strokeStyle = '#0A2E3B';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, cs * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0A2E3B';
      for (var a = 0; a < 3; a++) {      // رمز الإشعاع المبسّط
        var ang = a * 2 * Math.PI / 3 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, cs * 0.26, ang - Math.PI / 6, ang + Math.PI / 6);
        ctx.closePath();
        ctx.fill();
      }
    });
    // الكاشف
    x = (st.x + 0.5) * cs; y = (st.y + 0.5) * cs;
    ctx.strokeStyle = '#0A2E3B';
    ctx.fillStyle = '#0F5E66';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, cs * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - cs * 0.38, y); ctx.lineTo(x + cs * 0.38, y);
    ctx.moveTo(x, y - cs * 0.38); ctx.lineTo(x, y + cs * 0.38);
    ctx.stroke();
  }

  function render() {
    el.pos.textContent = 'عمود ' + (st.x + 1) + '، صف ' + (st.y + 1);
    el.steps.textContent = String(st.steps);
    el.misses.textContent = String(st.misses);
    draw();
  }
  function updateBest() {
    var b = readBest()[st.level];
    el.best.textContent = b ? stars(b) : '—';
    el.best.setAttribute('aria-label', b ? b + ' من 3 نجوم' : 'لا توجد نتيجة بعد');
  }

  /* ---------- الحركة ---------- */
  function moveTo(nx, ny) {
    if (!st || st.done) return;
    nx = Math.max(0, Math.min(N - 1, nx));
    ny = Math.max(0, Math.min(N - 1, ny));
    if (nx === st.x && ny === st.y) return;
    st.steps += Math.max(Math.abs(nx - st.x), Math.abs(ny - st.y));
    st.x = nx; st.y = ny;
    clicks = [];                       // قراءة جديدة لموقع جديد
    scheduleClick();
    render();
  }
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function step(dir) { moveTo(st.x + DIRS[dir][0], st.y + DIRS[dir][1]); }

  grid.addEventListener('keydown', function (e) {
    var map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[e.key]) { e.preventDefault(); step(map[e.key]); }
    else if (e.key === 'Enter') { e.preventDefault(); declare(); }
  });
  padBtns.forEach(function (b) {
    b.addEventListener('click', function () { step(b.getAttribute('data-dir')); grid.focus({ preventScroll: true }); });
  });
  canvas.parentNode.addEventListener('click', function (e) {
    var r = canvas.getBoundingClientRect();
    var cx = Math.floor((e.clientX - r.left) / r.width * N);
    var cy = Math.floor((e.clientY - r.top) / r.height * N);
    if (cx >= 0 && cx < N && cy >= 0 && cy < N) moveTo(cx, cy);
    grid.focus({ preventScroll: true });
  });

  /* ---------- الإعلان عن المصدر ---------- */
  function declare() {
    if (!st || st.done) return;
    var hit = null;
    st.sources.forEach(function (s) {
      if (!s.found && Math.max(Math.abs(s.x - st.x), Math.abs(s.y - st.y)) <= 1) hit = s;
    });
    var left;
    if (!hit) {
      st.misses++;
      el.feedback.textContent = 'لا يوجد مصدر غير مكتشف في هذه النقطة أو بجوارها. واصل المسح.';
      render();
      return;
    }
    hit.found = true;
    left = st.sources.filter(function (s) { return !s.found; }).length;
    if (left > 0) {
      el.feedback.textContent = 'أصبت. بقي ' + (left === 1 ? 'مصدر واحد' : left + ' مصادر') + '. واصل البحث.';
      render();
      return;
    }
    finish();
  }
  function finish() {
    st.done = true;
    el.declare.disabled = true;
    if (timer) { clearTimeout(timer); timer = null; }
    var par = LEVELS[st.level].par;
    var n = st.steps <= par[0] ? 3 : st.steps <= par[1] ? 2 : 1;
    if (st.misses >= 3) n = Math.max(1, n - 1);
    var best = readBest();
    if (!best[st.level] || n > best[st.level]) { best[st.level] = n; writeBest(best); }
    updateBest();
    var tip = n === 3
      ? 'أداء ممتاز. المسح المنتظم هو سر قلّة الخطوات.'
      : 'جرّب مسحًا منتظمًا في صفوف متوازية، فهو يغطي الموقع بخطوات أقل.';
    var stepsTxt = countAr(st.steps, 'خطوة واحدة', 'خطوتين', 'خطوات', 'خطوةً', 'خطوة');
    var missTxt = st.misses === 0 ? 'ودون إعلانات خاطئة'
      : 'ومع ' + countAr(st.misses, 'إعلان خاطئ واحد', 'إعلانين خاطئين', 'إعلانات خاطئة', 'إعلانًا خاطئًا', 'إعلان خاطئ');
    el.feedback.textContent = 'وجدت ' + (st.sources.length > 1 ? 'المصدرين' : 'المصدر') +
      ' في ' + stepsTxt + ' ' + missTxt + '. تقييمك ' + stars(n) + '. ' + tip;
    el.live.textContent = el.feedback.textContent;
    render();
  }

  /* ---------- الأزرار ---------- */
  levelBtns.forEach(function (b) {
    b.addEventListener('click', function () { startGame(Number(b.getAttribute('data-level'))); grid.focus({ preventScroll: true }); });
  });
  el.restart.addEventListener('click', function () { startGame(st.level); grid.focus({ preventScroll: true }); });
  el.declare.addEventListener('click', function () { declare(); grid.focus({ preventScroll: true }); });
  el.sound.addEventListener('click', function () {
    if (!soundOn) {
      if (!setupAudio()) {
        el.feedback.textContent = 'متصفحك لا يدعم تشغيل الصوت هنا. القراءة المرئية تكفي للتمرين.';
        return;
      }
      soundOn = true;
    } else {
      soundOn = false;
    }
    el.sound.setAttribute('aria-pressed', String(soundOn));
    el.sound.textContent = soundOn ? 'إيقاف الصوت' : 'تشغيل الصوت';
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (timer) { clearTimeout(timer); timer = null; } }
    else scheduleClick();
  });

  /* ---------- تصحيح للاختبارات الآلية (يُفعَّل بـ ?debug=1 فقط) ---------- */
  if (/[?&]debug=1/.test(window.location.search)) {
    window.RSS_LAB = {
      state: function () { return st; },
      rateAt: function (x, y) { return rateAt(x, y); },
      countAr: countAr,
      pushClicks: function (n) { for (var i = 0; i < n; i++) clicks.push(Date.now()); tickReading(); }
    };
  }

  startGame(1);
  setInterval(tickReading, 250);
})();
