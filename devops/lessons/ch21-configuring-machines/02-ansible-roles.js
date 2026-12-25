window.LESSONS.push({
  id: 'ansible-roles',
  title: 'Roles, templates and secrets',
  summary: 'When a playbook gets longer than the screen: take it apart, put values outside, and lock the passwords away.',
  sections: [
    {
      heading: 'A role is a folder with fixed places',
      html: `
<p>In the playbook, only <code>roles: [web]</code> is left. Ansible finds everything else by its place. Finished roles and collections of others are in the <b>Galaxy</b> (<code>ansible-galaxy install</code>). As with charts: read them first, and set a fixed version.</p>
`,
      examples: [
        { caption: 'roles/web', noRun: true, lang: 'text', code: `tasks/main.yml         what should be true
handlers/main.yml      what happens on a notify
templates/site.conf.j2 files with placeholders
defaults/main.yml      values one may override
files/                 files that are copied as they are` }
      ]
    },
    {
      heading: 'Templates',
      html: `
<p>A template is an ordinary file with placeholders in the language <b>Jinja</b>:</p>
`,
      examples: [
        { caption: 'templates/site.conf.j2', noRun: true, lang: 'text', code: `server {
  listen {{ port }};
  root /var/www/{{ site }};
{% if cache %}
  expires 1h;
{% endif %}
}` }
      ]
    },
    {
      heading: 'Which value wins?',
      html: `
<p>The same variable may stand in several places. The most important order, from weak to strong:</p>
<ol><li><code>defaults/main.yml</code> of the role</li><li><code>group_vars/all.yml</code>, then <code>group_vars/web.yml</code></li><li><code>host_vars/web-1.yml</code></li><li><code>vars:</code> in the playbook</li><li><code>-e port=8080</code> on the command line: always wins</li></ol>
<p>The rule of thumb: the more specific, the stronger. If you need more than three places for the same value, tidy up.</p>
`
    },
    {
      heading: 'Ansible Vault',
      html: `
<p>Passwords also belong in Git, but encrypted. <code>ansible-vault encrypt group_vars/db/vault.yml</code> locks a file with a password. The playbook opens it while it is running, with <code>--vault-password-file</code>. The usual habit: in the locked file, all names begin with <code>vault_</code>, and an open file refers to them. So you can still see <b>which</b> secrets exist.</p>
`,
      tip: '<code>no_log: true</code> on a task with a password. Otherwise it stands in the output, and therefore in the log of the pipeline.'
    }
  ],
  exercises: [
    {
      id: 'ansible-roles-1',
      title: 'The password for the backup',
      instructions: `<p>The task writes the file <code>/etc/backup.env</code> with a password. Now it stands in the open in <code>group_vars/all.yml</code>.</p>
<ol><li>The password for the vault is in <code>.vault-pass</code> (this file never goes into Git).</li><li>Encrypt <code>group_vars/all.yml</code>: <code>ansible-vault encrypt group_vars/all.yml --vault-password-file .vault-pass</code></li><li>Look: <code>cat group_vars/all.yml</code>. And with the right password: <code>ansible-vault view …</code></li><li>Set <code>no_log: true</code> for the task, and run the playbook with <code>--vault-password-file .vault-pass</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'inventory.ini': `[web]
web-1
`,
      'group_vars/all.yml': `backup_password: nutmeg-and-clove-7
`,
      '.vault-pass': `the-longest-pier-in-the-harbour
`,
      'site.yaml': `- name: Backup
  hosts: all
  become: true
  tasks:
    - name: The backup knows its password
      ansible.builtin.copy:
        content: "BACKUP_PASSWORD={{ backup_password }}\\n"
        dest: /etc/backup.env
        mode: "0600"
`
    },
      open: ["site.yaml","group_vars/all.yml"],
      boards: ["servers"],
      world: function () { return {cwd: 'ops', servers: { 'web-1': { ip: '10.20.1.11' } }}; },
      goals: [
      { t: 'The file is locked', f: function (w, h) { return (/^\$ANSIBLE_VAULT/.test(h.file('group_vars/all.yml'))); } },
      { t: 'The server has the password anyway', f: function (w, h) { return (/nutmeg-and-clove-7/.test(h.srv('web-1').files['/etc/backup.env']) && h.ran(/ansible-playbook.*vault-password-file/)); } },
      { t: 'It does not appear in the output', f: function (w, h) { return (/no_log:\s*true/.test(h.file('site.yaml'))); } }
    ],
      solution: { run: `ansible-vault encrypt group_vars/all.yml --vault-password-file .vault-pass
cat group_vars/all.yml
ansible-vault view group_vars/all.yml --vault-password-file .vault-pass
echo '      no_log: true' >> site.yaml
ansible-playbook -i inventory.ini site.yaml --vault-password-file .vault-pass` }
    },
    {
      id: 'ansible-roles-2',
      title: 'Where does it belong?',
      instructions: `<p>Into which place of a role, or beside it, does each thing belong?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['defaults', 'templates', 'handlers', 'vault', 'host_vars'],
      items: [
      { text: 'port: 80, which others may change', bucket: 'defaults', why: 'The weakest place: everyone can override it.' },
      { text: 'workers: 2 as a sensible starting value', bucket: 'defaults', why: 'Works without anybody having to think about it.' },
      { text: 'An nginx file with {{ port }} in it', bucket: 'templates', why: 'Placeholders are filled in for each server.' },
      { text: '"Reload nginx"', bucket: 'handlers', why: 'Runs once at the end, and only if something reported a change.' },
      { text: 'The password of the database', bucket: 'vault', why: 'Locked, with a name that begins with <code>vault_</code>.' },
      { text: 'Only web-2 listens on another port', bucket: 'host_vars', why: 'The more specific place wins.' }
    ]
    }
  ],
  quiz: [
    { q: 'Five tasks notify the same handler. How often does it run?', options: ['Five times, after each task', 'Once, at the end', 'Never', 'Once for each server and task'], answer: 1, explain: 'So nginx is not reloaded five times.' },
    { q: '<code>port</code> is 80 in <code>defaults</code>, 8080 in <code>host_vars/web-2.yml</code>. What does <code>web-2</code> get?', options: ['80', '8080', 'An error message', 'Both'], answer: 1, explain: 'The more specific place is stronger.' },
    { q: 'What stands in Git when you use Ansible Vault?', options: ['Nothing', 'The password in base64', 'The file, but encrypted', 'The vault password'], answer: 2, explain: 'The vault password itself lies elsewhere: in a password manager or in the pipeline\'s secrets.' }
  ],
  project:
  {
    id: 'ansible-roles-p',
    title: 'A role for two environments',
    instructions: `<p>The café has a test server and a production server. Build a role <code>cafe</code> for both:</p>
<ol><li>Inventory with two groups, <code>test</code> (<code>test-1</code>) and <code>prod</code> (<code>prod-1</code>).</li><li>The role installs nginx, and creates <code>/var/www/html/index.html</code> from a template: it should contain <code>Harbour Cafe ({{ stage }})</code>, and in test additionally the line <code>This is only a test.</code> (<code>{% if stage == "test" %}</code>).</li><li>The values stand in <code>group_vars/test.yml</code> and <code>group_vars/prod.yml</code>.</li><li>A second run changes nothing.</li></ol>`,
    kind: 'ops',
    files: {
    'inventory.ini': `
`,
    'site.yaml': `
`
  },
    open: ["site.yaml","inventory.ini"],
    boards: ["servers"],
    world: function () { return {cwd: 'ops', servers: { 'test-1': { ip: '10.20.1.31' }, 'prod-1': { ip: '10.20.2.31' } }}; },
    goals: [
    { t: 'Test says that it is a test', f: function (w, h) { return (/Harbour Cafe \(test\)[\s\S]*only a test/.test(h.http('http://test-1/').body)); } },
    { t: 'Production does not', f: function (w, h) { return (/Harbour Cafe \(prod\)/.test(h.http('http://prod-1/').body) && !/only a test/.test(h.http('http://prod-1/').body)); } },
    { t: 'It is one role with a template', f: function (w, h) { return (w.tree('roles/cafe/templates').length > 0 && /stage/.test(h.file('group_vars/prod.yml'))); } },
    { t: 'A second run changes nothing', f: function (w, h) { return (w.log.some(l => /ansible-playbook/.test(l.line) && !/--check/.test(l.line) && /prod-1\s+: ok=\d+\s+changed=0/.test(l.out))); } }
  ],
    solution: { files: {
    'inventory.ini': `[test]
test-1

[prod]
prod-1
`,
    'site.yaml': `- name: The cafe
  hosts: all
  become: true
  roles:
    - cafe
`,
    'roles/cafe/tasks/main.yml': `- name: nginx is installed
  ansible.builtin.apt:
    name: nginx
    state: present
    update_cache: true

- name: The page is there
  ansible.builtin.template:
    src: index.html.j2
    dest: /var/www/html/index.html
`,
    'roles/cafe/templates/index.html.j2': `<h1>Harbour Cafe ({{ stage }})</h1>
{% if stage == "test" %}
<p>This is only a test.</p>
{% endif %}
`,
    'group_vars/test.yml': `stage: test
`,
    'group_vars/prod.yml': `stage: prod
`
  }, run: `ansible-playbook -i inventory.ini site.yaml
curl http://test-1
ansible-playbook -i inventory.ini site.yaml` }
  }
});
