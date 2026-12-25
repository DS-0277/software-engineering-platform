window.LESSONS.push({
  id: 'ports-sockets',
  title: 'Ports and sockets',
  summary: 'How one address serves many programs, well-known ports.',
  sections: [
    {
      heading: 'One address, many programs',
      html: `
<p>IP brings a packet to a computer. But on that computer, a web server, a mail program and a video call are running at the same time. Which of them gets the packet?</p>
<p>For this, there are <b>ports</b>: numbers from 1 to 65,535. The address is the station, the port is the platform. Every packet of TCP and UDP carries two of them: the <b>source port</b> (where it came from) and the <b>destination port</b> (where it should go).</p>
`
    },
    {
      heading: 'Three areas',
      html: `
<div class="tbl"><table><tr><th>Ports</th><th>Name</th><th>Who uses them?</th></tr><tr><td>1 to 1023</td><td>well-known ports</td><td>Servers. On Linux, only an administrator may open them.</td></tr><tr><td>1024 to 49151</td><td>registered ports</td><td>Programs such as databases, for example 5432 for PostgreSQL</td></tr><tr><td>49152 to 65535</td><td>ephemeral ports</td><td>Your own programs. The computer picks one for each connection.</td></tr></table></div>
<p>You should know a few of them by heart:</p>
<div class="tbl"><table><tr><th>Port</th><th>Service</th><th>Port</th><th>Service</th></tr><tr><td>22</td><td>SSH, a remote command line</td><td>123</td><td>NTP, the time</td></tr><tr><td>25</td><td>SMTP, mail between servers</td><td>443</td><td>HTTPS, encrypted web pages</td></tr><tr><td>53</td><td>DNS, names</td><td>587</td><td>sending mail from your program</td></tr><tr><td>67, 68</td><td>DHCP, automatic addresses</td><td>993</td><td>reading mail (IMAP)</td></tr><tr><td>80</td><td>HTTP, unencrypted web pages</td><td>3389</td><td>RDP, a remote Windows desktop</td></tr></table></div>
`,
      tip: 'Linux itself uses the ports from 32768 to 60999 for its outgoing connections. The official area starts at 49152. Both work, because only your own computer has to know the number.'
    },
    {
      heading: 'The socket',
      html: `
<p>A program that wants to talk opens a <b>socket</b>. A TCP connection is recognised by four values together: source address, source port, destination address, destination port. That is why a hundred visitors can all use port 443 of the same server. And why you can open the same page in two tabs: your computer uses a different source port for each.</p>
<p>A server program <b>listens</b> on a port. But on which address?</p>
<ul><li><code>0.0.0.0:80</code> means: on every address of this computer. Everybody can come.</li><li><code>127.0.0.1:8080</code> means: only programs on this computer itself. From outside, the port looks closed.</li></ul>
`,
      examples: [
        { caption: 'Who is listening here?', noRun: true, lang: 'bash', code: `sudo ss -tlnp      # Linux: TCP, listening, numbers, programs
sudo lsof -iTCP -sTCP:LISTEN -n -P    # macOS
netstat -ano       # Windows, with the number of the process` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ports-sockets-1',
      title: 'Who is listening?',
      instructions: `<p>A server with several programs. Look at the list on the server, then check from Anna's laptop which doors are really open.</p>`,
      kind: 'net',
      net: `laptop anna 12,50 ip=10.0.0.11/24 label=Anna
plain sw 48,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv`,
      more: {srv: { serve: { http: { '/': '<h1>Birch & Co.</h1>\n' }, localweb: { port: 8080, addr: '127.0.0.1', pages: { '/': 'Admin page\n' } }, iperf: true } }},
      open: 'srv',
      h: 230,
      capture: false,
      keep: false,
      goals: [
      { t: 'Look at the list of listening programs on the server, with ss -tlnp', f: function (n, h) { return (h.ran('srv', /ss\s+-\w*l/) && h.saw('srv', /LISTEN/)); } },
      { t: 'From Anna\'s laptop, check port 80 with nc -vz', f: function (n, h) { return (h.ran('anna', /nc .*10\.0\.0\.80\s+80/) && h.saw('anna', /succeeded/)); } },
      { t: 'Also from there, check port 8080', f: function (n, h) { return (h.ran('anna', /nc .*10\.0\.0\.80\s+8080/) && h.saw('anna', /refused/)); } }
    ],
      ask: [
      { q: 'The server says that something listens on 8080. Why can\'t Anna reach it?', options: [['The switch blocks port 8080', 'A switch doesn\'t look at ports. It only knows MAC addresses.'], ['The program only listens on 127.0.0.1', 'Look at the column "Local Address". This program only talks to its own computer.'], ['Port 8080 isn\'t a valid port', 'Every number up to 65535 is allowed.']], answer: 1 }
    ],
      hint: '<code>nc -vz 10.0.0.80 80</code> only knocks at the door and hangs up again.',
      solution: `@srv
sudo ss -tlnp
@anna
nc -vz 10.0.0.80 80
nc -vz 10.0.0.80 8080
@srv
curl 127.0.0.1:8080`
    },
    {
      id: 'ports-sockets-2',
      title: 'Which port belongs to it?',
      instructions: `<p>You want to reach these services. Which port do you need?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['22', '53', '443', '25'],
      items: [
      { text: 'A command line on a server far away', bucket: '22', why: 'SSH' },
      { text: 'Looking up the address for a name', bucket: '53', why: 'DNS' },
      { text: 'Asking for the mail server of a domain', bucket: '53', why: 'That is also DNS.' },
      { text: 'The online shop, encrypted', bucket: '443', why: 'HTTPS' },
      { text: 'Online banking', bucket: '443', why: 'Always encrypted, so HTTPS.' },
      { text: 'One mail server hands over a mail to another one', bucket: '25', why: 'SMTP' },
      { text: 'Copying files with scp', bucket: '22', why: 'scp uses SSH.' }
    ]
    }
  ],
  quiz: [
    { q: 'Two people open the same shop at the same time. How does the server keep the connections apart?', options: ['By the name of the visitors', 'By the addresses and ports of both ends together', 'It can\'t: one of them has to wait', 'By the MAC address'], answer: 1, explain: 'Each visitor has a different source address, and each connection a different source port.' },
    { q: 'A program listens on 127.0.0.1:5432. Who can connect to it?', options: ['Everybody on the internet', 'Everybody in the same network', 'Only programs on the same computer', 'Nobody'], answer: 2, explain: '127.0.0.1 always means "myself". For a database, this is often exactly what you want.' },
    { q: 'Which port does your browser use as the source port?', options: ['Always 443', 'Always 80', 'A free, high number that the computer picks for each connection', 'The same as the server'], answer: 2, explain: 'Only the server needs a fixed number, so that people can find it.' }
  ],
  project:
  {
    id: 'ports-sockets-p',
    title: 'Move the website to another door',
    instructions: `<p>The web server on <code>srv</code> should no longer answer on port 80, but on port <b>8088</b>. The setting is in the file <code>/etc/nginx/nginx.conf</code>.</p>
<ol><li>Read the file with <code>cat</code>.</li><li>Change the line with <code>sudo sed -i 's/listen 80;/listen 8088;/' /etc/nginx/nginx.conf</code>.</li><li>Restart the service with <code>sudo systemctl restart nginx</code>.</li><li>Check on the server and from Anna's laptop.</li></ol>`,
    kind: 'net',
    net: `laptop anna 12,50 ip=10.0.0.11/24 label=Anna
plain sw 48,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv`,
    more: {srv: { files: { '/etc/nginx/nginx.conf': 'server {\n  listen 80;\n  root /var/www/birch;\n}\n' }, serve: { http: { '/': '<h1>Birch & Co.</h1>\n' } } }},
    open: 'srv',
    h: 230,
    capture: false,
    goals: [
    { t: 'The page answers on port 8088', f: function (n, h) { return (h.web('anna', 'http://10.0.0.80:8088/').status === 200); } },
    { t: 'Port 80 is closed', f: function (n, h) { return (!h.open('anna', 'srv', 80)); } },
    { t: 'You have checked it from Anna\'s laptop', f: function (n, h) { return (h.saw('anna', /Birch & Co|succeeded/)); } }
  ],
    hint: 'A program only reads its settings when it starts. Without the restart, nothing changes.',
    solution: `@srv
cat /etc/nginx/nginx.conf
sudo sed -i 's/listen 80;/listen 8088;/' /etc/nginx/nginx.conf
sudo systemctl restart nginx
sudo ss -tlnp
@anna
curl http://10.0.0.80:8088/
nc -vz 10.0.0.80 80`
  }
});
