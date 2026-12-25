window.LESSONS.push({
  id: 'linux-tickets',
  title: 'Break-fix set: five broken servers',
  summary: 'Five tickets from the café\'s support desk. Diagnose, repair, and say what was wrong.',
  sections: [
    {
      heading: 'How to work through a ticket',
      html: `
<p>A <b>break-fix set</b> is a row of broken systems. From now on, many chapters end with one. Work the same way every time:</p>
<ol><li><b>Reproduce:</b> see the problem with your own eyes.</li><li><b>Look:</b> logs, state, settings. Change nothing yet.</li><li><b>Guess once:</b> say aloud what you think is wrong and what would prove it.</li><li><b>Change one thing</b>, then check again.</li><li><b>Write it down:</b> what was broken, why, and how to notice it earlier.</li></ol>
<p>Step 4 is the hardest. If you change three things at once, the problem may go away, and you have learned nothing.</p>
`
    },
    {
      heading: 'The five tickets',
      html: `
<p>The tickets are on the Practice tab, each on a fresh server. Hints are there if you need them, and the solution shows one good way. Try each one for at least ten minutes before you look.</p>
`,
      tip: 'Keep a notebook of solved tickets: symptom, cause, repair. After a year it is the most useful book you own.'
    }
  ],
  exercises: [
    {
      id: 'linux-tickets-1',
      title: 'Ticket 1: the menu cannot be saved',
      instructions: `<p>"I am <code>maya</code>. I want to change <code>/srv/web/menu.txt</code>, but it says Permission denied. I am in the group <code>cafe</code>, like everybody in the kitchen."</p>
<p>Give the <b>group</b> the right to write. Others may read, but not write.</p>`,
      kind: 'linux',
      setup: `mkdir -p /srv/web; echo "bun 3.20" > /srv/web/menu.txt; chown cafe:cafe /srv/web/menu.txt; chmod 444 /srv/web/menu.txt; chmod 755 /srv/web; usermod -aG cafe maya`,
      goals: [
      { t: 'Maya can change the menu', sh: 'su -s /bin/bash maya -c \'echo "tea 2.90" >> /srv/web/menu.txt\'' },
      { t: 'Others can only read it', sh: '[ "$(stat -c %a /srv/web/menu.txt | tail -c 2)" = 4 ] && stat -c %A /srv/web/menu.txt | grep -q \'^-..-rw-r--\'' }
    ],
      hint: '<code>sudo chmod g+w</code> adds one right to the group.',
      solution: { run: `ls -l /srv/web
id maya
sudo chmod 664 /srv/web/menu.txt
ls -l /srv/web` }
    },
    {
      id: 'linux-tickets-2',
      title: 'Ticket 2: orders are not written',
      instructions: `<p>"The till says: No space left on device. We have a 90 MB disk, that must be enough for some orders!"</p>
<p>Find what is wasting the space in <code>/var</code> and remove it. The folder <code>/var/backups/today</code> must stay.</p>`,
      kind: 'linux',
      setup: `mkdir -p /var/backups/today /var/backups/.old /srv/cafe
dd if=/dev/zero of=/var/backups/today/orders.tar bs=1M count=3 2>/dev/null
for i in 1 2 3; do dd if=/dev/zero of=/var/backups/.old/backup-$i.tar bs=1M count=14 2>/dev/null; done`,
      goals: [
      { t: 'At least 40 MB are free again', sh: '[ "$(df -m / | awk \'NR==2{print $4}\')" -ge 40 ]' },
      { t: 'Today\'s backup is still there', sh: '[ -s /var/backups/today/orders.tar ] && [ "$(df -m / | awk \'NR==2{print $4}\')" -ge 40 ]', keep: true }
    ],
      hint: '<code>ls</code> hides names that start with a dot. <code>sudo du -ah /var | sort -h | tail</code> does not.',
      solution: { run: `df -h /
sudo du -ah /var | sort -h | tail -6
ls -la /var/backups
sudo rm -r /var/backups/.old
df -h /` }
    },
    {
      id: 'linux-tickets-3',
      title: 'Ticket 3: the port is taken',
      instructions: `<p>"Our new web page server does not start: Address already in use. It wants port 8080."</p>
<p>Some old program sits on port 8080. Find it, stop it politely, and start the new one: <code>/srv/new/start.sh</code>.</p>`,
      kind: 'linux',
      setup: `mkdir -p /srv/old /srv/new; echo old > /srv/old/index.html; echo "new menu" > /srv/new/index.html
printf '#!/bin/bash\\nsetsid busybox httpd -f -p 8080 -h /srv/new >/tmp/new.log 2>&1 </dev/null &\\nsleep 1\\ncurl -s localhost:8080 | grep -q new && echo started || { echo "Address already in use"; exit 1; }\\n' > /srv/new/start.sh; chmod +x /srv/new/start.sh
setsid busybox httpd -f -p 8080 -h /srv/old >/dev/null 2>&1 </dev/null & sleep 1`,
      goals: [
      { t: 'The new page answers on port 8080', sh: 'curl -s -m 3 localhost:8080 | grep -q \'new menu\'' },
      { t: 'The old program is gone', sh: '! pgrep -f \'httpd.*srv/old\'' }
    ],
      hint: '<code>sudo ss -tlnp</code> shows which process listens on which port.',
      solution: { run: `/srv/new/start.sh
sudo ss -tlnp
sudo kill $(pgrep -f 'httpd.*srv/old')
sleep 1
/srv/new/start.sh
curl localhost:8080` }
    },
    {
      id: 'linux-tickets-4',
      title: 'Ticket 4: the service that keeps restarting',
      instructions: `<p>"The status page says the API is starting, all day long. It was moved to a new folder yesterday."</p>`,
      kind: 'ops',
      files: {
      '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
EnvironmentFile=/etc/cafe/api.env
User=cafe
Restart=always
RestartSec=2

[Install]
WantedBy=multi-user.target
`,
      '/etc/cafe/api.env': `DATABASE_URL=postgres://cafe@db/cafe
`,
      '/srv/cafe-api/server.js': `// the API, in its new home
`
    },
      open: ["/etc/systemd/system/cafe.service"],
      boards: ["machine"],
      world: function () { return {cwd: '/etc/systemd/system', home: '/root', user: 'root',
server: { name: 'harbour-1', users: ['cafe'], dirs: ['/srv/cafe-api'], start: ['cafe'],
  programs: { '/srv/cafe-api/server.js': { port: 3000, need: ['DATABASE_URL'], reply: function () { return { status: 200, headers: {}, body: 'ok\n' }; } } } }}; },
      goals: [
      { t: 'The API answers on port 3000', f: function (w, h) { return (/ok/.test(h.http('http://localhost:3000/').body || '')); } },
      { t: 'It runs without restarting all the time', f: function (w, h) { return (h.unit('cafe').state === 'active'); } }
    ],
      hint: '<code>journalctl -u cafe -n 10</code> says which file cannot be found. After changing a unit file, systemd must read it again.',
      solution: { run: `systemctl status cafe
journalctl -u cafe -n 6
ls /srv
sed -i 's#/srv/cafe/server.js#/srv/cafe-api/server.js#' cafe.service
systemctl daemon-reload
systemctl restart cafe
curl localhost:3000/` }
    },
    {
      id: 'linux-tickets-5',
      title: 'Ticket 5: the greedy program',
      instructions: `<p>"The server is slow since this morning. The fan is loud." One process is using all of the CPU.</p>
<p>Find it, stop it, and make sure it does not come back: something starts it again.</p>`,
      kind: 'linux',
      setup: `mkdir -p /srv/jobs; printf '#!/bin/bash\\nwhile :; do :; done\\n' > /srv/jobs/polish-cups.sh
printf '#!/bin/bash\\n# starts polish-cups again whenever it ends\\nwhile :; do /srv/jobs/polish-cups.sh; sleep 1; done\\n' > /srv/jobs/keeper.sh; chmod +x /srv/jobs/*.sh
setsid su learner -s /bin/bash -c 'exec /srv/jobs/keeper.sh' >/dev/null 2>&1 </dev/null & sleep 1`,
      goals: [
      { t: 'polish-cups.sh is gone, for good', sh: '! pgrep -f polish-cups && sleep 2 && ! pgrep -f polish-cups' }
    ],
      hint: '<code>ps aux --sort=-%cpu | head -4</code> shows the greedy one. <code>ps -o ppid= -p PID</code> shows its parent. Stop the parent first.',
      solution: { run: `ps aux --sort=-%cpu | head -4
P=$(pgrep -f polish-cups.sh | tail -1); ps -o pid,ppid,args -p $P
pstree -ap $(pgrep -f keeper.sh | head -1)
pkill -f keeper.sh; pkill -f polish-cups.sh
sleep 1
pgrep -af jobs || echo "all quiet"` }
    }
  ],
  quiz: [
    { q: 'Why should you change only one thing at a time?', options: ['Because each change needs a separate password', 'Otherwise you do not know which change repaired the problem', 'Because Linux allows only one change per minute', 'To keep the log short'], answer: 1, explain: 'And you may leave behind two changes that were not needed and cause the next ticket.' },
    { q: 'A killed process comes back a second later, with a new PID. What does that mean?', options: ['The kill command failed', 'It is a zombie', 'Something else, its parent or systemd, starts it again', 'The PID table is broken'], answer: 2, explain: 'Stop the manager, not the process: <code>systemctl stop</code>, or the parent script.' },
    { q: 'What is the first step in a ticket?', options: ['Restart the server', 'See the problem yourself', 'Reinstall the program', 'Ask who changed something'], answer: 1, explain: 'If you cannot reproduce it, you cannot prove that you repaired it.' }
  ],
  project:
  {
    id: 'linux-tickets-p',
    title: 'Write one ticket down',
    instructions: `<p>Choose the ticket that taught you the most and write it down, so that a colleague can solve it in five minutes next time.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Symptom', placeholder: 'What did people see, in their words?', rows: 4 }, { label: 'Cause', placeholder: 'One sentence', rows: 4 }, { label: 'How I found it', placeholder: 'The two or three commands that showed it', rows: 4 }, { label: 'Repair and prevention', placeholder: 'How would you notice it earlier, or make it impossible?', rows: 4 }],
    checklist: ['The symptom is written in the words of the person who reported it', 'The commands can be copied and run', 'I named something that prevents it next time'],
    model: `<p><b>Symptom:</b> "The till says: No space left on device."</p>
<p><b>Cause:</b> three old backups in a hidden folder, <code>/var/backups/.old</code>, had filled the disk.</p>
<p><b>How I found it:</b> <code>df -h /</code> showed 97 percent. <code>sudo du -ah /var | sort -h | tail</code> listed the hidden files, which a plain <code>ls</code> does not show.</p>
<p><b>Repair and prevention:</b> I removed the folder. The backup script now deletes copies older than seven days, backups go to another disk, and an alert warns at 80 percent.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
