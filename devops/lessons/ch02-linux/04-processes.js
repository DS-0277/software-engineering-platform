window.LESSONS.push({
  id: 'processes',
  title: 'Processes and signals',
  summary: 'What runs on a server, how to stop it politely, and what the first process is for.',
  sections: [
    {
      heading: 'What is a process?',
      html: `
<p>A program on the disk is a recipe. A <b>process</b> is the cooking: a running copy of the program, with its own memory and a number, the <b>PID</b>.</p>
<p>Every process is started by another one, its <b>parent</b>. So all processes form a family tree. At the top stands <b>PID 1</b>, the first process the system starts. On a normal server that is <code>systemd</code>.</p>
<div class="tbl"><table><tr><th>Command</th><th>Shows</th></tr><tr><td><code>ps aux</code></td><td>All processes, with user, CPU and memory</td></tr><tr><td><code>pstree -p</code></td><td>The family tree</td></tr><tr><td><code>top</code></td><td>A live view. Leave with <code>q</code></td></tr><tr><td><code>pgrep -a node</code></td><td>The PIDs of matching processes</td></tr></table></div>
`
    },
    {
      heading: 'Exit codes',
      html: `
<p>When a process ends, it leaves a number behind: its <b>exit code</b>. Zero means success. Anything else means that something went wrong. The shell keeps the last one in <code>$?</code>.</p>
<p>Automation is built on this small number. A pipeline knows that the tests failed because the test program ended with 1. You will also meet these codes from now on:</p>
<div class="tbl"><table><tr><th>Code</th><th>Usual meaning</th></tr><tr><td>0</td><td>Success</td></tr><tr><td>1</td><td>General error</td></tr><tr><td>126, 127</td><td>Found but not runnable, not found at all</td></tr><tr><td>137</td><td>Killed by signal 9 (128 + 9), often because memory ran out</td></tr><tr><td>143</td><td>Ended by signal 15 (128 + 15), a polite stop</td></tr></table></div>
`
    },
    {
      heading: 'Signals: asking and forcing',
      html: `
<p>You stop a process by sending it a <b>signal</b>.</p>
<ul><li><code>kill 4711</code> sends <b>SIGTERM</b> (15): "please finish". A good program ends its open work, closes its files and leaves.</li><li><code>kill -9 4711</code> sends <b>SIGKILL</b> (9): the system removes the process at once. It gets no chance to save anything.</li><li>Ctrl+C sends <b>SIGINT</b> (2) to the program in front of you.</li><li><b>SIGHUP</b> (1) traditionally means "read your settings again".</li></ul>
<p>Always ask first and force only when asking does not help. This matters even more later: Docker and Kubernetes stop your containers in exactly this way, SIGTERM first, and SIGKILL after a waiting time.</p>
`
    },
    {
      heading: 'Orphans, zombies and PID 1',
      html: `
<p>When a parent dies first, its children become <b>orphans</b>, and PID 1 adopts them.</p>
<p>When a child ends, its exit code stays in the process table until the parent collects it. Until then the dead process is a <b>zombie</b>: it uses no memory, only a line in the table. A few are harmless. Thousands mean that a parent does not do its duty.</p>
<p>So PID 1 has two special jobs: adopt orphans, and collect the exit codes of the dead. Remember this for Chapter 8. Inside a container, <b>your</b> program is PID 1.</p>
`
    }
  ],
  exercises: [
    {
      id: 'processes-1',
      title: 'The process that will not leave',
      instructions: `<p>Two programs on this server need your help. Both run as the user <code>learner</code>:</p>
<ul><li><code>waiter.sh</code> should stop. Ask it politely with SIGTERM: it writes "bye" to <code>/tmp/waiter.log</code> before it goes.</li><li><code>stubborn.sh</code> ignores polite requests. Try it, then force it.</li></ul>
<p>Do <b>not</b> touch <code>kitchen.sh</code>. It must keep running.</p>`,
      kind: 'linux',
      setup: `mkdir -p /srv/jobs
printf '#!/bin/bash\\ntrap "echo bye > /tmp/waiter.log; exit 0" TERM\\nwhile :; do sleep 1 & wait $!; done\\n' > /srv/jobs/waiter.sh
printf '#!/bin/bash\\ntrap "" TERM INT\\nwhile :; do sleep 1; done\\n' > /srv/jobs/stubborn.sh
printf '#!/bin/bash\\nwhile :; do sleep 1; done\\n' > /srv/jobs/kitchen.sh
chmod +x /srv/jobs/*; rm -f /tmp/waiter.log
for j in waiter stubborn kitchen; do setsid su learner -s /bin/bash -c "exec /srv/jobs/$j.sh" >/dev/null 2>&1 </dev/null & done; sleep 1`,
      goals: [
      { t: 'waiter.sh said bye and is gone', sh: 'grep -q bye /tmp/waiter.log && ! pgrep -f jobs/waiter.sh' },
      { t: 'stubborn.sh is gone', sh: '! pgrep -f jobs/stubborn.sh' },
      { t: 'kitchen.sh still runs', sh: 'pgrep -f jobs/kitchen.sh && ! pgrep -f jobs/stubborn.sh', keep: true }
    ],
      hint: '<code>pgrep -af jobs</code> lists all three with their PIDs. Then <code>kill PID</code>, and <code>kill -9 PID</code> for the stubborn one.',
      solution: { run: `pgrep -af jobs
kill $(pgrep -f jobs/waiter.sh)
sleep 2
kill $(pgrep -f jobs/stubborn.sh)
sleep 1
pgrep -af stubborn
kill -9 $(pgrep -f jobs/stubborn.sh)` }
    },
    {
      id: 'processes-2',
      title: 'Which signal?',
      instructions: `<p>Choose the right signal for each situation.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['SIGTERM', 'SIGKILL', 'SIGHUP', 'SIGINT'],
      items: [
      { text: 'Stop the API before an update', bucket: 'SIGTERM', why: 'It finishes its open requests first.' },
      { text: 'The first thing you try with any hanging program', bucket: 'SIGTERM', why: 'Always ask before you force.' },
      { text: 'The program did not react to a polite request for a minute', bucket: 'SIGKILL', why: 'Now force is justified.' },
      { text: 'The system itself removes a process because memory ran out', bucket: 'SIGKILL', why: 'That is the source of exit code 137.' },
      { text: 'Nginx should read its new settings without stopping', bucket: 'SIGHUP', why: 'Many servers reload on SIGHUP. <code>nginx -s reload</code> sends it for you.' },
      { text: 'You press Ctrl+C in the terminal', bucket: 'SIGINT', why: 'It interrupts the program in front of you.' }
    ]
    }
  ],
  quiz: [
    { q: 'A container ended with exit code 137. What does that tell you?', options: ['The program finished its work', 'A file was not found', 'It was killed with signal 9, for example because it used too much memory', 'The network was down'], answer: 2, explain: '137 = 128 + 9.' },
    { q: 'What is a zombie process?', options: ['A process that uses all the memory', 'A process that has ended, but whose exit code nobody has collected', 'A process without a user', 'A process that ignores SIGTERM'], answer: 1, explain: 'It is dead already, so you cannot kill it. The parent, or PID 1 after the parent\'s end, must collect it.' },
    { q: 'Why should you not use <code>kill -9</code> first?', options: ['It only works for root', 'It stops all processes', 'The program gets no chance to finish its work or save its data', 'It restarts the server'], answer: 2, explain: 'Open requests are cut off and half-written files stay behind.' }
  ],
  project:
  {
    id: 'processes-p',
    title: 'Write a program that leaves politely',
    instructions: `<p>Write a script <code>~/barista.sh</code> that behaves the way Docker and Kubernetes expect:</p>
<ol><li>Every second it adds the line <code>coffee</code> to <code>/tmp/barista.log</code>.</li><li>On SIGTERM it adds the line <code>closing</code>, and ends with exit code <code>0</code>.</li></ol>
<p>Start it in the background with <code>./barista.sh &amp;</code> and try it out.</p>`,
    kind: 'linux',
    goals: [
    { t: 'The script exists and can be run', sh: '[ -x /home/learner/barista.sh ]' },
    { t: 'It makes coffee', sh: 'rm -f /tmp/barista.log; su learner -s /bin/bash -c \'cd; timeout -s TERM 3 ./barista.sh; true\' >/dev/null 2>&1; grep -q coffee /tmp/barista.log' },
    { t: 'On SIGTERM it says closing and ends with 0', sh: 'rm -f /tmp/barista.log; su learner -s /bin/bash -c \'cd; ./barista.sh >/dev/null 2>&1 & p=$!; sleep 2; kill $p; wait $p\' ; c=$?; tail -1 /tmp/barista.log | grep -q closing && [ $c = 0 ]' }
  ],
    hint: '<code>trap \'commands\' TERM</code> runs commands when the signal arrives. An endless loop is <code>while true; do ...; done</code>.',
    solution: { run: `cat > barista.sh <<'EOF'
#!/bin/bash
trap 'echo closing >> /tmp/barista.log; exit 0' TERM
while true; do
  echo coffee >> /tmp/barista.log
  sleep 1
done
EOF
chmod +x barista.sh
./barista.sh & sleep 2; kill $!; wait $!; echo "exit code $?"
tail -2 /tmp/barista.log
rm /tmp/barista.log` }
  }
});
