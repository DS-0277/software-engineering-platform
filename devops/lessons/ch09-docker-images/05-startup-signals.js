window.LESSONS.push({
  id: 'startup-signals',
  title: 'Startup, signals and health',
  summary: 'CMD and ENTRYPOINT, a clean goodbye instead of ten seconds of waiting, and health checks that say something.',
  sections: [
    {
      heading: 'Two forms, one big difference',
      html: `
<div class="tbl"><table><tr><th>Form</th><th>What really starts</th></tr><tr><td><code>CMD ["node", "server.js"]</code></td><td><code>node server.js</code>, as process 1</td></tr><tr><td><code>CMD node server.js</code></td><td><code>/bin/sh -c "node server.js"</code>. Process 1 is the shell</td></tr></table></div>
<p>When a container is to stop, Docker sends the signal <b>TERM</b> to process 1 and waits <b>ten seconds</b>. Then comes <b>KILL</b>. A shell does not pass the signal on. So the program never hears that it should stop, works on for ten seconds and is then ended in the middle of its work.</p>
<p>Always write the form with brackets, the <b>exec form</b>.</p>
`
    },
    {
      heading: 'Process 1 has duties',
      html: `
<p>Even with the exec form, the program must react to TERM. For process 1, the kernel leaves out the usual behaviour "end at TERM". Our API does it right:</p>
<p>If you cannot change the program, <code>docker run --init</code> puts a tiny program called <b>tini</b> in front. It passes on signals and cleans up after ended children.</p>
`,
      examples: [
        { caption: 'Finish open requests, then leave', noRun: true, lang: 'javascript', code: `process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});` }
      ]
    },
    {
      heading: 'ENTRYPOINT: the fixed part',
      html: `
<p><code>ENTRYPOINT</code> is the command, <code>CMD</code> its default arguments. Whatever you write after the image name replaces only <code>CMD</code>:</p>
<p><code>docker run cafe</code> starts <code>node server.js</code>, and <code>docker run cafe worker.js</code> starts <code>node worker.js</code>.</p>
`,
      examples: [
        { caption: 'One image, two programs', noRun: true, lang: 'dockerfile', code: `ENTRYPOINT ["node"]
CMD ["server.js"]` }
      ]
    },
    {
      heading: 'Is it healthy?',
      html: `
<p>"The process is running" does not mean "it works". A <b>health check</b> asks regularly. Docker then shows <code>healthy</code> or <code>unhealthy</code>:</p>
<p>Docker alone only shows the result. Compose can wait for it, and Swarm replaces sick containers. Kubernetes ignores this line and has its own probes, see chapter 12.</p>
`,
      examples: [
        { caption: 'Every 10 seconds, three failures in a row are too many', noRun: true, lang: 'dockerfile', code: `HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=3 \\
  CMD node -e "fetch('http://localhost:3000/healthz').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"` }
      ],
      tip: 'The slim image has no <code>curl</code>. Installing it only for the health check would be a waste: the runtime you have can ask as well.'
    }
  ],
  exercises: [
    {
      id: 'startup-signals-1',
      title: 'Give it a pulse',
      instructions: `<p>Add a health check to the Dockerfile that asks <code>http://localhost:3000/healthz</code> every <b>5 seconds</b>. Build <code>cafe-api:1</code>, start the container <code>api</code> with a <code>DATABASE_URL</code>, and wait until <code>docker ps</code> says <code>healthy</code>.</p>`,
      kind: 'ops',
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
      open: ["Dockerfile"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
      goals: [
      { t: 'The image contains a health check every 5 seconds', f: function (w, h) { return (h.img('cafe-api:1').health.interval === 5); } },
      { t: 'It asks the right page', f: function (w, h) { return (/3000\/healthz/.test(h.img('cafe-api:1').health.test.join(' '))); } },
      { t: 'The container is healthy', f: function (w, h) { return (h.ctr('api').hc.status === 'healthy'); } }
    ],
      hint: '<code>HEALTHCHECK --interval=5s CMD node -e "fetch(\'http://localhost:3000/healthz\').then(r =&gt; process.exit(r.ok ? 0 : 1), () =&gt; process.exit(1))"</code>. Then <code>sleep 6; docker ps</code>.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
HEALTHCHECK --interval=5s CMD node -e "fetch('http://localhost:3000/healthz').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", "server.js"]
`
    }, run: `docker build -t cafe-api:1 .
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:1
docker ps
sleep 12
docker ps` }
    }
  ],
  quiz: [
    { q: 'Why does a container with <code>CMD node server.js</code> take ten seconds to stop?', options: ['Node.js is slow', 'The shell is process 1 and does not pass on the signal TERM', 'Docker always waits ten seconds', 'The port must be freed'], answer: 1, explain: 'After ten seconds comes KILL, in the middle of the work.' },
    { q: 'An image has <code>ENTRYPOINT ["node"]</code> and <code>CMD ["server.js"]</code>. What does <code>docker run image worker.js</code> start?', options: ['<code>node server.js worker.js</code>', '<code>worker.js</code>', '<code>node worker.js</code>', 'Nothing'], answer: 2, explain: 'What follows the image name replaces <code>CMD</code>, not <code>ENTRYPOINT</code>.' },
    { q: 'What does a health check add to "the process is running"?', options: ['More speed', 'It shows whether the program really answers', 'It restarts the server', 'It encrypts the connection'], answer: 1, explain: 'A program can hang and still be a running process.' }
  ],
  project:
  {
    id: 'startup-signals-p',
    title: 'One image for two programs',
    instructions: `<p>The API and the worker share the same code. Build <b>one</b> image, <code>cafe:2</code>, that can start both:</p>
<ol><li><code>docker run cafe:2</code> starts the API, <code>docker run cafe:2 worker.js</code> the worker.</li><li>Start both in the background as <code>api</code> and <code>worker</code>, each with a <code>DATABASE_URL</code>.</li><li>Stop both. Each must react to TERM and end with code 0.</li></ol>`,
    kind: 'ops',
    files: {
    'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD npm start
`
  },
    open: ["Dockerfile"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
    goals: [
    { t: 'The image has a fixed command and a default argument', f: function (w, h) { return (h.img('cafe:2').entry.join(' ') === 'node' && h.img('cafe:2').cmd.join(' ') === 'server.js'); } },
    { t: 'Both containers came from it', f: function (w, h) { return (h.ctr('api').image === h.img('cafe:2') && h.ctr('worker').image === h.img('cafe:2') && h.ctr('worker').argv.join(' ').indexOf('worker.js') > 0); } },
    { t: 'Both ended cleanly', f: function (w, h) { return (h.ctr('api').state === 'exited' && h.ctr('api').exit === 0 && h.ctr('worker').state === 'exited' && h.ctr('worker').exit === 0); } }
  ],
    hint: '<code>ENTRYPOINT ["node"]</code> and <code>CMD ["server.js"]</code>. The worker needs a moment longer to finish its order. That is fine.',
    solution: { files: {
    'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
ENTRYPOINT ["node"]
CMD ["server.js"]
`
  }, run: `docker build -t cafe:2 .
docker run -d --name api -e DATABASE_URL=postgres://db/cafe cafe:2
docker run -d --name worker -e DATABASE_URL=postgres://db/cafe cafe:2 worker.js
sleep 2
docker ps
docker stop api worker
docker ps -a
docker logs worker` }
  }
});
