window.LESSONS.push({
  id: 'capacity',
  title: 'Capacity',
  summary: 'Why too many projects slow them all down.',
  sections: [
    {
      heading: 'Everybody\'s working, nothing gets finished',
      html: `
<p>Six projects, all important, all started in January. In June, all of them are at 60%. Nobody was lazy. But whoever's working on six things spends a part of each day on <i>changing over</i>: "Where was I?" And above all: <b>each project waits for the other five.</b></p>
<p>You already know the law behind it from Chapter 17: <b>the more that's in progress, the longer each one takes</b> (Little's Law). It applies to cards on a board, and it applies to projects in a company.</p>
`
    },
    {
      heading: 'How to do it',
      html: `
<ul><li><b>A limit for the company.</b> "At most three projects at once." The fourth waits, visibly, in a queue.</li><li><b>A new one starts when one's finished,</b> not when the year begins.</li><li><b>Look at the bottleneck,</b> not at the average: Mina's needed in five of six projects. So she's the company's limit.</li><li><b>Plan people at 80%.</b> The rest is for illness, questions, and everyday life. (With 100%, every little thing becomes a traffic jam.)</li><li><b>Everyday work counts too.</b> Whoever runs the shop for three days a week has two for projects.</li></ul>
`,
      tip: 'Ask everybody: "How many projects are you on?" If anybody says more than two, you\'ve found one of the reasons why everything\'s taking so long.'
    }
  ],
  exercises: [
    {
      id: 'capacity-1',
      title: 'Who\'s overbooked?',
      instructions: `<p>Days per week that each project needs from each person. Everybody has 4 days for projects.</p>`,
      kind: 'sheet',
      sheet: `. | Mina | Lee | Tess | Omar
App | 3 | 0 | 0.5 | 1
Till | 2 | 1 | 1 | 0
Shelves | 0 | 2 | 0 | 1.5
Website | 1.5 | 0 | 0.5 | 0
Training | 0.5 | 0 | 1 | 1
Needed
Available | 4 | 4 | 4 | 4
Booked
!format B9:E9 0%
!width A 120
!input B7:E7 B9:E9`,
      goals: [
      { t: 'Row 7: days needed for each person', f: function (s, h) { return (['B','C','D','E'].every(c => h.is(c + '7', '=SUM(' + c + '2:' + c + '6)'))); } },
      { t: 'Row 9: needed divided by available', f: function (s, h) { return (['B','C','D','E'].every(c => h.is(c + '9', '=' + c + '7/' + c + '8'))); } }
    ],
      ask: [
      { q: 'Mina\'s booked at 175%. On average, all four are at 97%. What follows?', options: [['97% is fine', 'The average hides Mina. She\'s in four of five projects.'], ['The plan doesn\'t work: everything that needs Mina is late. Till first, website later, and somebody learns from her', 'The bottleneck decides, not the average.'], ['Mina has to work faster', '75% faster?']], answer: 1 }
    ],
      solution: `B7: =SUM(B2:B6)
fill B7 to C7:E7
B9: =B7/B8
fill B9 to C9:E9`
    },
    {
      id: 'capacity-2',
      title: '"Just start on it a little"',
      instructions: `<p>Rosa: "I know you've got a lot on. But start on the website a little, on the side." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Gladly. In five weeks, the till will be finished, then it\'s next. Or should it go before the till?"', why: 'Every start has a price. You make it visible.' },
      { text: '"No."', why: 'It\'s true. But she doesn\'t know why.' },
      { text: '"We\'ll work at the weekend."', why: 'Twice. Then somebody will hand in their notice.' },
      { text: '"All right, on the side."', why: 'From now on, all six take longer. A little.' }
    ],
      answer: 0
    },
    {
      id: 'capacity-3',
      title: 'Does it make things faster or slower?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Faster', 'Slower'],
      items: [
      { text: 'Finish one thing before the next begins', bucket: 'Faster', why: '' },
      { text: 'Two people learn what only Mina can do', bucket: 'Faster', why: '' },
      { text: 'Stop a project that nobody needs any more', bucket: 'Faster', why: '' },
      { text: 'Start all the projects on 2 January', bucket: 'Slower', why: '' },
      { text: 'Book everybody at 100%', bucket: 'Slower', why: '' },
      { text: 'Give Mina a sixth project, "it\'s only two hours"', bucket: 'Slower', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Six projects of equal size. When is the first one finished sooner?', options: ['If you begin all of them at once', 'If you do them one after another', 'It makes no difference', 'If everybody works on everything'], answer: 1, explain: 'And the last isn\'t finished later, but often sooner.' },
    { q: 'What limits the number of projects in a company?', options: ['The average workload', 'The bottleneck: the person or thing that almost all projects need', 'The number of ideas', 'The calendar'], answer: 1, explain: 'Mina at 175%, while the average\'s at 97%.' },
    { q: 'Why don\'t you plan people at 100%?', options: ['They\'d be bored', 'Illness, questions and everyday things always come along, and then everything gets stuck', 'It\'s forbidden', 'The tool can\'t do it'], answer: 1, explain: 'Around 80% flows better.' }
  ],
  project:
  {
    id: 'capacity-p',
    title: 'Finish before you start',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many things have you started and not finished?', placeholder: '...', rows: 4 }, { label: '2. What\'s your limit from now on?', placeholder: '...', rows: 4 }, { label: '3. Which one do you finish first? Which do you stop?', placeholder: '...', rows: 4 }, { label: '4. What do you say to the next "just quickly"?', placeholder: '...', rows: 4 }],
    checklist: ['I counted', 'The limit\'s smaller than what I\'ve got at the moment', 'I\'ve finished or stopped one of them'],
    model: `<p><b>Started:</b> 9 (three books, a scarf, the kitchen, tax, the photo album, Italian, the shelf).</p>
<p><b>Limit:</b> 3. <b>First:</b> tax, today and tomorrow. <b>Stopped:</b> two books (boring), Italian.</p>
<p><b>Next "just quickly":</b> "Gladly, once the shelf's up. Is Saturday in two weeks all right?"</p>
<p><b>After a week:</b> tax is finished. The shelf's up. It's odd how quickly it goes if you only do that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
