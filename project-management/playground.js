/*
 * playground.js: the "Project room" page: every tool of the course for the learner's own project, without goals.
 */
(function () {
  'use strict';
  var FREE = [
    ['Planner', 'A small plan to change, or to replace with your own. Tasks wait for each other through the column "Waits for": A, or A SS+2.', { kind: 'plan', can: ['days', 'links', 'who', 'add', 'level', 'cost', 'done', 'baseline', 'min'], show: ['gantt', 'net', 'load'], plan: 'start 2027-03-01\nperson Mina 100 | 240\nperson Tom 100 | 220\nA | Agree on the goal | 2 | | Mina\nB | List the work | 3 | A | Mina\nC | Order the material | 5 | B | Tom | 400\nD | Do the work | 8 | C | Tom\nE | Show it to the users | 1 | D | Mina, Tom\nF | Finished | 0 | E' }],
    ['Board', 'An empty flow with three columns. Click a card to open it.', { kind: 'board', can: ['move', 'order', 'points', 'limit', 'add', 'edit', 'remove', 'columns', 'search'], columns: 'To do | Doing:3 | Done', cards: 'P-1 | Write down the goal | task | 1 | Done | Mina\nP-2 | Ask three users what they need | story | 3 | Doing | Mina\nP-3 | Try the smallest version | story | 5 | To do', fields: [['label', ''], ['due', ''], ['value', '']] }],
    ['Backlog', 'Order the work, give it points and pull it into a sprint.', { kind: 'board', view: 'backlog', can: ['order', 'points', 'add', 'edit', 'remove', 'plan', 'search'], sprint: { name: 'Sprint 1', capacity: 20 }, extra: ['value'], cards: 'P-1 | See the menu | story | 3 | Backlog\nP-2 | Order a coffee | story | 8 | Backlog\nP-3 | Pay by card | story | 5 | Backlog\nP-4 | Cancel an order | story | 3 | Backlog', fields: [['value', ''], ['label', '']] }],
    ['Spreadsheet', 'An empty budget with sums that already work.', { kind: 'sheet', h: 420, tools: ['sort', 'filter', 'table', 'format', 'rows', 'colour', 'names', 'whatif', 'chart', 'sheets', 'save'], sheet: '# Budget\nWork | Hours | Rate | Other costs | Total\nPlanning | 20 | 60 | 0 | =B2*C2+D2\nBuilding | 80 | 55 | 1200 | =B3*C3+D3\nTesting | 16 | 55 | 0 | =B4*C4+D4\nReserve 10% | . | . | . | =SUM(E2:E4)*10%\nTotal | . | . | . | =SUM(E2:E5)\n!format C2:E6 $#,##0\n!width A 140' }]
  ];
  window.PROJECTROOM = function (page) {
    var box = el('div'), lead = el('p'), seg = el('div', { class: 'bn-seg wt-pick', role: 'group', 'aria-label': 'Tool' });
    function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); box.replaceChildren(); lead.textContent = FREE[i][1]; window.DESK.mount(box, Object.assign({}, FREE[i][2])); }
    FREE.forEach(function (f, i) { seg.appendChild(el('button', { type: 'button', text: f[0], onclick: function () { pick(i); } })); });
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Project room' })); page.appendChild(el('p', { class: 'lead', text: 'The tools of the course, ready for a project of your own. Nothing here is graded, and nothing is saved when you leave the page.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, lead, box])); pick(0);
  };
  window.PROJECTROOM.free = FREE;
})();
