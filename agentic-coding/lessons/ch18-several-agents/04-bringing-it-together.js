window.LESSONS.push({
  id: 'bringing-it-together',
  title: 'Bringing work together',
  summary: 'Merge order, conflicts, and one owner.',
  sections: [
    {
      heading: 'The last mile',
      html: `
<p>Three agents are finished, three branches are green. Each one on its own! Whether they're green <b>together</b>, nobody knows yet. So</p>
<ol><li><b>One after the other,</b> never all at once</li><li><b>The smallest and safest first.</b> The big one that touches a lot comes last, and adapts itself</li><li><b>After every merge: test.</b> If it's red, you know who it was</li><li><b>One person has the say.</b> You, not "the agents among themselves"</li></ol>
`
    },
    {
      heading: 'When there\'s a conflict',
      html: `
<p>Git stops when two have changed the same line. More dangerous is the <b>silent conflict</b>: Git merges everything without a murmur, and yet it's wrong. Ana has renamed a function, Bo has used it by its old name in a new place. No line overlaps. Only the test notices it.</p>
<p>An agent can solve conflicts well, if it knows what both sides wanted: "Read both commit messages and the issues. Keep both intentions. Show me every place where you had to choose." And then you look at exactly these places.</p>
`
    }
  ],
  exercises: [
    {
      id: 'bringing-it-together-1',
      title: 'Agent yard: three branches',
      instructions: `<p>Ana, Bo and Cleo are finished. Bring all three to <code>main</code>. Test after each one. One of them brings a conflict, and one a silent one.</p>`,
      kind: 'git',
      task: '<p>Branches: <code>phone-zero</code> (Bo, 1 file), <code>rename-price</code> (Ana, renames <code>price</code> to <code>unitPrice</code>), <code>discount</code> (Cleo, uses <code>price</code> in a new place). Merge one after the other with <code>git merge name</code>, and run <code>npm test</code> after each one. You can open, change and save files on the right. After solving a conflict: <code>git add .</code> and <code>git commit</code>.</p>',
files: { 'src/price.js': 'export function price(cents, qty) {\n  return cents * qty;\n}', 'src/phone.js': 'export const cleanPhone = (t) => String(Number(t.replace(/\\D/g, \'\')));', 'src/total.js': '// total of an order\nexport function total(rows) {\n  return rows.reduce((s, r) => s + price(r.cents, r.qty), 0);\n}', 'test/shop.test.js': 'test(\'two loaves\', () => {\n  expect(total([{ cents: 420, qty: 2 }])).toBe(840);\n});' },
git: { log: [['Market Day 2.8', null]], branches: { 'phone-zero': [['Keep the zero in phone numbers', { 'src/phone.js': 'export const cleanPhone = (t) => t.replace(/\\D/g, \'\');\n', 'test/phone.test.js': 'test(\'the zero stays\', () => {\n  expect(cleanPhone(\'0170 1\')).toBe(\'01701\');\n});\n' }]], 'rename-price': [['Rename price to unitPrice', { 'src/price.js': 'export function unitPrice(cents, qty) {\n  return cents * qty;\n}\n', 'src/total.js': '// total of an order\nexport function total(rows) {\n  return rows.reduce((s, r) => s + unitPrice(r.cents, r.qty), 0);\n}\n' }]], discount: [['Ten percent off from 10 pieces', { 'src/discount.js': '// ten percent off from 10 pieces\nexport function rowPrice(cents, qty) {\n  const full = price(cents, qty);\n  return qty >= 10 ? Math.round(full * 0.9) : full;\n}\n', 'src/total.js': '// total of an order\nexport function total(rows) {\n  return rows.reduce((s, r) => s + rowPrice(r.cents, r.qty), 0);\n}\n', 'test/discount.test.js': 'test(\'ten loaves are cheaper\', () => {\n  expect(total([{ cents: 400, qty: 10 }])).toBe(3600);\n});\n' }]] } },
tips: ['git merge phone-zero', 'npm test', 'git diff main rename-price', 'git merge rename-price', 'git merge discount', 'git status', 'git add .', 'git commit -m "Merge discount"'],
      goals: [
      { t: 'All three are on main', f: function (s, h) { return (h.on === 'main' && h.has('main', 'Keep the zero') && h.has('main', 'Rename price') && h.has('main', 'Ten percent')); } },
      { t: 'You tested after every merge', f: function (s, h) { return (h.w.tested.length >= 3); } },
      { t: 'Both intentions have survived: unitPrice everywhere, and the discount works', f: function (s, h) { return (/unitPrice/.test(h.file('src/price.js')) && !/[^.\w]price\(/.test(h.file('src/discount.js')) && h.file('src/discount.js') !== '' && /rowPrice/.test(h.file('src/total.js')) && h.clean && h.test()); } }
    ],
      done: 'The conflict was loud, the renaming silent. Without the test after the merge, you\'d have found the second one on Saturday.',
      hint: 'In <code>total.js</code>, the discount\'s line is the right one, because <code>rowPrice</code> contains the price. And in <code>discount.js</code>, Git noticed nothing: there, it still says <code>price(</code>.',
      solution: `git merge phone-zero
npm test
git merge rename-price
npm test
! git merge discount
=== src/total.js
// total of an order
export function total(rows) {
  return rows.reduce((s, r) => s + rowPrice(r.cents, r.qty), 0);
}
===
! npm test
=== src/discount.js
// ten percent off from 10 pieces
export function rowPrice(cents, qty) {
  const full = unitPrice(cents, qty);
  return qty >= 10 ? Math.round(full * 0.9) : full;
}
===
npm test
git add .
git commit -m "Merge discount, with the new name unitPrice"`
    }
  ],
  quiz: [
    { q: 'Three branches are green, each on its own. Are they green together?', options: ['Yes, because each one of them has been tested by itself', 'That\'s only known after merging and testing', 'Only on Saturdays'], answer: 1, explain: 'The dangerous conflicts are the silent ones.' },
    { q: 'In which order do you merge?', options: ['The largest first, because it took the most work to build', 'All at the same time', 'The small and safe ones first, the large one last'], answer: 2, explain: 'It then adapts itself to the rest.' },
    { q: 'What\'s a silent conflict?', options: ['Git merges without a complaint, but the parts no longer fit together', 'A conflict at night', 'A conflict that Git has solved by itself, by taking the newer of the two versions'], answer: 0, explain: 'That\'s what the test after each merge is for.' }
  ],
  project:
  {
    id: 'bringing-it-together-p',
    title: 'Your order',
    instructions: `<p>Plan how work comes together in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who has the say?', placeholder: '...', rows: 4 }, { label: '2. In which order do you merge?', placeholder: '...', rows: 4 }, { label: '3. What gets tested after each one?', placeholder: '...', rows: 4 }, { label: '4. Your sentence to the agent when there\'s a conflict', placeholder: '...', rows: 4 }, { label: '5. An example of a silent conflict in your project', placeholder: '...', rows: 4 }],
    checklist: ['No branch gets merged without a test of the common state'],
    model: `<p><b>Say:</b> me.</p>
<p><b>Order:</b> small repairs, then features, renaming only when nothing else is open.</p>
<p><b>Tested:</b> npm run check.</p>
<p><b>Sentence:</b> "Read both commit messages. Keep both intentions. List every place where you had to choose."</p>
<p><b>Silent:</b> one adds a concert with "time", the other renames "time" to "start".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
