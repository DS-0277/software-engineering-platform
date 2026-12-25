window.LESSONS.push({
  id: 'multi-stage',
  title: 'Multi-stage builds',
  summary: 'Build with a full workshop, and ship only the finished product.',
  sections: [
    {
      heading: 'The workshop stays at home',
      html: `
<p>To build a program, you need compilers, test tools and hundreds of packages. To run it, you need almost none of that. Whatever else is in the image makes it larger, slower to load, and gives an attacker tools.</p>
<p>A <b>multi-stage build</b> has several <code>FROM</code> lines. Each starts a new <b>stage</b>. The last one becomes the image, and it takes only what it needs from the others.</p>
`,
      examples: [
        { caption: 'Two stages: node builds, nginx serves', noRun: true, lang: 'dockerfile', code: `FROM node:24 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.31-alpine
COPY --from=build /app/dist /usr/share/nginx/html` }
      ]
    },
    {
      heading: 'Three good uses',
      html: `
<ul><li><b>Compile, then copy.</b> Go, Rust, Java, TypeScript: the result is one file or one folder.</li><li><b>A test stage.</b> <code>docker build --target test .</code> runs the tests in exactly the same environment. If you do not build that stage, it costs nothing.</li><li><b>Packages for production.</b> One stage installs everything for the build, another only what the program needs to run.</li></ul>
<p>Docker builds stages that do not depend on each other <b>at the same time</b>, and skips those the result does not need.</p>
`,
      tip: 'A secret in an earlier stage does not end up in the final image. But it does stay in the build cache. So use the secret mount there, too.'
    }
  ],
  exercises: [
    {
      id: 'multi-stage-1',
      title: 'From 1.4 GB to a few megabytes',
      instructions: `<p>The café's website is built with Vite. The current image contains everything: Node.js, 300 packages, the source code, and a development server that was never meant for guests.</p>
<p>Rewrite the Dockerfile with two stages. The first, named <code>build</code>, creates the folder <code>dist</code>. The second is <code>nginxinc/nginx-unprivileged:1.31-alpine</code> and contains only this folder at <code>/usr/share/nginx/html</code>. Build it as <code>cafe-web:2</code>.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npx", "vite", "preview", "--host"]
`
    },
      open: ["Dockerfile"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.files({ '.dockerignore': 'node_modules\n.git\n.env*\ndist\n' })}; },
      run: `docker build -t cafe-web:1 .`,
      goals: [
      { t: 'The new image is smaller than 80 MB', f: function (w, h) { return (h.img('cafe-web:2').size < 80); } },
      { t: 'It serves the finished pages', f: function (w, h) { return (!!h.img('cafe-web:2').files['/usr/share/nginx/html/index.html']); } },
      { t: 'No packages and no source code are in it', f: function (w, h) { return (!!h.img('cafe-web:2') && !Object.keys(h.img('cafe-web:2').files).some(function (f) { return /node_modules|src\/|package/.test(f); })); } }
    ],
      hint: 'The first line becomes <code>FROM node:24 AS build</code>. After the build step come the second <code>FROM</code> and <code>COPY --from=build /app/dist /usr/share/nginx/html</code>. The old <code>CMD</code> is no longer needed.',
      solution: { files: {
      'Dockerfile': `FROM node:24 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.31-alpine
COPY --from=build /app/dist /usr/share/nginx/html
`
    }, run: `docker images
docker build -t cafe-web:2 .
docker images
docker run -d --name web -p 8080:8080 cafe-web:2
curl localhost:8080` }
    }
  ],
  quiz: [
    { q: 'Which stage becomes the image?', options: ['The first', 'All together', 'The last, unless you choose another with <code>--target</code>', 'The largest'], answer: 2, explain: 'Everything else is thrown away or stays in the cache.' },
    { q: 'How does a file get from one stage to the next?', options: ['By itself', 'With <code>COPY --from=NAME</code>', 'With a volume', 'With <code>docker cp</code>'], answer: 1, explain: 'Only what you copy gets on board.' },
    { q: 'What do you gain from smaller images, apart from space?', options: ['More bugs', 'Faster starts on new servers, and fewer programs that can have security holes', 'A higher price', 'Nothing'], answer: 1, explain: 'What is not in the image does not need to be updated.' }
  ],
  project:
  {
    id: 'multi-stage-p',
    title: 'Test, build, ship',
    instructions: `<p>Write a Dockerfile for the API with these stages:</p>
<ol><li><code>deps</code>: installs <b>all</b> packages.</li><li><code>test</code>: builds on <code>deps</code>, copies the code and runs <code>npm test</code>.</li><li>The last stage, on <code>node:24-slim</code>: installs only the packages for production (<code>npm ci --omit=dev</code>), copies the code, runs as <code>node</code>, and starts with <code>CMD ["node", "server.js"]</code>.</li></ol>
<p>Then run the tests with <code>docker build --target test .</code>, and build the finished image as <code>cafe-api:2</code>.</p>`,
    kind: 'ops',
    files: {
    'Dockerfile': `FROM node:24-slim AS deps
WORKDIR /app
`
  },
    open: ["Dockerfile"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' })}; },
    goals: [
    { t: 'You ran the test stage', f: function (w, h) { return (h.ran(/^docker (buildx )?build .*--target[ =]test/) && w.docker.builds.some(function (b) { return b.steps.some(function (s) { return s.stage === 'test' && /npm (run )?test/.test(s.text); }); })); } },
    { t: 'The finished image contains no packages for development', f: function (w, h) { return (!!h.img('cafe-api:2') && !h.img('cafe-api:2').dev && !!h.img('cafe-api:2').files['/app/node_modules/.keep']); } },
    { t: 'It runs as node and starts the API directly', f: function (w, h) { return (h.img('cafe-api:2').user === 'node' && h.img('cafe-api:2').cmd.join(' ') === 'node server.js'); } },
    { t: 'The tests did not run for the finished image', f: function (w, h) { return (!w.docker.builds[w.docker.builds.length - 1].steps.some(function (s) { return s.stage === 'test'; }) && !!h.img('cafe-api:2')); } }
  ],
    hint: 'A stage may build on another one: <code>FROM deps AS test</code>. The last stage starts again with <code>FROM node:24-slim</code>, so it needs its own <code>WORKDIR</code> and <code>COPY</code>.',
    solution: { files: {
    'Dockerfile': `FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS test
COPY . .
RUN npm test

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`
  }, run: `docker build --target test -t cafe-api:test .
docker build -t cafe-api:2 .
docker images` }
  }
});
