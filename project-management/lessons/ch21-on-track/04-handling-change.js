window.LESSONS.push({
  id: 'handling-change',
  title: 'Handling change',
  summary: 'Impact, options and approval.',
  sections: [
    {
      heading: 'Change isn\'t the enemy',
      html: `
<p>Rosa has a good idea. The authority changes a rule. The market does something. If you turn everything down, you'll build exactly what was agreed and nobody needs any more. If you accept everything on the side, then in June you'll have no money and no idea why.</p>
<p>So: every change gets the same short path.</p>
<ol><li><b>Write it down.</b> One sentence, whose wish, why.</li><li><b>Look at the impact:</b> scope, time, money, quality, risk. With those who do it.</li><li><b>Options:</b> at least three. <i>Yes, and it costs X. Yes, but Y goes out. Later. No.</i></li><li><b>Decide:</b> the person who's allowed to. That was agreed at the start.</li><li><b>Carry it out:</b> adapt the baseline, tell everybody, note it in the decision log.</li></ol>
<p>In large projects, step 4 is a <b>change control board</b>. In small ones, it's a call to Rosa.</p>
`
    },
    {
      heading: 'The answer that you need',
      html: `
<p>Not "no". And not "yes, of course". But:</p>
<p>> <b>"Happily. It costs $1,400 and moves the opening by three days. Or we leave out the shelf wall, then it costs nothing. What would you prefer?"</b></p>
<p>This gives the decision back to where it belongs, and makes the price visible. Half of all wishes disappear by themselves at this point.</p>
`,
      tip: 'Collect small wishes and look at them once a week together. Ten little things on a Tuesday are ten interruptions. On Friday, they\'re one conversation, and three of them have already been forgotten.'
    }
  ],
  exercises: [
    {
      id: 'handling-change-1',
      title: 'The way of a change',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write down the wish and why', 'Look at the impact with those who do the work', 'Work out options with a price', 'Have the right person decide', 'Adapt plan, budget and baseline', 'Tell everybody, and note it']
    },
    {
      id: 'handling-change-2',
      title: 'Over coffee',
      instructions: `<p>Rosa, over coffee: "Oh, and I told Tom that he should make the counter a metre longer." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That isn\'t possible."', why: 'How do you know?' },
      { text: '"All right, the main thing is that it\'ll be beautiful."', why: 'That makes $1,100, by the way.' },
      { text: 'Be annoyed and keep quiet.', why: 'Next time she\'ll tell Lee about a second counter.' },
      { text: '"Good to know. A metre more affects the water connection. By four o\'clock I\'ll tell you what it costs, then you decide. And please send such things through me, otherwise nobody can see the total."', why: 'Friendly, with a time, and with a reason.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'A sponsor wants something additional. What\'s the best answer?', options: ['"No, it isn\'t in the plan"', '"Yes, of course"', '"Happily. It costs this much and moves the date by that much, or we leave something else out"', '"Ask the team"'], answer: 2, explain: 'Make the price visible, and give back the decision.' },
    { q: 'What comes before the decision on a change?', options: ['Doing it', 'Looking at the impact on scope, time, money, quality and risk', 'A new project', 'Informing everybody'], answer: 1, explain: 'Preferably with those who do it.' },
    { q: 'What do you do after a change has been approved?', options: ['Nothing', 'Adapt the baseline, tell everybody affected, and note it in the log', 'Delete the old plan', 'Ask for a raise'], answer: 1, explain: 'Otherwise only two people know about it.' }
  ],
  project:
  {
    id: 'handling-change-p',
    title: 'Three wishes',
    instructions: `<p>Take a project and think of three changes that somebody could want.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The wish and why', placeholder: '...', rows: 4 }, { label: '2. The impact on time, money and other things', placeholder: '...', rows: 4 }, { label: '3. Three options for each', placeholder: '...', rows: 4 }, { label: '4. Your sentence to the person: "Happily. ..."', placeholder: '...', rows: 4 }],
    checklist: ['No answer is simply "no"', 'Every option has a price in time or money', 'The person decides, not me'],
    model: `<p><b>Wish:</b> Aunt Gerda would like to sit at the head table at the wedding. Because she sat there in 1987 as well.</p>
<p><b>Impact:</b> eight chairs, eight people. Somebody would have to go.</p>
<p><b>Options:</b> (1) Longer table, $60, less dancing space. (2) She sits there for the dinner, then we mix everybody anyway. (3) She gives the first speech, and sits right beside it.</p>
<p><b>Sentence:</b> "Happily. What matters more to you: the chair or the speech?"</p>
<p>(The speech. Of course.)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
