window.LESSONS.push({
  id: 'can-we-should-we',
  title: 'Can we, should we?',
  summary: 'Technical, money, legal, operational and time checks.',
  sections: [
    {
      heading: 'Five gates',
      html: `
<p>An idea can solve a real problem and still be a bad project. A <b>feasibility check</b> opens five gates, one after the other:</p>
<ol><li><b>Technical:</b> can it be built, with what we know and have?</li><li><b>Money:</b> is it worth more than it costs, including the years after?</li><li><b>Legal:</b> may we do it? Private data, rights, rules of the trade.</li><li><b>Operational:</b> will the people who have to work with it really do so?</li><li><b>Time:</b> is it ready when it's needed?</li></ol>
<p>Some remember it as <b>TELOS</b>: technical, economic, legal, operational, schedule.</p>
`
    },
    {
      heading: 'The quick check first',
      html: `
<p>You don't need a report of 40 pages. For each gate, ask one question whose answer could <b>stop</b> the project. Begin with the gate that you trust least, not with the easiest one.</p>
<p>For Plant Clinic it was the fourth. "Will Lena really answer 60 photos a day beside her work?" Noor asked. Lena took out a pencil: three minutes each, that's three hours. On Mondays that's impossible. So they agreed: answers within one working day, and Omar helps on Mondays.</p>
<p>That was a talk of ten minutes. Without it, a wonderful app would have waited for answers.</p>
`
    },
    {
      heading: 'Three possible results',
      html: `
<ul><li><b>Go:</b> no gate stops us.</li><li><b>Go, if ...:</b> a condition that somebody looks after, with a date.</li><li><b>No:</b> and that's a good result as well. A "no" in week 2 costs a few thousand dollars. In month 8, it costs the budget and the mood.</li></ul>
`,
      tip: 'Write the "no" down with its reason. The same idea will come back in a year, and then you only have to look at whether the reason still holds.'
    }
  ],
  exercises: [
    {
      id: 'can-we-should-we-1',
      title: 'Which gate?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Technical', 'Money', 'Legal', 'Operational', 'Time'],
      items: [
      { text: 'Can a photo from an old phone show the spots at all?', bucket: 'Technical', why: 'Try it out.' },
      { text: 'After five years, does it bring in more than it costs?', bucket: 'Money', why: 'Do the sum.' },
      { text: 'May we keep photos on which people can be seen?', bucket: 'Legal', why: 'Rules on private data.' },
      { text: 'Will the shops really type in every booking, also on a full Saturday?', bucket: 'Operational', why: 'People decide whether it lives.' },
      { text: 'Is it ready before the plant fair?', bucket: 'Time', why: 'Otherwise the best week of the year is gone.' },
      { text: 'Who answers the photos while Lena is on holiday?', bucket: 'Operational', why: 'Nobody has thought of it yet.' }
    ]
    },
    {
      id: 'can-we-should-we-2',
      title: 'A condition or a wish?',
      instructions: `<p>The check says: "Go, if the label printer can be controlled from our program." What has to be added so that it's a real condition?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Hopefully."', why: 'That isn\'t a plan.' },
      { text: 'Who finds out, by when, and what we do if the answer is no.', why: 'Then the condition has legs.' },
      { text: 'A larger budget.', why: 'Money doesn\'t make the printer talk.' },
      { text: 'Nothing. Everybody knows about it.', why: 'In April, everybody will remember it at the same time.' }
    ],
      answer: 1,
      explain: 'Every "if" needs a name, a date, and a plan for "no".'
    }
  ],
  quiz: [
    { q: 'What does the operational gate ask?', options: ['Whether the servers are fast', 'Whether people will really work with it', 'Whether the contract is signed'], answer: 1, explain: 'The best program is useless if nobody fills in the calendar.' },
    { q: 'With which gate do you begin?', options: ['With the first one on the list', 'With the easiest one', 'With the one you trust least'], answer: 2, explain: 'If it stops you, you\'ve saved yourself the other four.' },
    { q: '"No" is the result of the check in week 2. What is that?', options: ['A success: it was cheap to find out', 'A waste of two weeks', 'A reason to look for somebody to blame'], answer: 0, explain: 'Write down the reason. The idea will come back.' }
  ],
  project:
  {
    id: 'can-we-should-we-p',
    title: 'Check your own idea',
    instructions: `<p>Take your idea from Lesson 4.1, or: "A machine in the shop that recognises plant diseases by itself."</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Technical: the one question that could stop it', placeholder: '...', rows: 4 }, { label: '2. Money: a rough sum', placeholder: '...', rows: 4 }, { label: '3. Legal: what has to be asked, and whom?', placeholder: '...', rows: 4 }, { label: '4. Operational: who has to work differently?', placeholder: '...', rows: 4 }, { label: '5. Time: until when, and why?', placeholder: '...', rows: 4 }, { label: '6. Your result: go, go if ..., or no', placeholder: '...', rows: 4 }],
    checklist: ['I began with the gate that I trust least', 'Every "if" has a name and a date', 'I\'d dare to say no'],
    model: `<p><b>Idea: the machine in the shop.</b> <i>Least trusted:</i> operational. Would people put their leaf into a box?</p>
<p><b>Technical:</b> recognising from a photo works for some diseases. For ours? A trial with 50 photos would show it.</p>
<p><b>Money:</b> about $30,000 for three machines. It replaces perhaps an hour of advice a day: $9,000 a year. That takes more than three years, without repairs.</p>
<p><b>Legal:</b> wrong advice about poisonous plants. Ask our insurance.</p>
<p><b>Time:</b> no hurry.</p>
<p><b>Result:</b> no, for now. The photo by phone costs a tenth and reaches people at home.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
