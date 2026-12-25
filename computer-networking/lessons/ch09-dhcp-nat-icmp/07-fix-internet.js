window.LESSONS.push({
  id: 'fix-internet',
  title: 'Break-fix: no internet',
  summary: 'Five homes and offices with no internet.',
  sections: [
    {
      heading: 'From the inside to the outside',
      html: `
<p>Go step by step, and stop at the first "no":</p>
<ol><li><b>Address:</b> do I have one, and a sensible one? <code>ip addr</code>. 169.254: no DHCP.</li><li><b>Gateway:</b> do I know it, and does it answer? <code>ip route</code>, <code>ping GATEWAY</code>.</li><li><b>Outside:</b> does an address on the internet answer? <code>ping 198.51.100.80</code>.</li><li><b>Name:</b> can I find a name? <code>dig shop.example</code>.</li><li><b>Size:</b> does something small work, and something big too?</li></ol>
<p>If step 3 fails but step 2 works, the fault is in the router: no default route, no NAT, or the wrong list.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-internet-1',
      title: 'Ticket 1: the printer works, the internet doesn\'t',
      instructions: `<p>"Since this morning, nobody gets out. Printing works." All computers get their settings automatically from R1.</p>`,
      kind: 'net',
      net: `laptop anna 10,20 dhcp=yes label=Anna
printer lp 10,80 ip=192.168.10.5/24 gw=192.168.10.1 label=Printer
plain sw 32,50 label=Switch
router r1 56,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router isp 78,50 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label=Provider
server web 94,16 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- sw
lp -- sw
sw -- r1:g0/0
r1:g0/1 -- isp:g0/0
isp:g0/1 -- web
config r1
ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool OFFICE
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.254
 dns-server 198.51.100.80
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end`,
      open: 'anna',
      h: 280,
      cap: 'anna',
      goals: [
      { t: 'Anna reaches the printer', f: function (n, h) { return (h.ping('anna', '192.168.10.5')); }, keep: true },
      { t: 'Anna reaches the web server', f: function (n, h) { return (h.ping('anna', '198.51.100.80')); } },
      { t: 'She still gets her settings automatically', f: function (n, h) { return (h.dev('anna').set.dhcp === true && /192\.168\.10\.1\b/.test(h.show('anna', 'ip route'))); } }
    ],
      solution: `@anna
ip route
ping -c 1 192.168.10.254
@r1
configure terminal
ip dhcp pool OFFICE
default-router 192.168.10.1
end
@anna
sudo dhclient -r
sudo dhclient
@wait 5`
    },
    {
      id: 'fix-internet-2',
      title: 'Ticket 2: the new workshop',
      instructions: `<p>"The office is fine, but the new workshop network has no internet. We can reach the office from there."</p>`,
      kind: 'net',
      net: `laptop anna 10,20 ip=192.168.10.10/24 gw=192.168.10.1 label="Anna, office"
pc ben 10,80 ip=192.168.20.10/24 gw=192.168.20.1 label="Ben, workshop"
router r1 44,50 g0/0=192.168.10.1/24 g0/2=192.168.20.1/24 g0/1=203.0.113.2/30 host=R1
router isp 70,50 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label=Provider
server web 92,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- r1:g0/0
ben -- r1:g0/2
r1:g0/1 -- isp:g0/0
isp:g0/1 -- web
config r1
interface g0/0
 ip nat inside
interface g0/2
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end`,
      open: 'r1',
      h: 280,
      cap: 'isp',
      goals: [
      { t: 'Anna reaches the web server', f: function (n, h) { return (h.ping('anna', '198.51.100.80')); }, keep: true },
      { t: 'Ben reaches the web server', f: function (n, h) { return (h.ping('ben', '198.51.100.80')); } },
      { t: 'Ben\'s packets go out with the public address', f: function (n, h) { return (/192\.168\.20\.0/.test(h.show('r1', 'show access-lists'))); } }
    ],
      solution: `@ben
ping -c 1 198.51.100.80
@r1
show ip nat translations
show access-lists
configure terminal
access-list 1 permit 192.168.20.0 0.0.0.255
end`
    },
    {
      id: 'fix-internet-3',
      title: 'Ticket 3: guests without an address',
      instructions: `<p>"In the café corner, the first guests got into the internet. Since noon, new ones don't." The pool on R1 is called <code>GUESTS</code>.</p>`,
      kind: 'net',
      net: `phone g1 8,14 dhcp=yes label="Guest 1"
phone g2 8,38 dhcp=yes label="Guest 2"
phone g3 8,62 dhcp=yes label="Guest 3"
phone g4 8,86 dhcp=yes label="Guest 4"
plain sw 36,50 label=Switch
router r1 66,50 g0/0=192.168.90.1/24 g0/1=198.51.100.1/24 host=R1
server web 92,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
g1 -- sw
g2 -- sw
g3 -- sw
g4 -- sw
sw -- r1:g0/0
r1:g0/1 -- web
config r1
ip dhcp excluded-address 192.168.90.1 192.168.90.20
ip dhcp excluded-address 192.168.90.23 192.168.90.254
ip dhcp pool GUESTS
 network 192.168.90.0 255.255.255.0
 default-router 192.168.90.1
 dns-server 198.51.100.80
 lease 7
end`,
      open: 'r1',
      h: 310,
      cap: 'r1',
      goals: [
      { t: 'All four guests get out', f: function (n, h) { return (['g1', 'g2', 'g3', 'g4'].every((g) => h.ping(g, '198.51.100.80'))); } },
      { t: 'The leases last one day at most', f: function (n, h) { return (/lease (0 \d|1\b)/.test(h.show('r1', 'show running-config')) || !/^ lease/m.test(h.show('r1', 'show running-config'))); } },
      { t: 'The first 20 addresses stay reserved', f: function (n, h) { return (/excluded-address 192\.168\.90\.1 192\.168\.90\.20/.test(h.show('r1', 'show running-config'))); }, keep: true }
    ],
      hint: '<code>show ip dhcp pool</code> counts the addresses. A <code>no</code> in front of the whole line removes a range. <code>lease 0 1</code> is one hour.',
      solution: `@r1
show ip dhcp pool
show running-config
configure terminal
no ip dhcp excluded-address 192.168.90.23 192.168.90.254
ip dhcp pool GUESTS
lease 0 1
end
@g1
sudo dhclient
@g2
sudo dhclient
@g3
sudo dhclient
@g4
sudo dhclient
@wait 5`
    },
    {
      id: 'fix-internet-4',
      title: 'Ticket 4: everything looks right',
      instructions: `<p>"We have a new router. I copied the settings myself." (Ben) From R1, a ping to the web server works. From the computers, it doesn't.</p>`,
      kind: 'net',
      net: `laptop anna 10,20 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
pc ben 10,80 ip=192.168.10.11/24 gw=192.168.10.1 label=Ben
plain sw 32,50 label=Switch
router r1 54,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router isp 76,50 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label=Provider
server web 94,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- sw
ben -- sw
sw -- r1:g0/0
r1:g0/1 -- isp:g0/0
isp:g0/1 -- web
config r1
interface g0/0
 ip nat outside
interface g0/1
 ip nat inside
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end`,
      open: 'r1',
      h: 280,
      cap: 'r1',
      goals: [
      { t: 'Anna reaches the web server', f: function (n, h) { return (h.ping('anna', '198.51.100.80')); } },
      { t: 'Ben reaches the web server', f: function (n, h) { return (h.ping('ben', '198.51.100.80')); } },
      { t: 'Inside and outside are the right way round', f: function (n, h) { return (/outside interfaces:\s+GigabitEthernet0\/1\s+inside interfaces:\s+GigabitEthernet0\/0/i.test(h.show('r1', 'show ip nat statistics'))); } }
    ],
      hint: '<code>show ip nat statistics</code> says which interface is inside and which one is outside.',
      solution: `@r1
ping 198.51.100.80
show ip nat statistics
configure terminal
interface g0/0
ip nat inside
interface g0/1
ip nat outside
end`
    }
  ],
  quiz: [
    { q: 'The gateway answers, but no address on the internet does. Where do you look?', options: ['At the network cable of the computer', 'At the router: default route, NAT and its list', 'At the DNS server', 'At the Wi-Fi password'], answer: 1, explain: 'The way to the router is proven.' },
    { q: 'A computer reaches 198.51.100.80 but not shop.example. What is broken?', options: ['The gateway', 'NAT', 'The name resolution', 'The mask'], answer: 2, explain: 'Addresses work, names don\'t.' },
    { q: 'In an office, some computers get a wrong gateway by DHCP, others the right one. What do you suspect?', options: ['A defective switch', 'A second DHCP server in the network', 'Too long a lease', 'A wrong mask on the router'], answer: 1, explain: 'Whoever answers first wins. Often it is a small router that somebody has brought along. Managed switches can block this with DHCP snooping.' }
  ],
  project:
  {
    id: 'fix-internet-p',
    title: 'Ticket 5: the friendly little router',
    instructions: `<p>"Since yesterday, whoever switches on the computer has no internet." Lena has brought a small router from home, "so that the Wi-Fi gets better", and has connected it in her room. It hands out addresses too.</p>
<ol><li>Find out what is wrong with the settings, and where they come from.</li><li>Pull the cable of the small router (click on the cable).</li><li>Give all computers new settings.</li></ol>`,
    kind: 'net',
    net: `laptop anna 8,16 dhcp=yes label=Anna
pc ben 8,50 dhcp=yes label=Ben
laptop dan 8,84 dhcp=yes label=Dan
plain sw 34,50 label=Switch
server box 34,90 ip=192.168.10.200/24 label="Lena's router"
router r1 58,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router isp 78,50 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label=Provider
server web 94,16 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- sw
ben -- sw
dan -- sw
box -- sw
sw -- r1:g0/0 ms=4
r1:g0/1 -- isp:g0/0
isp:g0/1 -- web
config r1
ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool OFFICE
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 198.51.100.80
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end`,
    more: {box: { serve: { dhcp: { pools: [{ name: 'home', net: '192.168.10.0/24', from: '192.168.10.210', to: '192.168.10.230', router: '192.168.10.200', dns: ['192.168.10.200'] }] } } }},
    open: 'anna',
    h: 330,
    cap: 'anna',
    goals: [
    { t: 'The small router is no longer connected', f: function (n, h) { return (!h.up('box') || !h.linked('box', 'sw')); } },
    { t: 'All three have settings from R1', f: function (n, h) { return (['anna', 'ben', 'dan'].every((d) => /default via 192\.168\.10\.1 /.test(h.show(d, 'ip route')))); } },
    { t: 'All three reach the web server', f: function (n, h) { return (['anna', 'ben', 'dan'].every((d) => h.ping(d, '198.51.100.80'))); } }
  ],
    hint: 'The gateway in <code>ip route</code> tells you who gave out the settings. After pulling the cable: <code>sudo dhclient -r</code> and <code>sudo dhclient</code> on every computer.',
    solution: `@anna
ip route
ip neigh
@unwire box:eth0
@anna
sudo dhclient -r
sudo dhclient
@ben
sudo dhclient -r
sudo dhclient
@dan
sudo dhclient -r
sudo dhclient
@wait 5`
  }
});
