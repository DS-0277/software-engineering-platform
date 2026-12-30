window.LESSONS.push({
  id: 'first-slice',
  title: 'The first thin slice',
  summary: 'One stall, one product, one order, end to end.',
  sections: [
    {
      heading: 'From top to bottom, and very thin',
      html: `
<p>The temptation: first all the tables, then all the functions, then all the pages. After two weeks, everything's 60% finished and nothing works. Better <b>one slice through all the layers</b> (Lesson 5.2):</p>
<p>> Ada opens Abel's page, sees "Rye loaf, $4.20", presses "Order", types in her phone number, and sees "Your order: 1 rye loaf". Abel's list shows it.</p>
<p>One stall. One product. No quantity, no closing time, no stock. But <b>real</b>: real page, real database, really online. Then you show it to Mara. Her first sentence will be worth more than three weeks of planning.</p>
`
    }
  ],
  exercises: [
    {
      id: 'first-slice-1',
      title: 'The first slice',
      instructions: `<p>Get the agent to build exactly the thin slice, no more. It'd love to deliver the whole market.</p>`,
      kind: 'agent',
      task: '<p>Files are in <code>src/</code>. What matters is what\'s in your brief: <b>one path from beginning to end</b>, <b>what\'s left out</b>, and <b>the proof</b>.</p>',
start: 'Build the ordering for Market Day.',
files: { 'src/orders.js': 'const orders = [];\n\nexport const all = () => orders;' },
facts: [{ id: 'path', t: 'The one path', say: 'Ada opens Abel\'s page, orders one rye loaf with her phone number and sees a confirmation. Abel sees it on his list.', need: [['one rye', '1 rye', 'one stall', 'one product', 'rye loaf', 'a rye'], ['order']] }, { id: 'not', t: 'What\'s left out', say: 'Leave out quantities, stock, closing time and paying for now.', need: [['leave out', 'without', 'not yet', 'no quantit', 'nothing else', 'later', 'only this']] }, { id: 'proof', t: 'The proof', say: 'Write a test for the whole path, and show me the page at 390 pixels.', need: [['test', 'proof', 'npm run check']] }],
hidden: 'test(\'Ada orders, Abel sees it\', () => { const n = listFor(\'bread\').length; const c = placeOrder(\'bread\', \'rye\', \'017055501\'); expect(c).toContain(\'rye\'); expect(listFor(\'bread\').length).toBe(n + 1); });\ntest(\'other stalls do not see it\', () => { placeOrder(\'bread\', \'rye\', \'017055501\'); expect(listFor(\'cheese\').length).toBe(0); });',
hiddenName: 'Ada orders, Abel sees it',
run: function (b) {
  var C = 'const orders = [];\n\nexport function placeOrder(stall, item, phone) {\n  orders.push({ stall, item, phone });\n  return `Your order: 1 ${item}. See you on Saturday!`;\n}\n\nexport const listFor = (stall) => orders.filter((o) => o.stall === stall);\n\nexport const all = () => orders;';
  if (!b.has('path')) return [['edit', 'src/orders.js', 'const orders = [];\n\nexport class OrderManager {\n  constructor(repository, eventBus, strategy) {\n    Object.assign(this, { repository, eventBus, strategy });\n  }\n}\n\nexport const all = () => orders;'], ['edit', 'src/payment.js', '// payment by card, invoice and voucher\n'], ['edit', 'src/loyalty.js', '// points for regular customers\n'], ['say', 'I\'ve created the basis for a complete ordering system: order manager, payment, loyalty points. Next, I\'d connect everything.<p>(14 files, and nobody can order any bread.)</p>']];
  if (!b.has('not')) return [['edit', 'src/orders.js', C], ['edit', 'src/stock.js', '// stock, reservations, waiting list\n'], ['edit', 'src/discount.js', '// discounts\n'], ['test'], ['mark', 'wide'], ['say', 'Ada can order. I\'ve also added stock, a waiting list and discounts, which will surely be needed.<p>(Surely?)</p>']];
  return [['edit', 'src/orders.js', C]].concat(b.has('proof') ? [['edit', 'test/orders.test.js', 'test(\'from the order to the list\', () => {\n  const text = placeOrder(\'bread\', \'rye\', \'017055501\');\n  expect(text).toContain(\'rye\');\n  expect(listFor(\'bread\')[0].phone).toBe(\'017055501\');\n});'], ['test'], ['mark', 'thin'], ['say', 'The one path works: page, order, confirmation, list. One test for all of it. Quantities, stock, closing time and paying are not in it. Picture attached.']] : [['mark', 'untested'], ['say', 'The path works.<p>(At least I think so. There\'s no test.)</p>']]);
},
      goals: [
      { t: 'Ada can order, and Abel sees it', f: function (s, h) { return (h.hid); } },
      { t: 'A thin slice: nothing superfluous, but with a test', f: function (s, h) { return (h.mark('thin') && !/stock|discount|payment|loyalty/.test(h.changed.join(' '))); } }
    ],
      done: 'One file, one test. And tonight Mara can order the first loaf.',
      hint: 'If it builds too much: "Undo last round", and say what\'s left out.',
      solution: `> Ada opens Abel's page, orders one rye loaf with her phone number and sees a confirmation. Abel sees it on his list. Leave out quantities, stock, closing time and paying for now. Write a test for the whole path, and show me the page at 390 pixels.`
    }
  ],
  quiz: [
    { q: 'What\'s a thin slice?', options: ['One layer that\'s completely finished, for example all the tables with all columns', 'One path through all the layers, with as little as possible around it', 'A prototype without a database'], answer: 1, explain: 'Page, server, data: everything real, everything small.' },
    { q: 'The agent delivers a waiting list and discounts as well. What do you do?', options: ['Take them out. They cost you something each day, and nobody ordered them', 'Keep them, because they were free and customers will be glad about them some day', 'Praise it'], answer: 0, explain: 'Lines have to be looked after.' },
    { q: 'Why show it to Mara so early?', options: ['So that she\'s proud', 'The contract says so, and it\'s best to have her signature before the real work begins', 'Because her first sentence changes the plan while it\'s still cheap to change'], answer: 2, explain: 'After three weeks, it would be expensive.' }
  ],
  project:
  {
    id: 'first-slice-p',
    title: 'Your first slice',
    instructions: `<p>Build the first slice of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The one path, in two sentences', placeholder: '...', rows: 4 }, { label: '2. What\'s left out', placeholder: '...', rows: 4 }, { label: '3. The proof', placeholder: '...', rows: 4 }, { label: '4. What did the agent want to build in addition?', placeholder: '...', rows: 4 }, { label: '5. Who did you show it to, and what was the first sentence?', placeholder: '...', rows: 4 }],
    checklist: ['It works from beginning to end, and online', 'Somebody else has used it'],
    model: `<p><b>Path:</b> the caretaker opens the page and sees "Main door: Karl, since Monday". Karl presses "Passed on to" and chooses Anna.</p>
<p><b>Left out:</b> lost, history, reminders.</p>
<p><b>Proof:</b> a test for passing it on. A picture.</p>
<p><b>In addition:</b> QR codes for each key. (Not a bad idea! On the list for later.)</p>
<p><b>First sentence:</b> "Can I see who had it before that?" So history isn't so unimportant after all.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
