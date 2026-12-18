// سلامة بيانات السيناريوهات (بلا متصفح): كل انتقال يصل إلى عقدة أو نهاية موجودة،
// وكل عقدة فيها قرارات وبينها قرار سليم، وكل رابط مراجعة يشير إلى قسم موجود فعلًا في الدرس،
// وكل نهاية يمكن بلوغها، ولا عقدة يتيمة.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { pageFile } = require('./helpers/site');
const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/scenarios-data.js'), 'utf8'))(win);
const DATA = win.SC_DATA;

function ids(file) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

test('ثلاثة سيناريوهات على الأقل بمعرّفات فريدة', () => {
  expect(DATA.length).toBeGreaterThanOrEqual(3);
  expect(new Set(DATA.map((s) => s.id)).size).toBe(DATA.length);
});

for (const s of DATA) {
  test(`${s.id}: انتقالات وروابط سليمة`, () => {
    expect(s.nodes[s.start], 'عقدة البداية').toBeTruthy();
    const reachedNodes = new Set();
    const reachedEnds = new Set();
    (function walk(id) {
      if (s.ends[id]) { reachedEnds.add(id); return; }
      if (reachedNodes.has(id)) return;
      reachedNodes.add(id);
      expect(s.nodes[id], `عقدة ${id}`).toBeTruthy();
      for (const c of s.nodes[id].choices) walk(c.next);
    })(s.start);

    // لا عقدة ولا نهاية يتيمة
    expect([...reachedNodes].sort()).toEqual(Object.keys(s.nodes).sort());
    expect([...reachedEnds].sort()).toEqual(Object.keys(s.ends).sort());

    for (const [nid, node] of Object.entries(s.nodes)) {
      expect(node.choices.length, `${nid}: عدد القرارات`).toBeGreaterThanOrEqual(2);
      expect(node.choices.some((c) => c.tone === 'good'), `${nid}: قرار سليم`).toBe(true);
      for (const c of node.choices) {
        expect(['good', 'warn', 'bad'], `${nid}: tone`).toContain(c.tone);
        expect(c.feedback.length, `${nid}: تعليل`).toBeGreaterThan(15);
        expect(s.nodes[c.next] || s.ends[c.next], `${nid} → ${c.next}`).toBeTruthy();
        if (c.href) {
          const anchor = c.href.split('#')[1];
          const file = pageFile(c.href);
          expect(fs.existsSync(path.join(ROOT, file)), c.href).toBe(true);
          if (anchor) expect(ids(file).has(anchor), `${c.href} (القسم غير موجود)`).toBe(true);
        }
      }
    }
  });
}
