window.LESSONS.push({
  id: 'base-images',
  title: 'Choosing a base image',
  summary: 'Debian, Alpine or distroless: size, compatibility and how quickly holes are closed.',
  sections: [
    {
      heading: 'You move into a furnished house',
      html: `
<p>The line <code>FROM</code> decides more than any other: which system, which libraries, how many known holes, and who repairs them. Most of the megabytes and most of the security messages of your image come from its base.</p>
`
    },
    {
      heading: 'Two C libraries',
      html: `
<p>Alpine uses <b>musl</b>, almost all other systems use <b>glibc</b>. Both are the basic library on which nearly every program stands. Ready-made packages with compiled parts, for Python or Node.js for example, are often made for glibc. On Alpine they have to be compiled first, or behave a little differently. So: Alpine is good when it works, and not a goal in itself.</p>
`
    },
    {
      heading: 'Without a shell',
      html: `
<p><b>Distroless</b> images contain only the program's runtime: no shell, no package manager. An attacker finds no tools there, and scanners find little to complain about. The price: <code>docker exec -it app sh</code> does not work. For debugging, you attach a second container with tools, see <code>docker debug</code> and later <code>kubectl debug</code>.</p>
`
    },
    {
      heading: 'Fresh or fixed?',
      html: `
<p><code>node:24-slim</code> is a tag, and tags move. That is good for security updates and bad for repeatability. The answer is both: write the <b>digest</b> next to it, and let a program such as Renovate or Dependabot suggest the new one. Then every update is a small pull request, with tests.</p>
`,
      examples: [
        { caption: 'A readable name and a fixed content', noRun: true, lang: 'dockerfile', code: `FROM node:24-slim@sha256:3b1f0a…c92e` }
      ],
      tip: 'Rebuild images regularly even if your code has not changed. Holes in the base are closed only in images that are built <b>again</b>.'
    }
  ],
  exercises: [
    {
      id: 'base-images-1',
      title: 'Fewer holes, less weight',
      instructions: `<p>The API runs on <code>node:24</code>. The security team reports four critical holes. Compare the candidates and move the API:</p>
<ol><li>Look at <code>docker scout cves cafe-api:1</code> and at the size.</li><li>Change the base so that the image has <b>no critical and no high</b> hole, is smaller than 200 MB, and contains <b>no shell</b>: <code>gcr.io/distroless/nodejs24-debian13</code>.</li><li>Because that image cannot install anything, install the packages in a first stage on <code>node:24-slim</code> and copy the folder <code>/app</code>.</li></ol>
<p>Its start command is already <code>node</code>, so <code>CMD ["server.js"]</code> is enough. Build it as <code>cafe-api:2</code>.</p>`,
      kind: 'ops',
      files: {
      'Dockerfile': `FROM node:24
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
      run: `docker build -t cafe-api:1 .`,
      goals: [
      { t: 'No critical and no high holes', f: function (w, h) { return (h.img('cafe-api:2').vulns[0] === 0 && h.img('cafe-api:2').vulns[1] === 0); } },
      { t: 'Smaller than 200 MB and without a shell', f: function (w, h) { return (h.img('cafe-api:2').size < 200 && h.img('cafe-api:2').shell === false); } },
      { t: 'It works: a container <code>api</code> answers at port 3000', f: function (w, h) { return (h.http('http://localhost:3000/healthz').status === 200 && h.ctr('api').image === h.img('cafe-api:2')); } }
    ],
      hint: 'Second stage: <code>FROM gcr.io/distroless/nodejs24-debian13</code>, <code>WORKDIR /app</code>, <code>COPY --from=build /app .</code>, <code>CMD ["server.js"]</code>. Start it with <code>docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:2</code>.',
      solution: { files: {
      'Dockerfile': `FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .

FROM gcr.io/distroless/nodejs24-debian13
WORKDIR /app
COPY --from=build /app .
CMD ["server.js"]
`
    }, run: `docker scout cves cafe-api:1
docker build -t cafe-api:2 .
docker scout cves cafe-api:2
docker images
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe-api:2
curl localhost:3000/healthz
docker exec api sh -c ls` }
    },
    {
      id: 'base-images-2',
      title: 'Which base?',
      instructions: `<p>A Python service uses numpy and a few other packages with compiled parts. On Alpine, the build takes eleven minutes, because everything is compiled. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ubuntu with a desktop', why: 'Nobody needs a desktop in a container.' },
      { text: 'No container for Python', why: 'Python works very well in containers.' },
      { text: 'Stay with Alpine, it is the smallest', why: 'The finished image is hardly smaller, and every build costs eleven minutes.' },
      { text: 'The slim Debian variant of the Python image', why: 'There are finished packages for glibc. The build takes one minute, and the image is similar in size.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is the difference between musl and glibc?', options: ['One is for servers, one for laptops', 'They are two versions of the basic C library, and compiled packages often fit only one of them', 'musl is newer and always better', 'glibc works only with Docker'], answer: 1, explain: 'That is the usual reason for surprises with Alpine.' },
    { q: 'What is missing in a distroless image?', options: ['The program', 'The files of the runtime', 'A shell and a package manager', 'The network'], answer: 2, explain: 'Good against attackers, inconvenient for debugging. There are other ways for that.' },
    { q: 'Your code has not changed for four months. Why should you build its image again anyway?', options: ['So that the tag looks fresh', 'Because the holes in the base image are closed only in a new build', 'Because images expire', 'To warm up the cache'], answer: 1, explain: 'An image never repairs itself.' }
  ],
  project:
  {
    id: 'base-images-p',
    title: 'Rules for our bases',
    instructions: `<p>Write the café's rules for base images, on half a page, so that nobody has to think about it anew for every service.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which bases may be used, and when?', placeholder: 'At most three', rows: 4 }, { label: 'How are they named in the Dockerfile?', placeholder: 'Tag, digest', rows: 4 }, { label: 'How do updates arrive?', placeholder: 'Tool, rhythm, who approves', rows: 4 }, { label: 'What may be an exception? |', placeholder: '', rows: 4 }],
    checklist: ['The rules name a tag and a digest', 'Updates come regularly and by themselves, with tests', 'There is a way for exceptions, with a reason'],
    model: `<p><b>Allowed:</b> the <code>-slim</code> variants of the official images for building and for ordinary services. Distroless for services that are reachable from the internet. <code>nginx-unprivileged</code> on Alpine for finished websites.</p>
<p><b>Name:</b> always version and digest, for example <code>node:24-slim@sha256:…</code>. Never <code>latest</code>.</p>
<p><b>Updates:</b> Renovate looks every Monday and opens a pull request for each service. If the tests are green, small updates merge by themselves. New main versions are approved by a person. In addition, all images are rebuilt every night, so that repairs in the system arrive.</p>
<p><b>Exceptions:</b> possible, with a comment above the <code>FROM</code> line that names the reason and an end date.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
