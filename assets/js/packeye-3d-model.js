/* نموذج تعليمي توضيحي ثلاثي الأبعاد لحقيبة الظهر PackEye FHT 1377 مع وحدة المؤشر والكابل
   (ليس نسخة طبق الأصل). الأبعاد التقريبية من دليل 03c ص9: 58 × 30 × 18 سم
   المقياس: 1 وحدة ≈ 27 سم ← الارتفاع 2.12، العرض ~1.1، العمق ~0.66 */
import * as THREE from '../vendor/three.module.min.js';

var PACK_H = 2.12;
var Y0 = -PACK_H / 2;
var SE_N = 2.6;            // أس القطع الناقص الفائق لمقطع الحقيبة (مستطيل مستدير)
var RINGS = 72;            // عدد المقاطع على الارتفاع
var SEGS = 96;             // عدد النقاط حول المقطع

function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

// نصف العرض ونصفا العمق (أمامي/خلفي) عند الارتفاع النسبي t (0 أسفل، 1 أعلى)
function profile(t) {
  var a = 0.54 + 0.06 * Math.sin(Math.PI * t) - 0.07 * t * t;
  var bf = 0.33 + 0.06 * Math.sin(Math.PI * Math.min(1, t * 1.1));
  var bb = 0.27;
  // قبة علوية مستديرة
  if (t > 0.82) {
    var f = Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.82) / 0.18, 2)));
    a *= 0.55 + 0.45 * Math.pow(f, 0.6);
    bf *= f;
    bb *= f;
  }
  // قاعدة مستديرة
  if (t < 0.07) {
    var g = Math.sqrt(Math.max(0, 1 - Math.pow((0.07 - t) / 0.07, 2)));
    a *= g;
    bf *= g;
    bb *= g;
  }
  return { a: a, bf: bf, bb: bb };
}

function sePow(v, e) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); }

// نقطة على سطح الحقيبة: theta=0 منتصف الواجهة الأمامية (+z)، theta=±π منتصف الظهر
function surf(theta, t, target) {
  var p = profile(t);
  var s = sePow(Math.sin(theta), 2 / SE_N);
  var c = sePow(Math.cos(theta), 2 / SE_N);
  var v = target || new THREE.Vector3();
  return v.set(p.a * s, Y0 + t * PACK_H, c * (c > 0 ? p.bf : p.bb));
}

function surfNormal(theta, t) {
  var e = 0.002;
  var p0 = surf(theta, t);
  var du = surf(theta + e, t).sub(p0);
  var dv = surf(theta, Math.min(1, t + e)).sub(p0);
  var n = new THREE.Vector3().crossVectors(dv, du).normalize();
  if (n.dot(new THREE.Vector3(p0.x, 0, p0.z)) < 0) n.negate();
  return n;
}

function onSurf(theta, t, off) {
  return surf(theta, t).add(surfNormal(theta, t).multiplyScalar(off));
}

