window.LESSONS.push({
  id: 'improve-process',
  title: 'Improving the process',
  summary: 'Small tested changes, one after the other.',
  sections: [
    {
      heading: 'Not everything at once',
      html: `
<p>The queue at the counter is too long. On Monday, the team changes everything: new table, new order, two people instead of one, the app instead of paper. In the evening it's better. Or worse. <b>And nobody knows why.</b></p>
<p>Improving means: change <b>one</b> thing, measure, learn, then the next. It's slower at the beginning and faster in the end.</p>
`
    },
    {
      heading: 'The four steps',
      html: `
<p>The circle is called <b>PDSA</b> (or PDCA), and W. Edwards Deming made it known:</p>
<ol><li><b>Plan:</b> What do we want to change, and what do we expect? Write down the number.</li><li><b>Do:</b> Small. One shop, one week.</li><li><b>Study:</b> Was it as we expected? If not, what do we learn from it?</li><li><b>Act:</b> Keep it, change it, or drop it. Then the next round.</li></ol>
<p>The most important step is the one that's left out most often: the <b>expectation beforehand</b>. Without it, every result looks as if you had wanted it that way.</p>
`
    },
    {
      heading: 'Who has the ideas?',
      html: `
<p>The people who do the work. They know where it pinches. Your part is to give them time, protect them, and make sure that a failed attempt is treated as knowledge. The Japanese word <b>kaizen</b> simply means "change for the better", and it means many small steps by everybody instead of one big one by a consultant.</p>
`,
      tip: 'Keep a small notebook: date, change, expectation, result. After half a year it\'s the most valuable book in the company.'
    }
  ],
  exercises: [
    {
      id: 'improve-process-1',
      title: 'One round',
      instructions: `<p>Bring the round into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Watch: where does the time go?', 'Choose one change and write down what you expect', 'Try it small, for one week in one shop', 'Compare the result with the expectation', 'Keep it, change it, or drop it', 'Choose the next one']
    },
    {
      id: 'improve-process-2',
      title: 'Better by chance?',
      instructions: `<p>After the new sign, waiting time falls from 5.4 to 5.1 minutes in one week. "Success!" says Milo. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Great, on to the next."', why: 'Perhaps. But last week it was 5.1 too, without a sign.' },
      { text: '"What did we expect, and how much does it usually vary? Let\'s look at two more weeks."', why: '0.3 minutes is within the noise from the last lesson.' },
      { text: '"That\'s nothing."', why: 'You don\'t know that either.' },
      { text: '"Let\'s put up three signs."', why: 'Three times something whose effect you don\'t know.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why do you change only one thing at a time?', options: ['To save money', 'Because otherwise nobody knows what helped', 'Because people don\'t like change', 'So that it takes longer'], answer: 1, explain: 'And you can take it back.' },
    { q: 'Which step of PDSA is forgotten most often?', options: ['Doing', 'Writing down the expectation beforehand and comparing with it afterwards', 'Beginning again', 'Informing the boss'], answer: 1, explain: 'Without an expectation, every result looks like a success.' },
    { q: 'An attempt failed. What\'s that worth?', options: ['Nothing', 'Someone has to answer for it', 'Knowledge: you know now what doesn\'t work, and often why', 'A reason to stop'], answer: 2, explain: 'As long as it was small and nobody gets punished.' }
  ],
  project:
  {
    id: 'improve-process-p',
    title: 'Your small round',
    instructions: `<p>Improve something in your everyday life in one week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s bothering you, and how do you measure it? The value today', placeholder: '...', rows: 4 }, { label: '2. One change, and what you expect of it (a number)', placeholder: '...', rows: 4 }, { label: '3. After a week: the result', placeholder: '...', rows: 4 }, { label: '4. Keep, change or drop? What have you learned?', placeholder: '...', rows: 4 }],
    checklist: ['Only one thing was changed', 'The expectation was written down before', 'I\'d also have been satisfied with "it doesn\'t help"'],
    model: `<p><b>Bothering:</b> I go to bed too late. Average of the last seven days: 00:20.</p>
<p><b>Change:</b> The phone charges in the kitchen from 22:30. <b>Expectation:</b> 40 minutes earlier.</p>
<p><b>After a week:</b> 23:45, so 35 minutes. On two evenings I forgot, and those were the late ones.</p>
<p><b>Keep,</b> and next week: an alarm at 22:25 so that I don't forget. <b>Learned:</b> it wasn't a lack of discipline, it was the phone on the bedside table.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
