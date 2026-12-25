window.LESSONS.push({
  id: 'design-interviews',
  title: 'Design a delivery platform',
  summary: 'A blank whiteboard and 45 minutes. A plan helps against both.',
  sections: [
    {
      heading: 'What is being tested here',
      html: `
<p>"Design a platform with which 40 teams can release." There is no correct solution. What is being rated is whether you ask questions, make decisions, name their price, and can still find the main road after 30 minutes.</p>
<p>The most common mistake: people draw 25 boxes with names of tools. Begin with the <b>people</b> instead: what does a developer do on Monday at 10 o'clock, and what happens then?</p>
`
    },
    {
      heading: 'Ask first',
      html: `
<p>Five questions that change almost every design:</p>
<ol><li>How many teams, how many releases per day, today and in two years?</li><li>What must never happen? (An outage of five minutes? A leaked card number?)</li><li>What already exists, and what must stay?</li><li>Which laws or audits apply?</li><li>Who will run it? Two people cannot look after 15 tools.</li></ol>
`
    },
    {
      heading: 'Numbers on the whiteboard',
      html: `
<p>Rough calculations decide more than names of products:</p>
<p>The last line ends the discussion about building your own runners: 300 dollars is not worth a single working day per month.</p>
`,
      examples: [
        { caption: 'Runners for 40 teams', noRun: true, lang: 'text', code: `40 teams x 5 releases a day          = 200 pipelines
each about 12 minutes                = 2,400 minutes = 40 hours
spread over 8 working hours          = 5 runners on average
before lunch, four times as many     = 20 at the same time
at 0.006 dollars a minute, 21 days   = about 300 dollars a month` }
      ],
      tip: 'Say towards the end by yourself what the weakest point of your design is. The interviewer has long seen it, and now knows that you have, too.'
    }
  ],
  exercises: [
    {
      id: 'design-interviews-1',
      title: 'The 45 minutes',
      instructions: `<p>Bring the parts of the conversation into the order that works best.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask about people, goals, limits and what must never happen', 'Do rough calculations: releases, minutes, runners, money', 'Draw the main road from the commit to the guest', 'Go into detail in two places', 'Play through what happens in an outage or attack', 'Sum up: three decisions, the weakest point, the next step']
    },
    {
      id: 'design-interviews-2',
      title: 'Good reasons and bad reasons',
      instructions: `<p>Somebody is justifying their design. Which reasons carry weight?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Carries weight', 'Carries no weight'],
      items: [
      { text: '"Pull instead of push, so that the pipeline needs no key to production."', bucket: 'Carries weight', why: 'One danger less, named precisely.' },
      { text: '"At first hosted runners. From about 3,000 hours per month, we calculate again."', bucket: 'Carries weight', why: 'With the point at which the decision changes.' },
      { text: '"Two clusters for production, because an upgrade may break one."', bucket: 'Carries weight', why: 'A concrete event.' },
      { text: '"Netflix does it that way."', bucket: 'Carries no weight', why: 'Are you Netflix?' },
      { text: '"Microservices need a service mesh."', bucket: 'Carries no weight', why: 'What for, in this case?' },
      { text: '"It is more flexible."', bucket: 'Carries no weight', why: 'Flexible for what, and who pays for it?' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you do in the first eight minutes?', options: ['Draw the cluster', 'Ask who uses it, how often, and what must never happen', 'List the tools you know', 'Calculate the costs'], answer: 1, explain: 'The same task has different answers for 3 and for 400 teams.' },
    { q: 'The interviewer says: "And if the registry is down?" What do they want to hear?', options: ['That it never happens', 'What still works then, what does not, and how you would limit it', 'The name of another registry', 'An excuse'], answer: 1, explain: 'For example: what is running keeps running. New nodes cannot load images, so a copy nearby helps.' },
    { q: 'Why do you mention what you would leave out at first?', options: ['To save time', 'It shows that you know the price of each part and can decide', 'Because you do not know it', 'Because of the budget'], answer: 1, explain: 'Everybody can add things. Leaving things out needs judgement.' }
  ],
  project:
  {
    id: 'design-interviews-p',
    title: 'Design it yourself',
    instructions: `<p>"A chain with 12 cafés gets its own ordering app. Three teams, 15 developers, two of whom know about operations. Today: a release each month, at night, by hand. Goal: every day, by day. Payment data must not get out."</p>
<p>Take 45 minutes and write what you would have on the whiteboard.</p>`,
    kind: 'decision',
    prompts: [{ label: 'My questions and assumptions', placeholder: 'At least four, with the answer that I assume', rows: 4 }, { label: 'The numbers', placeholder: 'Releases, minutes, runners, guests per second at noon', rows: 4 }, { label: 'The main road', placeholder: 'From the commit to the guest, 6 to 8 stations', rows: 4 }, { label: 'Three decisions with their price', placeholder: '"I choose … because … . The price is … ."', rows: 4 }, { label: 'What happens in an outage at 12:15?', placeholder: 'Who notices, what happens by itself, what does a human do', rows: 4 }, { label: 'The weakest point', placeholder: 'And when I would tackle it', rows: 4 }],
    checklist: ['There is a way back that takes less than five minutes', 'Production can only be changed through Git', 'It can be run by two people', 'The payment data has its own answer', 'At least one tool was deliberately left out'],
    model: `<p><b>Assumptions:</b> 12 cafés × 80 orders at noon in one hour = about 1,000 orders, so under one per second, plus perhaps 20 page views per second. That is little. An outage at noon costs money, at night it does not. Payment is done by a payment provider. Nobody wants to look after a data centre.</p>
<p><b>Numbers:</b> 3 teams × 1 release per day × 8 minutes: one hosted runner is enough. Costs: a few dollars per month.</p>
<p><b>Main road:</b> pull request with tests and one approval, merge, build and scan the image once, registry by digest, change in the Git folder of the environment, Argo CD, canary 20 %, everybody.</p>
<p><b>Decisions:</b> 1. One managed Kubernetes cluster for production, a small one for test. Price: upgrades three times a year. A simple container service would also be enough, and I would discuss that with the team. 2. A managed database. Price: about twice as expensive as our own, but two people cannot look after a database at night. 3. No service mesh, no portal of our own. Price: a template and a wiki page must be enough.</p>
<p><b>12:15, outage:</b> The alarm for the error budget rings after about five minutes. If it was a release, the canary has already stopped it. Otherwise: news to the cafés, rollback, and a paper list at the counter until then.</p>
<p><b>Payment data:</b> never touches our systems. The provider's form, only a token with us, and a policy that forbids logging the order body.</p>
<p><b>Weakest point:</b> Only two people know about operations. From the first month, a developer takes part in each on-call shift.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
