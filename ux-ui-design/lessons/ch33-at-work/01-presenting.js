window.LESSONS.push({
  id: 'presenting',
  title: 'Presenting a design',
  summary: 'Problem, choice, evidence, question.',
  sections: [
    {
      heading: '"So, first of all, I\'ve got 42 slides"',
      html: `
<p>Noor's first presentation at Lantern Ferries went like this: "Here at the top is the header. I chose this teal because it's calm. Then I made the corners round ..." After four minutes, Grace asked: "Can the logo be bigger?" Of course. <b>Nothing else had been offered to talk about.</b></p>
<p>Whoever shows screens gets opinions about screens. Whoever tells of a problem gets help with the problem.</p>
`
    },
    {
      heading: 'The order that nearly always works',
      html: `
<ol><li><b>Problem,</b> with a number and a person.</li><li><b>Goal:</b> how will we know that it's better?</li><li><b>What we've decided,</b> at most three decisions. For each: <i>"We've done ... because ..."</i></li><li><b>Evidence:</b> the test, the research.</li><li><b>What we rejected,</b> and why.</li><li><b>The question.</b> What do you need <b>from these people, today</b>?</li></ol>
`
    },
    {
      heading: 'The sentence that saves meetings',
      html: `
<p>Say at the beginning what it's about:</p>
<p>> "Today, it's about the <b>order of the steps.</b> Colours and words are still coming. At the end, I need a decision: account before or after paying?"</p>
<p>Without that sentence, everybody talks about whatever catches their eye.</p>
`
    },
    {
      heading: 'Different people, different talks',
      html: `
<div class="tbl"><table><tr><th>Who</th><th>Wants to know</th><th>Give them</th></tr><tr><td>Grace, management</td><td>Is it worth it? What does it cost?</td><td>One number, one person, one question. 5 minutes</td></tr><tr><td>Theo, development</td><td>What happens if ...?</td><td>The flow with all states</td></tr><tr><td>Bea, window 1</td><td>What changes for me tomorrow?</td><td>Try it out</td></tr><tr><td>Designers</td><td>Why like that?</td><td>Alternatives, open points</td></tr></table></div>
`
    },
    {
      heading: 'When something goes wrong',
      html: `
<ul><li><b>"Can you go back?"</b> Number the pages.</li><li><b>A question that you can't answer:</b> "I don't know. I'll tell you by Thursday." Then do it.</li><li><b>Somebody tells their own story:</b> note it down, thank them, back to the question.</li><li><b>The projector dies:</b> tell it without pictures. If that works, it was good.</li></ul>
`,
      tip: 'Tell it to somebody who has nothing to do with it, in two minutes, without a picture. If they can say afterwards what the problem is, you\'re ready.'
    }
  ],
  exercises: [
    {
      id: 'presenting-1',
      title: 'The first five sentences',
      instructions: `<p>Write the beginning of the talk for Grace about the step "Account".</p>`,
      kind: 'doc',
      title: 'Beginning: the step "Account"', facts: '<b>Now:</b> of 100 who start, 46 finish. The biggest leak: the step "Account" before paying, where 38 of 100 leave. <b>Marek</b> stood at the pier with two children: "I only want a ticket, not a relationship." <b>Tested:</b> with an optional account after paying, 5 of 5 finished. <b>Cost:</b> one week. <b>Disadvantage:</b> fewer email addresses for Priya.',
parts: [
  { id: 'prob', label: 'The problem, with a number', hint: 'One sentence.', rows: 2, need: [[{ number: true }, 'a number'], [{ not: ['screen', 'layout', 'colour'] }, 'no talk about the screen yet']] },
  { id: 'who', label: 'A person', hint: 'What happened to them?', rows: 2, need: [[['Marek'], 'Marek']] },
  { id: 'dec', label: 'The decision, with "because"', hint: 'We suggest ... because ...', rows: 2, need: [[['because'], 'because'], [['after', 'optional', 'voluntary'], 'what\'s changing']] },
  { id: 'honest', label: 'The disadvantage, honestly', hint: 'What do we lose?', rows: 2, need: [[['email', 'address', 'Priya'], 'the email addresses']] },
  { id: 'ask', label: 'The question to Grace', hint: 'Can be answered with yes or no.', rows: 2, need: [[['?'], 'a question mark']] }
],
check: ['I need less than a minute for it.', 'Grace could answer now.'],
      solution: `prob: Of 100 people who want to buy a ticket, 38 leave at the step "Account".
who: Marek stood at the pier with two children and said: "I only want a ticket, not a relationship."
dec: We suggest asking for the account after paying, and only if people want it, because in the test 5 of 5 finished that way.
honest: We'll get fewer email addresses for the newsletter. Priya knows about it.
ask: May we take one week and change it before the season?`
    },
    {
      id: 'presenting-2',
      title: '"Does anybody have any feedback?"',
      instructions: `<p>That's how Noor always ends. What would be better?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"It\'s great, isn\'t it?"', why: 'Then everybody nods.' },
      { text: '"Which of the two orders fits our regulars better, and why?"', why: 'An exact question gets an exact answer.' },
      { text: 'Ask nothing and thank everybody', why: 'Then nothing\'s been decided.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a good presentation of a design begin with?', options: ['With the finished screen', 'With the problem, a number and a person', 'With the colours, and why you chose exactly these and not any of the others'], answer: 1, explain: 'Then everybody knows what to look at.' },
    { q: 'What do you say at the beginning so that people talk about the right thing?', options: ['What it\'s about today, and what isn\'t open for discussion yet', 'That you only want to hear praise', 'How long you\'ve been working on it, and how many evenings and weekends it has cost you'], answer: 0, explain: 'And which decision you need.' },
    { q: 'You don\'t know the answer to a question. What do you do?', options: ['Make something up that sounds plausible', 'Say that it isn\'t important at the moment and move on as quickly as you possibly can', '"I don\'t know. You\'ll get the answer by Thursday."'], answer: 2, explain: 'And then deliver it.' }
  ],
  project:
  {
    id: 'presenting-p',
    title: 'Your talk',
    instructions: `<p>Prepare a talk of five minutes about your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'To whom, and what do you need from them?', placeholder: '...', rows: 4 }, { label: 'Problem, person, goal', placeholder: '...', rows: 4 }, { label: 'Three decisions with "because"', placeholder: '...', rows: 4 }, { label: 'Evidence, and what you rejected', placeholder: '...', rows: 4 }, { label: 'The exact question at the end', placeholder: '...', rows: 4 }],
    checklist: ['The first screen appears only after I\'ve told of the problem'],
    model: `<p><b>To:</b> the housemates, by the sink. <b>I need:</b> two weeks of trying it out.</p>
<p><b>Problem:</b> three forgotten bins in November, 41 messages about it. <b>Person:</b> Mrs Petrov, who carried them out in the rain.</p>
<p><b>Decisions:</b> one question on the screen, because nobody looks for longer. Names instead of points, because Sam otherwise ... <b>Rejected:</b> alarm sounds.</p>
<p><b>Question:</b> "Shall we try it for two weeks, and stop if one of you doesn't like it?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
