window.LESSONS.push({
  id: 'leaving-subscribers',
  title: 'Project 4: Why are subscribers leaving?',
  summary: 'Cohorts, segments, a wrong track, and a recommendation that can be tested.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p><i>"505 people have ordered our plant box since 2024. Only 212 are still there! I think the large box is too expensive. Should we lower the price? Ida"</i></p>
<p>Here somebody comes with a <b>solution</b>. Be friendly, and first look for the problem. Three questions are behind it:</p>
<ol><li>Is it really so many? Compared with what, and after how much time?</li><li><b>Who</b> leaves: large or small box, which channel, new or old?</li><li><b>When</b> do they leave?</li></ol>
`
    },
    {
      heading: 'A fair measure',
      html: `
<p>"293 of 505 have ended" mixes people who started two years ago with others who started last week. The newest ones have hardly had the chance to leave.</p>
<p>Fair is: <b>only those who started at least six months ago</b>, and for all of them the same question: were they still there after 60, 90, 180 days?</p>
`
    },
    {
      heading: 'A recommendation is a bet',
      html: `
<p>At the end, you know who leaves and when. You don't yet know <b>why</b>, and even less whether your measure helps. So recommend a <b>test</b>: one change, a group with it and a group without it, a number agreed beforehand and an end date.</p>
<p>And calculate first whether it is worth it at all.</p>
`,
      tip: 'If somebody asks you for a solution, answer the question behind it, too. "The price isn\'t the cause. This is" is more useful than "No".'
    }
  ],
  exercises: [
    {
      id: 'leaving-subscribers-1',
      title: 'Step 1: is it the box?',
      instructions: `<p>Check Ida's suspicion. Only subscriptions that started <b>by 31 December 2025</b>, per <code>plan</code>: <code>started</code>, and the share in percent (whole number) that was still there after 180 days (<code>after_180</code>). Still there means: not ended, or ended at least 180 days after the start.</p>`,
      kind: 'sql',
      tables: ['subscriptions', 'customers'], start: "-- Days between two dates:  JULIANDAY(ended) - JULIANDAY(started)\nSELECT * FROM subscriptions LIMIT 5;",
      goals: [
      { t: 'Two boxes', sql: `SELECT plan, COUNT(*) AS started,
       CAST(ROUND(100.0 * SUM(CASE WHEN ended IS NULL OR JULIANDAY(ended) - JULIANDAY(started) >= 180 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_180
FROM subscriptions
WHERE started <= '2025-12-31'
GROUP BY plan
ORDER BY plan;`, ordered: true }
    ],
      ask: [
      { q: '52% of the large boxes and 57% of the small ones are still there after half a year. What does this mean for Ida\'s idea?', options: [['The box hardly makes a difference. The price is probably not the main reason', 'So look for a larger difference elsewhere.'], ['Both prices are too high', 'This comparison can\'t show that.'], ['She is right, the large one loses more', 'Five points, with 151 and 223 people. That can easily be chance.']], answer: 0 }
    ],
      solution: `SELECT plan, COUNT(*) AS started,
       CAST(ROUND(100.0 * SUM(CASE WHEN ended IS NULL OR JULIANDAY(ended) - JULIANDAY(started) >= 180 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_180
FROM subscriptions
WHERE started <= '2025-12-31'
GROUP BY plan
ORDER BY plan;`
    },
    {
      id: 'leaving-subscribers-2',
      title: 'Step 2: is it the channel?',
      instructions: `<p>The same measure by <code>channel</code> (in <code>customers</code>), with three points in time: <code>after_60</code>, <code>after_90</code>, <code>after_180</code>. The channel with the lowest <code>after_180</code> comes first.</p>`,
      kind: 'sql',
      tables: ['subscriptions', 'customers'],
      goals: [
      { t: 'Five channels, three points in time', sql: `WITH base AS (
  SELECT c.channel,
         CASE WHEN s.ended IS NULL THEN 9999 ELSE JULIANDAY(s.ended) - JULIANDAY(s.started) END AS days
  FROM subscriptions AS s
  JOIN customers AS c ON c.customer_id = s.customer_id
  WHERE s.started <= '2025-12-31'
)
SELECT channel, COUNT(*) AS started,
       CAST(ROUND(100.0 * SUM(CASE WHEN days >= 60 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_60,
       CAST(ROUND(100.0 * SUM(CASE WHEN days >= 90 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_90,
       CAST(ROUND(100.0 * SUM(CASE WHEN days >= 180 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_180
FROM base
GROUP BY channel
ORDER BY after_180;`, ordered: true }
    ],
      ask: [
      { q: 'What stands out?', options: [['All channels lose evenly', '29% against 79%.'], ['Flyers are the best channel', 'They are in the middle, with only 22 people.'], ['Of the Instagram customers, a third is gone after 60 days, and more than half after 90. Those who came through friends stay', '117 people are enough to take this seriously.']], answer: 2 }
    ],
      hint: 'Calculate the days first in a step of its own. Whoever is still there gets a very large number.',
      solution: `WITH base AS (
  SELECT c.channel,
         CASE WHEN s.ended IS NULL THEN 9999 ELSE JULIANDAY(s.ended) - JULIANDAY(s.started) END AS days
  FROM subscriptions AS s
  JOIN customers AS c ON c.customer_id = s.customer_id
  WHERE s.started <= '2025-12-31'
)
SELECT channel, COUNT(*) AS started,
       CAST(ROUND(100.0 * SUM(CASE WHEN days >= 60 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_60,
       CAST(ROUND(100.0 * SUM(CASE WHEN days >= 90 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_90,
       CAST(ROUND(100.0 * SUM(CASE WHEN days >= 180 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS after_180
FROM base
GROUP BY channel
ORDER BY after_180;`
    },
    {
      id: 'leaving-subscribers-3',
      title: 'Step 3: could it be the box after all?',
      instructions: `<p>Perhaps Instagram customers simply take the large box more often? Separate both: <code>source</code> (<code>Instagram</code> or <code>other</code>), <code>plan</code>, <code>started</code>, <code>after_180</code>. Sorted by <code>source</code>, then <code>plan</code>.</p>`,
      kind: 'sql',
      tables: ['subscriptions', 'customers'],
      goals: [
      { t: 'Four groups', sql: `WITH base AS (
  SELECT CASE WHEN c.channel = 'Instagram' THEN 'Instagram' ELSE 'other' END AS source, s.plan,
         CASE WHEN s.ended IS NULL OR JULIANDAY(s.ended) - JULIANDAY(s.started) >= 180 THEN 1 ELSE 0 END AS stayed
  FROM subscriptions AS s
  JOIN customers AS c ON c.customer_id = s.customer_id
  WHERE s.started <= '2025-12-31'
)
SELECT source, plan, COUNT(*) AS started, CAST(ROUND(100.0 * SUM(stayed) / COUNT(*)) AS INTEGER) AS after_180
FROM base
GROUP BY source, plan
ORDER BY source, plan;`, ordered: true }
    ],
      ask: [
      { q: 'What does this table decide?', options: [['Nothing, the groups are too small', '53 to 159 people per group, and a difference of more than 35 points.'], ['The large box is the culprit', 'Within each source, the two boxes are close together.'], ['It is the source, not the box: with Instagram, both boxes lose about equally many, and elsewhere both keep about two thirds', 'One explanation less, and one more certain.']], answer: 2 }
    ],
      solution: `WITH base AS (
  SELECT CASE WHEN c.channel = 'Instagram' THEN 'Instagram' ELSE 'other' END AS source, s.plan,
         CASE WHEN s.ended IS NULL OR JULIANDAY(s.ended) - JULIANDAY(s.started) >= 180 THEN 1 ELSE 0 END AS stayed
  FROM subscriptions AS s
  JOIN customers AS c ON c.customer_id = s.customer_id
  WHERE s.started <= '2025-12-31'
)
SELECT source, plan, COUNT(*) AS started, CAST(ROUND(100.0 * SUM(stayed) / COUNT(*)) AS INTEGER) AS after_180
FROM base
GROUP BY source, plan
ORDER BY source, plan;`
    },
    {
      id: 'leaving-subscribers-4',
      title: 'Step 4: is Instagram worth it at all?',
      instructions: `<p>Now for the money. <code>Paid</code> is what a subscriber paid on average in the first six months. 40% of it remains after plants and shipping. <code>Cost</code> is what it costs to win one.</p>
<ol><li><code>D2:D5</code>: the gross profit per subscriber. <code>E2:E5</code>: what remains after the cost.</li><li><code>B8</code>: what would remain of an Instagram subscriber if they stayed like those from the search (same <code>Paid</code>), at the same cost.</li><li><code>B9</code>: what this would bring for 100 new ones a year, in addition to today.</li></ol>`,
      kind: 'sheet',
      sheet: `Channel | Paid | Cost | Gross profit | Remains
Instagram | 80.1 | 21.0
Friend | 110.7 | 10.0
Search | 100.6 | 15.6
Flyer | 94.6 | 31.8
.
What if |
Instagram stays like Search |
More per 100 new ones |
!format B2:E5 0.00
!format B8:B9 0.00
!width A 220
!width D 110
!input D2:E5
!input B8:B9`,
      goals: [
      { t: 'Gross profit and what remains', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('D' + r, '=B' + r + '*0.4') && h.is('E' + r, '=B' + r + '*0.4-C' + r))); } },
      { t: 'The what-if', f: function (s, h) { return (h.is('B8', '=B4*0.4-C2') && h.is('B9', '=(B4*0.4-C2-(B2*0.4-C2))*100')); } }
    ],
      ask: [
      { q: 'Somebody says: "Then stop Instagram." What do you answer?', options: [['Yes, they leave anyway', 'Even so, each one brings $11 more than it costs.'], ['No: even today, a little remains of each one. But there is more to gain if they stay longer, so test that first', 'And Instagram customers also buy in the online shop, which isn\'t in this table.'], ['No, Instagram brings the most customers', 'Many isn\'t the same as worthwhile.']], answer: 1 }
    ],
      solution: `D2: =B2*0.4
fill D2 to D3:D5
E2: =D2-C2
fill E2 to E3:E5
B8: =D4-C2
B9: =(B8-E2)*100`
    }
  ],
  quiz: [
    { q: '"42% are still there" for all subscriptions since 2024. Why is this number unfair?', options: ['It is too low', 'It mixes people who started last week with others from two years ago', 'It contains two boxes', 'It is rounded'], answer: 1, explain: 'Give everyone the same amount of time.' },
    { q: 'Within each channel, both boxes lose about the same. What does this mean for the price?', options: ['It is the main reason', 'It probably isn\'t the main reason', 'It is too low', 'Nothing at all can be said'], answer: 1, explain: 'If the price were decisive, the more expensive box would lose clearly more in every group.' },
    { q: 'What makes a recommendation testable?', options: ['An exact forecast', 'One change, a group for comparison, a number and a date agreed beforehand', 'The agreement of the boss', 'As many changes as possible at once'], answer: 1, explain: 'Otherwise, everyone will see in the result what they hoped for.' }
  ],
  project:
  {
    id: 'leaving-subscribers-p',
    title: 'The recommendation to Ida',
    instructions: `<p>Ida asked for a lower price. Write her an answer with a test that she can start next week.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your answer in one sentence', placeholder: '...', rows: 4 }, { label: 'What you found (three points with numbers)', placeholder: '...', rows: 4 }, { label: 'What you don\'t know', placeholder: '...', rows: 4 }, { label: 'The test: who, what, how long, which number decides', placeholder: '...', rows: 4 }, { label: 'What happens if it works, and what if not', placeholder: '...', rows: 4 }],
    checklist: ['The answer takes up her question (the price)', 'The numbers refer to people who had at least six months', 'It says what you don\'t know: why they leave', 'The test has a group for comparison', 'The deciding number and the end were set beforehand'],
    model: `<p><b>Ida, I wouldn't lower the price. It isn't the box, it's how the first two months go for those who come through Instagram.</b></p>
<p><b>What I found.</b> 1. Large and small box lose nearly the same: after half a year, 52% and 57% are still there. 2. The channel makes the difference: 29% of the Instagram customers stay for half a year, but 79% of those who come through friends. 3. They leave early: a third of them within 60 days.</p>
<p><b>What I don't know.</b> Why. Perhaps the pictures promise more than the first box holds. Perhaps these people just wanted to try it. So please also ask ten of them on the phone.</p>
<p><b>The test.</b> From 1 July, every second new Instagram subscriber gets a different start: a message before the first box, care instructions for exactly these plants, and a question after two weeks. The others get what they get today. The number that decides: how many are still there after 90 days (today 48%). About nine people a month come through Instagram, so after a year we have about 50 in each group. Then we can recognise a large effect, of 25 to 30 points, but not a small one. That is slow, but honest. After six months I'll look whether anything goes wrong.</p>
<p><b>Then.</b> If clearly more stay, everyone gets the new start. If not, we test the pictures in the ad next. The price stays as it is until then.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
