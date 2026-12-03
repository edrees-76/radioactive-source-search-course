/* نموذج تعليمي توضيحي ثلاثي الأبعاد لمجس Tele-STTC استنادًا إلى دليل الدورة 03d (ص 15 من PDF) وعرض ورشة عمّان (ص 21)
   وصورة المجس (assets/img/devices/tele-sttc.jpg): عمود تلسكوبي أسود من ألياف الكربون، رأس كاشف GM فولاذي في المقدمة،
   وجهاز Radiagem 2000 في حامل على العمود مع حزام كتف. الأبعاد والنسب تقريبية؛ ليس نسخة هندسية مطابقة.
   المحور x للعمود: المقدمة (رأس المجس) نحو −x والمؤخرة نحو +x. */
import * as THREE from '../vendor/three.module.min.js';

// ===== شاشة Radiagem 2000 (قراءة توضيحية محايدة) =====
function createScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 320;
  c.height = 180;
  var ctx = c.getContext('2d');

  var grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#b6f05a');
  grad.addColorStop(1, '#79c52b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // شريط العنوان الرمادي
  ctx.fillStyle = '#c9cdc6';
  ctx.fillRect(0, 0, c.width, 30);
  ctx.fillStyle = '#20262a';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RADIAGEM', c.width / 2, 23);

  // تدريج لوغاريتمي توضيحي
  ctx.strokeStyle = '#1d2a12';
  ctx.fillStyle = '#1d2a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 92);
  ctx.quadraticCurveTo(160, 52, 304, 46);
  ctx.stroke();
  ctx.font = 'bold 14px Arial, sans-serif';
  [['1', 40, 70], ['10', 120, 56], ['100', 200, 47], ['1000', 284, 42]].forEach(function (t) {
    ctx.fillText(t[0], t[1], t[2] - 6);
  });

  // القراءة
  ctx.textAlign = 'right';
  ctx.font = 'bold 54px "Courier New", monospace';
  ctx.fillText('0.12', 214, 156);
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('µSv/h', 222, 154);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ===== لوحة الأزرار الرمادية بأربعة أزرار دائرية وكتابة CANBERRA كما على الجهاز =====
function createKeypadTexture() {
  var c = document.createElement('canvas');
  c.width = 200;
  c.height = 300;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#a9acb0';
  ctx.fillRect(0, 0, c.width, c.height);

  var btns = [[64, 50], [130, 88], [76, 140], [136, 186]];
  btns.forEach(function (b) {
    ctx.fillStyle = '#e9e3e0';
    ctx.beginPath();
    ctx.arc(b[0], b[1], 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c0242c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(b[0], b[1], 22, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#c0242c';
  ctx.font = 'bold 25px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CANBERRA', 100, 270);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// المخطط الخارجي لجسم Radiagem 2000: أعرض عند الشاشة، خصر للإمساك، وقاعدة مستديرة
function radiagemOutline(w, h) {
  var s = new THREE.Shape();
  var hw = w / 2;
  var hh = h / 2;
  s.moveTo(0, -hh);
  s.bezierCurveTo(hw * 0.75, -hh, hw * 0.86, -hh * 0.92, hw * 0.86, -hh * 0.6);
  s.bezierCurveTo(hw * 0.86, -hh * 0.25, hw * 0.80, -hh * 0.05, hw * 0.86, hh * 0.15);
  s.bezierCurveTo(hw * 1.0, hh * 0.40, hw * 1.0, hh * 0.70, hw * 0.94, hh * 0.86);
  s.bezierCurveTo(hw * 0.86, hh * 1.0, hw * 0.4, hh * 1.0, 0, hh * 1.0);
  s.bezierCurveTo(-hw * 0.4, hh * 1.0, -hw * 0.86, hh * 1.0, -hw * 0.94, hh * 0.86);
  s.bezierCurveTo(-hw * 1.0, hh * 0.70, -hw * 1.0, hh * 0.40, -hw * 0.86, hh * 0.15);
  s.bezierCurveTo(-hw * 0.80, -hh * 0.05, -hw * 0.86, -hh * 0.25, -hw * 0.86, -hh * 0.6);
  s.bezierCurveTo(-hw * 0.86, -hh * 0.92, -hw * 0.75, -hh, 0, -hh);
  return s;
}

function roundedRect(w, h, r) {
  var s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}

// جهاز Radiagem 2000 مصغّر: الطول على y (الشاشة للأعلى)، الوجه نحو +z، مركزه في الأصل
var DEV_W = 0.17;
var DEV_H = 0.30;
var DEV_T = 0.07;

function createMountedRadiagem(m) {
  var unit = new THREE.Group();
  var bev = 0.014;
  var bodyGeo = new THREE.ExtrudeGeometry(radiagemOutline(DEV_W - bev * 2, DEV_H - bev * 2), {
    depth: DEV_T - bev * 2,
    bevelEnabled: true,
    bevelThickness: bev,
    bevelSize: bev,
    bevelSegments: 3,
    curveSegments: 10
  });
  bodyGeo.translate(0, 0, -(DEV_T - bev * 2) / 2);
  unit.add(new THREE.Mesh(bodyGeo, m.body));

  var fz = DEV_T / 2 + bev * 0.2; // مستوى الوجه الأمامي

  // إطار الشاشة الداكن والشاشة
  var bezel = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(0.142, 0.088, 0.008)), m.bezel);
  bezel.position.set(0, 0.078, fz + 0.001);
  unit.add(bezel);
  var screen = new THREE.Mesh(new THREE.PlaneGeometry(0.128, 0.072), m.screen);
  screen.position.set(0, 0.078, fz + 0.002);
  unit.add(screen);
  var glass = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.074), m.glass);
  glass.position.set(0, 0.078, fz + 0.004);
  unit.add(glass);

  // مؤشر LED الأحمر أعلى الشاشة
  var led = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 14), m.led);
  led.position.set(0, 0.134, fz + 0.001);
  unit.add(led);

  // لوحة الأزرار الرمادية
  var keypad = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(0.074, 0.112, 0.012)), m.keypad);
  var kuv = keypad.geometry.attributes.uv;
  var kpos = keypad.geometry.attributes.position;
  for (var i = 0; i < kuv.count; i++) {
    kuv.setXY(i, kpos.getX(i) / 0.074 + 0.5, kpos.getY(i) / 0.112 + 0.5);
  }
  keypad.position.set(0, -0.045, fz + 0.001);
  unit.add(keypad);

  return unit;
}

