window.LESSONS.push({
  id: 'tags-registries',
  title: 'Tags, digests and registries',
  summary: 'Why latest misleads, how to name images so that people and machines can rely on it, and how to clean up.',
  sections: [
    {
      heading: 'The parts of a name',
      html: `
<p><code>ghcr.io/harbour/api:1.5.0@sha256:9f2c…</code></p>
<div class="tbl"><table><tr><th>Part</th><th>Meaning</th></tr><tr><td><code>ghcr.io</code></td><td>The registry. Without it, Docker Hub is meant</td></tr><tr><td><code>harbour/api</code></td><td>The repository</td></tr><tr><td><code>1.5.0</code></td><td>The <b>tag</b>: a sticker. It can be moved to another image at any time</td></tr><tr><td><code>sha256:9f2c…</code></td><td>The <b>digest</b>: the fingerprint of the content. It never changes</td></tr></table></div>
`
    },
    {
      heading: 'latest is only a word',
      html: `
<p><code>latest</code> does <b>not</b> mean "the newest". It is simply the tag that is used when you do not name one. Whoever pushes <code>api:1.6.0</code> without also moving <code>latest</code> leaves <code>latest</code> on the old image.</p>
<p>With <code>latest</code> in production, nobody can say what is running, two servers can run different versions, and there is no way back, because the old one no longer has a name.</p>
`
    },
    {
      heading: 'A good plan for tags',
      html: `
<ul><li><code>1.5.0</code>: exactly this version. <b>Never</b> moved again</li><li><code>1.5</code>: the newest correction of 1.5, moves along. For people who want updates</li><li><code>sha-4c1d9e2</code>: the commit it was built from. For you, when something goes wrong</li><li>in production: the digest</li></ul>
<p>Many registries can forbid moving tags. The setting is called <b>immutable tags</b>.</p>
`
    },
    {
      heading: 'Tidy up',
      html: `
<p>Images, old containers and the build cache fill the disk quietly, until it is full.</p>
<div class="tbl"><table><tr><th>Command</th><th>Removes</th></tr><tr><td><code>docker system df</code></td><td>Nothing. It shows who takes how much</td></tr><tr><td><code>docker image prune</code></td><td>Images without a name</td></tr><tr><td><code>docker image prune -a</code></td><td>All images that no container uses</td></tr><tr><td><code>docker builder prune</code></td><td>The build cache</td></tr><tr><td><code>docker system prune</code></td><td>Ended containers, unused networks, images without a name, cache</td></tr></table></div>
<p>Volumes are removed only if you ask for it with <code>--volumes</code>. Think three times before you do: your data lives there. In the registry, a <b>retention rule</b> does the same work, see lesson 7.1.</p>
`,
      tip: 'Pull by digest where a machine reads it, and write the tag beside it for people: <code>api:1.5.0@sha256:9f2c…</code>. Docker then uses the digest and ignores the tag.'
    }
  ],
  exercises: [
    {
      id: 'tags-registries-1',
      title: 'Three names for one image',
      instructions: `<p>Publish version <code>1.5.0</code> of the API properly. Build it once, and push it to <code>ghcr.io/harbour/till</code> under three names:</p>
<ul><li><code>1.5.0</code></li><li><code>1.5</code></li><li><code>sha-4c1d9e2</code></li></ul>
<p>You are logged in.</p>`,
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
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n' })}; },
      run: `echo ghp_harbour | docker login ghcr.io -u maya --password-stdin`,
      goals: [
      { t: 'All three names are in the registry', f: function (w, h) { return (['1.5.0', '1.5', 'sha-4c1d9e2'].every(function (t) { return !!h.pushed('ghcr.io/harbour/till:' + t); })); } },
      { t: 'They mean the same image', f: function (w, h) { return (!!h.pushed('ghcr.io/harbour/till:1.5.0') && ['1.5', 'sha-4c1d9e2'].every(function (t) { return h.pushed('ghcr.io/harbour/till:' + t).digest === h.pushed('ghcr.io/harbour/till:1.5.0').digest; })); } },
      { t: 'You did not use latest', f: function (w, h) { return (!!h.pushed('ghcr.io/harbour/till:1.5.0') && !h.pushed('ghcr.io/harbour/till:latest')); } }
    ],
      hint: '<code>-t</code> may be used several times in one <code>docker build</code>. Or give an image a second name later with <code>docker tag OLD NEW</code>.',
      solution: { run: `docker build -t ghcr.io/harbour/till:1.5.0 -t ghcr.io/harbour/till:1.5 -t ghcr.io/harbour/till:sha-4c1d9e2 .
docker push ghcr.io/harbour/till:1.5.0
docker push ghcr.io/harbour/till:1.5
docker push ghcr.io/harbour/till:sha-4c1d9e2` }
    }
  ],
  quiz: [
    { q: 'What does the tag <code>latest</code> guarantee?', options: ['The newest version', 'The last tested version', 'Nothing. It is only the name that is used when none is given', 'The version with the most downloads'], answer: 2, explain: 'Somebody has to move it, and somebody can forget to.' },
    { q: 'Two servers run <code>api:1.5</code>, but behave differently. How can that be?', options: ['The processors are different', 'The tag was moved between the two pulls', 'Tags depend on the time', 'That is impossible'], answer: 1, explain: 'Compare the digests, then you know.' },
    { q: 'What should you check before <code>docker system prune --volumes</code>?', options: ['Whether the network is fast', 'Whether the images have a name', 'Whether data that you still need lives in volumes that no container uses at the moment', 'Nothing, it is always safe'], answer: 2, explain: 'A stopped and removed database container leaves its data exactly there.' }
  ],
  project:
  {
    id: 'tags-registries-p',
    title: 'The full disk',
    instructions: `<p>The disk of the build server is almost full. Make room, without losing anything important:</p>
<ol><li>Get an overview with <code>docker system df</code> and <code>docker ps -a</code>.</li><li>Remove the <b>stopped</b> containers.</li><li>Remove all images that no container uses.</li><li>The running website <code>web</code> must stay, and so must the volume <code>cafe-data</code> with the orders of last year, although no container is using it at the moment.</li></ol>`,
    kind: 'ops',
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ 'Dockerfile': 'FROM node:24\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD ["node", "server.js"]\n' })}; },
    run: `docker volume create cafe-data
docker run -d --name web -p 8080:8080 ghcr.io/harbour/web:2.0.0
docker build -t old-test:1 .
docker build -t old-test:2 --no-cache .
docker run --name try-1 old-test:1 node --version
docker run --name try-2 old-test:2 node --version
docker pull postgres:18
docker pull ubuntu:26.04`,
    goals: [
    { t: 'No stopped containers are left', f: function (w, h) { return (w.docker.containers.length > 0 && w.docker.containers.every(function (c) { return c.state === 'running'; })); } },
    { t: 'Only the image of the website is left', f: function (w, h) { return (Object.keys(w.docker.images).length === 1 && /harbour\/web/.test(Object.keys(w.docker.images)[0])); } },
    { t: 'The website is running, and the data is there', f: function (w, h) { return (h.up('web') && !!w.docker.volumes['cafe-data']); }, keep: true }
  ],
    hint: '<code>docker container prune -f</code>, then <code>docker image prune -a -f</code>. Or both with <code>docker system prune -a -f</code>, but <b>without</b> <code>--volumes</code>.',
    solution: { run: `docker system df
docker ps -a
docker container prune -f
docker image prune -a -f
docker system df
docker volume ls` }
  }
});
