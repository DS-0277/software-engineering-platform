window.LESSONS.push({
  id: 'first-hour',
  title: 'The first hour',
  summary: 'A repeatable checklist for data you have never seen.',
  sections: [
    {
      heading: 'Neither diving in nor staring',
      html: `
<p>A new file. Two mistakes are popular: building the first chart after two minutes, or scrolling through rows for an hour. Better is a fixed order. It always takes about an hour, and afterwards you know whether the data can answer your question at all.</p>
<p>This work is called <b>exploratory data analysis</b>, EDA for short. Its result isn't a report, but a page of notes: what is this, what is strange, what do I want to know next?</p>
`
    },
    {
      heading: 'Write as you go',
      html: `
<p>Keep a page beside it with three columns:</p>
<div class="tbl"><table><tr><th>I saw</th><th>I think</th><th>I check</th></tr><tr><td>66 rides last 0 or 1 minutes</td><td>bike was broken, or handed back at once</td><td>at which station?</td></tr><tr><td>rides peak at 8 and at 17</td><td>way to work</td><td>only on weekdays?</td></tr></table></div>
<p>The second column is a guess and must look like one. The third turns it into work.</p>
`
    },
    {
      heading: 'When you can stop',
      html: `
<p>You are done with the first hour when you can say these four sentences without looking:</p>
<ol><li>One row is ...</li><li>The data covers ... (period, places) and doesn't cover ...</li><li>The two or three things I must watch out for are ...</li><li>The most interesting question that it can answer is ...</li></ol>
`,
      tip: 'Ask the owner of the data one question early on: "What do people usually get wrong with this file?" Nobody else will ever tell you.'
    }
  ],
  exercises: [
    {
      id: 'first-hour-1',
      title: 'The first hour',
      instructions: `<p>You get a file with rides of a bike rental. Bring the steps into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask where the file comes from and what one row is', 'Count rows, look at the first and last ones', 'Go through each column: gaps, range, frequent values', 'Look at the shape of the most important number', 'Compare groups and look at the course over time', 'Note surprises and check the most important one', 'Write four sentences: what is it, what is missing, what to watch, what next']
    }
  ],
  quiz: [
    { q: 'What is the result of the first hour?', options: ['A finished report', 'Notes: what it is, what is strange, what comes next', 'A dashboard', 'A cleaned file'], answer: 1, explain: 'The report comes when the question is clear.' },
    { q: 'Why do you ask where the data comes from before you look at it?', options: ['Out of politeness', 'What one row is and what is missing often can\'t be seen in the file itself', 'To save time', 'Because of data protection'], answer: 1, explain: '"Only rides with the app, not those paid at the station" is in no column.' },
    { q: 'In the notes, a guess is best written as ...', options: ['a fact', 'a guess, with the way to check it', 'a headline', 'nothing, it gets lost'], answer: 1, explain: 'After a week, nobody remembers which sentence was checked.' }
  ],
  project:
  {
    id: 'first-hour-p',
    title: 'Read the label first',
    instructions: `<p>You get <code>rides.csv</code> from the bike rental of the town: 1,473 rows. The columns: <code>ride</code>, <code>date</code>, <code>weekday</code>, <code>hour</code>, <code>station</code>, <code>rider</code> (member or guest), <code>minutes</code>, <code>temp</code>.</p>
<p>Before you open it, write down what you expect and what you want to ask.</p>`,
    kind: 'decision',
    prompts: [{ label: 'One row is ...', placeholder: '...', rows: 4 }, { label: 'What do I expect in each column?', placeholder: '...', rows: 4 }, { label: 'Which three questions could it answer?', placeholder: '...', rows: 4 }, { label: 'Which question can it not answer?', placeholder: '...', rows: 4 }],
    checklist: ['The grain is one ride, not one bike and not one person', 'At least one expectation can turn out wrong (a number or a range)', 'The three questions need at least two columns each', 'One important thing that isn\'t in the file is named'],
    model: `<p><b>One row</b> is one ride: a bike is taken at a station and given back later. Not a person: somebody can ride five times.</p>
<p><b>Expectations.</b> <code>date</code>: a few weeks without a gap. <code>hour</code>: 6 to 22, with peaks in the morning and evening. <code>station</code>: 5 to 10 names. <code>rider</code>: exactly two values. <code>minutes</code>: mostly 5 to 60, some long ones, none at 0. <code>temp</code>: the same for all rides of a day.</p>
<p><b>Questions.</b> When do members ride, and when do guests? Are rides longer when it is warm? Which station is used by whom?</p>
<p><b>What it can't answer.</b> Where the bikes are given back, and how many people found no bike. Whoever stood in front of an empty station isn't in the file.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
