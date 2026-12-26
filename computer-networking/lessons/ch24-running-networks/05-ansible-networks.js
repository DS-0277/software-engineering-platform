window.LESSONS.push({
  id: 'ansible-networks',
  title: 'Ansible and network as code',
  summary: 'Not "type this", but "this is how it should be". The network becomes a text that can be checked, tested and taken back.',
  sections: [
    {
      heading: 'Commands or states?',
      html: `
<p>In the last lesson, the program sent commands. If you run it a second time, it sends them again. That's harmless with <code>vlan 40</code>. With other commands it isn't.</p>
<p><b>Ansible</b> thinks the other way round. You describe the <b>state</b>: "On these switches there is a VLAN 40, and it is called TILLS." Ansible looks at how things are, compares, and only does what is missing. Run it again, and nothing happens, because everything is right already. This property has a difficult name: <b>idempotent</b>.</p>
`
    },
    {
      heading: 'Three files',
      html: `
<ul><li>The <b>inventory</b> says which devices there are, and puts them into groups.</li><li>The <b>variables</b> say what belongs to a group (<code>group_vars/</code>) or to a single device (<code>host_vars/</code>).</li><li>The <b>playbook</b> says what should be the case. It consists of tasks, and each task uses a <b>module</b>.</li></ul>
<p>Nothing has to be installed on the switch. Ansible logs in with SSH, as you do. For servers, the <a href="../devops/index.html#/lesson/ansible-basics">DevOps course</a> shows the same tool from the other side.</p>
<p>The modules for Cisco devices come from the collection <code>cisco.ios</code>. Others exist for Juniper, Arista, Nokia, Fortinet and many more. The way of thinking stays the same.</p>
`,
      examples: [
        { caption: 'A playbook for switches', noRun: true, lang: 'yaml', code: `- name: Every access switch of the office
  hosts: access
  gather_facts: false
  tasks:
    - name: The VLANs
      cisco.ios.ios_vlans:
        config:
          - {vlan_id: 40, name: TILLS}
        state: merged` }
      ]
    },
    {
      heading: 'merged, replaced, overridden',
      html: `
<p>What should happen with a VLAN that is on the switch but not in your list?</p>
<ul><li><code>merged</code>: it stays. Your list is added.</li><li><code>overridden</code>: it goes. In the end there is <b>exactly</b> what is in the list, and nothing else.</li><li><code>deleted</code>: the VLANs in the list are removed.</li></ul>
<p><code>overridden</code> is powerful, and it needs trust in your list. That is why there are two switches to look first: <code>--check</code> only pretends, <code>--diff</code> shows the lines.</p>
`
    },
    {
      heading: 'The network in Git',
      html: `
<p>Once the network is a text, everything that programmers have learned in fifty years about texts is within reach:</p>
<ul><li><b>Git</b> knows who changed which line, when and why.</li><li>A <b>pull request</b> lets a colleague read it before it happens.</li><li><b>Tests</b> run by themselves: is the YAML valid? Does every port use a VLAN that exists? Do any networks overlap?</li><li><b>Way back</b>: take back the change in Git, let the playbook run, done.</li></ul>
<p>The switch is no longer the place where changes are made. Whoever types something there by hand will find it gone after the next run. That feels strange at first. After three months, nobody wants to go back.</p>
`
    }
  ],
  exercises: [
    {
      id: 'ansible-networks-1',
      title: 'The first playbook',
      instructions: `<p>Everything is prepared: the inventory with three switches, the variables with the login, and the beginning of a playbook. Look at the inventory with <code>ansible-inventory --graph</code>.</p>
<p>Add the missing task: VLANs 10 <code>OFFICE</code> and 40 <code>TILLS</code>, with the module <code>cisco.ios.ios_vlans</code>. Let it run twice, and compare the last lines.</p>`,
      kind: 'net',
      files: {
      'anna:site.yml': `- name: Every access switch of the office
  hosts: access
  gather_facts: false
  tasks:
    - name: The log goes to the monitoring station
      cisco.ios.ios_config:
        lines:
          - logging host 10.20.0.5
          - snmp-server location {{ site }}, {{ inventory_hostname }}

    # Add a task here that makes the VLANs 10 OFFICE and 40 TILLS.
    # Module: cisco.ios.ios_vlans, with config: a list of vlan_id and name

`,
      'anna:inventory.ini': `[access]
sw1 ansible_host=10.20.0.11
sw2 ansible_host=10.20.0.12
sw3 ansible_host=10.20.0.13

[access:vars]
site=office

`
    },
      net: `laptop anna 12,45 ip=10.20.0.100/24 os=linux label="Anna"
plain hub 42,45 label="Switch"
switch sw1 80,14 label="sw1"
switch sw2 80,45 label="sw2"
switch sw3 80,76 label="sw3"
anna -- hub
sw1:g0/8 -- hub
sw2:g0/8 -- hub
sw3:g0/8 -- hub
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.11 255.255.255.0
  no shutdown
end
config sw2
 hostname sw2
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.12 255.255.255.0
  no shutdown
end
config sw3
 hostname sw3
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.13 255.255.255.0
  no shutdown
end`,
      more: {anna:{files:{'ansible.cfg':'[defaults]\ninventory = inventory.ini\n','inventory.ini':'[access]\nsw1 ansible_host=10.20.0.11\nsw2 ansible_host=10.20.0.12\nsw3 ansible_host=10.20.0.13\n\n[access:vars]\nsite=office\n','group_vars/access.yml':'ansible_connection: ansible.netcommon.network_cli\nansible_network_os: cisco.ios.ios\nansible_user: anna\nansible_password: tea        # in real life: encrypted with ansible-vault\n'}}},
      open: 'anna',
      tab: 'code',
      h: 240,
      goals: [
      { t: 'All three have the VLANs OFFICE and TILLS', f: function (n, h) { return (['sw1', 'sw2', 'sw3'].every(function (s) { var v = h.cfg(s).vlans; return v[10] && v[10].name === 'OFFICE' && v[40] && v[40].name === 'TILLS'; })); } },
      { t: 'All three send their log to the station', f: function (n, h) { return (['sw1', 'sw2', 'sw3'].every(function (s) { return /^logging host 10\.20\.0\.5$/m.test(h.config(s)); })); } },
      { t: 'A second run changes nothing', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /ansible-playbook/.test(l.line) && /sw1 +: ok=[2-9] +changed=0 +unreachable=0 +failed=0/.test(l.out); })); } }
    ],
      ask: [
      { q: 'What does <code>{{ inventory_hostname }}</code> in the first task do?', options: [['It is a mistake, there is no such variable', 'Ansible sets it by itself.'], ['It stands for the name of the device whose turn it is, so each switch gets its own line', 'sw1 gets "office, sw1", sw2 gets "office, sw2".'], ['It asks the switch for its name', 'The name comes from the inventory. The switch isn\'t asked.']], answer: 1 }
    ],
      hint: 'In YAML, the number of spaces counts. The new task begins with <code>- name:</code> at the same height as the first one.<br><code>config:</code> contains a list, with <code>- vlan_id: 10</code> and one line below <code>name: OFFICE</code>.',
      solfiles: {
      'anna:site.yml': `- name: Every access switch of the office
  hosts: access
  gather_facts: false
  tasks:
    - name: The log goes to the monitoring station
      cisco.ios.ios_config:
        lines:
          - logging host 10.20.0.5
          - snmp-server location {{ site }}, {{ inventory_hostname }}

    - name: The VLANs
      cisco.ios.ios_vlans:
        config:
          - vlan_id: 10
            name: OFFICE
          - vlan_id: 40
            name: TILLS

`
    },
      solution: `@anna
ansible-inventory --graph
@write anna:site.yml
@anna
ansible-playbook site.yml
ansible-playbook site.yml`
    },
    {
      id: 'ansible-networks-2',
      title: 'Somebody was here',
      instructions: `<p>During the night, somebody typed something on <code>sw2</code> by hand. The playbook <code>vlans.yml</code> describes how it should be. Find out <b>what</b> differs without changing anything: <code>ansible-playbook vlans.yml --check -v</code> shows under <code>commands</code> what it would do.</p>
<p>You will notice: <code>merged</code> only finds half of it. Change the state so that in the end each switch has exactly the VLANs in the list. Look again with <code>--check</code>, and only then let it run.</p>`,
      kind: 'net',
      files: {
      'anna:vlans.yml': `- name: VLANs as they are written down
  hosts: access
  gather_facts: false
  vars:
    vlans:
      - {vlan_id: 10, name: OFFICE}
      - {vlan_id: 20, name: WORKSHOP}
      - {vlan_id: 40, name: TILLS}
  tasks:
    - name: The VLANs
      cisco.ios.ios_vlans:
        config: "{{ vlans }}"
        state: merged

`
    },
      net: `laptop anna 12,45 ip=10.20.0.100/24 os=linux label="Anna"
plain hub 42,45 label="Switch"
switch sw1 80,14 label="sw1"
switch sw2 80,45 label="sw2"
switch sw3 80,76 label="sw3"
anna -- hub
sw1:g0/8 -- hub
sw2:g0/8 -- hub
sw3:g0/8 -- hub
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.11 255.255.255.0
  no shutdown
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 vlan 40
  name TILLS
end
config sw2
 hostname sw2
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.12 255.255.255.0
  no shutdown
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 666
  name MY-GAMES
end
config sw3
 hostname sw3
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.13 255.255.255.0
  no shutdown
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 vlan 40
  name TILLS
end`,
      more: {anna:{files:{'ansible.cfg':'[defaults]\ninventory = inventory.ini\n','inventory.ini':'[access]\nsw1 ansible_host=10.20.0.11\nsw2 ansible_host=10.20.0.12\nsw3 ansible_host=10.20.0.13\n\n[access:vars]\nsite=office\n','group_vars/access.yml':'ansible_connection: ansible.netcommon.network_cli\nansible_network_os: cisco.ios.ios\nansible_user: anna\nansible_password: tea        # in real life: encrypted with ansible-vault\n'}}},
      open: 'anna',
      h: 240,
      goals: [
      { t: 'You looked with --check first, with the right state', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /ansible-playbook.*(--check|-C)/.test(l.line) && /no vlan 666/.test(l.out); })); } },
      { t: 'sw2 has exactly the VLANs in the list', f: function (n, h) { return ((function (v) { return !v[666] && v[20] && v[20].name === 'WORKSHOP' && v[10] && v[40]; })(h.cfg('sw2').vlans)); } },
      { t: 'A new run would change nothing', f: function (n, h) { return ((function (o) { return (o.match(/changed=0/g) || []).length === 3 && !/failed=[1-9]/.test(o) && /overridden/.test(h.dev('anna').files['vlans.yml']); })(h.py('anna', 'ansible-playbook vlans.yml').out)); } }
    ],
      ask: [
      { q: 'Why wasn\'t VLAN 666 found with <code>merged</code>?', options: [['The number is too large', 'Numbers up to 4094 are allowed.'], ['With merged, Ansible only checks whether everything in the list is there. It ignores the rest', 'Often that\'s what you want: somebody else may look after the other VLANs.'], ['The switch hid it', '<code>show vlan brief</code> shows it.']], answer: 1 }
    ],
      hint: '<code>state: overridden</code>',
      solfiles: {
      'anna:vlans.yml': `- name: VLANs as they are written down
  hosts: access
  gather_facts: false
  vars:
    vlans:
      - {vlan_id: 10, name: OFFICE}
      - {vlan_id: 20, name: WORKSHOP}
      - {vlan_id: 40, name: TILLS}
  tasks:
    - name: The VLANs
      cisco.ios.ios_vlans:
        config: "{{ vlans }}"
        state: overridden

`
    },
      solution: `@anna
ansible-playbook vlans.yml --check -v
@write anna:vlans.yml
@anna
ansible-playbook vlans.yml --check -v
ansible-playbook vlans.yml
ansible-playbook vlans.yml`
    }
  ],
  quiz: [
    { q: 'What does "idempotent" mean?', options: ['The program runs without an internet connection', 'Running it a second time changes nothing more', 'The program runs on all devices at the same time', 'The settings are encrypted'], answer: 1, explain: 'The state is described, not the way to it. If it is already reached, there is nothing to do.' },
    { q: 'On a switch there is a VLAN 99 that isn\'t in your list. Which state removes it?', options: ['merged', 'gathered', 'overridden', 'none of them'], answer: 2, explain: 'merged only adds. overridden makes it exactly equal to the list.' },
    { q: 'Your network is described in Git. Somebody changes a port by hand directly on the switch. What happens?', options: ['Git notices it at once and adds it', 'At the next run, the playbook sets the port back to what is in Git', 'Nothing, both are right', 'The switch refuses the change'], answer: 1, explain: 'That is why changes are made in one place only: in the text.' },
    { q: 'What is <code>--check</code> good for?', options: ['It checks the grammar of the YAML file only', 'It checks whether the switches are switched on', 'It makes the change permanent', 'It shows what would be changed, without changing anything'], answer: 3, explain: 'Together with <code>--diff</code> or <code>-v</code> you see the lines themselves.' }
  ],
  project:
  {
    id: 'ansible-networks-p',
    title: 'Tested before it happens',
    instructions: `<p>The ports of the shop stand in files: which VLANs there are in <code>group_vars/access.yml</code>, and which port gets what in <code>host_vars/sw1.yml</code> and <code>host_vars/sw2.yml</code>. The playbook <code>ports.yml</code> turns them into settings. Two things are missing:</p>
<ol><li><b>A test before</b>: every port must use a VLAN that is in the plan. Otherwise the playbook has to stop <b>before</b> anything is changed.</li><li><b>A test after</b>: ask with <code>ios_command</code> for <code>show vlan brief</code> and check that <code>TILLS</code> is in it.</li></ol>
<p>Somebody made a typing mistake in the data. Let the test find it, correct it, and let the playbook run.</p>`,
    kind: 'net',
    files: {
    'anna:ports.yml': `- name: Ports of the shop
  hosts: access
  gather_facts: false
  tasks:
    - name: Every port uses a VLAN that exists
      ansible.builtin.assert:
        that:
          - true          # YOUR TURN: item.vlan must be one of the VLANs in the variable vlans
        fail_msg: "{{ inventory_hostname }} {{ item.port }}: VLAN {{ item.vlan }} is not in the plan"
      loop: "{{ ports }}"

    - name: The VLANs
      cisco.ios.ios_vlans:
        config: "{{ vlans }}"
        state: overridden

    - name: The ports
      cisco.ios.ios_config:
        parents: interface {{ item.port }}
        lines:
          - description {{ item.what }}
          - switchport mode access
          - switchport access vlan {{ item.vlan }}
        save_when: changed
      loop: "{{ ports }}"

    # YOUR TURN: ask with ios_command for "show vlan brief", register the answer,
    #       and check with assert that TILLS is in it

`,
    'anna:host_vars/sw1.yml': `ports:
  - {port: GigabitEthernet0/2, vlan: 10, what: Lena}
  - {port: GigabitEthernet0/3, vlan: 40, what: Till 1}

`,
    'anna:host_vars/sw2.yml': `ports:
  - {port: GigabitEthernet0/2, vlan: 40, what: Till 2}
  - {port: GigabitEthernet0/3, vlan: 44, what: Till 3}

`,
    'anna:group_vars/access.yml': `ansible_connection: ansible.netcommon.network_cli
ansible_network_os: cisco.ios.ios
ansible_user: anna
ansible_password: tea        # in real life: encrypted with ansible-vault

vlans:
  - {vlan_id: 10, name: OFFICE}
  - {vlan_id: 40, name: TILLS}

`
  },
    net: `laptop anna 12,45 ip=10.20.0.100/24 os=linux label="Anna"
plain hub 42,45 label="Switch"
switch sw1 80,22 label="sw1"
switch sw2 80,68 label="sw2"
anna -- hub
sw1:g0/8 -- hub
sw2:g0/8 -- hub
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.11 255.255.255.0
  no shutdown
end
config sw2
 hostname sw2
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.12 255.255.255.0
  no shutdown
end`,
    more: {anna:{files:{'ansible.cfg':'[defaults]\ninventory = inventory.ini\n','inventory.ini':'[access]\nsw1 ansible_host=10.20.0.11\nsw2 ansible_host=10.20.0.12\n\n[access:vars]\nsite=office\n','group_vars/access.yml':'ansible_connection: ansible.netcommon.network_cli\nansible_network_os: cisco.ios.ios\nansible_user: anna\nansible_password: tea        # in real life: encrypted with ansible-vault\n\nvlans:\n  - {vlan_id: 10, name: OFFICE}\n  - {vlan_id: 40, name: TILLS}\n','host_vars/sw1.yml':'ports:\n  - {port: GigabitEthernet0/2, vlan: 10, what: Lena}\n  - {port: GigabitEthernet0/3, vlan: 40, what: Till 1}\n','host_vars/sw2.yml':'ports:\n  - {port: GigabitEthernet0/2, vlan: 40, what: Till 2}\n  - {port: GigabitEthernet0/3, vlan: 44, what: Till 3}\n'}}},
    open: 'anna',
    tab: 'code',
    h: 220,
    keep: true,
    goals: [
    { t: 'The test has found the typing mistake', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /ansible-playbook/.test(l.line) && /VLAN 44 is not in the plan/.test(l.out) && /failed=1/.test(l.out); })); } },
    { t: 'A wrong VLAN still stops everything', f: function (n, h) { return ((function (o) { return /is not in the plan/.test(o) && !/changed=[1-9]/.test(o); })(h.py('anna', 'ansible-playbook ports.yml -e "{vlans: []}"').out)); } },
    { t: 'The three tills and Lena are in the right VLAN', f: function (n, h) { return ([['sw1', 'g0/2', 10], ['sw1', 'g0/3', 40], ['sw2', 'g0/2', 40], ['sw2', 'g0/3', 40]].every(function (x) { return h.port(x[0], x[1]).sw.vlan === x[2] && !!h.port(x[0], x[1]).desc; })); } },
    { t: 'The playbook looks at the result in the end', f: function (n, h) { return (/show vlan br/.test(h.dev('anna').files['ports.yml']) && /register/.test(h.dev('anna').files['ports.yml']) && /TILLS/.test(h.dev('anna').files['ports.yml']) && !/failed=[1-9]/.test(h.py('anna', 'ansible-playbook ports.yml').out)); } }
  ],
    hint: '<code>- item.vlan in (vlans | map(attribute=\'vlan_id\') | list)</code><br><code>register: after</code>, and then <code>- "\'TILLS\' in after.stdout[0]"</code>. The outer quotation marks are needed because the line would otherwise begin with one.<br>The mistake is in <code>host_vars/sw2.yml</code>: 44 should be 40.',
    solfiles: {
    'anna:ports.yml': `- name: Ports of the shop
  hosts: access
  gather_facts: false
  tasks:
    - name: Every port uses a VLAN that exists
      ansible.builtin.assert:
        that:
          - item.vlan in (vlans | map(attribute='vlan_id') | list)
        fail_msg: "{{ inventory_hostname }} {{ item.port }}: VLAN {{ item.vlan }} is not in the plan"
      loop: "{{ ports }}"

    - name: The VLANs
      cisco.ios.ios_vlans:
        config: "{{ vlans }}"
        state: overridden

    - name: The ports
      cisco.ios.ios_config:
        parents: interface {{ item.port }}
        lines:
          - description {{ item.what }}
          - switchport mode access
          - switchport access vlan {{ item.vlan }}
        save_when: changed
      loop: "{{ ports }}"

    - name: Look at the result
      cisco.ios.ios_command:
        commands: show vlan brief
      register: after

    - name: The tills have their network
      ansible.builtin.assert:
        that:
          - "'TILLS' in after.stdout[0]"

`,
    'anna:host_vars/sw2.yml': `ports:
  - {port: GigabitEthernet0/2, vlan: 40, what: Till 2}
  - {port: GigabitEthernet0/3, vlan: 40, what: Till 3}

`
  },
    solution: `@write anna:ports.yml
@anna
ansible-playbook ports.yml
@write anna:host_vars/sw2.yml
@anna
ansible-playbook ports.yml
ansible-playbook ports.yml`
  }
});
