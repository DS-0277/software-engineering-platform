window.LESSONS.push({
  id: 'when-to-change',
  title: 'When to change your mind',
  summary: 'Signals to switch, and signals to stay.',
  sections: [
    {
      heading: '"Let\'s write it all again!"',
      html: `
<p>The sentence comes in every project, usually in the second year. The old code is ugly, and the new one, in our heads, is beautiful. But the new one in our heads has no customers yet.</p>
<p>Rewriting everything has three hidden costs:</p>
<ol><li>For months there's <b>nothing new</b> for customers.</li><li>All the small <b>odd cases</b> that the old code knows have to be found again. Usually by customers.</li><li>You have to look after <b>two systems</b> at the same time.</li></ol>
`
    },
    {
      heading: 'Real signals and false ones',
      html: `
<p><b>Real reasons to change something:</b></p>
<ul><li>A part gets <b>no more security updates</b>, and nobody will take care of it</li><li>A need has come up that is <b>really impossible</b> with it</li><li>You can't find people any more who know it, and you've tried</li><li>The costs rise faster than the benefit, and you can prove it with numbers</li></ul>
<p><b>False ones:</b></p>
<ul><li>"It's old"</li><li>"Everybody uses X now"</li><li>"I'd have done it differently"</li><li>"It's ugly" (then tidy up, Lesson 17.7)</li></ul>
`
    },
    {
      heading: 'If you must: piece by piece',
      html: `
<p>The strangler fig is a plant that grows around an old tree until it stands on its own. That's how you replace a system:</p>
<ol><li>Put a <b>door</b> in front of the old system. All requests go through it.</li><li>Build <b>one</b> part new. The door sends requests for this part to the new one.</li><li>If it's good, go on with the next. If not, turn the door back.</li><li>At the end, the old system is empty, and you switch it off.</li></ol>
<p>At any time you can stop, and at any time there's something that works. Lesson 25.5 goes into detail.</p>
`,
      tip: 'Before every rewrite, write down: "The customers get ... from it." If there\'s nothing there, tidy up instead.'
    }
  ],
  exercises: [
    {
      id: 'when-to-change-1',
      title: 'Real signal or false one?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Real', 'False'],
      items: [
      { text: 'The database version gets no more security updates from November', bucket: 'Real', why: 'There\'s a date.' },
      { text: 'The framework is six years old', bucket: 'False', why: 'Is it still looked after? Then it\'s grown up.' },
      { text: 'Three job advertisements, five months, not one application', bucket: 'Real', why: 'You\'ve tried.' },
      { text: 'The new colleague finds it ugly', bucket: 'False', why: 'Give it two months. Or tidy up.' },
      { text: 'The clinic now has to run in a country where our host isn\'t allowed', bucket: 'Real', why: 'A need that\'s really new.' },
      { text: 'At a conference everybody was talking about something else', bucket: 'False', why: 'Of course. That\'s what conferences are for.' }
    ]
    },
    {
      id: 'when-to-change-2',
      title: 'Jonas\'s plan',
      instructions: `<p>Jonas: "The booking module is terrible. I'd write it again in two weeks." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Good, off you go!"', why: 'And the rule about three times for the desk? And the clocks in March?' },
      { text: '"What\'s hardest to change in it? Let\'s put tests around it first, and then rebuild that one part, in small steps."', why: 'The tests know the odd cases. Then it\'s safe.' },
      { text: '"Never!"', why: 'Then it gets worse with each month.' },
      { text: '"Take four weeks."', why: 'The time isn\'t the problem.' }
    ],
      answer: 1,
      explain: 'First secure what it can do today. Then change one piece after the other.'
    }
  ],
  quiz: [
    { q: 'What\'s a real reason to exchange a part?', options: ['It\'s old', 'It gets no more security updates, and nobody will take care of it', 'Others use something else'], answer: 1, explain: 'With a date you can plan it calmly.' },
    { q: 'Which hidden cost does rewriting everything have?', options: ['All the odd cases that the old code knows have to be found again', 'New chairs', 'None'], answer: 0, explain: 'Usually it\'s the customers who find them.' },
    { q: 'How do you replace a large old system most safely?', options: ['In one night', 'Not at all', 'Piece by piece, with a door in front that can be turned back'], answer: 2, explain: 'At any time there\'s something that works.' }
  ],
  project:
  {
    id: 'when-to-change-p',
    title: 'Rewrite or repair?',
    instructions: `<p>Think of something old: code, a form, a way of working, a kitchen.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is it, and what really hurts?', placeholder: '...', rows: 4 }, { label: '2. Which signals are real, which are false?', placeholder: '...', rows: 4 }, { label: '3. What does the old thing know that you\'d easily forget?', placeholder: '...', rows: 4 }, { label: '4. The first small piece, and the door to go back through', placeholder: '...', rows: 4 }, { label: '5. What would you stop it at?', placeholder: '...', rows: 4 }],
    checklist: ['The people who use it get something from it', 'There\'s a way back', 'I\'ve written down what the old one can do'],
    model: `<p><b>What:</b> the club's list of members in a table from 2009. Hurts: only Karl knows how it works.</p>
<p><b>Real:</b> Karl stops in summer. <b>False:</b> it's ugly.</p>
<p><b>It knows:</b> that families pay together, and that "K" means "pays in cash".</p>
<p><b>First piece:</b> only the addresses go into a new list. The old one stays in the drawer, and until June both are kept.</p>
<p><b>Stop:</b> if after two months somebody still looks in the old one, we've forgotten something.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
