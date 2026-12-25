window.LESSONS.push({
  id: 'platforms',
  title: 'Images for different processors',
  summary: 'ARM and x86, one name for several images, and building for a processor you do not have.',
  sections: [
    {
      heading: 'Two languages of processors',
      html: `
<p>A compiled program speaks the language of one kind of processor. Today there are two important ones:</p>
<ul><li><b>amd64</b> (also x86-64): most servers and PCs with Intel or AMD</li><li><b>arm64</b>: Macs with Apple chips, the Raspberry Pi, and cheap, economical servers in the cloud such as AWS Graviton</li></ul>
<p>An image contains compiled programs. So an image from your Mac does not simply run on an amd64 server. The typical message is <code>exec format error</code>.</p>
`
    },
    {
      heading: 'A list behind the name',
      html: `
<p>The solution is a <b>manifest list</b>: behind the name <code>api:1.5</code> there is a list with one image for each processor. When a server pulls, it takes the right one by itself. The official images have always worked like that.</p>
`,
      examples: [
        { caption: 'Build for both and push the list', noRun: true, lang: 'bash', code: `docker buildx build --platform linux/amd64,linux/arm64 \\
  -t ghcr.io/harbour/api:1.5.0 --push .` }
      ]
    },
    {
      heading: 'Three ways to build for the other one',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>How</th><th>Speed</th></tr><tr><td><b>Emulation</b> (QEMU)</td><td>Your computer imitates the other processor. Works for everything</td><td>Slow, 5 to 20 times</td></tr><tr><td><b>Cross-compiling</b></td><td>The compiler runs natively and writes for the other one. Go and Rust can do that easily</td><td>Fast</td></tr><tr><td><b>Native runners</b></td><td>One machine of each kind, for example <code>ubuntu-24.04-arm</code> in GitHub Actions</td><td>Fast, some more configuration</td></tr></table></div>
`,
      examples: [
        { caption: 'Cross-compiling with Go', noRun: true, lang: 'dockerfile', code: `FROM --platform=$BUILDPLATFORM golang:1.27 AS build
ARG TARGETARCH
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 GOARCH=$TARGETARCH go build -o /server .

FROM gcr.io/distroless/static-debian13
COPY --from=build /server /server
CMD ["/server"]` }
      ],
      tip: 'If a container with an amd64 image runs on your Mac but is strangely slow, it is being emulated. Docker says so with a warning when it starts.'
    }
  ],
  exercises: [
    {
      id: 'platforms-1',
      title: 'One name for both docks',
      instructions: `<p>The café has a new, cheap ARM server beside the old one with Intel. Your image exists only for one of them.</p>
<ol><li>Look at which processors the published image supports: <code>docker buildx imagetools inspect ghcr.io/harbour/till:1.0.0</code>.</li><li>Log in: <code>echo $CR_PAT | docker login ghcr.io -u maya --password-stdin</code>.</li><li>Build the version <code>1.1.0</code> for <code>linux/amd64</code> and <code>linux/arm64</code>, and push it.</li></ol>`,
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
      world: function () { return {cwd: 'cafe', files: CAFE.api({ '.dockerignore': 'node_modules\n.git\n.env*\n' }), env: { CR_PAT: 'ghp_harbour' }}; },
      run: `echo $CR_PAT | docker login ghcr.io -u maya --password-stdin
docker build -t ghcr.io/harbour/till:1.0.0 --push .
docker logout ghcr.io`,
      goals: [
      { t: 'You looked at the published image', f: function (w, h) { return (h.ran(/imagetools inspect \S*till:1\.0\.0/)); } },
      { t: 'Version 1.1.0 is in the registry for both processors', f: function (w, h) { return (h.pushed('ghcr.io/harbour/till:1.1.0').arch.sort().join() === 'linux/amd64,linux/arm64'); } }
    ],
      hint: '<code>docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/harbour/till:1.1.0 --push .</code>',
      solution: { run: `docker buildx imagetools inspect ghcr.io/harbour/till:1.0.0
echo $CR_PAT | docker login ghcr.io -u maya --password-stdin
docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/harbour/till:1.1.0 --push .
docker buildx imagetools inspect ghcr.io/harbour/till:1.1.0` }
    }
  ],
  quiz: [
    { q: 'A container ends at once with <code>exec format error</code>. What is the most likely reason?', options: ['A typing mistake in the code', 'The image was built for another kind of processor', 'Too little memory', 'The port is taken'], answer: 1, explain: 'Built on a Mac, started on an Intel server: the classic case.' },
    { q: 'What is a manifest list?', options: ['A list of all files in the image', 'The Dockerfile in the registry', 'A list with one image per processor behind a single name', 'A list of the security holes'], answer: 2, explain: 'The server picks the right one when it pulls.' },
    { q: 'Why does cross-compiling beat emulation?', options: ['The result is smaller', 'The compiler runs natively at full speed and only writes for the other processor', 'It needs no source code', 'It works in every language without preparation'], answer: 1, explain: 'With emulation, each instruction of the compiler itself is translated.' }
  ],
  project:
  {
    id: 'platforms-p',
    title: 'A fast price checker',
    instructions: `<p>The small Go program in this folder is to run on both kinds of server. The Dockerfile works, but it emulates the other processor, and the image is almost a gigabyte.</p>
<ol><li>Let the first stage always run on <b>your</b> processor (<code>--platform=$BUILDPLATFORM</code>) and compile for <code>$TARGETARCH</code>, without C (<code>CGO_ENABLED=0</code>).</li><li>The second stage is <code>gcr.io/distroless/static-debian13</code> and contains only the program.</li><li>Build it for both processors and push it as <code>ghcr.io/harbour/price-check:1.0.0</code>. You are already logged in.</li></ol>`,
    kind: 'ops',
    files: {
    'Dockerfile': `FROM golang:1.27
WORKDIR /src
COPY . .
RUN go build -o /price-check .
CMD ["/price-check"]
`
  },
    open: ["Dockerfile"],
    boards: ["docker"],
    world: function () { return {cwd: 'price-check', files: { 'main.go': 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("prices are fine") }\n', 'go.mod': 'module harbour/price-check\n\ngo 1.27\n' }}; },
    run: `echo ghp_harbour | docker login ghcr.io -u maya --password-stdin`,
    goals: [
    { t: 'The image is in the registry for both processors', f: function (w, h) { return (h.pushed('ghcr.io/harbour/price-check:1.0.0').arch.length === 2); } },
    { t: 'It is smaller than 20 MB', f: function (w, h) { return (h.pushed('ghcr.io/harbour/price-check:1.0.0').size < 20); } },
    { t: 'Nothing was emulated', f: function (w, h) { return (!!h.pushed('ghcr.io/harbour/price-check:1.0.0') && !w.docker.lastBuild.steps.some(function (s) { return s.emulated; })); } }
  ],
    hint: 'The lesson contains almost the same Dockerfile. <code>ARG TARGETARCH</code> must stand in the stage that uses it.',
    solution: { files: {
    'Dockerfile': `FROM --platform=$BUILDPLATFORM golang:1.27 AS build
ARG TARGETARCH
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 GOARCH=$TARGETARCH go build -o /price-check .

FROM gcr.io/distroless/static-debian13
COPY --from=build /price-check /price-check
CMD ["/price-check"]
`
  }, run: `docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/harbour/price-check:1.0.0 --push .
docker buildx imagetools inspect ghcr.io/harbour/price-check:1.0.0` }
  }
});
