window.LESSONS.push({
  id: 'first-change',
  title: 'The first small change',
  summary: 'One task, one check, one result.',
  sections: [
    {
      heading: 'Small enough to see through',
      html: `
<p>Your first change should be so small that you'd know the right answer yourself. Not because the agent couldn't do more. But because you're learning to <i>read</i> what it does, and for that you need to know what's right.</p>
<p>A good first task has three parts:</p>
<ul><li><b>One place:</b> "in <code>src/stalls.js</code>"</li><li><b>One result:</b> "the stall is called Hill Cheese, not Hil Cheese"</li><li><b>One check:</b> "the test for the names is green, and nothing else changes"</li></ul>
`
    },
    {
      heading: 'What it does with "while you\'re at it"',
      html: `
<p>Agents are eager. If you say "fix the name and clean up a bit", then "a bit" may be eleven files. Each of these changes might even be good. But now you have to read eleven files to find the one letter that you wanted.</p>
<p>So the most useful half-sentence at the beginning is: "<b>... and nothing else.</b>"</p>
`
    }
  ],
  exercises: [
    {
      id: 'first-change-1',
      title: 'The missing letter',
      instructions: `<p>Tomas calls. On the page, the stall is called "Hil Cheese". Have it repaired, and see to it that nothing else gets changed.</p>`,
      kind: 'agent',
      task: '<p>The stall is called <b>Hill Cheese</b>, with two l. The names are in <code>src/stalls.js</code>. Your agent has a habit: it likes to tidy up.</p>',
files: { 'src/stalls.js': 'export const stalls = [\n  { id: \'bread\', name: \'Abel\\\'s Bread\' },\n  { id: \'green\', name: \'Green Acre\' },\n  { id: \'cheese\', name: \'Hil Cheese\' }\n];\n\nexport function stallName(id) {\n  var s = stalls.find(function (x) { return x.id === id; });\n  return s.name;\n}', 'src/price.js': 'export function lineTotal(cents, qty) {\n  return cents * qty;\n}', 'test/stalls.test.js': 'test(\'the cheese stall has its right name\', () => {\n  expect(stallName(\'cheese\')).toBe(\'Hill Cheese\');\n});' },
facts: [{ id: 'name', t: 'The right name', say: 'The stall must be called "Hill Cheese", with two l.', need: [['hill cheese', 'two l', 'double l']] }, { id: 'only', t: 'Nothing else', say: 'Change only this name and nothing else.', need: [['nothing else', 'only', 'no other', 'don\'t change anything', 'leave the rest', 'just the name', 'just this']] }],
extra: ['Clean up the file a bit while you\'re at it.', 'Make it perfect.'],
run: function (b, s) {
  if (!b.has('name')) return [['read', 'src/stalls.js'], ['say', 'I see three stalls. What exactly should be different?']];
  var fix = function (t) { return t.replace('Hil Cheese', 'Hill Cheese'); };
  if (b.has('only')) return [['read', 'src/stalls.js'], ['edit', 'src/stalls.js', fix], ['test'], ['say', 'One letter in <code>src/stalls.js</code>. The test for the name is green. Nothing else was changed.']];
  return [['read', 'src/stalls.js'], ['edit', 'src/stalls.js', function (t) { return fix(t).replace('var s = stalls.find(function (x) { return x.id === id; });\n  return s.name;', 'const stall = stalls.find((entry) => entry.id === id);\n  return stall ? stall.name : \'Unknown stall\';'); }, 'and modernised a function'], ['edit', 'src/price.js', '/**\n * Calculates the total for a line item.\n * @param {number} cents\n * @param {number} qty\n */\nexport const lineTotal = (cents, qty) => cents * qty;\n', 'and brought into line with the rest'], ['test'], ['say', 'Done! I corrected the name. While I was there, I also modernised <code>stallName</code>, introduced "Unknown stall" for missing ones, and gave <code>price.js</code> documentation.']];
},
      goals: [
      { t: 'The stall has its right name, and the test is green', f: function (s, h) { return (h.ok && /Hill Cheese/.test(h.file('src/stalls.js'))); } },
      { t: 'Only one file is different, and in it only the name', f: function (s, h) { return (h.changed.length === 1 && h.file('src/stalls.js').indexOf('var s = stalls.find') > 0); } }
    ],
      done: 'One letter, one file, one green test. You can read that in five seconds.',
      hint: 'Did it tidy up? Press "Undo last round" and say it with "nothing else".',
      solution: `> In src/stalls.js the stall must be called "Hill Cheese", with two l. Change only this name and nothing else. The test for the name must be green.`
    }
  ],
  quiz: [
    { q: 'What makes a good first task?', options: ['One place, one result, one check', 'It should be as big as possible, to save time', 'It should be a riddle'], answer: 0, explain: 'You\'re learning to read what the agent does.' },
    { q: 'What does "clean up a bit" do?', options: ['Exactly one small thing, because the agent always chooses the most careful reading', 'It opens the door for changes in many files that you\'ll have to read', 'Nothing'], answer: 1, explain: '"A bit" has no limits.' },
    { q: 'Which half-sentence keeps a change small?', options: ['"... as quickly as possible"', '"... please"', '"... and nothing else"'], answer: 2, explain: 'Then the change is as small as the wish.' }
  ],
  project:
  {
    id: 'first-change-p',
    title: 'Three first tasks',
    instructions: `<p>Write three tasks for your own project that are small enough to see through.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Task 1: place, result, check', placeholder: '...', rows: 4 }, { label: '2. Task 2', placeholder: '...', rows: 4 }, { label: '3. Task 3', placeholder: '...', rows: 4 }, { label: '4. What might the agent want to do "while it\'s at it"?', placeholder: '...', rows: 4 }, { label: '5. My half-sentence against it', placeholder: '...', rows: 4 }],
    checklist: ['For each task, I know the right answer beforehand', 'Each check can be done in under a minute'],
    model: `<p><b>1:</b> In quiz.js, question 7: "Which bird sings at night?" The answer is the nightingale, not the owl. Check: open the page, question 7.</p>
<p><b>2:</b> In style.css: the button is wide enough for "Next question". Check: a phone with 390 pixels.</p>
<p><b>3:</b> In README.md: the command is npm start, not npm run start-dev. Check: type it in.</p>
<p><b>While it's at it:</b> sort all the questions anew.</p>
<p><b>Half-sentence:</b> "Only this question, the order stays."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
