window.LESSONS.push({
  id: 'ansible-basics',
  title: 'Ansible basics',
  summary: 'A list of servers, a list of states, and an SSH connection. Nothing needs to be installed on the servers.',
  sections: [
    {
      heading: 'OpenTofu builds the house, Ansible furnishes it',
      html: `
<p>OpenTofu creates a server. But the server is empty: no nginx, no users, no settings. You could log in and type 40 commands. For three servers, that is 120 commands, and one is always forgotten.</p>
<p><b>Ansible</b> connects by SSH and brings each server into a described state. It needs three things:</p>
<ul><li><b>Inventory</b>: which servers are there, and in which groups?</li><li><b>Playbook</b>: what should be true on them?</li><li><b>Modules</b>: the tools for it, such as <code>apt</code>, <code>copy</code>, <code>service</code>, <code>user</code></li></ul>
<p>Read the names of the tasks: they describe <b>states</b> ("is installed"), not actions ("install"). That is no accident.</p>
`,
      examples: [
        { caption: 'site.yaml', noRun: true, lang: 'yaml', code: `- name: Web servers
  hosts: web                    # this group from the inventory
  become: true                  # work as root (sudo)
  tasks:
    - name: nginx is installed
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: nginx is running, also after a restart
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true` }
      ]
    },
    {
      heading: 'Running twice, harmlessly',
      html: `
<p>Each module looks first, and acts only if something is missing. For each server, the summary says:</p>
<ul><li><code>ok</code>: it was already right</li><li><code>changed</code>: it was changed</li><li><code>failed</code>, <code>unreachable</code>: something went wrong</li></ul>
<p>The second run of a good playbook shows <b><code>changed=0</code></b>. That is the most important test of all. Tasks with <code>shell</code> or <code>command</code> cannot know whether they are needed. So they always report "changed", unless you tell them, with <code>creates:</code> or <code>changed_when:</code>.</p>
`
    },
    {
      heading: 'Quick commands',
      html: `
<p>Without a playbook, you can ask all servers something at once: <code>ansible all -i inventory.ini -a "df -h /"</code>. This is good for looking. For <b>changing</b>, take a playbook: otherwise nobody will know about it next week.</p>
`,
      tip: 'With <code>--limit web-1</code>, you try a change on one server first. With <code>serial: 1</code> in the playbook, Ansible takes one server after the other, so that the website never disappears completely.'
    }
  ],
  exercises: [
    {
      id: 'ansible-basics-1',
      title: 'Who needs what?',
      instructions: `<p>Extend the setup:</p>
<ol><li>In the inventory, there should be a second group <code>db</code> with the server <code>db-1</code>.</li><li>In <code>site.yaml</code>, a <b>first</b> play for <b>all</b> servers: a user <code>ann</code> exists, and <code>chrony</code> (the right time) is installed and running.</li><li>A second play for <code>db</code> only: <code>postgresql</code> is installed.</li></ol>
<p>On <code>web-1</code>, there must be no PostgreSQL. Run it until <code>changed=0</code>.</p>`,
      kind: 'ops',
      files: {
      'inventory.ini': `[web]
web-1
`,
      'site.yaml': `- name: Everywhere
  hosts: all
  become: true
  tasks: []
`
    },
      open: ["site.yaml","inventory.ini"],
      boards: ["servers"],
      world: function () { return {cwd: 'ops', servers: { 'web-1': { ip: '10.20.1.11' }, 'db-1': { ip: '10.20.1.21' } }}; },
      goals: [
      { t: 'ann and the right time are everywhere', f: function (w, h) { return (['web-1', 'db-1'].every(n => h.srv(n).users.ann && h.srv(n).pkgs.chrony && h.srv(n).svc.chrony)); } },
      { t: 'PostgreSQL is only on db-1', f: function (w, h) { return (!!h.srv('db-1').pkgs.postgresql && !h.srv('web-1').pkgs.postgresql); } },
      { t: 'A second run changes nothing', f: function (w, h) { return (w.log.some(l => /ansible-playbook/.test(l.line) && !/--check/.test(l.line) && /db-1\s+: ok=\d+\s+changed=0/.test(l.out) && /web-1\s+: ok=\d+\s+changed=0/.test(l.out)) && !!h.srv('db-1').pkgs.postgresql); } }
    ],
      solution: { files: {
      'inventory.ini': `[web]
web-1

[db]
db-1
`,
      'site.yaml': `- name: Everywhere
  hosts: all
  become: true
  tasks:
    - name: Ann has an account
      ansible.builtin.user:
        name: ann
        state: present

    - name: chrony is installed
      ansible.builtin.apt:
        name: chrony
        state: present
        update_cache: true

    - name: chrony is running
      ansible.builtin.service:
        name: chrony
        state: started
        enabled: true

- name: Databases
  hosts: db
  become: true
  tasks:
    - name: PostgreSQL is installed
      ansible.builtin.apt:
        name: postgresql
        state: present
`
    }, run: `ansible-playbook -i inventory.ini site.yaml
ansible-playbook -i inventory.ini site.yaml` }
    }
  ],
  quiz: [
    { q: 'What must be installed on the servers so that Ansible can work with them?', options: ['An Ansible service', 'Practically only SSH and Python', 'Docker', 'A database'], answer: 1, explain: 'That is why it is so easy to begin with.' },
    { q: 'The second run of a playbook shows <code>changed=3</code>. What does that mean?', options: ['Everything is fine', 'Three tasks are not idempotent, or somebody keeps changing the servers', 'Three servers are broken', 'Three packages are missing'], answer: 1, explain: 'Most often it is <code>shell</code> or <code>command</code> without <code>creates</code> or <code>changed_when</code>.' },
    { q: 'What does <code>--check --diff</code> do?', options: ['It installs everything twice', 'It shows what would change, without changing it', 'It checks only the spelling', 'It compares two servers'], answer: 1, explain: 'The counterpart of <code>tofu plan</code>.' }
  ],
  project:
  {
    id: 'ansible-basics-p',
    title: 'The café\'s web server, complete',
    instructions: `<p>Write <code>site.yaml</code> for the group <code>web</code> from the beginning:</p>
<ol><li>nginx is installed and running.</li><li>The page <code>/var/www/cafe/index.html</code> contains <code>Fresh buns until six</code>. (The directory has to exist first: <code>ansible.builtin.file</code> with <code>state: directory</code>.)</li><li><code>/etc/nginx/sites-enabled/default</code> contains a <code>server</code> with <code>listen 80;</code> and <code>root /var/www/cafe;</code>. If this file changes, nginx must be reloaded: with <code>notify</code> and a <b>handler</b>.</li><li>SSH: in <code>/etc/ssh/sshd_config</code>, there is a line <code>PasswordAuthentication no</code> (<code>lineinfile</code> with <code>regexp</code>).</li></ol>
<p>Test it with <code>curl</code>, and with a second run.</p>`,
    kind: 'ops',
    files: {
    'inventory.ini': `[web]
web-1
web-2
`,
    'site.yaml': `- name: Web servers
  hosts: web
  become: true
  tasks: []
  handlers: []
`
  },
    open: ["site.yaml"],
    boards: ["servers"],
    world: function () { return {cwd: 'ops', servers: { 'web-1': { ip: '10.20.1.11' }, 'web-2': { ip: '10.20.1.12' } }}; },
    goals: [
    { t: 'Both servers show the buns', f: function (w, h) { return (['web-1', 'web-2'].every(n => /Fresh buns until six/.test(h.http('http://' + n + '/').body))); } },
    { t: 'The page lies in its own directory', f: function (w, h) { return (/root \/var\/www\/cafe;/.test(h.srv('web-1').files['/etc/nginx/sites-enabled/default'])); } },
    { t: 'A handler reloads nginx', f: function (w, h) { return (/notify:/.test(h.file('site.yaml')) && /handlers:\s*\n\s+- name/.test(h.file('site.yaml')) && h.saw(/RUNNING HANDLER/)); } },
    { t: 'No login with passwords', f: function (w, h) { return (['web-1', 'web-2'].every(n => /^PasswordAuthentication no$/m.test(h.srv(n).files['/etc/ssh/sshd_config']))); } },
    { t: 'A second run changes nothing', f: function (w, h) { return (w.log.some(l => /ansible-playbook/.test(l.line) && !/--check/.test(l.line) && /web-1\s+: ok=[6-9]\s+changed=0/.test(l.out))); } }
  ],
    solution: { files: {
    'site.yaml': `- name: Web servers
  hosts: web
  become: true
  tasks:
    - name: nginx is installed
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: The directory of the website exists
      ansible.builtin.file:
        path: /var/www/cafe
        state: directory
        mode: "0755"

    - name: The page is there
      ansible.builtin.copy:
        content: "<h1>Fresh buns until six</h1>\\n"
        dest: /var/www/cafe/index.html

    - name: nginx knows the directory
      ansible.builtin.copy:
        content: |
          server {
            listen 80;
            root /var/www/cafe;
          }
        dest: /etc/nginx/sites-enabled/default
      notify: Reload nginx

    - name: Nobody logs in with a password
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: "^#?PasswordAuthentication"
        line: PasswordAuthentication no

    - name: nginx is running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true
  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
`
  }, run: `ansible-playbook -i inventory.ini site.yaml
curl http://web-2
ansible-playbook -i inventory.ini site.yaml` }
  }
});
