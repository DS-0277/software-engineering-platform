window.LESSONS.push({
  id: 'cgroups',
  title: 'Control groups',
  summary: 'Limits for memory, CPU and processes, what throttling feels like, and how the out-of-memory killer decides.',
  sections: [
    {
      heading: 'Who may take how much?',
      html: `
<p>Namespaces decide what a process <b>sees</b>. <b>Control groups</b>, cgroups for short, decide how much it may <b>use</b>. Without them, one container with a mistake could take all the memory of the server, and its neighbours would suffer.</p>
<p>Today's version, <b>cgroup v2</b>, is a folder: <code>/sys/fs/cgroup</code>. Create a folder in it, and you have a new group. The files inside are the switches.</p>
<div class="tbl"><table><tr><th>File</th><th>Meaning</th></tr><tr><td><code>memory.max</code></td><td>At this amount of memory, somebody has to go</td></tr><tr><td><code>cpu.max</code></td><td>Two numbers: microseconds allowed per period, for example <code>50000 100000</code> for half a CPU</td></tr><tr><td><code>pids.max</code></td><td>The largest number of processes</td></tr><tr><td><code>cgroup.procs</code></td><td>The processes in this group. Write a number into it to add one</td></tr><tr><td><code>memory.events</code>, <code>cpu.stat</code></td><td>What has already happened: kills, throttling</td></tr></table></div>
`
    },
    {
      heading: 'Hit the limit',
      html: `
<p>Make a group, set one number, and watch the kernel enforce it. No special tool is needed, only <code>mkdir</code> and <code>echo</code>.</p>
`
    },
    {
      heading: 'Memory is hard, CPU is soft',
      html: `
<p>The two most important limits behave in very different ways:</p>
<ul><li><b>CPU</b>: at the limit, the process is <b>throttled</b>. It has to wait until the next period begins. Nothing breaks, everything becomes slow.</li><li><b>Memory</b>: memory cannot be lent for a while. At the limit, the kernel first frees what it can. If that is not enough, the <b>OOM killer</b> ("out of memory") ends a process of this group with the signal KILL. The program cannot catch it, and has no time to clean up.</li></ul>
<p>The trace of an OOM kill is the exit code <b>137</b>: 128 plus 9, the number of the signal KILL.</p>
`
    },
    {
      heading: 'In everyday words',
      html: `
<p>Docker, Podman and Kubernetes write exactly these files for you. <code>docker run --memory 256m --cpus 0.5</code> becomes <code>memory.max</code> and <code>cpu.max</code>. When Kubernetes says "limits", it means the same thing.</p>
`,
      tip: 'An API that is slow for no visible reason, with an average CPU use of only 40 percent: look at <code>nr_throttled</code> in <code>cpu.stat</code>. Short peaks are cut off, and averages hide that.'
    }
  ],
  exercises: [
    {
      id: 'cgroups-1',
      title: 'A cage for the hungry program',
      instructions: `<p>A program for the café's menu pictures sometimes eats all the memory. Prepare a group for it and test it:</p>
<ol><li>Create the control group <code>pictures</code> with at most <b>16 megabytes</b> of memory and at most <b>20 processes</b>.</li><li>Start <code>tail /dev/zero</code> in this group and let the kernel stop it.</li></ol>`,
      kind: 'linux',
      goals: [
      { t: 'The group allows 16 megabytes', sh: '[ "$(cat /sys/fs/cgroup/pictures/memory.max)" = 16777216 ]' },
      { t: 'The group allows 20 processes', sh: '[ "$(cat /sys/fs/cgroup/pictures/pids.max)" = 20 ]' },
      { t: 'The kernel had to end a process in it', sh: '[ "$(awk \'/^oom_kill /{print $2}\' /sys/fs/cgroup/pictures/memory.events)" -ge 1 ]' }
    ],
      hint: 'With <code>sudo echo 16M &gt; file</code>, your own shell opens the file, not root. Use <code>echo 16M | sudo tee file</code>, or become root with <code>sudo -i</code>.',
      solution: { run: `sudo mkdir /sys/fs/cgroup/pictures
echo 16M | sudo tee /sys/fs/cgroup/pictures/memory.max
echo 20 | sudo tee /sys/fs/cgroup/pictures/pids.max
sudo bash -c 'echo $$ > /sys/fs/cgroup/pictures/cgroup.procs; tail /dev/zero'
echo "exit code $?"
cat /sys/fs/cgroup/pictures/memory.events` }
    }
  ],
  quiz: [
    { q: 'A container reaches its CPU limit. What happens?', options: ['It is stopped', 'It has to wait and becomes slower', 'It moves to another server', 'The limit rises'], answer: 1, explain: 'Throttling, not killing.' },
    { q: 'A container ended with exit code 137. What is the first suspicion?', options: ['A mistake in the network', 'A missing file', 'It was killed, very often because it used too much memory', 'It finished normally'], answer: 2, explain: '137 is 128 + 9, and 9 is the signal KILL.' },
    { q: 'What do namespaces and cgroups each decide?', options: ['Namespaces what a process sees, cgroups how much it may use', 'Both the same thing', 'Namespaces how much, cgroups what', 'Cgroups are only for the network'], answer: 0, explain: 'View and amount: the two halves of a container.' }
  ],
  project:
  {
    id: 'cgroups-p',
    title: 'The noisy neighbour',
    instructions: `<p>Somewhere on this machine a program is using all the CPU time, and the café's website has become slow.</p>
<ol><li>Find the process with <code>top</code> or <code>ps aux --sort=-%cpu</code>.</li><li>Do not end it: it calculates something important, but it is not urgent. Create the control group <code>slow</code> and allow it <b>20 percent</b> of a CPU.</li><li>Move the process into this group.</li><li>Write its process number into the file <code>~/noisy.txt</code>.</li></ol>`,
    kind: 'linux',
    setup: `mkdir -p /opt/cafe
printf '#!/bin/bash\\n# yearly statistics\\nend=$((SECONDS+1500))\\nwhile [ $SECONDS -lt $end ]; do :; done\\n' > /opt/cafe/statistics.sh
chmod 755 /opt/cafe/statistics.sh
nohup /opt/cafe/statistics.sh >/dev/null 2>&1 &`,
    goals: [
    { t: 'The group allows 20 percent of a CPU', sh: 'set -- $(cat /sys/fs/cgroup/slow/cpu.max) && [ "$1" != max ] && [ $(( $1 * 100 / $2 )) = 20 ]' },
    { t: 'The program is in the group and still runs', sh: 'grep -qx "$(pgrep -o -f /opt/cafe/statistics.sh)" /sys/fs/cgroup/slow/cgroup.procs' },
    { t: 'Its number is in the file', sh: '[ "$(tr -d \' \\n\' < /home/learner/noisy.txt)" = "$(pgrep -o -f /opt/cafe/statistics.sh)" ]' },
    { t: 'The kernel has already throttled it', sh: '[ "$(awk \'/nr_throttled/{print $2}\' /sys/fs/cgroup/slow/cpu.stat)" -ge 1 ]' }
  ],
    hint: '20 percent of a period of 100000 microseconds is <code>20000 100000</code>. The process number goes into <code>cgroup.procs</code>.',
    solution: { run: `ps aux --sort=-%cpu | head -3
P=$(pgrep -o -f /opt/cafe/statistics.sh)
sudo mkdir /sys/fs/cgroup/slow
echo "20000 100000" | sudo tee /sys/fs/cgroup/slow/cpu.max
echo $P | sudo tee /sys/fs/cgroup/slow/cgroup.procs
echo $P > ~/noisy.txt
sleep 2
grep throttled /sys/fs/cgroup/slow/cpu.stat` }
  }
});
