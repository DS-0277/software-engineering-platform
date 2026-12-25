window.LESSONS.push({
  id: 'docker-compose',
  title: 'Docker Compose',
  summary: 'A whole application in one file: services, dependencies, health conditions and profiles.',
  sections: [
    {
      heading: 'One file instead of twelve commands',
      html: `
<p>In the last lesson you typed a dozen commands, in the right order. Nobody remembers that next month. <b>Compose</b> describes the result in a file, <code>compose.yaml</code>, and one command makes it real: <code>docker compose up -d</code>.</p>
<p>Compose creates a network by itself, and in it each service can be reached by its name: <code>db</code>.</p>
`,
      examples: [
        { caption: 'compose.yaml', noRun: true, lang: 'yaml', code: `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s

  api:
    image: ghcr.io/harbour/api:1.5.0
    environment:
      DATABASE_URL: postgres://postgres:\${DB_PASSWORD}@db/postgres
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy

volumes:
  data:` }
      ]
    },
    {
      heading: 'Started is not ready',
      html: `
<p><code>depends_on</code> alone only waits until the container of the database has <b>started</b>. But a database needs a few seconds before it answers. With <code>condition: service_healthy</code>, Compose waits for the health check. There is also <code>service_completed_successfully</code>, for example for a migration that has to be finished first.</p>
<p>Even so, a good program tries again when its database is missing for a moment. That can also happen in the middle of the day.</p>
`
    },
    {
      heading: 'The commands',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>What it does</th></tr><tr><td><code>docker compose up -d</code></td><td>Makes reality match the file. Only what has changed is replaced</td></tr><tr><td><code>docker compose ps</code>, <code>logs -f api</code></td><td>Look</td></tr><tr><td><code>docker compose exec db psql -U postgres</code></td><td>A command in a running service</td></tr><tr><td><code>docker compose down</code></td><td>Removes containers and networks. <b>Volumes stay</b></td></tr><tr><td><code>docker compose down -v</code></td><td>Also deletes the volumes. Careful!</td></tr><tr><td><code>docker compose config</code></td><td>Shows the file as Compose understands it, with all values filled in</td></tr></table></div>
`
    },
    {
      heading: 'Settings and profiles',
      html: `
<p>Values such as <code>\${DB_PASSWORD}</code> come from your environment, or from a file <code>.env</code> beside it, which does not belong in Git. With <code>\${DB_PASSWORD:?missing}</code>, Compose stops with a message if the value is not there.</p>
<p>Services with <code>profiles: [tools]</code> start only when you ask for them: <code>docker compose --profile tools up</code>.</p>
`,
      tip: '<code>compose.yaml</code> is the modern name. The line <code>version:</code> at the top is obsolete, you can delete it everywhere.'
    }
  ],
  exercises: [
    {
      id: 'docker-compose-1',
      title: 'Only what is needed',
      instructions: `<p>The café's <code>compose.yaml</code> works. Extend it without breaking anything:</p>
<ol><li>A service <code>worker</code> with the image <code>ghcr.io/harbour/worker:1.5.0</code> and the same <code>DATABASE_URL</code>. It starts again by itself, unless stopped.</li><li>A service <code>load</code> with the image <code>grafana/k6:1.5.0</code>, which starts only with the profile <code>tools</code>.</li><li>If <code>DB_PASSWORD</code> is missing, Compose must stop with the message <code>set DB_PASSWORD</code>.</li><li>Bring everything up. <code>load</code> must <b>not</b> run.</li></ol>`,
      kind: 'ops',
      files: {
      'compose.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - data:/var/lib/postgresql

volumes:
  data:
`
    },
      open: ["compose.yaml"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: { '.env': 'DB_PASSWORD=sesame\n' }}; },
      goals: [
      { t: 'The worker runs and starts again by itself', f: function (w, h) { return (h.up('cafe-worker-1') && h.ctr('cafe-worker-1').restart === 'unless-stopped' && /@db\//.test(h.ctr('cafe-worker-1').env.DATABASE_URL)); } },
      { t: 'The load test exists only in its profile', f: function (w, h) { return ((h.yml('compose.yaml')[0].services.load.profiles || []).indexOf('tools') >= 0 && !h.up('cafe-load-1') && h.up('cafe-db-1')); } },
      { t: 'A missing password stops everything', f: function (w, h) { return (/DB_PASSWORD:?\?\s*set DB_PASSWORD/.test(h.file('compose.yaml'))); } }
    ],
      hint: '<code>${DB_PASSWORD:?set DB_PASSWORD}</code> in both places. <code>profiles: [tools]</code> belongs to the service.',
      solution: { files: {
      'compose.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD:?set DB_PASSWORD}
    volumes:
      - data:/var/lib/postgresql

  worker:
    image: ghcr.io/harbour/worker:1.5.0
    restart: unless-stopped
    environment:
      DATABASE_URL: postgres://postgres:\${DB_PASSWORD:?set DB_PASSWORD}@db/postgres
    depends_on:
      - db

  load:
    image: grafana/k6:1.5.0
    profiles: [tools]

volumes:
  data:
`
    }, run: `docker compose up -d
docker compose ps
docker compose --profile tools config --services` }
    }
  ],
  quiz: [
    { q: 'What does <code>docker compose up -d</code> do when everything is already running and only one line of the API has changed?', options: ['It stops everything and starts it again', 'It replaces only the API', 'Nothing', 'It reports an error'], answer: 1, explain: 'Compose compares the file with reality, service by service.' },
    { q: 'What does <code>depends_on</code> without a condition guarantee?', options: ['That the other service answers', 'Only that its container has been started before', 'That the data is there', 'That both stop together'], answer: 1, explain: 'Use <code>service_healthy</code> together with a health check.' },
    { q: 'Which command also deletes the orders in the database?', options: ['<code>docker compose stop</code>', '<code>docker compose down</code>', '<code>docker compose down -v</code>', '<code>docker compose restart</code>'], answer: 2, explain: 'The <code>-v</code> stands for volumes.' }
  ],
  project:
  {
    id: 'docker-compose-p',
    title: 'From commands to a file',
    instructions: `<p>A colleague started the café by hand. Their notes are in <code>start.sh</code>. Turn them into a <code>compose.yaml</code> with the services <code>db</code>, <code>migrate</code> and <code>api</code>:</p>
<ol><li><code>db</code> as in the notes, with a health check (<code>pg_isready -U postgres</code>, every 2 seconds) and the volume <code>data</code>.</li><li><code>migrate</code> runs once: <code>psql postgres://postgres:sesame@db/postgres -c "CREATE TABLE IF NOT EXISTS orders (id serial, item text)"</code>, from the image <code>postgres:18</code>, as soon as <code>db</code> is healthy.</li><li><code>api</code> starts only when <code>migrate</code> has <b>completed successfully</b>.</li></ol>`,
    kind: 'ops',
    files: {
    'start.sh': `docker network create cafe
docker run -d --name db --network cafe -e POSTGRES_PASSWORD=sesame -v data:/var/lib/postgresql postgres:18
# wait ... is it there yet? try again if not
docker run --rm --network cafe postgres:18 psql postgres://postgres:sesame@db/postgres -c "CREATE TABLE IF NOT EXISTS orders (id serial, item text)"
docker run -d --name api --network cafe -p 3000:3000 -e DATABASE_URL=postgres://postgres:sesame@db/postgres ghcr.io/harbour/api:1.5.0
`,
    'compose.yaml': `services:
`
  },
    open: ["start.sh","compose.yaml"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe'}; },
    goals: [
    { t: 'The table was created by <code>migrate</code>, which has finished', f: function (w, h) { return (!!h.ctr('cafe-db-1').proc.tables.orders && h.ctr('cafe-migrate-1').state === 'exited' && h.ctr('cafe-migrate-1').exit === 0); } },
    { t: 'The API waits for the finished migration', f: function (w, h) { return (h.yml('compose.yaml')[0].services.api.depends_on.migrate.condition === 'service_completed_successfully'); } },
    { t: 'An order can be placed', f: function (w, h) { return (h.http('http://localhost:3000/orders').status === 200); } },
    { t: 'The data lies in a volume', f: function (w, h) { return (h.ctr('cafe-db-1').mounts.some(function (m) { return m.type === 'volume' && m.target === '/var/lib/postgresql'; })); } }
  ],
    hint: 'The command as a list avoids trouble with quotes: <code>command: ["psql", "postgres://…", "-c", "CREATE TABLE …"]</code>.',
    solution: { files: {
    'compose.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
    volumes:
      - data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s

  migrate:
    image: postgres:18
    command: ["psql", "postgres://postgres:sesame@db/postgres", "-c", "CREATE TABLE IF NOT EXISTS orders (id serial, item text)"]
    depends_on:
      db:
        condition: service_healthy

  api:
    image: ghcr.io/harbour/api:1.5.0
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
    depends_on:
      migrate:
        condition: service_completed_successfully

volumes:
  data:
`
  }, run: `docker compose up -d
docker compose ps -a
curl -X POST localhost:3000/orders -d '{"item":"Cinnamon bun"}'
curl localhost:3000/orders` }
  }
});
