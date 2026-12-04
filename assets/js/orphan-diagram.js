(function () {
  "use strict";

  var widget = document.getElementById("orphan-diagram");
  var liveEl = document.getElementById("orphan-live");
  if (!widget || !liveEl) return;

  var btnCtrl = document.getElementById("path-btn-controlled");
  var btnLost = document.getElementById("path-btn-lost");
  var cardCtrl = document.getElementById("path-card-controlled");
  var cardLost = document.getElementById("path-card-lost");
  var outCtrl = document.getElementById("path-out-controlled");
  var outLost = document.getElementById("path-out-lost");

  var qOpts = Array.prototype.slice.call(widget.querySelectorAll("[data-orphan-opt]"));
  var qFb = document.getElementById("orphan-q-fb");
  var qVerdict = document.getElementById("orphan-q-verdict");
  var retryBtn = document.getElementById("orphan-retry");

  // تفريغ المنطقة الحية ثم تعيين النص بعد مهلة قصيرة، حتى تُعلَن الرسالة المكررة من جديد
  var announceTimer = null;
  function announce(msg) {
    if (announceTimer) clearTimeout(announceTimer);
    liveEl.textContent = "";
    announceTimer = setTimeout(function () {
      announceTimer = null;
      liveEl.textContent = msg;
    }, 50);
  }

  function setPath(which) {
    var openCtrl = which === "controlled";
    var openLost = which === "lost";

    btnCtrl.setAttribute("aria-expanded", String(openCtrl));
    btnLost.setAttribute("aria-expanded", String(openLost));
    cardCtrl.classList.toggle("is-active", openCtrl);
    cardLost.classList.toggle("is-active", openLost);
    outCtrl.hidden = !openCtrl;
    outLost.hidden = !openLost;

    if (openCtrl) {
      announce("مسار بقي المصدر تحت الرقابة: المصدر متوقف عن الاستخدام ولم يصبح يتيمًا.");
    } else if (openLost) {
      announce("مسار فُقدت الرقابة على المصدر: أصبح المصدر يتيمًا.");
    }
  }

  btnCtrl.addEventListener("click", function () {
    var isOpen = btnCtrl.getAttribute("aria-expanded") === "true";
    setPath(isOpen ? null : "controlled");
  });

  btnLost.addEventListener("click", function () {
    var isOpen = btnLost.getAttribute("aria-expanded") === "true";
    setPath(isOpen ? null : "lost");
  });

  qOpts.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var isOk = btn.dataset.correct === "true";
      qOpts.forEach(function (b) {
        b.classList.remove("is-selected", "is-wrong", "is-correct");
        if (b.dataset.correct === "true") b.classList.add("is-correct");
      });
      btn.classList.add("is-selected");
      if (!isOk) btn.classList.add("is-wrong");

      var verdictTxt = isOk ? "إجابة صحيحة" : "إجابة غير صحيحة";
      qVerdict.textContent = verdictTxt;
      qFb.classList.remove("ok", "no");
      qFb.classList.add(isOk ? "ok" : "no");
      qFb.hidden = false;
      announce(verdictTxt + ". المعلومات غير كافية. توقف الجهاز عن الاستخدام يخبرنا بحالة استخدامه. ولتحديد ما إذا كان المصدر يتيمًا، نحتاج إلى معرفة وضعه تحت الرقابة.");
    });
  });

  retryBtn.addEventListener("click", function () {
    setPath(null);
    qOpts.forEach(function (b) {
      b.classList.remove("is-selected", "is-wrong", "is-correct");
    });
    qFb.classList.remove("ok", "no");
    qFb.hidden = true;
    qVerdict.textContent = "";
    announce("أُعيد الرسم وسؤال الفهم إلى حالتهما الأولى.");
    btnCtrl.focus();
  });
})();
