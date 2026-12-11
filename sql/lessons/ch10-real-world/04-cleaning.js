window.LESSONS.push({
  id: 'cleaning',
  title: 'Cleaning Data with SQL',
  summary: 'Turn a messy import into clean data: profile it, trim and standardize text, turn blanks into NULL, fix dates and numbers, find duplicates, and apply bulk fixes safely.',
  db: 'messy',
  sections: [
    {
      heading: 'Look before you fix',
      html: `
        <p>This lesson's database holds <code>signups_raw</code>: a spreadsheet import with every classic mistake. Run it and spot the problems: extra spaces, mixed case, blanks, "N/A", three date formats, amounts stored as text, duplicates.</p>
        <p>Before changing anything, <b>profile</b> the data: how many rows, how many blanks, how many distinct values. Numbers tell you where the problems are.</p>`,
      examples: [
        { code: sql`SELECT * FROM signups_raw;` },
        { code: sql`SELECT COUNT(*) AS total_rows,
       COUNT(email) AS has_email,
       COUNT(DISTINCT email) AS distinct_emails,
       COUNT(DISTINCT LOWER(TRIM(email))) AS distinct_clean_emails,
       SUM(CASE WHEN TRIM(city) IN ('', 'N/A') THEN 1 ELSE 0 END) AS blank_cities
FROM signups_raw;` }
      ]
    },
    {
      heading: 'Trimming and standardizing text',
      html: `
        <ul>
          <li><code>TRIM(x)</code> removes spaces at both ends (<code>LTRIM</code>/<code>RTRIM</code> for one side)</li>
          <li><code>LOWER(x)</code> / <code>UPPER(x)</code> make case consistent: emails are compared in lower case</li>
          <li>A capital first letter: <code>UPPER(SUBSTR(x, 1, 1)) || LOWER(SUBSTR(x, 2))</code><span class="only-postgres">; PostgreSQL also has <code>INITCAP(x)</code>, which capitalizes every word</span></li>
          <li><code>REPLACE(x, 'from', 'to')</code> fixes a known bad spelling</li>
        </ul>`,
      examples: [
        { code: sql`SELECT id,
       full_name,
       TRIM(full_name) AS trimmed,
       LOWER(TRIM(email)) AS clean_email,
       UPPER(SUBSTR(TRIM(city), 1, 1)) || LOWER(SUBSTR(TRIM(city), 2)) AS clean_city
FROM signups_raw
ORDER BY id;` },
        { only: 'postgres', code: sql`SELECT full_name, INITCAP(TRIM(full_name)) AS proper_name
FROM signups_raw ORDER BY id;` }
      ]
    },
    {
      heading: 'Blanks and placeholders become NULL',
      html: `
        <p>An empty string <code>''</code> and "N/A" both mean "unknown", which in SQL is NULL. Turn them into real NULLs so COUNT, AVG and IS NULL work properly:</p>
        <ul>
          <li><code>NULLIF(TRIM(x), '')</code> gives NULL when the trimmed text is empty</li>
          <li><code>CASE WHEN TRIM(x) IN ('', 'N/A', '-') THEN NULL ELSE TRIM(x) END</code> handles a list of placeholders</li>
        </ul>`,
      examples: [
        { code: sql`SELECT id, city,
       CASE WHEN TRIM(city) IN ('', 'N/A') THEN NULL ELSE TRIM(city) END AS clean_city,
       NULLIF(TRIM(full_name), '') AS clean_name
FROM signups_raw
WHERE id IN (6, 7, 14);` }
      ]
    },
    {
      heading: 'Fixing dates',
      html: `
        <p>Dates arrived as text in three formats. Recognise each with LIKE patterns (<code>_</code> is one character) and rebuild it as ISO <code>YYYY-MM-DD</code> with SUBSTR:</p>
        <ul>
          <li><code>2025-01-03</code> already fine</li>
          <li><code>2025/01/08</code>: swap the slashes, <code>REPLACE(d, '/', '-')</code></li>
          <li><code>05/01/2025</code> (day/month/year): <code>SUBSTR(d, 7, 4) || '-' || SUBSTR(d, 4, 2) || '-' || SUBSTR(d, 1, 2)</code></li>
        </ul>
        <p>Always check which order a source uses: 05/01 is 5 January in the UK but May 1 in the US.</p>`,
      examples: [
        { code: sql`SELECT id, signup_date,
       CASE
         WHEN signup_date LIKE '____-__-__' THEN signup_date
         WHEN signup_date LIKE '____/__/__' THEN REPLACE(signup_date, '/', '-')
         WHEN signup_date LIKE '__/__/____' THEN SUBSTR(signup_date, 7, 4) || '-' || SUBSTR(signup_date, 4, 2) || '-' || SUBSTR(signup_date, 1, 2)
       END AS iso_date
FROM signups_raw
ORDER BY id;` }
      ]
    },
    {
      heading: 'Numbers stored as text',
      html: `
        <p>Trim, turn placeholders into NULL, then CAST. Check what's left for values that make no sense, like negative amounts.</p>`,
      examples: [
        { code: sql`SELECT id, amount,
       CAST(NULLIF(NULLIF(TRIM(amount), ''), 'N/A') AS NUMERIC) AS clean_amount
FROM signups_raw
ORDER BY id;` },
        { code: sql`-- suspicious values to report back to whoever owns the data
SELECT id, full_name, email, amount
FROM signups_raw
WHERE email IS NULL
   OR email NOT LIKE '%_@_%._%'
   OR TRIM(amount) LIKE '-%';` }
      ]
    },
    {
      heading: 'Duplicates',
      html: `
        <p>"Ada" signed up twice, once as <code>ADA@example.com </code>. Exact comparison misses that, so group by the <b>cleaned</b> value:</p>`,
      examples: [
        { code: sql`SELECT LOWER(TRIM(email)) AS clean_email, COUNT(*) AS copies, MIN(id) AS first_id
FROM signups_raw
WHERE email IS NOT NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1;` }
      ]
    },
    {
      heading: 'Safe bulk fixes',
      html: `
        <p>Cleaning in place changes data for good, so:</p>
        <ol>
          <li><b>Preview</b>: run the fix as a SELECT first and look at the before/after columns</li>
          <li>Do it inside a <b>transaction</b>, check the row counts, then COMMIT (or ROLLBACK)</li>
          <li>Better still, keep the raw table and build a <b>clean copy</b> with CREATE TABLE AS, so you can always start again</li>
        </ol>`,
      examples: [
        { code: sql`BEGIN;
UPDATE signups_raw SET email = LOWER(TRIM(email)) WHERE email <> LOWER(TRIM(email));
SELECT COUNT(*) AS emails_still_messy FROM signups_raw WHERE email <> LOWER(TRIM(email));
COMMIT;` }
      ]
    }
  ],
  mistakes: [
    'Fixing data in place without previewing or a transaction.',
    'Comparing emails or names without TRIM and LOWER, and missing duplicates.',
    "Leaving '' and 'N/A' as text instead of NULL.",
    'Guessing a date format: 05/01 means different days in different countries.'
  ],
  recap: [
    'Profile first: counts, blanks, distinct values.',
    'TRIM, LOWER/UPPER, REPLACE standardize text; NULLIF and CASE turn blanks into NULL.',
    'Recognise formats with LIKE, rebuild with SUBSTR, then CAST.',
    'Find duplicates on cleaned values; preview, use transactions, keep the raw data.'
  ],
  exercises: [
    {
      id: 'clean-text',
      title: 'Tidy emails and cities',
      instructions: `<p>For every row, show <code>id</code>, <code>email</code> (trimmed, lower case) and <code>city</code> (trimmed, lower case, and NULL when it is empty or 'N/A'). Sort by id.</p>`,
      starter: sql`SELECT id, email, city
FROM signups_raw
ORDER BY id;`,
      hint: "LOWER(TRIM(email)) AS email, CASE WHEN TRIM(city) IN ('', 'N/A') THEN NULL ELSE LOWER(TRIM(city)) END AS city",
      solution: sql`SELECT id,
       LOWER(TRIM(email)) AS email,
       CASE WHEN TRIM(city) IN ('', 'N/A') THEN NULL ELSE LOWER(TRIM(city)) END AS city
FROM signups_raw
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'clean-dates',
      title: 'One date format',
      instructions: `<p>Show <code>id</code> and <code>signup_date</code> converted to ISO <code>YYYY-MM-DD</code> text. Dates with slashes and the year last are <b>day/month/year</b>. Empty dates become NULL. Sort by id.</p>`,
      starter: sql`SELECT id, signup_date
FROM signups_raw
ORDER BY id;`,
      hint: "A CASE with three LIKE patterns: '____-__-__', '____/__/__' and '__/__/____'. Anything else gives NULL.",
      solution: sql`SELECT id,
       CASE
         WHEN signup_date LIKE '____-__-__' THEN signup_date
         WHEN signup_date LIKE '____/__/__' THEN REPLACE(signup_date, '/', '-')
         WHEN signup_date LIKE '__/__/____' THEN SUBSTR(signup_date, 7, 4) || '-' || SUBSTR(signup_date, 4, 2) || '-' || SUBSTR(signup_date, 1, 2)
       END AS signup_date
FROM signups_raw
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'clean-dupes',
      title: 'Who signed up twice?',
      instructions: `<p>Find the emails that appear more than once once they are trimmed and lower-cased. Show <code>email</code> (cleaned) and <code>copies</code>, by email.</p>`,
      starter: sql`SELECT email, COUNT(*) AS copies
FROM signups_raw
GROUP BY email
HAVING COUNT(*) > 1;`,
      hint: 'GROUP BY LOWER(TRIM(email)) instead of email.',
      solution: sql`SELECT LOWER(TRIM(email)) AS email, COUNT(*) AS copies
FROM signups_raw
WHERE email IS NOT NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1
ORDER BY email;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: "What does NULLIF(TRIM(city), '') give for '   '?", options: ["''", "'   '", 'NULL', 'An error'], answer: 2, explain: 'TRIM makes it empty, and NULLIF turns empty into NULL.' },
    { q: "Why compare LOWER(TRIM(email)) instead of email?", options: ['It is faster', "So 'ADA@example.com ' and 'ada@example.com' count as the same", 'Emails must be upper case', 'To remove the @'], answer: 1, explain: 'Duplicates hide behind case and spaces.' },
    { q: "Which LIKE pattern matches '05/01/2025'?", options: ["'____-__-__'", "'__/__/____'", "'____/__/__'", "'%-%'"], answer: 1, explain: 'Each _ is exactly one character.' },
    { q: 'The safest way to clean a big table is…', options: ['UPDATE it directly and hope', 'Preview with SELECT, then change it in a transaction, or build a clean copy', 'Delete the bad rows first', 'Export to a spreadsheet'], answer: 1, explain: 'Keep a way back.' }
  ],
  project: {
    id: 'clean-build',
    title: 'Project: Build the clean table',
    instructions: `<p>Build <code>signups_clean</code> with <b>CREATE TABLE AS</b>, keeping <code>signups_raw</code> untouched. One row per person, with these columns:</p>
      <ul>
        <li><code>id</code>: the <b>lowest</b> id among that email's copies</li>
        <li><code>full_name</code>: trimmed, NULL if empty</li>
        <li><code>email</code>: trimmed and lower case</li>
        <li><code>city</code>: trimmed, NULL if empty or 'N/A'</li>
        <li><code>signup_date</code>: ISO text as in the exercise</li>
        <li><code>amount</code>: a number, NULL if empty or 'N/A'</li>
      </ul>
      <p>Leave out rows with no email or an email without a dot after the @ (use <code>LIKE '%_@_%._%'</code>). Finally select everything from signups_clean, by id.</p>`,
    starter: sql`-- CREATE TABLE signups_clean AS
-- WITH ... SELECT ...

SELECT * FROM signups_raw ORDER BY id;`,
    hint: 'A CTE "fixed" with all the cleaned columns plus ROW_NUMBER() OVER (PARTITION BY the clean email ORDER BY id) AS copy; then keep copy = 1 and valid emails.',
    solution: sql`CREATE TABLE signups_clean AS
WITH fixed AS (
  SELECT id,
         NULLIF(TRIM(full_name), '') AS full_name,
         LOWER(TRIM(email)) AS email,
         CASE WHEN TRIM(city) IN ('', 'N/A') THEN NULL ELSE TRIM(city) END AS city,
         CASE
           WHEN signup_date LIKE '____-__-__' THEN signup_date
           WHEN signup_date LIKE '____/__/__' THEN REPLACE(signup_date, '/', '-')
           WHEN signup_date LIKE '__/__/____' THEN SUBSTR(signup_date, 7, 4) || '-' || SUBSTR(signup_date, 4, 2) || '-' || SUBSTR(signup_date, 1, 2)
         END AS signup_date,
         CAST(NULLIF(NULLIF(TRIM(amount), ''), 'N/A') AS NUMERIC) AS amount,
         ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY id) AS copy
  FROM signups_raw
  WHERE email IS NOT NULL
)
SELECT id, full_name, email, city, signup_date, amount
FROM fixed
WHERE copy = 1 AND email LIKE '%_@_%._%';

SELECT * FROM signups_clean ORDER BY id;`,
    tests: `await expectSolution({ ordered: true });
test('signups_clean is a table', async () => assert((await tables()).includes('signups_clean'), 'Create the table signups_clean.'));
test('The raw table is untouched', async () => assertEqual(await count('signups_raw'), 14));`,
    stretch: ['Add a rejected_signups table listing the rows you left out and why.']
  }
});
