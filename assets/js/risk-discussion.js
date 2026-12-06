/* ==========================================================
   بطاقة النقاش: كيف نقرأ تقديرات المخاطر؟ (الدرس الأول)
   ========================================================== */
(function () {
  var root = document.getElementById("risk-discussion-app");
  if (!root) return;

  var buttons = root.querySelectorAll(".risk-q-btn");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panelId = btn.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
    });
  });
})();
