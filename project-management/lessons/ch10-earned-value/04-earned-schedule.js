window.LESSONS.push({
  id: 'earned-schedule',
  title: 'Earned schedule',
  summary: 'Why the usual time index misleads near the end.',
  sections: [
    {
      heading: 'The index that always gets well',
      html: `
<p>A project was to take 10 weeks. It takes 14. How large is its SPI in the last week?</p>
<p><b>Exactly 1.0.</b> In the end, all of the work is done: EV = BAC. And PV = BAC as well, because by then everything should long have been finished. EV / PV = 1. The project is four weeks late, and the traffic light is green.</p>
<p>Already in the last third, the SPI creeps towards 1, no matter how late you are. This isn't a mistake in calculating. The SPI measures dollars, not weeks.</p>
`
    },
    {
      heading: 'Measure in weeks instead',
      html: `
<p>Walt Lipke proposed a simple way in 2003: <b>earned schedule</b>. Ask: <i>"According to the plan, in which week should I have reached what I have today?"</i></p>
<ul><li><b>ES</b> (earned schedule) = this week on the plan. Say, 6.2.</li><li><b>AT</b> (actual time) = the real week today. Say, 8.</li><li><b>SV(t) = ES − AT</b> = 6.2 − 8 = −1.8 weeks. We're 1.8 weeks late. In weeks!</li><li><b>SPI(t) = ES / AT</b> = 6.2 / 8 = 0.78.</li></ul>
<p>This index doesn't get well at the end. It ends at 10 / 14 = 0.71, exactly as late as the project was.</p>
<p>And a forecast is easy: <b>planned duration / SPI(t)</b> = 10 / 0.78 = 12.9 weeks.</p>
`
    },
    {
      heading: 'Finding ES',
      html: `
<p>You look in the plan for the last week whose PV is not above today's EV. That is the whole part. The rest is the share of the way to the next week.</p>
<p>EV = 47. The plan says: week 6 = 45, week 7 = 57. So ES = 6 + (47 − 45) / (57 − 45) = <b>6.17</b>.</p>
`,
      tip: 'Use the SPI in the first half if you\'re used to it. From the middle on, use weeks. "We\'re 1.8 weeks late" is understood by everybody, "SPI 0.91" by nobody.'
    }
  ],
  exercises: [
    {
      id: 'earned-schedule-1',
      title: 'In which week are we really?',
      instructions: `<p>The plan of the storeroom, 10 weeks (in percent of the work). Today is the end of week 8, and 47% are finished.</p>`,
      kind: 'sheet',
      sheet: `Week | PV | . | . | .
1 | 3 | . | Today: week | 8
2 | 9 | . | EV today | 47
3 | 17 | . | Planned weeks | 10
4 | 26 | . | . | .
5 | 35 | . | Full week reached | .
6 | 45 | . | ES | .
7 | 57 | . | SV(t) in weeks | .
8 | 71 | . | SPI(t) | .
9 | 87 | . | Forecast in weeks | .
10 | 100 | . | . | .
!format E7:E10 0.00
!width D 180
!input E6:E10`,
      goals: [
      { t: 'E6: the last week whose PV isn\'t above EV (try MATCH)', f: function (s, h) { return (h.is('E6', '=MATCH(E3,B2:B11,1)')); } },
      { t: 'E7: ES, with the share of the way to the next week', f: function (s, h) { return (Math.abs(h.v('E7') - (6 + 2/12)) < 0.005); } },
      { t: 'E8 to E10: SV(t), SPI(t) and the forecast', f: function (s, h) { return (h.is('E8', '=E7-E2') && h.is('E9', '=E7/E2') && h.is('E10', '=E4/(E7/E2)')); } }
    ],
      ask: [
      { q: 'The normal SPI is 47 / 71 = 0.66, the SPI(t) is 0.77. Which one tells you something about the end date?', options: [['Both the same', 'They measure different things.'], ['The 0.66', 'It says how many dollars of work are missing.'], ['The 0.77: with it, the project takes about 13 weeks instead of 10', 'Weeks give weeks.']], answer: 2 }
    ],
      hint: 'E6 <code>=MATCH(E3,B2:B11,1)</code>. E7 <code>=E6+(E3-INDEX(B2:B11,E6))/(INDEX(B2:B11,E6+1)-INDEX(B2:B11,E6))</code>.',
      solution: `E6: =MATCH(E3,B2:B11,1)
E7: =E6+(E3-INDEX(B2:B11,E6))/(INDEX(B2:B11,E6+1)-INDEX(B2:B11,E6))
E8: =E7-E2
E9: =E7/E2
E10: =E4/E9`
    },
    {
      id: 'earned-schedule-2',
      title: 'Green in the last week',
      instructions: `<p>The report of another project: "Week 19 of 16 planned. SPI 0.98. Green." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"According to the plan, in which week should you have been at this point?"', why: 'Probably in week 15. 15 / 19 = 0.79. That\'s the true traffic light.' },
      { text: 'The SPI is calculated wrongly.', why: 'It\'s right. Near the end, it always says that.' },
      { text: 'Nothing, the project is almost over.', why: 'But in the next project they\'ll believe the light again.' },
      { text: 'Congratulations.', why: 'They\'re three weeks late and still not finished.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A project is finished four weeks late. What is its SPI at the end?', options: ['Below 0.8', 'Exactly 1', '0', 'It depends on the cost'], answer: 1, explain: 'In the end EV and PV both equal BAC.' },
    { q: 'What does ES = 6 in week 8 mean?', options: ['Six tasks are finished', 'What is finished today should have been finished in week 6 according to the plan', 'The project takes 6 weeks longer', '60% is done'], answer: 1, explain: 'Two weeks behind.' },
    { q: '20 weeks were planned, SPI(t) is 0.8. How long will it take if it goes on like this?', options: ['16 weeks', '22 weeks', '25 weeks', '28 weeks'], answer: 2, explain: '20 / 0.8.' }
  ],
  project:
  {
    id: 'earned-schedule-p',
    title: 'In weeks',
    instructions: `<p>Take a project that has been running for a while (or a book with a reading plan).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The plan: how much should be done after each week?', placeholder: '...', rows: 4 }, { label: '2. How much is done today? In which week should that have been? ES', placeholder: '...', rows: 4 }, { label: '3. SV(t) and SPI(t)', placeholder: '...', rows: 4 }, { label: '4. When will it be finished if it goes on like this?', placeholder: '...', rows: 4 }],
    checklist: ['I looked up the EV in the plan and not the other way round', 'The result is in weeks', 'The end date is a forecast with an assumption'],
    model: `<p><b>Learning vocabulary:</b> 600 words in 12 weeks, 50 a week. Today is the end of week 7, I know 260.</p>
<p><b>ES</b> = 260 / 50 = 5.2 weeks. <b>SV(t)</b> = −1.8 weeks. <b>SPI(t)</b> = 5.2 / 7 = 0.74.</p>
<p><b>End:</b> 12 / 0.74 = 16.2 weeks, if it goes on like this. The exam is in week 13. So either 60 words a week from now on, which I've never managed, or I leave out the 100 rare words. I leave them out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
