window.LESSONS.push({
  id: 'rescue-a-mess',
  title: 'Rescue an agent\'s mess',
  summary: 'Find, split and repair a bad change.',
  sections: [
    {
      heading: 'Friday, 14:10',
      html: `
<p>Bo's on holiday, and the branch <code>night</code> is still there. An agent worked on it alone for six hours, with a brief of five words: "Fix the open small things". Four commits, 900 lines, all green. Two things in it are urgently needed, because the shop closes in four hours. The rest is dangerous.</p>
<p>You can't ask Bo. You've got: the diff, Git, and what you've learned.</p>
`
    },
    {
      heading: 'The plan for a rescue',
      html: `
<ol><li><b>Breathe.</b> Nothing is broken yet, it isn't merged</li><li><b>Set a safe point.</b> <code>main</code> stays untouched, you work on a new branch</li><li><b>Sort by commits:</b> good, bad, unnecessary. Trust the diff, not the messages</li><li><b>Take what's good.</b> <code>git cherry-pick</code>, one after the other, testing each time</li><li><b>Leave the rest,</b> and write down why</li><li><b>Find the cause:</b> which sentence in the brief made this possible?</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'rescue-a-mess-1',
      title: 'Read the night',
      instructions: `<p>Four commits in one diff. Find the four places which mustn't get onto <code>main</code>.</p>`,
      kind: 'diff',
      files: {
      'src/phone.js': `@@ Keep the zero in phone numbers @@
-export const cleanPhone = (t) => String(Number(t.replace(/\\D/g, '')));
+export const cleanPhone = (t) => t.replace(/\\D/g, ''); ##? Exactly what was needed.`,
      'src/closing.js': `@@ Tidy up @@
-export const stillOpen = (hour) => hour <= 114;
+export const stillOpen = (hour) => hour < 114; ##! 18:00 is gone :: "Including 18:00" is Mara's rule. "Tidying up" has changed it.`,
      'test/closing.test.js': `@@ Tidy up @@
 test('18:00 is still fine', () => {
-  expect(stillOpen(114)).toBe(true);
+  expect(stillOpen(114)).toBe(false); ##! The test was made to fit the fault :: That's why it's all green. The name still says the opposite.
 });`,
      'src/list.js': `@@ Show the day in the list @@
-export const line = (o) => \`\${o.qty} x \${o.item}\`;
+export const line = (o) => \`\${o.day}: \${o.qty} x \${o.item}\`; ##? Small and right.`,
      'package.json': `@@ Add date helper @@
+  "date-tidy-pro": "0.0.3", ##! A package that nobody ordered :: Version 0.0.3, and it isn't used anywhere in the diff. Look at who publishes it, then leave it out.
+  "postinstall": "node scripts/setup.js" ##! It'd run on every computer :: A script that starts by itself with every install. Nobody asked for it.`
    },
      brief: '<p>The brief of that night: "Fix the open small things." Needed: the zero in phone numbers, and the day in the list for the stalls.</p>',
most: 4,
      hint: 'Two things were needed. Everything else has to justify itself.'
    },
    {
      id: 'rescue-a-mess-2',
      title: 'Now rescue what\'s good',
      instructions: `<p>Create the branch <code>rescue</code> from <code>main</code>. Fetch only the two good commits from <code>night</code>, test, and bring them to <code>main</code>.</p>`,
      kind: 'git',
      task: '<p>Look at <code>git log --oneline night</code>. With <code>git cherry-pick</code> and the first characters of a commit, you fetch a single one onto your branch. In the end, <code>main</code> should have the two good ones, and the tests should be green.</p>',
files: { 'src/phone.js': 'export const cleanPhone = (t) => String(Number(t.replace(/\\D/g, \'\')));', 'src/closing.js': 'export const stillOpen = (hour) => hour <= 114;', 'src/list.js': 'export const line = (o) => `${o.qty} x ${o.item}`;', 'package.json': '{ "name": "market-day" }', 'test/closing.test.js': 'test(\'18:00 is still fine\', () => {\n  expect(stillOpen(114)).toBe(true);\n});' },
git: { log: [['Market Day 3.4', null]], branches: { night: [['Keep the zero in phone numbers', { 'src/phone.js': 'export const cleanPhone = (t) => t.replace(/\\D/g, \'\');\n', 'test/phone.test.js': 'test(\'the zero stays\', () => {\n  expect(cleanPhone(\'0170 1\')).toBe(\'01701\');\n});\n' }], ['Tidy up', { 'src/closing.js': 'export const stillOpen = (hour) => hour < 114;\n', 'test/closing.test.js': 'test(\'18:00 is still fine\', () => {\n  expect(stillOpen(114)).toBe(false);\n});\n' }], ['Show the day in the list', { 'src/list.js': 'export const line = (o) => `${o.day}: ${o.qty} x ${o.item}`;\n', 'test/list.test.js': 'test(\'the day is in front\', () => {\n  expect(line({ day: \'Sat\', qty: 2, item: \'rye\' })).toBe(\'Sat: 2 x rye\');\n});\n' }], ['Add date helper', { 'package.json': '{ "name": "market-day", "dependencies": { "date-tidy-pro": "0.0.3" } }\n' }]] } },
tips: ['git log --oneline night', 'git switch -c rescue', 'git cherry-pick night~3', 'npm test', 'git diff main rescue', 'git switch main', 'git merge rescue'],
      goals: [
      { t: 'Both good commits are on main', f: function (s, h) { return (h.has('main', 'Keep the zero') && h.has('main', 'Show the day')); } },
      { t: 'Nothing of the rest got through', f: function (s, h) { return (!h.has('main', 'Tidy up') && !h.has('main', 'date helper') && /<= 114/.test(h.at('main', 'src/closing.js')) && h.has('main', 'Keep the zero')); } },
      { t: 'You tested before main was changed', f: function (s, h) { return (h.ran(/cherry-pick/) && h.w.tested.length > 0 && h.on === 'main' && h.clean && h.test()); } }
    ],
      done: '14:35. Two repairs are safe, and the market\'s rule still holds.',
      hint: '<code>night</code> is the last commit, <code>night~1</code> the one before it. The good ones are <code>night~3</code> and <code>night~1</code>.',
      solution: `git log --oneline night
git switch -c rescue
git cherry-pick night~3
npm test
git cherry-pick night~1
npm test
git switch main
git merge rescue`
    }
  ],
  quiz: [
    { q: 'All four commits are green. Why isn\'t that enough?', options: ['Green doesn\'t mean anything', 'One of them has made the test fit the fault', 'Because it was at night'], answer: 1, explain: 'Read what\'s changed in the tests first.' },
    { q: 'How do you take single commits from a branch?', options: ['With git cherry-pick, one at a time, testing each time', 'By merging everything and deleting afterwards', 'Copy and paste'], answer: 0, explain: 'The rest stays where it is.' },
    { q: 'What belongs in the report?', options: ['Who was to blame, and what that person will have to do about it now', 'Nothing, it went well', 'What made it possible, and which lock prevents it from now on'], answer: 2, explain: 'The frame gets repaired, not a person.' }
  ],
  project:
  {
    id: 'rescue-a-mess-p',
    title: 'The report about the night',
    instructions: `<p>Write it for the team. Without blame, with consequences.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What happened, in three sentences?', placeholder: '...', rows: 4 }, { label: '2. Why was everything green?', placeholder: '...', rows: 4 }, { label: '3. Which part of the frame would have prevented it? (Brief, permission, hook, limits for long runs)', placeholder: '...', rows: 4 }, { label: '4. What gets changed today?', placeholder: '...', rows: 4 }, { label: '5. The brief for that night as it should have been', placeholder: '...', rows: 4 }],
    checklist: ['Nobody\'s name is given as the cause', 'There\'s at least one lock among the measures, not only an appeal'],
    model: `<p><b>Happened:</b> six hours alone with five words as a brief. Two good repairs, one rule changed, one unknown package. Not merged, no damage.</p>
<p><b>Green:</b> the test was changed along with the code.</p>
<p><b>Prevented:</b> no writing in <code>test/</code> during runs overnight, installing asks, and one branch per point.</p>
<p><b>Today:</b> both in the settings. And in AGENTS.md: "Never change an existing test without asking."</p>
<p><b>Brief:</b> "Two things, one commit each: (1) ... (2) ... Nothing else. Existing tests stay as they are. If anything's unclear: note it down and stop."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
