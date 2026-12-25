window.LESSONS.push({
  id: 'docker-volumes',
  title: 'Data that survives',
  summary: 'Volumes, bind mounts and tmpfs, and how to make a backup that can really be restored.',
  sections: [
    {
      heading: 'The cabin is torn down, the warehouse stays',
      html: `
<p>Containers are replaced all the time: every update removes the old one and starts a new one. Whatever was in its writable layer is lost. Data that must survive therefore belongs <b>outside</b>.</p>
`
    },
    {
      heading: 'Three ways to attach storage',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Where it lies</th><th>Good for</th></tr><tr><td><b>Volume</b> <code>-v cafe-data:/var/lib/postgresql</code></td><td>Docker manages it</td><td>Databases, uploads. The normal case</td></tr><tr><td><b>Bind mount</b> <code>-v $PWD/src:/app/src</code></td><td>A folder of your computer</td><td>Developing, configuration files</td></tr><tr><td><b>tmpfs</b> <code>--tmpfs /tmp</code></td><td>In memory only</td><td>Temporary things, secrets that must not reach the disk</td></tr></table></div>
<p>Two traps:</p>
<ul><li>A volume <b>without a name</b> (<code>-v /data</code>) gets a long random one. Nobody finds it again later.</li><li>With a bind mount, the user numbers count. If the folder belongs to user 1000 and the program runs as 999, it may not write.</li></ul>
<p><code>:ro</code> at the end makes a mount read-only: <code>-v ./nginx.conf:/etc/nginx/nginx.conf:ro</code>.</p>
`,
      tip: 'From version 18 on, the official image of PostgreSQL wants its volume at <code>/var/lib/postgresql</code>, no longer at <code>/var/lib/postgresql/data</code>. With the old path, it refuses to start.'
    },
    {
      heading: 'A backup is only a backup once it has been restored',
      html: `
<p>For <b>files</b>, a short helper container packs the volume into an archive:</p>
<p>For a <b>running database</b>, that is not good enough: while you copy, it is writing, and the copy does not fit together. Databases have their own tool, for PostgreSQL <code>pg_dump</code>:</p>
`,
      examples: [
        { caption: 'Pack a volume into a file, and back', noRun: true, lang: 'bash', code: `docker run --rm -v uploads:/data:ro -v $PWD:/backup alpine \\
  tar czf /backup/uploads.tgz -C /data .
docker run --rm -v uploads-new:/data -v $PWD:/backup alpine \\
  tar xzf /backup/uploads.tgz -C /data` },
        { caption: 'A dump, and restoring it into a second database', noRun: true, lang: 'bash', code: `docker exec db pg_dump -U postgres cafe > cafe.sql
docker exec -i db-new psql -U postgres cafe < cafe.sql` }
      ]
    }
  ],
  exercises: [
    {
      id: 'docker-volumes-1',
      title: 'Orders that survive',
      instructions: `<p>The database container <code>db</code> was started without a volume. An update to a new container would delete all orders. Move it, without losing anything:</p>
<ol><li>Save the data: <code>docker exec db pg_dump -U postgres postgres &gt; cafe.sql</code>.</li><li>Remove the container <code>db</code>.</li><li>Start it again under the same name from <code>postgres:18</code>, with the password <code>sesame</code> (<code>POSTGRES_PASSWORD</code>) and the volume <code>cafe-data</code> in the right place.</li><li>Restore the data, and check it.</li><li>Now prove it: remove the container once more, start it with the same volume, and look for the orders <b>without</b> restoring.</li></ol>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker run -d --name db -e POSTGRES_PASSWORD=sesame postgres:18
sleep 4
docker exec db psql -U postgres -c "CREATE TABLE orders (id serial, item text)"
docker exec db psql -U postgres -c "INSERT INTO orders (item) VALUES ('Cinnamon bun'), ('Flat white'), ('Harbour soup')"`,
      goals: [
      { t: 'The database uses the volume', f: function (w, h) { return (h.ctr('db').mounts.some(function (m) { return m.type === 'volume' && m.source === 'cafe-data' && m.target === '/var/lib/postgresql'; })); } },
      { t: 'All three orders are there', f: function (w, h) { return ((h.ctr('db').proc.tables.orders || []).length === 3); }, keep: true },
      { t: 'They survived a container', f: function (w, h) { return (w.log.filter(function (l) { return /^docker rm .*db|^docker (container )?rm/.test(l.line) && !l.code; }).length >= 2); } }
    ],
      hint: '<code>docker rm -f db</code>, then <code>docker run -d --name db -e POSTGRES_PASSWORD=sesame -v cafe-data:/var/lib/postgresql postgres:18</code>. Wait a few seconds before you restore: <code>docker exec -i db psql -U postgres &lt; cafe.sql</code>.',
      solution: { run: `docker exec db pg_dump -U postgres postgres > cafe.sql
cat cafe.sql
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=sesame -v cafe-data:/var/lib/postgresql postgres:18
sleep 5
docker exec -i db psql -U postgres < cafe.sql
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=sesame -v cafe-data:/var/lib/postgresql postgres:18
sleep 5
docker exec db psql -U postgres -c "SELECT * FROM orders"` }
    }
  ],
  quiz: [
    { q: 'What does <code>docker rm</code> do to a named volume?', options: ['Nothing. It stays until you delete it with <code>docker volume rm</code>', 'It is deleted as well', 'It is emptied', 'It moves into the image'], answer: 0, explain: 'That is exactly the point of a volume.' },
    { q: 'Why is copying the files of a running database not a good backup?', options: ['Copying is too slow', 'The database is writing meanwhile, so the copied files do not fit together', 'Files cannot be copied from a volume', 'It is forbidden'], answer: 1, explain: '<code>pg_dump</code> gives a consistent picture of one moment.' },
    { q: 'When is a bind mount the better choice?', options: ['For the database in production', 'For source code that you change while the container is running', 'For passwords', 'Never'], answer: 1, explain: 'A volume belongs to Docker, a bind mount is your own folder.' }
  ],
  project:
  {
    id: 'docker-volumes-p',
    title: 'The lost uploads',
    instructions: `<p>The container <code>gallery</code> stores uploaded photos in a volume without a name. Somebody wants to update it. Before that:</p>
<ol><li>Find the name of the volume with <code>docker inspect gallery</code>.</li><li>Pack its content into <code>photos.tgz</code> in this folder, with a helper container.</li><li>Unpack the archive into a new volume called <code>photos</code>.</li><li>Replace <code>gallery</code> by a new container of the same name, from <code>ghcr.io/harbour/web:2.0.0</code>, with the volume <code>photos</code> at <code>/data</code>, <b>read-only</b>.</li></ol>`,
    kind: 'ops',
    boards: ["docker"],
    world: function () { return {cwd: 'cafe'}; },
    run: `docker run -d --name gallery -v /data ghcr.io/harbour/web:1.5.0
docker exec gallery sh -c 'echo sunset over the pier > /data/sunset.jpg'
docker exec gallery sh -c 'echo first bun of the day > /data/bun.jpg'`,
    goals: [
    { t: 'The archive contains both photos', f: function (w, h) { return (/sunset\.jpg/.test(h.file('photos.tgz')) && /bun\.jpg/.test(h.file('photos.tgz'))); } },
    { t: 'The volume <code>photos</code> contains them, too', f: function (w, h) { return (!!w.docker.volumes.photos && ['/sunset.jpg', '/bun.jpg'].every(function (f) { return !!w.docker.volumes.photos.files[f]; })); } },
    { t: 'The new gallery uses it, read-only', f: function (w, h) { return (/web:2\.0\.0/.test(h.ctr('gallery').ref) && h.ctr('gallery').mounts.some(function (m) { return m.source === 'photos' && m.target === '/data' && !!m.ro; })); } }
  ],
    hint: 'The name is in <code>Mounts</code>: <code>docker inspect gallery --format \'{{(index .Mounts 0).Source}}\'</code>, or read it from the full output. You can also use <code>docker run --volumes-from gallery …</code>, which attaches the same volumes.',
    solution: { run: `V=$(docker inspect gallery | grep '"Source"' | cut -d'"' -f4)
echo $V
docker run --rm -v $V:/data:ro -v $PWD:/backup alpine tar czf /backup/photos.tgz -C /data .
tar tzf photos.tgz
docker run --rm -v photos:/data -v $PWD:/backup alpine tar xzf /backup/photos.tgz -C /data
docker rm -f gallery
docker run -d --name gallery -v photos:/data:ro ghcr.io/harbour/web:2.0.0
docker exec gallery cat /data/sunset.jpg` }
  }
});
