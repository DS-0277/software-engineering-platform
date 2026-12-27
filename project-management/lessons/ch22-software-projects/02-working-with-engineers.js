window.LESSONS.push({
  id: 'working-with-engineers',
  title: 'Working with engineers',
  summary: 'Useful questions, and protecting focus.',
  sections: [
    {
      heading: 'What focus is worth',
      html: `
<p>When programming, you hold a whole building in your head: what depends on what, and what happens if. It takes 15 to 30 minutes to put it up. One question, "Got a minute?", and it collapses. That's why Paul Graham distinguished between the <i>maker's schedule</i> (half days) and the <i>manager's schedule</i> (hours). A meeting at 11 o'clock costs you an hour. For Mina, it costs the morning.</p>
<p>What you can do about it:</p>
<ul><li><b>Bundle questions</b> and ask them once a day.</li><li><b>Put meetings at the edge:</b> first thing in the morning or straight after lunch.</li><li><b>Be the shield.</b> Others come to you with their questions, and not to the team.</li></ul>
`
    },
    {
      heading: 'Questions that help',
      html: `
<p>You don't have to be able to program. Good questions show respect and bring to light what matters:</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th></tr><tr><td>"Why's it taking so long?"</td><td>"What's surprised you?"</td></tr><tr><td>"Can't that be done more simply?"</td><td>"What would the smallest version be that would already help?"</td></tr><tr><td>"When will it be ready?"</td><td>"What would have to be true for it to be ready by Friday?"</td></tr><tr><td>"Is it finished?"</td><td>"What's still missing before a customer can use it?"</td></tr><tr><td>nodding</td><td>"I didn't understand that. Can you explain it as if to Rosa?"</td></tr></table></div>
<p>The last one's the most valuable. If you pretend to have understood, it'll come out, and always at the most unfavourable moment.</p>
`,
      tip: 'Make a "question hour": every day at 13:30, 15 minutes, anybody can come. Most "urgent" questions wait until then without any trouble, and a third settle themselves.'
    }
  ],
  exercises: [
    {
      id: 'working-with-engineers-1',
      title: 'Which question opens up a conversation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Opens', 'Closes'],
      items: [
      { text: '"What\'s surprised you?"', bucket: 'Opens', why: '' },
      { text: '"What are you most unsure about?"', bucket: 'Opens', why: '' },
      { text: '"What would the smallest useful version be?"', bucket: 'Opens', why: '' },
      { text: '"Isn\'t that finished yet?"', bucket: 'Closes', why: '' },
      { text: '"That can\'t be so difficult, can it?"', bucket: 'Closes', why: '' },
      { text: '"Just do it quickly"', bucket: 'Closes', why: '' }
    ]
    },
    {
      id: 'working-with-engineers-2',
      title: 'The estimate',
      instructions: `<p>Mina: "Two weeks." You'd told Rosa: one. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"One has to be enough."', why: 'Then you\'ll get one, and after it a second.' },
      { text: '"What takes the most time? And what could we have in one week that would already help Rosa?"', why: 'Perhaps there\'s a part that\'s enough. If not, you\'ll tell Rosa.' },
      { text: 'Tell Rosa it\'ll be ready in a week.', why: 'That\'s called hope.' },
      { text: 'Ask Sam whether he can do it faster.', why: 'Now they\'ve both noticed what your estimate is worth.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why does a short question often cost a developer half an hour?', options: ['They speak slowly', 'They have to put together the whole context in their head again', 'They don\'t like talking', 'Because of the coffee'], answer: 1, explain: 'That\'s why it\'s better to bundle questions.' },
    { q: 'You don\'t understand a technical explanation. What do you do?', options: ['Nod', 'Look it up in secret', 'Ask: "What would a customer notice?"', 'Change the subject'], answer: 2, explain: 'Nodding always comes out.' },
    { q: 'What\'s better than "Why\'s it taking so long?"?', options: ['"Hurry up!"', '"What\'s surprised you?"', '"Who\'s to blame?"', 'Nothing'], answer: 1, explain: 'You learn something and nobody has to defend themselves.' }
  ],
  project:
  {
    id: 'working-with-engineers-p',
    title: 'Your next conversation with an expert',
    instructions: `<p>You've got to talk to somebody whose subject you don't understand (doctor, mechanic, IT).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you really want to know?', placeholder: '...', rows: 4 }, { label: '2. Three questions that open up', placeholder: '...', rows: 4 }, { label: '3. Your sentence for when you don\'t understand something', placeholder: '...', rows: 4 }, { label: '4. How do you check at the end whether you\'ve understood it correctly?', placeholder: '...', rows: 4 }],
    checklist: ['No question begins with "why haven\'t you"', 'I\'ll say it when I don\'t understand something', 'At the end I\'ll repeat it in my own words'],
    model: `<p><b>The garage.</b> I want to know: can I drive to my sister's on Saturday, 300 km?</p>
<p><b>Questions:</b> "What would you do if it were your car?" "What happens if I wait until May?" "What are you unsure about?"</p>
<p><b>Sentence:</b> "I don't know what a control arm is. What would I notice while driving?"</p>
<p><b>Check:</b> "So: the noise isn't dangerous, but the tyres have to be changed before winter. Right?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
