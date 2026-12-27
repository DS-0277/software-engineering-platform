window.LESSONS.push({
  id: 'collecting-data',
  title: 'How data is collected',
  summary: 'Sales records, websites, sensors and surveys, and the gaps in each of them.',
  sections: [
    {
      heading: 'Somebody or something wrote it down',
      html: `
<p>Data doesn't grow by itself. At some moment a person typed, a till beeped, a sensor measured or a website noticed a click. How it was written down decides what is missing.</p>
<p>Fern & Field has four sources:</p>
<div class="tbl"><table><tr><th>Source</th><th>Knows exactly</th><th>Doesn't know</th></tr><tr><td><b>The till</b></td><td>What was sold, when, for how much</td><td>Who looked and left without buying</td></tr><tr><td><b>The website</b></td><td>Every click, every product that was looked at</td><td>People who refuse cookies or use two devices</td></tr><tr><td><b>Sensors</b></td><td>Temperature and humidity every ten minutes</td><td>Why the door stood open for an hour</td></tr><tr><td><b>Surveys</b></td><td>What people think and plan</td><td>What the people think who didn't answer</td></tr></table></div>
<p>Nearly every wrong conclusion begins with somebody forgetting the right column.</p>
`
    },
    {
      heading: 'Written down for another purpose',
      html: `
<p>Most of the data you will ever see was collected for something else. The till exists so that money and goods are right, not so that you can study customers. Two consequences:</p>
<ul><li><b>The careful fields</b> are the ones that somebody needs: the amount, the product, the date. Mistakes there are noticed the same evening.</li><li><b>The careless fields</b> are the ones that nobody checks. "How did you hear of us?" often says "Walk-in", because this is the first entry in the list and there is a queue.</li></ul>
<p>In the shops, 38% of all orders have no customer, because nobody asked for the loyalty card. Any sentence about "our customers" in the shops is a sentence about the other 62%.</p>
`
    },
    {
      heading: 'Five questions for every source',
      html: `
<ol><li><b>Who or what</b> wrote it down, and when: at once or in the evening from memory?</li><li><b>What is it for</b>, and who would notice a mistake?</li><li><b>What can't be in it</b> at all?</li><li><b>What has changed</b> since it began: new till, new list of categories, new website?</li><li><b>When does it arrive</b> and can older rows still change? A parcel that is sent back today changes last month's sales.</li></ol>
<p>Ask the people who enter the data. Ten minutes at the till teach you more than a day in the table.</p>
`,
      tip: 'Look at the most frequent value of a field with choices. If it is the first entry in the list, it often just means "no time".'
    }
  ],
  exercises: [
    {
      id: 'collecting-data-1',
      title: 'Which source would you use?',
      instructions: `<p>You need an answer. Where do you look first?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Till', 'Website', 'Sensor', 'Survey'],
      items: [
      { text: 'How many hanging baskets were sold on Saturday?', bucket: 'Till', why: 'Every sale is recorded with a time.' },
      { text: 'Do discounts lead to larger orders?', bucket: 'Till', why: 'The amount and the discount stand in the same record.' },
      { text: 'Which products are looked at often, but rarely bought?', bucket: 'Website', why: 'Only the website sees the looking.' },
      { text: 'In which step of the payment do people give up?', bucket: 'Website', why: 'Every step is a page view.' },
      { text: 'Was it too hot for the orchids at the weekend?', bucket: 'Sensor', why: 'Nobody was there, but the sensor was.' },
      { text: 'Why did customers stop their plant box?', bucket: 'Survey', why: 'The data only shows that they stopped.' },
      { text: 'Would people come to Station Road on Mondays?', bucket: 'Survey', why: 'You can\'t see a wish in the sales, since the shop is closed.' }
    ]
    },
    {
      id: 'collecting-data-2',
      title: 'The best channel',
      instructions: `<p>The table says that "Walk-in" is by far the most frequent channel in the shops. Ida wants to cut the flyers because of it. What do you check first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, the data is clear.', why: 'The data says what was chosen at the till, not how people heard of the shop.' },
      { text: 'Whether walk-in customers spend more.', why: 'Perhaps later. First you have to know whether the entry is true at all.' },
      { text: 'How the field is filled in at the till: who asks, when, and what is chosen when there is no time.', why: 'If it is the first entry in the list, it collects everybody who wasn\'t asked.' },
      { text: 'Whether the flyers were colourful enough.', why: 'Not a question of the data.' }
    ],
      answer: 2,
      explain: 'A quick test: ask the next 50 customers yourself. If 15 of them say "flyer" and the till has 2, you know enough.'
    }
  ],
  quiz: [
    { q: 'What can the data from a till never show?', options: ['Which day sold the most', 'Which products are bought together', 'How many people left without buying anything', 'How large the average order is'], answer: 2, explain: 'The till only wakes up when somebody pays.' },
    { q: 'Most customers "heard of us as a walk-in", which is the first entry in the list. What do you suspect?', options: ['Walk-in is the best channel', 'People at the till choose the first entry when there is no time to ask', 'The list is too short', 'The customers are lying'], answer: 1, explain: 'The first entry often means "not asked".' },
    { q: 'In the evening the sales of yesterday are $40 lower than they were at noon. What is a normal explanation?', options: ['The table is broken', 'Somebody stole money', 'A return was entered that belongs to yesterday\'s order', 'The prices have changed'], answer: 2, explain: 'Rows can still change later. Write down when you took the data.' }
  ],
  project:
  {
    id: 'collecting-data-p',
    title: 'Plan a small data collection',
    instructions: `<p>Rosa would like to know <b>why people leave the shop at Station Road without buying anything</b>. No table contains this. Plan how you could find out in two Saturdays.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What exactly do you write down, for one row?', placeholder: 'One row is one ...', rows: 4 }, { label: '2. Which columns, and which choices for each?', placeholder: '...', rows: 4 }, { label: '3. Who writes it down, when and how?', placeholder: '...', rows: 4 }, { label: '4. What will still be missing or crooked?', placeholder: '...', rows: 4 }, { label: '5. What could Rosa decide with the result?', placeholder: '...', rows: 4 }],
    checklist: ['The grain is one sentence', 'The person who writes it down can do it in a few seconds', 'The list of choices contains "other" and "didn\'t want to say"', 'The first choice in the list isn\'t the one that is easiest to click by mistake', 'I named at least one group of people who won\'t be in the data'],
    model: `<p><b>1.</b> One row is one person who leaves without a bag.</p>
<p><b>2.</b> Time (filled in by itself), reason (didn't find it / too expensive / nobody to ask / only looking / other / didn't want to say), and if not found: what were they looking for, in one word.</p>
<p><b>3.</b> One person at the exit with a tablet, from 10 to 13 and from 14 to 16, one friendly question. The choices appear in a random order, so that the first one doesn't collect everybody.</p>
<p><b>4.</b> People in a hurry won't stop. People are polite and say "only looking" instead of "too expensive". Two Saturdays say nothing about weekdays.</p>
<p><b>5.</b> If "nobody to ask" is frequent, a second person on Saturdays. If "didn't find it" is frequent, the list of missing products goes to Omar.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
