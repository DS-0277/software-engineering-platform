window.LESSONS.push({
  id: 'prototypes',
  title: 'Prototypes and rapid development',
  summary: 'Throwing away or growing a first version.',
  sections: [
    {
      heading: 'A question that you can touch',
      html: `
<p>A <b>prototype</b> is something you build in order to learn. It doesn't have to be finished, good or even software. A drawing on paper can be one.</p>
<p>Every prototype should answer <b>one question</b>:</p>
<ul><li>Do people understand it? A clickable drawing is enough.</li><li>Is it possible at all? A short, ugly piece of code is enough.</li><li>Does anybody want it? A page with a button that says "coming soon" may be enough.</li></ul>
`
    },
    {
      heading: 'Two kinds, and one trap',
      html: `
<p><b>Throwaway prototypes</b> answer a question and go into the bin. You may be quick and careless, because nobody has to live with it.</p>
<p><b>Growing prototypes</b> are the first version of the real thing. They must be built properly from the start: with tests, with care, with room to grow.</p>
<p>The trap: you build the first kind, the client loves it and says: "It's nearly finished! Let's use it from Monday." So the careless code becomes the foundation. <b>Say before you build which kind it is.</b> And make throwaway prototypes look like it, for example with drawn lines and a big word "draft".</p>
`
    },
    {
      heading: 'Rapid development',
      html: `
<p>In the 1990s, <b>RAD</b> (rapid application development) made a method of it: users and developers sit together, change the prototype again and again, and after 60 to 90 days it's there. Today, low-code tools and AI assistants do the same even faster (Chapters 15 and 28).</p>
<p>The speed is real. So is the trap. A prototype that was made in an afternoon still has no answer to: Who may see the data? What happens with two users at once? Who repairs it in two years?</p>
`,
      tip: 'Put the question on the prototype: "This draft answers: do people find the Book button?" Then nobody mixes it up with the product.'
    }
  ],
  exercises: [
    {
      id: 'prototypes-1',
      title: '"It\'s nearly finished!"',
      instructions: `<p>Rosa has seen Theo's clickable drawing. It has no real data behind it. "Wonderful! Can we start next Monday?" What does Noor say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We could connect it to a spreadsheet quickly."', why: 'That\'s how a prototype becomes a foundation.' },
      { text: '"Yes, of course."', why: 'On Monday nothing will be stored.' },
      { text: '"No, it\'s only a drawing."', why: 'True, but Rosa feels that nobody shares the joy.' },
      { text: '"I\'m glad you like it. It shows that people find their way. It doesn\'t store anything yet. That\'s the part we\'re building until May."', why: 'Good news, and a clear border.' }
    ],
      answer: 3,
      explain: 'Say what the prototype has shown, and what it doesn\'t do.'
    },
    {
      id: 'prototypes-2',
      title: 'Which question, which prototype?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paper or clickable drawing', 'Short piece of code', 'Page with a "coming soon" button'],
      items: [
      { text: 'Do people find the button for booking?', bucket: 'Paper or clickable drawing', why: 'No code needed.' },
      { text: 'Can the browser make a 12 MB photo smaller?', bucket: 'Short piece of code', why: 'Only trying it shows that.' },
      { text: 'Do customers want a yearly plant check?', bucket: 'Page with a "coming soon" button', why: 'Count the taps.' },
      { text: 'Does the label printer at the front desk understand us?', bucket: 'Short piece of code', why: 'Technical doubt.' },
      { text: 'Are the words on the screen clear?', bucket: 'Paper or clickable drawing', why: 'Read it aloud with five people.' },
      { text: 'Would people pay for an answer within an hour?', bucket: 'Page with a "coming soon" button', why: 'See whether they tap on the price.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a prototype for?', options: ['To impress the client', 'To answer a question as cheaply as possible', 'To save the tests'], answer: 1, explain: 'If there\'s no question, you don\'t need one.' },
    { q: 'What is the trap with throwaway prototypes?', options: ['They are too slow', 'Nobody looks at them', 'Somebody wants to use them as the real product'], answer: 2, explain: 'Say before you build which kind it is, and let it look like a draft.' },
    { q: 'When must a prototype be built properly from the start?', options: ['When it\'s going to grow into the product', 'Always', 'Never'], answer: 0, explain: 'For a growing one, tests and care pay off at once.' }
  ],
  project:
  {
    id: 'prototypes-p',
    title: 'A prototype with a label',
    instructions: `<p>Plan a prototype for the riskiest thing in Plant Clinic.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which doubt is the biggest?', placeholder: '...', rows: 4 }, { label: '2. The one question that the prototype answers', placeholder: '...', rows: 4 }, { label: '3. The cheapest form that can answer it, and how long you need', placeholder: '...', rows: 4 }, { label: '4. Throwaway or growing? What does the label on it say?', placeholder: '...', rows: 4 }, { label: '5. Which answer would change your plan?', placeholder: '...', rows: 4 }],
    checklist: ['Only one question', 'At most one week', 'There\'s an answer that I wouldn\'t like'],
    model: `<p><b>Doubt:</b> Can Lena say anything useful from a photo at all?</p>
<p><b>Question:</b> In how many of 20 photos does Lena know what to do without seeing the plant?</p>
<p><b>Form:</b> no software. 20 customers send their photo by email for a week, Lena notes "clear", "perhaps", "no idea".</p>
<p><b>Kind:</b> throwaway. Label: "Trial by email, not a service."</p>
<p><b>Would change it:</b> if fewer than 8 of 20 are clear, photos are only a help for booking, and the visit becomes the centre.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
