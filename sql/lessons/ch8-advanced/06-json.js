window.LESSONS.push({
  id: 'json',
  title: 'Working with JSON',
  summary: 'Read values out of JSON columns, filter on them, and turn JSON arrays into rows, in SQLite and PostgreSQL.',
  db: 'profiles',
  sections: [
    {
      heading: 'JSON inside a column',
      html: `
        <p>Some data arrives as JSON: app settings, event payloads, API responses. Both databases can store it and reach inside it. This lesson's practice database has a <code>profiles</code> table whose <code>settings</code> column holds JSON, like:</p>
        <pre>{"device": "phone", "app": {"version": "2.1", "dark_mode": true}, "tags": ["fiction", "sale"]}</pre>
        <p>SQLite stores JSON as TEXT and has JSON functions. PostgreSQL has a real <b>JSONB</b> type. Run this to see the table:</p>`,
      examples: [
        { code: sql`SELECT * FROM profiles;` }
      ]
    },
    {
      heading: 'Getting a value out: -> and ->>',
      html: `
        <p>Both engines use the same two arrows:</p>
        <ul>
          <li><code>settings -&gt; 'app'</code> gives <b>JSON</b> (good for going deeper)</li>
          <li><code>settings -&gt;&gt; 'device'</code> gives a plain <b>value</b> (text, number…), ready to compare or display</li>
        </ul>
        <p>Chain them to go deeper: <code>settings -&gt; 'app' -&gt;&gt; 'version'</code>. A missing key gives NULL. SQLite also has <code>json_extract(settings, '$.app.version')</code>.</p>`,
      examples: [
        { code: sql`SELECT name,
       settings ->> 'device' AS device,
       settings -> 'app' ->> 'version' AS app_version,
       settings -> 'app' AS app_json
FROM profiles;` }
      ]
    },
    {
      heading: 'Filtering and grouping on JSON',
      html: `
        <p>Once a value is out, it is an ordinary value: use it in WHERE, GROUP BY and ORDER BY. Booleans differ: SQLite gives 1/0, PostgreSQL gives the text 'true'/'false' from <code>->></code>.</p>`,
      examples: [
        { code: sql`SELECT settings ->> 'device' AS device, COUNT(*) AS people
FROM profiles
GROUP BY settings ->> 'device'
ORDER BY people DESC, device;` },
        { code: { sqlite: sql`SELECT name FROM profiles
WHERE settings -> 'app' ->> 'dark_mode' = 1;`, postgres: sql`SELECT name FROM profiles
WHERE (settings -> 'app' ->> 'dark_mode')::boolean;` } }
      ]
    },
    {
      heading: 'Turning an array into rows',
      html: `
        <p>A JSON array (like <code>tags</code>) can become one row per element. SQLite uses the table-valued function <code>json_each</code>; PostgreSQL uses <code>jsonb_array_elements_text</code>. Then you can count, group and join as usual.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT p.name, t.value AS tag
FROM profiles p, json_each(p.settings, '$.tags') AS t
ORDER BY p.name, tag;`, postgres: sql`SELECT p.name, t.tag
FROM profiles p, jsonb_array_elements_text(p.settings -> 'tags') AS t(tag)
ORDER BY p.name, tag;` } },
        { code: { sqlite: sql`SELECT name, json_array_length(settings, '$.tags') AS tag_count
FROM profiles ORDER BY name;`, postgres: sql`SELECT name, jsonb_array_length(settings -> 'tags') AS tag_count
FROM profiles ORDER BY name;` } }
      ]
    },
    {
      heading: 'Building JSON',
      html: `
        <p>You can also make JSON from ordinary rows: <code>json_object</code> in SQLite, <code>jsonb_build_object</code> in PostgreSQL. Handy when an app wants JSON back.</p>
        <p>A word of advice: JSON is great for loose, changing data. If you filter on a field all the time, it usually deserves its own column.</p>`,
      examples: [
        { db: 'bookshop', code: { sqlite: sql`SELECT json_object('title', title, 'price', price) AS book_json
FROM books WHERE id <= 3;`, postgres: sql`SELECT jsonb_build_object('title', title, 'price', price) AS book_json
FROM books WHERE id <= 3;` } }
      ]
    }
  ],
  mistakes: [
    'Using -> when you meant ->>, then comparing JSON to text.',
    'Forgetting the quotes around the key: settings ->> device instead of settings ->> \'device\'.',
    'Treating JSON booleans the same on both engines (1 in SQLite, \'true\' in PostgreSQL).',
    'Keeping everything in JSON, even fields you filter on in every query.'
  ],
  recap: [
    '-> gives JSON; ->> gives a plain value. Chain them to go deeper.',
    'A missing key gives NULL.',
    'json_each (SQLite) / jsonb_array_elements_text (PostgreSQL) turn arrays into rows.',
    'json_object / jsonb_build_object build JSON from rows.'
  ],
  exercises: [
    {
      id: 'json-versions',
      title: 'App versions',
      instructions: `<p>Show each person's <code>name</code> and <code>version</code> (the app version inside settings). Sort by name.</p>`,
      starter: sql`SELECT name, settings FROM profiles ORDER BY name;`,
      hint: "settings -> 'app' ->> 'version' AS version",
      solution: sql`SELECT name, settings -> 'app' ->> 'version' AS version
FROM profiles
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'json-phones',
      title: 'Phone users',
      instructions: `<p>List the <code>name</code>s of people whose device is <b>phone</b>, sorted by name.</p>`,
      starter: sql`SELECT name FROM profiles;`,
      hint: "WHERE settings ->> 'device' = 'phone'",
      solution: sql`SELECT name FROM profiles
WHERE settings ->> 'device' = 'phone'
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'json-tag-count',
      title: 'Popular tags',
      instructions: `<p>Count how many people have each tag. Show <code>tag</code> and <code>people</code>, most people first, then tag.</p>`,
      starter: { sqlite: sql`SELECT p.name, t.value
FROM profiles p, json_each(p.settings, '$.tags') AS t;`, postgres: sql`SELECT p.name, t.tag
FROM profiles p, jsonb_array_elements_text(p.settings -> 'tags') AS t(tag);` },
      hint: 'GROUP BY the tag and COUNT(*).',
      solution: { sqlite: sql`SELECT t.value AS tag, COUNT(*) AS people
FROM profiles p, json_each(p.settings, '$.tags') AS t
GROUP BY t.value
ORDER BY people DESC, tag;`, postgres: sql`SELECT t.tag, COUNT(*) AS people
FROM profiles p, jsonb_array_elements_text(p.settings -> 'tags') AS t(tag)
GROUP BY t.tag
ORDER BY people DESC, t.tag;` },
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: "What does settings ->> 'device' return?", options: ['A JSON value', 'A plain value such as text', 'An array', 'The key name'], answer: 1, explain: '->> unwraps the value; -> keeps it as JSON.' },
    { q: "What do you get for a key that isn't there?", options: ['An error', 'An empty string', 'NULL', '0'], answer: 2, explain: 'Missing keys give NULL, like a LEFT JOIN with no match.' },
    { q: 'How do you turn a JSON array into rows in SQLite?', options: ['json_split', 'json_each', 'UNNEST', 'GROUP BY'], answer: 1, explain: 'PostgreSQL uses jsonb_array_elements / jsonb_array_elements_text.' },
    { q: 'When should a JSON field become its own column?', options: ['Never', 'When you filter or join on it all the time', 'When it is text', 'When it is in an array'], answer: 1, explain: 'Real columns are easier to check, index and query.' }
  ],
  project: {
    id: 'json-device-report',
    title: 'Project: Device report',
    instructions: `<p>Build a report per device with:</p>
      <ul>
        <li><code>device</code></li>
        <li><code>people</code>: how many profiles</li>
        <li><code>total_tags</code>: the number of tags across those profiles (an empty list counts 0)</li>
        <li><code>newest_version</code>: the highest app version (text compare is fine here; NULL when nobody has one)</li>
      </ul>
      <p>Sort by people (most first), then device.</p>`,
    starter: sql`SELECT settings ->> 'device' AS device
FROM profiles;`,
    hint: { sqlite: "SUM(json_array_length(settings, '$.tags')) and MAX(settings -> 'app' ->> 'version')", postgres: "SUM(jsonb_array_length(settings -> 'tags')) and MAX(settings -> 'app' ->> 'version')" },
    solution: {
      sqlite: sql`SELECT settings ->> 'device' AS device,
       COUNT(*) AS people,
       SUM(json_array_length(settings, '$.tags')) AS total_tags,
       MAX(settings -> 'app' ->> 'version') AS newest_version
FROM profiles
GROUP BY settings ->> 'device'
ORDER BY people DESC, device;`,
      postgres: sql`SELECT settings ->> 'device' AS device,
       COUNT(*) AS people,
       SUM(jsonb_array_length(settings -> 'tags')) AS total_tags,
       MAX(settings -> 'app' ->> 'version') AS newest_version
FROM profiles
GROUP BY settings ->> 'device'
ORDER BY people DESC, device;`
    },
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add a column showing what share of each device\'s people use dark mode.']
  }
});
