window.LESSONS.push({
  id: 'measuring-delivery',
  title: 'Measuring delivery',
  summary: 'The five DORA metrics, what they tell you, and how they get misused.',
  sections: [
    {
      heading: 'Speed and stability together',
      html: `
<p>For more than ten years the research group <b>DORA</b> has asked thousands of teams how they deliver software. The most surprising result: speed and stability are not opposites. The teams that release most often are usually also the teams that break the least, because both come from small, tested, automated releases.</p>
<p>DORA describes delivery with five numbers. Three are about how fast work flows, two are about how often it goes wrong.</p>
<div class="tbl"><table><tr><th>Metric</th><th>Question it answers</th></tr><tr><td>Change lead time</td><td>How long does a change take from commit to production?</td></tr><tr><td>Deployment frequency</td><td>How often do you deploy to production?</td></tr><tr><td>Failed deployment recovery time</td><td>When a deployment breaks something, how long until it is repaired?</td></tr><tr><td>Change fail rate</td><td>What share of deployments needs a repair right away?</td></tr><tr><td>Deployment rework rate</td><td>What share of deployments was unplanned, to repair a problem users saw?</td></tr></table></div>
`
    },
    {
      heading: 'Reading the numbers',
      html: `
<p>Look at the numbers together, never one alone. Deploying ten times a day with a fail rate of 40 percent is not fast, it is chaos. A fail rate of zero with one release a year is not safe, it is fear.</p>
<p>Use the <b>median</b> instead of the average for times. If four changes take one hour and one takes 100 hours, the average is about 21 hours, which describes none of them. The median is one hour.</p>
<p>Compare a team with its own past, not with another team. A team that builds software for hospital machines and a team that runs a café website live in different worlds.</p>
`
    },
    {
      heading: 'How metrics go wrong',
      html: `
<p>A number that becomes a target stops being a good number. People are clever, and they will reach the target, whatever it takes:</p>
<ul><li>Reward deployment frequency, and people deploy empty changes.</li><li>Punish the fail rate, and failures are no longer reported.</li><li>Rank teams by the numbers, and they stop helping each other.</li></ul>
<p>Use the metrics to ask questions, such as "why did our lead time double in May?". Never use them to judge a person.</p>
`,
      tip: 'If you can collect only two numbers by hand, take the date of each deployment and whether it needed a repair. From these two you can already work out two of the five metrics.'
    }
  ],
  exercises: [
    {
      id: 'measuring-delivery-1',
      title: 'Speed or stability?',
      instructions: `<p>Put each measurement in the group it belongs to.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['How fast work flows', 'How often it goes wrong', 'Not a delivery metric'],
      items: [
      { text: 'Change lead time', bucket: 'How fast work flows', why: 'From commit to production.' },
      { text: 'Deployment frequency', bucket: 'How fast work flows', why: 'How often you deploy.' },
      { text: 'Failed deployment recovery time', bucket: 'How fast work flows', why: 'DORA counts it as flow: how fast a repair reaches users.' },
      { text: 'Change fail rate', bucket: 'How often it goes wrong', why: 'The share of deployments that needs a repair right away.' },
      { text: 'Deployment rework rate', bucket: 'How often it goes wrong', why: 'The share of deployments that is unplanned repair work.' },
      { text: 'Lines of code per developer', bucket: 'Not a delivery metric', why: 'It rewards writing more code, not delivering value.' },
      { text: 'Hours spent in the office', bucket: 'Not a delivery metric', why: 'Presence is not delivery.' }
    ]
    },
    {
      id: 'measuring-delivery-2',
      title: 'The perfect month',
      instructions: `<p>A manager is proud: "Last month our change fail rate was 0 percent. Every team should copy us." You look closer: the team deployed once, and the deployment held 80 changes that had waited since spring.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The number hides that almost nothing was delivered', why: 'Read the fail rate next to deployment frequency and lead time. Both are terrible here.' },
      { text: 'The team should deploy more empty changes to improve its numbers', why: 'That is gaming the metric. Users get nothing.' },
      { text: 'The team should measure lines of code instead', why: 'That would reward writing, not delivering.' },
      { text: 'The manager is right, zero failures is the best possible result', why: 'One deployment tells you almost nothing about the rate.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What did the DORA research find about speed and stability?', options: ['Faster teams break more', 'Slower teams are always safer', 'They tend to improve together', 'They have nothing to do with each other'], answer: 2, explain: 'Small, tested, automated changes make both better.' },
    { q: 'Lead times of five changes are 1, 2, 2, 3 and 92 hours. Which number describes them best?', options: ['The average, 20 hours', 'The median, 2 hours', 'The maximum, 92 hours', 'The sum, 100 hours'], answer: 1, explain: 'The median is the middle value. One extreme change does not pull it away.' },
    { q: 'A company pays a bonus for a low change fail rate. What happens next?', options: ['Quality improves on its own', 'Some failures are no longer reported as failures', 'The lead time falls', 'Nothing changes'], answer: 1, explain: 'When a measure becomes a target, people learn to move the number instead of the thing it measures.' }
  ],
  project:
  {
    id: 'measuring-delivery-p',
    title: 'Read the café\'s log',
    instructions: `<p>Here is the café's deployment log for one month of 20 working days:</p>
<div class="tbl"><table><tr><th>Deployment</th><th>Commit to production</th><th>Result</th></tr><tr><td>1</td><td>30 h</td><td>fine</td></tr><tr><td>2</td><td>4 h</td><td>broke payments, repaired after 3 h</td></tr><tr><td>3 (the repair)</td><td>1 h</td><td>fine</td></tr><tr><td>4</td><td>26 h</td><td>fine</td></tr><tr><td>5</td><td>28 h</td><td>fine</td></tr></table></div>
<p>Work out the five metrics and say what you would look at next.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Median lead time', placeholder: 'Sort the five times and take the middle one', rows: 4 }, { label: 'Deployment frequency', placeholder: 'Deployments per week is easy to picture', rows: 4 }, { label: 'Change fail rate and rework rate', placeholder: 'How many of the five needed a repair? How many were unplanned?', rows: 4 }, { label: 'Recovery time, and your next question for the team', placeholder: 'A question, not a verdict', rows: 4 }],
    checklist: ['I sorted the times before I took the middle one', 'I counted the repair as a deployment of its own', 'I ended with a question instead of blame'],
    model: `<p><b>Median lead time:</b> 26 hours.</p>
<p><b>Deployment frequency:</b> 5 deployments in 4 weeks, so a little more than one a week.</p>
<p><b>Change fail rate:</b> one of five needed a repair, 20 percent. <b>Rework rate:</b> one of five was unplanned repair work, also 20 percent.</p>
<p><b>Recovery time:</b> 3 hours.</p>
<p><b>Next question:</b> deployment 2 was rushed out in 4 hours while the others took more than a day. What was skipped, and could a test have caught it? With only five deployments these percentages jump a lot, so I would look at three months before drawing a conclusion.</p>`,
    hint: 'Sorted: 1, 4, 26, 28, 30.'
  }
});
