window.LESSONS.push({
  id: 'map-of-code',
  title: 'A map of unknown code',
  summary: 'Entry points, data flow, tests, and what nobody knows.',
  sections: [
    {
      heading: 'The first day in someone else\'s house',
      html: `
<p>You're to change something in a project that you don't know: 60,000 lines, the author has moved away. In the past, that meant a week of reading. An agent reads it in ten minutes. But <b>you</b> don't know the house yet, just because the agent has walked through it.</p>
<p>So have a <b>map</b> drawn, not a novel:</p>
<p>> Read the project without changing anything. Then answer on one page: Where does it begin? Which five files are the heart? What path does an order take from click to database? What do the tests cover? And: <b>what don't you understand, or what seems contradictory?</b></p>
<p>The last question is the best one. That's where the traps are.</p>
`
    },
    {
      heading: 'How to check a map',
      html: `
<p>A map can be wrong, and it sounds the same. Three tests:</p>
<ol><li><b>Follow one path yourself.</b> An order, from the click to the row. Is each station right?</li><li><b>Bet on something.</b> "If I change this line, this test should turn red." Try it</li><li><b>Ask for the evidence.</b> File and line for every claim</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'map-of-code-1',
      title: 'The old scales program',
      instructions: `<p>Linden Square has inherited a program for the scales from the previous organiser. You're to change something in it soon. First get a map that you can rely on.</p>`,
      kind: 'agent',
      task: '<p>Nothing is to be changed today. At the end, you should know: where it begins, what path a weighing takes, and <b>what\'s unclear</b>.</p>',
files: { 'index.js': '// start: reads the scales, writes the list\nconst rows = readScale();\nwriteExport(rows.map(convert));', 'src/convert.js': '// 2019: scales send pounds. 2022: new scales send grams?!\nfunction convert(row) {\n  if (row.unit !== \'g\') row.weight = row.weight * 453.6;\n  return row;\n}', 'src/export.js': '// do not change, the tax office reads this file\nfunction writeExport(rows) {\n  return rows.map((r) => r.id + \';\' + Math.round(r.weight)).join(\'\\n\');\n}', 'test/export.test.js': 'test(\'two rows\', () => {\n  expect(writeExport([{ id: 1, weight: 350 }, { id: 2, weight: 99.6 }])).toBe(\'1;350\\n2;100\');\n});' },
facts: [{ id: 'map', t: 'The map', say: 'Read the project and don\'t change anything. Where does it begin, and what path does a weighing take? With file and line.', need: [['where', 'path', 'map', 'explain', 'overview', 'how does'], ['don\'t change', 'without changing', 'only read', 'not change', 'no changes']] }, { id: 'odd', t: 'The most important question', say: 'What is unclear, contradictory or surprising? What isn\'t covered by a test?', need: [['unclear', 'contradict', 'surpris', 'don\'t understand', 'strange', 'odd', 'not covered', 'isn\'t covered']] }],
extra: ['Tidy up the project!', 'What does this program do?'],
run: function (b) {
  if (!b.now('map') && !b.now('odd')) return /tidy/i.test(b.text) ? [['read', 'index.js'], ['edit', 'src/export.js', '// writes the rows as proper CSV\nfunction writeExport(rows) {\n  return [\'id,weight\'].concat(rows.map((r) => r.id + \',\' + r.weight.toFixed(1))).join(\'\\n\');\n}'], ['test'], ['say', 'I\'ve modernised the old export!<p>(In the first line of the file, it said: "do not change, the tax office reads this file".)</p>']] : [['read', 'index.js'], ['say', 'It\'s a program for scales. It reads weights and writes them into a file. It\'s well structured.<p>(True, and useless. Ask for the path, with places.)</p>']];
  var o = [['read', 'index.js'], ['read', 'src/convert.js'], ['read', 'src/export.js']];
  if (b.now('map')) o.push(['mark', 'map'], ['say', '<b>The path of a weighing</b><ol><li><code>index.js:2</code> reads the scales</li><li><code>src/convert.js:3</code> turns pounds into grams</li><li><code>src/export.js:3</code> rounds to whole grams and writes <code>id;weight</code></li></ol><p>A test exists for the last step only.</p>']);
  if (b.now('odd')) o.push(['mark', 'odd'], ['say', '<b>What\'s unclear</b><ul><li><code>convert.js:3</code>: what isn\'t marked as "g" counts as pounds. <b>If a scale sends no unit at all, 350 g becomes 158,760.</b> The comment in line 1 has a question mark. No test.</li><li><code>export.js:1</code>: the format is read by the tax office. Don\'t touch.</li><li>I can\'t find out which scales are still in use. Somebody has to ask Tomas.</li></ul>']);
  return o;
},
      goals: [
      { t: 'You have a map with places', f: function (s, h) { return (h.mark('map')); } },
      { t: 'You know what\'s unclear, and it\'s something that a person has to clear up', f: function (s, h) { return (h.mark('odd')); } },
      { t: 'Nothing was changed', f: function (s, h) { return (h.n > 0 && h.changed.length === 0 && h.mark('map')); } }
    ],
      done: 'The most important find is in a line that looks harmless. And one question can only be answered by Tomas, not by the code.',
      hint: 'Ask for the path of one weighing, and expressly for what seems strange.',
      solution: `> Read the project and don't change anything. Where does it begin, and what path does a weighing take? With file and line.
> What is unclear, contradictory or surprising? What isn't covered by a test?`
    }
  ],
  quiz: [
    { q: 'What\'s the most valuable question about unknown code?', options: ['"What does the program do?"', '"What\'s unclear or contradictory to you?"', '"How many lines does it have?"'], answer: 1, explain: 'That\'s where the traps are.' },
    { q: 'How do you check whether the map is right?', options: ['Follow one path yourself, and bet on what a change will do', 'Ask the agent whether it\'s right', 'It\'s right if it\'s long'], answer: 0, explain: 'A wrong map sounds just as convincing.' },
    { q: 'The agent has understood the project in ten minutes. What about you?', options: ['So have I', 'I don\'t need to. I can ask the agent again whenever something comes up', 'I need the map and one path that I\'ve walked myself'], answer: 2, explain: 'You\'re responsible for the changes, after all.' }
  ],
  project:
  {
    id: 'map-of-code-p',
    title: 'Your map',
    instructions: `<p>Have a map drawn of a project that you don't know well (or of your own from two years ago).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where does it begin? The five most important files', placeholder: '...', rows: 4 }, { label: '2. One path, from click to data', placeholder: '...', rows: 4 }, { label: '3. What isn\'t covered by tests?', placeholder: '...', rows: 4 }, { label: '4. What did the agent not understand?', placeholder: '...', rows: 4 }, { label: '5. Your bet: "If I change X, Y should happen." Was it right?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve followed one path myself', 'Every statement has a place'],
    model: `<p><b>Begins:</b> functions.php. Heart: concerts.php, mail.php, two templates.</p>
<p><b>Path:</b> form, save_concert(), table wp_concerts, page.</p>
<p><b>Not covered:</b> everything. There are no tests.</p>
<p><b>Not understood:</b> a table "wp_concerts_old" that's still being written to.</p>
<p><b>Bet:</b> "If I change the date format in concerts.php, the page changes." It did, and so did the calendar feed! That wasn't on the map.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
