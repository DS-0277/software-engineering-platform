window.LESSONS.push({
  id: 'restconf',
  title: 'RESTCONF, NETCONF and YANG',
  summary: 'Asking a device for data instead of reading its screen.',
  sections: [
    {
      heading: 'A program that reads a screen',
      html: `
<p>A program wants to know whether a port is working. On the command line it gets this:</p>
<p>It has to search for words. After the next update, the line says "down (admin)", and the program is wrong. What the program would like is a clear answer: <code>"enabled": false</code>.</p>
<p>That is what this lesson is about. There are three parts, and they are easy to confuse:</p>
<ul><li><b>YANG</b> is the *plan*: which settings are there, what are they called, which values are allowed?</li><li><b>JSON</b> or <b>XML</b> is the *writing* in which the data travels.</li><li><b>NETCONF</b>, <b>RESTCONF</b> and <b>gNMI</b> are the *messengers*.</li></ul>
`,
      examples: [
        { caption: 'Made for eyes', noRun: true, lang: 'text', code: `GigabitEthernet0/3 is administratively down, line protocol is down (disabled)` }
      ]
    },
    {
      heading: 'YANG: the plan of a tree',
      html: `
<p>All the settings of a device form a tree. At the top there is a <b>module</b>, for example <code>ietf-interfaces</code>. Below it is <code>interfaces</code>, below that is a list of <code>interface</code>, and each has a <code>name</code>, a <code>description</code> and <code>enabled</code>.</p>
<p>The IETF has written modules that every maker can use. The makers have their own ones in addition, for everything that is special. And large network operators have written <b>OpenConfig</b> together, because they were tired of having three plans for the same thing.</p>
`
    },
    {
      heading: 'RESTCONF: the device as a website',
      html: `
<p>With RESTCONF you talk to a switch as to any web service: over HTTPS, with an address and a method.</p>
<p>The slash in the name of the port must be written as <code>%2F</code>, otherwise it would be a new branch. The methods mean what you know from the web:</p>
<p>On a Cisco device, it is switched on with three lines: <code>ip http secure-server</code>, <code>ip http authentication local</code> and <code>restconf</code>. The user needs privilege level 15.</p>
`,
      examples: [
        { caption: 'Ask for one port', noRun: true, lang: 'bash', code: `curl -k -u anna:tea -H "Accept: application/yang-data+json" \\
  "https://10.20.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet0%2F3"` }
      ],
      tip: '<code>-k</code> tells curl not to check the certificate. That\'s fine for a first try in the lab. In real life, the certificate of the device belongs into the program (<code>--cacert</code>, or <code>verify=</code> in Python). Otherwise your password goes to anybody who says that they are the switch.'
    },
    {
      heading: 'NETCONF: the careful one',
      html: `
<p><b>NETCONF</b> is older. It speaks XML over SSH (port 830), and it can do something that RESTCONF can't do in the same way: prepare a change in a separate draft, the <b>candidate</b>, check it, and then make it valid <b>all at once</b>. Either everything counts or nothing. With a "confirmed commit", the device goes back by itself if nobody confirms. You know the idea from the lesson about safe changes.</p>
<p><b>gNMI</b> is the youngest one. It uses gRPC, and is mostly found where numbers have to come in a constant stream.</p>
<p>Which one should you take? For a single question or a small tool: RESTCONF, because everybody can speak HTTPS. For larger changes to many devices: NETCONF, usually hidden in a tool such as Ansible. For telemetry: gNMI.</p>
`
    }
  ],
  exercises: [
    {
      id: 'restconf-1',
      title: 'Ask the switch in JSON',
      instructions: `<p>Anna wants to change two things on <code>sw1</code>, without its command line:</p>
<ol><li>Ask for port <code>GigabitEthernet0/3</code>: does it have a description? Is it switched on?</li><li>Change <code>change.json</code> so that the port gets the description <code>Heating</code> and is switched <b>on</b>.</li><li>Send the file with <code>PATCH</code>:</li></ol>
<p><code>curl -k -u anna:tea -X PATCH -H "Content-Type: application/yang-data+json" -d @change.json "https://10.20.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet0%2F3"</code></p>`,
      kind: 'net',
      files: {
      'anna:change.json': `{
  "ietf-interfaces:interface": {
    "name": "GigabitEthernet0/3",
    "description": "..."
  }
}

`
    },
      net: `laptop anna 15,45 ip=10.20.0.100/24 os=linux label="Anna"
switch sw1 50,45 label="sw1"
machine heating 85,45 ip=10.20.0.60/24 label="Heating"
anna -- sw1:g0/1
heating -- sw1:g0/3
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
 ip http authentication local
 ip http secure-server
 restconf
 interface g0/3
  description old, unused
  shutdown
end`,
      open: 'anna',
      h: 170,
      goals: [
      { t: 'You asked for the port in JSON', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /curl/.test(l.line) && /"name": "GigabitEthernet0\/3"/.test(l.out); })); } },
      { t: 'The port has the new description', f: function (n, h) { return (h.port('sw1', 'g0/3').desc === 'Heating'); } },
      { t: 'The port is switched on, and the heating answers', f: function (n, h) { return (h.ping('anna', 'heating')); } },
      { t: 'It was done with RESTCONF', f: function (n, h) { return (h.dev('sw1').logs.some(function (l) { return /RESTCONF/.test(l.text); }) && h.port('sw1', 'g0/3').desc === 'Heating'); } }
    ],
      ask: [
      { q: 'The switch answers a successful PATCH with an empty page. How do you know that it worked?', options: [['The status is 204: done, there is nothing to say', 'With <code>-i</code>, curl prints it. 4xx would mean: your request is wrong.'], ['An empty page means an error', 'For an error, there is a text that explains it.'], ['You can\'t know', 'With <code>-i</code> or <code>-v</code>, curl shows you the status.']], answer: 0 }
    ],
      hint: 'The question: <code>curl -k -u anna:tea -H "Accept: application/yang-data+json" "https://10.20.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet0%2F3"</code><br>In JSON: <code>"description": "Heating",</code> and in the next line <code>"enabled": true</code>, without quotation marks around <code>true</code>.',
      solfiles: {
      'anna:change.json': `{
  "ietf-interfaces:interface": {
    "name": "GigabitEthernet0/3",
    "description": "Heating",
    "enabled": true
  }
}

`
    },
      solution: `@anna
curl -k -u anna:tea "https://10.20.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet0%2F3"
curl -k -u anna:tea -H "Accept: application/yang-data+json" "https://10.20.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet0%2F3"
@write anna:change.json
@anna
curl -i -k -u anna:tea -X PATCH -H "Content-Type: application/yang-data+json" -d @change.json "https://10.20.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet0%2F3"
ping -c 2 10.20.0.60`
    },
    {
      id: 'restconf-2',
      title: 'Which port is free?',
      instructions: `<p>Somebody asks nearly every day: "Which port can I use?" Finish the program <code>free.py</code>. It asks the switch for <code>interfaces-state</code> and prints a line for every port that is switched <b>on</b> but has <b>no</b> connection.</p>`,
      kind: 'net',
      files: {
      'anna:free.py': `import requests

BASE = "https://10.20.0.11/restconf/data/"
s = requests.Session()
s.auth = ("anna", "tea")
s.verify = "sw1.pem"          # the certificate of the switch
s.headers.update({
    "Accept": "application/yang-data+json",
    "Content-Type": "application/yang-data+json",
})

r = s.get(BASE + "ietf-interfaces:interfaces-state")
r.raise_for_status()
ports = r.json()["ietf-interfaces:interfaces-state"]["interface"]

# YOUR TURN: print a line for each port that is switched on (admin-status up)
#       but has no connection (oper-status down), for example:
#       GigabitEthernet0/5 is free

`
    },
      net: `laptop anna 15,45 ip=10.20.0.100/24 os=linux label="Anna"
switch sw1 50,45 label="sw1"
laptop ben 85,20 ip=10.20.0.120/24 label="Ben"
printer printer 85,70 ip=10.20.0.60/24 label="Printer"
anna -- sw1:g0/1
ben -- sw1:g0/2
printer -- sw1:g0/6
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
 ip http authentication local
 ip http secure-server
 restconf
 interface g0/4
  shutdown
 interface g0/7
  shutdown
end`,
      open: 'anna',
      tab: 'code',
      h: 200,
      play: `@anna
openssl s_client -connect 10.20.0.11:443 </dev/null | openssl x509 > sw1.pem`,
      goals: [
      { t: 'The program names exactly the free ports', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /free\.py/.test(l.line) && ['3', '5', '8'].every(function (p) { return l.out.includes('GigabitEthernet0/' + p + ' is free'); }) && !['1', '2', '4', '6', '7'].some(function (p) { return l.out.includes('GigabitEthernet0/' + p + ' is free'); }) && !/Traceback|Vlan/.test(l.out); })); } }
    ],
      hint: '<code>for p in ports:</code> and <code>if p["admin-status"] == "up" and p["oper-status"] == "down":</code>',
      solfiles: {
      'anna:free.py': `import requests

BASE = "https://10.20.0.11/restconf/data/"
s = requests.Session()
s.auth = ("anna", "tea")
s.verify = "sw1.pem"          # the certificate of the switch
s.headers.update({
    "Accept": "application/yang-data+json",
    "Content-Type": "application/yang-data+json",
})

r = s.get(BASE + "ietf-interfaces:interfaces-state")
r.raise_for_status()
ports = r.json()["ietf-interfaces:interfaces-state"]["interface"]

for p in ports:
    if p["admin-status"] == "up" and p["oper-status"] == "down":
        print(p["name"], "is free")

`
    },
      solution: `@write anna:free.py
@anna
python3 free.py`
    },
    {
      id: 'restconf-3',
      title: 'What is what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Plan', 'Writing', 'Messenger'],
      items: [
      { text: 'YANG', bucket: 'Plan', why: 'It describes which data there are.' },
      { text: 'OpenConfig', bucket: 'Plan', why: 'A set of YANG modules by network operators.' },
      { text: 'JSON', bucket: 'Writing', why: 'Braces and quotation marks.' },
      { text: 'XML', bucket: 'Writing', why: 'Everything in tags.' },
      { text: 'RESTCONF', bucket: 'Messenger', why: 'HTTPS with GET, PUT, PATCH and DELETE.' },
      { text: 'NETCONF', bucket: 'Messenger', why: 'XML over SSH, port 830.' },
      { text: 'gNMI', bucket: 'Messenger', why: 'gRPC, mostly for streams of numbers.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is YANG?', options: ['A protocol that transports settings over SSH', 'A file format like JSON', 'A language that describes which settings and states exist, how they are named, and which values are allowed', 'The operating system of a switch'], answer: 2, explain: 'The messengers are NETCONF, RESTCONF and gNMI.' },
    { q: 'You send a PUT for an interface with only name and description. The port had an address. What happens to it?', options: ['The address is gone: PUT replaces the whole entry', 'It stays: PUT only changes what is named', 'The switch refuses, because the address is missing', 'The port is switched off'], answer: 0, explain: 'If you only want to change a part, take PATCH.' },
    { q: 'The device answers with status 401. What is wrong?', options: ['The path in the address', 'The JSON', 'The user name or the password', 'The device has restarted'], answer: 2, explain: '404: there is nothing at this address. 400: the content is wrong. 401: who are you?' },
    { q: 'What can NETCONF do with a "candidate"?', options: ['Choose which device answers', 'Prepare a change as a draft, check it, and then make it valid all at once', 'Encrypt the settings', 'Send numbers every second'], answer: 1, explain: 'Either everything counts or nothing. Half a change is often worse than none.' }
  ],
  project:
  {
    id: 'restconf-p',
    title: 'Exactly what is in the file',
    instructions: `<p>Write the heart of Ansible yourself. <code>vlans.yml</code> says which VLANs <code>sw1</code> should have. <code>sync.py</code> reads the file, asks the switch, and compares. Two pieces are missing:</p>
<ol><li>Make or rename what is missing or wrong, with <code>PUT</code>.</li><li>Remove what nobody wants, with <code>DELETE</code>. VLAN 1 can't be deleted.</li></ol>
<p>A second run must say <code>0 change(s)</code>.</p>`,
    kind: 'net',
    files: {
    'anna:sync.py': `import requests
import yaml
import urllib3

urllib3.disable_warnings()     # only in this lab: the certificate is not checked
BASE = "https://10.20.0.11/restconf/data/Cisco-IOS-XE-native:native/vlan"
s = requests.Session()
s.auth, s.verify = ("anna", "tea"), False
s.headers.update({"Accept": "application/yang-data+json",
                  "Content-Type": "application/yang-data+json"})

want = {v["id"]: v["name"] for v in yaml.safe_load(open("vlans.yml"))["vlans"]}
have = {v["id"]: v["name"]
        for v in s.get(BASE).json()["Cisco-IOS-XE-native:vlan"]["Cisco-IOS-XE-vlan:vlan-list"]}

def url(vid):
    return f"{BASE}/Cisco-IOS-XE-vlan:vlan-list={vid}"

changes = 0
for vid, name in want.items():
    if have.get(vid) != name:
        # YOUR TURN 1: PUT {"Cisco-IOS-XE-vlan:vlan-list": {"id": vid, "name": name}} to url(vid)
        #         and stop with raise_for_status() if it is refused
        changes += 1
        print("set", vid, name)
# YOUR TURN 2: DELETE every VLAN that the switch has but nobody wants. VLAN 1 must stay!

print(changes, "change(s)")

`
  },
    net: `laptop anna 25,45 ip=10.20.0.100/24 os=linux label="Anna"
switch sw1 75,45 label="sw1"
anna -- sw1:g0/1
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
 ip http authentication local
 ip http secure-server
 restconf
 vlan 10
  name OFICE
 vlan 20
  name WORKSHOP
 vlan 99
  name TEST
end`,
    more: {anna:{files:{'vlans.yml':'vlans:\n  - {id: 10, name: OFFICE}\n  - {id: 20, name: WORKSHOP}\n  - {id: 40, name: TILLS}\n'}}},
    open: 'anna',
    tab: 'code',
    h: 170,
    keep: true,
    goals: [
    { t: 'VLAN 40 is there, and OFFICE is written correctly', f: function (n, h) { return ((h.cfg('sw1').vlans[40] || {}).name === 'TILLS' && h.cfg('sw1').vlans[10].name === 'OFFICE'); } },
    { t: 'VLAN 99 is gone, VLAN 1 and 20 are still there', f: function (n, h) { return (!h.cfg('sw1').vlans[99] && !!h.cfg('sw1').vlans[1] && !!h.cfg('sw1').vlans[20]); } },
    { t: 'The first run made three changes', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /sync/.test(l.line) && /^3 change/m.test(l.out); })); } },
    { t: 'A second one makes none', f: function (n, h) { return (/^0 change/m.test(h.py('anna', 'python3 sync.py').out)); } }
  ],
    hint: '<code>r = s.put(url(vid), json={"Cisco-IOS-XE-vlan:vlan-list": {"id": vid, "name": name}})</code> and <code>r.raise_for_status()</code><br><code>for vid in have:</code> and <code>if vid not in want and vid != 1:</code>, then <code>s.delete(url(vid)).raise_for_status()</code>',
    solfiles: {
    'anna:sync.py': `import requests
import yaml
import urllib3

urllib3.disable_warnings()     # only in this lab: the certificate is not checked
BASE = "https://10.20.0.11/restconf/data/Cisco-IOS-XE-native:native/vlan"
s = requests.Session()
s.auth, s.verify = ("anna", "tea"), False
s.headers.update({"Accept": "application/yang-data+json",
                  "Content-Type": "application/yang-data+json"})

want = {v["id"]: v["name"] for v in yaml.safe_load(open("vlans.yml"))["vlans"]}
have = {v["id"]: v["name"]
        for v in s.get(BASE).json()["Cisco-IOS-XE-native:vlan"]["Cisco-IOS-XE-vlan:vlan-list"]}

def url(vid):
    return f"{BASE}/Cisco-IOS-XE-vlan:vlan-list={vid}"

changes = 0
for vid, name in want.items():
    if have.get(vid) != name:
        r = s.put(url(vid), json={"Cisco-IOS-XE-vlan:vlan-list": {"id": vid, "name": name}})
        r.raise_for_status()
        changes += 1
        print("set", vid, name)
for vid in have:
    if vid not in want and vid != 1:
        s.delete(url(vid)).raise_for_status()
        changes += 1
        print("removed", vid)

print(changes, "change(s)")

`
  },
    solution: `@write anna:sync.py
@anna
python3 sync.py
python3 sync.py`
  }
});
