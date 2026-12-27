window.LESSONS.push({
  id: 'scope-creep',
  title: 'Scope creep and change requests',
  summary: 'Small extras, what they really cost, and a fair way to deal with them.',
  sections: [
    {
      heading: 'It never comes as a big one',
      html: `
<p>Nobody says: "Please make the project 40% larger." They say: "While you're at it, could you also..." A socket here, a shelf there. Each one is small, each one is sensible, and each time it would be petty to say no. After eight weeks you are three weeks late, and nobody can say why.</p>
<p>That is <b>scope creep</b>: the scope grows without anybody having decided it. The changes aren't the problem. The problem is that nobody saw their price.</p>
`
    },
    {
      heading: 'What a small extra really costs',
      html: `
<p>An extra socket for $90. That sounds like an hour of work. But: the drawing has to be changed (1 hour), the electrician comes again (travel, $60), the wall that has just been painted is opened (half a day), and the painter comes once more. The socket costs $90, and <b>the change costs $540 and two days</b>.</p>
<p>You don't have to refuse it. You have to say it.</p>
`
    },
    {
      heading: 'A fair way',
      html: `
<p>It needs four steps, and for small things they take five minutes:</p>
<ol><li><b>Write it down.</b> Who wants what, and why? One line is enough.</li><li><b>Find out the price.</b> Days, money, risk, what it touches. Ask those who do the work.</li><li><b>Decide,</b> at the right level. Within your limits: you. Above: Rosa.</li><li><b>Change the plan, and tell people.</b> Or say no, and give the reason.</li></ol>
<p>The nicest answer to a wish isn't "yes" and isn't "no". It's: <b>"Gladly. It costs three days or $400. What would you like to leave out for it?"</b></p>
`,
      tip: 'Say yes to the person and be careful with the wish: "Good idea. I\'ll find out what it means and tell you tomorrow."'
    }
  ],
  exercises: [
    {
      id: 'scope-creep-1',
      title: 'From wish to decision',
      instructions: `<p>Put the way of a change request in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Somebody has a wish', 'Write it down: who, what, why', 'Ask those who do the work what it costs in days and money', 'Decide at the right level', 'Change plan and scope statement', 'Tell everybody it touches, also if it\'s a no']
    },
    {
      id: 'scope-creep-2',
      title: 'The generous developer',
      instructions: `<p>Mina has built something into the app that nobody asked for: customers can now give the plants names. "It only took two days, and it's cute!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Take it out again."', why: 'Then it costs another day.' },
      { text: '"It\'s charming. And I\'d have liked to decide together, because now the message for customers comes two days later. Let\'s talk next time before you start."', why: 'That is scope creep from the inside. It has its own name: <i>gold plating</i>.' },
      { text: 'You say nothing.', why: 'Next week there are birthday cards for plants.' },
      { text: '"Great, thank you!"', why: 'It is cute. But two days are missing somewhere else, and nobody decided it.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is scope creep?', options: ['A project with too large a scope', 'The scope grows step by step, without anybody deciding it', 'A change that the sponsor wants', 'A mistake in the scope statement'], answer: 1, explain: 'Every change can be right. What is missing is the decision.' },
    { q: 'What is the best answer to "Could you just quickly..."?', options: ['"No."', '"Of course."', '"Gladly. I\'ll tell you tomorrow what it costs, and then we decide."', '"Ask Rosa."'], answer: 2, explain: 'Friendly to the person, careful with the wish.' },
    { q: 'The law requires a change. What do you do?', options: ['Refuse it, the scope is signed', 'Do it quietly', 'Write it down and price it like every other change, only that the answer is clear', 'Wait until somebody checks'], answer: 2, explain: 'It also needs days and money, and Rosa has to know.' }
  ],
  project:
  {
    id: 'scope-creep-p',
    title: 'A change request',
    instructions: `<p>In week five of the app test, Ida wants customers to be able to choose a time for collecting. Mina estimates four days. There are five weeks left, and everything is planned. Write the change request and your recommendation.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who wants what, and why?', placeholder: '...', rows: 4 }, { label: '2. What does it cost: days, money, risk, what does it touch?', placeholder: '...', rows: 4 }, { label: '3. What could be left out for it?', placeholder: '...', rows: 4 }, { label: '4. Your recommendation, and who decides', placeholder: '...', rows: 4 }],
    checklist: ['The reason is in there, not only the wish', 'I looked at what it touches, not just at the building time', 'There is a real exchange, not "we\'ll manage somehow"', 'The right person decides'],
    model: `<p><b>Who, what, why:</b> Ida wants customers to choose a time for collecting, because on Saturdays at eleven, fifteen people come at once.</p>
<p><b>Price:</b> four days of building, one day of testing. The list of the shop team has to show the times. No additional money. Risk: Mina has less air at the end.</p>
<p><b>In exchange:</b> the order history (four days) goes to "later". Eleven of 90 customers have asked for it so far.</p>
<p><b>Recommendation:</b> Yes, with the exchange. The queue is the reason for the whole app. The decision is mine, since it stays within ten weeks and $8,000. I tell Rosa on Friday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
