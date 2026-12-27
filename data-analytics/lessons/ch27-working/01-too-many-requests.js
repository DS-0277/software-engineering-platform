window.LESSONS.push({
  id: 'too-many-requests',
  title: 'Too many requests',
  summary: 'Ordering work, quick answers, self-service.',
  sections: [
    {
      heading: 'Monday, 9 o\'clock',
      html: `
<p>Rosa would like the half-year by tomorrow. Omar needs "just quickly" a list. Ida asks whether her campaign worked, Tess can't find a number, Milo says the dashboard is broken. All of them write "urgent". It's 9:05.</p>
<p>Whoever simply begins at the top is working for the one who wrote last. You need an order that you can explain.</p>
`
    },
    {
      heading: 'Two questions sort nearly everything',
      html: `
<ol><li><b>What happens if I don't do it today?</b> Something breaks, money is lost, a date passes? Or is somebody just curious?</li><li><b>Which decision depends on it, and how large is it?</b></li></ol>
<p>And then: <b>how long does it take?</b> Something important that takes five minutes comes first. Something unimportant that takes two days comes ... perhaps never.</p>
<div class="tbl"><table><tr><th></th><th>Large decision</th><th>Small one or none</th></tr><tr><td><b>Today</b></td><td>do it now</td><td>short answer in five minutes</td></tr><tr><td><b>Can wait</b></td><td>plan a fixed time for it</td><td>say no, or let them help themselves</td></tr></table></div>
`
    },
    {
      heading: 'Asking back saves days',
      html: `
<p>"I need all sales data of the last three years in Excel." Don't build it. Ask: <b>"What are you going to do with it?"</b> In half of all cases, it turns out: one number is enough, or a report has long existed.</p>
<p>Good questions in return:</p>
<ul><li>"Which decision is it for, and when does it fall?"</li><li>"Is an estimate enough, or must it be exact?" (ten minutes or two days)</li><li>"What would you do if the number were 10? And if it were 100?"</li></ul>
`
    },
    {
      heading: 'Quick answers',
      html: `
<p>A rough number now is often worth more than an exact one next week. But mark it: <b>"Roughly, from my head: about $18,000. Exact tomorrow, if you need it."</b> Whoever hears "roughly" won't write it in a contract. You hope. So write it down.</p>
`
    },
    {
      heading: 'Self-service',
      html: `
<p>If the same question comes for the third time, don't answer it a third time. Build something that answers it: a page, a filter, a subscription every Monday. And show the person <b>once</b> where it is.</p>
<p>But self-service needs care: names that people understand, one definition, someone who can be asked. A page with 60 fields and the sentence "just click around a bit" isn't help.</p>
`,
      tip: 'Keep a visible list: what are you working on, what comes next, what is waiting. If Omar\'s wish pushes Ida\'s down, let <b>the two of them</b> see it. Then you don\'t have to decide alone.'
    }
  ],
  exercises: [
    {
      id: 'too-many-requests-1',
      title: 'Your Monday',
      instructions: `<p>Bring it into a sensible order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The refresh failed last night: write "numbers from yesterday" on the page (2 minutes)', 'Rosa\'s number for the bank, appointment at 11 (20 minutes)', 'Tell Omar and Ida when they can expect something (5 minutes)', 'The reason for the failed refresh (1 hour)', 'Ida\'s campaign, with a proper comparison (half a day)', 'Nicer colours for the stock page (some time)']
    },
    {
      id: 'too-many-requests-2',
      title: '"Just quickly"',
      instructions: `<p>Omar: "Can you just quickly send me a list of all products with everything you have?" What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Please fill in the request form."', why: 'For a colleague at the next table?' },
      { text: '"Gladly!" and you export 40 columns', why: 'He opens it once.' },
      { text: '"No time."', why: 'He builds his own list, with his own definitions.' },
      { text: '"Gladly. What do you want to decide with it?"', why: 'He wants to know which pots to reorder. That\'s one page with ten lines.' }
    ],
      answer: 3,
      explain: 'One question saves you 39 columns.'
    }
  ],
  quiz: [
    { q: 'What do you ask first about an unclear request?', options: ['How many columns?', 'What will be decided with it, and when?', 'Which colour?', 'Who else wants it?'], answer: 1, explain: 'The answer decides whether it takes five minutes or five days.' },
    { q: 'The same question comes for the third time. What do you do?', options: ['Answer faster', 'Build something with which the person can find the answer', 'Ignore it', 'Raise the price'], answer: 1, explain: 'And show once where it is.' },
    { q: 'How do you give a rough number?', options: ['As if it were exact', 'Not at all', 'With the word "roughly", in writing, and an offer to make it exact', 'With four decimals'], answer: 2, explain: 'Otherwise it will be in a contract tomorrow.' }
  ],
  project:
  {
    id: 'too-many-requests-p',
    title: 'A no that helps',
    instructions: `<p>Ida wants a completely new marketing dashboard by Friday. You know: it takes two weeks, and three of the eight charts already exist. Rosa's half-year has priority.</p>
<p>Write to her.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your answer', placeholder: '...', rows: 4 }, { label: 'What does she get by Friday?', placeholder: '...', rows: 4 }, { label: 'What do you ask?', placeholder: '...', rows: 4 }, { label: 'Who decides if she insists?', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence isn\'t a bare no', 'There is something useful by Friday', 'It says why something else comes first', 'The choice between the two is made by the right person'],
    model: `<p>"Hi Ida, I'd like to build this with you. By Friday I can't manage all of it: until Thursday, I'm working on the half-year for the bank.</p>
<p>What's possible: three of your eight charts already exist (link). I'll put them on a page for you by Friday noon. The rest will take about two weeks from Monday.</p>
<p>Can you tell me which <b>one</b> decision you want to make with it next? Then I'll begin there. If it has to come before the half-year, let's ask Rosa briefly, together."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
