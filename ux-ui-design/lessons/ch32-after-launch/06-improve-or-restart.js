window.LESSONS.push({
  id: 'improve-or-restart',
  title: 'Improve, or start again?',
  summary: 'Small steps, big redesigns, and their risks.',
  sections: [
    {
      heading: '"Let\'s do everything anew!"',
      html: `
<p>After a year, Priya can no longer look at the page. "It looks so 2027." A new agency promises a "bold relaunch". Noor thinks of Leila, who buys a ticket with one thumb, half asleep, without looking. For Leila, "everything new" means: <b>everything I could do is gone.</b></p>
`
    },
    {
      heading: 'Why big redesigns often disappoint',
      html: `
<ul><li><b>Regulars lose their habits.</b> They grumble, rightly. (Jakob's law, Chapter 7.)</li><li><b>100 changes at once:</b> if it gets worse, nobody knows which one it was.</li><li><b>The old one had reasons.</b> That strange line of text at the bottom? It saved 200 calls a year.</li><li><b>For months, nothing gets better,</b> because everybody's working on the new one.</li></ul>
`
    },
    {
      heading: 'When starting again is right',
      html: `
<p>Sometimes, it's really necessary:</p>
<ol><li>The <b>technology</b> no longer carries anything.</li><li>The <b>task</b> has changed: from a timetable to an online shop.</li><li>It's so <b>inaccessible</b> that repairing would cost more.</li><li>The <b>structure</b> doesn't fit any more, and every small step hits a wall.</li></ol>
<p><b>Not reasons:</b> "I'm tired of it." "The new boss wants to leave a mark." "The competition has a new one."</p>
`
    },
    {
      heading: 'If big, then like this',
      html: `
<ol><li><b>Measure beforehand,</b> otherwise nobody will know if it was worth it.</li><li><b>Write down what the old one can do,</b> including the odd things.</li><li><b>Replace it in parts:</b> first the timetable, then the booking.</li><li><b>Let people try it early:</b> "Try the new version", with a way back.</li><li><b>Roll it out step by step:</b> 5%, 25%, 100%, and be able to go back at any time.</li><li><b>Announce it,</b> say what stays, and listen particularly well for two weeks.</li></ol>
`,
      tip: 'The best redesigns are those nobody notices as one: everything\'s better, and nobody has had to learn anything anew.'
    }
  ],
  exercises: [
    {
      id: 'improve-or-restart-1',
      title: 'Leila writes: "Why did you move everything?"',
      instructions: `<p>On the first day after the redesign. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Your last ticket is now right at the top, one tap. For two weeks, you can also switch back to the old one."', why: 'Help, and a way back.' },
      { text: 'Nothing, it\'s only one person', why: 'One writes, a hundred think it.' },
      { text: '"You\'ll get used to it!"', why: 'Probably. And be annoyed for a week.' }
    ],
      answer: 0
    },
    {
      id: 'improve-or-restart-2',
      title: 'A big redesign, carefully',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Measure how it works today', 'List everything that the old one can do', 'Replace one part and let people try it voluntarily', 'Give it to 5%, then 25% of the people, and compare', 'Switch over for all, with a way back', 'Switch off the old one, once nobody needs it any more']
    }
  ],
  quiz: [
    { q: 'What\'s the greatest risk of a big redesign?', options: ['That the colours are out of fashion again within a few months', 'Many changes at once: regulars lose their habits, and nobody knows what helped', 'That it costs less than planned'], answer: 1, explain: 'And for months, nothing else gets better.' },
    { q: 'Which reason speaks for starting again?', options: ['The technology no longer carries what\'s needed', 'The team can\'t stand the look any more', 'A competitor has just published a new page, and people are talking about it everywhere'], answer: 0, explain: 'Or the task has changed.' },
    { q: 'How do you switch over carefully?', options: ['For everybody, on a day with a lot of business', 'At night, without saying anything about it, so that nobody has any reason to complain', 'For a few at first, then for more, with a way back'], answer: 2, explain: '5%, 25%, 100%.' }
  ],
  project:
  {
    id: 'improve-or-restart-p',
    title: 'Your way for a year',
    instructions: `<p>Plan how a product (yours, or one that annoys you) gets better.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Big or small, and the reason', placeholder: '...', rows: 4 }, { label: 'The first four steps, in order', placeholder: '...', rows: 4 }, { label: 'What can the old one do that mustn\'t be lost?', placeholder: '...', rows: 4 }, { label: 'How do people get back if it goes wrong?', placeholder: '...', rows: 4 }, { label: 'How will you know in a year that it was worth it?', placeholder: '...', rows: 4 }],
    checklist: ['Every step helps somebody by itself'],
    model: `<p><b>Town library's page. Small:</b> the ways are bad, the technology's fine.</p>
<p><b>Steps:</b> 1. "Extend" on the start page. 2. Search with typing mistakes. 3. Large buttons. 4. New look.</p>
<p><b>Must stay:</b> the list as a printout. Many people come with it.</p>
<p><b>Back:</b> old search still linked for a month.</p>
<p><b>In a year:</b> share of books extended online, and calls because of it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
