/* Consoles inside the lessons of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('dockerfile-bench', {
    text: `<p>The café's API is in this folder, but there is no recipe yet.</p>
<ol><li>Complete the <code>Dockerfile</code> for the API, as in the example above.</li><li>Build it as <code>cafe-api:1</code>.</li><li>Start a container <code>api</code>: <code>docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:1</code>. The database does not exist yet, but the page <code>/healthz</code> works without it.</li><li>Ask it: <code>curl localhost:3000/healthz</code>.</li></ol>`,
    files: {
      'Dockerfile': `FROM node:24-slim
`
    },
    open: ["Dockerfile"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
    goals: [
      { t: 'The image <code>cafe-api:1</code> exists', f: function (w, h) { return (!!h.img('cafe-api:1')); } },
      { t: 'The API answers', f: function (w, h) { return (h.http('http://localhost:3000/healthz').status === 200); } },
      { t: 'It does not run as root', f: function (w, h) { return (h.ctr('api').user === 'node'); } }
    ],
    solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "server.js"]
`
    }, run: `docker build -t cafe-api:1 .
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:1
curl localhost:3000/healthz
docker images` }
  });

  OPSUI.lab('ten-seconds-lab', {
    text: `<ol><li>Stop the container <code>api</code> and look at the clock: <code>time docker stop api</code>. Then <code>docker ps -a</code>: which exit code?</li><li>Repair the <code>CMD</code> in the <code>Dockerfile</code>, build again, and start the container again under the same name.</li><li>Stop it once more. It should take about a second and end with the code 0.</li></ol>`,
    files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD node server.js
`
    },
    open: ["Dockerfile"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
    run: `docker build -t cafe-api:1 .
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:1
sleep 3`,
    goals: [
      { t: 'You have seen the slow stop', f: function (w, h) { return (h.ran(/docker stop api/)); } },
      { t: 'The container <code>api</code> stopped in less than three seconds', f: function (w, h) { return (h.ctr('api').stopSecs < 3 && h.ctr('api').state === 'exited'); } },
      { t: 'It ended cleanly, with code 0', f: function (w, h) { return (h.ctr('api').exit === 0); } }
    ],
    solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
    }, run: `docker ps
time docker stop api
docker ps -a
docker rm api
docker build -t cafe-api:1 .
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:1
sleep 3
time docker stop api
docker ps -a
docker logs api` }
  });

  OPSUI.lab('moved-tag-term', {
    text: `<p>You are logged in to <code>ghcr.io</code>. A container <code>prod</code> was started from <code>ghcr.io/harbour/shop:latest</code>, and it runs.</p>
<ol><li>Look at the digest of <code>latest</code>: <code>docker images --digests</code>. Write it down, or copy it.</li><li>Change the version in <code>server.js</code> from <code>dev</code> to <code>2.0.0</code>, build again as <code>ghcr.io/harbour/shop:latest</code>, and push it.</li><li>Pull and compare: the same name, another digest.</li><li>Start a container <code>safe</code> from the <b>old</b> image, using its digest: <code>ghcr.io/harbour/shop@sha256:…</code></li></ol>`,
    files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
    },
    open: ["server.js"],
    boards: ["docker"],
    world: function () { return {cwd: 'shop', files: CAFE.api({ '.dockerignore': 'node_modules\n' }), env: { DATABASE_URL: 'postgres://db/cafe' }}; },
    run: `echo ghp_harbour | docker login ghcr.io -u maya --password-stdin
docker build -t ghcr.io/harbour/shop:latest --push .
docker run -d --name prod -p 3000:3000 -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/shop:latest`,
    goals: [
      { t: 'The registry has another image as latest', f: function (w, h) { return (!!h.ctr('prod') && h.pushed('ghcr.io/harbour/shop:latest').digest !== h.ctr('prod').image.digest); } },
      { t: 'The container <code>safe</code> runs the old image, chosen by digest', f: function (w, h) { return (h.ctr('safe').image.digest === h.ctr('prod').image.digest && /@sha256:/.test(h.ctr('safe').ref)); } }
    ],
    solution: { files: {
      'server.js': `const express = require('express');
const { connect } = require('./db');

const port = process.env.PORT || 3000;
const version = process.env.APP_VERSION || '2.0.0';
const db = connect(required('DATABASE_URL'));
const app = express();

app.get('/healthz', (req, res) => res.send('ok'));
app.get('/version', (req, res) => res.json({ version }));
app.get('/menu', async (req, res) => res.json(await db.menu()));

const server = app.listen(port, () => console.log('api listening on port ' + port));
process.on('SIGTERM', () => server.close(() => process.exit(0)));

function required(name) {
  if (!process.env[name]) { console.error('missing setting: ' + name); process.exit(1); }
  return process.env[name];
}
`
    }, run: `docker images --digests
OLD=$(docker inspect prod --format '{{.Image}}')
docker build -t ghcr.io/harbour/shop:latest --push .
docker images --digests
DIGEST=$(docker images --digests | grep '<none>' | grep -o 'sha256:[0-9a-f]*')
docker run -d --name safe -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/shop@$DIGEST
docker ps` }
  });
})();
