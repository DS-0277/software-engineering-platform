/*
 * playground.js: the "Studio" page: the tools of the course for a design of your own, without goals.
 */
(function () {
  'use strict';
  var ADD = [['Heading', 'text "Heading" size=24 weight=700'], ['Text', 'text "Some words"'], ['Button', 'button "Do it"'], ['Field', 'field "Label"'], ['Checkbox', 'check "Choice"'], ['Picture', 'img kind=ferry h=120 alt="A ferry"'], ['Row', 'frame dir=row gap=8 align=center'], ['Card', 'frame gap=8 pad=16 fill=card radius=12 border=edge']];
  var FREE = [
    ['Design board', 'Build a screen of your own. Click a part to change it, or add new ones.', { kind: 'frame', design: 'var accent #17695f dark:#7cc7b8\nhome frame w=360 pad=16 gap=16 title="My screen"\n  title text "My first screen" size=24 weight=700\n  picture img kind=harbour h=130 radius=12 alt="The harbour"\n  words text "Change these words."\n  action button "Go" w=fill fill=$accent', add: ADD, order: true, remove: true, check: true, eyes: true, widths: [280, 900], modes: ['base', 'dark'], vars: ['accent'] }],
    ['Live bench', 'Real HTML and CSS, at any width.', { kind: 'live', widths: [280, 900], eyes: true, tree: true, files: { 'index.html': '<h1>Lantern Ferries</h1>\n<p>Three islands, eleven sailings a day.</p>\n<a class="go" href="#">See the timetable</a>', 'style.css': 'h1 { font-size: 28px; line-height: 1.2; }\n.go {\n  display: inline-block;\n  padding: 12px 20px;\n  border-radius: 10px;\n  background: #17695f;\n  color: #fff8ea;\n}\n.go:focus-visible { outline: 3px solid #2f6791; outline-offset: 3px; }' } }],
    ['Note wall', 'Put notes together, and name what you find.', { kind: 'wall', notes: 'n1 | Leila checks the weather before the timetable | butter\nn2 | The family looked for a price for children | mint\nn3 | Tickets are bought on the way to the harbour | butter\nn4 | Nobody noticed the note about bicycles | peach\nn5 | "I always ring, that is quicker" | sky\nn6 | The word "concession" was not understood | peach\nn7 | A photo of the paper timetable is on many phones | butter\nn8 | The total price appears on the last page | mint' }],
    ['User flow', 'Draw the way of a person through your product.', { kind: 'flow', flow: 'start start "Somebody has a wish"\nfirst screen "First screen"\nchoose ask "Is it what they need?"\ndone end "The wish is fulfilled"\nstart > first\nfirst > choose\nchoose > done "yes"\nchoose > first "no"' }]
  ];
  window.DESIGNROOM = function (page) {
    var el = window.DESK.el, box = el('div'), lead = el('p'), seg = el('div', { class: 'bn-seg wt-pick', role: 'group', 'aria-label': 'Tool' });
    function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); box.replaceChildren(); lead.textContent = FREE[i][1]; window.DESK.mount(box, Object.assign({}, FREE[i][2])); }
    FREE.forEach(function (f, i) { seg.appendChild(el('button', { type: 'button', text: f[0], onclick: function () { pick(i); } })); });
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Studio' })); page.appendChild(el('p', { class: 'lead', text: 'The tools of the course, ready for a design of your own. Nothing here is graded, and nothing is saved when you leave the page.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, lead, box])); pick(0);
  };
  window.DESIGNROOM.free = FREE;
})();
