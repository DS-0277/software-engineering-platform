window.LESSONS.push({
  id: 'five-people',
  title: 'Five people, and when more',
  summary: 'What small tests can and cannot show.',
  sections: [
    {
      heading: 'Why five are often enough',
      html: `
<p>If a problem hits every third person, how many people do you need to see it at least once? With one person: 33%. With five, already 87%.</p>
<p>The well-known rule comes from Jakob Nielsen and Thomas Landauer: in their projects, one person found on average 31% of the problems, five found about 85%. After that, you see mostly the same again.</p>
<p><b>But:</b> that's an average. For rare problems, five aren't enough. And if you have two quite different groups (Bea at the window, Marek at the pier), you need about five of <b>each</b>.</p>
`
    },
    {
      heading: 'Three times five beats once fifteen',
      html: `
<p>With 15 people, you could test once, thoroughly. Or three times with five, and <b>repair in between</b>. In the second round, you test what's been repaired and see problems that were hidden behind the first ones. Marek never got to paying, because "Who's travelling?" was too difficult.</p>
`
    },
    {
      heading: 'What five people can\'t tell you',
      html: `
<p>Four of five managed it. So 80% of all passengers will? <b>No.</b> With five people, the true value could lie anywhere between about 38% and 96%. For statements about <b>how many</b>, you need more people:</p>
<div class="tbl"><table><tr><th>Question</th><th>About how many?</th></tr><tr><td>What goes wrong, and why?</td><td>5 per group</td></tr><tr><td>How long does it take on average?</td><td>20 and more</td></tr><tr><td>Is A better than B?</td><td>40 and more per version, or an A/B test with hundreds</td></tr><tr><td>Is it 70% or 75%?</td><td>several hundred</td></tr></table></div>
<p>Say "four of five", never "80%".</p>
`,
      tip: 'If Grace asks "Only five?", take Grace along to the third session. After that, nobody ever asks again.'
    }
  ],
  exercises: [
    {
      id: 'five-people-1',
      title: 'Are five enough?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Five are enough', 'It takes more'],
      items: [
      { text: 'Where do people get stuck when buying?', bucket: 'Five are enough', why: 'Finding problems.' },
      { text: 'Do 70 of 100 finish the booking?', bucket: 'It takes more', why: 'A share. For that you need the figures from the real product.' },
      { text: 'Is "What can I take?" understood?', bucket: 'Five are enough', why: 'If two of five misunderstand it, you know enough.' },
      { text: 'Is the green button better than the blue one?', bucket: 'It takes more', why: 'Small differences need large numbers.' },
      { text: 'Can the crew use the scanner with gloves?', bucket: 'Five are enough', why: 'Yes or no, and why.' },
      { text: 'Is the new way 20 seconds faster?', bucket: 'It takes more', why: 'Times vary a lot from person to person.' }
    ]
    },
    {
      id: 'five-people-2',
      title: 'One of five',
      instructions: `<p>Only one of five people failed: Sophea looked for "Khmer" and didn't find the languages. Ignore it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, that\'s only 20%', why: 'One of five can stand for thousands.' },
      { text: 'No: ask how bad it is and whom it hits', why: 'Whoever doesn\'t read English can\'t do anything without it. Severity counts too, not only frequency.' },
      { text: 'Test ten more people', why: 'The cause is clear already.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why are five people often enough?', options: ['Because the sixth usually cancels', 'Because frequent problems show up very soon', 'Because five people represent the whole of the population well enough'], answer: 1, explain: 'Every third person: 87% chance of seeing it with five.' },
    { q: 'Four of five solved the task. What do you say?', options: ['"Four of five managed it"', '"80% of passengers manage it"', '"The design is good enough, since the majority had no difficulties"'], answer: 0, explain: 'The true share could be anywhere between 38% and 96%.' },
    { q: 'You have 15 people. What\'s usually best?', options: ['All 15 in one go', 'Fifteen on their own, with as many tasks as you can fit in', 'Three rounds with repairs in between'], answer: 2, explain: 'After the first repair, you see what was hidden behind it.' }
  ],
  project:
  {
    id: 'five-people-p',
    title: 'Plan your rounds',
    instructions: `<p>You have 12 people and 3 weeks for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How do you divide them up?', placeholder: '...', rows: 4 }, { label: 'Which groups are there, and how many of each?', placeholder: '...', rows: 4 }, { label: 'What do you repair in between, and who does it?', placeholder: '...', rows: 4 }, { label: 'Which question can\'t you answer with this? How else would you?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s repair time between the rounds', 'I promise no percentages'],
    model: `<p><b>Three rounds of four.</b> In each, two who take out the bins regularly and two who "forget" them.</p>
<p><b>In between:</b> two evenings each. I redraw the sheet, Jo improves the flag.</p>
<p><b>Can't answer:</b> will it still work after half a year? For that, I'll put a tally sheet in the bin room and look in June.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