function buildBodyGeometry() {
  var pos = [];
  var uv = [];
  var idx = [];
  for (var j = 0; j <= RINGS; j++) {
    var t = j / RINGS;
    for (var i = 0; i <= SEGS; i++) {
      var u = i / SEGS;
      var theta = (u - 0.5) * Math.PI * 2;
      var p = surf(theta, t);
      pos.push(p.x, p.y, p.z);
      uv.push(u, t);
    }
  }
  var row = SEGS + 1;
  for (var jj = 0; jj < RINGS; jj++) {
    for (var ii = 0; ii < SEGS; ii++) {
      var a = jj * row + ii;
      var b = a + 1;
      var c = a + row;
      var d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // توحيد العموديات على خط اللحام الخلفي (u=0 و u=1)
  var n = geo.attributes.normal;
  for (var r = 0; r <= RINGS; r++) {
    var i0 = r * row;
    var i1 = i0 + SEGS;
    var nx = n.getX(i0) + n.getX(i1);
    var ny = n.getY(i0) + n.getY(i1);
    var nz = n.getZ(i0) + n.getZ(i1);
    var l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(i0, nx / l, ny / l, nz / l);
    n.setXYZ(i1, nx / l, ny / l, nz / l);
  }
  return geo;
}

// نصف عرض اللوحة الأمامية الداكنة (بين الخطين الأصفرين) كنسبة من نصف العرض
var PIPE_KNOTS = [[0.10, 0.40], [0.22, 0.52], [0.42, 0.62], [0.62, 0.60], [0.76, 0.46], [0.86, 0.28], [0.92, 0.16]];
function pipeHalf(t) {
  if (t <= PIPE_KNOTS[0][0]) return PIPE_KNOTS[0][1];
  for (var k = 1; k < PIPE_KNOTS.length; k++) {
    if (t <= PIPE_KNOTS[k][0]) {
      var p0 = PIPE_KNOTS[k - 1];
      var p1 = PIPE_KNOTS[k];
      var f = (t - p0[0]) / (p1[0] - p0[0]);
      f = (1 - Math.cos(f * Math.PI)) / 2;
      return p0[1] + (p1[1] - p0[1]) * f;
    }
  }
  return PIPE_KNOTS[PIPE_KNOTS.length - 1][1];
}

function hexRgb(h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }

function createBodyTexture() {
  // نسيج أسطواني يلفّ الحقيبة: الواجهة في المنتصف (u=0.5) والظهر عند الطرفين
  var W = 1024, H = 1024;
  var c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  var ctx = c.getContext('2d');
  var img = ctx.createImageData(W, H);
  var d = img.data;
  var FRONT = hexRgb(0x4b4a43);
  var SIDE = hexRgb(0xa3a097);
  var MESH = hexRgb(0x5e615d);
  var MESH_LINE = hexRgb(0x393b39);
  var BOTTOM = hexRgb(0x3a4246);
  var BACK = hexRgb(0x323537);
  var PIPE = hexRgb(0xe2a62a);
  var LID = hexRgb(0x3e464b);
  var seed = 1234567;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  for (var y = 0; y < H; y++) {
    var t = 1 - (y + 0.5) / H;
    var ph = pipeHalf(t);
    for (var x = 0; x < W; x++) {
      var u = (x + 0.5) / W;
      var theta = (u - 0.5) * Math.PI * 2;
      var xs = sePow(Math.sin(theta), 2 / SE_N);
      var front = Math.cos(theta) > 0;
      var ax = Math.abs(xs);
      var col;
      if (t < 0.105) {
        col = BOTTOM;
      } else if (t > 0.886) {
        col = LID;
      } else if (t > 0.874) {
        col = SIDE;
      } else if (front && ax < ph) {
        col = FRONT;
      } else if (front && ax < ph + 0.028) {
        col = PIPE;
      } else if (!front && ax < 0.86) {
        col = BACK;
      } else if (t > 0.47) {
        col = SIDE;
      } else {
        // جيوب شبكية جانبية سفلية
        var gx = (x % 9) < 2;
        var gy = (y % 9) < 2;
        col = (gx || gy) ? MESH_LINE : MESH;
      }
      var nse = (rnd() - 0.5) * 10;
      var o = (y * W + x) * 4;
      d[o] = Math.max(0, Math.min(255, col[0] + nse));
      d[o + 1] = Math.max(0, Math.min(255, col[1] + nse));
      d[o + 2] = Math.max(0, Math.min(255, col[2] + nse));
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // خطوط الخياطة: حافة الغطاء العلوي وحافة القاعدة
  ctx.strokeStyle = 'rgba(20, 22, 22, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, H * (1 - 0.886));
  ctx.lineTo(W, H * (1 - 0.886));
  ctx.moveTo(0, H * (1 - 0.105));
  ctx.lineTo(W, H * (1 - 0.105));
  ctx.stroke();

  // سحّاب الغطاء العلوي (خط داكن مقوّس) — تفصيل عام للحقائب
  ctx.strokeStyle = 'rgba(15, 15, 15, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W * 0.40, H * (1 - 0.925));
  ctx.quadraticCurveTo(W * 0.5, H * (1 - 0.955), W * 0.60, H * (1 - 0.925));
  ctx.stroke();

  // رقم السعة على الغطاء كما يظهر باهتًا أعلى الحقيبة في الصورة المرجعية (30 / 650)
  ctx.fillStyle = 'rgba(225, 225, 215, 0.85)';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('30', W * 0.5, H * (1 - 0.966));
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.fillText('650', W * 0.5, H * (1 - 0.952));

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ---------- أدوات الأحزمة: سحب مقطع مستطيل مستدير على منحنى ---------- */
function sweepStrap(points, sideFn, w, h, segs) {
  var curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  var prof = [];
  var P = 10;
  for (var k = 0; k < P; k++) {
    var ang = k / P * Math.PI * 2;
    prof.push([sePow(Math.cos(ang), 0.35) * w / 2, sePow(Math.sin(ang), 0.35) * h / 2]);
  }
  var pos = [];
  var idx = [];
  for (var i = 0; i <= segs; i++) {
    var f = i / segs;
    var p = curve.getPointAt(f);
    var tg = curve.getTangentAt(f);
    var side = sideFn(p).clone();
    side.sub(tg.clone().multiplyScalar(side.dot(tg))).normalize();
    var nrm = new THREE.Vector3().crossVectors(tg, side).normalize();
    for (var k2 = 0; k2 < P; k2++) {
      var q = p.clone().addScaledVector(side, prof[k2][0]).addScaledVector(nrm, prof[k2][1]);
      pos.push(q.x, q.y, q.z);
    }
  }
  for (var a = 0; a < segs; a++) {
    for (var b = 0; b < P; b++) {
      var i0 = a * P + b;
      var i1 = a * P + (b + 1) % P;
      var i2 = i0 + P;
      var i3 = i1 + P;
      idx.push(i0, i2, i1, i1, i2, i3);
    }
  }
  // سدّ الطرفين
  var base = pos.length / 3;
  [0, segs].forEach(function (ring, e) {
    var cpt = curve.getPointAt(ring / segs);
    pos.push(cpt.x, cpt.y, cpt.z);
    var ci = pos.length / 3 - 1;
    for (var m = 0; m < P; m++) {
      var r0 = ring * P + m;
      var r1 = ring * P + (m + 1) % P;
      if (e === 0) idx.push(ci, r1, r0); else idx.push(ci, r0, r1);
    }
  });
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

var UP = new THREE.Vector3(0, 1, 0);
var XAX = new THREE.Vector3(1, 0, 0);
function constSide(v) { return function () { return v; }; }

function roundedRectShape(hw, hh, r) {
  var s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

// قطعة موجّهة على سطح الحقيبة (مشبك، رقعة...) — المحور z المحلي يتبع العمودي
function placeOnSurface(obj, theta, t, off) {
  var n = surfNormal(theta, t);
  obj.position.copy(surf(theta, t)).addScaledVector(n, off);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  return obj;
}

/* ---------- وحدة المؤشر ---------- */
var IND_W = 0.46;
var IND_H = 0.15;
var IND_D = 0.075;

function createIndicatorFaceTexture() {
  // تخطيط الواجهة حسب دليل 03c ص9 — حالة محايدة: لا إنذارات مضاءة
  var W = 736, H = 240;
  var c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#101113';
  ctx.fillRect(0, 0, W, H);
  var g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,255,255,0.06)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0302a';
  ctx.font = 'bold 34px Arial, Helvetica, sans-serif';
  ctx.fillText('Thermo', 26, 50);
  ctx.fillStyle = '#d9dde2';
  ctx.font = 'bold 18px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FHT 1377', W - 30, 40);

  function dot(x, y, r, col, glow) {
    if (glow) {
      var rg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  var rowG = 108, rowN = 178;
  // مؤشر نمط الصرير (أخضر) ورمز السماعة
  dot(52, 88, 9, '#6a7a2a', false);
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.moveTo(30, 122); ctx.lineTo(38, 122); ctx.lineTo(48, 113); ctx.lineTo(48, 141); ctx.lineTo(38, 132); ctx.lineTo(30, 132);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2f2f2';
  ctx.lineWidth = 3;
  [8, 14].forEach(function (rr) { ctx.beginPath(); ctx.arc(50, 127, rr, -0.8, 0.8); ctx.stroke(); });

  // γ وشريط غاما (10 مصابيح برتقالية؛ أول مصباح فقط مضاء كقراءة خلفية توضيحية)
  ctx.fillStyle = '#f2f2f2';
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 40px "Times New Roman", serif';
  ctx.fillText('γ', 106, rowG + 12);
  for (var i = 0; i < 10; i++) dot(140 + i * 29, rowG, 10, i < 1 ? '#ff9a1e' : '#5a3410', i < 1);
  // n وشريط النيوترون (10 مصابيح زرقاء سماوية)
  ctx.fillStyle = '#f2f2f2';
  ctx.font = 'bold 32px Arial, sans-serif';
  ctx.fillText('n', 106, rowN + 10);
  for (var j = 0; j < 10; j++) dot(140 + j * 29, rowN, 10, j < 1 ? '#2fd6f0' : '#123a44', j < 1);

  // art / nat / fail (مطفأة)
  ctx.fillStyle = '#f2f2f2';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('art', 472, 84);
  ctx.fillText('nat', 512, 84);
  ctx.fillText('fail', 490, 152);
  ctx.fillText('act', 568, 150);
  dot(472, 108, 9, '#5a1a24', false);
  dot(512, 108, 9, '#24451c', false);
  dot(490, 178, 9, '#5a4c10', false);

  // أيقونة البطارية ومؤشرها الأخضر المضاء
  ctx.strokeStyle = '#f2f2f2';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(632, 138, 30, 18);
  ctx.fillStyle = '#f2f2f2';
  ctx.fillRect(637, 134, 5, 4);
  ctx.fillRect(652, 134, 5, 4);
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('+', 641, 152);
  ctx.fillText('−', 655, 152);
  dot(647, 180, 9, '#7dff3a', true);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createButtonTopTexture(kind) {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#f4f4f2';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#111';
  ctx.strokeStyle = '#111';
  ctx.textAlign = 'center';
  if (kind === 'power') {
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(64, 68, 30, -Math.PI * 0.32, Math.PI * 1.32);
    ctx.stroke();
    ctx.fillRect(58, 22, 12, 46);
  } else if (kind === 'gamma') {
    ctx.font = 'italic bold 84px "Times New Roman", serif';
    ctx.fillText('γ', 64, 92);
  } else {
    ctx.font = 'bold 76px Arial, sans-serif';
    ctx.fillText('n', 64, 90);
  }
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIndicatorUnit(mats) {
  var grp = new THREE.Group();
  var bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(IND_W / 2 - 0.012, IND_H / 2 - 0.012, 0.03), {
    depth: IND_D - 0.024,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 8
  });
  bodyGeo.translate(0, 0, -IND_D / 2 + 0.012);
  grp.add(new THREE.Mesh(bodyGeo, mats.indBody));

  var face = new THREE.Mesh(
    new THREE.PlaneGeometry(IND_W - 0.024, IND_H - 0.024),
    new THREE.MeshStandardMaterial({ map: createIndicatorFaceTexture(), roughness: 0.32, metalness: 0.05 })
  );
  face.position.z = IND_D / 2 + 0.0008;
  grp.add(face);

  // تحويل إحداثيات الـ canvas (736×240) إلى إحداثيات الواجهة
  var fw = IND_W - 0.024, fh = IND_H - 0.024;
  function fpos(px, py) { return [(px / 736 - 0.5) * fw, (0.5 - py / 240) * fh]; }

  function domeButton(kind, px, py, r) {
    var top = new THREE.MeshStandardMaterial({ map: createButtonTopTexture(kind), roughness: 0.45 });
    var g = new THREE.CylinderGeometry(r, r * 1.05, 0.008, 28);
    g.rotateX(Math.PI / 2);
    var m = new THREE.Mesh(g, [mats.btnSide, top, mats.btnSide]);
    var p = fpos(px, py);
    m.position.set(p[0], p[1], IND_D / 2 + 0.004);
    grp.add(m);
  }
  // CylinderGeometry: مجموعة 0 الجانب، 1 الوجه العلوي (+y ← +z بعد التدوير)، 2 السفلي
  domeButton('power', 56, 186, 0.0125);
  domeButton('gamma', 568, 104, 0.0125);
  domeButton('n', 568, 184, 0.0125);

  // شبكة السماعة الدائرية
  var spk = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 20), mats.metal);
  spk.rotation.x = Math.PI / 2;
  var sp = fpos(647, 104);
  spk.position.set(sp[0], sp[1], IND_D / 2 + 0.002);
  grp.add(spk);

  // نقطة دخول الكابل مع واقي الانحناء على الطرف الأيسر
  var boot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.05, 14), mats.cableBoot);
  boot.rotation.z = Math.PI / 2;
  boot.position.set(-IND_W / 2 - 0.02, -0.01, -0.005);
  grp.add(boot);
  return grp;
}

export function buildPackeyeModel(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var packGroup = new THREE.Group();
  packGroup.position.set(0.18, 0.04, 0);
  assembly.add(packGroup);

  var mats = {
    body: new THREE.MeshStandardMaterial({ map: createBodyTexture(), roughness: 0.9, metalness: 0.0 }),
    webbing: new THREE.MeshStandardMaterial({ color: 0x9c9a94, roughness: 0.85, metalness: 0.0 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x9d9a92, roughness: 0.92, metalness: 0.0 }),
    padDark: new THREE.MeshStandardMaterial({ color: 0x3c3f41, roughness: 0.92, metalness: 0.0 }),
    buckle: new THREE.MeshStandardMaterial({ color: 0x161719, roughness: 0.5, metalness: 0.05 }),
    patch: new THREE.MeshStandardMaterial({ color: 0x5b5049, roughness: 0.75, metalness: 0.0 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xbfc4c8, roughness: 0.3, metalness: 0.85 }),
    cable: new THREE.MeshStandardMaterial({ color: 0xe4e6e6, roughness: 0.45, metalness: 0.0 }),
    cableBoot: new THREE.MeshStandardMaterial({ color: 0x202224, roughness: 0.6 }),
    indBody: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.42, metalness: 0.2 }),
    btnSide: new THREE.MeshStandardMaterial({ color: 0xdcdcd8, roughness: 0.45 })
  };
  mats.body.side = THREE.FrontSide;

  // 1) جسم الحقيبة (سطح ملفوف واحد بنسيج يرسم الألواح والخطوط الصفراء والجيوب الشبكية)
  var body = new THREE.Mesh(buildBodyGeometry(), mats.body);
  packGroup.add(body);

  // 2) الحزام الأمامي الأوسط ومشبكه (من الغطاء العلوي إلى منتصف الواجهة)
  var cPts = [];
  for (var k = 0; k <= 10; k++) {
    var tt = 0.95 - k * 0.047;
    cPts.push(onSurf(0, tt, 0.012));
  }
  packGroup.add(new THREE.Mesh(sweepStrap(cPts, constSide(XAX), 0.095, 0.012, 40), mats.webbing));
  var cb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.035), mats.buckle);
  placeOnSurface(cb, 0, 0.78, 0.03);
  packGroup.add(cb);
  var cbSlot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.01), mats.webbing);
  cbSlot.position.set(0, 0.025, 0.018);
  cb.add(cbSlot);

  // رقعة بيضاوية سفلية على الواجهة
  var patchGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 32);
  patchGeo.rotateX(Math.PI / 2);
  var patch = new THREE.Mesh(patchGeo, mats.patch);
  patch.scale.set(1.0, 0.72, 1);
  placeOnSurface(patch, 0, 0.255, 0.004);
  packGroup.add(patch);

  // فتحة الكابل المعدنية أسفل يسار الواجهة (كما في packeye.jpg)
  var gTheta = -0.48, gT = 0.30;
  var grommet = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.011, 10, 24), mats.metal);
  placeOnSurface(grommet, gTheta, gT, 0.006);
  packGroup.add(grommet);
  var hole = new THREE.Mesh(new THREE.CircleGeometry(0.022, 18), new THREE.MeshBasicMaterial({ color: 0x0c0c0c }));
  placeOnSurface(hole, gTheta, gT, 0.004);
  packGroup.add(hole);

  // 3) أحزمة الشد الجانبية (علوي وسفلي) ومشابكها وأطرافها المتدلية
  var buckleRight = null;
  [-1, 1].forEach(function (side) {
    [0.66, 0.34].forEach(function (tS) {
      var pts = [];
      for (var q = 0; q <= 8; q++) {
        var th = side * (0.62 + q * 0.17);
        pts.push(onSurf(th, tS, 0.012));
      }
      packGroup.add(new THREE.Mesh(sweepStrap(pts, constSide(UP), 0.055, 0.01, 24), mats.webbing));
      var bk = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.07, 0.03), mats.buckle);
      placeOnSurface(bk, side * 0.78, tS, 0.026);
      packGroup.add(bk);
      if (side === 1 && tS === 0.34) buckleRight = bk;
      var p0 = onSurf(side * 0.70, tS, 0.03);
      var tail = [p0, p0.clone().add(new THREE.Vector3(side * 0.03, -0.12, 0.03)), p0.clone().add(new THREE.Vector3(side * 0.05, -0.26, 0.02))];
      packGroup.add(new THREE.Mesh(sweepStrap(tail, function () { return new THREE.Vector3(0, 0, 1).cross(UP).multiplyScalar(-1); }, 0.05, 0.008, 10), mats.webbing));
    });
  });

  // 4) حمّالات الكتف المبطنة وحزام الورك (الجانب الخلفي، تظهر أطرافها من الأمام)
  [-1, 1].forEach(function (side) {
    var sh = [
      new THREE.Vector3(side * 0.16, 0.80, -0.20),
      new THREE.Vector3(side * 0.26, 0.66, -0.42),
      new THREE.Vector3(side * 0.40, 0.25, -0.48),
      new THREE.Vector3(side * 0.50, -0.20, -0.42),
      new THREE.Vector3(side * 0.54, -0.48, -0.30)
    ];
    packGroup.add(new THREE.Mesh(sweepStrap(sh, constSide(XAX), 0.17, 0.05, 40), mats.pad));
    // شريط ضبط سفلي من نهاية الحمّالة إلى زاوية الحقيبة
    var adj = [
      new THREE.Vector3(side * 0.54, -0.48, -0.30),
      new THREE.Vector3(side * 0.56, -0.62, -0.20),
      new THREE.Vector3(side * 0.53, -0.78, -0.08)
    ];
    packGroup.add(new THREE.Mesh(sweepStrap(adj, constSide(XAX), 0.045, 0.01, 12), mats.webbing));
    // جناح حزام الورك
    var hip = [
      new THREE.Vector3(side * 0.20, -0.66, -0.36),
      new THREE.Vector3(side * 0.50, -0.68, -0.30),
      new THREE.Vector3(side * 0.66, -0.70, -0.08),
      new THREE.Vector3(side * 0.66, -0.72, 0.10)
    ];
    packGroup.add(new THREE.Mesh(sweepStrap(hip, constSide(UP), 0.16, 0.04, 24), mats.pad));
    // شريط حزام الورك المتدلي
    var hb = [
      new THREE.Vector3(side * 0.67, -0.72, 0.10),
      new THREE.Vector3(side * 0.66, -0.85, 0.20),
      new THREE.Vector3(side * 0.62, -1.06, 0.22)
    ];
    packGroup.add(new THREE.Mesh(sweepStrap(hb, function () { return new THREE.Vector3(1, 0, -side * 0.6).normalize(); }, 0.05, 0.008, 12), mats.webbing));
    var hbk = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.07), mats.buckle);
    hbk.position.set(side * 0.68, -0.78, 0.15);
    packGroup.add(hbk);

    // وسادتا الظهر
    var padGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.13, 0.46, 0.1), {
      depth: 0.02, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3
    });
    var pad = new THREE.Mesh(padGeo, mats.padDark);
    pad.rotation.y = Math.PI;
    pad.position.set(side * 0.19, 0.02, -0.255);
    packGroup.add(pad);
  });

  // مقبض الحمل العلوي
  var handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 20, Math.PI), mats.webbing);
  handle.position.set(0, 0.93, -0.17);
  handle.rotation.x = -0.5;
  packGroup.add(handle);

  // 5) وحدة المؤشر
  var indicatorGroup = createIndicatorUnit(mats);
  indicatorGroup.position.set(-0.98, -0.93, 0.55);
  indicatorGroup.rotation.set(-0.12, 0.28, 0.0);
  packGroup.add(indicatorGroup);

  // 6) الكابل الأبيض من فتحة الحقيبة إلى الطرف الأيسر لوحدة المؤشر
  indicatorGroup.updateMatrix();
  var cableEnd = new THREE.Vector3(-IND_W / 2 - 0.045, -0.01, -0.005).applyMatrix4(indicatorGroup.matrix);
  var gPos = onSurf(gTheta, gT, 0.0);
  var gN = surfNormal(gTheta, gT);
  var cablePts = [
    gPos,
    gPos.clone().addScaledVector(gN, 0.08),
    new THREE.Vector3(-0.42, -0.86, 0.52),
    new THREE.Vector3(-0.55, -1.10, 0.72),
    new THREE.Vector3(-0.98, -1.16, 0.78),
    new THREE.Vector3(-1.32, -1.08, 0.58),
    new THREE.Vector3(-1.33, -0.95, 0.44),
    cableEnd
  ];
  var cableCurve = new THREE.CatmullRomCurve3(cablePts, false, 'centripetal');
  packGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 90, 0.014, 10, false), mats.cable));

  // التسميات التوضيحية
  var labelDefs = [
    {
      id: 'pack-body',
      el: stage.querySelector('[data-label-id="pack-body"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(0.20, 0.15, 0.97),
      minFacing: 0.15,
      offsetY: -46,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'front-straps',
      el: stage.querySelector('[data-label-id="front-straps"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(0.6, 0.0, 0.8),
      minFacing: 0.15,
      offsetY: 10,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'cable',
      el: stage.querySelector('[data-label-id="cable"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(-0.2, 0.10, 0.97),
      minFacing: 0.15,
      offsetY: 52,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'indicator-unit',
      el: stage.querySelector('[data-label-id="indicator-unit"]'),
      anchor: new THREE.Object3D(),
      parent: indicatorGroup,
      localNormal: new THREE.Vector3(0, 0.25, 0.97),
      minFacing: 0.18,
      offsetY: -54,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'back-surface',
      el: stage.querySelector('[data-label-id="back-surface"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.25,
      offsetY: 10,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.copy(onSurf(0.28, 0.66, 0.01));             // جسم الحقيبة
  packGroup.add(labelDefs[0].anchor);
  labelDefs[1].anchor.position.copy(buckleRight.position);                 // المشبك الجانبي السفلي
  packGroup.add(labelDefs[1].anchor);
  labelDefs[2].anchor.position.copy(cableCurve.getPointAt(0.52));          // الكابل
  packGroup.add(labelDefs[2].anchor);
  labelDefs[3].anchor.position.set(-0.10, IND_H / 2 + 0.004, 0.0);          // الحافة العلوية للمؤشر
  indicatorGroup.add(labelDefs[3].anchor);
  labelDefs[4].anchor.position.set(0, 0.05, -0.31);                        // الظهر
  packGroup.add(labelDefs[4].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: 0.18,
    defaultPitch: 0.10
  };
}
