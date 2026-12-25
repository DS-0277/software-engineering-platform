window.LESSONS.push({
  id: 'container-hardening',
  title: 'Safer containers',
  summary: 'Take away what the program does not need: root, capabilities, writing, and above all the Docker socket.',
  sections: [
    {
      heading: 'If somebody gets in',
      html: `
<p>Assume that one day an attacker finds a hole in your program and can run commands in its container. How far do they get from there? This lesson makes that room as small and as bare as possible.</p>
`
    },
    {
      heading: 'Five locks',
      html: `
<div class="tbl"><table><tr><th>Lock</th><th>How</th><th>What it prevents</th></tr><tr><td><b>Not root</b></td><td><code>USER node</code>, <code>--user 1000</code></td><td>Changing the system in the container</td></tr><tr><td><b>Fewer capabilities</b></td><td><code>--cap-drop ALL</code></td><td>Even root in the container can then do hardly anything</td></tr><tr><td><b>No new rights</b></td><td><code>--security-opt no-new-privileges</code></td><td>Becoming root through <code>sudo</code> and similar programs</td></tr><tr><td><b>Read-only files</b></td><td><code>--read-only --tmpfs /tmp</code></td><td>Leaving tools behind, changing the program</td></tr><tr><td><b>Limits</b></td><td><code>--memory</code>, <code>--cpus</code>, <code>--pids-limit</code></td><td>Taking everything from the neighbours</td></tr></table></div>
<p><b>Capabilities</b> are the powers of root, cut into about 40 pieces: changing owners, opening ports below 1024, loading parts of the kernel. Docker takes most of them away from the start. A web service usually needs <b>none</b>.</p>
<p>In addition, a <b>seccomp</b> profile blocks dangerous system calls. It is active by default. Leave it on.</p>
`
    },
    {
      heading: 'Two things you should never do lightly',
      html: `
<ul><li><b><code>--privileged</code></b> switches off all protection. The container is then practically the server itself. It is needed for a few special tools, never for a web service.</li><li><b><code>-v /var/run/docker.sock:/var/run/docker.sock</code></b> gives the container control over Docker. Whoever has the socket starts a new, privileged container with the whole disk of the server in it. That is root, just with one step in between.</li></ul>
<p>If a tool in a container needs to know something about Docker, put a proxy in front of the socket that allows only reading.</p>
`,
      tip: 'Trivy and Docker Scout check images, <code>docker bench</code> checks the server and its settings. Both belong in a regular job, not in a one-time action.'
    }
  ],
  exercises: [
    {
      id: 'container-hardening-1',
      title: 'Lock it down',
      instructions: `<p>The API runs far too freely: as root, with all rights, writable. Start it again as <code>api</code>, with every lock from the lesson:</p>
<ul><li>as user <code>node</code>, without any capability, without the possibility of new rights</li><li>read-only, with a tmpfs at <code>/tmp</code></li><li>at most 256 MB of memory and 100 processes</li></ul>
<p>It must still answer at port 3000.</p>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker run -d --name api -p 3000:3000 --privileged --user root -v /var/run/docker.sock:/var/run/docker.sock -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/api:1.5.0`,
      goals: [
      { t: 'It runs as node, without capabilities and new rights', f: function (w, h) { return (h.ctr('api').user === 'node' && h.ctr('api').capDrop.map(String).join().toUpperCase() === 'ALL' && /no-new-privileges/.test(h.ctr('api').secopt.join()) && !h.ctr('api').privileged); } },
      { t: 'It is read-only, except for /tmp', f: function (w, h) { return (h.ctr('api').readonly && h.ctr('api').tmpfs.join() === '/tmp'); } },
      { t: 'It has limits for memory and processes', f: function (w, h) { return (h.ctr('api').mem > 200 && h.ctr('api').mem < 300 && h.ran(/docker run .*--pids-limit[ =]100/)); } },
      { t: 'The Docker socket is gone', f: function (w, h) { return (!!h.ctr('api').readonly && !h.ctr('api').mounts.some(function (m) { return /docker\.sock/.test(m.source); })); } },
      { t: 'It still answers', f: function (w, h) { return (!!h.ctr('api').readonly && h.http('http://localhost:3000/healthz').status === 200); } }
    ],
      hint: '<code>docker rm -f api</code>, then one long command. A backslash at the end of a line lets you go on in the next one.',
      solution: { run: `docker rm -f api
docker run -d --name api -p 3000:3000 --user node --cap-drop ALL --security-opt no-new-privileges --read-only --tmpfs /tmp --memory 256m --pids-limit 100 -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/api:1.5.0
sleep 2
curl localhost:3000/healthz
docker exec api sh -c 'echo x > /app/server.js'
docker exec api id` }
    }
  ],
  quiz: [
    { q: 'Why is access to <code>docker.sock</code> as powerful as root?', options: ['The file contains the password of root', 'With it, one can start a privileged container that contains the server\'s whole disk', 'It is not, reading is harmless', 'The socket belongs to root'], answer: 1, explain: 'That is why no ordinary service should ever get it.' },
    { q: 'A web service listens on port 3000. Which capabilities does it need?', options: ['All', '<code>NET_ADMIN</code>', 'Usually none', '<code>SYS_ADMIN</code>'], answer: 2, explain: 'Start with <code>--cap-drop ALL</code>, and add one back only if something demonstrably fails.' },
    { q: 'What do you gain from <code>--read-only</code>?', options: ['The container becomes faster', 'An attacker can neither change the program nor leave tools behind', 'The image becomes smaller', 'The data is encrypted'], answer: 1, explain: 'Give the program a tmpfs or a volume where it really has to write.' }
  ],
  project:
  {
    id: 'container-hardening-p',
    title: 'Hardened with Compose',
    instructions: `<p>Write the locks into the café's <code>compose.yaml</code>, so that nobody has to remember them:</p>
<ol><li><code>api</code>: <code>user: node</code>, <code>read_only: true</code>, <code>tmpfs: /tmp</code>, <code>cap_drop: [ALL]</code>, <code>security_opt: ["no-new-privileges:true"]</code>, and a memory limit of <code>256M</code> under <code>deploy.resources.limits</code>.</li><li>The password of the database comes from the file <code>db_password.txt</code>, as a <b>secret</b>: <code>POSTGRES_PASSWORD_FILE: /run/secrets/db_password</code>. No password is left in the environment of <code>db</code>.</li><li><code>db</code> is in an internal network <code>back</code>, <code>api</code> in <code>back</code> and <code>front</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'compose.yaml': `services:
  db:
    image: postgres:18
    ports:
      - "5432:5432"
    environment:
      POSTGRES_PASSWORD: sesame
  api:
    image: ghcr.io/harbour/api:1.5.0
    user: root
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
`
  },
    open: ["compose.yaml"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: { 'db_password.txt': 'sesame\n' }}; },
    goals: [
    { t: 'The API has all five locks', f: function (w, h) { return ((function () { var c = h.ctr('cafe-api-1'); return c.user === 'node' && c.readonly && c.tmpfs.join() === '/tmp' && c.capDrop.join() === 'ALL' && /no-new/.test(c.secopt.join()) && c.mem > 200 && c.mem < 300; })()); } },
    { t: 'The password comes from a secret', f: function (w, h) { return (/db_password/.test(h.yml('compose.yaml')[0].services.db.environment.POSTGRES_PASSWORD_FILE) && !h.yml('compose.yaml')[0].services.db.environment.POSTGRES_PASSWORD); } },
    { t: 'The database is locked away', f: function (w, h) { return ((h.yml('compose.yaml')[0].networks.back || {}).internal === true && !h.ctr('cafe-db-1').ports.length && h.ctr('cafe-db-1').nets.length === 1); } },
    { t: 'The menu still arrives', f: function (w, h) { return (h.ctr('cafe-api-1').readonly && h.http('http://localhost:3000/menu').status === 200); } }
  ],
    hint: 'A secret is declared twice: at the bottom of the file (<code>secrets: db_password: file: ./db_password.txt</code>), and at the service (<code>secrets: [db_password]</code>).',
    solution: { files: {
    'compose.yaml': `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
    networks: [back]
  api:
    image: ghcr.io/harbour/api:1.5.0
    user: node
    read_only: true
    tmpfs: /tmp
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    deploy:
      resources:
        limits:
          memory: 256M
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
    networks: [front, back]

networks:
  front:
  back:
    internal: true

secrets:
  db_password:
    file: ./db_password.txt
`
  }, run: `docker compose up -d
sleep 3
docker compose ps
curl localhost:3000/menu` }
  }
});
