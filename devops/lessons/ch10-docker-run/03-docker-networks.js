window.LESSONS.push({
  id: 'docker-networks',
  title: 'Container networking',
  summary: 'Bridges, names instead of addresses, published ports, and walls between containers.',
  sections: [
    {
      heading: 'A small network of its own',
      html: `
<p>Each container has its own network card and its own address. Docker connects them with a <b>bridge</b>, a virtual switch, just like the cable you laid in lesson 8.2.</p>
`
    },
    {
      heading: 'Names only on your own bridges',
      html: `
<p>There is a bridge from the start, called <code>bridge</code>. On it, containers know each other only by address, and addresses change with every start. On a network <b>you</b> create, Docker also runs a small name server. There, the name of the container is its address:</p>
<p>So: always create a network of your own.</p>
`,
      examples: [
        { caption: 'The API finds the database under the name db', noRun: true, lang: 'bash', code: `docker network create cafe
docker run -d --name db  --network cafe -e POSTGRES_PASSWORD=sesame postgres:18
docker run -d --name api --network cafe \\
  -e DATABASE_URL=postgres://postgres:sesame@db/postgres ghcr.io/harbour/api:1.5.0` }
      ]
    },
    {
      heading: 'Inside and outside',
      html: `
<div class="tbl"><table><tr><th>What you want</th><th>How</th></tr><tr><td>Containers reach each other</td><td>Same network. No <code>-p</code> needed</td></tr><tr><td>Guests from outside reach a container</td><td><code>-p 80:3000</code></td></tr><tr><td>Only your own computer may reach it</td><td><code>-p 127.0.0.1:5432:5432</code></td></tr><tr><td>A container reaches a program on your computer</td><td>The name <code>host.docker.internal</code></td></tr></table></div>
<p><b><code>localhost</code> in a container means the container itself</b>, not your computer and not its neighbour. That is the most common mistake of all.</p>
`
    },
    {
      heading: 'Published means published',
      html: `
<p><code>-p 5432:5432</code> opens the port to <b>everybody</b> who can reach the server. Docker writes its own rules into the firewall, and they come <b>before</b> those of simple tools such as <code>ufw</code>. Many databases stood open on the internet for this reason. A database needs no <code>-p</code> at all: the API is on the same network.</p>
`
    },
    {
      heading: 'Walls',
      html: `
<p>A container can be in several networks. The proxy is in <code>front</code>, the database in <code>back</code>, the API in both. Then the proxy cannot even see the database. With <code>docker network create --internal back</code>, containers there also have no way to the internet.</p>
`,
      tip: 'If a container has no tools for looking around, start one next to it that has them: <code>docker run --rm -it --network cafe nicolaka/netshoot</code>.'
    }
  ],
  exercises: [
    {
      id: 'docker-networks-1',
      title: 'Why can the API not find the database?',
      instructions: `<p>Both containers are running, but <code>curl localhost:3000/menu</code> answers with an error. Find the reason in the log of <code>api</code>.</p>
<ol><li>Create the network <code>cafe</code>.</li><li>Bring both containers into it: either <code>docker network connect</code>, or remove and start again.</li><li>The menu must arrive.</li></ol>`,
      kind: 'ops',
      boards: ["docker"],
      world: function () { return {cwd: 'cafe'}; },
      run: `docker run -d --name db -e POSTGRES_PASSWORD=sesame postgres:18
docker run -d --name api -p 3000:3000 -e DATABASE_URL=postgres://postgres:sesame@db/postgres ghcr.io/harbour/api:1.5.0
sleep 4
curl -s localhost:3000/menu`,
      goals: [
      { t: 'You read the log of the API', f: function (w, h) { return (h.ran(/docker logs .*api/)); } },
      { t: 'Both are in the network <code>cafe</code>', f: function (w, h) { return (h.ctr('api').nets.indexOf('cafe') >= 0 && h.ctr('db').nets.indexOf('cafe') >= 0); } },
      { t: 'The menu arrives', f: function (w, h) { return (h.http('http://localhost:3000/menu').status === 200); } }
    ],
      hint: '<code>docker network connect cafe db</code> works while the container is running. <code>docker run --rm --network cafe alpine nslookup db</code> checks the name.',
      solution: { run: `docker logs api
docker network create cafe
docker network connect cafe db
docker network connect cafe api
docker run --rm --network cafe alpine nslookup db
curl localhost:3000/menu` }
    }
  ],
  quiz: [
    { q: 'In the container <code>api</code>, the address of the database is <code>localhost:5432</code>. Why does that fail?', options: ['The port is wrong', '<code>localhost</code> is the container of the API itself, and no database runs there', 'Databases do not allow localhost', 'The password is missing'], answer: 1, explain: 'Use the name of the other container.' },
    { q: 'Which containers can reach each other by name?', options: ['All of them, always', 'Only those with <code>-p</code>', 'Those that share a network created by you', 'Only those from the same image'], answer: 2, explain: 'The default bridge has no name server.' },
    { q: 'What does <code>-p 127.0.0.1:5432:5432</code> change compared with <code>-p 5432:5432</code>?', options: ['The speed', 'Nothing', 'Only the computer itself can reach the port, not the whole network', 'The container gets another address'], answer: 2, explain: 'Without an address in front, the port is open to everybody.' }
  ],
  project:
  {
    id: 'docker-networks-p',
    title: 'Front and back',
    instructions: `<p>Build the café with two networks:</p>
<ul><li><code>front</code> and <code>back</code>. The network <code>back</code> is <b>internal</b>.</li><li><code>db</code> (<code>postgres:18</code>, password <code>sesame</code>) only in <code>back</code>, without a published port.</li><li><code>api</code> (<code>ghcr.io/harbour/api:1.5.0</code>) in both, with the right <code>DATABASE_URL</code>, without a published port.</li><li><code>web</code> (<code>ghcr.io/harbour/web:2.0.0</code>) only in <code>front</code>, reachable at port 8080.</li></ul>
<p>In the end, <code>web</code> reaches the API, but not the database.</p>`,
    kind: 'ops',
    boards: ["docker"],
    world: function () { return {cwd: 'cafe'}; },
    goals: [
    { t: 'The networks are right', f: function (w, h) { return (!!w.docker.networks.front && !!w.docker.networks.back && !!w.docker.networks.back.internal); } },
    { t: 'The database is only in the back and has no open port', f: function (w, h) { return (h.ctr('db').nets.join() === 'back' && !h.ctr('db').ports.length && h.up('db')); } },
    { t: 'The website is only in the front, at port 8080', f: function (w, h) { return (h.ctr('web').nets.join() === 'front' && h.http('http://localhost:8080/').status === 200); } },
    { t: 'The API is in both and reaches the database', f: function (w, h) { return (h.ctr('api').nets.slice().sort().join() === 'back,front' && h.sh('docker run --rm --network front curlimages/curl -s http://api:3000/menu').out.indexOf('Flat white') > 0); } },
    { t: 'From the front, the database cannot be seen', f: function (w, h) { return (h.up('db') && h.up('web') && !/Address: +\d+\.\d+\.\d+\.\d+\n/.test(h.sh('docker run --rm --network front alpine nslookup db').out.split('NXDOMAIN')[0].replace('127.0.0.11', ''))); } }
  ],
    hint: '<code>docker run</code> accepts one <code>--network</code>. The second one comes with <code>docker network connect front api</code>.',
    solution: { run: `docker network create front
docker network create --internal back
docker run -d --name db --network back -e POSTGRES_PASSWORD=sesame postgres:18
docker run -d --name api --network back -e DATABASE_URL=postgres://postgres:sesame@db/postgres ghcr.io/harbour/api:1.5.0
docker network connect front api
docker run -d --name web --network front -p 8080:8080 ghcr.io/harbour/web:2.0.0
sleep 4
docker run --rm --network front curlimages/curl -s http://api:3000/menu
docker run --rm --network front alpine nslookup db
docker ps` }
  }
});
