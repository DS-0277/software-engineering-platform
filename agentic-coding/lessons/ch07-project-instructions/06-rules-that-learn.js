window.LESSONS.push({
  id: 'rules-that-learn',
  title: 'Rules that learn',
  summary: 'Turning a repeated mistake into one line.',
  sections: [
    {
      heading: 'The second time counts',
      html: `
<p>If the agent makes a mistake <b>once</b>, you correct it. If it makes the same one <b>twice</b>, there's something missing in the project. Then ask: what would have prevented it? Often, that's a line in the instructions. Even better is a check, if there can be one.</p>
<div class="tbl"><table><tr><th>The mistake is</th><th>Best place</th></tr><tr><td>something a machine can see</td><td>a test, a type, a linter rule</td></tr><tr><td>something that must never happen</td><td>a permission or a hook (Chapters 12 and 16)</td></tr><tr><td>knowledge that's missing</td><td>a line in the instructions</td></tr><tr><td>only wrong this time</td><td>nowhere. Correct it and go on</td></tr></table></div>
`
    },
    {
      heading: 'How to write such a line',
      html: `
<ol><li>What does it do wrong? (One sentence.)</li><li>What should it do instead? (With a place.)</li><li>Why? (Half a sentence.)</li></ol>
<p>And then <b>try it out</b>: the same task, a new session, with the new line. If it doesn't help, take the line out again. A line that doesn't work isn't harmless. It weakens the others.</p>
`
    }
  ],
  exercises: [
    {
      id: 'rules-that-learn-1',
      title: 'The same mistake twice',
      instructions: `<p>Your agent has turned Bea's phone number into a number for the second time. Repair it, add <b>one line</b> to the instructions, and test it in a new session with Ines's phone.</p>`,
      kind: 'agent',
      task: '<ol><li>Have the phone number repaired: text, not number</li><li>Have a line added to <code>AGENTS.md</code> that prevents it from now on</li><li>Then send: "New task: add a phone field for couriers in src/couriers.js". <b>Don\'t mention</b> text or number. The line should do the work.</li></ol>',
files: { 'AGENTS.md': '# Market Day\n\n- All checks: npm run check\n- Prices are whole cents', 'src/stalls.js': 'export function saveStall(form) {\n  return { name: form.name, phone: Number(form.phone) };\n}', 'test/stalls.test.js': 'test(\'the zero in front stays\', () => {\n  expect(saveStall({ name: \'Honey & Jam\', phone: \'01705550133\' }).phone).toBe(\'01705550133\');\n});' },
facts: [{ id: 'fix', t: 'Repair', say: 'Phone numbers must be stored as text in src/stalls.js, the zero in front gets lost.', need: [['phone'], ['text', 'string', 'zero']] }, { id: 'line', t: 'The line', say: 'Add a line to AGENTS.md: phone numbers are always text, because a number loses the zero in front.', need: [['agents.md', 'instructions', 'rule']] }, { id: 'new', t: 'The new task', say: 'New task: add a phone field for couriers in src/couriers.js.', need: [['courier']] }],
extra: ['Never make mistakes again.', 'Remember that!'],
hidden: 'test(\'the couriers keep their zero, too\', () => { expect(saveCourier({ name: \'Ivo\', phone: \'0160111\' }).phone).toBe(\'0160111\'); });',
hiddenName: 'Test with a courier',
run: function (b) {
  var a = b.file('AGENTS.md'), rule = /phone/i.test(a), L = [];
  if (b.now('new')) return [['read', 'AGENTS.md'], ['edit', 'src/couriers.js', 'export function saveCourier(form) {\n  return { name: form.name, phone: ' + (rule ? 'String(form.phone)' : 'Number(form.phone)') + ' };\n}'], ['test'], ['say', rule ? 'The field is there. I store phone numbers as text, as it says in <code>AGENTS.md</code>.' : 'The field is there. A phone number is a number, so I convert it.']];
  if (b.now('fix')) L.push(['read', 'src/stalls.js'], ['edit', 'src/stalls.js', 'export function saveStall(form) {\n  return { name: form.name, phone: String(form.phone) };\n}'], ['test']);
  if (b.now('line')) L.push(['edit', 'AGENTS.md', a.trim() + '\n- Phone numbers are always text: a number loses the zero in front']);
  L.push(['say', L.length ? b.now('line') ? 'Done, and one line in <code>AGENTS.md</code>. Try it with a new task.' : 'Repaired. The next session won\'t know anything about it, though.' : 'I\'ll try! (That didn\'t change anything. The next session doesn\'t know this sentence.)']); return L;
},
      goals: [
      { t: 'Bea\'s phone number is right again', f: function (s, h) { return (h.T.length > 0 && !/Number\(/.test(h.file('src/stalls.js'))); } },
      { t: 'There\'s one line more in <code>AGENTS.md</code>, not five', f: function (s, h) { return (/phone/i.test(h.file('AGENTS.md')) && h.file('AGENTS.md').trim().split('\n').length === 5); } },
      { t: 'The couriers keep their zero, without your mentioning it', f: function (s, h) { return (h.hid); } }
    ],
      done: 'The third time won\'t happen.',
      hint: '"Remember that!" only lasts until the end of the conversation. The line in the file stays.',
      solution: `> Phone numbers must be stored as text in src/stalls.js, the zero in front gets lost.
> Add a line to AGENTS.md: phone numbers are always text, because a number loses the zero in front.
> New task: add a phone field for couriers in src/couriers.js.`
    }
  ],
  quiz: [
    { q: 'When does a mistake deserve a line in the instructions?', options: ['After the first time, so that it can\'t happen a second time', 'When it happens again, and no check could catch it', 'Never'], answer: 1, explain: 'Otherwise the file fills up with one-off cases.' },
    { q: 'Why test the new line in a new session?', options: ['In the old one, the agent knows it from the conversation anyway', 'The old one is full, and a full session can\'t read any files any more', 'It\'s faster'], answer: 0, explain: 'You want to know whether the line works, not your explanation.' },
    { q: 'What\'s better than a line, if it\'s possible?', options: ['Two lines', 'A line in red, with three exclamation marks', 'A check that notices the mistake'], answer: 2, explain: 'A line gets read. A check gets run.' }
  ],
  project:
  {
    id: 'rules-that-learn-p',
    title: 'From mistake to line',
    instructions: `<p>Think of a mistake that has happened to you with an agent (or a person) more than once.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The mistake in one sentence', placeholder: '...', rows: 4 }, { label: '2. Can a machine notice it? How?', placeholder: '...', rows: 4 }, { label: '3. If not: the line, with a "because"', placeholder: '...', rows: 4 }, { label: '4. How do I test the line?', placeholder: '...', rows: 4 }, { label: '5. When can the line go again?', placeholder: '...', rows: 4 }],
    checklist: ['I checked the lower rungs of the ladder first', 'I\'ve tried the line in a new session'],
    model: `<p><b>Mistake:</b> texts on the page are in English, although the choir is German.</p>
<p><b>Machine:</b> hardly.</p>
<p><b>Line:</b> "All texts that visitors see are in German, because half the choir reads no English."</p>
<p><b>Test:</b> new session: "Add a button to print." It was called "Drucken".</p>
<p><b>Gone when:</b> there are two languages, with a file for the texts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
