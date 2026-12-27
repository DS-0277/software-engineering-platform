window.LESSONS.push({
  id: 'who-does-what',
  title: 'Who does what',
  summary: 'Product Owner, Scrum Master and Developers.',
  sections: [
    {
      heading: 'Three responsibilities, one team',
      html: `
<p><b>The Product Owner</b> is responsible for the <b>value</b> of the product. They write the Product Goal, order the backlog, and say no. It's <i>one</i> person, not a committee. Others may help, but the decision has one name.</p>
<p><b>The Developers</b> make the result, whatever their profession is: programming, design, testing, writing. They plan the sprint, hold on to quality, and decide <b>how</b> the work gets done.</p>
<p><b>The Scrum Master</b> is responsible for the team's <b>effectiveness</b>. They help everybody understand Scrum, remove what gets in the way, and see to it that the events take place and are of use. They lead without being anybody's boss.</p>
`
    },
    {
      heading: 'Who decides what?',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Decided by</th></tr><tr><td>What's most important next?</td><td>Product Owner</td></tr><tr><td>How much fits into the sprint?</td><td>Developers</td></tr><tr><td>How do we build it?</td><td>Developers</td></tr><tr><td>Is it good enough?</td><td>The Definition of Done, for everybody</td></tr><tr><td>May a sprint be cancelled?</td><td>Product Owner, if the goal has become pointless</td></tr><tr><td>Is the retrospective dropped today?</td><td>Nobody</td></tr></table></div>
<p>Within the Scrum Team there are <b>no sub-teams and no hierarchy</b>. The guide says that the team is <i>self-managing</i>: it decides itself who does what, when and how.</p>
`
    },
    {
      heading: 'And the project manager?',
      html: `
<p>There's no such role in Scrum. The <i>tasks</i> still exist and are shared out: priorities and stakeholders with the Product Owner, the daily plan with the Developers, obstacles with the Scrum Master.</p>
<p>Around the team there's often more: the budget, contracts, permission, other teams, the opening date. In mixed projects (Chapter 19), a project manager looks after that. They work <b>with</b> the team, and don't hand out tasks <b>in</b> the team.</p>
`,
      tip: 'Watch out for the two most common mistakes in filling the roles: a Product Owner who has to ask upstairs before every decision, and a Scrum Master who does nothing but book meeting rooms.'
    }
  ],
  exercises: [
    {
      id: 'who-does-what-1',
      title: '"Just quickly"',
      instructions: `<p>Rosa meets Mina in the corridor: "Could you quickly put in the opening hours? For tomorrow." The sprint is running, the Product Owner is Ida. What should Mina say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Write a ticket."', why: 'And then? Who looks at it?' },
      { text: '"Sure, straight away."', why: 'Then nobody knows about it, and the sprint goal gets a little less likely each day.' },
      { text: '"Please talk to Ida, she decides on the order. If it\'s urgent, we\'ll see today what we can swap for it."', why: 'One person orders the backlog. And the door is open.' },
      { text: '"No, we\'re in the sprint."', why: 'By the book, but Rosa has the feeling that she\'s talking to a wall.' }
    ],
      answer: 2
    },
    {
      id: 'who-does-what-2',
      title: 'Who is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Product Owner', 'Developers', 'Scrum Master'],
      items: [
      { text: 'Explains why the messages come before the care tips', bucket: 'Product Owner', why: '' },
      { text: 'Says no to a wish from Omar', bucket: 'Product Owner', why: '' },
      { text: 'Say that three stories fit, and no more', bucket: 'Developers', why: '' },
      { text: 'Decide which database is used', bucket: 'Developers', why: '' },
      { text: 'Finds out why the tablet hasn\'t been ordered for two weeks', bucket: 'Scrum Master', why: '' },
      { text: 'Notices that Lee has stopped saying anything in the retrospective', bucket: 'Scrum Master', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Who orders the Product Backlog?', options: ['The Scrum Master', 'The Developers together', 'The Product Owner', 'The project manager'], answer: 2, explain: 'They can delegate the work on it, but not the responsibility.' },
    { q: 'Who decides how much is taken into the sprint?', options: ['The Product Owner', 'The Developers', 'The Scrum Master', 'Whoever pays'], answer: 1, explain: 'The Product Owner says what\'s most important. How much of it is possible, only those who do it know.' },
    { q: 'What\'s the Scrum Master responsible for?', options: ['For the result of the product', 'For the holidays of the team', 'For the effectiveness of the team and that Scrum is understood', 'For assigning tasks'], answer: 2, explain: 'Leading without being anybody\'s boss.' }
  ],
  project:
  {
    id: 'who-does-what-p',
    title: 'Who decides with you?',
    instructions: `<p>Take a team that you know.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who decides what\'s important? Is it one person?', placeholder: '...', rows: 4 }, { label: '2. Who decides how much is possible?', placeholder: '...', rows: 4 }, { label: '3. Who sees to it that working together works?', placeholder: '...', rows: 4 }, { label: '4. Where do two people decide the same thing, and where nobody?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s one name for each question, or I wrote "nobody"', 'I found a double or a gap', 'I have a suggestion for one of them'],
    model: `<p><b>School choir. Important:</b> officially the choirmaster, in fact the parents' chat.</p>
<p><b>How much:</b> nobody. In December we had four concerts.</p>
<p><b>Working together:</b> Noor, without anybody having asked her to. She organises lifts and talks to those who stop coming.</p>
<p><b>Double:</b> songs, choirmaster and chat. <b>Gap:</b> how much.</p>
<p><b>Suggestion:</b> The choirmaster decides alone on songs and says so by September. For the number of concerts, we ask the singers in January: "How many can you manage?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
