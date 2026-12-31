window.LESSONS.push({
  id: 'small-plan',
  title: 'A small plan',
  summary: 'Research in one week on a small budget.',
  sections: [
    {
      heading: 'A week is enough to begin',
      html: `
<p>"We don't have time for research." Grace says it, and many others do too. What's usually meant is: three months and a thick report. Nobody has time for that.</p>
<p>A week, on the other hand, is possible. The plan fits on one page and answers six questions: <b>What do we want to know? How? With whom? When? What does it cost? And who does what with the result?</b></p>
<p>The last question is the most important one. Research nobody waits for lands in a drawer.</p>
`
    },
    {
      heading: 'Where the time goes',
      html: `
<p>People plan the talks and forget the rest. As a rule of thumb: <b>for each hour of talking, two more hours</b> of preparing, writing down and thinking. Six talks of 45 minutes therefore aren't one afternoon, but about two days.</p>
`
    },
    {
      heading: 'Take the others along',
      html: `
<p>Theo builds it, Grace pays for it. Both should have <b>seen</b> at least one passenger with their own eyes. An hour behind Mai at the pier convinces more than 40 pages. A good question for the invitation: "Which day suits you, Tuesday or Thursday?" Not: "Would you perhaps like to come along some time?"</p>
`,
      tip: 'Fix the date for the results <b>before</b> the research starts. An appointment on Friday at two makes sure that you\'re finished on Friday at two.'
    }
  ],
  exercises: [
    {
      id: 'small-plan-1',
      title: 'A plan on one page',
      instructions: `<p>Plan a week for the question: "How do families decide on a day trip?" You have $400 and two people.</p>`,
      kind: 'doc',
      title: 'Research plan',
facts: '<ul><li>Families travel mostly on Saturdays and Sundays</li><li>Thank-you money: $40 per talk</li><li>Bea can hang up a note</li><li>Grace decides on 20 June what gets built</li><li>Theo has never spoken with a passenger</li></ul>',
parts: [
  { id: 'know', label: 'What do we want to know?', rows: 3, need: [[function (t) { return (t.match(/\?/g) || []).length >= 1; }, 'At least one question'], [['when', 'where', 'how', 'who', 'what'], 'An open question'], [{ not: ['app', 'button', 'website'] }, 'No solution yet']] },
  { id: 'how', label: 'How, and with whom?', rows: 3, need: [[['interview', 'talk', 'watch', 'observe'], 'A method'], [{ number: true }, 'A number of people'], [['famil', 'parent', 'children'], 'The right people']] },
  { id: 'when', label: 'When?', rows: 2, need: [[['saturday', 'sunday', 'weekend'], 'On a day when families are there'], [['june'], 'Before Grace decides']] },
  { id: 'cost', label: 'What does it cost?', rows: 2, need: [[{ money: true }, 'An amount'], [function (t) { var m = t.replace(/,/g, '').match(/\$\s?(\d+)/); return !!m && +m[1] <= 400; }, 'Not more than $400 (write the total first)']] },
  { id: 'after', label: 'What happens with it?', rows: 2, need: [[['grace'], 'Who decides with it'], [['theo'], 'Who comes along, so that they see it themselves']] }
],
check: ['Somebody else could carry out this plan if I were ill'],
      hint: 'Eight talks cost $320. When are the families there? And who should see them?',
      solution: `know: When and where do families decide on a day trip, and what do they look up before that?
how: 8 talks with families at the pier, and watching at the timetable for two hours.
when: Saturday 14 and Sunday 15 June. Results on Wednesday 18 June.
cost: $320 for eight talks. The coffee comes from the café.
after: Grace gets five findings before the decision on 20 June. Theo comes along on Saturday.`
    },
    {
      id: 'small-plan-2',
      title: 'Only one day left',
      instructions: `<p>On Thursday, Grace says: "I need the results tomorrow." You've had two talks. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Say what you\'ve seen, how sure you are, and what\'s still open', why: 'Honest and useful at the same time.' },
      { text: 'Work out percentages from the two talks: "50% of passengers ..."', why: 'Two people aren\'t percent.' },
      { text: 'Say that nothing can be said yet', why: 'You do know something. It\'s just not certain.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How much time do you plan for each hour of talking?', options: ['One hour, because the talk is the work', 'About three hours in all', 'Ten hours in all'], answer: 1, explain: 'Preparing, writing down and thinking belong to it.' },
    { q: 'What\'s the most common reason why research is useless?', options: ['Too few participants', 'A wrong method for the question that was asked', 'Nobody was waiting for the result'], answer: 2, explain: 'Agree beforehand who decides what with it, and when.' },
    { q: 'Why should Theo come along to a talk?', options: ['What people have seen themselves, they believe', 'So that Theo can explain how the app works', 'So that the talks go faster'], answer: 0, explain: 'And Theo then builds for a person instead of for a list.' },
    { q: 'After two interviews, someone asks for results. What\'s honest?', options: ['"Half of our passengers have this problem."', '"We saw this twice, and we don\'t know yet how common it is."', '"Come back in three months."'], answer: 1, explain: 'Name what you saw and how sure you are.' }
  ],
  project:
  {
    id: 'small-plan-p',
    title: 'Your research week',
    instructions: `<p>Plan a week for a question that you're really interested in, at work, in a club or in your street.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do you want to know? Two questions at most', placeholder: '...', rows: 4 }, { label: 'How, with whom, how many?', placeholder: '...', rows: 4 }, { label: 'A day-by-day plan with hours', placeholder: '...', rows: 4 }, { label: 'What does it cost?', placeholder: '...', rows: 4 }, { label: 'Who\'s waiting for the result, and when do you show it?', placeholder: '...', rows: 4 }],
    checklist: ['I planned time for thinking, not only for talking', 'Somebody has the date of the results in their calendar'],
    model: `<p><b>Question:</b> Why do so few people use the shared garden behind our block? What do those do who go there?</p>
<p><b>How:</b> talks with six neighbours (two who go there, four who don't), and I'll sit there for two evenings.</p>
<p><b>Days:</b> Mon hang up a note, 1 h. Tue and Thu watch, 2 h each. Wed three talks, 3 h. Sat three talks, 3 h. Sun sort notes, 3 h.</p>
<p><b>Costs:</b> cake.</p>
<p><b>Waiting for it:</b> the residents' meeting on 12 May. It's on the agenda as item 3.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
