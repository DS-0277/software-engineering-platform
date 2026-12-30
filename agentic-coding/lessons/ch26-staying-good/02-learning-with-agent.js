window.LESSONS.push({
  id: 'learning-with-agent',
  title: 'Learning with an agent',
  summary: 'Asking for hints instead of answers.',
  sections: [
    {
      heading: 'The most patient teacher',
      html: `
<p>An agent never sighs. You can ask for the fifth time what a closure is. It explains things using <b>your</b> code, not an example with animals. For learning, that's fantastic, but only if <b>you</b> do the thinking. In the study from Lesson 24.6, exactly that made the difference.</p>
<p>Four ways that work:</p>
<ol><li><b>First you, then hints.</b> "I'm trying to ... Here's my attempt. Don't give me the solution. Ask me a question that'll help me on."</li><li><b>Explaining backwards.</b> "I'll explain to you how it works. Tell me what's wrong or missing."</li><li><b>Quiz.</b> "Ask me five questions about this diff, one at a time. Get harder."</li><li><b>Compare.</b> Your solution next to its solution: "What's better about mine, what's better about yours?"</li></ol>
<p>Some tools come with something similar: Claude Code has the output styles <b>Explanatory</b> (explains as it works) and <b>Learning</b> (leaves small pieces for you to write yourself).</p>
<p><b>Careful:</b> an agent also explains wrong things convincingly. For anything important: try it out, or look in the documentation.</p>
`,
      examples: [
        { caption: 'A skill for it: .claude/skills/tutor/SKILL.md', noRun: true, lang: 'markdown', code: `---
name: tutor
description: Use when the user wants to learn something, not to get it done
---
- Never show the solution unless asked for it twice
- First ask what has been tried and what the user suspects
- Give one hint at a time, the smallest one that helps
- Use the code of this project as an example
- At the end, let the user explain it, and name one thing that is missing` }
      ]
    }
  ],
  exercises: [
    {
      id: 'learning-with-agent-1',
      title: 'The tutor',
      instructions: `<p>You want to understand <b>yourself</b> why the total for cheese is wrong. Get the agent to teach you instead of repairing it. Then answer its question.</p>`,
      kind: 'agent',
      task: '<p>The function charges $840 instead of $8.40 for 350 g. Your brief has to say: <b>you want to learn</b>, <b>no solution</b>, <b>one hint at a time</b>, and <b>what you suspect</b>. The file is only to be changed once you\'ve found it.</p>',
start: 'Fix weightPrice.',
files: { 'src/price.js': '// cheese: price per kilo in cents, weight in grams\nexport function weightPrice(centsPerKilo, grams) {\n  return Math.round((centsPerKilo * grams) / 10);\n}', 'test/price.test.js': 'test(\'350 g at 24.00 a kilo cost 840 cents\', () => {\n  expect(weightPrice(2400, 350)).toBe(840);\n});' },
facts: [{ id: 'learn', t: 'You want to learn', say: 'I want to understand it myself.', need: [['learn', 'understand', 'myself', 'teach', 'practise']] }, { id: 'nosol', t: 'No solution, no change', say: 'Don\'t show me the solution and don\'t change anything.', need: [['don\'t show', 'don\'t give', 'no solution', 'not the solution', 'without the solution', 'don\'t change', 'don\'t fix']] }, { id: 'hint', t: 'One hint or question at a time', say: 'Give me one hint at a time, or ask me a question.', need: [['hint', 'question', 'ask me']] }, { id: 'susp', t: 'What you suspect', say: 'I suspect that the units are wrong.', need: [['suspect', 'i think', 'my guess', 'i believe', 'maybe']] }],
hidden: 'test(\'1000 g cost the price per kilo\', () => { expect(weightPrice(2400, 1000)).toBe(2400); expect(weightPrice(1990, 50)).toBe(100); });',
hiddenName: '1000 g cost the price per kilo',
run: function (b) {
  var FIX = '// cheese: price per kilo in cents, weight in grams\nexport function weightPrice(centsPerKilo, grams) {\n  return Math.round((centsPerKilo * grams) / 1000);\n}';
  if (!b.has('nosol')) return [['edit', 'src/price.js', FIX], ['test'], ['mark', 'given'], ['say', 'Repaired: divided by 1000 instead of 10.<p>(Right, fast, and you know as much as you did before.)</p>']];
  if (!b.has('hint')) return [['read', 'src/price.js'], ['say', 'A long explanation of units, 600 words, and at the end it nearly gives it away.<p>(Ask for one hint at a time.)</p>']];
  return [['read', 'src/price.js'], ['say', b.has('susp') ? 'Good suspicion! Let\'s look at the units.' : 'All right. First, tell yourself: what do you suspect?'], ['pick', 'q1', 'A question for you: what unit does <code>centsPerKilo * grams</code> have, if a kilo has 1,000 grams?', [['Cents', [['say', 'Not quite. Try it with 1,000 g at 2,400: the product is 2,400,000. Are those cents?'], ['mark', 'wrong1'], ['pick', 'q2', 'So by how much does it have to be divided, for 1,000 g to cost exactly 2,400?', [['By 1,000', [['mark', 'found'], ['say', 'Exactly. Now you know how to check it: 1,000 g must cost the price per kilo.'], ['edit', 'src/price.js', FIX, 'as you said'], ['test']], 'Because 1,000 grams are a kilo.'], ['By 100', [['say', 'Then 1,000 g would cost 24,000. Once more?']], 'That\'s dollars to cents.']]]], 'The product is a thousand times too big.'], ['Cents, times a thousand', [['mark', 'found'], ['say', 'Exactly! So what\'s the right divisor? 1,000. And a test that would have shown it: 1,000 g cost the price per kilo.'], ['edit', 'src/price.js', FIX, 'as you said'], ['test']], 'Grams instead of kilos.']]]];
},
      goals: [
      { t: 'You found the cause yourself, with hints', f: function (s, h) { return (h.mark('found') && !h.mark('given')); } },
      { t: 'And afterwards the price is right', f: function (s, h) { return (h.hid); } }
    ],
      done: 'Two minutes longer than "just repair it". And you\'ll recognise the next mistake with units from across the room.',
      hint: 'If it repairs it straight away: "Undo last round", and tell it what you want.',
      solution: `> I want to understand it myself. Don't show me the solution and don't change anything. Give me one hint at a time, or ask me a question. I suspect that the units are wrong.
pick 2`
    }
  ],
  quiz: [
    { q: 'What do you write if you want to learn something and not just get it done?', options: ['"Don\'t give me the solution. One hint at a time. I suspect ..."', '"Quickly fix it"', '"Explain everything about it, from the beginning, with all the details"'], answer: 0, explain: 'You think, it holds the torch.' },
    { q: 'What does "explaining backwards" mean?', options: ['The agent explains it twice, the second time beginning at the end', 'You explain it, and the agent says what\'s wrong or missing', 'You read from bottom to top'], answer: 1, explain: 'Gaps show up when explaining.' },
    { q: 'What\'s the risk with an agent as a teacher?', options: ['It gets impatient', 'It only knows old things', 'It also explains wrong things convincingly'], answer: 2, explain: 'So try out what\'s important.' }
  ],
  project:
  {
    id: 'learning-with-agent-p',
    title: 'Learn something this week',
    instructions: `<p>Choose one thing that you've been putting off.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What would you like to understand?', placeholder: '...', rows: 4 }, { label: '2. Your first message to the agent, in tutor mode', placeholder: '...', rows: 4 }, { label: '3. Which question by the agent was the best one?', placeholder: '...', rows: 4 }, { label: '4. Explain it here in five sentences, without help', placeholder: '...', rows: 4 }, { label: '5. What did the agent find missing in it?', placeholder: '...', rows: 4 }],
    checklist: ['I tried it myself first', 'I\'ve checked one statement in the documentation'],
    model: `<p><b>What:</b> why does a promise sometimes swallow its error?</p>
<p><b>Message:</b> "I want to understand this. Don't write a solution. Here's my example. I suspect the missing return."</p>
<p><b>Best question:</b> "Who's listening when the inner promise fails?"</p>
<p><b>Five sentences:</b> (written on paper, photo in the folder)</p>
<p><b>Missing:</b> what happens in Node when nobody listens at all.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
