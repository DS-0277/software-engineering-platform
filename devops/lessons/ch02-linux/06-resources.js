window.LESSONS.push({
  id: 'resources',
  title: 'Disks, memory and load',
  summary: 'See what a server is short of, and find what filled the disk.',
  sections: [
    {
      heading: 'Three things a server can run out of',
      html: `
<p>When a server is "slow", it is usually short of one of three things: <b>CPU</b>, <b>memory</b> or <b>disk</b>. Look before you guess.</p>
<div class="tbl"><table><tr><th>Question</th><th>Command</th><th>What to look at</th></tr><tr><td>Is the disk full?</td><td><code>df -h</code></td><td>The column Use%</td></tr><tr><td>What fills it?</td><td><code>du -sh /var/*</code></td><td>The biggest folder, then go into it</td></tr><tr><td>Is memory short?</td><td><code>free -m</code></td><td>The column <b>available</b>, not free</td></tr><tr><td>Is the CPU busy?</td><td><code>uptime</code>, <code>top</code></td><td>The load average</td></tr></table></div>
`
    },
    {
      heading: 'The disk',
      html: `
<p><code>df</code> looks at whole disks, <code>du</code> adds up folders. To find the culprit, go down level by level:</p>
<p><code>du -xh --max-depth=1 / 2&gt;/dev/null | sort -h</code></p>
<p>A full disk is nastier than it sounds. Databases stop, logs stop, and you may not even be able to log in. Three usual suspects are logs that nobody rotates, old releases, and backups on the same disk.</p>
<p>One trap: if you delete a file that a program still has open, the space does <b>not</b> come back until that program closes it. <code>df</code> says full, <code>du</code> finds nothing. Restart the program, or empty the file with <code>truncate -s 0 file</code> instead of deleting it.</p>
`
    },
    {
      heading: 'Memory',
      html: `
<p>Linux uses free memory to remember files it has read, the <b>cache</b>. That is good: unused memory is wasted memory. So the column <code>free</code> is almost always small, and that means nothing. Read <b>available</b>: how much a new program could get.</p>
<p>When memory really runs out, the system picks a process and kills it. This is the <b>OOM killer</b> (out of memory). The victim ends with code 137, and <code>dmesg</code> tells you its name.</p>
`
    },
    {
      heading: 'Load',
      html: `
<p>The <b>load average</b> counts how many processes were running or waiting for their turn: over the last 1, 5 and 15 minutes. Compare it with the number of CPU cores (<code>nproc</code>). A load of 4 on four cores means busy but fine. A load of 12 on four cores means that work is queueing.</p>
<p>Read the three numbers as a story: <code>12.1 6.0 2.3</code> is a problem that started a few minutes ago. <code>0.9 5.8 9.4</code> is one that is ending.</p>
`,
      tip: 'Set an alert at 80 percent disk use, not at 95. At 80 you have days to react. At 95 it may be minutes.'
    }
  ],
  exercises: [
    {
      id: 'resources-1',
      title: 'Read the numbers',
      instructions: `<p><code>free -m</code> on a server with 8 GB shows: used 2900, free 210, buff/cache 4800, available 4700. A colleague says: "Only 210 MB left, we need a bigger server!"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No need, 4700 MB are available, the rest is cache', why: 'The cache gives way at once when a program needs memory.' },
      { text: 'Restart the server to clear the memory', why: 'The cache would fill again, and users would see an outage and a slow start.' },
      { text: 'Clear the cache every hour', why: 'That makes the server slower, because every file must be read from the disk again.' },
      { text: 'Right, order a bigger one', why: 'You would pay for memory that already lies around unused.' }
    ],
      answer: 0
    },
    {
      id: 'resources-2',
      title: 'What is it short of?',
      instructions: `<p>Match the sign with the resource.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['CPU', 'Memory', 'Disk'],
      items: [
      { text: 'Load average 14 on a machine with 4 cores', bucket: 'CPU', why: 'Work is queueing for a processor.' },
      { text: 'A process ended with code 137 and dmesg says "Out of memory"', bucket: 'Memory', why: 'The OOM killer picked it.' },
      { text: '"available" is 40 MB', bucket: 'Memory', why: 'Nothing left for a new program.' },
      { text: 'The database says "No space left on device"', bucket: 'Disk', why: '<code>df -h</code> will confirm it.' },
      { text: 'df says full, du finds nothing big', bucket: 'Disk', why: 'A deleted file is still held open by a program.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which number of <code>free -m</code> tells you how much memory a new program could use?', options: ['free', 'used', 'available', 'buff/cache'], answer: 2, explain: 'It counts free memory plus the part of the cache that can be given back.' },
    { q: 'You deleted a 40 GB log file, but <code>df</code> still shows a full disk. Why?', options: ['<code>df</code> is updated only once a day', 'A program still has the file open', 'Deleting never frees space on Linux', 'The file went to the recycle bin'], answer: 1, explain: 'The space comes back when the last program closes the file.' },
    { q: 'The load average reads <code>9.8 4.1 1.2</code> on a 4-core server. What does it say?', options: ['The problem is almost over', 'Something started a few minutes ago and is getting worse', 'The server has been overloaded for 15 minutes', '9.8 percent of the CPU is used'], answer: 1, explain: 'The first number covers one minute, the last one fifteen. They rise from right to left in time.' }
  ],
  project:
  {
    id: 'resources-p',
    title: 'A script that watches the disk',
    instructions: `<p>Write <code>~/diskcheck.sh</code>. It gets a folder and a limit in megabytes: <code>./diskcheck.sh /var/log 20</code>.</p>
<ul><li>If the folder is <b>larger</b> than the limit, it prints one line that starts with <code>WARN</code>, followed by the size and the folder, and ends with exit code <b>1</b>.</li><li>Otherwise it prints a line that starts with <code>OK</code> and ends with exit code <b>0</b>.</li></ul>`,
    kind: 'linux',
    setup: `mkdir -p /var/log/cafe /srv/small; dd if=/dev/zero of=/var/log/cafe/big.log bs=1M count=8 2>/dev/null; echo hi > /srv/small/a; chmod 755 /var/log/cafe`,
    goals: [
    { t: 'A big folder gives WARN and code 1', sh: 'cd /home/learner; o=$(bash ./diskcheck.sh /var/log/cafe 5); c=$?; echo "$o" | grep -q \'^WARN\' && [ $c = 1 ]' },
    { t: 'A small folder gives OK and code 0', sh: 'cd /home/learner; o=$(bash ./diskcheck.sh /srv/small 5); c=$?; echo "$o" | grep -q \'^OK\' && [ $c = 0 ]' },
    { t: 'The limit is respected', sh: 'cd /home/learner; bash ./diskcheck.sh /var/log/cafe 50 | grep -q \'^OK\'' }
  ],
    hint: '<code>$1</code> is the folder and <code>$2</code> the limit. <code>size=$(du -sm "$1" | cut -f1)</code> gives the size in megabytes. Compare with <code>if [ "$size" -gt "$2" ]; then</code>.',
    solution: { run: `cat > diskcheck.sh <<'EOF'
#!/bin/bash
size=$(du -sm "$1" | cut -f1)
if [ "$size" -gt "$2" ]; then
  echo "WARN $size MB in $1"
  exit 1
fi
echo "OK $size MB in $1"
EOF
chmod +x diskcheck.sh
./diskcheck.sh /var/log/cafe 5; echo "code $?"
./diskcheck.sh /srv/small 5; echo "code $?"` }
  }
});
