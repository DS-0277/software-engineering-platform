/*
 * playground.js: the "Workshop" page: the tools of the course to try freely, without goals.
 */
(function () {
  'use strict';
  var PRICE = 'export function lineTotal(cents, qty) {\n  return cents * qty;\n}', TEST = "test('two loaves', () => {\n  expect(lineTotal(450, 2)).toBe(900);\n});";
  var FREE = [
    ['Rules', 'Write permissions and hooks, and see what happens to twelve typical actions.', { kind: 'rules', files: { '.claude/settings.json': '{\n  "permissions": {\n    "allow": ["Bash(npm test)", "Bash(npm run *)"],\n    "ask": ["Bash(git push *)"],\n    "deny": ["Read(.env)"]\n  }\n}' }, cases: [['npm test', 'Bash'], ['npm install left-pad', 'Bash'], ['git push origin main', 'Bash'], ['git push --force', 'Bash'], ['rm -rf data', 'Bash'], ['npm test && rm -rf data', 'Bash'], ['cat .env', 'Bash'], ['src/orders.js', 'Edit'], ['test/orders.test.js', 'Edit'], ['.env', 'Read'], ['https://nodejs.org/api', 'WebFetch'], ['mcp__github__create_issue', 'mcp__github__create_issue']].map(function (x, i) { return { id: 'c' + i, t: x[1] === 'Bash' ? 'Run a command' : x[1] === 'Edit' ? 'Change a file' : x[1] === 'Read' ? 'Read a file' : x[1] === 'WebFetch' ? 'Open a page' : 'Use a connected tool', tool: x[1], arg: x[0], want: null }; }) }],
    ['Agent yard', 'A small project with three practice agents. Give each a folder of its own, and merge.', { kind: 'git', files: { 'src/price.js': PRICE, 'test/price.test.js': TEST, 'README.md': '# Market Day' }, agents: { ana: { files: { 'src/stock.js': 'export function left(stock, sold) {\n  return Math.max(0, stock - sold);\n}' }, msg: 'Count what is left' }, bo: { files: { 'README.md': '# Market Day\n\nPre-order from your market. Run the tests with npm test.' }, msg: 'Explain the project' }, cy: { files: { 'src/price.js': 'export function lineTotal(cents, qty) {\n  if (qty < 1) throw new Error(\'at least one\');\n  return cents * qty;\n}' }, msg: 'Refuse zero pieces' } }, tips: ['git worktree add ../ana -b ana', 'cd ../ana', 'agent ana "count the stock"', 'npm test', 'git worktree list'] }],
    ['Code', 'A small bench with tests that really run.', { kind: 'code', files: { 'price.js': PRICE.replace('export ', ''), 'price.test.js': TEST } }],
    ['Tool chooser', 'Weigh what matters to you. Change the scores when you know better.', { kind: 'stack', from: 'tools', can: ['weight', 'score', 'pick'], weights: { term: 3, see: 3, hand: 3, safe: 3, price: 3, way: 3 } }]
  ];
  window.STUDIOROOM = function (page) {
    var box = el('div'), lead = el('p'), seg = el('div', { class: 'bn-seg wt-pick', role: 'group', 'aria-label': 'Tool' });
    function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); box.replaceChildren(); lead.textContent = FREE[i][1]; window.DESK.mount(box, Object.assign({}, FREE[i][2])); }
    FREE.forEach(function (f, i) { seg.appendChild(el('button', { type: 'button', text: f[0], onclick: function () { pick(i); } })); });
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Workshop' })); page.appendChild(el('p', { class: 'lead', text: 'The tools of the course, ready to try out. Nothing here is graded, and nothing is saved when you leave the page.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, lead, box])); pick(0);
  };
  window.STUDIOROOM.free = FREE;
})();
