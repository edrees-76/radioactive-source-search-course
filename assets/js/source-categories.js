// Self-contained practice. No writes to course progress or quiz scores.
(function () {
  'use strict';
  const root = document.querySelector('.sc-lesson');
  if (!root) return;

  const steps = [...root.querySelectorAll('.sc-step')];
  const back = root.querySelector('[data-back]');
  const next = root.querySelector('[data-next]');
  let current = 0;
  function show(index) {
    current = index;
    steps.forEach((step, i) => { step.hidden = i !== current; });
    back.disabled = current === 0;
    next.textContent = ['احسب النسبة', 'حدّد الفئة', 'أعد المثال'][current];
  }
  show(0);
  root.querySelector('.sc-controls').hidden = false;
  back.addEventListener('click', () => {
    show(current - 1);
    if (back.disabled) next.focus();
  });
  next.addEventListener('click', () => show((current + 1) % steps.length));

  const quiz = root.querySelector('.sc-quiz');
  const questions = quiz.querySelectorAll('.sc-question');
  function select(question, choice) {
    const correct = choice === Number(question.dataset.answer);
    question.querySelectorAll('button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(choice === i));
    });
    const message = question.querySelector('[role=status]');
    message.querySelector('strong').textContent = choice < 0 ? '' :
      correct ? 'إجابة صحيحة. ' : 'راجع اختيارك. ';
    message.querySelector('span').hidden = choice < 0;
  }
  questions.forEach(question => {
    question.querySelectorAll('button').forEach((button, i) => {
      button.addEventListener('click', () => select(question, i));
    });
  });
  quiz.querySelector('[data-again]').addEventListener('click', () => {
    questions.forEach(question => select(question, -1));
    questions[0].querySelector('button').focus();
  });
  quiz.hidden = false;
})();
