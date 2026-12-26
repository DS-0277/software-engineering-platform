window.LESSONS.push({
  id: 'capstone-tool',
  title: 'Your own network tool',
  summary: 'A program of your own that checks, documents and repairs. It works for you after the course as well.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>You now look after a network, and tomorrow somebody will ask you: "Is everything the way it should be?" You could log in to every switch and compare with the plan. Or you build a tool that does it before your coffee is ready.</p>
<p>It will be <b>one program with three commands</b>:</p>
<div class="tbl"><table><tr><th>Command</th><th>What it does</th><th>Does it change anything?</th></tr><tr><td><code>check</code></td><td>compares each port with the plan</td><td>no</td></tr><tr><td><code>doc</code></td><td>writes down which cable goes where</td><td>no</td></tr><tr><td><code>fix</code></td><td>shows the commands that are needed</td><td>only with <code>--go</code></td></tr></table></div>
`
    },
    {
      heading: 'The plan is a file',
      html: `
<p>The most important part isn't the program but <code>plan.yml</code>. It says how it <b>should</b> be. As long as that only exists in people's heads, no program can compare anything.</p>
<p>Put the plan and the program into Git. Then you also know who changed the plan, when, and why.</p>
`,
      examples: [
        { caption: 'plan.yml, an excerpt', noRun: true, lang: 'yaml', code: `devices:
  - name: sw1
    address: 10.20.0.11
    ports:
      - {port: Gi0/2, name: Lena, vlan: 10}
      - {port: Gi0/3, name: Till 1, vlan: 40}` }
      ]
    },
    {
      heading: 'What makes a good tool',
      html: `
<ul><li><b>Looking is harmless.</b> <code>check</code> and <code>doc</code> can't break anything. So you can run them every hour.</li><li><b>It shows first, then acts.</b> <code>fix</code> without <code>--go</code> only prints.</li><li><b>It goes on.</b> If a switch doesn't answer, it says so and looks at the next one.</li><li><b>It checks itself.</b> After a repair, it compares once more.</li><li><b>It is short.</b> You must still understand it in a year. Under a hundred lines is a good size.</li></ul>
`,
      tip: 'There are finished tools for this: NetBox for the plan, Nornir and Ansible for the work, Oxidized for the copies. Build a small one yourself anyway. Afterwards you know what the big ones do, and what they don\'t.'
    }
  ],
  exercises: [
    {
      id: 'capstone-tool-1',
      title: 'Stage 1: check',
      instructions: `<p><code>plan.yml</code> and the frame of the program are ready. The function <code>check</code> still finds nothing. Complete it:</p>
<ol><li>Compare the VLAN of each port with the plan. Careful: in the answer it is text, in the plan it is a number.</li><li>Compare the name (the description of the port).</li><li>Run it: <code>python3 nettool.py check</code>. There are three differences in this network.</li></ol>`,
      kind: 'net',
      files: {
      'anna:nettool.py': `import sys
import yaml
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

plan = yaml.safe_load(open("plan.yml"))["devices"]


def connect(d):
    return ConnectHandler(device_type="cisco_ios", host=d["address"],
                          username="anna", password="tea", conn_timeout=5)


def check(d):
    """compare one device with the plan, return a list of differences"""
    with connect(d) as c:
        rows = c.send_command("show interfaces status", use_textfsm=True)
    real = {r["port"]: r for r in rows}      # real["Gi0/2"]["vlan_id"] is a text: "10"
    found = []
    for p in d["ports"]:
        is_ = real[p["port"]]
        # YOUR TURN 1: if the VLAN isn't the one in the plan, add a line like
        #         found.append(f"{p['port']}: VLAN is 1, should be 40")
        # YOUR TURN 2: the same for the name (is_["name"] and p["name"])
    return found


def doc():
    print("(this comes in stage 2)")


def fix(d, go):
    print("  (this comes in stage 3)")


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "doc":
        return doc()
    bad = 0
    for d in plan:
        try:
            found = check(d)
            print(d["name"] + ":", "as planned" if not found else "")
            for line in found:
                print("  " + line)
            bad += len(found)
            if what == "fix":
                fix(d, "--go" in sys.argv)
        except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
            print(d["name"] + ": NO ANSWER")
            bad += 1
    print(f"{bad} difference(s)")


main()

`
    },
      net: `laptop anna 8,46 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
switch sw1 34,46 label="sw1"
router r1 34,12 g0/0=10.20.0.1/24 label="r1"
switch sw2 64,22 label="sw2"
switch sw3 64,74 label="sw3"
laptop dan 88,12 ip=10.20.10.31/24 label="Dan"
pc till2 88,40 ip=10.20.40.12/24 label="Till 2"
camera cam 88,76 ip=10.20.60.5/24 label="Camera"
pc till1 34,78 ip=10.20.40.11/24 label="Till 1"
anna -- sw1:g0/1
r1:g0/0 -- sw1:g0/8
till1 -- sw1:g0/3
sw1:g0/6 -- sw2:g0/8
sw1:g0/7 -- sw3:g0/8
dan -- sw2:g0/2
till2 -- sw2:g0/3
cam -- sw3:g0/2
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Lena
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Till 1
  switchport mode access
  switchport access vlan 1
 interface g0/4
  description Printer
  switchport mode access
  switchport access vlan 10
 interface g0/6
  switchport mode trunk
 interface g0/7
  switchport mode trunk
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
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Dan
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Coffee machine
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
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
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Camera
  switchport mode access
  switchport access vlan 60
 interface g0/8
  switchport mode trunk
 interface vlan 1
  ip address 10.20.0.13 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
end
config r1
 hostname r1
end`,
      more: {anna:{files:{'plan.yml':'# What the network of Birch & Co. should look like\ndevices:\n  - name: sw1\n    address: 10.20.0.11\n    ports:\n      - {port: Gi0/2, name: Lena, vlan: 10}\n      - {port: Gi0/3, name: Till 1, vlan: 40}\n      - {port: Gi0/4, name: Printer, vlan: 10}\n  - name: sw2\n    address: 10.20.0.12\n    ports:\n      - {port: Gi0/2, name: Dan, vlan: 10}\n      - {port: Gi0/3, name: Till 2, vlan: 40}\n  - name: sw3\n    address: 10.20.0.13\n    ports:\n      - {port: Gi0/2, name: Camera, vlan: 60}\n'}}},
      open: 'anna',
      tab: 'code',
      h: 320,
      cap: false,
      warm: 45000,
      keep: true,
      goals: [
      { t: 'The tool finds the wrong VLANs', f: function (n, h) { return ((function (o) { return /Gi0\/3.*1\b.*40/.test(o) && /Gi0\/3.*10\b.*40/.test(o); })(h.py('anna', 'python3 nettool.py check', { ms: 90000 }).out)); } },
      { t: 'The tool finds the wrong name', f: function (n, h) { return (/Coffee machine/.test(h.py('anna', 'python3 nettool.py check', { ms: 90000 }).out)); } },
      { t: 'It says that sw3 is fine, and counts three', f: function (n, h) { return ((function (o) { return /sw3: as planned/.test(o) && /3 difference/.test(o); })(h.py('anna', 'python3 nettool.py check', { ms: 90000 }).out)); } },
      { t: 'You have run it yourself', f: function (n, h) { return (h.ran('anna', /python3 nettool\.py/) && h.saw('anna', /3 difference/)); } }
    ],
      hint: '<code>if is_["vlan_id"] != str(p["vlan"]):</code>',
      solfiles: {
      'anna:nettool.py': `import sys
import yaml
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

plan = yaml.safe_load(open("plan.yml"))["devices"]


def connect(d):
    return ConnectHandler(device_type="cisco_ios", host=d["address"],
                          username="anna", password="tea", conn_timeout=5)


def check(d):
    """compare one device with the plan, return a list of differences"""
    with connect(d) as c:
        rows = c.send_command("show interfaces status", use_textfsm=True)
    real = {r["port"]: r for r in rows}      # real["Gi0/2"]["vlan_id"] is a text: "10"
    found = []
    for p in d["ports"]:
        is_ = real[p["port"]]
        if is_["vlan_id"] != str(p["vlan"]):
            found.append(f"{p['port']}: VLAN is {is_['vlan_id']}, should be {p['vlan']}")
        if is_["name"] != p["name"]:
            found.append(f"{p['port']}: name is '{is_['name']}', should be '{p['name']}'")
    return found


def doc():
    print("(this comes in stage 2)")


def fix(d, go):
    print("  (this comes in stage 3)")


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "doc":
        return doc()
    bad = 0
    for d in plan:
        try:
            found = check(d)
            print(d["name"] + ":", "as planned" if not found else "")
            for line in found:
                print("  " + line)
            bad += len(found)
            if what == "fix":
                fix(d, "--go" in sys.argv)
        except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
            print(d["name"] + ": NO ANSWER")
            bad += 1
    print(f"{bad} difference(s)")


main()

`
    },
      solution: `@write anna:nettool.py
@anna
python3 nettool.py check`
    },
    {
      id: 'capstone-tool-2',
      title: 'Stage 2: doc',
      instructions: `<p>Now the command <code>doc</code>. It asks every switch which neighbours it sees (CDP) and writes a table into <code>network.md</code>. The first line of the table and the writing of the file are ready. The lines for the neighbours are missing.</p>
<p>Then run it, and look at the result with <code>cat network.md</code>. Compare it with the map.</p>`,
      kind: 'net',
      files: {
      'anna:nettool.py': `import sys
import yaml
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

plan = yaml.safe_load(open("plan.yml"))["devices"]


def connect(d):
    return ConnectHandler(device_type="cisco_ios", host=d["address"],
                          username="anna", password="tea", conn_timeout=5)


def check(d):
    """compare one device with the plan, return a list of differences"""
    with connect(d) as c:
        rows = c.send_command("show interfaces status", use_textfsm=True)
    real = {r["port"]: r for r in rows}      # real["Gi0/2"]["vlan_id"] is a text: "10"
    found = []
    for p in d["ports"]:
        is_ = real[p["port"]]
        if is_["vlan_id"] != str(p["vlan"]):
            found.append(f"{p['port']}: VLAN is {is_['vlan_id']}, should be {p['vlan']}")
        if is_["name"] != p["name"]:
            found.append(f"{p['port']}: name is '{is_['name']}', should be '{p['name']}'")
    return found


def doc():
    """write network.md: all devices, and which cable goes where"""
    lines = ["# The network of Birch & Co.", "", "| From | Port | To | Port |", "|---|---|---|---|"]
    for d in plan:
        with connect(d) as c:
            rows = c.send_command("show cdp neighbors", use_textfsm=True)
        # YOUR TURN: one line for each neighbour, for example
        #   | sw1 | Gi0/8 | r1 | Gi0/0 |
        # The keys are local_interface, neighbor_name and neighbor_interface
    with open("network.md", "w") as f:
        f.write("\\n".join(lines) + "\\n")
    print("network.md written")


def fix(d, go):
    print("  (this comes in stage 3)")


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "doc":
        return doc()
    bad = 0
    for d in plan:
        try:
            found = check(d)
            print(d["name"] + ":", "as planned" if not found else "")
            for line in found:
                print("  " + line)
            bad += len(found)
            if what == "fix":
                fix(d, "--go" in sys.argv)
        except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
            print(d["name"] + ": NO ANSWER")
            bad += 1
    print(f"{bad} difference(s)")


main()

`
    },
      net: `laptop anna 8,46 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
switch sw1 34,46 label="sw1"
router r1 34,12 g0/0=10.20.0.1/24 label="r1"
switch sw2 64,22 label="sw2"
switch sw3 64,74 label="sw3"
laptop dan 88,12 ip=10.20.10.31/24 label="Dan"
pc till2 88,40 ip=10.20.40.12/24 label="Till 2"
camera cam 88,76 ip=10.20.60.5/24 label="Camera"
pc till1 34,78 ip=10.20.40.11/24 label="Till 1"
anna -- sw1:g0/1
r1:g0/0 -- sw1:g0/8
till1 -- sw1:g0/3
sw1:g0/6 -- sw2:g0/8
sw1:g0/7 -- sw3:g0/8
dan -- sw2:g0/2
till2 -- sw2:g0/3
cam -- sw3:g0/2
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Lena
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Till 1
  switchport mode access
  switchport access vlan 1
 interface g0/4
  description Printer
  switchport mode access
  switchport access vlan 10
 interface g0/6
  switchport mode trunk
 interface g0/7
  switchport mode trunk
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
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Dan
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Coffee machine
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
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
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Camera
  switchport mode access
  switchport access vlan 60
 interface g0/8
  switchport mode trunk
 interface vlan 1
  ip address 10.20.0.13 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
end
config r1
 hostname r1
end`,
      more: {anna:{files:{'plan.yml':'# What the network of Birch & Co. should look like\ndevices:\n  - name: sw1\n    address: 10.20.0.11\n    ports:\n      - {port: Gi0/2, name: Lena, vlan: 10}\n      - {port: Gi0/3, name: Till 1, vlan: 40}\n      - {port: Gi0/4, name: Printer, vlan: 10}\n  - name: sw2\n    address: 10.20.0.12\n    ports:\n      - {port: Gi0/2, name: Dan, vlan: 10}\n      - {port: Gi0/3, name: Till 2, vlan: 40}\n  - name: sw3\n    address: 10.20.0.13\n    ports:\n      - {port: Gi0/2, name: Camera, vlan: 60}\n'}}},
      open: 'anna',
      tab: 'code',
      h: 320,
      cap: false,
      warm: 70000,
      keep: true,
      goals: [
      { t: 'network.md exists, with the cable from sw1 to r1', f: function (n, h) { return (/\| *sw1 *\|[^|]*0\/8 *\| *r1[^|]*\|/.test(h.dev('anna').files['network.md'] || '')); } },
      { t: 'Both cables between the switches are in it, seen from both sides', f: function (n, h) { return ((function (t) { return /\| *sw1 *\|[^|]*0\/6 *\| *sw2/.test(t) && /\| *sw2 *\|[^|]*0\/8 *\| *sw1/.test(t) && /\| *sw1 *\|[^|]*0\/7 *\| *sw3/.test(t) && /\| *sw3 *\|[^|]*0\/8 *\| *sw1/.test(t); })(h.dev('anna').files['network.md'] || '')); } },
      { t: 'You have looked at the result', f: function (n, h) { return (h.saw('anna', /\| *sw1 *\|/)); } }
    ],
      hint: '<code>for r in rows:</code> and inside <code>lines.append(f"| {d[\'name\']} | {r[\'local_interface\']} | … |")</code>',
      solfiles: {
      'anna:nettool.py': `import sys
import yaml
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

plan = yaml.safe_load(open("plan.yml"))["devices"]


def connect(d):
    return ConnectHandler(device_type="cisco_ios", host=d["address"],
                          username="anna", password="tea", conn_timeout=5)


def check(d):
    """compare one device with the plan, return a list of differences"""
    with connect(d) as c:
        rows = c.send_command("show interfaces status", use_textfsm=True)
    real = {r["port"]: r for r in rows}      # real["Gi0/2"]["vlan_id"] is a text: "10"
    found = []
    for p in d["ports"]:
        is_ = real[p["port"]]
        if is_["vlan_id"] != str(p["vlan"]):
            found.append(f"{p['port']}: VLAN is {is_['vlan_id']}, should be {p['vlan']}")
        if is_["name"] != p["name"]:
            found.append(f"{p['port']}: name is '{is_['name']}', should be '{p['name']}'")
    return found


def doc():
    """write network.md: all devices, and which cable goes where"""
    lines = ["# The network of Birch & Co.", "", "| From | Port | To | Port |", "|---|---|---|---|"]
    for d in plan:
        with connect(d) as c:
            rows = c.send_command("show cdp neighbors", use_textfsm=True)
        for r in rows:
            name = r["neighbor_name"].split(".")[0]
            lines.append(f"| {d['name']} | {r['local_interface']} | {name} | {r['neighbor_interface']} |")
    with open("network.md", "w") as f:
        f.write("\\n".join(lines) + "\\n")
    print("network.md written")


def fix(d, go):
    print("  (this comes in stage 3)")


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "doc":
        return doc()
    bad = 0
    for d in plan:
        try:
            found = check(d)
            print(d["name"] + ":", "as planned" if not found else "")
            for line in found:
                print("  " + line)
            bad += len(found)
            if what == "fix":
                fix(d, "--go" in sys.argv)
        except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
            print(d["name"] + ": NO ANSWER")
            bad += 1
    print(f"{bad} difference(s)")


main()

`
    },
      solution: `@write anna:nettool.py
@anna
python3 nettool.py doc
cat network.md`
    }
  ],
  quiz: [
    { q: 'Why does <code>fix</code> only show the commands unless you add <code>--go</code>?', options: ['Because the connection would be too slow otherwise', 'So that a person reads them before many devices are changed at once', 'Because Netmiko demands it', 'So that the program gets longer'], answer: 1, explain: 'A mistake in the plan would otherwise be rolled out everywhere in seconds.' },
    { q: 'Your tool runs every hour and reports: "Gi0/3: VLAN is 10, should be 40". Who is right?', options: ['Always the plan', 'Always the switch', 'That has to be found out: either somebody changed the switch, or nobody updated the plan', 'Neither'], answer: 2, explain: 'The tool finds differences, not culprits. If it repaired by itself, it might undo a sensible emergency repair.' },
    { q: 'Why is <code>plan.yml</code> more important than the program?', options: ['It says how things should be. Without it, there is nothing to compare with', 'Because it is longer', 'Because YAML is faster than Python', 'Because the switches read it'], answer: 0, explain: 'The program can be rewritten in an afternoon. The knowledge in the plan has been collected over years.' }
  ],
  project:
  {
    id: 'capstone-tool-p',
    title: 'Stage 3: fix',
    instructions: `<p>The last command, and the only one that changes anything. Today, sw3 is switched off, and sw1 is already fine.</p>
<ol><li>In <code>fix</code>: collect the four commands for each port that differs.</li><li>Without <code>--go</code>, the program only shows them. With <code>--go</code>, it sends them, saves, and calls <code>check</code> again.</li><li>First run <code>python3 nettool.py fix</code> and <b>read</b> it. Then <code>python3 nettool.py fix --go</code>, and at the end <code>check</code>.</li></ol>
<p>The tool has to survive that sw3 doesn't answer.</p>`,
    kind: 'net',
    files: {
    'anna:nettool.py': `import sys
import yaml
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

plan = yaml.safe_load(open("plan.yml"))["devices"]


def connect(d):
    return ConnectHandler(device_type="cisco_ios", host=d["address"],
                          username="anna", password="tea", conn_timeout=5)


def check(d):
    """compare one device with the plan, return a list of differences"""
    with connect(d) as c:
        rows = c.send_command("show interfaces status", use_textfsm=True)
    real = {r["port"]: r for r in rows}      # real["Gi0/2"]["vlan_id"] is a text: "10"
    found = []
    for p in d["ports"]:
        is_ = real[p["port"]]
        if is_["vlan_id"] != str(p["vlan"]):
            found.append(f"{p['port']}: VLAN is {is_['vlan_id']}, should be {p['vlan']}")
        if is_["name"] != p["name"]:
            found.append(f"{p['port']}: name is '{is_['name']}', should be '{p['name']}'")
    return found


def doc():
    """write network.md: all devices, and which cable goes where"""
    lines = ["# The network of Birch & Co.", "", "| From | Port | To | Port |", "|---|---|---|---|"]
    for d in plan:
        with connect(d) as c:
            rows = c.send_command("show cdp neighbors", use_textfsm=True)
        for r in rows:
            name = r["neighbor_name"].split(".")[0]
            lines.append(f"| {d['name']} | {r['local_interface']} | {name} | {r['neighbor_interface']} |")
    with open("network.md", "w") as f:
        f.write("\\n".join(lines) + "\\n")
    print("network.md written")


def fix(d, go):
    """bring the ports of one device into line with the plan"""
    wrong = {line.split(":")[0] for line in check(d)}
    lines = []
    for p in d["ports"]:
        if p["port"] in wrong:
            # YOUR TURN 1: add the commands for this port to lines:
            #         interface, description, switchport mode access, switchport access vlan
            pass
    if not lines:
        return
    print("\\n".join("  > " + l for l in lines))
    # YOUR TURN 2: only if go is True: send the lines, save, and check once more


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "doc":
        return doc()
    bad = 0
    for d in plan:
        try:
            found = check(d)
            print(d["name"] + ":", "as planned" if not found else "")
            for line in found:
                print("  " + line)
            bad += len(found)
            if what == "fix":
                fix(d, "--go" in sys.argv)
        except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
            print(d["name"] + ": NO ANSWER")
            bad += 1
    print(f"{bad} difference(s)")


main()

`
  },
    net: `laptop anna 8,46 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
switch sw1 34,46 label="sw1"
router r1 34,12 g0/0=10.20.0.1/24 label="r1"
switch sw2 64,22 label="sw2"
switch sw3 64,74 label="sw3"
laptop dan 88,12 ip=10.20.10.31/24 label="Dan"
pc till2 88,40 ip=10.20.40.12/24 label="Till 2"
camera cam 88,76 ip=10.20.60.5/24 label="Camera"
pc till1 34,78 ip=10.20.40.11/24 label="Till 1"
anna -- sw1:g0/1
r1:g0/0 -- sw1:g0/8
till1 -- sw1:g0/3
sw1:g0/6 -- sw2:g0/8
sw1:g0/7 -- sw3:g0/8
dan -- sw2:g0/2
till2 -- sw2:g0/3
cam -- sw3:g0/2
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Lena
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Till 1
  switchport mode access
  switchport access vlan 40
 interface g0/4
  description Printer
  switchport mode access
  switchport access vlan 10
 interface g0/6
  switchport mode trunk
 interface g0/7
  switchport mode trunk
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
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Dan
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Coffee machine
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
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
 vlan 10
  name OFFICE
 vlan 40
  name TILLS
 vlan 60
  name CAMERAS
 interface g0/2
  description Camera
  switchport mode access
  switchport access vlan 60
 interface g0/8
  switchport mode trunk
 interface vlan 1
  ip address 10.20.0.13 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
end
config r1
 hostname r1
end`,
    more: {anna:{files:{'plan.yml':'# What the network of Birch & Co. should look like\ndevices:\n  - name: sw1\n    address: 10.20.0.11\n    ports:\n      - {port: Gi0/2, name: Lena, vlan: 10}\n      - {port: Gi0/3, name: Till 1, vlan: 40}\n      - {port: Gi0/4, name: Printer, vlan: 10}\n  - name: sw2\n    address: 10.20.0.12\n    ports:\n      - {port: Gi0/2, name: Dan, vlan: 10}\n      - {port: Gi0/3, name: Till 2, vlan: 40}\n  - name: sw3\n    address: 10.20.0.13\n    ports:\n      - {port: Gi0/2, name: Camera, vlan: 60}\n'}},sw3:{power:false}},
    open: 'anna',
    tab: 'code',
    h: 320,
    cap: false,
    warm: 45000,
    keep: true,
    goals: [
    { t: 'First you only looked', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /nettool\.py fix *$/.test(l.line) && /switchport access vlan 40/.test(l.out); })); } },
    { t: 'Then the port at sw2 was repaired and saved', f: function (n, h) { return ((function (t) { return /switchport access vlan 40/.test(t) && /description Till 2/.test(t); })(h.show('sw2', 'show running-config interface g0/3')) && /description Till 2/.test(h.show('sw2', 'show startup-config'))); } },
    { t: 'The till reaches the other till', f: function (n, h) { return (h.ping('till2', '10.20.40.11')); } },
    { t: 'The tool reports that sw3 doesn\'t answer, and goes on to the end', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /nettool\.py check/.test(l.line) && /sw2: as planned/.test(l.out) && /sw3: NO ANSWER/.test(l.out) && /1 difference/.test(l.out); })); } }
  ],
    hint: '<code>lines += [f"interface {p[\'port\']}", f"description {p[\'name\']}", …]</code><br><code>if go:</code> then <code>with connect(d) as c:</code>, <code>c.send_config_set(lines)</code>, <code>c.save_config()</code>',
    solfiles: {
    'anna:nettool.py': `import sys
import yaml
from netmiko import ConnectHandler
from netmiko import NetmikoTimeoutException, NetmikoAuthenticationException

plan = yaml.safe_load(open("plan.yml"))["devices"]


def connect(d):
    return ConnectHandler(device_type="cisco_ios", host=d["address"],
                          username="anna", password="tea", conn_timeout=5)


def check(d):
    """compare one device with the plan, return a list of differences"""
    with connect(d) as c:
        rows = c.send_command("show interfaces status", use_textfsm=True)
    real = {r["port"]: r for r in rows}      # real["Gi0/2"]["vlan_id"] is a text: "10"
    found = []
    for p in d["ports"]:
        is_ = real[p["port"]]
        if is_["vlan_id"] != str(p["vlan"]):
            found.append(f"{p['port']}: VLAN is {is_['vlan_id']}, should be {p['vlan']}")
        if is_["name"] != p["name"]:
            found.append(f"{p['port']}: name is '{is_['name']}', should be '{p['name']}'")
    return found


def doc():
    """write network.md: all devices, and which cable goes where"""
    lines = ["# The network of Birch & Co.", "", "| From | Port | To | Port |", "|---|---|---|---|"]
    for d in plan:
        with connect(d) as c:
            rows = c.send_command("show cdp neighbors", use_textfsm=True)
        for r in rows:
            name = r["neighbor_name"].split(".")[0]
            lines.append(f"| {d['name']} | {r['local_interface']} | {name} | {r['neighbor_interface']} |")
    with open("network.md", "w") as f:
        f.write("\\n".join(lines) + "\\n")
    print("network.md written")


def fix(d, go):
    """bring the ports of one device into line with the plan"""
    wrong = {line.split(":")[0] for line in check(d)}
    lines = []
    for p in d["ports"]:
        if p["port"] in wrong:
            lines += [f"interface {p['port']}", f"description {p['name']}",
                      "switchport mode access", f"switchport access vlan {p['vlan']}"]
    if not lines:
        return
    print("\\n".join("  > " + l for l in lines))
    if go:
        with connect(d) as c:
            c.send_config_set(lines, error_pattern="% Invalid")
            c.save_config()
        print("  repaired" if not check(d) else "  STILL WRONG")


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "doc":
        return doc()
    bad = 0
    for d in plan:
        try:
            found = check(d)
            print(d["name"] + ":", "as planned" if not found else "")
            for line in found:
                print("  " + line)
            bad += len(found)
            if what == "fix":
                fix(d, "--go" in sys.argv)
        except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
            print(d["name"] + ": NO ANSWER")
            bad += 1
    print(f"{bad} difference(s)")


main()

`
  },
    solution: `@write anna:nettool.py
@anna
python3 nettool.py fix
python3 nettool.py fix --go
python3 nettool.py check`
  }
});
