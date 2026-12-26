window.LESSONS.push({
  id: 'local-attacks',
  title: 'Attacks on the local network',
  summary: 'Fake DHCP, forged ARP, flooded switches: what somebody with a cable in your office can do, and how the switch stops it.',
  sections: [
    {
      heading: 'Behind the firewall, everybody trusts everybody',
      html: `
<p>A firewall stands between networks. Inside a network, there is nobody who checks. ARP, DHCP and the MAC table were built in a time when everybody on the cable knew each other. Somebody with a free network socket, or a laptop with malware, can take advantage of that.</p>
<div class="tbl"><table><tr><th>Attack</th><th>What happens</th><th>Defence on the switch</th></tr><tr><td>Rogue DHCP server</td><td>Newcomers get a false gateway or false DNS server</td><td>DHCP snooping</td></tr><tr><td>ARP spoofing</td><td>"10.0.0.1 is me": the traffic flows through a stranger</td><td>Dynamic ARP inspection</td></tr><tr><td>MAC flooding</td><td>The MAC table is full, the switch sends everything to everybody</td><td>Port security</td></tr><tr><td>Rogue router advertisements</td><td>The same as rogue DHCP, for IPv6</td><td>RA guard</td></tr><tr><td>False sender address</td><td>Hides who it was</td><td>IP source guard</td></tr></table></div>
`
    },
    {
      heading: 'Trusted and untrusted ports',
      html: `
<p>The idea is always the same: the switch knows where the real server and the router are connected. Those ports are <b>trusted</b>. At all other ports, only computers of people are connected, and they have no business sending certain things: offers of DHCP servers, router advertisements, spanning tree messages.</p>
`,
      examples: [
        { caption: 'The defences, all in one place', noRun: true, lang: 'cisco', code: `ip dhcp snooping
ip dhcp snooping vlan 1
ip arp inspection vlan 1
!
interface GigabitEthernet0/8
 description to the DHCP server
 ip dhcp snooping trust
 ip arp inspection trust
!
interface range GigabitEthernet0/1 - 6
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security violation restrict
 spanning-tree bpduguard enable
 ipv6 nd raguard` }
      ]
    },
    {
      heading: 'How the pieces fit together',
      html: `
<p><b>DHCP snooping</b> listens in and writes down which address was given to which MAC address at which port. This <b>binding table</b> is the basis for the others: <b>ARP inspection</b> compares every ARP message with it, and <b>IP source guard</b> every packet. That's why snooping has to come first. Devices with a fixed address aren't in the table. Either their port is trusted, or you enter them by hand in an ARP access list.</p>
`,
      tip: 'Switch off what isn\'t used: put free ports into an unused VLAN and shut them down. That costs nothing and stops the simplest attack of all, plugging in.'
    },
    {
      heading: 'And encryption?',
      html: `
<p>If all of this fails, TLS still helps. A stranger in the middle then sees encrypted packets, and with a false certificate, the browser warns. But they still know who speaks with whom, and they can block everything. <b>MACsec</b> (802.1AE) even encrypts every frame between a computer and its switch, or between two switches.</p>
`
    }
  ],
  exercises: [
    {
      id: 'local-attacks-1',
      title: 'Who is 10.0.0.1?',
      instructions: `<p>Somebody has plugged an unknown laptop into port g0/3. Since then, Anna and Ben are on the internet as usual, or so it seems.</p>
<ol><li>On Anna's laptop, look at <code>arp -a</code>. Compare it with the MAC address that r1 shows: <code>show interfaces g0/0</code></li><li>Click on packets of Anna's visit: <code>curl http://203.0.113.50/</code>. Through whom do they go?</li><li>On sw1, switch on the defence: <code>ip dhcp snooping</code>, <code>ip dhcp snooping vlan 1</code>, <code>ip arp inspection vlan 1</code>. Trust g0/7 (router) and g0/8 (server), both for snooping and for inspection.</li><li>Give Anna and Ben their address again (<code>sudo dhclient eth0</code>), so that the switch writes it down. Then look at <code>arp -a</code> once more.</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,18 dhcp=yes label=Anna
laptop ben 9,50 dhcp=yes label=Ben
laptop bad 9,82 ip=10.0.0.66/24 gw=10.0.0.1 label="Unknown laptop"
switch sw1 45,48 label=sw1
router r1 74,30 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label=r1
server srv 74,78 ip=10.0.0.5/24 gw=10.0.0.1 label="DHCP and files"
server web 93,30 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- sw1:g0/1
ben -- sw1:g0/2
bad -- sw1:g0/3
r1:g0/0 -- sw1:g0/7
srv -- sw1:g0/8
r1:g0/1 -- web
config sw1
 spanning-tree portfast default
 interface range g0/1 - 3
  switchport mode access
end`,
      more: {srv:{serve:{dhcp:{net:'10.0.0.0/24',from:'10.0.0.100',to:'10.0.0.150',router:'10.0.0.1',dns:['10.0.0.5']},http:{pages:{'/':'File server\n'}}}},
web:{serve:{http:{pages:{'/':'Bank: please log in\n'}}}},
bad:{forward:true,serve:{trouble:{arp:[{as:'10.0.0.1',to:'10.0.0.100'},{as:'10.0.0.1',to:'10.0.0.101'}]}}}},
      open: 'anna',
      h: 290,
      cap: 'bad',
      warm: 45000,
      goals: [
      { t: 'You have looked at the table of addresses', f: function (n, h) { return (h.ran('anna', /arp|ip n/)); } },
      { t: 'The switch throws away the lies', f: function (n, h) { return (Number((/Dropped: (\d+)/.exec(h.show('sw1', 'show ip arp inspection')) || [])[1]) > 0); } },
      { t: 'Anna\'s packets go to the real router', f: function (n, h) { return (h.addr('r1', 'g0/0') && (function () { var e = h.dev('anna').stack.arp.get('10.0.0.1'); return !!e && e.mac === h.dev('r1').ports[0].mac; })()); } },
      { t: 'Anna and Ben get to the internet', f: function (n, h) { return (h.web('anna', 'http://203.0.113.50/').status === 200 && h.web('ben', 'http://203.0.113.50/').status === 200); }, keep: true }
    ],
      ask: [
      { q: 'How do you recognise the attack in <code>arp -a</code>?', options: [['The gateway is missing', 'It is there, but with a false MAC address.'], ['There are too many entries', 'Two entries are quite normal.'], ['Two addresses have the same MAC address', '10.0.0.1 and 10.0.0.66 suddenly are the same card.']], answer: 2 }
    ],
      hint: 'On the switch: <code>enable</code>, <code>configure terminal</code>. The two trust commands stand under the interface: <code>interface range g0/7 - 8</code>, <code>ip dhcp snooping trust</code>, <code>ip arp inspection trust</code><br>If Anna is cut off completely: she isn\'t in the binding table yet. <code>show ip dhcp snooping binding</code> on the switch shows it. <code>sudo dhclient eth0</code> helps.',
      solution: `@anna
arp -a
curl http://203.0.113.50/
arp -a
@r1
show interfaces g0/0
@sw1
enable
configure terminal
ip dhcp snooping
ip dhcp snooping vlan 1
interface range g0/7 - 8
ip dhcp snooping trust
ip arp inspection trust
end
@anna
sudo dhclient eth0
@ben
sudo dhclient eth0
@sw1
show ip dhcp snooping binding
configure terminal
ip arp inspection vlan 1
end
@wait 5
@anna
sudo ip neigh flush all
curl http://203.0.113.50/
arp -a
@ben
sudo ip neigh flush all
curl http://203.0.113.50/
@sw1
show ip arp inspection`
    },
    {
      id: 'local-attacks-2',
      title: 'Only the newcomers',
      instructions: `<p>Visitors who arrive now get the DNS server 10.0.0.66. Colleagues who have been there since the morning notice nothing. What is it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A rogue DHCP server', why: 'It only meets those who ask for an address now. Leases that are still running stay as they are.' },
      { text: 'ARP spoofing', why: 'That would change the gateway for everybody, and never the DNS server.' },
      { text: 'MAC flooding', why: 'That opens the switch, but changes no settings.' }
    ],
      answer: 0
    },
    {
      id: 'local-attacks-3',
      title: 'Too many ears',
      instructions: `<p>A colleague's packet recorder suddenly shows conversations between other people. The switch has thousands of addresses in its table, all on port 14.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'MAC flooding', why: 'The table is full. Whatever the switch doesn\'t know, it sends out on all ports.' },
      { text: 'A rogue DHCP server', why: 'It would hand out false settings, not fill the table.' },
      { text: 'ARP spoofing', why: 'Then the packets would be addressed to the colleague\'s MAC address.' }
    ],
      answer: 0
    },
    {
      id: 'local-attacks-4',
      title: 'IPv6 out of nowhere',
      instructions: `<p>Nobody has ever set up IPv6. Suddenly, all computers have an IPv6 address and the gateway fe80::66.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An update of the router', why: 'Possible, but the router has another address.' },
      { text: 'Rogue router advertisements', why: 'Modern systems take any router advertisement. RA guard stops them, even if you don\'t use IPv6 yet.' },
      { text: 'DHCP snooping', why: 'That is a defence, not an attack.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'On which table are ARP inspection and IP source guard based?', options: ['On the routing table', 'On the binding table of DHCP snooping', 'On the MAC address table', 'On the list of VLANs'], answer: 1, explain: 'It says which address was given to which MAC address at which port.' },
    { q: 'The MAC table of a switch is full. What happens to a frame for an unknown address?', options: ['It is thrown away', 'The switch restarts', 'It goes out on all ports of the VLAN', 'It goes to the router'], answer: 2, explain: 'That is exactly what the attacker wants: now everybody can listen in.' },
    { q: 'Which ports do you set to "trusted" with DHCP snooping?', options: ['All ports of the staff', 'None', 'Only free ports', 'The ones towards the DHCP server or towards other switches'], answer: 3, explain: 'Answers of a DHCP server may only come from there.' },
    { q: 'Why does somebody who spoofs ARP usually pass the packets on?', options: ['So that nobody notices anything, while they read along', 'Because the switch forces them to', 'To make the network faster', 'Because otherwise ARP doesn\'t work'], answer: 0, explain: 'If the internet stopped working, somebody would look for the cause.' }
  ],
  project:
  {
    id: 'local-attacks-p',
    title: 'Defend the switch',
    instructions: `<p>This time, the unknown laptop does two things: it runs its own DHCP server, and it floods the switch with false addresses. Its table is small and already full. Set up sw1 so that the attacks fail, without cutting off anybody honest.</p>
<ol><li>Only the server at g0/8 may answer DHCP questions.</li><li>At g0/1 to g0/3, at most <b>two</b> MAC addresses are allowed. Further ones are thrown away, but the port stays on (<code>violation restrict</code>).</li><li>No router advertisements and no spanning tree messages from g0/1 to g0/3 (<code>raguard</code>, <code>bpduguard</code>).</li><li>The free ports g0/4 to g0/6 are switched off.</li><li>Anna and Ben then get a proper address: <code>sudo dhclient eth0</code></li></ol>`,
    kind: 'net',
    net: `laptop anna 9,18 dhcp=yes label=Anna
laptop ben 9,50 dhcp=yes label=Ben
laptop bad 9,82 ip=10.0.0.66/24 gw=10.0.0.1 label="Unknown laptop"
switch sw1 45,48 macs=30 label=sw1
router r1 74,30 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label=r1
server srv 74,78 ip=10.0.0.5/24 gw=10.0.0.1 label="DHCP and files"
server web 93,30 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- sw1:g0/1
ben -- sw1:g0/2
bad -- sw1:g0/3
r1:g0/0 -- sw1:g0/7
srv -- sw1:g0/8
r1:g0/1 -- web
config sw1
 spanning-tree portfast default
 interface range g0/1 - 3
  switchport mode access
end`,
    more: {srv:{serve:{dhcp:{net:'10.0.0.0/24',from:'10.0.0.100',to:'10.0.0.150',router:'10.0.0.1',dns:['10.0.0.5']},http:{pages:{'/':'File server\n'}}}},
web:{serve:{http:{pages:{'/':'Bank: please log in\n'}}}},
bad:{serve:{dhcp:{net:'10.0.0.0/24',from:'10.0.0.200',to:'10.0.0.220',router:'10.0.0.66',dns:['10.0.0.66']},trouble:{macs:{rate:25}}}}},
    open: 'sw1',
    h: 290,
    cap: 'sw1',
    warm: 45000,
    goals: [
    { t: 'Anna and Ben have the right gateway', f: function (n, h) { return (h.path('anna', '203.0.113.50')[0] === '10.0.0.1' && h.path('ben', '203.0.113.50')[0] === '10.0.0.1'); } },
    { t: 'The snooping counter runs, and g0/3 isn\'t trusted', f: function (n, h) { return (/snooping is enabled/.test(h.show('sw1', 'show ip dhcp snooping')) && !/GigabitEthernet0\/3 +yes/.test(h.show('sw1', 'show ip dhcp snooping'))); } },
    { t: 'At most two addresses at g0/3, and the port stays on', f: function (n, h) { return (/Maximum MAC Addresses +: 2/.test(h.show('sw1', 'show port-security interface g0/3')) && /Restrict/.test(h.show('sw1', 'show port-security interface g0/3')) && h.dev('sw1').ports[2].up); } },
    { t: 'RA guard and BPDU guard on all three', f: function (n, h) { return ([1, 2, 3].every(function (k) { var t = h.show('sw1', 'show running-config interface g0/' + k); return /nd raguard/.test(t) && /bpduguard enable/.test(t); })); } },
    { t: 'The free ports are off', f: function (n, h) { return ([4, 5, 6].every(function (k) { return /shutdown/.test(h.show('sw1', 'show running-config interface g0/' + k)); })); } }
  ],
    hint: 'Work on several ports at once: <code>interface range g0/1 - 3</code><br><code>switchport port-security</code> alone switches it on. The other lines set the number and the reaction.<br>If a laptop still has 10.0.0.66 as its gateway, ask for a new address: <code>sudo dhclient eth0</code>',
    solution: `@sw1
enable
configure terminal
ip dhcp snooping
ip dhcp snooping vlan 1
interface g0/8
ip dhcp snooping trust
interface range g0/1 - 3
switchport port-security maximum 2
switchport port-security violation restrict
switchport port-security
ipv6 nd raguard
spanning-tree bpduguard enable
interface range g0/4 - 6
shutdown
end
clear mac address-table dynamic
@anna
sudo dhclient eth0
ip route
@ben
sudo dhclient eth0
ip route
@sw1
show port-security interface g0/3
show ip dhcp snooping`
  }
});
