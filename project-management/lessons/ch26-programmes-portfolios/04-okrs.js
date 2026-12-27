window.LESSONS.push({
  id: 'okrs',
  title: 'Goals across a company',
  summary: 'OKRs and links to projects.',
  sections: [
    {
      heading: 'Everybody\'s rowing, in which direction?',
      html: `
<p>The website team's making the page nicer. Omar's negotiating prices. The app team's building statistics. All good, all hard-working. But what does the company want to achieve this quarter?</p>
<p><b>OKRs</b> (<i>Objectives and Key Results</i>) are a simple way of saying it:</p>
<ul><li><b>Objective:</b> where do we want to go? One sentence that you remember. <i>"Nobody waits for their plants any more."</i></li><li><b>Key Results:</b> how do we notice that we're there? Two to four numbers, from ... to. <i>"Waiting time on Saturday from 14 to 5 minutes." "30% of orders through the app."</i></li></ul>
<p>The way there isn't written in it. That's what projects and backlogs are for: they're <b>bets</b> on how the numbers will move.</p>
`
    },
    {
      heading: 'The usual mistakes',
      html: `
<ul><li><b>Tasks instead of results:</b> "Launch app version 2" isn't a key result. That's a task. What should be <i>different</i> because of it?</li><li><b>Too many:</b> one to three objectives, for a quarter. If everything's a goal, nothing is.</li><li><b>Linked to salary:</b> then everybody sets themselves goals that they've already reached.</li><li><b>Written and forgotten:</b> look at them for ten minutes every week or two.</li></ul>
<p>Often they're set so that 70% is a good result: ambitious on purpose. Say so beforehand, otherwise people will be disappointed. And distinguish them from promises: "14 May" was a promise.</p>
`,
      tip: 'Test: read a key result aloud and ask: "Could we reach that without anything getting better for customers?" If yes ("20 new functions"), then it\'s the wrong one.'
    }
  ],
  exercises: [
    {
      id: 'okrs-1',
      title: 'Write an OKR',
      instructions: `<p>For the café, for the coming autumn. Rosa's concern: in January, only 15 guests a day came last winter, and in summer it was 60.</p>`,
      kind: 'doc',
      title: 'Goal for autumn and winter',
facts: '<b>What you know</b><ul><li>Guests per day last January: 15. In summer: 60.</li><li>Of ten guests in winter, two also buy a plant. In summer it\'s four.</li><li>Ideas: soup, plant evenings on Thursdays, blankets, a heater.</li></ul>',
parts: [
  { id: 'o', label: 'Objective: one sentence without a number that you remember', rows: 1, need: [[{ min: 4, max: 16 }, 'Short'], [['winter', 'cold', 'january', 'dark'], 'It\'s about the winter'], [{ not: ['soup', 'heater', 'install', 'launch', 'introduce'] }, 'Not a measure or a task']] },
  { id: 'k1', label: 'Key result 1: from ... to ...', rows: 1, need: [[['guests'], 'What\'s being counted'], [{ all: [['15']] }, 'The starting value'], [['to'], 'The goal']] },
  { id: 'k2', label: 'Key result 2: from ... to ...', rows: 1, need: [[{ number: true }, 'With a number'], [['from'], 'From where'], [['to'], 'To where']] },
  { id: 'bet', label: 'Your first bet: what do you try out, and when do you look at the number?', rows: 2, need: [[['soup', 'evening', 'evenings', 'blankets', 'heater'], 'One idea'], [['week', 'weeks', 'every', 'monday', 'november', 'october', 'december'], 'When you look']] }
],
      solution: `o: In winter, the café is the warmest place in town.
k1: Guests per day in January from 15 to 35.
k2: Guests who also buy a plant from 20% to 30%.
bet: Plant evenings on Thursdays from October, with soup. Every Monday, Ida looks at both numbers.`
    },
    {
      id: 'okrs-2',
      title: 'Three of three reached',
      instructions: `<p>At the end of the quarter, all key results are at 100%, and nobody's surprised. What does that tell you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A perfect quarter!', why: 'Perhaps. But was it a goal, or a forecast?' },
      { text: 'The goals were probably too easy, or only described what was going to happen anyway. Next time a bit braver.', why: 'If they\'re meant to be ambitious, then 70% is good.' },
      { text: 'OKRs are pointless.', why: 'One quarter isn\'t enough to say that.' },
      { text: 'Everybody gets a bonus.', why: 'Then next time they\'ll be even easier.' }
    ],
      answer: 1
    },
    {
      id: 'okrs-3',
      title: 'Key result or task?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Key result', 'Task'],
      items: [
      { text: 'Waiting time on Saturday from 14 to 5 minutes', bucket: 'Key result', why: '' },
      { text: 'Wrong orders from 31 to 10 a week', bucket: 'Key result', why: '' },
      { text: '30% instead of 8% of orders through the app', bucket: 'Key result', why: '' },
      { text: 'Launch version 2 of the app', bucket: 'Task', why: '' },
      { text: 'Train all three shops', bucket: 'Task', why: '' },
      { text: 'Introduce a new till', bucket: 'Task', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a key result?', options: ['A task with a date', 'A number that shows whether you\'re getting closer to the goal', 'A project', 'A slogan'], answer: 1, explain: 'From ... to ...' },
    { q: '"Launch the new website." Why isn\'t that a good key result?', options: ['It\'s too short', 'It\'s a task. It doesn\'t say what\'s better for anybody afterwards', 'The date\'s missing', 'Websites aren\'t projects'], answer: 1, explain: 'What should change because of it?' },
    { q: 'How many objectives per quarter?', options: ['As many as possible', 'One to three', 'One per person', 'Exactly ten'], answer: 1, explain: 'If everything\'s a goal, nothing is.' }
  ],
  project:
  {
    id: 'okrs-p',
    title: 'Your quarter',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your objective: a sentence that you\'d like to stick on the wall', placeholder: '...', rows: 4 }, { label: '2. Two key results, from ... to ...', placeholder: '...', rows: 4 }, { label: '3. Which of your projects pay into it? Which don\'t?', placeholder: '...', rows: 4 }, { label: '4. When do you look at the numbers?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no task among the key results', 'I found a project that pays into nothing', 'The date for looking at it is in the calendar'],
    model: `<p><b>Objective:</b> I wake up rested.</p>
<p><b>Key results:</b> nights with at least seven hours, from 2 to 5 a week; phone in the bedroom, from 7 to 0 evenings.</p>
<p><b>Pays into it:</b> the new curtain; no more course on Tuesday evening. <b>Doesn't:</b> the fourth streaming subscription. Quite the opposite.</p>
<p><b>Look:</b> Sundays, two minutes, beside the coffee machine.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
