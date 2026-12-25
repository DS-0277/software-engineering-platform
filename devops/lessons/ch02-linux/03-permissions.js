window.LESSONS.push({
  id: 'permissions',
  title: 'Users, permissions and sudo',
  summary: 'Owners, groups and modes, and why nobody works as root all day.',
  sections: [
    {
      heading: 'Every file has an owner',
      html: `
<p>Linux was built for many people on one machine, so every file belongs to a <b>user</b> and a <b>group</b>. Every running program also acts as some user. <code>ls -l</code> shows who may do what:</p>
<p><code>-rw-r----- 1 cafe adm 812 Dec 25 09:00 api.log</code></p>
<p>The first sign is the type (<code>-</code> file, <code>d</code> folder, <code>l</code> link). Then come three groups of three: what the <b>owner</b> may do, what the <b>group</b> may do, and what <b>everybody else</b> may do.</p>
<div class="tbl"><table><tr><th>Letter</th><th>On a file</th><th>On a folder</th></tr><tr><td><code>r</code> (4)</td><td>Read it</td><td>See the names in it</td></tr><tr><td><code>w</code> (2)</td><td>Change it</td><td>Create, rename and delete things in it</td></tr><tr><td><code>x</code> (1)</td><td>Run it as a program</td><td>Enter it</td></tr></table></div>
<p>Add the numbers and you get the famous three digits: <code>rw-</code> is 4 + 2 = 6, <code>r--</code> is 4, <code>---</code> is 0. So <code>rw-r-----</code> is <code>640</code>.</p>
`
    },
    {
      heading: 'Changing owners and modes',
      html: `
<ul><li><code>chmod 640 file</code> sets the mode with numbers. <code>chmod u+x file</code> adds one right: here <code>x</code> for the user who owns it.</li><li><code>chown cafe:adm file</code> changes owner and group. Only the administrator may do that.</li><li><code>chmod -R</code> works on a whole folder. Use it with care: files and folders need different modes. <code>X</code> (capital) gives <code>x</code> to folders only.</li></ul>
<p>When a program says <b>Permission denied</b>, do not reach for <code>777</code>. That lets every program on the machine change the file. Ask instead: which user runs this program, and which single right is missing?</p>
`
    },
    {
      heading: 'root and sudo',
      html: `
<p>The user <b>root</b> may do everything, without any question. That is why nobody should work as root all day: one typing mistake can erase a server.</p>
<p><code>sudo command</code> runs a single command as root and writes down who did it. Your own account stays harmless, and there is a record.</p>
<p>The rule behind all this is <b>least privilege</b>: every person and every program gets exactly the rights it needs, not more. The café's API runs as the user <code>cafe</code>, which can read its own settings and nothing else. If somebody breaks into the API, they are still locked out of the rest. You will meet this rule again for containers, clusters and cloud accounts.</p>
`,
      tip: '<code>id</code> shows who you are and which groups you are in. A new group only counts after you log in again. That one has cost many people an afternoon.'
    }
  ],
  exercises: [
    {
      id: 'permissions-1',
      title: 'Lock up the password file',
      instructions: `<p>The café's settings are in a bad state: anyone on the server can read the database password.</p>
<ol><li><code>/srv/cafe/secrets.env</code> must belong to the user <code>cafe</code> and the group <code>cafe</code>. Only the owner may read and write it, nobody else may do anything.</li><li><code>/srv/cafe/start.sh</code> must be runnable by everybody, but only its owner may change it.</li></ol>`,
      kind: 'linux',
      setup: `mkdir -p /srv/cafe
echo DB_PASSWORD=marmalade > /srv/cafe/secrets.env; chmod 666 /srv/cafe/secrets.env
printf '#!/bin/bash\\necho started\\n' > /srv/cafe/start.sh; chmod 666 /srv/cafe/start.sh`,
      goals: [
      { t: 'secrets.env belongs to cafe:cafe', sh: '[ "$(stat -c %U:%G /srv/cafe/secrets.env)" = cafe:cafe ]' },
      { t: 'secrets.env is private', sh: '[ "$(stat -c %a /srv/cafe/secrets.env)" = 600 ]' },
      { t: 'start.sh has the right mode', sh: '[ "$(stat -c %a /srv/cafe/start.sh)" = 755 ]' }
    ],
      hint: 'You are not the owner, so every command needs <code>sudo</code> in front. 7 = read, write and run. 5 = read and run.',
      solution: { run: `ls -l /srv/cafe
sudo chown cafe:cafe /srv/cafe/secrets.env
sudo chmod 600 /srv/cafe/secrets.env
sudo chmod 755 /srv/cafe/start.sh
ls -l /srv/cafe` }
    },
    {
      id: 'permissions-2',
      title: 'Permission denied',
      instructions: `<p>The API runs as the user <code>cafe</code> and cannot write its log: <code>Permission denied: /var/log/cafe/api.log</code>. The folder belongs to <code>root</code>, mode <code>755</code>. What is the best repair?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'chmod 777 /var/log/cafe', why: 'It works, and now every program on the server can change or delete the logs.' },
      { text: 'Run the API as root', why: 'Now a hole in the API is a hole in the whole server.' },
      { text: 'chown cafe:adm /var/log/cafe', why: 'The one program that writes there owns the folder. Nobody else gains anything.' },
      { text: 'Turn the log off', why: 'Then you will be blind on the day you need it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does mode <code>640</code> allow?', options: ['Everybody may read, the owner may write', 'The owner may read and write, the group may read, others may do nothing', 'The owner may run the file, others may read', 'The group may delete the file'], answer: 1, explain: '6 = read + write, 4 = read, 0 = nothing.' },
    { q: 'A user has <code>r</code> but not <code>x</code> on a folder. What can the user not do?', options: ['See the names in the folder', 'Enter the folder and open the files in it', 'Know that the folder exists', 'Anything at all'], answer: 1, explain: 'For a folder, <code>x</code> means "enter". Without it, the names are visible but the files stay out of reach.' },
    { q: 'Why is <code>sudo</code> better than logging in as root?', options: ['It is faster', 'It never asks for a password', 'Only single commands get full power, and each one is recorded', 'It works without a network'], answer: 2, explain: 'Your normal account stays harmless, and the log shows who did what.' }
  ],
  project:
  {
    id: 'permissions-p',
    title: 'A folder for the team',
    instructions: `<p>Ada (<code>maya</code> on this server) and you (<code>learner</code>) work on the menu together. Set up a shared folder:</p>
<ol><li>Create the group <code>menu</code>, with both <code>maya</code> and <code>learner</code> in it.</li><li>Create <code>/srv/menu</code>, owned by root and the group <code>menu</code>. The group may read, write and enter it. Others may do nothing.</li><li>New files in it must belong to the group <code>menu</code> <b>automatically</b>, no matter who creates them. The "set group" bit does that: <code>chmod g+s folder</code>.</li></ol>`,
    kind: 'linux',
    goals: [
    { t: 'The group menu has both members', sh: 'id -nG maya | grep -qw menu && id -nG learner | grep -qw menu' },
    { t: 'The folder belongs to the group and is closed to others', sh: '[ "$(stat -c %G /srv/menu)" = menu ] && [ "$(stat -c %a /srv/menu | tail -c 2)" = 0 ] && stat -c %A /srv/menu | grep -q \'^drwxrw[xs]\'' },
    { t: 'New files belong to the group menu', sh: 'su -s /bin/bash maya -c \'touch /srv/menu/.probe\' && [ "$(stat -c %G /srv/menu/.probe)" = menu ]; r=$?; rm -f /srv/menu/.probe; exit $r' }
  ],
    hint: '<code>sudo groupadd menu</code>, <code>sudo usermod -aG menu maya</code>, then <code>mkdir</code>, <code>chgrp</code> and <code>chmod</code>. Do not forget the <code>-a</code>: without it, <code>usermod -G</code> removes the user from all other groups.',
    solution: { run: `sudo groupadd menu
sudo usermod -aG menu maya
sudo usermod -aG menu learner
sudo mkdir /srv/menu
sudo chgrp menu /srv/menu
sudo chmod 770 /srv/menu
sudo chmod g+s /srv/menu
ls -ld /srv/menu` }
  }
});
