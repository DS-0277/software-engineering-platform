window.LESSONS.push({
  id: 'early-warnings',
  title: 'Early warnings',
  summary: 'Signs that appear before the numbers.',
  sections: [
    {
      heading: 'What you can hear before you can measure it',
      html: `
<p>Numbers look back. By the time the SPI drops, the trouble is three weeks old. Before that, there are quieter signs:</p>
<ul><li><b>"Almost finished"</b> for the third week.</li><li><b>Fewer bad news</b> than usual. Silence isn't a good sign.</li><li><b>Meetings are cancelled,</b> by the people who have the difficult part.</li><li><b>Small dates slip:</b> two days here, one there. "It doesn't matter."</li><li><b>Decisions are pushed around.</b></li><li><b>Nobody can say what's finished next week.</b></li><li><b>The best people look tired,</b> or for another job.</li><li><b>The sponsor's no longer asking.</b></li></ul>
`
    },
    {
      heading: 'Three questions that bring it to light',
      html: `
<ol><li><b>"What are you most worried about?"</b> to each person alone, once a month.</li><li><b>"Show me."</b> Instead of "How's it going?" What can be looked at can't be almost finished.</li><li><b>"If it goes wrong, what will have been the reason?"</b> (a small premortem, Lesson 11.3)</li></ol>
<p>And go there. Half an hour on the building site tells you more than four reports.</p>
`,
      tip: 'Listen for changed words. When "on 14 April" turns into "mid-April" and then "in spring", you\'ve learned something. Nobody ever says it on purpose.'
    }
  ],
  exercises: [
    {
      id: 'early-warnings-1',
      title: 'Too quiet',
      instructions: `<p>Noor used to write to you twice a week. For three weeks now: nothing. The report says green. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go over with two cups of coffee: "Show me what you\'re working on. And what\'s annoying you at the moment?"', why: 'Costs you 20 minutes. If everything\'s fine, you\'ve had a nice coffee.' },
      { text: 'Demand a weekly report.', why: 'Then you\'ll get one. Green.' },
      { text: 'Write: "Is everything all right?"', why: '"Yes, all good."' },
      { text: 'Be glad, it\'s obviously running.', why: 'Perhaps. But you don\'t know.' }
    ],
      answer: 0
    },
    {
      id: 'early-warnings-2',
      title: 'A sign or just a normal week?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A sign', 'Normal'],
      items: [
      { text: '"Almost finished", for the third time', bucket: 'A sign', why: '' },
      { text: 'Nobody can say what\'ll be finished on Friday', bucket: 'A sign', why: '' },
      { text: 'The person with the most difficult part has cancelled three meetings', bucket: 'A sign', why: '' },
      { text: 'A task took one day longer, and Lee said so straight away', bucket: 'Normal', why: '' },
      { text: 'Two people argue loudly about the best way', bucket: 'Normal', why: '' },
      { text: 'The report is amber, with a plan beside it', bucket: 'Normal', why: '' }
    ]
    },
    {
      id: 'early-warnings-3',
      title: 'Slipping quietly',
      instructions: `<p>Each week, the forecast for the opening moved a little (in days after 14 May). Work out the change per week and what it'll be in 5 weeks if it goes on like this.</p>`,
      kind: 'sheet',
      sheet: `Week | Days late | Change
1 | 0 |
2 | 1 | .
3 | 1 | .
4 | 2 | .
5 | 4 | .
6 | 5 | .
.
Average change | .
In 5 more weeks | .
!format B9:B10 0.0
!width A 200
!input C3:C7 B9:B10`,
      goals: [
      { t: 'C3:C7: the change from the week before', f: function (s, h) { return ([3,4,5,6,7].every(r => h.is('C' + r, '=B' + r + '-B' + (r - 1)))); } },
      { t: 'B9: the average change. B10: today\'s 5 days plus five times that', f: function (s, h) { return (h.is('B9', '=AVERAGE(C3:C7)') && h.v('B10') === 10); } }
    ],
      ask: [
      { q: 'In no week was it more than two days. Nobody sounded the alarm. What do you learn from it?', options: [['Two days don\'t matter', 'That\'s what was said six times.'], ['Not the single step but the direction is the news', 'That\'s why the trend belongs in every report.'], ['The forecast is useless', 'It\'s very useful. You just have to line them up.']], answer: 1 }
    ],
      solution: `C3: =B3-B2
fill C3 to C4:C7
B9: =AVERAGE(C3:C7)
B10: =B7+5*B9`
    }
  ],
  quiz: [
    { q: 'Which is an early warning sign?', options: ['An amber report with a plan', '"Almost finished", for the third week running', 'An argument about the best solution', 'A question from the sponsor'], answer: 1, explain: 'Words don\'t lie, but they do wander.' },
    { q: 'What does "Show me" have over "How\'s it going?"?', options: ['It\'s more polite', 'You see what really exists instead of an opinion about it', 'It takes less time', 'It\'s stricter'], answer: 1, explain: 'What can be looked at can\'t be "almost" there.' },
    { q: 'A date slips by one day each week. What\'s the news?', options: ['Nothing, it\'s one day', 'The direction: in ten weeks it\'ll be ten days', 'The team\'s bad', 'The calendar\'s wrong'], answer: 1, explain: 'The trend counts.' }
  ],
  project:
  {
    id: 'early-warnings-p',
    title: 'Your quiet signs',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Something that went wrong once. Which signs were there weeks before?', placeholder: '...', rows: 4 }, { label: '2. Why did nobody say anything (including you)?', placeholder: '...', rows: 4 }, { label: '3. A thing that\'s running now: which signs do you see?', placeholder: '...', rows: 4 }, { label: '4. Whom will you ask "What are you most worried about?" this week?', placeholder: '...', rows: 4 }],
    checklist: ['I found signs that weren\'t numbers', 'I was honest about my own part', 'There\'s a name and a day for question 4'],
    model: `<p><b>Gone wrong:</b> the class trip in 2025. <b>Signs:</b> Nobody had seen the booking confirmation. Whenever somebody asked, it was "all sorted". The colleague had stopped coming to the staff room.</p>
<p><b>Why nobody said anything:</b> We were being polite. I thought: she'll know what she's doing.</p>
<p><b>Now:</b> The summer party. "The band is almost definite", since February.</p>
<p><b>I'll ask:</b> Lee, on Wednesday. "Show me the mail from the band."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
