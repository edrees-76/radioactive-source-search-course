/* هل يرسم الصفحةَ كرتُ شاشة حقيقي؟ بدونه يقع الرسم كله على المعالج، فتُثقل الحركة المستمرة والنماذج
   ثلاثية الأبعاد الجهاز. يسأل عنه مشهد الدخول (entrance.js) ومعرض الأجهزة (home.js): يبدآن وحدهما
   إن وُجد، وبطلب المستخدم إن لم يوجد. يُستدعى مرة عند الحاجة لأن إنشاء السياق يأخذ نحو عُشر ثانية.
   ويشغّله المعمل (lab-sim.js) في Worker، فيصله الجواب في رسالة دون أن تتوقف الصفحة. */
self.hasGpu = function () {
  'use strict';
  var canvas = self.document ? document.createElement('canvas') : new OffscreenCanvas(1, 1);
  var gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  var info = gl.getExtension('WEBGL_debug_renderer_info');
  var name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  var lose = gl.getExtension('WEBGL_lose_context');
  if (lose) lose.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
};
if (!self.document) postMessage(self.hasGpu());
