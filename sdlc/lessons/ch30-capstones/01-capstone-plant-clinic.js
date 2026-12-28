window.LESSONS.push({
  id: 'capstone-plant-clinic',
  title: 'Plant Clinic, start to finish',
  summary: 'All six phases once more, this time without a hand to hold.',
  sections: [
    {
      heading: 'The task',
      html: `
<p>You go back to December 2026. The contract's on the table, Noor's fallen ill, and Mira asks: "Will you take over?" You already know how the story goes. Now <b>you</b> decide.</p>
<p>Plan about three hours for this project, preferably on two days. Four parts:</p>
<ol><li><b>Play it through:</b> twelve weeks of decisions, below</li><li><b>The scope</b> on one page, ready to be signed</li><li><b>The proof:</b> from wish to test</li><li><b>Your stack sheet</b>, defended against Kofi</li></ol>
`
    },
    {
      heading: 'How to judge yourself',
      html: `
<p>At the end, compare your papers with the chapters: scope with Chapter 4 and 7, the proof with Chapter 5 and 19, the stack sheet with Chapter 15. A finished piece of work passes if <b>a stranger could work with it</b> without asking you.</p>
`,
      tip: 'Do it on paper or in a document of your own that you keep. In Chapter 31, these papers turn into your portfolio.'
    }
  ],
  exercises: [
    {
      id: 'capstone-plant-clinic-1',
      title: 'The scope, ready to be signed',
      instructions: `<p>Write the page that you and Rosa sign. It has to survive the sentence "I thought that was included."</p>`,
      kind: 'doc',
      title: 'Scope: Plant Clinic, version 1',
facts: '<b>What you know</b><ul><li>Goal: at least <b>half</b> of the 12 lost calls a day disappear within three months.</li><li>In it: photo and answer within one working day, booking and free cancelling (24 hours), front desk with labels, phone app.</li><li>Not in it: chat, shop, AI recognition.</li><li>$48,000, start 11 January, live 3 May 2027.</li><li>Rosa accepts within 10 working days. Changes only in writing, with a price.</li></ul>',
parts: [
  { id: 'goal', label: '1. The goal, measurable', rows: 2, need: [[{ number: true }, 'A number'], [['call', 'booking', 'customers', 'photo'], 'Of what?'], [['month', 'week', 'by'], 'By when?']] },
  { id: 'in', label: '2. Included', rows: 3, need: [[['photo'], 'Photo and answer'], [['book', 'visit'], 'Booking'], [['desk', 'label'], 'The front desk'], [['app', 'phone'], 'The phone']] },
  { id: 'out', label: '3. Not included', rows: 2, need: [[['chat'], 'Chat'], [['shop'], 'Shop'], [['AI', 'recogni'], 'AI recognition']] },
  { id: 'accept', label: '4. When is it accepted?', rows: 2, need: [[['10', 'ten'], 'Within which time?'], [['test', 'example', 'criteria', 'check', 'list'], 'Checked against what?']] },
  { id: 'change', label: '5. Changes', rows: 2, need: [[['writing', 'written'], 'In writing'], [['price', 'cost', '$'], 'With a price'], [['date', 'time', 'days'], 'And what it does to the date']] },
  { id: 'money', label: '6. Money and dates', rows: 2, need: [[['48,000', '48.000', '48000'], 'The amount'], [['3 May', 'May 3'], 'The date']] }
],
check: ['No "etc.", "as usual" or "everything needed"', 'I would sign this if I were Rosa, and also if I were Mira'],
      solution: `goal: By 3 August, at most 6 calls a day are lost instead of 12.
in: Customers send a photo and get an answer within one working day. They can book a visit and cancel it. The front desk books visits and prints labels. All of this for customers on the web and in a phone app.
out: No chat, no shop, no recognition by AI. These can be ordered later as separate projects.
accept: Rosa checks it within 10 working days against the list of examples in the appendix. After that, it counts as accepted.
change: Each change is agreed on in writing beforehand, with its price and what it does to the date.
money: $48,000 in four payments. Start on 11 January, live on 3 May 2027.`
    },
    {
      id: 'capstone-plant-clinic-2',
      title: 'From wish to test',
      instructions: `<p>The contract, the stories and the tests are on the wall. Connect them. <b>One story has no test: mark it.</b> And one test belongs to nothing in the contract: leave it by itself.</p>`,
      kind: 'trace',
      cols: [['g', 'Contract'], ['s', 'Stories'], ['t', 'Tests']], can: ['link', 'mark'], question: 'Which story has no test?',
items: 'G1 | g | Answer within one working day | \nG2 | g | Cancel free of charge up to 24 h | \nG3 | g | Front desk with labels | \nS1 | s | Lena sees the oldest photo first | \nS2 | s | Karim cancels and gets his money | \nS3 | s | Paul prints a label without internet | \nT1 | t | Friday 17:50 becomes Saturday 17:50 | \nT2 | t | Exactly 24 h: $25 back | \nT3 | t | The chat window opens | ',
links: '',
      goals: [
      { t: 'Each part of the contract leads to its story', f: function (s, h) { return (h.linked('G1','S1') && h.linked('G2','S2') && h.linked('G3','S3')); } },
      { t: 'Two stories have their test', f: function (s, h) { return (h.linked('S1','T1') && h.linked('S2','T2')); } },
      { t: 'The chat test isn\'t connected with anything', f: function (s, h) { return (h.links === 5 && !h.back('T3').length); } },
      { t: 'The story without a test is marked', f: function (s, h) { return (h.marked.join() === 'S3'); } }
    ],
      solution: `link G1 S1
link G2 S2
link G3 S3
link S1 T1
link S2 T2
mark S3`
    }
  ],
  quiz: [
    { q: 'What\'s first in a new project?', options: ['The database', 'The design of all pages', 'Understanding the problem that hurts most, with the people who have it'], answer: 2, explain: 'Everything else follows from that.' },
    { q: 'What\'s a thin thread through the whole system good for?', options: ['The difficult connections show early, and there\'s something to show', 'It saves on the design', 'It replaces the tests'], answer: 0, explain: 'One photo, there and back, live.' },
    { q: '"One more small thing" comes in March. What\'s a good answer?', options: ['"Sure!"', '"That\'ll take so long and cost so much. Instead of what, or later?"', '"No."'], answer: 1, explain: 'The decision stays with the person who\'s paying, with all the facts.' }
  ],
  project:
  {
    id: 'capstone-plant-clinic-p',
    title: 'The defended stack sheet',
    instructions: `<p>Kofi reads your sheet. He has four hours a month, and he's allowed to ask "Why?" about every line.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Web, phone, desk, server, data, place: one line each with a reason', placeholder: '...', rows: 4 }, { label: '2. The strongest argument against each of the two most important choices', placeholder: '...', rows: 4 }, { label: '3. What does it cost per month at the start, and with ten times as many?', placeholder: '...', rows: 4 }, { label: '4. Which choice will be hard to undo? What\'s the plan B?', placeholder: '...', rows: 4 }, { label: '5. Three questions that Kofi will ask, with your answers', placeholder: '...', rows: 4 }, { label: '6. When will you look at the sheet again?', placeholder: '...', rows: 4 }],
    checklist: ['Each reason mentions a need of Fern & Field, not a fashion', 'Costs and care are in it, not only building', 'Somebody has asked me "Why?" three times', 'There\'s one choice where I would have liked something else'],
    model: `<p><b>Lines:</b> web: Next.js, because pages have to be quick on old phones and Priya knows it. Phone: Expo, because one team builds both. Desk: Tauri with SQLite, because of Paul's internet. Server: NestJS in modules, one language for everything. Data: PostgreSQL in the EU, money and appointments belong in tables. Place: containers run by somebody else, because of the four hours.</p>
<p><b>Against:</b> Next.js changes quickly, that costs about a day per quarter. Tauri: fewer people know it. We've got two days of trying it out and Electron as plan B.</p>
<p><b>Cost:</b> $97. With ten times as many, about $330, mostly for photos.</p>
<p><b>Hard to undo:</b> the database. Plan B: none needed, PostgreSQL is available everywhere. That's the reason for it.</p>
<p><b>Kofi:</b> "Who updates it?" A robot suggests, tests check, you press the button on Tuesdays. "What if you're all ill?" The page with the restart. "Why not Kubernetes?" Because you'd need forty hours.</p>
<p><b>Again:</b> 1 November, or if the bill goes over $150.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
