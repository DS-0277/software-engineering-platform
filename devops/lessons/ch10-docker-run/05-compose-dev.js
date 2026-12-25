window.LESSONS.push({
  id: 'compose-dev',
  title: 'Compose for development',
  summary: 'See changes at once, keep differences in a second file, and test against a real database.',
  sections: [
    {
      heading: 'The inner loop',
      html: `
<p>As a developer, you change something and look, perhaps two hundred times a day. This <b>inner loop</b> must take seconds. Building an image and starting a container again for each comma would be far too slow.</p>
<p><b>Compose Watch</b> observes your files and does the right thing by itself:</p>
<div class="tbl"><table><tr><th>Action</th><th>Effect</th></tr><tr><td><code>sync</code></td><td>Copies the changed file into the running container</td></tr><tr><td><code>sync+restart</code></td><td>Also restarts the container, for example for configuration files</td></tr><tr><td><code>rebuild</code></td><td>Builds the image again and replaces the container</td></tr></table></div>
<p>You start it with <code>docker compose watch</code>.</p>
`,
      examples: [
        { caption: 'A change in the code, a change in the package list', noRun: true, lang: 'yaml', code: `services:
  api:
    build: .
    command: node --watch server.js
    develop:
      watch:
        - action: sync
          path: .
          target: /app
          ignore: [node_modules/]
        - action: rebuild
          path: package.json` }
      ]
    },
    {
      heading: 'Differences in a second file',
      html: `
<p>What is the same everywhere stays in <code>compose.yaml</code>. What is different only on your computer goes into <b><code>compose.override.yaml</code></b>. Compose reads both by itself and lays the second over the first: open ports, more logging, source code as a mount.</p>
<p>On a server you name the files yourself: <code>docker compose -f compose.yaml -f compose.prod.yaml up -d</code>. Then the override file is not used.</p>
`
    },
    {
      heading: 'A real database for every test',
      html: `
<p>Tests against an imitation of the database miss real mistakes. With containers, a real one costs two seconds:</p>
<p>The library <b>Testcontainers</b> does the same directly from the test code, for many languages. And <b>Dev Containers</b> go one step further: the editor itself works in a container, with all tools in the right version. New colleagues start within minutes.</p>
`,
      examples: [
        { caption: 'A fresh database, the tests, and everything gone again', noRun: true, lang: 'bash', code: `docker compose -f compose.test.yaml up -d --wait
npm test
docker compose -f compose.test.yaml down -v` }
      ],
      tip: 'In tests, put the data of the database in memory: <code>tmpfs: /var/lib/postgresql</code>. Nothing has to reach the disk, and everything is faster.'
    }
  ],
  exercises: [
    {
      id: 'compose-dev-1',
      title: 'Two faces of one file',
      instructions: `<p>Production and development are mixed up in one file: the database is open to the whole network, and the API logs far too much. Separate them:</p>
<ol><li>In <code>compose.yaml</code>, the database has <b>no</b> published port, and the API no <code>LOG_LEVEL</code>.</li><li>In <code>compose.override.yaml</code>, <code>db</code> gets the port <code>127.0.0.1:5432:5432</code>, and <code>api</code> the setting <code>LOG_LEVEL: debug</code>.</li><li>Start it as on a server: only with <code>compose.yaml</code> (<code>-f</code>), and see that the port is closed.</li></ol>`,
      kind: 'ops',
      files: {
      'compose.yaml': `services:
  api:
    image: ghcr.io/harbour/api:1.5.0
    ports:
      - "3000:3000"
    environment:
      LOG_LEVEL: debug
      DATABASE_URL: postgres://postgres:sesame@db/postgres
  db:
    image: postgres:18
    ports:
      - "5432:5432"
    environment:
      POSTGRES_PASSWORD: sesame
`,
      'compose.override.yaml': `services:
`
    },
      open: ["compose.yaml","compose.override.yaml"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      goals: [
      { t: 'The main file contains nothing for development', f: function (w, h) { return (!h.yml('compose.yaml')[0].services.db.ports && !/LOG_LEVEL/.test(h.file('compose.yaml'))); } },
      { t: 'Together, both files give the full development version', f: function (w, h) { return ((function () { var r = h.sh('docker compose config').out; return /LOG_LEVEL: debug/.test(r) && /127\.0\.0\.1/.test(r); })()); } },
      { t: 'The server version runs, and the port of the database is closed', f: function (w, h) { return (h.up('cafe-db-1') && !h.ctr('cafe-db-1').ports.length && h.up('cafe-api-1') && !h.ctr('cafe-api-1').env.LOG_LEVEL); } }
    ],
      hint: '<code>docker compose -f compose.yaml up -d</code> uses only this one file.',
      solution: { files: {
      'compose.yaml': `services:
  api:
    image: ghcr.io/harbour/api:1.5.0
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
`,
      'compose.override.yaml': `services:
  api:
    environment:
      LOG_LEVEL: debug
  db:
    ports:
      - "127.0.0.1:5432:5432"
`
    }, run: `docker compose config
docker compose -f compose.yaml up -d
docker compose ps` }
    }
  ],
  quiz: [
    { q: 'Which action suits a change of the package list?', options: ['<code>sync</code>', '<code>sync+restart</code>', '<code>rebuild</code>', 'None'], answer: 2, explain: 'New packages have to be installed, and that happens while building.' },
    { q: 'What does Compose do with a file <code>compose.override.yaml</code>?', options: ['Nothing, unless you name it', 'It reads it by itself and lays it over <code>compose.yaml</code>', 'It uses it instead of <code>compose.yaml</code>', 'It deletes it after the start'], answer: 1, explain: 'As soon as you use <code>-f</code>, only the named files count.' },
    { q: 'Why test against a real database in a container?', options: ['It is slower, but prettier', 'It finds mistakes that an imitation does not show, and it is fresh for every run', 'Because imitations are forbidden', 'To save memory'], answer: 1, explain: 'Two seconds for a clean start are a good price.' }
  ],
  project:
  {
    id: 'compose-dev-p',
    title: 'Tests on demand',
    instructions: `<p>Write <code>compose.test.yaml</code> for the café's tests:</p>
<ol><li>A service <code>db</code> from <code>postgres:18</code> with the password <code>test</code>, the data in memory (<code>tmpfs</code>), and a health check every second.</li><li>A service <code>test</code> that is <b>built</b> from this folder and runs <code>node --version</code> in place of the tests, only when <code>db</code> is healthy. (The tests themselves would be <code>npm test</code>.)</li><li>Run it with <code>docker compose -f compose.test.yaml run --rm test</code>, and then clean up everything, including volumes.</li></ol>`,
    kind: 'ops',
    files: {
    'compose.test.yaml': `services:
`
  },
    open: ["compose.test.yaml"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n', Dockerfile: 'FROM node:24-slim\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nUSER node\nCMD ["node", "server.js"]\n' })}; },
    goals: [
    { t: 'The database keeps its data in memory', f: function (w, h) { return (/\/var\/lib\/postgresql/.test(JSON.stringify(h.yml('compose.test.yaml')[0].services.db.tmpfs || ''))); } },
    { t: 'The tests wait for a healthy database', f: function (w, h) { return (h.yml('compose.test.yaml')[0].services.test.depends_on.db.condition === 'service_healthy' && !!h.yml('compose.test.yaml')[0].services.test.build); } },
    { t: 'They ran', f: function (w, h) { return (h.ran(/docker compose .*run .*test/)); } },
    { t: 'Nothing is left', f: function (w, h) { return (h.ran(/docker compose .*down.*(-v|--volumes)/) && !w.docker.containers.length); } }
  ],
    hint: '<code>tmpfs: /var/lib/postgresql</code> stands beside <code>image</code>. The last command is <code>docker compose -f compose.test.yaml down -v</code>.',
    solution: { files: {
    'compose.test.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: test
    tmpfs: /var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 1s
  test:
    build: .
    command: node --version
    environment:
      DATABASE_URL: postgres://postgres:test@db/postgres
    depends_on:
      db:
        condition: service_healthy
`
  }, run: `docker compose -f compose.test.yaml run --rm test
docker compose -f compose.test.yaml down -v
docker ps -a` }
  }
});
