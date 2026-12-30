window.LESSONS.push({
  id: 'measuring-honestly',
  title: 'Measuring honestly',
  summary: 'Time including checking and repairs.',
  sections: [
    {
      heading: 'The feeling is wrong',
      html: `
<p>You've already met the most famous experiment (Lesson 1.4): 16 experienced developers, 246 tasks in their own projects, in the spring of 2025. They <b>expected</b> to be 24% faster. Afterwards, they <b>believed</b> that they'd been 20% faster. The clock said: <b>19% slower.</b> A repetition with newer tools at the beginning of 2026 pointed in the other direction, but its range was so wide that nobody could be certain. And many hadn't wanted to do tasks without AI at all any more, which distorts the picture.</p>
<p>What do you learn from that? Not "it's slow" or "it's fast". But: <b>you can't feel it.</b> You have to measure.</p>
`
    },
    {
      heading: 'Measuring without a laboratory',
      html: `
<p>Ten tasks are enough for a first hint:</p>
<ol><li><b>Write down ten similar tasks</b> before you know how you'll do them</li><li><b>Toss a coin for each one:</b> with an agent or without. Not "the easy ones with"!</li><li><b>Stop everything:</b> briefing, waiting (if you're not doing anything else), reading, repairing. <b>And repairs in the two weeks after that</b></li><li><b>Guess beforehand and afterwards.</b> You'll be surprised</li><li><b>Look at the middle value</b> and at every outlier individually. One disaster can eat up nine small savings</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'measuring-honestly-1',
      title: 'Ten tasks',
      instructions: `<p>Coin tossed, everything stopped. "Repairs" are the minutes in the two weeks afterwards. Work out what really came out of it.</p>`,
      kind: 'sheet',
      sheet: `Task | Way | First time (min) | Repairs (min) | Total
Stall page | agent | 25 | 0 | .
Search | hand | 60 | 5 | .
Closing time | agent | 20 | 95 | .
Export | agent | 15 | 5 | .
Text message | hand | 80 | 0 | .
Colours | agent | 30 | 0 | .
Phone check | hand | 35 | 10 | .
Migration | hand | 50 | 5 | .
Print list | agent | 20 | 5 | .
Error page | hand | 25 | 0 | .
Average, agent, first time only | . | . | . | .
Average, agent, in total | . | . | . | .
Average, hand, in total | . | . | . | .
!width A 250
!format B12:B14 0.0`,
      goals: [
      { t: 'The totals per task are right', f: function (s, h) { return (h.near(h.v('E2'), 25) && h.near(h.v('E4'), 115) && h.near(h.v('E11'), 25)); } },
      { t: 'The three averages are right', f: function (s, h) { return (h.near(h.v('B12'), 22) && h.near(h.v('B13'), 43) && h.near(h.v('B14'), 54)); } }
    ],
      done: 'After the first time, it looks like 22 against 54. Really, it\'s 43 against 54, and 95 of those minutes come from a single task: closing time. That\'s where the lesson is. And ten tasks are a hint, not a proof.',
      hint: 'Column E: <code>=C2+D2</code>. Then <code>=AVERAGEIF(B2:B11,"agent",C2:C11)</code>, and the same with column E and "hand".',
      solution: `E2: =C2+D2
E3: =C3+D3
E4: =C4+D4
E5: =C5+D5
E6: =C6+D6
E7: =C7+D7
E8: =C8+D8
E9: =C9+D9
E10: =C10+D10
E11: =C11+D11
B12: =AVERAGEIF(B2:B11,"agent",C2:C11)
B13: =AVERAGEIF(B2:B11,"agent",E2:E11)
B14: =AVERAGEIF(B2:B11,"hand",E2:E11)`
    }
  ],
  quiz: [
    { q: 'What did the experiment of 2025 show above all?', options: ['AI is always slow, and with experienced people it\'s even slower', 'What you feel and what the clock says can be far apart', 'Developers can\'t count'], answer: 1, explain: '20% faster felt, 19% slower measured.' },
    { q: 'Why toss a coin?', options: ['Otherwise, you\'d give the easy tasks to the agent without noticing', 'Because it\'s fun', 'It saves the time that you\'d need to look at each task and think about it'], answer: 0, explain: 'Then you\'d be measuring the tasks and not the way.' },
    { q: 'What\'s forgotten most often when measuring?', options: ['The start time', 'The name of the task', 'The repairs in the weeks after that'], answer: 2, explain: 'They can turn the result around.' }
  ],
  project:
  {
    id: 'measuring-honestly-p',
    title: 'Your ten tasks',
    instructions: `<p>Set up the experiment.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The ten tasks', placeholder: '...', rows: 4 }, { label: '2. The coin: which ones with, which without?', placeholder: '...', rows: 4 }, { label: '3. What do you stop? When do you look at the repairs?', placeholder: '...', rows: 4 }, { label: '4. Your guess beforehand, in percent', placeholder: '...', rows: 4 }, { label: '5. (In two weeks) The result, and the outlier', placeholder: '...', rows: 4 }],
    checklist: ['The coin decided, not me', 'The day for looking at repairs is in the calendar'],
    model: `<p><b>Tasks:</b> ten open points from the choir's list.</p>
<p><b>Coin:</b> 6 with, 4 without.</p>
<p><b>Stopped:</b> everything from opening the ticket until the merge. Repairs on the 28th.</p>
<p><b>Guess:</b> 40% faster.</p>
<p><b>Result:</b> 18% faster, middle value 31%. The outlier: email sending, two hours of repairs. It didn't know about the special case with the old addresses. Now it's in AGENTS.md.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
