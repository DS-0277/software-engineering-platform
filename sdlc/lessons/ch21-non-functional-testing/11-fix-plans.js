window.LESSONS.push({
  id: 'fix-plans',
  title: 'Fix-it set: dangerous gaps',
  summary: 'Five test plans with dangerous gaps.',
  sections: [
    {
      heading: 'Which worry has no test?',
      html: `
<p>A test plan can be long and still have a hole. The quickest way of finding it: write the <b>worries</b> on the left, the <b>tests</b> on the right, and draw threads. A worry without a thread is a gap. A test without a worry is a waste of time.</p>
`,
      tip: 'Do the same with your own plan, on paper, in five minutes. There\'s nearly always something hanging in the air.'
    }
  ],
  exercises: [
    {
      id: 'fix-plans-1',
      title: 'Ticket 1: the concert tickets',
      instructions: `<p>On Friday at 10:00, tickets for a large concert go on sale. The plan contains four kinds of tests, but nobody has connected them to the worries. Link each worry with the test that answers it. <b>One worry stays without a test: mark it.</b></p>`,
      kind: 'trace',
      cols: [['w', 'Worries'], ['t', 'Tests']], can: ['link', 'mark'], question: 'Which worry has no test?',
items: 'W1 | w | 80,000 people at exactly 10:00 | From nearly nothing to everything, in one minute\nW2 | w | One seat is sold twice | Two people press at the same time\nW3 | w | The payment service fails | Then what?\nW4 | w | People over 70 can\'t manage it | Small text, a clock is running\nT1 | t | Spike test | From 100 to 80,000 in 60 seconds\nT2 | t | Integration test with two buyers | A real database\nT3 | t | Usability test | Five people, two of them over 70\nT4 | t | 300 unit tests for prices | All green',
      goals: [
      { t: 'Three worries are connected with the right test', f: function (s, h) { return (h.linked('W1','T1') && h.linked('W2','T2') && h.linked('W4','T3') && h.links === 3); } },
      { t: 'The worry without a test is marked', f: function (s, h) { return (h.marked.join() === 'W3'); } }
    ],
      ask: [
      { q: 'Which test is missing?', options: [['A test with 160,000 people', 'The amount is already covered.'], ['More unit tests for prices', 'There are 300 already.'], ['A reliability test: block the payment service and look at what buyers see', 'Do they keep their seat? Is there a clear sentence?']], answer: 2 }
    ],
      solution: `link W1 T1
link W2 T2
link W4 T3
mark W3`
    },
    {
      id: 'fix-plans-2',
      title: 'Ticket 2: the health diary',
      instructions: `<p>An app in which people write down their blood pressure. The plan has lots of load tests, for 40 users. Connect, and mark <b>the two worries without a test</b>.</p>`,
      kind: 'trace',
      cols: [['w', 'Worries'], ['t', 'Tests']], can: ['link', 'mark'], question: 'Which two worries has nobody thought of?',
items: 'W1 | w | Somebody sees another person\'s values | The worst thing here\nW2 | w | The doctor\'s export calculates the average wrongly | 128 or 182?\nW3 | w | After losing the phone, everything is gone | Three years of values\nW4 | w | 40 users at once | More than there are\nT1 | t | Load test with 5,000 users | Impressive\nT2 | t | Unit tests for the export | 24 of them\nT3 | t | Stress test up to 20,000 | Even more impressive',
      goals: [
      { t: 'The export and the 40 users are connected with their tests', f: function (s, h) { return (h.linked('W2','T2') && (h.linked('W4','T1') || h.linked('W4','T3')) && !h.linked('W1','T1') && !h.linked('W1','T3') && !h.linked('W3','T1') && !h.linked('W3','T3')); } },
      { t: 'The two dangerous gaps are marked', f: function (s, h) { return (h.marked.join() === 'W1,W3'); } }
    ],
      ask: [
      { q: 'What do you do with the stress test up to 20,000?', options: [['Extend it to 50,000', 'Why not a million?'], ['Keep it, better safe than sorry', 'Safe against what?'], ['Cut it, and use the time for the rights table and a restore', '40 users, but very private data.']], answer: 2 }
    ],
      solution: `link W2 T2
link W4 T1
mark W1, W3`
    },
    {
      id: 'fix-plans-3',
      title: 'Ticket 3: the ticket machine',
      instructions: `<p>A machine at the station, day and night, for years. The team has tested it for one afternoon. Connect, and mark the <b>two</b> worries that one afternoon can't show.</p>`,
      kind: 'trace',
      cols: [['w', 'Worries'], ['t', 'Tests']], can: ['link', 'mark'], question: 'What can\'t be seen in one afternoon?',
items: 'W1 | w | Wrong price for a return ticket | Every tariff\nW2 | w | After three weeks it becomes slow | Nobody restarts it\nW3 | w | A power cut in the middle of paying | Is the money gone?\nW4 | w | In a wheelchair, you can\'t reach the button | And with gloves?\nT1 | t | Unit tests with all tariffs | 480 cases\nT2 | t | Try-out with eight passengers | Two of them in a wheelchair',
      goals: [
      { t: 'Prices and use are connected', f: function (s, h) { return (h.linked('W1','T1') && h.linked('W4','T2') && h.links === 2); } },
      { t: 'The two gaps are marked', f: function (s, h) { return (h.marked.join() === 'W2,W3'); } }
    ],
      ask: [
      { q: 'Which two tests do you suggest?', options: [['Two more afternoons', 'They show the same as the first.'], ['Load and spike', 'One passenger at a time.'], ['An endurance test over a week, and a reliability test with the plug pulled', 'Slow growth and sudden breaks.']], answer: 2 }
    ],
      solution: `link W1 T1
link W4 T2
mark W2, W3`
    },
    {
      id: 'fix-plans-4',
      title: 'Ticket 4: a good number, a bad promise',
      instructions: `<p>The shop's page "is fast: 0.4 seconds on average". Three measurements were taken. Connect each <b>question</b> with the measurement that answers it, and mark the measurement that answers <b>none</b> of them.</p>`,
      kind: 'trace',
      cols: [['w', 'Questions'], ['t', 'Measurements']], can: ['link', 'mark'], question: 'Which measurement helps nobody?',
items: 'Q1 | w | How is it for 95 of 100 customers? | That was the promise\nQ2 | w | How is it on a phone in a mobile network? | 70% of the customers\nQ3 | w | How many see an error? | With 200 visitors\nM1 | t | Average on the developer\'s computer | 0.4 seconds, one visitor\nM2 | t | p95 with 200 visitors | 3.8 seconds\nM3 | t | Lighthouse with a slowed-down phone | 6.1 seconds until something can be seen\nM4 | t | Error rate with 200 visitors | 2.4%',
      goals: [
      { t: 'Each question has its measurement', f: function (s, h) { return (h.linked('Q1','M2') && h.linked('Q2','M3') && h.linked('Q3','M4') && h.links === 3); } },
      { t: 'The number that helps nobody is marked', f: function (s, h) { return (h.marked.join() === 'M1'); } }
    ],
      solution: `link Q1 M2
link Q2 M3
link Q3 M4
mark M1`
    },
    {
      id: 'fix-plans-5',
      title: 'Ticket 5: everything tested, nobody asked',
      instructions: `<p>A school app. The plan is long and full of threads, and yet two threads are <b>wrong</b>: the test doesn't answer the worry at all. Cut these two, and then connect the worries with what really fits.</p>`,
      kind: 'trace',
      cols: [['w', 'Worries'], ['t', 'Tests']], can: ['link'],
items: 'W1 | w | Parents see the marks of other children | Rights\nW2 | w | Blind pupils can\'t hand in homework | Accessibility\nW3 | w | Sunday, 20:00: everybody uploads at once | A rush\nT1 | t | Package scan, every day | Known holes in packages\nT2 | t | Lighthouse shows 100 points | An automatic check\nT3 | t | Rights table: parent A asks for child B | Every "no"\nT4 | t | Two blind pupils hand something in | With their own screen reader\nT5 | t | Load and spike test, Sunday evening | 900 uploads in 10 minutes',
links: 'W1 T1, W2 T2, W3 T5',
      goals: [
      { t: 'The two threads that don\'t fit are cut', f: function (s, h) { return (!h.linked('W1','T1') && !h.linked('W2','T2')); } },
      { t: 'Each worry has a test that really answers it', f: function (s, h) { return (h.linked('W1','T3') && h.linked('W2','T4') && h.linked('W3','T5')); } }
    ],
      ask: [
      { q: 'Are the package scan and Lighthouse useless, then?', options: [['No, they\'re good. They just don\'t answer these two worries', 'A test can be good and still be the wrong one.'], ['No, they\'re the most important ones', 'Then the parents still see the marks.'], ['Yes, away with them', 'They still find something.']], answer: 0 }
    ],
      solution: `unlink W1 T1
unlink W2 T2
link W1 T3
link W2 T4`
    }
  ],
  quiz: [
    { q: 'How do you recognise a gap in a test plan?', options: ['It\'s too short', 'A worry that no test is connected with', 'It has no pictures'], answer: 1, explain: 'Draw threads between worries and tests.' },
    { q: 'What does a test without a worry mean?', options: ['Time that would be better spent elsewhere', 'Special quality', 'Nothing'], answer: 0, explain: 'Ask what would be different if it turned red.' },
    { q: 'Which test fits "After three weeks it becomes slow"?', options: ['Spike test', 'Unit test', 'Endurance test'], answer: 2, explain: 'Some faults need time.' }
  ],
  project:
  {
    id: 'fix-plans-p',
    title: 'Threads for your own plan',
    instructions: `<p>Draw worries and tests for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Six worries, the worst at the top', placeholder: '...', rows: 4 }, { label: '2. The tests that exist', placeholder: '...', rows: 4 }, { label: '3. Which worry has no thread?', placeholder: '...', rows: 4 }, { label: '4. Which test has no worry?', placeholder: '...', rows: 4 }, { label: '5. What do you change this week?', placeholder: '...', rows: 4 }],
    checklist: ['The worst worry has a thread', 'A test has been cut or questioned', 'For each thread I can say what the test would show'],
    model: `<p><b>Worries:</b> addresses visible, tool lent twice, reminder wrong, older people, host gone, chainsaw without a course.</p>
<p><b>Tests:</b> 40 unit, 5 with a database, 4 in the browser.</p>
<p><b>No thread:</b> older people. Host gone.</p>
<p><b>No worry:</b> a load test that Tom had made for fun.</p>
<p><b>This week:</b> Ana's neighbour (79) borrows a ladder. And on Sunday the restore.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
