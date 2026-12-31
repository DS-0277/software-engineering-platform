window.LESSONS.push({
  id: 'one-clear-problem',
  title: 'One clear problem',
  summary: 'The problem statement and "how might we".',
  sections: [
    {
      heading: 'Twelve problems, one summer',
      html: `
<p>On the wall hang twelve problems. You have fourteen weeks. If you work on all of them a little, at the end none of them is solved.</p>
<p>So choose. For each problem, three questions: <b>How many</b> does it affect? <b>How badly</b>? <b>Can we</b> do something about it, here and now?</p>
<p>Then write it down in one sentence, the <b>problem statement</b>:</p>
<p>> <b>Leila</b>, who comes off a night shift, <b>needs</b> to know early whether the ferry sails, <b>because</b> otherwise the way to the pier or two hours of sleep are lost.</p>
<p>Person, need, reason. The "because" comes from the research, not from your head.</p>
`
    },
    {
      heading: 'Neither too wide nor too narrow',
      html: `
<ul><li><b>Too wide:</b> "Passengers need a better journey." You can put anything into that.</li><li><b>Too narrow:</b> "Leila needs a push message at 6:15." That's the solution already.</li><li><b>Right:</b> a need with room for many ideas.</li></ul>
<p>The test: can you quickly think of <b>five quite different</b> solutions? If only one occurs to you, it's too narrow. If fifty occur to you, it's too wide.</p>
`
    },
    {
      heading: 'How might we ...?',
      html: `
<p>To get from the problem to ideas, turn it into a question: <b>"How might we ...?"</b> Each word has a purpose. <i>How:</i> there's a way. <i>Might:</i> nothing has to be right yet. <i>We:</i> together.</p>
<p>From one problem come several questions, and each opens another door:</p>
<ul><li>How might we tell Leila <b>before</b> the way to the bus?</li><li>How might we make the <b>waiting</b> as pleasant as on the couch?</li><li>How might we make <b>Kaya's</b> message better instead of replacing it?</li><li>How might we make sure that no ferry is ever cancelled by <b>surprise</b>?</li></ul>
`,
      tip: 'Read the problem statement to somebody who was in the talks. If they say "Yes, exactly!", it\'s right. If they say "Hm, you could put it like that", it isn\'t yet.'
    }
  ],
  exercises: [
    {
      id: 'one-clear-problem-1',
      title: 'From the wall to one sentence',
      instructions: `<p>Write the problem statement for the families, and three "How might we" questions that lead in different directions.</p>`,
      kind: 'doc',
      title: 'The problem we solve',
facts: '<p><b>From the wall</b></p><ul><li>3 of 4 families leave the price list and go to the window</li><li>It doesn\'t say from which age children pay, nor what bicycles cost</li><li>"I feel silly asking such things with a queue behind me." (F2)</li><li>One family missed the ferry</li></ul>',
parts: [
  { id: 'ps', label: 'Problem statement', hint: 'Marek, who ..., needs ..., because ...', rows: 4, need: [[['marek', 'families', 'family', 'parents'], 'A person or group'], [['needs', 'need'], 'A need'], [['because'], 'A reason'], [{ not: ['app', 'button', 'table', 'website', 'calculator'] }, 'No solution']] },
  { id: 'q1', label: 'How might we 1', rows: 2, need: [[['how might we'], 'Begins with "How might we"'], [{ min: 7, max: 25 }, 'Neither too short nor too long']] },
  { id: 'q2', label: 'How might we 2', rows: 2, need: [[['how might we'], 'Begins with "How might we"'], [function (t, a) { return t.trim().toLowerCase() !== (a.q1 || '').trim().toLowerCase() && t.length > 20; }, 'Different from the first one']] },
  { id: 'q3', label: 'How might we 3', rows: 2, need: [[['how might we'], 'Begins with "How might we"'], [function (t, a) { return [a.q1, a.q2].every(function (x) { return t.trim().toLowerCase() !== (x || '').trim().toLowerCase(); }) && t.length > 20; }, 'Different from the other two']] }
],
check: ['I can think of five different solutions for the problem'],
      hint: 'One question could be about the moment before the trip, one about the queue, and one about the feeling of being silly.',
      solution: `ps: Marek, who travels with two children for the first time, needs to be sure of the whole price before queuing, because asking in front of others is embarrassing and costs time.
q1: How might we make the whole price clear to families before they leave home?
q2: How might we make asking feel normal, even with a queue behind you?
q3: How might we make prices so simple that nobody has to ask about them?`
    },
    {
      id: 'one-clear-problem-2',
      title: 'Two problems, one decision',
      instructions: `<p>Problem A affects 300 people on 18 days a year, badly. Problem B affects 20 people every day, a little. Which one do you take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'B, because it\'s every day', why: '20 people times 365 days, a little each time. It\'s worth calculating. But "badly" weighs more.' },
      { text: 'A, and write down why, and that B comes next', why: 'The decision is made, and everybody can follow it.' },
      { text: 'Both at once, so that nobody\'s disappointed', why: 'Then in autumn, two things are half finished.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What are the three parts of a problem statement?', options: ['Person, need, reason', 'Problem, solution, price', 'Beginning, middle and end'], answer: 0, explain: 'And the reason comes from the research.' },
    { q: '"Leila needs a push message at 6:15." What\'s wrong with it?', options: ['It\'s too wide', 'It contains the solution already', 'The time is wrong'], answer: 1, explain: 'The need is: to know early. A message is one of many ways.' },
    { q: 'What does the word "might" do in "How might we ...?"', options: ['It makes the question more polite', 'It shows that the team doesn\'t trust itself with a real answer', 'It leaves room for ideas that needn\'t be right yet'], answer: 2, explain: 'That\'s what you want just before a round of sketching.' }
  ],
  project:
  {
    id: 'one-clear-problem-p',
    title: 'Your problem in one sentence',
    instructions: `<p>Take one of your findings from this chapter or something you know well.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The person and the situation', placeholder: '...', rows: 4 }, { label: 'What do they need (not: which product)?', placeholder: '...', rows: 4 }, { label: 'Because ... (what\'s your evidence?)', placeholder: '...', rows: 4 }, { label: 'The whole sentence', placeholder: '...', rows: 4 }, { label: 'Three "How might we" questions in different directions', placeholder: '...', rows: 4 }],
    checklist: ['I could think of five different solutions', 'The "because" was seen or heard, not made up'],
    model: `<p><b>Person:</b> Rosa, who is starting to exercise again after an operation.</p>
<p><b>Needs:</b> to find out without an audience what a machine is for.</p>
<p><b>Because:</b> Rosa said twice, "I don't want to ask", and used only the bicycle.</p>
<p><b>Sentence:</b> Rosa, who is starting again after an operation, needs to find out unobserved what the machines are for, because asking in the busy hall is unpleasant.</p>
<p><b>HMW:</b> ... make asking normal? ... explain the machine without a sign? ... give newcomers a quiet hour?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
