window.LESSONS.push({
  id: 'build-cache',
  title: 'Layers and the build cache',
  summary: 'The order of the lines decides how long a build takes, and secrets need a way that leaves no trace.',
  sections: [
    {
      heading: 'What has not changed is not done again',
      html: `
<p>Docker remembers the result of each step. When you build again, it goes through the file from top to bottom and asks: is this line the same, and are the copied files the same? If yes, it takes the layer from the <b>cache</b>. At the first difference, the cache ends, and <b>everything below is done again</b>.</p>
<p>So there is one rule: <b>what changes rarely goes to the top, what changes often goes to the bottom.</b> Your packages change once a week, your code twenty times a day.</p>
`
    },
    {
      heading: 'First the list, then the packages, then the code',
      html: `
<p>With <code>COPY . .</code> above <code>RUN npm ci</code>, a changed comma in a text would be enough to install all packages again.</p>
`,
      examples: [
        { caption: 'Only a change of the package list costs the long step', noRun: true, lang: 'dockerfile', code: `COPY package.json package-lock.json ./
RUN npm ci
COPY . .` }
      ]
    },
    {
      heading: 'A cache that survives',
      html: `
<p>Sometimes the package list does change. Then <code>RUN npm ci</code> starts from zero and downloads everything again. A <b>cache mount</b> gives this step a folder that survives between builds and never ends up in the image:</p>
`,
      examples: [
        { caption: 'Only what is new is downloaded', noRun: true, lang: 'dockerfile', code: `RUN --mount=type=cache,target=/root/.npm npm ci` }
      ]
    },
    {
      heading: 'Secrets while building',
      html: `
<p>To install a private package, the build needs a token. With <code>ARG</code> or <code>ENV</code>, it would be readable forever in <code>docker history</code>. A <b>secret mount</b> shows it to one single step and leaves nothing in the layer:</p>
<p>The build gets it with <code>docker build --secret id=npm_token,env=NPM_TOKEN .</code></p>
`,
      examples: [
        { caption: 'The token exists only during this line', noRun: true, lang: 'dockerfile', code: `RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci` }
      ],
      tip: 'In a pipeline, every job starts on an empty machine without a cache. <code>cache-from</code> and <code>cache-to</code> of the build action store the layers in the meantime, for example in the registry.'
    }
  ],
  exercises: [
    {
      id: 'build-cache-1',
      title: 'Three minutes for a comma',
      instructions: `<p>Every change of the code takes the team a full build. Change the order in the Dockerfile so that a change in <code>server.js</code> no longer installs the packages again. Then prove it: build, change something in <code>server.js</code> (a comment is enough), build again.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
ENV NODE_ENV=production
USER node
CMD ["node", "server.js"]
`
    },
      open: ["Dockerfile","server.js"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
      run: `docker build -t cafe-api:1 .`,
      goals: [
      { t: 'The last build copied changed code', f: function (w, h) { return (w.docker.lastBuild.steps.some(function (s) { return s.name === 'COPY' && !s.cached; }) && w.docker.builds.length >= 3); } },
      { t: 'But the packages came from the cache', f: function (w, h) { return (w.docker.lastBuild.steps.some(function (s) { return /npm ci/.test(s.text) && s.cached; })); } },
      { t: 'The image still contains the whole API', f: function (w, h) { return (!!h.img('cafe-api:1').files['/app/db.js'] && !!h.img('cafe-api:1').files['/app/node_modules/.keep']); }, keep: true }
    ],
      hint: 'Copy <code>package.json</code> and <code>package-lock.json</code> first, then <code>RUN npm ci</code>, and only then <code>COPY . .</code>.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
USER node
CMD ["node", "server.js"]
`
    }, run: `docker build -t cafe-api:1 .
echo "// new opening hours" >> server.js
docker build -t cafe-api:1 .` }
    },
    {
      id: 'build-cache-2',
      title: 'The token in the history',
      instructions: `<p>The build needs a token for the café's private packages. Somebody solved that with <code>ARG</code>. Look at <code>docker history cafe-api:1</code>: the token is there for everybody to read.</p>
<ol><li>Change the step so that the token comes from a secret mount with the id <code>npm_token</code>, as the variable <code>NPM_TOKEN</code>.</li><li>Build again and hand over the secret from your environment variable <code>NPM_TOKEN</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
ARG NPM_TOKEN
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
    },
      open: ["Dockerfile"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' }), env: { NPM_TOKEN: 'npm_h4rb0ur' }}; },
      run: `docker build -t cafe-api:1 --build-arg NPM_TOKEN=npm_h4rb0ur .`,
      goals: [
      { t: 'The history no longer shows a token', f: function (w, h) { return (h.img('cafe-api:1').leaks.length === 0 && !/npm_h4rb0ur/.test(h.sh('docker history --no-trunc cafe-api:1').out)); } },
      { t: 'The step gets it as a secret', f: function (w, h) { return (/RUN\s+--mount=type=secret,[^\n]*id=npm_token[^\n]*npm ci/.test(h.file('Dockerfile'))); } },
      { t: 'You handed the secret over', f: function (w, h) { return (h.ran(/^docker (buildx )?build .*--secret \S*id=npm_token/)); } }
    ],
      done: 'One thing is left to do in real life: replace the old token. It is in every copy of the old image.',
      hint: '<code>RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci --omit=dev</code>, and <code>docker build --secret id=npm_token,env=NPM_TOKEN -t cafe-api:1 .</code>. Remove the line with <code>ARG</code>.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
    }, run: `docker history cafe-api:1
docker build --secret id=npm_token,env=NPM_TOKEN -t cafe-api:1 .
docker history cafe-api:1` }
    }
  ],
  quiz: [
    { q: 'A file copied in line 4 has changed. Which steps are done again?', options: ['Only line 4', 'Line 4 and everything after it', 'All lines', 'None'], answer: 1, explain: 'The cache ends at the first difference.' },
    { q: 'Why is the package list copied before the rest of the code?', options: ['Because npm demands it', 'To make the image smaller', 'So that the installation comes from the cache as long as the list has not changed', 'For security'], answer: 2, explain: 'The code changes twenty times a day, the list once a week.' },
    { q: 'What is a cache mount?', options: ['A layer that is very small', 'A copy of the image', 'A folder that survives between builds but does not become part of the image', 'A faster network'], answer: 2, explain: 'That is why the cache of npm or apt does not make the image larger.' }
  ],
  project:
  {
    id: 'build-cache-p',
    title: 'A new package, a short wait',
    instructions: `<p>The team adds packages often at the moment. Improve the Dockerfile so that even a changed package list does not take long:</p>
<ol><li>The order is right: list, installation, code.</li><li><code>npm ci</code> uses a cache mount for <code>/root/.npm</code>.</li><li>Prove it: build once, change the version in <code>package.json</code> (for example to <code>1.4.1</code>), and build again. The installation must run again, but take less than ten seconds.</li></ol>`,
    kind: 'ops',
    files: {
    'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
USER node
CMD ["node", "server.js"]
`
  },
    open: ["Dockerfile","package.json"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
    goals: [
    { t: 'The installation ran again and was fast', f: function (w, h) { return (w.docker.lastBuild.steps.some(function (s) { return /npm ci/.test(s.text) && !s.cached && s.secs < 10; })); } },
    { t: 'It uses a cache mount', f: function (w, h) { return (/RUN\s+--mount=type=cache,\S*(target|dst)=\/root\/\.npm\S*\s+npm ci/.test(h.file('Dockerfile'))); } },
    { t: 'The code is copied after the installation', f: function (w, h) { return (h.file('Dockerfile').search(/npm ci/) < h.file('Dockerfile').search(/COPY (--\S+ )*\. /)); } }
  ],
    hint: '<code>RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev</code>. <code>sed -i \'s/1.4.0/1.4.1/\' package.json</code> changes the version.',
    solution: { files: {
    'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
  }, run: `docker build -t cafe-api:1 .
sed -i 's/1.4.0/1.4.1/' package.json
docker build -t cafe-api:1 .` }
  }
});
