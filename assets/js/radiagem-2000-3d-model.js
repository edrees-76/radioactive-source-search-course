/* نموذج تعليمي ثلاثي الأبعاد لجهاز Radiagem 2000 المستقل (نموذج توضيحي، لا نسخة مطابقة)
   يصدّر أيضًا createRadiagem2000Unit() المشتركة التي يستوردها radiagem-3d-model.js
   (Radiagem 2000 مع مجس SG-2R) كي يظهر هيكل الجهاز بالمظهر نفسه في النموذجين.

   المراجع: صورة assets/img/devices/radiagem-2000.jpg، ودليل 03d (PDF ص 6: الواجهة الأمامية،
   ومنظر الطرف العلوي من الخلف: مكوّن البطارية البارز وموصل المجس والنقطة الحمراء).
   الأبعاد التقريبية المعتمدة هنا ~ 165 × 88 × 46 مم (تقدير من الصور، لا من ورقة مواصفات).
   الوحدة الداخلية للبناء: المليمتر، ثم يُصغَّر الهيكل بالمعامل RADIAGEM_SCALE. */
import * as THREE from '../vendor/three.module.min.js';

export var RADIAGEM_SCALE = 0.012;

/* ---------------- قوام CanvasTexture ---------------- */

function canvasTex(c, aniso) {
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso || 4;
  return tex;
}

// رسم أرقام بنمط الأجزاء السبعة كما في شاشة الجهاز
var SEG_MAP = {
  '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg',
  '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg'
};
function drawSegDigit(ctx, ch, x, y, w, h, t) {
  var on = SEG_MAP[ch] || '';
  var sk = w * 0.12; // ميلان خفيف
  function seg(x1, y1, x2, y2, horiz) {
    var k = (y1 + y2) * 0.5;
    var off = sk * (1 - (k - y) / h);
    ctx.beginPath();
    if (horiz) {
      ctx.moveTo(x1 + off + t * 0.5, y1);
      ctx.lineTo(x1 + off + t, y1 - t * 0.5);
      ctx.lineTo(x2 + off - t, y1 - t * 0.5);
      ctx.lineTo(x2 + off - t * 0.5, y1);
      ctx.lineTo(x2 + off - t, y1 + t * 0.5);
      ctx.lineTo(x1 + off + t, y1 + t * 0.5);
    } else {
      var o1 = sk * (1 - (y1 - y) / h);
      var o2 = sk * (1 - (y2 - y) / h);
      ctx.moveTo(x1 + o1, y1 + t * 0.5);
      ctx.lineTo(x1 + o1 + t * 0.5, y1 + t);
      ctx.lineTo(x1 + o2 + t * 0.5, y2 - t);
      ctx.lineTo(x1 + o2, y2 - t * 0.5);
      ctx.lineTo(x1 + o2 - t * 0.5, y2 - t);
      ctx.lineTo(x1 + o1 - t * 0.5, y1 + t);
    }
    ctx.closePath();
    ctx.fill();
  }
  var m = y + h / 2;
  if (on.indexOf('a') >= 0) seg(x, y, x + w, y, true);
  if (on.indexOf('g') >= 0) seg(x, m, x + w, m, true);
  if (on.indexOf('d') >= 0) seg(x, y + h, x + w, y + h, true);
  if (on.indexOf('f') >= 0) seg(x, y, x, m, false);
  if (on.indexOf('b') >= 0) seg(x + w, y, x + w, m, false);
  if (on.indexOf('e') >= 0) seg(x, m, x, y + h, false);
  if (on.indexOf('c') >= 0) seg(x + w, m, x + w, y + h, false);
}

