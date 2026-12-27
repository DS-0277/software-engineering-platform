window.LESSONS.push({
  id: 'why-late',
  title: 'Why projects finish late',
  summary: 'Waiting for the slowest path, and work that fills its time.',
  sections: [
    {
      heading: 'It isn\'t laziness',
      html: `
<p>You estimated honestly. You asked the people who do the work. The plan has 32 days, and in the end it's 40. Most people then say: "Next time we have to try harder." But the reason is mostly in the arithmetic, not in the people.</p>
<p>Two effects are at work in every plan. If you know them, you can do something about them.</p>
`
    },
    {
      heading: 'The slowest one decides',
      html: `
<p>Three things must be ready before the opening: kitchen, team, permission. Each has a chance of 80% of being on time. That sounds good. What is the chance that <b>all three</b> are?</p>
<p>0.8 × 0.8 × 0.8 = <b>0.51</b>. A coin toss.</p>
<p>With five paths of 80% each, it's only 33%. This is called <b>merge bias</b>: wherever paths meet, the slowest one decides, and with several paths, one is nearly always slow. No Gantt chart shows you this, because it draws only one single future.</p>
`
    },
    {
      heading: 'Early doesn\'t arrive, late does',
      html: `
<p>If a task is finished two days early, the next person usually doesn't begin two days earlier. They had planned Thursday. If it's two days late, the next one begins two days later <i>for certain</i>.</p>
<p>So the lucky days get lost, and the unlucky ones add up. There are reasons for that, and they have names:</p>
<ul><li><b>Parkinson's law:</b> Work expands to fill the time available for it. Whoever has ten days polishes until day ten.</li><li><b>The student syndrome:</b> Whoever has ten days begins on day six.</li><li><b>Silence:</b> Whoever says "I was ready on Tuesday" gets a shorter time next time. So they don't say it.</li></ul>
`,
      tip: 'Praise people who hand over early, in public, and never use it against them at the next estimate. Otherwise you\'ll never hear about it again.'
    }
  ],
  exercises: [
    {
      id: 'why-late-1',
      title: 'How likely is "all together"?',
      instructions: `<p>Every path has its own chance of being on time. Work out the chance that everything is ready.</p>`,
      kind: 'sheet',
      sheet: `Path | Chance of being on time
Kitchen | 80%
Team trained | 90%
Permission | 85%
Tables delivered | 95%
.
All four on time
With a fifth path of 80%
!format B2:B5 0%
!format B7:B8 0%
!width A 240
!width B 200
!input B7:B8`,
      goals: [
      { t: 'B7: all four on time', f: function (s, h) { return (h.is('B7', '=B2*B3*B4*B5')); } },
      { t: 'B8: and with one more path of 80%', f: function (s, h) { return (h.is('B8', '=B7*80%')); } }
    ],
      ask: [
      { q: 'What helps most, if you can improve only one path to 95%?', options: [['The permission', 'From 85 to 95: the product rises by about a tenth.'], ['The kitchen, because it is the weakest one', 'From 80 to 95: the chance of all together rises by almost a fifth.'], ['The tables', 'They are already there.']], answer: 1 }
    ],
      hint: 'Chances of independent things are multiplied: <code>=B2*B3*B4*B5</code>.',
      solution: `B7: =B2*B3*B4*B5
B8: =B7*0.8`
    },
    {
      id: 'why-late-2',
      title: 'Finished on Tuesday',
      instructions: `<p>Lee has been ready with the wires since Tuesday. The plan said Friday. You find out by chance on Thursday. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Thank Lee, ask the painter whether they can come tomorrow, and agree with everybody: "Whoever finishes calls the next one."', why: 'You save one day now and several later.' },
      { text: 'Shorten Lee\'s next task by three days.', why: 'That\'s how you teach everybody to keep quiet.' },
      { text: 'Nothing, it\'s all in the plan.', why: 'Two days of luck are lost, and the next unlucky ones are certain to come.' },
      { text: '"Why didn\'t you say so?" in front of everybody.', why: 'Next time you won\'t even find out by chance.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Four paths meet. Each is on time with 80%. How likely is it that it goes on punctually?', options: ['80%', 'About 60%', 'About 41%', '320%'], answer: 2, explain: '0.8 to the power of four.' },
    { q: 'What does Parkinson\'s law say?', options: ['Whatever can go wrong will go wrong', 'Work expands to fill the time available for it', 'More people make a project later', '80% of the effect comes from 20% of the causes'], answer: 1, explain: 'That\'s why padding every single task helps so little.' },
    { q: 'Why do days won early often not arrive at the end?', options: ['Because nobody works fast', 'Because the next person has planned to begin later, and nobody tells them', 'Because the software doesn\'t allow it', 'Because the days are worth less'], answer: 1, explain: '"Whoever finishes calls the next one" is a small rule with a large effect.' }
  ],
  project:
  {
    id: 'why-late-p',
    title: 'Why was it late?',
    instructions: `<p>Think of something that finished later than planned. A move, a report, a trip.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many things had to come together at the end?', placeholder: '...', rows: 4 }, { label: '2. How likely was each of them on time? Multiply', placeholder: '...', rows: 4 }, { label: '3. Was anything finished early? What happened with the time you had gained?', placeholder: '...', rows: 4 }, { label: '4. What would you do differently, without anybody working faster?', placeholder: '...', rows: 4 }],
    checklist: ['I looked for reasons in the plan, not in the people', 'I multiplied the chances', 'I found at least one gain that got lost'],
    model: `<p><b>The move.</b> Four things had to be there on Saturday at nine: van (95%), six helpers (each 85%), keys (90%), boxes packed (70%).</p>
<p><b>Multiplied</b>, only with "at least five of six helpers" (78%): 0.95 × 0.78 × 0.9 × 0.7 = <b>47%</b>. We weren't unlucky. We were normal.</p>
<p><b>Early:</b> The kitchen was already packed on Tuesday. After that we watched films. The books, which took longest, we began on Friday night.</p>
<p><b>Differently:</b> Collect the keys two days before. Ask eight helpers. Begin with the books.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
