window.LESSONS.push({
  id: 'delivery-loop',
  title: 'The delivery loop',
  summary: 'Plan, build, test, release, run and learn, and why work spends most of its time waiting.',
  sections: [
    {
      heading: 'A loop, not a line',
      html: `
<p>Software is never finished. A change goes out, people use it, something is learned, and that leads to the next change. So we draw delivery as a loop:</p>
<ol><li><b>Plan:</b> choose a small step that is worth making.</li><li><b>Build:</b> write the code and turn it into something that can be installed.</li><li><b>Test:</b> find out, automatically, whether it still works.</li><li><b>Release:</b> bring it to the servers that users reach.</li><li><b>Run:</b> keep it healthy, watch it, repair it.</li><li><b>Learn:</b> use what you saw to plan the next step.</li></ol>
<p>The faster the loop turns, the sooner you find out whether your idea was any good.</p>
`
    },
    {
      heading: 'Working time and waiting time',
      html: `
<p>Take a change that needs four hours of real work. In many teams it reaches users after three weeks. Where did the time go? It waited: for a review, for a test machine, for release day.</p>
<p><b>Lead time</b> is the whole time from start to finish. <b>Working time</b> is the part in which someone, or something, does useful work. The share of working time is called <b>flow efficiency</b>:</p>
<p><code>flow efficiency = working time / lead time</code></p>
<p>Four hours of work in a lead time of 120 working hours is about 3 percent. Typing faster would save minutes. Removing a wait saves days.</p>
`
    },
    {
      heading: 'Small batches',
      html: `
<p>Imagine that you carry crates across the harbour. You can wait until fifty crates are ready and move them together, or move each crate when it is done.</p>
<p>Fifty at a time looks efficient, but the first crate waits for the other forty-nine, and if one crate is rotten, all fifty come back. Moving <b>small batches</b> makes every crate arrive sooner and makes a bad one easy to find.</p>
<p>This only pays off when one trip is cheap. That is what the automation in this course is for: it makes a release so cheap that a batch of one makes sense.</p>
`,
      tip: 'Ask "how long would it take us to release a change of one line?" The answer tells you more about a team than its list of tools.'
    }
  ],
  exercises: [
    {
      id: 'delivery-loop-1',
      title: 'Put the loop in order',
      instructions: `<p>A customer reports that the menu shows a wrong price. Put the steps in the order in which one turn of the loop handles it.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Decide that the wrong price is worth fixing now', 'Change the price and package a new version', 'Let the automatic tests check the new version', 'Bring the new version to the servers', 'Watch that orders keep coming in with the right price', 'Add a check that would have caught the wrong price earlier']
    },
    {
      id: 'delivery-loop-2',
      title: 'Where to start?',
      instructions: `<p>A change takes 2 hours to write, waits 3 days for a review, runs through 40 minutes of tests, then waits 9 days for release day. Releasing takes 1 hour. The team can improve one thing this month.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Buy faster laptops, so that writing takes 1.5 hours', why: 'That saves half an hour out of more than twelve days.' },
      { text: 'Make the tests twice as fast', why: 'Worth doing one day, but it saves only 20 minutes per change.' },
      { text: 'Release on every working day instead of every second week', why: 'The longest wait is release day. Remove that and most of the lead time is gone.' },
      { text: 'Do the release in 30 minutes instead of 1 hour', why: 'This helps later, when you release daily. It does not remove the nine days.' }
    ],
      answer: 2,
      explain: 'Always attack the biggest wait first. After that, the next biggest wait becomes visible.',
      hint: 'Look for the longest wait, not the longest work.'
    }
  ],
  quiz: [
    { q: 'What does "lead time" measure?', options: ['The time someone spends typing code', 'The whole time a change needs from start to users, waiting included', 'The time until the first bug appears', 'The number of releases in a month'], answer: 1, explain: 'Waiting counts, because users wait too.' },
    { q: 'A change needs 6 hours of work and reaches users after 60 working hours. What is the flow efficiency?', options: ['6 percent', '10 percent', '54 percent', '90 percent'], answer: 1, explain: '6 / 60 = 0.10. The other 90 percent was waiting.' },
    { q: 'When do small batches pay off?', options: ['Only in very large companies', 'When every release needs a meeting', 'When a single release is cheap, which is what automation achieves', 'When the code never changes'], answer: 2, explain: 'If every trip across the harbour is expensive, people wait until the boat is full. Make the trip cheap first.' }
  ],
  project:
  {
    id: 'delivery-loop-p',
    title: 'Find the waiting',
    instructions: `<p>The café's team wrote down the life of its last change:</p>
<div class="tbl"><table><tr><th>Step</th><th>Work</th><th>Wait before it</th></tr><tr><td>Write the code</td><td>3 h</td><td>0</td></tr><tr><td>Review</td><td>1 h</td><td>16 h</td></tr><tr><td>Test by hand</td><td>4 h</td><td>24 h</td></tr><tr><td>Release by hand</td><td>2 h</td><td>56 h</td></tr></table></div>
<p>Work out the numbers and advise the team.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Lead time in hours', placeholder: 'Add all work and all waits', rows: 4 }, { label: 'Flow efficiency in percent', placeholder: 'Work divided by lead time', rows: 4 }, { label: 'The first improvement you would make, and why', placeholder: 'Name the wait it removes', rows: 4 }, { label: 'What must become cheaper for this to work?', placeholder: 'For example: testing, releasing', rows: 4 }],
    checklist: ['My lead time includes the waits', 'My first improvement targets the longest wait', 'I said what has to be automated first'],
    model: `<p><b>Lead time:</b> 10 hours of work and 96 hours of waiting make 106 hours.</p>
<p><b>Flow efficiency:</b> 10 / 106 is about 9 percent.</p>
<p><b>First improvement:</b> the 56 hours before the release. The team releases once a week, because releasing by hand takes two hours and scares everybody.</p>
<p><b>What must become cheaper:</b> the release itself. When a pipeline does it in ten minutes with one button, the team can release every change on the day it is reviewed. Testing by hand is the next target.</p>`,
    hint: 'The work adds up to 10 hours.'
  }
});
