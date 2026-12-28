/*
 * playground.js: the "Studio" page: every tool of the course for the learner's own project, without goals.
 */
(function () {
  'use strict';
  var FREE = [
    ['Web', 'Weigh the ways to build a web page. Change the scores when you know better.', { kind: 'stack', from: 'web', can: ['weight', 'score', 'pick'], weights: { learn: 3, hire: 3, speed: 3, app: 3, calm: 3 } }],
    ['Phone', 'Two native apps, or one code base?', { kind: 'stack', from: 'mobile', can: ['weight', 'score', 'pick'], weights: { cost: 3, feel: 3, device: 3, hire: 3, update: 3 } }],
    ['Desktop', 'For a program on the computer.', { kind: 'stack', from: 'desktop', can: ['weight', 'score', 'pick'], weights: { cost: 3, light: 3, device: 3, hire: 3, same: 3 } }],
    ['Backend', 'The program behind the pages.', { kind: 'stack', from: 'backend', can: ['weight', 'score', 'pick'], weights: { learn: 3, hire: 3, ready: 3, fast: 3, safe: 3 } }],
    ['Database', 'Where the data lives.', { kind: 'stack', from: 'data', can: ['weight', 'score', 'pick'], weights: { safe: 3, ask: 3, ease: 3, grow: 3, form: 3 } }],
    ['Hosting', 'Where everything runs.', { kind: 'stack', from: 'host', can: ['weight', 'score', 'pick'], weights: { ease: 3, cost: 3, big: 3, free: 3, ctrl: 3 } }],
    ['Life cycle', 'Which way of working fits?', { kind: 'stack', from: 'model', can: ['weight', 'score', 'pick'], weights: { early: 3, change: 3, proof: 3, plan: 3, light: 3 } }],
    ['Pipeline', 'Build a pipeline and send changes through it.', { kind: 'pipe', start: ['lint', 'live'], jobs: 'lint | Style check | 1 | typo\nunit | Unit tests | 2 | wrong price\nbuild | Build | 3 | does not compile\nscan | Security scan | 4 | weak package\ne2e | Whole-journey tests | 9 | broken booking | build\nlive | Go live | 2 | LIVE | lint', changes: 'a | New button text | -\nb | New discount rule | wrong price\nc | New version of a package | weak package\nd | New booking page | broken booking' }],
    ['Code', 'A small bench with tests.', { kind: 'code', files: { 'price.js': 'function visitPrice(minutes) {\n  if (minutes <= 0) throw new Error(\'minutes must be more than 0\');\n  return Math.max(25, minutes * 1.5);\n}', 'price.test.js': 'test(\'a short visit costs the minimum\', () => {\n  expect(visitPrice(10)).toBe(25);\n});\n\ntest(\'a long visit is paid by the minute\', () => {\n  expect(visitPrice(40)).toBe(60);\n});' } }]
  ];
  window.STUDIOROOM = function (page) {
    var box = el('div'), lead = el('p'), seg = el('div', { class: 'bn-seg wt-pick', role: 'group', 'aria-label': 'Tool' });
    function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); box.replaceChildren(); lead.textContent = FREE[i][1]; window.DESK.mount(box, Object.assign({}, FREE[i][2])); }
    FREE.forEach(function (f, i) { seg.appendChild(el('button', { type: 'button', text: f[0], onclick: function () { pick(i); } })); });
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Studio' })); page.appendChild(el('p', { class: 'lead', text: 'The tools of the course, ready for a project of your own. Nothing here is graded, and nothing is saved when you leave the page.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, lead, box])); pick(0);
  };
  window.STUDIOROOM.free = FREE;
})();
