window.LESSONS.push({
  id: 'clinic-hosting',
  title: 'Plant Clinic\'s hosting',
  summary: 'Making and recording the decision.',
  sections: [
    {
      heading: 'The whole picture',
      html: `
<p>Now the last large piece of the stack is there:</p>
<ul><li><b>Application and worker:</b> as containers, run for us, in an EU region</li><li><b>PostgreSQL:</b> managed by the same host</li><li><b>Photos:</b> object storage, same region</li><li><b>Payments, email:</b> bought, each behind a thin layer of our own</li><li><b>Sign-in:</b> customers get a link by email or a passkey, the staff an account with a second factor, with an open-source building block</li><li><b>Being told when something is down:</b> from another company. Otherwise the alarm fails together with the system.</li><li><b>AI:</b> not in the first version</li></ul>
<p>Running costs: containers $40, database $30, photos $2, email $15, monitoring $10. Together <b>$97 a month</b>. Rosa agreed to 150.</p>
`,
      tip: 'Try out the move once <b>before</b> the start, when nobody is using it yet. Afterwards, "we could leave at any time" is a fact and not a hope.'
    }
  ],
  exercises: [
    {
      id: 'clinic-hosting-1',
      title: 'Decision four: the hosting',
      instructions: `<p>Write the record, so that Kofi's replacement understands it too.</p>`,
      kind: 'doc',
      title: 'Decision 10: where it runs',
facts: '<ul><li>Kofi has <b>4 hours a month</b>. Budget <b>$150 a month</b>, planned $97.</li><li>Containers and PostgreSQL run by the host, EU region.</li><li>Looked at: a rented server ($12, but updates and nights are ours), Kubernetes (far too large), a ready platform (just as good, $25 more).</li><li>Monitoring from <b>another</b> company.</li><li>Leaving: containers, ordinary PostgreSQL, everything set up from files. Tried out: moving took <b>1 day</b>.</li><li>All accounts belong to Fern & Field. Warning at $120.</li></ul>',
parts: [
  { id: 'ctx', label: 'Situation', rows: 2, need: [[{ all: ['kofi', '4'] }, 'Who looks after it, with how much time'], [{ money: true }, 'The budget']] },
  { id: 'dec', label: 'Decision', rows: 3, need: [[['container'], 'How the application runs'], [['eu', 'europe'], 'Where'], [['monitoring', 'alarm', 'told'], 'Who raises the alarm']] },
  { id: 'alt', label: 'Also looked at', rows: 2, need: [[['server', 'kubernetes', 'platform'], 'At least one other way'], [['but', 'because', 'too', 'more'], 'With a reason']] },
  { id: 'exit', label: 'How we could leave again', rows: 2, need: [[['container', 'postgresql', 'files', 'export'], 'What makes it possible'], [{ number: true }, 'How long it takes']] },
  { id: 'who', label: 'Whose accounts are they, and what guards the bill?', rows: 2, need: [[['fern & field', 'client', 'rosa'], 'The owner'], [{ all: ['120'] }, 'The warning']] }
],
      solution: `ctx: Kofi looks after it alone and has 4 hours a month. The budget is $150 a month.
dec: The application and the worker run as containers with a host in the EU, PostgreSQL is managed there too. The monitoring comes from another company.
alt: A rented server would only cost $12, but updates and nights would be ours. Kubernetes is far too large for one application.
exit: Containers, ordinary PostgreSQL and a setup from files. We tried it out: moving to another host took 1 day.
who: All accounts belong to Fern & Field. At $120 a month, a warning goes to Kofi and Rosa.`
    },
    {
      id: 'clinic-hosting-2',
      title: 'Belongs with the same host?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The same host', 'Somewhere else'],
      items: [
      { text: 'Application and database', bucket: 'The same host', why: 'Close together, quick, one bill.' },
      { text: 'The alarm when everything is down', bucket: 'Somewhere else', why: 'Otherwise it goes down as well.' },
      { text: 'A second copy of the backup', bucket: 'Somewhere else', why: 'In case the account is locked one day.' },
      { text: 'The worker', bucket: 'The same host', why: 'It constantly talks to the database.' },
      { text: 'The photos', bucket: 'The same host', why: 'Same region, short ways.' },
      { text: 'The list of telephone numbers for emergencies', bucket: 'Somewhere else', why: 'On paper, on the wall. Really.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why does the monitoring come from another company?', options: ['It\'s cheaper', 'So that it can still raise the alarm when our host is down', 'Because of the law'], answer: 1, explain: 'An alarm that fails together with the house isn\'t one.' },
    { q: 'What is a good sign that you could really leave?', options: ['You\'ve tried it out', 'It\'s in the contract', 'You don\'t want to leave'], answer: 0, explain: '"Moving took one day" is a fact.' },
    { q: 'Who do the accounts belong to?', options: ['Kofi', 'The studio', 'The client, Fern & Field'], answer: 2, explain: 'As agreed in Lesson 7.6.' }
  ],
  project:
  {
    id: 'clinic-hosting-p',
    title: 'Your decision four',
    instructions: `<p>Write the record for the hosting of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Situation: load, budget, who looks after it?', placeholder: '...', rows: 4 }, { label: '2. Decision, with place and costs', placeholder: '...', rows: 4 }, { label: '3. Also looked at', placeholder: '...', rows: 4 }, { label: '4. How would you leave again?', placeholder: '...', rows: 4 }, { label: '5. Whose accounts, and what guards the bill?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody with a name looks after it', 'The alarm comes from elsewhere', 'Leaving is a plan and not a hope'],
    model: `<p><b>Tool library:</b> 40 requests an hour, $30 a month, Ana with two hours.</p>
<p><b>Decision:</b> a ready platform in the EU, $14, the SQLite file on a disk there, copied to another company every night. A free service checks every five minutes whether the page answers.</p>
<p><b>Also looked at:</b> a server under the stairs. Free, but Ana's cat lives there.</p>
<p><b>Leaving:</b> the code and one file. An evening.</p>
<p><b>Accounts:</b> belong to the club, not to Ana. The password is in the safe. Ceiling: $30.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
