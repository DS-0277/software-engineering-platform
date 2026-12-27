window.LESSONS.push({
  id: 'simulate-schedule',
  title: 'Simulating a schedule',
  summary: 'Run the project ten thousand times before you run it once.',
  sections: [
    {
      heading: 'One plan, many futures',
      html: `
<p>A normal plan shows one future: every task takes exactly as long as it says. That one will not come. Something will take longer, something else will go faster. Which end date is realistic then?</p>
<p>You could work it out with formulas. It's easier to <b>try it out</b>: let the computer play the project once, with a random duration for each task within its range. Write down the end date. Then play it again. Ten thousand times.</p>
<p>This is called a <b>Monte Carlo simulation</b>, after the casino. It's nothing more than dice and a very patient computer.</p>
`
    },
    {
      heading: 'What you put in and what you get',
      html: `
<p><b>In:</b> the links, and for each task three values (best, likely, worst), as in Lesson 6.4.</p>
<p><b>Out:</b> not one date, but a hill. In the middle are the dates that come up often, on the right the rare bad ones. From it you read off sentences like these:</p>
<ul><li>"In <b>50 of 100</b> cases we are finished by day 41."</li><li>"In <b>80 of 100</b> cases by day 45."</li><li>"The plan with the likely values, day 32, works in <b>less than 1 of 100</b> cases."</li></ul>
<p>The last sentence is no exaggeration. You'll see it in a moment.</p>
`
    },
    {
      heading: 'What it can\'t do',
      html: `
<p>The simulation is only as good as the ranges. If everybody says "10 to 12" because it sounds professional, out comes a beautiful, wrong hill. And it assumes that the tasks have <b>nothing to do with each other</b>. In reality it rains on the roof <i>and</i> on the garden path in the same week. Common causes make the hill wider than the computer shows.</p>
<p>So take the 80% date as "at least this much", not as a guarantee.</p>
`,
      tip: 'You don\'t need special software. A spreadsheet with a random number per task and 1,000 rows does the same. And if you have neither, take the PERT formula from Lesson 6.4.'
    }
  ],
  exercises: [
    {
      id: 'simulate-schedule-1',
      title: 'From plan to forecast',
      instructions: `<p>Bring the steps into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Draw the network with its links', 'Ask those who do the work for best, likely and worst', 'Let the computer play the project thousands of times', 'Read off the 50% and the 80% date', 'Look for the task that moves the hill most, and do something about it']
    },
    {
      id: 'simulate-schedule-2',
      title: 'The narrow hill',
      instructions: `<p>All eight ranges in the plan of a colleague are "likely ± 1 day". The hill is wonderfully narrow. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Very good team.', why: 'Or nobody has dared to say how bad it can get.' },
      { text: 'I ask about two tasks: "What was the worst that ever happened to you there?"', why: 'If the answer is "three weeks", then the range is wrong and not the computer.' },
      { text: 'I double everything.', why: 'Then it is wide, but still invented.' },
      { text: 'I trust the simulation, it has 10,000 runs.', why: 'Many runs with wrong ranges are only wrong more exactly.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a Monte Carlo simulation of a schedule do?', options: ['It finds the shortest plan', 'It plays the project very often, with random durations within the ranges, and counts the end dates', 'It asks many experts', 'It checks whether the links are right'], answer: 1, explain: 'Out comes a distribution, not a date.' },
    { q: '"The 80% date is 10 May." What does this mean?', options: ['80% of the work is done on 10 May', 'In 80 of 100 simulated cases the project was finished by 10 May', 'The project ends on 10 May with certainty', 'We are 80% finished'], answer: 1, explain: 'In one of five cases it takes longer.' },
    { q: 'What makes the hill narrower?', options: ['More runs', 'Working overtime', 'Finding out more or fixing something, so that a range becomes smaller', 'A better chart'], answer: 2, explain: 'Uncertainty goes away through information and agreements.' }
  ],
  project:
  {
    id: 'simulate-schedule-p',
    title: 'Play it by hand',
    instructions: `<p>Simulate a small project with a dice: three tasks one after the other. Each takes as many days as the dice shows, but a 6 counts as 10 (something went wrong). Do it 20 times.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your 20 sums', placeholder: '...', rows: 4 }, { label: '2. Sort them. Which value is in the middle? Which one is number 16 (80%)?', placeholder: '...', rows: 4 }, { label: '3. The "likely" plan would be 3 × 3.5 = 10 or 11 days. How often did you make it?', placeholder: '...', rows: 4 }, { label: '4. What would you promise?', placeholder: '...', rows: 4 }],
    checklist: ['Really thrown 20 times (or with random numbers)', 'I can name the 50% and the 80% value', 'The promise is based on the results, not on the average'],
    model: `<p><b>Sums:</b> 7, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 15, 15, 17, 18, 18, 20, 24.</p>
<p><b>Middle:</b> 12 to 13. <b>Number 16:</b> 17 days.</p>
<p><b>10 or 11 days:</b> made it in 8 of 20 cases, so 40%.</p>
<p><b>I'd promise 17</b>, and say: "In one of five cases it may still be later." Without the dice I would have said 11.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
