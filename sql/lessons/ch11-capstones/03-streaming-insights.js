// the calendar day of a play, on each engine
var DAY = { sqlite: 'date(played_at)', postgres: 'CAST(played_at AS DATE)' };
function streamSql(s) { return { sqlite: s.replace(/DAY\(([\w.]+)\)/g, 'date($1)'), postgres: s.replace(/DAY\(([\w.]+)\)/g, 'CAST($1 AS DATE)') }; }

window.LESSONS.push({
  id: 'capstone-streaming',
  title: 'Capstone 3: Music Streaming Insights',
  summary: 'Explore three months of play history: daily active users on a full calendar, listening streaks, retention cohorts, top songs per genre, and a JSON export for a dashboard.',
  db: 'streaming',
  sections: [
    {
      heading: 'The brief',
      html: `
        <p>The streaming app's product team has the <code>plays</code> table for January to March 2025 and wants a dashboard. Your job is to produce the numbers behind it:</p>
        <ol>
          <li>Daily active users, with no missing days <i>(milestone 1)</i></li>
          <li>Each user's longest listening streak <i>(milestone 2)</i></li>
          <li>Retention by signup cohort <i>(milestone 3)</i></li>
          <li>Top songs in each genre by listening time <i>(milestone 4)</i></li>
          <li>A JSON summary per user for the app <i>(milestone 5)</i></li>
          <li>The weekly dashboard query <i>(final project)</i></li>
        </ol>
        <p>Use the recipes from Chapters 8 and 10: recursive date series, gaps and islands, ROW_NUMBER per group, and JSON building.</p>`
    },
    {
      heading: 'Step 1: Get to know the data',
      html: `<p>Always look before you analyse: how many plays, how many users, which dates, any odd values?</p>`,
      examples: [
        { code: streamSql(`SELECT COUNT(*) AS plays,
       COUNT(DISTINCT user_id) AS users,
       MIN(DAY(played_at)) AS first_day,
       MAX(DAY(played_at)) AS last_day,
       SUM(CASE WHEN seconds_played <= 0 THEN 1 ELSE 0 END) AS empty_plays
FROM plays;`) }
      ]
    },
    {
      heading: 'Step 2: Days with nobody listening still count',
      html: `
        <p>A chart of daily active users must show a <b>0</b> on a quiet day, not skip it. GROUP BY alone can't produce a day that has no rows, so build the calendar with a <b>recursive CTE</b> and LEFT JOIN the plays onto it:</p>`,
      examples: [
        { code: { sqlite: sql`WITH RECURSIVE calendar(day) AS (
  SELECT '2025-03-24'
  UNION ALL
  SELECT date(day, '+1 day') FROM calendar WHERE day < '2025-03-31'
)
SELECT c.day, COUNT(DISTINCT p.user_id) AS active_users
FROM calendar c
LEFT JOIN plays p ON date(p.played_at) = c.day
GROUP BY c.day
ORDER BY c.day;`, postgres: sql`WITH RECURSIVE calendar(day) AS (
  SELECT DATE '2025-03-24'
  UNION ALL
  SELECT day + 1 FROM calendar WHERE day < DATE '2025-03-31'
)
SELECT c.day, COUNT(DISTINCT p.user_id) AS active_users
FROM calendar c
LEFT JOIN plays p ON CAST(p.played_at AS DATE) = c.day
GROUP BY c.day
ORDER BY c.day;` } }
      ]
    },
    {
      heading: 'Step 3: Listening time, not just plays',
      html: `
        <p>A play of 5 seconds is a skip; a play of 4 minutes is a listen. Summing <code>seconds_played</code> gives a fairer picture than counting rows. Here are the total minutes per genre:</p>`,
      examples: [
        { code: sql`SELECT s.genre,
       COUNT(*) AS plays,
       ROUND(SUM(p.seconds_played) / 60.0, 1) AS minutes
FROM plays p
JOIN songs s ON s.id = p.song_id
GROUP BY s.genre
ORDER BY minutes DESC;` }
      ]
    }
  ],
  mistakes: [
    'Charting daily numbers without a calendar, so quiet days vanish.',
    'Counting plays instead of distinct users for "active users".',
    'Finding streaks without removing duplicate days first.',
    'Judging songs by play count when skips are common.'
  ],
  recap: [
    'A recursive calendar plus LEFT JOIN keeps empty days.',
    'Islands: day minus ROW_NUMBER labels each streak.',
    'Cohorts: group users by signup month, count them per active month.',
    'json_object / jsonb_build_object hand results to an app.'
  ],
  exercises: [
    {
      id: 'cap3-dau',
      title: 'Milestone 1: Daily active users',
      instructions: `<p>Show daily active users (distinct users who played anything) for every day from <b>2025-02-01</b> to <b>2025-02-14</b>, including days with nobody. Columns <code>day</code> and <code>active_users</code>, by day.</p>`,
      starter: streamSql(`SELECT DAY(played_at) AS day, COUNT(DISTINCT user_id) AS active_users
FROM plays
WHERE played_at >= '2025-02-01' AND played_at < '2025-02-15'
GROUP BY DAY(played_at)
ORDER BY day;`),
      hint: 'A WITH RECURSIVE calendar from 2025-02-01 to 2025-02-14, LEFT JOIN plays on the day, COUNT(DISTINCT p.user_id).',
      solution: { sqlite: sql`WITH RECURSIVE calendar(day) AS (
  SELECT '2025-02-01'
  UNION ALL
  SELECT date(day, '+1 day') FROM calendar WHERE day < '2025-02-14'
)
SELECT c.day, COUNT(DISTINCT p.user_id) AS active_users
FROM calendar c
LEFT JOIN plays p ON date(p.played_at) = c.day
GROUP BY c.day
ORDER BY c.day;`, postgres: sql`WITH RECURSIVE calendar(day) AS (
  SELECT DATE '2025-02-01'
  UNION ALL
  SELECT day + 1 FROM calendar WHERE day < DATE '2025-02-14'
)
SELECT c.day, COUNT(DISTINCT p.user_id) AS active_users
FROM calendar c
LEFT JOIN plays p ON CAST(p.played_at AS DATE) = c.day
GROUP BY c.day
ORDER BY c.day;` },
      tests: `await expectSolution({ ordered: true });
test('Uses a recursive calendar', () => assert(uses('RECURSIVE'), 'Build the days with WITH RECURSIVE.'));`
    },
    {
      id: 'cap3-streaks',
      title: 'Milestone 2: Longest streak per user',
      instructions: `<p>For every user, find their <b>longest</b> run of consecutive listening days. Show <code>username</code>, <code>streak_start</code> and <code>days</code> (on a tie, the earliest streak). Longest first, then username.</p>`,
      starter: streamSql(`SELECT DISTINCT user_id, DAY(played_at) AS day
FROM plays
ORDER BY user_id, day;`),
      hint: 'days CTE (distinct user/day) → islands CTE (day minus ROW_NUMBER per user) → streaks CTE (MIN, COUNT per island) → ROW_NUMBER per user ordered by days DESC, start.',
      solution: { sqlite: sql`WITH days AS (
  SELECT DISTINCT user_id, date(played_at) AS day FROM plays
),
islands AS (
  SELECT user_id, day,
         date(day, '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) || ' days') AS island
  FROM days
),
streaks AS (
  SELECT user_id, MIN(day) AS streak_start, COUNT(*) AS days
  FROM islands
  GROUP BY user_id, island
),
ranked AS (
  SELECT user_id, streak_start, days,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY days DESC, streak_start) AS rn
  FROM streaks
)
SELECT u.username, r.streak_start, r.days
FROM ranked r JOIN users u ON u.id = r.user_id
WHERE r.rn = 1
ORDER BY r.days DESC, u.username;`, postgres: sql`WITH days AS (
  SELECT DISTINCT user_id, CAST(played_at AS DATE) AS day FROM plays
),
islands AS (
  SELECT user_id, day,
         day - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS INTEGER) AS island
  FROM days
),
streaks AS (
  SELECT user_id, MIN(day) AS streak_start, COUNT(*) AS days
  FROM islands
  GROUP BY user_id, island
),
ranked AS (
  SELECT user_id, streak_start, days,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY days DESC, streak_start) AS rn
  FROM streaks
)
SELECT u.username, r.streak_start, r.days
FROM ranked r JOIN users u ON u.id = r.user_id
WHERE r.rn = 1
ORDER BY r.days DESC, u.username;` },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cap3-retention',
      title: 'Milestone 3: Retention cohorts',
      instructions: `<p>Group users by the month they signed up (<code>cohort</code> as <code>YYYY-MM</code>) and show the cohort <code>size</code> plus the <b>percentage</b> of the cohort active in each of January, February and March 2025 as <code>jan_pct</code>, <code>feb_pct</code>, <code>mar_pct</code> (whole numbers, rounded). Sort by cohort.</p>`,
      starter: sql`SELECT substr(CAST(signed_up AS TEXT), 1, 7) AS cohort, COUNT(*) AS size
FROM users
GROUP BY substr(CAST(signed_up AS TEXT), 1, 7)
ORDER BY cohort;`,
      hint: 'ROUND(100.0 * COUNT(DISTINCT CASE WHEN a.month = \'2025-01\' THEN a.user_id END) / COUNT(DISTINCT c.user_id)) AS jan_pct',
      solution: sql`WITH cohorts AS (
  SELECT id AS user_id, substr(CAST(signed_up AS TEXT), 1, 7) AS cohort FROM users
),
active AS (
  SELECT DISTINCT user_id, substr(CAST(played_at AS TEXT), 1, 7) AS month FROM plays
)
SELECT c.cohort,
       COUNT(DISTINCT c.user_id) AS size,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN a.month = '2025-01' THEN a.user_id END) / COUNT(DISTINCT c.user_id)) AS jan_pct,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN a.month = '2025-02' THEN a.user_id END) / COUNT(DISTINCT c.user_id)) AS feb_pct,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN a.month = '2025-03' THEN a.user_id END) / COUNT(DISTINCT c.user_id)) AS mar_pct
FROM cohorts c
LEFT JOIN active a ON a.user_id = c.user_id
GROUP BY c.cohort
ORDER BY c.cohort;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cap3-top-songs',
      title: 'Milestone 4: Top songs per genre',
      instructions: `<p>For each genre, the <b>2</b> songs with the most total <b>minutes listened</b> (sum of seconds_played / 60, rounded to 1). Show <code>genre</code>, <code>title</code>, <code>artist</code>, <code>minutes</code>; by genre, then minutes (highest first).</p>`,
      starter: sql`SELECT s.genre, s.title, s.artist, SUM(p.seconds_played) AS seconds
FROM plays p
JOIN songs s ON s.id = p.song_id
GROUP BY s.id, s.genre, s.title, s.artist;`,
      hint: 'ROW_NUMBER() OVER (PARTITION BY genre ORDER BY seconds DESC, title) and keep rn <= 2.',
      solution: sql`WITH song_time AS (
  SELECT s.genre, s.title, s.artist, SUM(p.seconds_played) AS seconds
  FROM plays p
  JOIN songs s ON s.id = p.song_id
  GROUP BY s.id, s.genre, s.title, s.artist
),
ranked AS (
  SELECT genre, title, artist, seconds,
         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY seconds DESC, title) AS rn
  FROM song_time
)
SELECT genre, title, artist, ROUND(seconds / 60.0, 1) AS minutes
FROM ranked
WHERE rn <= 2
ORDER BY genre, minutes DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cap3-json',
      title: 'Milestone 5: JSON for the app',
      instructions: `<p>The app's profile page wants one JSON object per user. Return <code>username</code> and <code>summary</code>: a JSON object with keys <code>plays</code> (number of plays), <code>minutes</code> (total seconds_played / 60, rounded to 0) and <code>plan</code> (the user's plan). Sort by username.</p>`,
      starter: sql`SELECT u.username, COUNT(p.id) AS plays, u.plan
FROM users u
LEFT JOIN plays p ON p.user_id = u.id
GROUP BY u.id, u.username, u.plan
ORDER BY u.username;`,
      hint: { sqlite: "json_object('plays', COUNT(p.id), 'minutes', ROUND(SUM(p.seconds_played) / 60.0), 'plan', u.plan) AS summary", postgres: "jsonb_build_object('plays', COUNT(p.id), 'minutes', ROUND(SUM(p.seconds_played) / 60.0), 'plan', u.plan) AS summary" },
      solution: { sqlite: sql`SELECT u.username,
       json_object('plays', COUNT(p.id),
                   'minutes', ROUND(SUM(p.seconds_played) / 60.0),
                   'plan', u.plan) AS summary
FROM users u
LEFT JOIN plays p ON p.user_id = u.id
GROUP BY u.id, u.username, u.plan
ORDER BY u.username;`, postgres: sql`SELECT u.username,
       jsonb_build_object('plays', COUNT(p.id),
                          'minutes', ROUND(SUM(p.seconds_played) / 60.0),
                          'plan', u.plan) AS summary
FROM users u
LEFT JOIN plays p ON p.user_id = u.id
GROUP BY u.id, u.username, u.plan
ORDER BY u.username;` },
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Why build a calendar with a recursive CTE for daily active users?', options: ['It is faster', 'So days with no plays still appear, with 0', 'To remove duplicates', 'Because GROUP BY cannot count'], answer: 1, explain: 'GROUP BY only makes groups for rows that exist.' },
    { q: '"Active users" on a day should count…', options: ['Plays', 'Distinct users who played', 'Songs', 'Minutes'], answer: 1, explain: 'One very busy user is still one active user.' },
    { q: 'Why sum seconds_played instead of counting plays for top songs?', options: ['Counting is not allowed', 'Short skips would count as much as full listens', 'It sorts better', 'Seconds are unique'], answer: 1, explain: 'Time listened is a fairer measure.' },
    { q: 'A retention cohort table is read…', options: ['Down each column only', 'Across each row: what share of a signup month stayed active later', 'Diagonally', 'From the bottom'], answer: 1, explain: 'Each row follows one group over time.' }
  ],
  project: {
    id: 'cap3-weekly',
    title: 'Final project: The weekly dashboard',
    instructions: `<p>Build the dashboard table for the <b>4 weeks</b> starting Monday <b>2025-03-03</b>. One row per week:</p>
      <ul>
        <li><code>week_start</code>: the Monday (2025-03-03, 2025-03-10, 2025-03-17, 2025-03-24), from a recursive CTE</li>
        <li><code>active_users</code>: distinct users who played that week</li>
        <li><code>plays</code></li>
        <li><code>minutes</code>: total seconds_played / 60, rounded to 0</li>
        <li><code>top_genre</code>: the genre with the most plays that week (ties: alphabetical first)</li>
      </ul>
      <p>A week runs from its Monday up to (not including) the next Monday. Sort by week_start.</p>`,
    starter: { sqlite: sql`WITH RECURSIVE weeks(week_start) AS (
  SELECT '2025-03-03'
  UNION ALL
  SELECT date(week_start, '+7 days') FROM weeks WHERE week_start < '2025-03-24'
)
SELECT week_start FROM weeks;`, postgres: sql`WITH RECURSIVE weeks(week_start) AS (
  SELECT DATE '2025-03-03'
  UNION ALL
  SELECT week_start + 7 FROM weeks WHERE week_start < DATE '2025-03-24'
)
SELECT week_start FROM weeks;` },
    hint: 'Join plays to weeks with played_at >= week_start AND played_at < the next Monday. For top_genre, count plays per (week, genre), ROW_NUMBER per week, keep 1, then LEFT JOIN it on.',
    solution: {
      sqlite: sql`WITH RECURSIVE weeks(week_start) AS (
  SELECT '2025-03-03'
  UNION ALL
  SELECT date(week_start, '+7 days') FROM weeks WHERE week_start < '2025-03-24'
),
week_plays AS (
  SELECT w.week_start, p.user_id, p.seconds_played, s.genre
  FROM weeks w
  JOIN plays p ON p.played_at >= w.week_start AND p.played_at < date(w.week_start, '+7 days')
  JOIN songs s ON s.id = p.song_id
),
genre_rank AS (
  SELECT week_start, genre,
         ROW_NUMBER() OVER (PARTITION BY week_start ORDER BY COUNT(*) DESC, genre) AS rn
  FROM week_plays
  GROUP BY week_start, genre
)
SELECT w.week_start,
       COUNT(DISTINCT wp.user_id) AS active_users,
       COUNT(wp.user_id) AS plays,
       ROUND(SUM(wp.seconds_played) / 60.0) AS minutes,
       g.genre AS top_genre
FROM weeks w
LEFT JOIN week_plays wp ON wp.week_start = w.week_start
LEFT JOIN genre_rank g ON g.week_start = w.week_start AND g.rn = 1
GROUP BY w.week_start, g.genre
ORDER BY w.week_start;`,
      postgres: sql`WITH RECURSIVE weeks(week_start) AS (
  SELECT DATE '2025-03-03'
  UNION ALL
  SELECT week_start + 7 FROM weeks WHERE week_start < DATE '2025-03-24'
),
week_plays AS (
  SELECT w.week_start, p.user_id, p.seconds_played, s.genre
  FROM weeks w
  JOIN plays p ON p.played_at >= w.week_start AND p.played_at < w.week_start + 7
  JOIN songs s ON s.id = p.song_id
),
genre_rank AS (
  SELECT week_start, genre,
         ROW_NUMBER() OVER (PARTITION BY week_start ORDER BY COUNT(*) DESC, genre) AS rn
  FROM week_plays
  GROUP BY week_start, genre
)
SELECT w.week_start,
       COUNT(DISTINCT wp.user_id) AS active_users,
       COUNT(wp.user_id) AS plays,
       ROUND(SUM(wp.seconds_played) / 60.0) AS minutes,
       g.genre AS top_genre
FROM weeks w
LEFT JOIN week_plays wp ON wp.week_start = w.week_start
LEFT JOIN genre_rank g ON g.week_start = w.week_start AND g.rn = 1
GROUP BY w.week_start, g.genre
ORDER BY w.week_start;`
    },
    tests: `await expectSolution({ ordered: true });
test('Uses a recursive CTE for the weeks', () => assert(uses('RECURSIVE'), 'Build the weeks with WITH RECURSIVE.'));`,
    stretch: ['Add new_users: users whose first ever play was in that week.']
  }
});
