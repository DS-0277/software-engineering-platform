window.LESSONS.push({
  id: 'acceptance-testing',
  title: 'Acceptance testing',
  summary: 'User acceptance, alpha and beta tests, linked to the signed agreement.',
  sections: [
    {
      heading: 'The clinic says yes, or no',
      html: `
<p>All the tests so far were done by us. Now it's the client's turn: <b>does it do what we agreed on, and can we work with it?</b> That's called <b>user acceptance testing</b> (UAT).</p>
<p>It isn't a formality. In the contract (Lesson 7.8) it says: acceptance starts the warranty, and the last payment. So <b>before</b> the test it has to be clear what counts:</p>
<ul><li><b>Which cases?</b> Rosa's 20 examples from the requirements</li><li><b>Who tests?</b> Paul, Lena, Rosa. Not us.</li><li><b>Where?</b> Staging, with invented customers and the real label printer</li><li><b>When is it accepted?</b> All 20 done, no serious fault. Small ones go on a list with a date.</li></ul>
`
    },
    {
      heading: 'Alpha and beta',
      html: `
<ul><li><b>Alpha test:</b> inside, with people from your own company or the client who didn't build it</li><li><b>Beta test:</b> outside, with real customers who know that it isn't finished. For three weeks, 40 customers of Fern & Field get the app before the others.</li></ul>
<p>For a beta you need: a clear end, an easy way to report ("shake the phone"), somebody who answers, and courage to change something because of it. Apple's TestFlight and test tracks at Google Play are made for it.</p>
`,
      tip: 'Choose beta testers who are different from you: Mr. Okafor with his 81 years finds more than ten developers.'
    }
  ],
  exercises: [
    {
      id: 'acceptance-testing-1',
      title: 'Acceptance or something else?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Acceptance', 'Beta', 'Alpha'],
      items: [
      { text: 'Rosa goes through her 20 examples', bucket: 'Acceptance', why: 'The client checks what was agreed.' },
      { text: '40 customers use the app at home for three weeks', bucket: 'Beta', why: 'Real life, before the start.' },
      { text: 'Hana and Omar try it out in the office', bucket: 'Alpha', why: 'Inside, but not the builders.' },
      { text: '"Shake the phone and tell us"', bucket: 'Beta', why: 'Feedback from outside.' },
      { text: 'Paul prints 30 labels and signs off case 9', bucket: 'Acceptance', why: 'With a result that counts.' },
      { text: 'The whole studio books something on Friday afternoon', bucket: 'Alpha', why: 'Among ourselves.' }
    ]
    }
  ],
  quiz: [
    { q: 'Who does the acceptance testing?', options: ['The developers', 'The client and the people who will work with it', 'Nobody, it\'s only a signature'], answer: 1, explain: 'Does it do what was agreed, and can we work with it?' },
    { q: 'During the acceptance, Lena has a new wish. Where does it belong?', options: ['On a list of its own, separate from the faults', 'With the faults', 'Nowhere'], answer: 0, explain: 'A wish isn\'t a reason to refuse the acceptance.' },
    { q: 'What\'s the difference between alpha and beta?', options: ['Beta is better', 'Alpha is for phones', 'Alpha is tested inside, beta outside with real customers'], answer: 2, explain: 'And both have an end and a way to report.' }
  ],
  project:
  {
    id: 'acceptance-testing-p',
    title: 'Your acceptance',
    instructions: `<p>Prepare the acceptance for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who accepts it? (not you)', placeholder: '...', rows: 4 }, { label: '2. Five cases with an expected result', placeholder: '...', rows: 4 }, { label: '3. When is it accepted, when isn\'t it?', placeholder: '...', rows: 4 }, { label: '4. What happens to wishes, what to small faults?', placeholder: '...', rows: 4 }, { label: '5. Would a beta test be worth it? With whom?', placeholder: '...', rows: 4 }],
    checklist: ['The cases come from what was agreed', 'The people who\'ll work with it are testing', 'There\'s a sentence for the signature'],
    model: `<p><b>Who:</b> Ana and two members of the board.</p>
<p><b>Cases:</b> borrow a drill. Return it late: fine 50 cents. Reserve for Saturday. Chainsaw without a course: refused. Reminder arrives.</p>
<p><b>Accepted:</b> all five passed, on Ana's own phone.</p>
<p><b>Wishes:</b> separate list for the meeting in May. Small faults: with a date.</p>
<p><b>Beta:</b> yes, eight members, two weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
