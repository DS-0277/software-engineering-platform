window.LESSONS.push({
  id: 'limit-the-work',
  title: 'Limit the work',
  summary: 'Why starting less finishes more.',
  sections: [
    {
      heading: 'Everybody busy, nothing finished',
      html: `
<p>A motorway at 100% isn't moving. A little below that, it flows. With work, it's the same: if everything's in progress at once, everything waits for everything else.</p>
<p>There are three reasons:</p>
<ul><li><b>Switching costs.</b> Each time you change over, you have to find your way back in. With five things at once, much of the day is lost.</li><li><b>Waiting costs.</b> While you do the other thing, the first lies there.</li><li><b>Late feedback.</b> What was begun three weeks ago and is wrong, you'll notice after three weeks.</li></ul>
`
    },
    {
      heading: 'The WIP limit',
      html: `
<p><b>WIP</b> means <i>work in progress</i>. A <b>WIP limit</b> is a number above a column: at most that many cards. If it's full, nobody may begin anything new. Instead you ask: <b>"What can I help finish?"</b></p>
<p>> <b>Stop starting, start finishing.</b></p>
<p>This feels wrong at first, because somebody might have nothing to do. But that's exactly the idea: the limit makes the problem visible that was hidden under the pile until now.</p>
`
    },
    {
      heading: 'Which number?',
      html: `
<p>A place to begin: <b>one per person, plus one</b>. With four people five cards. Or the number you have now, minus one. Then watch:</p>
<ul><li>If there's never any friction, the limit is too high.</li><li>If people are constantly standing around, and that doesn't improve after two weeks, it's too low.</li></ul>
<p>It's an experiment, not a law. But if you break it every day, then you haven't got a limit, you've got a decoration.</p>
`,
      tip: 'Try it privately: at most three things in progress. The fourth has to wait until one is finished or thrown away. After a week you\'ll know more about it than from any book.'
    }
  ],
  exercises: [
    {
      id: 'limit-the-work-1',
      title: 'Three jobs, two ways',
      instructions: `<p>Three jobs of 4 days each. Way A: one after the other. Way B: a day on each in turn. On which day is each finished?</p>`,
      kind: 'sheet',
      sheet: `Job | One after the other | A day each in turn
Website | . | 10
Menu | . | 11
Signs | . | 12
Average | . | .
!format B5:C5 0.0
!width A 160
!width B 200
!width C 190
!input B2:C5`,
      goals: [
      { t: 'B2:B4: the day on which each is finished', f: function (s, h) { return (h.v('B2') === 4 && h.v('B3') === 8 && h.v('B4') === 12); } },
      { t: 'B5 and C5: the averages', f: function (s, h) { return (h.is('B5', '=AVERAGE(B2:B4)') && h.is('C5', '=AVERAGE(C2:C4)')); } }
    ],
      ask: [
      { q: 'What did working in turns bring, without counting any loss for switching?', options: [['It\'s fairer', 'To whom? All three customers are waiting longer or just as long.'], ['All three are finished earlier', 'Look at the row "Website".'], ['Nothing: the last one is finished on the same day, and the others up to six days later', 'And in real life, every change costs time on top of that.']], answer: 2 }
    ],
      solution: `B2: 4
B3: 8
B4: 12
B5: =AVERAGE(B2:B4)
C5: =AVERAGE(C2:C4)`
    },
    {
      id: 'limit-the-work-2',
      title: 'The limit is reached',
      instructions: `<p>"Doing" has a limit of 4 and is full. Lee is finished with something and has time. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Begin something new, just this once.', why: 'From then on there\'s no limit.' },
      { text: 'Go along the board from the right: does something need a test, an answer, a second pair of eyes?', why: 'That way, two things move forward.' },
      { text: 'Take a long break.', why: 'Better than a fifth card! But there\'s something better still.' },
      { text: 'Raise the limit to 5.', why: 'Next week it\'s 6.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does WIP mean?', options: ['Work is Planned', 'Work in Progress', 'Week in Plan', 'Working in Pairs'], answer: 1, explain: 'Begun, but not finished.' },
    { q: 'The limit is reached and you\'ve got time. What do you do?', options: ['Begin something new', 'Help finish something', 'Raise the limit', 'Wait'], answer: 1, explain: 'Stop starting, start finishing.' },
    { q: 'What\'s a good first WIP limit for four people?', options: ['20', '1', 'About 4 to 5', 'As many as there are cards'], answer: 2, explain: 'One per person, perhaps plus one. Then watch.' }
  ],
  project:
  {
    id: 'limit-the-work-p',
    title: 'Your personal limit',
    instructions: `<p>For a week:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Write down everything that\'s begun and not finished', placeholder: '...', rows: 4 }, { label: '2. How many are there? What\'s your limit?', placeholder: '...', rows: 4 }, { label: '3. What do you finish, what do you throw away, what do you park visibly?', placeholder: '...', rows: 4 }, { label: '4. After a week: what was finished? Where did you want to cheat?', placeholder: '...', rows: 4 }],
    checklist: ['My limit is lower than the number I had', 'I threw away at least one thing', 'I know when I\'m tempted'],
    model: `<p><b>Begun:</b> three books, the shelf, the tax, a jumper, the Italian course, two presents, the photo box. Ten.</p>
<p><b>Limit:</b> three.</p>
<p><b>Finish:</b> tax, present for Noor, one book. <b>Throw away:</b> the Italian course (since February!). <b>Park:</b> the rest, on a list with the heading "Not now".</p>
<p><b>After a week:</b> the tax is done! Wanted to cheat on Wednesday, when I saw the wool. I wrote it down instead, and then it was gone from my head.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
