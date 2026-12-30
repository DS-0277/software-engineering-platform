window.LESSONS.push({
  id: 'testing-a-skill',
  title: 'Testing a skill',
  summary: 'With and without, on real tasks.',
  sections: [
    {
      heading: 'Does it help at all?',
      html: `
<p>You've written a skill, you're proud of it, and it feels good. That isn't proof. Perhaps the agent would have done just as well without it, and the skill only costs space. Or it helped with last year's model and holds back this one.</p>
<p>The test is simple: <b>the same tasks, once with and once without.</b> Three to five real ones, each in a new session. Then compare: right? How many steps? What did you have to correct?</p>
`
    },
    {
      heading: 'How to do it fairly',
      html: `
<ul><li><b>Real tasks from the past,</b> for which you know what the right result looks like</li><li><b>Decide beforehand what counts:</b> "The test at the edge is there", "The photo is under 300 KB", not "looks better"</li><li><b>More than one run.</b> Agents vary. Once is an anecdote, five times is a hint</li><li><b>Include one that it isn't meant for.</b> Does it do any harm there?</li></ul>
<p>If it doesn't help: <b>delete it.</b> That isn't a defeat. A skill less is a decision less for the agent. And test again after a large model update (Lesson 26.5).</p>
`
    }
  ],
  exercises: [
    {
      id: 'testing-a-skill-1',
      title: 'Is it worth it?',
      instructions: `<p>Fill in the table. Each task was run five times, with and without the skill. Numbers: how many times everything was right, and the average number of steps.</p>`,
      kind: 'sheet',
      sheet: `Task | Right without | Right with | Steps without | Steps with
Bread, sold by piece | 4 | 5 | 14 | 11
Cheese, sold by weight | 1 | 5 | 26 | 13
Fish, no photo | 2 | 4 | 21 | 14
Flowers, two people | 3 | 4 | 18 | 13
Only a price change | 5 | 4 | 6 | 9
Together | . | . | . | .
Share right, of 25 | . | . | . | .
!width A 200
!format B8:C8 0%`,
      goals: [
      { t: 'The sums are right', f: function (s, h) { return (h.near(h.v('B7'), 15) && h.near(h.v('C7'), 22) && h.near(h.v('D7'), 85) && h.near(h.v('E7'), 60)); } },
      { t: 'The shares are right', f: function (s, h) { return (h.near(h.v('B8'), 0.6) && h.near(h.v('C8'), 0.88)); } }
    ],
      done: '60% became 88%. And one row says: with a mere price change, it gets in the way. The description needs "Not for price changes".',
      hint: '<code>=SUM(B2:B6)</code>, and for the share <code>=B7/25</code>.',
      solution: `B7: =SUM(B2:B6)
C7: =SUM(C2:C6)
D7: =SUM(D2:D6)
E7: =SUM(E2:E6)
B8: =B7/25
C8: =C7/25`
    },
    {
      id: 'testing-a-skill-2',
      title: 'The skill brings nothing',
      instructions: `<p>Five tasks, five times each. With and without the skill: the same result, the same number of steps.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make it longer', why: 'More of what doesn\'t help.' },
      { text: 'Keep it. It can\'t do any harm, and perhaps the next model can use it', why: 'It does cost something: a line on the shelf and a decision each time.' },
      { text: 'Delete it. Keep perhaps the one line that made a difference', why: 'The model can already do it by itself. That\'s good news.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How do you find out whether a skill helps?', options: ['By asking the agent whether the skill was useful to it', 'The same tasks with and without it, and compare', 'By its length'], answer: 1, explain: 'Feeling good isn\'t proof.' },
    { q: 'Why is one run each not enough?', options: ['Agents vary. Once can be luck or bad luck', 'It\'s too cheap', 'Because it says so in the documentation'], answer: 0, explain: 'Several runs show the tendency.' },
    { q: 'After a model update, a skill no longer makes a difference. What do you do?', options: ['Leave it out of gratitude', 'Undo the update', 'Delete it'], answer: 2, explain: 'The best skill is the one that\'s no longer needed.' }
  ],
  project:
  {
    id: 'testing-a-skill-p',
    title: 'Your test',
    instructions: `<p>Test your skill with at least three real tasks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tasks, and what counts as right', placeholder: '...', rows: 4 }, { label: '2. Without: results', placeholder: '...', rows: 4 }, { label: '3. With: results', placeholder: '...', rows: 4 }, { label: '4. The task that it isn\'t meant for: did it interfere?', placeholder: '...', rows: 4 }, { label: '5. Your decision: keep, change, delete?', placeholder: '...', rows: 4 }],
    checklist: ['What counts was fixed beforehand', 'Each run began in a new session'],
    model: `<p><b>Tasks:</b> three past concerts. Right means: the date, the poster under 400 KB, the time as the beginning.</p>
<p><b>Without:</b> 1 of 3. The time was wrong twice.</p>
<p><b>With:</b> 3 of 3.</p>
<p><b>Not meant for:</b> "cancel the concert". It wanted to add it. Description changed.</p>
<p><b>Decision:</b> keep.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
