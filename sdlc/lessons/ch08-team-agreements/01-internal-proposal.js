window.LESSONS.push({
  id: 'internal-proposal',
  title: 'The internal proposal',
  summary: 'Asking your own company for money or time.',
  sections: [
    {
      heading: 'The client is your boss',
      html: `
<p>Not every idea comes from a client. "We need a second developer." "Let's repair the old sign-in form before it breaks." "I'd like to build a small tool that makes photos smaller."</p>
<p>For that, too, you need a <b>proposal</b>, only shorter. The person who decides has the same questions as Rosa: What's the problem? What does it cost? What do we get? And one more: <b>what else could we do with the same money?</b></p>
<p>A longer one is called a <b>business case</b>. If it's only about the money, it's a <b>budget request</b>.</p>
`
    },
    {
      heading: 'One page is enough',
      html: `
<ol><li><b>The problem</b>, with a number from your daily work</li><li><b>What it costs us to do nothing</b></li><li><b>Three ways</b>, one of them "nothing"</li><li><b>What we recommend</b>, with price and time</li><li><b>How we'll see that it worked</b>, and when we stop if it didn't</li></ol>
<p>The strongest part is number 2. "Nothing" always looks free. It hardly ever is.</p>
`,
      tip: 'Before you hand it in, show it to the person most likely to be against it. Their three objections make your page better, and in the meeting they\'ll be on your side.'
    }
  ],
  exercises: [
    {
      id: 'internal-proposal-1',
      title: 'The answer is no',
      instructions: `<p>Noor says: "Good idea, but not this quarter. The clinic comes first." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Never suggest anything again.', why: 'It would be a pity about the next idea.' },
      { text: '"All right. Under which condition would it be a yes? I\'ll note down the hours until then."', why: 'Now you know what\'s missing, and in April you\'ll have better numbers.' },
      { text: 'Go to Noor\'s boss.', why: 'That works exactly once.' },
      { text: 'Do it secretly in the evenings.', why: 'Then nobody knows about it, and nobody will look after it.' }
    ],
      answer: 1,
      explain: 'A no is often a "not now". Ask what would change it.'
    },
    {
      id: 'internal-proposal-2',
      title: 'Does it help the proposal?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helps', 'Harms'],
      items: [
      { text: '"Nine times in three months"', bucket: 'Helps', why: 'A number that anybody can check.' },
      { text: '"Everybody knows that it\'s a mess"', bucket: 'Harms', why: 'Who\'s everybody?' },
      { text: '"The weak side: we depend on another company"', bucket: 'Helps', why: 'Makes the rest easier to believe.' },
      { text: '"There is no alternative"', bucket: 'Harms', why: 'There\'s always one. At least "nothing".' },
      { text: '"After two months we decide whether to go on"', bucket: 'Helps', why: 'A small yes is easier than a big one.' },
      { text: 'Eleven pages about the technology', bucket: 'Harms', why: 'Noor asked about hours.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which question comes up in an internal proposal that a client seldom asks?', options: ['What does it cost?', 'What else could we do with the same money?', 'When is it ready?'], answer: 1, explain: 'Inside a company, ideas compete with each other.' },
    { q: 'Why should "do nothing" be among the ways?', options: ['Because it\'s always the best', 'So that everybody sees what waiting costs', 'To make the list longer'], answer: 1, explain: 'Doing nothing looks free, and hardly ever is.' },
    { q: 'What makes a yes easier?', options: ['A small first step, with a date on which you check it', 'A larger sum', 'More pages'], answer: 0, explain: 'Whoever can stop again is more willing to begin.' }
  ],
  project:
  {
    id: 'internal-proposal-p',
    title: 'Your proposal',
    instructions: `<p>Suggest an improvement to your own company, school, club or family. One page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The problem, with a number', placeholder: '...', rows: 4 }, { label: '2. What does it cost to do nothing?', placeholder: '...', rows: 4 }, { label: '3. Three ways, with prices', placeholder: '...', rows: 4 }, { label: '4. Your recommendation and its weak side', placeholder: '...', rows: 4 }, { label: '5. How and when do you check whether it worked?', placeholder: '...', rows: 4 }],
    checklist: ['"Doing nothing" is one of the ways', 'The page can be read in two minutes', 'There\'s a point at which you\'d stop'],
    model: `<p><b>Problem:</b> In our club, 14 of 60 people came to the wrong place in the last year, because the message went out in three different chats.</p>
<p><b>Nothing:</b> two trainings a year are lost, and new members give up.</p>
<p><b>Ways:</b> nothing. A shared calendar, free, one evening of work. An app for clubs, $15 a month.</p>
<p><b>Recommended:</b> the calendar. Weak side: four older members don't use one. Tom calls them.</p>
<p><b>Check:</b> after three months we count again. More than three wrong ones, and we take the app.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
