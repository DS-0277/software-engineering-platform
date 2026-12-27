window.LESSONS.push({
  id: 'how-teams-grow',
  title: 'How teams grow',
  summary: 'Forming, friction and working well.',
  sections: [
    {
      heading: 'A group isn\'t a team yet',
      html: `
<p>Bruce Tuckman described in 1965 how groups develop. His four words have been used ever since (he added a fifth in 1977):</p>
<div class="tbl"><table><tr><th>Phase</th><th>How it feels</th><th>What it needs from you</th></tr><tr><td><b>Forming</b></td><td>Polite, careful. "Whom do I ask?"</td><td>Goal, roles, first steps. Clear leadership</td></tr><tr><td><b>Storming</b></td><td>Friction. "Why does she do it like that?"</td><td>Let conflicts come out, moderate, agree on rules</td></tr><tr><td><b>Norming</b></td><td>"This is how we do it."</td><td>Hand over more and more</td></tr><tr><td><b>Performing</b></td><td>It runs. Even without you</td><td>Get out of the way, keep disturbances off</td></tr><tr><td><b>Adjourning</b></td><td>Parting</td><td>Celebrate, thank, look back</td></tr></table></div>
<p>It's a picture, not a timetable. Not every group goes through everything, and <b>a new person</b> or a new task sends the team back a bit.</p>
`
    },
    {
      heading: 'Friction isn\'t a failure',
      html: `
<p>Many are frightened by the second phase: "It was so nice at the beginning!" But at the beginning, people were only polite. Friction shows that they now dare to say what they think. A team that's <i>never</i> had any is often one in which nobody says anything.</p>
<p>Your job isn't to prevent it, but to steer it: to the matter, not to the person.</p>
`
    },
    {
      heading: 'Agreements at the beginning',
      html: `
<p>Write a page together right at the start, a <b>team charter</b> or working agreement: When are we reachable? How do we decide? How do we tell somebody that something's bothering us? What does "finished" mean? In the third week, when there's friction, you'll be glad you have it.</p>
`,
      tip: 'Every person who joins makes the team a new one. Take half an hour: everybody says what they\'re good at and how they like to work. Including those who\'ve been there for years.'
    }
  ],
  exercises: [
    {
      id: 'how-teams-grow-1',
      title: 'Week 4: raised voices',
      instructions: `<p>Two people argue loudly about how the plants should be sorted. Everybody else falls silent. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"It\'s obviously important to both of you. Let\'s write down both ideas: what speaks for each? And then we\'ll decide by Thursday."', why: 'From the people to the matter, with an end.' },
      { text: 'Decide yourself straight away.', why: 'Quick. But you\'ll have to do that every time from now on.' },
      { text: 'Leave the room.', why: 'Now it\'s certain that nobody\'s leading.' },
      { text: '"Now, now, let\'s stay friendly!"', why: 'Then the quarrel goes underground.' }
    ],
      answer: 0
    },
    {
      id: 'how-teams-grow-2',
      title: 'Which phase does it sound like?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Forming', 'Storming', 'Performing'],
      items: [
      { text: '"Do we say first names here?"', bucket: 'Forming', why: '' },
      { text: '"Is there anybody I\'m allowed to ask about that?"', bucket: 'Forming', why: '' },
      { text: '"I\'ve said three times now that this won\'t work"', bucket: 'Storming', why: '' },
      { text: '"Who actually decided that?"', bucket: 'Storming', why: '' },
      { text: '"Lee and I have already swapped that, all sorted"', bucket: 'Performing', why: '' },
      { text: '"Oh, were you away yesterday?"', bucket: 'Performing', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'A team that had been getting along nicely starts to argue in week 4. What does this usually mean?', options: ['The project has failed', 'It\'s normal: people now dare to say what they think', 'The team was put together wrongly', 'You have to replace somebody'], answer: 1, explain: 'Steer the friction towards the matter.' },
    { q: 'A new person joins a team that\'s working well. What happens?', options: ['Nothing', 'The team goes back a bit and has to get used to each other again', 'It gets quicker straight away', 'The new person has to adapt alone'], answer: 1, explain: 'Give it time and new agreements.' },
    { q: 'What does a team need most at the very beginning?', options: ['As much freedom as possible', 'A clear goal, roles and first steps', 'A competition', 'Peace and quiet'], answer: 1, explain: 'Freedom grows with time.' }
  ],
  project:
  {
    id: 'how-teams-grow-p',
    title: 'A page for your team',
    instructions: `<p>Write an agreement for a group that you belong to.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What are we here for? One sentence', placeholder: '...', rows: 4 }, { label: '2. When and how are we reachable?', placeholder: '...', rows: 4 }, { label: '3. How do we decide?', placeholder: '...', rows: 4 }, { label: '4. How do we say that something\'s bothering us?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'The others had a say in it', 'It contains something for the difficult days'],
    model: `<p><b>Shared flat, four people.</b> We're here because none of us wants to live alone, and because of the balcony.</p>
<p><b>Reachable:</b> group chat for things, door for conversations. Closed door = really closed.</p>
<p><b>Deciding:</b> up to $20, whoever's standing in the shop. Above that, three out of four.</p>
<p><b>Bothering:</b> within three days, in person, beginning with "I". Not on sticky notes. (We tried sticky notes. It was a hard winter.)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
