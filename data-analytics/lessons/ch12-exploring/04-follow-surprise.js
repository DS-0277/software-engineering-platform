window.LESSONS.push({
  id: 'follow-surprise',
  title: 'Following a surprise',
  summary: 'From an odd number to a useful question, without fooling yourself.',
  sections: [
    {
      heading: 'The footprints',
      html: `
<p>You see something odd. Now the detective work begins, and the danger of believing in the first good story. A method that protects you:</p>
<ol><li><b>Is it real?</b> Count again in another way. Look at the raw rows.</li><li><b>Where exactly?</b> One place, one day, one group? Split until it can't be split any further.</li><li><b>Since when?</b> A date is the best clue. What happened on this day?</li><li><b>What else would have to be true?</b> If your explanation is right, something else must be visible as well. Look there.</li><li><b>What speaks against it?</b> Look for it on purpose.</li></ol>
`
    },
    {
      heading: 'The garden of forked paths',
      html: `
<p>In every data set there are patterns made by chance. If you look long enough, with 28 pairs of columns and 10 ways to split them, you <b>will</b> find something beautiful.</p>
<p>So keep two kinds of work apart:</p>
<ul><li><b>Exploring</b>: everything is allowed. The result is a guess.</li><li><b>Checking</b>: with <b>other</b> data than the one in which you found the guess. Next month, another shop, a half that you had put aside.</li></ul>
<p>And write down how much you looked at. "We checked 40 combinations, and this one stood out" is honest. "We found that women in Oakford buy more cacti on Tuesdays" isn't, if 39 others were kept quiet about.</p>
`
    },
    {
      heading: 'When to stop following',
      html: `
<p>A surprise is worth following if the answer <b>would change something</b>. If it doesn't matter whether it is A or B, write it down and go on. Set yourself a limit: one hour, then tell somebody. Explaining it aloud shows quickly whether there is something in it.</p>
`,
      tip: 'Try to destroy your own favourite explanation. If you don\'t manage it, it is probably good. And if you do, you have been spared a red face.'
    }
  ],
  exercises: [
    {
      id: 'follow-surprise-1',
      title: 'The missing hour',
      instructions: `<p>A surprise in the data of Fern & Field: on some days Station Road has no orders at all. Is it a pattern? One row per weekday: <code>weekday</code> (0 = Sunday to 6 = Saturday) and <code>open_days</code>: the number of different days with orders at shop 3, for <b>2025</b>. Sorted by <code>weekday</code>.</p>
<p>The weekday of a date: <code>STRFTIME('%w', order_date)</code>.</p>`,
      kind: 'sql',
      start: "SELECT order_date, COUNT(*) AS orders\nFROM orders\nWHERE shop_id = 3\nGROUP BY order_date\nLIMIT 14;", tables: ['orders', 'shops'],
      goals: [
      { t: 'The number of days with orders for each weekday', sql: `SELECT STRFTIME('%w', order_date) AS weekday,
       COUNT(DISTINCT order_date) AS open_days
FROM orders
WHERE shop_id = 3 AND order_date BETWEEN '2025-01-01' AND '2025-12-31'
GROUP BY weekday
ORDER BY weekday;`, ordered: true }
    ],
      ask: [
      { q: 'What did you find?', options: [['Mondays are quiet', 'Quiet would be a small number. There is none at all.'], ['On Mondays there isn\'t a single order: the shop is closed', 'The row with 1 is missing completely. What isn\'t there is easily overlooked.'], ['Data is missing at random', 'Then it would be spread over all weekdays.']], answer: 1 }
    ],
      hint: '<code>GROUP BY weekday</code> and <code>COUNT(DISTINCT order_date)</code>.',
      solution: `SELECT STRFTIME('%w', order_date) AS weekday,
       COUNT(DISTINCT order_date) AS open_days
FROM orders
WHERE shop_id = 3 AND order_date BETWEEN '2025-01-01' AND '2025-12-31'
GROUP BY weekday
ORDER BY weekday;`
    },
    {
      id: 'follow-surprise-2',
      title: 'Following a surprise',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Check whether the number is right at all', 'Split it by place, time and group until the spot is found', 'Look for what happened there and then', 'Think of what else would have to be true, and look for it', 'Look for what speaks against the explanation', 'Check it with other data']
    },
    {
      id: 'follow-surprise-3',
      title: 'Forty attempts',
      instructions: `<p>You compared 40 pairs of columns. One shows a connection with p = 0.03. What do you write?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, it is worthless.', why: 'As a guess, it is worth something.' },
      { text: '"In 40 comparisons, one stood out. We will check it with the data of next month."', why: 'Exploring gives guesses, new data tests them.' },
      { text: '"97% certain."', why: 'That isn\'t what p means.' },
      { text: '"We found a significant connection."', why: 'Of 40 comparisons, two would be that good by pure chance.' }
    ],
      answer: 1,
      explain: 'Whoever looks often finds something. That is why the second step needs other data.'
    }
  ],
  quiz: [
    { q: 'You find something odd. What comes first?', options: ['Tell the boss', 'Check whether the number is right, in a second way', 'Look for the reason', 'Draw a chart'], answer: 1, explain: 'Half of all surprises are mistakes in the calculation.' },
    { q: 'Why must a guess be checked with other data?', options: ['Because the old data is out of date', 'In the data in which you found it, chance may have made it, and it will be there again', 'To have more rows', 'For documentation'], answer: 1, explain: 'Asking the same witness twice proves nothing.' },
    { q: 'What helps most to find a cause?', options: ['The date on which it began', 'The size of the file', 'A nice chart', 'The average'], answer: 0, explain: 'What happened on this day?' }
  ],
  project:
  {
    id: 'follow-surprise-p',
    title: 'A story that fits too well',
    instructions: `<p>In the café, the average receipt fell from $3.29 in February to $3.16 in March 2026. A colleague already has the story: "The new bakery across the road takes away our customers, so people buy less."</p>
<p>Use what you know: since 1 March, drinks in one's own cup cost 40 cents less. The share of own cups went from 8% to 29%. The number of receipts per day stayed the same.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Why the story sounds good', placeholder: '...', rows: 4 }, { label: 'What speaks against it', placeholder: '...', rows: 4 }, { label: 'Your explanation, with a calculation', placeholder: '...', rows: 4 }, { label: 'What else would have to be true?', placeholder: '...', rows: 4 }],
    checklist: ['It isn\'t claimed that the bakery has no influence, only that the data doesn\'t show it', 'The calculation uses the 40 cents and the change in the share of own cups', 'It names a check that could still prove your own explanation wrong'],
    model: `<p><b>Why it sounds good.</b> Something new appeared, and shortly afterwards a number went down. We like such stories.</p>
<p><b>What speaks against it.</b> The number of receipts per day is unchanged. If customers were going to the bakery, there would be fewer of them.</p>
<p><b>My explanation.</b> The discount for own cups. The share rose by 21 points, each of them pays 40 cents less: 0.21 × $0.40 = about 8 cents. This is more than half of the 13 cents. The rest may be a different mix of drinks.</p>
<p><b>What else would have to be true.</b> Receipts with a paper cup must not have become cheaper. If they have fallen as well, my explanation isn't enough. And the fall must have begun exactly on 1 March, not in the middle of February.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
