window.LESSONS.push({
  id: 'three-agents',
  title: 'Three agents, one afternoon',
  summary: 'Divide, supervise, merge.',
  sections: [
    {
      heading: 'Three wishes until five o\'clock',
      html: `
<p>It's Thursday, 13:00. Mara needs three things until the evening: a page with the <b>opening hours</b>, a <b>map</b> of the stalls, and the orders as a <b>table</b> for Abel's daughter, who does the books. One after the other would take until 18:00. You've got Ana, Bo and Cleo.</p>
<p>Think back to Chapter 18: what can run side by side? Who changes the same file? And how many can <b>you</b> look after?</p>
`
    }
  ],
  exercises: [
    {
      id: 'three-agents-1',
      title: 'Agent yard: the afternoon',
      instructions: `<p>Three folders, three agents, one <code>main</code>. Two of them get in each other's way at a certain place. Find out where, and solve it so that both intentions survive.</p>`,
      kind: 'git',
      task: '<p>Create three worktrees (<code>../md-hours</code>, <code>../md-map</code>, <code>../md-table</code>) with the branches <code>hours</code>, <code>map</code> and <code>table</code>. Send <code>agent ana "opening hours"</code>, <code>agent bo "map"</code>, <code>agent cleo "table"</code>, test in each folder, then merge everything into <code>main</code> and test again.</p>',
files: { 'src/menu.js': 'export const menu = [\n  \'Stalls\',\n];', 'src/orders.js': 'export const sample = [{ stall: \'bread\', item: \'rye\', qty: 2 }];', 'test/menu.test.js': 'test(\'stalls come first\', () => {\n  expect(menu[0]).toBe(\'Stalls\');\n});' },
git: { log: [['Market Day 3.5', null]] },
agents: { ana: { on: /hours|opening/i, help: 'I can do "opening hours".', files: { 'src/menu.js': 'export const menu = [\n  \'Stalls\',\n  \'Opening hours\',\n];', 'src/pages/hours.js': 'export const hours = \'Saturday, 8 to 12\';', 'test/hours.test.js': 'test(\'the hours are in the menu\', () => {\n  expect(menu).toContain(\'Opening hours\');\n  expect(hours).toContain(\'8 to 12\');\n});' }, msg: 'Page with opening hours' }, bo: { on: /map/i, help: 'I can do "map".', files: { 'src/menu.js': 'export const menu = [\n  \'Stalls\',\n  \'Map\',\n];', 'src/pages/map.js': 'export const places = { bread: 1, cheese: 2, honey: 3 };', 'test/map.test.js': 'test(\'the map is in the menu\', () => {\n  expect(menu).toContain(\'Map\');\n  expect(places.bread).toBe(1);\n});' }, msg: 'Map of the stalls' }, cleo: { on: /table|export|csv/i, help: 'I can do "table".', files: { 'src/table.js': 'export const toTable = (list) => [\'stall;item;qty\'].concat(list.map((o) => [o.stall, o.item, o.qty].join(\';\'))).join(\'\\n\');', 'test/table.test.js': 'test(\'one line per order\', () => {\n  expect(toTable(sample)).toBe(\'stall;item;qty\\nbread;rye;2\');\n});' }, msg: 'Orders as a table' } },
tips: ['git worktree add ../md-hours -b hours', 'cd ../md-hours', 'agent ana "opening hours"', 'npm test', 'cd ../market-day', 'git merge hours', 'git status', 'git add .', 'git commit -m "Merge map, both entries in the menu"', 'git worktree remove ../md-hours'],
      goals: [
      { t: 'Each agent worked in a folder of its own', f: function (s, h) { return (['ana', 'bo', 'cleo'].every(function (a) { return h.sent.some(function (s) { return s.who === a && s.branch !== 'main'; }); })); } },
      { t: 'Everything\'s on main, the menu has all three entries', f: function (s, h) { return (h.on === 'main' && h.has('main', 'opening hours') && h.has('main', 'Map of') && h.has('main', 'as a table') && /Stalls[\s\S]*Opening hours/.test(h.at('main', 'src/menu.js')) && /Map/.test(h.at('main', 'src/menu.js')) && !/<<<<|====/.test(h.at('main', 'src/menu.js'))); } },
      { t: 'After the last merge, the tests are green', f: function (s, h) { return (h.passed('market-day') && h.clean && h.test() && h.has('main', 'Map of')); } },
      { t: 'Tidied up: only your own folder is left', f: function (s, h) { return (h.trees.length === 1 && h.sent.length >= 3); } }
    ],
      done: '15:40. And if you\'d given only one of them the menu to do, there would have been no conflict at all.',
      hint: '<code>menu.js</code> is changed by Ana and by Bo. In the conflict, both lines are right: write the file with all three entries, then <code>git add .</code> and <code>git commit</code>.',
      solution: `git worktree add ../md-hours -b hours
git worktree add ../md-map -b map
git worktree add ../md-table -b table
cd ../md-hours
agent ana "opening hours"
npm test
cd ../md-map
agent bo "map"
npm test
cd ../md-table
agent cleo "table"
npm test
cd ../market-day
git merge hours
npm test
git merge table
npm test
! git merge map
=== src/menu.js
export const menu = [
  'Stalls',
  'Opening hours',
  'Map',
];
===
git add .
git commit -m "Merge map, both entries in the menu"
npm test
git worktree remove ../md-hours
git worktree remove ../md-map
git worktree remove ../md-table`
    },
    {
      id: 'three-agents-2',
      title: 'Your own afternoon with three agents',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write down the three tasks, and which files each one will touch', 'Decide beforehand what\'s shared (names, menu, format)', 'A folder and a branch for each one, and send them off with complete briefs', 'Review the first one that\'s finished, while the others are working', 'Merge one after the other, testing each time', 'Tidy up the folders, and note down what got stuck']
    }
  ],
  quiz: [
    { q: 'Ana and Bo both add an entry to the menu. How do you avoid the conflict beforehand?', options: ['One of them, or you, does the menu, the other doesn\'t touch it', 'Both work on it at the same time and as fast as they can manage', 'You don\'t use Git'], answer: 0, explain: 'Decide on what\'s shared before you send them off.' },
    { q: 'What sets the limit for the number of agents?', options: ['How many cores and how much memory it has', 'How much you can really read and decide', 'The licence'], answer: 1, explain: 'They wait for you, not the other way round.' },
    { q: 'When do you test?', options: ['At the very end', 'Only in the folders of the agents', 'In each folder, and again after every merge'], answer: 2, explain: 'Green by themselves doesn\'t mean green together.' }
  ],
  project:
  {
    id: 'three-agents-p',
    title: 'The log of the afternoon',
    instructions: `<p>Do it for real, with two or three small tasks in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tasks, and the files each one touches', placeholder: '...', rows: 4 }, { label: '2. What did you agree on beforehand?', placeholder: '...', rows: 4 }, { label: '3. Times: when was each one finished, when was it merged?', placeholder: '...', rows: 4 }, { label: '4. Where did you have to wait? Where did they have to wait for you?', placeholder: '...', rows: 4 }, { label: '5. Would two have been better, or four?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing was merged unread', 'I\'ve honestly compared the time with "one after the other"'],
    model: `<p><b>Tasks:</b> archive page, colours for the evening, script for photos.</p>
<p><b>Agreed on:</b> nobody touches the menu, I'll do that at the end.</p>
<p><b>Times:</b> 14:05 script, 14:20 colours, 14:50 archive. Merged: 14:30, 15:00, 15:35.</p>
<p><b>Waiting:</b> they for me, all the time. Reading took longer than building.</p>
<p><b>Better:</b> two. With the third, I only skimmed the diff.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
