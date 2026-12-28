window.LESSONS.push({
  id: 'capstone-three-clients',
  title: 'Three clients, three stacks',
  summary: 'The same idea, "book an appointment", for a startup, a bank and a hospital.',
  sections: [
    {
      heading: 'The same sentence three times',
      html: `
<p>Three clients call on the same day. All of them say: <b>"People should be able to book an appointment with us."</b> The screens would look nearly the same. Behind them, three completely different projects are hiding.</p>
<p>You'll meet all three, choose a stack for each, and at the end you explain in three sentences why it's three different ones.</p>
`
    },
    {
      heading: 'Before you begin',
      html: `
<p>For each client, answer the five questions from Lesson 3.1 yourself first, and only then look at the tables. Whoever starts with the tables sees only what's in them.</p>
`,
      tip: 'Write down your first feeling before you calculate. If the result is different, that\'s the most interesting moment: did you forget a need, or did you only have a favourite?'
    }
  ],
  exercises: [
    {
      id: 'capstone-three-clients-1',
      title: 'Client 1: the startup',
      instructions: `<p><b>"Snip"</b>, two founders, one of them a developer (Python). They want to find out whether hairdressers would pay for a booking page. Money for four months. Probably, everything will be rebuilt after that.</p>`,
      kind: 'stack',
      from: 'whole', only: ['next', 'spring', 'django', 'low', 'unity'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'know', t: 'Their one developer can begin tomorrow, with Python', no: { next: 'TypeScript would first have to be learned. Four months are short.', spring: 'A new language, and a lot of setup for a trial.', unity: 'That\'s for games.' } },
  { id: 'own', t: 'They want to sell it to 200 hairdressers, each with their own page, without paying per user', no: { low: 'Usually charges per user. Good for inside a company, expensive for selling.' } }
],
weights: { quick: 0, hire: 0, long: 0, cheap: 0, free: 0 },
      goals: [
      { t: 'Four fall out', f: function (s, h) { return (h.needsDone); } },
      { t: 'Being quick is worth 5 to them, a long life at most 2', f: function (s, h) { return (h.weight('quick') === 5 && h.weight('long') <= 2 && h.weight('long') >= 1); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'django' && h.why >= 8); } }
    ],
      solution: `out next know
out spring know
out unity know
out low own
weight quick 5
weight cheap 4
weight long 1
pick django
why text Their developer knows it, everything needed is included, and they find out quickly whether anybody pays.`
    },
    {
      id: 'capstone-three-clients-2',
      title: 'Client 2: the bank',
      instructions: `<p>Appointments for advice in 340 branches. 60 developers, nearly all of them Java and .NET. Has to be running for 15 years. Everything in their own data centre, with contracts for support, and audits every year.</p>`,
      kind: 'stack',
      from: 'backend', only: ['node', 'django', 'spring', 'go', 'rust', 'laravel'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'team', t: 'At least 20 of their own people can look after it from the first day', no: { node: 'Six people know it. Too few for 340 branches and holidays.', django: 'Two people know it, and they work in statistics.', go: 'One person, enthusiastic.', rust: 'Nobody.', laravel: 'The old intranet. Nobody wants to go back there.' } }
],
weights: { learn: 0, hire: 0, ready: 0, fast: 0, safe: 0 },
      goals: [
      { t: 'Five fall out for the same simple reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'Security and people each get at least 4', f: function (s, h) { return (h.weight('safe') >= 4 && h.weight('hire') >= 4); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'spring' && h.why >= 8); } }
    ],
      ask: [
      { q: 'A consultant says: "In 2026, no one builds with Java any more." What do you say?', options: [['"You\'re right, how embarrassing"', 'Java\'s one of the most widely used languages for exactly this.'], ['"Then we\'ll do it in Rust"', 'Wonderful language. Who\'s going to look after it on Sundays?'], ['"The bank has 60 people who know it, and it\'s going to run for 15 years. What would you suggest that beats that?"', 'Ask for a need, not for a fashion.']], answer: 2 }
    ],
      solution: `out node team
out django team
out go team
out rust team
out laravel team
weight safe 5
weight hire 4
weight ready 3
pick spring
why text Sixty people already know it, it has long support, and it has to run for fifteen years.`
    },
    {
      id: 'capstone-three-clients-3',
      title: 'Client 3: the hospital',
      instructions: `<p>Appointments for examinations. Health data, which <b>may not leave the building</b>. Two people look after 90 systems. If it stops, 300 patients a day have to be reached by phone.</p>`,
      kind: 'stack',
      from: 'host', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'inside', t: 'The data stay in the hospital\'s own building', no: { shared: 'Runs at a provider\'s. The contract with the hospital rules it out.', fn: 'Runs at a cloud provider\'s.', box: 'As a service, this runs at a provider\'s.', vm: 'A rented server is in somebody else\'s building.' } },
  { id: 'two', t: 'Two people can look after it beside 89 other systems', no: { k8s: 'Kubernetes needs people who do hardly anything else.' } }
],
weights: { ease: 0, cost: 0, big: 0, free: 0, ctrl: 0 },
      goals: [
      { t: 'Five fall out, each for the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'Having it in their own hands is worth 5 here', f: function (s, h) { return (h.weight('ctrl') === 5); } },
      { t: 'Choose, with a reason and what it takes for it, at least ten words', f: function (s, h) { return (h.pick === 'own' && h.why >= 10); } }
    ],
      ask: [
      { q: '"Own machines" has only one point for simple care. What do you do with that?', options: [['Take the cloud anyway', 'The contract says no.'], ['Leave the point out of the table', 'It\'ll come back at 3 in the morning.'], ['Write down what it takes: a second machine, tried-out backups, a support contract with a time', 'A must overrules the points. But the points tell you where it\'ll hurt.']], answer: 2 }
    ],
      solution: `out shared inside
out fn inside
out box inside
out vm inside
out k8s two
weight ctrl 5
weight ease 4
pick own
why text The data must stay in the building. So we need a second machine, tested backups and a support contract.`
    }
  ],
  quiz: [
    { q: 'Three clients want the same function. Why do they need different stacks?', options: ['Because people, rules, money and time are different', 'Because each one deserves something of their own', 'They don\'t'], answer: 0, explain: 'The function is the smallest part of the decision.' },
    { q: 'What overrules every total of points?', options: ['The price', 'The opinion of the loudest person', 'A must that isn\'t fulfilled'], answer: 2, explain: 'Musts first, then points.' },
    { q: 'What was the same in all three?', options: ['The place where it runs', 'The question "What for?", and that no two people may have the same appointment', 'The way of releasing'], answer: 1, explain: 'The rules of the subject remain. The surroundings change.' }
  ],
  project:
  {
    id: 'capstone-three-clients-p',
    title: 'Three sentences, three reasons',
    instructions: `<p>All three clients meet by chance in a café and compare. Explain to them why they've got something different.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For the startup: stack, and one sentence for the reason', placeholder: '...', rows: 4 }, { label: '2. For the bank', placeholder: '...', rows: 4 }, { label: '3. For the hospital', placeholder: '...', rows: 4 }, { label: '4. What would happen if you swapped the stacks round?', placeholder: '...', rows: 4 }, { label: '5. What\'s the same for all three?', placeholder: '...', rows: 4 }, { label: '6. Which way of testing and releasing fits each one?', placeholder: '...', rows: 4 }],
    checklist: ['The reasons come from people, rules and time, not from the technology', 'I\'ve found something that\'s the same everywhere', 'I\'ve said for each one what they\'re giving up'],
    model: `<p><b>Startup:</b> Django at a ready platform. You want to know in four months whether anybody pays. You're giving up a long life, and that's right.</p>
<p><b>Bank:</b> Java with Spring Boot, in your data centre. Sixty people can look after it for fifteen years. You're giving up speed at the start.</p>
<p><b>Hospital:</b> Django or .NET, whichever your two people know, on two machines in the house. The data mustn't leave. You're giving up peace and quiet, so there's a contract for support.</p>
<p><b>Swapped:</b> the startup would still be waiting for its first server. The bank would be looking for 20 people who know Python.</p>
<p><b>The same:</b> a table with appointments, "no two people at the same time", PostgreSQL would be right for all three, and the first question is always "What for?".</p>
<p><b>Testing:</b> startup: three tests and five hairdressers. Bank: pipeline with records, a pilot branch. Hospital: emergency practice with paper, every quarter.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
