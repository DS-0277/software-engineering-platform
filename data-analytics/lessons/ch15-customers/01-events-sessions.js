window.LESSONS.push({
  id: 'events-sessions',
  title: 'Events and sessions',
  summary: 'How websites record behaviour, and turning clicks into visits.',
  sections: [
    {
      heading: 'One row per action',
      html: `
<p>A website doesn't write down "Jana was here for ten minutes". It writes down <b>events</b>, one row per action:</p>
<div class="tbl"><table><tr><th>event_id</th><th>visitor</th><th>at</th><th>event</th><th>page</th><th>device</th></tr><tr><td>1</td><td>v1247</td><td>2026-06-08 07:07:36</td><td>view</td><td>home</td><td>phone</td></tr><tr><td>6</td><td>v1247</td><td>2026-06-08 07:11:48</td><td>view</td><td>Monstera</td><td>phone</td></tr></table></div>
<p>Three warnings before you count:</p>
<ul><li><b>A visitor isn't a person.</b> It is a browser. Jana on her phone and Jana on her laptop are two visitors, and a shared tablet is one.</li><li><b>Not everyone is recorded.</b> Whoever declines cookies or uses a blocker is missing, often a quarter or more.</li><li><b>Time zones.</b> Many systems write UTC. In Saltmarsh, the "midnight peak" may be a normal evening.</li></ul>
`
    },
    {
      heading: 'What is a visit?',
      html: `
<p>Nobody says goodbye on a website. So there is a rule: <b>after 30 minutes without an event, a new visit begins</b>. This is called a <b>session</b>. The 30 minutes are a habit, not a law of nature. For a video site they would be wrong.</p>
<p>The recipe in SQL has two steps:</p>
<ol><li>For each event: how long ago was the previous one of this visitor (<code>LAG</code>)? If there is none, or it is more than 30 minutes ago, write a 1, otherwise 0.</li><li>Add up these ones along the time: the running total is the number of the visit.</li></ol>
`
    },
    {
      heading: 'Bots',
      html: `
<p>A part of the traffic isn't human: search engines, price robots, attackers. Signs: hundreds of pages per minute, always the same gap, no picture loaded. Before you celebrate a record, look at the ten most active visitors.</p>
`,
      tip: 'Ask which event exactly counts as "purchase": the click on the button or the page afterwards? Whoever reloads the thank-you page may buy twice.'
    }
  ],
  exercises: [
    {
      id: 'events-sessions-1',
      title: 'The record',
      instructions: `<p>On Wednesday there were 3 times as many page views as usual, but not one more order. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look at the visitors with the most views, their devices and times', why: 'One robot can produce thousands of views. Without it, the day looks normal.' },
      { text: 'Change the start page', why: 'Because of whom?' },
      { text: 'Buy more servers', why: 'Too early.' },
      { text: 'Congratulate Ida', why: 'On what?' }
    ],
      answer: 0,
      explain: 'More of something, and nothing follows from it: first look at whether they are people.'
    }
  ],
  quiz: [
    { q: 'What does the website record?', options: ['People', 'Events of browsers', 'Visits', 'Purchases only'], answer: 1, explain: 'Visits and people have to be worked out or guessed.' },
    { q: 'When does a new session usually begin?', options: ['At midnight', 'After 30 minutes without an event', 'With each click', 'When the browser is closed'], answer: 1, explain: 'It is a rule that has been agreed on.' },
    { q: 'Which SQL function brings the time of the previous event into the same row?', options: ['<code>LEAD</code>', '<code>LAG</code>', '<code>MIN</code>', '<code>RANK</code>'], answer: 1, explain: 'With <code>PARTITION BY visitor ORDER BY at</code>.' }
  ],
  project:
  {
    id: 'events-sessions-p',
    title: 'The path of one visitor',
    instructions: `<p>Ida wants to see real paths. Build a list with one row per <b>visit</b> for the visitors with a purchase: <code>visitor</code>, <code>started</code> (time of the first event), <code>events</code> (number), <code>minutes</code> (length of the visit, rounded to whole minutes). Sorted by <code>minutes</code>, longest first, 10 rows.</p>
<p>A visit belongs to the list if it contains an event <code>purchase</code>.</p>`,
    kind: 'sql',
    start: "WITH gaps AS (\n  SELECT *,\n         CASE WHEN (JULIANDAY(at) - JULIANDAY(LAG(at) OVER (PARTITION BY visitor ORDER BY at))) * 1440 <= 30\n              THEN 0 ELSE 1 END AS starts\n  FROM events\n),\nnumbered AS (\n  SELECT *, SUM(starts) OVER (PARTITION BY visitor ORDER BY at, event_id) AS visit\n  FROM gaps\n)\nSELECT *\nFROM numbered\nLIMIT 20;", tables: ['events'], get setup() { return CASES.sql('events', CASES.events()); },
    goals: [
    { t: 'The ten longest visits with a purchase', sql: `WITH gaps AS (
  SELECT *,
         CASE WHEN (JULIANDAY(at) - JULIANDAY(LAG(at) OVER (PARTITION BY visitor ORDER BY at))) * 1440 <= 30
              THEN 0 ELSE 1 END AS starts
  FROM events
),
numbered AS (
  SELECT *, SUM(starts) OVER (PARTITION BY visitor ORDER BY at, event_id) AS visit
  FROM gaps
)
SELECT visitor, MIN(at) AS started, COUNT(*) AS events,
       CAST(ROUND((JULIANDAY(MAX(at)) - JULIANDAY(MIN(at))) * 1440) AS INTEGER) AS minutes
FROM numbered
GROUP BY visitor, visit
HAVING SUM(CASE WHEN event = 'purchase' THEN 1 ELSE 0 END) > 0
ORDER BY (JULIANDAY(MAX(at)) - JULIANDAY(MIN(at))) DESC
LIMIT 10;`, ordered: true }
  ],
    hint: '<code>GROUP BY visitor, visit</code> makes one row per visit, <code>HAVING</code> keeps only those with a purchase.',
    solution: `WITH gaps AS (
  SELECT *,
         CASE WHEN (JULIANDAY(at) - JULIANDAY(LAG(at) OVER (PARTITION BY visitor ORDER BY at))) * 1440 <= 30
              THEN 0 ELSE 1 END AS starts
  FROM events
),
numbered AS (
  SELECT *, SUM(starts) OVER (PARTITION BY visitor ORDER BY at, event_id) AS visit
  FROM gaps
)
SELECT visitor, MIN(at) AS started, COUNT(*) AS events,
       CAST(ROUND((JULIANDAY(MAX(at)) - JULIANDAY(MIN(at))) * 1440) AS INTEGER) AS minutes
FROM numbered
GROUP BY visitor, visit
HAVING SUM(CASE WHEN event = 'purchase' THEN 1 ELSE 0 END) > 0
ORDER BY (JULIANDAY(MAX(at)) - JULIANDAY(MIN(at))) DESC
LIMIT 10;`
  }
});
