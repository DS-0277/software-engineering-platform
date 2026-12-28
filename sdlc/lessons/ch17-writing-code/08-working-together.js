window.LESSONS.push({
  id: 'working-together',
  title: 'Working together',
  summary: 'Pairs, groups and asking for help.',
  sections: [
    {
      heading: 'Nobody has to do it alone',
      html: `
<ul><li><b>Pair programming:</b> two people, one task, one screen. One types (driver), one thinks ahead (navigator). Change every 15 to 25 minutes.</li><li><b>Mob programming:</b> the whole team on one difficult thing. Good for a start, for the hardest fault, for new people.</li><li><b>Alone:</b> good for things that are clear, and for long thinking.</li></ul>
<p>Two people on one task sounds expensive. But the review happens as you go, two people know it afterwards, and wrong ways end after ten minutes rather than two days. For simple things it isn't worth it. For difficult ones, nearly always.</p>
`
    },
    {
      heading: 'A question that gets an answer',
      html: `
<p>Four sentences:</p>
<ol><li><b>What I'm trying to do:</b> "Photos should be the right way up."</li><li><b>What happens instead:</b> "Upside down, only from old Android phones."</li><li><b>What I've already tried:</b> "Upload and storage are all right."</li><li><b>What I suspect, and what I need:</b> "The camera? Ten minutes before 3?"</li></ol>
<p>Half of all questions solve themselves while you're writing this down. Many people have a rubber duck on their desk for exactly that.</p>
`
    },
    {
      heading: 'A rule for the whole team',
      html: `
<p><b>The 60-minute rule:</b> whoever has been stuck for an hour asks. Not "may ask", but asks. Then it's no weakness, it's the agreement (Lesson 8.4).</p>
`,
      tip: 'If you\'re the one who\'s asked: don\'t take over the keyboard. Ask questions. "What do you expect to be in there? Let\'s look."'
    }
  ],
  exercises: [
    {
      id: 'working-together-1',
      title: 'Alone or in a pair?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Pair', 'Alone'],
      items: [
      { text: 'The payment that ran twice', bucket: 'Pair', why: 'Difficult, expensive if wrong.' },
      { text: 'Change three texts', bucket: 'Alone', why: 'Clear and small.' },
      { text: 'First week of a new colleague', bucket: 'Pair', why: 'That\'s how knowledge travels.' },
      { text: 'A part that only Kofi knows', bucket: 'Pair', why: 'So that afterwards two know it.' },
      { text: 'Try out a new library for an hour', bucket: 'Alone', why: 'And then tell the others.' }
    ]
    }
  ],
  quiz: [
    { q: 'When should you ask for help?', options: ['After three days', 'Never, or people will think you can\'t do it', 'After about an hour, with what you\'ve already tried'], answer: 2, explain: 'It\'s a team rule, not a weakness.' },
    { q: 'What does the navigator do in a pair?', options: ['Thinks ahead and watches the direction', 'Types faster', 'Looks at the phone'], answer: 0, explain: 'And you change every 15 to 25 minutes.' },
    { q: 'You\'re asked for help. What\'s best?', options: ['Take the keyboard and repair it', 'Ask questions and let the other person type', 'Send a link'], answer: 1, explain: 'Next time they\'ll be able to do it on their own.' }
  ],
  project:
  {
    id: 'working-together-p',
    title: 'Your question',
    instructions: `<p>Take something you're stuck on, small or large, and write the question.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you want to achieve?', placeholder: '...', rows: 4 }, { label: '2. What happens instead?', placeholder: '...', rows: 4 }, { label: '3. What have you tried?', placeholder: '...', rows: 4 }, { label: '4. What do you suspect, and what do you need from whom?', placeholder: '...', rows: 4 }, { label: '5. Did it become clearer while you were writing?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody can answer it without asking back', 'It\'s clear how much time I need', 'I\'ve really asked it'],
    model: `<p><b>Achieve:</b> the reminder email should go out at 9:00.</p>
<p><b>Instead:</b> at 10:00, since Sunday.</p>
<p><b>Tried:</b> the job runs at 9:00 according to its log.</p>
<p><b>Suspect:</b> summer time. The server uses another time zone. Tom, have you got five minutes tonight to look at the setting with me?</p>
<p><b>Clearer:</b> yes, "since Sunday" was the clue.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
