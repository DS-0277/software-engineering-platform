window.LESSONS.push({
  id: 'analytics',
  title: 'Analytics Patterns',
  summary: 'Recipes analysts use every day: top N per group, removing duplicates, gaps and islands, funnels and retention cohorts.',
  db: 'streaming',
  sections: [
    {
      heading: 'Top N per group',
      html: `
        <p>"The 2 most played songs in each genre." Number the rows inside each group with ROW_NUMBER, then keep the first N. (RANK keeps ties; ROW_NUMBER picks exactly N.)</p>`,
      examples: [
        { code: sql`WITH song_plays AS (
  SELECT s.genre, s.title, COUNT(*) AS plays
  FROM plays p JOIN songs s ON s.id = p.song_id
  GROUP BY s.genre, s.title
),
ranked AS (
  SELECT genre, title, plays,
         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY plays DESC, title) AS rn
  FROM song_plays
)
SELECT genre, title, plays
FROM ranked
WHERE rn <= 2
ORDER BY genre, rn;` }
      ]
    },
    {
      heading: 'Removing duplicates',
      html: `
        <p>Real data often has the same thing twice: a double-clicked button, an import run twice. To keep <b>one row per thing</b>, number the copies and keep number 1. The ORDER BY inside OVER decides which copy wins (here: the earliest).</p>
        <p>To actually delete the extras, delete the rows whose number is more than 1.</p>`,
      examples: [
        { code: sql`CREATE TABLE signups (id INTEGER, email TEXT, signed_up TEXT);
INSERT INTO signups VALUES
  (1, 'ada@example.com', '2025-01-03'), (2, 'bo@example.com', '2025-01-04'),
  (3, 'ada@example.com', '2025-01-05'), (4, 'cy@example.com', '2025-01-05'),
  (5, 'bo@example.com',  '2025-01-09');

WITH numbered AS (
  SELECT id, email, signed_up,
         ROW_NUMBER() OVER (PARTITION BY email ORDER BY signed_up, id) AS copy
  FROM signups
)
SELECT id, email, signed_up FROM numbered WHERE copy = 1 ORDER BY id;` }
      ]
    },
    {
      heading: 'Gaps and islands',
      html: `
        <p>"How long was each listening streak?" A <b>streak</b> (island) is a run of consecutive days. The trick: in a streak, the date goes up by 1 each row and so does ROW_NUMBER, so <b>date minus row number</b> stays the same. That constant labels the island; group by it.</p>`,
      examples: [
        { code: { sqlite: sql`WITH days AS (
  SELECT DISTINCT date(played_at) AS day FROM plays WHERE user_id = 7
),
labelled AS (
  SELECT day,
         date(day, '-' || ROW_NUMBER() OVER (ORDER BY day) || ' days') AS island
  FROM days
)
SELECT MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM labelled
GROUP BY island
ORDER BY streak_start;`, postgres: sql`WITH days AS (
  SELECT DISTINCT CAST(played_at AS DATE) AS day FROM plays WHERE user_id = 7
),
labelled AS (
  SELECT day,
         day - CAST(ROW_NUMBER() OVER (ORDER BY day) AS INTEGER) AS island
  FROM days
)
SELECT MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM labelled
GROUP BY island
ORDER BY streak_start;` } }
      ]
    },
    {
      heading: 'Funnels',
      html: `
        <p>A <b>funnel</b> counts how many people reach each step: signed up → listened at all → listened on 10+ days → paying. Each step is a COUNT with a condition; put them side by side with CASE, or stack them with UNION ALL.</p>`,
      examples: [
        { code: sql`WITH activity AS (
  SELECT u.id,
         COUNT(DISTINCT substr(CAST(p.played_at AS TEXT), 1, 10)) AS active_days,
         MAX(CASE WHEN s.monthly_fee > 0 AND s.ended IS NULL THEN 1 ELSE 0 END) AS paying
  FROM users u
  LEFT JOIN plays p ON p.user_id = u.id
  LEFT JOIN subscriptions s ON s.user_id = u.id
  GROUP BY u.id
)
SELECT '1. signed up' AS step, COUNT(*) AS users FROM activity
UNION ALL
SELECT '2. listened', COUNT(*) FROM activity WHERE active_days > 0
UNION ALL
SELECT '3. 10+ active days', COUNT(*) FROM activity WHERE active_days >= 10
UNION ALL
SELECT '4. paying', COUNT(*) FROM activity WHERE active_days >= 10 AND paying = 1
ORDER BY step;` }
      ]
    },
    {
      heading: 'Retention cohorts',
      html: `
        <p>A <b>cohort</b> is a group that started at the same time, such as "everyone who signed up in December". <b>Retention</b> asks how many of each cohort were still active in later months. Build it in two steps: each user's cohort, each user's active months, then count per (cohort, month).</p>
        <p>(<code>substr(CAST(x AS TEXT), 1, 7)</code> turns a date into its year and month, like <code>2025-01</code>, on both engines.)</p>`,
      examples: [
        { code: sql`WITH cohorts AS (
  SELECT id AS user_id, substr(CAST(signed_up AS TEXT), 1, 7) AS cohort FROM users
),
active AS (
  SELECT DISTINCT user_id, substr(CAST(played_at AS TEXT), 1, 7) AS month FROM plays
)
SELECT c.cohort,
       COUNT(DISTINCT c.user_id) AS size,
       COUNT(DISTINCT CASE WHEN a.month = '2025-01' THEN a.user_id END) AS jan,
       COUNT(DISTINCT CASE WHEN a.month = '2025-02' THEN a.user_id END) AS feb,
       COUNT(DISTINCT CASE WHEN a.month = '2025-03' THEN a.user_id END) AS mar
FROM cohorts c
LEFT JOIN active a ON a.user_id = c.user_id
GROUP BY c.cohort
ORDER BY c.cohort;` }
      ]
    }
  ],
  mistakes: [
    'Top N with LIMIT: that gives N overall, not N per group.',
    'Deduplicating with DISTINCT when the copies differ in some column.',
    'Gaps and islands without removing duplicate days first.',
    'Funnels where later steps are not limited to people who passed the earlier ones.'
  ],
  recap: [
    'Top N per group: ROW_NUMBER() OVER (PARTITION BY group ORDER BY …) then WHERE rn <= N.',
    'Dedupe: number copies with ROW_NUMBER, keep 1.',
    'Islands: date minus ROW_NUMBER is constant inside a streak.',
    'Funnels and cohorts: conditional COUNTs (CASE) per step or month.'
  ],
  exercises: [
    {
      id: 'ana-top-user',
      title: 'Top listener per country',
      instructions: `<p>For each <b>country</b>, find the user with the <b>most plays</b> (ties broken by username). Show <code>country</code>, <code>username</code> and <code>plays</code>, by country.</p>`,
      starter: sql`SELECT u.country, u.username, COUNT(*) AS plays
FROM plays p JOIN users u ON u.id = p.user_id
GROUP BY u.country, u.username
ORDER BY u.country;`,
      hint: 'Wrap it in a CTE, add ROW_NUMBER() OVER (PARTITION BY country ORDER BY plays DESC, username), keep rn = 1.',
      solution: sql`WITH user_plays AS (
  SELECT u.country, u.username, COUNT(*) AS plays
  FROM plays p JOIN users u ON u.id = p.user_id
  GROUP BY u.country, u.username
),
ranked AS (
  SELECT country, username, plays,
         ROW_NUMBER() OVER (PARTITION BY country ORDER BY plays DESC, username) AS rn
  FROM user_plays
)
SELECT country, username, plays FROM ranked WHERE rn = 1 ORDER BY country;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ana-dedupe',
      title: 'Keep the latest copy',
      db: 'empty',
      setup: sql`CREATE TABLE contacts (id INTEGER, email TEXT, phone TEXT, updated TEXT);
INSERT INTO contacts VALUES
  (1, 'ada@example.com', '0700 111', '2025-01-03'),
  (2, 'bo@example.com',  '0700 222', '2025-01-04'),
  (3, 'ada@example.com', '0700 999', '2025-02-10'),
  (4, 'cy@example.com',  '0700 333', '2025-01-05'),
  (5, 'bo@example.com',  '0700 222', '2025-01-02'),
  (6, 'ada@example.com', '0700 555', '2025-01-20');`,
      instructions: `<p>The <code>contacts</code> table has duplicates per email. Keep only the <b>most recently updated</b> row for each email: show <code>email</code>, <code>phone</code> and <code>updated</code>, by email.</p>`,
      starter: sql`SELECT email, phone, updated FROM contacts ORDER BY email;`,
      hint: 'ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated DESC) AS copy, then WHERE copy = 1',
      solution: sql`WITH numbered AS (
  SELECT email, phone, updated,
         ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated DESC) AS copy
  FROM contacts
)
SELECT email, phone, updated FROM numbered WHERE copy = 1 ORDER BY email;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ana-streaks',
      title: 'Longest streak',
      instructions: `<p>Find the <b>longest listening streak</b> (consecutive days with at least one play) for user <b>3</b> (lumi). Show <code>streak_start</code>, <code>streak_end</code> and <code>days</code> for the longest one (the earliest if there's a tie).</p>`,
      starter: { sqlite: sql`SELECT DISTINCT date(played_at) AS day
FROM plays WHERE user_id = 3 ORDER BY day;`, postgres: sql`SELECT DISTINCT CAST(played_at AS DATE) AS day
FROM plays WHERE user_id = 3 ORDER BY day;` },
      hint: 'Use the islands recipe, then ORDER BY days DESC, streak_start LIMIT 1.',
      solution: { sqlite: sql`WITH days AS (
  SELECT DISTINCT date(played_at) AS day FROM plays WHERE user_id = 3
),
labelled AS (
  SELECT day, date(day, '-' || ROW_NUMBER() OVER (ORDER BY day) || ' days') AS island
  FROM days
)
SELECT MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM labelled
GROUP BY island
ORDER BY days DESC, streak_start
LIMIT 1;`, postgres: sql`WITH days AS (
  SELECT DISTINCT CAST(played_at AS DATE) AS day FROM plays WHERE user_id = 3
),
labelled AS (
  SELECT day, day - CAST(ROW_NUMBER() OVER (ORDER BY day) AS INTEGER) AS island
  FROM days
)
SELECT MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM labelled
GROUP BY island
ORDER BY days DESC, streak_start
LIMIT 1;` },
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Why does "date minus ROW_NUMBER" find streaks?', options: ['It sorts the dates', 'Inside a run of consecutive days both go up by 1, so the difference stays the same', 'It removes duplicates', 'It counts the days'], answer: 1, explain: 'A gap changes the difference, starting a new island.' },
    { q: 'To keep exactly 3 rows per group even with ties, use…', options: ['RANK', 'ROW_NUMBER', 'DENSE_RANK', 'LIMIT 3'], answer: 1, explain: 'RANK and DENSE_RANK can give more than 3 when there are ties.' },
    { q: 'In ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated DESC), which copy gets 1?', options: ['The oldest', 'The newest', 'A random one', 'The one with the lowest id'], answer: 1, explain: 'DESC puts the latest first.' },
    { q: 'A retention cohort groups users by…', options: ['Country', 'When they started', 'How much they pay', 'Their favourite genre'], answer: 1, explain: 'Then you follow each cohort over time.' }
  ],
  project: {
    id: 'ana-genre-funnel',
    title: 'Project: Genre explorers',
    instructions: `<p>The product team wants to know how adventurous listeners are. For each user, count how many <b>different genres</b> they played. Then report how many users fall in each bucket:</p>
      <ul>
        <li><code>'1-3 genres'</code>, <code>'4-6 genres'</code>, <code>'7+ genres'</code></li>
      </ul>
      <p>Show <code>bucket</code> and <code>users</code>, by bucket. Also show <code>avg_plays</code>: the average number of plays per user in that bucket, rounded to 1 place.</p>`,
    starter: sql`SELECT p.user_id, COUNT(DISTINCT s.genre) AS genres, COUNT(*) AS plays
FROM plays p JOIN songs s ON s.id = p.song_id
GROUP BY p.user_id;`,
    hint: 'Put the starter in a CTE, add a CASE for the bucket, then GROUP BY bucket.',
    solution: sql`WITH per_user AS (
  SELECT p.user_id, COUNT(DISTINCT s.genre) AS genres, COUNT(*) AS plays
  FROM plays p JOIN songs s ON s.id = p.song_id
  GROUP BY p.user_id
),
bucketed AS (
  SELECT plays,
         CASE WHEN genres <= 3 THEN '1-3 genres'
              WHEN genres <= 6 THEN '4-6 genres'
              ELSE '7+ genres' END AS bucket
  FROM per_user
)
SELECT bucket, COUNT(*) AS users, ROUND(AVG(plays), 1) AS avg_plays
FROM bucketed
GROUP BY bucket
ORDER BY bucket;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Split each bucket by plan (free, premium, family).']
  }
});
