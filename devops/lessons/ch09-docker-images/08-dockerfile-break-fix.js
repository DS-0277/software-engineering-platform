window.LESSONS.push({
  id: 'dockerfile-break-fix',
  title: 'Break-fix set',
  summary: 'Five bad Dockerfiles: slow, huge, leaky, broken and running as root.',
  sections: [
    {
      heading: 'How to read a Dockerfile',
      html: `
<p>Somebody shows you a Dockerfile and says: "It works." Read it with five questions, always in the same order:</p>
<ol><li><b>Does it start?</b> Does the build run through, and does the program find its files?</li><li><b>Does it leak?</b> Look for <code>ARG</code>, <code>ENV</code> and <code>COPY</code> with secrets, and for a missing <code>.dockerignore</code>.</li><li><b>Who is it?</b> Without <code>USER</code>, the program is root.</li><li><b>How long does it take?</b> What is above the installation of the packages?</li><li><b>What is on board?</b> Which base, how many stages, what is left lying around?</li></ol>
<p><code>docker build --check .</code> finds a part of it by itself: it reads the file and gives warnings without building.</p>
`
    },
    {
      heading: 'The exercises',
      html: `
<p>Each of the five images has one main fault. The build or the console shows you symptoms. The hint names the direction, and the solution is complete. Try the hint first after ten minutes.</p>
`,
      tip: 'The program <code>hadolint</code> checks Dockerfiles in the pipeline. What a machine finds, no person has to say.'
    }
  ],
  exercises: [
    {
      id: 'dockerfile-break-fix-1',
      title: '1. The slow one',
      instructions: `<p>"Every build takes forever, even if I only change a text." Repair the Dockerfile. After a change in <code>server.js</code>, the packages must come from the cache. Build it as <code>cafe:slow</code> before and after a change.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
ARG BUILD_TIME
LABEL built=$BUILD_TIME
COPY . /app
RUN npm ci --omit=dev
USER node
CMD ["node", "server.js"]
`
    },
      open: ["Dockerfile","server.js"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n' })}; },
      goals: [
      { t: 'After a change in the code, the packages come from the cache', f: function (w, h) { return (w.docker.lastBuild.steps.some(function (s) { return /npm ci/.test(s.text) && s.cached; }) && w.docker.lastBuild.steps.some(function (s) { return s.name === 'COPY' && !s.cached; })); } },
      { t: 'The image is complete', f: function (w, h) { return (!!h.img('cafe:slow').files['/app/server.js'] && !!h.img('cafe:slow').files['/app/node_modules/.keep']); } }
    ],
      hint: 'The build time changes with every build and stands far above. What changes most often belongs at the very end.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
ARG BUILD_TIME
LABEL built=$BUILD_TIME
`
    }, run: `docker build -t cafe:slow --build-arg BUILD_TIME=0901 .
echo "// a new text" >> server.js
docker build -t cafe:slow --build-arg BUILD_TIME=0907 .` }
    },
    {
      id: 'dockerfile-break-fix-2',
      title: '2. The huge one',
      instructions: `<p>"Our image has 1.6 GB, and a new server needs four minutes to load it." Make <code>cafe:huge</code> smaller than <b>260 MB</b>. The API needs neither the compilers nor the packages for development.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24
WORKDIR /app
RUN apt-get update
RUN apt-get install -y build-essential python3 vim git
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
USER node
CMD ["node", "server.js"]
`
    },
      open: ["Dockerfile"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n' })}; },
      goals: [
      { t: '<code>cafe:huge</code> is smaller than 260 MB', f: function (w, h) { return (h.img('cafe:huge').size < 260); } },
      { t: 'No packages for development', f: function (w, h) { return (!!h.img('cafe:huge') && !h.img('cafe:huge').dev); } },
      { t: 'It starts', f: function (w, h) { return ((function () { var r = h.sh('docker run --rm cafe:huge node --version'); return r.code === 0 && /v24/.test(r.out); })()); } }
    ],
      hint: 'Three steps: the slim base, no <code>apt-get</code> at all, and <code>--omit=dev</code>. If the cache of npm is still too much, a cache mount keeps it out.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
    }, run: `docker build -t cafe:huge .
docker history cafe:huge
docker images` }
    },
    {
      id: 'dockerfile-break-fix-3',
      title: '3. The leaky one',
      instructions: `<p>"The passwords are safe, we delete the file at the end." Build <code>cafe:leaky</code> so that no secret is in any layer. The build itself does not need them. They are handed over when the container starts.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
ENV API_TOKEN=k1tch3n-s3cret
COPY . .
RUN rm .env
USER node
CMD ["node", "server.js"]
`,
      '.dockerignore': `node_modules
`
    },
      open: ["Dockerfile",".dockerignore"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.env': 'DATABASE_URL=postgres://cafe:sesame@db/cafe\nMAIL_TOKEN=m41l\n' })}; },
      goals: [
      { t: 'No layer contains the file with the passwords', f: function (w, h) { return (!!h.img('cafe:leaky') && w.docker.lastBuild.contextMB < 1 && /^\.env/m.test(h.file('.dockerignore'))); } },
      { t: 'The history shows no token', f: function (w, h) { return (!!h.img('cafe:leaky') && !/k1tch3n/.test(h.sh('docker history --no-trunc cafe:leaky').out) && !h.img('cafe:leaky').env.API_TOKEN); } },
      { t: 'The container <code>api</code> gets its settings at the start', f: function (w, h) { return (h.up('api') && !!h.ctr('api').env.DATABASE_URL); } },
      { t: 'The file .env still exists on your computer', f: function (w, h) { return (!!h.file('.env')); }, keep: true }
    ],
      hint: '<code>.env</code> belongs in the <code>.dockerignore</code>, and the line <code>ENV API_TOKEN</code> is removed. At the start: <code>docker run -d --name api --env-file .env cafe:leaky</code>.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`,
      '.dockerignore': `node_modules
.env*
`
    }, run: `docker build -t cafe:leaky .
docker history --no-trunc cafe:leaky
docker run -d --name api --env-file .env cafe:leaky
docker ps` }
    },
    {
      id: 'dockerfile-break-fix-4',
      title: '4. The broken one',
      instructions: `<p>"It builds, but the container is gone at once." Build <code>cafe:broken</code>, look at the logs, and repair the image until the container <code>api</code> keeps running and answers at port 3000.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .

FROM node:24-slim
WORKDIR /srv/app
COPY --from=build /app/*.js ./
USER node
CMD ["node", "/app/server.js"]
`
    },
      open: ["Dockerfile"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n' })}; },
      goals: [
      { t: 'The container <code>api</code> keeps running', f: function (w, h) { return (h.up('api') && h.ctr('api').image === h.img('cafe:broken')); } },
      { t: 'It answers', f: function (w, h) { return (h.http('http://localhost:3000/healthz').status === 200); } }
    ],
      hint: 'There are two faults. Read the log after each repair: first a path that does not exist in the second stage, then packages that were not copied along.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .

FROM node:24-slim
WORKDIR /srv/app
COPY --from=build /app ./
USER node
CMD ["node", "server.js"]
`
    }, run: `docker build -t cafe:broken .
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe:broken
sleep 2
docker logs api
curl localhost:3000/healthz` }
    },
    {
      id: 'dockerfile-break-fix-5',
      title: '5. The one that is root',
      instructions: `<p>"Without root it does not work, we tried it." The program writes its uploads to <code>/app/uploads</code>, and as an ordinary user it is not allowed to. Build <code>cafe:root</code> so that it runs as <code>node</code> and the folder belongs to this user.</p>
<p>Prove it: <code>docker exec api sh -c 'echo test &gt; /app/uploads/a.txt'</code> must work.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p uploads
CMD ["node", "server.js"]
`
    },
      open: ["Dockerfile"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n' })}; },
      goals: [
      { t: 'The container <code>api</code> runs as node', f: function (w, h) { return (h.up('api') && h.ctr('api').user === 'node' && h.ctr('api').image === h.img('cafe:root')); } },
      { t: 'The folder belongs to node', f: function (w, h) { return (/mkdir[^\n]*uploads[^\n]*&&[^\n]*chown[^\n]*node|COPY --chown=node|install -d -o node/.test(h.file('Dockerfile').replace(/\\\n/g, ' '))); } },
      { t: 'Writing works', f: function (w, h) { return (h.tried(/docker exec .*uploads/) && h.sh("docker exec api sh -c 'echo again > /app/uploads/b.txt'").code === 0); } }
    ],
      hint: '<code>RUN mkdir -p uploads &amp;&amp; chown node:node uploads</code>, still as root, and <code>USER node</code> after it. Give the user only this one folder, not all of <code>/app</code>.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p uploads && chown node:node uploads
USER node
CMD ["node", "server.js"]
`
    }, run: `docker build -t cafe:root .
docker run -d --name api -e DATABASE_URL=postgres://db/cafe cafe:root
docker exec api whoami
docker exec api sh -c 'echo test > /app/uploads/a.txt'` }
    }
  ],
  quiz: [
    { q: 'A Dockerfile has <code>COPY . .</code> directly after <code>WORKDIR</code>. What is your first question?', options: ['Which editor was used', 'What changes there most often, and is there a <code>.dockerignore</code>', 'Whether the image has a logo', 'Whether Docker is up to date'], answer: 1, explain: 'The line decides about speed and about leaks at the same time.' },
    { q: '"The container ends at once." Where do you look first?', options: ['In the Dockerfile of the base image', 'At the exit code and the log of the container', 'In the registry', 'At the server\'s clock'], answer: 1, explain: '<code>docker ps -a</code> and <code>docker logs</code> answer most questions within a minute.' },
    { q: 'Why give the user <code>node</code> only the one folder it writes to?', options: ['To save time', 'Because <code>chown</code> allows only one folder', 'So that a break-in cannot change the program itself', 'It makes no difference'], answer: 2, explain: 'What the program does not need to change should not be changeable.' }
  ],
  project:
  {
    id: 'dockerfile-break-fix-p',
    title: 'A checklist for reviews',
    instructions: `<p>Write the checklist with which the café's team reads every new Dockerfile. It should fit on a card, and it should name for each point whether a person or a machine checks it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Points a machine can check', placeholder: 'Tool and rule', rows: 4 }, { label: 'Points only a person can judge |', placeholder: '', rows: 4 }, { label: 'What stops a merge, what is only a remark? |', placeholder: '', rows: 4 }],
    checklist: ['At most ten points', 'Each point is a question with yes or no', 'Secrets and root stop the merge'],
    model: `<p><b>Machine (hadolint, <code>docker build --check</code>, Trivy):</b> Is there a fixed version and a digest at <code>FROM</code>? Is <code>CMD</code> in brackets? No <code>ENV</code> or <code>ARG</code> with a secret? Is there a <code>USER</code>? No critical hole that has a repair?</p>
<p><b>Person:</b> Is only what is needed to run on board? Is the order right for the cache? Does the program react to TERM? Is the base from our list?</p>
<p><b>Stops the merge:</b> a secret, root, a critical hole. <b>Remark:</b> size and order, as long as the build takes less than two minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
