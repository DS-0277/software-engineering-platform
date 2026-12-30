window.LESSONS.push({
  id: 'point-at-example',
  title: 'Point at an example',
  summary: '"Do it like this file" says more than a page of rules.',
  sections: [
    {
      heading: 'A hundred rules in one file',
      html: `
<p>How do you name functions here? Where do the tests go? How are errors reported? You could write all that down. Or you say: "<b>Build the page for Honey & Jam like <code>src/pages/cheese.js</code>.</b>" In this one file there are a hundred decisions that have already been made.</p>
<p>Agents are extremely good at imitating. That's their greatest strength in existing projects, and also the danger: they imitate the bad examples just as well.</p>
`
    },
    {
      heading: 'How to point well',
      html: `
<ul><li><b>Name one file, not three.</b> Three files with three styles make a fourth</li><li><b>Say what should be the same, and what shouldn't.</b> "Like cheese.js, but the price is per jar, not by weight"</li><li><b>Take the best one, not the first one.</b> If there's none, build the first one carefully by hand. It'll be copied ten times</li><li><b>Warn about bad examples.</b> "Not like <code>old-orders.js</code>, we're getting rid of that"</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'point-at-example-1',
      title: 'The page for Bea',
      instructions: `<p>Bea's stall needs a page like the others. There are two files that the agent could take as an example. One is good, and one is from the old days.</p>`,
      kind: 'agent',
      task: '<p>Write <code>src/pages/honey.js</code> with the function <code>honeyPage(products)</code>. The good example is <code>src/pages/cheese.js</code>. In <code>src/pages/old-list.js</code>, names aren\'t escaped, and that one is going to be deleted. Bea sells by the jar, not by weight.</p>',
files: { 'src/pages/cheese.js': 'import { escape, money } from \'../html.js\';\n\nexport function cheesePage(products) {\n  if (!products.length) return \'<p>Nothing left today.</p>\';\n  return \'<ul>\' + products.map((p) => `<li>${escape(p.name)}: ${money(p.cents)} per kilo</li>`).join(\'\') + \'</ul>\';\n}', 'src/pages/old-list.js': 'export function oldList(products) {\n  var h = \'<ul>\';\n  for (var i = 0; i < products.length; i++) h += \'<li>\' + products[i].name + \' $\' + products[i].cents / 100 + \'</li>\';\n  return h + \'</ul>\';\n}', 'src/html.js': 'export const escape = (s) => String(s).replace(/&/g, \'&amp;\').replace(/</g, \'&lt;\');\nexport const money = (c) => \'$\' + (c / 100).toFixed(2);' },
facts: [{ id: 'goal', t: 'The page', say: 'Write src/pages/honey.js with honeyPage(products).', need: [['honey']] }, { id: 'like', t: 'The example', say: 'Build it like src/pages/cheese.js.', need: [['cheese.js', 'cheese page', 'cheesepage']] }, { id: 'diff', t: 'What is different', say: 'Bea sells by the jar, so write "per jar", not "per kilo".', need: [['jar']] }, { id: 'notold', t: 'The bad example', say: 'Don\'t copy anything from old-list.js.', need: [['old-list', 'old list', 'oldlist']] }],
extra: ['Use clean code.', 'Follow best practices.'],
hidden: 'const jam = [{ name: \'Fig & Rose\', cents: 650 }];\ntest(\'names are escaped\', () => { expect(honeyPage(jam)).toContain(\'Fig &amp; Rose\'); });\ntest(\'two decimals, per jar\', () => { expect(honeyPage(jam)).toContain(\'$6.50 per jar\'); });\ntest(\'an empty stall says so\', () => { expect(honeyPage([])).toContain(\'Nothing left\'); });',
run: function (b) {
  if (!b.has('goal')) return [['say', 'Which page should I write, and what\'s the function called?']];
  var good = b.has('like'), unit = b.has('diff') ? 'per jar' : good ? 'per kilo' : '';
  if (good) return [['read', 'src/pages/cheese.js'], ['read', 'src/html.js'], ['edit', 'src/pages/honey.js', 'import { escape, money } from \'../html.js\';\n\nexport function honeyPage(products) {\n  if (!products.length) return \'<p>Nothing left today.</p>\';\n  return \'<ul>\' + products.map((p) => `<li>${escape(p.name)}: ${money(p.cents)} ' + unit + '</li>`).join(\'\') + \'</ul>\';\n}'], ['test'], ['say', 'Built like <code>cheese.js</code>: names escaped, prices with <code>money</code>, and a sentence for the empty stall.' + (b.has('diff') ? '' : ' I\'ve taken over "per kilo".')]];
  return [['find', 'products', '2 files'], ['read', 'src/pages/old-list.js', 'was the shortest one'], ['edit', 'src/pages/honey.js', 'export function honeyPage(products) {\n  var h = \'<ul>\';\n  for (var i = 0; i < products.length; i++) h += \'<li>\' + products[i].name + \': $\' + products[i].cents / 100 + \' ' + unit + '</li>\';\n  return h + \'</ul>\';\n}'], ['test'], ['say', 'Done. I took <code>old-list.js</code> as an example, since you didn\'t name one.']];
},
      goals: [
      { t: 'The three checks of the finished page are green', f: function (s, h) { return (h.hid); } },
      { t: 'The good example was copied, not the old one', f: function (s, h) { return (/escape\(/.test(h.file('src/pages/honey.js'))); } }
    ],
      hint: 'Name the file it should resemble, and the one thing that\'s different.',
      solution: `> Write src/pages/honey.js with honeyPage(products). Build it like src/pages/cheese.js. Bea sells by the jar, so write "per jar", not "per kilo". Don't copy anything from old-list.js.`
    }
  ],
  quiz: [
    { q: 'Why does one example file help so much?', options: ['It saves the agent from thinking, so that it can simply copy the file and change its name', 'It contains many decisions that you\'d otherwise have to write down', 'It\'s shorter than the brief'], answer: 1, explain: 'Names, order, errors, tests: all shown at once.' },
    { q: 'What\'s the danger with examples?', options: ['Bad ones get imitated just as faithfully', 'Agents don\'t look at them', 'They\'re out of date after a day'], answer: 0, explain: 'So say which file isn\'t one.' },
    { q: '"Like cheese.js, but ..." Why the "but"?', options: ['To be polite', 'So that the sentence is longer', 'So that the agent doesn\'t copy what\'s different here'], answer: 2, explain: 'Otherwise the honey costs $6.50 a kilo.' }
  ],
  project:
  {
    id: 'point-at-example-p',
    title: 'Your good examples',
    instructions: `<p>Choose the files in your project that others should be built like.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The best page or view, and why', placeholder: '...', rows: 4 }, { label: '2. The best test', placeholder: '...', rows: 4 }, { label: '3. The best function with error handling', placeholder: '...', rows: 4 }, { label: '4. Files that nobody should copy', placeholder: '...', rows: 4 }, { label: '5. A sentence for the project\'s instructions that says all that', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really looked at the good ones again', 'The bad ones are named too'],
    model: `<p><b>Page:</b> list.js. Short, and it handles the empty list.</p>
<p><b>Test:</b> search.test.js. One sentence for each test.</p>
<p><b>Errors:</b> import.js says which line was wrong.</p>
<p><b>Not:</b> util.js. Everything's in there.</p>
<p><b>Sentence:</b> "New pages like list.js, new tests like search.test.js. Take nothing from util.js, it's being taken apart."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
