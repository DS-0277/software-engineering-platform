window.LESSONS.push({
  id: 'small-numbers',
  title: 'Small numbers',
  summary: 'Wild rates in small groups, and why extremes don\'t last.',
  sections: [
    {
      heading: 'The best and the worst are always small',
      html: `
<p>Which product has the highest return rate? The one that was sold twice and came back once: 50%. And which has the lowest? One that was sold three times: 0%. The large ones lie in the middle.</p>
<p>This is always so. In the list of the towns with the most ill people per inhabitant, the smallest villages are at the top. In the list with the fewest, too. Small groups have <b>extreme rates</b>, in both directions, just by chance.</p>
<p>A ranking by rate is therefore above all a ranking by smallness.</p>
`
    },
    {
      heading: 'The way back to the middle',
      html: `
<p>Omar's best saleswoman of May had an incredible month. He praises her, and in June she is average again. The worst one was told off, and in June he is better. Omar concludes: praise harms, telling off helps.</p>
<p>It is only <b>regression to the mean</b>: an extreme month usually consists of skill <b>and</b> luck. The skill stays, the luck doesn't repeat itself. So after the extreme comes something more normal, no matter what Omar does.</p>
<p>This fools people everywhere: the shop with the worst quarter gets a new poster and "recovers". The medicine is taken on the worst day, and then it gets better. To see whether something really helps, you need a comparison group (Chapter 11).</p>
`
    },
    {
      heading: 'What you do about it',
      html: `
<ul><li><b>A minimum number.</b> Only show rates from 30 or, better, 100 cases on. Put the rest into "too few to say".</li><li><b>The number next to the rate.</b> "50% (1 of 2)" speaks for itself.</li><li><b>Combine.</b> A quarter instead of a week, the category instead of the product.</li><li><b>Don't reward or punish</b> on the basis of a single extreme value.</li></ul>
`,
      tip: 'In a dashboard, turn rates with fewer than 30 cases grey. It is a small thing, and it prevents most of the wrong alarms.'
    }
  ],
  exercises: [
    {
      id: 'small-numbers-1',
      title: 'The list of shame',
      instructions: `<p>Omar sorted the products by return rate and wants to kick out the top ones. Help him:</p>
<ol><li><code>D2:D13</code>: the return rate.</li><li><code>E2:E13</code>: "too few" if fewer than 100 were sold, otherwise "ok".</li><li><code>H2</code>: the highest rate among those with "ok" (<code>MAXIFS</code>). <code>H3</code>: which product is it (<code>XLOOKUP</code>)?</li><li><code>H4</code>: the return rate of all products together.</li></ol>`,
      kind: 'sheet',
      sheet: `Product | Sold | Returned | Rate | Enough? | | Question | Answer
Lucky bamboo | 4 | 2 | | | | Highest rate with enough cases
Fig tree | 9 | 2 | | | | Which product?
Giant cactus | 6 | 1 | | | | All together
Calathea | 215 | 57
Rubber plant | 177 | 8
Watering can | 195 | 10
Monstera | 512 | 14
Pothos | 604 | 13
Ficus | 12 | 0
Clay pot, small | 890 | 19
Pine bark | 7 | 0
Lavender | 733 | 18
!format D2:D13 0.0%
!format H2 0.0%
!format H4 0.0%
!width A 140
!width G 230
!width H 130
!input D2:E13
!input H2:H4`,
      goals: [
      { t: 'The rates', f: function (s, h) { return (h.is('D2', 0.5) && h.is('D5', 57 / 215) && h.is('D13', 18 / 733)); } },
      { t: 'Five products have too few cases', f: function (s, h) { return (h.vals('E2:E13').join() === 'too few,too few,too few,ok,ok,ok,ok,ok,too few,ok,too few,ok'); } },
      { t: 'The highest rate that counts, and its product', f: function (s, h) { return (h.is('H2', 57 / 215) && h.v('H3') === 'Calathea'); } },
      { t: 'The rate of all together', f: function (s, h) { return (h.is('H4', '=SUM(C2:C13)/SUM(B2:B13)')); } }
    ],
      ask: [
      { q: 'What do you tell Omar about the Lucky bamboo with 50%?', options: [['Take it out of the range', 'Because of two of four plants?'], ['Two of four. Nobody can say anything with that yet. The Calathea is the real problem', '57 of 215 isn\'t chance any more.'], ['50% is alarming, tell the supplier', 'And the Calathea with 57 returned ones is forgotten.']], answer: 1 }
    ],
      hint: '<code>=MAXIFS(D2:D13, E2:E13, "ok")</code>, then <code>=XLOOKUP(H2, D2:D13, A2:A13)</code>.',
      solution: `D2: =C2/B2
fill D2 to D3:D13
E2: =IF(B2<100,"too few","ok")
fill E2 to E3:E13
H2: =MAXIFS(D2:D13,E2:E13,"ok")
H3: =XLOOKUP(H2,D2:D13,A2:A13)
H4: =SUM(C2:C13)/SUM(B2:B13)`
    },
    {
      id: 'small-numbers-2',
      title: 'The poster worked!',
      instructions: `<p>Of the 40 weeks of the year, Milo picked the worst one, and right afterwards put up a new poster. The next week was 30% better. Did the poster work?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, if it goes on for another week.', why: 'Two ordinary weeks after an extremely bad one are still ordinary.' },
      { text: 'Yes, 30% is a lot.', why: 'After the worst week of all, nearly every week is better.' },
      { text: 'It can\'t be said. After an extremely bad week comes a better one in most cases, even without a poster.', why: 'Regression to the mean.' },
      { text: 'No, posters never work.', why: 'You don\'t know that either.' }
    ],
      answer: 2,
      explain: 'It would be fair to put up the poster in a week chosen at random, and compare with a shop without one.'
    }
  ],
  quiz: [
    { q: 'Which shops are usually at the very top <b>and</b> the very bottom of a ranking by rate?', options: ['The oldest', 'The smallest', 'The largest', 'Those in the city'], answer: 1, explain: 'Few cases, extreme rates.' },
    { q: 'After a record month comes a normal one. What is the most likely reason?', options: ['The employees have become lazy', 'The praise was harmful', 'Part of the record was luck, and it doesn\'t repeat itself', 'A mistake in the record'], answer: 2, explain: 'Regression to the mean.' },
    { q: 'How should a rate of "33%" from 3 cases be shown?', options: ['As 33%', 'As 33.3%', 'As "1 of 3", or grey with the note "too few"', 'Not at all, without a note'], answer: 2, explain: 'Then nobody draws a conclusion from it.' }
  ],
  project:
  {
    id: 'small-numbers-p',
    title: 'Rates with a safety net',
    instructions: `<p>Build the list that Omar should have had. For all complete orders since 1 January 2026, one row per product <b>and</b> shop: <code>product</code>, <code>shop</code>, <code>sold</code> (number of lines), <code>rate</code> (returned lines in percent, 1 decimal) and <code>note</code>: <code>'too few'</code> below 30 lines, otherwise <code>'ok'</code>.</p>
<p>Sort: first all with <code>ok</code>, then the others; within them by the rate, the highest first; then by <code>product</code> and <code>shop</code>. Show the first 10.</p>`,
    kind: 'sql',
    start: "SELECT p.product, s.shop,\n       COUNT(*) AS sold,\n       ROUND(100.0 * SUM(l.returned) / COUNT(*), 1) AS rate\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nJOIN products AS p ON p.product_id = l.product_id\nJOIN shops AS s ON s.shop_id = o.shop_id\nWHERE o.status = 'complete' AND o.order_date >= '2026-01-01'\nGROUP BY p.product, s.shop\nORDER BY rate DESC\nLIMIT 10;",
    goals: [
    { t: 'The ten rows are in the right order, with the note', sql: `WITH rates AS (
  SELECT p.product, s.shop, COUNT(*) AS sold,
         100.0 * SUM(l.returned) / COUNT(*) AS rate
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY p.product, s.shop
)
SELECT product, shop, sold, ROUND(rate, 1) AS rate,
       CASE WHEN sold < 30 THEN 'too few' ELSE 'ok' END AS note
FROM rates
ORDER BY CASE WHEN sold < 30 THEN 1 ELSE 0 END, rate DESC, product, shop
LIMIT 10;`, ordered: true }
  ],
    hint: '<code>ORDER BY CASE WHEN sold &lt; 30 THEN 1 ELSE 0 END, rate DESC, product, shop</code>. Sort by the rate that isn\'t rounded.',
    solution: `WITH rates AS (
  SELECT p.product, s.shop, COUNT(*) AS sold,
         100.0 * SUM(l.returned) / COUNT(*) AS rate
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY p.product, s.shop
)
SELECT product, shop, sold, ROUND(rate, 1) AS rate,
       CASE WHEN sold < 30 THEN 'too few' ELSE 'ok' END AS note
FROM rates
ORDER BY CASE WHEN sold < 30 THEN 1 ELSE 0 END, rate DESC, product, shop
LIMIT 10;`
  }
});
