/* صفحة شهادة الإتمام: تقرأ الاسم والنتيجة والتاريخ من sessionStorage فقط، ولا ترسل أي بيانات */
(function () {
  'use strict';

  var CERT_KEY = 'rss_quiz_certificate';
  var PASS_MARK = 8;
  var NAME_MAX = 80;

  var sheet = document.getElementById('cert-sheet');
  var empty = document.getElementById('cert-empty');
  var toolbar = document.getElementById('cert-toolbar');
  if (!sheet || !empty || !toolbar) return;

  function readData() {
    var raw = null;
    try {
      raw = window.sessionStorage.getItem(CERT_KEY);
    } catch (e) {
      return null;
    }
    if (!raw) return null;
    var data;
    try {
      data = JSON.parse(raw);
    } catch (e2) {
      return null;
    }
    if (!data || typeof data !== 'object') return null;
    var name = typeof data.name === 'string' ? data.name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) : '';
    var score = Number(data.score);
    var total = Number(data.total);
    if (!name || !isFinite(score) || !isFinite(total) || total <= 0 || score < PASS_MARK || score > total) return null;
    return { name: name, score: score, total: total, date: data.date };
  }

  // تاريخ عربي بأرقام غربية ليتسق مع الموقع
  function formatDate(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    try {
      return d.toLocaleDateString('ar-LY-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
    }
  }

  var data = readData();
  if (!data) {
    empty.hidden = false;
    return;
  }

  document.getElementById('cert-name').textContent = data.name;
  document.getElementById('cert-score').textContent = data.score + ' من ' + data.total;
  document.getElementById('cert-date').textContent = formatDate(data.date);

  empty.hidden = true;
  sheet.hidden = false;
  toolbar.hidden = false;

  var printBtn = document.getElementById('cert-print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }
})();
