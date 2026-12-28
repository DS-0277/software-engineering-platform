window.LESSONS.push({
  id: 'app-stores',
  title: 'Releasing to the app stores',
  summary: 'A gatekeeper in between, no quick way back, and phones that never update.',
  sections: [
    {
      heading: 'What\'s different here?',
      html: `
<p>On the web, you're the boss: publish, look, back again in four minutes. With apps, there are three differences:</p>
<ol><li><b>Somebody checks.</b> Apple and Google look at every new version. Often it's done in a day, sometimes it takes a week or more, and nobody can promise you.</li><li><b>There's no real way back.</b> Whoever has the faulty version keeps it until a new one arrives. You can stop it spreading, and send out a repaired version with a higher number.</li><li><b>Old versions live on.</b> In November, somebody's still using the one from May.</li></ol>
<p>So you need: switches that you can turn off <b>from the server</b>, an API that still understands old versions, and a page saying "Please update" that's already in the very first version.</p>
`
    },
    {
      heading: 'What the stores want',
      html: `
<p>Checked in December 2026. These rules change every year, so look them up again before each project.</p>
<div class="tbl"><table><tr><th>App Store (Apple)</th><th>Google Play</th></tr></table></div>
<p>Account | $99 a year | $25 once Signing | Certificate and profile from Apple | Key for uploading, Google signs for the customers Must be built with | Xcode 26 or newer | Target API 36 for new apps and updates Privacy | Labels: what do you collect, what for? | "Data safety", and a way to delete the account Trying out beforehand | TestFlight | Internal, closed and open tests Step by step | In 7 days: 1, 2, 5, 10, 20, 50, 100%, can be paused for up to 30 days | Any percentage you like, can be halted. Not for the very first version Accounts belong to | <b>The client</b>, not to the studio | The same</p>
<p><b>New private accounts at Google</b> first have to run a closed test with a group of testers for two weeks. That's something you want to know in February, not on 1 May.</p>
`,
      tip: 'Submit an empty version in the <b>first month</b>: a page that says "Coming in May". Then accounts, certificates, contracts and tax forms are done before anybody\'s in a hurry.'
    }
  ],
  exercises: [
    {
      id: 'app-stores-1',
      title: 'Mira asks who should open the developer accounts',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Little Oak, we\'ve got one already', why: 'If Fern & Field changes studio one day, it has to move the app. That\'s possible, but tedious.' },
      { text: 'Fern & Field, with Little Oak invited as a developer', why: 'Their app, their reviews, their income. As agreed (Decision 10).' },
      { text: 'Jonas privately, it\'s quicker', why: 'And when Jonas leaves?' },
      { text: 'It doesn\'t matter', why: 'The name is printed under the app in the store.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'A faulty app version is out. What can you do at once?', options: ['Halt the rollout and switch the faulty part off from the server', 'Delete it from all phones', 'Install the old version on all phones'], answer: 0, explain: 'There\'s no real way back, only forward.' },
    { q: 'Your app\'s been rejected. What do you do first?', options: ['Submit the same again', 'Read the reasons like a bug report and check what the tester saw', 'Change the name of the app'], answer: 1, explain: 'Often it\'s only a demo account that\'s missing.' },
    { q: 'Whose name should be on the developer account?', options: ['That of the person who has time', 'The studio\'s, always', 'The client\'s'], answer: 2, explain: 'Their app, their reviews, their income.' }
  ],
  project:
  {
    id: 'app-stores-p',
    title: 'Ready for the gatekeeper',
    instructions: `<p>Make a list for submitting an app: yours, or one that you use.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who does the account belong to?', placeholder: '...', rows: 4 }, { label: '2. How does a tester get in?', placeholder: '...', rows: 4 }, { label: '3. Which data are collected, what for, and how do you delete them?', placeholder: '...', rows: 4 }, { label: '4. What can you switch off from the server?', placeholder: '...', rows: 4 }, { label: '5. Your timetable: submit when, how many days in hand?', placeholder: '...', rows: 4 }],
    checklist: ['The rules have been looked up now, not remembered', 'At least a week in hand', 'The message "Please update" is in the first version'],
    model: `<p>We don't have an app. I've thought it through for an app for the tool library.</p>
<p><b>Account:</b> the association, not me.</p>
<p><b>Tester:</b> demo account "Test", three invented tools.</p>
<p><b>Data:</b> name, telephone. Deleting: button in the profile, open loans have to be finished first.</p>
<p><b>Switch off:</b> reservations.</p>
<p><b>Timetable:</b> submit on 1 March, open on 1 April. An empty version already in January.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
