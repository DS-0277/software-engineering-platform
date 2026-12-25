window.LESSONS.push({
  id: 'first-dockerfile',
  title: 'Your first Dockerfile',
  summary: 'Every common instruction, the build context and the .dockerignore file.',
  sections: [
    {
      heading: 'A recipe with one line per step',
      html: `
<p>A <b>Dockerfile</b> is a text file that describes how an image is made. Each line is an instruction, and most of them add a layer.</p>
<p>Then <code>docker build -t cafe-api:1 .</code> builds the image, and <code>docker run cafe-api:1</code> starts a container from it.</p>
`,
      examples: [
        { caption: 'The café\'s API, a first version', noRun: true, lang: 'dockerfile', code: `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "server.js"]` }
      ]
    },
    {
      heading: 'The instructions you need every day',
      html: `
<div class="tbl"><table><tr><th>Instruction</th><th>What it does</th></tr><tr><td><code>FROM</code></td><td>The image you build on. Always first</td></tr><tr><td><code>WORKDIR</code></td><td>The folder for everything that follows. Is created if it is missing</td></tr><tr><td><code>COPY</code></td><td>Brings files from your folder into the image</td></tr><tr><td><code>RUN</code></td><td>Runs a command <b>while building</b>, for example to install packages</td></tr><tr><td><code>ENV</code></td><td>A setting that is also there when the container runs</td></tr><tr><td><code>ARG</code></td><td>A value that exists only while building</td></tr><tr><td><code>EXPOSE</code></td><td>Notes the port. It opens nothing by itself</td></tr><tr><td><code>USER</code></td><td>The user for all following steps and for the running program</td></tr><tr><td><code>CMD</code></td><td>The command that runs when the <b>container starts</b></td></tr></table></div>
`
    },
    {
      heading: 'The dot at the end',
      html: `
<p>In <code>docker build -t cafe-api:1 .</code>, the dot is the <b>build context</b>: the folder whose files the build may use. Docker sends it to the build server, the whole folder with everything in it. A forgotten video or the <code>.git</code> folder makes every build slow, and with <code>COPY . .</code>, your <code>.env</code> file with passwords ends up in the image.</p>
<p>The file <b><code>.dockerignore</code></b> names what stays outside. It works like <code>.gitignore</code>.</p>
`,
      examples: [
        { caption: '.dockerignore', noRun: true, lang: 'text', code: `node_modules
.git
.env*
dist
*.md
Dockerfile` }
      ],
      tip: 'Do not write a Dockerfile in one go. Add a line, build, look. Thanks to the cache, each attempt takes only seconds.'
    }
  ],
  exercises: [
    {
      id: 'first-dockerfile-1',
      title: 'The forgotten 700 megabytes',
      instructions: `<p>The build of the API starts with a long wait, and the image is enormous. Find out why and fix it with a <code>.dockerignore</code>, without deleting any file:</p>
<ol><li>Build the image <code>cafe-api:1</code> and look at the line "transferring context", and at the size of the image.</li><li>Write a <code>.dockerignore</code> that keeps everything out that the API does not need: the git folder, installed packages, the video, and above all the file with the passwords.</li><li>Build again.</li></ol>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
`,
      '.dockerignore': `
`
    },
      open: [".dockerignore"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.env': 'DATABASE_URL=postgres://cafe:sesame@db/cafe\n', '.git/HEAD': 'ref: refs/heads/main\n', 'node_modules/.keep': 'all', 'media/opening-day.mp4': '#size 640\n' })}; },
      goals: [
      { t: 'The context is smaller than one megabyte', f: function (w, h) { return (w.docker.lastBuild.contextMB < 1); } },
      { t: 'The image contains neither passwords nor the video', f: function (w, h) { return (h.img('cafe-api:1').leaks.length === 0 && !Object.keys(h.img('cafe-api:1').files).some(function (f) { return /mp4|\.git\//.test(f); })); } },
      { t: 'The API itself is still in it', f: function (w, h) { return (!!h.img('cafe-api:1').files['/app/server.js']); } },
      { t: 'Nothing was deleted from the folder', f: function (w, h) { return (!!h.file('.env') && !!h.file('media/opening-day.mp4')); }, keep: true }
    ],
      done: 'From here on, the <code>.dockerignore</code> belongs to every Dockerfile, like the <code>.gitignore</code> to every repository.',
      hint: 'One line per name: <code>.git</code>, <code>node_modules</code>, <code>.env*</code>, <code>media</code>.',
      solution: { files: {
      '.dockerignore': `.git
node_modules
.env*
media
Dockerfile
`
    }, run: `docker build -t cafe-api:1 .
docker images` }
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>RUN</code> and <code>CMD</code>?', options: ['There is none', '<code>RUN</code> works while the image is built, <code>CMD</code> when a container starts', '<code>RUN</code> is for Linux, <code>CMD</code> for Windows', '<code>CMD</code> creates a layer with files'], answer: 1, explain: 'There can be many <code>RUN</code> lines, but only the last <code>CMD</code> counts.' },
    { q: 'What does <code>EXPOSE 3000</code> do?', options: ['Opens the port to the internet', 'Starts a server', 'It notes which port the program uses', 'It closes all other ports'], answer: 2, explain: 'Only <code>docker run -p</code> makes a port reachable from outside.' },
    { q: 'Why does a <code>.dockerignore</code> matter for security?', options: ['It encrypts the image', 'Without it, <code>COPY . .</code> also copies files such as <code>.env</code> into the image', 'It forbids others to pull the image', 'It hides the Dockerfile'], answer: 1, explain: 'Everybody who has the image can read these files.' }
  ],
  project:
  {
    id: 'first-dockerfile-p',
    title: 'The website in a box',
    instructions: `<p>The café's website consists of finished files in the folder <code>public</code>. Put it into an image:</p>
<ol><li>Base: <code>nginxinc/nginx-unprivileged:1.31-alpine</code>, a web server that runs without root rights and listens on port 8080.</li><li>The content of <code>public</code> goes to <code>/usr/share/nginx/html/</code>.</li><li>The label <code>org.opencontainers.image.source</code> names the repository <code>https://github.com/harbour/cafe</code>.</li><li>Build it as <code>cafe-web:1</code> and start the container <code>web</code> so that the site is reachable at <code>http://localhost:8080</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'Dockerfile': `
`
  },
    open: ["Dockerfile"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: { 'public/index.html': '<!doctype html>\n<title>Harbour Cafe</title>\n<h1>Fresh buns from 7</h1>\n', 'notes/ideas.md': 'more cinnamon\n' }}; },
    goals: [
    { t: 'The image is built on the web server without root rights', f: function (w, h) { return (h.img('cafe-web:1').user === '101'); } },
    { t: 'The website answers with our page', f: function (w, h) { return (/Fresh buns/.test(h.http('http://localhost:8080/').body || '')); } },
    { t: 'The label is there', f: function (w, h) { return (h.img('cafe-web:1').labels['org.opencontainers.image.source'] === 'https://github.com/harbour/cafe'); } },
    { t: 'The notes are not in the image', f: function (w, h) { return (!!h.img('cafe-web:1') && !Object.keys(h.img('cafe-web:1').files).some(function (f) { return /ideas/.test(f); })); } }
  ],
    hint: 'Three lines are enough: <code>FROM</code>, <code>LABEL</code>, <code>COPY public/ /usr/share/nginx/html/</code>. The base image already contains the command that starts the server.',
    solution: { files: {
    'Dockerfile': `FROM nginxinc/nginx-unprivileged:1.31-alpine
LABEL org.opencontainers.image.source=https://github.com/harbour/cafe
COPY public/ /usr/share/nginx/html/
`
  }, run: `docker build -t cafe-web:1 .
docker run -d --name web -p 8080:8080 cafe-web:1
curl localhost:8080` }
  }
});
