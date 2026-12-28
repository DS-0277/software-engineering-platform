window.LESSONS.push({
  id: 'go-or-no-go',
  title: 'Go or no-go',
  summary: 'The tests are finished. Now somebody has to decide.',
  sections: [
    {
      heading: 'Tests don\'t decide',
      html: `
<p>On 27 April, everybody's at the table. The tests don't say "go". They say what's known. People decide, and it should be the person who carries the risk: here, that's Rosa.</p>
<p>What she needs fits on one page:</p>
<ul><li><b>What was tested</b>, and what wasn't</li><li><b>What's still open</b>, and what it means for people, not for the code</li><li><b>What we recommend</b>, and why</li><li><b>How we get back</b> if it goes wrong</li><li><b>Who's there</b> on the day</li></ul>
<p>There are more than two answers: <i>go</i>, <i>go, but without phone payment</i>, <i>go for 50 customers first</i>, <i>not yet, because of this one thing, until Wednesday</i>.</p>
`
    },
    {
      heading: 'Bad reasons for go',
      html: `
<ul><li>"It's already in the newspaper."</li><li>"We've worked so hard."</li><li>"It'll be fine."</li><li>"All tests are green." Which ones? And what didn't they look at?</li></ul>
<p>A <b>no-go</b> isn't a failure. It costs days. The wrong go costs trust. But "we'd rather wait until everything's perfect" is also a risk: the fair is on 8 May, and there won't be another one until next year.</p>
<p>Write down who decided what, with which open points. Not to have somebody to blame, but because in June nobody will remember.</p>
`,
      tip: 'Agree on the conditions <b>beforehand</b>, in the test plan: "No open fault of severity 1 or 2, restore tried, way back tried." On the last evening, everybody finds good reasons for making an exception.'
    }
  ],
  exercises: [
    {
      id: 'go-or-no-go-1',
      title: 'One page for Rosa',
      instructions: `<p>Write the page that Rosa needs for deciding.</p>`,
      kind: 'doc',
      title: 'Plant Clinic, first version: may it go live?',
facts: '<b>State of 30 April</b><ul><li>24 risk tests: 23 passed. The one that failed: on very old phones (Android 11), the photo takes 20 seconds.</li><li>No open fault of severity 1 or 2. Five small ones, known to Rosa.</li><li>Not tested: more than 500 visitors at the same time.</li><li>Restoring the backup: 48 minutes. The way back to the old page: 4 minutes, tried on 29 April.</li><li>Kofi and Priya are there on 3 May from 8:00 to 18:00.</li></ul>',
parts: [
  { id: 'say', label: '1. Our recommendation', hint: 'One sentence. Go, no-go, or go with a condition?', rows: 2, need: [[['go', 'recommend', 'live'], 'A clear recommendation'], [['3 May', 'May 3'], 'The date']] },
  { id: 'did', label: '2. What we tested', rows: 2, need: [[['23', '24'], 'The number of risk tests']] },
  { id: 'not', label: '3. What we didn\'t test, or what isn\'t good yet', hint: 'What does it mean for people?', rows: 3, need: [[['500'], 'What wasn\'t tested'], [['20 seconds', 'old phone', 'Android 11'], 'What failed']] },
  { id: 'back', label: '4. If it goes wrong', rows: 2, need: [[{ number: true }, 'How many minutes?'], [['back', 'old page'], 'The way back']] },
  { id: 'who', label: '5. Who\'s there, who decides', rows: 2, need: [[{ all: [['Kofi'], ['Priya']] }, 'Who\'s there'], [['Rosa'], 'Who decides']] }
],
check: ['Rosa can decide without asking a developer', 'The bad news is just as easy to find as the good news'],
      solution: `say: We recommend: go on 3 May, with a note for people with very old phones.
did: 23 of the 24 risk tests passed, no serious fault is open, and Rosa knows the five small ones.
not: We haven't tested more than 500 visitors at the same time. On old phones with Android 11, a photo takes 20 seconds. It arrives, but people have to be patient.
back: We can go back to the old page in 4 minutes. We tried that on 29 April. Restoring all data takes 48 minutes.
who: Kofi and Priya are there from 8:00 to 18:00. Rosa decides.`
    },
    {
      id: 'go-or-no-go-2',
      title: '2 May, 17:00',
      instructions: `<p>Elif finds this: whoever pays with a voucher sometimes gets it back twice. It happens once in about 50 bookings.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Repair it quickly tonight and publish it untested', why: 'Repairs at 23:00 are the most dangerous ones of all.' },
      { text: 'No-go, everything\'s postponed by two weeks', why: 'For a fault in one single corner?' },
      { text: 'Go, but switch vouchers off for the first week, and tell Rosa now', why: 'The switch from Chapter 16 pays off. A person pays $5 more or gets the voucher later.' },
      { text: 'Go, and say nothing', why: 'Rosa will see it in the accounts. And then she\'ll wonder what else.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Who should decide about the start?', options: ['The tests', 'The tester alone', 'The person who carries the risk, with the facts from the team'], answer: 2, explain: 'Testers deliver what\'s known. They aren\'t the police.' },
    { q: 'When do you agree on the conditions?', options: ['Before the tests, when nobody\'s in a hurry', 'On the last evening', 'After the release'], answer: 0, explain: 'On the last evening, everything seems like a small exception.' },
    { q: 'What\'s often better than "go" or "no-go"?', options: ['Tossing a coin', 'Go, with one part switched off or for a few customers first', 'Asking next month'], answer: 1, explain: 'Small steps limit the damage.' }
  ],
  project:
  {
    id: 'go-or-no-go-p',
    title: 'Your conditions',
    instructions: `<p>Write down when your product may go out, before you're in a hurry.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Up to six conditions that anybody can check', placeholder: '...', rows: 4 }, { label: '2. Who decides? Who may say "stop"?', placeholder: '...', rows: 4 }, { label: '3. What could be switched off so that the rest can go out?', placeholder: '...', rows: 4 }, { label: '4. How do you get back, and when did you last try it?', placeholder: '...', rows: 4 }, { label: '5. Where\'s the decision written down?', placeholder: '...', rows: 4 }],
    checklist: ['Every condition can be answered with yes or no', 'Somebody may say "stop" without having to be afraid', 'The way back has been tried out'],
    model: `<p><b>Conditions:</b> no open fault with data loss. Ana has tried it for a day. The copy from last night can be opened. The old program still starts.</p>
<p><b>Decides:</b> Ana. Everybody may say "stop", including Karl.</p>
<p><b>Switch off:</b> reminders by email. Then we'll phone.</p>
<p><b>Back:</b> the old program is still on the second laptop. Tried last Friday, 10 minutes.</p>
<p><b>Written down:</b> in the blue folder, with a date and two signatures.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
