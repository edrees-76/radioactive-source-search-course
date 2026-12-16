(function () {
  'use strict';
  var page = document.querySelector('.mind-map-page');
  if (!page) return;
  page.querySelectorAll('[data-map-card]').forEach(function (card, index) {
    card.style.setProperty('--map-delay', String(index * 45) + 'ms');
  });
})();
