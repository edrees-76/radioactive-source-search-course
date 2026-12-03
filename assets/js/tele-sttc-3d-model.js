/* نموذج تعليمي توضيحي ثلاثي الأبعاد لمجس Tele-STTC استنادًا إلى دليل الدورة 03d (ص 15 من PDF) وعرض ورشة عمّان (ص 21) */
import * as THREE from '../vendor/three.module.min.js';

function createMiniScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 140;
  var ctx = c.getContext('2d');

  var grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#9bd63e');
  grad.addColorStop(1, '#6ea923');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#c8ced2';
  ctx.fillRect(0, 0, c.width, 24);
  ctx.fillStyle = '#182226';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RADIAGEM', c.width / 2, 16);

  ctx.fillStyle = '#162410';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.fillText('Tele-STTC', c.width / 2, 54);

  ctx.font = 'bold 34px monospace';
  ctx.fillText('1.25', c.width / 2 - 20, 104);
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillText('mSv/h', c.width / 2 + 52, 104);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMiniKeypadTexture() {
  var c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#a2a7ad';
  ctx.fillRect(0, 0, c.width, c.height);

  // أزرار حمراء مبسطة تحاكي لوحة Radiagem 2000
  ctx.fillStyle = '#b72824';
  var btns = [
    [52, 46, 16],
    [108, 46, 16],
    [80, 96, 15],
    [46, 134, 13],
    [114, 134, 13]
  ];
  btns.forEach(function (b) {
    ctx.beginPath();
    ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2);
    ctx.fill();
  });

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMountedRadiagem(materials) {
  var unit = new THREE.Group();

  // جسم Radiagem 2000 المثبت في الحامل
  var bodyGeo = new THREE.BoxGeometry(0.28, 0.42, 0.11);
  var body = new THREE.Mesh(bodyGeo, materials.radiagemBody);
  unit.add(body);

  // إطار الشاشة العلوي
  var bezelGeo = new THREE.BoxGeometry(0.24, 0.16, 0.02);
  var bezel = new THREE.Mesh(bezelGeo, materials.darkTrim);
  bezel.position.set(0, 0.10, 0.052);
  unit.add(bezel);

  // شاشة LCD الخضراء
  var screenGeo = new THREE.PlaneGeometry(0.21, 0.12);
  var screen = new THREE.Mesh(screenGeo, materials.screen);
  screen.position.set(0, 0.10, 0.064);
  unit.add(screen);

  // لوحة المفاتيح السفلية
  var keypadGeo = new THREE.PlaneGeometry(0.21, 0.19);
  var keypad = new THREE.Mesh(keypadGeo, materials.keypad);
  keypad.position.set(0, -0.09, 0.058);
  unit.add(keypad);

  return unit;
}

