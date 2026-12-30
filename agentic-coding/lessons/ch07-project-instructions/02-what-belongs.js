window.LESSONS.push({
  id: 'what-belongs',
  title: 'What belongs in it',
  summary: 'Commands, unusual rules, traps. And what can stay out.',
  sections: [
    {
      heading: 'One question for every line',
      html: `
<p>"<b>Would the agent get this wrong without the line?</b>" If not, cross it out. "Write clean code" changes nothing. "Prices are in cents" prevents a real mistake.</p>
<div class="tbl"><table><tr><th>In</th><th>Out</th></tr><tr><td>Commands that can't be guessed</td><td>What's in <code>package.json</code> anyway</td></tr><tr><td>Rules that differ from the usual</td><td>"Follow best practices"</td></tr><tr><td>Traps: "don't touch, because ..."</td><td>A list of all the folders</td></tr><tr><td>Which file is the example</td><td>The whole style guide. That's the formatter's job</td></tr><tr><td>Words: what's called what in the code</td><td>The history of the project</td></tr><tr><td>How to work here: branch, small commits</td><td>Things that are only true this week</td></tr></table></div>
`
    },
    {
      heading: 'Good lines are exact and give a reason',
      html: `
<ul><li>Weak: "Be careful with times"</li><li>Better: "Times are hours since Monday 0:00. Use <code>src/closing.js</code>, don't calculate them yourself"</li><li>Best, if it isn't obvious: with a <b>because</b>. "Don't change <code>sync.js</code>, because the scales at the cheese stall depend on its exact format." A reason helps the agent in cases that you didn't think of</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'what-belongs-1',
      title: 'Line by line',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In', 'Out'],
      items: [
      { text: 'npm run check runs lint, types and tests', bucket: 'In', why: 'The one command that it\'ll need in every session' },
      { text: 'Use meaningful variable names', bucket: 'Out', why: 'It does that anyway' },
      { text: 'Stall ids are text, although they look like numbers ("007")', bucket: 'In', why: 'Looks wrong, is on purpose, and gets "repaired" without this line' },
      { text: 'This project was started in March by Mara', bucket: 'Out', why: 'Nice, but it doesn\'t change anything in the code' },
      { text: 'Ask before you add a package', bucket: 'In', why: 'A rule of this house' },
      { text: 'We use React 19', bucket: 'Out', why: 'It\'s in package.json. It\'ll see that' },
      { text: 'This week, please don\'t touch the start page', bucket: 'Out', why: 'Only true this week. That goes into the brief' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the test for each line?', options: ['Does it sound professional?', 'Would the agent get it wrong without it?', 'Is it longer than ten words?'], answer: 1, explain: 'If not, it only takes up space.' },
    { q: '"Follow best practices." In or out?', options: ['Out, it changes nothing', 'In, it can\'t do any harm', 'In, but in capital letters'], answer: 0, explain: 'It does do harm: it makes the important lines weaker.' },
    { q: 'Why add a "because" to a rule?', options: ['To sound friendlier', 'The file format demands it: without a reason, the line counts as a comment and is skipped', 'The agent can then apply it sensibly to cases that you didn\'t think of'], answer: 2, explain: 'And the next person knows when the rule can go.' }
  ],
  project:
  {
    id: 'what-belongs-p',
    title: 'Test your lines',
    instructions: `<p>Take your file from the last lesson, or one from an open source project, and test every line.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which lines prevent a real mistake? Which one?', placeholder: '...', rows: 4 }, { label: '2. Which are true for every project in the world?', placeholder: '...', rows: 4 }, { label: '3. Which are in another file as well?', placeholder: '...', rows: 4 }, { label: '4. Which one lacks a "because"?', placeholder: '...', rows: 4 }, { label: '5. How many lines are left?', placeholder: '...', rows: 4 }],
    checklist: ['I crossed out at least three lines', 'Each remaining line has a mistake that it prevents'],
    model: `<p><b>Prevent:</b> date format (it had written 29.12.), bird names (typing errors).</p>
<p><b>Every project:</b> "write tests", "handle errors".</p>
<p><b>Elsewhere:</b> the version of Node is in package.json.</p>
<p><b>Because:</b> "Don't touch import/, because it's updated from the other project every week."</p>
<p><b>Left:</b> 9 of 23.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
