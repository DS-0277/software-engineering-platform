window.LESSONS.push({
  id: 'docker-break-fix',
  title: 'Break-fix set',
  summary: 'Five containers that do not behave: five tickets from an ordinary week.',
  sections: [
    {
      heading: 'The same five questions every time',
      html: `
<p>When a container does not behave, go through these questions in this order. You will find most faults within five minutes:</p>
<ol><li><b>Is it running?</b> <code>docker ps -a</code>: state, exit code, how long ago</li><li><b>What does it say?</b> <code>docker logs NAME</code></li><li><b>How was it started?</b> <code>docker inspect NAME</code>: command, settings, mounts, networks, limits</li><li><b>What does it see from the inside?</b> <code>docker exec NAME …</code>: names, files, ports</li><li><b>What has changed since it last worked?</b> Tag, setting, server</li></ol>
`
    },
    {
      heading: 'The tickets',
      html: `
<p>Each console contains one broken situation. Repair it so that it works, not only the symptom. The hint shows the direction, the solution the whole way.</p>
`,
      tip: 'Change only one thing at a time, and check after each change. If you change three things and it works, you do not know why.'
    }
  ],
  exercises: [
    {
      id: 'docker-break-fix-1',
      title: 'Ticket 1: "The website cannot be reached"',
      instructions: `<p>"The container is running, but <code>curl localhost:8080</code> gives nothing." Repair it: the website <code>web</code> must answer at port 8080.</p>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker run -d --name web -p 8080:80 ghcr.io/harbour/web:2.0.0`,
      goals: [
      { t: 'The website answers at port 8080', f: function (w, h) { return (h.http('http://localhost:8080/').status === 200); } },
      { t: 'It is still the container web from the same image', f: function (w, h) { return (h.up('web') && /web:2\.0\.0/.test(h.ctr('web').ref)); }, keep: true }
    ],
      hint: 'On which port does the program listen <b>inside</b>? <code>docker ps</code> or <code>docker inspect</code> shows the port the image names. After the colon comes the port in the container.',
      solution: { run: `curl localhost:8080
docker ps
docker rm -f web
docker run -d --name web -p 8080:8080 ghcr.io/harbour/web:2.0.0
curl localhost:8080` }
    },
    {
      id: 'docker-break-fix-2',
      title: 'Ticket 2: "It keeps restarting"',
      instructions: `<p>"The API starts, dies, starts, dies." The container <code>api</code> belongs in the network <code>cafe</code>, together with <code>db</code>, and must answer at port 3000 with the menu. The password of the database is <code>sesame</code>.</p>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker network create cafe
docker run -d --name db --network cafe -e POSTGRES_PASSWORD=sesame postgres:18
docker run -d --name api --network cafe -p 3000:3000 --restart always -e DATABASE_URI=postgres://postgres:sesame@db/postgres ghcr.io/harbour/api:1.5.0
sleep 12`,
      goals: [
      { t: 'The API has run for a while without a restart', f: function (w, h) { return (h.up('api') && h.ctr('api').restarts === 0); } },
      { t: 'The menu arrives', f: function (w, h) { return (h.http('http://localhost:3000/menu').status === 200); } },
      { t: 'It still starts again by itself after an accident', f: function (w, h) { return (/always|unless-stopped/.test(h.ctr('api').restart) && h.up('api')); }, keep: true }
    ],
      hint: '<code>docker logs api</code> names the missing setting. Compare it letter by letter with the one in <code>docker inspect api</code>.',
      solution: { run: `docker ps
docker logs --tail 3 api
docker rm -f api
docker run -d --name api --network cafe -p 3000:3000 --restart always -e DATABASE_URL=postgres://postgres:sesame@db/postgres ghcr.io/harbour/api:1.5.0
sleep 2
curl localhost:3000/menu` }
    },
    {
      id: 'docker-break-fix-3',
      title: 'Ticket 3: "After the update, all orders are gone"',
      instructions: `<p>"We only wanted to go from postgres 18 to a fresh container." The new container <code>db</code> is empty. The old data still exists, but where? Bring it back: <code>db</code> must show the two orders again.</p>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker run -d --name db -e POSTGRES_PASSWORD=sesame -v cafe_data:/var/lib/postgresql postgres:18
sleep 4
docker exec db psql -U postgres -c "CREATE TABLE orders (id serial, item text)"
docker exec db psql -U postgres -c "INSERT INTO orders (item) VALUES ('Cinnamon bun'), ('Flat white')"
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=sesame -v cafe-data:/var/lib/postgresql postgres:18
sleep 4`,
      goals: [
      { t: 'The database shows both orders', f: function (w, h) { return (h.up('db') && (h.ctr('db').proc.tables.orders || []).length === 2); } },
      { t: 'It uses the volume with the data', f: function (w, h) { return (h.ctr('db').mounts.some(function (m) { return m.source === 'cafe_data'; })); } }
    ],
      done: 'A volume that does not exist is simply created, without a warning. That is why one wrong character looks like lost data.',
      hint: '<code>docker volume ls</code>. Look very closely at the names.',
      solution: { run: `docker volume ls
docker inspect db | grep Source
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=sesame -v cafe_data:/var/lib/postgresql postgres:18
sleep 4
docker exec db psql -U postgres -c "SELECT * FROM orders"` }
    },
    {
      id: 'docker-break-fix-4',
      title: 'Ticket 4: "Every few minutes, open orders are lost"',
      instructions: `<p>"<code>docker ps</code> always says the API has been up for only a short time." Find out why the container <code>api</code> is being ended, and change it so that it runs through, still with a limit. It needs up to 200 MB.</p>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker run -d --name api -p 3000:3000 --restart always --memory 50m -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/api:1.5.0
sleep 20`,
      goals: [
      { t: 'The API is running without restarts', f: function (w, h) { return (h.up('api') && h.ctr('api').restarts === 0 && h.ctr('api').state === 'running'); } },
      { t: 'It has a limit, but a sufficient one', f: function (w, h) { return (h.ctr('api').mem >= 200 && h.ctr('api').mem <= 1100); } }
    ],
      hint: '<code>docker inspect api --format \'{{.State.OOMKilled}} {{.RestartCount}}\'</code>. Then start it again with a higher <code>--memory</code>.',
      solution: { run: `docker ps
docker inspect api --format '{{.State.ExitCode}} {{.State.OOMKilled}} {{.RestartCount}}'
docker rm -f api
docker run -d --name api -p 3000:3000 --restart always --memory 256m -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/api:1.5.0
sleep 10
docker stats --no-stream` }
    },
    {
      id: 'docker-break-fix-5',
      title: 'Ticket 5: "Compose says everything is fine"',
      instructions: `<p>"All containers are up, but the API answers every request for the menu with error 500." Repair the <code>compose.yaml</code> and apply it.</p>`,
      kind: 'ops',
      files: {
      'compose.yaml': `services:
  api:
    image: ghcr.io/harbour/api:1.5.0
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@localhost/postgres
    networks: [front]
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
    networks: [back]

networks:
  front:
  back:
`
    },
      open: ["compose.yaml"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker compose up -d
sleep 3
curl -s localhost:3000/menu`,
      goals: [
      { t: 'The menu arrives', f: function (w, h) { return (h.http('http://localhost:3000/menu').status === 200); } },
      { t: 'The API looks for the database under its name', f: function (w, h) { return (/@db(:5432)?\//.test(h.yml('compose.yaml')[0].services.api.environment.DATABASE_URL)); } },
      { t: 'The database is still not in the front', f: function (w, h) { return (!!h.http('http://localhost:3000/menu').body && h.yml('compose.yaml')[0].services.db.networks.indexOf('front') < 0 && h.http('http://localhost:3000/menu').status === 200); } }
    ],
      hint: 'There are two faults, and the second one appears only after the first is repaired. What does <code>localhost</code> mean in a container? And which network do both share?',
      solution: { files: {
      'compose.yaml': `services:
  api:
    image: ghcr.io/harbour/api:1.5.0
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
    networks: [front, back]
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
    networks: [back]

networks:
  front:
  back:
`
    }, run: `docker compose logs api
docker compose up -d
sleep 2
curl localhost:3000/menu` }
    }
  ],
  quiz: [
    { q: '<code>docker ps</code> shows "Restarting (1) 5 seconds ago". What do you look at first?', options: ['The network', 'The log: the program ends by itself with an error', 'The size of the image', 'The version of Docker'], answer: 1, explain: 'The exit code 1 comes from the program, and it usually says why.' },
    { q: '"Connection refused" and "connection timed out": what is the difference?', options: ['None', 'Refused: something answered, but nobody listens on the port. Timed out: no answer at all', 'Refused is a matter of passwords', 'Timed out means the program is too slow'], answer: 1, explain: 'The first points to the program or the port, the second to the network or a firewall.' },
    { q: 'Data seems to be lost after an update. What do you do first?', options: ['Create the tables again', 'Restore the newest backup over it', 'Look for the old volume and touch nothing until it is found', 'Run <code>docker system prune</code>'], answer: 2, explain: 'As long as nobody cleans up, the old volume is most likely still there.' }
  ],
  project:
  {
    id: 'docker-break-fix-p',
    title: 'A card for the wall',
    instructions: `<p>Write the café's own help card for "my container does not work", from your experience with the five tickets.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The first three commands, always the same |', placeholder: '', rows: 4 }, { label: 'Symptom and most likely cause, at least five lines', placeholder: '"Runs, but cannot be reached: …"', rows: 4 }, { label: 'What one should never do in a hurry |', placeholder: '', rows: 4 }],
    checklist: ['The first commands only look and change nothing', 'Exit code 137 and a missing setting both appear', 'Deleting volumes is on the list of forbidden things'],
    model: `<p><b>First:</b> <code>docker ps -a</code>, <code>docker logs --tail 50 NAME</code>, <code>docker inspect NAME</code>.</p>
<p><b>Symptoms:</b></p>
<ul><li>Runs, but cannot be reached: wrong port after the colon, or the program listens only on 127.0.0.1.</li><li>Restarts again and again: read the log, usually a setting is missing.</li><li>Code 137: too little memory, or a leak.</li><li>"ENOTFOUND db": not in the same network, or the name is wrong.</li><li>Data gone: another volume name.</li><li>Stops only after ten seconds: the signal does not reach the program.</li></ul>
<p><b>Never in a hurry:</b> <code>docker system prune --volumes</code>, <code>docker compose down -v</code>, and <code>--privileged</code> "just to try".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
