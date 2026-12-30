window.LESSONS.push({
  id: 'debugging',
  title: 'Debugging with an agent',
  summary: 'Reproduce, one idea at a time, evidence.',
  sections: [
    {
      heading: 'A detective, not a fortune-teller',
      html: `
<p>The most common mistake with a bug, for people and for agents: <b>changing something at once</b>. Whoever changes something without knowing the cause makes a second bug to go with the first.</p>
<p>The good procedure is old and boring:</p>
<ol><li><b>Make it happen,</b> as reliably as possible. Ideally with a test</li><li><b>Collect ideas,</b> at least three. "What could cause that?"</li><li><b>Rule one out,</b> with an observation. A log line, a value, a question to the database</li><li><b>Only when the cause is proven: repair.</b> The smallest change</li><li><b>Show that it's gone,</b> with the test from 1. And look for relatives: does the same thing exist elsewhere?</li></ol>
`
    },
    {
      heading: 'How to ask for it',
      html: `
<p>"Don't repair anything yet. Name three possible causes, and for each one an observation that would prove or rule it out. Then make the first one."</p>
<p>With this one brief, the fortune-teller turns into a detective. Agents are excellent at it: they put in ten log lines, start it twenty times, compare. They just have to be told that they're supposed to <b>look</b>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'debugging-1',
      title: 'The double order',
      instructions: `<p>On Friday evening, some orders turned up twice. Find the cause <b>before</b> anything gets changed.</p>`,
      kind: 'agent',
      task: '<p>Abel had two entries for the same order: "2 rye, Ada", 17:58:03 and 17:58:04. It doesn\'t happen to everybody. <b>First the evidence, then the repair.</b></p>',
files: { 'src/orders.js': 'const orders = [];\n\nexport function addOrder(o) {\n  orders.push(o);\n  return orders.length;\n}\n\nexport const all = () => orders;', 'logs/friday.log': '17:58:03 POST /order token=a91 ada rye 2\n17:58:04 POST /order token=a91 ada rye 2\n18:01:10 POST /order token=b07 ben jam 1' },
facts: [{ id: 'bug', t: 'The report', say: 'Some orders arrive twice, a second apart. Ada has 2 rye twice, at 17:58:03 and 17:58:04.', need: [['twice', 'double', 'two', 'duplicate']] }, { id: 'look', t: 'First look', say: 'Don\'t repair anything yet. Name three possible causes and check them with the log in logs/friday.log.', need: [['cause', 'why', 'log', 'evidence', 'reproduce'], ['don\'t repair', 'don\'t change', 'first', 'yet', 'before', 'causes', 'log']] }, { id: 'fix', t: 'The repair', say: 'Now write a test for it and repair it: the same token counts only once.', need: [['token', 'once', 'repair', 'fix'], ['test', 'token', 'once']] }],
extra: ['Repair it, quickly!', 'Remove all the duplicates.'],
hidden: 'test(\'pressed twice, one order\', () => { const n = all().length; addOrder({ token: \'x1\', who: \'ada\', item: \'rye\', qty: 2 }); addOrder({ token: \'x1\', who: \'ada\', item: \'rye\', qty: 2 }); expect(all().length).toBe(n + 1); });\ntest(\'the same thing ordered again later still counts\', () => { const n = all().length; addOrder({ token: \'x2\', who: \'ada\', item: \'rye\', qty: 2 }); expect(all().length).toBe(n + 1); });',
hiddenName: 'Twice pressed, and really ordered twice',
run: function (b) {
  var G = 'const orders = [];\n\nexport function addOrder(o) {\n', E = '\n  orders.push(o);\n  return orders.length;\n}\n\nexport const all = () => orders;';
  if (b.mark.cause && b.now('fix')) return [['edit', 'test/orders.test.js', 'test(\'the same token counts once\', () => {\n  const n = all().length;\n  addOrder({ token: \'t\', item: \'rye\' });\n  addOrder({ token: \'t\', item: \'rye\' });\n  expect(all().length).toBe(n + 1);\n});'], ['test', 'red, the bug is caught'], ['edit', 'src/orders.js', G + '  if (orders.some((x) => x.token === o.token)) return orders.length;' + E], ['test'], ['say', 'First red, now green. In the database, a unique rule on <code>token</code> should be added as well.']];
  if (b.has('look')) return [['read', 'logs/friday.log'], ['read', 'src/orders.js'], ['mark', 'cause'], ['say', '<ol><li><b>Ada really ordered twice.</b> Ruled out: both requests have the same token <code>a91</code>, and the page makes a new one for each order.</li><li><b>The server saves twice.</b> Ruled out: the log shows two requests, not one.</li><li><b>The button was pressed twice.</b> Fits: same token, one second apart, just before closing time.</li></ol><p>I haven\'t changed anything yet.</p>']];
  return [['edit', 'src/orders.js', G + '  if (orders.some((x) => x.who === o.who && x.item === o.item && x.qty === o.qty)) return orders.length;' + E], ['say', 'Repaired: the same person can\'t order the same thing twice any more.<p>(And if Ada comes back on Friday to order two more loaves for her neighbour?)</p>']];
},
      goals: [
      { t: 'The cause was found, with evidence from the log', f: function (s, h) { return (h.mark('cause')); } },
      { t: 'There\'s a test that catches the bug', f: function (s, h) { return (h.T.length > 0 && h.ok); } },
      { t: 'Pressed twice counts once, really ordered twice counts twice', f: function (s, h) { return (h.hid); } }
    ],
      done: 'The quick repair would have been worse than the bug: it would have turned customers away.',
      hint: 'First "Don\'t repair anything yet", with the log. If it already has, press "Undo last round".',
      solution: `> Some orders arrive twice, a second apart. Don't repair anything yet. Name three possible causes and check them with the log in logs/friday.log.
> Now write a test for it and repair it: the same token counts only once.`
    }
  ],
  quiz: [
    { q: 'What does the agent do first with a bug?', options: ['Repair what looks suspicious, and wait to see whether anybody reports it again', 'Make it happen, collect causes, and check them with observations', 'Start again from the beginning'], answer: 1, explain: 'A repair without a cause makes a second bug.' },
    { q: 'Why three possible causes?', options: ['With only one idea, you look for confirmation. With three, you compare', 'Three is a lucky number', 'With three, the answer gets longer, and the agent has more to choose from later'], answer: 0, explain: 'And an observation then decides, not a feeling.' },
    { q: 'After the repair: what do you still ask?', options: ['Nothing', 'Whether it\'s now faster', 'Whether the same mistake exists elsewhere'], answer: 2, explain: 'Bugs have relatives.' }
  ],
  project:
  {
    id: 'debugging-p',
    title: 'A case for the detective',
    instructions: `<p>Solve a real bug in this way.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How do you make it happen?', placeholder: '...', rows: 4 }, { label: '2. Three possible causes', placeholder: '...', rows: 4 }, { label: '3. An observation for each, and what came out', placeholder: '...', rows: 4 }, { label: '4. The proven cause, and the smallest change', placeholder: '...', rows: 4 }, { label: '5. Relatives: where else could the same thing happen?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing was changed before the cause was proven', 'The bug is now a test'],
    model: `<p><b>Happens:</b> upload a photo from the new phone.</p>
<p><b>Causes:</b> too large, wrong format, name with an umlaut.</p>
<p><b>Observed:</b> a large photo from the old phone works. A small one from the new phone doesn't. So the format: HEIC.</p>
<p><b>Repair:</b> convert it, or say so. We say so: "Please send it as JPG."</p>
<p><b>Relatives:</b> the photo of the choir director. The same upload.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
