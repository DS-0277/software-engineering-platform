window.LESSONS.push({
  id: 'fail-safely',
  title: 'Scripts that fail safely',
  summary: 'Stop at the first error, clean up behind you, and make a script that can run twice.',
  sections: [
    {
      heading: 'Bash keeps going',
      html: `
<p>A script has a surprising habit: when a command fails, it simply goes on with the next line. Imagine this release script when the second line fails, because the disk is full:</p>
<p><code>systemctl stop cafe</code>, <code>cp new/* /srv/cafe/</code>, <code>rm -r new</code>, <code>systemctl start cafe</code></p>
<p>The copy fails halfway. The script then deletes the only complete copy and starts a broken café. Nobody notices, because the script "worked".</p>
`
    },
    {
      heading: 'Three words at the top',
      html: `
<p>Start every script with <code>set -euo pipefail</code>:</p>
<div class="tbl"><table><tr><th>Setting</th><th>What it does</th></tr><tr><td><code>-e</code></td><td>Stop at the first command that fails</td></tr><tr><td><code>-u</code></td><td>Stop when a variable is used that was never set</td></tr><tr><td><code>-o pipefail</code></td><td>A pipe fails when <b>any</b> part of it fails, not only the last one</td></tr></table></div>
<p>Without <code>pipefail</code>, <code>backup | gzip &gt; file</code> counts as a success even if <code>backup</code> crashed, because <code>gzip</code> was happy to pack nothing.</p>
<p><code>-e</code> has exceptions. It does not stop for a command in an <code>if</code>, or on the left side of <code>&amp;&amp;</code> and <code>&#124;&#124;</code>. That is useful: <code>grep -q x file &#124;&#124; true</code> says "it is fine if this fails".</p>
`
    },
    {
      heading: 'Cleaning up with trap',
      html: `
<p><code>trap 'commands' EXIT</code> runs the commands whenever the script ends, whether it succeeded, failed or was stopped with Ctrl+C. It is the right place to delete temporary files or to remove a lock.</p>
<p>Use <code>mktemp</code> for temporary files. A fixed name such as <code>/tmp/out</code> is a trap of the other kind: two copies of the script overwrite each other, and an attacker can prepare the file before you.</p>
`,
      examples: [
        { caption: 'A script with a safety net', noRun: true, lang: 'console', code: `#!/bin/bash
set -euo pipefail

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

curl -fsS https://cafe.example/menu.json > "$work/menu.json"
jq . "$work/menu.json" > /dev/null      # is it valid JSON?
mv "$work/menu.json" /srv/cafe/menu.json` }
      ]
    },
    {
      heading: 'Running it twice',
      html: `
<p>Networks fail and people press buttons twice, so a good script can run again and again with the same result. This is called <b>idempotent</b>. You will hear this word in every tool of this course.</p>
<div class="tbl"><table><tr><th>Breaks the second time</th><th>Safe to repeat</th></tr><tr><td><code>mkdir dir</code></td><td><code>mkdir -p dir</code></td></tr><tr><td><code>rm file</code></td><td><code>rm -f file</code></td></tr><tr><td><code>ln -s a b</code></td><td><code>ln -sfn a b</code></td></tr><tr><td><code>echo line &gt;&gt; file</code></td><td><code>grep -qxF line file &#124;&#124; echo line >> file</code></td></tr></table></div>
<p>And write a new file next to the old one, then <code>mv</code> it into place. <code>mv</code> within one disk happens in a single step, so nobody ever sees half a file.</p>
`,
      tip: '<code>bash -x script.sh</code> prints every command before it runs. It is the quickest way to see what a script really does.'
    }
  ],
  exercises: [
    {
      id: 'fail-safely-1',
      title: 'Make the release script safe',
      instructions: `<p><code>/srv/release.sh</code> copies a new version over the running one. Today the source folder was empty, and the script happily replaced the café with nothing.</p>
<p>Copy it to <code>~/release.sh</code> and repair it:</p>
<ol><li>It must stop at the first error and at unset variables.</li><li>It must end with a failure code when the source <code>/srv/new/server.js</code> is missing, and then leave <code>/srv/cafe</code> untouched.</li><li>The lock file <code>/tmp/release.lock</code> must disappear in every case, also after a failure.</li></ol>`,
      kind: 'linux',
      setup: `mkdir -p /srv/cafe /srv/new; echo v1 > /srv/cafe/server.js; chown -R learner /srv/cafe /srv/new
cat > /srv/release.sh <<'X'
#!/bin/bash
touch /tmp/release.lock
rm -rf /srv/cafe/*
cp /srv/new/server.js /srv/cafe/
rm /tmp/release.lock
echo "release done"
X
chmod +r /srv/release.sh`,
      goals: [
      { t: 'Without a source it fails and keeps the old version', sh: '[ -f /home/learner/release.sh ] || exit 1; rm -f /srv/new/server.js /tmp/release.lock; echo v1 > /srv/cafe/server.js; chown learner /srv/cafe/server.js; su learner -s /bin/bash -c \'bash ~/release.sh\' >/dev/null 2>&1; c=$?; [ $c != 0 ] && grep -q v1 /srv/cafe/server.js' },
      { t: 'The lock is gone after a failure', sh: 'rm -f /srv/new/server.js; [ -f /home/learner/release.sh ] && su learner -s /bin/bash -c \'bash ~/release.sh\' >/dev/null 2>&1; [ -f /home/learner/release.sh ] && [ ! -e /tmp/release.lock ]' },
      { t: 'With a source it releases', sh: 'echo v2 > /srv/new/server.js; su learner -s /bin/bash -c \'bash ~/release.sh\' >/dev/null 2>&1; c=$?; grep -q v2 /srv/cafe/server.js; r=$?; rm -f /srv/new/server.js; [ $c = 0 ] && [ $r = 0 ] && grep -q \'set -e\' /home/learner/release.sh' }
    ],
      hint: 'Set the trap right after creating the lock. Copy the new file to a second name in <code>/srv/cafe</code>, then <code>mv</code> it over the old one. No <code>rm -rf</code> is needed.',
      solution: { run: `cat > release.sh <<'EOF'
#!/bin/bash
set -euo pipefail
touch /tmp/release.lock
trap 'rm -f /tmp/release.lock' EXIT
cp /srv/new/server.js /srv/cafe/server.js.new
mv /srv/cafe/server.js.new /srv/cafe/server.js
echo "release done"
EOF
bash release.sh; echo "code $?"` }
    },
    {
      id: 'fail-safely-2',
      title: 'Can it run twice?',
      instructions: `<p>Which lines give the same result when they run a second time?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Safe to repeat', 'Breaks or piles up'],
      items: [
      { text: 'mkdir -p /srv/backups', bucket: 'Safe to repeat', why: '-p says: it is fine if it exists.' },
      { text: 'cp menu.txt /srv/cafe/menu.txt', bucket: 'Safe to repeat', why: 'The same file is written again.' },
      { text: 'ln -sfn /srv/v2 /srv/current', bucket: 'Safe to repeat', why: 'The link is simply set again.' },
      { text: 'echo "10.0.0.5 db" >> /etc/hosts', bucket: 'Breaks or piles up', why: 'Every run adds another line.' },
      { text: 'useradd cafe', bucket: 'Breaks or piles up', why: 'The second time, the user already exists, and the command fails.' },
      { text: 'count=$((count + 1)); echo $count > n', bucket: 'Breaks or piles up', why: 'The result depends on how often it ran.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>set -e</code> do?', options: ['It prints every command', 'It ends the script at the first command that fails', 'It turns errors into warnings', 'It starts the script again after an error'], answer: 1, explain: 'Without it, Bash runs the next line as if nothing had happened.' },
    { q: '<code>pg_dump cafe | gzip &gt; orders.gz</code> ends with code 0 although <code>pg_dump</code> crashed. Why?', options: ['<code>gzip</code> repairs broken input', 'A pipe reports only the exit code of its last command, unless <code>pipefail</code> is set', '<code>pg_dump</code> never returns an error', 'The file was written, so all is well'], answer: 1, explain: 'This is how companies find out, on the worst day, that their backups are empty.' },
    { q: 'What is the best place to delete a temporary folder?', options: ['The last line of the script', 'The first line of the script', '<code>trap \'rm -rf "$work"\' EXIT</code>', 'A second script'], answer: 2, explain: 'The last line is never reached when the script fails. The trap always runs.' }
  ],
  project:
  {
    id: 'fail-safely-p',
    title: 'A backup you can trust',
    instructions: `<p>Write <code>~/safe-backup.sh</code>. It saves the output of <code>/srv/cafe/dump.sh</code> in <code>/srv/backups/orders.gz</code>, packed with <code>gzip</code>.</p>
<ol><li>If <code>dump.sh</code> fails, the script fails too, and an <b>existing</b> backup stays untouched.</li><li>The new backup appears only when it is complete: write to a temporary file, then <code>mv</code>.</li><li>Nothing is left behind in <code>/tmp</code> or <code>/srv/backups</code>, whatever happens.</li></ol>`,
    kind: 'linux',
    setup: `mkdir -p /srv/cafe /srv/backups; chown learner /srv/backups
printf '#!/bin/bash\\necho "1 bun"\\necho "2 tea"\\n[ -e /tmp/broken ] && { echo "connection lost" >&2; exit 1; }\\nexit 0\\n' > /srv/cafe/dump.sh; chmod +x /srv/cafe/dump.sh`,
    goals: [
    { t: 'A good dump becomes a good backup', sh: 'rm -f /tmp/broken /srv/backups/*; su learner -s /bin/bash -c \'bash ~/safe-backup.sh\' >/dev/null 2>&1; [ "$(zcat /srv/backups/orders.gz | wc -l)" = 2 ]' },
    { t: 'A broken dump makes the script fail and keeps the old backup', sh: '[ -f /home/learner/safe-backup.sh ] || exit 1; echo old | gzip > /srv/backups/orders.gz; chown learner /srv/backups/orders.gz; touch /tmp/broken; su learner -s /bin/bash -c \'bash ~/safe-backup.sh\' >/dev/null 2>&1; c=$?; rm -f /tmp/broken; [ $c != 0 ] && [ "$(zcat /srv/backups/orders.gz)" = old ]' },
    { t: 'Nothing is left behind', sh: '[ -f /home/learner/safe-backup.sh ] && touch /tmp/broken; a=$(ls -A /tmp /srv/backups | wc -l); su learner -s /bin/bash -c \'bash ~/safe-backup.sh\' >/dev/null 2>&1; b=$(ls -A /tmp /srv/backups | wc -l); rm -f /tmp/broken; [ -f /home/learner/safe-backup.sh ] && [ $a = $b ]' }
  ],
    hint: '<code>set -euo pipefail</code>, <code>tmp=$(mktemp /srv/backups/.orders.XXXX)</code>, a trap that removes it, then the pipe, then <code>mv</code>.',
    solution: { run: `cat > safe-backup.sh <<'EOF'
#!/bin/bash
set -euo pipefail
tmp=$(mktemp /srv/backups/.orders.XXXX)
trap 'rm -f "$tmp"' EXIT
/srv/cafe/dump.sh | gzip > "$tmp"
mv "$tmp" /srv/backups/orders.gz
echo "backup written"
EOF
bash safe-backup.sh
zcat /srv/backups/orders.gz` }
  }
});
