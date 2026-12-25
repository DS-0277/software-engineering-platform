/* Consoles inside the lessons of chapter 10 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('command-bench', {
    text: `<ol><li>Start <code>ghcr.io/harbour/api:1.5.0</code> in the background as <code>api</code>, on port 3000, with the setting <code>DATABASE_URL=postgres://db/cafe</code>.</li><li>Ask <code>http://localhost:3000/version</code>.</li><li>Run a command inside the container, for example <code>docker exec api ls /app</code>.</li><li>Read its log.</li><li>Stop it politely and remove it.</li></ol>`,
    boards: ["docker"],
    world: function () { return {cwd: 'cafe'}; },
    goals: [
      { t: 'The API answered', f: function (w, h) { return (h.ran(/curl .*3000/) && h.ran(/docker run .*-d.*api:1\.5\.0|docker run .*--detach.*api:1\.5\.0/)); } },
      { t: 'You were inside, and you read the log', f: function (w, h) { return (h.ran(/docker (container )?exec .*api/) && h.ran(/docker (container )?logs/)); } },
      { t: 'It was stopped politely and removed', f: function (w, h) { return (h.ran(/docker (container )?stop api/) && !w.docker.containers.length); } }
    ],
    solution: { run: `docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/api:1.5.0
sleep 1
curl localhost:3000/version
docker exec api ls /app
docker logs api
docker stop api
docker ps -a
docker rm api` }
  });

  OPSUI.lab('one-machine-lab', {
    text: `<p>The file knows the database and the API, but the API starts too early and fails. Repair it, and add the website:</p>
<ol><li>The database gets a health check with <code>pg_isready -U postgres</code>, every 2 seconds.</li><li>The API waits until the database is <b>healthy</b>.</li><li>A service <code>web</code> from <code>ghcr.io/harbour/web:2.0.0</code>, on port 8080.</li><li><code>docker compose up -d</code>, then <code>docker compose ps</code>.</li></ol>`,
    files: {
      'compose.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - data:/var/lib/postgresql

  api:
    image: ghcr.io/harbour/api:1.5.0
    environment:
      DATABASE_URL: postgres://postgres:\${DB_PASSWORD}@db/postgres
    ports:
      - "3000:3000"
    depends_on:
      - db

volumes:
  data:
`
    },
    open: ["compose.yaml"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: { '.env': 'DB_PASSWORD=sesame\n' }}; },
    goals: [
      { t: 'The database is healthy', f: function (w, h) { return (h.ctr('cafe-db-1').hc.status === 'healthy'); } },
      { t: 'The API waits for it', f: function (w, h) { return (h.yml('compose.yaml')[0].services.api.depends_on.db.condition === 'service_healthy'); } },
      { t: 'The menu and the website answer', f: function (w, h) { return (h.http('http://localhost:3000/menu').status === 200 && h.http('http://localhost:8080/').status === 200); } }
    ],
    solution: { files: {
      'compose.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s

  api:
    image: ghcr.io/harbour/api:1.5.0
    environment:
      DATABASE_URL: postgres://postgres:\${DB_PASSWORD}@db/postgres
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy

  web:
    image: ghcr.io/harbour/web:2.0.0
    ports:
      - "8080:8080"

volumes:
  data:
`
    }, run: `docker compose config
docker compose up -d
docker compose ps
sleep 2
curl localhost:3000/menu` }
  });

  OPSUI.lab('inner-loop-lab', {
    text: `<ol><li>Add the <code>develop</code> section from the lesson to the service <code>api</code>, and <code>command: node --watch server.js</code>.</li><li>Start <code>docker compose watch</code>.</li><li>Change the version in <code>server.js</code> from <code>'dev'</code> to <code>'dev-2'</code> and save.</li><li>Ask <code>curl localhost:3000/version</code>: the new version answers, and the image was not built again.</li></ol>`,
    files: {
      'compose.yaml': `services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
`
    },
    open: ["compose.yaml","server.js"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n', Dockerfile: 'FROM node:24-slim\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nUSER node\nCMD ["node", "server.js"]\n' })}; },
    goals: [
      { t: 'Compose is watching the files', f: function (w, h) { return (!!w.watching); } },
      { t: 'The new version answers', f: function (w, h) { return (/dev-2/.test(h.http('http://localhost:3000/version').body || '')); } },
      { t: 'It got there without building the image again', f: function (w, h) { return (!!w.watching && w.docker.builds.length === 1 && w.watching.log.some(function (l) { return l.action === 'sync' && /server\.js/.test(l.file); })); } }
    ],
    solution: { files: {
      'compose.yaml': `services:
  api:
    build: .
    command: node --watch server.js
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
    develop:
      watch:
        - action: sync
          path: .
          target: /app
          ignore: [node_modules/]
        - action: rebuild
          path: package.json
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
`
    }, run: `docker compose watch
curl localhost:3000/version
sed -i "s/'dev'/'dev-2'/" server.js
sleep 2
curl localhost:3000/version` }
  });
})();
