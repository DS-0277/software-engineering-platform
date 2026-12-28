window.LESSONS.push({
  id: 'release-tools',
  title: 'Choosing release tools',
  summary: 'Pipelines, app builders, feature flags.',
  sections: [
    {
      heading: 'Three jobs, often three tools',
      html: `
<ul><li><b>Run the pipeline:</b> GitHub Actions, GitLab CI, Jenkins</li><li><b>Build and send apps:</b> EAS for React Native, fastlane for everything with a store, or the pipeline itself</li><li><b>Switches:</b> a table of your own, or a service such as LaunchDarkly, Unleash (can run on your own server) or PostHog</li></ul>
<p>The most important question is the same as always: what have we got already, and who'll look after it?</p>
`
    },
    {
      heading: 'Look at the bill and at the keys',
      html: `
<ul><li>Machines for Mac cost many times as much as those for Linux. So build iOS only when something in the app has changed</li><li><b>Pin foreign building blocks</b> in the pipeline to an exact version (its long number), not to "latest". Whoever takes one over otherwise sits in the middle of your release</li><li>Give each job only the rights that it needs. The job that checks the format doesn't need the key for publishing</li><li>For signing in at the host, use short-lived tokens instead of a password that's lain there for years</li></ul>
`,
      tip: 'Try it out: can somebody who\'s been here for two weeks release a new version alone, just with the page of instructions? If not, you don\'t have a pipeline yet, you have a Jonas.'
    }
  ],
  exercises: [
    {
      id: 'release-tools-1',
      title: 'Which kind of switch?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Configuration', 'Feature flag', 'Neither'],
      items: [
      { text: 'The address of the payment service on staging', bucket: 'Configuration', why: 'Differs by place, not by person' },
      { text: 'The new calendar only for Fern & Field\'s people', bucket: 'Feature flag', why: 'Differs by person, disappears later' },
      { text: 'The price of a visit', bucket: 'Neither', why: 'Belongs in the database, Rosa wants to change it herself' },
      { text: '10 of 100 visitors see the short form', bucket: 'Feature flag', why: 'Try out, measure, clear away' },
      { text: 'How many photos are processed at the same time', bucket: 'Configuration', why: 'Something for Kofi' },
      { text: 'Whether Lena may see all photos', bucket: 'Neither', why: 'That\'s a right, not a switch' }
    ]
    }
  ],
  quiz: [
    { q: 'What did Little Oak look at first when choosing the pipeline?', options: ['Which one is the most famous', 'What has to be built, where the code is, and who\'d look after it', 'The logo'], answer: 1, explain: 'Three needs threw out four of six.' },
    { q: 'Why pin building blocks of a pipeline to an exact version?', options: ['So that nobody can slip foreign code into your release unnoticed', 'To make it faster', 'Because it looks tidy'], answer: 0, explain: 'The pipeline has the keys.' },
    { q: 'What happens to a feature flag when everybody has the new thing?', options: ['It stays there as a souvenir', 'It becomes a setting', 'It\'s removed, together with the old code'], answer: 2, explain: 'Old switches are hidden paths that nobody tests any more.' }
  ],
  project:
  {
    id: 'release-tools-p',
    title: 'Your release stack sheet',
    instructions: `<p>Choose the tools for releasing your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What has to be built, for which systems?', placeholder: '...', rows: 4 }, { label: '2. Which tool runs the pipeline? Two that you didn\'t take, and why not', placeholder: '...', rows: 4 }, { label: '3. What do you use for switches?', placeholder: '...', rows: 4 }, { label: '4. Which keys are there, and which job gets which one?', placeholder: '...', rows: 4 }, { label: '5. What does it cost per month, and who looks after it?', placeholder: '...', rows: 4 }],
    checklist: ['At least two people can release', 'Foreign building blocks have a fixed version', 'It fits the time that somebody really has'],
    model: `<p><b>Built:</b> a folder with Python files. Linux only.</p>
<p><b>Pipeline:</b> the one that belongs to our Git host. Not taken: Jenkins (server), by hand (last time I forgot a file).</p>
<p><b>Switches:</b> three lines in the file with the settings.</p>
<p><b>Keys:</b> none.</p>
<p><b>Cost:</b> $0, me, half an hour a month. Karl can do it too, he's tried.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
