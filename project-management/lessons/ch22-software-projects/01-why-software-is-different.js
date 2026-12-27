window.LESSONS.push({
  id: 'why-software-is-different',
  title: 'Why software is different',
  summary: 'Invisible work, change and unknowns.',
  sections: [
    {
      heading: 'You can\'t see it',
      html: `
<p>At the café, you can stand in front of the wall and see that it's half finished. With software, you see a screen. Behind it, there may be three months of work or a picture that somebody painted yesterday. Both look the same.</p>
<p>Four things make software special:</p>
<ul><li><b>Invisible.</b> Progress can't be seen, only tried out.</li><li><b>Changeable.</b> You <i>can</i> change everything at any time. That's its strength, and the reason why everybody does.</li><li><b>New every time.</b> If something already existed, you'd copy it. So what's built has always got a part that nobody's done before.</li><li><b>Building costs nothing, designing everything.</b> The wall is drawn once and built for weeks. A program is made once and copied free of charge. So <i>all</i> the work is design work. That's why it's so hard to estimate.</li></ul>
`
    },
    {
      heading: 'The iceberg',
      html: `
<p>"Just one button." The button is the tip. Below it: who's allowed to press it? What if there's no network? What does the shop see? What if two people press at the same time? How do we test that? What happens with the old data?</p>
<p>As a project manager you don't have to know the answers. You have to know <b>that there's something down there</b>, and ask about it.</p>
`
    },
    {
      heading: 'What still stays the same',
      html: `
<p>Goal, stakeholders, risks, money, people: all of that is as with the café. And software isn't always agile. When you update a payroll system, there's a date, a checklist and a way back, not a sprint goal.</p>
<p>If you want to know in detail how software is built, from requirements to operations, you'll find it in the courses on DevOps and software architecture. Here it's about what you need in order to lead it.</p>
`,
      tip: 'Banish the word "just" from your vocabulary. "Could you just ..." is the sentence at which every engineer inwardly closes the door.'
    }
  ],
  exercises: [
    {
      id: 'why-software-is-different-1',
      title: 'Above or below the water?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['You can see it', 'Under the surface'],
      items: [
      { text: 'The colour of the button', bucket: 'You can see it', why: '' },
      { text: 'The text of the message', bucket: 'You can see it', why: '' },
      { text: 'Who\'s allowed to see which orders?', bucket: 'Under the surface', why: '' },
      { text: 'What happens if the network goes down halfway?', bucket: 'Under the surface', why: '' },
      { text: 'Can we get back to yesterday\'s state?', bucket: 'Under the surface', why: '' },
      { text: 'Do the old orders still work afterwards?', bucket: 'Under the surface', why: '' }
    ]
    },
    {
      id: 'why-software-is-different-2',
      title: '"But it looks finished!"',
      instructions: `<p>After one week, Mina shows Rosa a drawing of the app that you can click on. Rosa: "Fantastic, then we can start on Monday!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What you see is the shop window. There\'s no shop behind it yet. By the end of April, the first customers can really order."', why: 'A picture that everybody understands, and a date.' },
      { text: '"No, technically it\'s far more complicated."', why: 'True, but she\'s learned nothing.' },
      { text: 'Don\'t show any more drawings in future.', why: 'They\'re useful. You just have to say what they are.' },
      { text: '"Yes!"', why: 'On Monday, somebody will order a fern, and nothing will happen.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why is software so hard to estimate?', options: ['Programmers can\'t calculate', 'Nearly all the work is design work on something that hasn\'t existed in exactly this form before', 'Computers are slow', 'There are too few tools'], answer: 1, explain: 'If it already existed, you\'d copy it.' },
    { q: 'A clickable drawing isn\'t yet ...', options: ['A help', 'A basis for discussion', 'A working program', 'Useful'], answer: 2, explain: 'Shop window without a shop.' },
    { q: '"Just one button." What do you think of?', options: ['The colour', 'What\'s beneath it: permissions, errors, data, tests', 'The price per button', 'Nothing, a button is a button'], answer: 1, explain: 'The iceberg.' }
  ],
  project:
  {
    id: 'why-software-is-different-p',
    title: 'An iceberg from everyday life',
    instructions: `<p>Something that somebody imagines to be simple ("just a birthday party", "just a new kitchen tap").</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tip: what everybody sees', placeholder: '...', rows: 4 }, { label: '2. At least six things under the surface', placeholder: '...', rows: 4 }, { label: '3. Which of them would cost most if it were forgotten?', placeholder: '...', rows: 4 }, { label: '4. How do you explain that to the person in two sentences, without "but"?', placeholder: '...', rows: 4 }],
    checklist: ['Six things or more', 'The most expensive one is marked', 'My explanation contains a picture, not a reproach'],
    model: `<p><b>"We'll just get a dog."</b> Tip: a dog.</p>
<p><b>Underneath:</b> walks at six in the rain; vet; who takes him in the holidays; insurance; hair on the sofa; the landlord; twelve years.</p>
<p><b>Most expensive if forgotten:</b> the landlord.</p>
<p><b>Two sentences:</b> "Dog's a lovely idea, he'd be with us for about twelve years. Shall we first ask the landlord and then borrow the neighbour's dog for a week?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
