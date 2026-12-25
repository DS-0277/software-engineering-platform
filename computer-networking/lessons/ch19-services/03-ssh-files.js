window.LESSONS.push({
  id: 'ssh-files',
  title: 'SSH and moving files',
  summary: 'A command line on a distant computer, keys in place of passwords, tunnels, and folders over the network.',
  sections: [
    {
      heading: 'A safe line to another computer',
      html: `
<p><b>SSH</b> gives you a command line on another machine, over TCP port 22. As with TLS, both sides first agree on a key, and from then on everything is encrypted. Its predecessor, <b>telnet</b>, sends every letter in the open, the password too. Never use it over a network that you don't fully control.</p>
`
    },
    {
      heading: '"The authenticity can\'t be established"',
      html: `
<p>On the first visit, SSH shows you the <b>fingerprint</b> of the server and asks. Compare it with one that you got in another way, for example from the operator. Your answer is stored in <code>~/.ssh/known_hosts</code>. If the key is suddenly a different one, SSH refuses with a big warning: either the server was newly set up, or somebody stands in between.</p>
`
    },
    {
      heading: 'A key in place of a password',
      html: `
<p>You make a pair of keys. The <b>public</b> one goes into <code>~/.ssh/authorized_keys</code> on the server, the <b>private</b> one never leaves your computer. The server sets a task that only the private key can solve. No password travels, and guessing is hopeless.</p>
`,
      examples: [
        { caption: 'Once, and never type a password again', noRun: true, lang: 'console', code: `$ ssh-keygen -t ed25519
$ ssh-copy-id anna@gate.birch.example
$ ssh anna@gate.birch.example` }
      ],
      tip: 'Protect the private key with a passphrase, or use a key that lives in a security key or in the chip of the computer (<code>ed25519-sk</code>). Many companies now give out short-lived SSH certificates, so that nobody has to clean up old keys.'
    },
    {
      heading: 'Tunnels',
      html: `
<p>SSH can carry other connections inside its own.</p>
<div class="tbl"><table><tr><th>Command</th><th>What happens</th></tr><tr><td><code>ssh -L 8080:10.0.0.80:80 gate</code></td><td>Port 8080 <b>here</b> leads over the gate to 10.0.0.80</td></tr><tr><td><code>ssh -R 9000:localhost:3000 gate</code></td><td>Port 9000 <b>on the gate</b> leads back to port 3000 here</td></tr><tr><td><code>ssh -J gate anna@10.0.0.80</code></td><td>Log in through the gate, to a machine behind it</td></tr></table></div>
`
    },
    {
      heading: 'Files over the network',
      html: `
<div class="tbl"><table><tr><th>Name</th><th>Made for</th><th>Port</th></tr><tr><td>SCP, SFTP</td><td>Copying files over SSH, without any other server</td><td>22</td></tr><tr><td>rsync</td><td>Copying only what has changed, usually over SSH</td><td>22</td></tr><tr><td>SMB</td><td>Shared folders in an office: Windows, Mac and Linux</td><td>445</td></tr><tr><td>NFS</td><td>Shared folders between Linux servers</td><td>2049</td></tr><tr><td>FTP</td><td>Old and unencrypted, please replace</td><td>21</td></tr></table></div>
<p>SMB and NFS behave like a hard disk: programs open files and lock them. For that, they send many small questions, so they become slow over long distances. Never let port 445 be reachable from the internet. For large amounts and for other programs, <b>object storage</b> over HTTPS has taken their place in the cloud.</p>
`
    }
  ],
  exercises: [
    {
      id: 'ssh-files-1',
      title: 'A tunnel to a hidden server',
      instructions: `<p>Anna is at home. The stock system <code>10.0.0.80:8080</code> is only reachable inside the office. The only door is <code>gate.birch.example</code>, with SSH. Her password there is <code>pine4</code>.</p>
<ol><li>Try the direct way: <code>curl -m 3 http://10.0.0.80:8080/</code></li><li>Open a tunnel: <code>ssh -fN -L 8080:10.0.0.80:8080 anna@gate.birch.example</code>. Answer the question with <code>yes</code>, then type the password.</li><li>Now ask your own computer: <code>curl http://localhost:8080/</code></li><li>Look at the packets on Anna's side.</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,30 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label="Anna, at home"
router net 32,30 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
server ns 32,76 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS server"
server gate 57,30 ip=203.0.113.5/24 gw=203.0.113.1 cards=eth0,eth1 label="gate, SSH only"
switch sw 77,50 label="Office switch"
server stock 92,20 ip=10.0.0.80/24 label="Stock system"
server files 92,76 ip=10.0.0.70/24 label="File server"
anna -- net:g0/0 ms=15
net:g0/2 -- ns
net:g0/1 -- gate:eth0 ms=5
gate:eth1 -- sw
sw -- stock
sw -- files`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'gate 300 A 203.0.113.5\n'}}}},
gate:{more:[{on:'eth1',ip:'10.0.0.1/24'}],serve:{ssh:{users:{tom:'oak7',anna:'pine4'}}},fw:{on:true,rules:[{act:'allow',port:22,proto:'tcp'}]}},
stock:{serve:{http:{port:8080,pages:{'/':'<h1>Stock system</h1>\nOak chairs: 12\n'}},ssh:{users:{anna:'pine4'}}}},
files:{serve:{ssh:{users:{anna:'pine4'}}},files:{'prices.csv':'chair;89\ntable;349\n'}}},
      open: 'anna',
      h: 280,
      cap: 'anna',
      goals: [
      { t: 'The direct way is closed', f: function (n, h) { return (h.ran('anna', /curl .*10\.0\.0\.80:8080/)); } },
      { t: 'The stock system answers over the tunnel', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /curl .*localhost:8080/.test(l.line) && /Oak chairs/.test(l.out); })); } },
      { t: 'Somebody on the way sees SSH', f: function (n, h) { return (h.seen('ssh', 'anna')); } }
    ],
      ask: [
      { q: 'What does the provider between Anna and the office see?', options: [['An SSH connection to the gate, and how much goes over it', 'Address, port and amount. The contents are unreadable.'], ['"Oak chairs: 12"', 'Only in the office itself, between gate and stock, does this page travel in the open.'], ['That Anna visits 10.0.0.80', 'That address stands inside the encrypted packets.']], answer: 0 }
    ],
      hint: '<code>-N</code> means: no command line, only the tunnel. <code>-f</code> sends it into the background after the password.',
      solution: `@anna
curl -m 3 http://10.0.0.80:8080/
ssh -fN -L 8080:10.0.0.80:8080 anna@gate.birch.example
yes
pine4
curl http://localhost:8080/`
    },
    {
      id: 'ssh-files-2',
      title: 'The big warning',
      instructions: `<p>You type <code>ssh gate</code>, and it says: <code>REMOTE HOST IDENTIFICATION HAS CHANGED!</code> What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the line in known_hosts and go on', why: 'That is exactly how an attacker would like it. First find out why.' },
      { text: 'Ask the operator whether the server was newly set up, and compare the fingerprint', why: 'If that is so, <code>ssh-keygen -R gate</code> removes the old one.' },
      { text: 'Log in with telnet', why: 'Then everybody on the way reads your password.' },
      { text: 'Restart the laptop', why: 'The key of the server won\'t change through that.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which part of the key pair goes onto the server?', options: ['The private key', 'The public key', 'Both', 'Neither, only the fingerprint'], answer: 1, explain: 'Into ~/.ssh/authorized_keys. The private key stays with you.' },
    { q: 'What does <code>ssh -L 5432:db:5432 gate</code> do?', options: ['It opens port 5432 on the gate for everybody', 'It copies the database', 'It makes the database behind the gate reachable on your own port 5432', 'It logs you in on db'], answer: 2, explain: 'L is for local: the entrance is here.' },
    { q: 'Why is telnet dangerous?', options: ['It is slow', 'It needs port 23', 'It only works on Cisco devices', 'Everything, the password too, travels in readable form'], answer: 3, explain: 'Anybody on the way can read along. SSH does the same thing, encrypted.' },
    { q: 'A Windows office wants a shared drive for everybody. Which protocol?', options: ['SMB', 'SCP', 'SMTP', 'NTP'], answer: 0, explain: 'It behaves like a hard disk, with locks and permissions. Only inside the network or over a VPN.' }
  ],
  project:
  {
    id: 'ssh-files-p',
    title: 'Only with a key',
    instructions: `<p>In the log of the gate, there are thousands of attempts to guess passwords. Tom wants only keys to count from now on. And Anna needs the price list from the file server.</p>
<ol><li>On Anna's laptop: <code>ssh-keygen -t ed25519</code>, then <code>ssh-copy-id anna@gate.birch.example</code></li><li>Try whether it works without a password: <code>ssh anna@gate.birch.example hostname</code></li><li>Now, on <code>gate</code>, set <code>PasswordAuthentication no</code> in <code>/etc/ssh/sshd_config</code>, and load it: <code>sudo systemctl reload ssh</code></li><li>Fetch <code>prices.csv</code> from the file server through the gate: <code>scp -J anna@gate.birch.example anna@10.0.0.70:prices.csv .</code> The password there is <code>pine4</code>.</li></ol>`,
    kind: 'net',
    net: `laptop anna 9,30 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label="Anna, at home"
router net 32,30 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
server ns 32,76 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS server"
server gate 57,30 ip=203.0.113.5/24 gw=203.0.113.1 cards=eth0,eth1 label="gate, SSH only"
switch sw 77,50 label="Office switch"
server stock 92,20 ip=10.0.0.80/24 label="Stock system"
server files 92,76 ip=10.0.0.70/24 label="File server"
anna -- net:g0/0 ms=15
net:g0/2 -- ns
net:g0/1 -- gate:eth0 ms=5
gate:eth1 -- sw
sw -- stock
sw -- files`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'gate 300 A 203.0.113.5\n'}}}},
gate:{more:[{on:'eth1',ip:'10.0.0.1/24'}],serve:{ssh:{users:{tom:'oak7',anna:'pine4'}}},fw:{on:true,rules:[{act:'allow',port:22,proto:'tcp'}]}},
stock:{serve:{http:{port:8080,pages:{'/':'<h1>Stock system</h1>\nOak chairs: 12\n'}},ssh:{users:{anna:'pine4'}}}},
files:{serve:{ssh:{users:{anna:'pine4'}}},files:{'prices.csv':'chair;89\ntable;349\n'}}},
    open: 'anna',
    h: 280,
    cap: false,
    goals: [
    { t: 'Anna gets in with her key', f: function (n, h) { return (/gate/.test(h.show('anna', 'ssh -o BatchMode=yes anna@gate.birch.example hostname'))); } },
    { t: 'The gate no longer takes passwords', f: function (n, h) { return (h.dev('gate').services.ssh.conf.passwordauthentication === 'no'); } },
    { t: 'The price list is on Anna\'s laptop', f: function (n, h) { return (/chair;89/.test(h.dev('anna').files['prices.csv'] || '')); } }
  ],
    ask: [
    { q: 'Why in this order, first the key and then the setting?', options: [['Otherwise the key can\'t be made', 'Making it has nothing to do with the server.'], ['Otherwise you lock yourself out', 'With the passwords switched off and no key on the server, nobody gets in any more. Keep one session open until the test has worked.'], ['The order doesn\'t matter', 'Then try it out on a server that is three hours away.']], answer: 1 }
  ],
    hint: '<code>sudo sed -i \'s/PasswordAuthentication yes/PasswordAuthentication no/\' /etc/ssh/sshd_config</code>',
    solution: `@anna
ssh-keygen -t ed25519
ssh-copy-id anna@gate.birch.example
yes
pine4
ssh anna@gate.birch.example hostname
@gate
sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl reload ssh
@anna
scp -J anna@gate.birch.example anna@10.0.0.70:prices.csv .
yes
pine4
cat prices.csv`
  }
});
