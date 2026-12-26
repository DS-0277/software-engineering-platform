window.LESSONS.push({
  id: 'python-automation',
  title: 'Automating with Python',
  summary: 'Twelve switches, one change, one minute. And above all: the same everywhere.',
  sections: [
    {
      heading: 'The twelfth switch',
      html: `
<p>Anna has to make a new VLAN on twelve switches. For each: log in, five lines, save, log out. After the fourth one, the hand works without the head. At number nine she types <code>vlan 4</code> instead of <code>vlan 40</code>. Nobody notices until Christmas, when the till at number nine doesn't work.</p>
<p>Programs aren't better than people at thinking. But the twelfth time, they are just as careful as the first time.</p>
`
    },
    {
      heading: 'Netmiko: a program at the console',
      html: `
<p><b>Netmiko</b> is a Python library that logs in over SSH just like you do, sends commands and waits until the prompt comes back. It knows the habits of a good hundred kinds of devices.</p>
<ul><li><code>send_command</code> sends one command and returns the text of the answer.</li><li><code>send_config_set</code> goes into the configuration mode, sends the lines, and comes back.</li><li><code>with</code> closes the connection in the end, even if something goes wrong.</li></ul>
<p>The answer is <b>text</b>, made for human eyes. With <code>use_textfsm=True</code>, Netmiko turns the answers to usual commands into a list of dictionaries, with the help of templates that the community maintains.</p>
`,
      examples: [
        { caption: 'Log in, look, change, save', noRun: true, lang: 'python', code: `from netmiko import ConnectHandler

with ConnectHandler(device_type="cisco_ios", host="10.20.0.11",
                    username="anna", password="tea") as c:
    print(c.send_command("show version"))
    c.send_config_set(["vlan 40", "name TILLS"])
    c.save_config()` }
      ]
    },
    {
      heading: 'Data here, form there',
      html: `
<p>The second tool is a <b>template</b>. The lines are the same on all switches, only some words differ. So the words go into a table, and the lines into a text with gaps. <b>Jinja2</b> puts them together.</p>
<p>In a template, <code>{{ port }}</code> is a gap, and <code>{% if … %}</code> and <code>{% for … %}</code> decide and repeat. You already know the idea if you have written a serial letter.</p>
`
    },
    {
      heading: 'The rules of a careful program',
      html: `
<ol><li><b>Look first.</b> Print one finished configuration before you send twelve.</li><li><b>Expect failure.</b> One switch doesn't answer? Note it down, go on with the others, and say so in the end.</li><li><b>Check afterwards.</b> A command that was sent isn't yet a VLAN that exists. Ask the device.</li><li><b>Begin small.</b> First one switch, then three, then all.</li><li><b>No passwords in the program.</b> They belong into an environment variable or a password store. In the labs we make an exception, so that you can see what happens.</li></ol>
`,
      tip: 'A mistake by hand hits one switch. A mistake in a program hits all of them, in four seconds. That\'s why rules 1 and 4 aren\'t politeness.'
    }
  ],
  exercises: [
    {
      id: 'python-automation-1',
      title: 'Copies of everything',
      instructions: `<p>Write a program that fetches the settings of all devices in <code>devices.csv</code> and puts each into a file of its own: <code>backups/r1.cfg</code> and so on. One of the devices is switched off for repair. The program has to report it and then <b>go on</b> with the others.</p>`,
      kind: 'net',
      files: {
      'anna:backup.py': `import csv
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

for row in csv.DictReader(open("devices.csv")):
    device = {
        "device_type": "cisco_ios",
        "host": row["address"],
        "username": "anna",
        "password": "tea",
        "conn_timeout": 5,
    }
    # YOUR TURN 1: open the connection, ask for "show running-config",
    #         and write the answer into backups/NAME.cfg
    # YOUR TURN 2: if a device doesn't answer, print a line and go on with the next one
    print(row["name"], "saved")

`
    },
      net: `laptop anna 12,45 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
switch core 45,45 label="core"
router r1 30,12 label="r1"
switch sw1 82,15 label="sw1"
switch sw2 82,45 label="sw2 (off)"
switch sw3 82,75 label="sw3"
anna -- core:g0/7
r1:g0/0 -- core:g0/8
sw1:g0/8 -- core:g0/1
sw2:g0/8 -- core:g0/2
sw3:g0/8 -- core:g0/3
config core
 hostname core
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.10 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
end
config r1
 hostname r1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface g0/0
  ip address 10.20.0.1 255.255.255.0
end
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
 ip default-gateway 10.20.0.1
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
 ip default-gateway 10.20.0.1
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
 ip default-gateway 10.20.0.1
 vlan 40
  name TILLS
end`,
      more: {sw2:{power:false},anna:{files:{'devices.csv':'name,address\ncore,10.20.0.10\nr1,10.20.0.1\nsw1,10.20.0.11\nsw2,10.20.0.12\nsw3,10.20.0.13\n'}}},
      open: 'anna',
      tab: 'code',
      h: 260,
      goals: [
      { t: 'There is a copy of each device that is running', f: function (n, h) { return (['core', 'r1', 'sw1', 'sw3'].every(function (d) { return new RegExp('^hostname ' + d + '$', 'm').test(h.dev('anna').files['backups/' + d + '.cfg'] || ''); })); } },
      { t: '... and none of the one that is off', f: function (n, h) { return (!h.dev('anna').files['backups/sw2.cfg'] && !!h.dev('anna').files['backups/sw3.cfg']); } },
      { t: 'The program names the device that doesn\'t answer, and goes on', f: function (n, h) { return ((function (o) { return /sw2/.test(o) && /sw3/.test(o) && !/Traceback/.test(o) && !/sw2 saved/.test(o); })(h.py('anna', 'python3 backup.py', {ms:90000}).out)); } }
    ],
      hint: '<code>with ConnectHandler(**device) as c:</code> and inside <code>text = c.send_command("show running-config")</code><br><code>try:</code> before it, and <code>except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:</code> behind it, with <code>continue</code>.<br><code>with open(f"backups/{row[\'name\']}.cfg", "w") as f:</code> and <code>f.write(text)</code>',
      solfiles: {
      'anna:backup.py': `import csv
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

for row in csv.DictReader(open("devices.csv")):
    device = {
        "device_type": "cisco_ios",
        "host": row["address"],
        "username": "anna",
        "password": "tea",
        "conn_timeout": 5,
    }
    try:
        with ConnectHandler(**device) as c:
            text = c.send_command("show running-config")
    except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
        print(row["name"], "FAILED:", str(e).splitlines()[0])
        continue
    with open(f"backups/{row['name']}.cfg", "w") as f:
        f.write(text)
    print(row["name"], "saved")

`
    },
      solution: `@write anna:backup.py
@anna
python3 backup.py
grep VLAN backups/sw3.cfg
grep -A 1 "vlan 40" backups/sw3.cfg`
    },
    {
      id: 'python-automation-2',
      title: 'Twelve switches at once',
      instructions: `<p>On all twelve switches of the new building, VLAN 40 has to be made. In addition, one port per switch gets a description, and if a <b>till</b> hangs there, it goes into VLAN 40. The table <code>switches.csv</code> says which port it is.</p>
<ol><li>Finish the template <code>switch.j2</code>.</li><li>In <code>rollout.py</code>, the two most important lines are missing.</li></ol>
<p><code>pool.map</code> does four switches at a time. That is why the whole thing takes seconds.</p>`,
      kind: 'net',
      files: {
      'anna:switch.j2': `interface {{ port }}
 description {{ what }}

`,
      'anna:rollout.py': `import csv
from concurrent.futures import ThreadPoolExecutor
from jinja2 import Environment, FileSystemLoader
from netmiko import ConnectHandler

env = Environment(loader=FileSystemLoader("."), trim_blocks=True)
template = env.get_template("switch.j2")

def change(row):
    lines = template.render(**row).splitlines()
    with ConnectHandler(device_type="cisco_ios", host=row["address"],
                        username="anna", password="tea") as c:
        # YOUR TURN: send the lines, then save the configuration
        vlans = c.send_command("show vlan brief", use_textfsm=True)
    ok = any(v["vlan_name"] == "TILLS" for v in vlans)
    return row["name"], "OK" if ok else "VLAN is missing"

rows = list(csv.DictReader(open("switches.csv")))
print(template.render(**rows[0]))          # look at one before you send twelve
with ThreadPoolExecutor(max_workers=4) as pool:
    for name, result in pool.map(change, rows):
        print(name, result)

`
    },
      net: `laptop anna 50,9 ip=10.20.0.100/24 os=linux label="Anna"
switch core 50,40 count=14 label="core"
switch sw1 8,68 label="sw1"
switch sw2 25,68 label="sw2"
switch sw3 42,68 label="sw3"
switch sw4 59,68 label="sw4"
switch sw5 76,68 label="sw5"
switch sw6 93,68 label="sw6"
switch sw7 8,90 label="sw7"
switch sw8 25,90 label="sw8"
switch sw9 42,90 label="sw9"
switch sw10 59,90 label="sw10"
switch sw11 76,90 label="sw11"
switch sw12 93,90 label="sw12"
anna -- core:g0/13
sw1:g0/8 -- core:g0/1
sw2:g0/8 -- core:g0/2
sw3:g0/8 -- core:g0/3
sw4:g0/8 -- core:g0/4
sw5:g0/8 -- core:g0/5
sw6:g0/8 -- core:g0/6
sw7:g0/8 -- core:g0/7
sw8:g0/8 -- core:g0/8
sw9:g0/8 -- core:g0/9
sw10:g0/8 -- core:g0/10
sw11:g0/8 -- core:g0/11
sw12:g0/8 -- core:g0/12
config core
 hostname core
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.10 255.255.255.0
  no shutdown
end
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
end
config sw4
 hostname sw4
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.14 255.255.255.0
  no shutdown
end
config sw5
 hostname sw5
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.15 255.255.255.0
  no shutdown
end
config sw6
 hostname sw6
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.16 255.255.255.0
  no shutdown
end
config sw7
 hostname sw7
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.17 255.255.255.0
  no shutdown
end
config sw8
 hostname sw8
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.18 255.255.255.0
  no shutdown
end
config sw9
 hostname sw9
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.19 255.255.255.0
  no shutdown
end
config sw10
 hostname sw10
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.20 255.255.255.0
  no shutdown
end
config sw11
 hostname sw11
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.21 255.255.255.0
  no shutdown
end
config sw12
 hostname sw12
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.22 255.255.255.0
  no shutdown
end`,
      more: {anna:{files:{'switches.csv':'name,address,port,what\nsw1,10.20.0.11,GigabitEthernet0/2,Till 1\nsw2,10.20.0.12,GigabitEthernet0/3,Till 2\nsw3,10.20.0.13,GigabitEthernet0/4,Printer\nsw4,10.20.0.14,GigabitEthernet0/5,Camera door\nsw5,10.20.0.15,GigabitEthernet0/2,Office Lena\nsw6,10.20.0.16,GigabitEthernet0/3,Till 3\nsw7,10.20.0.17,GigabitEthernet0/4,Scale\nsw8,10.20.0.18,GigabitEthernet0/5,Camera yard\nsw9,10.20.0.19,GigabitEthernet0/2,Office Dan\nsw10,10.20.0.20,GigabitEthernet0/3,Till 4\nsw11,10.20.0.21,GigabitEthernet0/4,Display\nsw12,10.20.0.22,GigabitEthernet0/5,Heating\n'}}},
      open: 'anna',
      tab: 'code',
      h: 360,
      goals: [
      { t: 'All twelve have the VLAN 40 TILLS', f: function (n, h) { return ([1,2,3,4,5,6,7,8,9,10,11,12].every(function (i) { return (h.cfg('sw' + i).vlans[40] || {}).name === 'TILLS'; })); } },
      { t: 'Every port has the description from the table', f: function (n, h) { return ([['sw1', 'g0/2', 'Till 1'], ['sw2', 'g0/3', 'Till 2'], ['sw3', 'g0/4', 'Printer'], ['sw4', 'g0/5', 'Camera door'], ['sw5', 'g0/2', 'Office Lena'], ['sw6', 'g0/3', 'Till 3'], ['sw7', 'g0/4', 'Scale'], ['sw8', 'g0/5', 'Camera yard'], ['sw9', 'g0/2', 'Office Dan'], ['sw10', 'g0/3', 'Till 4'], ['sw11', 'g0/4', 'Display'], ['sw12', 'g0/5', 'Heating']].every(function (x) { return h.port(x[0], x[1]).desc === x[2]; })); } },
      { t: 'The four ports with tills are in VLAN 40, the others aren\'t', f: function (n, h) { return ([['sw1', 'g0/2', 40], ['sw2', 'g0/3', 40], ['sw3', 'g0/4', 1], ['sw4', 'g0/5', 1], ['sw5', 'g0/2', 1], ['sw6', 'g0/3', 40], ['sw7', 'g0/4', 1], ['sw8', 'g0/5', 1], ['sw9', 'g0/2', 1], ['sw10', 'g0/3', 40], ['sw11', 'g0/4', 1], ['sw12', 'g0/5', 1]].every(function (x) { return h.port(x[0], x[1]).sw.vlan === x[2]; }) && h.port('sw1', 'g0/2').sw.vlan === 40); } },
      { t: 'Everything is saved', f: function (n, h) { return ([1,2,3,4,5,6,7,8,9,10,11,12].every(function (i) { return /vlan 40/.test(h.dev('sw' + i).startup); })); } }
    ],
      hint: 'Template: <code>vlan 40</code>, <code> name TILLS</code>, then the lines for the port. For the tills: <code>{% if what.startswith("Till") %}</code> … <code>{% endif %}</code><br>Program: <code>c.send_config_set(lines)</code> and <code>c.save_config()</code>',
      solfiles: {
      'anna:switch.j2': `vlan 40
 name TILLS
interface {{ port }}
 description {{ what }}
{% if what.startswith("Till") %}
 switchport mode access
 switchport access vlan 40
{% endif %}

`,
      'anna:rollout.py': `import csv
from concurrent.futures import ThreadPoolExecutor
from jinja2 import Environment, FileSystemLoader
from netmiko import ConnectHandler

env = Environment(loader=FileSystemLoader("."), trim_blocks=True)
template = env.get_template("switch.j2")

def change(row):
    lines = template.render(**row).splitlines()
    with ConnectHandler(device_type="cisco_ios", host=row["address"],
                        username="anna", password="tea") as c:
        c.send_config_set(lines, error_pattern="% Invalid")
        c.save_config()
        vlans = c.send_command("show vlan brief", use_textfsm=True)
    ok = any(v["vlan_name"] == "TILLS" for v in vlans)
    return row["name"], "OK" if ok else "VLAN is missing"

rows = list(csv.DictReader(open("switches.csv")))
print(template.render(**rows[0]))          # look at one before you send twelve
with ThreadPoolExecutor(max_workers=4) as pool:
    for name, result in pool.map(change, rows):
        print(name, result)

`
    },
      solution: `@write anna:switch.j2
@write anna:rollout.py
@anna
python3 rollout.py`
    }
  ],
  quiz: [
    { q: 'Why does Netmiko return text and not data?', options: ['It could, but that costs extra', 'Because the command line of the devices was made for people. The library reads what you would see', 'Because Python can\'t handle data', 'Because SSH only transports letters'], answer: 1, explain: 'For usual commands, templates (TextFSM) turn the text into data.' },
    { q: 'A program changes 200 switches. Switch no. 57 doesn\'t answer. What should happen?', options: ['The program stops', 'The program waits until somebody has repaired it', 'It notes down no. 57, goes on, and reports it in the end', 'It tries switch no. 57 until it answers'], answer: 2, explain: 'And in the end somebody reads the report.' },
    { q: 'What belongs into a Jinja2 template?', options: ['The passwords', 'The list of the switches', 'The lines that are the same everywhere, with gaps for what differs', 'The answers of the switches'], answer: 2, explain: 'The data stands in a table, a YAML file or in the source of truth.' },
    { q: 'A program has sent the lines without an error. Why should it still check?', options: ['Because a line that was accepted doesn\'t have to have the desired effect', 'Because Python forgets what it has sent', 'Because the check makes the change permanent', 'It shouldn\'t, that costs time'], answer: 0, explain: 'For example, a VLAN exists, but the port that should be in it is switched off.' }
  ],
  project:
  {
    id: 'python-automation-p',
    title: 'The inspector',
    instructions: `<p>Rules are only worth something if somebody checks them. Write the inspector. <code>audit.py</code> goes through all devices and compares them with two lists:</p>
<ul><li><code>MUST</code>: lines that have to be there. The log goes to the station, and only SSH is allowed.</li><li><code>NEVER</code>: lines that must not be there.</li></ul>
<p>It prints one line for each breach, exactly as in the example in the comment, and the number in the end. Three devices have something wrong. When the program has found everything, <b>repair</b> the devices, by hand or by program, until it says <code>0 problem(s)</code>.</p>`,
    kind: 'net',
    files: {
    'anna:audit.py': `import csv
from netmiko import ConnectHandler

MUST = ["logging host 10.20.0.5", " transport input ssh"]
NEVER = ["snmp-server community public"]

problems = 0
for row in csv.DictReader(open("devices.csv")):
    with ConnectHandler(device_type="cisco_ios", host=row["address"],
                        username="anna", password="tea") as c:
        lines = c.send_command("show running-config").splitlines()
    # YOUR TURN: for every rule in MUST that no line fits exactly, print
    #         sw9: missing: logging host 10.20.0.5
    #       for every line that begins with a rule in NEVER, print
    #         sw9: forbidden: snmp-server community public RO
    #       and count both in problems

print(problems, "problem(s)")

`
  },
    net: `laptop anna 10,45 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
switch core 38,45 label="core"
router r1 22,12 label="r1"
switch sw1 72,12 label="sw1"
switch sw2 88,45 label="sw2"
switch sw3 72,78 label="sw3"
anna -- core:g0/7
r1:g0/0 -- core:g0/8
sw1:g0/8 -- core:g0/1
sw2:g0/8 -- core:g0/2
sw3:g0/8 -- core:g0/3
config core
 hostname core
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.10 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
 logging host 10.20.0.5
end
config r1
 hostname r1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface g0/0
  ip address 10.20.0.1 255.255.255.0
 logging host 10.20.0.5
 snmp-server community public ro
end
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
 ip default-gateway 10.20.0.1
 logging host 10.20.0.5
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
 ip default-gateway 10.20.0.1
end
config sw3
 hostname sw3
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh telnet
 interface vlan 1
  ip address 10.20.0.13 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
 logging host 10.20.0.5
end`,
    more: {anna:{files:{'devices.csv':'name,address\ncore,10.20.0.10\nr1,10.20.0.1\nsw1,10.20.0.11\nsw2,10.20.0.12\nsw3,10.20.0.13\n'}}},
    open: 'anna',
    tab: 'code',
    h: 240,
    keep: true,
    goals: [
    { t: 'The program has found all three breaches', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /audit/.test(l.line) && /^r1: forbidden: snmp-server community public RO$/m.test(l.out) && /^sw2: missing: logging host 10\.20\.0\.5$/m.test(l.out) && /^sw3: missing: transport input ssh$/m.test(l.out) && /^3 problem/m.test(l.out); })); } },
    { t: 'Now all devices follow the rules', f: function (n, h) { return (['core', 'r1', 'sw1', 'sw2', 'sw3'].every(function (d) { return / transport input ssh$/m.test(h.config(d)) && /^logging host 10\.20\.0\.5$/m.test(h.config(d)) && !/community public/.test(h.config(d)); })); } },
    { t: '... and the program says so', f: function (n, h) { return (/ transport input ssh$/m.test(h.config('sw3')) && /^0 problem/m.test(h.py('anna', 'python3 audit.py', {ms:60000}).out)); } }
  ],
    hint: '<code>for rule in MUST:</code> and <code>if rule not in lines:</code>. In the output, <code>rule.strip()</code> removes the space in front.<br><code>line.startswith(rule)</code> for the forbidden ones.<br>On <code>r1</code>: <code>no snmp-server community public</code>. On <code>sw3</code>: <code>line vty 0 4</code>, <code>transport input ssh</code>.',
    solfiles: {
    'anna:audit.py': `import csv
from netmiko import ConnectHandler

MUST = ["logging host 10.20.0.5", " transport input ssh"]
NEVER = ["snmp-server community public"]

problems = 0
for row in csv.DictReader(open("devices.csv")):
    with ConnectHandler(device_type="cisco_ios", host=row["address"],
                        username="anna", password="tea") as c:
        lines = c.send_command("show running-config").splitlines()
    for rule in MUST:
        if rule not in lines:
            print(f"{row['name']}: missing: {rule.strip()}")
            problems += 1
    for line in lines:
        if any(line.startswith(rule) for rule in NEVER):
            print(f"{row['name']}: forbidden: {line}")
            problems += 1

print(problems, "problem(s)")

`
  },
    solution: `@write anna:audit.py
@anna
python3 audit.py
@r1
enable
configure terminal
no snmp-server community public
end
@sw2
enable
configure terminal
logging host 10.20.0.5
end
@sw3
enable
configure terminal
line vty 0 4
transport input ssh
end
@anna
python3 audit.py`
  }
});
