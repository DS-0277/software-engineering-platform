/* Consoles inside the lessons of chapter 21 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('playbook-runner', {
    text: `<p><code>inventory.ini</code> and <code>site.yaml</code> are ready.</p>
<ol><li>Do the servers answer? <code>ansible web -i inventory.ini -m ping</code></li><li>Look first, change nothing: <code>ansible-playbook -i inventory.ini site.yaml --check --diff</code></li><li>Do it. <code>curl http://web-1</code> should answer.</li><li>Do it <b>once more</b>. What does the last line say?</li><li>A task is badly written: it reports "changed" each time, and the file <code>/etc/motd</code> grows. Which one? Rewrite it with <code>ansible.builtin.copy</code> (<code>content</code>, <code>dest</code>), and run the playbook until it shows <code>changed=0</code>.</li></ol>
<p>\`\`<code> ansible.builtin.copy:   content: "Harbour Cafe. Please do not repair by hand.\\n"   dest: /etc/motd </code>\`\`</p>`,
    files: {
      'inventory.ini': `[web]
web-1
web-2
`,
      'site.yaml': `- name: Web servers
  hosts: web
  become: true
  tasks:
    - name: nginx is installed
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: The start page is there
      ansible.builtin.copy:
        content: "<h1>Harbour Cafe, {{ inventory_hostname }}</h1>\\n"
        dest: /var/www/html/index.html

    - name: There is a greeting for everybody who logs in
      ansible.builtin.shell: echo "Harbour Cafe. Please do not repair by hand." >> /etc/motd

    - name: nginx is running, also after a restart
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true
`
    },
    open: ["site.yaml","inventory.ini"],
    boards: ["servers"],
    world: function () { return {cwd: 'ops', servers: { 'web-1': { ip: '10.20.1.11' }, 'web-2': { ip: '10.20.1.12' } }}; },
    goals: [
      { t: 'You looked before you acted', f: function (w, h) { return (h.ran(/--check/)); } },
      { t: 'Both websites answer', f: function (w, h) { return (['web-1', 'web-2'].every(n => h.http('http://' + n + '/').body.indexOf('Harbour Cafe') >= 0)); } },
      { t: 'The greeting stands there without <code>shell</code>', f: function (w, h) { return (!/shell|command/.test(h.file('site.yaml')) && ['web-1', 'web-2'].every(n => /Harbour Cafe/.test(h.srv(n).files['/etc/motd']))); } },
      { t: 'A run without a single change', f: function (w, h) { return (w.log.some(l => /ansible-playbook/.test(l.line) && !/--check/.test(l.line) && /web-1\s+: ok=\d+\s+changed=0/.test(l.out))); } }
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

    - name: The start page is there
      ansible.builtin.copy:
        content: "<h1>Harbour Cafe, {{ inventory_hostname }}</h1>\\n"
        dest: /var/www/html/index.html

    - name: There is a greeting for everybody who logs in
      ansible.builtin.copy:
        content: "Harbour Cafe. Please do not repair by hand.\\n"
        dest: /etc/motd

    - name: nginx is running, also after a restart
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true
`
    }, run: `ansible web -i inventory.ini -m ping
ansible-playbook -i inventory.ini site.yaml --check --diff
ansible-playbook -i inventory.ini site.yaml
curl http://web-1
ansible-playbook -i inventory.ini site.yaml` }
  });

  OPSUI.lab('build-a-role', {
    text: `<p>In <code>site.yaml</code>, everything stands in one place, with fixed values. The folder <code>roles/web</code> contains the skeleton.</p>
<ol><li>Move the tasks to <code>roles/web/tasks/main.yml</code>, and the handler to <code>roles/web/handlers/main.yml</code>.</li><li>The nginx file becomes a template, <code>roles/web/templates/site.conf.j2</code>, with <code>{{ port }}</code>. Use the module <code>ansible.builtin.template</code> (<code>src</code>, <code>dest</code>).</li><li>In <code>roles/web/defaults/main.yml</code>: <code>port: 80</code>.</li><li><code>site.yaml</code> consists only of <code>hosts</code>, <code>become</code> and <code>roles</code>.</li><li><code>web-2</code> is to listen on port 8080: create <code>host_vars/web-2.yml</code>.</li></ol>`,
    files: {
      'inventory.ini': `[web]
web-1
web-2
`,
      'site.yaml': `- name: Web servers
  hosts: web
  become: true
  tasks:
    - name: nginx is installed
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: nginx knows its port
      ansible.builtin.copy:
        content: |
          server {
            listen 80;
            root /var/www/html;
          }
        dest: /etc/nginx/sites-enabled/default
      notify: Reload nginx
  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
`,
      'roles/web/tasks/main.yml': `# tasks go here, without "tasks:" above them
`,
      'roles/web/handlers/main.yml': `# the handler goes here
`,
      'roles/web/defaults/main.yml': `# port: 80
`,
      'roles/web/templates/site.conf.j2': `
`
    },
    open: ["site.yaml","roles/web/tasks/main.yml","roles/web/templates/site.conf.j2","roles/web/defaults/main.yml","roles/web/handlers/main.yml"],
    boards: ["servers"],
    world: function () { return {cwd: 'ops', servers: { 'web-1': { ip: '10.20.1.11' }, 'web-2': { ip: '10.20.1.12' } }}; },
    goals: [
      { t: 'The playbook only names the role', f: function (w, h) { return (/roles:/.test(h.file('site.yaml')) && !/tasks:/.test(h.file('site.yaml'))); } },
      { t: 'The port stands in a template', f: function (w, h) { return (/listen \{\{\s*port\s*\}\}/.test(h.file('roles/web/templates/site.conf.j2')) && /port:\s*80/.test(h.file('roles/web/defaults/main.yml'))); } },
      { t: 'web-1 answers on 80, web-2 on 8080', f: function (w, h) { return (h.http('http://web-1/').status === 200 && h.http('http://web-2:8080/').status === 200 && !h.http('http://web-2/').status); } }
    ],
    solution: { files: {
      'site.yaml': `- name: Web servers
  hosts: web
  become: true
  roles:
    - web
`,
      'roles/web/tasks/main.yml': `- name: nginx is installed
  ansible.builtin.apt:
    name: nginx
    state: present
    update_cache: true

- name: nginx knows its port
  ansible.builtin.template:
    src: site.conf.j2
    dest: /etc/nginx/sites-enabled/default
  notify: Reload nginx
`,
      'roles/web/handlers/main.yml': `- name: Reload nginx
  ansible.builtin.service:
    name: nginx
    state: reloaded
`,
      'roles/web/defaults/main.yml': `port: 80
`,
      'roles/web/templates/site.conf.j2': `server {
  listen {{ port }};
  root /var/www/html;
}
`,
      'host_vars/web-2.yml': `port: 8080
`
    }, run: `ansible-playbook -i inventory.ini site.yaml
curl http://web-1
curl http://web-2:8080` }
  });
})();
