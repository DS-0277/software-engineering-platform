window.LESSONS.push({
  id: 'ssh',
  title: 'SSH and remote work',
  summary: 'Keys, agents, config files and jump hosts, and a server that only lets the right people in.',
  sections: [
    {
      heading: 'A safe line to another computer',
      html: `
<p><b>SSH</b> opens a shell on another computer, through an encrypted line: <code>ssh maya@web-1</code>. You could log in with a password, but passwords are guessed all day long by robots on the internet. So servers use <b>keys</b>.</p>
`
    },
    {
      heading: 'A pair of keys',
      html: `
<p><code>ssh-keygen -t ed25519</code> makes two files:</p>
<ul><li><code>~/.ssh/id_ed25519</code> is the <b>private key</b>. It never leaves your computer. Protect it with a passphrase.</li><li><code>~/.ssh/id_ed25519.pub</code> is the <b>public key</b>. You may give it to anyone. It is like a padlock: whoever has it can lock something that only your private key opens.</li></ul>
<p>The server keeps a list of padlocks in <code>~/.ssh/authorized_keys</code>. When you connect, it sends a riddle that only your private key can solve. The key itself is never sent.</p>
<p>The first time you connect, SSH shows the server's fingerprint and asks whether you trust it. It remembers the answer in <code>known_hosts</code>. If the fingerprint changes later, SSH stops with a loud warning. Find out why before you go on.</p>
`
    },
    {
      heading: 'A config file instead of long commands',
      html: `
<p>Put your servers into <code>~/.ssh/config</code>, and <code>ssh web</code> is enough:</p>
`,
      examples: [
        { caption: '~/.ssh/config', noRun: true, lang: 'console', code: `Host bastion
  HostName 203.0.113.10
  User maya

Host web-1 web-2
  User maya
  IdentityFile ~/.ssh/id_ed25519
  ProxyJump bastion` }
      ]
    },
    {
      heading: 'Jump hosts and hardening',
      html: `
<p>Most servers should not be reachable from the internet at all. One small, well-guarded machine is: the <b>jump host</b>, or bastion. <code>ProxyJump bastion</code> goes through it, and your key still never leaves your laptop.</p>
<p>On every server, these lines in <code>/etc/ssh/sshd_config</code> are worth more than any tool:</p>
<div class="tbl"><table><tr><th>Setting</th><th>Why</th></tr><tr><td><code>PasswordAuthentication no</code></td><td>Nothing left to guess</td></tr><tr><td><code>PermitRootLogin no</code></td><td>Everyone logs in with their own name</td></tr><tr><td><code>AllowUsers maya kim</code></td><td>Only these accounts may enter</td></tr></table></div>
<p>Keep one session open while you change this file, check it with <code>sshd -t</code>, and test a <b>new</b> login before you close the old one. Otherwise you may lock yourself out.</p>
`
    }
  ],
  exercises: [
    {
      id: 'ssh-1',
      title: 'Get in with a key',
      instructions: `<p>You have a new laptop and need access to the server <code>harbour-1</code> (user <code>maya</code>). For the first login you may use the password, which <code>ssh-copy-id</code> does for you.</p>
<ol><li>Make a key pair of the type <code>ed25519</code>.</li><li>Copy the public key to <code>maya@harbour-1</code>.</li><li>Log in with it: <code>ssh maya@harbour-1 hostname</code>.</li></ol>`,
      kind: 'ops',
      boards: [],
      world: function () { return {cwd: '~', servers: { 'harbour-1': { ip: '10.0.0.11', ssh: { user: 'maya' } } }, boards: []}; },
      goals: [
      { t: 'You have a key pair', f: function (w, h) { return (!!h.file('~/.ssh/id_ed25519.pub')); } },
      { t: 'The server knows your public key', f: function (w, h) { return (/ssh-ed25519/.test(h.srv('harbour-1').files['/home/maya/.ssh/authorized_keys'] || '')); } },
      { t: 'You logged in', f: function (w, h) { return ((w.logins || []).some(function (l) { return l.host === 'harbour-1' && l.user === 'maya'; })); } }
    ],
      hint: '<code>ssh-keygen -t ed25519</code>, then <code>ssh-copy-id maya@harbour-1</code>.',
      solution: { run: `ssh maya@harbour-1 hostname
ssh-keygen -t ed25519 -C "maya@laptop"
ssh-copy-id maya@harbour-1
ssh maya@harbour-1 hostname` }
    },
    {
      id: 'ssh-2',
      title: 'Through the jump host',
      instructions: `<p><code>db-1</code> has no address on the internet. You reach it only through <code>bastion</code>. Your key is already on both machines.</p>
<p>Write a <code>~/.ssh/config</code> so that the short command <code>ssh db-1 hostname</code> works.</p>`,
      kind: 'ops',
      files: {
      '~/.ssh/config': `# bastion: 203.0.113.10, user maya
# db-1:    10.0.0.20,    user maya, only through bastion

Host bastion
  HostName 203.0.113.10
`,
      '~/.ssh/id_ed25519': `-----BEGIN OPENSSH PRIVATE KEY-----
(pretend key)
-----END OPENSSH PRIVATE KEY-----
`,
      '~/.ssh/id_ed25519.pub': `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIdemoKeyOfMaya maya@laptop
`
    },
      open: ["~/.ssh/config"],
      boards: [],
      world: function () { return {cwd: '~', servers: { bastion: { ip: '203.0.113.10', ssh: { user: 'maya' }, files: { '/home/maya/.ssh/authorized_keys': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIdemoKeyOfMaya maya@laptop\n' } }, 'db-1': { ip: '10.0.0.20', ssh: { user: 'maya', from: 'bastion' }, files: { '/home/maya/.ssh/authorized_keys': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIdemoKeyOfMaya maya@laptop\n' } } }}; },
      goals: [
      { t: '<code>ssh bastion</code> logs in as maya', f: function (w, h) { return ((w.logins || []).some(function (l) { return l.host === 'bastion' && l.user === 'maya'; })); } },
      { t: 'You reached db-1 through the bastion', f: function (w, h) { return ((w.logins || []).some(function (l) { return l.host === 'db-1' && l.from === 'bastion'; })); } }
    ],
      hint: 'Two <code>Host</code> blocks. Both need <code>User maya</code>, and db-1 also needs <code>ProxyJump bastion</code>.',
      solution: { files: {
      '~/.ssh/config': `Host bastion
  HostName 203.0.113.10
  User maya

Host db-1
  HostName 10.0.0.20
  User maya
  ProxyJump bastion
`
    }, run: `ssh bastion hostname
ssh db-1 hostname` }
    }
  ],
  quiz: [
    { q: 'Which file may you send to a colleague who sets up a server for you?', options: ['<code>id_ed25519</code>', '<code>id_ed25519.pub</code>', '<code>known_hosts</code>', 'Both key files'], answer: 1, explain: 'Only the public half. If the private half ever leaves your computer, make a new pair.' },
    { q: 'SSH warns: "REMOTE HOST IDENTIFICATION HAS CHANGED". What do you do?', options: ['Delete the warning and go on, it is always harmless', 'Find out whether the server was rebuilt, before you connect', 'Turn off the check for good', 'Send your password instead of the key'], answer: 1, explain: 'It is often a rebuilt server, but it can also be someone standing between you and the server.' },
    { q: 'What is the advantage of <code>ProxyJump</code> over storing your private key on the bastion?', options: ['It is slower but safer for the disk', 'The key never leaves your laptop, so a broken-into bastion cannot steal it', 'It works without a public key', 'The bastion needs no user account'], answer: 1, explain: 'The jump host only passes encrypted data along.' }
  ],
  project:
  {
    id: 'ssh-p',
    title: 'Harden a server',
    instructions: `<p>You are logged in to <code>harbour-1</code>. Its SSH settings are the defaults from ten years ago. Change <code>/etc/ssh/sshd_config</code> so that</p>
<ol><li>nobody can log in with a password,</li><li>root cannot log in at all,</li><li>only <code>maya</code> and <code>kim</code> may log in.</li></ol>
<p>Check the file with <code>sshd -t</code> <b>before</b> you reload the service with <code>systemctl reload ssh</code>.</p>`,
    kind: 'ops',
    files: {
    '/etc/ssh/sshd_config': `Port 22
PermitRootLogin yes
PasswordAuthentication yes
#MaxAuthTries 6
X11Forwarding yes
`,
    '/etc/systemd/system/ssh.service': `[Unit]
Description=OpenSSH server

[Service]
ExecStart=/usr/sbin/sshd -D
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure

[Install]
WantedBy=multi-user.target
`
  },
    open: ["/etc/ssh/sshd_config"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/ssh', home: '/root', user: 'root',
server: { name: 'harbour-1', users: ['maya', 'kim'], start: ['ssh'], programs: { '/usr/sbin/sshd': { port: 22, addr: '0.0.0.0' } } }}; },
    goals: [
    { t: 'No passwords', f: function (w, h) { return (/^passwordauthentication no$/m.test(h.sh('sshd -T').out)); } },
    { t: 'No root login', f: function (w, h) { return (/^permitrootlogin no$/m.test(h.sh('sshd -T').out)); } },
    { t: 'Only maya and kim', f: function (w, h) { return (/^allowusers (maya kim|kim maya)$/m.test(h.sh('sshd -T').out)); } },
    { t: 'You checked the file and then reloaded', f: function (w, h) { return ((function () { var L = w.log.map(function (l) { return l.line; }), r = L.findIndex(function (l) { return /systemctl (reload|restart) ssh/.test(l); }), t = w.log.findIndex(function (l) { return /sshd -t/.test(l.line) && !l.code; }); return t >= 0 && r > t; })()); } }
  ],
    hint: 'The settings are called <code>PasswordAuthentication</code>, <code>PermitRootLogin</code> and <code>AllowUsers</code>.',
    solution: { files: {
    '/etc/ssh/sshd_config': `Port 22
PermitRootLogin no
PasswordAuthentication no
AllowUsers maya kim
MaxAuthTries 3
X11Forwarding no
`
  }, run: `sshd -t
systemctl reload ssh` }
  }
});
