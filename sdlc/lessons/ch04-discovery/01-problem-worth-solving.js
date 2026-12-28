window.LESSONS.push({
  id: 'problem-worth-solving',
  title: 'The problem worth solving',
  summary: 'Finding the need behind an idea.',
  sections: [
    {
      heading: '"We need an app"',
      html: `
<p>Rosa's first sentence was: "We need an app." That is a <b>solution</b>. The problem behind it is still hidden.</p>
<p>Noor didn't answer "Yes" or "No" but asked: "What happened last week that made you think of it?" Rosa told of Mrs. Yilmaz. She had called four times, always when Paul was on the other line. On Saturday she stood at the desk with her fern, and there was no free time. The fern didn't make it.</p>
<p>Now there's a problem: <b>people with a sick plant don't get help in time, because the only way in is one telephone.</b> An app may solve this. Or a second phone, an email address, or longer opening hours.</p>
`
    },
    {
      heading: 'Three questions that lead to the problem',
      html: `
<ul><li><b>"Tell me about the last time."</b> People are bad at saying what they'll do. They're good at telling what happened.</li><li><b>"And then?"</b> Two words, again and again, until you see the whole story.</li><li><b>"What do you do today instead?"</b> Every real problem already has some solution, often a clumsy one: a note, a spreadsheet, a neighbour. If nobody does anything about it, perhaps it doesn't hurt enough.</li></ul>
`
    },
    {
      heading: 'Write it in one sentence',
      html: `
<p>A good problem sentence says <b>who</b>, <b>what gets in the way</b>, and <b>what it leads to</b>. It doesn't contain a solution.</p>
<p>"Customers with a sick plant (<i>who</i>) can't reach us at the busiest times (<i>what</i>), so they come too late or not at all (<i>leads to</i>)."</p>
<p>How do you know that it's good? You can think of at least three very different solutions for it.</p>
`,
      tip: 'When somebody brings a solution, don\'t fight it. Ask: "If we had that already, what would be different next week?"'
    }
  ],
  exercises: [
    {
      id: 'problem-worth-solving-1',
      title: 'Problem or solution?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Problem', 'Solution'],
      items: [
      { text: 'One booking in ten is lost or written down twice', bucket: 'Problem', why: 'It happens, and it can be counted.' },
      { text: 'We need a chatbot', bucket: 'Solution', why: 'For what?' },
      { text: 'Paul can\'t leave the desk, because the phone is always ringing', bucket: 'Problem', why: 'You can think of five ways to help.' },
      { text: 'The calendar should be in the cloud', bucket: 'Solution', why: 'A place, not a need.' },
      { text: 'Lena sees the plant for the first time when it\'s already too late', bucket: 'Problem', why: 'It hurts, and it says why.' },
      { text: 'Every customer gets an account', bucket: 'Solution', why: 'Perhaps. But what for?' }
    ]
    },
    {
      id: 'problem-worth-solving-2',
      title: 'Three talks later',
      instructions: `<p>Three customers have told you about their last sick plant. All three had searched for a picture on the internet first. What do you learn?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Customers can\'t use the phone.', why: 'Nobody said that.' },
      { text: 'Three isn\'t enough, so we learn nothing.', why: 'Three can\'t give you percentages. But they can show you a pattern that you\'d never have thought of.' },
      { text: 'We need a page with many pictures.', why: 'Those exist already, and they came to the clinic anyway.' },
      { text: 'They want to know quickly whether it\'s serious. The picture is their way of finding out.', why: 'The need behind what they did.' }
    ],
      answer: 3,
      explain: 'Look at what people did, and ask what they wanted to reach with it.'
    }
  ],
  quiz: [
    { q: '"We need an app." What is this sentence?', options: ['A requirement', 'A solution, with the problem still hidden behind it', 'A contract'], answer: 1, explain: 'Ask what happened last week.' },
    { q: 'Which question gives you the most reliable answer?', options: ['"Would you use such an app?"', '"Do you think it\'s a good idea?"', '"Tell me about the last time your plant was ill."'], answer: 2, explain: 'What happened is worth more than what people say they would do.' },
    { q: 'How do you recognise a good problem sentence?', options: ['You can think of several very different solutions for it', 'It names the technology', 'It\'s as long as possible'], answer: 0, explain: 'If only one solution fits, the solution is hiding in the sentence.' }
  ],
  project:
  {
    id: 'problem-worth-solving-p',
    title: 'Behind an idea',
    instructions: `<p>Take an idea that somebody has told you lately: "We need ...", "There should be an app for ..."</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The idea, in the words you heard', placeholder: '...', rows: 4 }, { label: '2. Which three questions would you ask?', placeholder: '...', rows: 4 }, { label: '3. The problem in one sentence: who, what gets in the way, what does it lead to?', placeholder: '...', rows: 4 }, { label: '4. Three very different solutions for it', placeholder: '...', rows: 4 }],
    checklist: ['My sentence doesn\'t contain a solution', 'One of the solutions needs no software', 'My questions are about the last time, not about "would you"'],
    model: `<p><b>The idea:</b> "Our house needs an app for the laundry room."</p>
<p><b>Questions:</b> When did you last want to wash and couldn't? What did you do then? How do people reserve a time today?</p>
<p><b>Problem:</b> People who work late go down three floors with their washing and find both machines taken, so they wash at the weekend, and then it's full for everybody.</p>
<p><b>Solutions:</b> a list with times on the door, a light in the stairwell that shows when a machine is free, a third machine. Or an app.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
