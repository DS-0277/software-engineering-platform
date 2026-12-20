(function () {
  window.LESSONS.push({
    id: 'docker-basics',
    title: 'Docker Basics',
    summary: 'The everyday container workflow with Docker: writing a Dockerfile, how each instruction makes a cached layer, building, tagging and pushing images to a registry, running containers with published ports and volumes, and describing several containers together with Compose.',
    sections: [
      {
        heading: 'The workflow',
        html: `
          <p>Docker made containers easy by wrapping the kernel features of Lesson 4 in a simple loop:</p>
          <ol>
            <li><b>Write</b> a <code>Dockerfile</code>: a recipe for the image.</li>
            <li><b>Build</b> it: <code>docker build -t shop:1.0 .</code></li>
            <li><b>Run</b> it: <code>docker run -p 8080:3000 shop:1.0</code></li>
            <li><b>Push</b> it to a <b>registry</b> (Docker Hub, GitHub Container Registry, a cloud registry) so servers and teammates can <b>pull</b> the exact same image.</li>
          </ol>
          <p>The promise: "it works on my machine" becomes "it works in this image", and the image runs the same on a laptop, a test server and production. Podman offers the same commands without a background daemon.</p>`
      },
      {
        heading: 'A Dockerfile, line by line',
        html: `
          <pre><code>FROM node:20-slim          # base image: Debian + Node.js
WORKDIR /app               # folder inside the image
COPY package*.json ./      # copy the dependency list first
RUN npm ci                 # install dependencies (a layer)
COPY . .                   # then copy the source code
EXPOSE 3000                # document the port the app uses
CMD ["node", "server.js"]  # what to run when a container starts</code></pre>
          <ul>
            <li><b>FROM</b> picks the base layers. Small bases (<code>-slim</code>, Alpine, distroless) mean smaller, safer images.</li>
            <li><b>RUN</b> runs a command at build time and saves the result as a new layer.</li>
            <li><b>COPY</b> puts files from your project into the image.</li>
            <li><b>CMD</b> is the start command; it runs each time a container starts, not at build time.</li>
          </ul>
          <p>A <code>.dockerignore</code> file keeps things like <code>node_modules</code>, <code>.git</code> and secret files out of the image.</p>`
      },
      {
        heading: 'Layers and the build cache',
        html: `
          <p>Each instruction makes a layer, and Docker <b>caches</b> layers. When you build again, it reuses every layer up to the first instruction whose inputs changed, then rebuilds everything after it.</p>
          <p>That is why the Dockerfile above copies <code>package.json</code> and installs dependencies <i>before</i> copying the source. Edit one line of <code>server.js</code> and only the last <code>COPY</code> reruns: a two-second build. Copy everything first and every code change reinstalls all dependencies: a two-minute build.</p>
          <p>Rule of thumb: put what changes <b>least</b> at the top and what changes <b>most</b> at the bottom. <b>Multi-stage builds</b> go further: compile in one big image, then copy only the finished program into a tiny final image.</p>`
      },
      {
        heading: 'Running containers: ports and volumes',
        html: `
          <p>Useful <code>docker run</code> options:</p>
          <table class="tbl">
            <tr><th>Option</th><th>Meaning</th></tr>
            <tr><td><code>-p 8080:3000</code></td><td><b>Publish</b> a port: host port 8080 forwards to the container\'s port 3000 (its own network namespace).</td></tr>
            <tr><td><code>-v data:/var/lib/db</code></td><td>Mount a named <b>volume</b> so the data survives when the container is removed.</td></tr>
            <tr><td><code>-v ./src:/app/src</code></td><td>A <b>bind mount</b>: share a host folder, handy while developing.</td></tr>
            <tr><td><code>-e KEY=value</code></td><td>Set an environment variable (configuration, not baked into the image).</td></tr>
            <tr><td><code>--memory 512m --cpus 1</code></td><td>Cgroup limits (Lesson 4).</td></tr>
            <tr><td><code>-d</code>, <code>--rm</code></td><td>Run in the background; delete the container when it stops.</td></tr>
          </table>
          <p>Day to day: <code>docker ps</code> lists running containers, <code>docker logs</code> shows their output, <code>docker exec -it NAME sh</code> opens a shell inside, <code>docker stop</code> stops one.</p>
          <p>Containers are meant to be <b>disposable</b>: never fix a running container by hand. Change the Dockerfile, build a new image, replace the container.</p>`
      },
      {
        heading: 'Compose: several containers together',
        html: `
          <p>Real apps are several pieces: a web app, a database, a cache. <b>Docker Compose</b> describes them in one <code>compose.yaml</code> file:</p>
          <pre><code>services:
  web:
    build: .
    ports: ["8080:3000"]
    environment:
      DB_HOST: db
    depends_on: [db]
  db:
    image: postgres:16
    volumes: ["dbdata:/var/lib/postgresql/data"]
volumes:
  dbdata:</code></pre>
          <p><code>docker compose up</code> builds and starts everything on a private network where each service can reach the others by name (<code>db</code>). <code>docker compose down</code> stops it all. A whole project\'s setup becomes one file in the repository.</p>`
      }
    ],
    mistakes: [
      'Copying all the source before installing dependencies, so every build reinstalls everything.',
      'Putting passwords or API keys into the image; anyone who pulls it can read them.',
      'Using the "latest" tag in production and not knowing which version is running.',
      'Keeping a database in a container without a volume.',
      'Fixing a running container by hand instead of rebuilding the image.'
    ],
    recap: [
      'Write a Dockerfile, build an image, run containers, push to a registry.',
      'FROM, WORKDIR, COPY, RUN, EXPOSE, CMD are the core instructions.',
      'Each instruction is a cached layer: order from least to most often changed.',
      '-p publishes ports, -v mounts volumes, -e sets configuration.',
      'Compose describes a multi-container app in one file.'
    ],
    exercises: [
      {
        id: 'dock-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the Dockerfile',
        instructions: '<p>Put these Python Dockerfile lines in the order that builds correctly and caches best.</p>',
        items: [
          'FROM python:3.12-slim',
          'WORKDIR /app',
          'COPY requirements.txt .',
          'RUN pip install -r requirements.txt',
          'COPY . .',
          'CMD ["python", "app.py"]'
        ],
        hint: 'Dependencies before source code; the start command last.'
      },
      {
        id: 'dock-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Where did the data go?',
        instructions: '<p>Sam runs <code>docker run -d --name db postgres:16</code>, adds a week of data, then runs <code>docker rm -f db</code> and starts a new one. The data is gone. What should Sam have done?</p>',
        options: [
          { text: 'Mounted a volume for the database folder, e.g. -v dbdata:/var/lib/postgresql/data', why: 'Correct. Volumes live outside the container\'s writable layer.' },
          { text: 'Used a bigger image', why: 'Image size has nothing to do with it.' },
          { text: 'Published port 5432', why: 'Ports control access, not storage.' },
          { text: 'Used docker stop instead of exec', why: 'Removing the container is what deleted the data.' }
        ],
        answer: 0,
        hint: 'What survives removing a container?'
      },
      {
        id: 'dock-code',
        title: 'Which layers rebuild?',
        instructions: `<p>A Dockerfile is a list of steps <code>{ cmd, inputs }</code>, where <code>inputs</code> lists the files the step depends on. Write <code>rebuilt(steps, changed)</code> returning the indexes of steps that must rebuild when the files in <code>changed</code> change: the first step whose inputs include a changed file, and every step after it.</p>`,
        starter: `function rebuilt(steps, changed) {
}

const steps = [
  { cmd: 'FROM node:20', inputs: [] },
  { cmd: 'COPY package.json', inputs: ['package.json'] },
  { cmd: 'RUN npm ci', inputs: [] },
  { cmd: 'COPY . .', inputs: ['package.json', 'server.js'] },
  { cmd: 'CMD node server.js', inputs: [] }
];
console.log(rebuilt(steps, ['server.js']));`,
        solution: `function rebuilt(steps, changed) {
  const first = steps.findIndex((s) => s.inputs.some((f) => changed.includes(f)));
  if (first === -1) return [];
  const out = [];
  for (let i = first; i < steps.length; i++) out.push(i);
  return out;
}

const steps = [
  { cmd: 'FROM node:20', inputs: [] },
  { cmd: 'COPY package.json', inputs: ['package.json'] },
  { cmd: 'RUN npm ci', inputs: [] },
  { cmd: 'COPY . .', inputs: ['package.json', 'server.js'] },
  { cmd: 'CMD node server.js', inputs: [] }
];
console.log(rebuilt(steps, ['server.js']));`,
        tests: `
          const steps = [
            { cmd: 'FROM node:20', inputs: [] },
            { cmd: 'COPY package.json', inputs: ['package.json'] },
            { cmd: 'RUN npm ci', inputs: [] },
            { cmd: 'COPY . .', inputs: ['package.json', 'server.js'] },
            { cmd: 'CMD node server.js', inputs: [] }
          ];
          test('code change', () => assertEqual(rebuilt(steps, ['server.js']).join(','), '3,4'));
          test('dependency change', () => assertEqual(rebuilt(steps, ['package.json']).join(','), '1,2,3,4'));
          test('nothing', () => assertEqual(rebuilt(steps, []).length, 0));
          test('unrelated file', () => assertEqual(rebuilt(steps, ['notes.txt']).length, 0));
        `,
        hint: 'Find the first step that uses a changed file; everything from there down rebuilds.'
      }
    ],
    quiz: [
      { q: 'Which Dockerfile instruction picks the base image?', options: ['RUN', 'FROM', 'CMD', 'EXPOSE'], answer: 1, explain: 'Always the first instruction.' },
      { q: 'When does CMD run?', options: ['At build time', 'Each time a container starts', 'When you push', 'Never'], answer: 1, explain: 'RUN is build time; CMD is start time.' },
      { q: 'Why copy package.json and install dependencies before copying the source?', options: ['It is required', 'So code edits reuse the cached dependency layer', 'To make the image bigger', 'For security'], answer: 1, explain: 'Least-changed first.' },
      { q: 'What does -p 8080:3000 do?', options: ['Limits CPU', 'Forwards host port 8080 to container port 3000', 'Sets 8080 processes', 'Mounts a folder'], answer: 1, explain: 'Host port first, container port second.' },
      { q: 'A registry is…', options: ['A Windows settings database', 'A server that stores and shares images', 'A CPU register', 'A log file'], answer: 1, explain: 'Docker Hub, GHCR, cloud registries.' },
      { q: 'Docker Compose is for…', options: ['Writing music', 'Describing and running several containers together', 'Compiling C', 'Partitioning disks'], answer: 1, explain: 'One file, one command.' }
    ],
    project: {
      id: 'dock-project',
      kind: 'decision',
      title: 'Containerise a small app',
      instructions: '<p>A team has a Python web app (Flask, a <code>requirements.txt</code>, listens on port 5000) that needs a PostgreSQL database and a Redis cache. New developers spend a day setting it up. Design the container setup.</p>',
      prompts: [
        { label: 'Dockerfile for the web app', rows: 7 },
        { label: 'compose.yaml services, ports and volumes', rows: 6 },
        { label: 'Where secrets and settings go', rows: 2 }
      ],
      checklist: [
        'Small base image',
        'requirements.txt copied and installed before the source',
        'A .dockerignore for .git, caches and secret files',
        'Database data in a named volume',
        'Secrets passed as environment variables or secrets, not in the image',
        'Pinned image versions, not latest'
      ],
      model: '<p><b>Dockerfile:</b> FROM python:3.12-slim; WORKDIR /app; COPY requirements.txt .; RUN pip install --no-cache-dir -r requirements.txt; COPY . .; EXPOSE 5000; CMD ["flask", "run", "--host=0.0.0.0"].</p><p><b>Compose:</b> web (build ., ports 5000:5000, depends_on db and cache), db (postgres:16, volume pgdata), cache (redis:7). Only the web port is published.</p><p><b>Secrets:</b> a .env file that is git-ignored, read by Compose; production uses the platform\'s secret store.</p>',
      hint: 'Start from the Dockerfile in this lesson and swap Node for Python.'
    }
  });
})();
