// سلامة بنك أسئلة الاختبار الختامي (بلا متصفح): البنية، وروابط المراجعة، وتوازن أطوال الخيارات.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const { pageFile } = require('./helpers/site');

function loadBank() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/quiz-bank.js'), 'utf8'), sandbox);
  return sandbox.window.FQ_BANK;
}

test('البنية: معرّفات فريدة، وعدد متساوٍ لكل درس، وشرح لكل خيار خاطئ', () => {
  const bank = loadBank();
  const ids = bank.map((q) => q.id);
  expect(new Set(ids).size, 'معرّفات مكررة').toBe(ids.length);

  const perLesson = {};
  for (const q of bank) {
    perLesson[q.lesson] = (perLesson[q.lesson] || 0) + 1;
    expect(q.options, q.id).toHaveLength(3);
    expect([0, 1, 2], q.id).toContain(q.correct);
    // «الموقف» (scenario) اختياري: بعض الأسئلة مباشرة، وسؤال الرسم يعرض رسمًا بدله
    for (const field of ['lessonLabel', 'question', 'explain', 'reviewHref', 'reviewLabel']) {
      expect(typeof q[field] === 'string' && q[field].trim().length > 0, `${q.id}.${field}`).toBe(true);
    }
    for (let i = 0; i < 3; i++) {
      if (i === q.correct) continue;
      expect(q.wrongReasons && q.wrongReasons[i], `${q.id}: لا شرح للخيار الخاطئ ${i}`).toBeTruthy();
    }
  }
  expect(Object.keys(perLesson).sort()).toEqual(['1', '2', '3', '4', '5']);
  // quiz.js يسحب سؤالين من كل درس؛ والتساوي يجعل فرص الأسئلة متكافئة بين الدروس
  expect(new Set(Object.values(perLesson)).size, JSON.stringify(perLesson)).toBe(1);
  expect(Object.values(perLesson)[0]).toBeGreaterThanOrEqual(2);
});

test('روابط المراجعة تشير إلى أقسام موجودة', () => {
  const missing = [];
  for (const q of loadBank()) {
    const [href, anchor] = q.reviewHref.split('#');
    const file = pageFile(href);
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) { missing.push(`${q.id}: ${file}`); continue; }
    if (anchor && !fs.readFileSync(full, 'utf8').includes(`id="${anchor}"`)) missing.push(`${q.id}: ${q.reviewHref}`);
  }
  expect(missing).toEqual([]);
});

test('الإجابة الصحيحة ليست الخيار الأطول في أغلب الأسئلة (لا يُخمَّن الجواب من طوله)', () => {
  const bank = loadBank();
  const longest = bank.filter((q) => {
    const lens = q.options.map((o) => o.length);
    return lens[q.correct] === Math.max(...lens);
  });
  // بالصدفة يكون الصحيح هو الأطول في ثلث الأسئلة تقريبًا؛ لا نسمح بأكثر من ذلك
  expect(longest.length, longest.map((q) => q.id).join(', ')).toBeLessThanOrEqual(Math.floor(bank.length / 3));
});
