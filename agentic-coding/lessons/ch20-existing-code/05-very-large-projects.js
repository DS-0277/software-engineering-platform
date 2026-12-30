window.LESSONS.push({
  id: 'very-large-projects',
  title: 'Very large projects',
  summary: 'Indexes, folder instructions, narrower sessions.',
  sections: [
    {
      heading: 'A city instead of a house',
      html: `
<p>Two million lines, 300 people. No shelf is large enough for that, not even one with a million tokens. That isn't necessary, either: nobody knows the whole city by heart. You need <b>signposts</b>.</p>
<ul><li><b>Instructions per folder.</b> At the very top only what holds everywhere (Lesson 7.4). In <code>payments/AGENTS.md</code>, what holds there. It's loaded when somebody works there</li><li><b>Start further down.</b> Open the session in <code>payments/</code>, not at the top</li><li><b>Good search.</b> <code>rg</code> is enough for longer than you'd think. Some tools build an index that also finds things by meaning; for very large projects, a code index as an MCP server can help</li><li><b>Names that can be found.</b> A function called <code>process</code> exists 400 times, <code>refundOrder</code> once</li><li><b>Clear borders.</b> If each part has a small, documented entrance, an agent doesn't have to read the inside</li></ul>
`
    },
    {
      heading: 'Who does it belong to?',
      html: `
<p>In a large project, you don't only change code, you change <b>other people's</b> code. The file <code>CODEOWNERS</code> says who's to review what. An agent that repairs seven parts at once "for consistency's sake" creates seven discussions. The rule: <b>one change, one part, one team.</b></p>
`,
      tip: 'A good test for a large project: "Where would I have to make a change so that refunds arrive a day earlier?" If the agent finds the right folder in two minutes, the signposts are good. If not, write a line in the topmost instructions.'
    }
  ],
  exercises: [
    {
      id: 'very-large-projects-1',
      title: 'A session in a large project',
      instructions: `<p>You're to change something in the refunds. The project has 2 million lines. What belongs on the shelf?</p>`,
      kind: 'shelf',
      room: 200,
task: '<p>Task: "Refunds also for part of an order." Choose what you load. Around 90k should stay free for the work.</p>',
items: [
  { id: 'top', t: 'Instructions at the very top', n: 4, c: 'dark', note: '80 lines: what\'s where, how to test.', on: true },
  { id: 'all', t: 'List of all 41,000 files', n: 160, c: 'rose', note: '"So that it has an overview."', on: true },
  { id: 'pay', t: 'payments/AGENTS.md', n: 3, c: 'teal', note: 'Rules for money. Who to ask.' },
  { id: 'ref', t: 'payments/refund/ (6 files)', n: 22, c: 'moss', note: 'The place itself.' },
  { id: 'ord', t: 'orders/README.md: the entrance', n: 4, c: 'lake', note: 'Which functions other parts may use.' },
  { id: 'ordall', t: 'orders/, everything inside', n: 95, c: 'plum', note: '210 files.' },
  { id: 'wiki', t: 'The company\'s wiki about payments', n: 60, c: 'mustard', note: 'From 2021, partly outdated.' }],
result: function (h) { if (h.over > 0) return { t: 'Doesn\'t fit', p: h.over + 'k too much.', tone: 'bad' }; if (!h.on('ref')) return { t: 'Lost', p: 'It searches for "process" and finds 400 places.', tone: 'bad' }; if (h.free < 90) return { t: 'Tight', p: 'It begins well, then things get compacted in the middle of the work.', tone: 'mid' }; if (!h.on('pay')) return { t: 'It works, but', p: 'the team for payments declines it: amounts are only ever changed with an entry in the journal. That\'s in payments/AGENTS.md.', tone: 'mid' }; if (!h.on('ord')) return { t: 'It works, but', p: 'it reached directly into the inside of the orders. The other team isn\'t pleased.', tone: 'mid' }; return { t: 'That fits', p: '6 files read, 4 changed, all of them in one part. One team reviews it.', tone: 'good' }; },
      goals: [
      { t: 'It finds the place, and at least 90k are free', f: function (s, h) { return (h.on('ref') && h.free >= 90); } },
      { t: 'It respects the rules and borders of both teams', f: function (s, h) { return (h.tone === 'good'); } }
    ],
      hint: 'Of the neighbours, you only need the entrance, not the inside.',
      solution: `- all
+ pay
+ ref
+ ord`
    }
  ],
  quiz: [
    { q: 'What helps an agent in a very large project the most?', options: ['A shelf for everything', 'Signposts: instructions per folder, findable names, clear entrances', 'Reading the whole project once at the beginning, and then never closing the session'], answer: 1, explain: 'Nobody knows the whole city by heart.' },
    { q: 'What do you load from the neighbouring part?', options: ['Its documented entrance', 'Everything inside', 'Nothing, never'], answer: 0, explain: 'What\'s inside is none of your business, and it\'s expensive.' },
    { q: '"One change, one part, one team." Why?', options: ['Git can only merge changes safely if they\'re all in the same folder of the project', 'To be polite', 'Because each additional part brings another review and discussion with it'], answer: 2, explain: 'Seven parts at once: seven discussions.' }
  ],
  project:
  {
    id: 'very-large-projects-p',
    title: 'Signposts',
    instructions: `<p>Check whether an agent finds its way in your project (or in a large open one).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A question of the kind "Where would I have to change something so that ...?"', placeholder: '...', rows: 4 }, { label: '2. How long did it take, and was it right?', placeholder: '...', rows: 4 }, { label: '3. Which signpost was missing?', placeholder: '...', rows: 4 }, { label: '4. Names that exist ten times', placeholder: '...', rows: 4 }, { label: '5. Where are the borders, and who does what belong to?', placeholder: '...', rows: 4 }],
    checklist: ['One signpost has been added'],
    model: `<p><b>Question:</b> "...so that the poster also shows the price?"</p>
<p><b>Took:</b> four minutes, first the wrong folder (posters/ is the old one).</p>
<p><b>Missing:</b> "posters/ is old, use media/poster". Line added.</p>
<p><b>Ten times:</b> update(). Three renamed.</p>
<p><b>Borders:</b> the design belongs to Karl.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