function drawSegNumber(ctx, text, rightX, y, w, h, t) {
  // يرسم من اليمين لليسار حتى يبقى الرقم محاذيًا لليمين
  var gap = w * 0.38;
  var x = rightX;
  for (var i = text.length - 1; i >= 0; i--) {
    var ch = text[i];
    if (ch === '.') {
      x += gap * 0.55;
      ctx.beginPath();
      ctx.arc(x - t * 0.7, y + h - t * 0.1, t * 0.62, 0, Math.PI * 2);
      ctx.fill();
      x -= t * 1.9;
    } else {
      x -= w;
      drawSegDigit(ctx, ch, x, y, w, h, t);
      x -= gap;
    }
  }
}

function circumCenter(a, b, c) {
  var d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  var a2 = a[0] * a[0] + a[1] * a[1];
  var b2 = b[0] * b[0] + b[1] * b[1];
  var c2 = c[0] * c[0] + c[1] * c[1];
  return [
    (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d,
    (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d
  ];
}

// شاشة LCD الخضراء المضاءة: شريط علوي رمادي «RADIAGEM»، مقياس لوغاريتمي مقوّس 1–1000،
// رمز γ، وقراءة رقمية توضيحية محايدة (صورة الجهاز ودليل 03d ص 6)
function createLcdTexture(reading) {
  var W = 1024;
  var H = 590;
  var c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#3a4043';
  ctx.fillRect(0, 0, W, H);

  // المنطقة الخضراء
  var g = ctx.createLinearGradient(0, 120, 0, H);
  g.addColorStop(0, '#86f046');
  g.addColorStop(0.55, '#5ed92c');
  g.addColorStop(1, '#3cbf1c');
  ctx.fillStyle = g;
  ctx.fillRect(12, 12, W - 24, H - 24);
  // توهج الإضاءة الخلفية في الوسط
  var rg = ctx.createRadialGradient(W * 0.5, H * 0.6, 40, W * 0.5, H * 0.6, W * 0.65);
  rg.addColorStop(0, 'rgba(200,255,140,0.16)');
  rg.addColorStop(1, 'rgba(20,90,5,0.22)');
  ctx.fillStyle = rg;
  ctx.fillRect(12, 12, W - 24, H - 24);

  // الشريط العلوي الرمادي
  var bg = ctx.createLinearGradient(0, 12, 0, 128);
  bg.addColorStop(0, '#e2e5e1');
  bg.addColorStop(1, '#c3c8c3');
  ctx.fillStyle = bg;
  ctx.fillRect(12, 12, W - 24, 112);
  ctx.fillStyle = '#2a2f31';
  ctx.fillRect(12, 122, W - 24, 4);
  ctx.fillStyle = '#262b2d';
  ctx.font = 'bold 62px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('RADIAGEM', 360, 96);

  // قوس المقياس اللوغاريتمي من أسفل اليسار إلى أعلى اليمين
  var p0 = [34, 548];
  var p1 = [470, 286];
  var p2 = [1000, 116];
  var cc = circumCenter(p0, p1, p2);
  var R = Math.hypot(p0[0] - cc[0], p0[1] - cc[1]);
  var a0 = Math.atan2(p0[1] - cc[1], p0[0] - cc[0]);
  var a2 = Math.atan2(p2[1] - cc[1], p2[0] - cc[0]);
  ctx.save();
  ctx.beginPath();
  ctx.rect(12, 12, W - 24, H - 24);
  ctx.clip();
  ctx.strokeStyle = '#13240c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cc[0], cc[1], R, a0, a2, a2 < a0);
  ctx.stroke();
  var n = 64;
  for (var i = 0; i <= n; i++) {
    var t = i / n;
    var ang = a0 + (a2 - a0) * t;
    var major = i % 16 === 0;
    var len = major ? 34 : (i % 4 === 0 ? 24 : 15);
    var ca = Math.cos(ang);
    var sa = Math.sin(ang);
    ctx.lineWidth = major ? 5 : 3;
    ctx.strokeStyle = i > 0 && i < 9 ? '#0d1a08' : '#1b2f12';
    ctx.beginPath();
    ctx.moveTo(cc[0] + ca * R, cc[1] + sa * R);
    ctx.lineTo(cc[0] + ca * (R - len), cc[1] + sa * (R - len));
    ctx.stroke();
  }
  // شريط المؤشر المملوء (قراءة منخفضة توضيحية)
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#122108';
  ctx.beginPath();
  ctx.arc(cc[0], cc[1], R - 14, a0, a0 + (a2 - a0) * 0.13, a2 < a0);
  ctx.stroke();
  // أرقام العقود
  ctx.fillStyle = '#152a0e';
  ctx.font = 'bold 40px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  var labels = [['1', 0.25], ['10', 0.5], ['100', 0.75], ['1000', 1.0]];
  labels.forEach(function (lb) {
    var ang2 = a0 + (a2 - a0) * lb[1];
    var x = cc[0] + Math.cos(ang2) * (R + 30);
    var y = cc[1] + Math.sin(ang2) * (R + 30);
    if (lb[1] === 1.0) x -= 70;
    if (lb[1] === 0.75) x -= 20;
    ctx.fillText(lb[0], x, Math.max(y, 62) + 12);
  });
  ctx.restore();

  // رمز γ
  ctx.fillStyle = '#132509';
  ctx.font = 'italic bold 60px "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('γ', 600, 262);

  // القراءة الرقمية بنمط الأجزاء السبعة
  ctx.fillStyle = '#0f1d08';
  drawSegNumber(ctx, reading.value, 800, 318, 96, 186, 24);
  ctx.font = 'bold 54px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(reading.unit, 818, 500);

  // أيقونة البطارية الصغيرة أسفل اليسار
  ctx.strokeStyle = '#13240c';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 520, 44, 22);
  ctx.fillStyle = '#13240c';
  ctx.fillRect(84, 526, 5, 10);
  ctx.fillRect(45, 525, 12, 12);
  ctx.fillRect(60, 525, 12, 12);

  return canvasTex(c, 8);
}

// غشاء لوحة الأزرار الرمادي: الأسهم الحمراء، فتحات السماعة، شعار CANBERRA
// (الإحداثيات بالمليمتر داخل اللوحة: x∈[-15,15]، y∈[-34,34]، 10 بكسل لكل مم)
var KEYPAD_W = 32;
var KEYPAD_H = 70;
function kp(x, y) {
  return [KEYPAD_W * 5 + x * 10, KEYPAD_H * 5 - y * 10];
}
function createKeypadTexture(buttons) {
  var c = document.createElement('canvas');
  c.width = KEYPAD_W * 10;
  c.height = KEYPAD_H * 10;
  var ctx = c.getContext('2d');
  var g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, '#b3b7bb');
  g.addColorStop(1, '#9ea3a8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // ظل خفيف حول مواضع الأزرار
  buttons.forEach(function (b) {
    var p = kp(b.x, b.y);
    var sg = ctx.createRadialGradient(p[0], p[1] + 6, 50, p[0], p[1] + 6, 78);
    sg.addColorStop(0, 'rgba(60,64,70,0.35)');
    sg.addColorStop(1, 'rgba(60,64,70,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(p[0], p[1] + 6, 78, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = '#c4262c';
  ctx.fillStyle = '#c4262c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  function head(x, y, dx, dy) {
    var px = -dy;
    var py = dx;
    ctx.beginPath();
    ctx.moveTo(x + dx * 22, y + dy * 22);
    ctx.lineTo(x + px * 14, y + py * 14);
    ctx.lineTo(x - px * 14, y - py * 14);
    ctx.closePath();
    ctx.fill();
  }
  function arrowLine(pts, dir) {
    ctx.beginPath();
    pts.forEach(function (q, k) {
      var pp = kp(q[0], q[1]);
      if (k === 0) ctx.moveTo(pp[0], pp[1]); else ctx.lineTo(pp[0], pp[1]);
    });
    ctx.stroke();
    var e = kp(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    head(e[0], e[1], dir[0], dir[1]);
  }
  // ↲ بين زري التشغيل وLOG، ↑ يمين زر الإضاءة، ↓ أسفله (صورة الجهاز)
  arrowLine([[-1.2, 19.6], [-1.2, 14.4], [-9.4, 14.4]], [-1, 0]);
  arrowLine([[1.3, 0.6], [1.3, 7.6]], [0, -1]);
  arrowLine([[-1.4, -2.6], [-1.4, -9.8]], [0, 1]);

  // فتحات السماعة
  ctx.fillStyle = '#6c7177';
  [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3]].forEach(function (sp) {
    var p = kp(5 + sp[0] * 2.2, -15.5 - sp[1] * 1.7);
    ctx.beginPath();
    ctx.arc(p[0], p[1], 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // شعار CANBERRA (الحرف A المنمّق) والاسم كما يظهران أسفل اللوحة
  ctx.strokeStyle = '#c4262c';
  ctx.fillStyle = '#c4262c';
  var L = kp(-10, -24);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(L[0] - 26, L[1] + 34);
  ctx.lineTo(L[0], L[1] - 30);
  ctx.lineTo(L[0] + 22, L[1] + 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(L[0] - 30, L[1] + 14);
  ctx.quadraticCurveTo(L[0] + 4, L[1] - 2, L[0] + 30, L[1] + 18);
  ctx.stroke();
  ctx.font = 'bold italic 44px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  var T = kp(0, -30.5);
  ctx.fillText('CANBERRA', T[0] + 6, T[1] + 12);

  return canvasTex(c, 8);
}

// وجه الزر: أبيض مائل للرمادي مع حلقة حمراء وأيقونة حمراء (صورة الجهاز)
function createButtonFaceTexture(kind) {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var ctx = c.getContext('2d');
  var g = ctx.createRadialGradient(54, 50, 8, 64, 64, 64);
  g.addColorStop(0, '#f8f6f2');
  g.addColorStop(1, '#d9d6d0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#c4262c';
  ctx.fillStyle = '#c4262c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'power') {
    ctx.beginPath();
    ctx.arc(64, 67, 24, -Math.PI * 0.3, Math.PI * 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, 34);
    ctx.lineTo(64, 64);
    ctx.stroke();
  } else if (kind === 'log') {
    ctx.font = 'bold 34px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOG', 64, 66);
  } else if (kind === 'light') {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 60, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(58, 76);
    ctx.lineTo(70, 76);
    ctx.stroke();
    for (var i = 0; i < 7; i++) {
      var an = Math.PI * (0.9 + i * 0.2);
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(an) * 20, 60 + Math.sin(an) * 20);
      ctx.lineTo(64 + Math.cos(an) * 28, 60 + Math.sin(an) * 28);
      ctx.stroke();
    }
  } else if (kind === 'audio') {
    ctx.beginPath();
    ctx.moveTo(36, 56);
    ctx.lineTo(48, 56);
    ctx.lineTo(62, 42);
    ctx.lineTo(62, 86);
    ctx.lineTo(48, 72);
    ctx.lineTo(36, 72);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    [12, 21, 30].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(64, 64, r, -Math.PI * 0.3, Math.PI * 0.3);
      ctx.stroke();
    });
  }
  return canvasTex(c);
}

// وجه موصل المجس: حلقة معدنية، عازل داكن، ودبابيس ذهبية في دائرة (دليل 03d ص 6)
function createSocketTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  var ctx = c.getContext('2d');
  var g = ctx.createRadialGradient(110, 100, 10, 128, 128, 128);
  g.addColorStop(0, '#eef1f3');
  g.addColorStop(1, '#8f979e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#2b2622';
  ctx.beginPath();
  ctx.arc(128, 128, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3f33';
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b049';
  for (var i = 0; i < 10; i++) {
    var an = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(128 + Math.cos(an) * 46, 128 + Math.sin(an) * 46, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fill();
  return canvasTex(c);
}

// ملصق مكوّن البطارية: سطح فضي فاتح بأسطر رمادية باهتة غير مقروءة (لا نخترع نصًا)
function createBatteryLabelTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#d8dcdf';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#9aa1a6';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 244, 244);
  ctx.fillStyle = '#bcc2c6';
  for (var r = 0; r < 6; r++) {
    for (var k = 0; k < 3; k++) {
      ctx.fillRect(24 + k * 74, 36 + r * 34, 54 - ((r + k) % 3) * 12, 6);
    }
  }
  return canvasTex(c);
}

/* ---------------- الأشكال ---------------- */

// المحيط الأمامي للهيكل بالمليمتر بعد إزاحته للداخل بمقدار m:
// أعلى عريض مستدير الزاويتين، خصر خفيف عند تجاويف الإمساك، وطرف سفلي مستدير
function bodyOutline(m) {
  var top = 82 - m;
  var bot = -82 + m;
  var hwT = 44 - m;
  var hwW = 41.6 - m;
  var hwB = 43 - m;
  var rT = Math.max(21 - m, 2);
  var rB = Math.max(24 - m, 2);
  var s = new THREE.Shape();
  s.moveTo(-hwT + rT, top);
  s.lineTo(hwT - rT, top);
  s.quadraticCurveTo(hwT, top, hwT, top - rT);
  s.lineTo(hwT, 22);
  s.bezierCurveTo(hwT, 6, hwW, -4, hwW, -20);
  s.lineTo(hwB, -52);
  s.bezierCurveTo(hwB, bot + rB * 0.25, hwB - rB * 0.3, bot, hwB - rB, bot);
  s.lineTo(-hwB + rB, bot);
  s.bezierCurveTo(-hwB + rB * 0.3, bot, -hwB, bot + rB * 0.25, -hwB, -52);
  s.lineTo(-hwW, -20);
  s.bezierCurveTo(-hwW, -4, -hwT, 6, -hwT, 22);
  s.lineTo(-hwT, top - rT);
  s.quadraticCurveTo(-hwT, top, -hwT + rT, top);
  return s;
}

function roundedRectPath(path, x0, y0, x1, y1, r) {
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
  return path;
}

// تجويف الإمساك الجانبي: أعرض ومستدير عند أسفل الشاشة ويضيق نحو الأسفل حتى قرب الطرف السفلي
function scoopPath(sign) {
  var pts = [];
  // القوس العلوي المستدير (مركزه 24.2، 10)
  for (var i = 0; i <= 12; i++) {
    var an = Math.PI - (i / 12) * Math.PI;
    pts.push(new THREE.Vector2(24.2 + Math.cos(an) * 6.6, 10 + Math.sin(an) * 6.6));
  }
  pts.push(new THREE.Vector2(30.6, -12));
  pts.push(new THREE.Vector2(30.4, -44));
  pts.push(new THREE.Vector2(29.5, -58));
  pts.push(new THREE.Vector2(27.8, -65));
  pts.push(new THREE.Vector2(26, -66.5));
  pts.push(new THREE.Vector2(23.4, -63));
  pts.push(new THREE.Vector2(20.4, -50));
  pts.push(new THREE.Vector2(17.6, -12));
  pts.forEach(function (v) { v.x *= sign; });
  var p = new THREE.Path();
  p.setFromPoints(pts);
  return p;
}

/* ---------------- البنّاء المشترك ---------------- */

/**
 * يبني هيكل Radiagem 2000 (بالمليمتر، مصغّرًا بـ RADIAGEM_SCALE).
 * opts.reading = { value: '0.2', unit: 'µSv/h' } قراءة توضيحية محايدة على الشاشة.
 * يُعيد Group فيه userData.anchors (مواضع محلية بالمليمتر لنقاط التسميات) و userData.dims.
 */
export function createRadiagem2000Unit(opts) {
  opts = opts || {};
  var reading = opts.reading || { value: '0.2', unit: 'µSv/h' };
  var unit = new THREE.Group();
  unit.name = 'radiagem-2000';
  unit.scale.setScalar(RADIAGEM_SCALE);

  var shellMat = new THREE.MeshStandardMaterial({ color: 0xe8e6dc, roughness: 0.56, metalness: 0.02 });
  var coverMat = new THREE.MeshStandardMaterial({ color: 0xeceae1, roughness: 0.5, metalness: 0.02 });
  var seamMat = new THREE.MeshStandardMaterial({ color: 0x9da3a7, roughness: 0.6, metalness: 0.05 });
  var keypadSideMat = new THREE.MeshStandardMaterial({ color: 0x9fa4a9, roughness: 0.55, metalness: 0.05 });
  var btnSideMat = new THREE.MeshStandardMaterial({ color: 0xe2dfd8, roughness: 0.45, metalness: 0.02 });
  var redMat = new THREE.MeshStandardMaterial({
    color: 0xd0202a, roughness: 0.3, metalness: 0.05,
    emissive: new THREE.Color(0x5a0508), emissiveIntensity: 0.6
  });
  var chromeMat = new THREE.MeshStandardMaterial({ color: 0xc9cfd4, roughness: 0.25, metalness: 0.85 });

  // 1) الهيكل الرئيسي: سماكة 40 مم بحواف مستديرة (السطح الأمامي عند z=+20، الظهر عند z=-20)
  var bodyGeo = new THREE.ExtrudeGeometry(bodyOutline(7), {
    depth: 24, bevelEnabled: true, bevelThickness: 8, bevelSize: 7,
    bevelSegments: 6, curveSegments: 18
  });
  bodyGeo.translate(0, 0, -12);
  unit.add(new THREE.Mesh(bodyGeo, shellMat));

  // خط التماس الرمادي حول المحيط (يظهر في منظر الطرف العلوي، دليل 03d ص 6)
  var seamGeo = new THREE.ExtrudeGeometry(bodyOutline(-0.35), {
    depth: 1.3, bevelEnabled: false, curveSegments: 18
  });
  seamGeo.translate(0, 0, 6);
  unit.add(new THREE.Mesh(seamGeo, seamMat));

  // 2) الغطاء الأمامي البارز: منصة الشاشة + العمود الأوسط للوحة الأزرار + حافتا التجويفين
  var coverShape = bodyOutline(9.5);
  coverShape.holes.push(scoopPath(-1));
  coverShape.holes.push(scoopPath(1));
  // أرضية التجويفين بلون أغمق قليلًا (ظل الإطباق) لإبراز عمقهما كما في الصورة
  var scoopFloorMat = new THREE.MeshStandardMaterial({ color: 0xd2cfc4, roughness: 0.6, metalness: 0.02 });
  [-1, 1].forEach(function (sg) {
    var fl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(scoopPath(sg).getPoints())), scoopFloorMat);
    fl.position.z = 20.06;
    unit.add(fl);
  });
  // نافذة الشاشة الغائرة (66 × 38 مم)
  coverShape.holes.push(roundedRectPath(new THREE.Path(), -33, 22, 33, 60, 2.5));
  var coverGeo = new THREE.ExtrudeGeometry(coverShape, {
    depth: 2, bevelEnabled: true, bevelThickness: 3, bevelSize: 2.5,
    bevelSegments: 5, curveSegments: 14
  });
  coverGeo.translate(0, 0, 19.6);
  unit.add(new THREE.Mesh(coverGeo, coverMat));
  var coverFront = 19.6 + 2 + 3; // ≈ 24.8 مم

  // 3) شاشة LCD داخل النافذة الغائرة
  // الشاشة مضاءة خلفيًا: مادة غير متأثرة بالإضاءة كي يبقى اللون الأخضر زاهيًا كما في الصورة
  var lcdMat = new THREE.MeshBasicMaterial({
    map: createLcdTexture(reading),
    color: 0xf2f2f2,
    toneMapped: false
  });
  var lcd = new THREE.Mesh(new THREE.PlaneGeometry(68, 40), lcdMat);
  lcd.position.set(0, 41, 20.6);
  unit.add(lcd);
  // زجاج رقيق لامع فوق الشاشة
  var glass = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 38),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.05,
      clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false
    })
  );
  glass.position.set(0, 41, 22.2);
  unit.add(glass);

  // 4) النقطة الحمراء أعلى الشاشة (يصفها دليل 03d ص 6 بأنها علامة مركز أنبوب G.M)
  var dot = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 10), redMat);
  dot.scale.z = 0.45;
  dot.position.set(0, 71.5, coverFront + 0.2);
  unit.add(dot);

  // 5) غشاء لوحة الأزرار الرمادي (مستطيل مستدير يضيق قليلًا نحو الأسفل)
  var buttons = [
    { kind: 'power', x: -6.8, y: 25 },
    { kind: 'log', x: 6.8, y: 15 },
    { kind: 'light', x: -6.8, y: 4.5 },
    { kind: 'audio', x: 6.8, y: -5.5 }
  ];
  var padShape = new THREE.Shape();
  var hwTop = KEYPAD_W / 2;
  var hwBot = KEYPAD_W / 2 - 1.2;
  var hh = KEYPAD_H / 2;
  var r = 5;
  padShape.moveTo(-hwBot + r, -hh);
  padShape.lineTo(hwBot - r, -hh);
  padShape.quadraticCurveTo(hwBot, -hh, hwBot, -hh + r);
  padShape.lineTo(hwTop, hh - r);
  padShape.quadraticCurveTo(hwTop, hh, hwTop - r, hh);
  padShape.lineTo(-hwTop + r, hh);
  padShape.quadraticCurveTo(-hwTop, hh, -hwTop, hh - r);
  padShape.lineTo(-hwBot, -hh + r);
  padShape.quadraticCurveTo(-hwBot, -hh, -hwBot + r, -hh);
  var padGeo = new THREE.ExtrudeGeometry(padShape, {
    depth: 0.5, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.5, bevelSegments: 2, curveSegments: 8
  });
  var padTex = createKeypadTexture(buttons);
  padTex.repeat.set(1 / KEYPAD_W, 1 / KEYPAD_H);
  padTex.offset.set(0.5, 0.5);
  var padMat = new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.62, metalness: 0.03 });
  var pad = new THREE.Mesh(padGeo, [padMat, keypadSideMat]);
  var padCenterY = -17;
  pad.position.set(0, padCenterY, coverFront - 0.3);
  unit.add(pad);
  var padFront = coverFront - 0.3 + 0.5 + 0.4;

  // 6) الأزرار الأربعة: قبة بيضاء بحلقة حمراء وأيقونة (التشغيل، LOG، الإضاءة، الصوت)
  var btnR = 7;
  var btnBodyGeo = new THREE.CylinderGeometry(btnR, btnR + 0.3, 1.8, 28);
  btnBodyGeo.rotateX(Math.PI / 2);
  var btnFaceGeo = new THREE.SphereGeometry(btnR * 2.2, 28, 6, 0, Math.PI * 2, 0, Math.asin(btnR / (btnR * 2.2)));
  btnFaceGeo.rotateX(Math.PI / 2);
  // إسقاط UV مستوٍ على القبة
  var pos = btnFaceGeo.attributes.position;
  var uv = btnFaceGeo.attributes.uv;
  for (var i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / (2 * btnR) + 0.5, pos.getY(i) / (2 * btnR) + 0.5);
  }
  var domeH = btnR * 2.2 * (1 - Math.cos(Math.asin(1 / 2.2)));
  buttons.forEach(function (b) {
    var bx = b.x;
    var by = padCenterY + b.y; // b.y نسبةً لمركز اللوحة
    var body = new THREE.Mesh(btnBodyGeo, btnSideMat);
    body.position.set(bx, by, padFront + 0.9);
    unit.add(body);
    var face = new THREE.Mesh(btnFaceGeo, new THREE.MeshStandardMaterial({
      map: createButtonFaceTexture(b.kind), roughness: 0.4, metalness: 0.02
    }));
    face.position.set(bx, by, padFront + 1.8 - btnR * 2.2 + domeH);
    unit.add(face);
  });

  // 7) الظهر: مكوّن البطارية البارز في الجزء العلوي، ممتد حتى الطرف العلوي (دليل 03d ص 6)
  var battShape = roundedRectPath(new THREE.Shape(), -33, 6, 15, 79, 6);
  var battGeo = new THREE.ExtrudeGeometry(battShape, {
    depth: 6, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.6, bevelSegments: 3, curveSegments: 8
  });
  battGeo.translate(0, 0, -27);
  unit.add(new THREE.Mesh(battGeo, shellMat));
  var battLabel = new THREE.Mesh(new THREE.PlaneGeometry(38, 40), new THREE.MeshStandardMaterial({
    map: createBatteryLabelTexture(), roughness: 0.4, metalness: 0.25
  }));
  battLabel.rotation.y = Math.PI;
  battLabel.position.set(-9, 49, -29.1);
  unit.add(battLabel);

  // 8) موصل المجس على الطرف العلوي يمين مكوّن البطارية + النقطة الحمراء للمحاذاة نحو الأمام
  var portX = 27;
  var portZ = -3;
  var collar = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.8, 3, 32), chromeMat);
  collar.position.set(portX, 82 + 1.2, portZ);
  unit.add(collar);
  var socketFace = new THREE.Mesh(new THREE.CircleGeometry(8.3, 32), new THREE.MeshStandardMaterial({
    map: createSocketTexture(), roughness: 0.35, metalness: 0.5
  }));
  socketFace.rotation.x = -Math.PI / 2;
  socketFace.position.set(portX, 82 + 2.75, portZ);
  unit.add(socketFace);
  var alignDot = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8), redMat);
  alignDot.scale.y = 0.4;
  alignDot.position.set(portX, 82.1, portZ + 12);
  unit.add(alignDot);

  unit.userData.anchors = {
    led: new THREE.Vector3(0, 71.5, coverFront + 0.8),
    screen: new THREE.Vector3(18, 38, 21.5),
    keypad: new THREE.Vector3(-8, -36, padFront + 0.2),
    battery: new THREE.Vector3(-12, 30, -29.4),
    probePort: new THREE.Vector3(portX, 85, portZ),
    portTop: new THREE.Vector3(portX, 82 + 2.8, portZ)
  };
  unit.userData.dims = { halfWidth: 44, top: 82, bottom: -82, front: coverFront, back: -29 };
  return unit;
}