// شريط مسطح (حزام) على طول منحنى؛ عرضه في المستوى العمودي على up
function createStrapGeometry(curve, width, segments, up) {
  var pos = [];
  var idx = [];
  var tangent = new THREE.Vector3();
  var side = new THREE.Vector3();
  var p = new THREE.Vector3();
  for (var i = 0; i <= segments; i++) {
    var t = i / segments;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tangent);
    side.crossVectors(tangent, up).normalize().multiplyScalar(width / 2);
    pos.push(p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z);
    if (i < segments) {
      var a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function alongX(geo) {
  geo.rotateZ(-Math.PI / 2); // محور y في Lathe/Cylinder يصبح +x
  return geo;
}

function tubeX(r, len, mat, segs) {
  var g = alongX(new THREE.CylinderGeometry(r, r, len, segs || 24));
  var mesh = new THREE.Mesh(g, mat);
  mesh.position.x = len / 2;
  return mesh;
}

// طوق قفل تلسكوبي مضلّع (Lathe) يبدأ عند x=0 ويمتد نحو +x
function lockCollar(rIn, rOut, len, mat) {
  var pts = [new THREE.Vector2(rIn, 0), new THREE.Vector2(rOut - 0.006, 0), new THREE.Vector2(rOut, 0.008)];
  var ribs = 6;
  for (var i = 0; i < ribs; i++) {
    var y = 0.012 + (len - 0.03) * i / (ribs - 1);
    pts.push(new THREE.Vector2(rOut, y));
    pts.push(new THREE.Vector2(rOut - 0.004, y + 0.004));
  }
  pts.push(new THREE.Vector2(rOut - 0.002, len - 0.01));
  pts.push(new THREE.Vector2(rOut - 0.01, len));
  pts.push(new THREE.Vector2(rIn, len));
  var g = alongX(new THREE.LatheGeometry(pts, 24));
  return new THREE.Mesh(g, mat);
}

export function buildTeleSttcModel(stage, createLeaderPair, options) {
  var opts = options || {};
  var assembly = new THREE.Group();

  var poleRoot = new THREE.Group();
  poleRoot.rotation.z = -0.30;
  assembly.add(poleRoot);

  var poleSlider = new THREE.Group();
  poleRoot.add(poleSlider);

  var carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x17191c, roughness: 0.38, metalness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.3
  });
  var rubberMat = new THREE.MeshStandardMaterial({ color: 0x0f1113, roughness: 0.78, metalness: 0.05 });
  var steelMat = new THREE.MeshStandardMaterial({ color: 0xd3d8dd, roughness: 0.22, metalness: 0.92 });
  var clampMat = new THREE.MeshStandardMaterial({ color: 0xb9c0c7, roughness: 0.28, metalness: 0.85 });
  var strapMat = new THREE.MeshStandardMaterial({
    color: 0x141517, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide
  });
  var holsterMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.88, metalness: 0.0 });
  var radiagemMaterials = {
    body: new THREE.MeshStandardMaterial({ color: 0xe4e2da, roughness: 0.5, metalness: 0.02 }),
    bezel: new THREE.MeshStandardMaterial({ color: 0x3a3f43, roughness: 0.6, metalness: 0.1 }),
    screen: new THREE.MeshBasicMaterial({ map: createScreenTexture(), toneMapped: false }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false
    }),
    led: new THREE.MeshStandardMaterial({ color: 0xd3141c, roughness: 0.3, emissive: 0x5a0408 }),
    keypad: new THREE.MeshStandardMaterial({ map: createKeypadTexture(), roughness: 0.55, metalness: 0.02 })
  };

  // ===== 1. العمود السفلي الرئيسي (x من 0 إلى +baseLen) =====
  var baseLen = 1.55;
  var baseR = 0.036;
  poleSlider.add(tubeX(baseR, baseLen, carbonMat));

  // طوق القفل في مقدمة العمود الرئيسي
  var baseCollar = lockCollar(baseR - 0.004, 0.05, 0.10, rubberMat);
  baseCollar.position.x = -0.02;
  poleSlider.add(baseCollar);

  // غطاء النهاية المطاطي الخلفي + حلقة الحزام المعدنية
  var endCap = new THREE.Mesh(alongX(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.09),
    new THREE.Vector2(0.03, 0.088),
    new THREE.Vector2(0.041, 0.075),
    new THREE.Vector2(0.042, 0.01),
    new THREE.Vector2(0.038, 0)
  ], 24)), rubberMat);
  endCap.position.x = baseLen - 0.02;
  poleSlider.add(endCap);
  var dRing = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 20), clampMat);
  dRing.position.set(baseLen + 0.02, -0.05, 0);
  poleSlider.add(dRing);

  // ===== 2. حامل الجهاز: مشبك معدني + حافظة سوداء + Radiagem 2000 =====
  var holderGroup = new THREE.Group();
  holderGroup.position.set(0.48, 0, 0);
  poleSlider.add(holderGroup);

  var clampBand = new THREE.Mesh(alongX(new THREE.CylinderGeometry(baseR + 0.008, baseR + 0.008, 0.06, 28)), clampMat);
  clampBand.position.x = 0.10;
  holderGroup.add(clampBand);
  var clampLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.02), clampMat);
  clampLip.position.set(0.10, 0.0, baseR + 0.012);
  holderGroup.add(clampLip);

  // اتجاه الجهاز: قاعدته عند العمود، ويرتفع مائلًا نحو المقدمة، ووجهه نحو الناظر وإلى الأعلى قليلًا
  var devY = new THREE.Vector3(-0.85, 1, 0.0).normalize();
  var devZ = new THREE.Vector3(0.35, 0.3, 1).normalize();
  devZ.sub(devY.clone().multiplyScalar(devZ.dot(devY))).normalize();
  var devX = new THREE.Vector3().crossVectors(devY, devZ).normalize();
  var devBasis = new THREE.Matrix4().makeBasis(devX, devY, devZ);

  var DEV_SCALE = 1.2; // تكبير طفيف ليقرأ المتعلم الشاشة (النسبة في الصورة أكبر من الحقيقة بسبب المنظور)
  var device = new THREE.Group();
  device.quaternion.setFromRotationMatrix(devBasis);
  device.scale.setScalar(DEV_SCALE);
  var devBottom = new THREE.Vector3(0.10, baseR + 0.012, 0.0);
  device.position.copy(devBottom).add(devY.clone().multiplyScalar((DEV_H / 2 + 0.01) * DEV_SCALE));
  holderGroup.add(device);

  var radiagemUnit = createMountedRadiagem(radiagemMaterials);
  device.add(radiagemUnit);

  // الحافظة: ظهر أسود يحتضن الجهاز من الخلف وكأس سفلي حول قاعدته
  var holsterBackGeo = new THREE.ExtrudeGeometry(radiagemOutline(DEV_W + 0.02, DEV_H * 0.78), {
    depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 8
  });
  var holsterBack = new THREE.Mesh(holsterBackGeo, holsterMat);
  holsterBack.position.set(0, -DEV_H * 0.1, -DEV_T / 2 - 0.026);
  device.add(holsterBack);
  var cupGeo = new THREE.ExtrudeGeometry(roundedRect(DEV_W + 0.022, DEV_T + 0.03, 0.02), {
    depth: 0.07, bevelEnabled: false
  });
  cupGeo.rotateX(-Math.PI / 2);
  var cup = new THREE.Mesh(cupGeo, holsterMat);
  cup.position.set(0, -DEV_H / 2 - 0.012, -0.006);
  device.add(cup);

  // ساق الحافظة الواصلة إلى المشبك
  var stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.05), holsterMat);
  stem.position.set(0.10, baseR + 0.02, 0);
  holderGroup.add(stem);

  // كابل المجس: من الموصل أعلى الجهاز ينحني خلفه وينزل إلى العمود
  var devTop = device.position.clone().add(devY.clone().multiplyScalar((DEV_H / 2 + 0.004) * DEV_SCALE));
  var devBack = devZ.clone().multiplyScalar(-0.07);
  var cableCurve = new THREE.CatmullRomCurve3([
    devTop,
    devTop.clone().add(devY.clone().multiplyScalar(0.012)).add(devBack.clone().multiplyScalar(0.6)),
    device.position.clone().add(devBack).add(new THREE.Vector3(-0.06, 0, -0.02)),
    new THREE.Vector3(-0.06, baseR + 0.006, -0.03)
  ]);
  holderGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 24, 0.007, 8, false), rubberMat));

  // حزام الكتف: من خلف الحافظة يتدلّى تحت العمود ويُثبَّت في الطرف الخلفي
  var strapCurve = new THREE.CatmullRomCurve3([
    device.position.clone().add(devY.clone().multiplyScalar(0.11)).add(new THREE.Vector3(0, 0, -0.08)),
    new THREE.Vector3(0.28, 0.16, -0.08),
    new THREE.Vector3(0.52, 0.02, -0.08),
    new THREE.Vector3(0.74, -0.15, -0.07),
    new THREE.Vector3(0.92, -0.23, -0.05),
    new THREE.Vector3(1.04, -0.16, -0.03),
    new THREE.Vector3(1.09, -0.06, -0.01)
  ]);
  var strap = new THREE.Mesh(createStrapGeometry(strapCurve, 0.08, 60, new THREE.Vector3(0, 0, 1)), strapMat);
  holderGroup.add(strap);

  // ===== 3. الوصلات التلسكوبية الثلاث (تنسحب للأمام في الوضع الممدود) =====
  function section(r, len, collarR) {
    var g = new THREE.Group();
    g.add(tubeX(r, len, carbonMat));
    var col = lockCollar(r - 0.003, collarR, 0.085, rubberMat);
    col.position.x = -0.015;
    g.add(col);
    return g;
  }
  var sec1 = section(0.030, 1.15, 0.043);
  poleSlider.add(sec1);
  var sec2 = section(0.025, 1.10, 0.037);
  sec1.add(sec2);
  var sec3 = section(0.020, 1.05, 0.031);
  sec2.add(sec3);

  // ===== 4. رأس المجس الفولاذي (كاشف غايغر–مولر) في طرف العمود =====
  var probeHead = new THREE.Group();
  probeHead.position.set(-0.04, 0, 0);
  sec3.add(probeHead);

  // محوّل مطاطي مخروطي بين الوصلة الأخيرة والرأس
  var adapter = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.024, 0.03, 0.07, 24)), rubberMat);
  adapter.position.x = -0.02;
  probeHead.add(adapter);

  var headLen = 0.34;
  var headR = 0.034;
  var headGeo = alongX(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(headR - 0.006, 0),
    new THREE.Vector2(headR, 0.006),
    new THREE.Vector2(headR, headLen - 0.006),
    new THREE.Vector2(headR - 0.006, headLen),
    new THREE.Vector2(0.0, headLen)
  ], 32));
  var head = new THREE.Mesh(headGeo, steelMat);
  head.position.x = -0.055 - headLen;
  probeHead.add(head);
  // حلقتا تثبيت داكنتان قرب مؤخرة الرأس
  [-0.08, -0.105].forEach(function (x) {
    var band = new THREE.Mesh(alongX(new THREE.CylinderGeometry(headR + 0.002, headR + 0.002, 0.012, 32)), rubberMat);
    band.position.x = x;
    probeHead.add(band);
  });

  // حالة التمديد: 0 = مطوي، 1 = ممدود
  var targetExtend = 0;
  var currentExtend = 0;

  function applyExtend(t) {
    sec1.position.x = -0.10 - t * 0.95;
    sec2.position.x = -0.10 - t * 0.90;
    sec3.position.x = -0.10 - t * 0.85;
    poleSlider.position.x = -0.385 + t * 1.35;
  }
  applyExtend(0);

  // ربط أزرار التبديل بين «مطوي» و«ممدود» إن وُجدت في اللوحة
  var panelEl = opts.panel || stage.closest('.radiagem-3d-panel');
  var modeButtons = panelEl ? Array.prototype.slice.call(panelEl.querySelectorAll('[data-tele-sttc-mode]')) : [];

  function setMode(mode) {
    var isExtended = mode === 'extended';
    targetExtend = isExtended ? 1 : 0;
    if (typeof opts.requestRender === 'function') opts.requestRender();
    modeButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-tele-sttc-mode') === mode;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  modeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setMode(btn.getAttribute('data-tele-sttc-mode'));
    });
  });
  setMode('folded');

  // التسميتان المطلوبتان: رأس المجس وحامل الجهاز
  var labelDefs = [
    {
      id: 'probe-head',
      el: stage.querySelector('[data-label-id="probe-head"]'),
      anchor: new THREE.Object3D(),
      parent: probeHead,
      offsetY: -44,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'device-holder',
      el: stage.querySelector('[data-label-id="device-holder"]'),
      anchor: new THREE.Object3D(),
      parent: holderGroup,
      offsetY: 54,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.set(-0.055 - headLen * 0.55, headR, 0);
  probeHead.add(labelDefs[0].anchor);

  // على المشبك المعدني الذي يثبّت الحافظة على العمود
  labelDefs[1].anchor.position.set(0.10, 0, baseR + 0.02);
  holderGroup.add(labelDefs[1].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: 0.12,
    defaultPitch: 0.16,
    minPitch: -0.95,
    maxPitch: 0.95,
    // يُعيد true ما دام التمديد/الطي جاريًا كي يواصل العارض الرسم ويعيد ضبط الإطار
    onFrame: function () {
      var moving = Math.abs(targetExtend - currentExtend) > 0.001;
      if (moving) {
        currentExtend += (targetExtend - currentExtend) * 0.14;
      } else {
        currentExtend = targetExtend;
      }
      applyExtend(currentExtend);
      return moving;
    }
  };
}
