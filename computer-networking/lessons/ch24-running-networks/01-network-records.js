window.LESSONS.push({
  id: 'network-records',
  title: 'Diagrams, addresses and inventory',
  summary: 'What must be written down, how addresses are planned so that nothing overlaps, and why one place has to be right.',
  sections: [
    {
      heading: 'The day Tom is on holiday',
      html: `
<p>On a Tuesday, the Wi-Fi in the warehouse fails. Tom, who built the network, is on a mountain without reception. Anna opens the cupboard and finds a switch without a label. Which one is it? What is its address? Where does the grey cable go? In a folder there is a drawing from 2019.</p>
<p>Every network has knowledge that isn't in the devices: why something was done, where a cable goes, whom to call. If it is only in one head, it goes on holiday as well.</p>
`
    },
    {
      heading: 'The diagram: two pictures, not one',
      html: `
<p>A good diagram answers <b>one</b> question. That is why professionals draw two:</p>
<ul><li><b>Physical</b>: which box stands where, and which port is connected to which port? It helps the person with the cable in their hand.</li><li><b>Logical</b>: which networks are there, with which addresses, and where are the routers and firewalls between them? It helps the person who asks "why can't A reach B?"</li></ul>
<p>If both go into one drawing, nobody can read it. Put a date on it, and keep it where it can still be opened when the network is down.</p>
`
    },
    {
      heading: 'The address plan',
      html: `
<p>Addresses are given out once and stay for years. A plan with some thought in it saves you from the two classic problems: networks that <b>overlap</b>, and networks that can't grow.</p>
<ul><li>Leave room between the networks. If the office gets <code>10.20.0.0/24</code>, don't start the next one directly behind it if the office might grow.</li><li>Use the same pattern everywhere: <code>10.SITE.VLAN.x</code>. Then the address alone tells you where a device stands.</li><li>Fix a habit: the gateway is always <code>.1</code>, network devices are <code>.2</code> to <code>.29</code>, computers get theirs by DHCP from <code>.100</code> on.</li></ul>
<p>For a handful of networks, a table will do. From a few dozen on, people use a program for it: <b>IPAM</b>, *IP address management*. It knows which network is free, which address belongs to which device, and who asked for it.</p>
`
    },
    {
      heading: 'One place that is right',
      html: `
<p>In many companies there are four lists of switches: in the monitoring, in a table, in a drawing and in the head of a colleague. Each says something different. The remedy is a <b>source of truth</b>: one place that is right by definition. All the others are made from it. The best known open program for this is <b>NetBox</b>, which holds sites, racks, devices, cables, networks and addresses, and gives them to other programs through an API.</p>
<p>There is a subtle but important difference:</p>
<ul><li>The <b>network</b> says how things *are*.</li><li>The <b>source of truth</b> says how things *should be*.</li></ul>
<p>If the two differ, somebody made a mistake, either at the device or in the book. Finding such differences is half the work of a network team, and from lesson 4 on we let programs do it.</p>
`,
      tip: 'Where can you find out how things are? Ask the devices about their neighbours: <code>show cdp neighbors detail</code> or <code>show lldp neighbors detail</code>. That is faster and more honest than crawling along the cable duct with a torch.'
    }
  ],
  exercises: [
    {
      id: 'network-records-1',
      title: 'Repair the records',
      instructions: `<p>The file <code>inventory.csv</code> on Anna's laptop is three years old. The network is what counts. Log in to <code>sw1</code> from the console, ask it about its neighbours, and correct the file until it is right: wrong addresses, wrong ports, devices that are gone, devices that are missing.</p>
<p><code>port</code> is the port of the device that it is <b>connected to</b>, written like <code>g0/1</code>. Edit the file in the tab <b>Files</b> of Anna's laptop.</p>`,
      kind: 'net',
      files: {
      'anna:inventory.csv': `name,address,connected_to,port
sw1,10.20.0.11,,
r1,10.20.0.1,sw1,g0/1
sw2,10.20.0.21,sw1,g0/2
sw4,10.20.0.14,sw1,g0/5

`
    },
      net: `laptop anna 12,72 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
switch sw1 45,45 label="sw1"
router r1 45,12 label="Router"
switch sw2 80,25 label="Switch"
switch sw3 80,70 label="Switch"
anna -- sw1:g0/2
r1:g0/0 -- sw1:g0/1
sw2:g0/8 -- sw1:g0/3
sw3:g0/8 -- sw1:g0/4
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
end`,
      open: 'sw1',
      h: 260,
      goals: [
      { t: 'sw2 has the right address and port', f: function (n, h) { return (/^sw2,10\.20\.0\.12,sw1,(gi?|GigabitEthernet)0\/3\s*$/mi.test(h.dev('anna').files['inventory.csv'])); } },
      { t: 'sw3 is in the list', f: function (n, h) { return (/^sw3,10\.20\.0\.13,sw1,(gi?|GigabitEthernet)0\/4\s*$/mi.test(h.dev('anna').files['inventory.csv'])); } },
      { t: 'What doesn\'t exist any more is gone', f: function (n, h) { return (!/^sw4/m.test(h.dev('anna').files['inventory.csv'])); } },
      { t: 'The lines that were right are still there', f: function (n, h) { return (/^sw1,10\.20\.0\.11,/m.test(h.dev('anna').files['inventory.csv']) && /^r1,10\.20\.0\.1,sw1,g0\/1\s*$/m.test(h.dev('anna').files['inventory.csv'])); }, keep: true },
      { t: 'You have asked the network, not guessed', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /(cdp|lldp).*nei/.test(l.line) && /sw3/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Anna\'s laptop is plugged into g0/2 of sw1. Why doesn\'t it appear in the list of neighbours?', options: [['Laptops hide for security reasons', 'There is nothing to hide, they just don\'t send CDP.'], ['Its address is wrong', 'It works fine.'], ['It doesn\'t speak CDP. Only network devices introduce themselves this way', 'To find a laptop, look for its MAC address: <code>show mac address-table</code>.']], answer: 2 }
    ],
      hint: 'On <code>sw1</code>: <code>enable</code>, then <code>show cdp neighbors detail</code>.<br>"Interface" is the port of sw1, "Port ID" the one of the neighbour. The file wants the one of sw1.',
      solfiles: {
      'anna:inventory.csv': `name,address,connected_to,port
sw1,10.20.0.11,,
r1,10.20.0.1,sw1,g0/1
sw2,10.20.0.12,sw1,g0/3
sw3,10.20.0.13,sw1,g0/4

`
    },
      solution: `@sw1
enable
show cdp neighbors
show cdp neighbors detail
@write anna:inventory.csv
@anna
cat inventory.csv`
    },
    {
      id: 'network-records-2',
      title: 'Which record answers the question?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Physical diagram', 'Logical diagram', 'Address plan'],
      items: [
      { text: 'Which port does this cable go to?', bucket: 'Physical diagram', why: 'Boxes, ports and cables.' },
      { text: 'In which rack is the switch?', bucket: 'Physical diagram', why: 'Where things stand.' },
      { text: 'Which firewall lies between the office and the shop?', bucket: 'Logical diagram', why: 'Networks and what lies between them.' },
      { text: 'Over which router do guests go?', bucket: 'Logical diagram', why: 'The way of the packets.' },
      { text: 'Which network is still free?', bucket: 'Address plan', why: 'That is what IPAM is for.' },
      { text: 'Which addresses may DHCP give out?', bucket: 'Address plan', why: 'Ranges belong into the plan.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a source of truth?', options: ['The device that was configured last', 'The one place whose data is right by definition, and from which other lists are made', 'A copy of all the configurations', 'The oldest drawing'], answer: 1, explain: 'The network says how things are. The source of truth says how they should be.' },
    { q: 'Why do professionals draw a physical and a logical diagram?', options: ['Each answers a different question. Together in one picture they are unreadable', 'Because the law demands it', 'One is for Wi-Fi, the other one for cables', 'The logical one is only for beginners'], answer: 0, explain: 'Cable in hand: physical. "Why can\'t A reach B?": logical.' },
    { q: 'The office uses 10.20.0.0/24. Which network overlaps with it?', options: ['10.20.1.0/24', '10.21.0.0/24', '10.20.0.0/16', '10.20.4.0/22'], answer: 2, explain: 'The /16 contains everything from 10.20.0.0 to 10.20.255.255, so also the office.' },
    { q: 'How do you find out quickly which switches are connected to a switch?', options: ['<code>ping 255.255.255.255</code>', '<code>show vlan brief</code>', '<code>show version</code>', '<code>show cdp neighbors</code> or <code>show lldp neighbors</code>'], answer: 3, explain: 'Network devices introduce themselves to their neighbours at regular intervals.' }
  ],
  project:
  {
    id: 'network-records-p',
    title: 'A plan that checks itself',
    instructions: `<p>Birch & Co. keeps its address plan in the file <code>networks.yml</code>. A small program reads it and complains if something is wrong. It already finds addresses that aren't the beginning of a network. It doesn't yet find <b>overlaps</b>.</p>
<ol><li>Finish <code>check.py</code>. Try it with the old plan of the shop: <code>python3 check.py old.yml</code> must say <code>Tills overlaps Shop</code>.</li><li>Then repair <code>networks.yml</code>. Warehouse and Harbour must keep their <b>size</b>. Move them into free space within <code>10.20.0.0/20</code>.</li></ol>`,
    kind: 'net',
    files: {
    'anna:check.py': `import ipaddress
import sys
import yaml

file = sys.argv[1] if len(sys.argv) > 1 else "networks.yml"
with open(file) as f:
    plan = yaml.safe_load(f)["networks"]

seen = []      # pairs: (name, network)
bad = 0
for row in plan:
    try:
        net = ipaddress.ip_network(row["net"])
    except ValueError as e:
        print(f"{row['name']}: {e}")
        bad += 1
        continue
    # YOUR TURN: compare net with every network in seen.
    # Two networks overlap if net.overlaps(other) is True.
    # Then print a line such as:   Tills overlaps Shop
    seen.append((row["name"], net))

print("The plan is fine" if bad == 0 else f"{bad} problem(s)")
sys.exit(1 if bad else 0)

`,
    'anna:networks.yml': `# Every network of Birch & Co. One line for each.
networks:
  - {name: Office, net: 10.20.0.0/24}
  - {name: Workshop, net: 10.20.1.0/24}
  - {name: Warehouse, net: 10.20.0.128/25}
  - {name: Harbour, net: 10.20.4.10/23}
  - {name: Guests, net: 10.20.8.0/22}

`
  },
    net: `laptop anna 50,45 ip=10.20.0.100/24 os=linux label="Anna"`,
    more: {anna:{files:{'networks.yml':'# Every network of Birch & Co. One line for each.\nnetworks:\n  - {name: Office, net: 10.20.0.0/24}\n  - {name: Workshop, net: 10.20.1.0/24}\n  - {name: Warehouse, net: 10.20.0.128/25}\n  - {name: Harbour, net: 10.20.4.10/23}\n  - {name: Guests, net: 10.20.8.0/22}\n','old.yml':'networks:\n  - {name: Shop, net: 10.40.0.0/16}\n  - {name: Tills, net: 10.40.7.0/24}\n  - {name: Cameras, net: 10.41.0.0/24}\n','check.py':'import ipaddress\nimport sys\nimport yaml\n\nfile = sys.argv[1] if len(sys.argv) > 1 else "networks.yml"\nwith open(file) as f:\n    plan = yaml.safe_load(f)["networks"]\n\nseen = []      # pairs: (name, network)\nbad = 0\nfor row in plan:\n    try:\n        net = ipaddress.ip_network(row["net"])\n    except ValueError as e:\n        print(f"{row[\'name\']}: {e}")\n        bad += 1\n        continue\n    # YOUR TURN: compare net with every network in seen.\n    # Two networks overlap if net.overlaps(other) is True.\n    # Then print a line such as:   Tills overlaps Shop\n    seen.append((row["name"], net))\n\nprint("The plan is fine" if bad == 0 else f"{bad} problem(s)")\nsys.exit(1 if bad else 0)\n'}}},
    tab: 'code',
    h: 170,
    keep: true,
    goals: [
    { t: 'The program finds the overlap in the old plan', f: function (n, h) { return (/^Tills overlaps Shop$/m.test(h.py('anna', 'python3 check.py old.yml').out) && !/Cameras overlaps|Traceback/.test(h.py('anna', 'python3 check.py old.yml').out)); } },
    { t: 'The new plan has no problems', f: function (n, h) { return (/The plan is fine/.test(h.py('anna', 'python3 check.py networks.yml').out)); } },
    { t: 'Warehouse is still a /25 and Harbour a /23, inside 10.20.0.0/20', f: function (n, h) { return ((function (t) { var w = /Warehouse, net: 10\.20\.(\d+)\.\d+\/25\}/.exec(t), g = /Harbour, net: 10\.20\.(\d+)\.0\/23\}/.exec(t); return !!w && !!g && +w[1] < 16 && +g[1] < 16 && !/10\.20\.4\.10|0\.128\/25/.test(t); })(h.dev('anna').files['networks.yml'])); } },
    { t: 'Office, Workshop and Guests have not moved', f: function (n, h) { return (/Office, net: 10\.20\.0\.0\/24/.test(h.dev('anna').files['networks.yml']) && /Workshop, net: 10\.20\.1\.0\/24/.test(h.dev('anna').files['networks.yml']) && /Guests, net: 10\.20\.8\.0\/22/.test(h.dev('anna').files['networks.yml'])); }, keep: true }
  ],
    hint: '<code>for name, other in seen:</code> and then <code>if net.overlaps(other):</code>. Don\'t forget <code>bad += 1</code>.<br><code>/23</code> means 512 addresses. Such a network begins at an even number: 10.20.4.0 or 10.20.6.0, but not 10.20.5.0.',
    solfiles: {
    'anna:check.py': `import ipaddress
import sys
import yaml

file = sys.argv[1] if len(sys.argv) > 1 else "networks.yml"
with open(file) as f:
    plan = yaml.safe_load(f)["networks"]

seen = []      # pairs: (name, network)
bad = 0
for row in plan:
    try:
        net = ipaddress.ip_network(row["net"])
    except ValueError as e:
        print(f"{row['name']}: {e}")
        bad += 1
        continue
    for name, other in seen:
        if net.overlaps(other):
            print(f"{row['name']} overlaps {name}")
            bad += 1
    seen.append((row["name"], net))

print("The plan is fine" if bad == 0 else f"{bad} problem(s)")
sys.exit(1 if bad else 0)

`,
    'anna:networks.yml': `# Every network of Birch & Co. One line for each.
networks:
  - {name: Office, net: 10.20.0.0/24}
  - {name: Workshop, net: 10.20.1.0/24}
  - {name: Warehouse, net: 10.20.2.0/25}
  - {name: Harbour, net: 10.20.4.0/23}
  - {name: Guests, net: 10.20.8.0/22}

`
  },
    solution: `@write anna:check.py
@anna
python3 check.py old.yml
python3 check.py
@write anna:networks.yml
@anna
python3 check.py`
  }
});
