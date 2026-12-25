/* Consoles inside the lessons of chapter 2 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.linuxLab('first-login-term', {
    text: `<p>Log in for the first time and look around. The café keeps its things in <code>/srv/cafe</code>.</p>
<p>Find out what is in there, read the file <code>welcome.txt</code>, and write its secret word into a file called <code>answer</code> in your home folder. <code>echo word &gt; answer</code> does that.</p>`,
    setup: `mkdir -p /srv/cafe/notes /var/log/cafe
echo "Welcome aboard. The kitchen opens at 7." > /srv/cafe/welcome.txt
echo "The secret word is: marmalade" >> /srv/cafe/welcome.txt
echo "buy more cinnamon" > /srv/cafe/notes/shopping
for i in $(seq 1 40); do echo "09:$(printf %02d $i) order $i ok"; done > /var/log/cafe/orders.log`,
    goals: [
      { t: 'The secret word is in ~/answer', sh: 'grep -qi marmalade /home/learner/answer' }
    ],
    hint: '<code>ls /srv/cafe</code> shows the files. <code>cat /srv/cafe/welcome.txt</code> reads one.',
    solution: { run: `ls -l /srv/cafe
cat /srv/cafe/welcome.txt
echo marmalade > answer` }
  });

  OPSUI.linuxLab('busy-log-term', {
    text: `<p>The file <code>/var/log/nginx/access.log</code> is the log of the café's web server. Each line has the visitor's address first, the page in column 7 and the answer code in column 9. Codes from 500 mean that the server failed.</p>
<p>Answer two questions, and save each answer in a file:</p>
<ol><li>Which address sent the most requests? Put it into <code>~/top</code>.</li><li>How many answers had a code of 500 or more? Put the number into <code>~/errors</code>.</li></ol>`,
    setup: `mkdir -p /var/log/nginx
awk 'BEGIN{srand(7);split("/ /menu /api/orders /style.css /api/menu",p," ");for(i=0;i<3000;i++){ip="198.51.100." int(rand()*40)+10;if(rand()<.2)ip="203.0.113.77";pg=p[int(rand()*5)+1];c=200;if(pg=="/api/orders"&&rand()<.15)c=502;else if(rand()<.03)c=404;printf "%s - - [25/Dec/2026:09:%02d:%02d +0000] \\"GET %s HTTP/1.1\\" %d %d\\n",ip,i/50,i%60,pg,c,int(rand()*4000)}}' > /var/log/nginx/access.log`,
    goals: [
      { t: '~/top holds the busiest address', sh: '[ "$(tr -d \' \\n\' < /home/learner/top)" = 203.0.113.77 ]' },
      { t: '~/errors holds the number of failed answers', sh: '[ "$(tr -d \' \\n\' < /home/learner/errors)" = "$(awk \'$9>=500\' /var/log/nginx/access.log | wc -l)" ]' }
    ],
    hint: 'Start with <code>head -3</code> to see the shape of a line. Then: <code>cut -d\' \' -f1 FILE | sort | uniq -c | sort -rn | head -3</code>.',
    solution: { run: `head -3 /var/log/nginx/access.log
cut -d' ' -f1 /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -3
echo 203.0.113.77 > top
awk '$9 >= 500' /var/log/nginx/access.log | wc -l > errors
cat errors` }
  });

  OPSUI.lab('unit-lab', {
    text: `<p>The café's API has a half-finished unit file. Two things are missing: it must run as the user <code>cafe</code>, and it needs the settings in <code>/etc/cafe/api.env</code>.</p>
<p>Edit the file on the left. Then tell systemd about the change with <code>systemctl daemon-reload</code>, start the service and look at it with <code>systemctl status cafe</code>.</p>`,
    files: {
      '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API
After=network-online.target

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
`,
      '/etc/cafe/api.env': `DATABASE_URL=postgres://cafe@db/cafe
`,
      '/srv/cafe/server.js': `// the API of the cafe. It stops at once when DATABASE_URL is missing.
`
    },
    open: ["/etc/systemd/system/cafe.service","/etc/cafe/api.env"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/systemd/system', home: '/root', user: 'root',
server: { name: 'harbour-1', users: ['cafe'], dirs: ['/srv/cafe'],
  programs: { '/srv/cafe/server.js': { port: 3000, need: ['DATABASE_URL'], reply: function () { return { status: 200, headers: {}, body: 'ok\n' }; } } } }}; },
    goals: [
      { t: 'The unit names the user cafe', f: function (w, h) { return (/^User=cafe$/m.test(h.file('/etc/systemd/system/cafe.service'))); } },
      { t: 'The service runs', f: function (w, h) { return (h.unit('cafe').state === 'active' && /ok/.test(h.http('http://localhost:3000/').body || '')); } },
      { t: 'It will also start after a reboot', f: function (w, h) { return (h.unit('cafe').enabled); } }
    ],
    hint: 'Try to start it before you change anything and read <code>journalctl -u cafe</code>. The missing line is <code>EnvironmentFile=/etc/cafe/api.env</code>. <code>systemctl enable cafe</code> is for the reboot.',
    solution: { files: {
      '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API
After=network-online.target

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
EnvironmentFile=/etc/cafe/api.env
User=cafe
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
`
    }, run: `systemctl daemon-reload
systemctl enable --now cafe
systemctl status cafe
curl localhost:3000/` }
  });

  OPSUI.linuxLab('disk-term', {
    text: `<p>Start with <code>df -h /</code>. Then follow the biggest folder with <code>du</code> until you find the file that filled the disk.</p>
<p>Make room so that less than 70 percent is used. Keep the file <code>/srv/cafe/orders.db</code>: those are the orders.</p>`,
    setup: `mkdir -p /var/log/cafe/debug /srv/cafe
dd if=/dev/zero of=/var/log/cafe/debug/trace.log bs=1M count=42 2>/dev/null
dd if=/dev/zero of=/srv/cafe/orders.db bs=1M count=6 2>/dev/null`,
    goals: [
      { t: 'Less than 70 % of the disk is used', sh: '[ "$(df / | awk \'NR==2{gsub("%","");print $5}\')" -lt 70 ]' },
      { t: 'The orders are still there', sh: '[ "$(stat -c %s /srv/cafe/orders.db)" -gt 6000000 ] && [ "$(df / | awk \'NR==2{gsub("%","");print $5}\')" -lt 70 ]', keep: true }
    ],
    hint: '<code>sudo du -xh --max-depth=2 /var /srv | sort -h | tail -5</code> shows the biggest folders last.',
    solution: { run: `df -h /
sudo du -xh --max-depth=2 /var /srv | sort -h | tail -5
ls -lh /var/log/cafe/debug
sudo truncate -s 0 /var/log/cafe/debug/trace.log
df -h /` }
  });

  OPSUI.linuxLab('tickets-term', {
    text: `<p><b>Ticket 0:</b> "The script <code>/srv/cafe/hello.sh</code> does not start. It says Permission denied. Yesterday it worked."</p>
<p>Make <code>/srv/cafe/hello.sh</code> run for everybody, without giving away more rights than needed.</p>`,
    setup: `mkdir -p /srv/cafe; printf '#!/bin/bash\\necho "Good morning"\\n' > /srv/cafe/hello.sh; chown learner:learner /srv/cafe/hello.sh; chmod 644 /srv/cafe/hello.sh`,
    goals: [
      { t: 'Everybody can run it', sh: 'su -s /bin/bash maya -c /srv/cafe/hello.sh | grep -q Good' },
      { t: 'Only the owner can change it', sh: '[ "$(stat -c %a /srv/cafe/hello.sh)" = 755 ]', keep: true }
    ],
    hint: 'Look at the mode with <code>ls -l</code>. Which letter is missing?',
    solution: { run: `ls -l /srv/cafe/hello.sh
chmod 755 /srv/cafe/hello.sh
/srv/cafe/hello.sh` }
  });
})();
