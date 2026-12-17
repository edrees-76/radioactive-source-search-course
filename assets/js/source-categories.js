// Self-contained practice. No writes to course progress or quiz scores.
(function () {
  'use strict';
  var root = document.querySelector('.sc-lesson');
  if (!root) return;

  var steps = Array.prototype.slice.call(root.querySelectorAll('.sc-step'));
  var back = root.querySelector('[data-back]');
  var next = root.querySelector('[data-next]');
  var current = 0;
  function show(index) {
    current = index;
    steps.forEach(function (step, i) { step.hidden = i !== current; });
    back.disabled = current === 0;
    next.textContent = ['احسب النسبة', 'حدّد الفئة', 'أعد المثال'][current];
  }
  show(0);
  root.querySelector('.sc-controls').hidden = false;
  back.addEventListener('click', function () {
    show(current - 1);
    if (back.disabled) next.focus();
  });
  next.addEventListener('click', function () { show((current + 1) % steps.length); });

  var quiz = root.querySelector('.sc-quiz');
  var questions = quiz.querySelectorAll('.sc-question');
  function select(question, choice) {
    var correct = choice === Number(question.dataset.answer);
    question.querySelectorAll('button').forEach(function (button, i) {
      button.setAttribute('aria-pressed', String(choice === i));
    });
    var message = question.querySelector('[role=status]');
    message.querySelector('strong').textContent = choice < 0 ? '' :
      correct ? 'إجابة صحيحة. ' : 'راجع اختيارك. ';
    message.querySelector('span').hidden = choice < 0;
  }
  questions.forEach(function (question) {
    question.querySelectorAll('button').forEach(function (button, i) {
      button.addEventListener('click', function () { select(question, i); });
    });
  });
  quiz.querySelector('[data-again]').addEventListener('click', function () {
    questions.forEach(function (question) { select(question, -1); });
    questions[0].querySelector('button').focus();
  });
  quiz.hidden = false;
})();
