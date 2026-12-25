window.LESSONS.push({
  id: 'container-lifecycle',
  title: 'The container lifecycle',
  summary: 'run, stop, exec, logs, and who starts a container again when it falls over.',
  sections: [
    {
      heading: 'From image to process and back',
      html: `
<p>An image is a recipe, a container is a dish made from it. You can make any number of dishes from one recipe, and each has a life of its own:</p>
<div class="tbl"><table><tr><th>State</th><th>How it gets there</th></tr><tr><td><b>created</b></td><td><code>docker create</code>: everything is ready, nothing runs</td></tr><tr><td><b>running</b></td><td><code>docker start</code>, or <code>docker run</code> for both at once</td></tr><tr><td><b>exited</b></td><td>The main process has ended, or <code>docker stop</code></td></tr><tr><td>gone</td><td><code>docker rm</code>. Now the writable layer is deleted, too</td></tr></table></div>
<p>A container that has ended is <b>still there</b>, with its log and its files. That is useful for finding out what happened, and it fills the disk if nobody cleans up. For short jobs, use <code>--rm</code>.</p>
`
    },
    {
      heading: 'The ten commands',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>For what</th></tr><tr><td><code>docker run -d --name api -p 3000:3000 IMAGE</code></td><td>Start in the background, with a name and a port</td></tr><tr><td><code>docker ps</code>, <code>docker ps -a</code></td><td>What is running, and what has ended</td></tr><tr><td><code>docker logs -f --tail 50 api</code></td><td>Read the outputs, and follow them</td></tr><tr><td><code>docker exec -it api sh</code></td><td>A shell in the running container</td></tr><tr><td><code>docker stop api</code>, <code>docker rm api</code></td><td>End politely, then remove</td></tr><tr><td><code>docker rm -f api</code></td><td>Both at once, impolitely</td></tr><tr><td><code>docker inspect api</code></td><td>Everything Docker knows, as JSON</td></tr><tr><td><code>docker stats</code></td><td>Memory and CPU, live</td></tr><tr><td><code>docker cp api:/app/x.log .</code></td><td>Copy files out or in</td></tr><tr><td><code>docker port api</code></td><td>Which port leads where</td></tr></table></div>
`
    },
    {
      heading: 'Where do the logs come from?',
      html: `
<p>Docker records what the program writes to its <b>standard output</b> and its <b>error output</b>. So a program in a container does not write a log file. It simply prints.</p>
<p>The recording is a file on the server, and by default it grows <b>without end</b>. Limit it, for all containers together, in <code>/etc/docker/daemon.json</code>:</p>
`,
      examples: [
        { caption: 'At most three files of 10 MB per container', noRun: true, lang: 'json', code: `{
  "log-driver": "local",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}` }
      ]
    },
    {
      heading: 'Who starts it again?',
      html: `
<div class="tbl"><table><tr><th><code>--restart</code></th><th>What happens</th></tr><tr><td><code>no</code></td><td>Nothing. The default</td></tr><tr><td><code>on-failure:5</code></td><td>Again after an error, at most five times</td></tr><tr><td><code>unless-stopped</code></td><td>Always again, also after a restart of the server, unless <b>you</b> stopped it</td></tr><tr><td><code>always</code></td><td>Like that, but after a restart of the server even if you had stopped it</td></tr></table></div>
<p>Between the attempts, Docker waits longer each time. A restart helps against rare accidents. Against a mistake in the program it only makes noise: then <code>docker ps</code> shows <code>Restarting</code> again and again.</p>
`,
      tip: 'The exit code tells the first half of the story: 0 means finished, 1 an error of the program, 126 and 127 "cannot be started" and "not found", 137 killed, 143 ended by TERM.'
    }
  ],
  exercises: [
    {
      id: 'container-lifecycle-1',
      title: 'Three containers, three endings',
      instructions: `<p>Three containers have ended. Find out why, and write the matching letter behind each name in <code>answers.txt</code>:</p>
<ul><li><code>a</code> it finished its work normally</li><li><code>b</code> it was killed because it used too much memory</li><li><code>c</code> a setting was missing</li></ul>`,
      kind: 'ops',
      open: ["answers.txt"],
      boards: ["docker"],
      world: function () { return {cwd: 'cafe', files: { 'answers.txt': 'one: \ntwo: \nthree: \n' }}; },
      run: `docker run -d --name one --memory 100m -e DATABASE_URL=postgres://db/cafe ghcr.io/harbour/api:1.9.0
docker run -d --name two ghcr.io/harbour/api:1.5.0
docker run -d --name three alpine sh -c 'echo counted 240 orders'
sleep 15`,
      goals: [
      { t: 'The first', f: function (w, h) { return (/^one: *b\s*$/m.test(h.file('answers.txt'))); } },
      { t: 'The second', f: function (w, h) { return (/^two: *c\s*$/m.test(h.file('answers.txt'))); } },
      { t: 'The third', f: function (w, h) { return (/^three: *a\s*$/m.test(h.file('answers.txt'))); } }
    ],
      hint: '<code>docker ps -a</code> shows the exit codes. <code>docker inspect one --format \'{{.State.OOMKilled}}\'</code> answers the question about memory, and <code>docker logs two</code> the one about the setting.',
      solution: { files: {
      'answers.txt': `one: b
two: c
three: a
`
    }, run: `docker ps -a
docker inspect one --format '{{.State.ExitCode}} {{.State.OOMKilled}}'
docker logs two
docker logs three` }
    }
  ],
  quiz: [
    { q: 'What happens to the files a program has written when its container is <b>stopped</b>?', options: ['They are deleted', 'They are still there until the container is removed', 'They move into the image', 'They are copied to your folder'], answer: 1, explain: '<code>docker rm</code> deletes the writable layer. <code>docker stop</code> does not.' },
    { q: 'Where should a program in a container write its log?', options: ['Into a file in <code>/var/log</code>', 'To the standard output', 'Into the image', 'By email'], answer: 1, explain: 'Docker, Compose and Kubernetes collect what the program prints.' },
    { q: 'After an update of the server, a container should run again by itself, except when somebody stopped it on purpose. Which setting fits?', options: ['<code>no</code>', '<code>on-failure</code>', '<code>unless-stopped</code>', '<code>always</code>'], answer: 2, explain: '<code>always</code> would also bring back what was stopped on purpose.' }
  ],
  project:
  {
    id: 'container-lifecycle-p',
    title: 'A well-behaved service',
    instructions: `<p>Start the café's API as you would leave it on a server for a year. The container is called <code>api</code> and comes from <code>ghcr.io/harbour/api:1.5.0</code>:</p>
<ul><li>reachable at port 80 of the machine (inside, the API listens on 3000)</li><li>starts again by itself, unless somebody stops it</li><li>at most 256 megabytes of memory</li><li>the setting <code>DATABASE_URL=postgres://db/cafe</code> comes from the file <code>api.env</code>, not from the command line</li></ul>`,
    kind: 'ops',
    open: ["api.env"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: { 'api.env': '# settings of the API\n' }}; },
    goals: [
    { t: 'It answers at port 80', f: function (w, h) { return (h.http('http://localhost/healthz').status === 200); } },
    { t: 'It starts again by itself', f: function (w, h) { return (h.ctr('api').restart === 'unless-stopped'); } },
    { t: 'Its memory is limited', f: function (w, h) { return (Math.round(h.ctr('api').mem) === 256 || Math.round(h.ctr('api').mem) === 268); } },
    { t: 'The setting comes from the file', f: function (w, h) { return (/^DATABASE_URL=postgres:\/\/db\/cafe/m.test(h.file('api.env')) && h.ran(/docker run .*--env-file[ =]\S*api\.env/) && !!h.ctr('api').env.DATABASE_URL); } }
  ],
    hint: '<code>-p 80:3000</code>: first the port of the machine, then the one in the container. Limits: <code>--memory 256m</code>.',
    solution: { files: {
    'api.env': `# settings of the API
DATABASE_URL=postgres://db/cafe
`
  }, run: `docker run -d --name api -p 80:3000 --restart unless-stopped --memory 256m --env-file api.env ghcr.io/harbour/api:1.5.0
sleep 2
curl localhost/healthz
docker ps` }
  }
});