/* ---------------- نموذج الجهاز المستقل ---------------- */

export function buildRadiagem2000Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var device = createRadiagem2000Unit({ reading: { value: '0.2', unit: 'µSv/h' } });
  assembly.add(device);
  var A = device.userData.anchors;

  function def(id, anchorPos, normal, minFacing, offsetY, preferSide) {
    var anchor = new THREE.Object3D();
    anchor.position.copy(anchorPos);
    device.add(anchor);
    return {
      id: id,
      el: stage.querySelector('[data-label-id="' + id + '"]'),
      anchor: anchor,
      parent: device,
      localNormal: normal,
      minFacing: minFacing,
      offsetY: offsetY,
      preferSide: preferSide,
      leader: createLeaderPair()
    };
  }

  var labelDefs = [
    def('led', A.led, new THREE.Vector3(0, 0, 1), 0.22, -36, -1),
    def('screen', A.screen, new THREE.Vector3(0, 0, 1), 0.22, -18, 1),
    def('keypad', A.keypad, new THREE.Vector3(0, 0, 1), 0.22, 36, -1),
    def('battery', A.battery, new THREE.Vector3(0, 0, -1), 0.22, 26, -1),
    def('probe-port', A.probePort, new THREE.Vector3(0, 0.7, -0.71).normalize(), 0.15, -32, 1)
  ];

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.34,
    defaultPitch: 0.36
  };
}
