window.LESSONS.push({
  id: 'fix-tcp',
  title: 'Break-fix: TCP and UDP',
  summary: 'Five slow or failing connections, solved from captures.',
  sections: [
    {
      heading: 'A short method',
      html: `
<p>Five tickets, all of the kind "it doesn't work" or "it's so slow". The first question decides everything: <b>does the connection come about?</b></p>
<ol><li><b>No:</b> how does it fail? Refused at once: the service. Silence: a firewall or the way.</li><li><b>Yes, but slow:</b> look at three numbers. Retr (losses), the window, the travel time under load.</li><li><b>Yes, but no answer:</b> the program is stuck. <code>ss -tan</code> on the server shows it.</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'fix-tcp-1',
      title: 'Ticket 1: Works for me',
      instructions: `<p>Ben: "The new shop page is ready, I've tested it on the server, it works!" Anna: "I only get *refused*." Both are right.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label="Shop server"
anna -- sw
sw -- srv`,
      more: {srv: { files: { '/etc/nginx/nginx.conf': 'server {\n  listen 127.0.0.1:80;\n  root /var/www/shop;\n}\n' }, serve: { http: { '/': '<h1>New shop</h1>\n' } } }},
      open: 'anna',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'Anna sees the page', f: function (n, h) { return (h.web('anna', 'http://10.0.0.80/').status === 200); } },
      { t: 'You have looked at who listens where', f: function (n, h) { return (h.ran('srv', /ss\s+-\w*l/)); } }
    ],
      hint: 'In which line of <code>ss -tlnp</code> is port 80, and in front of it, which address? The setting is in <code>/etc/nginx/nginx.conf</code>.',
      solution: `@anna
curl http://10.0.0.80/
@srv
sudo ss -tlnp
cat /etc/nginx/nginx.conf
sudo sed -i 's/127.0.0.1:80/80/' /etc/nginx/nginx.conf
sudo systemctl restart nginx
@anna
curl http://10.0.0.80/`
    },
    {
      id: 'fix-tcp-2',
      title: 'Ticket 2: Since the update',
      instructions: `<p>Lena: "Since the server was updated, the speed test only says *timed out*. The website works." Nothing was changed on the network.</p>`,
      kind: 'net',
      net: `laptop lena 14,50 ip=10.0.0.13/24 label=Lena
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
lena -- sw
sw -- srv`,
      more: {srv: { serve: { http: { '/': 'ok\n' }, iperf: true }, fw: { on: true, def: 'deny', rules: [{ act: 'allow', port: 80, proto: 'tcp' }, { act: 'allow', port: 5201, proto: 'udp' }] } }},
      open: 'lena',
      h: 220,
      cap: 'lena',
      goals: [
      { t: 'The speed test works again', f: function (n, h) { return (h.open('lena', 'srv', 5201)); } },
      { t: 'The website still works', f: function (n, h) { return (h.web('lena', 'http://10.0.0.80/').status === 200); }, keep: true },
      { t: 'The firewall is still on and blocks everything else', f: function (n, h) { return (h.dev('srv').fw.on && h.dev('srv').fw.def === 'deny' && !h.dev('srv').fw.rules.some((r) => !r.port && r.act === 'allow')); }, keep: true },
      { t: 'You have looked at the rules', f: function (n, h) { return (h.ran('srv', /ufw status/)); } }
    ],
      hint: 'Read the rule for 5201 carefully, up to the end of the line. Which protocol does iperf3 use for its connection?',
      solution: `@lena
nc -vz -w 4 10.0.0.80 5201
@srv
sudo ufw status
sudo ufw allow 5201/tcp
@lena
nc -vz -w 4 10.0.0.80 5201`
    },
    {
      id: 'fix-tcp-3',
      title: 'Ticket 3: The shop stops every hour',
      instructions: `<p>Cleo: "The shop runs for a while after every restart. Then the page only loads and loads." At the moment, it is hanging again. Have a look at the connections on the server, then at <code>/etc/shop/app.conf</code>.</p>`,
      kind: 'net',
      net: `laptop cleo 14,18 ip=10.0.0.14/24 label=Cleo
laptop anna 14,82 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label="Shop server"
cleo -- sw
anna -- sw
sw -- srv`,
      more: {srv: { files: { '/etc/shop/app.conf': '# shop\nport 8080;\nworkers 4;\nclose_connections no;\n' }, serve: { app: { port: 8080, max: 4, pages: { '/': '<h1>Birch shop</h1>\n' } } } }},
      open: 'cleo',
      h: 240,
      cap: 'cleo',
      play: `@anna
curl -s -m 3 http://10.0.0.80:8080/
curl -s -m 3 http://10.0.0.80:8080/
curl -s -m 3 http://10.0.0.80:8080/
curl -s -m 3 http://10.0.0.80:8080/`,
      goals: [
      { t: 'You have seen the connections that hang', f: function (n, h) { return (h.saw('srv', /CLOSE-WAIT/)); } },
      { t: 'The program closes its connections', f: function (n, h) { return (/close_connections\s+yes/.test(h.dev('srv').files['/etc/shop/app.conf'])); } },
      { t: 'The shop answers Cleo again', f: function (n, h) { return (n.lines.some((l) => !l.before && l.dev === 'cleo' && /Birch shop/.test(l.out))); } }
    ],
      hint: 'A restart alone isn\'t enough: after four visitors, it hangs again. Change <code>no</code> to <code>yes</code> with sed, then <code>sudo systemctl restart shop</code>.',
      solution: `@cleo
curl -m 5 http://10.0.0.80:8080/
@srv
ss -tan
cat /etc/shop/app.conf
sudo sed -i 's/close_connections no/close_connections yes/' /etc/shop/app.conf
sudo systemctl restart shop
@cleo
curl -m 5 http://10.0.0.80:8080/`
    },
    {
      id: 'fix-tcp-4',
      title: 'Ticket 4: Calls break up at four',
      instructions: `<p>Every day at four o'clock, when the backup runs, the phone calls break up. The line has 10 Mbit/s and isn't damaged. Start the backup on the backup computer, measure from the phone corner, and fix it <b>on R1</b>, without stopping the backup.</p>`,
      kind: 'net',
      net: `pc backup 10,18 ip=10.0.1.20/24 gw=10.0.1.1 label=Backup
laptop phones 10,82 ip=10.0.1.30/24 gw=10.0.1.1 label=Phones
plain sw 36,50 label=Switch
router r1 62,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 host=R1
server pbx 90,50 ip=10.0.2.80/24 gw=10.0.2.1 label="Phone server"
backup -- sw
phones -- sw
sw -- r1:g0/0
r1:g0/1 -- pbx rate=10 ms=8 queue=800`,
      more: {pbx: { serve: { iperf: true } }},
      open: 'phones',
      h: 280,
      capture: false,
      goals: [
      { t: 'You have measured the travel time during the backup', f: function (n, h) { return (h.saw('phones', /rtt min\/avg\/max\/mdev = ([2-9]\d\d|\d{4})\.\d+\//)); } },
      { t: 'With the backup running, ping stays below 60 ms', f: function (n, h) { return (n.lines.some((l, i) => l.dev === 'phones' && /rtt/.test(l.out) && +/= [\d.]+\/([\d.]+)\//.exec(l.out)[1] < 60 && n.lines.slice(0, i).some((k) => /rtt.*= ([2-9]\d\d|\d{4})\./.test(k.out)))); } },
      { t: 'The queue on R1 is short', f: function (n, h) { return (h.real('r1', 'g0/1').queue >= 5 && h.real('r1', 'g0/1').queue <= 60); } }
    ],
      hint: 'Start with <code>iperf3 -c 10.0.2.80 -t 30 &amp;</code> on Backup. How long is the queue at the slow port? <code>show interfaces g0/1</code> says it.',
      solution: `@backup
iperf3 -c 10.0.2.80 -t 30 &
@wait 6
@phones
ping -c 3 10.0.2.80
@r1
show interfaces g0/1
configure terminal
interface g0/1
hold-queue 20 out
end
@wait 10
@phones
ping -c 3 10.0.2.80`
    }
  ],
  quiz: [
    { q: 'A transfer is slow. Retr is 0, and the window of the receiver is always 32 kilobytes. What limits it?', options: ['The cable', 'The receive buffer of the other side', 'The firewall', 'DNS'], answer: 1, explain: 'No losses, but a small window: raise the limit on the receiver.' },
    { q: 'A new firewall rule says "5201/udp ALLOW". Why does the TCP connection to 5201 still time out?', options: ['The port is too high', 'TCP and UDP have separate ports, so the rule only fits UDP', 'UDP is faster', 'ufw needs a restart'], answer: 1, explain: '5201/tcp and 5201/udp are two different doors.' },
    { q: 'The program on the server hangs, although the handshake works. Where do you look first?', options: ['At the switch', 'At the DNS records', 'At the connections on the server: ss -tan, column Recv-Q and state', 'At the cable'], answer: 2, explain: 'The kernel does the handshake. Even if the program is stuck, the connection comes about.' }
  ],
  project:
  {
    id: 'fix-tcp-p',
    title: 'Ticket 5: Three complaints, one server',
    instructions: `<p>Monday morning. Dan, in the branch office, can't work: "The website: *refused*. The upload to port 8080: *timed out*. And the nightly copy crawls."</p>
<p>The server <code>srv</code> is in the main office, the line has 50 Mbit/s and a travel time of 100 ms. Fix all three:</p>
<ol><li>The website on port 80 answers.</li><li>Port 8080 can be reached (the firewall stays on).</li><li>The copy to the server reaches more than 20 Mbit/s: <code>iperf3 -c 10.0.2.80 -t 10</code>.</li></ol>`,
    kind: 'net',
    net: `laptop dan 10,50 ip=10.0.1.15/24 gw=10.0.1.1 label=Dan
router r1 48,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 host=R1
server srv 88,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Server
dan -- r1:g0/0
r1:g0/1 -- srv rate=50 ms=50 queue=300`,
    more: {srv: { stopped: { http: { '/': '<h1>Birch & Co.</h1>\n' } }, serve: { iperf: true, app: { port: 8080, max: 20, pages: { '/': 'upload\n' } } }, sys: { 'net.ipv4.tcp_rmem': '4096 32768 32768' }, fw: { on: true, def: 'deny', rules: [{ act: 'allow', port: 80, proto: 'tcp' }, { act: 'allow', port: 5201 }] } }},
    open: 'dan',
    h: 220,
    cap: 'dan',
    goals: [
    { t: 'The website answers', f: function (n, h) { return (h.web('dan', 'http://10.0.2.80/').status === 200); } },
    { t: 'Port 8080 can be reached', f: function (n, h) { return (h.open('dan', 'srv', 8080)); } },
    { t: 'The copy runs at more than 20 Mbit/s', f: function (n, h) { return (h.saw('dan', /(2\d|3\d|4\d)\.\d Mbits\/sec\s+\d+\s+sender/)); } },
    { t: 'The firewall is still on', f: function (n, h) { return (h.dev('srv').fw.on && h.dev('srv').fw.def === 'deny'); }, keep: true }
  ],
    hint: 'Refused: the service. Timed out: the firewall. Slow without losses: the window, so <code>sysctl net.ipv4.tcp_rmem</code> on the receiver. 50 Mbit/s × 0.1 s = about 625 kilobytes.',
    solution: `@dan
curl http://10.0.2.80/
nc -vz -w 4 10.0.2.80 8080
iperf3 -c 10.0.2.80 -t 4
@srv
systemctl status nginx
sudo systemctl start nginx
sudo ufw status
sudo ufw allow 8080/tcp
sysctl net.ipv4.tcp_rmem
sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"
@dan
curl http://10.0.2.80/
nc -vz -w 4 10.0.2.80 8080
iperf3 -c 10.0.2.80 -t 10`
  }
});
