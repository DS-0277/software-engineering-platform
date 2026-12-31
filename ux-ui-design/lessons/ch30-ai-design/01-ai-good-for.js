window.LESSONS.push({
  id: 'ai-good-for',
  title: 'What AI is good for here',
  summary: 'Where designers use it, and where they don\'t.',
  sections: [
    {
      heading: '"Can\'t the AI do that now?"',
      html: `
<p>Grace asks it on Monday, quite friendly. Noor thinks for a moment. "Some of it. The boring parts very well. The part where you find out what Henrik needs, not at all. But it's good at making you believe it could."</p>
<p>This chapter is about that difference. It doesn't belong to a certain tool: tools change every month. <b>Who checks what</b> stays.</p>
`
    },
    {
      heading: 'The rule of thumb',
      html: `
<p><b>Use it where you can check the result quickly. Don't use it where only a real person knows the answer.</b></p>
<div class="tbl"><table><tr><th>Good</th><th>With care</th><th>Not</th></tr><tr><td>Ten variants of a sentence</td><td>Summing up interviews</td><td>Asking invented people</td></tr><tr><td>Example data for a screen</td><td>Drafts of screens</td><td>Deciding what gets built</td></tr><tr><td>Alt texts as a first draft</td><td>Translations</td><td>Proving that it's accessible</td></tr><tr><td>Tidying up names of layers</td><td>Code for a prototype</td><td>Taking responsibility</td></tr></table></div>
`
    },
    {
      heading: 'Why it sounds so sure',
      html: `
<p>A language model writes what's <b>likely to come next</b>. That's usually sensible, and sometimes made up, in the same friendly tone. It doesn't know Saltmere. It knows ten thousand ferry pages and gives you the average.</p>
<p>The average is a good <b>beginning</b> if you have nothing. It's a bad <b>end</b>, because your passengers aren't average.</p>
`
    },
    {
      heading: 'The three questions beforehand',
      html: `
<ol><li><b>How do I notice if it's wrong?</b> If you can't answer that: don't.</li><li><b>What happens if I don't notice?</b> A clumsy sentence, or a wrong price?</li><li><b>What am I giving away?</b> Names, voices, secret plans?</li></ol>
`,
      tip: 'Do the task yourself first, for five minutes, on paper. Then ask the AI. Otherwise you\'ll only see its idea, and yours won\'t come any more.'
    }
  ],
  exercises: [
    {
      id: 'ai-good-for-1',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Leave it to AI, check quickly', 'With a careful check', 'Do it with people'],
      items: [
      { text: '20 believable names and times for a test screen', bucket: 'Leave it to AI, check quickly', why: 'No harm if one\'s odd.' },
      { text: 'Summing up twelve interviews', bucket: 'With a careful check', why: 'Every sentence against the notes.' },
      { text: 'Finding out why Henrik gives up at the machine', bucket: 'Do it with people', why: 'Only Henrik knows.' },
      { text: 'Ten variants for a button\'s words', bucket: 'Leave it to AI, check quickly', why: 'You choose.' },
      { text: 'Translating the storm warning into Khmer', bucket: 'With a careful check', why: 'Sophea has to read it.' },
      { text: 'Deciding whether the queue at window 1 may be abolished', bucket: 'Do it with people', why: 'Responsibility.' }
    ]
    },
    {
      id: 'ai-good-for-2',
      title: 'Theo: "The AI says the page is accessible"',
      instructions: `<p>What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Use the list as a beginning, then keyboard, screen reader and Amara', why: 'Its findings can help, its "OK" can\'t.' },
      { text: 'Never use AI for it', why: 'It does find missing labels quickly.' },
      { text: 'Good, then that\'s settled', why: 'It has read a claim, not used the page.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When is AI a good helper?', options: ['When you can check the result quickly', 'When you have no idea of the subject', 'Whenever the answer sounds sure of itself and is written without any mistakes in spelling'], answer: 0, explain: 'How do I notice if it\'s wrong?' },
    { q: 'What did most of those asked in the 2026 survey never use AI for?', options: ['Writing code', 'Interviewing users', 'Looking for information at the desk, such as studies, competitors, or examples from other companies'], answer: 1, explain: '61% never do. Only real people know their lives.' },
    { q: 'Why does a language model like to give you the average?', options: ['Because it\'s told to be polite', 'It\'s saving electricity', 'It writes what\'s most likely, learned from very many examples'], answer: 2, explain: 'A good beginning, a bad end.' }
  ],
  project:
  {
    id: 'ai-good-for-p',
    title: 'My rules',
    instructions: `<p>Write down your own rules for using AI in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three tasks you give to it', placeholder: '...', rows: 4 }, { label: 'Three that you don\'t, with a reason', placeholder: '...', rows: 4 }, { label: 'How do you check each of the three?', placeholder: '...', rows: 4 }, { label: 'What do you never type in?', placeholder: '...', rows: 4 }, { label: 'How do you say that it was used?', placeholder: '...', rows: 4 }],
    checklist: ['For each of the three tasks, I know how I\'d notice a mistake'],
    model: `<p><b>Yes:</b> example names, variants of sentences, first draft of the alt texts.</p>
<p><b>No:</b> what the housemates want, whether the text sounds friendly to Mrs Petrov, the final icons.</p>
<p><b>Check:</b> read aloud, count, compare with the picture.</p>
<p><b>Never typed in:</b> real names, the address, recordings.</p>
<p><b>Said:</b> "Drafts of the texts with AI, revised by me."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
