window.LESSONS.push({
  id: 'bash-or-python',
  title: 'Bash or Python?',
  summary: 'When a script has outgrown the shell, how to let ShellCheck read it, and how to run it on a schedule.',
  sections: [
    {
      heading: 'Each tool has its place',
      html: `
<p>Bash is perfect for <b>calling other programs</b> in order: copy this, restart that, wait until it answers. It is weak as soon as you <b>work with data</b>: lists of things, dates, numbers with a decimal point, answers from an API.</p>
<p>A script that has outgrown Bash shows it: arrays inside arrays, <code>sed</code> calls nobody can read, more than about a hundred lines, or a need for real tests.</p>
`
    },
    {
      heading: 'The same job in Python',
      html: `
<p></p>
`,
      examples: [
        { caption: 'Orders per item, in Python', noRun: true, lang: 'python', code: `import json, sys
from collections import Counter

with open(sys.argv[1]) as f:
    orders = json.load(f)["orders"]

counts = Counter(o["item"] for o in orders if o["paid"])
for item, n in counts.most_common():
    print(f"{item}: {n}")` }
      ]
    },
    {
      heading: 'Why this is better here',
      html: `
<p>The program reads the data as data, not as text. It stops with a clear message when a field is missing, and it is easy to test. Python is installed on most Linux servers, and it is the language of many operations tools. Go is the other popular choice, because it produces one file without any dependencies: Docker, Kubernetes and most tools in this course are written in Go.</p>
<p>If Python is new to you, the <a href="../python/index.html">Python course</a> on the Programming Languages shelf starts from zero.</p>
`
    },
    {
      heading: 'Let a machine read your script first',
      html: `
<p><b>ShellCheck</b> finds the mistakes that everybody makes in Bash: missing quotes, <code>[ $a = $b ]</code> with an empty value, a <code>cd</code> that may fail. It explains every finding under a number such as SC2086. Run it on every script, and later in every pipeline.</p>
<div class="tbl"><table><tr><th>Finding</th><th>Typical cause</th><th>Repair</th></tr><tr><td>SC2086</td><td><code>rm $file</code></td><td><code>rm "$file"</code></td></tr><tr><td>SC2164</td><td><code>cd dir</code></td><td><code>cd dir &#124;&#124; exit</code></td></tr><tr><td>SC2045</td><td><code>for f in $(ls)</code></td><td><code>for f in *</code></td></tr><tr><td>SC2155</td><td><code>local x=$(cmd)</code></td><td>Declare first, then assign, so that a failure is seen</td></tr></table></div>
<div class="home-box"><b>Try ShellCheck</b><p>ShellCheck is free. On a Mac you install it with Homebrew, on Ubuntu with apt. Then give it any script you wrote in this chapter.</p><pre>brew install shellcheck
shellcheck backup.sh</pre></div>
`
    },
    {
      heading: 'On a schedule',
      html: `
<p>A line in a <b>crontab</b> starts a script at certain times. It has five fields: minute, hour, day of the month, month, day of the week.</p>
<div class="tbl"><table><tr><th>Line</th><th>Runs</th></tr><tr><td><code>0 3 * * *</code></td><td>Every night at 03:00</td></tr><tr><td><code>*/15 * * * *</code></td><td>Every 15 minutes</td></tr><tr><td><code>30 7 * * 1-5</code></td><td>On working days at 07:30</td></tr></table></div>
<p>Three surprises are waiting there: a scheduled script has an almost empty <code>PATH</code>, nobody sees its output, and a slow run may still be busy when the next one starts. So use full paths, write to a log, and use <code>flock</code> as a lock: <code>flock -n /tmp/backup.lock /srv/backup.sh</code>. The systemd timers of lesson 2.5 solve most of this for you.</p>
`,
      tip: 'Whatever language you choose, put the script into Git. A script that exists only on a server is a script that will be lost.'
    }
  ],
  exercises: [
    {
      id: 'bash-or-python-1',
      title: 'Bash or something else?',
      instructions: `<p>Choose for each job.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bash is fine', 'Use Python or Go'],
      items: [
      { text: 'Stop a service, copy three files, start it again', bucket: 'Bash is fine', why: 'Calling programs in order is what the shell is for.' },
      { text: 'Wait until a web address answers, at most a minute', bucket: 'Bash is fine', why: 'A short loop around curl.' },
      { text: 'Rename all .jpeg files to .jpg', bucket: 'Bash is fine', why: 'One loop over file names.' },
      { text: 'Compare the prices of two JSON menus and send a report', bucket: 'Use Python or Go', why: 'Working with structured data.' },
      { text: 'Ask an API page by page, with retries and rate limits', bucket: 'Use Python or Go', why: 'Real error handling and data structures.' },
      { text: 'A tool of 400 lines that five teams use', bucket: 'Use Python or Go', why: 'It needs tests, versions and readable structure.' }
    ]
    },
    {
      id: 'bash-or-python-2',
      title: 'It works by hand',
      instructions: `<p><code>backup.sh</code> works when you start it. In cron it does nothing, and there is no message. What is the most likely reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Cron cannot run Bash scripts', why: 'It can. Most cron jobs are Bash scripts.' },
      { text: 'The script uses a command that is not in cron\'s short PATH, and the error message went nowhere', why: 'Use full paths and send the output to a log: <code>&gt;&gt; /var/log/backup.log 2&gt;&amp;1</code>.' },
      { text: 'The clock of the server is wrong', why: 'Then it would run at the wrong time, but it would run.' },
      { text: 'Backups may not run at night', why: 'There is no such rule.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When has a script probably outgrown Bash?', options: ['When it has more than ten lines', 'When it calls other programs', 'When it works with nested data and needs tests', 'When it runs every night'], answer: 2, explain: 'Calling programs is Bash\'s strength. Data is not.' },
    { q: 'What does <code>*/15 8-17 * * 1-5</code> mean?', options: ['Every 15 days at 8 o\'clock', 'Every 15 minutes between 08:00 and 17:59, Monday to Friday', 'At 15:08 and 15:17 on weekdays', '15 times an hour at the weekend'], answer: 1, explain: 'Minute, hour, day of the month, month, day of the week.' },
    { q: 'What does ShellCheck do?', options: ['It runs your script faster', 'It reads the script without running it and points at typical mistakes', 'It converts Bash to Python', 'It encrypts passwords in scripts'], answer: 1, explain: 'It is a linter. You will meet linters for Dockerfiles, workflows and Kubernetes files too.' }
  ],
  project:
  {
    id: 'bash-or-python-p',
    title: 'The nightly job',
    instructions: `<p>Write a script that is fit for a schedule: <code>~/nightly.sh</code>.</p>
<ol><li>It uses the lock <code>/tmp/nightly.lock</code> with <code>flock</code>, so that two copies never run at the same time. A second copy ends at once with code <b>1</b>.</li><li>It writes the number of lines of <code>/srv/cafe/orders.log</code> into <code>/srv/reports/YYYY-MM-DD.txt</code> (today's date).</li><li>It must work with an almost empty environment: <code>env -i ~/nightly.sh</code>.</li></ol>`,
    kind: 'linux',
    setup: `mkdir -p /srv/cafe /srv/reports; seq 1 57 > /srv/cafe/orders.log; chown learner /srv/reports`,
    goals: [
    { t: 'It writes today\'s report', sh: 'rm -f /srv/reports/*; su learner -s /bin/bash -c \'env -i /bin/bash ~/nightly.sh\' >/dev/null 2>&1; grep -qw 57 "/srv/reports/$(date +%F).txt"' },
    { t: 'A second copy ends with code 1', sh: 'rm -f /srv/reports/*; touch /tmp/nightly.lock; chmod 666 /tmp/nightly.lock; ( exec 8>/tmp/nightly.lock; flock 8; sleep 4 ) & sleep 1; su learner -s /bin/bash -c \'bash ~/nightly.sh\' >/dev/null 2>&1; [ $? = 1 ] && [ -z "$(ls /srv/reports)" ]; r=$?; wait; exit $r' },
    { t: 'It can run by itself', sh: '[ -x /home/learner/nightly.sh ]' }
  ],
    hint: 'Inside the script: <code>exec 9&gt; /tmp/nightly.lock</code> opens the lock file, and <code>flock -n 9 || exit 1</code> takes the lock or gives up.',
    solution: { run: `cat > nightly.sh <<'EOF'
#!/bin/bash
set -euo pipefail
PATH=/usr/bin:/bin
exec 9> /tmp/nightly.lock
flock -n 9 || { echo "already running" >&2; exit 1; }
wc -l < /srv/cafe/orders.log > "/srv/reports/$(date +%F).txt"
echo "report written"
EOF
chmod +x nightly.sh
env -i ./nightly.sh
cat /srv/reports/*` }
  }
});
