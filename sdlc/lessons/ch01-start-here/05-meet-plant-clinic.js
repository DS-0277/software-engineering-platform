window.LESSONS.push({
  id: 'meet-plant-clinic',
  title: 'Meet Plant Clinic',
  summary: 'The product, its people, and the stack sheet that you\'ll fill through the whole course.',
  sections: [
    {
      heading: 'The client',
      html: `
<p><b>Fern & Field</b> sells plants in three shops. Behind the shop on Mill Lane there is a room with a big window: the <b>plant clinic</b>. Lena, the plant doctor, looks at sick plants there from Tuesday to Saturday. Paul sits at the front desk.</p>
<p>Today everything runs on paper, phone and email. About twelve calls a day. One booking in ten is lost or stands there twice. People describe their plants on the phone: "It has spots. Brown ones. Well, yellowish."</p>
<p>Rosa, who owns the company, wants to change that. She has asked a small studio for help: <b>Little Oak Studio</b>. You started there this week.</p>
`
    },
    {
      heading: 'What it should do',
      html: `
<ul><li>Customers send a <b>photo</b> and get a first answer within one working day, for free.</li><li>They can <b>book a visit</b> of 20 minutes and <b>pay</b> $25 by card.</li><li>Customers use a web page or a phone app. Paul uses a program on the computer at the front desk.</li></ul>
<p>The budget is $48,000. The first version should be ready on 3 May 2027, a few days before the plant fair. Work starts on 11 January.</p>
`
    },
    {
      heading: 'Your stack sheet',
      html: `
<p>A <b>stack</b> is the set of technologies a product is made of, together with the tools the team works with. In every phase you'll choose some of them. Write each choice on your <b>stack sheet</b>, always with the reason and with what you give up.</p>
<p>A stack sheet without reasons is a shopping list. With reasons, it's a decision that somebody can understand in three years.</p>
`,
      examples: [
        { caption: 'An empty stack sheet, with one line as an example', noRun: true, lang: 'text', code: `Phase            What we chose        Because                        What we give up
Analysis         ...
Design           ...
Implementation   ...
Testing          ...
Deployment       ...
Maintenance      ...` }
      ],
      tip: 'Keep your stack sheet in one place from now on: a text file, a notebook, a spreadsheet. Many projects in this course end with "add it to your stack sheet".'
    }
  ],
  exercises: [
    {
      id: 'meet-plant-clinic-1',
      title: 'A good line',
      instructions: `<p>Which line belongs on a stack sheet?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Database: the best one.', why: 'Best at what?' },
      { text: 'Database: PostgreSQL.', why: 'A name without a reason. In three years nobody knows why.' },
      { text: 'Database: PostgreSQL, because bookings must never be lost or doubled. We give up some freedom in how data may look.', why: 'The choice, the reason and the price.' },
      { text: 'Database: we\'ll see.', why: 'Honest, but then it belongs on a list of open questions, with a date.' }
    ],
      answer: 2
    },
    {
      id: 'meet-plant-clinic-2',
      title: 'What do we know, what do we assume?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['We know it', 'We assume it'],
      items: [
      { text: 'The clinic is closed on Sundays and Mondays', bucket: 'We know it', why: 'Lena said so, and it\'s on the door.' },
      { text: 'The budget is $48,000', bucket: 'We know it', why: 'Rosa has said it.' },
      { text: 'Customers will like sending photos', bucket: 'We assume it', why: 'Nobody has asked them yet.' },
      { text: 'The internet at the front desk always works', bucket: 'We assume it', why: 'Has anybody asked Paul?' },
      { text: 'About one booking in ten goes wrong today', bucket: 'We know it', why: 'Counted in the paper book.' },
      { text: 'Everybody pays by card', bucket: 'We assume it', why: 'Perhaps not.' }
    ]
    }
  ],
  quiz: [
    { q: 'What belongs on every line of a stack sheet?', options: ['Only the name of the tool', 'The choice, the reason and what you give up', 'The price per month'], answer: 1, explain: 'Without the reason nobody can judge the choice later.' },
    { q: 'Who uses Plant Clinic?', options: ['Only the customers', 'Only Lena', 'Customers, the plant doctor and the front desk, and each needs something different'], answer: 2, explain: 'Products are often forgotten by one of their users. Here it could easily be Paul.' },
    { q: 'Why don\'t we choose the technology in Lesson 1?', options: ['Because we don\'t know the needs yet, and the choice depends on them', 'Because technology doesn\'t matter', 'Because the client has to do it'], answer: 0, explain: 'Needs before names. Chapter 3 shows how.' }
  ],
  project:
  {
    id: 'meet-plant-clinic-p',
    title: 'Your first page',
    instructions: `<p>Write your own first page about Plant Clinic, as if you had to explain it to a friend. And open your stack sheet.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is it, in one sentence?', placeholder: '...', rows: 4 }, { label: '2. Who uses it? Name three people and what each wants', placeholder: '...', rows: 4 }, { label: '3. What do we not know yet? Three questions', placeholder: '...', rows: 4 }, { label: '4. What do you already suspect for the stack sheet, and why shouldn\'t you decide it today?', placeholder: '...', rows: 4 }],
    checklist: ['My sentence has no technical word in it', 'The front desk isn\'t forgotten', 'My questions could change the plan'],
    model: `<p><b>One sentence:</b> Plant Clinic helps people whose plant is ill to get good advice without waiting on the phone.</p>
<p><b>Who:</b> Mira, a customer, wants to know tonight whether her fern can be saved. Lena wants to see the plant before the visit. Paul wants a calendar that he can trust.</p>
<p><b>We don't know:</b> Do people want a photo answer or rather a visit? What happens at the front desk when the internet is gone? Who may see the photos?</p>
<p><b>A suspicion:</b> a web page first, because everybody has a browser. But I don't decide it today: if most photos come from the garden, with a bad signal, the phone app may matter more.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