export function buildTeleSttcModel(stage, createLeaderPair, options) {
  var opts = options || {};
  var assembly = new THREE.Group();

  var poleRoot = new THREE.Group();
  poleRoot.rotation.z = -0.32;
  assembly.add(poleRoot);

  var poleSlider = new THREE.Group();
  poleRoot.add(poleSlider);

  var carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.45,
    metalness: 0.18
  });
  var collarMat = new THREE.MeshStandardMaterial({
    color: 0x111418,
    roughness: 0.68,
    metalness: 0.12
  });
  var steelMat = new THREE.MeshStandardMaterial({
    color: 0xcfd5db,
    roughness: 0.25,
    metalness: 0.86
  });
  var clampMat = new THREE.MeshStandardMaterial({
    color: 0xb4bcc4,
    roughness: 0.3,
    metalness: 0.82
  });
  var radiagemMaterials = {
    radiagemBody: new THREE.MeshStandardMaterial({
      color: 0xdad8cf,
      roughness: 0.45,
      metalness: 0.06
    }),
    darkTrim: new THREE.MeshStandardMaterial({
      color: 0x262c32,
      roughness: 0.55,
      metalness: 0.15
    }),
    screen: new THREE.MeshStandardMaterial({
      map: createMiniScreenTexture(),
      roughness: 0.35,
      metalness: 0.05
    }),
    keypad: new THREE.MeshStandardMaterial({
      map: createMiniKeypadTexture(),
      roughness: 0.42,
      metalness: 0.05
    })
  };

  // 1. العمود السفلي الرئيسي من ألياف الكربون (يمتد من x=0 إلى x=+1.55)
  var baseLen = 1.55;
  var baseGeo = new THREE.CylinderGeometry(0.048, 0.048, baseLen, 24);
  baseGeo.rotateZ(Math.PI / 2);
  var baseMesh = new THREE.Mesh(baseGeo, carbonMat);
  baseMesh.position.set(baseLen / 2, 0, 0);
  poleSlider.add(baseMesh);

  // طوق علوي عند نهاية العمود الرئيسي
  var baseCollarGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.06, 24);
  baseCollarGeo.rotateZ(Math.PI / 2);
  var baseCollar = new THREE.Mesh(baseCollarGeo, collarMat);
  baseCollar.position.set(0.02, 0, 0);
  poleSlider.add(baseCollar);

  // غطاء نهاية العمود السفلي + حلقة الحزام
  var endCapGeo = new THREE.CylinderGeometry(0.054, 0.052, 0.07, 24);
  endCapGeo.rotateZ(Math.PI / 2);
  var endCap = new THREE.Mesh(endCapGeo, collarMat);
  endCap.position.set(baseLen + 0.02, 0, 0);
  poleSlider.add(endCap);

  var loopGeo = new THREE.TorusGeometry(0.042, 0.008, 10, 20);
  var loopMesh = new THREE.Mesh(loopGeo, collarMat);
  loopMesh.position.set(baseLen + 0.06, 0, 0);
  poleSlider.add(loopMesh);

  // 2. حامل الجهاز (المشبك المعدني المثبّت على العمود + وحدة Radiagem 2000)
  var holderGroup = new THREE.Group();
  holderGroup.position.set(0.50, 0, 0);
  poleSlider.add(holderGroup);

  var clampBandGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.13, 24);
  clampBandGeo.rotateZ(Math.PI / 2);
  var clampBand = new THREE.Mesh(clampBandGeo, clampMat);
  holderGroup.add(clampBand);

  var bracketGeo = new THREE.BoxGeometry(0.09, 0.14, 0.08);
  var bracket = new THREE.Mesh(bracketGeo, clampMat);
  bracket.position.set(0, 0.09, 0);
  holderGroup.add(bracket);

  var radiagemUnit = createMountedRadiagem(radiagemMaterials);
  radiagemUnit.position.set(-0.02, 0.27, 0.02);
  radiagemUnit.rotation.z = 0.22;
  radiagemUnit.rotation.y = -0.18;
  holderGroup.add(radiagemUnit);

  // كابل التوصيل بين الجهاز والعمود
  var cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, 0.14, -0.02),
    new THREE.Vector3(-0.06, 0.08, -0.05),
    new THREE.Vector3(-0.14, 0.04, -0.04)
  ]);
  var cableGeo = new THREE.TubeGeometry(cableCurve, 12, 0.011, 8, false);
  var cableMesh = new THREE.Mesh(cableGeo, collarMat);
  holderGroup.add(cableMesh);

  // 3. الوصلات التلسكوبية الثلاث (تنسحب للخارج في الوضع الممدود)
  var sec1 = new THREE.Group();
  var sec1TubeGeo = new THREE.CylinderGeometry(0.040, 0.040, 1.15, 24);
  sec1TubeGeo.rotateZ(Math.PI / 2);
  var sec1Tube = new THREE.Mesh(sec1TubeGeo, carbonMat);
  sec1Tube.position.set(1.15 / 2, 0, 0);
  sec1.add(sec1Tube);
  var sec1CollarGeo = new THREE.CylinderGeometry(0.050, 0.050, 0.075, 24);
  sec1CollarGeo.rotateZ(Math.PI / 2);
  var sec1Collar = new THREE.Mesh(sec1CollarGeo, collarMat);
  sec1Collar.position.set(0.02, 0, 0);
  sec1.add(sec1Collar);
  poleSlider.add(sec1);

  var sec2 = new THREE.Group();
  var sec2TubeGeo = new THREE.CylinderGeometry(0.033, 0.033, 1.10, 24);
  sec2TubeGeo.rotateZ(Math.PI / 2);
  var sec2Tube = new THREE.Mesh(sec2TubeGeo, carbonMat);
  sec2Tube.position.set(1.10 / 2, 0, 0);
  sec2.add(sec2Tube);
  var sec2CollarGeo = new THREE.CylinderGeometry(0.043, 0.043, 0.075, 24);
  sec2CollarGeo.rotateZ(Math.PI / 2);
  var sec2Collar = new THREE.Mesh(sec2CollarGeo, collarMat);
  sec2Collar.position.set(0.02, 0, 0);
  sec2.add(sec2Collar);
  sec1.add(sec2);

  var sec3 = new THREE.Group();
  var sec3TubeGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.05, 24);
  sec3TubeGeo.rotateZ(Math.PI / 2);
  var sec3Tube = new THREE.Mesh(sec3TubeGeo, carbonMat);
  sec3Tube.position.set(1.05 / 2, 0, 0);
  sec3.add(sec3Tube);
  var sec3CollarGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.075, 24);
  sec3CollarGeo.rotateZ(Math.PI / 2);
  var sec3Collar = new THREE.Mesh(sec3CollarGeo, collarMat);
  sec3Collar.position.set(0.02, 0, 0);
  sec3.add(sec3Collar);
  sec2.add(sec3);

  // 4. رأس المجس المعدني (كاشف غايغر–مولر في طرف العمود)
  var probeHead = new THREE.Group();
  probeHead.position.set(-0.04, 0, 0);
  sec3.add(probeHead);

  var neckGeo = new THREE.CylinderGeometry(0.038, 0.026, 0.09, 24);
  neckGeo.rotateZ(Math.PI / 2);
  var neckMesh = new THREE.Mesh(neckGeo, steelMat);
  neckMesh.position.set(-0.045, 0, 0);
  probeHead.add(neckMesh);

  var headBodyGeo = new THREE.CylinderGeometry(0.039, 0.039, 0.34, 28);
  headBodyGeo.rotateZ(Math.PI / 2);
  var headBody = new THREE.Mesh(headBodyGeo, steelMat);
  headBody.position.set(-0.26, 0, 0);
  probeHead.add(headBody);

  var headBandGeo = new THREE.CylinderGeometry(0.040, 0.040, 0.025, 28);
  headBandGeo.rotateZ(Math.PI / 2);
  var headBand = new THREE.Mesh(headBandGeo, collarMat);
  headBand.position.set(-0.36, 0, 0);
  probeHead.add(headBand);

  var tipCapGeo = new THREE.CylinderGeometry(0.034, 0.039, 0.03, 28);
  tipCapGeo.rotateZ(Math.PI / 2);
  var tipCap = new THREE.Mesh(tipCapGeo, steelMat);
  tipCap.position.set(-0.445, 0, 0);
  probeHead.add(tipCap);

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

  labelDefs[0].anchor.position.set(-0.26, 0.04, 0);
  probeHead.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0, 0.04, 0.06);
  holderGroup.add(labelDefs[1].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: 0,
    defaultPitch: 0.08,
    minPitch: -0.95,
    maxPitch: 0.95,
    getCameraZ: function (width) {
      var baseZ = width < 420 ? 5.0 : 4.2;
      var extraZ = width < 420 ? 3.2 : 2.2;
      return baseZ + currentExtend * extraZ;
    },
    onFrame: function () {
      if (Math.abs(targetExtend - currentExtend) > 0.001) {
        currentExtend += (targetExtend - currentExtend) * 0.14;
      } else {
        currentExtend = targetExtend;
      }
      applyExtend(currentExtend);
    }
  };
}
